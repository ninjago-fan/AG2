class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }

  create() {
    Music.forScene(this, SONGS.menu);
    const W = this.scale.width;
    this.chosen = false;

    // Backdrop: meadow scenery with a strip of ground.
    this.add.image(0, 0, 'sky_0').setOrigin(0).setDisplaySize(W, this.scale.height);
    this.far = this.add.tileSprite(0, 0, W, this.scale.height, 'bg_far_0').setOrigin(0);
    this.near = this.add.tileSprite(0, 0, W, this.scale.height, 'bg_near_0').setOrigin(0);
    this.add.tileSprite(0, 224, W, 16, 'tiles', 0).setOrigin(0);
    this.add.tileSprite(0, 240, W, 32, 'tiles', 1).setOrigin(0);

    const tex = ensurePlayerTextures(this, Profile.get().skin, null);
    this.add.sprite(60, 214, tex + '_idle').play(tex + '_run');
    const p = Profile.get();
    p.activePets.forEach((k, i) => this.add.sprite(36 - i * 18, 218, PETS[k].texture));
    this.add.sprite(400, 220, 'slime1').play('slime_move');
    this.add.sprite(360, 219, 'crab1').play('crab_walk');
    const bat = this.add.sprite(330, 120, 'bat1').play('bat_fly');
    this.tweens.add({ targets: bat, y: 104, x: 350, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.add.image(440, 217, 'chest_closed');

    const title = pixelText(this, W / 2, 34, 'AG1', { scale: 6, origin: 0.5, tint: 0xffcd3a });
    this.tweens.add({ targets: title, y: 30, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    pixelText(this, W / 2, 62, 'A PIXEL TREASURE QUEST', { origin: 0.5 });

    this.save = SaveManager.load();
    this.options = [];
    if (this.save) {
      const st = storyOf(this.save.unlocked);
      this.options.push({
        label: 'CONTINUE',
        sub: `${st.name} ${levelLabel(this.save.unlocked)}  GOLD ${this.save.gold}  TIME ${formatTime(this.save.time)}`,
        action: () => this.startGame(this.save),
      });
    }
    this.options.push({ label: 'NEW GAME', sub: this.save ? 'STARTS OVER FROM THE FIRST STORY' : '', action: () => this.startGame(GameState.fresh()) });
    this.options.push({ label: 'SANDBOX', sub: 'EVERYTHING UNLOCKED - PLAY ANY LEVEL', action: () => { this.registry.set('state', null); this.scene.start('SandboxScene'); } });
    this.options.push({ label: 'WARDROBE', sub: 'MAKE, SAVE AND NAME YOUR OWN SKINS', action: () => this.scene.start('WardrobeScene') });
    this.options.push({ label: 'BACKPACK', sub: `YOU ARE LEVEL ${p.heroLevel} - ${p.bag.length} OF ${LOOT_COUNT} BATTLE ITEMS`, action: () => this.scene.start('BackpackScene', { back: 'MenuScene' }) });
    this.options.push({ label: 'LEVEL CREATOR', sub: 'BUILD YOUR OWN LEVELS AND PLAY THEM', action: () => this.scene.start('CreatorScene') });
    this.options.push({ label: 'IDEA CHAT', sub: 'GIVE IDEAS FOR THE NEXT UPDATE. MUSIC AND LINKS TOO', action: () => this.scene.start('IdeasScene') });
    this.options.push({ label: 'TASKS', sub: `DAILY AND WEEKLY - STARS: ${p.stars}`, action: () => this.scene.start('DailyScene') });
    this.options.push({ label: 'LEADERBOARD', action: () => this.scene.start('LeaderboardScene') });
    this.options.push({ label: 'SETTINGS', sub: 'VOLUME, CONTROLS, RUNE LINKS, TRADER REWARDS', action: () => this.scene.start('SettingsScene') });

    this.optionTexts = this.options.map((o, i) => pixelText(this, W / 2, 83 + i * 14, o.label, { scale: 1, origin: 0.5 }));
    // Each option can be clicked or tapped.
    this.options.forEach((o, i) => {
      this.add.zone(W / 2, 83 + i * 14, 220, 14).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
        Sfx.unlock();
        if (this.index !== i) {
          this.index = i;
          this.refresh();
        }
        this.choose();
      });
    });
    this.subText = pixelText(this, W / 2, 232, '', { origin: 0.5, tint: 0xffe080 });
    this.cursor = pixelText(this, 0, 0, '>', { origin: 0.5, tint: 0xffcd3a });
    this.index = 0;
    this.refresh();

    const best = SaveManager.getBest();
    if (best > 0) pixelText(this, W - 6, 6, 'BEST ' + best, { origin: [1, 0], tint: 0xffcd3a });
    pixelText(this, 6, 6, 'STARS ' + p.stars, { tint: 0xffe080 });

    this.help = pixelText(this, W / 2, 252, this.helpText(), { origin: 0.5 });
    pixelText(this, W / 2, 263, 'UP/DOWN + ENTER, OR CLICK / TAP', { origin: 0.5, tint: 0xcccccc });

    const kb = this.input.keyboard;
    kb.on('keydown-UP', () => this.move(-1));
    kb.on('keydown-DOWN', () => this.move(1));
    ['ENTER', 'SPACE'].forEach(k => kb.on('keydown-' + k, () => this.choose()));

    Shaders.apply(this);
    this.cameras.main.fadeIn(300);
  }

  controlsLabel() { return 'CONTROLS: ' + (InputMode.ipad ? 'IPAD' : 'COMPUTER'); }

  helpText() {
    return InputMode.ipad ? 'TOUCH BUTTONS: ARROWS, JUMP, HIT, DASH. TAP ICONS FOR WEAPONS AND RUNES'
      : 'ARROWS MOVE  SPACE ATTACK  SHIFT DASH  P RIDE  ESC PAUSE';
  }

  move(d) {
    if (this.options.length < 2) return;
    this.index = (this.index + d + this.options.length) % this.options.length;
    Sfx.play('select');
    this.refresh();
  }

  refresh() {
    this.optionTexts.forEach((t, i) => {
      t.setText(this.options[i].label);
      t.setScale(i === this.index ? 2 : 1);
      t.setTint(i === this.index ? 0xffffff : 0x9a9a9a);
    });
    const sel = this.optionTexts[this.index];
    this.cursor.setPosition(sel.x - sel.displayWidth / 2 - 10, sel.y).setScale(2);
    this.subText.setText(this.options[this.index].sub || '');
  }

  choose() {
    if (this.chosen) return;
    const opt = this.options[this.index];
    if (opt.instant) {
      Sfx.play('select');
      opt.action();
      this.refresh();
      return;
    }
    this.chosen = true;
    Sfx.play('confirm');
    this.cameras.main.fadeOut(300);
    this.cameras.main.once('camerafadeoutcomplete', () => opt.action());
  }

  startGame(state) {
    this.registry.set('state', GameState.clone(state));
    this.registry.set('checkpoint', null);
    this.scene.start('MapScene');
  }

  update(time) {
    this.far.tilePositionX = time * 0.004;
    this.near.tilePositionX = time * 0.012;
  }
}
