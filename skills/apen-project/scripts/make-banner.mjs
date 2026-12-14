#!/usr/bin/env node
// Draws the README banner (1280x640 SVG) in the Apen Apps house style, the same as create-apen and apen-ui.
//
//   node make-banner.mjs --title "Apen Desk" --line1 "Support tickets for small teams," \
//     --line2 "from first email to solved." --chips "React,Express,PostgreSQL" \
//     --window "desk.example.com" --rows "New ticket|12 waiting;Solved today|34" --out .github/assets/banner.svg
//
//   --command "npx ..."   first line of the window, after a $ prompt
//   --rows "label|value;label|value"   up to 8 lines, label grey and value white
//   --open-source         footer says "Open source by Apen Apps" instead of "Built by Apen Apps"
//
// Quicksand and Plus Jakarta Sans are embedded, so it looks the same on GitHub. Needs a network connection once.
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";

const text = { type: "string" };
const { values: v } = parseArgs({
  options: { title: text, line1: text, line2: text, chips: text, window: text, command: text, rows: text, out: text, "open-source": { type: "boolean" } },
});
if (!v.title || !v.line1) {
  console.error('Needs --title and --line1. Example: --title "Apen Desk" --line1 "Support tickets for small teams,"');
  process.exit(1);
}
const out = path.resolve(v.out ?? ".github/assets/banner.svg");
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

async function font(name, family, weight) {
  const url = `https://cdn.jsdelivr.net/npm/@fontsource/${name}/files/${name}-latin-${weight}-normal.woff2`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not download ${url}: ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer()).toString("base64");
  return `@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${data}) format('woff2')}`;
}
const fonts = await Promise.all([font("quicksand", "AQ", 700), font("plus-jakarta-sans", "AJ5", 500), font("plus-jakarta-sans", "AJ7", 700)]);

// Widths are estimates from average letter widths, good enough to size the title and the chips.
const wide = (s, size, factor) => [...s].reduce((sum, c) => sum + (/[iljtfrI.,:;' |]/.test(c) ? 0.33 : /[mwMW]/.test(c) ? 0.9 : 0.6) * size * factor, 0);
const hasWindow = Boolean(v.window || v.command || v.rows);
const room = hasWindow ? 620 : 1100;
const titleSize = Math.min(104, Math.floor((104 * room) / wide(v.title, 104, 1)));
const titleWidth = Math.min(room, wide(v.title, titleSize, 1));
const lineSize = Math.min(25, Math.floor((25 * (room + 20)) / Math.max(wide(v.line1, 25, 0.95), wide(v.line2 ?? "", 25, 0.95))));

let x = 88;
const chips = (v.chips ?? "").split(",").map((s) => s.trim()).filter(Boolean).map((label) => {
  const width = wide(label, 16, 1) + 30;
  const chip = `<rect x="${x}" y="436" width="${width.toFixed(1)}" height="38" rx="19" fill="#17191c" stroke="#3c4043"/><text x="${(x + width / 2).toFixed(1)}" y="460" text-anchor="middle" class="chip">${esc(label)}</text>`;
  x += width + 8;
  return chip;
});
if (hasWindow && x > 730) console.warn("! The chips run under the window. Use fewer or shorter ones.");

const rows = (v.rows ?? "").split(";").map((s) => s.trim()).filter(Boolean).slice(0, 8);
let y = v.command ? 234 : 204;
const body = rows.map((row) => {
  const [label, value = ""] = row.split("|").map((s) => s.trim());
  if (label.length + value.length > 34) console.warn(`! Too long for the window: "${row}"`);
  const line = `<text x="772" y="${y}" class="mono"><tspan fill="#00aeef">◇</tspan>  <tspan fill="#9aa0a6">${esc(label)}</tspan> <tspan fill="#ffffff">${esc(value)}</tspan></text>`;
  y += 34;
  return line;
});
const height = Math.max(200, Math.min(420, y - 112 + 10));
const windowSvg = hasWindow
  ? `<g filter="url(#shadow)"><rect x="744" y="112" width="448" height="${height}" rx="18" fill="#17191c" stroke="#3c4043"/></g>
<path d="M762 113h412a17 17 0 0 1 17 17v28h-446v-28a17 17 0 0 1 17-17z" fill="#1e1f20"/><line x1="744" y1="158" x2="1192" y2="158" stroke="#3c4043"/>
<circle cx="770" cy="135" r="7" fill="#ff5f57"/><circle cx="794" cy="135" r="7" fill="#febc2e"/><circle cx="818" cy="135" r="7" fill="#28c840"/>
<text x="968" y="141" text-anchor="middle" class="mono" style="font-size:15px" fill="#9aa0a6">${esc(v.window ?? "~/projects")}</text>
${v.command ? `<text x="772" y="192" class="mono"><tspan fill="#f15a29">$</tspan><tspan fill="#ffffff"> ${esc(v.command)}</tspan></text>` : ""}
${body.join("\n")}`
  : "";

// The official lockup, untouched, as a nested SVG. Its class names and ids are prefixed so they cannot clash.
const logoFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../assets/logos/horizontal_color_dark.svg");
const logo = fs.readFileSync(logoFile, "utf8")
  .replace(/<\?xml[^>]*\?>\s*/, "")
  .replace(/\bcls-/g, "logo-")
  .replace(/linear-gradient(?=[-")]|\d)/g, "logo-gradient")
  .replace(/<svg id="[^"]*"/, '<svg x="88" y="72" width="250" height="47.2"');

const label = `${v.title} by Apen Apps: ${v.line1} ${v.line2 ?? ""}`.trim();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1280" height="640" viewBox="0 0 1280 640" role="img" aria-label="${esc(label)}">
<title>${esc(v.title)} by Apen Apps</title>
<defs>
<style>${fonts.join("\n")}
.title{font-family:'AQ','Quicksand',system-ui,sans-serif;font-weight:700;font-size:${titleSize}px;letter-spacing:-2px}
.sub{font-family:'AJ5','Plus Jakarta Sans',system-ui,sans-serif;font-weight:500;font-size:${lineSize}px}
.chip{font-family:'AJ7','Plus Jakarta Sans',system-ui,sans-serif;font-weight:700;font-size:16px;fill:#e8eaed}
.foot{font-family:'AJ5','Plus Jakarta Sans',system-ui,sans-serif;font-weight:500;font-size:18px}
.mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace;font-size:19px;white-space:pre}
</style>
<linearGradient id="brand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f15a29"/><stop offset="1" stop-color="#00aeef"/></linearGradient>
<linearGradient id="title" gradientUnits="userSpaceOnUse" x1="88" y1="0" x2="${Math.round(88 + titleWidth)}" y2="0"><stop offset="0" stop-color="#f15a29"/><stop offset="1" stop-color="#00aeef"/></linearGradient>
<radialGradient id="glow-o"><stop offset="0" stop-color="#f15a29" stop-opacity="0.30"/><stop offset="1" stop-color="#f15a29" stop-opacity="0"/></radialGradient>
<radialGradient id="glow-b"><stop offset="0" stop-color="#00aeef" stop-opacity="0.28"/><stop offset="1" stop-color="#00aeef" stop-opacity="0"/></radialGradient>
<pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#ffffff" fill-opacity="0.07"/></pattern>
<clipPath id="frame"><rect width="1280" height="640" rx="28"/></clipPath>
<filter id="shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="24" stdDeviation="28" flood-color="#000" flood-opacity="0.55"/></filter>
</defs>
<g clip-path="url(#frame)">
<rect width="1280" height="640" fill="#0a0a0a"/><rect width="1280" height="640" fill="url(#dots)"/>
<circle cx="120" cy="40" r="520" fill="url(#glow-o)"/><circle cx="1180" cy="620" r="560" fill="url(#glow-b)"/>
${logo}
<text x="84" y="292" class="title" fill="url(#title)">${esc(v.title)}</text>
<text x="88" y="346" class="sub" fill="#ffffff">${esc(v.line1)}</text>
${v.line2 ? `<text x="88" y="382" class="sub" fill="#9aa0a6">${esc(v.line2)}</text>` : ""}
${chips.join("")}
${windowSvg}
<text x="88" y="588" class="foot" fill="#9aa0a6">${v["open-source"] ? "Open source" : "Built"} by Apen Apps  ·  <tspan fill="#ffffff">www.apenapps.com</tspan></text>
<rect y="634" width="1280" height="6" fill="url(#brand)"/>
</g>
</svg>
`;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, svg);
console.log(`✔ ${path.relative(process.cwd(), out)} (${Math.round(svg.length / 1024)} KB)`);
