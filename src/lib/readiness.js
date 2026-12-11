// ShipCheck readiness engine — pure, dependency-free, deterministic.
// Shared by the Forge resolver (src/resolvers/index.js) and the local demo
// (demo/public/app.js loads this same file in the browser).
// UMD-style export so it works in Node (CommonJS) and in the browser.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ShipCheck = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const STALE_DAYS = 14;
  const WEIGHTS = { completion: 30, blockers: 25, ownership: 15, freshness: 15, spec: 15 };

  function daysSince(iso, now) {
    return (now - new Date(iso).getTime()) / (1000 * 60 * 60 * 24);
  }

  function isDone(issue) {
    return ['Done', 'Closed', 'Resolved'].includes(issue.status);
  }
  function isBlocked(issue) {
    return issue.blocked === true || (issue.labels || []).includes('blocked');
  }

  /**
   * @param {Array} issues - {key, summary, status, assignee|null, priority,
   *   updated (ISO), estimate|null (story points), hasSpec:boolean, type}
   * @param {Date} [now=new Date()]
   * @returns readiness report {score, verdict, breakdown, counts, flags, recommendations, ...}
   */
  function computeReadiness(issues, now) {
    now = now || new Date();
    const list = Array.isArray(issues) ? issues : [];
    const total = list.length;
    const done = list.filter(isDone);
    const open = list.filter((i) => !isDone(i));
    const blockers = list.filter(isBlocked);
    const openBlockers = blockers.filter((i) => !isDone(i));
    const unassigned = open.filter((i) => !i.assignee);
    const stale = open.filter((i) => daysSince(i.updated, now) > STALE_DAYS);
    const noEstimate = open.filter((i) => i.estimate === null || i.estimate === undefined);
    const noSpec = open.filter((i) => !i.hasSpec);

    const ratio = (n, d) => (d === 0 ? 1 : n / d);
    const breakdown = {
      completion: Math.round(WEIGHTS.completion * ratio(done.length, total)),
      blockers: Math.round(WEIGHTS.blockers * Math.max(0, 1 - openBlockers.length * 0.2)),
      ownership: Math.round(WEIGHTS.ownership * ratio(open.length - unassigned.length, open.length)),
      freshness: Math.round(WEIGHTS.freshness * ratio(open.length - stale.length, open.length)),
      spec: Math.round(WEIGHTS.spec * ratio(open.length - noSpec.length, open.length)),
    };
    const score = Object.values(breakdown).reduce((a, b) => a + b, 0);
    const verdict =
      total === 0 ? 'No issues in scope'
      : score >= 85 ? 'Ship it'
      : score >= 65 ? 'Caution — fix the blockers first'
      : 'Not ready';

    // Bus factor: share of open work held by the single busiest assignee.
    const load = {};
    open.forEach((i) => { if (i.assignee) load[i.assignee] = (load[i.assignee] || 0) + 1; });
    const top = Object.entries(load).sort((a, b) => b[1] - a[1])[0] || null;
    const busFactor = top && open.length > 0
      ? { person: top[0], openIssues: top[1], share: Math.round((top[1] / open.length) * 100) }
      : null;

    const flags = [];
    openBlockers.forEach((i) => flags.push({ key: i.key, kind: 'blocker', text: `Blocked: ${i.summary}` }));
    unassigned.forEach((i) => flags.push({ key: i.key, kind: 'unassigned', text: `Unassigned: ${i.summary}` }));
    stale.forEach((i) => flags.push({ key: i.key, kind: 'stale', text: `Stale (${Math.floor(daysSince(i.updated, now))}d without update): ${i.summary}` }));
    noSpec.forEach((i) => flags.push({ key: i.key, kind: 'no-spec', text: `No linked spec/Confluence doc: ${i.summary}` }));

    const recommendations = [];
    if (openBlockers.length) recommendations.push(`Resolve ${openBlockers.length} open blocker(s) before release — they cost ${WEIGHTS.blockers - breakdown.blockers} of 25 blocker points.`);
    if (unassigned.length) recommendations.push(`Assign ${unassigned.length} unassigned open issue(s) so nothing falls through the cracks.`);
    if (stale.length) recommendations.push(`Chase updates on ${stale.length} stale issue(s) (no update in ${STALE_DAYS}+ days).`);
    if (noSpec.length) recommendations.push(`Link a Confluence spec to ${noSpec.length} open issue(s) so reviewers have context.`);
    if (noEstimate.length) recommendations.push(`Add estimates to ${noEstimate.length} open issue(s) to make the release date credible.`);
    if (busFactor && busFactor.share > 50) recommendations.push(`Bus-factor risk: ${busFactor.person} holds ${busFactor.share}% of open work — spread it out.`);
    if (!recommendations.length) recommendations.push('Nothing blocking — all checks green. Ship it.');

    return {
      score, verdict, breakdown, weights: WEIGHTS,
      counts: { total, done: done.length, open: open.length, openBlockers: openBlockers.length,
        unassigned: unassigned.length, stale: stale.length, noEstimate: noEstimate.length, noSpec: noSpec.length },
      busFactor, flags, recommendations,
    };
  }

  // Teamwork Graph model: the same issues expressed as graph nodes/edges
  // (issue -> assignee -> team, issue -> spec doc, issue -> blocks -> issue).
  // The Forge resolver populates this from the real Teamwork Graph API when
  // available; the demo uses the sample data. No paid API is required.
  function toTeamworkGraph(issues) {
    const nodes = [];
    const edges = [];
    (issues || []).forEach((i) => {
      nodes.push({ id: i.key, type: 'issue', label: i.summary, status: i.status });
      if (i.assignee) {
        nodes.push({ id: `person:${i.assignee}`, type: 'person', label: i.assignee });
        edges.push({ from: i.key, to: `person:${i.assignee}`, rel: 'assigned-to' });
      }
      if (i.hasSpec) {
        nodes.push({ id: `doc:${i.key}`, type: 'document', label: `Spec for ${i.key}` });
        edges.push({ from: i.key, to: `doc:${i.key}`, rel: 'documented-by' });
      }
      (i.blocks || []).forEach((target) => edges.push({ from: i.key, to: target, rel: 'blocks' }));
    });
    const dedupe = (arr) => [...new Map(arr.map((n) => [n.id, n])).values()];
    return { nodes: dedupe(nodes), edges };
  }

  return { computeReadiness, toTeamworkGraph, STALE_DAYS, WEIGHTS };
});
