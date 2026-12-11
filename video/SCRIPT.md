# ShipCheck demo video — script & shot list

File: `shipcheck-demo.mp4` — **1 min 19 s** (limit: under 5 min), 1280×720,
H.264, no audio, no voiceover, no music, no third-party trademarks.
Recorded 11 Dec 2026 from the REAL running demo (`npm run demo`,
http://localhost:8080) with Playwright screen capture — every score shown is
computed live by `src/lib/readiness.js` from the fictional sample release
"Checkout Revamp — v2.4" (12 issues). Nothing is staged or faked.

| Time | Shot | What the viewer sees (real values) |
|---|---|---|
| 0:00–0:07 | Title card | ShipCheck — Release readiness for Jira · Codegeist 2026 · Apps for Software Teams |
| 0:07–0:14 | The score | **60/100 "Not ready"** — Checkout Revamp v2.4 |
| 0:14–0:21 | Why this score? | Five checks: Done 10/30, No blockers 20/25, Owned 11/15, Fresh 11/15, Spec linked 8/15 |
| 0:21–0:27 | What to fix first | Fix list (5 items) + bus-factor note: Ada holds 3 of 8 open issues (38%) |
| 0:27–0:31 | Issue table | 12 issues with status / assignee / spec controls |
| 0:31–0:36 | Fix 1, live | SHOP-104 "Checkout fails on slow 3G" marked Done → score **60 → 66** |
| 0:36–0:41 | Fix 2, live | SHOP-111 assigned to Bola → **66 → 68** |
| 0:41–0:46 | Fix 3, live | SHOP-108 spec linked → **68 → 70** |
| 0:46–0:53 | New score | **70/100 "Caution — fix the blockers first"**; Done 13/30, Owned 15/15, Spec 11/15; fix list down to 3 items |
| 0:53–1:00 | Teamwork Graph view | Issues → people → spec docs edges |
| 1:00–1:09 | — | (clip ends; end card follows) |
| 1:09–1:19 | End card | Repo URL, `npm test` / `npm run demo`, Forge surfaces, honest note that Forge deploy is not yet live-validated |

## What the video does NOT show (honest gap)

The Forge app running inside real Jira (project page, issue panel, Rovo
agent) is not in the video — that needs Peter's free Atlassian account and
`forge deploy`, which has not happened yet. The video shows the local demo
only, and the end card says so. If the Forge deploy succeeds before the
22 Dec deadline, re-record the Jira-panel segment and replace this file.

## How it was made

- `record.js` (kept in /tmp, not in the repo): Playwright-core driving the
  cached Chromium build, video capture at 1280×720, scripted real clicks on
  the demo's own controls.
- Title/end cards: ffmpeg `drawtext` on a solid background (DejaVu fonts).
- Assembly: ffmpeg concat → `shipcheck-demo.mp4` (H.264, yuv420p, 30 fps).
- Frames verified: 60/100 at 0:04, 70/100 at 0:45 of the raw capture.
