class GameScene extends Phaser.Scene {
  constructor() { super('GameScene'); }

  create() {
    // Run state lives in the registry so the UI and other scenes can read it.
    this.state = this.registry.get('state');
    this.inBonus = !!this.state.inBonus;
    this.levelIndex = this.state.level;
    this.level = this.inBonus ? BONUS_LEVEL : (this.state.custom ? customLevel(this.state.custom) : LEVELS[this.levelIndex]);
    this.hard = !!this.state.hard && !this.inBonus;   // hard mode (picked on the map)
    if (this.hard) {
      const d = this.level.difficulty;
      this.level = Object.assign({}, this.level, { difficulty: Object.assign({}, d, { enemySpeed: d.enemySpeed * HARD_MODE.speed, fireRate: d.fireRate * HARD_MODE.fireRate }) });
    }
    GameState.syncRuneHp(this.state);

    // A checkpoint is set when a boss fight starts, so dying to the boss puts
    // you back at the arena instead of the start of the level.
    const cp = this.registry.get('checkpoint');
    this.checkpoint = !this.inBonus && cp && cp.level === this.levelIndex ? cp : null;
    this.state.hp = this.state.maxHp;
    this.state.armorHp = GameState.armorPoints(this.state);
    // Snapshot used to reset the level on death.
    if (!this.checkpoint) this.registry.set('levelStart', GameState.clone(this.state));

    this.worldW = this.level.width * TILE;
    this.worldH = LEVEL_ROWS * TILE;
    this.dead = false;
    this.completing = false;
    this.melee = null;
    this.boss = null;
    this.bosses = [];
    this.portal = null;
    this.chest = null;
    this.bossStarted = false;
    this.chestReady = true;
    this.arena = this.level.boss ? { left: (this.level.width - ARENA_WIDTH) * TILE, right: this.worldW } : null;
    this.powerReady = {};     // time each superpower can be used again
    RUNE_ORDER.forEach(r => { this.powerReady[r] = 0; });
    this.lootReady = new Array(LOOT_SLOTS).fill(0);
    this.peels = [];
    this.giantUntil = this.regenUntil = this.regenAt = this.confusedUntil = this.nextConfuse = this.foodAt = 0;
    this.giant = null;
    this.timeStopUntil = 0;   // time rune / time freeze apple
    this.tornadoes = [];
    this.voidPulseUntil = 0;
    this.bonusEndsAt = 0;
    this.msgAt = 0;
    this.nextSparkle = 0;
    this.pets = [];
    this.pegasus = null;
    this.darkUntil = 0;
    this.registry.set('boss', null);

    this.createBackground();
    this.createTilemap();

    this.enemies = this.add.group({ runChildUpdate: true });
    this.pickups = this.add.group();
    this.playerProjectiles = this.add.group({ runChildUpdate: true });
    this.enemyProjectiles = this.add.group({ runChildUpdate: true });
    this.bombs = this.add.group({ runChildUpdate: true });
    this.runeWalls = this.physics.add.staticGroup();
    this.createEmitters();
    this.createSecrets();
    this.spawnEntities();
    this.createCompanions();
    this.createColliders();
    this.voidRing = this.add.circle(0, 0, 30, 0x6a2aa8, 0.12).setStrokeStyle(1, 0xb44cff, 0.9).setDepth(9).setVisible(false);
    this.darkness = this.add.image(0, 0, 'darkness').setScrollFactor(0).setDepth(89).setVisible(false);
    this.setupPeeks();
    this.timeTint = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x6050ff, 0.12)
      .setOrigin(0).setScrollFactor(0).setDepth(90).setVisible(false);

    // Camera: follows the player to the right and never scrolls back left.
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.worldW, this.worldH);
    cam.scrollX = Phaser.Math.Clamp(this.player.x - cam.width * 0.4, 0, this.worldW - cam.width);
    cam.fadeIn(300);
    Shaders.apply(this);

    this.controls = new Controls(this);
    const onResume = () => { this.controls.reset(); Music.resume(); };
    const onPause = () => Music.pause();
    this.events.on('resume', onResume);
    this.events.on('pause', onPause);
    this.events.once('shutdown', () => {
      this.events.off('resume', onResume);
      this.events.off('pause', onPause);
      Music.stop();
    });
    // Retrying from the boss checkpoint keeps the boss music going.
    Music.play(this.checkpoint ? SONGS.boss : SONGS.level);

    if (!this.scene.isActive('UIScene')) this.scene.launch('UIScene');
    this.scene.bringToTop('UIScene');
    if (InputMode.ipad) {
      if (!this.scene.isActive('TouchScene')) this.scene.launch('TouchScene');
      this.scene.bringToTop('TouchScene');
    }

    if (this.inBonus) this.banner('BONUS LEVEL', `GRAB ALL YOU CAN IN ${this.level.timeLimit} SECONDS`, 1800);
    else if (this.checkpoint) this.banner('TRY AGAIN!', this.boss ? this.boss.def.name : '', 1200);
    else this.banner(this.state.custom ? 'YOUR LEVEL' : (this.hard ? 'HARD MODE ' : '') + levelLabel(this.levelIndex), this.level.name.toUpperCase(), 1800);
    if (this.state.sandbox && !this.state.custom) this.toast('SANDBOX', InputMode.ipad ? 'TAP MOB TO SPAWN A MOB' : 'PRESS Y TO SPAWN A MOB');
  }

  // ---------------------------------------------------------------- setup

  createBackground() {
    const t = this.level.theme;
    const W = this.scale.width, H = this.scale.height;
    this.add.image(0, 0, 'sky_' + t).setOrigin(0).setDisplaySize(W, H).setScrollFactor(0).setDepth(-30);
    if (t === 2) this.add.image(380, 52, 'moon').setScrollFactor(0).setDepth(-25);
    if (t === 3) this.add.image(380, 52, 'moon').setTint(0xff5030).setScrollFactor(0).setDepth(-25);
    if (t === 6) this.add.image(400, 44, 'moon').setTint(0xe8e8ff).setScrollFactor(0).setDepth(-25);
    if (t === 7) {
      this.add.image(90, 50, 'moon').setTint(0xff9ad0).setScale(1.4).setScrollFactor(0).setDepth(-25);
      this.add.image(380, 70, 'moon').setTint(0x6ee0d0).setScale(0.7).setScrollFactor(0).setDepth(-25);
    }
    if (t === 8) this.add.image(380, 50, 'moon').setTint(0x6ee06a).setScrollFactor(0).setDepth(-25);
    this.bgFar = this.add.tileSprite(0, 0, W, H, 'bg_far_' + t).setOrigin(0).setScrollFactor(0).setDepth(-20);
    this.bgNear = this.add.tileSprite(0, 0, W, H, 'bg_near_' + t).setOrigin(0).setScrollFactor(0).setDepth(-10);
  }

  createTilemap() {
    const rows = this.level.map;
    const base = this.level.theme * 3;
    const data = rows.map((row, y) => [...row].map((ch, x) => {
      if (ch === '#') return (y > 0 && rows[y - 1][x] === '#') ? base + 1 : base;
      if (ch === '=') return base + 2;
      return -1;
    }));
    this.map = this.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
    const tileset = this.map.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0);
    this.layer = this.map.createLayer(0, tileset, 0, 0);
    this.layer.setCollisionByExclusion([-1]);
  }

  createEmitters() {
    const make = (tint, extra = {}) => this.add.particles(0, 0, 'px', Object.assign({
      speed: { min: 40, max: 130 },
      angle: { min: 0, max: 360 },
      lifespan: { min: 250, max: 520 },
      scale: { start: 1, end: 0 },
      gravityY: 300,
      tint,
      emitting: false,
    }, extra)).setDepth(20);
    const floaty = { speed: { min: 10, max: 60 }, gravityY: -40, lifespan: { min: 250, max: 500 } };
    this.emitters = {
      spark: make(0xffffff),
      goo: make([0x4fc24a, 0xa8f08a]),
      purple: make([0x7b4fb8, 0x40246a]),
      bone: make([0xe8e2c8, 0xb5ac8c]),
      gold: make([0xffcd3a, 0xffffff], { speed: { min: 60, max: 180 }, gravityY: 200 }),
      fire: make([0xf77622, 0xffcd3a, 0xe43b44], { speed: { min: 5, max: 50 }, lifespan: { min: 150, max: 300 }, gravityY: -60 }),
      blood: make([0xe43b44, 0x9e2835]),
      crystal: make([0x4dd2ff, 0xb8f0ff, 0x2a8fb8]),
      rock: make([0x7a6e64, 0x4e443e, 0x3d9a45]),
      smoke: make([0x3a3a4a, 0x5a5a6a, 0x8a8a9a], floaty),
      shadow: make([0xb44cff, 0x6a2aa8, 0x17121f], floaty),
      ember: make([0xff6a00, 0xffcd3a, 0x2e2442]),
      water: make([0x3a8fff, 0xb8e0ff, 0x1a4a9a]),
      ice: make([0xe8f8ff, 0x90d8ff, 0x4dd2ff], { gravityY: 120 }),
      ghost: make([0x9adfa0, 0xe8fff0], floaty),
      glitch: make([0xff3ad0, 0x00e0ff, 0x1a1c2c], { gravityY: 0, lifespan: { min: 120, max: 300 } }),
      zap: make([0xfff2a0, 0xffffff, 0xffcd3a], { speed: { min: 60, max: 200 }, gravityY: 0, lifespan: { min: 100, max: 220 } }),
      amethyst: make([0xb44cff, 0xe0b0ff, 0x6a2aa8]),
      feathers: make([0xffffff, 0xf8f4e8, 0xe8dcc0], { speed: { min: 20, max: 80 }, gravityY: 60, lifespan: { min: 500, max: 900 } }),
      confetti: make([0xe43b44, 0xffcd3a, 0x4fc24a, 0x4dd2ff, 0xff5a8a, 0xb44cff, 0xffffff], {
        speed: { min: 60, max: 200 }, gravityY: 260, lifespan: { min: 600, max: 1100 }, scale: { start: 1.2, end: 0.6 },
      }),
    };
  }

  fx(name, x, y, count) {
    (this.emitters[name] || this.emitters.spark).explode(count, x, y);
  }

  // Fake walls and rune vaults. Both are drawn on top of the player so you
  // disappear into them; they turn see-through while you're inside.
  createSecrets() {
    this.secrets = (this.level.secrets || []).map(r => this.makeFakeBlock(r, 'tiles_fake'));
    (this.level.runeWalls || []).forEach(([x0, y0, x1, y1, rune]) => {
      if (this.state.runes.includes(rune)) {
        const s = this.makeFakeBlock([x0, y0, x1, y1], 'runewall');
        s.images.forEach(img => img.setTint(0x9080b0));
        this.secrets.push(s);
        return;
      }
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const wall = this.runeWalls.create(x * TILE + 8, y * TILE + 8, 'runewall').setDepth(2);
          wall.rune = rune;
          wall.setTint(RUNES[rune].color);
        }
      }
    });
  }

  makeFakeBlock([x0, y0, x1, y1], texture) {
    const base = this.level.theme * 3;
    const images = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const frame = texture === 'tiles_fake' ? (y === y0 ? base : base + 1) : undefined;
        images.push(this.add.image(x * TILE + 8, y * TILE + 8, texture, frame).setDepth(12));
      }
    }
    const rect = new Phaser.Geom.Rectangle(x0 * TILE, y0 * TILE, (x1 - x0 + 1) * TILE, (y1 - y0 + 1) * TILE);
    return { rect, images, alpha: 1, found: false };
  }

  // Top of the ground (in pixels) in the column under world x.
  groundTop(px) {
    const tx = Phaser.Math.Clamp(Math.floor(px / TILE), 0, this.level.width - 1);
    for (let y = 0; y < LEVEL_ROWS; y++) if (this.level.map[y][tx] === '#') return y * TILE;
    return this.worldH;
  }

  spawnEntities() {
    const arenaCol = this.arena ? this.level.width - ARENA_WIDTH : Infinity;
    this.level.map.forEach((row, ty) => {
      [...row].forEach((ch, tx) => {
        // Respawning at the boss: skip everything before the arena.
        if (this.checkpoint && tx < arenaCol && ch !== 'P') return;
        const x = tx * TILE + TILE / 2;
        const cy = ty * TILE + TILE / 2;
        const bottom = (ty + 1) * TILE;
        if (ch === 'P') {
          this.spawnPoint = { x, y: bottom - 10 };
        } else if (ch === 'C') {
          this.chest = this.physics.add.staticImage(x, bottom - 7, 'chest_closed').setDepth(3);
        } else if (ch === 'K') {
          this.boss = new BOSS_CLASSES[this.level.boss](this, x, cy);
          if (this.boss.collidesWithTiles) this.boss.placeOnGround(bottom);
          this.bosses.unshift(this.boss);
        } else if (ch === '&' && this.level.boss2) {
          const second = new BOSS_CLASSES[this.level.boss2](this, x, cy);
          if (second.collidesWithTiles) second.placeOnGround(bottom);
          this.bosses.push(second);
        } else if (ENEMY_CHARS[ch]) {
          const type = ENEMY_CHARS[ch];
          const e = new ENEMY_CLASSES[type](this, x, FLYING_ENEMIES.includes(type) ? cy : bottom - 8);
          if (e.collidesWithTiles) e.placeOnGround(bottom);
        } else if (ch === 'o') {
          new Pickup(this, x, cy, 'coin');
        } else if (ch === 'G') {
          new Pickup(this, x, cy, 'gem');
        } else if (ch === 'h') {
          new Pickup(this, x, cy, 'potion');
        } else if (ch === 'H') {
          new Pickup(this, x, cy, 'heart');
        } else if (ch === 'r') {
          if (!this.state.runes.includes(this.level.rune)) new Pickup(this, x, cy, 'rune', { rune: this.level.rune });
        } else if (ch === 'Q') {
          if (!this.state.bonusDone) {
            this.portal = this.physics.add.staticSprite(x, cy, 'portal1').setDepth(3).play('portal_spin');
            Shaders.glow(this.portal, 0xb44cff, 4);
          }
        } else if (WEAPON_CHARS[ch]) {
          // Weapons are only sold in the shop now: a gem waits here instead.
          new Pickup(this, x, cy, 'gem');
        }
      });
    });
    if (this.boss && this.chest) {
      this.chest.setVisible(false);
      this.chestReady = false;
    }
    if (this.checkpoint) this.spawnPoint = { x: this.checkpoint.x, y: this.groundTop(this.checkpoint.x) - 10 };
    const tex = ensurePlayerTextures(this, Profile.get().skin, this.state.armor);
    this.player = new Player(this, this.spawnPoint.x, this.spawnPoint.y, tex);
  }

  // Your pet and the pegasus (both bought in the shop) come along.
  createCompanions() {
    const { x, y } = this.spawnPoint;
    this.pets = Pets.active(this.state).map((k, i) => new Pet(this, x - 16 - i * 12, y, k, i));
    const ride = Pets.ride(this.state);
    if (ride) this.pegasus = new Pegasus(this, x - 26, y - 34, ride);
  }

  createColliders() {
    const p = this.physics;
    this.playerTiles = p.add.collider(this.player, this.layer, (pl, tile) => this.checkTileContact(tile));
    this.playerWalls = p.add.collider(this.player, this.runeWalls, (pl, wall) => this.hitRuneWall(wall));
    p.add.collider(this.enemies, this.layer, null, e => e.collidesWithTiles && !e.caught);
    p.add.collider(this.enemies, this.runeWalls, null, e => e.collidesWithTiles && !e.caught);
    p.add.collider(this.pickups, this.layer);
    p.add.collider(this.bombs, this.layer);
    p.add.collider(this.bombs, this.runeWalls);
    [this.playerProjectiles, this.enemyProjectiles].forEach(g => {
      p.add.collider(g, this.layer, proj => proj.impact(), proj => !proj.ghost);
      p.add.collider(g, this.runeWalls, proj => proj.impact(), proj => !proj.ghost);
    });

    p.add.overlap(this.player, this.enemies, (pl, e) => this.touchEnemy(e));
    p.add.overlap(this.player, this.enemyProjectiles, (pl, proj) => {
      if (!proj.active || proj.caughtBy || this.player.isInvulnerable(this.time.now)) return;
      // Crouching ducks under flying shots. Falling rocks and ground tremors still hit.
      if (this.player.crouching && !proj.hitsLow) return;
      this.damagePlayer(proj.damage, proj.x);
      proj.impact();
    });
    p.add.overlap(this.playerProjectiles, this.enemies, (proj, e) => {
      if (!proj.active || e.dying || e.caught) return;
      if (proj.pierce) {
        if (proj.hits.has(e)) return;
        proj.hits.add(e);
        this.projectileHit(proj, e);
        return;
      }
      this.projectileHit(proj, e);
      proj.impact();
    });
    // The boom-arang grabs coins; the tidal wave washes away enemy shots.
    p.add.overlap(this.playerProjectiles, this.pickups, (proj, item) => {
      if (proj.collects && (item.kind === 'coin' || item.kind === 'gem')) this.collect(item);
    });
    p.add.overlap(this.playerProjectiles, this.enemyProjectiles, (proj, shot) => {
      if (proj.sweeps && !shot.caughtBy) shot.impact();
    });
    p.add.overlap(this.bombs, this.enemies, (bomb, e) => {
      if (!e.dying && !e.caught && !(e.isBoss && !e.awake)) bomb.explode();
    });
    p.add.overlap(this.player, this.pickups, (pl, item) => this.collect(item));
    p.add.overlap(this.player, this.chest, () => {
      if (this.chestReady) this.reachChest();
    });
    if (this.portal) p.add.overlap(this.player, this.portal, () => this.enterPortal());
  }

  projectileHit(proj, e) {
    e.lastHitBy = proj.weaponKey;
    e.hurt(proj.damage, proj.dir, proj.knockback);
    if (proj.fromPet) this.trackDaily('petHit');
    if (proj.weaponKey) this.onWeaponHit(e, proj.weaponKey, proj.damage, proj.dir);
    if (proj.burn && e.active && !e.dying) e.ignite(proj.burn);
    if (proj.weaponKey === 'bananaGun') this.dropPeel(e.x, e.y, proj.damage);
    if (proj.freeze && e.active && !e.dying) {
      e.immobilize(proj.freeze, 'ice');
      this.fx('ice', e.x, e.y, 8);
      Sfx.play('frozen');
      this.trackDaily('freeze');
    }
  }

  // ------------------------------------------------- platform death rule

  // Called for every tile the player is separated from. Landing on top is
  // safe; touching a tile from the side or from below kills the player.
  // Clipping just the corner of a tile bounces you off instead.
  checkTileContact(tile) {
    if (this.dead || this.completing) return;
    const pl = this.player;
    const b = pl.body;
    const top = tile.pixelY;
    const bottom = top + TILE;
    const left = tile.pixelX;
    const right = left + TILE;
    const getTile = (dx, dy) => this.layer.getTileAt(tile.x + dx, tile.y + dy);
    const above = getTile(0, -1);
    const below = getTile(0, 1);

    if (b.bottom <= top + 1) return;              // standing on top: safe

    if (b.top >= bottom - 1) {                    // hit from below
      // Only the edge of your head clipped an outer corner: bounce away.
      const overlap = Math.min(b.right, right) - Math.max(b.left, left);
      const dir = b.center.x < left + TILE / 2 ? -1 : 1;
      if (overlap <= 4 && !getTile(dir, 0)) {
        pl.bounce(dir * 120, 80);
        return;
      }
      this.killPlayer();
      return;
    }

    // Side contact. Forgive clipping just the top corner of a ledge (a few
    // pixels short of landing) by popping the player up onto it.
    if (!above && b.bottom - top <= 5 && b.velocity.y >= -60) {
      b.y = top - b.height;
      b.velocity.y = 0;
      return;
    }
    // A little deeper than that, or the bottom corner of a floating stone:
    // bounce back off the corner.
    const away = b.center.x < left + TILE / 2 ? -1 : 1;
    if ((!above && b.bottom - top <= 10) || (!below && bottom - b.top <= 6)) {
      pl.bounce(away * PLAYER_CFG.bounceSpeed, !above && b.bottom - top <= 10 ? -220 : 60);
      return;
    }
    this.killPlayer();
  }

  hitRuneWall(wall) {
    if (this.dead || this.completing) return;
    const b = this.player.body;
    if (b.bottom <= wall.body.top + 1) return;    // standing on top is fine
    const dir = this.player.x < wall.x ? -1 : 1;
    this.player.bounce(dir * PLAYER_CFG.bounceSpeed, -150);
    const r = RUNES[wall.rune];
    this.message(wall.x, wall.y - 14, 'NEEDS THE ' + r.name, r.color);
  }

  // ---------------------------------------------------------------- update

  update(time, delta) {
    const c = this.controls;
    if (c.pressed('pause') && !this.dead && !this.completing) {
      this.pauseGame();
      return;
    }
    if (c.pressed('shaders')) {
      Shaders.toggle();
      Shaders.apply(this);
      this.floatText(this.player.x, this.player.y - 20, Shaders.label(), 0xffffff);
    }
    if (!this.dead && !this.completing) {
      this.state.time += delta;
      this.updateWeaponKeys();
      this.updatePowers(time);
      this.updateLoot(time);
      this.updatePeels(time);
      if (this.pegasus && this.player.riding) this.ridePower(this.pegasus, time);
      if (c.pressed('pegasus')) this.togglePegasus(time);
      if (c.pressed('spawn')) this.sandboxSpawn();
    }

    this.player.update(time, c);
    this.updateDashAttack();
    this.updateMelee(time);
    this.updateVoid(time);
    this.tornadoes.slice().forEach(t => t.update(time, delta));
    if (this.pegasus) this.pegasus.update(time, delta);
    this.pets.forEach(pet => pet.update(time, delta));
    this.updateDarkness(time);
    this.updatePeeks(time);
    this.updateCamera();
    this.updateSecrets(time);
    this.updateBossTrigger(time);
    this.timeTint.setVisible(this.timeStopped(time));

    if (this.inBonus && !this.completing) {
      if (!this.bonusEndsAt) this.bonusEndsAt = time + this.level.timeLimit * 1000;
      if (time > this.bonusEndsAt) this.finishBonus(false);
    }
    if (!this.dead && this.player.body.blocked.down) this.lastSafe = { x: this.player.x, y: this.player.y };
    if (!this.dead && this.player.body.top > this.worldH) this.killPlayer();
  }

  pauseGame() {
    if (this.dead || this.completing || !this.scene.isActive()) return;
    Sfx.play('pause');
    this.scene.launch('PauseScene');
    this.scene.bringToTop('PauseScene');
    this.scene.pause();
  }

  // Stop the HUD and touch buttons, then go to another scene.
  leaveTo(key, data) {
    this.scene.stop('UIScene');
    this.scene.stop('TouchScene');
    this.scene.start(key, data);
  }

  updateCamera() {
    const cam = this.cameras.main;
    if (!this.dead) {
      const target = this.player.x - cam.width * 0.4;
      let scroll = Math.max(cam.scrollX, target);
      // During a boss fight the camera settles on the arena.
      if (this.bossStarted) scroll = Math.max(scroll, cam.scrollX + (this.arena.left - cam.scrollX) * 0.08);
      cam.scrollX = Phaser.Math.Clamp(scroll, 0, this.worldW - cam.width);

      // The player can't walk back past the camera's left edge, or off the right end.
      const b = this.player.body;
      if (b.left < cam.scrollX) {
        this.player.x += cam.scrollX - b.left;
        if (b.velocity.x < 0) b.setVelocityX(0);
      }
      if (b.right > this.worldW) {
        this.player.x -= b.right - this.worldW;
        if (b.velocity.x > 0) b.setVelocityX(0);
      }
    }
    this.bgFar.tilePositionX = cam.scrollX * 0.15;
    this.bgNear.tilePositionX = cam.scrollX * 0.4;
  }

  updateSecrets(time) {
    const pb = this.player.body;
    const pr = new Phaser.Geom.Rectangle(pb.x, pb.y, pb.width, pb.height);
    this.secrets.forEach(s => {
      const inside = Phaser.Geom.Intersects.RectangleToRectangle(s.rect, pr);
      if (inside && !s.found) {
        s.found = true;
        Sfx.play('secret');
        this.addScore(50, s.rect.centerX, s.rect.y - 6);
        this.floatText(s.rect.centerX, s.rect.y - 16, 'SECRET!', 0xffe080);
        this.trackDaily('secret');
      }
      s.alpha += ((inside ? 0.3 : 1) - s.alpha) * 0.2;
      s.images.forEach(img => img.setAlpha(s.alpha));
    });
    // A faint sparkle hints at undiscovered fake walls.
    if (time > this.nextSparkle) {
      this.nextSparkle = time + 700;
      const hidden = this.secrets.filter(s => !s.found);
      if (hidden.length) {
        const s = Phaser.Utils.Array.GetRandom(hidden);
        this.fx('spark', s.rect.x + Math.random() * s.rect.width, s.rect.y + Math.random() * s.rect.height, 1);
      }
    }
  }

  updateWeaponKeys() {
    WEAPON_ORDER.forEach(w => {
      if (this.controls.pressed('weapon_' + w)) this.selectWeapon(w);
    });
    if (this.controls.pressed('nextWeapon')) {
      const owned = WEAPON_ORDER.filter(w => this.state.owned.includes(w));
      this.selectWeapon(owned[(owned.indexOf(this.state.weapon) + 1) % owned.length]);
    }
  }

  // Switch weapons (keys, TAB, or tapping the weapon bar).
  selectWeapon(w) {
    if (this.dead || this.completing) return;
    if (!this.state.owned.includes(w)) {
      Sfx.play('error');
      this.message(this.player.x, this.player.y - 14, 'NO ' + WEAPONS[w].name, 0xff8080);
    } else if (this.state.weapon !== w) {
      this.state.weapon = w;
      Sfx.play('select');
      this.floatText(this.player.x, this.player.y - 14, WEAPONS[w].name, 0xffffff);
    }
  }

  // ---------------------------------------------------------- superpowers

  updatePowers(time) {
    RUNE_ORDER.forEach(r => {
      if (this.controls.pressed('rune_' + r)) this.usePower(r, time);
    });
  }

  usePower(rune, time = this.time.now) {
    const def = RUNES[rune];
    const pl = this.player;
    if (this.dead || this.completing) return;
    if (!this.state.runes.includes(rune)) {
      Sfx.play('error');
      this.message(pl.x, pl.y - 14, 'FIND THE ' + def.name, 0xff8080);
      return;
    }
    if (time < this.powerReady[rune]) {
      Sfx.play('error');
      return;
    }
    this.powerReady[rune] = time + def.cooldown;
    Sfx.play('power');
    this.floatText(pl.x, pl.y - 18, def.power, def.color);
    this.trackDaily('power');

    if (rune === 'earth') {
      pl.stoneUntil = time + def.duration;
      this.fx('rock', pl.x, pl.y, 16);
      this.cameras.main.shake(150, 0.006);
    } else if (rune === 'crystal') {
      const damage = def.damage + GameState.bonuses(this.state).power;
      for (let i = 0; i < def.shards; i++) {
        const a = (i / def.shards) * Math.PI * 2;
        new Projectile(this, pl.x, pl.body.center.y, {
          group: this.playerProjectiles,
          texture: 'shard',
          dir: Math.cos(a) < 0 ? -1 : 1,
          vx: Math.cos(a) * 260,
          vy: Math.sin(a) * 260,
          rotate: true,
          pierce: true,
          trail: 'crystal',
          damage,
          knockback: 120,
          lifetime: 650,
        });
      }
    } else if (rune === 'shadow') {
      const view = this.cameras.main.worldView;
      this.cameras.main.flash(350, 140, 60, 220);
      this.cameras.main.shake(300, 0.012);
      this.enemyProjectiles.getChildren().slice().forEach(p => p.impact());
      this.enemies.getChildren().slice().forEach(e => {
        if (e.active && !e.dying && view.contains(e.x, e.y)) {
          this.fx('shadow', e.x, e.y, 10);
          e.hurt(def.damage, e.x < pl.x ? -1 : 1, 200);
        }
      });
    } else {
      this.castRune(rune, def, time);   // the newer runes (GameMagic.js)
    }
  }

  // ---------------------------------------------------------------- combat

  touchEnemy(e) {
    if (e.dying || e.untouchable || e.caught || (e.isBoss && !e.awake)) return;
    // Frozen or stunned mobs (and everything during a time stop) are harmless.
    if (e.isHeld()) return;
    const time = this.time.now;
    if (this.player.stoneActive(time)) {
      // Stone Skin: enemies you touch get hurt instead.
      if (!e.stoneHitAt || time > e.stoneHitAt) {
        e.stoneHitAt = time + 400;
        e.hurt(2, e.x < this.player.x ? -1 : 1, 160);
      }
      return;
    }
    this.damagePlayer(e.def.damage, e.x);
  }

  // The closest enemy that can be hit, on screen and within range.
  nearestEnemy(x, y, range) {
    const view = this.cameras.main.worldView;
    let best = null, bestD = range;
    this.enemies.getChildren().forEach(e => {
      if (!e.active || e.dying || e.caught || e.disguised || (e.isBoss && (!e.awake || e.untouchable))) return;
      if (e.x < view.left - 8 || e.x > view.right + 8) return;
      const d = Phaser.Math.Distance.Between(x, y, e.x, e.y);
      if (d < bestD) {
        best = e;
        bestD = d;
      }
    });
    return best;
  }

  startMelee(weapon, damage) {
    if (this.melee && this.melee.slash.active) this.melee.slash.destroy();
    const slash = this.add.image(0, 0, 'slash').setDepth(11).setTint(weapon.slashTint);
    const grow = 1 + 0.15 * GameState.wup(this.state, weapon.key, 'aoe');
    slash.setScale(weapon.reach * grow / 16, weapon.height * grow / 16);
    this.meleeExtras(weapon, damage);
    this.tweens.add({ targets: slash, alpha: 0, duration: weapon.duration + 80, onComplete: () => slash.destroy() });
    this.melee = { weapon, damage, until: this.time.now + weapon.duration, hit: new Set(), slash };
    this.updateMelee(this.time.now);
  }

  updateMelee(time) {
    const m = this.melee;
    if (!m) return;
    const w = m.weapon;
    const b = this.player.body;
    const f = this.player.facing;
    const cy = this.player.riding ? b.top + 8 : b.center.y;
    // AREA OF EFFECT makes melee swings bigger.
    const grow = 1 + 0.15 * GameState.wup(this.state, w.key, 'aoe');
    const reach = w.reach * grow, height = w.height * grow;
    const rect = new Phaser.Geom.Rectangle(f > 0 ? b.right - 2 : b.left - reach + 2, cy - height / 2, reach, height);
    if (m.slash.active) {
      m.slash.setPosition(rect.centerX, rect.centerY).setFlipX(f < 0);
    }
    if (time > m.until) {
      this.melee = null;
      return;
    }
    const overlaps = obj => {
      const ob = obj.body;
      return Phaser.Geom.Intersects.RectangleToRectangle(rect, new Phaser.Geom.Rectangle(ob.x, ob.y, ob.width, ob.height));
    };
    this.enemies.getChildren().slice().forEach(e => {
      if (!e.active || e.dying || e.caught || m.hit.has(e) || !overlaps(e)) return;
      m.hit.add(e);
      e.lastHitBy = w.key;
      e.hurt(m.damage, f, w.knockback);
      this.onWeaponHit(e, w.key, m.damage, f);
      if (w.shake) this.cameras.main.shake(110, 0.008);
      // The hammer sometimes stuns (more often with its STUN upgrade).
      const stunLv = w.key === 'hammer' ? GameState.wup(this.state, 'hammer', 'special') : 0;
      if (w.stunChance && e.active && !e.dying && !(e.isBoss && !e.awake) && Math.random() < w.stunChance + stunLv * 0.12) {
        e.immobilize(w.stunTime + stunLv * 400, 'stun');
        Sfx.play('stun');
        this.floatText(e.x, e.y - e.height / 2 - 8, 'STUNNED!', 0xffe080);
        this.trackDaily('stun');
      }
    });
    // Melee swings also knock enemy shots out of the air.
    this.enemyProjectiles.getChildren().slice().forEach(proj => {
      if (proj.active && !proj.caughtBy && overlaps(proj)) proj.impact();
    });
  }

  // Ranged weapons aim at the nearest enemy; with nobody around they fire
  // straight ahead.
  fireWeapon(weapon, damage) {
    const pl = this.player;
    const f = pl.facing;
    const x = pl.x + f * 8;
    const y = (pl.riding ? pl.body.top + 8 : pl.body.center.y) + 1;
    const target = this.nearestEnemy(x, y, 300);
    switch (weapon.style) {
      case 'bomb': {
        const dir = target ? (target.x < x ? -1 : 1) : f;
        new Bomb(this, x, y - 2, dir, weapon, damage);
        return;
      }
      case 'boomerang': {
        let a = f > 0 ? 0 : Math.PI;
        if (target) a = Math.atan2(target.body.center.y - y, target.x - x);
        new Boomerang(this, x, y, Math.cos(a) * weapon.speed, Math.sin(a) * weapon.speed, weapon, damage);
        return;
      }
      case 'earth': this.quake(weapon, damage); return;
      case 'air': new Tornado(this, x + f * 6, y - 2, f, weapon, damage); return;
      case 'lightning': this.castLightning(weapon, damage); return;
      case 'void': this.pulseVoid(weapon); return;
    }
    const opts = {
      group: this.playerProjectiles,
      texture: weapon.projectile,
      dir: f,
      speed: weapon.speed,
      damage,
      knockback: weapon.knockback,
      lifetime: weapon.lifetime,
      trail: weapon.projectile === 'fireball' ? true : (weapon.style === 'ice' ? 'ice' : false),
      freeze: weapon.freeze,
      weaponKey: weapon.key,
    };
    if (weapon.style === 'thrown') {
      let vx = f * weapon.speed;
      if (target) {
        const dx = target.x - x;
        vx = Phaser.Math.Clamp(dx / 0.6, -260, 260);
        if (Math.abs(vx) < 60) vx = (dx < 0 ? -1 : 1) * 60;
      }
      Object.assign(opts, { dir: vx < 0 ? -1 : 1, vx, vy: weapon.lift, gravity: weapon.gravity, spin: (vx < 0 ? -1 : 1) * 900, pierce: weapon.pierce });
    } else if (target) {
      const a = Math.atan2(target.body.center.y - y, target.x - x);
      Object.assign(opts, {
        dir: Math.cos(a) < 0 ? -1 : 1,
        vx: Math.cos(a) * weapon.speed,
        vy: Math.sin(a) * weapon.speed,
        rotate: weapon.projectile !== 'fireball',
        homing: target,
      });
    } else {
      opts.rotate = weapon.projectile !== 'fireball';
      opts.vx = f * weapon.speed;
    }
    new Projectile(this, x, y, opts);
  }

  // Bomb blast: hurts every enemy in range and destroys enemy shots.
  explode(x, y, radius, damage, knockback, weaponKey) {
    Sfx.play('explosion');
    this.cameras.main.shake(200, 0.012);
    this.fx('fire', x, y, 24);
    this.fx('smoke', x, y, 12);
    this.fx('spark', x, y, 10);
    const ring = this.add.circle(x, y, 4, 0xffcd3a, 0.8).setDepth(19);
    this.tweens.add({ targets: ring, scale: radius / 4, alpha: 0, duration: 250, onComplete: () => ring.destroy() });
    this.enemies.getChildren().slice().forEach(e => {
      if (!e.active || e.dying) return;
      if (Phaser.Math.Distance.Between(x, y, e.x, e.y) > radius + e.body.width / 2) return;
      e.hurt(damage, e.x < x ? -1 : 1, knockback);
      if (weaponKey) this.onWeaponHit(e, weaponKey, damage, e.x < x ? -1 : 1, true);
    });
    this.enemyProjectiles.getChildren().slice().forEach(p => {
      if (Phaser.Math.Distance.Between(x, y, p.x, p.y) <= radius) p.impact();
    });
  }

  damagePlayer(amount, fromX) {
    const time = this.time.now;
    amount += this.extraHurt();
    if (this.completing || this.player.isInvulnerable(time)) return;
    if (this.state.god) {
      this.player.onHurt(time, fromX);
      this.fx('spark', this.player.x, this.player.y, 6);
      return;
    }
    // Riding: the pegasus takes the hit.
    if (this.player.riding && this.pegasus) {
      this.hurtPegasus(time, fromX);
      return;
    }
    const s = this.state;
    // Armor's shield hearts soak up damage first.
    const absorbed = Math.min(s.armorHp, amount);
    s.armorHp -= absorbed;
    s.hp = Math.max(0, s.hp - (amount - absorbed));
    if (absorbed > 0) {
      Sfx.play('armor');
      this.fx('crystal', this.player.x, this.player.y, 8);
    } else {
      this.fx('blood', this.player.x, this.player.y, 8);
    }
    if (s.hp <= 0) {
      this.killPlayer();
      return;
    }
    if (absorbed < amount) Sfx.play('hurt');
    this.cameras.main.shake(140, 0.01);
    this.player.onHurt(time, fromX);
  }

  killPlayer() {
    if (this.dead || this.completing) return;
    // Sandbox god mode: you can't die. Falling puts you back where you stood.
    if (this.state.god) {
      const pl = this.player;
      if (pl.body.top > this.worldH - 4 && this.lastSafe) {
        pl.setPosition(this.lastSafe.x, this.lastSafe.y - 20);
        pl.body.reset(pl.x, pl.y);
      } else {
        pl.bounce(-pl.facing * PLAYER_CFG.bounceSpeed, -160);
      }
      return;
    }
    this.dead = true;
    this.player.dead = true;
    this.state.hp = 0;
    this.melee = null;
    if (this.player.riding) {
      this.player.setRiding(false);
      if (this.pegasus) this.pegasus.mode = 'follow';
    }
    Sfx.play('death');
    // Lost to the boss: the fail song, once. Then the boss song comes back.
    if (this.bossStarted) Music.playOnce(SONGS.fail);
    this.updateGiant(Infinity);
    this.cameras.main.shake(250, 0.015);
    this.fx('blood', this.player.x, this.player.y, 16);
    Profile.save();

    // Classic death hop, falling through the floor.
    this.playerTiles.active = false;
    this.playerWalls.active = false;
    this.player.anims.stop();
    this.player.setTexture(this.player.tex + '_jump').setTint(0xff6060).setAlpha(1);
    this.player.body.setAllowGravity(true);
    this.player.body.setVelocity(0, -240);
    this.tweens.add({ targets: this.player, angle: 180 * -this.player.facing, duration: 600 });

    const cp = this.registry.get('checkpoint');
    const atBoss = cp && cp.level === this.levelIndex && !this.inBonus;
    this.banner('YOU DIED', atBoss ? 'BACK TO THE BOSS...' : 'BACK TO THE START...', 1400);
    this.time.delayedCall(1500, () => {
      this.cameras.main.fadeOut(300);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        // Respawn with the state from when the level (or boss fight) began.
        // The run timer keeps counting.
        const restored = GameState.clone(this.registry.get('levelStart'));
        restored.time = this.state.time;
        this.registry.set('state', restored);
        this.scene.restart();
      });
    });
  }

  // Loot pops out and lands in a little heap: things on the ground may lie on
  // top of each other.
  dropLoot(enemy) {
    const d = enemy.def;
    const between = range => (range ? Phaser.Math.Between(range[0], range[1]) : 0);
    // Mobs finished off by the lightning wand drop more coins (GOLD RUSH).
    const rush = enemy.lastHitBy === 'lightningWand' ? 1 + GameState.wup(this.state, 'lightningWand', 'special') : 1;
    const drops = [];
    const n = between(d.coins) * rush;
    for (let i = 0; i < n; i++) drops.push(['coin']);
    const gems = between(d.gems);
    for (let i = 0; i < gems; i++) drops.push(['gem']);
    if (Math.random() < d.potionChance) drops.push(['potion']);
    if (!enemy.isBoss && Math.random() < ITEM_DROP_CHANCE) drops.push(['item', { item: Phaser.Utils.Array.GetRandom(ITEM_ORDER) }]);
    // Bosses sometimes carry a rune you don't have yet.
    if (enemy.isBoss && !this.state.sandbox) {
      const missing = RUNE_ORDER.find(r => !this.state.runes.includes(r));
      if (missing && Math.random() < 0.4) drops.push(['rune', { rune: missing }]);
    }
    const spread = Math.min(70, 4 + drops.length * 1.6);
    drops.forEach(([kind, opts]) => {
      let tx = enemy.x + (Math.random() * 2 - 1) * spread;
      if (this.arena && enemy.isBoss) tx = Phaser.Math.Clamp(tx, this.arena.left + 12, this.arena.right - 12);
      new Pickup(this, enemy.x, enemy.y - 4, kind, Object.assign({ dropped: true, toX: tx }, opts || {}));
    });
  }

  // --------------------------------------------------------- daily tasks

  trackDaily(event, amount = 1) {
    Daily.track(event, amount).forEach(t => {
      Sfx.play('task');
      this.toast(t.weekly ? 'WEEKLY TASK DONE! +3 STARS' : 'DAILY TASK DONE!', t.text);
    });
  }

  // A small notice under the HUD that doesn't get in the way.
  toast(title, text) {
    const cx = this.scale.width / 2;
    const items = [
      this.add.rectangle(cx, 56, 250, 24, 0x000000, 0.6).setStrokeStyle(1, 0xffcd3a),
      pixelText(this, cx, 50, title, { origin: 0.5, tint: 0xffcd3a }),
      pixelText(this, cx, 61, text, { origin: 0.5 }),
    ];
    items.forEach(t => t.setScrollFactor(0).setDepth(100));
    this.tweens.add({ targets: items, alpha: 0, delay: 2200, duration: 400, onComplete: () => items.forEach(t => t.destroy()) });
  }

  // ------------------------------------------------------------------ boss

  updateBossTrigger(time) {
    if (!this.boss || this.bossStarted || this.dead || this.completing) return;
    if (this.player.x > this.arena.left + 40) this.startBoss(time);
  }

  startBoss(time) {
    this.bossStarted = true;
    this.bosses.forEach(b => b.activate(time));
    Sfx.play('bossRoar');
    Music.play(SONGS.boss);
    this.cameras.main.shake(400, 0.01);
    this.banner(this.bosses.map(b => b.def.name).join(' + '), this.bosses.length > 1 ? 'DOUBLE BOSS FIGHT!' : 'BOSS FIGHT!', 1600);
    this.registry.set('checkpoint', { level: this.levelIndex, x: this.arena.left + 24 });
    this.registry.set('levelStart', GameState.clone(this.state));
    this.updateBossBar();
  }

  updateBossBar() {
    const alive = this.bossStarted ? this.livingBosses() : [];
    this.registry.set('boss', alive.length ? {
      name: alive.map(b => b.def.name).join(' + '),
      hp: alive.reduce((n, b) => n + Math.max(0, b.hp), 0),
      max: this.bosses.reduce((n, b) => n + b.maxHp, 0),
    } : null);
  }

  onBossDefeated(boss) {
    this.onKill(boss);
    const left = this.livingBosses().filter(b => b !== boss);
    if (left.length) {
      // One down: the other one fights on.
      this.trackDaily('boss');
      this.updateBossBar();
      this.banner('ONE DOWN!', left.map(b => b.def.name).join(' + ') + ' IS STILL STANDING', 1400);
      return;
    }
    Music.playOnce(SONGS.bossDefeat);
    Music.play(SONGS.level);    // comes on when the victory song is over
    this.registry.set('boss', null);
    this.registry.set('checkpoint', null);
    this.trackDaily('boss');
    // Minions vanish with their master.
    this.enemies.getChildren().slice().forEach(e => {
      if (e !== boss && e.active && !e.dying) e.die();
    });
    this.enemyProjectiles.getChildren().slice().forEach(p => p.impact());
    this.time.delayedCall(1800, () => {
      if (!this.chest || this.dead) return;
      // The chest drops out of the sky.
      const y = this.chest.y;
      this.chest.setVisible(true).setY(y - 180);
      this.tweens.add({
        targets: this.chest, y, duration: 700, ease: 'Bounce.out',
        onComplete: () => { this.chestReady = true; },
      });
      Sfx.play('weapon');
      this.banner('VICTORY!', 'THE TREASURE AWAITS', 1600);
    });
  }

  // --------------------------------------------------------------- pickups

  collect(item) {
    if (!item.active || this.dead) return;
    const s = this.state;
    switch (item.kind) {
      case 'coin':
        Sfx.play('coin');
        {
          const got = this.addGold(item.value || 1);
          if (got > 1) this.floatText(item.x, item.y - 8, '+' + got, 0xffe080);
        }
        this.addScore(10);
        this.fx('gold', item.x, item.y, 4);
        this.trackDaily('coin');
        break;
      case 'gem':
        Sfx.play('gem');
        this.addScore(50);
        this.floatText(item.x, item.y - 8, '+' + this.addGold(5) + ' GOLD', 0x80e0ff);
        this.fx('crystal', item.x, item.y, 8);
        this.trackDaily('gem');
        break;
      case 'potion':
        Sfx.play('potion');
        s.hp = Math.min(s.maxHp, s.hp + 3);
        this.floatText(item.x, item.y - 8, '+3 HP', 0x80ff80);
        this.trackDaily('potion');
        break;
      case 'heart':
        Sfx.play('heart');
        s.maxHp += 5;
        s.hp = Math.min(s.maxHp, s.hp + 5);
        this.floatText(item.x, item.y - 8, '+5 MAX HP', 0xff8080);
        this.fx('gold', item.x, item.y, 12);
        break;
      case 'weapon':
        this.equipWeapon(item.weapon, item.x, item.y);
        break;
      case 'rune':
        this.collectRune(item.rune, item.x, item.y);
        break;
      case 'item':
        this.useItem(item.item, item.x, item.y);
        break;
    }
    item.destroy();
  }

  equipWeapon(key, x, y) {
    const s = this.state;
    const w = WEAPONS[key];
    Sfx.play('weapon');
    this.fx('gold', x, y, 12);
    s.weapon = key;
    if (!s.owned.includes(key)) {
      // First pickup: permanent upgrade.
      s.owned.push(key);
      if (w.upgrade.maxHp) {
        s.maxHp += w.upgrade.maxHp;
        s.hp += w.upgrade.maxHp;
      }
      this.floatText(x, y - 18, w.name, 0xffffff);
      this.floatText(x, y - 8, w.upgradeText, 0x80e0ff);
    } else {
      this.floatText(x, y - 8, w.name, 0xffffff);
    }
  }

  collectRune(rune, x, y) {
    const def = RUNES[rune];
    if (!this.state.runes.includes(rune)) this.state.runes.push(rune);
    GameState.syncRuneHp(this.state);
    Sfx.play('rune');
    this.fx('gold', x, y, 20);
    this.fx(def.fx, x, y, 20);
    this.cameras.main.flash(250, 255, 255, 255);
    this.addScore(200);
    this.banner(def.name + ' FOUND!', `SUPERPOWER ${def.power} - ${InputMode.ipad ? 'TAP ITS ICON' : 'PRESS ' + def.key}`, 2400);
  }

  addScore(points, x, y) {
    this.state.score += points;
    if (x !== undefined) this.floatText(x, y, '+' + points, 0xffcd3a);
  }

  // ------------------------------------------------------------ level end

  reachChest() {
    if (this.completing || this.dead) return;
    if (this.inBonus) {
      this.finishBonus(true);
      return;
    }
    this.completing = true;
    this.player.frozen = true;
    this.melee = null;
    this.chest.setTexture('chest_open');
    Sfx.play('chest');
    this.fx('gold', this.chest.x, this.chest.y - 6, 30);
    this.cameras.main.shake(150, 0.005);
    this.addScore(100 * (this.levelIndex + 1), this.chest.x, this.chest.y - 20);
    this.registry.set('checkpoint', null);
    this.trackDaily('level');
    Profile.save();

    this.finishLevel();
  }

  // The portal in Crystal Cave leads to the bonus level (needs the Earth Rune).
  enterPortal() {
    if (this.completing || this.dead) return;
    if (!this.state.runes.includes('earth')) {
      this.message(this.portal.x, this.portal.y - 20, 'THE PORTAL NEEDS THE EARTH RUNE', RUNES.earth.color);
      return;
    }
    this.completing = true;
    this.player.frozen = true;
    this.melee = null;
    this.player.body.setAllowGravity(false);
    this.player.body.setVelocity(0, 0);
    Sfx.play('portal');
    this.tweens.add({ targets: this.player, x: this.portal.x, y: this.portal.y, scale: 0, angle: 360, duration: 600 });
    this.time.delayedCall(700, () => {
      this.cameras.main.fadeOut(400, 180, 76, 255);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.state.inBonus = true;
        this.scene.restart();
      });
    });
  }

  finishBonus(found) {
    if (this.completing) return;
    this.completing = true;
    this.player.frozen = true;
    this.melee = null;
    const s = this.state;
    if (found) {
      this.chest.setTexture('chest_open');
      Sfx.play('chest');
      this.fx('gold', this.chest.x, this.chest.y - 6, 30);
      this.addGold(25);
      this.addScore(500, this.chest.x, this.chest.y - 20);
    } else {
      Sfx.play('pause');
    }
    s.inBonus = false;
    s.bonusDone = true;
    SaveManager.save(s);
    this.banner(found ? 'BONUS CLEARED!' : "TIME'S UP!", 'BACK TO ' + LEVELS[s.level].name.toUpperCase(), 1800);
    this.registry.set('checkpoint', null);
    this.time.delayedCall(2000, () => {
      this.cameras.main.fadeOut(400);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart());
    });
  }

  // ------------------------------------------------------------- text fx

  floatText(x, y, str, tint) {
    const t = pixelText(this, x, y, str, { tint, origin: 0.5 }).setDepth(30);
    this.tweens.add({ targets: t, y: y - 18, alpha: 0, duration: 800, ease: 'Cubic.out', onComplete: () => t.destroy() });
  }

  // Like floatText, but at most once every 1.2 seconds (for repeated bumps).
  message(x, y, str, tint) {
    if (this.time.now < this.msgAt) return;
    this.msgAt = this.time.now + 1200;
    this.floatText(x, y, str, tint);
  }

  banner(title, subtitle, duration) {
    const cx = this.scale.width / 2;
    const items = [pixelText(this, cx, 96, title, { scale: 2, origin: 0.5, tint: 0xffe080 })];
    if (subtitle) items.push(pixelText(this, cx, 118, subtitle, { origin: 0.5 }));
    items.forEach(t => t.setScrollFactor(0).setDepth(100));
    this.tweens.add({ targets: items, alpha: 0, delay: duration, duration: 400, onComplete: () => items.forEach(t => t.destroy()) });
  }
}
