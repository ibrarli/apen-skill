<p align="center">
  <a href="https://www.apenapps.com">
    <img alt="apen-skill by Apen Apps: take a project from idea to live, in the Apen Apps brand, with one skill" src=".github/assets/banner.svg" width="100%">
  </a>
</p>

<p align="center">
  <img alt="Agent skill" src="https://img.shields.io/badge/agent-skill-f15a29">
  <img alt="Node 20 or newer" src="https://img.shields.io/badge/node-20%2B-339933?logo=nodedotjs&amp;logoColor=white">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-blue"></a>
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#use-it">Use it</a> ·
  <a href="#what-happens">What happens</a> ·
  <a href="#scripts">Scripts</a> ·
  <a href="#your-own-servers">Your own servers</a> ·
  <a href="https://www.apenapps.com">apenapps.com</a>
</p>

---

# apen-skill

A skill for [Claude Code](https://claude.com/claude-code) that builds a new project the way [Apen Apps](https://www.apenapps.com) does: plan, design, implement, security check, QA, README, GitHub and deploy. Every project starts from the same packages and follows the same [brand](https://www.apenapps.com/brand).

| Package | What it brings |
| --- | --- |
| [create-apen](https://www.npmjs.com/package/create-apen) | The project: frontend, API, database, Docker, CI and docs |
| [apen-ui](https://www.npmjs.com/package/apen-ui) | Rounded, dashboard-ready React components and the theme |
| [apen-icons](https://www.npmjs.com/package/apen-icons) | One icon set on one grid |

## Install

You need Node.js 20 or newer and git. [GitHub CLI](https://cli.github.com) and Docker are needed for the last steps of a project.

```bash
git clone https://github.com/ibrarli/apen-skill.git
mkdir -p ~/.claude/skills
ln -s "$PWD/apen-skill/skills/apen-project" ~/.claude/skills/apen-project
```

Start a new Claude Code session and type `/apen-project`. To update, run `git pull` in the cloned folder.

On Windows, copy `skills/apen-project` into `%USERPROFILE%\.claude\skills\` instead of linking it. For one repository only, copy it into that repository's `.claude/skills/`.

## Use it

Say what you want to build:

```
/apen-project a booking app for a barber shop: customers pick a time, staff see their day
```

It also starts by itself when you ask for a new app, site or dashboard. You can ask for one step of an existing project:

```
/apen-project run the security check on this app
/apen-project move this dashboard onto the Apen brand
```

## What happens

| Step | What you get |
| --- | --- |
| **1. Plan** | One page: purpose, first version, roles, pages, stack, repository and where it goes live. It waits for your yes. |
| **2. Design** | Pages, navigation and components from Apen UI, with every state: loading, empty, error |
| **3. Implement** | A `create-apen` project with the brand set up, built one journey at a time, with tests |
| **4. Security check** | Secrets, permissions, sign-in, input, headers and dependencies, tried on the running app |
| **5. QA** | Every journey as every role, on phone and desktop, in light and dark, plus accessibility and speed |
| **6. README and GitHub** | A README with a banner, a scan for secrets, then the repository |
| **7. Deploy** | Your server, Vercel or npm, checked on the live address, with a way back |

The yes to the plan covers what the plan names. It asks again for anything new, such as a paid service, real customer data or a DNS change.

## Scripts

They work without Claude too. Run them from the cloned folder; none needs an install.

| Script | What it does |
| --- | --- |
| `setup-apen-ui.mjs <app> [component ...]` | Puts the theme, components, icons, fonts, dark mode and favicon into a new React or Next.js app |
| `check-brand.mjs <app>` | Finds hard-coded colours, other icon or component libraries, missing fonts and leftover starter text |
| `check-publish.mjs <repo>` | Looks for keys, passwords, private files and server addresses in the files and the whole git history |
| `make-banner.mjs --title ... --line1 ...` | Draws a README banner like the one above |

```bash
npx create-apen@latest my-app --preset pern --yes
node skills/apen-project/scripts/setup-apen-ui.mjs my-app/frontend sidebar stat-card table
node skills/apen-project/scripts/check-brand.mjs my-app/frontend
```

On a new project the last command reports the starter screens, which are yours to replace.

`check-publish.mjs` knows common key formats. It is a safety net and not a guarantee, and it also runs [gitleaks](https://github.com/gitleaks/gitleaks) when that is installed.

## Your own servers

This repository has no hosts, ports or domains in it. Write yours in `~/.config/apen/deploy.md`, in plain words, and the skill reads it before deploying:

```markdown
- Server: ssh deploy@203.0.113.10 (Ubuntu, Docker, nginx and certbot on the host)
- Apps live in /opt/<name>. Ports 3000 to 3010 are taken.
- New sites go on <name>.example.com
```

Keep passwords and keys out of it.

## Your own brand

Fork it and change `references/brand.md`, the files in `assets/logos/` and the colours in `scripts/`. The rest is not specific to Apen Apps.

## Layout

```
skills/apen-project/
├── SKILL.md            the steps, loaded when the skill starts
├── references/         one file per topic, read when its step starts
│   ├── brand.md        colours, type, logo, icons, words
│   ├── design.md       app shell, pages, components, accessibility
│   ├── stack.md        choosing a stack, scaffolding, code rules
│   ├── security.md     the security check
│   ├── qa.md           the quality check
│   ├── readme.md       how a README is written
│   └── deploy.md       GitHub, server, Vercel, npm
├── scripts/            the four scripts above
└── assets/logos/       official Apen Apps logos
```

## Contributing

Issues and pull requests are welcome. If you change a script, run it on a new `create-apen` project, both React and Next.js, and build the result.

## License

Code and text: [MIT](LICENSE) © [Apen Apps](https://www.apenapps.com).

The Apen Apps name, logos and mascot are not covered by the MIT license. Use them to refer to Apen Apps, following the [brand page](https://www.apenapps.com/brand).

---

<p align="center">
  Made by <a href="https://www.apenapps.com"><b>Apen Apps</b></a> · <a href="https://www.apenapps.com">www.apenapps.com</a>
</p>
