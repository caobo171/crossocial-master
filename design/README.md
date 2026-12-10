# Crossocial design system

One look for the five products: Social, SEO, Email, Newsletter and the Care
add-on. Extracted from `social/` (its `DESIGN_SYSTEM.md` has the reasoning
behind each token); this folder is now the source, and each app holds a copy.

```
design/
├── src/foundation.css     tokens (light + dark), framework-agnostic
├── src/tailwind.css       Tailwind v4 @theme mapping + Chatwoot text styles
├── dist/                  built output: copy these into apps
│   ├── crossocial-tokens.css    Radix scales inlined + foundation
│   ├── crossocial-tailwind.css
│   └── products.json
├── brand/crossocial-mark.svg
├── react/CrossocialBrand.tsx    sidebar lockup + product switcher
├── products.json          product names, one-liners, URLs (switcher)
└── scripts/build.mjs      node design/scripts/build.mjs
```

Edit `src/` or `products.json`, run the build, then copy `dist/` into each
app (paths in "Where each app keeps its copy"). Never edit an app's copy.

## Tokens

The token names and their Radix mapping are social's (`--ink-*`,
`--primary-*` on iris, `--moss-*`, `--ochre-*`, `--destructive-*`, radius,
shadow, `--surface-*`, `--text-*`, `--line-*`). Use a token, never a hex or a
Radix step, in a component.

`--primary-600` (iris-9) is the one accent and means interactive intent:
primary button, active nav item, selection, focus ring. It never decorates.

Dark: the Radix dark scales are inlined under `.dark, .dark-theme`, so every
token flips with the `dark` class on `<html>`. An app with its own dark switch
toggles that class.

Typography: Inter variable (opsz axis) for text, JetBrains Mono for code.
Body 14px / 420 / -0.28px. Weights 420, 440, 460, 520, 620. Text styles:
`text-body-main`, `text-body-para`, `text-heading-1..3`, `text-label`,
`text-label-small`, `text-button`, `text-button-small`.

## The app shell (same in every product)

| Part | Spec |
|---|---|
| Page | background `--surface-page` |
| Sidebar | fixed `238px` (`--shell-sidebar-width`), `--paper`, 1px right border `--line-subtle`; only its middle scrolls; profile/account menu pinned at the bottom (`p-3`) |
| Brand block | first row of the sidebar, padding `18px 18px 14px`; `CrossocialBrand` |
| Primary action | optional full-width solid primary button under the brand, `px-3` |
| Nav item | `px-[11px] py-2`, radius 9px, gap 11px, 18px icon (lucide), 13.5px. Idle: 500 weight, `--ink-500`, hover `--ink-50`. Active: `--primary-50` fill, `--primary-600` text, 520 weight. Items 2px apart, list padding `px-3` |
| Section label | 10.5px, 800, `0.14em` tracking, uppercase, `--ink-400`, padding `16px 18px 8px` |
| Header | sticky, `px-6 py-3.5`, `--surface-header` with 6px backdrop blur, 1px bottom border `--line-subtle`. Title 19px / 800 / -0.02em `--ink-900`; optional subtitle 12.5px `--ink-500`; actions on the right (secondary as slate buttons, one primary) |
| Content | scrolls independently of the sidebar; padding 24px |
| Mobile (< 768px) | sidebar becomes a drawer opened from a 56px top bar showing the compact lockup (mark only + product name) |

Buttons: 8px radius; sizes 24/32/40/48px; `primary solid` once per view,
`slate solid` (paper fill, `--ink-200` outline) for secondary, `ghost` for
toolbar icons, `red` for destructive. Inputs: 40px, 8px radius,
`--surface-input` fill, `--ink-200` outline, `--primary-600` on focus, 3px
`--ring-focus` halo.

## The brand block and switcher

Every product shows the same lockup in the same place and size: the X mark
at 30px, "Crossocial" at 16px / 800, and under it the product name at 11.5px
in `--ink-500`. The product names are the `label`s in `products.json`
(Social, SEO, Email, Newsletter, Care). No product draws its own logo in the
app shell; former names (OpenSEO, Plunk, MailCheap, Chat Crossocial) stay
only where a public site or legal text needs them.

Clicking the lockup opens the switcher: every product with its one-liner,
the current one checked, Care tagged "Add-on". Items are plain links to each
product's URL; signing in is each product's own business.

Favicon and touch icon: the mark (`brand/crossocial-mark.svg`, and PNGs made
from it) in every product, so browser tabs read as one family too.

## Where each app keeps its copy

| App | Tokens + Tailwind | Brand component | Page header | Mark |
|---|---|---|---|---|
| social | `apps/web/app/crossocial/` | `apps/web/components/shell/crossocial-brand.tsx` | `apps/web/components/shell/topbar.tsx` | `apps/web/public/brand/` |
| seo | `src/client/styles/crossocial/` | `src/client/components/CrossocialBrand.tsx` | `src/client/components/PageHeader.tsx` (rendered into a slot in `AppShell.tsx` so it spans the main column) | `src/public/brand/` |
| email (Plunk codebase) | `apps/web/src/styles/crossocial/` | `apps/web/src/components/CrossocialBrand.tsx` | `apps/web/src/components/PageHeader.tsx` | `apps/web/public/brand/` |
| newsletter (MailCheap codebase) | `app/crossocial/` | `components/CrossocialBrand.jsx` | `components/HeaderPage.jsx` (a `::before` bar bleeds it to the edges of `main`, which clips at `overflow-x-clip`) | `public/brand/` |
| care (Chatwoot codebase, Vue + Tailwind v3) | brand colour mapped in `theme/colors.js` (iris), no CSS copy: it already runs on Radix and the same typography | `app/javascript/dashboard/components-next/sidebar/CrossocialBrand.vue`, a Vue port of the React component | Chatwoot's own page headers | `public/brand/` |

## Icons

`brand/icons/` holds the favicon set every app serves (`favicon.ico` with 16/32/48, and PNGs at 16-512), resized from
`social/apps/web/public/brand/crossocial-square-512.png`. `brand/crossocial-mark-1024.png` is the transparent mark at
1024px, used where an app shows a logo image (Email's `assets/logo.png`, SEO's `transparent-logo.png`). Apps keep their
own file names, so replacing an icon means copying over the old file, not editing links.
