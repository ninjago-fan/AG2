// Bosses of THE MASTER OF SPIRITS and THE UNDERLORD, and the special
// abilities every boss has.
//
// The new bosses share one class, CustomBoss, set up by BOSS_CONFIGS: how it
// moves, which attacks it picks from and what it summons. Every boss (old
// and new) also casts its special ability (BOSS_SPECIALS in enemies2.js)
// every 11 seconds or so, and once right away when it gets angry.

// ------------------------------------------------------------ specials

Object.assign(Boss.prototype, {
  updateSpecial(time) {
    if (!this.awake || this.dying || !this.active || this.isHeld(time)) return;
    const sp = BOSS_SPECIALS[this.type];
    if (!sp) return;
    if (!this.nextSpecial) this.nextSpecial = time + 7000;
    const angryNow = this.enraged && !this.wasEnraged;
    if (angryNow) this.wasEnraged = true;
    if (time < this.nextSpecial && !angryNow) return;
    this.nextSpecial = time + (this.enraged ? 9000 : 12000);
    this.castSpecial(sp);
  },

  castSpecial(sp) {
    const scene = this.scene;
    const pl = this.player;
    const a = this.arena;
    scene.bossCallout(sp.name);
    Sfx.play('bossRoar');
    this.scene.tweens.add({ targets: this, alpha: 0.5, duration: 90, yoyo: true, repeat: 2 });
    const camTop = scene.cameras.main.scrollY;
    const ground = scene.groundTop((a.left + a.right) / 2);
    switch (sp.kind) {
      case 'rain':
        for (let i = 0; i < sp.n; i++) {
          this.later(200 + i * 110, () => {
            const x = i % 3 === 0 ? pl.x : Phaser.Math.Between(a.left + 10, a.right - 10);
            this.shoot(sp.tex, x, camTop - 8, Phaser.Math.Between(-20, 20), 160, { gravity: 150, hitsLow: true, spin: 300, trail: sp.trail });
          });
        }
        break;
      case 'ring':
        [0, 1].forEach(w => this.later(300 + w * 350, () => {
          for (let i = 0; i < sp.n; i++) {
            const ang = (i / sp.n) * Math.PI * 2 + w * 0.25;
            this.shoot(sp.tex, this.x, this.y, Math.cos(ang) * 150, Math.sin(ang) * 150, { rotate: true, trail: sp.trail });
          }
          Sfx.play('fire');
        }));
        break;
      case 'storm':
        for (let w = 0; w < 6; w++) {
          this.later(200 + w * 220, () => {
            for (let i = 0; i < 6; i++) {
              const ang = (i / 6) * Math.PI * 2 + w * 0.35;
              this.shoot(sp.tex, this.x, this.y, Math.cos(ang) * 120, Math.sin(ang) * 120, { trail: 'ghost' });
            }
            Sfx.play('ghost');
          });
        }
        break;
      case 'spikes': {
        const n = sp.n || 5;
        for (let i = 0; i < n; i++) {
          const x = Phaser.Math.Clamp(pl.x + (i - (n - 1) / 2) * 26, a.left + 10, a.right - 10);
          this.spikeAt(x, sp.tex || 'root', 700 + i * 60);
        }
        Sfx.play('quake');
        break;
      }
      case 'cage': {
        const cx = pl.x, cy = pl.body.center.y;
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2;
          const x = cx + Math.cos(ang) * 80, y = cy + Math.sin(ang) * 60;
          const mark = scene.add.image(x, y, sp.tex).setAlpha(0.4).setDepth(8);
          this.later(800, () => {
            mark.destroy();
            this.shoot(sp.tex, x, y, (cx - x) * 1.6, (cy - y) * 1.6, { rotate: true, trail: sp.trail, lifetime: 1400, hitsLow: true });
          });
          scene.time.delayedCall(1200, () => { if (mark.active) mark.destroy(); });
        }
        break;
      }
      case 'clones':
        [-1, 1].forEach(side => {
          const x = Phaser.Math.Clamp(pl.x + side * 90, a.left + 16, a.right - 16);
          const clone = scene.add.image(x, this.y, this.texture.key).setAlpha(0).setDepth(6).setTint(0x8080ff).setFlipX(pl.x < x);
          scene.tweens.add({ targets: clone, alpha: 0.7, duration: 250 });
          this.later(600, () => {
            for (let i = -1; i <= 1; i++) {
              const ang = Math.atan2(pl.body.center.y - clone.y, pl.x - x) + i * 0.25;
              this.shoot(sp.tex, x, clone.y, Math.cos(ang) * 200, Math.sin(ang) * 200, { rotate: true, trail: 'shadow' });
            }
            scene.fx('shadow', x, clone.y, 14);
            scene.tweens.add({ targets: clone, alpha: 0, duration: 300, onComplete: () => clone.destroy() });
          });
        });
        break;
      case 'lasers':
        [0.25, 0.5, 0.75].forEach((f, i) => {
          const x = a.left + (a.right - a.left) * f + (pl.x % 30);
          const line = scene.add.rectangle(x, camTop, 2, scene.scale.height, 0xff4040, 0.5).setOrigin(0.5, 0).setDepth(4);
          scene.tweens.add({ targets: line, alpha: 0.1, duration: 90, yoyo: true, repeat: 4 });
          this.later(800 + i * 120, () => {
            line.destroy();
            this.shoot('bolt_v', x, camTop - 24, 0, 700, { hitsLow: true, lifetime: 900 }).setTint(0xff6060);
            Sfx.play('laser');
          });
          scene.time.delayedCall(1400, () => { if (line.active) line.destroy(); });
        });
        break;
      case 'pull':
        pl.pullUntil = scene.time.now + 1800;
        pl.pullFrom = this;
        scene.fx('spark', pl.x, pl.y, 10);
        break;
      case 'reverse':
        pl.reversedUntil = scene.time.now + 3500;
        scene.floatText(pl.x, pl.y - 22, 'CONTROLS REVERSED!', 0xff80ff);
        break;
      case 'slow':
        pl.slowUntil = scene.time.now + 3500;
        scene.floatText(pl.x, pl.y - 22, 'SLOWED DOWN!', 0xffcd3a);
        break;
      case 'summon':
        this.summon(sp.type, sp.count, sp.max);
        break;
      case 'howl':
        this.summon(sp.type, 2, 3);
        this.speedBoostUntil = scene.time.now + 5000;
        scene.cameras.main.flash(300, 255, 240, 180);
        break;
      case 'heal': {
        const gain = Math.round(this.maxHp * 0.12);
        this.hp = Math.min(this.maxHp, this.hp + gain);
        scene.floatText(this.x, this.y - this.height / 2 - 8, '+' + gain, 0x80ff80);
        scene.fx('goo', this.x, this.y, 24);
        scene.updateBossBar();
        break;
      }
      case 'shield': {
        this.shieldUntil = scene.time.now + 3500;
        const bubble = scene.add.circle(this.x, this.y, Math.max(this.width, this.height) * 0.65, 0xb44cff, 0.2)
          .setStrokeStyle(2, 0xe0b0ff).setDepth(7);
        const follow = scene.time.addEvent({ delay: 16, loop: true, callback: () => { if (this.active) bubble.setPosition(this.x, this.y); } });
        scene.time.delayedCall(3500, () => { follow.remove(); bubble.destroy(); });
        for (let i = 0; i < 4; i++) this.later(400 + i * 700, () => this.shoot('dark_orb', this.x, this.y, ...this.aim(this.x, this.y, 110), { seekPlayer: true, trail: 'shadow' }));
        break;
      }
      case 'drain': {
        const g = scene.add.graphics().setDepth(18);
        let n = 0;
        const ev = scene.time.addEvent({
          delay: 60, repeat: 20, callback: () => {
            n++;
            g.clear();
            if (!this.active || this.dying) return;
            g.lineStyle(2, 0x9adfa0, 0.8).lineBetween(this.x, this.y, pl.x, pl.body.center.y);
            if (n === 10 && !pl.isInvulnerable(scene.time.now)) {
              scene.damagePlayer(1, this.x);
              this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.04));
              scene.updateBossBar();
              scene.fx('ghost', this.x, this.y, 16);
            }
          },
        });
        scene.time.delayedCall(1400, () => { ev.remove(); g.destroy(); });
        break;
      }
      case 'quake':
        scene.cameras.main.shake(900, 0.012);
        for (let i = 0; i < 12; i++) {
          this.later(150 + i * 110, () => {
            const x = i % 3 === 0 ? pl.x : Phaser.Math.Between(a.left + 10, a.right - 10);
            this.shoot(sp.tex, x, camTop - 8, 0, 120, { gravity: 300, hitsLow: true, spin: sp.tex === 'boulder' ? 300 : 0 });
          });
        }
        Sfx.play('quake');
        break;
      case 'wave':
        [-1, 1].forEach(dir => {
          const x = dir > 0 ? a.left + 4 : a.right - 4;
          const w = this.shoot('wave', x, ground - 9, dir * 160, 0, { hitsLow: true, lifetime: 2400 });
          w.setTint(sp.tint).setFlipX(dir < 0);
          w.body.setSize(18, 16);
        });
        Sfx.play('wave');
        break;
      case 'warp': {
        scene.cameras.main.flash(200, 255, 60, 220);
        scene.fx('glitch', pl.x, pl.y, 16);
        let x;
        do { x = Phaser.Math.Between(a.left + 30, a.right - 30); } while (Math.abs(x - this.x) < 60);
        pl.x = x;
        pl.y = scene.groundTop(x) - 12;
        pl.body.reset(pl.x, pl.y);
        scene.fx('glitch', pl.x, pl.y, 16);
        Sfx.play('glitch');
        break;
      }
      case 'stampede':
        [ground - 8, ground - 26].forEach((y, i) => {
          const dir = i ? -1 : 1;
          this.later(500 + i * 900, () => {
            const x = dir > 0 ? a.left - 10 : a.right + 10;
            const warn = scene.add.rectangle((a.left + a.right) / 2, y, a.right - a.left, 2, 0xff4040, 0.5).setDepth(4);
            scene.time.delayedCall(400, () => warn.destroy());
            this.later(450, () => {
              const s = this.shoot('nightmare1', x, y, dir * 260, 0, { hitsLow: i === 0, lifetime: 2200, ghost: true });
              s.setFlipX(dir < 0).setAlpha(0.85);
              Sfx.play('neigh');
            });
          });
        });
        break;
      case 'fury':
        for (let i = 0; i < 3; i++) {
          this.later(i * 500, () => {
            const dir = pl.x < this.x ? -1 : 1;
            scene.fx('smoke', this.x, this.y, 10);
            this.shoot('tremor', this.x + dir * 14, this.body.bottom - 5, dir * 260, 0, { hitsLow: true, lifetime: 1200 });
            Sfx.play('dash');
          });
        }
        break;
      case 'lies':
        for (let i = 0; i < 4; i++) {
          const x = Phaser.Math.Between(a.left + 20, a.right - 20);
          const h = this.shoot('heart_container', x, ground - 10, 0, 0, { lifetime: 2200, hitsLow: true });
          scene.tweens.add({ targets: h, y: ground - 14, duration: 400, yoyo: true, repeat: 2 });
          this.later(2000, () => {
            if (!h.active) return;
            scene.fx('fire', h.x, h.y, 14);
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2;
              this.shoot('ember_ball', h.x, h.y, Math.cos(ang) * 120, Math.sin(ang) * 120, { lifetime: 900 });
            }
            h.destroy();
          });
        }
        break;
      case 'darkness':
        scene.darken(5000);
        for (let i = 0; i < 6; i++) this.later(500 + i * 700, () => this.shoot('dark_orb', this.x, this.y, ...this.aim(this.x, this.y, 140), { seekPlayer: true, trail: 'shadow' }));
        break;
    }
  },

  // A warning mark on the ground, then a spike shoots up out of it.
  spikeAt(x, texture, wait = 700) {
    const scene = this.scene;
    const top = scene.groundTop(x);
    const mark = scene.add.image(x, top - 2, 'warn').setDepth(4);
    scene.tweens.add({ targets: mark, alpha: 0.2, duration: 100, yoyo: true, repeat: 3 });
    this.later(wait, () => {
      mark.destroy();
      const s = this.shoot(texture, x, top - 9, 0, 0, { hitsLow: true, lifetime: 700 });
      s.y = top + 6;
      scene.tweens.add({ targets: s, y: top - 9, duration: 120 });
      scene.fx('rock', x, top, 6);
    });
    scene.time.delayedCall(wait + 100, () => { if (mark.active) mark.destroy(); });
  },
});

// Specials and shields hook into every boss.
const _bossUpdate = Enemy.prototype.update;
Boss.prototype.update = function (time, delta) {
  _bossUpdate.call(this, time, delta);
  if (this.active) this.updateSpecial(time);
};
const _bossHurt = Boss.prototype.hurt;
Boss.prototype.hurt = function (damage, dir, knockback, opts) {
  if (this.shieldUntil && this.scene.time.now < this.shieldUntil) {
    if (this.awake) this.scene.fx('spark', this.x, this.y, 3);
    return;
  }
  if (!this.awake || this.dying || this.untouchable) return;
  Enemy.prototype.hurt.call(this, damage, dir, knockback, opts);
  this.scene.updateBossBar();
};

// ------------------------------------------------------------ new bosses

// move: 'walk' (on the ground), 'hover' (flies), 'still' (stays put).
// attacks: picked at random. Each is { kind, ... } (see CustomBoss.attack).
const BOSS_CONFIGS = {
  butler:          { body: [12, 32, 6, 3], move: 'walk', speed: 34, attacks: [{ kind: 'arc', tex: 'plate', n: 3 }, { kind: 'volley', tex: 'plate', n: 3 }, { kind: 'charge' }, { kind: 'summon', type: 'bat', count: 2, max: 3 }] },
  ghostBoss:       { body: [26, 30, 5, 3], move: 'hover', alpha: 0.85, attacks: [{ kind: 'ring', tex: 'wisp', n: 10 }, { kind: 'homing', tex: 'wisp', n: 3 }, { kind: 'dive' }, { kind: 'summon', type: 'lostSoul', count: 2, max: 3 }] },
  phantom:         { body: [14, 34, 8, 5], move: 'walk', speed: 30, teleports: true, attacks: [{ kind: 'volley', tex: 'scythe_wave', n: 3 }, { kind: 'teleport' }, { kind: 'charge' }, { kind: 'spikes', tex: 'root', n: 3 }] },
  giantBat:        { body: [36, 18, 10, 6], move: 'hover', attacks: [{ kind: 'dive' }, { kind: 'ring', tex: 'sonic_ring', n: 8 }, { kind: 'summon', type: 'bat', count: 3, max: 4 }, { kind: 'volley', tex: 'sonic_ring', n: 3 }] },
  werewolfAlpha:   { body: [24, 30, 8, 7], move: 'walk', speed: 48, attacks: [{ kind: 'slam' }, { kind: 'charge' }, { kind: 'tremor' }, { kind: 'summon', type: 'werewolf', count: 1, max: 2 }] },
  giantZombie:     { body: [22, 38, 5, 5], move: 'walk', speed: 22, attacks: [{ kind: 'arc', tex: 'goo_ball', n: 4 }, { kind: 'slam' }, { kind: 'summon', type: 'zombie', count: 2, max: 3 }, { kind: 'tremor' }] },
  crabGhostBoss:   { body: [32, 14, 4, 10], move: 'hover', alpha: 0.85, hoverY: 150, attacks: [{ kind: 'charge' }, { kind: 'arc', tex: 'shard_purple', n: 5 }, { kind: 'dive' }, { kind: 'summon', type: 'crabGhost', count: 2, max: 3 }] },
  mysticGolem:     { body: [40, 52, 8, 6], move: 'walk', speed: 26, attacks: [{ kind: 'slam' }, { kind: 'homing', tex: 'dark_orb', n: 4 }, { kind: 'summon', type: 'mysticGolemite', count: 2, max: 3 }, { kind: 'arc', tex: 'boulder', n: 2 }] },
  soulKing:        { body: [22, 34, 5, 4], move: 'hover', attacks: [{ kind: 'volley', tex: 'wisp', n: 5 }, { kind: 'lightning' }, { kind: 'summon', type: 'lostSoul', count: 2, max: 4 }, { kind: 'ring', tex: 'wisp', n: 12 }] },
  masterOfSpirits: { body: [16, 36, 7, 5], move: 'walk', speed: 32, teleports: true, attacks: [{ kind: 'teleport' }, { kind: 'ring', tex: 'wisp', n: 12 }, { kind: 'homing', tex: 'wisp', n: 4 }, { kind: 'summon', type: 'spirit', count: 2, max: 3 }, { kind: 'summon', type: 'spiritGuard', count: 1, max: 2 }, { kind: 'laser' }] },

  masterOfEarth:   { body: [20, 34, 5, 5], move: 'walk', speed: 30, attacks: [{ kind: 'arc', tex: 'boulder', n: 3 }, { kind: 'spikes', tex: 'root', n: 4 }, { kind: 'tremor' }, { kind: 'summon', type: 'earthNinja', count: 2, max: 3 }] },
  masterOfUndead:  { body: [14, 34, 7, 5], move: 'walk', speed: 28, teleports: true, attacks: [{ kind: 'volley', tex: 'bone', n: 5 }, { kind: 'teleport' }, { kind: 'summon', type: 'zombie', count: 2, max: 3 }, { kind: 'spikes', tex: 'bone_spike', n: 4 }] },
  caveGolem:       { body: [40, 52, 8, 6], move: 'walk', speed: 30, attacks: [{ kind: 'charge' }, { kind: 'slam' }, { kind: 'rain', tex: 'stalactite', n: 8 }, { kind: 'summon', type: 'caveGolemite', count: 2, max: 3 }] },
  giantSkeleton:   { body: [24, 42, 6, 4], move: 'walk', speed: 30, attacks: [{ kind: 'volley', tex: 'bone', n: 5 }, { kind: 'slam' }, { kind: 'arc', tex: 'bone', n: 4 }, { kind: 'summon', type: 'funSkeleton', count: 2, max: 3 }] },
  giantUnderling:  { body: [26, 28, 6, 6], move: 'walk', speed: 40, jumpy: true, attacks: [{ kind: 'arc', tex: 'ember_ball', n: 5 }, { kind: 'slam' }, { kind: 'volley', tex: 'fireball', n: 3 }, { kind: 'summon', type: 'underling', count: 2, max: 4 }] },
  riverMonster:    { body: [30, 40, 10, 6], move: 'still', attacks: [{ kind: 'arc', tex: 'water_ball', n: 5 }, { kind: 'spikes', tex: 'root', n: 4, tint: 0x3a8fff }, { kind: 'volley', tex: 'water_ball', n: 4 }, { kind: 'summon', type: 'mossnster', count: 1, max: 2 }] },
  reality:         { body: [28, 28, 4, 4], move: 'hover', teleports: true, attacks: [{ kind: 'laser' }, { kind: 'teleport' }, { kind: 'ring', tex: 'plasma', n: 12 }, { kind: 'summon', type: 'glitch', count: 2, max: 3 }] },
  nightmareBreeder:{ body: [36, 20, 2, 6], move: 'hover', attacks: [{ kind: 'dive' }, { kind: 'charge' }, { kind: 'summon', type: 'nightmare', count: 2, max: 3 }, { kind: 'volley', tex: 'dark_orb', n: 4 }] },
  ghoulChamp:      { body: [24, 40, 6, 6], move: 'walk', speed: 52, attacks: [{ kind: 'charge' }, { kind: 'slam' }, { kind: 'tremor' }, { kind: 'summon', type: 'ghouler', count: 2, max: 3 }] },
  seaMonster:      { body: [40, 30, 8, 8], move: 'still', attacks: [{ kind: 'spikes', tex: 'root', n: 5, tint: 0x2ad0b0 }, { kind: 'volley', tex: 'water_ball', n: 5 }, { kind: 'arc', tex: 'water_ball', n: 6 }, { kind: 'summon', type: 'lieBerry', count: 2, max: 3 }] },
  underlord:       { body: [26, 46, 8, 7], move: 'walk', speed: 30, teleports: true, attacks: [{ kind: 'ring', tex: 'dark_orb', n: 14 }, { kind: 'teleport' }, { kind: 'rain', tex: 'fireball', n: 10 }, { kind: 'summon', type: 'darkGuard', count: 1, max: 2 }, { kind: 'laser' }, { kind: 'homing', tex: 'dark_orb', n: 4 }, { kind: 'lightning' }] },
};

// The bosses of the ten newest stories (newstories.js).
Object.assign(BOSS_CONFIGS, BOSS_CONFIGS_MORE);

class CustomBoss extends Boss {
  constructor(scene, x, y, type) {
    super(scene, x, y, type, type + '1');
    const c = this.cfg = BOSS_CONFIGS[type];
    this.body.setSize(c.body[0], c.body[1]).setOffset(c.body[2], c.body[3]);
    this.flies = c.move === 'hover';
    if (this.flies) this.body.setAllowGravity(false);
    if (c.alpha) this.setAlpha(c.alpha);
    this.mode = 'idle';
    this.t = Math.random() * 6;
    this.play(type + '_anim');
  }

  get collidesWithTiles() { return !this.flies; }

  get fast() { return this.enraged || this.scene.time.now < (this.speedBoostUntil || 0); }

  tick(time, delta) {
    if (this.dying) return;
    const b = this.body, a = this.arena, c = this.cfg;
    this.t += delta / 1000;
    const dx = this.player.x - this.x;
    if (!this.awake) {
      b.setVelocityX(0);
      if (this.flies) b.setVelocityY(Math.sin(this.t * 2) * 10);
      this.setFlipX(dx < 0);
      return;
    }
    if (this.mode === 'idle') {
      this.setFlipX(dx < 0);
      if (c.move === 'walk') {
        b.setVelocityX(Math.abs(dx) < 30 ? 0 : Math.sign(dx) * c.speed * (this.fast ? 1.6 : 1));
        if (c.jumpy && b.blocked.down && Math.random() < 0.01) b.setVelocityY(-320);
      } else if (this.flies) {
        const cx = (a.left + a.right) / 2;
        const ty = (c.hoverY || 80) + Math.sin(this.t * 2.2) * 14;
        b.setVelocity((cx + Math.sin(this.t * 0.75) * 150 - this.x) * 2, (ty - this.y) * 3);
      } else {
        b.setVelocityX(0);
      }
      if (time > this.nextAttack && (this.flies || b.blocked.down || c.move === 'still')) this.pickAttack(time);
    } else if (this.mode === 'charge') {
      if (time > this.chargeUntil || this.x <= a.left + 20 || this.x >= a.right - 20) this.finish(900);
    } else if (this.mode === 'slam') {
      if (time > this.modeStart + 200 && b.blocked.down) this.land();
    } else if (this.mode === 'dive') {
      const v = new Phaser.Math.Vector2(this.diveTo.x - this.x, this.diveTo.y - this.y);
      if (v.length() < 8 || time > this.diveEnd) this.finish(700);
      else { v.normalize().scale(this.fast ? 260 : 210); b.setVelocity(v.x, v.y); }
    } else {
      b.setVelocityX(0);
      if (this.flies) b.velocity.scale(0.9);
    }
    this.clampToArena();
  }

  finish(wait) {
    this.mode = 'idle';
    if (!this.anims.isPlaying) this.play(this.type + '_anim');
    this.nextAttack = this.scene.time.now + wait * (this.fast ? 0.6 : 1);
  }

  pickAttack(time) {
    let list = this.cfg.attacks;
    if (!this.flies) list = list.filter(k => k.kind !== 'dive');
    if (this.cfg.move === 'still') list = list.filter(k => k.kind !== 'charge' && k.kind !== 'slam');
    this.attack(Phaser.Utils.Array.GetRandom(list), time);
  }

  attack(k, time) {
    const scene = this.scene, a = this.arena, pl = this.player;
    const more = this.enraged ? 2 : 0;
    this.mode = 'cast';
    this.body.setVelocityX(0);
    switch (k.kind) {
      case 'volley': {
        const n = (k.n || 3) + more;
        this.later(300, () => {
          for (let i = 0; i < n; i++) {
            const [vx, vy] = this.aim(this.x, this.y - 4, 200, (i - (n - 1) / 2) * 12);
            this.shoot(k.tex, this.x, this.y - 4, vx, vy, { rotate: k.tex !== 'water_ball' && k.tex !== 'dark_orb', spin: k.tex === 'plate' || k.tex === 'bone' ? 700 : 0 });
          }
          Sfx.play('throw');
          this.finish(1500);
        });
        break;
      }
      case 'arc': {
        const n = (k.n || 3) + more, g = 520;
        for (let i = 0; i < n; i++) {
          this.later(250 + i * 140, () => {
            const t = 0.9;
            const tx = pl.x + Phaser.Math.Between(-40, 40);
            const vx = (tx - this.x) / t, vy = ((pl.y - this.y + 10) - 0.5 * g * t * t) / t;
            this.shoot(k.tex, this.x, this.y - 10, vx, vy, { gravity: g, spin: 400, hitsLow: true });
            Sfx.play('throw');
          });
        }
        this.later(250 + n * 140, () => this.finish(1500));
        break;
      }
      case 'ring': {
        const n = (k.n || 8) + more * 2;
        this.later(350, () => {
          for (let i = 0; i < n; i++) {
            const ang = (i / n) * Math.PI * 2;
            this.shoot(k.tex, this.x, this.y, Math.cos(ang) * 140, Math.sin(ang) * 140, { rotate: k.tex !== 'wisp' && k.tex !== 'dark_orb' });
          }
          Sfx.play('fire');
          this.finish(1600);
        });
        break;
      }
      case 'homing': {
        const n = (k.n || 3) + more;
        for (let i = 0; i < n; i++) {
          this.later(200 + i * 220, () => {
            const ang = -Math.PI / 2 + (i - (n - 1) / 2) * 0.5;
            this.shoot(k.tex, this.x, this.y, Math.cos(ang) * 120, Math.sin(ang) * 120, { seekPlayer: true, trail: k.tex === 'wisp' ? 'ghost' : 'shadow', lifetime: 2800 });
            Sfx.play('ghost');
          });
        }
        this.later(250 + n * 220, () => this.finish(1500));
        break;
      }
      case 'rain': {
        const n = (k.n || 8) + more * 2, top = scene.cameras.main.scrollY;
        for (let i = 0; i < n; i++) {
          this.later(200 + i * 120, () => {
            const x = i % 3 === 0 ? pl.x : Phaser.Math.Between(a.left + 10, a.right - 10);
            this.shoot(k.tex, x, top - 8, 0, 130, { gravity: 250, hitsLow: true, rotate: k.tex === 'fireball' ? false : false, trail: k.tex === 'fireball' ? 'fire' : null });
          });
        }
        this.later(300 + n * 120, () => this.finish(1300));
        break;
      }
      case 'spikes': {
        const n = (k.n || 3) + more;
        for (let i = 0; i < n; i++) {
          const x = Phaser.Math.Clamp(pl.x + (i - (n - 1) / 2) * 32 + Phaser.Math.Between(-6, 6), a.left + 10, a.right - 10);
          this.spikeAt(x, k.tex);
        }
        Sfx.play('quake');
        this.later(900, () => this.finish(1500));
        break;
      }
      case 'tremor': {
        scene.cameras.main.shake(250, 0.012);
        Sfx.play('slam');
        const y = scene.groundTop(this.x) - 5;
        [-1, 1].forEach(dir => this.shoot('tremor', this.x + dir * 16, y, dir * (this.enraged ? 220 : 180), 0, { hitsLow: true, lifetime: 1800 }));
        this.later(300, () => this.finish(1500));
        break;
      }
      case 'charge': {
        const dir = pl.x < this.x ? -1 : 1;
        this.setFlipX(dir < 0);
        scene.tweens.add({ targets: this, alpha: 0.5, duration: 80, yoyo: true, repeat: 2, onComplete: () => this.setAlpha(this.cfg.alpha || 1) });
        this.later(480, () => {
          this.mode = 'charge';
          this.chargeUntil = scene.time.now + 900;
          this.body.setVelocityX(dir * (this.enraged ? 300 : 240));
          if (this.flies) this.body.setVelocityY(0);
          Sfx.play('dash');
        });
        break;
      }
      case 'slam': {
        this.mode = 'slam';
        this.modeStart = scene.time.now;
        this.body.setVelocity(Phaser.Math.Clamp((pl.x - this.x) * 1.1, -170, 170), -440);
        Sfx.play('jump');
        break;
      }
      case 'dive':
        this.mode = 'dive';
        this.diveTo = { x: pl.x, y: scene.groundTop(pl.x) - 24 };
        this.diveEnd = scene.time.now + 1200;
        Sfx.play('bossRoar');
        break;
      case 'laser': {
        const dir = pl.x < this.x ? -1 : 1;
        const y = pl.body.center.y;
        const line = scene.add.rectangle(a.left, y, a.right - a.left, 1, 0xff4040, 0.6).setOrigin(0, 0.5).setDepth(4);
        scene.tweens.add({ targets: line, alpha: 0.1, duration: 90, yoyo: true, repeat: 3 });
        this.later(700, () => {
          line.destroy();
          for (let i = 0; i < 3 + (this.enraged ? 1 : 0); i++) {
            this.later(i * 120, () => {
              this.shoot('laser_beam', this.x + dir * 14, y, dir * 380, 0).setTint(0xff6060);
              Sfx.play('laser');
            });
          }
          this.later(600, () => this.finish(1300));
        });
        scene.time.delayedCall(900, () => { if (line.active) line.destroy(); });
        break;
      }
      case 'lightning': {
        const n = 3 + more, camTop = scene.cameras.main.scrollY;
        for (let i = 0; i < n; i++) {
          const x = Phaser.Math.Clamp(pl.x + (i - (n - 1) / 2) * 44, a.left + 10, a.right - 10);
          const top = scene.groundTop(x);
          const mark = scene.add.image(x, top - 2, 'warn').setDepth(4);
          this.later(700 + i * 90, () => {
            mark.destroy();
            this.shoot('bolt_v', x, camTop - 24, 0, 650, { hitsLow: true, lifetime: 900 });
            Sfx.play('zap');
          });
          scene.time.delayedCall(1200, () => { if (mark.active) mark.destroy(); });
        }
        this.later(900 + n * 90, () => this.finish(1300));
        break;
      }
      case 'teleport': {
        this.untouchable = true;
        scene.fx(this.def.fx, this.x, this.y, 16);
        scene.tweens.add({
          targets: this, alpha: 0, duration: 220,
          onComplete: () => {
            if (!this.active || this.dying) return;
            let x;
            do { x = Phaser.Math.Between(a.left + 30, a.right - 30); } while (Math.abs(x - pl.x) < 90);
            this.x = x;
            if (!this.flies && this.cfg.move !== 'still') this.body.reset(x, this.y);
            scene.fx(this.def.fx, this.x, this.y, 16);
            scene.tweens.add({
              targets: this, alpha: this.cfg.alpha || 1, duration: 220,
              onComplete: () => {
                if (!this.active || this.dying) return;
                this.untouchable = false;
                const follow = this.cfg.attacks.find(t => t.kind === 'volley' || t.kind === 'ring' || t.kind === 'homing');
                if (follow) this.attack(follow, scene.time.now); else this.finish(1000);
              },
            });
          },
        });
        break;
      }
      case 'summon':
        this.summon(k.type, k.count, k.max);
        this.later(300, () => this.finish(1300));
        break;
      default:
        this.finish(1000);
    }
  }

  land() {
    this.scene.cameras.main.shake(300, 0.016);
    this.scene.fx(this.def.fx, this.x, this.body.bottom, 16);
    Sfx.play('slam');
    const y = this.body.bottom - 5;
    [-1, 1].forEach(dir => this.shoot('tremor', this.x + dir * 18, y, dir * (this.enraged ? 220 : 180), 0, { hitsLow: true, lifetime: 1800 }));
    this.finish(1700);
  }
}

Object.keys(BOSS_CONFIGS).forEach(type => {
  BOSS_CLASSES[type] = class extends CustomBoss {
    constructor(scene, x, y) { super(scene, x, y, type); }
  };
});

// The Crystal Crab now sprays purple shards.
CrystalCrab.prototype.spray = function () {
  const n = this.enraged ? 7 : 5;
  for (let i = 0; i < n; i++) {
    const ang = Phaser.Math.DegToRad(-160 + i * (140 / (n - 1)));
    this.shoot('shard_purple', this.x, this.y - 10, Math.cos(ang) * 170, Math.sin(ang) * 300,
      { gravity: 500, rotate: true, hitsLow: true, trail: 'amethyst' });
  }
  Sfx.play('fire');
  this.mode = 'walk';
  this.setTexture('crab_boss1');
  this.play('crab_boss_walk');
  this.nextAttack = this.scene.time.now + (this.enraged ? 1300 : 2000);
};
