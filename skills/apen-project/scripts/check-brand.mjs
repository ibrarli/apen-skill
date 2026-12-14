#!/usr/bin/env node
// Checks a web app against the Apen brand rules that can be checked by reading code.
//
//   node check-brand.mjs <app-dir>
//
// Errors fail the run (exit 1). Warnings need a look. It cannot judge layout or wording: look at the screens too.
import fs from "node:fs";
import path from "node:path";

const app = path.resolve(process.argv[2] ?? ".");
if (!fs.existsSync(path.join(app, "package.json"))) {
  console.error(`✖ No package.json in ${app}. Pass the frontend folder.`);
  process.exit(1);
}
const read = (file) => fs.readFileSync(path.join(app, file), "utf8");
const pkg = JSON.parse(read("package.json"));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const apen = fs.existsSync(path.join(app, "apen.json")) ? JSON.parse(read("apen.json")) : null;
const errors = [];
const warnings = [];

// Packages
if (!apen) errors.push("apen.json is missing: run scripts/setup-apen-ui.mjs");
if (!deps["apen-icons"]) errors.push("apen-icons is not installed");
const OTHER_ICONS = /^(lucide-react|react-icons|@heroicons\/|@tabler\/icons|@phosphor-icons\/|phosphor-react|react-feather|@fortawesome\/|@radix-ui\/react-icons|@mui\/icons-material)/;
const OTHER_UI = /^(@mui\/material|antd|@chakra-ui\/|@mantine\/|bootstrap|react-bootstrap|@headlessui\/|@nextui-org\/|@heroui\/|daisyui)/;
for (const name of Object.keys(deps)) {
  if (OTHER_ICONS.test(name)) errors.push(`${name}: use apen-icons only`);
  if (OTHER_UI.test(name)) errors.push(`${name}: use apen-ui only`);
}

// Theme
const cssFile = apen?.css;
if (cssFile && fs.existsSync(path.join(app, cssFile))) {
  const css = read(cssFile);
  if (!/--brand-orange:\s*#f15a29/i.test(css)) errors.push(`${cssFile}: --brand-orange must be #f15a29`);
  if (!/--brand-blue:\s*#00aeef/i.test(css)) errors.push(`${cssFile}: --brand-blue must be #00aeef`);
  if (!/^\.dark\s*\{/m.test(css)) errors.push(`${cssFile}: no .dark theme`);
  if (!css.includes("--brand-orange-ink")) warnings.push(`${cssFile}: no --brand-orange-ink, the orange that is safe for small text`);
}

// Source
const files = [];
(function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "dist", ".next", "build", "coverage"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(tsx?|jsx?|css|html)$/.test(entry.name)) files.push(full);
  }
})(path.join(app, fs.existsSync(path.join(app, "src")) ? "src" : "."));
if (fs.existsSync(path.join(app, "index.html"))) files.push(path.join(app, "index.html"));

const uiDir = apen && path.join(app, apen.aliases.ui.replace(/^[@~]/, fs.existsSync(path.join(app, "src")) ? "src" : "."));
const PALETTE = /\b(?:bg|text|border|ring|from|via|to|fill|stroke|divide|outline|shadow|decoration|accent|caret|placeholder)-(?:(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}|white|black)\b/g;
// Copies from before apen-ui 0.3.1 put status colours on their own tint, which is too faint to read in light mode.
const FAINT = { badge: /text-warning"/, alert: /text-warning"/, "stat-card": /bg-success\/12 text-success"/, sidebar: /data-\[active=true\]:text-primary/ };
for (const [name, old] of Object.entries(FAINT)) {
  const file = uiDir && [`${name}.tsx`, `${name}.jsx`].map((base) => path.join(uiDir, base)).find((full) => fs.existsSync(full));
  if (file && old.test(fs.readFileSync(file, "utf8"))) warnings.push(`${path.relative(app, file)}: text too faint in light mode. Update it with npx apen-ui@latest add ${name} --overwrite (this replaces edits made to the file)`);
}

const all = files.map((file) => fs.readFileSync(file, "utf8")).join("\n");
if (!/quicksand/i.test(all)) errors.push("Quicksand is not loaded (headings)");
if (!/jakarta/i.test(all)) errors.push("Plus Jakarta Sans is not loaded (text)");

for (const file of files) {
  if (uiDir && file.startsWith(uiDir + path.sep)) continue; // Apen UI's own files stay as published.
  const name = path.relative(app, file);
  const isTheme = cssFile && file === path.join(app, cssFile);
  const isArt = /logo|icon|illustration|mark|banner/i.test(path.basename(file)); // Drawings carry their own colours.
  fs.readFileSync(file, "utf8").split("\n").forEach((line, index) => {
    const where = `${name}:${index + 1}`;
    if (/Scaffolded with create-apen|Apen Apps starter/.test(line)) errors.push(`${where}: starter text left in the app`);
    if (!/\.(tsx|jsx|html)$/.test(file)) {
      if (/\.css$/.test(file) && !isTheme && /#[0-9a-f]{3,8}\b/i.test(line)) warnings.push(`${where}: colour outside the theme file`);
      return;
    }
    // White text is fine on the gradient and on solid status colours.
    const raw = [...new Set(line.match(PALETTE) ?? [])].filter((name) => name !== "text-white");
    const plain = raw.filter((name) => /-(white|black)$/.test(name));
    const palette = raw.filter((name) => !plain.includes(name));
    if (palette.length) errors.push(`${where}: ${palette.join(", ")}: use theme tokens (bg-card, text-muted-foreground, ...)`);
    if (plain.length) warnings.push(`${where}: ${plain.join(", ")}: right only where it must ignore dark mode (a QR code, print, on the gradient)`);
    if (!isArt && /["'`[(:\s]#(?:[0-9a-f]{6}|[0-9a-f]{3})\b(?!;)/i.test(line) && !/href=["']#/.test(line)) warnings.push(`${where}: colour written by hand`);
    if (/\btext-brand-(orange|blue)\b(?!-ink)/.test(line)) warnings.push(`${where}: plain brand colour as text. Use text-brand-*-ink unless it is large (24px, or 19px bold)`);
    if (/<img\b(?![^>]*\balt=)[^>]*>/.test(line)) errors.push(`${where}: <img> without alt`);
  });
}

const show = (list, mark) => {
  for (const item of list.slice(0, 60)) console.log(`${mark} ${item}`);
  if (list.length > 60) console.log(`  ... and ${list.length - 60} more`);
};
show(errors, "✖");
show(warnings, "!");
console.log(errors.length || warnings.length ? `\n${errors.length} error(s), ${warnings.length} warning(s)` : "✔ On brand");
process.exit(errors.length ? 1 : 0);
