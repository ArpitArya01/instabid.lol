# Requirements — Pre-Public Security Hardening

**Session date:** 2026-08-23 → 2026-08-24
**Trigger:** owner asked for a security audit before making the GitHub
repository public.

## Goal

Make `instabid-ui` safe to publish as an open repository, and close the
vulnerabilities that publishing would expose to public scrutiny.

## Requirements

### R1 — No credentials in the repository or its history
No API keys, tokens, private keys or `.env` files may exist in the working
tree or in any commit reachable from any ref. Anything found must be reported
for rotation.

### R2 — No injection vulnerabilities in application code
User-supplied input must not reach an HTML sink unescaped. The leaderboard
accepts an Instagram handle from an untrusted text input.

### R3 — Defence in depth via response headers
The deployed site must send a Content-Security-Policy plus the standard
hardening headers, without weakening them to `unsafe-inline`.

### R4 — No known-vulnerable dependencies where avoidable
`npm audit` findings fixable without a breaking major bump must be applied.
Breaking upgrades must be reported for an explicit decision, not applied
silently.

### R5 — Correct public metadata
Canonical URLs, sitemap and RSS must point at the real domain, not the
template placeholder.

### R6 — Verification, not assertion
Every claim must be backed by tool output: a passing build, a passing
type-check, or an executed test against the built artefact.

## Out of scope

- Replacing Astro blog-starter template content (README, About page, demo posts)
- Choosing a licence
- Deploying and confirming live response headers
