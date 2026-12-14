# Apen brand

Source of truth: <https://www.apenapps.com/brand>. If it disagrees with this file, the page wins.

## Contents

- [Colours](#colours) · [Gradient](#gradient) · [Type](#type) · [Shape and depth](#shape-and-depth) · [Logo](#logo) · [Icons](#icons) · [Mascot](#mascot) · [Words](#words) · [Client projects](#client-projects)

## Colours

| Name | Value | Use |
| --- | --- | --- |
| Brand Orange | `#f15a29` | Primary accent: main buttons, active state, focus ring |
| Brand Blue | `#00aeef` | Second accent: gradient, info |
| Dark Neutral | `#000000` | Dark backgrounds, mono logo |
| Light Neutral | `#ffffff` | Light backgrounds, mono logo |

In code use Apen UI's tokens, never hex values or Tailwind's palette (`bg-neutral-100`, `text-red-600`). Tokens are what make dark mode work without writing it twice.

| Need | Class |
| --- | --- |
| Page, text | `bg-background text-foreground` |
| Card, quiet fill | `bg-card`, `bg-muted` |
| Secondary text | `text-muted-foreground` |
| Main action | `bg-primary text-primary-foreground` |
| Status | the `Badge` and `Alert` variants, or `bg-success/12` and friends behind neutral text |
| Lines | `border-border`, `border-input` |

**Orange is a spice.** One main action per view, the current page, focus. If orange is everywhere, nothing stands out. Body text and icons stay neutral; a selected item can get a soft tint (`bg-primary/10`) behind neutral text.

**Contrast.** Measured against WCAG AA, which asks 4.5:1 for normal text and 3:1 for large text (24px, or 19px bold) and for controls:

| Pair | Ratio | So |
| --- | --- | --- |
| White on orange | 3.4:1 | Bold button labels and large text only, never a sentence |
| White on blue | 2.5:1 | Never text |
| Orange text on the page colour | 3.1:1 | Large headings only |
| `text-brand-orange-ink` (`#ad3a0f`, dark `#fb6f42`) | 5.7:1 or better | Orange for links and small text |
| `text-brand-blue-ink` (`#00649a`, dark `#00aeef`) | 5.8:1 or better | Blue for links and small text |
| `text-muted-foreground` | 5.3:1 or better | Fine for small text |

**Status colours are too light for small text in light mode** (amber is under 2:1, the others 2.3 to 3.4:1 on their own tint). `Badge`, `Alert`, `StatCardTrend` and the active sidebar link take care of it from apen-ui 0.3.1 on, so use those and don't override their text colour. For tinted text of your own, use the same half-and-half mix with the text colour, which passes in both themes:

```tsx
<span className="bg-warning/15 text-[color:color-mix(in_oklab,var(--warning)_50%,var(--foreground))]">Overdue</span>
```

Colour is never the only signal: the word, an icon or an arrow says it too. Projects made earlier have the old, faint copies; `scripts/check-brand.mjs` finds them and says how to update.

White on orange buttons is the brand's own choice, so keep it, and keep those labels short and semibold.

## Gradient

- In interfaces: `bg-brand-gradient` and `text-brand-gradient` (135°, orange to blue), from Apen UI.
- Artwork and banners: a straight horizontal line between the same two colours. The brand page shows it blue to orange; wordmarks and README banners run orange to blue.
- Use it for one thing per screen: the hero call to action, a progress bar, the logo, one word of a headline. Never behind paragraphs.

## Type

| Font | Where | Weights |
| --- | --- | --- |
| **Quicksand** | Headings, wordmarks, big numbers (`font-heading`; `h1` to `h6` get it automatically) | 500, 600, 700 |
| **Plus Jakarta Sans** | Everything else (`font-sans`, the default) | 400, 500, 600, 700 |

Self-host them (`next/font`, or `@fontsource-variable/*` with Vite) so pages load faster and visitors' addresses are not sent to Google. Page titles are `text-2xl md:text-3xl font-bold tracking-tight`. Marketing headlines go up to `text-5xl` or `text-6xl`.

## Shape and depth

- Rounded everywhere: buttons, inputs, tabs and badges are pills (`rounded-full`), cards `rounded-3xl`, menus and small tiles `rounded-2xl`.
- Surfaces separate by tone (a white card on a soft gray page) and `shadow-soft`, not by outlines. Keep borders for inputs and table rows.
- Space is generous: `p-6` in cards, `gap-6` between sections, `px-4 md:px-6` page gutters.
- Motion is short (150 to 300ms), eases out, plays once and respects `prefers-reduced-motion`.

## Logo

`assets/logos/` in this skill has the official SVGs. PNGs and stacked versions are on the brand page.

| File | Use on |
| --- | --- |
| `symbol_color_light`, `horizontal_color_light` | light backgrounds |
| `symbol_color_dark`, `horizontal_color_dark` | dark backgrounds |
| `*_mono_black`, `*_mono_white` | one-colour print, photos, coloured backgrounds |

- Use the files as they are. Don't redraw, recolour, stretch, outline or add effects, and don't generate a "similar" one.
- Give it room. The brand page sets no numbers; half the symbol's height of clear space and a height of at least 20px are safe defaults.
- **A new Apen product** gets its own mark: a simple shape that says what the product does, in the brand gradient, beside its name in Quicksand bold ("Apen" in the text colour, the product name in the gradient or the text colour). Mark only when the sidebar is collapsed. Draw it on a 256 grid, check it at 16px, and export `favicon.svg`, a 180px opaque `apple-touch-icon.png` and a 512px PNG.
- Until a product has a mark, the Apen symbol stands in as the favicon.

## Icons

[`apen-icons`](https://www.npmjs.com/package/apen-icons) only: one set, one 2px rounded stroke, 24px grid. No Lucide, Heroicons, Font Awesome, and no emoji as icons.

- 16px in buttons and menus, 18 to 20px in navigation, 22 to 24px in tiles. From 40px up add `absoluteStrokeWidth`.
- Icons take the text colour. A button with only an icon needs `aria-label`.
- Find names in `node_modules/apen-icons/icons/meta.json` (`category`, `tags`) instead of guessing: a wrong name is a build error.
- Missing one? Draw it with `createIcon` on the same grid and stroke.

## Mascot

A friendly character in the brand gradient, 16 poses on the brand page, each with a dark version for dark backgrounds. Good for empty states, onboarding, 404 pages and marketing. Keep it out of dense work screens, and use one per view.

## Words

- Plain and direct. Say what something does: "Send invoice", not "Submit".
- Sentence case for headings, buttons and labels. No exclamation marks in errors.
- Errors say what happened and what to do next. Empty states say what will appear here and offer the first action.
- The company is **Apen Apps**. Packages are lowercase: `create-apen`, `apen-ui`, `apen-icons`.
- Only claims that are true. No invented customers, numbers, reviews or certifications, even as filler.

## Client projects

When the project is for a client with a brand of their own, the client's logo, colours and fonts replace Apen's: change the tokens in the theme file (`--primary`, `--brand-orange`, `--brand-blue`, `--ring`, `--font-body`, `--font-display`) and everything follows. Apen UI, Apen Icons, the layout rules and the quality bar stay. Apen Apps appears only as a small "Built by Apen Apps" credit, when the client agrees. `scripts/check-brand.mjs` will report the changed colours; that is expected.
