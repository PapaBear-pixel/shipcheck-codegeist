# ShipCheck — Submission checklist (Codegeist 2026)

Deadline: **22 Dec 2026, 21:00 WAT** (12:00 PT) · Page: https://codegeist2026.devpost.com/
Category: **Apps for Software Teams** · Bonuses targeted: **Best Agents (Rovo)**,
**Teamwork Graph integration** (graph consumption; see gap note below).

## Done ✅ (updated 11 Dec 2026)

- [x] Forge app built: `manifest.yml` (project page, issue panel, Rovo agent,
      2 reusable actions), resolver (`src/resolvers/index.js`), UI Kit 2 panel
      (`src/frontend/index.jsx`)
- [x] Deterministic readiness engine (`src/lib/readiness.js`) — pure JS, zero deps
- [x] 7 passing tests (`npm test`)
- [x] Working local demo — `npm run demo` → http://localhost:8080, interactive
      (edit issues, score recomputes live) + JSON API (`GET/POST /api/readiness`)
- [x] README with setup/run/deploy instructions; architecture doc (`docs/ARCHITECTURE.md`)
- [x] Original work, MIT licence, no paid services, no external LLM, no secrets in repo
- [x] **Public GitHub repo:** https://github.com/PapaBear-pixel/shipcheck-codegeist
      — fresh-clone verified 11 Dec: `npm test` 7/7 pass, demo serves 60/100 "Not ready"
- [x] **Demo video (1 min 19 s, under the 5-min limit):**
      `video/shipcheck-demo.mp4` — real screen recording of the running demo
      (60/100 → fixed live to 70/100), title/end cards, no music, no voiceover.
      Shot list: `video/SCRIPT.md`. **NOT yet uploaded to YouTube** — Peter
      has no personal channel; upload needs his own verification.

## Still needs Peter ⏳

- [ ] **Atlassian account + free developer site** — sign up at
      https://developer.atlassian.com/cloud/ (free; do not pay for anything).
      I cannot create this account for you.
- [ ] **Forge deploy + install** — `npm install -g @forge/cli && forge login`,
      then from this folder: `npm install`, `forge register`, `forge deploy`,
      `forge install`. Replace the placeholder `app.id` in `manifest.yml`
      with the real ID from `forge register`. Fix any manifest/schema errors
      the CLI reports (the manifest is written from the docs, not yet
      CLI-validated) and re-run `npm test` + the demo after any engine change.
- [ ] **Installation link for judges** — in the Forge developer console, start
      sharing the app and copy the installation link (required by the rules).
- [ ] **Demo video (< 5 min, public on YouTube)** — record the local demo
      (`npm run demo`) and, if the Forge deploy worked, the Jira panels too.
      Script: 0:00 problem → 0:30 score breakdown on v2.4 → 1:30 fix an issue
      live, score moves → 2:30 Rovo agent answers "Is v2.4 ready?" → 3:30
      Teamwork Graph view → 4:00 who it's for + install link. No copyrighted
      music, no third-party trademarks in the video.
- [ ] **Devpost submission** (do NOT submit until the video + install link exist):
      register/join at https://codegeist2026.devpost.com/, fill in the text
      description + "how it meets the technology requirement" (copy from
      README), select category **Apps for Software Teams** and bonuses
      **Best Agents** + **Teamwork Graph integration**, paste the YouTube link
      and the Forge installation link, add testing instructions (README § Deploy).
- [ ] **Eligibility check** — Nigeria is NOT on the rules' excluded-countries
      list (Brazil, Quebec, Russia, Belarus, Crimea, Cuba, Iran, North Korea,
      Syria, Sudan, Myanmar, OFAC-designated). Peter must be of age of majority
      in Nigeria and confirm nothing else in the rules excludes him.

## Known gaps / honest notes

- **Forge not yet deployed/tested on a live tenant** — needs Peter's login.
  The demo proves the product logic; the Jira integration is code-complete
  but unvalidated until first `forge deploy`.
- **Teamwork Graph bonus is partial:** the app models and consumes graph
  relationships (issues → people → docs → blockers) but does not yet call the
  Teamwork Graph API to write/read the graph. If time allows before the
  deadline, wire `toTeamworkGraph()` output to the TWG API in the resolver.
- **No MCP bonus:** no `rovo:mcp` module is included (kept the manifest to
  modules I could write confidently without a live CLI to validate against).
- **No Marketplace listing:** the Marketplace bonus needs a listing/review
  ticket; not attempted — would need the deployed app first.
