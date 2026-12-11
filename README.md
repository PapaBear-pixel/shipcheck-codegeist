# ShipCheck — Release Readiness for Jira

**Codegeist 2026** · Category: **Apps for Software Teams** · Solo entry by Peter Maduneme (PapaBear-pixel)
· Deadline: **22 Dec 2026, 21:00 WAT** (12:00 PT) · Hackathon page: https://codegeist2026.devpost.com/

## The problem

Teams guess whether a release is ready. Status meetings, gut feel, and a Jira
board full of tickets nobody has triaged. A release ships with an open blocker,
an unassigned critical bug, or work nobody has touched in three weeks — and
only finds out in production.

## What ShipCheck does

ShipCheck turns any Jira release (fixVersion) into a plain-language,
**explainable 0–100 readiness score** — no black box, no paid LLM:

| Check (points) | What it measures |
|---|---|
| Done — 30 | Share of issues Done/Closed |
| No blockers — 25 | Open blocked issues (−5 each) |
| Owned — 15 | Open issues with an assignee |
| Fresh — 15 | Open issues updated in the last 14 days |
| Spec linked — 15 | Open issues linked to a Confluence spec |

Verdict: **≥85 Ship it · 65–84 Caution · <65 Not ready**. Every lost point
traces to a named issue, and the app lists the fixes in priority order —
blockers first — plus a **bus-factor warning** when one person holds >50% of
open work. A Teamwork Graph view shows issues → people → spec docs.

## Surfaces (Forge)

- **Jira project page** (`jira:projectPage`) — the release dashboard.
- **Jira issue panel** (`jira:issuePanel`) — what this issue contributes, its flags.
- **Rovo agent** (`rovo:agent` + 2 reusable `action` modules) — answers
  *"Is v2.4 ready to ship?"*, *"What's blocking this release?"*,
  *"Who is overloaded?"* from live Jira data. Bonus target: **Best Agents**.
  Bonus target (partial): **Teamwork Graph integration** — the app consumes
  Jira/Confluence data as a graph (issues → people → docs → blockers) and
  exposes it in the UI; it does not yet write to the Teamwork Graph API.

## Project layout

```
manifest.yml                  Forge manifest (panels, Rovo agent, actions, scopes)
src/lib/readiness.js          THE engine — pure JS, zero deps, shared by Forge + demo
src/lib/readiness.test.js     7 tests (node --test)
src/lib/sample-data.js        Fictional "Checkout Revamp v2.4" release (12 issues)
src/resolvers/index.js        Forge backend: Jira/Confluence queries → engine
src/frontend/index.jsx        Forge UI Kit 2 panel (Jira)
demo/server.js                Zero-dep Node server for the local demo
demo/public/                  Interactive demo UI (same engine, runs in browser)
docs/ARCHITECTURE.md          How it fits together + judging-criteria mapping
SUBMISSION-CHECKLIST.md       What's done / what still needs Peter
```

## Run it (no Atlassian account needed)

Requires Node 20+ only. No install step — there are no runtime dependencies.

```bash
npm test          # 7 engine tests
npm run demo      # → http://localhost:8080
```

The demo loads the fictional v2.4 release, shows the score, the five checks,
the fix list, and the issue table. **Try it:** mark an issue Done, assign an
unassigned one, or tick "spec linked" — the score recomputes live. API too:

```bash
curl http://localhost:8080/api/readiness
curl -X POST http://localhost:8080/api/readiness \
  -H 'Content-Type: application/json' \
  -d '{"issues":[{"key":"X-1","summary":"t","status":"Done","assignee":"Ada","updated":"2026-12-10T00:00:00Z","estimate":3,"hasSpec":true}]}'
```

## Verified results (11 Dec 2026, local run — Node v24.22.1)

- `npm test` — **7/7 pass** (engine tests: 100-point release, empty scope,
  blocker cost, unassigned/stale/no-spec counting, bus-factor, sample release,
  Teamwork Graph edges).
- `npm run demo` → http://localhost:8080 — sample release
  **"Checkout Revamp — v2.4" scores 60/100, verdict "Not ready"**:
  12 issues (4 done, 8 open), 1 open blocker (SHOP-105), 2 unassigned,
  2 stale, 4 with no linked spec. Breakdown: Done 10/30, No blockers 20/25,
  Owned 11/15, Fresh 11/15, Spec linked 8/15.
- Demo video: `video/shipcheck-demo.mp4` (recorded from this running demo;
  see `video/SCRIPT.md` for the shot list).

## Deploy to Forge (needs Peter — free, no payment)

1. Free Atlassian Cloud developer site: https://developer.atlassian.com/cloud/
   (sign up with an Atlassian account; free developer licence).
2. Install the Forge CLI and log in: `npm install -g @forge/cli && forge login`
3. From this folder: `npm install` (Forge packages only), then
   `forge register` (replace the placeholder `app.id` in `manifest.yml` with
   the real one), `forge deploy`, `forge install` (pick your dev Jira site).
4. Create a Forge **installation link** for judges:
   https://developer.atlassian.com/platform/forge/distribute-your-apps/#start-sharing-your-app
   — paste that link into the Devpost submission.
5. In Jira, open any project → ShipCheck page; open an issue → ShipCheck panel.

> ⚠️ The Forge manifest, resolver and UI in this repo are written from the
> current Forge docs but have **not** been validated by `forge deploy` yet —
> that needs Peter's Atlassian login, which I don't have and must not create
> for him. Expect small manifest/schema fixes on first deploy; the scoring
> engine itself is tested (see `npm test`).

## Why this wins on the judging criteria (20% each)

- **Tech implementation:** a real, non-trivial engine + live Jira/Confluence
  queries + Rovo agent actions — not a hardcoded demo path.
- **Design:** one coherent product (dashboard, panel, agent) with one score
  and one fix list everywhere.
- **Impact:** every software team shipping on Jira has this exact problem;
  the fix list is immediately actionable.
- **Innovation:** explainable, deterministic readiness (no LLM guesswork) +
  bus-factor and Teamwork Graph context in the same view.
- **Presentation:** the demo runs anywhere in 10 seconds and the video can be
  recorded straight from it (see SUBMISSION-CHECKLIST.md).
