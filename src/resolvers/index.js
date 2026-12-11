// Forge backend: resolvers for the UI panels + actions for the Rovo agent.
// Runs ONLY inside Atlassian Forge (needs `forge deploy` + a Jira Cloud
// developer site — see README "Deploy to Forge"). It imports @forge/api,
// which is not installed locally; the local demo does not use this file.
// The scoring itself lives in src/lib/readiness.js and is identical in both.
import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import { computeReadiness, toTeamworkGraph } from '../lib/readiness';
import { SAMPLE_RELEASE } from '../lib/sample-data';

const resolver = new Resolver();

// Map one Jira issue (REST v3 shape) onto the engine's input shape.
function toEngineIssue(issue, specKeys) {
  const f = issue.fields || {};
  return {
    key: issue.key,
    summary: f.summary || '',
    status: (f.status && f.status.name) || 'To Do',
    assignee: (f.assignee && f.assignee.displayName) || null,
    priority: (f.priority && f.priority.name) || 'Medium',
    updated: f.updated || new Date().toISOString(),
    estimate: f.customfield_10016 ?? f.storyPoints ?? null, // story points field varies by site
    hasSpec: specKeys.has(issue.key),
    type: (f.issuetype && f.issuetype.name) || 'Task',
    blocked: (f.labels || []).includes('blocked'),
    blocks: (f.issuelinks || [])
      .filter((l) => l.type && l.type.name === 'Blocks' && l.outwardIssue)
      .map((l) => l.outwardIssue.key),
  };
}

// Which issues in this version link to a Confluence page? Confluence search
// (CQL) for pages mentioning the issue key is the cheap, permission-safe
// signal — no content is read, only "a spec exists".
async function specLinkedKeys(issueKeys) {
  if (!issueKeys.length) return new Set();
  try {
    const cql = issueKeys.map((k) => `text ~ "${k}"`).join(' OR ');
    const res = await api.asUser().requestConfluence(route`/wiki/rest/api/search?cql=${cql}&limit=50`);
    const data = await res.json();
    const keys = new Set();
    (data.results || []).forEach((r) => {
      issueKeys.forEach((k) => { if ((r.title + r.excerpt).includes(k)) keys.add(k); });
    });
    return keys;
  } catch (e) {
    console.warn('ShipCheck: Confluence spec lookup failed, treating specs as unknown', e);
    return new Set();
  }
}

async function fetchVersionIssues(projectKey, version) {
  const jql = `project = ${projectKey} AND fixVersion = "${version}" ORDER BY updated DESC`;
  const res = await api.asUser().requestJira(route`/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&fields=summary,status,assignee,priority,updated,labels,issuetype,issuelinks&maxResults=100`);
  if (!res.ok) throw new Error(`Jira search failed: ${res.status}`);
  const data = await res.json();
  const issues = data.issues || [];
  const specKeys = await specLinkedKeys(issues.map((i) => i.key));
  return issues.map((i) => toEngineIssue(i, specKeys));
}

function reportFor(projectKey, version, engineIssues) {
  const report = computeReadiness(engineIssues);
  return {
    projectKey, version, ...report,
    graph: toTeamworkGraph(engineIssues), // Teamwork Graph view: issues→people→docs
    generatedAt: new Date().toISOString(),
    source: 'live-jira',
  };
}

resolver.define('getReadiness', async ({ payload, context }) => {
  // Project page: version comes from the panel; fall back to sample data so
  // the panel still renders something useful on a fresh install.
  const projectKey = payload?.projectKey || context?.extension?.project?.key;
  const version = payload?.version;
  if (!projectKey || !version) {
    return { ...reportFor('SHOP', 'v2.4 (sample)', SAMPLE_RELEASE.issues), source: 'sample-data' };
  }
  return reportFor(projectKey, version, await fetchVersionIssues(projectKey, version));
});

resolver.define('getIssueReadiness', async ({ context }) => {
  const key = context?.extension?.issue?.key;
  if (!key) return { error: 'No issue in context' };
  const [projectKey] = key.split('-');
  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${key}?fields=summary,status,assignee,priority,updated,labels,issuetype,issuelinks`);
  const issue = await res.json();
  const specKeys = await specLinkedKeys([key]);
  const engineIssue = toEngineIssue(issue, specKeys);
  const single = computeReadiness([engineIssue]);
  return { key, issue: engineIssue, flags: single.flags, scoreContribution: single };
});

// --- Rovo agent actions (same engine, tool-shaped outputs) ---
export async function getReleaseReadiness({ projectKey, version }) {
  if (!projectKey || !version) return { error: 'Provide a Jira project key and fixVersion, e.g. SHOP / v2.4.' };
  return reportFor(projectKey, version, await fetchVersionIssues(projectKey, version));
}

export async function listReleaseBlockers({ projectKey, version }) {
  const report = await getReleaseReadiness({ projectKey, version });
  if (report.error) return report;
  return { projectKey, version, score: report.score, verdict: report.verdict, flags: report.flags, recommendations: report.recommendations };
}

export const handler = resolver.getDefinitions();
