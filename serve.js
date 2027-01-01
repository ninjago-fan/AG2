// Tiny web server for the game (no installs needed, just Node.js):
//   node serve.js        then open http://localhost:8000
//
// It also runs the idea chat and the online leaderboard (src/systems/Ideas.js and
// Scores.js), kept in the data folder. To share them with the whole world, see server/README.md.
// Settings: PORT, TRUST_PROXY=1 (when the host puts a proxy in front), IDEAS_FILE
// (where to keep the ideas), and ADMIN_KEY to be able to delete an idea:
//   DELETE /api/ideas?id=<id>  with the header  x-admin-key: <ADMIN_KEY>
const http = require('http');
const fs = require('fs');
const path = require('path');
const { checkIdea, light, checkScore, lightScore, friendCode } = require('./server/rules.js');

const PORT = Number(process.env.PORT) || 8000;
const ROOT = __dirname;
const DATA = process.env.IDEAS_FILE || path.join(ROOT, 'data', 'ideas.json');
const SCORES = path.join(path.dirname(DATA), 'scores.json');
const KEEP = 500;               // ideas kept
const MAX_BODY = 500000;        // bytes in one idea (songs are the big part)
const WAIT = 4000;              // ms between two ideas from the same place
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };

function read(file) {
  try {
    const d = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (Array.isArray(d)) return d;
  } catch (e) {
    // Keep a damaged file instead of writing over it.
    if (e.code !== 'ENOENT') { try { fs.renameSync(file, file + '.broken-' + Date.now()); } catch (e2) { /* ignore */ } }
  }
  return [];
}
function store(file, list) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file + '.tmp', JSON.stringify(list));
  fs.renameSync(file + '.tmp', file);
}
let ideas = read(DATA);
let scores = read(SCORES);
const ORDERS = {
  score: (a, b) => b.score - a.score,
  level: (a, b) => b.level - a.level || b.score - a.score,
  time: (a, b) => b.level - a.level || a.time - b.time,
};

const lastPost = new Map();     // address -> time
setInterval(() => { const old = Date.now() - 60000; lastPost.forEach((t, k) => { if (t < old) lastPost.delete(k); }); }, 60000).unref();

function api(req, res, url) {
  const send = (code, data) => {
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(data));
  };
  // The game may be on another address than this server (GitHub Pages, a file).
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Key');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
  if (url.pathname === '/api/song' && req.method === 'GET') {
    const i = ideas.find(x => x.id === url.searchParams.get('id'));
    if (i && i.song) send(200, { song: i.song }); else send(404, { error: 'NO SUCH SONG' });
    return;
  }
  const isScore = url.pathname === '/api/scores';
  if (url.pathname !== '/api/ideas' && !isScore) { send(404, { error: 'NOT FOUND' }); return; }
  if (isScore && req.method === 'GET') {
    const code = friendCode(url.searchParams.get('code'));
    const order = ORDERS[url.searchParams.get('sort')] || ORDERS.score;
    send(200, { scores: scores.filter(s => !code || s.code === code).sort(order).slice(0, 10).map(lightScore) });
    return;
  }
  if (req.method === 'GET') { send(200, { ideas: ideas.slice(-200).map(light) }); return; }
  if (req.method === 'DELETE') {
    const key = process.env.ADMIN_KEY;
    if (!key || req.headers['x-admin-key'] !== key) { send(403, { error: 'NOT ALLOWED' }); return; }
    const keep = x => x.id !== url.searchParams.get('id');
    if (isScore) { scores = scores.filter(keep); store(SCORES, scores); } else { ideas = ideas.filter(keep); store(DATA, ideas); }
    send(200, { ok: true });
    return;
  }
  if (req.method !== 'POST') { send(405, { error: 'NOT ALLOWED' }); return; }
  // Behind a web host's proxy everybody has the same address, so ask the proxy.
  const who = ((process.env.TRUST_PROXY && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim()) || req.socket.remoteAddress) + (isScore ? ' score' : '');
  const now = Date.now();
  if (now - (lastPost.get(who) || 0) < WAIT) { send(429, { error: 'SLOW DOWN A LITTLE' }); req.resume(); return; }
  const parts = [];
  let size = 0, tooBig = false;
  req.on('data', c => {
    size += c.length;
    if (size > MAX_BODY) tooBig = true; else parts.push(c);
    if (size > MAX_BODY * 4) req.destroy();
  });
  req.on('end', () => {
    if (tooBig) { send(413, { error: 'THAT SONG IS TOO BIG' }); return; }
    let it;
    try { it = (isScore ? checkScore : checkIdea)(JSON.parse(Buffer.concat(parts).toString('utf8')) || {}); } catch (e) {
      send(400, { error: e instanceof SyntaxError || e instanceof TypeError ? 'THAT DID NOT WORK' : e.message });
      return;
    }
    lastPost.set(who, now);
    if (!isScore) ideas = ideas.concat([it]).slice(-KEEP);
    else if (!scores.some(s => s.id === it.id)) scores.push(it);
    try { if (isScore) store(SCORES, scores); else store(DATA, ideas); } catch (e) { console.warn('Could not save', e.message); }
    send(200, isScore ? { score: lightScore(it) } : { idea: light(it) });
  });
}

http.createServer((req, res) => {
  let url, name;
  try {
    url = new URL(req.url, 'http://localhost');
    name = decodeURIComponent(url.pathname);
  } catch (e) { res.writeHead(400); res.end(); return; }
  if (name.startsWith('/api/')) { api(req, res, url); return; }
  const file = path.join(ROOT, name === '/' ? 'index.html' : name);
  // Nothing outside the game, no hidden files (.git) and not the chat's data.
  if (!file.startsWith(ROOT + path.sep) || /[\\/]\./.test(file.slice(ROOT.length)) || /^[\\/]data([\\/]|$)/i.test(file.slice(ROOT.length))) {
    res.writeHead(403);
    res.end();
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(PORT, () => console.log(`AG1 running at http://localhost:${PORT}`));
