# instabid.lol

**The Instagram Leaderboard.** Add your username. See where you land. Outbid whoever's above you.

## Project Description

### The problem

Instagram tells you your follower count, but it never tells you where you *stand*.
There is no public scoreboard for creators and small brands — no single page where
you can see who is ahead of you and by how much. Existing "top Instagram accounts"
lists are editorial, stale, and impossible to get onto. If you are a growing
account, you have no way to plant a flag and say *this is my position*.

### The solution

instabid.lol is a single-page public leaderboard where anyone can add their
Instagram handle and immediately see their rank. Position is not decided by
follower count — it is decided by **bids**. Every bid pushes you up the board.
Outbidding the account above you is one click, so the ranking is a live contest
rather than a static list.

### Why it is useful

- **Instant visibility.** One input, no signup, no OAuth, no profile to fill in.
- **A reason to come back.** Your rank is only yours until someone outbids you.
- **Genuinely fast.** Static-first Astro build served from Cloudflare's edge, so
  the board paints immediately anywhere in the world.
- **Cheap to run at scale.** Static asset requests on Cloudflare Workers are free
  and unlimited, so traffic spikes do not translate into a bill.

## Key Features

- **Live leaderboard** — accounts ranked by bid amount, highest first
- **Add any handle** — type a username, land on the board instantly
- **Outbid mechanic** — bidding on an account already on the board raises it by $5
- **Top 3 treatment** — the podium gets highlighted rows and a `TOP 3` divider
- **New-entry animation** — freshly added or raised rows pulse and scroll into view
- **Deterministic avatars** — each handle gets a stable gradient derived from its own characters
- **Verified badges** and follower counts per row
- **Dark / light theme** — toggles instantly, remembered across visits via `localStorage`
- **Direct profile links** — every row links out to the real Instagram profile
- **Hardened by default** — hash-based CSP with no `unsafe-inline` or `unsafe-eval`, plus a full set of security response headers
- **Responsive** — the add bar and board reflow for mobile

### Current status

The board is **front-end complete and runs on seed data**. The ten accounts in
`src/scripts/leaderboard.ts` are hardcoded, and bids live in memory only — they
reset on page reload. A Cloudflare D1 database is provisioned and bound as `DB`,
but no queries are wired up yet. Persistence is the next milestone.

## Setup Instructions

### Prerequisites

- **Node.js 22 or newer** (enforced by `engines` in `package.json`)
- A **Cloudflare account** — only needed to deploy, not to run locally

### Install and run

```bash
git clone https://github.com/Type-Think-AI/instabid-ui.git
cd instabid-ui
npm install
npm run dev
```

The dev server starts at **http://localhost:4321**.

### If you forked this repo

`wrangler.json` contains **this project's** Cloudflare identifiers. Replace them
with your own before deploying, or the deploy will target an account you do not
own:

```jsonc
{
  "account_id": "<your Cloudflare account id>",
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "instabid-db",
      "database_id": "<your D1 database id>"
    }
  ]
}
```

Create your own database with:

```bash
npx wrangler d1 create instabid-db
```

Then authenticate and deploy:

```bash
npx wrangler login
npm run build && npm run deploy
```

### All commands

| Command | Action |
| :--- | :--- |
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at `localhost:4321` |
| `npm run build` | Production build to `./dist/` |
| `npm run preview` | Build, then serve through `wrangler dev` (closest to production) |
| `npm run deploy` | Deploy to Cloudflare Workers |
| `npm run check` | `astro build` + `tsc` + `wrangler deploy --dry-run` |
| `npm run cf-typegen` | Regenerate `worker-configuration.d.ts` from bindings |
| `npx tsc` | Type-check only |
| `npx wrangler tail` | Stream live logs from the deployed Worker |

Run `npm run check` before opening a pull request.

## Usage Instructions

### Using the site

1. Open the site. The leaderboard renders ranked by bid, highest first.
2. Type an Instagram username into the **add bar** — the leading `@` is optional.
3. Press **Enter** or click **Add to leaderboard**.
   - Handle not on the board → it is added at **$5**.
   - Handle already on the board → its bid rises by **$5** and it climbs.
4. The affected row pulses and scrolls into view so you can see your new position.
5. Click any avatar, name or handle to open that Instagram profile in a new tab.
6. Use the **☾ / ☀** button in the header to switch theme. Your choice is saved.

Bids are in-memory for now, so a page reload restores the seed board.

### Project structure

```
src/
├── pages/
│   ├── index.astro          leaderboard (the app)
│   ├── about.astro          template leftover
│   ├── rss.xml.js           RSS feed (server-rendered)
│   └── blog/                template leftover
├── layouts/
│   ├── AppLayout.astro      shell for app pages
│   └── BlogPost.astro       shell for blog pages
├── components/
│   ├── Navbar.astro         logo + theme toggle
│   ├── AddBar.astro         the handle input
│   └── ...
├── scripts/
│   └── leaderboard.ts       render, bid and theme logic
└── styles/
    ├── app.css              app shell + theme tokens
    ├── board.css            board rows (global — rows are JS-generated)
    └── global.css           blog styles + code block theme
public/
└── _headers                 security response headers
```

`instabid-simple.html` at the repo root is a standalone single-file prototype of
the same UI. It needs no build step — open it directly in a browser.

## How Kiro Was Used

All Kiro artifacts live in **`.kiro/`**, which is committed and not gitignored.

| Path | Purpose |
| :--- | :--- |
| `.kiro/steering/project-conventions.md` | Stack, file layout, code style and the verification commands Kiro must run before claiming a change works |
| `.kiro/steering/security.md` | Security constraints — the CSP rules that must not be broken, untrusted-input handling, and what may never be committed |
| `.kiro/agents/instabid.json` | Project agent: scoped tool permissions, write allow/deny paths, context resources, and a spawn hook |
| `.kiro/specs/security-hardening/` | Requirements, design and task record from the pre-public security audit |
| `.kiro/settings/cli.json` | Kiro CLI settings for this workspace |

### Steering

Two steering files load into context on every session, so conventions do not have
to be restated. `security.md` is the load-bearing one: because the build ships a
hash-based CSP, an inline `style="..."` attribute anywhere silently breaks the
page. The steering file records that constraint and the reason for it, which stops
it from being reintroduced later.

### Agent configuration

`.kiro/agents/instabid.json` restricts writes to `src/`, `public/` and config
files while denying `dist/`, `node_modules/` and any `.env`/`.dev.vars`. Shell
access is limited to build, type-check and audit commands, with `wrangler deploy`,
`git push` and recursive deletes explicitly denied. Because custom agents do not
inherit steering automatically, the config declares
`file://.kiro/steering/**/*.md` in its `resources`. An `agentSpawn` hook runs
`git status --short` so every session starts with the working tree state visible.

### Spec-driven work

`.kiro/specs/security-hardening/` documents a full audit session as
requirements → design → tasks:

- **`requirements.md`** — six numbered requirements, including "verification, not
  assertion": every claim must be backed by tool output.
- **`design.md`** — the decisions and the rejected alternatives. For example,
  three CSP strategies were compared before choosing Astro's `experimental.csp`,
  because hand-maintained hashes in `_headers` break on every rebuild.
- **`tasks.md`** — task-by-task outcomes with honest statuses, including one fix
  that was implemented, verified, and then reverted at the owner's request.

Concrete results from that session: the secret scan covered both the working tree
and full git history and came back clean; inline `style=` attributes in the built
HTML went from 48 to 0, which is what allowed a CSP with no `unsafe-inline`;
`public/_headers` was added; and the placeholder `site: "https://example.com"`
that was leaking into canonical URLs, the sitemap and the RSS feed was corrected.

## Configuration

### Required API keys and environment variables

**None.** The project uses no third-party APIs, and no API key, token or secret is
needed to run it locally or in production. There is no `.env` file to create.

The only credential involved is your **Cloudflare login for deploying**, handled
by `npx wrangler login` — it is stored by Wrangler outside the repository and is
never committed.

### Configuration files

| File | What it configures |
| :--- | :--- |
| `wrangler.json` | Cloudflare account id, D1 binding, observability, source maps |
| `astro.config.mjs` | Site URL, MDX + sitemap integrations, CSP directives, Cloudflare adapter |
| `public/_headers` | Security headers on static asset responses |
| `tsconfig.json` | Extends `astro/tsconfigs/strict` |

### Bindings

| Binding | Type | Status |
| :--- | :--- | :--- |
| `DB` | D1 database (`instabid-db`) | Provisioned and typed in `src/env.d.ts`, **not yet queried** |
| `ASSETS` | Static assets fetcher | Used by the Workers assets layer |

Access D1 through `Astro.locals.runtime.env.DB` — never a module-level client.

### Adding a third-party script

The CSP will block any external script by default. Adding analytics requires the
host in **both** `script-src` and `connect-src` in
`astro.config.mjs` → `experimental.csp.directives`, or it fails silently in the
browser with no visible error.

## API/Service Costs

**This project currently costs $0 to run.** It uses no paid third-party API. The
only services involved are Cloudflare Workers and Cloudflare D1, both of which
have a permanent free tier that this project fits inside.

### Cloudflare Workers

| | Free plan | Paid plan |
| :--- | :--- | :--- |
| Requests | 100,000 / day | $5/mo minimum, 10M/month included, then $0.30 / million |
| CPU time | 10 ms per invocation | 30M CPU ms/month included, then $0.02 / million CPU ms |
| Static asset requests | **Free and unlimited** | **Free and unlimited** |

This matters for cost: instabid.lol is a static-first build, so the leaderboard,
CSS, fonts and images are served as static assets and **do not count against the
request limit at all**. Only `/rss.xml` invokes the Worker.

### Cloudflare D1

| | Free plan | Paid plan |
| :--- | :--- | :--- |
| Rows read | 5 million / day | 25 billion/month included, then $0.001 / million |
| Rows written | 100,000 / day | 50 million/month included, then $1.00 / million |
| Storage | 5 GB total | First 5 GB included, then $0.75 / GB-month |

D1 charges nothing for egress and scales to zero — no queries means no compute
charge. Since no queries are wired up yet, current D1 usage is zero.

### Workers Logs

`observability.enabled` is `true` in `wrangler.json`. On the free plan that
includes 200,000 log events per day with 3-day retention.

Figures above are from Cloudflare's pricing docs (Workers updated 2026-07-07, D1
updated 2026-04-21). Pricing changes — check
[Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) and
[D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) for current
rates, and use the Cloudflare dashboard for your own usage.

## Rate Limits & Usage Restrictions

### Platform limits

- **100,000 Worker requests per day** on the free plan. Free-plan limits reset
  daily at 00:00 UTC, and exceeding one causes further operations of that type to
  fail with an error. Static assets are exempt.
- **10 ms CPU time per invocation** on the free plan.
- **D1 free tier**: 5M rows read/day, 100K rows written/day, 5 GB storage. Once
  the storage limit is reached you must delete data before inserting more.

### Application restrictions

- **Bids are not persisted.** State is in-memory and resets on reload. Nothing is
  written to D1 yet, so there is no server-side rate limiting on adding handles.
- **No authentication.** Anyone can add or bid on any handle, including one they
  do not own. There is no ownership verification.
- **No Instagram API integration.** Follower counts and verified badges come from
  the hardcoded seed data — they are not fetched or verified. Profile links are
  plain URLs to instagram.com; no Instagram API is called, so Instagram's API
  rate limits do not apply.

### Known limitations

- Handle input is not currently validated or escaped before rendering. The
  hash-based CSP is what prevents injected markup from executing script. This must
  be resolved before bids are persisted to D1, since stored input would then be
  served to every visitor. Tracked in `.kiro/steering/security.md`.
- `public/_headers` applies to **static asset responses only**. Worker-rendered
  routes such as `/rss.xml` do not receive those headers.
- `instabid-simple.html` is a prototype and ships no CSP.
- Some Astro blog-starter template content is still present (`about.astro`, the
  demo posts under `src/content/blog/`, and the footer social links).
- `npm audit` reports open advisories that require breaking major upgrades
  (`astro` 5→7, `@astrojs/cloudflare` 12→14). Not yet applied.

## Tech Stack

- **[Astro 5](https://astro.build)** — static-first with server routes where needed
- **[Cloudflare Workers](https://developers.cloudflare.com/workers/)** via `@astrojs/cloudflare`
- **[Cloudflare D1](https://developers.cloudflare.com/d1/)** — SQLite at the edge
- **TypeScript** — strict mode
- **No UI framework** — plain `.astro` components and vanilla TS

## Credits

Bootstrapped from the [Astro blog starter](https://github.com/cloudflare/templates/tree/main/astro-blog-starter-template),
whose blog styling is based on [Bear Blog](https://github.com/HermanMartinus/bearblog/).
