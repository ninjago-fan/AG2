// Type three letters for the leaderboard (keyboard, or tap the arrows).
// data: { score, level, time, result, title }
class NameEntryScene extends Phaser.Scene {
  constructor() { super('NameEntryScene'); }

  create(data) {
    const W = this.scale.width, H = this.scale.height;
    this.data_ = data;
    this.letters = ['A', 'A', 'A'];
    this.pos = 0;
    this.done = false;
    this.add.image(0, 0, 'sky_2').setOrigin(0).setDisplaySize(W, H);
    this.add.rectangle(0, 0, W, H, 0x000000, 0.5).setOrigin(0);

    pixelText(this, W / 2, 30, data.title || 'NEW HIGH SCORE!', { scale: 3, origin: 0.5, tint: 0xffcd3a });
    pixelText(this, W / 2, 58, `SCORE ${data.score}   LEVEL ${data.level}   TIME ${formatTime(data.time)}`, { origin: 0.5 });
    pixelText(this, W / 2, 78, 'ENTER YOUR NAME', { origin: 0.5, tint: 0xcccccc });

    const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const step = (i, d) => {
      this.pos = i;
      const c = CHARS.indexOf(this.letters[i]);
      this.letters[i] = CHARS[(c + d + CHARS.length) % CHARS.length];
      Sfx.play('select');
      this.refresh();
    };
    this.slots = [0, 1, 2].map(i => {
      const x = W / 2 - 50 + i * 50;
      makeButton(this, x, 104, 30, 16, '^', () => step(i, 1));
      makeButton(this, x, 172, 30, 16, 'V', () => step(i, -1));
      this.add.zone(x, 138, 36, 40).setInteractive().on('pointerdown', () => { this.pos = i; this.refresh(); });
      return pixelText(this, x, 138, 'A', { scale: 4, origin: 0.5 });
    });
    this.underline = this.add.rectangle(0, 160, 26, 3, 0xffcd3a);
    makeButton(this, W / 2, 206, 100, 20, 'SAVE', () => this.submit(), { tint: 0xffcd3a });
    pixelText(this, W / 2, 222, 'IT GOES ON THE WORLD LEADERBOARD TOO', { origin: 0.5, tint: 0x80e0ff });
    pixelText(this, W / 2, 236, 'TYPE A LETTER, OR UP/DOWN TO CHANGE IT', { origin: 0.5, tint: 0xaaaaaa });
    pixelText(this, W / 2, 250, 'LEFT/RIGHT TO MOVE   ENTER TO SAVE', { origin: 0.5, tint: 0xaaaaaa });

    const kb = this.input.keyboard;
    kb.on('keydown-UP', () => step(this.pos, 1));
    kb.on('keydown-DOWN', () => step(this.pos, -1));
    kb.on('keydown-LEFT', () => { this.pos = Math.max(0, this.pos - 1); this.refresh(); });
    kb.on('keydown-RIGHT', () => { this.pos = Math.min(2, this.pos + 1); this.refresh(); });
    kb.on('keydown-BACKSPACE', () => { this.pos = Math.max(0, this.pos - 1); this.refresh(); });
    kb.on('keydown', e => {
      const ch = (e.key || '').toUpperCase();
      if (ch.length === 1 && CHARS.includes(ch)) {
        this.letters[this.pos] = ch;
        this.pos = Math.min(2, this.pos + 1);
        Sfx.play('select');
        this.refresh();
      }
    });
    kb.on('keydown-ENTER', () => this.submit());
    this.refresh();
    Shaders.apply(this);
  }

  refresh() {
    this.slots.forEach((t, i) => t.setText(this.letters[i]).setTint(i === this.pos ? 0xffffff : 0x9a9a9a));
    this.underline.setX(this.slots[this.pos].x);
  }

  submit() {
    if (this.done) return;
    this.done = true;
    Sfx.play('confirm');
    const d = this.data_;
    const entry = Leaderboard.add(this.letters.join(''), d.score, d.level, d.time, d.result);
    const online = Scores.add(entry);
    this.scene.start('LeaderboardScene', { highlight: entry.date, online, sort: d.result === 'VICTORY' ? 'time' : 'score' });
  }
}

// Best runs on this device, in the whole world, or among friends with the same
// friend code, sorted by score, level reached, or time.
// data: { highlight (entry date), online (its id online), sort }
const BOARD_SORTS = [['score', 'SCORE'], ['level', 'LEVEL'], ['time', 'TIME']];
const BOARDS = ['THIS DEVICE', 'WORLD', 'FRIENDS'];

class LeaderboardScene extends Phaser.Scene {
  constructor() { super('LeaderboardScene'); }

  create(data = {}) {
    Music.forScene(this, SONGS.menu);
    const W = this.scale.width, H = this.scale.height;
    this.data_ = data;
    this.leaving = false;
    this.sort = Math.max(0, BOARD_SORTS.findIndex(([k]) => k === data.sort));
    this.rows = [];
    this.add.image(0, 0, 'sky_2').setOrigin(0).setDisplaySize(W, H);
    this.add.tileSprite(0, 0, W, H, 'bg_far_2').setOrigin(0);
    this.add.rectangle(0, 0, W, H, 0x000000, 0.55).setOrigin(0);
    pixelText(this, W / 2, 16, 'LEADERBOARD', { scale: 3, origin: 0.5, tint: 0xffcd3a });

    this.tabs = BOARD_SORTS.map(([, label], i) => makeButton(this, W / 2 - 110 + i * 110, 40, 90, 15, 'BY ' + label, () => {
      this.sort = i;
      Sfx.play('select');
      this.refresh();
    }));

    this.cols = [40, 80, 150, 250, 320];
    ['RANK', 'NAME', 'SCORE', 'LEVEL', 'TIME'].forEach((h, i) => pixelText(this, this.cols[i], 56, h, { tint: 0x9a9a9a }));
    this.board = data.online ? 1 : 0;
    this.online = {};        // lists already loaded, by board and sort
    this.gone = false;
    this.events.once('shutdown', () => { this.gone = true; TextPrompt.close(); });
    this.boardTabs = BOARDS.map((label, i) => makeButton(this, W / 2 - 120 + i * 120, 241, 110, 15, label, () => this.pickBoard(i)));
    this.codeButton = makeButton(this, 120, 260, 200, 15, '', () => this.askCode());
    makeButton(this, 360, 260, 120, 15, 'BACK TO MENU', () => this.leave());
    pixelText(this, W / 2, 227, InputMode.ipad ? '' : 'LEFT/RIGHT SORT   UP/DOWN BOARD   ESC BACK', { origin: 0.5, tint: 0x7a7a8a });
    this.refresh();
    // Keep sending runs that are still waiting, then look again.
    const flush = async () => {
      const n = Scores.waiting().length;
      if (!n) return;
      await Scores.flush();
      if (!this.gone && Scores.waiting().length < n) { this.online = {}; this.refresh(); }
    };
    flush();
    this.time.addEvent({ delay: 5000, loop: true, callback: flush });

    Shaders.apply(this);
    this.cameras.main.fadeIn(300);
    const kb = this.input.keyboard;
    kb.on('keydown-UP', () => this.pickBoard((this.board + 2) % 3));
    kb.on('keydown-DOWN', () => this.pickBoard((this.board + 1) % 3));
    kb.on('keydown-LEFT', () => { this.sort = (this.sort + 2) % 3; Sfx.play('select'); this.refresh(); });
    kb.on('keydown-RIGHT', () => { this.sort = (this.sort + 1) % 3; Sfx.play('select'); this.refresh(); });
    this.time.delayedCall(300, () => {
      ['ENTER', 'ESC', 'SPACE'].forEach(k => kb.on('keydown-' + k, () => this.leave()));
    });
  }

  pickBoard(i) {
    this.board = i;
    this.online = {};      // look again every time
    Sfx.play('select');
    this.refresh();
    if (i === 2 && !Profile.get().friendCode) this.askCode();
  }

  askCode() {
    if (TextPrompt.el || this.leaving) return;
    TextPrompt.open({
      title: 'FRIEND CODE (THE SAME FOR ALL YOUR FRIENDS)', placeholder: 'BANANA42', maxLength: 12,
      onDone: text => {
        const code = text.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (code && code.length < 4) { Sfx.play('error'); this.note = 'USE 4 LETTERS OR MORE'; this.refresh(); return; }
        Profile.get().friendCode = code;
        Profile.save();
        this.note = '';
        this.online = {};
        this.board = 2;
        this.refresh();
      },
    });
  }

  // The rows to show, or a sentence when there are none (yet).
  rowsNow() {
    const sort = BOARD_SORTS[this.sort][0], code = this.board === 2 ? Profile.get().friendCode : '';
    if (!this.board) return Leaderboard.list(sort);
    if (this.board === 2 && this.note) return this.note;
    if (this.board === 2 && !code) return 'MAKE UP A FRIEND CODE AND TELL YOUR FRIENDS';
    const key = this.board + sort;
    if (this.online[key]) return this.online[key];
    const cache = this.online;
    cache[key] = 'LOADING...';
    Scores.list(sort, code).catch(() => 'NO SERVER RIGHT NOW. YOUR SCORES WAIT HERE').then(r => {
      cache[key] = r;
      if (!this.gone && cache === this.online) this.refresh();
    });
    return cache[key];
  }

  refresh() {
    const W = this.scale.width;
    this.rows.forEach(o => o.destroy());
    this.rows = [];
    this.tabs.forEach((t, i) => t.text.setTint(i === this.sort ? 0xffcd3a : 0x9a9a9a));
    this.boardTabs.forEach((t, i) => t.text.setTint(i === this.board ? 0xffcd3a : 0x9a9a9a));
    this.codeButton.setLabel('FRIEND CODE: ' + (Profile.get().friendCode || 'NONE'));
    const now = this.rowsNow(), list = Array.isArray(now) ? now : [];
    if (!list.length) this.rows.push(pixelText(this, W / 2, 130, Array.isArray(now) ? 'NO SCORES YET. BE THE FIRST!' : now, { origin: 0.5 }));
    list.forEach((e, i) => {
      const y = 70 + i * 16;
      const mine = this.board ? !!e.id && e.id === this.data_.online : !!e.date && e.date === this.data_.highlight;
      const tint = mine ? 0xffcd3a : (i < 3 ? 0xffffff : 0xcccccc);
      const row = [
        pixelText(this, this.cols[0], y, String(i + 1), { tint }),
        pixelText(this, this.cols[1], y, e.name, { tint }),
        pixelText(this, this.cols[2], y, String(e.score), { tint }),
        pixelText(this, this.cols[3], y, e.result === 'VICTORY' ? 'ALL ' + e.level : String(e.level), { tint }),
        pixelText(this, this.cols[4], y, e.time ? formatTime(e.time) : '-', { tint }),
      ];
      if (mine) this.tweens.add({ targets: row, alpha: 0.4, duration: 400, yoyo: true, repeat: -1 });
      this.rows.push(...row);
    });
  }

  leave() {
    if (this.leaving) return;
    this.leaving = true;
    Sfx.play('confirm');
    this.scene.start('MenuScene');
  }
}
