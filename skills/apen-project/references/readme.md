# README

Written for someone who has never seen the project: what it is, what it looks like, how to run it. Everything in it has to be true today, and every command has to have been run.

## The banner

```bash
node <skill>/scripts/make-banner.mjs --title "Apen Desk" \
  --line1 "Support tickets for small teams," --line2 "from first email to solved." \
  --chips "React,Express,PostgreSQL,Docker" --window "desk.example.com" \
  --rows "New today|12 tickets;Waiting|3;Solved this week|48" \
  --out .github/assets/banner.svg
```

Open it and look: text must not run into the window or out of it. Add `--open-source` for public repositories and `--command "npx ..."` for tools. Numbers in the window should read as sample data. For a client's brand, use their own banner instead.

## Order

```markdown
<p align="center">
  <a href="https://<site>"><img alt="<Name> by Apen Apps: <what it does>" src=".github/assets/banner.svg" width="100%"></a>
</p>

<p align="center">
  <!-- Badges that say something true: CI, npm version, license, main stack. Six at most. -->
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> · <a href="#features">Features</a> · <a href="#deploying">Deploying</a> · <a href="https://<site>"><site></a>
</p>

---

# <Name>

<Two or three sentences: what it does, for whom, and why it exists.>

> Scaffolded with [create-apen](https://www.npmjs.com/package/create-apen), built with [apen-ui](https://www.npmjs.com/package/apen-ui) and [apen-icons](https://www.npmjs.com/package/apen-icons) by [Apen Apps](https://www.apenapps.com).

<One real screenshot, light theme, made-up data. Two if dark mode matters.>

## Features            what people can do, grouped, one line each
## Quick start         requirements, then the fewest commands from clone to running
## Configuration       table: variable, required or not, what it does, example
## How it fits together   folder tree and one request from screen to database
## Scripts             table
## Testing
## Deploying           how it goes live and how to go back, without private hosts or addresses
## Contributing        public repositories
## License
```

Leave out sections that would be empty. A small site needs five of these, not eleven.

## Check it

- Clone into an empty folder and follow the quick start, exactly as written.
- Images use relative paths, or full addresses when the README also shows on npm.
- `.env.example` and the configuration table match.
- No server addresses, real customers, passwords or personal emails. Demo sign-ins only if they belong to a public demo with nothing real in it.
- A public repository has a `LICENSE`. MIT is the house default for open source. For commercial products, ask.
- The GitHub description, website link and topics are set.
