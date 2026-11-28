// BootScene, continued: textures for the new stories (sprites3.js art, the
// new themes' tiles and backgrounds, purple crabs, confetti and the darkness
// overlay) and their animations.

Object.assign(BootScene.prototype, {
  // A grid of CSS colours from an existing sprite: pixel rows or a shape.
  sourceGrid(key, swap = {}) {
    const pal = Object.assign({}, PAL, swap);
    const rows = SPRITES[key] || EXTRA_SPRITES[key] || MORE_SPRITES[key];
    if (rows) {
      const w = Math.max(...rows.map(r => r.length));
      return rows.map(r => Array.from({ length: w }, (v, x) => pal[r[x]] || null));
    }
    const shape = SHAPES[key] || MORE_SHAPES[key];
    if (shape) {
      const g = [];
      for (let y = 0; y < shape.h; y++) {
        g.push([]);
        for (let x = 0; x < shape.w; x++) g[y].push(pal[shape.fn(x, y)] || null);
      }
      return g;
    }
    console.warn('No art called ' + key);
    return [[null]];
  },

  scaleGrid(grid, n) {
    if (n === 1) return grid;
    const out = [];
    grid.forEach(row => {
      const r = [];
      row.forEach(c => { for (let i = 0; i < n; i++) r.push(c); });
      for (let i = 0; i < n; i++) out.push(r.slice());
    });
    return out;
  },

  replaceTexture(key, grid) {
    if (this.textures.exists(key)) this.textures.remove(key);
    drawColorGrid(this.textures, key, grid);
  },

  makeNewArt() {
    // Purple crabs.
    PURPLE_CRABS.keys.forEach(k => this.replaceTexture(k, this.sourceGrid(k, PURPLE_CRABS.swap)));
    const loop = (key, frames, frameRate) => {
      if (!this.anims.exists(key)) this.anims.create({ key, frames: frames.map(k => ({ key: k })), frameRate, repeat: -1 });
    };
    const painted = {};
    Object.entries(ART).forEach(([key, art]) => {
      painted[key] = [0, 1].map(f => {
        const p = makePainter(art.w, art.h);
        art.draw(p, f);
        this.replaceTexture(key + (f + 1), p.g);
        return p.g;
      });
      loop(key + '_anim', [key + '1', key + '2'], 5);
    });
    Object.entries(ART_STILL).forEach(([key, art]) => {
      const p = makePainter(art.w, art.h);
      art.draw(p, 0);
      this.replaceTexture(key, p.g);
    });
    DERIVED_ART.forEach(([key, src, n, swap]) => this.replaceTexture(key, this.scaleGrid(this.sourceGrid(src, swap), n)));
    SCALED_ART.forEach(([key, src, n, f]) => this.replaceTexture(key, this.scaleGrid(painted[src][f], n)));
    ['crabGhost', 'mysticGolemite', 'caveGolemite', 'earthNinja', 'mysticGolem', 'caveGolem', 'giantSkeleton',
      'giantUnderling', 'nightmareBreeder', 'ghoulChamp', 'crabGhostBoss'].forEach(k => loop(k + '_anim', [k + '1', k + '2'], 5));

    // Walking frames for mobs that only had one picture: the bottom rows
    // (legs) shift a pixel.
    ['ogre1', 'guard1', 'aguard1', 'skel_idle', 'golemite1'].forEach(k => {
      const g = this.sourceGrid(k);
      const h = g.length;
      const shifted = g.map((r, y) => (y >= h - 4 && y < h - 1) ? [null].concat(r.slice(0, -1)) : r);
      this.replaceTexture(k + '_b', shifted);
    });

    // Darkness for THE UNDERLORD's special: black with a hole in the middle.
    const W = 960, H = 544;
    const dark = this.textures.createCanvas('darkness', W, H);
    const ctx = dark.getContext();
    const grad = ctx.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, 80);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.96)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    dark.refresh();
  },

  // Tiles for themes 11 and up: [surface, fill, platform] like the others.
  drawNewTiles(ctx, rnd) {
    const px = (ox, x, y, c) => { ctx.fillStyle = c; ctx.fillRect(ox + x, y, 1, 1); };
    const fill = (ox, c) => { ctx.fillStyle = c; ctx.fillRect(ox, 0, 16, 16); };
    const shade = (hex, k) => {
      const n = parseInt(hex.slice(1), 16);
      const ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k)));
      return '#' + [16, 8, 0].map(s => ch(s).toString(16).padStart(2, '0')).join('');
    };
    NEW_THEMES.forEach((t, i) => {
      const base = (11 + i) * 48;
      const dk = shade(t.fill, 0.7), lt = shade(t.fill, 1.3);
      const body = ox => {
        fill(ox, t.fill);
        if (t.tile === 'bricks') {
          ctx.fillStyle = dk;
          ctx.fillRect(ox, 7, 16, 1); ctx.fillRect(ox, 15, 16, 1);
          ctx.fillRect(ox + 4, 0, 1, 7); ctx.fillRect(ox + 12, 0, 1, 7); ctx.fillRect(ox + 8, 8, 1, 7);
        } else if (t.tile === 'planks') {
          ctx.fillStyle = dk;
          ctx.fillRect(ox, 5, 16, 1); ctx.fillRect(ox, 10, 16, 1); ctx.fillRect(ox, 15, 16, 1);
          px(ox, 3, 2, dk); px(ox, 11, 8, dk); px(ox, 6, 13, dk);
        } else if (t.tile === 'blocks') {
          ctx.fillStyle = dk;
          ctx.fillRect(ox, 15, 16, 1); ctx.fillRect(ox + 15, 0, 1, 16);
          ctx.fillStyle = lt;
          ctx.fillRect(ox, 0, 15, 1); ctx.fillRect(ox, 0, 1, 15);
        } else {
          for (let k = 0; k < 28; k++) px(ox, Math.floor(rnd() * 16), Math.floor(rnd() * 16), k % 2 ? dk : lt);
        }
      };
      body(base);
      ctx.fillStyle = t.top;
      ctx.fillRect(base, 0, 16, 3);
      for (let x = 0; x < 16; x++) if (rnd() < 0.4) px(base, x, 3, shade(t.top, 0.7));
      body(base + 16);
      fill(base + 32, t.plat);
      ctx.fillStyle = shade(t.plat, 1.35); ctx.fillRect(base + 32, 0, 16, 2);
      ctx.fillStyle = shade(t.plat, 0.6); ctx.fillRect(base + 32, 14, 16, 2);
      px(base + 32, 4, 7, shade(t.plat, 0.6)); px(base + 32, 11, 8, shade(t.plat, 0.6));
    });
  },

  // Backgrounds for themes 11 and up. ctx: far layer, nctx: near layer.
  makeNewBackground(index, t, ctx, nctx, W, H, wave) {
    const rnd = seededRandom(index * 97);
    const stars = (n, col) => { for (let i = 0; i < n; i++) { ctx.fillStyle = col; ctx.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * 150), 1, 1); } };
    const hills = (c, base, amp, col) => {
      for (let x = 0; x < W; x++) {
        const top = Math.round(base + wave(x, [[amp, 2, 0.3], [amp / 2, 5, 1.1]]));
        c.fillStyle = col; c.fillRect(x, top, 1, H - top);
      }
    };
    const s = t.style;
    if (s === 'mansion' || s === 'dungeon' || s === 'workshop' || s === 'stable') {
      // Indoors: a wall with windows (or torches, shelves, stalls).
      ctx.fillStyle = t.far; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = t.near;
      for (let x = 0; x < W; x += 32) ctx.fillRect(x, 0, 2, H);
      for (let x = 10; x < W; x += 64) {
        if (s === 'mansion') {
          ctx.fillStyle = '#0a0614'; ctx.fillRect(x, 60, 22, 40);
          ctx.fillStyle = t.nearShade; ctx.globalAlpha = 0.35; ctx.fillRect(x + 2, 62, 18, 36); ctx.globalAlpha = 1;
          ctx.fillStyle = t.near; ctx.fillRect(x + 10, 60, 2, 40); ctx.fillRect(x, 79, 22, 2);
        } else if (s === 'dungeon') {
          ctx.fillStyle = '#5a4030'; ctx.fillRect(x + 8, 90, 3, 12);
          ctx.fillStyle = t.nearShade; ctx.fillRect(x + 7, 84, 5, 6);
          for (let y = 120; y < H; y += 12) { ctx.fillStyle = t.near; ctx.fillRect(x - 6, y, 40, 1); }
        } else if (s === 'workshop') {
          ctx.fillStyle = '#5a3a1a'; ctx.fillRect(x - 4, 100, 40, 3); ctx.fillRect(x - 4, 140, 40, 3);
          ctx.fillStyle = t.nearShade; ctx.fillRect(x, 92, 5, 8); ctx.fillRect(x + 14, 94, 6, 6); ctx.fillRect(x + 6, 132, 8, 8);
        } else {
          ctx.fillStyle = '#3a2410'; ctx.fillRect(x, 120, 40, 4); ctx.fillRect(x, 140, 40, 3);
          ctx.fillStyle = t.nearShade; ctx.fillRect(x + 4, 160, 30, 6);
        }
      }
      hills(nctx, 225, 4, t.near);
    } else if (s === 'moonHills' || s === 'souls') {
      stars(70, '#e8e8ff');
      ctx.fillStyle = s === 'souls' ? '#b8f0ff' : '#fff0c0';
      for (let y = -22; y <= 22; y++) for (let x = -22; x <= 22; x++) if (x * x + y * y <= 22 * 22) ctx.fillRect(190 + x, 50 + y, 1, 1);
      hills(ctx, 170, 18, t.far);
      hills(nctx, 215, 8, t.near);
      if (s === 'souls') for (let i = 0; i < 20; i++) { nctx.fillStyle = '#b8f0ff'; nctx.fillRect(Math.floor(rnd() * W), 100 + Math.floor(rnd() * 100), 2, 2); }
    } else if (s === 'portal') {
      for (let r = 60; r > 4; r -= 6) {
        ctx.strokeStyle = r % 12 ? t.far : t.nearShade; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(128, 110, r, 0, Math.PI * 2); ctx.stroke();
      }
      hills(nctx, 220, 6, t.near);
    } else if (s === 'castle') {
      stars(50, '#c8c8e8');
      hills(ctx, 200, 6, t.far);
      [[20, 100, 16], [90, 70, 22], [160, 110, 14], [215, 85, 18]].forEach(([x, top, w]) => {
        ctx.fillStyle = t.far; ctx.fillRect(x, top, w, H - top);
        ctx.beginPath(); ctx.moveTo(x - 2, top); ctx.lineTo(x + w / 2, top - 18); ctx.lineTo(x + w + 2, top); ctx.fill();
        ctx.fillStyle = t.nearShade; ctx.fillRect(x + w / 2 - 1, top + 12, 2, 4);
      });
      for (let x = 0; x < W; x++) {
        const top = 205 + ((Math.floor(x / 64) % 2) ? -18 : 0);
        nctx.fillStyle = t.near; nctx.fillRect(x, top, 1, H - top);
        if (x % 8 < 4) nctx.fillRect(x, top - 4, 1, 4);
      }
    } else if (s === 'blocks') {
      // Rectangle mountains.
      [[0, 120, 60], [50, 80, 50], [110, 130, 70], [170, 70, 46], [210, 110, 50]].forEach(([x, top, w]) => {
        ctx.fillStyle = t.far; ctx.fillRect(x, top, w, H - top);
        ctx.fillStyle = t.nearShade; ctx.fillRect(x, top, w, 6);
      });
      [[10, 180, 50], [90, 165, 60], [180, 190, 60]].forEach(([x, top, w]) => { nctx.fillStyle = t.near; nctx.fillRect(x, top, w, H - top); });
    } else if (s === 'desert') {
      ctx.fillStyle = '#ffe0a0';
      for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) if (x * x + y * y <= 196) ctx.fillRect(60 + x, 50 + y, 1, 1);
      for (let x = 0; x < W; x++) {
        let top = Math.round(185 + wave(x, [[5, 3, 0.6], [3, 7, 1.4]]));
        if ((x > 30 && x < 80) || (x > 160 && x < 210)) top = 150;
        ctx.fillStyle = t.far; ctx.fillRect(x, top, 1, H - top);
      }
      hills(nctx, 222, 4, t.near);
      nctx.fillStyle = t.nearShade;
      for (let x = 8; x < W; x += 30) nctx.fillRect(x, 232 + (x % 3) * 4, 8, 1);
    } else if (s === 'cave') {
      for (let x = 0; x < W; x++) {
        const hang = Math.max(0, Math.round(30 + wave(x, [[18, 3, 0.3], [10, 8, 1.1]])));
        ctx.fillStyle = t.far; ctx.fillRect(x, 0, 1, hang);
        if (x % 23 === 0) ctx.fillRect(x - 2, hang, 4, 10);
      }
      hills(ctx, 215, 8, t.far);
      hills(nctx, 235, 6, t.near);
    } else if (s === 'graves') {
      stars(40, '#c8c8e8');
      hills(ctx, 190, 10, t.far);
      hills(nctx, 225, 4, t.near);
      for (let x = 10; x < W; x += 28) {
        nctx.fillStyle = t.nearShade;
        if ((x / 28) % 2 < 1) { nctx.fillRect(x, 206, 8, 20); nctx.fillRect(x + 1, 204, 6, 2); }
        else { nctx.fillRect(x + 3, 200, 2, 26); nctx.fillRect(x, 206, 8, 2); }
      }
    } else if (s === 'lava') {
      hills(ctx, 160, 20, t.far);
      for (let x = 30; x < W; x += 70) { ctx.fillStyle = t.nearShade; ctx.fillRect(x, 0, 4, 200); }
      hills(nctx, 230, 5, t.near);
      nctx.fillStyle = t.nearShade; nctx.fillRect(0, 250, W, 4);
    } else if (s === 'water') {
      hills(ctx, 170, 12, t.far);
      for (let y = 200; y < H; y += 6) {
        for (let x = 0; x < W; x++) {
          const top = y + Math.round(Math.sin((x / W) * Math.PI * 8 + y) * 2);
          nctx.fillStyle = y % 12 ? t.near : t.nearShade; nctx.fillRect(x, top, 1, 6);
        }
      }
    } else if (s === 'road') {
      ctx.fillStyle = '#ffffff';
      [[30, 40, 26], [150, 60, 34]].forEach(([cx, cy, w]) => { ctx.fillRect(cx, cy, w, 6); ctx.fillRect(cx + 5, cy - 4, w - 10, 4); });
      hills(ctx, 170, 14, t.far);
      nctx.fillStyle = t.near; nctx.fillRect(0, 210, W, H - 210);
      nctx.fillStyle = t.nearShade;
      for (let x = 0; x < W; x += 32) nctx.fillRect(x, 230, 16, 3);
    } else if (s === 'void') {
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = i % 2 ? t.far : t.nearShade;
        const x = Math.floor(rnd() * W), y = Math.floor(rnd() * 200), sz = 2 + Math.floor(rnd() * 10);
        ctx.fillRect(x, y, sz, sz);
      }
      for (let i = 0; i < 6; i++) { nctx.fillStyle = t.near; nctx.fillRect(i * 44, 190 + (i % 3) * 12, 30, H); }
    } else {
      // city: dark buildings with lit windows
      [[0, 90, 40], [44, 120, 30], [80, 70, 44], [130, 110, 36], [170, 80, 40], [215, 125, 41]].forEach(([x, top, w]) => {
        ctx.fillStyle = t.far; ctx.fillRect(x, top, w, H - top);
        ctx.fillStyle = t.nearShade;
        for (let y = top + 6; y < 220; y += 10) for (let wx = x + 4; wx < x + w - 4; wx += 8) if (rnd() < 0.35) ctx.fillRect(wx, y, 3, 4);
      });
      hills(nctx, 228, 3, t.near);
    }
  },
});
