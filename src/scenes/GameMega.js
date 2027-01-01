// GameScene, continued: two-boss fights, hard mode, XP and level-up items,
// the eight newest runes, rune links, what the rides do, banana peels and the
// bosses that hide in the bushes.

Object.assign(GameScene.prototype, {
  // ------------------------------------------------------------ strength

  // The very first level stays easy; everywhere else mobs are 10x stronger.
  isEasyLevel() { return this.levelIndex === 0 && !this.inBonus && !this.state.custom; },

  enemyPower() { return (this.isEasyLevel() ? 1 : ENEMY_POWER.hp) * (this.hard ? HARD_MODE.hp : 1); },
  extraHurt() { return (this.isEasyLevel() ? 0 : ENEMY_POWER.hurt) + (this.hard ? HARD_MODE.hurt : 0); },

  addGold(n) {
    const got = n * (hasReward('money') ? 2 : 1) * (this.hard ? HARD_MODE.gold : 1);
    this.state.gold += got;
    return got;
  },

  // ------------------------------------------------------------ bosses

  livingBosses() { return this.bosses.filter(b => b.active && !b.dying); },

  // ------------------------------------------------------------ XP

  onKill(enemy) {
    if (hasReward('food')) this.sayFood();
    if (this.state.sandbox) return;
    const xp = Math.max(3, Math.round(Math.min(enemy.def.score, 1500) / (enemy.isBoss ? 10 : 3))) * (this.hard ? HARD_MODE.xp : 1);
    LevelUp.gain(xp).forEach((item, i) => this.time.delayedCall(i * 1500, () => this.showLevelUp(item)));
  },

  showLevelUp(item) {
    const pl = this.player, cx = this.scale.width / 2;
    Sfx.play('rune');
    this.fx('gold', pl.x, pl.y, 24);
    this.floatText(pl.x, pl.y - 22, 'LEVEL UP!', 0xffcd3a);
    const box = this.add.rectangle(cx, 92, 280, 34, 0x0b0b14, 0.85).setStrokeStyle(1, item.rarity.color);
    const icon = this.add.image(cx - 124, 92, item.icon).setScale(1.5);
    const parts = [box, icon,
      pixelText(this, cx - 108, 79, `LEVEL ${LevelUp.level}! ${item.rarity.name}:`, { tint: item.rarity.color }),
      pixelText(this, cx - 108, 91, item.name, {})];
    const more = pixelText(this, cx - 108, 101, 'IN YOUR BACKPACK', { tint: 0x8a8a9a });
    parts.push(more);
    parts.forEach(o => o.setScrollFactor(0).setDepth(101));
    this.tweens.add({ targets: parts, alpha: 0, delay: 2600, duration: 400, onComplete: () => parts.forEach(o => o.destroy()) });
  },

  sayFood() {
    if (this.time.now < (this.foodAt || 0)) return;
    this.foodAt = this.time.now + 700;
    const pl = this.player;
    const t = pixelText(this, pl.x, pl.y - 26, 'I LIKE FOOD', { origin: 0.5, tint: 0x1a1c2c }).setDepth(31);
    const bubble = this.add.rectangle(pl.x, pl.y - 26, t.width + 8, 13, 0xffffff).setStrokeStyle(1, 0x1a1c2c).setDepth(30);
    const follow = this.time.addEvent({ delay: 16, loop: true, callback: () => { t.setPosition(pl.x, pl.y - 26); bubble.setPosition(pl.x, pl.y - 26); } });
    this.time.delayedCall(900, () => { follow.remove(); t.destroy(); bubble.destroy(); });
  },

  // ------------------------------------------------------------ battle items

  targets(range = Infinity) {
    const pl = this.player, view = this.cameras.main.worldView;
    const d = e => Phaser.Math.Distance.Between(pl.x, pl.y, e.x, e.y);
    return this.enemies.getChildren().filter(e => e.active && !e.dying && !e.caught && !e.disguised
      && !(e.isBoss && (!e.awake || e.untouchable)) && view.contains(e.x, e.y) && d(e) < range).sort((a, b) => d(a) - d(b));
  },

  hitAll(list, damage, fx, force = 80) {
    list.forEach(e => {
      if (!e.active || e.dying) return;
      this.fx(fx, e.x, e.y, 10);
      e.hurt(damage, e.x < this.player.x ? -1 : 1, force);
    });
  },

  useLoot(slot) {
    const id = Profile.get().lootSlots[slot];
    if (id === null || id === undefined || this.dead || this.completing) return;
    const time = this.time.now;
    if (time < this.lootReady[slot]) { Sfx.play('error'); return; }
    const item = lootItem(id), pl = this.player, v = item.value;
    this.lootReady[slot] = time + item.cooldown;
    this.floatText(pl.x, pl.y - 18, item.name, item.rarity.color);
    Sfx.play('item');
    const power = GameState.bonuses(this.state).power;
    switch (item.kind) {
      case 'fire':
      case 'whistle': {
        const fire = item.kind === 'fire', n = fire ? 3 : 4;
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.5;
          new Projectile(this, pl.x, pl.y - 6, {
            group: this.playerProjectiles, texture: fire ? 'fireball' : 'ghost', dir: Math.cos(a) < 0 ? -1 : 1,
            vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, homing: true, ghost: true, trail: fire ? 'fire' : 'ghost',
            damage: v + power, knockback: 120, lifetime: 3600,
          });
        }
        Sfx.play(fire ? 'fire' : 'ghost');
        break;
      }
      case 'bomb': this.explode(pl.x, pl.body.center.y, 90, v + power, 280); break;
      case 'heal': this.healPlayer(v); break;
      case 'bubble': pl.shieldUntil = Math.max(pl.shieldUntil, time + v * 1000); Sfx.play('shield'); break;
      case 'snow':
        this.targets().forEach(e => { e.immobilize(v * 1000, 'ice'); this.fx('ice', e.x, e.y, 8); });
        this.cameras.main.flash(200, 200, 240, 255);
        Sfx.play('freeze');
        break;
      case 'drum': {
        const g = this.add.graphics().setDepth(18);
        const top = this.cameras.main.scrollY;
        this.targets().forEach(e => this.drawBolt(g, { x: e.x, y: top }, { x: e.x, y: e.y }));
        this.hitAll(this.targets(), v + power, 'zap');
        this.tweens.add({ targets: g, alpha: 0, duration: 350, onComplete: () => g.destroy() });
        this.cameras.main.flash(90, 255, 255, 200);
        Sfx.play('zap');
        break;
      }
      case 'pepper': pl.frenzyUntil = Math.max(pl.frenzyUntil, time + v * 1000); this.fx('fire', pl.x, pl.y, 16); break;
      case 'watch': this.stopTime(v * 1000); break;
      case 'star':
        this.targets().slice(0, 5).forEach((e, i) => this.time.delayedCall(i * 130, () => {
          const star = this.add.image(e.x, this.cameras.main.scrollY - 10, 'star_shot').setScale(3).setDepth(18);
          this.tweens.add({
            targets: star, x: e.x, y: e.y, angle: 360, duration: 260,
            onComplete: () => { this.fx('gold', star.x, star.y, 14); this.hitAll([e], v + power, 'gold', 160); Sfx.play('slam'); star.destroy(); },
          });
        }));
        break;
    }
  },

  healPlayer(n) {
    const s = this.state, pl = this.player;
    s.hp = Math.min(s.maxHp, s.hp + n);
    Sfx.play('heal');
    this.fx('gold', pl.x, pl.y, 14);
    this.floatText(pl.x, pl.y - 8, '+' + n + ' HP', 0x80ff80);
  },

  updateLoot(time) {
    for (let i = 0; i < LOOT_SLOTS; i++) if (this.controls.pressed('loot' + i)) this.useLoot(i);
    // LIFE rune: a heart every second.
    if (this.regenUntil > time && time > this.regenAt) {
      this.regenAt = time + 1000;
      if (this.state.hp < this.state.maxHp) { this.state.hp++; this.fx('gold', this.player.x, this.player.y - 6, 4); }
    }
    this.updateGiant(time);
    this.updateConfused(time);
  },

  // A movement the player linked to a rune (SETTINGS). Quiet when it can't.
  linkedRune(move) {
    const r = Profile.get().runeLinks[move];
    if (!r || this.dead || this.completing || !this.state.runes.includes(r) || this.time.now < this.powerReady[r]) return;
    this.usePower(r);
  },

  // ------------------------------------------------------------ newest runes

  castNewRune(rune, def, time) {
    const pl = this.player, power = GameState.bonuses(this.state).power;
    if (rune === 'life') {
      this.healPlayer(def.heal);
      this.regenUntil = time + def.duration;
      this.regenAt = time + 1000;
    } else if (rune === 'death') {
      Sfx.play('voidHit');
      this.cameras.main.flash(200, 90, 0, 30);
      this.targets(def.range).slice(0, 3).forEach(e => {
        const scythe = this.add.image(e.x, e.y, 'scythe_wave').setScale(2).setTint(0xff4060).setDepth(19);
        this.tweens.add({ targets: scythe, angle: 360, alpha: 0, duration: 350, onComplete: () => scythe.destroy() });
        this.hitAll([e], Math.max(4, Math.ceil(e.isBoss ? e.maxHp * def.bossPart : e.hp * def.part)), 'shadow');
      });
    } else if (rune === 'nature') {
      Sfx.play('quake');
      this.targets(def.range).slice(0, 8).forEach((e, i) => this.time.delayedCall(i * 60, () => {
        if (!e.active || e.dying) return;
        const vine = this.add.image(e.x, e.y + 10, 'root').setTint(0x8ae04a).setDepth(7).setScale(1.3);
        this.tweens.add({ targets: vine, y: e.y, duration: 120, hold: 700, yoyo: true, onComplete: () => vine.destroy() });
        this.hitAll([e], def.damage + power, 'goo', 0);
        if (e.active && !e.dying) e.immobilize(def.hold, 'stun');
      }));
    } else if (rune === 'fire') {
      Sfx.play('fire');
      for (let i = 0; i < def.balls; i++) {
        const a = i / def.balls * Math.PI * 2;
        const ball = new Projectile(this, pl.x, pl.body.center.y, {
          group: this.playerProjectiles, texture: 'fireball', dir: Math.cos(a) < 0 ? -1 : 1, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210,
          pierce: true, ghost: true, trail: 'fire', damage: def.damage + power, knockback: 120, lifetime: 800,
        });
        ball.burn = def.burn + power;
      }
    } else if (rune === 'mind') {
      Sfx.play('glitch');
      this.cameras.main.flash(200, 255, 90, 216);
      this.confusedUntil = time + def.duration;
      this.confuseHit = def.damage + power;
      this.nextConfuse = time + 300;
    } else if (rune === 'metal') {
      Sfx.play('armor');
      this.state.armorHp = Math.max(this.state.armorHp, Math.min(GameState.armorPoints(this.state) + def.armor, this.state.armorHp + def.armor));
      for (let i = 0; i < def.blades; i++) {
        const a = i / def.blades * Math.PI * 2;
        new Projectile(this, pl.x, pl.body.center.y, {
          group: this.playerProjectiles, texture: 'shuriken', dir: 1, vx: Math.cos(a) * 250, vy: Math.sin(a) * 250,
          spin: 900, pierce: true, ghost: true, damage: def.damage + power, knockback: 140, lifetime: 700,
        });
      }
    } else if (rune === 'energy') {
      Sfx.play('zap');
      this.fx('zap', pl.x, pl.y, 24);
      pl.frenzyUntil = Math.max(pl.frenzyUntil, time + def.duration);
      RUNE_ORDER.forEach(r => { if (r !== 'energy') this.powerReady[r] -= 8000; });
    } else if (rune === 'form') {
      Sfx.play('bossRoar');
      this.giantUntil = time + def.duration;
      this.giantHit = def.damage + power;
      pl.stoneUntil = Math.max(pl.stoneUntil, time + def.duration);
    }
  },

  // FORM rune: a giant picture of you follows you around and squashes mobs.
  // (Only the picture grows, so you still fit everywhere.)
  updateGiant(time) {
    const pl = this.player, on = time < this.giantUntil && !this.dead;
    if (!on) {
      if (this.giant) { this.giant.destroy(); this.giant = null; pl.setVisible(true); this.fx('amethyst', pl.x, pl.y, 16); }
      return;
    }
    if (!this.giant) this.giant = this.add.image(pl.x, pl.y, pl.texture.key).setOrigin(0.5, 1).setDepth(10);
    pl.setVisible(false);
    const left = this.giantUntil - time;
    this.giant.setTexture(pl.texture.key).setFlipX(pl.flipX).setPosition(pl.x, pl.body.bottom + 1)
      .setScale(2.6).setTint(left < 1200 && Math.floor(time / 100) % 2 ? 0xffffff : 0x9af0d8);
    const box = new Phaser.Geom.Rectangle(pl.x - 18, pl.body.bottom - 44, 36, 46);
    this.enemies.getChildren().slice().forEach(e => {
      if (!e.active || e.dying || e.caught || (e.isBoss && !e.awake) || time < (e.squashAt || 0)) return;
      const b = e.body;
      if (!Phaser.Geom.Intersects.RectangleToRectangle(box, new Phaser.Geom.Rectangle(b.x, b.y, b.width, b.height))) return;
      e.squashAt = time + 450;
      e.hurt(this.giantHit, e.x < pl.x ? -1 : 1, 240);
      this.cameras.main.shake(80, 0.006);
    });
  },

  // MIND rune: every mob on screen keeps bonking its neighbour.
  updateConfused(time) {
    if (time > this.confusedUntil || time < this.nextConfuse) return;
    this.nextConfuse = time + 700;
    const list = this.targets();
    list.forEach((e, i) => {
      if (!e.active || e.dying) return;
      const other = list[(i + 1) % list.length];
      if (!e.isBoss) e.immobilize(600, 'stun');
      if (other !== e && other.active && !other.dying) this.hitAll([other], this.confuseHit, 'glitch', 30);
      else this.hitAll([e], this.confuseHit, 'glitch', 30);   // alone: it bonks itself
    });
  },

  // ------------------------------------------------------------ banana gun

  // A peel on the ground: the first few mobs that step on it slip and fall.
  dropPeel(x, y, damage) {
    const top = this.groundTop(x);
    if (top >= this.worldH || this.peels.length > 11) return;
    const peel = this.add.image(x, Math.min(y, top - 3), 'p_banana').setDepth(4).setAngle(180);
    this.tweens.add({ targets: peel, y: top - 3, duration: 180 });
    this.peels.push({ img: peel, until: this.time.now + WEAPONS.bananaGun.peelTime, damage, left: 2, hit: new Set() });
  },

  updatePeels(time) {
    this.peels = this.peels.filter(p => {
      if (time > p.until || p.left <= 0) { p.img.destroy(); return false; }
      this.enemies.getChildren().slice().forEach(e => {
        if (!e.active || e.dying || e.caught || e.isBoss || p.hit.has(e) || p.left <= 0) return;
        const b = e.body;
        if (Math.abs(b.center.x - p.img.x) > b.width / 2 + 5 || Math.abs(b.bottom - p.img.y) > 10) return;
        p.hit.add(e);
        p.left--;
        this.floatText(e.x, e.y - 14, 'SLIP!', 0xffe04a);
        Sfx.play('bounce');
        e.immobilize(WEAPONS.bananaGun.slipTime, 'stun');
        e.lastHitBy = 'bananaGun';
        e.hurt(p.damage, 0, 60);
      });
      return true;
    });
  },

  // ------------------------------------------------------------ rides

  ridePower(ride, time) {
    const pl = this.player, d = ride.def, power = GameState.bonuses(this.state).power;
    if (!d.power || time < ride.nextPower) return;
    if (d.power === 'roll') {
      const box = new Phaser.Geom.Rectangle(pl.x - 13, pl.body.bottom - 20, 26, 22);
      const hit = this.enemies.getChildren().slice().filter(e => e.active && !e.dying && !e.caught && !(e.isBoss && !e.awake)
        && Phaser.Geom.Intersects.RectangleToRectangle(box, new Phaser.Geom.Rectangle(e.body.x, e.body.y, e.body.width, e.body.height)));
      if (!hit.length) return;
      ride.nextPower = time + d.every;
      this.hitAll(hit, d.damage + power, 'rock', 260);
      Sfx.play('slam');
      return;
    }
    const list = this.targets(210);
    if (!list.length) return;
    ride.nextPower = time + d.every;
    if (d.power === 'zap') {
      const g = this.add.graphics().setDepth(18);
      list.slice(0, 2).forEach(e => { this.drawBolt(g, { x: pl.x, y: pl.body.bottom - 6 }, { x: e.x, y: e.y }); });
      this.hitAll(list.slice(0, 2), d.damage + power, 'zap');
      this.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() });
      Sfx.play('zap');
      return;
    }
    const e = list[0], x = pl.x + pl.facing * 12, y = pl.body.bottom - 12;
    const a = Math.atan2(e.y - y, e.x - x), fire = d.power === 'fire';
    new Projectile(this, x, y, {
      group: this.playerProjectiles, texture: fire ? 'fireball' : 'p_banana', dir: Math.cos(a) < 0 ? -1 : 1,
      vx: Math.cos(a) * 250, vy: Math.sin(a) * 250, spin: fire ? 0 : 700, trail: fire ? 'fire' : null, homing: e,
      damage: d.damage + power, knockback: 110, lifetime: 1400,
    });
    Sfx.play(fire ? 'fire' : 'pop');
  },

  // ------------------------------------------------------------ hiding bosses

  // The final boss of the story sneaks along with you: now and then a bush
  // rustles and the top of a shadowy head comes up behind it. No words, no
  // sound, and it ducks away again at once.
  peek(boss) {
    const cam = this.cameras.main;
    let x = cam.scrollX + cam.width - 60 - Math.random() * 90;
    const flat = px => this.groundTop(px) < this.worldH && this.groundTop(px - 20) === this.groundTop(px) && this.groundTop(px + 20) === this.groundTop(px);
    for (let i = 0; i < 12 && !flat(x); i++) x += 16;
    if (!flat(x) || x > this.worldW - 40) return;
    const top = this.groundTop(x);
    const bush = this.add.image(x, top + 1, 'bush').setOrigin(0.5, 1).setScale(1.4).setDepth(-4);
    const face = this.add.image(x, top + 4, bossFace(boss)).setOrigin(0.5, 0).setDepth(-5).setFlipX(true).setTint(0x3a3a4a);
    const scale = Math.min(1, 34 / face.height, 40 / face.width);
    face.setScale(scale);
    // Hidden: the whole head is under the bush's top edge. Peeking: 9 pixels show.
    const hidden = top - bush.displayHeight + 6, out = top - bush.displayHeight - 7;
    face.setY(hidden).setCrop(0, 0, face.width, Math.min(face.height, 26 / scale));
    this.tweens.add({ targets: bush, scaleX: 1.5, duration: 90, yoyo: true, repeat: 2 });
    this.tweens.add({
      targets: face, y: out, delay: 400, duration: 350, hold: 900, yoyo: true, ease: 'Sine.inOut',
      onComplete: () => { face.destroy(); this.tweens.add({ targets: bush, scaleX: 1.5, duration: 90, yoyo: true }); },
    });
  },
});
