# Stack and code

## Contents

- [Choosing a stack](#choosing-a-stack) · [Scaffolding](#scaffolding) · [Putting the brand in](#putting-the-brand-in) · [What the scaffold leaves to you](#what-the-scaffold-leaves-to-you) · [How code is written](#how-code-is-written) · [Mobile and Vue](#mobile-and-vue)

## Choosing a stack

Pick the smallest one that does the job.

| Project | Scaffold | Notes |
| --- | --- | --- |
| Product with accounts and data (dashboard, CRM, booking, shop admin) | `--preset pern` | The default. React (Vite), Express, PostgreSQL |
| Same, with pages that must rank in search | `--preset next-express` | Next.js in front, Express API |
| Marketing site, portfolio, docs | `--type frontend --frontend next` | No backend until something needs one |
| Documents that vary in shape, or an existing MongoDB | `--preset mern` | |
| Team or client on .NET | `--preset next-dotnet` or `react-dotnet` | |
| Python work: data, models | `--preset vue-fastapi`, or `--type backend --backend fastapi` | Vue has no Apen UI |
| Phone app | `--preset expo-express` or `--type mobile` | See [Mobile and Vue](#mobile-and-vue) |
| A single static page or a small tool | `--type frontend --frontend react` | |

## Scaffolding

Always start from `create-apen`, so every project has the same shape. Check what the published version offers, since it changes:

```bash
npx --yes create-apen@latest --help
```

Then, from the folder that should hold the project:

```bash
npx --yes create-apen@latest my-app --preset pern \
  --extras docker,prettier,ci,env,apen-ui,apen-icons --ai agents,claude,skills,mcp --yes
```

- `apen-ui` and `apen-icons` need create-apen 0.4.0 or newer, and React or Next.js with Tailwind. Run the setup script below as well: create-apen copies components from the apen-ui version it was released with (0.4.0 has 0.2.2), and the script brings them up to date and adds what is missing.
- `--yes` gives feature-based folders, PascalCase components, TypeScript, Tailwind v4, TanStack Query and Zustand, and a layered backend. There are no flags for those choices. If the plan needs others, ask the person to run the command without `--yes`, or restructure right after scaffolding, before any feature exists.
- For a product with many areas, change the Express backend to one folder per module (`src/modules/<name>/` with routes, controller, service, repository, schema) before the first feature. Moving it later is a big change.
- Scaffolding a full-stack project runs `git init` and makes a first commit, unless it is already inside a repository.

## Putting the brand in

```bash
node <skill>/scripts/setup-apen-ui.mjs my-app/frontend sidebar stat-card table tabs
```

Pass the folder with the web app's `package.json` (the project root for a frontend-only project) and the extra components the design needs. Works with React (Vite) and Next.js, and running it again is safe. It:

- writes the Apen UI theme, `apen.json` with this project's folders, and the core components,
- updates components the scaffold copied, as long as they are unchanged since the scaffold commit. So run it before editing them; files you have changed are never replaced,
- installs `apen-icons` and self-hosts Quicksand and Plus Jakarta Sans,
- adds `--brand-orange-ink` and `--brand-blue-ink` for small text,
- adds `public/theme.js`, which sets dark mode before the first paint, and a favicon,
- removes the scaffold's stand-in button, in git too. `Button.tsx` and `button.tsx` are the same file on macOS and Windows but not on Linux, so a leftover passes locally and breaks CI.

More components later: `npx apen-ui@latest add <name>` in the same folder.

Dark mode toggle: switch the `dark` class on `document.documentElement` and write `light` or `dark` to `localStorage.theme`.

## What the scaffold leaves to you

It is a good start, not a finished app. Before building features, know that:

- The `users` example has **no sign-in**: anyone can list and create users. It is there to copy from. Delete it, or put it behind sign-in, before going live.
- The home page, header, user cards and 404 page use hard-coded colours and say "Scaffolded with create-apen". Replace them.
- There are no tests, and CI runs `npm install` and builds. Add tests, run them in CI, and switch to `npm ci`.
- Tables are created on start. Use numbered migration files as soon as there is real data.
- `docker-compose.yml` is for development: it publishes the database with the password `postgres`. [deploy.md](deploy.md) has the production file.
- There is no rate limit, no CSP on the web server and no `trust proxy`. [security.md](security.md) covers them.

## How code is written

The project's own `AGENTS.md` comes first. `create-apen` writes it, along with `/add-feature`, `/grill-me` and `/verify`: use them, and keep `AGENTS.md` true when folders, commands or variables change.

- **API**: `{ "data": ... }` on success, `{ "error": { "message": "..." } }` on failure, from one error handler.
- **Layers**: routes, then controller (parse with Zod, answer), service (rules and permissions), repository (SQL with parameters only).
- **Frontend**: components, hooks, API functions, one `apiClient`. Relative `/api` URLs. Features are imported through their `index`.
- **Server state** lives in TanStack Query. Zustand is for interface state such as an open panel.
- **Money** is stored as decimals or whole cents, never floats. **Time** is stored in UTC and shown in the person's or branch's time zone.
- **Types** are strict. No `any` to quiet an error.
- **Dependencies**: add one only when it saves real work, and look at its upkeep and size first.
- **Commits** are small, in the form `feat(invoices): add overdue filter`, as the person whose git account it is. No co-author or "generated with" lines.

## Mobile and Vue

Apen UI and Apen Icons are for React on the web.

- **Expo**: keep the same colours, radii, fonts (`expo-font` or `@expo-google-fonts/*`) and words in one theme file. `apen-icons` ships plain SVG files in its `icons/` folder; render those with `react-native-svg`. SVG gradients that use `xlink:href` come out black on Android, so copy the stops in.
- **Vue**: copy the token block of Apen UI's `apen.css` into the global stylesheet and build the few components needed on Reka UI. Use the SVG files for icons.
