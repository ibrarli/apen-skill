# Security check

Work through this before the first deploy, and again for any change to sign-in, permissions, uploads or payments. Try each thing on the running app where you can: reading the code shows intent, a request shows what happens.

Report what you checked, what you found, what you fixed and what is left. Never write "secure": write what was tested.

## 1. Secrets

- `.env` files are ignored by git and only `.env.example` is committed, with placeholders.
- Nothing secret is in the browser bundle. Everything named `VITE_*`, `NEXT_PUBLIC_*` or `EXPO_PUBLIC_*` is public. Build, then search `dist/` or `.next/static/` for key names.
- Production secrets are new, random (`openssl rand -hex 32`) and different from development. The app refuses to start without them instead of falling back to a default.
- `node <skill>/scripts/check-publish.mjs <repo>` passes. It reads the history as well. A secret that was ever committed is spent: replace it at its source first, then clean the history.

## 2. Who can do what

Most real holes are here.

- Every route needs a session unless it is on a short list of public ones. Deny by default.
- Every read and write checks that **this** person may touch **this** record, on the server. Hiding a button is not a check.
- With two accounts (and two organisations, if the app has them), ask for the other's record by id: expect 404. Do it for reading, changing, deleting, files and exports. Keep these as automated tests.
- A person cannot change their own role, price, owner or organisation by adding a field to the request. Accept only listed fields.
- The scaffold's open `/api/users` is gone or behind sign-in.

## 3. Signing in

- Passwords are hashed with argon2id, scrypt or bcrypt. Prefer a maintained library or provider to writing your own.
- Sessions are in `HttpOnly`, `Secure`, `SameSite=Lax` cookies, not `localStorage`. A new session id on sign-in, and sign-out ends it on the server.
- Sign-in, sign-up, reset and code entry are rate limited by address and by account.
- The answer is the same whether or not an email exists. Reset links are random, single use and expire within the hour.
- State-changing requests are safe from other sites: `SameSite` cookies plus an `Origin` check.

## 4. Input and output

- Every body, query and parameter goes through a schema on the server, with lengths and ranges.
- SQL only with parameters. Column names and sort orders come from a fixed list.
- No `dangerouslySetInnerHTML` or `v-html` with text people typed, unless it is sanitised.
- Uploads: limit size and type, check the content and not just the name, give files random names, and serve them so they cannot run (`Content-Disposition: attachment` or another domain).
- If the server fetches addresses people give it, block private and local ones.
- Errors shown to people never contain stack traces, SQL or file paths.

## 5. Web server

- HTTPS only, HTTP redirects. `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and a `Content-Security-Policy` with no `unsafe-inline` scripts. `helmet` covers the API only; the pages come from nginx or Next.js, so set them there too. Start with:

  ```
  default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
  ```

  Next.js puts inline scripts in its pages, so it needs a nonce; see its CSP guide.
- CORS is off or lists exact origins.
- Behind nginx, Express needs `app.set("trust proxy", 1)`, matched to the number of proxies. Without it, every visitor shares one rate limit; with a wrong value, anyone can dodge it.
- The database and internal ports are not reachable from the internet.

## 6. Dependencies and data

- `npm audit --omit=dev` in every app. Fix high and critical. Explain any that stay.
- Lock files are committed and CI uses `npm ci`.
- Logs hold no passwords, tokens, cookies or full card numbers.
- Collect only what is needed. Know where personal data sits, how to export it and how to delete it.
- Backups run on their own, and one restore has been tried.
- AI features: the key stays on the server, each person has a limit, what the model returns is treated as untrusted input, and nothing it suggests is saved or sent without a check.

## Tools

If the agent has `/security-review` and `/code-review`, run them on the branch as well. They read the diff; the checks above test the running app. Both are needed.
