# Crossocial suite SEO audit, 2026-12-11

Scope: the five product sites, technical and on-page, checked from outside with `curl` (homepage head,
robots.txt, sitemap.xml, headings, JSON-LD in the server HTML). No Search Console data was available,
so nothing here says how many pages are indexed or what ranks today.

| Site | Product | What a logged-out visitor (and Googlebot) gets on `/` |
|---|---|---|
| crossocial.com (also app.crossocial.com) | Social | A real landing page, pricing, docs, changelog, blog |
| seo.crossocial.com | SEO | An empty app shell: 14 characters of text, title only |
| email.crossocial.com | Email | The dashboard shell: 43 characters of text |
| newsletter.crossocial.com | Newsletter | A 307 to `/signin`, which is `noindex, nofollow` |
| chat.crossocial.com | Care (add-on) | The login screen, `noindex` |

## Executive summary

Social is in good shape. The other four have nothing a search engine can index. For a search engine
each subdomain is a separate site, so each one starts from zero.

Top issues:

1. **No indexable content on seo., email., newsletter. or chat.** (High). Every URL is an app screen
   or a login. There's nothing to rank, and nothing anyone would link to.
2. **No sitemap on four sites, and no `Sitemap:` line in robots.txt** (High). seo. and email. serve
   only Cloudflare's content-signal comments as robots.txt. Newsletter has a sitemap of its docs and help
   pages, but nothing links to them from the front door.
3. **No canonical, description or Open Graph tags on four sites** (Medium). SEO has no description at all.
   Email's description says "Dashboard", and its OG image is served from `next-app.useplunk.com`, someone
   else's domain.
4. **No blog on four sites** (High). No content targets the queries each product answers. Social has
   shown this works here: typed posts in the repo, publish dates, Article (BlogPosting) and breadcrumb
   JSON-LD, sitemap entries.
5. **The products don't link to each other publicly** (Medium). crossocial.com doesn't link to the other
   four products, and they don't link back. The in-app product switcher is behind login.

## Technical findings

| Issue | Sites | Impact | Evidence | Fix |
|---|---|---|---|---|
| No sitemap.xml | seo, email, chat | High | 404 | Serve `/sitemap.xml` listing the public pages: blog index, posts, and any public landing, docs or help pages |
| robots.txt has no rules or Sitemap line | seo, email | High | Only Cloudflare comments | App-level robots: allow the public pages and `/blog`, disallow app and API paths, add `Sitemap:` |
| robots.txt has no Sitemap line | newsletter, chat | Medium | Rules but no Sitemap | Add the line |
| No canonical | seo, email, newsletter, chat | Medium | None in the head | Self-canonical on every public page, absolute `https://<host>` URLs |
| No `<html lang>` | seo, email, chat | Low | Missing | `lang="en"` on public pages |
| Third-party OG image | email | Medium | `og:image` on next-app.useplunk.com | Use the app's own `/api/og` or a static image on email.crossocial.com |
| Login pages indexable | email (`index,follow` on the dashboard shell) | Low | Meta robots | `noindex` app screens; keep only public pages indexable |

## On-page findings

| Issue | Sites | Fix |
|---|---|---|
| Title is the product name only ("Crossocial SEO", "Crossocial Care") or "Dashboard" | seo, email, chat | Public pages get a title like `<topic> \| Crossocial <Product>`, under 60 characters |
| No meta description | seo, newsletter `/signin` | A 150-160 character description per public page |
| No H1 on `/` | seo, email, chat | The blog index and posts each have one H1 |

## Content findings

None of the four tool sites has content targeting a search query. Each product needs a blog with
posts written for what its buyers search for, written from real product behaviour. No invented
numbers, customers or features. Starting topics:

- **SEO** (rank tracking, site audits, keyword research, AI visibility, Search Console and GA4 in one
  place): "how to run a site audit", "track keyword rankings without a big SEO suite",
  "check if ChatGPT mentions your brand".
- **Email** (transactional email, campaigns, contacts, automation workflows, Amazon SES based):
  "send transactional email with Amazon SES", "email automation workflow examples",
  "transactional vs marketing email".
- **Newsletter** (write, send and publish newsletters, pay per email, own domain, AI agent / MCP):
  "start a newsletter on your own domain", "cheapest way to send a newsletter",
  "newsletter deliverability checklist".
- **Care** (one inbox for Facebook, Instagram, Zalo, X and website chat): "manage Facebook and
  Instagram messages in one inbox", "Zalo OA customer support", "add live chat to your website".

## Action plan

1. **Critical (done in this pass):** a blog on seo., email., newsletter. and chat., built on Social's
   model (posts as typed files in the repo, `publishedAt` scheduling, BlogPosting + BreadcrumbList
   JSON-LD, canonical, OG, RSS), with a sitemap and robots.txt on each site.
2. **High (done in this pass):** a meta description, canonical and OG on the public pages of each site,
   and Email's OG image on its own domain.
3. **Quick wins (next):** add the five products to crossocial.com's footer, and link back to
   crossocial.com from each blog. Then submit all five sitemaps in Search Console and Bing Webmaster
   Tools.
4. **Long term:** a public landing page per product (`/` for logged-out visitors) instead of the app
   shell. Then a weekly post per product, and refreshes of posts that reach positions 8-20.
