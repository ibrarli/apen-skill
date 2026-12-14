#!/usr/bin/env node
// Looks for things that must not be pushed to GitHub, in the files and in the whole git history.
//
//   node check-publish.mjs <repo-dir>
//
// Errors fail the run (exit 1). Found values are masked. This is a safety net, not proof: it knows common key formats
// and file names. When gitleaks is installed it runs as well.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import readline from "node:readline";

const repo = path.resolve(process.argv[2] ?? ".");
const git = (...args) => execFileSync("git", args, { cwd: repo, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
try {
  git("rev-parse", "--is-inside-work-tree");
} catch {
  console.error(`✖ ${repo} is not a git repository`);
  process.exit(1);
}
const errors = new Set();
const warnings = new Set();

const SECRETS = [
  ["private key", /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/],
  ["AWS access key", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["GitHub token", /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/],
  ["Anthropic key", /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ["OpenAI key", /\bsk-(?!ant-)(?:proj-)?[A-Za-z0-9_-]{32,}/],
  ["Stripe key", /\b[sr]k_live_[A-Za-z0-9]{16,}/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ["npm token", /\bnpm_[A-Za-z0-9]{36}\b/],
  ["SendGrid key", /\bSG\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/],
];
const DB_URL = /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqps?):\/\/[^\s:/@"'`]+:([^\s@"'`]+)@([^\s:/"'`?]+)/;
const ASSIGNED = /(?:secret|password|passwd|token|api[_-]?key)["']?\s*[:=]\s*["']([^"'\s]{16,})["']/i;
const PLACEHOLDER = /^(?:\$|<|\{)|example|change|placeholder|your[_-]|xxx|process\.env|localhost|dummy|fake/i;
const LOCAL_HOST = /^(?:(?:localhost|127\.0\.0\.1|db|postgres|mysql|mongo|mongodb|redis|database|host)$|\$|<)/i;
const mask = (value) => `${value.slice(0, 4)}…(${value.length} characters)`;

function scan(line, where) {
  for (const [name, pattern] of SECRETS) {
    const hit = line.match(pattern);
    if (hit) errors.add(`${where}: ${name} ${mask(hit[0])}`);
  }
  const url = line.match(DB_URL);
  if (url && !LOCAL_HOST.test(url[2]) && !PLACEHOLDER.test(url[1])) errors.add(`${where}: database URL with a password`);
  const value = line.match(ASSIGNED);
  if (value && !PLACEHOLDER.test(value[1])) warnings.add(`${where}: looks like a secret ${mask(value[1])}`);
}

// 1. Tracked files
const tracked = git("ls-files", "-z").split("\0").filter(Boolean);
const SECRET_FILE = /(?:^|\/)(?:\.env(?!\.(?:example|sample|template)$)(?:\..+)?|id_(?:rsa|ed25519|ecdsa)|.+\.(?:pem|key|p12|pfx|keystore|jks)|credentials\.json|service-account.*\.json|\.npmrc|\.netrc)$/i;
const DATA_FILE = /\.(?:xlsx?|csv|sql(?:\.gz)?|dump|bak|sqlite3?|db)$/i;
for (const file of tracked) {
  const full = path.join(repo, file);
  if (!fs.existsSync(full) || !fs.lstatSync(full).isFile()) continue;
  if (SECRET_FILE.test(file)) errors.add(`${file}: secret file is tracked by git`);
  if (DATA_FILE.test(file) && !/migrations?\//i.test(file)) warnings.add(`${file}: data file. Does it hold real people's details?`);
  const size = fs.statSync(full).size;
  if (size > 5 * 1024 * 1024) warnings.add(`${file}: ${(size / 1024 / 1024).toFixed(1)} MB`);
  if (size > 2 * 1024 * 1024 || /\.lock$|-lock\.(?:json|yaml)$/.test(file)) continue;
  const text = fs.readFileSync(full, "utf8");
  if (text.includes("\0")) continue;
  text.split("\n").forEach((line, index) => {
    const where = `${file}:${index + 1}`;
    scan(line, where);
    if (/\/(?:Users|home)\/(?!runner|node|app|user|you|name)[a-z][\w.-]+\//.test(line)) warnings.add(`${where}: path from someone's computer`);
    const ip = line.match(/\b(?!10\.|127\.|0\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|169\.254\.|255\.|192\.0\.2\.|198\.51\.100\.|203\.0\.113\.)(?:\d{1,3}\.){3}\d{1,3}\b/);
    if (ip && ip[0].split(".").every((part) => Number(part) < 256) && !/version|[\^~]\d|\bd="|viewBox/i.test(line)) warnings.add(`${where}: public IP address ${ip[0]}`);
  });
}

// 2. History: a secret deleted in a later commit is still public once pushed.
if (spawnSync("git", ["rev-parse", "HEAD"], { cwd: repo }).status === 0) {
  for (const file of new Set(git("log", "--all", "--diff-filter=A", "--name-only", "--format=").split("\n").filter(Boolean))) {
    if (SECRET_FILE.test(file)) errors.add(`history: ${file} was committed`);
  }
  const log = spawn("git", ["log", "--all", "-p", "--unified=0", "--no-color", "--format=commit %h", "--", ".", ":!*lock.json", ":!*.lock", ":!*lock.yaml"], { cwd: repo });
  let commit = "";
  let file = "";
  for await (const line of readline.createInterface({ input: log.stdout, crlfDelay: Infinity })) {
    if (line.startsWith("commit ")) commit = line.slice(7);
    else if (line.startsWith("+++ b/")) file = line.slice(6);
    else if (line.startsWith("+") && line.length < 20_000) scan(line, `history ${commit} ${file}`);
  }
}
if (spawnSync("gitleaks", ["version"]).status === 0) {
  const result = spawnSync("gitleaks", ["git", "--redact", "--no-banner", repo], { encoding: "utf8" });
  if (result.status !== 0) errors.add(`gitleaks: ${(result.stderr || result.stdout).trim().split("\n").at(-1)}`);
}

// 3. What a public repository needs
const has = (pattern) => tracked.some((file) => pattern.test(file));
if (!has(/^readme\.md$/i)) errors.add("README.md is missing");
if (!has(/^licen[cs]e/i)) warnings.add("LICENSE is missing: without one nobody may use the code");
if (!has(/^\.gitignore$/)) warnings.add(".gitignore is missing");
if (git("status", "--porcelain").trim()) warnings.add("There are uncommitted changes");

for (const item of errors) console.log(`✖ ${item}`);
for (const item of [...warnings].slice(0, 60)) console.log(`! ${item}`);
console.log(errors.size || warnings.size ? `\n${errors.size} error(s), ${warnings.size} warning(s)` : "✔ Nothing found that should stay private");
process.exit(errors.size ? 1 : 0);
