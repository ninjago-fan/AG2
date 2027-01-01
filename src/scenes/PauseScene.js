class PauseScene extends Phaser.Scene {
  constructor() { super('PauseScene'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.done = false;
    this.add.rectangle(0, 0, W, H, 0x000000, 0.75).setOrigin(0);
    pixelText(this, W / 2, 18, 'PAUSED', { scale: 3, origin: 0.5, tint: 0xffe080 });

    const controls = InputMode.ipad ? [
      ['< >', 'MOVE (SLIDE YOUR FINGER BETWEEN THEM)'],
      ['JUMP', 'JUMP (TAP AGAIN IN THE AIR TO DOUBLE JUMP)'],
      ['V', 'CROUCH (FLYING SHOTS MISS YOU)'],
      ['HIT', 'ATTACK (HOLD TO KEEP ATTACKING)'],
      ['DASH', 'DASH (YOU CAN\'T BE HURT WHILE DASHING)'],
      ['WPN', 'NEXT WEAPON, OR TAP A WEAPON ICON'],
      ['RUNES', 'TAP A RUNE ICON TO USE ITS POWER'],
      ['RIDE  II', 'RIDE ON/OFF      II  PAUSE (BOTTOM MIDDLE)'],
      ['ITEMS', 'TAP AN ITEM ON THE RIGHT TO USE IT'],
    ] : [
      ['ARROWS', 'MOVE, JUMP (AGAIN IN THE AIR), CROUCH'],
      ['SPACE OR J', 'ATTACK     SHIFT  DASH     TAB  NEXT WEAPON'],
      ['D S H A C W', 'DAGGER SWORD HAMMER AXE CLAWS SHOCK-WHIP'],
      ['B F T M R', 'BOW FIRE-WAND THROWING-AXE BOMBS BOOM-ARANG'],
      ['I N U L O 0', 'ICE EARTH AIR LIGHTNING VOID WAND, BANANA GUN'],
      ['1 - 9', 'RUNES: EARTH CRYSTAL SHADOW WATER ICE LIGHT...'],
      ["- = [ ] \\ ; ' `", 'LIFE DEATH NATURE FIRE MIND METAL ENERGY FORM'],
      [', . /', 'YOUR 3 BATTLE ITEMS (PICK THEM IN THE BACKPACK)'],
      ['P     Y', 'RIDE ON/OFF      Y  SPAWN A MOB (SANDBOX)'],
    ];
    controls.forEach(([k, what], i) => {
      pixelText(this, 16, 36 + i * 12, k, { tint: 0xffcd3a });
      pixelText(this, 124, 36 + i * 12, what, { tint: 0xdddddd });
    });

    const s = this.registry.get('state');
    pixelText(this, W / 2, 152, `TIME ${formatTime(s.time)}   SCORE ${s.score}`, { origin: 0.5, tint: 0xb0d0ff });

    makeButton(this, W / 2, 174, 150, 18, 'RESUME', () => this.resume());
    this.shaderButton = makeButton(this, W / 2, 196, 150, 18, Shaders.label(), () => this.toggleShaders());
    makeButton(this, W / 2, 218, 150, 18, 'QUIT TO MENU', () => this.quit());
    makeButton(this, W / 2 + 130, 174, 90, 18, s.custom ? 'EDIT LEVEL' : 'BACK TO MAP', () => this.toMap());
    pixelText(this, W / 2, 238, InputMode.ipad ? '' : 'ESC RESUME   V SHADERS   Q QUIT', { origin: 0.5, tint: 0xaaaaaa });
    pixelText(this, W / 2, 252, 'YOUR SAVE IS KEPT. A HIGH SCORE GOES ON THE LEADERBOARD.', { origin: 0.5, tint: 0x7a7a8a });

    this.input.keyboard.once('keydown-ESC', () => this.resume());
    this.input.keyboard.on('keydown-V', () => this.toggleShaders());
    this.input.keyboard.once('keydown-Q', () => this.quit());
  }

  resume() {
    if (this.done) return;
    this.done = true;
    Sfx.play('pause');
    this.scene.resume('GameScene');
    this.scene.stop();
  }

  // Leave the level and go back to the story map (progress is kept).
  toMap() {
    if (this.done) return;
    this.done = true;
    const s = this.registry.get('state');
    const start = this.registry.get('levelStart');
    if (start) {
      const keep = GameState.clone(start);
      keep.time = s.time;
      keep.inBonus = false;
      this.registry.set('state', keep);
    }
    this.registry.set('checkpoint', null);
    this.scene.stop('UIScene');
    this.scene.stop('TouchScene');
    this.scene.stop('GameScene');
    if (s.custom) this.scene.start('CreatorScene', { level: s.custom });
    else this.scene.start(s.sandbox ? 'SandboxScene' : 'MapScene');
  }

  toggleShaders() {
    Shaders.toggle();
    Shaders.apply(this.scene.get('GameScene'));
    this.shaderButton.setLabel(Shaders.label());
  }

  quit() {
    if (this.done) return;
    this.done = true;
    const s = this.registry.get('state');
    Profile.save();
    this.scene.stop('UIScene');
    this.scene.stop('TouchScene');
    this.scene.stop('GameScene');
    if (s.custom) {
      this.scene.start('CreatorScene', { level: s.custom });
    } else if (s.sandbox) {
      this.scene.start('SandboxScene');
    } else if (Leaderboard.qualifies(s.score)) {
      this.scene.start('NameEntryScene', {
        score: s.score, level: s.level + 1, time: s.time,
        result: s.inBonus ? 'BONUS' : 'LEVEL ' + (s.level + 1), title: 'RUN OVER',
      });
    } else {
      this.scene.start('MenuScene');
    }
  }
}
