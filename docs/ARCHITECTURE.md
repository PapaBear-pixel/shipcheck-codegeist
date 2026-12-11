# Architecture

```
Jira Cloud (live)                Forge runtime (nodejs22.x)
┌──────────────┐   JQL / REST v3  ┌──────────────────────────────┐
│ Issues in a  │ ───────────────► │ src/resolvers/index.js       │
│ fixVersion   │                  │  fetchVersionIssues()        │
│ Confluence   │ ── CQL search ──►│  specLinkedKeys()            │
│ (spec exists)│                  │  → toEngineIssue()           │
└──────────────┘                  └──────────┬───────────────────┘
                                             │ pure data in
                                  ┌──────────▼───────────────────┐
                                  │ src/lib/readiness.js         │
                                  │ computeReadiness() → 0–100,  │
                                  │ breakdown, flags, fixes,     │
                                  │ bus-factor                   │
                                  │ toTeamworkGraph() → nodes/   │
                                  │ edges (issues→people→docs)   │
                                  └──────────┬───────────────────┘
                                             │
              ┌──────────────────────────────┼──────────────────────────────┐
              ▼                              ▼                              ▼
   jira:projectPage +          rovo:agent "ShipCheck        Local demo (no Atlassian
   jira:issuePanel (UI Kit 2,  Release Advisor" +          account needed)
   src/frontend/index.jsx)     2 action modules             demo/server.js +
                               (get-release-readiness,      demo/public/* loads
                               list-release-blockers)       readiness.js directly
```

## Design decisions

- **One engine, two runtimes.** `readiness.js` is dependency-free UMD, so the
  exact code the judges test in Jira is the code the demo runs. No drift
  between "demo" and "real app" — a common hackathon failure mode.
- **Deterministic, not LLM.** Forge LLMs are optional per the hackathon page
  and cost money; a score nobody can explain is worse than useless for a
  release decision. The Rovo agent is grounded: it may only report tool
  results, never invent issue data (see its prompt in `manifest.yml`).
- **Sample-data fallback.** If no version is selected, the panels render the
  fictional v2.4 release so a fresh install still demonstrates the product.
- **Zero runtime dependencies** for the demo and engine: `npm test` and
  `npm run demo` work on a bare Node 20+ install. Forge packages are
  `devDependencies` only (needed at deploy time, not to run the demo).
