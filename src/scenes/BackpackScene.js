// BACKPACK (main menu or map): your level, your battle items and which three
// you carry. Pick an item, then a slot (1-3) to put it in.
class BackpackScene extends Phaser.Scene {
  constructor() { super('BackpackScene'); }

  create(data) {
    const W = this.scale.width, H = this.scale.height;
    this.back = (data && data.back) || (this.registry.get('state') ? 'MapScene' : 'MenuScene');
    this.profile = Profile.get();
    this.leaving = false;
    this.filter = -1;     // -1: every rarity
    this.index = 0;
    this.top = 0;
    this.things = [];
    Music.forScene(this, SONGS.menu);
    this.add.image(0, 0, 'sky_10').setOrigin(0).setDisplaySize(W, H);
    this.add.tileSprite(0, 0, W, H, 'bg_far_10').setOrigin(0);
    this.add.rectangle(0, 0, W, H, 0x000000, 0.5).setOrigin(0);
    pixelText(this, 12, 8, 'BACKPACK', { scale: 2, tint: 0xffcd3a });
    const p = this.profile, need = LevelUp.need();
    pixelText(this, 150, 8, `LEVEL ${p.heroLevel}   +${LevelUp.power()} POWER`, { tint: 0x80ff80 });
    pixelText(this, 150, 20, `XP ${p.heroXp}/${need}`, { tint: 0xcccccc });
    this.add.rectangle(240, 23, 120, 6, 0x000000).setOrigin(0, 0.5).setStrokeStyle(1, 0x4a4a6a);
    this.add.rectangle(241, 23, Math.max(1, 118 * p.heroXp / need), 4, 0x4fc24a).setOrigin(0, 0.5);
    pixelText(this, 468, 8, `${p.bag.length}/${LOOT_COUNT} FOUND`, { origin: [1, 0], tint: 0xffe080 });

    // Left: the list.
    this.add.rectangle(10, 52, 270, 156, 0x10101c, 0.88).setOrigin(0).setStrokeStyle(1, 0x4a4a6a);
    this.filterButton = makeButton(this, 145, 42, 180, 15, '', () => this.cycle(1));
    makeButton(this, 36, 42, 20, 15, '<', () => this.cycle(-1));
    makeButton(this, 254, 42, 20, 15, '>', () => this.cycle(1));
    this.high = this.add.rectangle(12, 0, 250, 15, 0x3a3a6a).setOrigin(0, 0.5);
    for (let k = 0; k < 10; k++) {
      this.add.zone(137, this.rowY(k), 250, 15).setInteractive().on('pointerdown', () => { if (this.top + k < this.list.length) { Sfx.unlock(); this.index = this.top + k; Sfx.play('select'); this.refresh(); } });
    }
    makeButton(this, 271, 66, 16, 24, '^', () => this.move(-5));
    makeButton(this, 271, 194, 16, 24, 'V', () => this.move(5));
    this.input.on('wheel', (pt, o, dx, dy) => this.move(dy > 0 ? 1 : -1));

    // Right: the three slots and the chances for the next level up.
    pixelText(this, 290, 36, 'IN BATTLE (TAP TO SWAP IN):', { tint: 0x9a9a9a });
    this.slots = [0, 1, 2].map(i => {
      const y = 58 + i * 23;
      const b = makeButton(this, 380, y, 180, 20, '', () => this.put(i));
      b.text.setVisible(false);
      return { b, y };
    });
    pixelText(this, 290, 126, 'CHANCES AT YOUR NEXT LEVEL:', { tint: 0x9a9a9a });
    LevelUp.chances(Math.min(LevelUp.MAX, p.heroLevel + 1)).forEach((c, i) => {
      const y = 138 + i * 9;
      pixelText(this, 290, y, RARITIES[i].name, { tint: RARITIES[i].color });
      pixelText(this, 470, y, (c * 100).toFixed(c < 0.01 ? 2 : 1) + '%', { origin: [1, 0], tint: 0xffffff });
    });
    this.desc = pixelText(this, 12, 214, '', { tint: 0xffffff }).setMaxWidth(456);
    makeButton(this, 430, 254, 80, 16, 'BACK', () => this.leave());
    pixelText(this, 12, 250, InputMode.ipad ? 'TAP AN ITEM, THEN A SLOT' : 'UP/DOWN PICK  1 2 3 CARRY IT  LEFT/RIGHT RARITY  ESC BACK', { tint: 0x8a8a9a }).setScale(0.85);

    const kb = this.input.keyboard;
    kb.on('keydown-UP', () => this.move(-1));
    kb.on('keydown-DOWN', () => this.move(1));
    kb.on('keydown-LEFT', () => this.cycle(-1));
    kb.on('keydown-RIGHT', () => this.cycle(1));
    ['ONE', 'TWO', 'THREE'].forEach((k, i) => kb.on('keydown-' + k, () => this.put(i)));
    kb.on('keydown-ESC', () => this.leave());
    this.refresh();
    Shaders.apply(this);
    this.cameras.main.fadeIn(250);
  }

  rowY(k) { return 61 + k * 15; }

  cycle(d) {
    this.filter = (this.filter + 1 + d + 9) % 9 - 1;
    this.index = this.top = 0;
    Sfx.play('select');
    this.refresh();
  }

  move(d) {
    if (!this.list.length) return;
    this.index = Phaser.Math.Clamp(this.index + d, 0, this.list.length - 1);
    Sfx.play('select');
    this.refresh();
  }

  put(slot) {
    const id = this.list[this.index];
    if (id === undefined) { Sfx.play('error'); return; }
    LevelUp.equip(slot, id);
    Sfx.play('buy');
    this.refresh();
  }

  refresh() {
    const p = this.profile;
    // Best first.
    this.list = p.bag.filter(id => this.filter < 0 || Math.floor(id / 100) === this.filter).sort((a, b) => Math.floor(b / 100) - Math.floor(a / 100) || a % 10 - b % 10 || b - a);
    this.index = Phaser.Math.Clamp(this.index, 0, Math.max(0, this.list.length - 1));
    if (this.index < this.top) this.top = this.index;
    if (this.index > this.top + 9) this.top = this.index - 9;
    this.top = Phaser.Math.Clamp(this.top, 0, Math.max(0, this.list.length - 10));
    const r = RARITIES[this.filter];
    this.filterButton.setLabel(r ? `${r.name} ${this.list.length}/100` : 'ALL RARITIES');
    this.filterButton.text.setTint(r ? r.color : 0xffffff);
    this.things.forEach(o => o.destroy());
    this.things = [];
    this.list.slice(this.top, this.top + 10).forEach((id, k) => {
      const item = lootItem(id), y = this.rowY(k), on = p.lootSlots.indexOf(id);
      this.things.push(this.add.image(22, y, item.icon), pixelText(this, 34, y, item.name, { origin: [0, 0.5], tint: item.rarity.color }));
      if (on >= 0) this.things.push(pixelText(this, 258, y, 'SLOT ' + (on + 1), { origin: [1, 0.5], tint: 0xffffff }));
    });
    this.high.setVisible(!!this.list.length).setY(this.rowY(this.index - this.top));
    this.slots.forEach((s, i) => {
      const id = p.lootSlots[i], item = id === null ? null : lootItem(id);
      this.things.push(pixelText(this, 296, s.y, String(i + 1), { origin: [0, 0.5], tint: 0xffcd3a }));
      if (!item) { this.things.push(pixelText(this, 326, s.y, 'EMPTY', { origin: [0, 0.5], tint: 0x6a6a7a })); return; }
      this.things.push(this.add.image(314, s.y, item.icon),
        pixelText(this, 326, s.y, item.name, { origin: [0, 0.5], tint: item.rarity.color }).setScale(Math.min(1, 140 / (item.name.length * 7))));
    });
    const cur = this.list[this.index] === undefined ? null : lootItem(this.list[this.index]);
    this.desc.setText(cur ? `${cur.rarity.name}: ${cur.desc} READY AGAIN AFTER ${Math.round(cur.cooldown / 1000)} SECONDS.`
      : p.bag.length ? 'NOTHING OF THIS RARITY YET.' : 'EMPTY! DEFEAT MOBS TO LEVEL UP. EVERY LEVEL GIVES YOU A BATTLE ITEM.');
  }

  leave() {
    if (this.leaving) return;
    this.leaving = true;
    Sfx.play('confirm');
    this.scene.start(this.back);
  }
}
