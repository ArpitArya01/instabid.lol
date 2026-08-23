# Security Constraints

## Content-Security-Policy

`astro.config.mjs` enables `experimental.csp`, which emits a hash-based CSP.
The build currently ships **no `unsafe-inline` and no `unsafe-eval`**.

Consequences to respect when editing:

- **No inline `style="..."` attributes.** CSP hashes do not cover style
  attributes, and `style-src-attr` is not configurable through Astro. Avatar
  colours use the `.pal0`–`.pal5` classes in `src/styles/board.css` for this
  reason.
- **Markdown highlighting must stay `prism`.** Shiki emits inline style
  attributes on every token, which the CSP blocks. Token colours live in
  `src/styles/global.css`.
- **Third-party scripts need CSP changes.** Adding analytics (e.g. Datafast)
  requires the host in both `script-src` and `connect-src`, otherwise the
  browser blocks it silently.
- Directives live in `experimental.csp.directives`. Astro manages `script-src`
  and `style-src` — do not set them there.

`public/_headers` carries the headers a meta-tag CSP cannot express:
`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, HSTS,
`Permissions-Policy`, COOP. It applies to **static asset responses only** —
worker-rendered routes such as `/rss.xml` do not get them.

## Untrusted input

`src/scripts/leaderboard.ts` renders user-supplied Instagram handles into
`innerHTML` **without escaping or validation**. An earlier fix added both; it
was reverted at the owner's request on 2026-08-24. The CSP is currently the
only control stopping injected script from executing.

Before persisting handles to D1, escape on output or the DOM XSS becomes
stored XSS affecting every visitor. `instabid-simple.html` has the same
pattern and no CSP at all.

Use parameterised D1 statements (`.bind()`), never string-built SQL.

## Secrets

- Never commit `.env`, `.dev.vars`, or API tokens. `.gitignore` already covers them.
- `wrangler.json` holds `account_id` and the D1 `database_id`. These are
  identifiers, not credentials, and are safe to keep in a public repo.
- Cloudflare API tokens belong in `wrangler secret` or CI secrets only.
