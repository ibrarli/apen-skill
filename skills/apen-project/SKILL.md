---
name: apen-project
description: Build a new project for Apen Apps from idea to live, in the Apen brand, with create-apen, apen-ui and apen-icons. Runs the whole job - plan, design, implement, security check, QA, README, GitHub and deploy. Use whenever someone wants to start, scaffold, plan or build a new app, website, dashboard, SaaS, CRM, internal tool, landing page or client project, even if they only say "new project" or "make me an app for X" and don't mention Apen. Also use to bring an existing app onto the Apen brand, to check one against it, or to run a single step such as the security check, QA or release of an Apen project. Not for small fixes or single features in a project that is already set up; that project's own AGENTS.md covers those.
---

# Apen project

Takes a project from an idea to a live site that looks and works like the rest of the Apen family.

Read each reference when its step starts, not before. `<skill>` below is the folder this file is in.

| Step | Result | Read |
| --- | --- | --- |
| 1. Plan | An agreed, one-page plan | [stack.md](references/stack.md) |
| 2. Design | Pages, navigation, components, states | [design.md](references/design.md), [brand.md](references/brand.md) |
| 3. Implement | Working software on the real stack | [stack.md](references/stack.md) |
| 4. Security check | Findings fixed, list of what was tested | [security.md](references/security.md) |
| 5. QA | Every journey works, seen in a browser | [qa.md](references/qa.md) |
| 6. README and GitHub | A repository a stranger can use | [readme.md](references/readme.md), [deploy.md](references/deploy.md) |
| 7. Deploy | Live, checked, with a way back | [deploy.md](references/deploy.md) |

Track the steps in a task list when there is one. If only one step was asked for, do that one. If the project already exists, start by reading its `AGENTS.md`, then join at the right step.

## 1. Plan

Find out what it is for, who uses it, and what they must be able to do. Work out what you can from the request, existing files and similar Apen projects, then ask what is left **in one go**, with your suggestion for each. Usually that is at most four or five questions: the people and their roles, what the first version must do, Apen brand or a client's, public or private repository, and where it goes live.

Write the plan on about a page:

- **Purpose** in one sentence, and who it is for
- **First version**: the journeys it must support. **Later**: what is left out on purpose
- **Roles** and what each can see and do
- **Pages** and **data** (main records and how they relate)
- **Stack** and scaffold command, with the reason if it isn't the default
- **Brand**: Apen, or the client's
- **Repository**: owner, name, public or private, license
- **Goes live at**: target and domain
- **Risks** and open questions: personal data, payments, outside services, costs

Suggest a public repository for open-source tools and demos, and a private one for client work, commercial products and anything holding private data.

**Stop here for a yes.** It is the cheapest moment to change direction. The yes covers what the plan names, including creating that repository with that visibility and deploying to that target, so don't ask again later for those. Ask when something new comes up: paid services, a different server, real customer data, publishing to npm, changing DNS, deleting anything. If the person already said to go ahead with everything, show the plan and continue.

Save it as `docs/plan.md` in the project, without private details if the repository is public.

## 2. Design

Turn the plan into the list in design.md ("What to hand over"). Reuse the Apen shell and components; spend the effort on the one or two screens that are the product. Run `npx apen-ui@latest list` so the design uses what exists.

## 3. Implement

```bash
npx --yes create-apen@latest --help          # flags change between versions
npx --yes create-apen@latest my-app --preset pern --extras docker,prettier,ci,env,apen-ui,apen-icons --ai agents,claude,skills,mcp --yes
node <skill>/scripts/setup-apen-ui.mjs my-app/frontend sidebar stat-card table
```

stack.md explains the choices and what the scaffold leaves to you. Then:

1. Replace the starter screens and remove the open `users` example. Commit.
2. Build the shell: navigation, theme toggle, sign-in, the shared loading, error and empty states.
3. Build one journey at a time, from database to screen, and use it before starting the next. Finished means it works with real requests, handles its empty and error states, and has tests for its rules and permissions.
4. Commit after each one. Keep `AGENTS.md` and `.env.example` true.

Made-up data is fine in seeds, clearly sample data. Never leave a button that does nothing or a number that isn't real: build it, or leave it out and say so.

## 4. Security check

Work through security.md against the running app. Serious findings are fixed before going on; they are not a note for later.

## 5. QA

Work through qa.md. Look at the screens yourself at phone and desktop size, light and dark, and run:

```bash
node <skill>/scripts/check-brand.mjs my-app/frontend
```

Go back to step 3 for what fails, and repeat the checks that the fix could affect.

## 6. README and GitHub

Write the README, draw the banner, then, before anything is pushed:

```bash
node <skill>/scripts/check-publish.mjs my-app
```

It has to pass. Then create the repository as planned and wait for CI to go green.

## 7. Deploy

Follow deploy.md for the target in the plan, then do its "After every deploy" list on the live address. If the checks fail, go back to the last good version first and look for the cause after.

When sign-in, a code, a payment or a DNS change is needed, say exactly what to do and continue with everything that doesn't depend on it.

## Finish

Report in a few lines: the live address, the repository, what it does, what was tested and how, what was found and fixed, and what is left or untested. Include how to run it and how to deploy a change. Never claim a check that wasn't run.
