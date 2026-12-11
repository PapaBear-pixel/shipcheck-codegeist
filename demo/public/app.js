// Demo UI: fetches the sample release, renders the ShipCheck report using
// the SAME engine file as the Forge app (window.ShipCheck, loaded from
// readiness.js), and recomputes live as the user edits issues.
const NOW = new Date('2026-12-11T00:00:00Z');
let issues = [];
let releaseName = '';

const LABELS = { completion: 'Done', blockers: 'No blockers', ownership: 'Owned', freshness: 'Fresh', spec: 'Spec linked' };

async function load() {
  const res = await fetch('/api/sample');
  const data = await res.json();
  releaseName = data.name;
  issues = data.issues;
  document.getElementById('releaseName').textContent = releaseName;
  render();
}

function render() {
  const report = ShipCheck.computeReadiness(issues, NOW);
  document.getElementById('score').textContent = report.score + '/100';
  document.getElementById('verdict').textContent = report.verdict;
  document.getElementById('breakdown').innerHTML = Object.entries(report.breakdown).map(([k, v]) => {
    const max = report.weights[k];
    const cls = v / max >= 0.8 ? '' : v / max >= 0.5 ? 'mid' : 'low';
    return `<div class="bar-row"><span>${LABELS[k]}</span><div class="bar ${cls}"><div style="width:${(v / max) * 100}%"></div></div><span>${v}/${max}</span></div>`;
  }).join('');
  document.getElementById('recommendations').innerHTML = report.recommendations.map((r) => `<li>${r}</li>`).join('');
  document.getElementById('busFactor').textContent = report.busFactor
    ? `Busiest person: ${report.busFactor.person} holds ${report.busFactor.openIssues} of ${report.counts.open} open issues (${report.busFactor.share}%).`
    : '';
  const flagByKey = {};
  report.flags.forEach((f) => { (flagByKey[f.key] = flagByKey[f.key] || []).push(f); });
  document.getElementById('issues').innerHTML = issues.map((iss, i) => {
    const flags = flagByKey[iss.key] || [];
    return `<tr>
      <td><strong>${iss.key}</strong></td><td>${iss.summary}</td>
      <td><select data-i="${i}" data-f="status">
        ${['To Do', 'In Progress', 'Done'].map((s) => `<option ${iss.status === s ? 'selected' : ''}>${s}</option>`).join('')}
      </select></td>
      <td><select data-i="${i}" data-f="assignee">
        ${['', 'Ada', 'Bola', 'Chidi'].map((a) => `<option value="${a}" ${((iss.assignee || '') === a) ? 'selected' : ''}>${a || '— unassigned'}</option>`).join('')}
      </select></td>
      <td><input type="checkbox" data-i="${i}" data-f="hasSpec" ${iss.hasSpec ? 'checked' : ''}> linked</td>
      <td>${flags.length ? flags.map((f) => `<span class="flag">${f.kind}</span>`).join('') : '<span class="flag ok">clean</span>'}</td>
    </tr>`;
  }).join('');
  const g = ShipCheck.toTeamworkGraph(issues);
  document.getElementById('graph').innerHTML =
    g.edges.map((e) => `<li><code>${e.from}</code> — ${e.rel} → <code>${e.to}</code></li>`).join('');
}

document.addEventListener('change', (e) => {
  const t = e.target;
  const i = Number(t.dataset.i);
  if (Number.isNaN(i) || !t.dataset.f) return;
  const f = t.dataset.f;
  issues[i][f] = f === 'hasSpec' ? t.checked : (t.value || null);
  if (f === 'status' && t.value === 'Done') issues[i].updated = NOW.toISOString();
  render();
});
document.getElementById('resetBtn').addEventListener('click', load);
load();
