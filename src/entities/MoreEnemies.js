// The 99 new mobs, the chickens and the elemental bats. They share two
// classes; what a mob does comes from `move` in its line of data (mobs99.js).

class GroundMob extends Mob {
  constructor(scene, x, y, type) {
    super(scene, x, y, type, type, mobBox(type));
    this.move = this.def.move;
    this.chargeUntil = 0;
    this.fuseAt = 0;
  }

  knock(dir, force) { super.knock(dir, force * (this.def.knockResist || 1)); }

  // Shield mobs block hits from the front until you get behind them.
  hurt(damage, dir, knockback, opts = {}) {
    if (this.move === 'shield' && !opts.quiet && !this.isHeld() && dir && (dir > 0) !== (!this.flipX)) {
      this.scene.fx('spark', this.x - dir * 6, this.y, 4);
      damage = Math.max(1, Math.ceil(damage * 0.35));
      Sfx.play('armor');
    }
    super.hurt(damage, dir, knockback, opts);
  }

  tick(time) {
    const b = this.body, d = this.def;
    if (this.fuseAt) { this.tickFuse(time); return; }
    if (time < this.stunUntil) return;
    if (time < this.chargeUntil) {
      if (b.blocked.left || b.blocked.right || (b.blocked.down && patrolDir(this, this.dir) !== this.dir)) this.chargeUntil = 0;
      else { b.setVelocityX(this.dir * this.speed(150)); return; }
    }
    if (!b.blocked.down) return;
    switch (this.move) {
      case 'hop':
        b.setVelocityX(0);
        if (this.ready(time, 1100)) {
          const dir = this.near(150, 80) ? Math.sign(this.dx()) || 1 : (Math.random() < 0.5 ? -1 : 1);
          this.hop(dir * this.speed(70), -290);
        }
        return;
      case 'shoot':
        this.walk(d.speed, 0);
        if (this.near(190, 70) && this.ready(time, 2100)) {
          this.setFlipX(this.dx() < 0);
          this.shootAt(d.shot, 120, { rotate: d.shot === 'thorn' || d.shot === 'laser' });
          Sfx.play('enemyShot');
        }
        return;
      case 'lob':
        this.walk(d.speed, 0);
        if (this.near(180, 90) && this.ready(time, 2300)) {
          this.setFlipX(this.dx() < 0);
          this.lob(d.shot);
          Sfx.play('throw');
        }
        return;
      case 'charge':
        if (this.near(140, 30) && this.ready(time, 2400)) {
          this.dir = this.dx() < 0 ? -1 : 1;
          this.chargeUntil = time + 800;
          this.scene.fx('smoke', this.x, b.bottom, 5);
          Sfx.play('dash');
          return;
        }
        this.walk(d.speed, 0);
        return;
      case 'pounce':
        if (this.near(100, 45) && this.ready(time, 1900)) {
          const dir = this.dx() < 0 ? -1 : 1;
          this.hop(dir * this.speed(150), -250);
          Sfx.play('jump');
          return;
        }
        this.walk(d.speed, 150);
        return;
      case 'blink':
        if (this.near(170, 70) && this.ready(time, 2600)) { this.blink(); return; }
        this.walk(d.speed, 120);
        return;
      case 'bomb':
        if (this.near(34, 30)) {
          b.setVelocityX(0);
          this.fuseAt = time + 750;
          Sfx.play('type');
          return;
        }
        this.walk(d.speed * 1.3, 170);
        return;
      case 'peck':   // chickens mostly mind their own business
        if (this.ready(time, 1500)) this.dir = this.near(60, 40) ? (this.dx() < 0 ? 1 : -1) : (Math.random() < 0.5 ? -1 : 1);
        this.walk(this.near(60, 40) ? d.speed * 2.2 : d.speed, 0);
        return;
      default:
        this.walk(d.speed, this.move === 'shield' ? 170 : 130);
    }
  }

  // Jack-in-the-box style mobs: flash, then burst into shots.
  tickFuse(time) {
    this.body.setVelocityX(0);
    if (Math.floor(time / 80) % 2) this.setTintFill(0xff6040); else this.restoreTint();
    if (time < this.fuseAt) return;
    const scene = this.scene;
    Sfx.play('explosion');
    scene.fx('fire', this.x, this.y, 20);
    scene.cameras.main.shake(120, 0.008);
    for (let i = 0; i < 6; i++) {
      const a = Math.PI + i / 5 * Math.PI;
      new Projectile(scene, this.x, this.y - 4, {
        group: scene.enemyProjectiles, texture: 'ember_ball', dir: Math.cos(a) < 0 ? -1 : 1,
        vx: Math.cos(a) * 120, vy: Math.sin(a) * 160, gravity: 350, damage: 1, hitsLow: true, lifetime: 1300,
      });
    }
    this.die();
  }

  // Vanish and come back on the other side of you.
  blink() {
    const scene = this.scene, side = this.dx() < 0 ? -1 : 1;
    const x = this.player.x + side * 46;
    const top = scene.groundTop(x);
    scene.fx('shadow', this.x, this.y, 10);
    if (top >= scene.worldH || Math.abs(top - this.body.bottom) > 50) return;
    this.body.reset(x, top - 20);
    this.placeOnGround(top);
    this.dir = -side;
    scene.fx('shadow', this.x, this.y, 10);
    Sfx.play('ghost');
  }

  die() {
    const scene = this.scene, x = this.x, bottom = this.body.bottom, type = this.type;
    const split = this.move === 'split' && !this.small;
    super.die();
    if (split) {
      [-1, 1].forEach(dir => {
        const m = new GroundMob(scene, x + dir * 8, bottom - 14, type);
        m.small = true;
        m.setScale(0.7);
        m.hp = Math.ceil(m.hp * 0.3);
        m.y = bottom - 14;
        m.body.setVelocity(dir * 80, -160);
      });
    }
    if (type === 'lavaChicken') new Pickup(scene, x, bottom - 12, 'item', { item: 'lavaChicken', dropped: true, toX: x });
  }
}

class AirMob extends FlyingMob {
  constructor(scene, x, y, type) {
    super(scene, x, y, type, type, mobBox(type));
    this.move = this.def.move;
    this.swoopUntil = 0;
  }

  tick(time, delta) {
    if (time < this.stunUntil) { this.body.velocity.scale(0.9); return; }
    const d = this.def, p = this.player;
    if (time < this.swoopUntil) {
      if (d.element && Math.random() < 0.25) this.scene.fx(d.element, this.x, this.y, 1);
      return;
    }
    const over = this.near(190, 120);
    switch (this.move) {
      case 'swoop':
        if (this.near(130, 110) && this.ready(time, 2300 / (this.diff.swoop || 1))) {
          const a = Math.atan2(p.body.center.y - this.y, p.x - this.x);
          this.body.setVelocity(Math.cos(a) * this.speed(150), Math.sin(a) * this.speed(150));
          this.setFlipX(Math.cos(a) < 0);
          this.swoopUntil = time + 750;
          // Elemental bats leave a shot of their element behind.
          if (d.shot && Math.random() < 0.6) this.shootAt(d.shot, 95, { rotate: d.shot === 'shard' });
          Sfx.play('swingFast');
          return;
        }
        break;
      case 'flyshoot':
        if (over && this.ready(time, 2200)) {
          this.shootAt(d.shot, 105, { rotate: d.shot === 'shard' || d.shot === 'laser' || d.shot === 'feather' });
          Sfx.play('enemyShot');
        }
        break;
      case 'dropper':
        if (p.canBeTargeted() && Math.abs(this.dx()) < 26 && this.ready(time, 1300)) {
          this.scene.fx('smoke', this.x, this.y + 4, 2);
          new Projectile(this.scene, this.x, this.y + 6, {
            group: this.scene.enemyProjectiles, texture: d.shot, dir: 1, vx: 0, vy: 30, gravity: 380, damage: d.damage, hitsLow: true, lifetime: 2200,
          });
          Sfx.play('throw');
        }
        if (over) { this.drift(p.x, this.homeY, d.speed * 1.6, delta); return; }
        break;
      default:
        if (over) { this.drift(p.x, p.y - 4, d.speed, delta); return; }
    }
    this.drift(this.homeX + Math.sin(this.t * 0.8) * 34, this.homeY, d.speed, delta);
  }
}

function mobBox(type) { return MOB_BODIES[MOB_DATA[type][1]].box; }

Object.keys(MOB_DATA).forEach(type => {
  const Base = FLYING_ENEMIES.includes(type) ? AirMob : GroundMob;
  ENEMY_CLASSES[type] = class extends Base {
    constructor(scene, x, y) { super(scene, x, y, type); }
  };
});
