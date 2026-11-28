// Mobs of THE MASTER OF SPIRITS and THE UNDERLORD stories.

// Shared helpers for the new mobs. Each mob plays its two-frame animation
// (key + '_anim', see sprites3.js).
class Mob extends Enemy {
  constructor(scene, x, y, type, art, body) {
    super(scene, x, y, type, art + '1');
    this.art = art;
    this.body.setSize(body[0], body[1]).setOffset(body[2], body[3]);
    this.dir = -1;
    this.nextAttack = scene.time.now + 900 + Math.random() * 900;
    this.play({ key: art + '_anim', startFrame: Phaser.Math.Between(0, 1) });
  }

  get player() { return this.scene.player; }

  dx() { return this.player.x - this.x; }

  // Is the player within range (and roughly at the same height)?
  near(range, height = 50) {
    const p = this.player;
    return p.canBeTargeted() && Math.abs(p.x - this.x) < range && Math.abs(p.y - this.y) < height;
  }

  speed(v) { return v * this.diff.enemySpeed; }

  walk(v, chase = 0) {
    if (chase && this.near(chase)) this.dir = this.dx() < 0 ? -1 : 1;
    this.dir = patrolDir(this, this.dir);
    this.body.setVelocityX(this.dir * this.speed(v));
    this.setFlipX(this.dir < 0);
  }

  // A shot aimed straight at the player.
  shootAt(texture, speed, opts = {}) {
    const p = this.player;
    const a = Math.atan2(p.body.center.y - this.y, p.x - this.x);
    const s = this.speed(speed);
    return new Projectile(this.scene, this.x, this.y - 2, Object.assign({
      group: this.scene.enemyProjectiles, texture, dir: Math.cos(a) < 0 ? -1 : 1,
      vx: Math.cos(a) * s, vy: Math.sin(a) * s, damage: this.def.damage, lifetime: 2600,
    }, opts));
  }

  // A shot that arcs through the air and lands on the player.
  lob(texture, t = 0.8, opts = {}) {
    const p = this.player, g = 600;
    const vx = (p.x - this.x) / t;
    const vy = ((p.body.center.y - this.y) - 0.5 * g * t * t) / t;
    return new Projectile(this.scene, this.x, this.y - 4, Object.assign({
      group: this.scene.enemyProjectiles, texture, dir: vx < 0 ? -1 : 1,
      vx, vy, gravity: g, spin: 400, damage: this.def.damage, hitsLow: true, lifetime: 2400,
    }, opts));
  }

  ready(time, every) {
    if (time < this.nextAttack) return false;
    this.nextAttack = time + every * this.diff.fireRate;
    return true;
  }

  hop(vx, vy) {
    // Don't hop off a ledge.
    const airTime = -2 * vy / 1000;
    if (!this.scene.layer.getTileAtWorldXY(this.x + vx * airTime, this.body.bottom + 4)) vx = -vx;
    this.body.setVelocity(vx, vy);
    this.setFlipX(vx < 0);
  }
}

// Flying mobs: no gravity, they go through walls.
class FlyingMob extends Mob {
  constructor(scene, x, y, type, art, body) {
    super(scene, x, y, type, art, body);
    this.body.setAllowGravity(false);
    this.homeX = x;
    this.homeY = y;
    this.t = Math.random() * 6;
  }

  get collidesWithTiles() { return false; }

  // Drift toward a point, bobbing up and down.
  drift(tx, ty, speed, delta) {
    this.t += delta / 1000;
    const v = new Phaser.Math.Vector2(tx - this.x, ty + Math.sin(this.t * 3) * 8 - this.y);
    if (v.length() > 2) v.normalize().scale(this.speed(speed));
    this.body.setVelocity(v.x, v.y);
    this.setFlipX(v.x < 0);
  }
}

// Patrols, then pounces at you.
class Werewolf extends Mob {
  constructor(scene, x, y) { super(scene, x, y, 'werewolf', 'werewolf', [14, 10, 3, 5]); }

  tick(time) {
    if (time < this.stunUntil || !this.body.blocked.down) return;
    if (this.near(this.def.pounceRange, 40) && this.ready(time, 1800)) {
      const dir = this.dx() < 0 ? -1 : 1;
      this.body.setVelocity(dir * this.speed(200), -260);
      this.setFlipX(dir < 0);
      Sfx.play('dash');
      return;
    }
    this.walk(this.def.speed, 160);
  }
}

// Shuffles toward you. Zombie zombies split into two fun sized zombies.
class Zombie extends Mob {
  constructor(scene, x, y, type = 'zombie', art = 'zombie', body = [9, 14, 2, 2]) { super(scene, x, y, type, art, body); }

  knock(dir, force) { super.knock(dir, force * (this.def.knockResist || 1)); }

  tick(time) {
    if (time < this.stunUntil) return;
    this.walk(this.def.speed, 200);
  }
}

class FunZombie extends Zombie {
  constructor(scene, x, y) { super(scene, x, y, 'funZombie', 'funZombie', [8, 9, 1, 2]); }
}

class ZombieZombie extends Zombie {
  constructor(scene, x, y) { super(scene, x, y, 'zombieZombie', 'zombieZombie', [12, 19, 3, 3]); }

  die() {
    const scene = this.scene, x = this.x, bottom = this.body.bottom;
    super.die();
    [-8, 8].forEach(off => {
      const z = new FunZombie(scene, x + off, bottom - 10);
      z.placeOnGround(bottom);
      z.body.setVelocity(off * 10, -150);
    });
  }
}

// A ghostly purple crab that drifts at you through walls and spits shards.
class CrabGhost extends FlyingMob {
  constructor(scene, x, y) {
    super(scene, x, y, 'crabGhost', 'crabGhost', [14, 8, 1, 2]);
    this.setAlpha(0.8);
  }

  tick(time, delta) {
    const p = this.player;
    if (!p.canBeTargeted() || Math.abs(this.dx()) > 260) {
      this.drift(this.homeX, this.homeY, 20, delta);
      return;
    }
    this.drift(p.x - Math.sign(this.dx()) * 50, p.y - 30, this.def.speed, delta);
    if (this.ready(time, this.def.fireRate)) {
      [-12, 0, 12].forEach(s => {
        const shot = this.shootAt('shard_purple', 150, { rotate: true, trail: 'amethyst' });
        const v = shot.body.velocity.clone().rotate(Phaser.Math.DegToRad(s));
        shot.body.setVelocity(v.x, v.y);
      });
      Sfx.play('enemyShot');
    }
  }
}

// Hopping rocks. Mystic golemites fire magic orbs when they land; golemites
// of the cave hop further and hit harder.
class HopGolemite extends Mob {
  constructor(scene, x, y, type, art) { super(scene, x, y, type, art, [10, 11, 1, 1]); this.anims.stop(); this.wasUp = false; }

  knock(dir, force) { super.knock(dir, force * this.def.knockResist); }

  tick(time) {
    if (time < this.stunUntil) return;
    const b = this.body, d = this.def;
    if (!b.blocked.down) { this.wasUp = true; return; }
    if (this.wasUp) {
      this.wasUp = false;
      this.landed();
    }
    b.setVelocityX(0);
    this.setTexture(this.art + '1');
    if (time < this.nextAttack) return;
    this.nextAttack = time + d.hopEvery;
    if (Math.abs(this.dx()) < 220) this.dir = this.dx() < 0 ? -1 : 1;
    this.hop(this.dir * this.speed(d.hopSpeed), d.hopVelocity);
    this.setTexture(this.art + '2');
  }

  landed() {}
}

class MysticGolemite extends HopGolemite {
  constructor(scene, x, y) { super(scene, x, y, 'mysticGolemite', 'mysticGolemite'); }

  landed() {
    if (!this.near(220, 120)) return;
    this.shootAt('dark_orb', 120, { trail: 'shadow' });
    Sfx.play('plasma');
  }
}

class CaveGolemite extends HopGolemite {
  constructor(scene, x, y) { super(scene, x, y, 'caveGolemite', 'caveGolemite'); }

  landed() {
    this.scene.fx('rock', this.x, this.body.bottom, 4);
  }
}

// Floats slowly toward you, fading in and out.
class LostSoul extends FlyingMob {
  constructor(scene, x, y) { super(scene, x, y, 'lostSoul', 'lostSoul', [10, 11, 1, 2]); }

  tick(time, delta) {
    const p = this.player;
    this.setAlpha(0.55 + Math.sin(time / 300) * 0.3);
    if (p.canBeTargeted() && Math.abs(this.dx()) < 220) this.drift(p.x, p.body.center.y, this.def.speed, delta);
    else this.drift(this.homeX, this.homeY, 15, delta);
  }
}

// Bobs around and sends wisps that follow you for a while.
class Spirit extends FlyingMob {
  constructor(scene, x, y) { super(scene, x, y, 'spirit', 'spirit', [10, 11, 1, 3]); this.setAlpha(0.9); }

  tick(time, delta) {
    this.drift(this.homeX + Math.sin(this.t * 0.8) * 40, this.homeY, this.def.speed, delta);
    if (this.near(230, 150) && this.ready(time, this.def.fireRate)) {
      this.shootAt('wisp', 90, { seekPlayer: true, trail: 'ghost', lifetime: 2200 });
      Sfx.play('ghost');
    }
  }
}

// A ninja that throws rocks.
class EarthNinja extends Ninja {
  constructor(scene, x, y) {
    super(scene, x, y);
    this.retype('earthNinja', 'earthNinja1');
    this.frames = { stand: 'earthNinja1', air: 'earthNinja2', throw: 'earthNinja_throw', run: 'earthNinja_anim' };
  }

  throwStar(dir) {
    const p = this.scene.player, g = 600, t = 0.7;
    const vx = (p.x - this.x) / t, vy = ((p.body.center.y - this.y) - 0.5 * g * t * t) / t;
    new Projectile(this.scene, this.x + dir * 6, this.y - 2, {
      group: this.scene.enemyProjectiles, texture: 'rock_ball', dir, vx, vy, gravity: g, spin: 500,
      damage: this.def.damage, hitsLow: true, lifetime: 2000,
    });
    Sfx.play('throw');
  }
}

// Small and quick, shoots fast arrows.
class FunSkeleton extends Mob {
  constructor(scene, x, y) { super(scene, x, y, 'funSkeleton', 'funSkeleton', [8, 10, 1, 1]); }

  tick(time) {
    if (time < this.stunUntil) return;
    if (this.near(this.def.range, 40)) {
      this.body.setVelocityX(0);
      this.setFlipX(this.dx() < 0);
      if (this.ready(time, this.def.fireRate)) {
        const dir = this.dx() < 0 ? -1 : 1;
        new Projectile(this.scene, this.x + dir * 5, this.y - 1, {
          group: this.scene.enemyProjectiles, texture: 'arrow_enemy', dir, vx: dir * this.speed(200), vy: -30,
          gravity: 70, rotate: true, damage: this.def.damage, lifetime: 2400,
        });
        Sfx.play('enemyShot');
      }
      return;
    }
    this.walk(this.def.speed);
  }
}

// A little horned imp: hops toward you and throws fireballs.
class Underling extends Mob {
  constructor(scene, x, y) { super(scene, x, y, 'underling', 'underling', [9, 10, 2, 2]); this.nextHop = 0; }

  tick(time) {
    if (time < this.stunUntil) return;
    const b = this.body;
    if (this.near(220, 120) && this.ready(time, this.def.fireRate)) {
      this.lob('ember_ball', 0.75, { trail: 'fire' });
      Sfx.play('fire');
    }
    if (!b.blocked.down) return;
    b.setVelocityX(0);
    if (time < this.nextHop) return;
    this.nextHop = time + this.def.hopEvery;
    if (Math.abs(this.dx()) < 200) this.dir = this.dx() < 0 ? -1 : 1;
    this.hop(this.dir * this.speed(70), -240);
  }
}

// A big mossy blob. Slow, tough, lobs spores.
class Mossnster extends Mob {
  constructor(scene, x, y) { super(scene, x, y, 'mossnster', 'mossnster', [16, 12, 2, 4]); }

  knock(dir, force) { super.knock(dir, force * this.def.knockResist); }

  tick(time) {
    if (time < this.stunUntil) return;
    if (this.near(200, 80) && this.ready(time, this.def.fireRate)) {
      this.lob('spore', 0.8);
      this.scene.time.delayedCall(200, () => { if (this.active && !this.dying && !this.isHeld()) this.lob('spore', 1.0); });
      Sfx.play('throw');
    }
    this.walk(this.def.speed, 150);
  }
}

// Stands still, shoots dark orbs and raises fun sized skeletons.
class Necromancer extends Mob {
  constructor(scene, x, y) { super(scene, x, y, 'necromancer', 'necromancer', [9, 16, 2, 3]); this.nextSummon = scene.time.now + 2500; }

  tick(time) {
    if (time < this.stunUntil) return;
    this.body.setVelocityX(0);
    if (!this.near(260, 120)) return;
    this.setFlipX(this.dx() < 0);
    if (this.ready(time, this.def.fireRate)) {
      this.shootAt('dark_orb', 130, { trail: 'shadow' });
      Sfx.play('plasma');
    }
    if (time > this.nextSummon) {
      this.nextSummon = time + this.def.summonEvery;
      const alive = this.scene.enemies.getChildren().filter(e => e.active && !e.dying && e.type === 'funSkeleton'
        && Math.abs(e.x - this.x) < 160).length;
      if (alive < 2) {
        const x = this.x + (this.flipX ? -14 : 14);
        const top = this.scene.groundTop(x);
        if (top < this.scene.worldH && Math.abs(top - this.body.bottom) < 4) {
          const s = new FunSkeleton(this.scene, x, top - 10);
          s.placeOnGround(top);
          this.scene.fx('ghost', x, top - 8, 10);
          Sfx.play('ghost');
        }
      }
    }
  }
}

// A ghostly horse: hovers, then gallops straight across at you.
class Nightmare extends FlyingMob {
  constructor(scene, x, y) { super(scene, x, y, 'nightmare', 'nightmare', [18, 10, 2, 3]); this.chargeUntil = 0; }

  tick(time, delta) {
    if (time < this.chargeUntil) {
      this.body.setVelocityY(0);
      if (Math.random() < 0.4) this.scene.fx('shadow', this.x - this.chargeDir * 8, this.y, 1);
      return;
    }
    if (this.chargeUntil && time >= this.chargeUntil) {
      this.chargeUntil = 0;
      this.homeX = this.x;
    }
    const p = this.player;
    if (p.canBeTargeted() && Math.abs(this.dx()) < 200 && this.ready(time, 2600)) {
      // Line up with the player's height first, then charge.
      this.homeY = p.body.center.y;
      this.chargeDir = this.dx() < 0 ? -1 : 1;
      this.scene.time.delayedCall(450, () => {
        if (!this.active || this.dying || this.isHeld()) return;
        this.chargeUntil = this.scene.time.now + 1100;
        this.body.setVelocity(this.chargeDir * this.speed(this.def.chargeSpeed), 0);
        this.setFlipX(this.chargeDir < 0);
        Sfx.play('neigh');
      });
    }
    this.drift(this.homeX, this.homeY, this.def.speed, delta);
  }
}

// Almost invisible until you get close. Then it lunges.
class Ghouler extends Mob {
  constructor(scene, x, y) { super(scene, x, y, 'ghouler', 'ghouler', [9, 14, 2, 2]); this.lungeUntil = 0; }

  tick(time) {
    if (time < this.stunUntil) return;
    const close = this.near(90, 40);
    this.setAlpha(Phaser.Math.Linear(this.alpha, close ? 1 : 0.15, 0.1));
    if (time < this.lungeUntil) return;
    if (close && this.ready(time, 1700)) {
      const dir = this.dx() < 0 ? -1 : 1;
      this.lungeUntil = time + 450;
      this.body.setVelocity(dir * this.speed(this.def.lungeSpeed), -120);
      this.setFlipX(dir < 0);
      Sfx.play('ghost');
      return;
    }
    this.walk(this.def.speed, close ? 120 : 0);
  }
}

// Looks just like a health potion. Get close and it bites!
class LieBerry extends Mob {
  constructor(scene, x, y) {
    super(scene, x, y, 'lieBerry', 'lieBerry', [10, 9, 1, 2]);
    this.disguised = true;
    this.anims.stop();
    this.setTexture('potion');
    this.untouchable = true;
  }

  tick(time) {
    if (time < this.stunUntil) return;
    const b = this.body;
    if (this.disguised) {
      b.setVelocityX(0);
      if (this.near(40, 30)) {
        this.disguised = false;
        this.untouchable = false;
        this.play('lieBerry_anim');
        this.scene.floatText(this.x, this.y - 12, 'A LIE-BERRY!', 0xff6080);
        Sfx.play('bossRoar');
      }
      return;
    }
    if (!b.blocked.down) return;
    b.setVelocityX(0);
    if (this.ready(time, 700)) {
      this.dir = this.dx() < 0 ? -1 : 1;
      this.hop(this.dir * this.speed(this.def.hopSpeed), -200);
    }
  }

  hurt(damage, dir, knockback, opts) {
    if (this.disguised) {
      this.disguised = false;
      this.untouchable = false;
      this.play('lieBerry_anim');
    }
    super.hurt(damage, dir, knockback, opts);
  }
}

// A dark knight with a shield (hits from the front do half damage) and a spear.
class DarkGuard extends Mob {
  constructor(scene, x, y) { super(scene, x, y, 'darkGuard', 'darkGuard', [10, 16, 3, 2]); this.chargeUntil = 0; }

  get facing() { return this.flipX ? -1 : 1; }

  hurt(damage, dir, knockback, opts) {
    if (dir === -this.facing && !this.isHeld()) {
      damage = Math.max(1, Math.floor(damage / 2));
      knockback *= 0.3;
      this.scene.fx('spark', this.x + this.facing * 6, this.y, 4);
    }
    super.hurt(damage, dir, knockback, opts);
  }

  tick(time) {
    if (time < this.stunUntil) return;
    const d = this.def;
    if (time < this.chargeUntil) {
      this.walk(d.chargeSpeed);
      return;
    }
    if (this.near(d.chargeRange, 30) && this.ready(time, 2000)) {
      this.dir = this.dx() < 0 ? -1 : 1;
      this.chargeUntil = time + 650;
      Sfx.play('dash');
    }
    this.walk(d.speed, 150);
  }
}

// A ghostly knight: blinks a short way toward you and fires spirit bolts.
class SpiritGuard extends Mob {
  constructor(scene, x, y) {
    super(scene, x, y, 'spiritGuard', 'spiritGuard', [9, 16, 2, 2]);
    this.setAlpha(0.85);
    this.nextBlink = scene.time.now + 2000;
  }

  tick(time) {
    if (time < this.stunUntil) return;
    const d = this.def;
    if (this.near(d.range, 50)) {
      this.body.setVelocityX(0);
      this.setFlipX(this.dx() < 0);
      if (this.ready(time, d.fireRate)) {
        const dir = this.dx() < 0 ? -1 : 1;
        new Projectile(this.scene, this.x + dir * 8, this.y - 2, {
          group: this.scene.enemyProjectiles, texture: 'laser', dir, speed: this.speed(220),
          damage: d.damage, lifetime: 2000, trail: 'ghost',
        }).setTint(0x80ffd0);
        Sfx.play('laser');
      }
      if (time > this.nextBlink && Math.abs(this.dx()) > 60) {
        this.nextBlink = time + d.blinkEvery;
        const x = this.x + Math.sign(this.dx()) * 40;
        const top = this.scene.groundTop(x);
        if (top < this.scene.worldH && Math.abs(top - this.body.bottom) < 20) {
          this.scene.fx('ghost', this.x, this.y, 8);
          this.x = x;
          this.placeOnGround(top);
          this.body.reset(this.x, this.y);
          this.scene.fx('ghost', this.x, this.y, 8);
        }
      }
      return;
    }
    this.walk(d.speed);
  }
}

Object.assign(ENEMY_CLASSES, {
  werewolf: Werewolf, zombie: Zombie, funZombie: FunZombie, crabGhost: CrabGhost, mysticGolemite: MysticGolemite,
  lostSoul: LostSoul, spirit: Spirit, earthNinja: EarthNinja, zombieZombie: ZombieZombie, caveGolemite: CaveGolemite,
  funSkeleton: FunSkeleton, underling: Underling, mossnster: Mossnster, necromancer: Necromancer, nightmare: Nightmare,
  ghouler: Ghouler, lieBerry: LieBerry, darkGuard: DarkGuard, spiritGuard: SpiritGuard,
});
