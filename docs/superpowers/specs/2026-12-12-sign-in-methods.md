# Same sign-in methods in every Crossocial app

Date: 2026-12-12

## Goal

Every app offers the same three ways to sign in to its own accounts:

1. Email and password.
2. Google, shown only when the app's Google credentials are set.
3. A one-time code sent by email.

Accounts stay separate per app. Methods an app already has beyond these
(GitHub in Email; the extra providers, OIDC and SSO in Insights; SAML in Care)
stay as they are.

## Today

| App | Password | Google | Email code | Change |
|---|---|---|---|---|
| Social | yes | yes | no | add email code |
| SEO | yes | yes (hosted mode) | no | add email code (hosted mode) |
| Email | yes | yes | no | add email code |
| Newsletter | no | yes | yes | add password |
| Insights | yes | yes | yes | none |
| Care | yes | yes | no | add email code |

## Email code: shared rules

- 6 digits, valid for 10 minutes, used once. Three wrong tries end the code.
  A new request replaces the previous code. Store only a hash.
- Sends are rate limited: at most one per email per 60 seconds and five per
  email per hour, plus the app's usual per-IP limit. The hourly limit may be a
  fixed window that starts at the first send; it then allows a short burst
  around the window's end, which is accepted.
- Sign-in only. A code signs in an existing account; it does not create one.
  The request answers the same way whether or not the account exists, so it
  cannot be used to find out who has an account. (Newsletter keeps its
  existing behaviour, where a code also creates the account.)
- A code reaches only the accounts that the app's password reset can already
  reach, so it gives no access that reset does not. Where an app keeps a
  Google-only (or other provider-only) account out of password reset, for
  example to protect a reassigned address, the code keeps it out too.
- Requests for one email are serialised: parallel requests cannot get past
  the send limits or leave more than one open code. Verify checks only the
  newest code and never falls back to an older one.
- A successful code sign-in marks the email as verified. (Care sends codes
  only to confirmed accounts, the same accounts that can sign in by password,
  so there it has nothing to mark.)
- The code never appears in logs: request parameter logs, job arguments or
  error reports.
- A disabled, blocked or deleted account cannot sign in with a code, the same
  as with a password.
- The email says what the code is for, which app sent it, how long it lasts,
  and to ignore it if you did not ask for it. Send it through the app's
  existing mailer.
- The sign-in page offers "Email me a sign-in code" next to the password form.
  The Google button stays where it is. The flow works when the sign-in page
  was reached from an MCP consent request: after sign-in the user returns to
  the consent step.

## Newsletter: password rules

- Sign up with email and password, then verify the email with the existing
  code mail before the account can be used.
- Sign in with email and password; a forgotten password is reset through an
  emailed code or link.
- Password length 8 to 128. Same anti-enumeration answers as above.
- Existing code-only accounts can set a password from their account settings
  or through "forgot password".

## Google settings per app (names unchanged)

| App | Settings | Google console redirect / origin |
|---|---|---|
| Social | `GOOGLE_CLIENT_ID` (web reads it as `NEXT_PUBLIC_GOOGLE_CLIENT_ID`) | JavaScript origin `https://app.crossocial.com`, no redirect URI |
| SEO | `AUTH_MODE=hosted`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `https://seo.crossocial.com/api/auth/callback/google` |
| Email | `GOOGLE_OAUTH_CLIENT`, `GOOGLE_OAUTH_SECRET` | `https://email.crossocial.com/api/oauth/google/callback` |
| Newsletter | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `https://newsletter.crossocial.com/api/auth/callback/google` |
| Insights | stored in the database per workspace | `https://insights.crossocial.com/api/auth/callback/google` |
| Care | `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_CALLBACK_URL` | `https://chat.crossocial.com/omniauth/google_oauth2/callback` |

The redirect URIs are derived from each app's code and must be confirmed
against the running app before they are entered in Google Cloud Console.

## Out of scope

- One shared Crossocial account or single sign-on across apps.
- Renaming environment variables.
- Removing any sign-in method an app has today.
