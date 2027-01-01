// Main menu > SETTINGS: volume, shaders, controls, and switching the
// trader's rewards on and off.
class SettingsScene extends Phaser.Scene {
  constructor() { super('SettingsScene'); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.profile = Profile.get();
    this.index = 0;
    this.leaving = false;
    Music.forScene(this, SONGS.menu);
    this.add.image(0, 0, 'sky_9').setOrigin(0).setDisplaySize(W, H);
    this.add.tileSprite(0, 0, W, H, 'bg_far_9').setOrigin(0);
    this.add.rectangle(0, 0, W, H, 0x000000, 0.55).setOrigin(0);
    pixelText(this, W / 2, 8, 'SETTINGS', { scale: 3, origin: [0.5, 0], tint: 0xffcd3a });

    const p = this.profile;
    const vol = (label, key, apply) => ({
      label: () => label + '  ' + '+'.repeat(p[key]) + '-'.repeat(10 - p[key]) + '  ' + p[key],
      change: d => { p[key] = Phaser.Math.Clamp(p[key] + d, 0, 10); apply(); },
    });
    this.options = [
      vol('MUSIC', 'musicVol', () => Music.applyVolume()),
      vol('SOUND', 'sfxVol', () => { Sfx.applyVolume(); Sfx.play('coin'); }),
      { label: () => Shaders.label(), change: () => { Shaders.toggle(); Shaders.apply(this); } },
      { label: () => 'CONTROLS: ' + (InputMode.ipad ? 'IPAD (TOUCH BUTTONS)' : 'COMPUTER (KEYBOARD)'), change: () => InputMode.set(InputMode.ipad ? 'computer' : 'ipad') },
    ];
    TRADER_CODES.forEach(c => {
      if (!p.codes.includes(c.id)) return;
      this.options.push({
        label: () => (hasReward(c.id) ? '[ON]  ' : '[OFF] ') + c.reward,
        change: () => {
          if (hasReward(c.id)) p.rewardsOff.push(c.id);
          else p.rewardsOff = p.rewardsOff.filter(id => id !== c.id);
          if (c.id === 'pets') p.activePets = p.activePets.slice(0, Profile.petSlots());
        },
      });
    });
    // Link a rune to a movement: doing the movement casts the rune too.
    const runes = [null].concat(RUNE_ORDER);
    RUNE_LINK_MOVES.forEach(m => this.options.splice(4 + RUNE_LINK_MOVES.indexOf(m), 0, {
      label: () => `RUNE ON ${m.toUpperCase()}: ` + (p.runeLinks[m] ? RUNES[p.runeLinks[m]].name : 'NONE'),
      change: d => { p.runeLinks[m] = runes[(runes.indexOf(p.runeLinks[m]) + d + runes.length) % runes.length]; },
    }));
    if (!p.codes.length) this.hint = pixelText(this, W / 2, 212, 'FIND THE TRADER ON THE MAP FOR SECRET REWARDS...', { origin: 0.5, tint: 0x8a6ab8 });

    // Eight rows are on screen; the list scrolls when there are more.
    this.top = 0;
    this.rows = Math.min(8, this.options.length);
    const pick = (k, d) => { this.index = this.top + k; this.change(d); };
    this.texts = Array.from({ length: this.rows }, (v, k) => {
      const y = 46 + k * 23;
      makeButton(this, 26, y, 22, 16, '<', () => pick(k, -1));
      makeButton(this, 444, y, 22, 16, '>', () => pick(k, 1));
      this.add.zone(W / 2, y, 380, 20).setInteractive().on('pointerdown', () => pick(k, 1));
      return pixelText(this, 44, y, '', { origin: [0, 0.5] }).setMaxWidth(384);
    });
    if (this.options.length > this.rows) {
      makeButton(this, 468, 60, 16, 40, '^', () => this.scroll(-1));
      makeButton(this, 468, 190, 16, 40, 'V', () => this.scroll(1));
      this.bar = this.add.rectangle(468, 0, 6, 20, 0xffcd3a);
      this.input.on('wheel', (pt, o, dx, dy) => this.scroll(dy > 0 ? 1 : -1));
    }
    makeButton(this, W / 2, 252, 110, 18, 'DONE', () => this.leave());
    pixelText(this, W / 2, 238, InputMode.ipad ? 'TAP A SETTING TO CHANGE IT' : 'UP/DOWN PICK  LEFT/RIGHT CHANGE  ESC DONE', { origin: 0.5, tint: 0x8a8a9a });

    const kb = this.input.keyboard;
    kb.on('keydown-UP', () => { this.index = (this.index + this.options.length - 1) % this.options.length; Sfx.play('select'); this.refresh(); });
    kb.on('keydown-DOWN', () => { this.index = (this.index + 1) % this.options.length; Sfx.play('select'); this.refresh(); });
    kb.on('keydown-LEFT', () => this.change(-1));
    kb.on('keydown-RIGHT', () => this.change(1));
    ['ENTER', 'SPACE'].forEach(k => kb.on('keydown-' + k, () => this.change(1)));
    kb.on('keydown-ESC', () => this.leave());
    this.refresh();
    Shaders.apply(this);
    this.cameras.main.fadeIn(300);
  }

  change(d) {
    Sfx.unlock();
    this.options[this.index].change(d);
    Profile.save();
    Sfx.play('select');
    this.refresh();
  }

  scroll(d) {
    this.index = Phaser.Math.Clamp(this.index + d, 0, this.options.length - 1);
    Sfx.play('select');
    this.refresh();
  }

  refresh() {
    if (this.index < this.top) this.top = this.index;
    if (this.index >= this.top + this.rows) this.top = this.index - this.rows + 1;
    this.texts.forEach((t, k) => t.setText(this.options[this.top + k].label()).setTint(this.top + k === this.index ? 0xffffff : 0x9a9a9a));
    if (this.bar) this.bar.setY(92 + 66 * this.index / (this.options.length - 1));
  }

  leave() {
    if (this.leaving) return;
    this.leaving = true;
    Sfx.play('confirm');
    this.scene.start('MenuScene');
  }
}
