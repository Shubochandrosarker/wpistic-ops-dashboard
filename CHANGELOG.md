# Changelog


<!-- galaxy-audit:start -->
## 2026-12-01 — Line Desk production repair

Eight production defects fixed and deployed as `cb39d49` / `71f95e3`.

- **Telnyx key now used.** `Telnyx_API_key` and `Telnyx_Public_Key` were set on the Vercel
  project but read nowhere in the source, so the desk sat on "API key needed" and five of eight
  routes needed a key pasted into each browser. The team key is read server-side and used when the
  caller sends none; a pasted key still overrides it. The connection state is resolved in the root
  route loader, so the first paint is correct.
- **Sign-in works in production.** The desk gate offered only Grok-broker buttons, but production
  sets `VITE_GROK_BROKER=0` and has no broker credentials — those buttons could never complete,
  and the working email/password form was only on `/login`. The gate now renders the email form
  and hides the broker buttons; the server no longer registers a broker OAuth provider when the
  broker is disabled.
- **Inbound line events are durable.** They were buffered in a `Map` on `globalThis`, which
  serverless instances do not share, so messages were silently dropped. Events are stored in
  Postgres (`telnyx_event`), and the webhook identity is a stable token on the desk row instead of
  one browser's `localStorage` value, so every teammate and every instance resolves the same desk.
- **Deployment URLs are reachable.** Vercel deployment protection moved from
  `all_except_custom_domains` to `preview`; `ops-fqbolj6m4-jolly25.vercel.app` no longer redirects
  to a Vercel login page.
- New migration `0004_telnyx_events.sql`, applied to production Neon.
- Fixed a pre-existing `catch {}` that failed `npm run lint`.

Verification: typecheck, lint and 59 tests pass; `npm run build` exits 0; a Playwright sweep of 8
routes on desktop and mobile reports 0 console errors, 0 failed requests and 0 4xx/5xx against
both the built output and production. See the
[work log](Memory/work-log/2026-12-01/line-desk-production-repair.md).

## 2026-11-29 — Workspace baseline

- Recorded local, GitHub, VPS and business-hosting evidence where available. See [audit](Docs/GALAXY-AUDIT-2026-11-29.md) and [work log](Memory/work-log/2026-11-29/galaxy-audit.md).
- Established the required documentation structure and agent update workflow.
<!-- galaxy-audit:end -->
