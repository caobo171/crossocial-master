# MCP sign-in: align every app with Social

Each app keeps its own accounts and its own OAuth server. What changes is the
behaviour an MCP client sees, so a connector or a coding agent connects to every
app the same way.

## The Social baseline

Code: `social/apps/api/src/mcp/mcp-auth.service.ts`, `mcp.controller.ts`,
`mcp-settings.controller.ts`, `social/apps/api/src/oauth/`.

1. **Two credentials on the MCP endpoint.** An OAuth 2.1 access token, or the
   app's own API key sent as `Authorization: Bearer <key>`. Both resolve to the
   same principal the web app uses.
2. **Client registration.** Open Dynamic Client Registration (public clients,
   rate-limited) and Client ID Metadata Documents (CIMD). The
   authorization-server metadata advertises `registration_endpoint`,
   `client_id_metadata_document_supported: true`, `revocation_endpoint`,
   `code_challenge_methods_supported: ["S256"]`.
3. **Every 401 is discoverable.** Any 401 from the MCP endpoint carries
   `WWW-Authenticate: Bearer realm=..., resource_metadata="<url>"`, plus
   `error="invalid_token"` when the request had a credential.
4. **Short access tokens, refresh to stay connected.** Access 15 minutes,
   refresh 60 days. Revocation per RFC 7009.
5. **Access is re-checked on every request.** Removing someone from the
   workspace stops their API keys and connectors on the next call.
6. **Settings page.** Create and delete API keys; list connected agents and
   disconnect them.

## Gaps per app

| App | Gaps to close |
|---|---|
| SEO | CIMD off; the 401 for a revoked org and the 401 for a bad API key lack `WWW-Authenticate`/`resource_metadata` |
| Email | `/mcp` takes OAuth only (no API key); no CIMD |
| Newsletter | DCR only accepts Cursor's two redirect URIs; RFC 7009 revocation endpoint unconfirmed |
| Insights | no page to list or disconnect connected agents; removing a team member may leave the token working as a portal user; revocation endpoint unconfirmed |

## Out of scope

Access-token lifetimes. SEO keeps its 30-day access token on purpose: Claude
Code does not refresh on a mid-session 401, it marks the server as needing
sign-in. Social's 15-minute token may hit the same problem and is worth
checking separately.

A shared Crossocial account or single sign-on across apps. Token formats (JWT
vs opaque) and scope names stay as each app has them.
