# Deploy

## Contents

- [Where it goes](#where-it-goes) · [GitHub](#github) · [Own server with Docker](#own-server-with-docker) · [Deploy on push](#deploy-on-push) · [Vercel](#vercel) · [npm package](#npm-package) · [After every deploy](#after-every-deploy) · [Going back](#going-back)

## Where it goes

Read `~/.config/apen/deploy.md` first if it exists. It holds the private details this public skill cannot: servers, domains, ports in use, house rules. Never copy its contents into a repository, a README or a commit. If the plan didn't name a target, ask.

| Project | Good default |
| --- | --- |
| Full-stack product | Own server, Docker behind nginx |
| Next.js site with no database | Vercel, or the same server |
| Library or CLI | npm |

## GitHub

1. `node <skill>/scripts/check-publish.mjs .` has to pass. Read the warnings too: data files with real people in them, addresses of servers, paths from your computer. Do this **before** the first push, because history and forks outlive a deletion.
2. Create the repository with the visibility agreed in the plan:

   ```bash
   gh repo create <owner>/<name> --public --source . --remote origin \
     --description "<one sentence>" --homepage "https://<domain>" --push
   ```

   Use `--private` for client work, commercial products and anything with private data.
3. Add topics (`gh repo edit --add-topic apen-ui,react,...`). For public repositories turn on secret scanning with push protection and Dependabot alerts:

   ```bash
   gh api -X PATCH repos/<owner>/<name> --input - <<'JSON'
   {"security_and_analysis":{"secret_scanning":{"status":"enabled"},"secret_scanning_push_protection":{"status":"enabled"}}}
   JSON
   gh api -X PUT repos/<owner>/<name>/vulnerability-alerts
   ```
4. Wait for CI (`gh run watch`) and fix what fails. Open the repository page and read the README as a stranger would.

## Own server with Docker

The scaffold's `docker-compose.yml` is for development. Add `docker-compose.prod.yml` beside it. This one is for Express with PostgreSQL; match service names, ports and variables to the project, and keep the rule: the database has no public port, the apps listen on `127.0.0.1`, and a missing secret stops the start.

```yaml
# docker compose -p <name> -f docker-compose.yml -f docker-compose.prod.yml up -d --build
# Needs Docker Compose 2.24.4 or later for !reset and !override.
services:
  db:
    ports: !reset []
    environment: !override
      POSTGRES_USER: ${POSTGRES_USER:-app}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?set it in .env}
      POSTGRES_DB: ${POSTGRES_DB:-app}
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]

  backend:
    ports: !override
      - "127.0.0.1:${API_PORT:?set it in .env}:4000"
    environment: !override
      NODE_ENV: production
      PORT: "4000"
      CLIENT_URL: ${SITE_URL:?set it in .env}
      DATABASE_URL: postgres://${POSTGRES_USER:-app}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB:-app}

  frontend:
    ports: !override
      - "127.0.0.1:${WEB_PORT:?set it in .env}:80"
```

Use `openssl rand -hex 24` for `POSTGRES_PASSWORD`; other characters can break the URL. The `.env` is written on the server, `chmod 600`, and never leaves it. Try the file locally first with a throwaway `.env` and project name: it catches most mistakes before the server sees them.

On the server, other sites are usually running, so look before touching:

- `ss -ltnp` and `docker ps` for ports in use; pick two free ones. Give the project its own folder (`/opt/<name>`), Compose project name and nginx site.
- Never restart, remove or prune anything that belongs to another project. No bare `docker system prune`.
- nginx: `/api/` goes to the API port and everything else to the web port, with `Host`, `X-Forwarded-Proto`, and `X-Forwarded-For $remote_addr` set. Add the headers from security.md. `nginx -t` before `systemctl reload nginx`.
- DNS points at the server first, then `certbot --nginx -d <domain>`.
- Back up the database every night to somewhere else, and restore one once.

## Deploy on push

CI passes, then the same commit goes out. Make an SSH key for this alone and let it run only one script, so a leaked key cannot open a shell. In the server's `authorized_keys`:

```
restrict,command="/usr/local/bin/<name>-deploy" ssh-ed25519 AAAA... github-actions@<name>
```

The workflow job runs after the tests (`needs:`), only on `main`, with `concurrency` set so two deploys never overlap. It sends `git archive HEAD` over SSH and then requests the health address. The script on the server unpacks into a temporary folder, copies over the code while keeping `.env`, runs `up -d --build`, waits for the health check and exits with an error if it never answers.

Repository secrets: the host, the private key, and the server's host key from `ssh-keyscan`, checked against the server. Never turn off host key checking.

## Vercel

`vercel link`, set variables with `vercel env add` (production and preview separately), `vercel` for a preview, look at it, then `vercel --prod`. Add the domain last.

## npm package

`npm pack --dry-run` and read the file list, test the packed file in an empty project, bump the version, update the changelog, tag, then `npm publish`. A version cannot be reused, so this needs a yes every time. Signing in and one-time codes are for the person to do.

## After every deploy

1. The health address answers over HTTPS, and `http://` redirects.
2. Open the live site, sign in, and do the main journey once. Remove test data afterwards.
3. `curl -sI` shows the security headers. From outside, the database port is closed.
4. Logs are quiet for a few minutes.
5. There is an uptime check, and someone gets its messages.

## Going back

Know the way back before going forward: keep the previous image or commit, and redeploy it if the checks fail. Take a database backup before any migration. Prefer migrations the old code can live with (add first, remove in a later release). If a deploy breaks the site, go back first and look for the cause after.
