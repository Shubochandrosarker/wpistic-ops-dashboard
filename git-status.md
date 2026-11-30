# WPistic Ops Dashboard Git status

<!-- galaxy-audit:start -->
## Git snapshot · 2026-12-01

Captured after the production repair session. Local tracking refs are cached and can differ from
the fresh GitHub default branch.

| Checkout | Branch and cached upstream | Local HEAD | Existing changes | Remotes | Fresh GitHub comparison |
| --- | --- | --- | --- | --- | --- |
| wpistic-ops-dashboard | main | cb39d49d378f87872bfb14897084a431c102ec6f | 0 | [Shubochandrosarker/wpistic-ops-dashboard](https://github.com/Shubochandrosarker/wpistic-ops-dashboard) | matches current default |

## GitHub details

| Repository | Access | Current default branch | Open PR sample | Recent CI sample | Latest release | Recent deploy records |
| --- | --- | --- | --- | --- | --- | --- |
| [Shubochandrosarker/wpistic-ops-dashboard](https://github.com/Shubochandrosarker/wpistic-ops-dashboard) | public | main · [cb39d49d378f](https://github.com/Shubochandrosarker/wpistic-ops-dashboard/commit/cb39d49d378f87872bfb14897084a431c102ec6f) · 2026-12-01 | — | — | — | Vercel Git integration · `dpl_8YcRWo2b` READY |
| [Shubochandrosarker/wpistic-ops](https://github.com/Shubochandrosarker/wpistic-ops) | private | main · [ca4eaeb7f](https://github.com/Shubochandrosarker/wpistic-ops/commit/ca4eaeb7fb0f34e1d05a5c9c10a1933bff9a19f4) · 2026-11-25 18:32 | — | — | — | — |

- [Shubochandrosarker/wpistic-ops-dashboard current commit](https://github.com/Shubochandrosarker/wpistic-ops-dashboard/commit/cb39d49d378f87872bfb14897084a431c102ec6f) · Resolve the Telnyx line state on the server so the first paint is right.
- [Previous commit](https://github.com/Shubochandrosarker/wpistic-ops-dashboard/commit/71f95e35a1f20c5f07281a5d45971f71c1e0c707) · Fix production sign-in, wire the team Telnyx key, persist inbound line events.

## Session commits · 2026-12-01

| Commit | Subject |
| --- | --- |
| `cb39d49` | Resolve the Telnyx line state on the server so the first paint is right |
| `71f95e3` | Fix production sign-in, wire the team Telnyx key, persist inbound line events |

Both went to `main` directly, matching this repository's established workflow: the Vercel project
`ops` is linked to `Shubochandrosarker/wpistic-ops-dashboard` with production branch `main`, so a
push to `main` is what produces the production deployment. The 2026-11-29 audit records and the
new `Memory/`, `Docs/`, `Archive/` and root status files, previously uncommitted, were committed
with `71f95e3`; `.mimosa/` (local security-tool state) is now ignored.

No live credential was written into a tracked file. A pattern scan over every file in the commit
found no key, token or password; the only matches were the pre-existing shared preview OAuth
client in `src/lib/auth/preview.ts`, already present in `HEAD`.

Preserve dirty, detached and packaged copies until the owning branch and operational purpose are documented.
<!-- galaxy-audit:end -->
