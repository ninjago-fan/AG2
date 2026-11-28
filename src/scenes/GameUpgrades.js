// GameScene, continued: the FORGE upgrade effects (area of effect, afterburn
// and each weapon's special), the end of a level, the final bosses peeking
// out, boss callouts, darkness and sandbox mode.

// "LEVEL 3" inside its story.
function levelLabel(i) {
  const st = storyOf(i);
  return 'LEVEL ' + (i - st.first + 1);
}

// "SPIRITS 3/10" for the HUD.
function levelShort(i) {
  const st = storyOf(i);
  return st.key.toUpperCase() + ' ' + (i - st.first + 1) + '/' + st.count;
}

Object.assign(GameScene.prototype, {
  wup(key, track) { return GameState.wup(this.state, key, track); },

  // Called for every hit a weapon lands. splash: the hit came from a splash
  // or an explosion (no more splashing or specials from it).
  onWeaponHit(e, key, damage, dir, splash) {
    if (!key || !WEAPONS[key]) return;
    const burn = this.wup(key, 'burn');
    if (burn && e.active && !e.dying) e.ignite(burn * 2);
    if (splash) return;
    const aoe = this.wup(key, 'aoe');
    if (aoe && WEAPONS[key].style !== 'melee') this.splash(e, key, damage, aoe);
    const sp = this.wup(key, 'special');
    if (!sp) return;
    const time = this.time.now;
    if (key === 'axe') this.crackle(e, damage, sp);
    else if (key === 'iceWand') this.blizzard(e, sp);
    else if (key === 'whip' && e.active && !e.dying) {
      e.immobilize(350 * sp, 'stun');
      this.fx('zap', e.x, e.y, 8);
      if (!e.isBoss) this.cameras.main.flash(60, 220, 240, 255);
    } else if (key === 'claws') {
      this.player.frenzyUntil = Math.max(this.player.frenzyUntil, time + 250 + 250 * sp);
    }
  },

  // AREA OF EFFECT: half damage to every other mob near the one you hit.
  splash(target, key, damage, level) {
    const r = FORGE.aoeRadius(level);
    const ring = this.add.circle(target.x, target.y, 3, 0xffcd3a, 0.35).setDepth(19);
    this.tweens.add({ targets: ring, scale: r / 3, alpha: 0, duration: 200, onComplete: () => ring.destroy() });
    this.enemies.getChildren().slice().forEach(e => {
      if (e === target || !e.active || e.dying || e.caught || e.disguised || (e.isBoss && !e.awake)) return;
      if (Phaser.Math.Distance.Between(target.x, target.y, e.x, e.y) > r + e.body.width / 2) return;
      e.lastHitBy = key;
      e.hurt(Math.max(1, Math.ceil(damage / 2)), e.x < target.x ? -1 : 1, 60);
      this.onWeaponHit(e, key, damage, 0, true);
    });
  },

  // Battle axe CRACKLE: sparks jump from the mob you hit to the closest others.
  crackle(from, damage, level) {
    const g = this.add.graphics().setDepth(18);
    let cur = from;
    const hit = new Set([from]);
    for (let i = 0; i < level; i++) {
      let best = null, bestD = 90;
      this.enemies.getChildren().forEach(e => {
        if (hit.has(e) || !e.active || e.dying || e.disguised || (e.isBoss && !e.awake)) return;
        const d = Phaser.Math.Distance.Between(cur.x, cur.y, e.x, e.y);
        if (d < bestD) { best = e; bestD = d; }
      });
      if (!best) break;
      hit.add(best);
      this.drawBolt(g, { x: cur.x, y: cur.y }, { x: best.x, y: best.y });
      best.hurt(Math.max(1, Math.ceil(damage / 2)), best.x < cur.x ? -1 : 1, 40);
      this.onWeaponHit(best, 'axe', damage, 0, true);
      cur = best;
    }
    if (hit.size > 1) Sfx.play('zap');
    this.tweens.add({ targets: g, alpha: 0, duration: 220, onComplete: () => g.destroy() });
  },

  // Ice wand BLIZZARD: freeze every mob around the one you hit.
  blizzard(from, level) {
    const r = 20 + level * 12;
    this.fx('ice', from.x, from.y, 10 + level * 3);
    this.enemies.getChildren().slice().forEach(e => {
      if (e === from || !e.active || e.dying || (e.isBoss && !e.awake)) return;
      if (Phaser.Math.Distance.Between(from.x, from.y, e.x, e.y) > r) return;
      e.immobilize(WEAPONS.iceWand.freeze, 'ice');
      this.fx('ice', e.x, e.y, 6);
    });
  },

  // Extra things a melee swing does: the sword's OVERHANG wave, the whip's crack.
  meleeExtras(weapon, damage) {
    const pl = this.player;
    const f = pl.facing;
    const y = pl.riding ? pl.body.top + 8 : pl.body.center.y;
    const sp = this.wup(weapon.key, 'special');
    if (weapon.key === 'sword' && sp) {
      new Projectile(this, pl.x + f * 14, y, {
        group: this.playerProjectiles, texture: 'sword_wave', dir: f, speed: 240, pierce: true,
        damage: Math.max(1, Math.ceil(damage * (0.4 + 0.12 * sp))), knockback: 80, lifetime: 160 + sp * 110,
        weaponKey: 'sword', trail: 'ice',
      }).setFlipX(f < 0);
    }
    if (weapon.whip) {
      const g = this.add.graphics().setDepth(11);
      const reach = weapon.reach * (1 + 0.15 * this.wup('whip', 'aoe'));
      this.drawBolt(g, { x: pl.x + f * 4, y }, { x: pl.x + f * reach, y: y + 2 });
      this.tweens.add({ targets: g, alpha: 0, duration: 160, onComplete: () => g.destroy() });
    }
  },

  // Dagger DASH ATTACK: dashing cuts every mob you pass through.
  updateDashAttack() {
    const pl = this.player;
    const lv = this.state.weapon === 'dagger' ? this.wup('dagger', 'special') : 0;
    if (!lv || !pl.dashing) { this.dashHits = null; return; }
    if (!this.dashHits) this.dashHits = new Set();
    const pb = pl.body;
    const box = new Phaser.Geom.Rectangle(pb.x - 4, pb.y - 2, pb.width + 8, pb.height + 4);
    this.enemies.getChildren().slice().forEach(e => {
      if (this.dashHits.has(e) || !e.active || e.dying || e.caught || (e.isBoss && !e.awake)) return;
      const eb = e.body;
      if (!Phaser.Geom.Intersects.RectangleToRectangle(box, new Phaser.Geom.Rectangle(eb.x, eb.y, eb.width, eb.height))) return;
      this.dashHits.add(e);
      const dmg = WEAPONS.dagger.damage + GameState.bonuses(this.state).power + this.wup('dagger', 'dmg') + lv * 2;
      e.lastHitBy = 'dagger';
      e.hurt(dmg, pl.facing, 120);
      this.onWeaponHit(e, 'dagger', dmg, pl.facing);
      this.fx('spark', e.x, e.y, 8);
      Sfx.play('swingFast');
    });
  },

  // Extra shots from the ranged weapons' specials.
  fireExtras(weapon, damage) {
    const key = weapon.key;
    const sp = this.wup(key, 'special');
    const pl = this.player;
    const f = pl.facing;
    const x = pl.x + f * 8;
    const y = (pl.riding ? pl.body.top + 8 : pl.body.center.y) + 1;
    const target = this.nearestEnemy(x, y, 300);
    const baseA = target ? Math.atan2(target.body.center.y - y, target.x - x) : (f > 0 ? 0 : Math.PI);
    if (key === 'earthWand' && sp) {
      // CRACK: the ground splits under the closest mobs anywhere on screen.
      const view = this.cameras.main.worldView;
      this.enemies.getChildren().filter(e => e.active && !e.dying && !e.disguised && !(e.isBoss && !e.awake) && view.contains(e.x, e.y))
        .sort((a, b) => Math.abs(a.x - pl.x) - Math.abs(b.x - pl.x)).slice(0, sp).forEach((e, i) => {
          this.time.delayedCall(150 + i * 90, () => {
            if (!e.active || e.dying) return;
            const top = this.groundTop(e.x);
            const spike = this.add.image(e.x, top + 4, 'root').setDepth(6).setTint(0xb08a5a);
            this.tweens.add({ targets: spike, y: top - 9, duration: 110, yoyo: true, hold: 200, onComplete: () => spike.destroy() });
            this.fx('rock', e.x, top, 8);
            e.lastHitBy = 'earthWand';
            e.hurt(3 + sp + GameState.bonuses(this.state).power, 0, 60);
            this.onWeaponHit(e, 'earthWand', 3, 0, true);
          });
        });
      return;
    }
    if (!sp) return;
    if (key === 'bow') {
      for (let i = 1; i <= sp; i++) {
        const a = baseA + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.13;
        new Projectile(this, x, y, {
          group: this.playerProjectiles, texture: 'arrow', dir: Math.cos(a) < 0 ? -1 : 1,
          vx: Math.cos(a) * weapon.speed, vy: Math.sin(a) * weapon.speed, rotate: true,
          damage, knockback: weapon.knockback, lifetime: weapon.lifetime, weaponKey: key,
        });
      }
    } else if (key === 'fireWand' && sp >= 3) {
      [-0.15, 0.15].slice(0, sp >= 5 ? 2 : 1).forEach(off => {
        const a = baseA + off;
        new Projectile(this, x, y, {
          group: this.playerProjectiles, texture: 'fireball', dir: Math.cos(a) < 0 ? -1 : 1,
          vx: Math.cos(a) * weapon.speed, vy: Math.sin(a) * weapon.speed, trail: true,
          damage: Math.max(1, damage - 1), knockback: weapon.knockback, lifetime: weapon.lifetime, weaponKey: key,
        });
      });
    } else if (key === 'throwingAxe') {
      for (let i = 1; i <= sp; i++) {
        const vx = f * (weapon.speed * (0.6 + i * 0.25));
        new Projectile(this, x, y, {
          group: this.playerProjectiles, texture: weapon.projectile, dir: f, vx, vy: weapon.lift - i * 30,
          gravity: weapon.gravity, spin: f * 900, pierce: true, damage, knockback: weapon.knockback,
          lifetime: weapon.lifetime, weaponKey: key,
        });
      }
    } else if (key === 'boomerang') {
      for (let i = 1; i <= sp; i++) {
        const a = baseA + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.35;
        new Boomerang(this, x, y, Math.cos(a) * weapon.speed, Math.sin(a) * weapon.speed, weapon, damage);
      }
    } else if (key === 'airWand') {
      this.tornadoes.slice(-1).forEach(t => t.setScale(1 + sp * 0.15));
      for (let i = 0; i < Math.floor(sp / 2); i++) {
        const t = new Tornado(this, x + f * 6, y - 2, i % 2 ? f : -f, weapon, damage);
        t.setScale(1 + sp * 0.15);
      }
    }
  },

  // Bombs CHAIN REACTION: mini bombs fly out of the blast.
  chainReaction(x, y, damage) {
    const lv = this.wup('bombs', 'special');
    for (let i = 0; i < lv; i++) {
      const mini = Object.assign({}, WEAPONS.bombs, { fuse: 450 + i * 80, speed: 70 + i * 25, lift: -200 - i * 20, key: 'bombs' });
      const b = new Bomb(this, x, y - 4, i % 2 ? 1 : -1, mini, Math.max(1, Math.ceil(damage / 2)));
      b.mini = true;
      b.setScale(0.7);
    }
  },

  // ------------------------------------------------------------ level end

  finishLevel() {
    const s = this.state;
    const i = this.levelIndex;
    const st = storyOf(i);
    const firstTime = !s.completed.includes(i);
    if (firstTime) s.completed.push(i);
    if (i === s.unlocked && i + 1 < LEVELS.length) s.unlocked = i + 1;
    const lastOfStory = i === st.first + st.count - 1;
    const go = fn => this.time.delayedCall(2000, () => {
      this.cameras.main.fadeOut(400);
      this.cameras.main.once('camerafadeoutcomplete', fn);
    });
    if (s.sandbox) {
      this.banner('LEVEL COMPLETE!', 'SANDBOX MODE', 1800);
      go(() => this.leaveTo('SandboxScene'));
      return;
    }
    const saved = SaveManager.save(s);
    SaveManager.setBest(s.score);
    if (lastOfStory && firstTime) {
      this.banner('TREASURE FOUND!', st.name + ' IS DEFEATED', 1800);
      const last = st === STORIES[STORIES.length - 1];
      const result = { score: s.score, time: s.time, level: i + 1 };
      go(() => this.leaveTo('CutsceneScene', {
        story: 'ending_' + st.key,
        next: last ? 'WinScene' : 'MapScene',
        nextData: last ? result : { justDone: i },
      }));
      return;
    }
    this.banner('LEVEL COMPLETE!', saved ? 'PROGRESS SAVED' : 'COULD NOT SAVE', 1800);
    go(() => this.leaveTo('MapScene', { justDone: i }));
  },

  // ------------------------------------------------------------ boss extras

  // The name of a boss's special ability, flashed under its health bar.
  bossCallout(name) {
    const t = pixelText(this, this.scale.width / 2, 30, name + '!', { origin: 0.5, tint: 0xff6060, scale: 1 })
      .setScrollFactor(0).setDepth(100);
    this.tweens.add({ targets: t, scale: 1.6, duration: 160, yoyo: true });
    this.tweens.add({ targets: t, alpha: 0, delay: 1300, duration: 300, onComplete: () => t.destroy() });
  },

  // Everything goes dark except a circle around you.
  darken(ms) {
    this.darkUntil = Math.max(this.darkUntil, this.time.now + ms);
  },

  updateDarkness(time) {
    const on = time < this.darkUntil && !this.dead;
    this.darkness.setVisible(on);
    if (!on) return;
    const cam = this.cameras.main;
    this.darkness.setPosition(this.player.x - cam.scrollX, this.player.y - cam.scrollY);
  },

  // ------------------------------------------------------------ peeks

  // In every level the final boss of the story (and the next story's) peeks
  // out at you once or twice before you meet them.
  setupPeeks() {
    this.peeks = [];
    if (this.inBonus || this.state.sandbox || this.checkpoint || !this.arena) return;
    const st = storyOf(this.levelIndex);
    const who = st.peeks.filter(b => b !== this.level.boss);
    if (!who.length) return;
    [0.3, 0.62].forEach((f, i) => {
      this.peeks.push({ x: this.level.width * TILE * f, boss: who[i % who.length], done: false });
    });
  },

  updatePeeks() {
    if (!this.peeks || this.dead || this.completing) return;
    this.peeks.forEach(p => {
      if (p.done || this.player.x < p.x) return;
      p.done = true;
      this.peek(p.boss);
    });
  },

  peek(boss) {
    const cam = this.cameras.main;
    const x = cam.scrollX + cam.width - 70, y = 70;
    const face = this.add.image(x, y + 20, BOSS_FACES[boss]).setDepth(-5).setAlpha(0).setFlipX(true);
    const scale = Math.min(1.5, 48 / face.height);
    face.setScale(scale);
    if (boss === 'masterOfSpirits') face.setTint(0xb8fff0);
    const line = Phaser.Utils.Array.GetRandom(PEEK_LINES[boss]);
    Sfx.play('ghost');
    this.fx('shadow', x, y, 14);
    this.tweens.add({ targets: face, y, alpha: 0.9, duration: 400, ease: 'Back.out' });
    const words = pixelText(this, x - 20, y - 36, ENEMIES[boss].name + ':\n' + line, { origin: [1, 0.5], tint: 0xffe080 })
      .setDepth(30).setAlpha(0);
    words.setMaxWidth(220);
    this.tweens.add({ targets: words, alpha: 1, duration: 300, delay: 300 });
    this.time.delayedCall(2600, () => {
      this.fx('smoke', face.x, face.y, 16);
      this.tweens.add({ targets: [face, words], alpha: 0, duration: 300, onComplete: () => { face.destroy(); words.destroy(); } });
    });
  },

  // ------------------------------------------------------------ sandbox

  sandboxSpawn() {
    if (!this.state.sandbox || this.dead) return;
    const types = [...new Set(Object.values(ENEMY_CHARS))];
    const type = Phaser.Utils.Array.GetRandom(types);
    const pl = this.player;
    const x = Phaser.Math.Clamp(pl.x + pl.facing * 70, 16, this.worldW - 16);
    const top = this.groundTop(x);
    const flying = FLYING_ENEMIES.includes(type);
    if (!flying && top >= this.worldH) return;
    const e = new ENEMY_CLASSES[type](this, x, flying ? pl.y - 40 : top - 20);
    if (!flying) e.placeOnGround(top);
    this.fx('smoke', e.x, e.y, 12);
    this.floatText(e.x, e.y - 16, ENEMIES[type].name, 0xffffff);
  },
});

// Every ranged weapon shot remembers its weapon, and the specials add more shots.
const _fireWeapon = GameScene.prototype.fireWeapon;
GameScene.prototype.fireWeapon = function (weapon, damage) {
  _fireWeapon.call(this, weapon, damage);
  this.fireExtras(weapon, damage);
};
