// Main menu > SANDBOX: play any level of any story with every weapon (fully
// upgraded), every rune, all the pets and the pegasus, lots of gold and no
// way to die (god mode can be switched off). Press Y (or MOB on an iPad) in
// a level to spawn a random mob. Nothing here is saved.
class SandboxScene extends Phaser.Scene {
  constructor() { super('SandboxScene'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.leaving = false;
    // Keep the sandbox run between levels (shop changes, god mode).
    const cur = this.registry.get('state');
    this.sb = cur && cur.sandbox && !cur.custom ? cur : GameState.sandbox(0);
    this.index = this.sb.level || 0;
    this.top = 0;
    this.rows = [];
    Music.forScene(this, SONGS.menu);
    this.add.image(0, 0, 'sky_4').setOrigin(0).setDisplaySize(W, H);
    this.add.tileSprite(0, 0, W, H, 'bg_far_4').setOrigin(0);
    this.add.rectangle(0, 0, W, H, 0x000000, 0.5).setOrigin(0);
    pixelText(this, W / 2, 6, 'SANDBOX', { scale: 3, origin: [0.5, 0], tint: 0x80ff80 });
    pixelText(this, W / 2, 32, 'EVERYTHING UNLOCKED. PICK ANY LEVEL!', { origin: [0.5, 0], tint: 0xcccccc });

    this.add.rectangle(10, 46, 300, 182, 0x10101c, 0.85).setOrigin(0).setStrokeStyle(1, 0x4a4a6a);
    this.highlight = this.add.rectangle(12, 0, 296, 16, 0x2a4a2a).setOrigin(0, 0.5);
    for (let i = 0; i < 11; i++) {
      this.add.zone(160, this.rowY(i), 296, 16).setInteractive().on('pointerdown', () => this.tap(this.top + i));
    }
    this.input.on('wheel', (p, o, dx, dy) => this.move(dy > 0 ? 1 : -1));

    this.godButton = makeButton(this, 395, 70, 150, 20, '', () => this.toggleGod());
    makeButton(this, 395, 98, 150, 20, 'SHOP (FREE GOLD)', () => this.go('ShopScene'));
    this.hardButton = makeButton(this, 395, 124, 150, 18, '', () => { this.sb.hard = !this.sb.hard; Sfx.play('select'); this.refresh(); });
    makeButton(this, 395, 146, 150, 18, 'PLAY >', () => this.play(), { tint: 0xffcd3a });
    makeButton(this, 395, 167, 150, 16, 'BACK TO MENU', () => this.go('MenuScene', true));
    pixelText(this, 395, 178, 'IN A LEVEL:', { origin: [0.5, 0], tint: 0x9a9a9a });
    pixelText(this, 395, 188, InputMode.ipad ? 'TAP MOB TO SPAWN A MOB' : 'Y SPAWNS A MOB', { origin: [0.5, 0], tint: 0xffffff });
    pixelText(this, 395, 200, 'NOTHING IS SAVED HERE', { origin: [0.5, 0], tint: 0x9a9a9a });
    pixelText(this, W / 2, 252, InputMode.ipad ? 'TAP A LEVEL, TAP AGAIN TO PLAY' : 'UP/DOWN PICK  ENTER PLAY  G GOD MODE  ESC MENU', { origin: 0.5, tint: 0x8a8a9a });

    const kb = this.input.keyboard;
    kb.on('keydown-UP', () => this.move(-1));
    kb.on('keydown-DOWN', () => this.move(1));
    ['ENTER', 'SPACE'].forEach(k => kb.on('keydown-' + k, () => this.play()));
    kb.on('keydown-G', () => this.toggleGod());
    kb.on('keydown-ESC', () => this.go('MenuScene', true));
    this.refresh();
    Shaders.apply(this);
    this.cameras.main.fadeIn(300);
  }

  rowY(i) { return 56 + i * 16; }

  refresh() {
    const maxTop = LEVELS.length - 11;
    if (this.index < this.top) this.top = this.index;
    if (this.index > this.top + 10) this.top = this.index - 10;
    this.top = Phaser.Math.Clamp(this.top, 0, maxTop);
    this.rows.forEach(r => r.destroy());
    this.rows = [];
    for (let k = 0; k < 11; k++) {
      const i = this.top + k;
      const st = storyOf(i);
      const y = this.rowY(k);
      this.rows.push(pixelText(this, 18, y, st.key.toUpperCase().slice(0, 4) + ' ' + (i - st.first + 1), { origin: [0, 0.5], tint: st.color }));
      this.rows.push(pixelText(this, 88, y, LEVELS[i].name, { origin: [0, 0.5], tint: i === this.index ? 0xffffff : 0xa0a0a0 }));
    }
    this.highlight.setY(this.rowY(this.index - this.top));
    this.godButton.setLabel('GOD MODE: ' + (this.sb.god ? 'ON' : 'OFF'));
    this.hardButton.setLabel('HARD MODE: ' + (this.sb.hard ? 'ON' : 'OFF'));
  }

  move(d) {
    this.index = Phaser.Math.Clamp(this.index + d, 0, LEVELS.length - 1);
    Sfx.play('select');
    this.refresh();
  }

  tap(i) {
    Sfx.unlock();
    if (i === this.index) { this.play(); return; }
    this.index = i;
    Sfx.play('select');
    this.refresh();
  }

  toggleGod() {
    this.sb.god = !this.sb.god;
    Sfx.play('select');
    this.refresh();
  }

  play() {
    if (this.leaving) return;
    this.sb.level = this.index;
    this.sb.hp = this.sb.maxHp;
    this.sb.inBonus = false;
    this.go(null);
  }

  go(key, drop) {
    if (this.leaving) return;
    this.leaving = true;
    Sfx.play('confirm');
    this.registry.set('state', drop ? null : this.sb);
    this.registry.set('checkpoint', null);
    this.cameras.main.fadeOut(250);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      if (key) this.scene.start(key);
      else this.scene.start('GameScene');
    });
  }
}
