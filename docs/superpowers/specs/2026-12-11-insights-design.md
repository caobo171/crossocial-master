# Crossocial Insights: design

Date: 2026-12-11. Status: approved in conversation (name, approach A).

## Intent

Bring every feature of Quackback (github.com/QuackbackIO/quackback) into the
Crossocial suite as a new product, **Crossocial Insights**. Customers get one
widget on their site (Home, Messages, Feedback, Changelog) and one admin app.
Insights is also the future home of suite-wide product analytics.

## Goals

- All Quackback features keep working: feedback boards and voting, roadmap,
  changelog and "What's new", help center and article search, the widget and
  its SDK, the AI assistant, status page, integrations, admin inbox.
- Rebranded as Crossocial Insights: no "Quackback" name or duck logo in what a
  user sees (admin app, portal, widget, emails, "Powered by" footer, the AI's
  label).
- Live chat from the widget lands in **Care** (`addons/care`, Chatwoot fork),
  so agents keep one inbox with its WhatsApp, Facebook and email channels.

## Non-goals

- Product analytics. It comes later as a separate service (PostHog Cloud free
  tier first), with its overview shown inside Insights. Not inside the
  Quackback fork: different storage, and the fork is AGPL.
- Moving feedback, roadmap or changelog into Care. Care has no equivalent.
- Using Care's Help Center. Articles live in Insights, so the widget and the
  AI answer from one place.

## Anti-goals

- Two chat bubbles or two inboxes on a customer site.
- Any Care secret (inbox identifier, contact source_id, HMAC token) in a
  browser.
- Removing Quackback's copyright or AGPL license notices.

## Approaches considered

- **A. Mirror chats into Care (chosen).** Quackback keeps its own
  conversations; a Care connector copies them into a Care API inbox and writes
  agent replies back. Keeps the AI, unread, presence, resume card, CSAT and
  tickets; mostly new files, so upstream updates merge easily. Costs: chats
  stored twice, echo loops and private notes must be filtered, status must be
  synced.
- B. Care as the only chat backend: rewrite the widget's chat server calls
  against Care. One source of truth, but 15-20 core files change and the AI,
  CSAT and chat tickets are lost.

## Design

### Repository

- `insights/` in the suite: a fork of Quackback (upstream remote kept for
  updates). Becomes a git submodule once its private GitHub repo exists, like
  the other products.

### Rebrand

- User-facing strings and i18n messages: "Quackback" becomes "Crossocial
  Insights" (product), "Crossocial AI" (assistant label), "Powered by
  Crossocial" (widget and portal footer).
- Logo and favicon from the suite design system (`design/`).
- Package names, code identifiers, env vars, the npm SDK name and license
  files stay as they are, to keep upstream merges cheap. The widget script is
  served from the Insights instance, so customers never see the npm name.

### Care connector (approach A)

Lives in `apps/web/src/integrations/care/` plus a small server module.

1. **Config.** Care base URL, API inbox identifier, HMAC token, webhook secret.
   Set per workspace in the integration settings (env fallback for self-host).
2. **Outbound (Insights to Care).** When a widget conversation gets a visitor
   message, mirror it to Care:
   - ensure a Care contact for the visitor (`POST /public/api/v1/inboxes/:id/contacts`,
     with `identifier` = Insights principal id and `identifier_hash`), stored in
     a mapping table `care_contact_links (principal_id, source_id, pubsub_token)`;
   - ensure a Care conversation, stored in `care_conversation_links
     (conversation_id, care_conversation_id, source_id)`;
   - post the message with `echo_id` = Insights message id; attachments as URLs.
   Trigger: default `on_handoff` (when the AI hands off to a person, mirror the
   whole thread so far, then every later message); setting `all` mirrors from
   the first message.
3. **Inbound (Care to Insights).** New route `POST /api/integrations/care/webhook`:
   verify `X-Chatwoot-Signature` (HMAC-SHA256 of `"{timestamp}.{body}"` with
   the inbox secret) and reject stale timestamps; handle
   - `message_created` with `message_type` outgoing and `private` false:
     append an agent message to the linked Insights conversation (skip if it
     carries our own `echo_id`), which reaches the widget over the existing
     stream;
   - `conversation_status_changed`: resolved in Care closes the Insights
     conversation; reopened reopens it;
   - `conversation_typing_on/off`: forward as typing events.
4. **Loop safety.** Messages written from Care are tagged (`source: care`,
   Care message id) and never mirrored back. Idempotent on Care message id.
5. **Failure.** Outbound calls retry through Quackback's job queue; a failed
   mirror never blocks the visitor's send.

### Analytics hook (later)

The widget already reports page views when visitor analytics is on. Leave it
on; the future analytics service reads from there.

## Left to the builder

- Exact Quackback hook point for conversation events (integration hook if the
  framework exposes conversation events, otherwise one call in the
  conversation service after a visitor message and after handoff).
- How agent identity from Care maps to an Insights agent principal (a single
  "Care team" service principal is fine).
- Deploy target: `xuongjoke` has 4 GB and four products, so Insights likely
  needs its own small server. Decide at deploy time.
