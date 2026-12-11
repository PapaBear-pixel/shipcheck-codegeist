// Tests for the ShipCheck readiness engine. Run: npm test  (node --test, no deps)
const test = require('node:test');
const assert = require('node:assert/strict');
const { computeReadiness, toTeamworkGraph } = require('./readiness');
const { SAMPLE_RELEASE } = require('./sample-data');

const NOW = new Date('2026-12-11T00:00:00Z');
const base = (over) => ({ key: 'X-1', summary: 't', status: 'Done', assignee: 'Ada', priority: 'Medium', updated: '2026-12-10T00:00:00Z', estimate: 3, hasSpec: true, type: 'Story', ...over });

test('all-done release scores 100 and says Ship it', () => {
  const r = computeReadiness([base({}), base({ key: 'X-2' })], NOW);
  assert.equal(r.score, 100);
  assert.equal(r.verdict, 'Ship it');
  assert.equal(r.counts.done, 2);
});

test('empty scope is handled, not a crash', () => {
  const r = computeReadiness([], NOW);
  assert.equal(r.score, 100); // no open work, nothing failing
  assert.equal(r.verdict, 'No issues in scope');
});

test('open blocker costs blocker points and appears in flags + recommendations', () => {
  const r = computeReadiness([base({ status: 'In Progress', blocked: true })], NOW);
  assert.ok(r.breakdown.blockers < 25);
  assert.equal(r.counts.openBlockers, 1);
  assert.ok(r.flags.some((f) => f.kind === 'blocker'));
  assert.ok(r.recommendations.join(' ').includes('blocker'));
});

test('unassigned, stale, missing-spec and missing-estimate issues are all counted', () => {
  const issues = [
    base({ key: 'A', status: 'To Do', assignee: null }),
    base({ key: 'B', status: 'To Do', updated: '2026-11-01T00:00:00Z' }), // stale
    base({ key: 'C', status: 'To Do', hasSpec: false }),
    base({ key: 'D', status: 'To Do', estimate: null }),
  ];
  const r = computeReadiness(issues, NOW);
  assert.equal(r.counts.unassigned, 1);
  assert.equal(r.counts.stale, 1);
  assert.equal(r.counts.noSpec, 1);
  assert.equal(r.counts.noEstimate, 1);
  assert.ok(r.score < 65, `expected low score, got ${r.score}`);
  assert.equal(r.verdict, 'Not ready');
});

test('bus-factor warning fires when one person holds >50% of open work', () => {
  const issues = [1, 2, 3].map((n) => base({ key: `B-${n}`, status: 'In Progress', assignee: 'Ada' }));
  const r = computeReadiness(issues, NOW);
  assert.equal(r.busFactor.person, 'Ada');
  assert.equal(r.busFactor.share, 100);
  assert.ok(r.recommendations.join(' ').includes('Bus-factor'));
});

test('sample release: deterministic score, verdict Caution/Not ready, every check exercised', () => {
  const r1 = computeReadiness(SAMPLE_RELEASE.issues, NOW);
  const r2 = computeReadiness(SAMPLE_RELEASE.issues, NOW);
  assert.deepEqual(r1, r2); // deterministic
  assert.equal(r1.counts.total, 12);
  assert.equal(r1.counts.done, 4);
  assert.equal(r1.counts.openBlockers, 1);
  assert.equal(r1.counts.unassigned, 2);
  assert.equal(r1.counts.stale, 2); // SHOP-105 (Nov 20) and SHOP-110 (Nov 25)
  assert.ok(r1.score >= 0 && r1.score <= 100);
  assert.ok(['Caution — fix the blockers first', 'Not ready'].includes(r1.verdict));
  assert.ok(r1.recommendations.length >= 3);
});

test('teamwork graph: issues link to people and docs, blocks edges present', () => {
  const g = toTeamworkGraph(SAMPLE_RELEASE.issues);
  assert.ok(g.nodes.some((n) => n.type === 'person' && n.label === 'Ada'));
  assert.ok(g.nodes.some((n) => n.type === 'document'));
  assert.ok(g.edges.some((e) => e.rel === 'blocks' && e.from === 'SHOP-102'));
  assert.ok(g.edges.some((e) => e.rel === 'assigned-to'));
});
