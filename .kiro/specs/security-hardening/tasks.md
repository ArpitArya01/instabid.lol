# Tasks — Pre-Public Security Hardening

Status legend: `[x]` done · `[~]` done then reverted · `[ ]` open, needs owner decision

## Audit

- [x] **T1** Scan working tree for credentials — clean, no `.env`/keys/tokens
- [x] **T2** Scan full git history (2 commits) — clean, nothing to rotate
- [x] **T3** Review app code for injection — found DOM XSS in
      `src/scripts/leaderboard.ts` and `instabid-simple.html`

## Remediation

- [~] **T4** Escape handles + allowlist validation
      - Implemented `escapeHtml` and `^[A-Za-z0-9._]{1,30}$`; added an
        `aria-live` error region and a visually-hidden label to `AddBar.astro`
      - Verified: 4 payloads escaped and rejected, `orynth.builds` accepted,
        31-char input rejected
      - **Reverted 2026-08-24 on owner's instruction.** The accessible label
        and the empty-handle guard in `initials()` were kept, being unrelated
        to the security fix. CSP remains as the mitigating control
- [x] **T5** Enable hash-based CSP via `experimental.csp` in `astro.config.mjs`
- [x] **T6** Remove all inline style attributes so the CSP needs no
      `unsafe-inline` — verified `style="` count in built HTML went 48 → 0
- [x] **T7** Add `public/_headers` — `X-Frame-Options`, nosniff,
      `Referrer-Policy`, HSTS, `Permissions-Policy`, COOP
- [x] **T8** Switch markdown highlighting to Prism + add token CSS, so code
      blocks survive the strict CSP — verified 48 token classes present
- [x] **T9** Fix `site: "https://example.com"` → `https://instabid.lol`
- [x] **T10** Apply non-breaking `npm audit` fixes; bump `@astrojs/rss` to 4.0.19
- [x] **T11** Commit `.kiro/` with steering, agent config and this spec

## Verification runs

- [x] `npm run build` — passes
- [x] `npx tsc` — exit 0
- [x] Payload test against built `dist/index.html` — all 4 blocked (before T4 revert)

## Open — need owner decision

- [ ] **T12** Upgrade `astro` 5→7 and `@astrojs/cloudflare` 12→14 to close the
      adapter SSRF advisory. Two breaking majors; needs a build re-verification
- [ ] **T13** Add a `LICENSE`. Without one a public repo is all-rights-reserved.
      `package.json` also still has `private: true`
- [ ] **T14** Replace template leftovers: `README.md`, `about.astro`, the five
      demo blog posts, and the "Your name here" / Astro social links in `Footer.astro`
- [ ] **T15** Pick one lockfile — `package-lock.json` and `pnpm-lock.yaml` are
      both committed, which gives contributors inconsistent installs
- [ ] **T16** After deploying, confirm the `_headers` values actually land
      (`curl -I`). Only the build output was verified, not live responses
- [ ] **T17** Enable GitHub secret scanning with push protection, and Dependabot
