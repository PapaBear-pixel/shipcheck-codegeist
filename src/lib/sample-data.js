// Sample release used by the local demo and the Forge app's "try with sample
// data" fallback. Fictional team, realistic mix: done work, blockers, an
// unassigned issue, a stale issue, missing specs — so the score is not 100
// and every check has something to show.
const SAMPLE_RELEASE = {
  name: 'Checkout Revamp — v2.4',
  projectKey: 'SHOP',
  version: 'v2.4',
  issues: [
    { key: 'SHOP-101', summary: 'Redesign checkout form', status: 'Done', assignee: 'Ada', priority: 'High', updated: '2026-12-09T10:00:00Z', estimate: 5, hasSpec: true, type: 'Story' },
    { key: 'SHOP-102', summary: 'Add Paystack payment option', status: 'In Progress', assignee: 'Ada', priority: 'Highest', updated: '2026-12-10T09:00:00Z', estimate: 8, hasSpec: true, type: 'Story', blocks: ['SHOP-105'] },
    { key: 'SHOP-103', summary: 'Fix cart total rounding bug', status: 'In Progress', assignee: 'Bola', priority: 'High', updated: '2026-12-08T14:00:00Z', estimate: 3, hasSpec: true, type: 'Bug' },
    { key: 'SHOP-104', summary: 'Checkout fails on slow 3G', status: 'To Do', assignee: null, priority: 'Medium', updated: '2026-12-10T08:00:00Z', estimate: null, hasSpec: false, type: 'Bug' },
    { key: 'SHOP-105', summary: 'Receipt email after payment', status: 'To Do', assignee: 'Chidi', priority: 'Medium', updated: '2026-11-20T11:00:00Z', estimate: 2, hasSpec: false, type: 'Story', labels: ['blocked'] },
    { key: 'SHOP-106', summary: 'Translate checkout to French', status: 'Done', assignee: 'Bola', priority: 'Low', updated: '2026-12-07T16:00:00Z', estimate: 2, hasSpec: true, type: 'Task' },
    { key: 'SHOP-107', summary: 'Add order tracking link', status: 'In Progress', assignee: 'Ada', priority: 'Medium', updated: '2026-12-10T07:30:00Z', estimate: 3, hasSpec: true, type: 'Story' },
    { key: 'SHOP-108', summary: 'VAT calculation for EU orders', status: 'To Do', assignee: 'Chidi', priority: 'High', updated: '2026-12-09T12:00:00Z', estimate: 5, hasSpec: false, type: 'Story' },
    { key: 'SHOP-109', summary: 'Load-test checkout at 1k req/min', status: 'Done', assignee: 'Bola', priority: 'High', updated: '2026-12-05T09:00:00Z', estimate: 5, hasSpec: true, type: 'Task' },
    { key: 'SHOP-110', summary: 'Refund flow for failed payments', status: 'In Progress', assignee: 'Ada', priority: 'Highest', updated: '2026-11-25T10:00:00Z', estimate: 8, hasSpec: true, type: 'Story' },
    { key: 'SHOP-111', summary: 'Update help centre screenshots', status: 'To Do', assignee: null, priority: 'Low', updated: '2026-12-10T06:00:00Z', estimate: 1, hasSpec: false, type: 'Task' },
    { key: 'SHOP-112', summary: 'Accessibility audit of checkout', status: 'Done', assignee: 'Chidi', priority: 'Medium', updated: '2026-12-06T13:00:00Z', estimate: 3, hasSpec: true, type: 'Task' },
  ],
};

if (typeof module !== 'undefined' && module.exports) module.exports = { SAMPLE_RELEASE };
