// Art for the Master of Spirits and Underlord stories: mobs, bosses, pets,
// the trader, the new weapons and their shots. Each picture is painted with
// simple shapes on a small pixel grid; a dark outline is added around it
// automatically. Every creature has two frames (key + '1', key + '2') and a
// looping animation (key + '_anim').

const OUTLINE = '#1a1c2c';

function makePainter(w, h) {
  const g = Array.from({ length: h }, () => new Array(w).fill(null));
  const p = {
    w, h, g,
    px(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c;
    },
    rect(x0, y0, x1, y1, c) {
      for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) p.px(x, y, c);
    },
    ell(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) p.px(x, y, c);
        }
      }
    },
    line(x0, y0, x1, y1, c, t = 1) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1;
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        if (t <= 1) p.px(x, y, c);
        else p.rect(x - (t - 1) / 2, y - (t - 1) / 2, x + (t - 1) / 2, y + (t - 1) / 2, c);
      }
    },
    tri(ax, ay, bx, by, cx, cy, c) {
      const area = (x1, y1, x2, y2, x3, y3) => (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
      for (let y = Math.floor(Math.min(ay, by, cy)); y <= Math.ceil(Math.max(ay, by, cy)); y++) {
        for (let x = Math.floor(Math.min(ax, bx, cx)); x <= Math.ceil(Math.max(ax, bx, cx)); x++) {
          const px = x + 0.5, py = y + 0.5;
          const d1 = area(px, py, ax, ay, bx, by), d2 = area(px, py, bx, by, cx, cy), d3 = area(px, py, cx, cy, ax, ay);
          const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
          if (!(neg && pos)) p.px(x, y, c);
        }
      }
    },
    outline(c = OUTLINE) {
      const src = g.map(r => r.slice());
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (src[y][x]) continue;
          const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => src[y + dy] && src[y + dy][x + dx]);
          if (n) g[y][x] = c;
        }
      }
    },
  };
  return p;
}

// Two eyes looking right.
function eyes(p, x, y, c = '#f4f4f4', pupil = OUTLINE, gap = 3) {
  p.px(x, y, c); p.px(x + gap, y, c);
  p.px(x + 1, y, pupil); p.px(x + gap + 1, y, pupil);
}

// A ghost body: round top, wavy tail. f moves the waves.
function ghostBody(p, cx, top, rw, h, c, shade, f) {
  p.ell(cx, top + rw, rw, rw, c);
  p.rect(cx - rw + 0.5, top + rw, cx + rw - 0.5, top + h - 3, c);
  for (let x = Math.ceil(cx - rw); x < cx + rw; x++) {
    const wave = ((x + f * 2) % 4 < 2) ? 0 : 2;
    p.rect(x, top + h - 3, x, top + h - 2 - wave, c);
  }
  p.rect(cx + rw - 2, top + rw, cx + rw - 1, top + h - 4, shade);
}

// Legs for walking frames: two legs that swap places.
function legs(p, x, y, len, c, f, spread = 3) {
  const a = f ? 1 : 0;
  p.rect(x - a, y, x - a + 1, y + len, c);
  p.rect(x + spread + a, y, x + spread + a + 1, y + len, c);
}

const ART = {
  // ------------------------------------------------------------ mobs
  werewolf: { w: 20, h: 16, draw(p, f) {
    const fur = '#6a5a4e', dark = '#4a3e34', light = '#9a8a7a';
    legs(p, 5, 11, 3, dark, f, 7);
    p.ell(9, 9, 6, 3.5, fur);
    p.rect(5, 7, 12, 8, light);
    p.ell(15, 6, 3.5, 3, fur);
    p.rect(17, 6, 19, 7, fur);                 // snout
    p.px(19, 6, OUTLINE);
    p.tri(13, 4, 14, 1, 15, 4, fur); p.tri(15, 4, 17, 1, 17, 4, fur);   // ears
    p.px(16, 5, '#ffcd3a');
    p.px(18, 8, '#f4f4f4'); p.px(17, 8, '#f4f4f4');
    p.line(3, 8, 1, f ? 4 : 6, fur, 2);        // tail
    p.outline();
  } },
  zombie: { w: 13, h: 16, draw(p, f) {
    const skin = '#7ab05a', shirt = '#4a6aa8', pants = '#4a3a2a';
    legs(p, 4, 11, 3, pants, f, 3);
    p.rect(3, 6, 9, 11, shirt);
    p.px(5, 9, '#2a4a7a'); p.px(7, 7, '#2a4a7a');
    p.rect(8, 7, 12, 8, skin);                 // arms reaching forward
    p.ell(6.5, 3.5, 3, 3, skin);
    p.px(7, 3, '#e43b44'); p.px(9, 3, OUTLINE); p.rect(6, 5, 8, 5, '#3a5a2a');
    p.rect(4, 0, 7, 1, '#3a2a1a');
    p.outline();
  } },
  funZombie: { w: 10, h: 11, draw(p, f) {
    const skin = '#8ac06a';
    legs(p, 3, 8, 1, '#4a3a2a', f, 2);
    p.rect(2, 5, 7, 8, '#c84ab0');
    p.rect(6, 5, 9, 6, skin);
    p.ell(5, 3, 3, 2.6, skin);
    p.px(6, 2, '#f4f4f4'); p.px(8, 2, '#f4f4f4'); p.px(7, 4, OUTLINE);
    p.outline();
  } },
  lostSoul: { w: 12, h: 14, draw(p, f) {
    ghostBody(p, 6, 1, 4.5, 12, '#b8d8f0', '#88a8c8', f);
    p.px(5, 5, OUTLINE); p.px(8, 5, OUTLINE); p.px(5, 6, '#4dd2ff'); p.px(8, 6, '#4dd2ff');
    p.rect(6, 8, 7, 8, OUTLINE);
    p.outline('#3a4a6a');
  } },
  spirit: { w: 12, h: 15, draw(p, f) {
    ghostBody(p, 6, 3, 4.5, 12, '#c8ffd8', '#8ad8a0', f);
    p.tri(3, 5, 6, f ? 0 : 1, 9, 5, '#e8fff0');     // wispy flame top
    eyes(p, 5, 7, '#2a8a5a', OUTLINE, 2);
    p.outline('#2a5a4a');
  } },
  zombieZombie: { w: 18, h: 22, draw(p, f) {
    const skin = '#6aa04a', shirt = '#7a3a2a';
    legs(p, 5, 16, 5, '#3a2a1a', f, 5);
    p.rect(3, 9, 13, 16, shirt);
    p.rect(12, 10, 17, 11, skin);
    p.ell(8, 6, 4, 3.5, skin);                  // big head
    p.ell(10, 2, 2.5, 2, '#8ac06a');            // little zombie riding on top
    p.px(11, 1, '#e43b44');
    p.px(9, 5, '#e43b44'); p.px(11, 5, OUTLINE); p.rect(7, 8, 10, 8, '#2a4a1a');
    p.outline();
  } },
  funSkeleton: { w: 11, h: 12, draw(p, f) {
    const bone = '#e8e2c8', shade = '#b5ac8c';
    p.ell(5, 3, 3, 2.6, bone);
    p.px(5, 3, OUTLINE); p.px(7, 3, OUTLINE);
    p.rect(4, 6, 6, 8, shade); p.rect(3, 7, 7, 7, bone);
    legs(p, 3, 9, 2, bone, f, 2);
    p.line(9, 3, 10, 6, '#8a5a2b'); p.line(10, 6, 9, 9, '#8a5a2b');   // bow
    p.outline();
  } },
  underling: { w: 13, h: 13, draw(p, f) {
    const red = '#d83a2a', dark = '#8a1a10';
    p.line(2, 9, 0, f ? 5 : 7, dark, 1);        // tail
    legs(p, 4, 9, 2, dark, f, 3);
    p.ell(6.5, 7, 3.5, 3, red);
    p.ell(7, 3.5, 3, 2.8, red);
    p.tri(4, 2, 4, -1, 6, 2, '#ffcd3a'); p.tri(8, 2, 10, -1, 10, 2, '#ffcd3a');   // horns
    p.px(7, 3, '#ffcd3a'); p.px(9, 3, '#ffcd3a');
    p.rect(7, 5, 9, 5, OUTLINE);
    p.outline();
  } },
  mossnster: { w: 20, h: 17, draw(p, f) {
    const moss = '#3d9a45', dark = '#246a2e', light = '#8ae070';
    p.ell(10, 10, 8.5, 6, moss);
    p.rect(2, 12, 18, 15, moss);
    for (let x = 2; x < 19; x += 3) p.rect(x, 15, x, 16 - ((x + f) % 2), dark);
    p.ell(6, 6, 2, 2, light); p.ell(13, 5, 2.5, 2, light);
    p.px(4, 11, '#e43b44'); p.px(15, 9, '#ffcd3a');
    p.ell(14, 9, 1.6, 1.6, '#f4f4f4'); p.px(15, 9, OUTLINE);
    p.ell(10, 9, 1.4, 1.4, '#f4f4f4'); p.px(11, 9, OUTLINE);
    p.rect(10, 12, 16, 12, OUTLINE);
    p.outline();
  } },
  necromancer: { w: 13, h: 19, draw(p, f) {
    const robe = '#2e2442', shade = '#17121f';
    p.tri(1, 18, 6, 4, 11, 18, robe);
    p.rect(4, 14, 5, 18, shade);
    p.ell(6, 4, 3.2, 3.5, robe);                // hood
    p.ell(6.5, 5, 2, 2, '#0e0a14');
    p.px(6, 5, '#6ee06a'); p.px(8, 5, '#6ee06a');
    p.line(11, 2, 11, 18, '#8a5a2b');           // staff
    p.ell(11, 2, 1.6, 1.6, f ? '#6ee06a' : '#b8ffb0');
    p.outline();
  } },
  nightmare: { w: 22, h: 15, draw(p, f) {
    const coat = '#2a2a3a', mane = '#b44cff';
    const a = f ? 2 : 0;
    p.line(5, 9, 3 - a, 14, coat, 2); p.line(8, 9, 9 + a, 14, coat, 2);
    p.line(13, 9, 12 - a, 14, coat, 2); p.line(16, 9, 18 + a, 14, coat, 2);
    p.ell(10, 7, 7, 3.5, coat);
    p.line(16, 6, 19, 2, coat, 3);              // neck
    p.ell(19.5, 2.5, 2.5, 2, coat);
    p.px(20, 2, '#e43b44');
    p.line(15, 3, 17, 0, mane, 1); p.line(14, 5, 15, 1, mane, 1); p.line(3, 6, 0, f ? 3 : 5, mane, 2);
    p.outline('#0a0a14');
  } },
  ghouler: { w: 13, h: 16, draw(p, f) {
    const skin = '#8a9a8a', dark = '#4a5a4a';
    legs(p, 4, 11, 3, dark, f, 3);
    p.ell(6, 8, 3.5, 3.5, '#3a3a4a');
    p.ell(8, 4, 3, 3, skin);                     // hunched head
    p.px(9, 3, '#ffcd3a'); p.px(11, 3, '#ffcd3a');
    p.rect(8, 6, 11, 6, OUTLINE);
    p.line(9, 8, 12, f ? 10 : 12, skin, 1);      // long arms
    p.line(4, 8, 2, f ? 12 : 10, skin, 1);
    p.outline();
  } },
  lieBerry: { w: 12, h: 12, draw(p, f) {
    p.ell(6, 7, 5, 4.5, '#c8304a');
    p.px(3, 5, '#ff9ab0'); p.px(4, 4, '#ff9ab0');
    p.rect(5, 0, 6, 2, '#3d9a45'); p.rect(7, 1, 8, 1, '#4fc24a');
    p.rect(3, 8, 10, f ? 10 : 9, OUTLINE);
    for (let x = 3; x <= 10; x += 2) p.px(x, 8, '#f4f4f4');
    p.px(6, 5, '#ffcd3a'); p.px(9, 5, '#ffcd3a');
    p.outline();
  } },
  darkGuard: { w: 16, h: 19, draw(p, f) {
    const arm = '#2a2a34', shade = '#16161c';
    legs(p, 5, 14, 4, shade, f, 3);
    p.rect(4, 7, 10, 14, arm);
    p.ell(7, 4, 3.5, 3.5, arm);
    p.rect(7, 3, 10, 4, '#e43b44');              // visor
    p.line(13, 0, 13, 17, '#9aa3b0');            // spear
    p.tri(12, 1, 13, -2, 14, 1, '#c8ced8');
    p.rect(10, 7, 14, 14, '#3a1a2a');            // shield
    p.rect(11, 9, 13, 12, '#e43b44');
    p.outline();
  } },
  spiritGuard: { w: 14, h: 19, draw(p, f) {
    const arm = '#7ad0c8', shade = '#3a8a8a';
    p.rect(4, 7, 10, 13, arm);
    for (let x = 4; x <= 10; x++) p.rect(x, 14, x, 16 - ((x + f) % 2) * 2, arm);
    p.ell(7, 4, 3.5, 3.5, arm);
    p.rect(7, 3, 10, 4, '#e8fff0');
    p.rect(4, 7, 4, 13, shade);
    p.line(11, 6, 13, 10, '#e8fff0');
    p.outline('#1a3a3a');
  } },

  // ------------------------------------------------------------ bosses
  butler: { w: 24, h: 36, draw(p, f) {
    const suit = '#1e1e2a', shirt = '#f4f4f4';
    p.rect(8, 26, 10, 35, suit); p.rect(13, 26, 15, 35, suit);
    p.rect(7, 34, 10, 35, OUTLINE); p.rect(13, 34, 16, 35, OUTLINE);
    p.rect(6, 12, 17, 26, suit);
    p.tri(6, 24, 4, 30, 9, 26, suit);            // coat tails
    p.rect(10, 12, 13, 22, shirt);
    p.rect(10, 12, 13, 13, '#e43b44');           // bow tie
    p.ell(11.5, 7, 4, 4.5, '#f2c08a');
    p.rect(7, 2, 16, 4, '#c0c8d0');              // grey hair
    p.rect(8, 9, 10, 9, '#c0c8d0');              // mustache
    p.px(12, 6, OUTLINE); p.px(15, 6, OUTLINE);
    const ty = f ? 13 : 16;                      // arm holding a tray
    p.rect(16, 14, 20, 15, suit);
    p.rect(17, ty - 1, 23, ty, '#c0c8d0');
    p.ell(20, ty - 3, 2.5, 2, '#e8e8f0');
    p.outline();
  } },
  ghostBoss: { w: 36, h: 36, draw(p, f) {
    ghostBody(p, 18, 1, 15, 33, '#e8f4ff', '#a8c0d8', f);
    p.ell(13, 13, 3, 4, OUTLINE); p.ell(23, 13, 3, 4, OUTLINE);
    p.px(14, 12, '#4dd2ff'); p.px(24, 12, '#4dd2ff');
    p.ell(18, 23, 4, f ? 4 : 3, OUTLINE);
    p.line(4, 18, 0, f ? 12 : 16, '#e8f4ff', 3); p.line(32, 18, 35, f ? 14 : 10, '#e8f4ff', 3);
    p.outline('#3a4a6a');
  } },
  phantom: { w: 30, h: 40, draw(p, f) {
    const cloak = '#3a1a5a', shade = '#1e0a30';
    p.tri(3, 39, 14, 6, 25, 39, cloak);
    for (let x = 4; x < 25; x += 3) p.rect(x, 37, x + 1, 39 - ((x + f) % 2), shade);
    p.ell(14, 9, 6, 7, cloak);
    p.ell(15, 10, 4, 5, '#f4f4f4');              // mask
    p.rect(13, 9, 14, 9, OUTLINE); p.rect(16, 9, 17, 9, OUTLINE);
    p.line(15, 13, 15, 14, '#b44cff');
    p.line(24, 2, 24, 36, '#5a4030', 1);         // scythe
    p.line(24, 2, f ? 16 : 17, 6, '#c0c8d0', 2);
    p.outline();
  } },
  giantBat: { w: 56, h: 32, draw(p, f) {
    const wing = '#5a3a8a', dark = '#3a2060';
    const up = f ? -6 : 4;
    p.tri(28, 14, 2, 8 + up, 10, 26, wing); p.tri(28, 14, 54, 8 + up, 46, 26, wing);
    p.line(28, 14, 2, 8 + up, dark, 1); p.line(28, 14, 54, 8 + up, dark, 1);
    p.ell(28, 16, 7, 8, '#7b4fb8');
    p.tri(22, 9, 23, 2, 26, 9, '#7b4fb8'); p.tri(30, 9, 33, 2, 34, 9, '#7b4fb8');
    p.ell(25, 14, 1.6, 1.6, '#e43b44'); p.ell(31, 14, 1.6, 1.6, '#e43b44');
    p.px(26, 20, '#f4f4f4'); p.px(30, 20, '#f4f4f4'); p.rect(26, 19, 30, 19, OUTLINE);
    p.outline();
  } },
  werewolfAlpha: { w: 40, h: 38, draw(p, f) {
    const fur = '#5a4a40', light = '#a89a88', dark = '#3a2e26';
    p.rect(11 - f, 28, 15 - f, 37, dark); p.rect(23 + f, 28, 27 + f, 37, dark);
    p.ell(19, 20, 11, 11, fur);
    p.ell(20, 22, 6, 7, light);
    p.ell(26, 9, 7, 6, fur);
    p.rect(30, 9, 37, 12, fur);
    p.rect(34, 13, 37, 13, '#f4f4f4');
    p.tri(21, 5, 22, -1, 25, 4, fur); p.tri(27, 4, 30, -1, 31, 5, fur);
    p.px(28, 8, '#ffcd3a'); p.px(29, 8, '#ffcd3a');
    p.line(30, 18, 38, f ? 14 : 22, fur, 3);    // claw arm
    p.px(39, f ? 13 : 23, '#f4f4f4');
    p.line(8, 18, 3, 28, fur, 3);
    p.outline();
  } },
  giantZombie: { w: 32, h: 44, draw(p, f) {
    const skin = '#6aa04a', dark = '#3a6a2a', shirt = '#5a3a6a';
    p.rect(8 - f, 32, 13 - f, 43, '#3a2a1a'); p.rect(18 + f, 32, 23 + f, 43, '#3a2a1a');
    p.rect(5, 16, 26, 32, shirt);
    p.rect(9, 22, 12, 25, skin); p.rect(19, 18, 21, 20, skin);   // holes in the shirt
    p.rect(24, 17, 31, 21, skin); p.rect(24, 24, 30, 27, skin);  // arms
    p.ell(16, 9, 8, 8, skin);
    p.ell(19, 8, 2, 2, '#f4f4f4'); p.px(20, 8, '#e43b44');
    p.ell(14, 8, 1.6, 1.6, '#f4f4f4');
    p.rect(14, 13, 22, 14, dark);
    p.rect(10, 1, 18, 3, '#3a2a1a');
    p.outline();
  } },
  soulKing: { w: 32, h: 40, draw(p, f) {
    const robe = '#4a2a7a', ghost = '#d8e8ff';
    ghostBody(p, 16, 6, 11, 33, robe, '#2a1650', f);
    p.ell(16, 12, 6, 6, ghost);
    p.ell(14, 12, 1.4, 1.8, OUTLINE); p.ell(19, 12, 1.4, 1.8, OUTLINE);
    p.rect(10, 2, 22, 6, '#ffcd3a');             // crown
    for (let x = 10; x <= 22; x += 3) p.rect(x, 0, x, 2, '#ffcd3a');
    p.px(16, 4, '#e43b44');
    p.ell(16, 24, 3, 3, f ? '#9adfa0' : '#e8fff0');   // soul gem
    p.outline();
  } },
  masterOfSpirits: { w: 30, h: 42, draw(p, f) {
    const robe = '#2a7a7a', shade = '#1a4a4a', glow = '#80ffd0';
    p.tri(3, 41, 15, 8, 27, 41, robe);
    p.rect(13, 14, 16, 41, shade);
    for (let x = 4; x < 27; x += 4) p.rect(x, 39, x + 1, 41 - ((x + f) % 2), glow);
    p.tri(8, 14, 15, -1, 22, 14, robe);          // tall hood
    p.ell(15.5, 12, 4, 4, '#0a1a1a');
    p.px(14, 12, glow); p.px(17, 12, glow);
    p.line(4, 20, 1, f ? 14 : 18, robe, 3);
    p.line(26, 20, 29, f ? 12 : 16, robe, 3);
    p.ell(28, f ? 10 : 14, 2, 2, glow);
    p.ell(2, f ? 12 : 16, 2, 2, glow);
    p.outline();
  } },
  masterOfEarth: { w: 30, h: 40, draw(p, f) {
    const rock = '#7a6e64', dark = '#4e443e', moss = '#3d9a45';
    p.rect(8 - f, 28, 13 - f, 39, dark); p.rect(17 + f, 28, 22 + f, 39, dark);
    p.rect(5, 13, 25, 28, rock);
    p.rect(5, 13, 25, 15, moss);
    p.rect(12, 18, 18, 24, '#4fc24a');           // earth gem
    p.ell(15, 8, 6, 6, '#c89a6a');
    p.rect(9, 10, 21, 14, moss);                 // moss beard
    p.px(14, 7, OUTLINE); p.px(18, 7, OUTLINE);
    p.rect(9, 1, 21, 3, moss);
    p.rect(25, 14, 29, 22 + f * 2, rock); p.rect(1, 14, 5, 22, rock);
    p.outline();
  } },
  masterOfUndead: { w: 28, h: 40, draw(p, f) {
    const robe = '#2a4a2a', bone = '#e8e2c8';
    p.tri(3, 39, 14, 10, 25, 39, robe);
    for (let x = 4; x < 25; x += 3) p.rect(x, 37, x + 1, 39 - ((x + f) % 2), '#1a2a1a');
    p.ell(14, 9, 5, 5.5, bone);
    p.ell(12, 9, 1.4, 1.6, OUTLINE); p.ell(16.5, 9, 1.4, 1.6, OUTLINE);
    p.px(12, 9, '#6ee06a'); p.px(16, 9, '#6ee06a');
    p.rect(12, 13, 17, 14, OUTLINE); p.px(13, 13, bone); p.px(15, 13, bone);
    p.rect(9, 2, 19, 4, '#6a6a7a');              // iron crown
    for (let x = 9; x <= 19; x += 2) p.px(x, 1, '#6a6a7a');
    p.line(24, 4, 24, 38, '#e8e2c8');            // bone staff
    p.ell(24, 4, 2.2, 2.2, f ? '#6ee06a' : '#b8ffb0');
    p.outline();
  } },
  riverMonster: { w: 48, h: 48, draw(p, f) {
    const scale = '#2a5aa8', belly = '#8ac8e8';
    p.rect(0, 40, 47, 47, '#1a4a9a');
    for (let x = 0; x < 48; x += 4) p.rect(x, 39, x + 1, 39, '#b8e0ff');
    p.line(26, 46, 22 + f * 2, 18, scale, 12);
    p.line(24, 30, 20 + f * 2, 18, belly, 4);
    p.ell(26 + f * 2, 12, 12, 9, scale);
    p.tri(30, 14, 46, 18, 32, 22, scale);         // jaw
    for (let x = 33; x < 45; x += 3) p.px(x, 17, '#f4f4f4');
    p.ell(30 + f * 2, 8, 2.5, 2.5, '#ffcd3a'); p.px(31 + f * 2, 8, OUTLINE);
    p.tri(16, 6, 12, -1, 20, 4, '#3a8fff'); p.tri(22, 3, 22, -2, 27, 3, '#3a8fff');
    p.outline();
  } },
  reality: { w: 36, h: 36, draw(p, f) {
    const cols = ['#ff3ad0', '#00e0ff', '#ffcd3a', '#f4f4f4'];
    for (let i = 0; i < 6; i++) {
      const o = (i + f) % 2 ? 2 : -2;
      p.rect(6 + o, 6 + i * 4, 29 + o, 9 + i * 4, cols[(i + f) % 4]);
    }
    p.ell(18, 18, 8, 8, '#f4f4f4');
    p.ell(18 + f, 18, 4, 5, '#1a1c2c');
    p.px(17 + f, 16, '#f4f4f4');
    p.rect(2, f ? 4 : 28, 6, f ? 6 : 30, '#00e0ff'); p.rect(30, f ? 30 : 3, 34, f ? 32 : 5, '#ff3ad0');
    p.outline();
  } },
  seaMonster: { w: 56, h: 48, draw(p, f) {
    const skin = '#2a8a7a', dark = '#1a5a50', spot = '#6ae0c8';
    for (let i = 0; i < 6; i++) {
      const bx = 6 + i * 9, wig = ((i + f) % 2) ? 3 : -3;
      p.line(bx + 2, 28, bx + wig, 46, skin, 4);
      p.px(bx + wig, 46, spot);
    }
    p.ell(28, 18, 18, 15, skin);
    p.ell(20, 10, 3, 2, spot); p.ell(36, 8, 2, 2, spot); p.ell(14, 20, 2, 2, spot);
    p.ell(24, 18, 4, 4.5, '#f4f4f4'); p.ell(35, 18, 4, 4.5, '#f4f4f4');
    p.ell(25 + f, 19, 2, 2.5, OUTLINE); p.ell(36 + f, 19, 2, 2.5, OUTLINE);
    p.rect(26, 26, 34, 27, dark);
    p.outline();
  } },
  underlord: { w: 42, h: 54, draw(p, f) {
    const skin = '#3a1a2a', armor = '#1a0a14', cape = '#6a0a1a', red = '#e43b44';
    p.tri(2, 53, 21, 12, 40, 53, cape);
    p.rect(12 - f, 40, 18 - f, 53, armor); p.rect(24 + f, 40, 30 + f, 53, armor);
    p.rect(9, 20, 33, 40, armor);
    p.rect(17, 24, 25, 32, skin);
    p.ell(21, 28, 2.5, 2.5, red);
    p.rect(5, 20, 11, 24, armor); p.rect(31, 20, 37, 24, armor);     // shoulders
    p.ell(21, 12, 7, 8, skin);
    p.tri(14, 8, 6, -1, 16, 4, '#c8b8a0'); p.tri(28, 8, 36, -1, 26, 4, '#c8b8a0');   // horns
    p.rect(17, 10, 19, 11, red); p.rect(23, 10, 25, 11, red);
    p.rect(17, 16, 25, 17, OUTLINE);
    for (let x = 18; x <= 24; x += 2) p.px(x, 16, '#f4f4f4');
    p.line(36, 24, 41, f ? 14 : 30, armor, 4);
    p.ell(41, f ? 12 : 32, 3, 3, f ? red : '#ff6a00');
    p.outline('#000000');
  } },

  // ------------------------------------------------------------ pets
  pet_spider: { w: 14, h: 9, draw(p, f) {
    for (let i = 0; i < 4; i++) {
      const x = 2 + i * 3, a = (i + f) % 2;
      p.line(x + 1, 4, x, 8 - a, '#3a3a4a');
    }
    p.ell(6, 4, 4, 3, '#4a4a5a'); p.ell(11, 4, 2.5, 2.3, '#5a5a6a');
    p.px(11, 3, '#ff3ad0'); p.px(13, 3, '#ff3ad0');
    p.ell(5, 3, 1.3, 1, '#80e0ff');
    p.outline();
  } },
  pet_snake: { w: 16, h: 8, draw(p, f) {
    for (let x = 1; x < 13; x++) p.rect(x, 4 + Math.round(Math.sin((x + f * 3) * 0.8) * 1.5), x, 5 + Math.round(Math.sin((x + f * 3) * 0.8) * 1.5), '#3a8fff');
    p.ell(13.5, 3, 2.5, 2, '#3a8fff');
    p.px(14, 2, '#ffcd3a'); p.px(15, 4, '#e43b44');
    p.outline();
  } },
  pet_unicorn: { w: 17, h: 15, draw(p, f) {
    const coat = '#f4f4f4';
    p.line(5, 9, 4 - f, 14, coat, 2); p.line(11, 9, 12 + f, 14, coat, 2);
    p.ell(8, 8, 5.5, 3, coat);
    p.line(12, 7, 14, 4, coat, 3); p.ell(14.5, 3.5, 2, 1.8, coat);
    p.line(14, 1, 16, -2, '#ffcd3a');
    p.px(15, 3, OUTLINE);
    p.line(12, 2, 11, 6, '#ff9ad0', 1); p.line(2, 7, 0, f ? 9 : 11, '#ff9ad0', 2);
    p.outline();
  } },
  pet_turtle: { w: 14, h: 10, draw(p, f) {
    p.rect(2, 7, 3, 9 - f, '#4fc24a'); p.rect(9, 7, 10, 8 + f, '#4fc24a');
    p.ell(6.5, 5, 5, 3.5, '#2b8a3a');
    p.px(4, 4, '#ffcd3a'); p.px(7, 3, '#ffcd3a'); p.px(9, 5, '#ffcd3a');
    p.ell(12, 5.5 + f * 0.5, 1.8, 1.6, '#4fc24a'); p.px(13, 5, OUTLINE);
    p.outline();
  } },
  pet_weasel: { w: 16, h: 8, draw(p, f) {
    p.ell(7, 4.5, 5.5, 2, '#c08a5a');
    p.rect(2, 6, 3, 7 - f, '#8a5a3a'); p.rect(10, 6, 11, 6 + f, '#8a5a3a');
    p.ell(13, 3.5, 2.3, 2, '#c08a5a'); p.px(14, 3, OUTLINE);
    p.line(1, 4, 0, f ? 1 : 3, '#e8f4ff', 1);
    p.px(5, 2, '#e8f4ff'); p.px(3, 1, '#e8f4ff');
    p.outline();
  } },
  pet_eel: { w: 16, h: 9, draw(p, f) {
    for (let x = 1; x < 13; x++) {
      const y = 4 + Math.round(Math.sin((x - f * 2) * 0.7) * 1.5);
      p.rect(x, y, x, y + 1, '#ffcd3a');
    }
    p.ell(13.5, 4, 2.4, 2, '#ffcd3a');
    p.px(14, 3, OUTLINE);
    p.px(4, f ? 1 : 7, '#fff2a0'); p.px(9, f ? 7 : 1, '#fff2a0');
    p.outline();
  } },
  pet_lizard: { w: 16, h: 9, draw(p, f) {
    p.line(1, 6, 4, 5, '#3d9a45', 1);
    p.ell(8, 5, 4.5, 2, '#4fc24a');
    p.rect(5 - f, 7, 5 - f, 8, '#2b8a3a'); p.rect(10 + f, 7, 10 + f, 8, '#2b8a3a');
    p.ell(13, 4, 2.3, 1.8, '#4fc24a');
    p.px(13, 3, '#e43b44');
    p.rect(14, 1, 15, 1, '#c0c8d0');             // laser visor
    p.outline();
  } },

  // ------------------------------------------------------------ the trader
  trader: { w: 18, h: 26, draw(p, f) {
    const robe = '#2a1a3a', trim = '#b44cff';
    p.tri(2, 25, 9, 8, 16, 25, robe);
    p.rect(8, 12, 9, 25, trim);
    p.tri(4, 9, 9, -1, 14, 9, robe);             // hat
    p.rect(3, 8, 15, 9, robe);
    p.px(9, 3, '#ffcd3a');
    p.ell(9, 11, 2.5, 2, '#d8a878');
    p.px(8, 11, '#e43b44'); p.px(10, 11, '#e43b44');
    p.rect(7, 13, 11, 16, '#c0c8d0');            // beard
    p.line(15, 6, 15, 25, '#5a4030');
    p.ell(15, 5, 2, 2, f ? '#b44cff' : '#e0b0ff');
    p.outline();
  } },
};

// One-frame pictures (no animation).
const ART_STILL = {
  w_whip: { w: 12, h: 12, draw(p) {
    p.rect(0, 9, 2, 11, '#5a4030');
    p.line(2, 9, 5, 4, '#80e0ff');
    p.line(5, 4, 9, 2, '#80e0ff');
    p.line(9, 2, 11, 5, '#e8f8ff');
    p.px(11, 6, '#ffffff');
  } },
  w_claws: { w: 12, h: 12, draw(p) {
    p.rect(2, 7, 8, 11, '#8a5a3a');
    [3, 5, 7].forEach(x => p.line(x, 7, x + 3, 1, '#e8e8f0'));
    p.outline();
  } },
  plate: { w: 9, h: 4, draw(p) { p.ell(4.5, 2, 4, 1.6, '#f4f4f4'); p.rect(3, 1, 6, 1, '#c0c8d0'); p.outline(); } },
  scythe_wave: { w: 10, h: 16, draw(p) {
    for (let i = 0; i < 16; i++) {
      const x = Math.round(Math.sin(i / 15 * Math.PI) * 6);
      p.rect(x, i, x + 2, i, i % 4 ? '#b44cff' : '#e0b0ff');
    }
  } },
  sword_wave: { w: 9, h: 16, draw(p) {
    for (let i = 0; i < 16; i++) {
      const x = Math.round(Math.sin(i / 15 * Math.PI) * 5);
      p.rect(x, i, x + 2, i, i % 3 ? '#e8f4ff' : '#80e0ff');
    }
  } },
  sonic_ring: { w: 10, h: 10, draw(p) {
    p.ell(5, 5, 4.5, 4.5, '#ff9ad0'); p.ell(5, 5, 2.8, 2.8, null);
    p.ell(5, 5, 3.4, 3.4, '#ffd0f0'); p.ell(5, 5, 2.4, 2.4, null);
  } },
  wisp: { w: 7, h: 7, draw(p) { p.ell(3.5, 3.5, 3, 3, '#80ffd0'); p.ell(3.5, 3.5, 1.5, 1.5, '#f4fff8'); } },
  dark_orb: { w: 7, h: 7, draw(p) { p.ell(3.5, 3.5, 3, 3, '#6a2aa8'); p.ell(3.5, 3.5, 1.6, 1.6, '#17121f'); p.px(2, 2, '#e0b0ff'); } },
  bone: { w: 9, h: 4, draw(p) { p.rect(2, 1, 6, 2, '#e8e2c8'); p.rect(0, 0, 1, 3, '#e8e2c8'); p.rect(7, 0, 8, 3, '#e8e2c8'); p.outline(); } },
  bone_spike: { w: 8, h: 18, draw(p) { p.tri(0, 17, 4, 0, 7, 17, '#e8e2c8'); p.line(4, 3, 4, 16, '#b5ac8c'); } },
  stalactite: { w: 7, h: 12, draw(p) { p.tri(0, 0, 3.5, 11, 7, 0, '#7a6e64'); p.line(2, 1, 3, 7, '#9a8e84'); } },
  spore: { w: 6, h: 6, draw(p) { p.ell(3, 3, 2.5, 2.5, '#8ae070'); p.px(2, 2, '#e8ffd0'); p.outline(); } },
  goo_ball: { w: 7, h: 6, draw(p) { p.ell(3.5, 3, 3, 2.5, '#6aa04a'); p.px(2, 2, '#b8f08a'); p.outline(); } },
  water_ball: { w: 7, h: 7, draw(p) { p.ell(3.5, 3.5, 3, 3, '#3a8fff'); p.px(2, 2, '#e8f8ff'); p.outline('#1a4a9a'); } },
  rock_ball: { w: 7, h: 7, draw(p) { p.ell(3.5, 3.5, 3, 3, '#7a6e64'); p.px(2, 2, '#9a8e84'); p.outline(); } },
  ember_ball: { w: 6, h: 6, draw(p) { p.ell(3, 3, 2.5, 2.5, '#ff6a00'); p.px(2, 2, '#ffcd3a'); } },
};

// Pictures made from existing art: [newKey, sourceKey, scale, {letter: colour}].
// A source with two frames gives both (src1/src2 -> key1/key2).
const DERIVED_ART = [
  ['crabGhost1', 'crab1', 1, { U: '#e8dcff', u: '#b8a0e8', i: '#ffffff' }],
  ['crabGhost2', 'crab2', 1, { U: '#e8dcff', u: '#b8a0e8', i: '#ffffff' }],
  ['crabGhostBoss1', 'crab_boss1', 1, { U: '#e8dcff', u: '#b8a0e8', i: '#ffffff', V: '#e8dcff', v: '#b8a0e8' }],
  ['crabGhostBoss2', 'crab_boss2', 1, { U: '#e8dcff', u: '#b8a0e8', i: '#ffffff', V: '#e8dcff', v: '#b8a0e8' }],
  ['mysticGolemite1', 'golemite1', 1, { Z: '#6a5a8a', z: '#3a2a5a', M: '#b44cff', m: '#6a2aa8', O: '#e0b0ff' }],
  ['mysticGolemite2', 'golemite2', 1, { Z: '#6a5a8a', z: '#3a2a5a', M: '#b44cff', m: '#6a2aa8', O: '#e0b0ff' }],
  ['caveGolemite1', 'golemite1', 1, { Z: '#5a4a3e', z: '#2e2620', M: '#8a7a6a', m: '#5a4a3e', O: '#ff6a00' }],
  ['caveGolemite2', 'golemite2', 1, { Z: '#5a4a3e', z: '#2e2620', M: '#8a7a6a', m: '#5a4a3e', O: '#ff6a00' }],
  ['earthNinja1', 'ninja1', 1, { X: '#7a5a3a', x: '#4a3420', R: '#4fc24a' }],
  ['earthNinja2', 'ninja2', 1, { X: '#7a5a3a', x: '#4a3420', R: '#4fc24a' }],
  ['earthNinja_throw', 'ninja_throw', 1, { X: '#7a5a3a', x: '#4a3420', R: '#4fc24a' }],
  ['mysticGolem1', 'golem1', 2, { Z: '#5a4a7a', z: '#3a2a5a', M: '#b44cff', m: '#6a2aa8', O: '#e0b0ff' }],
  ['mysticGolem2', 'golem2', 2, { Z: '#5a4a7a', z: '#3a2a5a', M: '#b44cff', m: '#6a2aa8', O: '#e0b0ff' }],
  ['caveGolem1', 'golem1', 2, { Z: '#6a5a4a', z: '#3e342c', M: '#8a7a5a', m: '#5a4a3a', O: '#ff6a00' }],
  ['caveGolem2', 'golem2', 2, { Z: '#6a5a4a', z: '#3e342c', M: '#8a7a5a', m: '#5a4a3a', O: '#ff6a00' }],
  ['giantSkeleton1', 'skel_idle', 3, {}],
  ['giantSkeleton2', 'skel_shoot', 3, {}],
  ['shard_purple', 'shard', 1, { U: '#b44cff', u: '#6a2aa8', i: '#e0b0ff' }],
];
// Bigger copies of new art: [newKey, sourceKey (a key from ART), scale, frame].
const SCALED_ART = [
  ['giantUnderling1', 'underling', 3, 0], ['giantUnderling2', 'underling', 3, 1],
  ['nightmareBreeder1', 'nightmare', 2, 0], ['nightmareBreeder2', 'nightmare', 2, 1],
  ['ghoulChamp1', 'ghouler', 3, 0], ['ghoulChamp2', 'ghouler', 3, 1],
];
// The gem crab and the crystal crab boss are purple now: these textures are
// redrawn with purple in place of blue.
const PURPLE_CRABS = { keys: ['crab1', 'crab2', 'crab_boss1', 'crab_boss2', 'crab_boss3'], swap: { U: '#b44cff', u: '#6a2aa8', i: '#e0b0ff' } };
