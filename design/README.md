# Crossocial design system

One look for the six products: Social, SEO, Email, Newsletter, Insights and the
Care add-on. Extracted from `social/` (its `DESIGN_SYSTEM.md` has the reasoning
behind each token); this folder is now the source, and each app holds a copy.

```
design/
├── src/foundation.css     tokens (light + dark), framework-agnostic
├── src/tailwind.css       Tailwind v4 @theme mapping + Chatwoot text styles
├── src/docs.css           the public docs layout (plain CSS, no Tailwind)
├── docs-layout.html       the docs layout's reference markup
├── dist/                  built output: copy these into apps
│   ├── crossocial-tokens.css    Radix scales inlined + foundation
│   ├── crossocial-tailwind.css
│   ├── crossocial-docs.css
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

## Docs pages (same in every product)

Each product's public `/docs` is the app shell with the docs as its content, so
the docs look like the app and like each other. `docs-layout.html` is the
markup, `dist/crossocial-docs.css` the styles (plain CSS on the tokens, scoped
under `.cx-docs`, so Rails and Vue use it as easily as React). Every app renders
that structure and those class names, with its own text:

| Part | Spec |
|---|---|
| Sidebar | the shell sidebar: brand block (mark, "Crossocial", "<Product> docs"), a "Docs" group listing the product's docs pages with the current one's `##` sections under it, then "Crossocial suite" linking the other products' `/docs` (Care tagged Add-on) |
| Header | sticky shell header: page title and one-line subtitle; Blog and Markdown as slate buttons, one primary (Sign in) |
| Content | eyebrow "Docs", one h1, a lead, a meta line (updated date, Markdown link), then the rendered Markdown in `.cx-prose` |
| Mobile | a 56px top bar with the lockup; the same sidebar opens as a `<details>` drawer, no JavaScript |
| Theme | light, whatever the app's own theme |

The text stays one Markdown source per product, served as is at `/docs.md`.

Docs layout, per app:

| App | Layout | CSS copy |
|---|---|---|
| social | `apps/web/components/docs/docs-layout.tsx` (route `app/docs/`) | `apps/web/app/crossocial/crossocial-docs.css` |
| seo | `src/client/features/docs/DocsLayout.tsx` (route `src/routes/docs.index.tsx`) | `src/client/styles/crossocial/crossocial-docs.css` |
| email | `apps/web/src/components/docs/DocsLayout.tsx` (page `pages/docs.tsx`) | `apps/web/src/styles/crossocial/crossocial-docs.css` |
| newsletter | `app/(docs)/docs/layout.js` (route group, same URLs) | `app/crossocial/crossocial-docs.css` |
| care | `app/views/layouts/docs.html.erb` + `app/views/docs/_nav.html.erb` | `public/crossocial/` (tokens too, served as static files) |

## The brand block and switcher

Every product shows the same lockup in the same place and size: its mark
at 30px, "Crossocial" at 16px / 800, and under it the product name at 11.5px
in `--ink-500`. The mark is the product's own (see "App icons" below), served
as `/brand/crossocial-mark.svg` in each app. In the switcher menu each product row shows that product's own mark,
from `/brand/apps/<id>.svg`, which every app serves for all six products. The image links carry `?v=2`: bump it
in every copy when the icons change, or browsers keep showing the old ones for hours. The product names are the
`label`s in `products.json` (Social, SEO, Email, Newsletter, Insights, Care). Former names (OpenSEO, Plunk, MailCheap, Chat Crossocial) stay
only where a public site or legal text needs them.

Clicking the lockup opens the switcher: every product with its one-liner,
the current one checked, Care tagged "Add-on". Items are plain links to each
product's URL; signing in is each product's own business.

Favicon and touch icon: the product's own icon, so each browser tab says which
product it is while the shared X shape keeps them one family.

## Where each app keeps its copy

`crossocial-docs.css` sits next to each app's tokens copy; see "Docs layout, per app" above.

| App | Tokens + Tailwind | Brand component | Page header | Mark |
|---|---|---|---|---|
| social | `apps/web/app/crossocial/` | `apps/web/components/shell/crossocial-brand.tsx` | `apps/web/components/shell/topbar.tsx` | `apps/web/public/brand/` |
| seo | `src/client/styles/crossocial/` | `src/client/components/CrossocialBrand.tsx` | `src/client/components/PageHeader.tsx` (rendered into a slot in `AppShell.tsx` so it spans the main column) | `src/public/brand/` |
| email (Plunk codebase) | `apps/web/src/styles/crossocial/` | `apps/web/src/components/CrossocialBrand.tsx` | `apps/web/src/components/PageHeader.tsx` | `apps/web/public/brand/` |
| newsletter (MailCheap codebase) | `app/crossocial/` | `components/CrossocialBrand.jsx` | `components/HeaderPage.jsx` (a `::before` bar bleeds it to the edges of `main`, which clips at `overflow-x-clip`) | `public/brand/` |
| insights (Quackback codebase, TanStack Start) | none yet: it keeps its own shadcn theme, and the brand block uses its theme tokens | `apps/web/src/components/brand/crossocial-brand.tsx` (a port of the React component on the app's DropdownMenu), mounted in `components/admin/admin-sidebar.tsx` | Insights' own page headers | `apps/web/public/brand/` |
| care (Chatwoot codebase, Vue + Tailwind v3) | brand colour mapped in `theme/colors.js` (iris), no CSS copy: it already runs on Radix and the same typography | `app/javascript/dashboard/components-next/sidebar/CrossocialBrand.vue`, a Vue port of the React component | Chatwoot's own page headers | `public/brand/` |

## Icons

`brand/icons/` holds the favicon set every app serves (`favicon.ico` with 16/32/48, and PNGs at 16-512), built from
`brand/crossocial-mark.svg` by `node design/scripts/build-icons.mjs` (it loads `sharp` from `../email`). `brand/crossocial-mark-1024.png` is the transparent mark at
1024px, used where an app shows a logo image (Email's `assets/logo.png`, SEO's `transparent-logo.png`). Apps keep their
own file names, so replacing an icon means copying over the old file, not editing links.

## App icons

`brand/apps/<id>/` gives each product its own icon, built by the same script as the suite icons. It is the
suite mark with two changes: the warm curve takes the product's colour, and the top-right node (radius 26, against
15 for the others) carries a white signal for the product. The cool iris curve never changes.

| App | Signal | Warm colour |
|---|---|---|
| social | heart | `#FF7A4D` / `#FF4F6D` |
| seo | magnifier | `#10B981` / `#34D399` |
| email | envelope | `#0EA5E9` / `#38BDF8` |
| newsletter | page | `#F59E0B` / `#FBBF24` |
| insights | lightbulb | `#84CC16` / `#A3E635` |
| care | chat bubble | `#EC4899` / `#F472B6` |

Each folder has `mark.svg` (transparent), `icon.svg` (white rounded tile), `icon-{16..1024}.png` and
`favicon.ico`; `brand/apps/preview.png` shows the set. The plain suite mark (`brand/crossocial-mark.svg`) is for
places that speak for the whole suite, such as crossocial.com.

`node design/scripts/apply-app-icons.mjs` copies each product's icon into its repository, over the files that app
already serves (brand mark, favicons, touch icons, logo PNGs), keeping each file's name and size; `--dry-run` lists
them first. Wordmark lockups (Social's `crossocial-horizontal.png`, Care's `brand-assets/logo*.svg`) are not
touched. It also writes all six marks to `public/brand/apps/<id>.svg` in every app, for the switcher. After changing an icon: `build-icons.mjs`, then `apply-app-icons.mjs`, then commit in each product repo.
