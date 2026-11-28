// Weapons and items lying in the level, or dropped by enemies.
// kind: 'coin' | 'gem' | 'potion' | 'heart' | 'weapon' | 'rune' | 'item'
const PICKUP_TEXTURES = { coin: 'coin1', gem: 'gem', potion: 'potion', heart: 'heart_container' };

class Pickup extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, kind, opts = {}) {
    const texture = kind === 'weapon' ? 'w_' + opts.weapon
      : kind === 'rune' ? 'rune_' + opts.rune
      : kind === 'item' ? 'item_' + opts.item
      : PICKUP_TEXTURES[kind];
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    scene.pickups.add(this);

    this.kind = kind;
    this.weapon = opts.weapon;
    this.rune = opts.rune;
    this.item = opts.item;
    this.value = 1;
    this.setDepth(4);
    if (kind === 'coin') this.play('coin_spin');
    if (kind === 'rune') Shaders.glow(this, RUNES[opts.rune].color, 4);
    if (kind === 'item') Shaders.glow(this, ITEMS[opts.item].color, 3);

    // Dropped loot hops out of the mob and lands in a line one tile above
    // the ground, where it floats just like the coins placed in the level.
    let landY = null, landX = opts.toX !== undefined ? opts.toX : x;
    if (opts.dropped) {
      let top = scene.groundTop(landX);
      if (top >= scene.worldH) { landX = x; top = scene.groundTop(x); }
      if (top < scene.worldH) landY = top - 8;
    }
    if (opts.dropped && landY === null) {
      // Over a pit: just fall.
      this.body.setAllowGravity(true);
      this.body.setBounce(0.35);
      this.body.setVelocity(Phaser.Math.Between(-40, 40), -160);
    } else {
      this.body.setAllowGravity(false);
      const bob = by => scene.tweens.add({ targets: this, y: by - 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      if (landY !== null) {
        // A little hop over to its spot in the line.
        const peak = Math.min(y, landY) - 18 - Math.random() * 10;
        scene.tweens.add({ targets: this, x: landX, duration: 420, ease: 'Linear' });
        scene.tweens.add({
          targets: this, y: peak, duration: 200, ease: 'Quad.out',
          onComplete: () => scene.tweens.add({ targets: this, y: landY, duration: 220, ease: 'Bounce.out', onComplete: () => bob(landY) }),
        });
      } else {
        bob(y);
      }
    }
  }
}
