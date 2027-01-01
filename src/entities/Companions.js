// Friends that travel with you: the pegasus mount and pets. None of them can
// be hurt, and enemies never aim at them. They don't use physics; they just
// follow the player around.

// The pegasus. Modes:
//   follow - flies near you, waiting (it can't be hurt)
//   ridden - you're on its back (hits take its hearts first)
//   resting- lost all its hearts; flies off and comes back later
// Every other ride (RIDES in gear.js) works the same way, with its own
// picture, speed and power (GameScene.ridePower).
class Pegasus extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y, ride = 'pegasus') {
    super(scene, x, y, RIDES[ride].tex + '1');
    scene.add.existing(this);
    this.def = RIDES[ride];
    this.setDepth(9).play(this.def.anim);
    this.hearts = this.def.hearts;
    this.nextPower = 0;
    this.mode = 'follow';
    this.returnAt = 0;
    this.t = Math.random() * 10;
  }

  update(time, delta) {
    const pl = this.scene.player;
    this.t += delta / 1000;
    if (this.mode === 'ridden') {
      const b = pl.body;
      this.setPosition(b.center.x - pl.facing * 3, b.bottom - 8).setFlipX(pl.facing < 0).setAlpha(pl.alpha);
      if (b.blocked.down) {
        if (this.anims.isPlaying && Math.abs(b.velocity.x) < 5) this.anims.stop();
        if (!this.anims.isPlaying && Math.abs(b.velocity.x) >= 5) this.play(this.def.anim);
        if (!this.anims.isPlaying) this.setTexture(this.def.tex + '2');
      } else if (!this.anims.isPlaying) {
        this.play(this.def.anim);
      }
      return;
    }
    if (!this.anims.isPlaying) this.play(this.def.anim);
    this.setAlpha(1);
    if (this.mode === 'resting') {
      if (time > this.returnAt) {
        this.mode = 'follow';
        this.hearts = this.def.hearts;
        const cam = this.scene.cameras.main;
        this.setPosition(cam.scrollX + 20, cam.scrollY - 20);
        Sfx.play(this.def.sfx);
      } else {
        this.y -= delta * 0.12;
        return;
      }
    }
    // Hover behind and above the player.
    const tx = pl.x - pl.facing * 26;
    const ty = pl.y - 34 + Math.sin(this.t * 3) * 4;
    this.x += (tx - this.x) * Math.min(1, delta * 0.004);
    this.y += (ty - this.y) * Math.min(1, delta * 0.004);
    this.setFlipX(pl.x < this.x);
  }

  rest(time) {
    this.mode = 'resting';
    this.returnAt = time + this.def.restTime;
  }
}

// Pets. Each kind has its own trick:
//   coconut - walks behind you and lobs coconuts
//   phoenix - flies above you and shoots little fireballs
//   rhino   - runs behind you and charges at mobs that come close
//   spider  - shoots sonic waves that go through mobs
//   snake   - spits water that knocks mobs back
//   unicorn - heals you
//   turtle  - puts a shield bubble around you
//   weasel  - zooms into mobs (like the rhino, but quicker)
//   eel     - zaps a mob, and the zap jumps to two more
//   lizard  - fires laser beams
// Up to four pets come along (six with the trader's reward). `slot` spaces
// them out so they don't stand on top of each other.
const FLYING_PETS = ['phoenix', 'eel'];

class Pet extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y, kind, slot = 0) {
    super(scene, x, y, PETS[kind].texture);
    scene.add.existing(this);
    this.kind = kind;
    this.def = PETS[kind];
    this.slot = slot;
    this.setDepth(9);
    this.nextAct = scene.time.now + 1000 + slot * 250;
    this.charge = null;
    this.t = slot;
    if (kind === 'phoenix') this.play('phoenix_fly');
    if (this.def.anim) this.play(this.def.anim + '_anim');
  }

  get player() { return this.scene.player; }

  update(time, delta) {
    const scene = this.scene;
    const pl = this.player;
    this.t += delta / 1000;
    const gap = this.slot * 13;
    if (FLYING_PETS.includes(this.kind)) {
      const tx = pl.x - pl.facing * (10 + gap);
      const ty = pl.y - 30 - (this.kind === 'eel' ? 6 : 0) + Math.sin(this.t * 4) * 3;
      this.follow(tx, ty, delta, 0.006);
      this.setFlipX(pl.facing < 0);
    } else if (this.charge) {
      this.updateCharge(time, delta);
      return;
    } else {
      const tx = pl.x - pl.facing * ((this.kind === 'rhino' ? 26 : 18) + gap);
      this.follow(tx, this.groundY(tx), delta, 0.005);
      this.setFlipX(pl.x < this.x);
      if (this.def.anim) {
        const moving = Math.abs(tx - this.x) > 3;
        if (moving && !this.anims.isPlaying) this.play(this.def.anim + '_anim');
        else if (!moving && this.anims.isPlaying) this.anims.stop();
      } else if (this.kind === 'rhino') {
        const moving = Math.abs(tx - this.x) > 3;
        if (moving && !this.anims.isPlaying) this.play('rhino_run');
        else if (!moving && this.anims.isPlaying) this.anims.stop();
      } else if (time > this.nextAct - 1200) {
        this.setTexture('pet_monkey1');
      }
    }
    // Too far behind (fell, or the player ran ahead): pop back next to them.
    if (Phaser.Math.Distance.Between(this.x, this.y, pl.x, pl.y) > 220) {
      this.setPosition(pl.x - pl.facing * 16, pl.y - 10);
      scene.fx('smoke', this.x, this.y, 6);
    }
    if (time > this.nextAct && !pl.dead && !scene.completing) this.act(time);
  }

  follow(tx, ty, delta, rate) {
    this.x += (tx - this.x) * Math.min(1, delta * rate);
    this.y += (ty - this.y) * Math.min(1, delta * rate * 1.5);
  }

  // Where a walking pet's feet go: on the ground under x, or level with the
  // player if there's a pit there.
  groundY(x) {
    const top = this.scene.groundTop(x);
    const pl = this.player;
    const floor = top < this.scene.worldH && top >= pl.body.bottom - 40 ? top : pl.body.bottom;
    return floor - this.height / 2;
  }

  act(time) {
    const d = this.def;
    const scene = this.scene;
    const pl = this.player;
    // Helpers that don't need a target.
    if (this.kind === 'unicorn') {
      this.nextAct = time + d.every;
      const s = scene.state;
      if (s.hp < s.maxHp) {
        s.hp++;
        scene.floatText(pl.x, pl.y - 16, '+1 HP', 0x80ff80);
        scene.fx('gold', this.x, this.y - 6, 10);
        Sfx.play('heal');
      }
      return;
    }
    if (this.kind === 'turtle') {
      this.nextAct = time + d.every;
      pl.shieldUntil = Math.max(pl.shieldUntil, time + 3000);
      scene.fx('crystal', pl.x, pl.y, 10);
      Sfx.play('shield');
      return;
    }
    const target = scene.nearestEnemy(this.x, this.y, d.range);
    if (!target) return;
    this.nextAct = time + d.every;
    const aim = (speed) => {
      const a = Math.atan2(target.body.center.y - this.y, target.x - this.x);
      return { dir: Math.cos(a) < 0 ? -1 : 1, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed };
    };
    this.setFlipX(target.x < this.x);
    if (this.kind === 'spider') {
      new Projectile(scene, this.x, this.y, Object.assign({
        group: scene.playerProjectiles, texture: 'sonic_ring', pierce: true, damage: d.damage, knockback: 60,
        lifetime: 1100, fromPet: true,
      }, aim(200)));
      Sfx.play('wave');
      return;
    }
    if (this.kind === 'snake') {
      new Projectile(scene, this.x, this.y, Object.assign({
        group: scene.playerProjectiles, texture: 'water_ball', damage: d.damage, knockback: 260, trail: 'water',
        lifetime: 1100, fromPet: true,
      }, aim(220)));
      Sfx.play('wave');
      return;
    }
    if (this.kind === 'lizard') {
      new Projectile(scene, this.x, this.y, Object.assign({
        group: scene.playerProjectiles, texture: 'laser_beam', pierce: true, damage: d.damage, knockback: 60,
        lifetime: 900, fromPet: true, rotate: true,
      }, aim(340))).setTint(0x80ff80);
      Sfx.play('laser');
      return;
    }
    if (this.kind === 'eel') {
      const g = scene.add.graphics().setDepth(18);
      let from = { x: this.x, y: this.y };
      const hit = [target];
      scene.enemies.getChildren().filter(e => e !== target && e.active && !e.dying && !e.disguised && !(e.isBoss && !e.awake)
        && Phaser.Math.Distance.Between(target.x, target.y, e.x, e.y) < 90).slice(0, 2).forEach(e => hit.push(e));
      hit.forEach(e => {
        scene.drawBolt(g, from, { x: e.x, y: e.y });
        e.hurt(d.damage, e.x < from.x ? -1 : 1, 40);
        scene.fx('zap', e.x, e.y, 6);
        from = { x: e.x, y: e.y };
      });
      scene.trackDaily('petHit');
      Sfx.play('zap');
      scene.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() });
      return;
    }
    if (this.kind === 'weasel') {
      if (Math.abs(target.x - this.x) < 200) {
        this.charge = { target, dir: target.x < this.x ? -1 : 1, until: time + 450, hit: false, speed: 380 };
        scene.fx('smoke', this.x, this.y, 6);
        Sfx.play('wind');
      }
      return;
    }
    if (this.kind === 'coconut') {
      // Lob a coconut that lands on the target.
      const t = 0.7, g = 600;
      const tx = target.x, ty = target.body.center.y;
      const vx = (tx - this.x) / t;
      const vy = ((ty - this.y) - 0.5 * g * t * t) / t;
      new Projectile(scene, this.x, this.y - 4, {
        group: scene.playerProjectiles, texture: 'coconut', dir: vx < 0 ? -1 : 1,
        vx, vy, gravity: g, spin: 500, damage: d.damage, knockback: 90, lifetime: 1600, fromPet: true,
      });
      this.setTexture('pet_monkey2').setFlipX(tx < this.x);
      Sfx.play('throw');
    } else if (this.kind === 'phoenix') {
      const a = Math.atan2(target.body.center.y - this.y, target.x - this.x);
      new Projectile(scene, this.x, this.y, {
        group: scene.playerProjectiles, texture: 'fireball_small', dir: Math.cos(a) < 0 ? -1 : 1,
        vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, damage: d.damage, knockback: 50,
        lifetime: 1200, trail: 'fire', homing: target, fromPet: true,
      });
      Sfx.play('fire');
    } else if (Math.abs(target.y - this.y) < 30 && !target.isBoss) {
      // Rhino charge along the ground.
      this.charge = { target, dir: target.x < this.x ? -1 : 1, until: time + 700, hit: false };
      this.setFlipX(this.charge.dir < 0);
      this.play('rhino_run');
      Sfx.play('dash');
    } else if (target.isBoss && Math.abs(target.x - this.x) < 60) {
      this.charge = { target, dir: target.x < this.x ? -1 : 1, until: time + 500, hit: false };
      this.play('rhino_run');
    }
  }

  updateCharge(time, delta) {
    const c = this.charge;
    this.x += c.dir * (c.speed || 260) * delta / 1000;
    const ground = this.groundY(this.x);
    if (Math.abs(ground - this.y) < 30) this.y = ground;
    if (Math.random() < 0.5) this.scene.fx('smoke', this.x - c.dir * 6, this.y + 4, 1);
    const box = this.getBounds();
    if (!c.hit) {
      this.scene.enemies.getChildren().forEach(e => {
        if (c.hit || !e.active || e.dying || (e.isBoss && !e.awake)) return;
        if (!Phaser.Geom.Intersects.RectangleToRectangle(box, e.getBounds())) return;
        c.hit = true;
        e.hurt(this.def.damage, c.dir, 260);
        this.scene.trackDaily('petHit');
        this.scene.cameras.main.shake(80, 0.005);
      });
    }
    if (time > c.until || c.hit) {
      this.charge = null;
      this.anims.stop();
      this.setTexture(this.def.texture);
    }
  }
}
