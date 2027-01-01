// The idea chat and the online leaderboard for Cloudflare Workers, kept in a D1 database.
// Don't paste this file: paste worker.js, which build.js makes from it.
// Needs: a D1 binding called DB, and a secret called ADMIN_KEY for /admin.
const KEEP = 500;               // ideas kept
const MAX_BODY = 500000;        // bytes in one idea
const WAIT = 4000;              // ms between two ideas from the same place
const PER_DAY = 60;             // ideas a day from the same place (and as many scores)
const ORDERS = { score: 'score DESC', level: 'level DESC, score DESC', time: 'level DESC, time ASC' };

let ready = null;               // the tables are made the first time
function tables(db) {
  if (!ready) {
    ready = db.batch([
      db.prepare('CREATE TABLE IF NOT EXISTS ideas (seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE, name TEXT, text TEXT, link TEXT, song TEXT, time INTEGER)'),
      db.prepare('CREATE TABLE IF NOT EXISTS posters (who TEXT PRIMARY KEY, time INTEGER, day INTEGER, n INTEGER)'),
      db.prepare('CREATE TABLE IF NOT EXISTS scores (id TEXT PRIMARY KEY, name TEXT, code TEXT, score INTEGER, level INTEGER, time INTEGER, won INTEGER, at INTEGER)'),
      // One index per way of sorting, for everybody and for one friend code.
      ...Object.entries(ORDERS).flatMap(([k, o]) => [
        db.prepare(`CREATE INDEX IF NOT EXISTS world_${k} ON scores (${o})`),
        db.prepare(`CREATE INDEX IF NOT EXISTS friends_${k} ON scores (code, ${o})`),
      ]),
    ]).catch(e => { ready = null; throw e; });
  }
  return ready;
}

async function hash(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Key', 'Access-Control-Max-Age': '86400',
};
const send = (code, data) => new Response(JSON.stringify(data), { status: code, headers: HEADERS });

// Too fast, or too many today? Addresses are scrambled, and forgotten the next day.
async function mayPost(req, env, kind) {
  const now = Date.now(), day = Math.floor(now / 86400000);
  const who = kind + await hash(day + '|' + (env.ADMIN_KEY || '') + '|' + (req.headers.get('CF-Connecting-IP') || ''));
  const turn = await env.DB.prepare('INSERT INTO posters (who, time, day, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT(who) DO UPDATE SET time = ?2, n = n + 1 WHERE time <= ?2 - ?4 AND n < ?5')
    .bind(who, now, day, WAIT, PER_DAY).run();
  if (!turn.meta.changes) return false;
  await env.DB.prepare('DELETE FROM posters WHERE day < ?').bind(day).run();
  return true;
}

async function postScore(req, env) {
  const body = await req.text();
  let s;
  try { s = checkScore(body.length < 2000 && JSON.parse(body) || {}); } catch (e) {
    return send(400, { error: e instanceof SyntaxError || e instanceof TypeError ? 'THAT DID NOT WORK' : e.message });
  }
  if (!await mayPost(req, env, 's')) return send(429, { error: 'SLOW DOWN A LITTLE' });
  await env.DB.prepare('INSERT OR IGNORE INTO scores (id, name, code, score, level, time, won, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(s.id, s.name, s.code, s.score, s.level, s.time, s.won, s.at).run();
  return send(200, { score: lightScore(s) });
}

async function getScores(url, env) {
  const code = friendCode(url.searchParams.get('code'));
  const order = ORDERS[url.searchParams.get('sort')] || ORDERS.score;
  const sql = `SELECT id, name, score, level, time, won, at FROM scores ${code ? 'WHERE code = ?' : ''} ORDER BY ${order} LIMIT 10`;
  const { results } = await env.DB.prepare(sql).bind(...(code ? [code] : [])).all();
  return send(200, { scores: results.map(lightScore) });
}

async function post(req, env) {
  if (Number(req.headers.get('Content-Length')) > MAX_BODY) return send(413, { error: 'THAT SONG IS TOO BIG' });
  const body = await req.text();
  if (body.length > MAX_BODY) return send(413, { error: 'THAT SONG IS TOO BIG' });
  let idea;
  try { idea = checkIdea(JSON.parse(body) || {}); } catch (e) {
    return send(400, { error: e instanceof SyntaxError || e instanceof TypeError ? 'THAT DID NOT WORK' : e.message });
  }
  if (!await mayPost(req, env, 'i')) return send(429, { error: 'SLOW DOWN A LITTLE' });
  await env.DB.batch([
    env.DB.prepare('INSERT INTO ideas (id, name, text, link, song, time) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(idea.id, idea.name, idea.text, idea.link, idea.song ? JSON.stringify(idea.song) : null, idea.time),
    env.DB.prepare('DELETE FROM ideas WHERE seq <= (SELECT MAX(seq) FROM ideas) - ?').bind(KEEP),
  ]);
  return send(200, { idea: light(idea) });
}

async function answer(req, env) {
  const url = new URL(req.url), id = url.searchParams.get('id') || '';
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEADERS });
  if (url.pathname === '/admin') {
    return new Response(ADMIN_PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' } });
  }
  if (!['/api/ideas', '/api/song', '/api/scores'].includes(url.pathname)) return send(404, { error: 'THE IDEA CHAT IS AT /api/ideas' });
  if (!env.DB) return send(500, { error: 'THE DATABASE IS NOT CONNECTED. ADD A D1 BINDING CALLED DB.' });
  await tables(env.DB);
  if (url.pathname === '/api/song') {
    const row = await env.DB.prepare('SELECT song FROM ideas WHERE id = ?').bind(id).first();
    return row && row.song ? send(200, { song: JSON.parse(row.song) }) : send(404, { error: 'NO SUCH SONG' });
  }
  const scores = url.pathname === '/api/scores';
  if (scores && req.method === 'GET') return getScores(url, env);
  if (scores && req.method === 'POST') return postScore(req, env);
  if (req.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT id, name, text, link, song IS NOT NULL AS song, time FROM ideas ORDER BY seq DESC LIMIT 200').all();
    return send(200, { ideas: results.reverse().map(light) });
  }
  if (req.method === 'POST') return post(req, env);
  if (req.method === 'DELETE') {
    const key = req.headers.get('X-Admin-Key') || '';
    if (!env.ADMIN_KEY || await hash(key) !== await hash(env.ADMIN_KEY)) return send(403, { error: 'WRONG KEY' });
    const gone = await env.DB.prepare(`DELETE FROM ${scores ? 'scores' : 'ideas'} WHERE id = ?`).bind(id).run();
    return send(200, { ok: true, deleted: gone.meta.changes });
  }
  return send(405, { error: 'NOT ALLOWED' });
}

const ADMIN_PAGE = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>AG1 admin</title><style>body{font:16px system-ui;max-width:640px;margin:20px auto;padding:0 12px;background:#14141f;color:#eee}
input,button{font:inherit;padding:8px;border-radius:6px;border:1px solid #556;background:#223;color:#fff}div{border:1px solid #445;border-radius:8px;padding:10px;margin:10px 0;overflow-wrap:anywhere}
b{color:#ffcd3a}button{float:right}</style><h1>AG1 admin</h1><p><input id="key" type="password" placeholder="Admin key" autocomplete="current-password"> <span id="msg"></span></p><h2>World scores (top 10)</h2><section></section><h2>Ideas</h2><main></main>
<script>
const main=document.querySelector('main'),msg=document.getElementById('msg');
function card(into,path,i,text,at){
  const box=document.createElement('div'),del=document.createElement('button'),name=document.createElement('b');
  del.textContent='Delete';name.textContent=i.name;
  del.onclick=async()=>{
    if(!confirm('Delete this for everyone? This cannot be undone.'))return;
    const r=await (await fetch(path+'?id='+encodeURIComponent(i.id),{method:'DELETE',headers:{'X-Admin-Key':document.getElementById('key').value}})).json();
    msg.textContent=r.ok?'Deleted.':r.error;if(r.ok)load();
  };
  box.append(del,name,' '+new Date(at).toLocaleString(),document.createElement('br'),text);
  into.append(box);
}
async function load(){
  const sec=document.querySelector('section'),s=await (await fetch('/api/scores')).json();
  sec.textContent=s.scores&&s.scores.length?'':'No scores yet.';
  (s.scores||[]).forEach(i=>card(sec,'/api/scores',i,'Score '+i.score+', level '+i.level,i.at));
  const d=await (await fetch('/api/ideas')).json();
  if(!d.ideas){msg.textContent=d.error;return}
  main.textContent=d.ideas.length?'':'No ideas yet.';
  d.ideas.reverse().forEach(i=>card(main,'/api/ideas',i,i.text+(i.link?' ['+i.link+']':'')+(i.song?' [has music]':''),i.time));
}
load();
</script></html>`;

export default {
  async fetch(req, env) {
    try { return await answer(req, env); } catch (e) {
      console.error(e);
      return send(500, { error: 'SERVER TROUBLE' });
    }
  },
};
