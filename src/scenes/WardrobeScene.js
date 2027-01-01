// Main menu > WARDROBE: pick a skin and accessories (all free), or make your
// own skin by picking colours for the hair, skin, shirt and pants, then save
// it under a name (SAVE SKIN). Saved skins show up in the SKIN list. Choices
// are saved right away and used in every run.
const WARDROBE_ROWS = ['skin'].concat(SKIN_PARTS.map(([letter]) => 'color_' + letter), ACCESSORY_SLOTS);

class WardrobeScene extends Phaser.Scene {
  constructor() { super('WardrobeScene'); }

  create() {
    Music.forScene(this, SONGS.menu);
    const W = this.scale.width, H = this.scale.height;
    this.profile = Profile.get();
    this.row = 0;
    this.leaving = false;

    this.add.image(0, 0, 'sky_4').setOrigin(0).setDisplaySize(W, H);
    this.add.tileSprite(0, 0, W, H, 'bg_far_4').setOrigin(0);
    this.add.rectangle(0, 0, W, H, 0x000000, 0.35).setOrigin(0);
    pixelText(this, W / 2, 6, 'WARDROBE', { scale: 3, origin: [0.5, 0], tint: 0xffcd3a });

    this.add.rectangle(14, 36, 150, 200, 0x10101c, 0.85).setOrigin(0).setStrokeStyle(1, 0x4a4a6a);
    this.preview = this.add.sprite(89, 130, 'player_idle').setScale(6);
    this.skinName = pixelText(this, 89, 222, '', { origin: 0.5, tint: 0xffe080 });

    this.labels = [];
    this.values = [];
    this.swatches = [];
    WARDROBE_ROWS.forEach((slot, i) => {
      const y = this.rowY(i);
      this.labels.push(pixelText(this, 180, y, this.rowName(slot), { origin: [0, 0.5], tint: 0x9a9a9a }));
      makeButton(this, 268, y, 18, 16, '<', () => { this.row = i; this.change(-1); });
      makeButton(this, 462, y, 18, 16, '>', () => { this.row = i; this.change(1); });
      this.values.push(pixelText(this, 365, y, '', { origin: 0.5 }));
      this.swatches.push(slot.startsWith('color_') ? this.add.rectangle(290, y, 10, 10, 0xffffff).setStrokeStyle(1, 0xffffff) : null);
      this.add.zone(365, y, 170, 18).setInteractive().on('pointerdown', () => { this.row = i; this.refresh(); });
    });
    this.cursor = this.add.rectangle(318, 0, 300, 20, 0xffffff, 0.08).setStrokeStyle(1, 0xffcd3a);

    makeButton(this, 220, 252, 100, 18, 'SAVE SKIN', () => this.saveSkin(), { tint: 0x80ff80 });
    this.deleteButton = makeButton(this, 330, 252, 90, 18, 'DELETE', () => this.deleteSkin(), { tint: 0xff8080 });
    makeButton(this, 430, 252, 80, 18, 'DONE', () => this.leave());
    this.hint = pixelText(this, 89, 252, InputMode.ipad ? 'TAP < > TO CHANGE' : 'ARROWS + ESC', { origin: 0.5, tint: 0x8a8a9a });

    const kb = this.input.keyboard;
    kb.on('keydown-UP', () => { this.row = (this.row + WARDROBE_ROWS.length - 1) % WARDROBE_ROWS.length; Sfx.play('select'); this.refresh(); });
    kb.on('keydown-DOWN', () => { this.row = (this.row + 1) % WARDROBE_ROWS.length; Sfx.play('select'); this.refresh(); });
    kb.on('keydown-LEFT', () => this.change(-1));
    kb.on('keydown-RIGHT', () => this.change(1));
    ['ESC', 'ENTER'].forEach(k => kb.on('keydown-' + k, () => this.leave()));

    this.refresh();
    Shaders.apply(this);
    this.cameras.main.fadeIn(300);
  }

  rowY(i) { return 44 + i * 22; }

  rowName(slot) {
    if (slot === 'skin') return 'SKIN';
    if (slot.startsWith('color_')) return SKIN_PARTS.find(([l]) => 'color_' + l === slot)[1];
    return ACCESSORY_SLOT_NAMES[slot];
  }

  // The colour a skin gives a part of the player (its own, or the default).
  color(letter) {
    return SKINS[this.profile.skin].colors[letter] || PAL[letter];
  }

  options(slot) {
    return slot === 'skin' ? skinOrder() : Object.keys(ACCESSORIES[slot]);
  }

  change(d) {
    const slot = WARDROBE_ROWS[this.row];
    const p = this.profile;
    if (slot.startsWith('color_')) {
      // Painting a part starts a custom skin from the one you're wearing.
      const letter = slot.slice(6);
      const colors = {};
      SKIN_PARTS.forEach(([l]) => { colors[l] = this.color(l); });
      const list = skinPalette(letter);
      const i = list.indexOf(colors[letter]);
      colors[letter] = list[(i + d + list.length) % list.length];
      SKINS.custom.colors = colors;
      p.customColors = colors;
      p.skin = 'custom';
    } else if (slot === 'skin') {
      const list = this.options(slot);
      p.skin = list[(list.indexOf(p.skin) + d + list.length) % list.length];
      const saved = SKINS[p.skin].accessories;
      if (saved) Object.assign(p.accessories, saved);
    } else {
      const list = this.options(slot);
      p.accessories[slot] = list[(list.indexOf(p.accessories[slot]) + d + list.length) % list.length];
    }
    Profile.save();
    Sfx.play('select');
    this.refresh();
  }

  saveSkin() {
    if (TextPrompt.el) return;
    TextPrompt.open({
      title: 'NAME YOUR SKIN',
      placeholder: 'MY COOL SKIN',
      maxLength: 14,
      onDone: text => {
        const name = text.toUpperCase().replace(/[^A-Z0-9 !.,:\-+/?%'()]/g, '').trim();
        if (!name) { Sfx.play('error'); return; }
        const p = this.profile;
        const colors = {};
        SKIN_PARTS.forEach(([l]) => { colors[l] = this.color(l); });
        const id = 'my' + Date.now().toString(36);
        const skin = { id, name, colors, accessories: Object.assign({}, p.accessories) };
        p.savedSkins.push(skin);
        SKINS[id] = { name, colors, saved: true, accessories: skin.accessories };
        p.skin = id;
        Profile.save();
        Sfx.play('buy');
        this.flash('SAVED AS ' + name + '!');
        this.refresh();
      },
    });
  }

  deleteSkin() {
    const p = this.profile;
    if (!SKINS[p.skin] || !SKINS[p.skin].saved) { Sfx.play('error'); this.flash('ONLY SAVED SKINS CAN BE DELETED'); return; }
    const name = SKINS[p.skin].name;
    p.savedSkins = p.savedSkins.filter(k => k.id !== p.skin);
    delete SKINS[p.skin];
    p.skin = 'classic';
    Profile.save();
    Sfx.play('select');
    this.flash('DELETED ' + name);
    this.refresh();
  }

  flash(text) {
    const t = pixelText(this, 89, 46, text, { origin: 0.5, tint: 0x80ff80 }).setMaxWidth(140);
    this.tweens.add({ targets: t, alpha: 0, delay: 1200, duration: 300, onComplete: () => t.destroy() });
  }

  refresh() {
    const p = this.profile;
    WARDROBE_ROWS.forEach((slot, i) => {
      let name;
      if (slot === 'skin') name = SKINS[p.skin].name;
      else if (slot.startsWith('color_')) {
        const c = this.color(slot.slice(6));
        name = c;
        this.swatches[i].setFillStyle(parseInt(c.slice(1), 16));
        name = 'COLOUR ' + (SKIN_PALETTE.indexOf(c) + 1 || '-');
      } else name = ACCESSORIES[slot][p.accessories[slot]];
      this.values[i].setText(String(name).toUpperCase()).setTint(i === this.row ? 0xffffff : 0xb0b0b0);
      this.labels[i].setTint(i === this.row ? 0xffcd3a : 0x9a9a9a);
    });
    this.cursor.setY(this.rowY(this.row));
    this.skinName.setText(SKINS[p.skin].name);
    this.deleteButton.setVisible(!!SKINS[p.skin].saved);
    const tex = ensurePlayerTextures(this, p.skin, null);
    this.preview.play(tex + '_run', true);
  }

  leave() {
    if (this.leaving) return;
    this.leaving = true;
    TextPrompt.close();
    Sfx.play('confirm');
    this.scene.start('MenuScene');
  }
}
