# Design — Pre-Public Security Hardening

## Secret scan (R1)

Two passes, because deleting a secret from the working tree does not remove it
from history:

1. Working tree — glob for `.env*`, `*.pem`, `*.key`, `*.p12`, credential
   stores; regex scan for AWS/GitHub/OpenAI/Slack/Google token shapes.
2. History — `git grep` across `git rev-list --all`.

**Result:** clean. Only `wrangler.json`'s `account_id` and D1 `database_id`,
which are identifiers rather than credentials — useless without an API token,
and committed by Cloudflare's own templates. No rotation needed.

## DOM XSS (R2)

`src/scripts/leaderboard.ts` interpolated the handle straight into
`row.innerHTML`. `igLink()` was already safe via `encodeURIComponent`, but the
text nodes were not. `instabid-simple.html` duplicated the flaw.

Self-XSS today, but `src/env.d.ts` already declares a `DB: D1Database`
binding — once handles persist, it becomes stored XSS.

**Chosen fix:** escape-on-output (`escapeHtml`) plus an allowlist
(`^[A-Za-z0-9._]{1,30}$`, matching Instagram's own rules).

Rejected: rebuilding rows with `createElement`/`textContent`. Correct, but a
much larger rewrite of working render code for the same guarantee.

**Outcome:** implemented and verified, then **reverted on owner's request**
(2026-08-24). See `tasks.md` T4.

## CSP (R3)

Astro inlines the leaderboard bundle into `index.html`, so `script-src 'self'`
alone would block the app. Options considered:

| Option | Verdict |
| --- | --- |
| `unsafe-inline` in `script-src` | Rejected — defeats the purpose |
| Hand-maintained hashes in `_headers` | Rejected — hashes change every build |
| Astro `experimental.csp` | **Chosen** — hashes computed at build time |

Astro couples `script-src` and `style-src` hashing, and browsers ignore
`unsafe-inline` once a hash is present. That made every inline `style=`
attribute a blocker, so both sources of them were removed:

- Avatar gradients → `.pal0`–`.pal5` classes in `board.css`
- Shiki syntax highlighting → `markdown.syntaxHighlight: "prism"` (token
  classes) with a github-dark palette added to `global.css`

`frame-ancestors` and the non-CSP headers cannot travel in a meta tag, so
`public/_headers` carries them. `public/.assetsignore` already listed
`_headers`, which is the adapter's intended setup: Wrangler consumes the file
as config instead of serving it.

**Known gap:** `_headers` applies to static assets only. `/rss.xml` renders
through the worker and does not receive them.

## Dependencies (R4)

Applied: `devalue`, `js-yaml` (transitive, non-breaking), `@astrojs/rss`
→ 4.0.19 for the XML-injection advisory — relevant because `rss.xml.js` is a
live route.

Deferred to the owner: `astro` 5→7 and `@astrojs/cloudflare` 12→14. The
adapter SSRF (GHSA-88gm-j2wx-58h6) is live in the deployed worker and matters;
most Astro advisories in the report do not apply here, since the project uses
no `define:vars`, server islands, view transitions or spread props.

## Verification strategy (R6)

Grepping for the fix proves presence, not behaviour. Instead the minified
`escapeHtml` and the handle regex were extracted from the **built**
`dist/index.html` and executed in Node against four payloads. No DOM was
available, so this covers the escaping and validation logic rather than a full
render.
