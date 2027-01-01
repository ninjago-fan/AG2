// The story map. Each story has its own map with its levels along a path.
// Pick a level to play it (finished levels can be played again). A locked
// level opens when you finish the last level you unlocked. The shop sits in
// the top right corner: click or tap it to shop, double-click or double-tap
// it to visit the trader (a dark wizard who swaps codes for rewards).
class MapScene extends Phaser.Scene {
  constructor() { super('MapScene'); }

  create(data) {
    this.state = this.registry.get('state');
    this.registry.set('checkpoint', null);
    this.state.inBonus = false;
    const s = this.state;
    const W = this.scale.width, H = this.scale.height;
    this.leaving = false;
    this.story = STORIES.indexOf(storyOf(data && data.justDone !== undefined ? Math.min(s.unlocked, data.justDone + 1) : s.level));
    this.sel = Phaser.Math.Clamp(data && data.justDone !== undefined ? s.unlocked : s.level, 0, s.unlocked);
    if (storyOf(this.sel) !== STORIES[this.story]) this.sel = STORIES[this.story].first;
    this.items = [];
    this.lastShopTap = 0;
    this.shopTimer = null;

    this.bgSky = this.add.image(0, 0, 'sky_0').setOrigin(0).setDisplaySize(W, H);
    this.bgFar = this.add.tileSprite(0, 0, W, H, 'bg_far_0').setOrigin(0);
    this.add.rectangle(0, 0, W, H, 0x000000, 0.3).setOrigin(0);

    this.title = pixelText(this, W / 2, 10, '', { scale: 2, origin: [0.5, 0], tint: 0xffcd3a });
    this.prev = makeButton(this, 22, 18, 26, 18, '<', () => this.switchStory(-1));
    this.next = makeButton(this, 398, 18, 26, 18, '>', () => this.switchStory(1));
    pixelText(this, 8, 34, '', { tint: 0xffe080 });
    this.goldText = pixelText(this, 8, 36, '', { tint: 0xffe080 });

    // The shop, top right.
    this.shop = this.add.container(450, 30);
    const g = this.add.graphics();
    g.fillStyle(0x6a3a2a).fillRect(-16, -6, 32, 20);
    g.fillStyle(0xe43b44).fillTriangle(-20, -6, 0, -20, 20, -6);
    g.fillStyle(0xffcd3a).fillRect(-5, 3, 10, 11);
    g.fillStyle(0x80e0ff).fillRect(-14, -2, 7, 6).fillRect(7, -2, 7, 6);
    this.shop.add([g, pixelText(this, 0, 20, 'SHOP', { origin: [0.5, 0], tint: 0xffffff })]);
    this.add.zone(450, 30, 50, 50).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.tapShop());
    this.tweens.add({ targets: this.shop, y: 28, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    pixelText(this, 474, 60, InputMode.ipad ? 'DOUBLE-TAP:' : 'DOUBLE-CLICK:', { origin: [1, 0], tint: 0x9a9a9a });
    pixelText(this, 474, 70, 'THE TRADER', { origin: [1, 0], tint: 0xb44cff });

    this.path = this.add.graphics();
    this.hero = this.add.sprite(0, 0, ensurePlayerTextures(this, Profile.get().skin, s.armor) + '_idle').setDepth(5);
    this.heroTex = ensurePlayerTextures(this, Profile.get().skin, s.armor);

    this.infoName = pixelText(this, W / 2, 222, '', { origin: 0.5, scale: 1, tint: 0xffffff });
    this.infoSub = pixelText(this, W / 2, 234, '', { origin: 0.5, tint: 0xaaaaaa });
    this.playButton = makeButton(this, W / 2, 250, 90, 16, 'PLAY >', () => this.play(), { tint: 0xffcd3a });
    makeButton(this, 40, 250, 70, 16, 'MENU', () => this.leave('MenuScene'));
    makeButton(this, 440, 250, 70, 16, 'TRADER', () => this.leave('TraderScene'));
    makeButton(this, 130, 250, 80, 16, 'BACKPACK', () => this.leave('BackpackScene'));
    this.hardButton = makeButton(this, 346, 250, 96, 16, '', () => this.toggleHard());
    s.hard = false;
    pixelText(this, W / 2, 266, InputMode.ipad ? 'TAP A LEVEL, TAP IT AGAIN TO PLAY'
      : 'ARROWS PICK  ENTER PLAY  H HARD  S SHOP  B BACKPACK  T TRADER  ESC MENU', { origin: 0.5, tint: 0x7a7a8a }).setScale(0.8);

    const kb = this.input.keyboard;
    kb.on('keydown-LEFT', () => this.move(-1));
    kb.on('keydown-RIGHT', () => this.move(1));
    kb.on('keydown-UP', () => this.switchStory(-1));
    kb.on('keydown-DOWN', () => this.switchStory(1));
    ['ENTER', 'SPACE'].forEach(k => kb.on('keydown-' + k, () => this.play()));
    kb.on('keydown-S', () => this.leave('ShopScene'));
    kb.on('keydown-T', () => this.leave('TraderScene'));
    kb.on('keydown-B', () => this.leave('BackpackScene'));
    kb.on('keydown-H', () => this.toggleHard());
    kb.on('keydown-ESC', () => this.leave('MenuScene'));

    Music.forScene(this, SONGS.menu);
    this.drawStory();
    Shaders.apply(this);
    this.cameras.main.fadeIn(300);
    if (data && data.justDone !== undefined && s.unlocked > data.justDone && storyOf(s.unlocked) === STORIES[this.story]) {
      this.time.delayedCall(400, () => {
        const node = this.nodes[s.unlocked - STORIES[this.story].first];
        if (!node) return;
        Sfx.play('secret');
        this.tweens.add({ targets: node.circle, scale: 1.6, duration: 200, yoyo: true, repeat: 1 });
        const t = pixelText(this, node.x, node.y - 22, 'UNLOCKED!', { origin: 0.5, tint: 0x80ff80 });
        this.tweens.add({ targets: t, y: t.y - 10, alpha: 0, delay: 900, duration: 500, onComplete: () => t.destroy() });
      });
    }
  }

  storyUnlocked(i) { return STORIES[i].first <= this.state.unlocked; }

  // Where each level's dot goes: a winding path across the map.
  nodePos(i, n) {
    const x = 34 + i * (356 / Math.max(1, n - 1));
    const y = 145 + Math.sin(i * 1.1 + 0.4) * 46;
    return { x, y };
  }

  drawStory() {
    const st = STORIES[this.story];
    const s = this.state;
    this.items.forEach(o => o.destroy());
    this.items = [];
    this.bgSky.setTexture('sky_' + st.theme);
    this.bgFar.setTexture('bg_far_' + st.theme);
    this.title.setText(st.name).setTint(st.color);
    this.prev.setVisible(this.story > 0);
    this.next.setVisible(this.story < STORIES.length - 1);
    this.goldText.setText('GOLD ' + s.gold + '   SCORE ' + s.score);

    const locked = !this.storyUnlocked(this.story);
    this.path.clear();
    this.nodes = [];
    for (let i = 0; i < st.count; i++) {
      const lv = st.first + i;
      const { x, y } = this.nodePos(i, st.count);
      if (i > 0) {
        const a = this.nodePos(i - 1, st.count);
        const steps = 6;
        for (let k = 1; k < steps; k++) {
          this.path.fillStyle(lv <= s.unlocked ? 0xffe080 : 0x5a5a6a, 1);
          this.path.fillRect(a.x + (x - a.x) * k / steps - 1, a.y + (y - a.y) * k / steps - 1, 3, 3);
        }
      }
      const done = s.completed.includes(lv);
      const open = lv <= s.unlocked;
      const color = done ? 0xffcd3a : (open ? 0x4fc24a : 0x4a4a5a);
      const circle = this.add.circle(x, y, 10, color).setStrokeStyle(2, open ? 0xffffff : 0x2a2a34);
      const label = pixelText(this, x, y, done ? '*' : (open ? String(i + 1) : '?'), { origin: 0.5, tint: open ? 0x1a1c2c : 0x8a8a9a });
      if (done) label.setText(String(i + 1));
      // A red skull-and-star ring: beaten in hard mode too.
      if (s.hardDone.includes(lv)) {
        circle.setStrokeStyle(3, 0xff3a3a);
        this.items.push(this.add.image(x + 9, y - 9, 'icon_star').setTint(0xff6060).setDepth(3));
      }
      const boss = LEVELS[lv].boss;
      if (i === st.count - 1) {
        const crown = pixelText(this, x, y - 17, 'BOSS', { origin: 0.5, tint: 0xff6060 });
        this.items.push(crown);
      }
      if (open && !done) this.tweens.add({ targets: circle, scale: 1.15, duration: 500, yoyo: true, repeat: -1 });
      circle.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.tapNode(lv));
      this.nodes.push({ circle, x, y, lv, boss });
      this.items.push(circle, label);
    }
    if (locked) {
      const prev = STORIES[this.story - 1];
      this.items.push(this.add.rectangle(240, 135, 300, 40, 0x000000, 0.75).setStrokeStyle(1, 0xff6060),
        pixelText(this, 240, 129, 'LOCKED', { origin: 0.5, scale: 1, tint: 0xff6060 }),
        pixelText(this, 240, 141, 'BEAT ' + prev.name + ' FIRST', { origin: 0.5, tint: 0xcccccc }));
    }
    this.refresh();
  }

  refresh() {
    const st = STORIES[this.story];
    const inStory = this.sel >= st.first && this.sel < st.first + st.count;
    const node = inStory ? this.nodes[this.sel - st.first] : null;
    if (!node || !this.storyUnlocked(this.story)) {
      this.hero.setVisible(false);
      this.infoName.setText('');
      this.infoSub.setText('');
      this.playButton.setVisible(false);
      this.hardButton.setVisible(false);
      return;
    }
    this.hero.setVisible(true).setPosition(node.x, node.y - 18);
    this.hero.play(this.heroTex + '_run', true);
    this.time.delayedCall(300, () => { if (this.hero.active) { this.hero.anims.stop(); this.hero.setTexture(this.heroTex + '_idle'); } });
    const lv = LEVELS[this.sel];
    const n = this.sel - st.first + 1;
    this.infoName.setText(`LEVEL ${n}: ${lv.name}`.toUpperCase());
    const done = this.state.completed.includes(this.sel);
    if (!done) this.state.hard = false;
    const hard = this.state.hard;
    const bosses = [lv.boss, lv.boss2].filter(Boolean).map(b => ENEMIES[b].name).join(' + ');
    this.infoSub.setText((done ? (this.state.hardDone.includes(this.sel) ? 'HARD MODE BEATEN!  ' : 'FINISHED  ') : '') + 'BOSS: ' + bosses);
    this.playButton.setVisible(true).setLabel(hard ? 'PLAY HARD >' : 'PLAY >');
    this.hardButton.setVisible(true).setLabel(!done ? 'HARD: LOCKED' : hard ? 'HARD MODE: ON' : 'HARD MODE: OFF');
    this.hardButton.text.setTint(!done ? 0x6a6a7a : hard ? 0xff6060 : 0xffffff);
  }

  // Hard mode opens for every level you have finished.
  toggleHard() {
    if (this.leaving || !this.storyUnlocked(this.story)) return;
    if (!this.state.completed.includes(this.sel)) {
      Sfx.play('error');
      this.infoSub.setText('FINISH THIS LEVEL FIRST TO UNLOCK HARD MODE');
      return;
    }
    this.state.hard = !this.state.hard;
    Sfx.play(this.state.hard ? 'bossRoar' : 'select');
    this.refresh();
  }

  move(d) {
    const st = STORIES[this.story];
    if (!this.storyUnlocked(this.story)) return;
    const max = Math.min(st.first + st.count - 1, this.state.unlocked);
    let n = Phaser.Math.Clamp(this.sel + d, st.first, max);
    if (this.sel < st.first || this.sel > max) n = st.first;
    if (n === this.sel) { Sfx.play('error'); return; }
    this.sel = n;
    Sfx.play('select');
    this.refresh();
  }

  switchStory(d) {
    const n = Phaser.Math.Clamp(this.story + d, 0, STORIES.length - 1);
    if (n === this.story) return;
    this.story = n;
    const st = STORIES[n];
    this.sel = Math.min(st.first + st.count - 1, Math.max(st.first, this.state.unlocked));
    if (this.sel > this.state.unlocked) this.sel = st.first;
    Sfx.play('select');
    this.drawStory();
  }

  tapNode(lv) {
    Sfx.unlock();
    if (lv > this.state.unlocked) {
      Sfx.play('error');
      const node = this.nodes.find(nd => nd.lv === lv);
      const t = pixelText(this, node.x, node.y - 22, 'LOCKED', { origin: 0.5, tint: 0xff6060 });
      this.tweens.add({ targets: t, alpha: 0, delay: 600, duration: 300, onComplete: () => t.destroy() });
      return;
    }
    if (lv === this.sel) { this.play(); return; }
    this.sel = lv;
    Sfx.play('select');
    this.refresh();
  }

  // One tap opens the shop; two quick taps open the trader instead.
  tapShop() {
    Sfx.unlock();
    const now = this.time.now;
    if (now - this.lastShopTap < 350) {
      if (this.shopTimer) this.shopTimer.remove();
      this.leave('TraderScene');
      return;
    }
    this.lastShopTap = now;
    this.shopTimer = this.time.delayedCall(360, () => this.leave('ShopScene'));
  }

  play() {
    if (this.leaving || !this.storyUnlocked(this.story) || this.sel > this.state.unlocked) return;
    this.state.level = this.sel;
    this.leaving = true;
    Sfx.play('confirm');
    SaveManager.save(this.state);
    this.cameras.main.fadeOut(300);
    this.cameras.main.once('camerafadeoutcomplete', () => startLevel(this));
  }

  leave(key) {
    if (this.leaving) return;
    this.leaving = true;
    Sfx.play('confirm');
    SaveManager.save(this.state);
    this.cameras.main.fadeOut(250);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }

  update(time) {
    this.bgFar.tilePositionX = time * 0.004;
  }
}
