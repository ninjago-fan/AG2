// HUD overlay: hearts, armor and pegasus hearts top-left, score/gold/level/time
// top-right, weapon bar and rune powers along the bottom (along the top on an
// iPad, where the bottom has the touch buttons; tap a slot to use it), boss
// health or bonus timer top-center.
class UIScene extends Phaser.Scene {
  constructor() { super('UIScene'); }

  create() {
    const W = this.scale.width;
    this.hearts = [];
    this.shields = [];
    this.pegHearts = [];
    this.slots = [];
    this.runeSlots = [];
    this.last = {};
    this.ipad = InputMode.ipad;

    this.scoreText = pixelText(this, W - 6, 6, '', { origin: [1, 0], tint: 0xffcd3a });
    this.goldText = pixelText(this, W - 6, 17, '', { origin: [1, 0], tint: 0xffe080 });
    this.goldIcon = this.add.image(0, 20, 'coin1');
    this.levelText = pixelText(this, W - 6, 28, '', { origin: [1, 0] });
    this.clockText = pixelText(this, W - 6, 39, '', { origin: [1, 0], tint: 0xb0d0ff });
    this.effectText = pixelText(this, 6, 0, '', { tint: 0x80e0ff });

    this.weaponText = pixelText(this, 4, 0, '');

    // Your own level and the XP bar, under the clock.
    const lvY = this.ipad ? 84 : 53;
    this.lvText = pixelText(this, W - 50, lvY - 4, '', { origin: [1, 0], tint: 0x80ff80 });
    this.add.rectangle(W - 6, lvY, 40, 5, 0x000000).setOrigin(1, 0.5).setStrokeStyle(1, 0x4a4a6a);
    this.xpBar = this.add.rectangle(W - 46, lvY, 1, 3, 0x4fc24a).setOrigin(0, 0.5);

    // The three battle items: on the right edge.
    this.lootSlots = [0, 1, 2].map(i => this.makeLootSlot(i));

    // iPad: the weapon and rune bars scroll (drag them, or their scroll bar).
    this.strips = this.ipad ? {
      weapons: this.makeStrip(4, 226), runes: this.makeStrip(250, 226),
    } : null;

    this.bossName = pixelText(this, W / 2, 4, '', { origin: [0.5, 0], tint: 0xff9090 });
    this.bossBarBg = this.add.rectangle(W / 2, 17, 164, 7, 0x000000).setStrokeStyle(1, 0x5a2a2a);
    this.bossBar = this.add.rectangle(W / 2 - 81, 17, 162, 5, 0xe43b44).setOrigin(0, 0.5);
    this.timerText = pixelText(this, W / 2, 4, '', { origin: [0.5, 0], scale: 2, tint: 0xffe080 });
  }

  get game_() { return this.scene.get('GameScene'); }

  // Row of slots: along the bottom on a computer, under the top HUD on an iPad.
  get barY() { return this.ipad ? 62 : this.scale.height - 11; }

  update() {
    const s = this.registry.get('state');
    if (!s) return;
    const gs = this.game_;
    const time = gs.time.now;
    const last = this.last;
    const armorMax = GameState.armorPoints(s);
    const peg = gs.pegasus;
    const pegHearts = peg && gs.player && gs.player.riding ? peg.hearts : -1;

    if (s.hp !== last.hp || s.maxHp !== last.maxHp || s.armorHp !== last.armorHp || armorMax !== last.armorMax || pegHearts !== last.pegHearts) {
      this.drawHearts(s.hp, s.maxHp, s.armorHp, armorMax, pegHearts);
    }
    if (s.score !== last.score) this.scoreText.setText('SCORE ' + String(s.score).padStart(6, '0'));
    if (s.gold !== last.gold) {
      this.goldText.setText(String(s.gold));
      this.goldIcon.setX(this.scale.width - 12 - this.goldText.width);
    }
    const levelLabel = s.inBonus ? 'BONUS LEVEL' : s.custom ? 'YOUR LEVEL' : (s.hard ? 'HARD ' : '') + (s.sandbox ? 'SANDBOX ' : '') + levelShort(s.level);
    if (levelLabel !== last.levelLabel) this.levelText.setText(levelLabel);
    const clock = 'TIME ' + formatTime(s.time);
    if (clock !== last.clock) this.clockText.setText(clock);

    const weaponsKey = s.owned.join() + '|' + s.weapon + '|' + GameState.weaponLevel(s, s.weapon);
    if (weaponsKey !== last.weaponsKey) this.drawWeapons(s);
    const runesKey = s.runes.join();
    if (runesKey !== last.runesKey) this.drawRunes(s);

    const xpKey = LevelUp.level + '|' + LevelUp.xp;
    if (xpKey !== last.xpKey) {
      last.xpKey = xpKey;
      this.lvText.setText('LV ' + LevelUp.level);
      this.xpBar.width = Math.max(1, 38 * LevelUp.xp / LevelUp.need());
    }
    this.updateLootSlots(gs, time);

    // Rune powers: dimmed with a countdown while recharging.
    this.runeSlots.forEach(p => {
      const left = (gs.powerReady && gs.powerReady[p.rune]) - time;
      const ready = !(left > 0);
      p.icon.setAlpha(ready ? 1 : 0.3);
      p.cd.setText(ready ? '' : String(Math.ceil(left / 1000)));
    });

    // Potions and time stop that are running.
    const effects = [];
    const secs = until => Math.ceil((until - time) / 1000);
    if (gs.player) {
      if (gs.player.shieldUntil > time) effects.push('SHIELD ' + secs(gs.player.shieldUntil));
      if (gs.player.frenzyUntil > time) effects.push('FRENZY ' + secs(gs.player.frenzyUntil));
    }
    if (gs.timeStopUntil > time) effects.push('TIME STOP ' + secs(gs.timeStopUntil));
    if (peg && peg.mode === 'resting') effects.push('RIDE BACK IN ' + secs(peg.returnAt));
    this.effectText.setText(effects.join('  '));

    // Boss health bar.
    const boss = this.registry.get('boss');
    [this.bossName, this.bossBarBg, this.bossBar].forEach(o => o.setVisible(!!boss));
    if (boss) {
      // The names of two bosses get a smaller line so they fit between the hearts and the score.
      this.bossName.setText(boss.name);
      this.bossName.setScale(Math.min(1, 210 / (boss.name.length * 7)));
      this.bossBar.width = 162 * boss.hp / boss.max;
    }

    // Bonus level countdown.
    const showTimer = s.inBonus && gs.bonusEndsAt > 0;
    this.timerText.setVisible(showTimer);
    if (showTimer) {
      const left = Math.max(0, Math.ceil((gs.bonusEndsAt - time) / 1000));
      this.timerText.setText(String(left)).setTint(left <= 10 ? 0xff6060 : 0xffe080);
    }

    Object.assign(last, {
      hp: s.hp, maxHp: s.maxHp, armorHp: s.armorHp, armorMax, pegHearts, score: s.score, gold: s.gold,
      levelLabel, clock, weaponsKey, runesKey,
    });
  }

  drawHearts(hp, maxHp, armorHp, armorMax, pegHearts) {
    const perRow = 12;
    while (this.hearts.length < maxHp) this.hearts.push(this.add.image(0, 0, 'heart_empty').setOrigin(0));
    this.hearts.forEach((img, i) => {
      img.setVisible(i < maxHp);
      img.setPosition(6 + (i % perRow) * 9, 6 + Math.floor(i / perRow) * 8);
      img.setTexture(i < hp ? 'heart_full' : 'heart_empty');
    });
    // Armor shields go on the row under the hearts.
    let y = 6 + Math.ceil(maxHp / perRow) * 8;
    while (this.shields.length < armorMax) this.shields.push(this.add.image(0, 0, 'shield_empty').setOrigin(0));
    this.shields.forEach((img, i) => {
      img.setVisible(i < armorMax);
      img.setPosition(6 + i * 9, y);
      img.setTexture(i < armorHp ? 'shield_full' : 'shield_empty');
    });
    if (armorMax) y += 8;
    // Pegasus hearts (white) while riding.
    while (this.pegHearts.length < Math.max(3, pegHearts)) this.pegHearts.push(this.add.image(0, 0, 'heart_peg').setOrigin(0));
    this.pegHearts.forEach((img, i) => {
      img.setVisible(pegHearts >= 0 && i < this.game_.pegasus.def.hearts);
      img.setPosition(6 + i * 9, y);
      img.setAlpha(i < pegHearts ? 1 : 0.25);
    });
    if (pegHearts >= 0) y += 8;
    this.effectText.setY(y + 1);
    // Flash red when HP drops.
    if (this.last.hp !== undefined && hp < this.last.hp) {
      this.cameras.main.flash(120, 120, 0, 0);
    }
  }

  slot(x, y, current, color, size = 15) {
    return this.add.rectangle(x, y, size, size, current ? 0x3a3020 : 0x000000, 0.6).setStrokeStyle(1, color);
  }

  // ---- battle items
  makeLootSlot(i) {
    const x = this.scale.width - 12, y = (this.ipad ? 102 : 76) + i * 24;
    const box = this.add.rectangle(x, y, 18, 18, 0x000000, 0.5).setStrokeStyle(1, 0x5a5a6a);
    const slot = {
      box, icon: this.add.image(x, y, 'loot_fire').setVisible(false),
      key: this.ipad ? null : pixelText(this, x - 16, y - 3, LOOT_KEYS[i], { origin: [0.5, 0], tint: 0x9a9a9a }),
      cd: pixelText(this, x, y - 3, '', { origin: [0.5, 0] }), id: undefined,
    };
    box.setInteractive(new Phaser.Geom.Rectangle(-4, -3, 26, 24), Phaser.Geom.Rectangle.Contains).on('pointerdown', () => this.game_.useLoot(i));
    return slot;
  }

  updateLootSlots(gs, time) {
    const eq = Profile.get().lootSlots;
    this.lootSlots.forEach((s, i) => {
      if (s.id !== eq[i]) {
        s.id = eq[i];
        const item = s.id === null ? null : lootItem(s.id);
        s.icon.setVisible(!!item);
        s.box.setVisible(!!item);
        if (s.key) s.key.setVisible(!!item);
        if (item) { s.icon.setTexture(item.icon); s.box.setStrokeStyle(1, item.rarity.color); }
      }
      if (s.id === null) { s.cd.setText(''); return; }
      const left = ((gs.lootReady && gs.lootReady[i]) || 0) - time;
      s.icon.setAlpha(left > 0 ? 0.3 : 1);
      s.cd.setText(left > 0 ? String(Math.ceil(left / 1000)) : '');
    });
  }

  // ---- iPad scroll strips: a window onto a long row of slots. Drag the row
  // or the bar under it to scroll; a tap uses the slot you touch.
  makeStrip(x, w) {
    const y = this.barY;
    const st = { x, w, y, scroll: 0, total: 0, drag: null, slots: this.add.container(0, 0) };
    const shape = this.make.graphics({ add: false }).fillRect(x, y - 10, w, 20);
    st.slots.setMask(shape.createGeometryMask());
    st.track = this.add.rectangle(x, y + 13, w, 5, 0x000000, 0.5).setOrigin(0, 0.5).setStrokeStyle(1, 0x5a5a6a);
    st.thumb = this.add.rectangle(x, y + 13, 20, 5, 0xffcd3a, 0.9).setOrigin(0, 0.5);
    st.area = this.add.zone(x, y - 10, w, 20).setOrigin(0).setInteractive();
    st.barArea = this.add.zone(x, y + 10, w, 14).setOrigin(0).setInteractive();
    st.area.on('pointerdown', p => { st.drag = { id: p.id, from: p.x, start: st.scroll, moved: false, bar: false }; });
    st.barArea.on('pointerdown', p => {
      st.drag = { id: p.id, from: p.x, start: st.scroll, moved: true, bar: true };
      if (st.total > w) this.scrollStrip(st, (p.x - x) / w * st.total - w / 2);
      st.drag.start = st.scroll;
    });
    this.input.on('pointermove', p => {
      const d = st.drag;
      if (!d || p.id !== d.id) return;
      const dx = p.x - d.from;
      if (Math.abs(dx) > 5) d.moved = true;
      if (d.moved) this.scrollStrip(st, d.start + (d.bar ? dx * st.total / w : -dx));
    });
    const up = p => {
      const d = st.drag;
      if (!d || p.id !== d.id) return;
      st.drag = null;
      if (d.moved) return;
      const i = Math.floor((p.x - x + st.scroll) / 20);
      if (st.keys && st.keys[i]) st.tap(st.keys[i]);
    };
    this.input.on('pointerup', up);
    this.input.on('pointerupoutside', up);
    return st;
  }

  scrollStrip(st, to) {
    st.scroll = Phaser.Math.Clamp(to, 0, Math.max(0, st.total - st.w));
    st.slots.setX(-st.scroll);
    const more = st.total > st.w;
    st.track.setVisible(more);
    st.thumb.setVisible(more);
    if (more) {
      st.thumb.width = st.w * st.w / st.total;
      st.thumb.setX(st.x + st.scroll / st.total * st.w);
    }
  }

  // Fill a strip and keep slot number `show` in view.
  fillStrip(st, keys, show, tap) {
    st.keys = keys;
    st.tap = tap;
    st.total = keys.length * 20;
    let to = st.scroll;
    if (show >= 0) {
      if (show * 20 < to) to = show * 20;
      if (show * 20 + 20 > to + st.w) to = show * 20 + 20 - st.w;
    }
    this.scrollStrip(st, to);
  }

  // Weapons and runes share one row on a computer, so slots shrink when there are many.
  slotStep(s) { return Math.min(17, Math.floor((this.scale.width - 12) / Math.max(1, s.owned.length + s.runes.length))); }

  // One slot per owned weapon, in bar order, with its hotkey above it.
  drawWeapons(s) {
    const y = this.barY;
    this.slots.forEach(o => o.destroy());
    this.slots = [];
    const letters = {};
    Object.entries(WEAPON_HOTKEYS).forEach(([k, w]) => { letters[w] = k; });
    const list = WEAPON_ORDER.filter(w => s.owned.includes(w));
    const step = this.ipad ? 20 : this.slotStep(s);
    if (this.ipad) this.fillStrip(this.strips.weapons, list, list.indexOf(s.weapon), w => this.game_.selectWeapon(w));
    else if (this.last.runesKey !== undefined) this.drawRunes(s);
    list.forEach((w, i) => {
      const x = (this.ipad ? 14 : 2 + step / 2) + i * step;
      const current = w === s.weapon;
      const box = this.slot(x, y, current, current ? 0xffcd3a : 0x5a5a6a, this.ipad ? 18 : step - 2);
      const icon = this.add.image(x, y, 'w_' + w).setAlpha(current ? 1 : 0.6);
      this.slots.push(box, icon);
      if (this.ipad) {
        this.strips.weapons.slots.add([box, icon]);
      } else {
        this.slots.push(pixelText(this, x, y - 18, letters[w] || '', {
          origin: [0.5, 0], tint: current ? 0xffcd3a : 0x9a9a9a,
        }));
      }
    });
    const level = GameState.weaponLevel(s, s.weapon);
    this.weaponText.setText(WEAPONS[s.weapon].name.toUpperCase() + (level > 0 ? ' +' + level : ''));
    this.weaponText.setY(this.ipad ? y + 17 : y - 31);
  }

  // One slot per rune you own, right to left, with its key above it.
  drawRunes(s) {
    const W = this.scale.width;
    const y = this.barY;
    this.runeSlots.forEach(p => [p.frame, p.icon, p.key, p.cd].forEach(o => o && o.destroy()));
    const owned = RUNE_ORDER.filter(r => s.runes.includes(r));
    const step = this.ipad ? 20 : this.slotStep(s);
    if (this.ipad) this.fillStrip(this.strips.runes, owned, -1, r => this.game_.usePower(r));
    this.runeSlots = owned.map((r, i) => {
      const x = this.ipad ? 260 + i * step : W - 2 - step / 2 - (owned.length - 1 - i) * step;
      const def = RUNES[r];
      const size = this.ipad ? 18 : step - 2;
      const p = {
        rune: r,
        frame: this.add.rectangle(x, y, size, size, 0x000000, 0.5).setStrokeStyle(1, def.color),
        icon: this.add.image(x, y, 'rune_' + r),
        key: this.ipad ? null : pixelText(this, x, y - 18, def.key, { origin: [0.5, 0], tint: def.color }),
        cd: pixelText(this, x, y - 3, '', { origin: [0.5, 0] }),
      };
      if (this.ipad) this.strips.runes.slots.add([p.frame, p.icon, p.cd]);
      return p;
    });
  }
}
