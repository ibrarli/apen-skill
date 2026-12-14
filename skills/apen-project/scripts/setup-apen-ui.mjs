#!/usr/bin/env node
// Puts the Apen brand into a freshly scaffolded React (Vite) or Next.js app:
// apen-ui theme and components, apen-icons, Quicksand + Plus Jakarta Sans, dark mode and a favicon.
//
//   node setup-apen-ui.mjs <app-dir> [component ...]
//
// Safe to run again: anything already in place is left alone, and files you have changed are not overwritten.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const CORE = ["button", "card", "input", "label", "badge", "alert", "skeleton", "dialog", "dropdown-menu", "tooltip"];
const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const [target, ...extra] = process.argv.slice(2);
if (!target || target.startsWith("-")) {
  console.log("Usage: node setup-apen-ui.mjs <app-dir> [component ...]\n\nAlways adds: " + CORE.join(", "));
  process.exit(target ? 0 : 1);
}

const app = path.resolve(target);
const at = (...parts) => path.join(app, ...parts);
const exists = (file) => fs.existsSync(at(file));
const read = (file) => fs.readFileSync(at(file), "utf8");
const write = (file, text) => {
  fs.mkdirSync(path.dirname(at(file)), { recursive: true });
  fs.writeFileSync(at(file), text);
};
const done = (message) => console.log(`✔ ${message}`);
const todo = [];
const fail = (message) => {
  console.error(`✖ ${message}`);
  process.exit(1);
};

if (!exists("package.json")) fail(`No package.json in ${app}. Pass the frontend folder, not the repo root.`);
const packages = () => {
  const { dependencies = {}, devDependencies = {} } = JSON.parse(read("package.json"));
  return { ...dependencies, ...devDependencies };
};
const deps = packages();
if (!deps.react && exists("frontend/package.json")) fail(`This is the repo root. Pass its frontend folder: ${path.join(target, "frontend")}`);
if (!deps.react) fail("Apen UI is for React and Next.js. For Vue or Expo, follow references/stack.md.");
if (deps.expo || deps["react-native"]) fail("This is an Expo app. Apen UI is web only; follow references/stack.md.");
if (!deps.tailwindcss) fail("Apen UI needs Tailwind CSS v4. Scaffold with the Tailwind styling option.");
const isNext = Boolean(deps.next);

const lockDir = [app, path.dirname(app)];
const hasLock = (name) => lockDir.some((dir) => fs.existsSync(path.join(dir, name)));
const pm = hasLock("pnpm-lock.yaml") ? "pnpm" : hasLock("yarn.lock") ? "yarn" : hasLock("bun.lock") || hasLock("bun.lockb") ? "bun" : "npm";

function run(command, args) {
  console.log(`\n$ ${command} ${args.join(" ")}`);
  const { status } = spawnSync(command, args, { cwd: app, stdio: "inherit" });
  if (status !== 0) fail(`${command} ${args[0]} failed`);
}

/** Every source file under src/, skipping dependencies and builds. */
function sources(dir = at("src"), files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) sources(full, files);
    else if (/\.(tsx?|jsx?)$/.test(entry.name)) files.push(full);
  }
  return files;
}

// 1. Where components and cn() belong in this folder structure.
const shared = exists("src/shared");
const atomic = exists("src/components/atoms");
const uiDir = shared ? "shared/components/ui" : atomic ? "components/atoms" : "components/ui";
const utils = shared ? "shared/lib/utils" : "lib/utils";
const ts = exists("tsconfig.json");
const ext = ts ? "ts" : "js";

if (!exists("apen.json")) {
  // The starter Button and cn() stand in for Apen UI's. The starter Button.tsx also has to go before button.tsx
  // arrives: macOS and Windows treat the two names as one file, Linux (CI, Docker) does not. Git has to forget the
  // old name too, or it commits the new file as Button.tsx and the build breaks only on Linux.
  for (const name of [`Button.${ext}x`, `button.${ext}x`]) {
    const file = `src/${uiDir}/${name}`;
    if (!exists(file) || !read(file).includes("from-[#00aeef] to-[#f15a29]")) continue;
    fs.rmSync(at(file));
    spawnSync("git", ["rm", "--cached", "--quiet", "--ignore-unmatch", `src/${uiDir}/Button.${ext}x`], { cwd: app, stdio: "ignore" });
  }
  const utilsFile = `src/${utils}.${ext}`;
  const starterCn = exists(utilsFile) && /filter\(Boolean\)\.join\(" "\)/.test(read(utilsFile));
  if (starterCn) fs.rmSync(at(utilsFile));
  else if (exists(utilsFile)) todo.push(`${utilsFile} was changed by hand: make its cn() use clsx + tailwind-merge.`);

  run("npx", ["--yes", "apen-ui@latest", "init", "--yes"]);

  // init only knows the default folders, so move its cn() and point the aliases at this structure.
  const created = `src/lib/utils.${ext}`;
  if (utilsFile !== created && exists(created)) {
    if (!exists(utilsFile)) write(utilsFile, read(created));
    fs.rmSync(at(created));
    if (fs.readdirSync(at("src/lib")).length === 0) fs.rmdirSync(at("src/lib"));
  }
  const config = JSON.parse(read("apen.json"));
  config.aliases = { components: `@/${path.posix.dirname(uiDir)}`, ui: `@/${uiDir}`, utils: `@/${utils}` };
  write("apen.json", JSON.stringify(config, null, 2) + "\n");
  done("apen.json points at this project's folders");
} else {
  done("apen.json is already there, keeping it");
}

// 2. Components and icons.
const wanted = [...new Set([...CORE, ...extra])];
// create-apen copies components from the apen-ui version it was released with, which can be older than the latest.
// Files nobody has touched since the scaffold commit are replaced; everything else is left alone.
const uiPath = `src/${JSON.parse(read("apen.json")).aliases.ui.replace(/^[@~]\//, "")}`;
const gitOutput = (...args) => spawnSync("git", args, { cwd: app, encoding: "utf8" }).stdout?.trim() ?? "";
const untouched = wanted.filter((name) => {
  const file = `${uiPath}/${name}.${ext}x`;
  return exists(file) && !gitOutput("status", "--porcelain", "--", file) && gitOutput("log", "-1", "--format=%s", "--", file) === "chore: scaffold project with create-apen";
});
if (untouched.length) run("npx", ["--yes", "apen-ui@latest", "add", ...untouched, "--overwrite", "--yes"]);
run("npx", ["--yes", "apen-ui@latest", "add", ...wanted, "--yes"]);
const missing = ["apen-icons", ...(isNext ? [] : ["@fontsource-variable/quicksand", "@fontsource-variable/plus-jakarta-sans"])]
  .filter((name) => !packages()[name]);
if (missing.length) run(pm, [pm === "npm" ? "install" : "add", ...missing]);

// The starter imports ui/Button; Apen UI's file is ui/button.
const { ui } = JSON.parse(read("apen.json")).aliases;
for (const file of sources()) {
  const code = fs.readFileSync(file, "utf8");
  const fixed = code.replaceAll(`"${ui}/Button"`, `"${ui}/button"`);
  if (fixed !== code) fs.writeFileSync(file, fixed);
}

// 3. Fonts, and text-safe brand colours, in the theme file.
const cssFile = JSON.parse(read("apen.json")).css;
let css = read(cssFile);
// The scaffold's own @theme block sets --font-sans and the brand colours again, after Apen UI's. Left in, it wins.
css = css.replace(/\n*@theme \{\s*--color-brand-blue: #00aeef;\s*--color-brand-orange: #f15a29;\s*--font-sans:[^;]*;\s*\}\n*/, "\n");
if (!isNext && !css.includes("@fontsource-variable/quicksand")) {
  css = css
    .replace('@import "tailwindcss";', '@import "tailwindcss";\n@import "@fontsource-variable/plus-jakarta-sans";\n@import "@fontsource-variable/quicksand";')
    .replace(":root {", ':root {\n  --font-jakarta: "Plus Jakarta Sans Variable";\n  --font-quicksand: "Quicksand Variable";\n');
}
if (!css.includes("--brand-orange-ink")) {
  css = `${css.trimEnd()}

/* Brand colours for text. The plain orange and blue are too light for small text; these reach WCAG AA (4.5:1). */
:root {
  --brand-orange-ink: #ad3a0f;
  --brand-blue-ink: #00649a;
}
.dark {
  --brand-orange-ink: #fb6f42;
  --brand-blue-ink: #00aeef;
}
@theme inline {
  --color-brand-orange-ink: var(--brand-orange-ink);
  --color-brand-blue-ink: var(--brand-blue-ink);
}
`;
}
write(cssFile, css);
done(`Theme and fonts set in ${cssFile}`);

// 4. Dark mode before the first paint. A file instead of an inline script, so a strict CSP can stay strict.
if (!exists("public/theme.js")) {
  write(
    "public/theme.js",
    `// Runs before the first paint so dark mode does not flash white. Toggling writes "light" or "dark" to localStorage.theme.
(function () {
  var theme = null;
  try { theme = localStorage.getItem("theme"); } catch (e) {}
  var dark = theme ? theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
})();
`
  );
}

const symbol = path.join(SKILL_DIR, "assets/logos/symbol_color_light.svg");
if (isNext) {
  const layout = ["src/app/layout.tsx", "src/app/layout.jsx", "app/layout.tsx", "app/layout.jsx"].find(exists);
  if (layout) {
    let code = read(layout);
    if (!code.includes("--font-quicksand") && code.includes('<html lang="en">')) {
      code = code
        .replace(/((?:^import .*\n)+)/m, `import { Plus_Jakarta_Sans, Quicksand } from "next/font/google";\n$1
const quicksand = Quicksand({ subsets: ["latin"], variable: "--font-quicksand" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
`)
        .replace('<html lang="en">', '<html lang="en" className={`${quicksand.variable} ${jakarta.variable}`}>');
    }
    if (!code.includes("/theme.js") && !/<head[\s>]/.test(code)) {
      // theme.js changes the class before React starts, which is why <html> needs suppressHydrationWarning.
      code = code.replace(/<html\b([^>]*)>/, (_, attributes) =>
        `<html${attributes}${attributes.includes("suppressHydrationWarning") ? "" : " suppressHydrationWarning"}>
      <head>
        <script src="/theme.js" />
      </head>`);
    }
    write(layout, code);
    if (!code.includes("--font-quicksand")) todo.push(`${layout}: load Quicksand and Plus Jakarta Sans with next/font as --font-quicksand and --font-jakarta.`);
    if (!code.includes("/theme.js")) todo.push(`${layout}: add <script src="/theme.js" /> to <head> and suppressHydrationWarning to <html>.`);
    done(`Checked fonts and theme script in ${layout}`);
  }
  const iconDir = layout ? path.dirname(layout) : "src/app";
  if (!exists(`${iconDir}/icon.svg`) && !exists(`${iconDir}/favicon.ico`)) fs.copyFileSync(symbol, at(iconDir, "icon.svg"));
} else if (exists("index.html")) {
  let html = read("index.html")
    .replace(/\s*<link[^>]+fonts\.g(?:oogleapis|static)\.com[^>]*>/g, "");
  if (!html.includes("/theme.js")) html = html.replace("</title>", '</title>\n    <script src="/theme.js"></script>');
  if (!/rel="icon"/.test(html)) {
    html = html.replace("<title>", '<link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <title>');
    if (!exists("public/favicon.svg")) fs.copyFileSync(symbol, at("public/favicon.svg"));
  }
  write("index.html", html);
  done("Fonts are self-hosted, theme script and favicon are in index.html");
}

todo.push("Replace the starter home page, header, user cards and 404 page: they still use the scaffold's own colours. check-brand.mjs lists them.");
console.log("\nStill to do by hand:");
for (const item of todo) console.log(`  - ${item}`);
