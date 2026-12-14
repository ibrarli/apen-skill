# Design

How an Apen product is laid out and behaves. Colours, type and logo rules are in [brand.md](brand.md).

## Contents

- [The app shell](#the-app-shell) · [Pages](#pages) · [Component map](#component-map) · [Every state](#every-state) · [Marketing pages](#marketing-pages) · [Phones](#phones) · [Accessibility](#accessibility) · [What to hand over](#what-to-hand-over)

## The app shell

Products share one shape, so someone who knows one Apen product can use the next:

- **Sidebar** (Apen UI `sidebar`): floating, rounded, collapsible to icons, a drawer on phones. Logo on top, links in labelled groups, the user menu at the bottom. Show only what the person's role can open.
- **Header**: sticky, see-through with blur. Sidebar trigger, a scope switcher if there are branches or workspaces, then search, notifications and the theme toggle on the right.
- **Content**: full width, `gap-6` between sections, with a skip link to it.

Keep navigation in one list (label, icon, path, roles) that both the sidebar and the route guard read, so they cannot disagree.

Similar, not identical: a new product keeps this shell and look, with its own mark and the layout its work needs.

## Pages

| Page | Contents |
| --- | --- |
| Dashboard | Greeting or title, up to four `stat-card`s, then the one chart or list people come for, then what needs attention |
| List | Title and main action, search and filters with a count ("3 of 12"), table or cards, pages when long |
| Detail | Breadcrumb, title and status badge, actions, main content beside a narrow column of facts |
| Form | Dialog for up to about six fields, a page for more. One column, labels above, help below, errors next to the field |
| Settings | Tabs or sections, each saved on its own |
| Sign-in | Centred card, or a split screen with a gradient panel. The same error for an unknown email and a wrong password |

Every page has one `h1`, sets the document title ("Invoices · Apen Desk") and has one main action.

## Component map

Run `npx apen-ui@latest list` first: the registry grows, and a component you are about to write may already be there.

| Need | Apen UI |
| --- | --- |
| Actions | `button` (`default` main, `brand` for the one hero action, `outline` or `secondary` beside it, `ghost` in toolbars, `destructive` to delete). Set `loading` while saving |
| Forms | `input`, `textarea`, `label`, `select`, `checkbox`, `switch`, `radio-group`, `slider`, `combobox` to search a long list, `date-picker`, `calendar`, `file-upload`, `stepper` for long forms |
| Numbers | `stat-card`, `progress`, `chart` |
| Lists | `data-table` with search, sorting and pages; `table` for a short one; `card`, `badge`, `avatar`, `pagination` |
| Feedback | `toast` after an action, `alert` on the page, `skeleton`, `tooltip` |
| Over the page | `dialog`, `alert-dialog` to confirm a delete, `sheet`, `dropdown-menu`, `context-menu`, `popover` |
| Finding your way | `sidebar`, `navbar`, `tabs`, `breadcrumb`, `accordion`, `command` for ⌘K search |

If something is missing, compose it from these and the tokens, in the project's shared components folder. Don't edit the copied files in `ui/` for one screen's sake and don't bring in a second component library.

Worth knowing about the current components:

- `SidebarInset` already renders `<main>`. Put a `<div>` inside it, or the page has two mains.
- A table wider than a phone scrolls inside its own box. Give that box a name and keyboard access (`tabIndex={0}`, `role="region"`, `aria-label`), or show cards on phones.
- Tailwind only sees whole class names. Write `bg-warning/15`, not `` `bg-${tone}/15` ``.

Charts: use Apen UI's `chart`, which needs no chart library and takes `--chart-1` to `--chart-5` in order. Label directly, keep grid lines faint, and never tell a story by colour alone.

## Every state

A screen is designed when all of these are: **loading** (skeletons shaped like the content), **empty** (what will be here and the first action), **error** (what happened and "Try again"), **no matches** (clear the filters), **one item**, **hundreds of items**, **very long names**, **no permission**.

Handle loading, error and data in one shared wrapper around the query so every page behaves the same. Confirm before deleting and name the thing: "Delete invoice INV-104?".

## Marketing pages

Full-width sections with plenty of air. Hero: one sentence on what it does and for whom, one line of support, one gradient button and one quiet one, and the real product beside it. Then what it does, how it works, proof that is true, questions, a last call to action, footer. Floating pill `navbar`. Real screenshots beat illustrations.

## Phones

Design at 390px and 1440px, then check 768px. Tap targets are at least 40px. Tables become cards or scroll inside their own box, never the page. Use `grid grid-cols-1` rather than a bare `grid`, which lets wide children push the page sideways. Use `min-h-svh`, not `min-h-screen`.

## Accessibility

WCAG 2.2 AA: everything works by keyboard with a visible focus ring, every control has a name, headings go in order, errors are tied to their field, colour is never the only signal, and text passes the contrast table in brand.md.

## What to hand over

Before code, write down: the pages with their purpose and main action, who can open each, the navigation list, the components per page, and any new mark. When the look is open or the person wants to see it first, show one key screen as a static page or mock and agree on that, not on all of them.
