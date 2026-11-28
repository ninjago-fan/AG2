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
    if (!p.codes.length) this.hint = pixelText(this, W / 2, 200, 'FIND THE TRADER ON THE MAP FOR SECRET REWARDS...', { origin: 0.5, tint: 0x8a6ab8 });

    this.texts = this.options.map((o, i) => {
      const y = 50 + i * 20;
      makeButton(this, 30, y, 22, 16, '<', () => { this.index = i; this.change(-1); });
      makeButton(this, 450, y, 22, 16, '>', () => { this.index = i; this.change(1); });
      this.add.zone(W / 2, y, 380, 18).setInteractive().on('pointerdown', () => { this.index = i; this.change(1); });
      return pixelText(this, 50, y, '', { origin: [0, 0.5] }).setMaxWidth(390);
    });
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

  refresh() {
    this.texts.forEach((t, i) => t.setText(this.options[i].label()).setTint(i === this.index ? 0xffffff : 0x9a9a9a));
  }

  leave() {
    if (this.leaving) return;
    this.leaving = true;
    Sfx.play('confirm');
    this.scene.start('MenuScene');
  }
}
