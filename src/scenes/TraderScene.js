// The trader: a dark wizard on the map. He shows his clues; tell him the
// right code and he gives you a reward that lasts forever (TRADER_CODES).
class TraderScene extends Phaser.Scene {
  constructor() { super('TraderScene'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.profile = Profile.get();
    this.leaving = false;
    Music.forScene(this, SONGS.shop);
    this.add.image(0, 0, 'sky_18').setOrigin(0).setDisplaySize(W, H);
    this.add.tileSprite(0, 0, W, H, 'bg_far_18').setOrigin(0);
    this.add.rectangle(0, 0, W, H, 0x000000, 0.5).setOrigin(0);
    pixelText(this, W / 2, 8, 'THE TRADER', { scale: 3, origin: [0.5, 0], tint: 0xb44cff });

    this.wizard = this.add.sprite(70, 120, 'trader1').setScale(3).play('trader_anim');
    this.tweens.add({ targets: this.wizard, y: 114, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.time.addEvent({ delay: 300, loop: true, callback: () => this.fx() });
    this.speech = pixelText(this, 18, 176, '', { tint: 0xffe080 }).setMaxWidth(120);

    pixelText(this, 150, 44, 'HIS CLUES:', { tint: 0x9a9a9a });
    this.rows = TRADER_CODES.map((c, i) => {
      const y = 60 + i * 30;
      this.add.rectangle(310, y + 6, 320, 26, 0x10101c, 0.85).setStrokeStyle(1, 0x4a4a6a);
      const clue = pixelText(this, 156, y, "'" + c.statement + "'", { tint: 0xffffff });
      const reward = pixelText(this, 156, y + 11, '', { tint: 0x80e0ff }).setMaxWidth(300);
      return { c, clue, reward };
    });

    makeButton(this, 240, 228, 170, 20, 'TELL HIM A CODE', () => this.ask(), { tint: 0xffcd3a });
    makeButton(this, 420, 252, 100, 18, 'BACK TO MAP', () => this.leave());
    pixelText(this, 240, 252, InputMode.ipad ? '' : 'ENTER: TELL A CODE   ESC: BACK', { origin: 0.5, tint: 0x7a7a8a });
    this.input.keyboard.on('keydown-ENTER', () => this.ask());
    this.input.keyboard.on('keydown-ESC', () => this.leave());

    this.say('HEH HEH... I TRADE MAGIC FOR SECRET CODES. EVERY CLUE HIDES A CODE.');
    this.refresh();
    Shaders.apply(this);
    this.cameras.main.fadeIn(300);
  }

  fx() {
    const p = this.add.circle(this.wizard.x + Phaser.Math.Between(-24, 24), this.wizard.y + 30, 1.5, 0xb44cff, 0.8);
    this.tweens.add({ targets: p, y: p.y - 40, alpha: 0, duration: 900, onComplete: () => p.destroy() });
  }

  say(text) { this.speech.setText(text); }

  refresh() {
    this.rows.forEach(r => {
      const got = this.profile.codes.includes(r.c.id);
      r.reward.setText(got ? 'GOT IT: ' + r.c.reward : '???').setTint(got ? 0x80ff80 : 0x6a6a7a);
    });
  }

  ask() {
    if (this.leaving || TextPrompt.el) return;
    TextPrompt.open({
      title: 'WHISPER A CODE TO THE TRADER',
      placeholder: 'TYPE THE CODE',
      maxLength: 32,
      onDone: text => this.check(text),
    });
  }

  check(text) {
    const norm = s => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
    const entry = TRADER_CODES.find(c => norm(c.code) === norm(text));
    if (!entry) {
      Sfx.play('error');
      this.say(text.trim() ? 'HMM... THAT IS NOT A CODE I KNOW. THINK ABOUT MY CLUES.' : 'YOU SAID NOTHING AT ALL!');
      this.tweens.add({ targets: this.wizard, angle: { from: -6, to: 6 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => this.wizard.setAngle(0) });
      return;
    }
    if (this.profile.codes.includes(entry.id)) {
      Sfx.play('select');
      this.say('YOU ALREADY TOLD ME THAT ONE. I NEVER FORGET!');
      return;
    }
    this.profile.codes.push(entry.id);
    this.profile.rewardsOff = this.profile.rewardsOff.filter(id => id !== entry.id);
    Profile.save();
    Sfx.play('rune');
    this.cameras.main.flash(300, 180, 76, 255);
    this.say('CORRECT! YOUR REWARD: ' + entry.reward + '!');
    for (let i = 0; i < 30; i++) this.time.delayedCall(i * 20, () => this.fx());
    this.refresh();
  }

  leave() {
    if (this.leaving) return;
    this.leaving = true;
    TextPrompt.close();
    Sfx.play('confirm');
    this.cameras.main.fadeOut(250);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(this.registry.get('state') ? 'MapScene' : 'MenuScene'));
  }
}
