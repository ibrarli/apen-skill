# Quality check

The question is "does it work for the person using it?", so use the app the way they would. A passing build is the start of this step, not the end of it.

Keep a short list as you go: what you did, what you expected, what happened. Fix, then repeat the check that failed.

## 1. Automatic

```bash
npm run typecheck          # in each app
npm test                   # in each app that has tests
npm run build              # in each app
docker compose build       # if it ships in Docker: Linux finds what macOS hides
node <skill>/scripts/check-brand.mjs <frontend>
```

Tests worth having before a first release, in this order: permissions (someone else's record is a 404), money and dates, each main journey through the API, and any rule that would hurt if it broke. Skip tests that only repeat the code.

## 2. In the browser

Start the app with realistic made-up data: enough rows to fill a page, one very long name, one empty account. Then, with the browser tools at hand (Playwright, a browser pane) or by hand, go through every main journey from the plan **as each role**: sign up or in, create, find, change, delete, sign out.

Look at each main screen, with screenshots you actually open:

| | Check |
| --- | --- |
| Sizes | 390, 768 and 1440px wide. Nothing scrolls sideways, nothing overlaps or is cut off |
| Themes | Light and dark. No white flash on load, no unreadable text |
| States | Loading, empty, error (stop the API), no matches, long text, many rows |
| Keyboard | Tab through it: visible focus, sensible order, Escape closes dialogs, Enter submits |
| Console | No errors, no failed requests, no hydration warnings |
| Forms | Empty, wrong and very long input, double click on Save, the back button |
| Addresses | Refresh on an inner page, open a link while signed out, a page that doesn't exist |

Compare with the brand: Quicksand headings, Plus Jakarta Sans text, pills and `rounded-3xl` cards, one orange action per view, the gradient used once, Apen Icons only.

For accessibility, run axe (`@axe-core/playwright`) on the main screens and fix serious and critical findings. White on orange buttons will be reported for contrast; that is the brand's choice (see brand.md). Everything else is real.

## 3. Speed

For public pages run Lighthouse on the production build, phone profile: aim for 90 or more in every category and LCP under 2.5s. Usual fixes: image sizes and formats, fewer fonts and weights, loading routes when needed. For the API, look for a query per row and missing indexes on columns used to filter and join.

## 4. Public pages

Title and description on each page, one `h1`, a social image (1200 x 630), `sitemap.xml`, `robots.txt`, canonical addresses, a branded 404, and a contact form that really delivers.

## Done

Every journey in the plan works for every role, no known serious bug is open, and anything left is written down with its effect. Say what was **not** tested, for example Safari on a real iPhone.
