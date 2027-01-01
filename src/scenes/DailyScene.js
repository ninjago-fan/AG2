// Main menu > TASKS: today's three tasks and this week's three, and how far
// along they are. Just for fun: a daily task earns 1 star, a weekly one 3.
class DailyScene extends Phaser.Scene {
  constructor() { super('DailyScene'); }

  create() {
    Music.forScene(this, SONGS.menu);
    const W = this.scale.width, H = this.scale.height;
    this.leaving = false;
    this.add.image(0, 0, 'sky_0').setOrigin(0).setDisplaySize(W, H);
    this.add.tileSprite(0, 0, W, H, 'bg_far_0').setOrigin(0);
    this.add.rectangle(0, 0, W, H, 0x000000, 0.45).setOrigin(0);
    pixelText(this, W / 2, 8, 'TASKS', { scale: 3, origin: [0.5, 0], tint: 0xffcd3a });
    const row = (t, y) => {
      this.add.rectangle(W / 2, y, 420, 26, 0x10101c, 0.85).setStrokeStyle(1, t.done ? 0xffcd3a : 0x4a4a6a);
      for (let i = 0; i < (t.weekly ? 3 : 1); i++) this.add.image(44 + (t.weekly ? (i - 1) * 9 : 0), y, 'icon_star').setAlpha(t.done ? 1 : 0.25);
      pixelText(this, 64, y - 9, t.text, { tint: t.done ? 0xffcd3a : 0xffffff });
      this.add.rectangle(64, y + 6, 290, 6, 0x000000).setOrigin(0, 0.5).setStrokeStyle(1, 0x4a4a6a);
      this.add.rectangle(65, y + 6, 288 * t.progress / t.n, 4, t.done ? 0xffcd3a : 0x4fc24a).setOrigin(0, 0.5);
      pixelText(this, 442, y + 2, t.done ? 'DONE!' : `${t.progress}/${t.n}`, { origin: [1, 0], tint: t.done ? 0xffcd3a : 0xaaaaaa });
    };
    pixelText(this, 30, 33, 'TODAY (1 STAR EACH)', { tint: 0x80e0ff });
    Daily.tasks().forEach((t, i) => row(t, 57 + i * 28));
    pixelText(this, 30, 131, 'THIS WEEK (3 STARS EACH)', { tint: 0xc8a0ff });
    Daily.weekly().forEach((t, i) => row(t, 155 + i * 28));

    pixelText(this, W / 2, 234, 'STARS COLLECTED: ' + Profile.get().stars, { origin: 0.5, tint: 0xffe080, scale: 1 });
    makeButton(this, W / 2, 252, 100, 18, 'BACK', () => this.leave());
    ['ESC', 'ENTER', 'SPACE'].forEach(k => this.input.keyboard.on('keydown-' + k, () => this.leave()));
    Shaders.apply(this);
    this.cameras.main.fadeIn(300);
  }

  leave() {
    if (this.leaving) return;
    this.leaving = true;
    Sfx.play('confirm');
    this.scene.start('MenuScene');
  }
}
