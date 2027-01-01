// What an idea and a score may look like. Used by serve.js and by the Cloudflare server.
if (typeof module !== 'undefined') Object.assign(globalThis, require('../src/systems/Clean.js'));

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

// Friends who type the same code share a leaderboard. Empty: no code.
function friendCode(text) { return String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12); }

// A finished run. The game makes the id, so sending one twice counts once.
function checkScore(d) {
  const whole = (v, lo, hi) => { if (!Number.isInteger(v) || v < lo || v > hi) throw new Error('THAT SCORE DOES NOT WORK'); return v; };
  const name = String(d.name || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
  if (!name || hasBadWords(name)) throw new Error('PICK A DIFFERENT NAME');
  if (typeof d.id !== 'string' || !/^[a-z0-9]{8,24}$/.test(d.id)) throw new Error('THAT SCORE DOES NOT WORK');
  return {
    id: d.id, name, code: friendCode(d.code), score: whole(d.score, 1, 100000000), level: whole(d.level, 1, 500),
    time: whole(d.time, 0, 1e10), won: d.won ? 1 : 0, at: Date.now(),
  };
}

// The friend code is never sent back: it works like a password.
const lightScore = s => ({ id: s.id, name: s.name, score: s.score, level: s.level, time: s.time, won: !!s.won, at: s.at });

if (typeof module !== 'undefined') module.exports = { checkIdea, light, checkScore, lightScore, friendCode };
