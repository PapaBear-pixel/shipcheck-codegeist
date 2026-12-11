// ShipCheck local demo — zero-dependency Node server.
// Serves the interactive demo (demo/public/) plus a tiny JSON API that runs
// the SAME engine as the Forge app, so the demo is a real working preview.
// Usage:  npm run demo   →  http://localhost:8080
const http = require('http');
const fs = require('fs');
const path = require('path');
const { computeReadiness, toTeamworkGraph } = require('../src/lib/readiness');
const { SAMPLE_RELEASE } = require('../src/lib/sample-data');

const PORT = process.env.PORT || 8080;
const PUBLIC = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

function send(res, code, body, type = 'application/json') {
  res.writeHead(code, { 'Content-Type': type });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname === '/api/readiness' && req.method === 'GET') {
    const report = computeReadiness(SAMPLE_RELEASE.issues, new Date('2026-12-11T00:00:00Z'));
    return send(res, 200, JSON.stringify({ release: SAMPLE_RELEASE.name, ...report, graph: toTeamworkGraph(SAMPLE_RELEASE.issues) }));
  }
  if (url.pathname === '/api/readiness' && req.method === 'POST') {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      try {
        const { issues } = JSON.parse(body || '{}');
        if (!Array.isArray(issues)) return send(res, 400, JSON.stringify({ error: 'POST { "issues": [...] }' }));
        return send(res, 200, JSON.stringify(computeReadiness(issues)));
      } catch (e) { return send(res, 400, JSON.stringify({ error: String(e) })); }
    });
    return;
  }
  if (url.pathname === '/api/sample' && req.method === 'GET') return send(res, 200, JSON.stringify(SAMPLE_RELEASE));
  // Static files (demo UI + the shared engine file, served as-is for the browser)
  let file = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\/+/, '');
  if (file === 'readiness.js') file = path.join('..', '..', 'src', 'lib', 'readiness.js');
  const full = path.join(PUBLIC, file);
  if (!full.startsWith(PUBLIC) && !full.startsWith(path.join(__dirname, '..', 'src'))) return send(res, 403, 'Forbidden', 'text/plain');
  fs.readFile(full, (err, data) => {
    if (err) return send(res, 404, 'Not found', 'text/plain');
    send(res, 200, data, MIME[path.extname(full)] || 'text/plain');
  });
});

server.listen(PORT, () => {
  console.log(`ShipCheck demo running → http://localhost:${PORT}`);
  console.log('API: GET /api/readiness · GET /api/sample · POST /api/readiness {issues:[...]}');
  if (process.argv.includes('--open')) {
    const { exec } = require('child_process');
    exec(`${process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open'} http://localhost:${PORT}`);
  }
});
