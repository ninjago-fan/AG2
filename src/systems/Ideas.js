// The idea chat: everybody's ideas for the next update, with music and links.
// It talks to the little server in serve.js:
//   GET  <server>/api/ideas            -> { ideas: [{ id, name, text, link, song, time }] }
//   POST <server>/api/ideas            <- { name, text, link, song }
//   GET  <server>/api/song?id=<id>     -> the song
// To let everyone in the world use the same chat and leaderboard, put the server online (see
// server/README.md) and write its address here, without a / at the end.
// Left empty, the game asks the computer it was loaded from.
const ONLINE_SERVER = 'https://ag1-ideas.5cs.workers.dev';

const Ideas = {
  KEY: 'ag1-ideas-v1',      // ideas waiting to be sent
  list: [],
  online: null,           // null: not asked yet
  songs: {},

  get url() { return ONLINE_SERVER || (location.protocol.startsWith('http') ? location.origin : ''); },

  waiting() {
    try { const d = JSON.parse(localStorage.getItem(this.KEY)); return Array.isArray(d) ? d : []; } catch (e) { return []; }
  },
  setWaiting(list) {
    try { localStorage.setItem(this.KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  },

  async ask(path, opts = {}) {
    if (!this.url) throw new Error('no server');
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 8000);
    try {
      const res = await fetch(this.url + path, Object.assign({ signal: stop.signal }, opts));
      const data = await res.json();      // a plain website answers with a page: that throws here
      if (!res.ok) throw Object.assign(new Error(data.error || 'server'), { refused: res.status < 500 && res.status !== 404 && res.status !== 429 });
      return data;
    } finally {
      clearTimeout(timer);
    }
  },

  // Send what is waiting, then get the newest ideas. Never throws.
  async refresh() {
    try {
      const data = await this.ask('/api/ideas');
      if (!Array.isArray(data.ideas)) throw new Error('not the idea server');
      this.online = true;
      this.list = data.ideas;
      const w = this.waiting();
      if (w.length && !this.sending) {
        this.sending = true;
        try { await this.send(w[0]); this.setWaiting(this.waiting().slice(1)); } catch (e) {
          if (e.refused) this.setWaiting(this.waiting().slice(1));
        } finally { this.sending = false; }
      }
    } catch (e) {
      this.online = false;
    }
    return this.online;
  },

  async send(idea) {
    const data = await this.ask('/api/ideas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(idea) });
    if (data.idea && !this.list.some(i => i.id === data.idea.id)) this.list.push(data.idea);
  },

  // Returns 'sent', 'waiting' (no server right now) or the reason it was refused.
  async post(idea) {
    idea = { name: idea.name, text: cleanWords(idea.text || ''), link: idea.link || '', song: idea.song || null };
    try {
      await this.send(idea);
      this.online = true;
      return 'sent';
    } catch (e) {
      if (e.refused) return e.message;
      this.online = false;
      return this.setWaiting(this.waiting().concat([idea]).slice(-20)) ? 'waiting' : 'NO ROOM TO KEEP THAT. TRY WITHOUT THE SONG.';
    }
  },

  async song(idea) {
    if (idea.song && idea.song.tracks) return idea.song;
    if (!this.songs[idea.id]) this.songs[idea.id] = (await this.ask('/api/song?id=' + encodeURIComponent(idea.id))).song;
    return this.songs[idea.id];
  },

  // A Music Creator .mcsong file, made into the game's own song format.
  // Throws if it isn't one.
  readSong(text) {
    const raw = JSON.parse(text).song;
    const num = (v, lo, hi, d) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
    const steps = Math.round(num(raw.bars, 1, 64, 1)) * 16;
    const tracks = raw.tracks.slice(0, 12).filter(t => !t.mute).map(t => {
      const out = { type: t.type === 'drums' ? 'drums' : 'notes', name: '', volume: num(t.volume, 0, 1, 0.7), pan: num(t.pan, -1, 1, 0), reverb: num(t.reverb, 0, 1, 0.1) };
      if (out.type === 'drums') out.rows = t.rows.slice(0, 20).map(r => String(r).slice(0, 12)); else out.instrument = String(t.instrument).slice(0, 16);
      out.notes = t.notes.filter(n => n.s >= 0 && n.s < steps).slice(0, 4000).map(n => [n.s | 0, num(n.p, 0, 127, 60), num(n.l, 0.1, 64, 1), num(n.v, 0, 1, 0.8)]).sort((a, b) => a[0] - b[0]);
      return out;
    }).filter(t => t.notes.length);
    if (!tracks.length) throw new Error('empty');
    return { name: cleanWords(raw.name || 'SONG').slice(0, 30), bpm: num(raw.bpm, 30, 300, 110), swing: num(raw.swing, 0, 1, 0), steps, tracks };
  },
};
