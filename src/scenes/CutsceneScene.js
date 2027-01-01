// Short story scenes (STORY in story.js) with a typewriter text box.
// ENTER / SPACE / click / tap: next line. ESC or the SKIP button: skip it all.
// data: { story, next, nextData }

// Start the current level, playing its cutscene first if this run hasn't seen it.
function startLevel(scene) {
  const s = scene.registry.get('state');
  if (!s.inBonus && STORY[s.level] && !s.seenStory.includes(s.level)) {
    s.seenStory.push(s.level);
    scene.scene.start('CutsceneScene', { story: s.level, next: 'GameScene' });
  } else {
    scene.scene.start('GameScene');
  }
}

class CutsceneScene extends Phaser.Scene {
  constructor() { super('CutsceneScene'); }

  create(data) {
    const W = this.scale.width, H = this.scale.height;
    this.data_ = data;
    this.story = STORY[data.story];
    this.line = -1;
    this.typing = null;
    this.ending = false;
    const t = this.story.theme;

    this.add.image(0, 0, 'sky_' + t).setOrigin(0).setDisplaySize(W, H);
    this.far = this.add.tileSprite(0, 0, W, H, 'bg_far_' + t).setOrigin(0);
    this.near = this.add.tileSprite(0, 0, W, H, 'bg_near_' + t).setOrigin(0);
    const ground = 176;
    this.add.tileSprite(0, ground, W, 16, 'tiles', t * 3).setOrigin(0);
    this.add.tileSprite(0, ground + 16, W, H - ground - 16, 'tiles', t * 3 + 1).setOrigin(0);

    this.ground = ground;
    this.emit = (tint, extra) => this.add.particles(0, 0, 'px', Object.assign({
      speed: { min: 20, max: 110 }, angle: { min: 0, max: 360 }, lifespan: { min: 300, max: 700 }, scale: { start: 1.4, end: 0 }, gravityY: 160, tint, emitting: false,
    }, extra)).setDepth(5);
    this.dust = this.emit([0xd8c8a8, 0x9a8a78], { gravityY: -20, speed: { min: 10, max: 50 } });
    this.sparks = this.emit([0xffcd3a, 0xffffff, 0xff5a8a, 0x4dd2ff]);
    // Little specks float through the air the whole time.
    this.add.particles(0, 0, 'px', {
      x: { min: 0, max: W }, y: { min: 20, max: ground }, speedX: { min: -14, max: -4 }, speedY: { min: -6, max: 6 },
      lifespan: 4000, alpha: { start: 0.5, end: 0 }, frequency: 220, tint: parseInt(THEMES[t].nearShade.slice(1), 16),
    });

    // You run in from the left; the villain makes an entrance on the right.
    const big = key => Math.max(1, Math.min(4, Math.floor(84 / this.textures.get(key).getSourceImage().height)));
    if (this.story.left) {
      this.heroTex = ensurePlayerTextures(this, Profile.get().skin, null);
      const img = this.leftActor = this.add.sprite(-60, ground, this.heroTex + '_idle').setOrigin(0.5, 1).setScale(big(this.heroTex + '_idle'));
      img.play(this.heroTex + '_run');
      const steps = this.time.addEvent({ delay: 130, loop: true, callback: () => this.dust.explode(2, img.x - 10, ground - 2) });
      this.tweens.add({ targets: img, x: 110, duration: 900, onComplete: () => { steps.remove(); this.pose('_idle'); } });
    }
    this.villains = [];
    if (this.story.right) this.enter(this.story.right, this.story.right2 ? 395 : 370, big(this.story.right), 500);
    if (this.story.right2) this.enter(this.story.right2, 300, big(this.story.right2), 900);
    this.rightActor = this.villains[0];

    // Film bars close in at the top.
    const bar = this.add.rectangle(0, -14, W, 14, 0x000000).setOrigin(0).setDepth(6);
    this.tweens.add({ targets: bar, y: 0, duration: 500 });

    this.add.rectangle(W / 2, 228, W - 20, 70, 0x0b0b14, 0.9).setStrokeStyle(2, 0x8a8aaa);
    this.speaker = pixelText(this, 22, 199, '', { tint: 0xffcd3a });
    this.text = pixelText(this, 22, 213, '', { tint: 0xffffff }).setMaxWidth(W - 44);
    this.hint = pixelText(this, W - 22, 254, '', { origin: [1, 0.5], tint: 0x8a8a9a });
    makeButton(this, W - 34, 26, 56, 16, 'SKIP >>', () => this.finish(), { depth: 8 });

    const kb = this.input.keyboard;
    ['ENTER', 'SPACE'].forEach(k => kb.on('keydown-' + k, () => this.advance()));
    kb.on('keydown-ESC', () => this.finish());
    this.input.on('pointerdown', (pointer, over) => { if (!over.length) this.advance(); });

    Shaders.apply(this);
    this.cameras.main.fadeIn(400);
    this.time.delayedCall(1300, () => { if (this.line < 0) this.advance(); });
  }

  // Strike a pose: '_idle', '_attack', '_jump'...
  pose(name) {
    this.leftActor.anims.stop();
    this.leftActor.setTexture(this.heroTex + name);
  }

  // The looping animation that starts with this picture, if there is one.
  animOf(tex) {
    const a = this.anims.anims.getArray().find(an => an.frames.length > 1 && an.frames[0].textureKey === tex);
    return a && a.key;
  }

  // Villains drop out of the sky, rise out of the ground, walk in or appear in
  // a flash. Chests and other things pop up.
  enter(tex, x, scale, delay) {
    const W = this.scale.width, ground = this.ground;
    const thing = tex === 'chest_open';
    const img = this.add.sprite(x, ground, thing ? 'chest_closed' : tex).setOrigin(0.5, 1).setScale(scale).setFlipX(!thing).setDepth(1);
    img.isThing = thing;
    this.villains.push(img);
    const anim = this.animOf(tex);
    if (anim) img.play(anim);
    const ready = () => {
      if (!img.active) return;
      img.ready = true;
      // Breathing (or hovering) while waiting for a line.
      this.tweens.add({ targets: img, scaleY: scale * 1.04, duration: 500 + Math.random() * 200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    };
    if (thing) {
      img.setY(-20);
      this.tweens.add({
        targets: img, y: ground, delay, duration: 700, ease: 'Bounce.out',
        onComplete: () => { this.dust.explode(12, x, ground); Sfx.play('slam'); this.time.delayedCall(300, () => this.openChest(img)); },
      });
      return;
    }
    const way = typeof this.data_.story === 'number' ? (this.data_.story + this.villains.length) % 4 : 2;
    if (way === 0) {
      img.setY(-10);
      this.tweens.add({
        targets: img, y: ground, delay, duration: 380, ease: 'Quad.in',
        onComplete: () => { this.cameras.main.shake(300, 0.012); this.dust.explode(26, x, ground); Sfx.play('slam'); this.scare(); ready(); },
      });
    } else if (way === 1) {
      img.setAlpha(0);
      this.time.delayedCall(delay + 200, () => {
        this.cameras.main.flash(160, 255, 255, 255);
        Sfx.play('zap');
        this.sparks.explode(30, x, ground - 40);
        img.setAlpha(1);
        this.scare();
        ready();
      });
    } else if (way === 2) {
      img.setX(W + 90);
      this.tweens.add({
        targets: img, x, delay, duration: 900,
        onUpdate: () => { if (Math.random() < 0.2) this.dust.explode(1, img.x, ground); },
        onComplete: () => { this.scare(); ready(); },
      });
    } else {
      img.setY(ground + 110);
      img.setDepth(-1);
      const mask = this.make.graphics({ add: false }).fillRect(0, 0, W, ground).createGeometryMask();
      img.setMask(mask);
      const rumble = this.time.addEvent({ delay: 90, repeat: 9, startAt: 0, callback: () => this.dust.explode(5, x + Phaser.Math.Between(-20, 20), ground) });
      Sfx.play('quake');
      this.tweens.add({ targets: img, y: ground, delay, duration: 900, onComplete: () => { rumble.remove(); img.clearMask(true).setDepth(1); this.scare(); ready(); } });
    }
  }

  // The hero jumps with a '!' over their head.
  scare() {
    const h = this.leftActor;
    if (!h || this.scared) return;
    this.scared = true;
    const t = pixelText(this, h.x, h.y - h.displayHeight - 4, '!', { scale: 3, origin: 0.5, tint: 0xff6060 }).setDepth(7);
    this.tweens.add({ targets: t, y: t.y - 10, alpha: 0, delay: 500, duration: 300, onComplete: () => t.destroy() });
    this.tweens.add({ targets: h, y: this.ground - 14, duration: 130, yoyo: true });
  }

  openChest(img) {
    if (!img.active) return;
    img.setTexture('chest_open').ready = true;
    Sfx.play('chest');
    this.time.addEvent({ delay: 260, repeat: 14, startAt: 250, callback: () => this.sparks.explode(7, img.x, img.y - 30) });
    for (let i = 0; i < 14; i++) {
      const c = this.add.sprite(img.x, img.y - 24, 'coin1').setScale(2).play('coin_spin').setDepth(4);
      const tx = img.x + Phaser.Math.Between(-130, 70);
      this.tweens.add({ targets: c, x: tx, delay: i * 60, duration: 700 });
      this.tweens.add({ targets: c, y: img.y - 90 - Math.random() * 30, delay: i * 60, duration: 320, ease: 'Quad.out',
        onComplete: () => this.tweens.add({ targets: c, y: this.ground - 8, duration: 380, ease: 'Bounce.out' }) });
    }
    if (this.leftActor) {
      this.pose('_jump');
      this.tweens.add({ targets: this.leftActor, y: this.ground - 26, duration: 220, yoyo: true, repeat: 3, ease: 'Quad.out', onComplete: () => this.pose('_idle') });
    }
  }

  // What the speaker does while the line is typed.
  act(who) {
    this.talkers = who === 'YOU' ? [this.leftActor] : (who ? this.villains.filter(v => !v.isThing) : []);
    if (who === 'YOU' && this.leftActor) {
      this.pose('_attack');
      this.time.delayedCall(260, () => { if (this.leftActor.active && !this.leftActor.anims.isPlaying) this.pose('_idle'); });
      return;
    }
    if (!who || !this.talkers.length) return;
    const v = this.talkers[0];
    if (!v.ready) return;
    const move = this.line % 3;
    if (move === 1) {          // lunge at you
      this.tweens.add({ targets: v, x: v.x - 60, duration: 180, yoyo: true, hold: 120, ease: 'Quad.out' });
      if (this.leftActor) this.tweens.add({ targets: this.leftActor, x: 90, delay: 120, duration: 150, yoyo: true, hold: 200 });
      Sfx.play('dash');
    } else if (move === 2) {   // stomp
      this.tweens.add({ targets: v, y: this.ground - 24, duration: 180, yoyo: true, ease: 'Quad.out',
        onComplete: () => { this.cameras.main.shake(200, 0.01); this.dust.explode(18, v.x, this.ground); Sfx.play('slam'); } });
    } else {                   // rage: flash and sparks
      v.setTint(0xff9a9a);
      this.time.delayedCall(300, () => v.active && v.clearTint());
      this.sparks.explode(18, v.x, v.y - v.displayHeight / 2);
    }
  }

  advance() {
    if (this.ending) return;
    // Still typing: show the whole line at once.
    if (this.typing) {
      this.typing.remove();
      this.typing = null;
      (this.talkers || []).forEach(a => a && a.active && a.setAngle(0));
      this.text.setText(this.story.lines[this.line][1]);
      this.hint.setText(InputMode.ipad ? 'TAP' : 'ENTER');
      return;
    }
    this.line++;
    if (this.line >= this.story.lines.length) {
      this.finish();
      return;
    }
    const [who, words] = this.story.lines[this.line];
    this.speaker.setText(who);
    this.text.setText('');
    this.hint.setText('');
    this.act(who);
    let n = 0;
    this.typing = this.time.addEvent({
      delay: 28,
      repeat: words.length - 1,
      callback: () => {
        n++;
        this.text.setText(words.slice(0, n));
        if (n % 3 === 0) Sfx.play('type');
        // Mouths move: the speaker wobbles while the words come out.
        (this.talkers || []).forEach(a => { if (a && a.active) a.setAngle(n < words.length && n % 6 < 3 ? 2 : -2); });
        if (n >= words.length) (this.talkers || []).forEach(a => a && a.active && a.setAngle(0));
        if (n >= words.length) {
          this.typing = null;
          this.hint.setText(InputMode.ipad ? 'TAP' : 'ENTER');
        }
      },
    });
  }

  finish() {
    if (this.ending) return;
    this.ending = true;
    Sfx.play('confirm');
    this.cameras.main.fadeOut(300);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(this.data_.next, this.data_.nextData));
  }

  update(time) {
    this.far.tilePositionX = time * 0.004;
    this.near.tilePositionX = time * 0.01;
  }
}
