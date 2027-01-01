// The online leaderboard: runs from every computer, or only from friends who
// typed the same friend code. Uses the same server as the idea chat (Ideas.js).
const Scores = {
  KEY: 'ag1-scores-waiting-v1',     // runs still to be sent

  waiting() {
    try { const d = JSON.parse(localStorage.getItem(this.KEY)); return Array.isArray(d) ? d : []; } catch (e) { return []; }
  },
  setWaiting(list) { try { localStorage.setItem(this.KEY, JSON.stringify(list.slice(-20))); } catch (e) { /* ignore */ } },

  // Returns the id, so the leaderboard can highlight the run. Sent by flush().
  add(entry) {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8).padEnd(6, '0');
    this.setWaiting(this.waiting().concat([{
      id, name: entry.name, code: Profile.get().friendCode, score: Math.round(entry.score), level: entry.level,
      time: entry.time, won: entry.result === 'VICTORY',
    }]));
    return id;
  },

  // Send one waiting run, the oldest first. Never throws. One at a time,
  // because the server wants a few seconds between them.
  async flush() {
    const s = this.waiting()[0];
    if (!s || this.sending) return;
    this.sending = true;
    const drop = () => this.setWaiting(this.waiting().filter(x => x.id !== s.id));
    try {
      await Ideas.ask('/api/scores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(s) });
      drop();
    } catch (e) {
      if (e.refused) drop();
    } finally { this.sending = false; }
  },

  // The ten best runs. Throws when there is no server.
  async list(sort, code) {
    const data = await Ideas.ask('/api/scores?sort=' + sort + (code ? '&code=' + encodeURIComponent(code) : ''));
    if (!Array.isArray(data.scores)) throw new Error('not the server');
    return data.scores.map(s => Object.assign(s, { result: s.won ? 'VICTORY' : '' }));
  },
};
