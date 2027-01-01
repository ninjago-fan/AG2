// BootScene, continued: pictures for the 99 new mobs, their bosses, the
// rides, the battle items and the three newest skins, and four more kinds of
// backgrounds.

// Extra touches for some skins, placed like accessories (see ACCESSORY_ART):
// relative to the top-left hair pixel, drawn under the accessories.
const SKIN_ART = {
  // Hood and mask with only the eyes showing, and a red headband tail.
  ninja: [{ ox: -2, oy: 1, rows: ['.RRRRRR', 'RR.....'] }, { ox: 0, oy: 4, rows: ['KKKK', '.KKK'] }],
  // A blue cap with a peak.
  charles: [{ ox: -1, oy: -1, rows: ['.UUUU.', 'UUUUUU', 'UUUUUUUU'] }],
  // Spiky hair and round glasses.
  caleb: [{ ox: 0, oy: -1, rows: ['H.H.H'] }, { ox: 1, oy: 3, rows: ['KUKUK'] }],
};

Object.assign(BootScene.prototype, {
  makeMegaArt() {
    const loop = (key, frames, frameRate) => {
      if (!this.anims.exists(key)) this.anims.create({ key, frames: frames.map(k => ({ key: k })), frameRate, repeat: -1 });
    };
    const two = (key, paint, rate) => {
      [0, 1].forEach(f => this.replaceTexture(key + (f + 1), paint(f)));
      loop(key + '_anim', [key + '1', key + '2'], rate);
    };
    Object.entries(MOB_DATA).forEach(([key, data]) => two(key, f => paintMob(data, f), 5));
    Object.entries(BOSS_LOOKS).forEach(([key, look]) => two(key, f => this.scaleGrid(paintMob(look.data, f), look.scale), 4));
    const still = (key, art) => {
      const p = makePainter(art.w, art.h);
      art.draw(p, 0);
      this.replaceTexture(key, p.g);
    };
    Object.entries(MOB_SHOTS).forEach(([key, art]) => still(key, art));
    Object.entries(RIDE_ART).forEach(([key, art]) => two(key, f => { const p = makePainter(art.w, art.h); art.draw(p, f); return p.g; }, 8));
    Object.entries(LOOT_ART).forEach(([key, draw]) => still('loot_' + key, { w: 13, h: 13, draw(p) { draw(p); p.outline(); } }));
  },

  // Returns true if it drew the background.
  makeMegaBackground(index, t, ctx, nctx, W, H, wave) {
    const rnd = seededRandom(index * 53);
    const hills = (c, base, amp, col, top2) => {
      for (let x = 0; x < W; x++) {
        const top = Math.round(base + wave(x, [[amp, 2, 0.3], [amp / 2, 5, 1.1]]));
        c.fillStyle = col; c.fillRect(x, top, 1, H - top);
        if (top2) { c.fillStyle = top2; c.fillRect(x, top, 1, 3); }
      }
    };
    const disc = (c, cx, cy, r, col) => {
      c.fillStyle = col;
      for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); }
    };
    if (t.style === 'candy') {
      hills(ctx, 185, 14, t.far, t.nearShade);
      [[30, 90, 15], [110, 120, 11], [190, 80, 17]].forEach(([x, y, r], i) => {   // lollipops
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y, 3, 130);
        disc(ctx, x, y, r, ['#ff5a8a', '#4dd2ff', '#ffcd3a'][i]);
        disc(ctx, x, y, Math.round(r * 0.6), '#ffffff');
        disc(ctx, x, y, Math.round(r * 0.35), ['#ff5a8a', '#4dd2ff', '#ffcd3a'][i]);
      });
      hills(nctx, 220, 6, t.near, t.nearShade);
      for (let i = 0; i < 60; i++) { nctx.fillStyle = ['#ffcd3a', '#4dd2ff', '#ffffff'][i % 3]; nctx.fillRect(Math.floor(rnd() * W), 234 + Math.floor(rnd() * 30), 3, 1); }
    } else if (t.style === 'pines') {
      const trees = (c, n, base, size, col, tip) => {
        for (let i = 0; i < n; i++) {
          const x = Math.round((i + 0.5) * W / n + (rnd() - 0.5) * 10), h = Math.round(size * (0.7 + rnd() * 0.5));
          for (let y = 0; y < h; y++) {
            const half = Math.round((y % Math.round(h / 3) + 3) * (0.5 + y / h) * 0.55);
            c.fillStyle = y < 5 || (tip && y % Math.round(h / 3) < 2) ? t.nearShade : col;
            c.fillRect(Math.max(0, x - half), base - h + y, half * 2 + 1, 1);
          }
        }
      };
      hills(ctx, 190, 10, t.far);
      trees(ctx, 9, 205, 75, t.far, true);
      trees(nctx, 7, 232, 60, t.near, true);
      hills(nctx, 226, 5, t.near);
    } else if (t.style === 'pyramids') {
      disc(ctx, 200, 50, 16, '#ffe8a0');
      [[50, 95, 80], [150, 130, 56], [225, 150, 40]].forEach(([cx, top, half]) => {
        for (let y = top; y < H; y++) {
          const w = Math.min(half, (y - top) * 0.75);
          ctx.fillStyle = t.far; ctx.fillRect(Math.round(cx - w), y, Math.round(w * 2), 1);
          ctx.fillStyle = t.near; ctx.fillRect(cx, y, Math.round(w), 1);
          if ((y - top) % 12 === 0) { ctx.fillStyle = t.nearShade; ctx.fillRect(Math.round(cx - w), y, Math.round(w * 2), 1); }
        }
      });
      hills(nctx, 220, 8, t.near);
    } else if (t.style === 'clouds') {
      const cloud = (c, x, y, s, col) => { disc(c, x, y, Math.round(s * 0.55), col); disc(c, x + s * 0.7, y + 3, Math.round(s * 0.45), col); disc(c, x - s * 0.7, y + 3, Math.round(s * 0.4), col); c.fillRect(Math.round(x - s), Math.round(y + 3), Math.round(s * 2), Math.round(s * 0.42)); };
      [[40, 70, 20], [130, 110, 26], [210, 60, 18], [80, 160, 22], [190, 170, 24]].forEach(([x, y, s]) => cloud(ctx, x, y, s, t.far));
      for (let x = 0; x <= W; x += 32) cloud(nctx, x, 228 + (x % 3) * 5, 24, t.near);
      nctx.fillStyle = t.near; nctx.fillRect(0, 234, W, H);
    } else {
      return false;
    }
    return true;
  },
});

const _makeNewArt = BootScene.prototype.makeNewArt;
BootScene.prototype.makeNewArt = function () {
  _makeNewArt.call(this);
  this.makeMegaArt();
};
const _makeNewBackground = BootScene.prototype.makeNewBackground;
BootScene.prototype.makeNewBackground = function (...args) {
  if (!this.makeMegaBackground(...args)) _makeNewBackground.apply(this, args);
};
