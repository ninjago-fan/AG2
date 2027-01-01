// Main menu > LEVEL CREATOR. Paint ground, coins, mobs and bosses on a grid,
// then play your level. Levels are kept on this device (Profile.myLevels).
//
// A saved level: { id, name, theme, width, rows, mobs: [[type, x, y]],
//   bosses: [[type, x, y]] }. rows only hold the tiles and simple things;
// mobs are stored by name, so old levels keep working when mobs are added.

const CREATOR_TILE = 8;            // pixels per tile in the editor
const CREATOR_VIEW = 60;           // columns on screen
const CREATOR_TOOLS = [
  { ch: '#', name: 'GROUND', frame: 0 }, { ch: '=', name: 'PLATFORM', frame: 2 }, { ch: '.', name: 'ERASE' },
  { ch: 'P', name: 'START', tex: 'player_idle' }, { ch: 'C', name: 'CHEST', tex: 'chest_closed' },
  { ch: 'o', name: 'COIN', tex: 'coin1' }, { ch: 'G', name: 'GEM', tex: 'gem' }, { ch: 'h', name: 'POTION', tex: 'potion' }, { ch: 'H', name: 'HEART', tex: 'heart_container' },
  { ch: 'mob', name: 'MOB' }, { ch: 'boss', name: 'BOSS' },
];

function emptyCustomLevel() {
  const width = 100;
  const rows = Array.from({ length: LEVEL_ROWS }, (v, y) => (y >= 14 ? '#' : '.').repeat(width));
  const put = (x, y, ch) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); };
  put(3, 13, 'P');
  put(width - 5, 13, 'C');
  return { id: 'lv' + Date.now().toString(36), name: 'MY LEVEL', theme: 0, width, rows, mobs: [], bosses: [] };
}

// Turn a saved level into the kind of level the game plays.
function customLevel(lv) {
  const grid = lv.rows.map(r => [...r]);
  const charOf = type => Object.keys(ENEMY_CHARS).find(c => ENEMY_CHARS[c] === type);
  lv.mobs.forEach(([type, x, y]) => { const ch = charOf(type); if (ch && grid[y] && x < lv.width) grid[y][x] = ch; });
  const bosses = lv.bosses.filter(b => BOSS_CLASSES[b[0]]).slice(0, 2);
  // Bosses always wait in the last screen of the level.
  bosses.forEach(([, x, y], i) => {
    x = Phaser.Math.Clamp(x, lv.width - ARENA_WIDTH + 12, lv.width - 3);
    while (grid[y][x] === 'C' || grid[y][x] === 'K') x--;
    grid[y][x] = i ? '&' : 'K';
  });
  return {
    name: lv.name, theme: lv.theme, width: lv.width, map: grid.map(r => r.join('')),
    boss: bosses[0] ? bosses[0][0] : null, boss2: bosses[1] ? bosses[1][0] : null,
    secrets: [], runeWalls: [], rune: 'earth',
    difficulty: { enemySpeed: 1.2, fireRate: 0.9, swoop: 1.2, hpBonus: 0 },
  };
}

class CreatorScene extends Phaser.Scene {
  constructor() { super('CreatorScene'); }

  create(data) {
    const W = this.scale.width;
    this.leaving = false;
    this.lv = data && data.level ? GameState.clone(data.level) : GameState.clone(Profile.get().myLevels[0] || emptyCustomLevel());
    this.tool = 0;
    this.scrollCol = 0;
    this.mobList = [...new Set(Object.values(ENEMY_CHARS))].sort((a, b) => ENEMIES[a].name.localeCompare(ENEMIES[b].name));
    this.bossList = Object.keys(BOSS_CLASSES).sort((a, b) => ENEMIES[a].name.localeCompare(ENEMIES[b].name));
    this.mob = Math.max(0, this.mobList.indexOf('slime'));
    this.boss = Math.max(0, this.bossList.indexOf('golem'));
    this.undo = [];
    this.dirty = false;
    Music.forScene(this, SONGS.menu);

    this.sky = this.add.image(0, 20, 'sky_0').setOrigin(0).setDisplaySize(W, LEVEL_ROWS * CREATOR_TILE);
    this.lines = this.add.graphics().setAlpha(0.18);
    for (let x = 0; x <= CREATOR_VIEW; x++) this.lines.fillStyle(0x000000).fillRect(x * 8, 20, 1, 136);
    for (let y = 0; y <= LEVEL_ROWS; y++) this.lines.fillRect(0, 20 + y * 8, W, 1);
    this.cells = this.add.container(0, 0);
    this.arena = this.add.rectangle(0, 20, 2, 136, 0xff4040, 0.7).setOrigin(0);
    this.hover = this.add.rectangle(0, 0, 8, 8).setStrokeStyle(1, 0xffffff).setOrigin(0).setVisible(false);

    // Top row: name and what to do with the level.
    this.add.rectangle(0, 0, W, 20, 0x10101c).setOrigin(0);
    this.nameButton = makeButton(this, 74, 10, 140, 15, '', () => this.rename());
    makeButton(this, 168, 10, 40, 15, 'NEW', () => this.openLevel(emptyCustomLevel(), 'A FRESH LEVEL'));
    makeButton(this, 218, 10, 52, 15, 'NEXT >', () => this.nextSaved());
    makeButton(this, 268, 10, 40, 15, 'SAVE', () => this.save(), { tint: 0x80ff80 });
    makeButton(this, 318, 10, 52, 15, 'DELETE', () => this.remove(), { tint: 0xff8080 });
    makeButton(this, 372, 10, 48, 15, 'PLAY >', () => this.play(), { tint: 0xffcd3a });
    makeButton(this, 440, 10, 60, 15, 'MENU', () => this.leave());

    // Scroll bar under the grid.
    this.add.rectangle(0, 156, W, 12, 0x10101c).setOrigin(0);
    this.thumb = this.add.rectangle(0, 158, 60, 8, 0xffcd3a).setOrigin(0);
    const bar = this.add.zone(0, 156, W, 12).setOrigin(0).setInteractive();
    const drag = p => { if (p.isDown) this.scrollTo(Math.round(p.x / W * this.lv.width - CREATOR_VIEW / 2)); };
    bar.on('pointerdown', drag);
    bar.on('pointermove', drag);

    // Tools.
    this.add.rectangle(0, 168, W, 104, 0x10101c).setOrigin(0);
    this.toolBoxes = CREATOR_TOOLS.map((t, i) => {
      const x = 23 + i * 43, y = 184;
      const box = this.add.rectangle(x, y, 40, 24, 0x2a2a4a).setStrokeStyle(1, 0x5a5a7a).setInteractive({ useHandCursor: true });
      box.on('pointerdown', () => this.pick(i));
      if (t.frame !== undefined) this.add.image(x, y, 'tiles', t.frame);
      else if (t.tex) this.add.image(x, y, t.tex);
      else if (t.ch === '.') pixelText(this, x, y, 'X', { origin: 0.5, scale: 2, tint: 0xff6060 });
      return box;
    });
    this.mobIcon = this.add.image(23 + 9 * 43, 184, 'slime1');
    this.bossIcon = this.add.image(23 + 10 * 43, 184, 'golem1');

    const row = (y, get, change) => {
      const text = pixelText(this, 150, y, '', { origin: 0.5 });
      makeButton(this, 22, y, 24, 14, '<<', () => change(-10));
      makeButton(this, 48, y, 22, 14, '<', () => change(-1));
      makeButton(this, 252, y, 22, 14, '>', () => change(1));
      makeButton(this, 278, y, 24, 14, '>>', () => change(10));
      return { text, get };
    };
    const turn = (key, list, tool) => d => { this[key] = (this[key] + d + list.length) % list.length; this.pick(tool); };
    this.rowsUi = [
      row(208, () => 'MOB: ' + ENEMIES[this.mobList[this.mob]].name.toUpperCase(), turn('mob', this.mobList, 9)),
      row(225, () => 'BOSS: ' + ENEMIES[this.bossList[this.boss]].name.toUpperCase(), turn('boss', this.bossList, 10)),
      row(242, () => 'LOOK: ' + (this.lv.theme + 1) + '/' + THEMES.length, d => { this.lv.theme = (this.lv.theme + d + THEMES.length) % THEMES.length; this.changed(); this.draw(); }),
      row(259, () => 'LENGTH: ' + this.lv.width, d => this.resize(d)),
    ];
    makeButton(this, 332, 208, 60, 14, 'UNDO', () => this.undoLast());
    this.tip = pixelText(this, 300, 222, '', { tint: 0xffe080 }).setMaxWidth(174);

    // Painting.
    const area = this.add.zone(0, 20, W, 136).setOrigin(0).setInteractive();
    area.on('pointerdown', p => { Sfx.unlock(); this.snapshot(); this.paint(p, true); });
    area.on('pointermove', p => {
      const c = this.cellAt(p);
      this.hover.setVisible(true).setPosition((c.x - this.scrollCol) * 8, 20 + c.y * 8);
      if (p.isDown) this.paint(p, false);
    });
    area.on('pointerout', () => this.hover.setVisible(false));
    this.input.on('wheel', (p, o, dx, dy) => this.scrollTo(this.scrollCol + (dy > 0 ? 6 : -6)));

    const kb = this.input.keyboard;
    kb.on('keydown-LEFT', () => this.scrollTo(this.scrollCol - 6));
    kb.on('keydown-RIGHT', () => this.scrollTo(this.scrollCol + 6));
    kb.on('keydown-Z', () => this.undoLast());
    kb.on('keydown-ENTER', () => this.play());
    kb.on('keydown-ESC', () => this.leave());

    this.pick(0);
    this.say(InputMode.ipad ? 'PICK A TOOL, THEN DRAW WITH YOUR FINGER.' : 'PICK A TOOL AND DRAW. ARROWS SCROLL, Z UNDOES.');
    this.cameras.main.fadeIn(250);
  }

  say(text, tint = 0xffe080) { this.tip.setText(text).setTint(tint); }
  changed() { this.dirty = true; }

  snapshot() {
    this.undo.push(JSON.stringify(this.lv));
    if (this.undo.length > 30) this.undo.shift();
  }

  undoLast() {
    if (!this.undo.length) { Sfx.play('error'); return; }
    this.lv = JSON.parse(this.undo.pop());
    Sfx.play('select');
    this.draw();
  }

  pick(i) {
    this.tool = i;
    Sfx.play('select');
    this.draw();
  }

  cellAt(p) {
    return { x: Phaser.Math.Clamp(Math.floor(p.x / 8) + this.scrollCol, 0, this.lv.width - 1), y: Phaser.Math.Clamp(Math.floor((p.y - 20) / 8), 0, LEVEL_ROWS - 1) };
  }

  setCell(x, y, ch) {
    const r = this.lv.rows[y];
    this.lv.rows[y] = r.slice(0, x) + ch + r.slice(x + 1);
  }

  paint(p, first) {
    const { x, y } = this.cellAt(p);
    const key = x + ',' + y;
    if (!first && key === this.lastCell) return;
    this.lastCell = key;
    const t = CREATOR_TOOLS[this.tool], lv = this.lv;
    const free = list => list.filter(m => m[1] !== x || m[2] !== y);
    if ((t.ch === 'mob' || t.ch === 'boss') && !first) return;
    // You can't paint over the start or the chest: move them instead.
    if ('PC'.includes(lv.rows[y][x]) && lv.rows[y][x] !== t.ch) { if (first) this.say('MOVE THE ' + (lv.rows[y][x] === 'P' ? 'START' : 'CHEST') + ' WITH ITS OWN TOOL.'); return; }
    lv.mobs = free(lv.mobs);
    lv.bosses = free(lv.bosses);
    if (t.ch === 'mob') {
      this.setCell(x, y, '.');
      if (lv.mobs.length >= 80) { this.say('80 MOBS IS THE MOST A LEVEL CAN HAVE!', 0xff8080); return; }
      lv.mobs.push([this.mobList[this.mob], x, y]);
    } else if (t.ch === 'boss') {
      this.setCell(x, y, '.');
      if (lv.bosses.length >= 2) lv.bosses.shift();
      lv.bosses.push([this.bossList[this.boss], Math.max(x, lv.width - ARENA_WIDTH + 12), y]);
      this.say('BOSSES WAIT IN THE LAST SCREEN (RIGHT OF THE RED LINE). 2 AT MOST.');
    } else {
      // Only one start and one chest.
      if (t.ch === 'P' || t.ch === 'C') lv.rows = lv.rows.map(r => r.replace(t.ch, '.'));
      this.setCell(x, y, t.ch);
    }
    this.changed();
    this.draw();
  }

  scrollTo(c) {
    this.scrollCol = Phaser.Math.Clamp(c, 0, this.lv.width - CREATOR_VIEW);
    this.draw();
  }

  resize(d) {
    const lv = this.lv, w = Phaser.Math.Clamp(lv.width + d, 60, 300);
    if (w === lv.width) { Sfx.play('error'); return; }
    this.snapshot();
    // The start and the chest must survive when the level gets shorter.
    lv.rows = lv.rows.map(r => {
      const cut = r.slice(w);
      let out = r.slice(0, w).padEnd(w, r[r.length - 1] === '#' ? '#' : '.');
      if (cut.includes('P')) out = 'P' + out.slice(1);
      if (cut.includes('C')) out = out.slice(0, w - 2) + 'C' + out.slice(w - 1);
      return out;
    });
    lv.mobs = lv.mobs.filter(m => m[1] < w);
    lv.bosses.forEach(b => { b[1] = Phaser.Math.Clamp(b[1], w - ARENA_WIDTH + 12, w - 3); });
    lv.width = w;
    this.changed();
    this.scrollTo(this.scrollCol);
  }

  draw() {
    const lv = this.lv;
    this.cells.removeAll(true);
    this.sky.setTexture('sky_' + lv.theme).setDisplaySize(this.scale.width, 136);
    const add = (x, y, tex, frame, fit) => {
      const img = this.add.image((x - this.scrollCol) * 8 + 4, 24 + y * 8, tex, frame);
      const k = frame !== undefined ? 0.5 : Math.min(1, fit / Math.max(img.width, img.height));
      img.setScale(k);
      this.cells.add(img);
      return img;
    };
    const inView = x => x >= this.scrollCol && x < this.scrollCol + CREATOR_VIEW;
    const things = {};
    CREATOR_TOOLS.forEach(t => { if (t.tex) things[t.ch] = t.tex; });
    for (let y = 0; y < LEVEL_ROWS; y++) {
      for (let x = this.scrollCol; x < Math.min(lv.width, this.scrollCol + CREATOR_VIEW); x++) {
        const ch = lv.rows[y][x];
        if (ch === '#') add(x, y, 'tiles', lv.theme * 3 + (y > 0 && lv.rows[y - 1][x] === '#' ? 1 : 0));
        else if (ch === '=') add(x, y, 'tiles', lv.theme * 3 + 2);
        else if (things[ch]) add(x, y, things[ch], undefined, 11);
      }
    }
    lv.mobs.forEach(([type, x, y]) => { if (inView(x) && ENEMIES[type]) add(x, y, mobFace(this, type), undefined, 13); });
    lv.bosses.forEach(([type, x, y]) => { if (inView(x) && ENEMIES[type]) add(x, y, mobFace(this, type), undefined, 26).setOrigin(0.5, 0.85); });
    this.arena.setVisible(lv.bosses.length > 0 && inView(lv.width - ARENA_WIDTH)).setX((lv.width - ARENA_WIDTH - this.scrollCol) * 8);
    this.thumb.setX(this.scrollCol / lv.width * 480).width = CREATOR_VIEW / lv.width * 480;
    this.toolBoxes.forEach((b, i) => b.setStrokeStyle(i === this.tool ? 2 : 1, i === this.tool ? 0xffcd3a : 0x5a5a7a));
    this.nameButton.setLabel(lv.name);
    this.rowsUi.forEach(r => r.text.setText(r.get()).setScale(Math.min(1, 180 / (r.get().length * 7))));
    const icon = (img, type) => { img.setTexture(mobFace(this, type)); img.setScale(Math.min(1, 20 / Math.max(img.width, img.height))); };
    icon(this.mobIcon, this.mobList[this.mob]);
    icon(this.bossIcon, this.bossList[this.boss]);
  }

  rename() {
    if (TextPrompt.el) return;
    TextPrompt.open({
      title: 'NAME YOUR LEVEL', placeholder: this.lv.name, maxLength: 18,
      onDone: text => {
        const name = cleanWords(text).toUpperCase().replace(/[^A-Z0-9 !.,:\-+/?%'()]/g, '').trim();
        if (name) { this.lv.name = name; this.changed(); this.draw(); }
      },
    });
  }

  save() {
    const list = Profile.get().myLevels;
    const i = list.findIndex(l => l.id === this.lv.id);
    if (i < 0 && list.length >= 30) { this.say('YOU HAVE 30 LEVELS. DELETE ONE FIRST.', 0xff8080); Sfx.play('error'); return false; }
    const copy = GameState.clone(this.lv);
    if (i >= 0) list[i] = copy; else list.push(copy);
    Profile.save();
    this.dirty = false;
    Sfx.play('buy');
    this.say('SAVED! YOU HAVE ' + list.length + (list.length === 1 ? ' LEVEL.' : ' LEVELS.'), 0x80ff80);
    return true;
  }

  openLevel(lv, words) {
    if (this.dirty) this.save();
    this.lv = GameState.clone(lv);
    this.undo = [];
    this.dirty = false;
    this.scrollCol = 0;
    Sfx.play('confirm');
    this.draw();
    this.say(words);
  }

  nextSaved() {
    if (this.dirty) this.save();
    const list = Profile.get().myLevels;
    if (!list.length) { this.say('NO SAVED LEVELS YET. PRESS SAVE!'); Sfx.play('error'); return; }
    const n = (list.findIndex(l => l.id === this.lv.id) + 1) % list.length;
    this.openLevel(list[n], `LEVEL ${n + 1} OF ${list.length}`);
  }

  // Deleting asks twice.
  remove() {
    if (this.sure !== this.lv.id) {
      this.sure = this.lv.id;
      this.say('PRESS DELETE AGAIN TO THROW THIS LEVEL AWAY.', 0xff8080);
      this.time.delayedCall(3000, () => { this.sure = null; });
      return;
    }
    const p = Profile.get();
    p.myLevels = p.myLevels.filter(l => l.id !== this.lv.id);
    Profile.save();
    this.sure = null;
    this.dirty = false;
    this.openLevel(p.myLevels[0] || emptyCustomLevel(), 'DELETED.');
  }

  play() {
    if (this.leaving || TextPrompt.el) return;
    const all = this.lv.rows.join('');
    if (!all.includes('P') || !all.includes('C')) { this.say('YOUR LEVEL NEEDS A START AND A CHEST!', 0xff8080); Sfx.play('error'); return; }
    if (this.dirty && !this.save()) return;
    this.leaving = true;
    // You play it with every weapon and rune, but you can lose.
    const s = GameState.sandbox(0);
    s.god = false;
    s.custom = GameState.clone(this.lv);
    this.registry.set('state', s);
    this.registry.set('checkpoint', null);
    Sfx.play('confirm');
    this.cameras.main.fadeOut(250);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('GameScene'));
  }

  leave() {
    if (this.leaving) return;
    if (this.dirty) this.save();
    this.leaving = true;
    TextPrompt.close();
    Sfx.play('confirm');
    this.registry.set('state', null);
    this.scene.start('MenuScene');
  }
}

// A picture of any mob or boss, for lists.
const MOB_FACES = {
  slime: 'slime1', bat: 'bat1', skeleton: 'skel_idle', gemCrab: 'crab1', golemite: 'golemite1', ninja: 'ninja1',
  ogre: 'ogre1', fedGuard: 'guard1', alien: 'alien1', alienGuard: 'aguard1', robot: 'robot1', glitch: 'glitch1',
};
function mobFace(scene, type) {
  const list = [MOB_FACES[type], BOSS_FACES[type], type + '1', type];
  return list.find(k => k && scene.textures.exists(k)) || 'slime1';
}
