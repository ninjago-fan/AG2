// Tiny web server for the game (no installs needed, just Node.js):
//   node serve.js        then open http://localhost:8000
//
// It also runs the idea chat (src/systems/Ideas.js). Ideas are kept in
// data/ideas.json. To share one chat with the whole world, run this file on a
// web host and put its address in IDEAS_SERVER in src/systems/Ideas.js.
// Settings: PORT, TRUST_PROXY=1 (when the host puts a proxy in front), IDEAS_FILE
// (where to keep the ideas), and ADMIN_KEY to be able to delete an idea:
//   DELETE /api/ideas?id=<id>  with the header  x-admin-key: <ADMIN_KEY>
const http = require('http');
const fs = require('fs');
const path = require('path');
const { cleanWords, hasBadWords } = require('./src/systems/Clean.js');

const PORT = Number(process.env.PORT) || 8000;
const ROOT = __dirname;
const DATA = process.env.IDEAS_FILE || path.join(ROOT, 'data', 'ideas.json');
const KEEP = 500;               // ideas kept
const MAX_BODY = 500000;        // bytes in one idea (songs are the big part)
const WAIT = 4000;              // ms between two ideas from the same place
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };

let ideas = [];
try {
  const d = JSON.parse(fs.readFileSync(DATA, 'utf8'));
  if (Array.isArray(d)) ideas = d;
} catch (e) {
  // Keep a damaged file instead of writing over it.
  if (e.code !== 'ENOENT') { try { fs.renameSync(DATA, DATA + '.broken-' + Date.now()); } catch (e2) { /* ignore */ } }
}
function store() {
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  fs.writeFileSync(DATA + '.tmp', JSON.stringify(ideas));
  fs.renameSync(DATA + '.tmp', DATA);
}

const lastPost = new Map();     // address -> time
setInterval(() => { const old = Date.now() - 60000; lastPost.forEach((t, k) => { if (t < old) lastPost.delete(k); }); }, 60000).unref();

// Only plain numbers and short names get through.
function checkSong(s) {
  if (!s) return null;
  const num = (v, lo, hi) => { if (typeof v !== 'number' || !(v >= lo && v <= hi)) throw new Error('bad song'); return v; };
  return {
    name: cleanWords(s.name || '').slice(0, 30), bpm: num(s.bpm, 30, 300), swing: num(s.swing || 0, 0, 1), steps: num(s.steps, 16, 1024) | 0,
    tracks: s.tracks.slice(0, 12).map(t => Object.assign({
      type: t.type === 'drums' ? 'drums' : 'notes', volume: num(t.volume, 0, 1), pan: num(t.pan, -1, 1), reverb: num(t.reverb, 0, 1),
      notes: t.notes.slice(0, 4000).map(n => [num(n[0], 0, 1024) | 0, num(n[1], 0, 127), num(n[2], 0, 64), num(n[3], 0, 1)]),
    }, t.type === 'drums' ? { rows: t.rows.slice(0, 20).map(r => String(r).slice(0, 12)) } : { instrument: String(t.instrument).slice(0, 16) })),
  };
}

function checkIdea(d) {
  const name = String(d.name || '').toUpperCase().replace(/[^A-Z0-9 !.\-]/g, '').trim().slice(0, 14);
  const raw = String(d.text || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 240);
  let link = String(d.link || '').trim().slice(0, 200);
  if (link) {
    try { const u = new URL(link); if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) link = ''; else link = u.href; } catch (e) { link = ''; }
  }
  if (!name) throw new Error('YOU NEED A NAME');
  if (hasBadWords(name) || hasBadWords(raw) || hasBadWords(link.replace(/[^a-z0-9]+/gi, ' '))) throw new Error('NO CUSSING! SAY IT A NICER WAY.');
  let song;
  try { song = checkSong(d.song); } catch (e) { throw new Error('THAT SONG DOES NOT WORK'); }
  if (!raw && !link && !song) throw new Error('THE IDEA IS EMPTY');
  return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), name, text: cleanWords(raw), link, song, time: Date.now() };
}

// Songs are big, so the list only says whether there is one.
const light = i => Object.assign({}, i, { song: !!i.song });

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
  if (url.pathname !== '/api/ideas') { send(404, { error: 'NOT FOUND' }); return; }
  if (req.method === 'GET') { send(200, { ideas: ideas.slice(-200).map(light) }); return; }
  if (req.method === 'DELETE') {
    const key = process.env.ADMIN_KEY;
    if (!key || req.headers['x-admin-key'] !== key) { send(403, { error: 'NOT ALLOWED' }); return; }
    ideas = ideas.filter(x => x.id !== url.searchParams.get('id'));
    store();
    send(200, { ok: true });
    return;
  }
  if (req.method !== 'POST') { send(405, { error: 'NOT ALLOWED' }); return; }
  // Behind a web host's proxy everybody has the same address, so ask the proxy.
  const who = (process.env.TRUST_PROXY && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim()) || req.socket.remoteAddress;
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
    let idea;
    try { idea = checkIdea(JSON.parse(Buffer.concat(parts).toString('utf8')) || {}); } catch (e) {
      send(400, { error: e instanceof SyntaxError || e instanceof TypeError ? 'THAT DID NOT WORK' : e.message });
      return;
    }
    lastPost.set(who, now);
    ideas.push(idea);
    ideas = ideas.slice(-KEEP);
    try { store(); } catch (e) { console.warn('Could not save ideas', e.message); }
    send(200, { idea: light(idea) });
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
