// Main menu > IDEA CHAT: read everybody's ideas and add your own. An idea can
// have a link and a song (.mcsong from Music Creator). No cussing: the filter
// (Clean.js) runs here and again on the server.
class IdeasScene extends Phaser.Scene {
  constructor() { super('IdeasScene'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.leaving = false;
    this.fromEnd = 0;       // how many ideas up from the newest
    this.things = [];
    this.song = null;       // attached to the next idea
    this.link = '';
    this.playing = null;
    Music.forScene(this, SONGS.menu);
    this.add.image(0, 0, 'sky_0').setOrigin(0).setDisplaySize(W, H);
    this.add.tileSprite(0, 0, W, H, 'bg_far_0').setOrigin(0);
    this.add.rectangle(0, 0, W, H, 0x000000, 0.5).setOrigin(0);
    pixelText(this, 12, 6, 'IDEA CHAT', { scale: 2, tint: 0xffcd3a });
    this.status = pixelText(this, 150, 6, 'LOOKING FOR THE CHAT...', { tint: 0x9a9a9a }).setMaxWidth(320);
    this.add.rectangle(10, 28, 436, 172, 0x10101c, 0.88).setOrigin(0).setStrokeStyle(1, 0x4a4a6a);
    makeButton(this, 462, 50, 24, 34, '^', () => this.scroll(1));
    makeButton(this, 462, 178, 24, 34, 'V', () => this.scroll(-1));
    this.input.on('wheel', (p, o, dx, dy) => this.scroll(dy > 0 ? -1 : 1));

    this.nameButton = makeButton(this, 74, 212, 130, 16, '', () => this.askName());
    this.linkButton = makeButton(this, 196, 212, 100, 16, '', () => this.askLink());
    this.songButton = makeButton(this, 316, 212, 128, 16, '', () => this.askSong());
    makeButton(this, 430, 212, 84, 16, 'STOP MUSIC', () => this.stopSong());
    makeButton(this, 170, 234, 320, 20, 'WRITE AN IDEA', () => this.write(), { tint: 0xffcd3a });
    makeButton(this, 410, 234, 124, 20, 'BACK', () => this.leave());
    pixelText(this, W / 2, 255, 'BE KIND, NO CUSSING. EVERYONE CAN READ THIS, SO NEVER', { origin: 0.5, tint: 0x9a9a9a });
    pixelText(this, W / 2, 265, 'TELL YOUR REAL NAME, ADDRESS, SCHOOL OR PHONE NUMBER.', { origin: 0.5, tint: 0x9a9a9a });

    const kb = this.input.keyboard;
    kb.on('keydown-UP', () => this.scroll(1));
    kb.on('keydown-DOWN', () => this.scroll(-1));
    kb.on('keydown-ENTER', () => this.write());
    kb.on('keydown-ESC', () => this.leave());
    this.events.once('shutdown', () => { this.gone = true; if (this.picker) this.picker.remove(); TextPrompt.close(); });
    this.gone = false;
    this.labels();
    this.draw();
    this.reload();
    this.time.addEvent({ delay: 15000, loop: true, callback: () => this.reload() });
    Shaders.apply(this);
    this.cameras.main.fadeIn(250);
  }

  async reload() {
    await Ideas.refresh();
    if (!this.gone) this.draw();
  }

  labels() {
    const p = Profile.get();
    this.nameButton.setLabel('I AM: ' + (p.chatName || '?'));
    this.linkButton.setLabel(this.link ? 'LINK ADDED' : 'ADD A LINK').text.setTint(this.link ? 0x80ff80 : 0xffffff);
    this.songButton.setLabel(this.song ? 'MUSIC ADDED' : 'ADD MUSIC').text.setTint(this.song ? 0x80ff80 : 0xffffff);
  }

  say(text, tint = 0xffe080) { this.status.setText(text).setTint(tint); this.sayUntil = this.time.now + 4000; }

  scroll(d) {
    const max = Math.max(0, this.all().length - 1);
    this.fromEnd = Phaser.Math.Clamp(this.fromEnd + d, 0, max);
    Sfx.play('select');
    this.draw();
  }

  all() { return Ideas.list.concat(Ideas.waiting().map(i => Object.assign({ waiting: true }, i))); }

  draw() {
    if (!(this.time.now < (this.sayUntil || 0))) {
      if (Ideas.online !== null) this.status.setText(Ideas.online ? 'ONLINE. ' + Ideas.list.length + ' IDEAS SO FAR!'
        : 'NO CHAT SERVER RIGHT NOW. YOUR IDEAS WAIT HERE AND ARE SENT WHEN THERE IS ONE.').setTint(Ideas.online ? 0x80ff80 : 0xffa060);
    }
    this.things.forEach(o => o.destroy());
    this.things = [];
    const list = this.all();
    if (!list.length) this.things.push(pixelText(this, 228, 110, 'NO IDEAS YET. BE THE FIRST!', { origin: 0.5, tint: 0x8a8a9a }));
    // Newest at the bottom, going up until the box is full.
    let y = 196;
    for (let i = list.length - 1 - this.fromEnd; i >= 0; i--) {
      const idea = list[i];
      const font = s => String(s).toUpperCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').split('').map(c => (FONT_CHARS.includes(c) ? c : ' ')).join('');
      const text = pixelText(this, 20, 0, font(idea.text || ''), {}).setMaxWidth(416);
      const extra = idea.link || idea.song ? 16 : 0;
      const h = 12 + (idea.text ? text.height : 0) + extra + 5;
      y -= h;
      if (y < 30) { text.destroy(); break; }
      text.setY(y + 11);
      const mine = idea.name === Profile.get().chatName;
      const when = idea.waiting ? 'WAITING TO BE SENT' : new Date(idea.time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      this.things.push(text, pixelText(this, 20, y, font(idea.name), { tint: mine ? 0xffcd3a : 0x80e0ff }), pixelText(this, 436, y, when, { origin: [1, 0], tint: 0x6a6a7a }));
      let x = 20;
      const by = y + 11 + (idea.text ? text.height : 0) + 7;
      if (idea.link) {
        const show = font(idea.link.replace(/^https?:\/\//, '')).slice(0, 30);
        const w = show.length * 7 + 10;
        this.things.push(makeButton(this, x + w / 2, by, w, 13, show, () => this.openLink(idea.link), { tint: 0x80c8ff }));
        x += w + 6;
      }
      if (idea.song) this.things.push(makeButton(this, x + 50, by, 100, 13, this.playing === (idea.id || idea) ? 'PLAYING...' : 'PLAY MUSIC', () => this.playSong(idea), { tint: 0xffa0e0 }));
    }
  }

  askName(then) {
    if (TextPrompt.el) return;
    TextPrompt.open({
      title: 'A MADE-UP NAME (NOT YOUR REAL ONE)', placeholder: 'SUPER BANANA', maxLength: 14,
      onDone: text => {
        const name = text.toUpperCase().replace(/[^A-Z0-9 !.\-]/g, '').trim();
        if (!name || hasBadWords(name)) { Sfx.play('error'); this.say('PICK A DIFFERENT NAME, PLEASE.', 0xff8080); return; }
        Profile.get().chatName = name;
        Profile.save();
        this.labels();
        if (then) then();
      },
    });
  }

  askLink() {
    if (TextPrompt.el) return;
    TextPrompt.open({
      title: 'PASTE A LINK', placeholder: 'https://...', maxLength: 200,
      onDone: text => {
        let t = text.trim();
        if (t && !/^https?:\/\//i.test(t)) t = 'https://' + t;
        let ok = !t;
        try { ok = ok || /^https?:$/.test(new URL(t).protocol) && t.includes('.') && !/\s/.test(t); } catch (e) { ok = false; }
        if (!ok || hasBadWords(t.replace(/[^a-z0-9]+/gi, ' '))) { Sfx.play('error'); this.say('THAT LINK DOES NOT WORK HERE.', 0xff8080); return; }
        this.link = t;
        this.labels();
      },
    });
  }

  askSong() {
    if (this.song) { this.song = null; this.labels(); return; }
    if (this.picker) this.picker.remove();
    const f = this.picker = document.createElement('input');
    f.type = 'file';
    f.style.display = 'none';
    f.addEventListener('change', async () => {
      const file = f.files[0];
      if (!file) return;
      try {
        if (file.size > 400000) throw new Error('big');
        this.song = Ideas.readSong(await file.text());
        Sfx.play('buy');
        this.say('ADDED: ' + this.song.name.toUpperCase(), 0x80ff80);
      } catch (e) {
        Sfx.play('error');
        this.say(e.message === 'big' ? 'THAT SONG IS TOO BIG.' : 'PICK A .MCSONG FILE FROM MUSIC CREATOR.', 0xff8080);
      }
      if (!this.gone) this.labels();
    });
    document.body.append(f);
    f.click();
  }

  write() {
    if (TextPrompt.el || this.leaving) return;
    if (!Profile.get().chatName) { this.askName(() => this.write()); return; }
    TextPrompt.open({
      title: 'WHAT SHOULD BE IN THE NEXT UPDATE?', placeholder: 'ADD A...', maxLength: 240,
      onDone: text => this.post(text.trim()),
    });
  }

  async post(text) {
    if (!text && !this.link && !this.song) { Sfx.play('error'); return; }
    if (hasBadWords(text)) { Sfx.play('error'); this.say('NO CUSSING! SAY IT A NICER WAY.', 0xff8080); return; }
    this.say('SENDING...');
    const result = await Ideas.post({ name: Profile.get().chatName, text, link: this.link, song: this.song });
    if (this.gone) return;
    if (result === 'sent' || result === 'waiting') {
      this.link = '';
      this.song = null;
      this.fromEnd = 0;
      Sfx.play(result === 'sent' ? 'task' : 'confirm');
      if (result === 'sent') this.say('SENT! THANK YOU FOR THE IDEA.', 0x80ff80); else this.sayUntil = 0;
      this.labels();
    } else {
      Sfx.play('error');
      this.say(result.toUpperCase(), 0xff8080);
    }
    this.draw();
  }

  // Links open only after you say yes, with the whole address in view.
  openLink(link) {
    if (!/^https?:\/\//i.test(link)) return;
    if (window.confirm('This link goes to another website:\n\n' + link + '\n\nAsk a grown-up if you are not sure. Open it?')) window.open(link, '_blank', 'noopener,noreferrer');
  }

  async playSong(idea) {
    try {
      const song = await Ideas.song(idea);
      if (this.gone || !song) return;
      Music.stopNow();
      Music.play(song);
      this.playing = idea.id || idea;
    } catch (e) {
      Sfx.play('error');
      this.say('COULD NOT LOAD THAT SONG.', 0xff8080);
    }
    this.draw();
  }

  stopSong() {
    if (!this.playing) { Sfx.play('error'); return; }
    this.playing = null;
    Music.stopNow();
    Music.play(SONGS.menu);
    this.draw();
  }

  leave() {
    if (this.leaving) return;
    this.leaving = true;
    Sfx.play('confirm');
    this.scene.start('MenuScene');
  }
}
