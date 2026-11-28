// The three stories, the levels of the two new ones, their cutscenes and the
// final bosses that peek out at you along the way.
//
// LEVELS (levels.js) holds every level of every story, one after another:
//   0-9    THE MASTER OF TIME
//   10-19  THE MASTER OF SPIRITS
//   20-30  THE UNDERLORD
// The new levels are generated from a seed by genLevel(), which follows the
// same platform rules as the hand-made ones: height changes only happen
// across pits, gaps are short enough to jump, floating stones sit over pits,
// and the level ends in a flat boss arena one screen wide.

const STORIES = [
  { key: 'time', name: 'THE MASTER OF TIME', first: 0, count: 10, theme: 10, color: 0xffcd3a,
    boss: 'masterOfTime', peeks: ['masterOfTime', 'masterOfSpirits'] },
  { key: 'spirits', name: 'THE MASTER OF SPIRITS', first: 10, count: 10, theme: 19, color: 0x80ffd0,
    boss: 'masterOfSpirits', peeks: ['masterOfSpirits', 'underlord'] },
  { key: 'underlord', name: 'THE UNDERLORD', first: 20, count: 11, theme: 31, color: 0xe43b44,
    boss: 'underlord', peeks: ['underlord'] },
];

function storyOf(level) {
  return STORIES.find(s => level >= s.first && level < s.first + s.count) || STORIES[0];
}

// Background and tile colours of the new levels' themes (theme numbers 11-31).
// style picks how the background is drawn (BootScene.makeNewBackground);
// tile picks the ground pattern (dirt, bricks, planks, blocks).
const NEW_THEMES = [
  { name: 'mansion', skyTop: '#140a24', skyBottom: '#4a2a5a', far: '#2a1a3a', near: '#3a2448', nearShade: '#ffcd3a', style: 'mansion', tile: 'planks', top: '#7a4a8a', fill: '#3a2440', plat: '#6a3a2a' },
  { name: 'basement', skyTop: '#0a0a0e', skyBottom: '#2a2a30', far: '#1c1c24', near: '#2a2a34', nearShade: '#6a6a7a', style: 'dungeon', tile: 'blocks', top: '#6a6a74', fill: '#3a3a44', plat: '#5a4a3a' },
  { name: 'workshop', skyTop: '#1a120a', skyBottom: '#5a3a1a', far: '#3a2a1a', near: '#2a1c10', nearShade: '#c0c8d0', style: 'workshop', tile: 'planks', top: '#a8783a', fill: '#5a3a1a', plat: '#7d8794' },
  { name: 'stables', skyTop: '#0e0a1a', skyBottom: '#3a2a3a', far: '#2a1a24', near: '#4a2a1a', nearShade: '#e8c050', style: 'stable', tile: 'dirt', top: '#e8c050', fill: '#5a3a24', plat: '#8a5a2b' },
  { name: 'field', skyTop: '#04081a', skyBottom: '#2a3a6a', far: '#18284a', near: '#14301c', nearShade: '#2a5a2a', style: 'moonHills', tile: 'dirt', top: '#2f6a3a', fill: '#2a2018', plat: '#4a3420' },
  { name: 'hauntedHouse', skyTop: '#0a140e', skyBottom: '#3a5a4a', far: '#1a2a22', near: '#22342a', nearShade: '#9adfa0', style: 'mansion', tile: 'planks', top: '#5a7a5a', fill: '#2a3a2a', plat: '#5a4030' },
  { name: 'hauntedDungeon', skyTop: '#040a08', skyBottom: '#1a3a2a', far: '#102a1c', near: '#1a2a22', nearShade: '#6ee06a', style: 'dungeon', tile: 'blocks', top: '#4a6a5a', fill: '#24342c', plat: '#3a5a4a' },
  { name: 'portalChamber', skyTop: '#0a0418', skyBottom: '#5a1a7a', far: '#3a1a5a', near: '#24103a', nearShade: '#b44cff', style: 'portal', tile: 'blocks', top: '#b44cff', fill: '#2a1440', plat: '#6a2aa8' },
  { name: 'souls', skyTop: '#020a14', skyBottom: '#2a5a7a', far: '#1a3a4a', near: '#14283a', nearShade: '#b8f0ff', style: 'souls', tile: 'dirt', top: '#8ad8e8', fill: '#1a2a3a', plat: '#5a8a9a' },
  { name: 'spiritCastle', skyTop: '#04101a', skyBottom: '#3a7a8a', far: '#1a4a5a', near: '#14303a', nearShade: '#80ffd0', style: 'castle', tile: 'bricks', top: '#a8e8e0', fill: '#3a5a64', plat: '#5a8a8a' },
  { name: 'rectMountains', skyTop: '#4a7aa8', skyBottom: '#c8d8e8', far: '#7a8494', near: '#5a6070', nearShade: '#e8f0f8', style: 'blocks', tile: 'blocks', top: '#9aa3b0', fill: '#5d6673', plat: '#7a6e64' },
  { name: 'deathValley', skyTop: '#5a1a0a', skyBottom: '#e8904a', far: '#a8502a', near: '#7a3a1a', nearShade: '#3a1a0a', style: 'desert', tile: 'dirt', top: '#d88a4a', fill: '#8a4a2a', plat: '#a86a3a' },
  { name: 'cave', skyTop: '#06060a', skyBottom: '#1a1a24', far: '#22222e', near: '#2e2a34', nearShade: '#6a5a4a', style: 'cave', tile: 'dirt', top: '#5a5060', fill: '#2a2430', plat: '#4a4050' },
  { name: 'graveyard', skyTop: '#0a0a14', skyBottom: '#4a4a5a', far: '#2a2a34', near: '#1a1a22', nearShade: '#e8e2c8', style: 'graves', tile: 'dirt', top: '#4a5a3a', fill: '#2a241e', plat: '#b5ac8c' },
  { name: 'underworld', skyTop: '#140404', skyBottom: '#8a1a0a', far: '#3a0a0a', near: '#1a0606', nearShade: '#ff6a00', style: 'lava', tile: 'blocks', top: '#ff6a00', fill: '#2e1414', plat: '#4a2020' },
  { name: 'riverOfFate', skyTop: '#040a1a', skyBottom: '#2a4a8a', far: '#1a2a5a', near: '#0e1a3a', nearShade: '#3a8fff', style: 'water', tile: 'dirt', top: '#3a6a8a', fill: '#1a2a3a', plat: '#4a5a7a' },
  { name: 'highway', skyTop: '#2a6ad8', skyBottom: '#ffd8a0', far: '#6aa86a', near: '#3a3a44', nearShade: '#ffcd3a', style: 'road', tile: 'blocks', top: '#4a4a54', fill: '#2a2a30', plat: '#ffcd3a' },
  { name: 'thePlace', skyTop: '#000000', skyBottom: '#2a0a3a', far: '#ff3ad0', near: '#1a0a2a', nearShade: '#00e0ff', style: 'void', tile: 'blocks', top: '#f4f4f4', fill: '#1a1c2c', plat: '#ff3ad0' },
  { name: 'ghoulAlley', skyTop: '#06060e', skyBottom: '#2a1a2a', far: '#1a141e', near: '#140e16', nearShade: '#ffcd3a', style: 'city', tile: 'bricks', top: '#6a4a4a', fill: '#3a2424', plat: '#5a5a64' },
  { name: 'oceanOfLies', skyTop: '#001a2a', skyBottom: '#0a6a7a', far: '#0a4a5a', near: '#063040', nearShade: '#2ad0b0', style: 'water', tile: 'dirt', top: '#e8d8a0', fill: '#3a4a5a', plat: '#2a8a8a' },
  { name: 'palaceOfDarkness', skyTop: '#000000', skyBottom: '#2a0a14', far: '#1a0a14', near: '#0a0408', nearShade: '#e43b44', style: 'castle', tile: 'bricks', top: '#5a1a2a', fill: '#1a0a10', plat: '#3a0a1a' },
];

// Small deterministic random generator (the levels are the same every time).
function levelRandom(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Build a level definition. cfg: { name, theme, seed, width, mobs, flyers,
// difficulty, rune, runeWall, boss, bossFlies }
function genLevel(cfg) {
  const rnd = levelRandom(cfg.seed);
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = list => list[Math.floor(rnd() * list.length)];
  const width = cfg.width;
  const arenaLeft = width - ARENA_WIDTH;
  const ground = [];
  const platforms = [];
  const entities = [];
  const used = new Set();
  const surf = col => { const g = ground.find(s => col >= s[0] && col <= s[1]); return g ? g[2] : -99; };
  const put = (ch, x, y) => {
    if (y !== undefined && y === surf(x) - 1) y = undefined;   // on the ground: same as no row
    const k = x + ',' + (y === undefined ? 's' : y);
    if (used.has(k) || used.has(x + ',s')) return false;
    used.add(k);
    entities.push(y === undefined ? [ch, x] : [ch, x, y]);
    return true;
  };

  // Ground segments with pits between them.
  let x = 0, y = 14;
  let first = int(14, 18);
  ground.push([0, first, 14]);
  x = first + 1;
  const stopAt = arenaLeft - 12;
  while (true) {
    const prevY = y;
    const wide = rnd() < 0.22;
    let gap = wide ? int(5, 6) : int(2, 3);
    let ny = Phaser.Math.Clamp(y + int(-2, 2), 10, 14);
    if (ny < prevY - 1 && gap > 2 && !wide) gap = 2;   // big step up: shorter gap
    const start = x + gap;
    const len = int(8, 14);
    if (start + len >= stopAt) break;
    if (wide) {
      // A stepping stone in the middle of the pit, at the lower of the two heights.
      platforms.push([x + Math.floor(gap / 2) - 1, Math.max(prevY, ny), 2]);
    }
    ground.push([start, start + len - 1, ny]);
    x = start + len;
    y = ny;
  }
  // The arena: flat, starting a little before the last screen.
  ground.push([x + 3, width - 1, 14]);

  const segs = ground.slice(1, -1);
  // Secret mound with the level's rune, and a rune vault full of gems.
  const big = segs.filter(s => s[1] - s[0] >= 8);
  const secretSeg = big[Math.floor(big.length * 0.55)] || segs[1];
  const sx = secretSeg[0] + 3;
  const secrets = [[sx, secretSeg[2] - 3, sx + 2, secretSeg[2] - 1]];
  put('o', sx, secretSeg[2] - 1); put('r', sx + 1, secretSeg[2] - 1); put('G', sx + 2, secretSeg[2] - 1);
  for (let i = sx - 1; i <= sx + 3; i++) used.add(i + ',s');
  const runeWalls = [];
  const wallSeg = big.find(s => s !== secretSeg && s[0] > secretSeg[1]) || big.find(s => s !== secretSeg);
  if (wallSeg && cfg.runeWall) {
    const wx = wallSeg[0] + 4, top = wallSeg[2];
    runeWalls.push([wx, top - 2, wx + 1, top - 1, cfg.runeWall]);
    [[wx, top - 1], [wx + 1, top - 1], [wx, top - 2], [wx + 1, top - 2]].forEach(([a, b]) => put(b === top - 1 && a === wx ? 'H' : 'G', a, b));
    for (let i = wx - 1; i <= wx + 2; i++) used.add(i + ',s');
  }

  // Coins, mobs and potions along the way.
  put('P', 2);
  for (let i = 5; i <= 9; i += 2) put('o', i, 13);
  let potionAt = 30, heartDone = false;
  ground.forEach((seg, si) => {
    const [x0, x1, top] = seg;
    if (si === ground.length - 1) return;
    // A coin arc over the pit after this segment.
    const next = ground[si + 1];
    if (next) {
      for (let c = x1 + 1; c < next[0]; c++) put('o', c, Math.min(top, next[2]) - 3);
    }
    if (si === 0) return;
    for (let c = x0 + 1; c < x1; c += 1) {
      const r = rnd();
      if (r < 0.1) {
        put(pick(cfg.mobs), c);
        c += 3;
      } else if (r < 0.15 && cfg.flyers && cfg.flyers.length) {
        put(pick(cfg.flyers), c, top - 5);
      } else if (r < 0.32) {
        put('o', c, top - 1);
      }
    }
    if (x0 > potionAt) {
      potionAt = x0 + 34;
      put('h', x0 + 1);
    }
    if (!heartDone && x0 > width * 0.45) heartDone = put('H', x0 + 2);
  });
  // A couple of mobs waiting just before the arena.
  const last = ground[ground.length - 1];
  for (let c = last[0] + 2; c < arenaLeft - 2; c += 4) put(pick(cfg.mobs), c);

  // Boss arena: boss and chest.
  if (cfg.bossFlies) put('K', width - 10, 7); else put('K', width - 10);
  put('C', width - 4);

  return {
    name: cfg.name,
    theme: cfg.theme,
    width,
    difficulty: cfg.difficulty,
    rune: cfg.rune,
    boss: cfg.boss,
    ground,
    platforms,
    secrets,
    runeWalls,
    entities,
  };
}

const NEW_LEVEL_LIST = [
  // ---- THE MASTER OF SPIRITS
  ['Midnight Mansion', 'butler', ['y', 'z', 'y'], ['L', 'b']],
  ['The Basement', 'ghostBoss', ['z', 'y', 'f'], ['b', 'L']],
  ['The Workshop', 'phantom', ['e', 'y', 'e'], ['S']],
  ['Bat Stables', 'giantBat', ['w', 'y'], ['b', 'b', 'I'], true],
  ['Werewolf Field', 'werewolfAlpha', ['w', 'z', 'w'], ['L']],
  ['The Haunted House', 'giantZombie', ['z', 'q', 'y'], ['S', 'L']],
  ['The Haunted Dungeon', 'crabGhostBoss', ['f', 'Z', 'U'], ['c', 'S'], true],
  ['The Portal Chamber', 'mysticGolem', ['e', 'U', 'e'], ['c', 'S']],
  ['The Pathway of Souls', 'soulKing', ['w', 'U', 'z'], ['L', 'S', 'L'], true],
  ['The Castle of Spirits', 'masterOfSpirits', ['U', 'Z', 'w'], ['S', 'c']],
  // ---- THE UNDERLORD
  ['The Rectangle Mountains', 'masterOfEarth', ['E', 'M', 'm'], ['b']],
  ['Death Valley', 'masterOfUndead', ['f', 'z', 'u'], ['b', 'L']],
  ['The Cave', 'caveGolem', ['M', 'N', 'M'], ['b']],
  ['The Bone Graveyard', 'giantSkeleton', ['f', 'W', 'Z'], ['L']],
  ['The Underworld', 'giantUnderling', ['u', 'W', 'D'], ['I']],
  ['The River of Fate', 'riverMonster', ['N', 'q', 'u'], ['L', 'I']],
  ['The Highway of Life', 'reality', ['T', 'u', 'T'], ['I'], true],
  ['The Place', 'nightmareBreeder', ['q', 'T', 'X'], ['S', 'I'], true],
  ['The Ghoul-ing Ally', 'ghoulChamp', ['T', 'D', 'z'], ['I']],
  ['Ocean of Lies', 'seaMonster', ['q', 'N', 'q'], ['I', 'L']],
  ['The Palace of Darkness', 'underlord', ['D', 'W', 'u', 'T'], ['I', 'S'], true],
];

const NEW_LEVEL_DEFS = NEW_LEVEL_LIST.map(([name, boss, mobs, flyers, bossFlies], i) => {
  const story = i < 10 ? 1 : 2;
  const k = story === 1 ? i : i - 10;
  return genLevel({
    name, boss, mobs, flyers, bossFlies,
    theme: 11 + i,
    seed: 777 + i * 131,
    width: 150 + (k % 4) * 6 + story * 4,
    rune: RUNE_ORDER[i % RUNE_ORDER.length],
    runeWall: RUNE_ORDER[(i + 4) % RUNE_ORDER.length],
    difficulty: {
      enemySpeed: 1.5 + story * 0.05 + k * 0.01,
      fireRate: 0.65 - story * 0.03,
      swoop: 1.4,
      hpBonus: story * 2 + Math.floor(k / 3),
    },
  });
});
NEW_LEVEL_DEFS.forEach(def => LEVELS.push(Object.assign({}, def, { map: buildLevelMap(def) })));

// The bosses' looks (first frame), for peeks and cutscenes.
const BOSS_FACES = {
  masterOfTime: 'timemaster1', masterOfSpirits: 'masterOfSpirits1', underlord: 'underlord1',
};

// Lines the final bosses say when they peek out at you.
const PEEK_LINES = {
  masterOfTime: ['TICK TOCK, HERO...', 'I HAVE SEEN YOUR FUTURE.', 'YOU ARE RUNNING OUT OF TIME!', 'HURRY UP. I AM WAITING.'],
  masterOfSpirits: ['THE SPIRITS WHISPER YOUR NAME...', 'BOO! DID I SCARE YOU?', 'MY GHOSTS ARE WATCHING YOU.', 'WHEN TIME FALLS, SPIRITS RISE.'],
  underlord: ['DOWN BELOW, I RULE EVERYTHING.', 'YOUR LIGHT WILL GO OUT.', 'HA HA HA... COME CLOSER.', 'EVERY PATH LEADS TO ME.'],
};

// Cutscenes for the new levels (same format as story.js).
const NEW_STORY_LINES = [
  ['THE MASTER OF TIME WAS ONLY THE BEGINNING. A MANSION GLOWS AT MIDNIGHT...', 'THE BUTLER', 'GOOD EVENING. THE MASTER OF SPIRITS IS NOT TAKING VISITORS.'],
  ['STAIRS LEAD DOWN INTO A DAMP, DARK BASEMENT.', 'THE GHOST', 'OOOOOH... NOBODY COMES DOWN HERE AND LEAVES!'],
  ['TOOLS, GEARS AND MAGIC POTIONS COVER EVERY TABLE.', 'THE PHANTOM', 'I BUILT A THOUSAND TRAPS. AND ONE OF ME IS NEVER ENOUGH.'],
  ['SOMETHING FLAPS IN THE STABLES. SOMETHING BIG.', 'THE GIANT BAT', 'SCREEEEECH! MY BABIES ARE HUNGRY!'],
  ['A FULL MOON RISES OVER A FIELD OF HOWLING.', 'THE WEREWOLF ALPHA', 'AWOOOO! THIS IS MY PACK AND MY FIELD!'],
  ['THE HAUNTED HOUSE CREAKS. THE FLOOR GROANS.', 'THE GIANT ZOMBIE', 'BRAAAINS... BIG BRAINS... YUM.'],
  ['DEEP IN THE DUNGEON, A PURPLE GLOW FLICKERS.', 'THE CRYSTAL CRAB GHOST', 'CLICK... CLACK... I CAME BACK. AND I AM STILL MAD!'],
  ['RUNES SPIN IN THE AIR AROUND A HUGE GLOWING PORTAL.', 'THE MYSTIC GOLEM', 'ONLY THE WORTHY MAY PASS THE PORTAL. YOU ARE NOT WORTHY.'],
  ['A PATH OF FLOATING SOULS LEADS TO A THRONE.', 'THE SOUL KING', 'EVERY SOUL HERE BOWS TO ME. YOURS WILL TOO.'],
  ['THE CASTLE OF SPIRITS. THE MASTER WAITS AT THE TOP.', 'THE MASTER OF SPIRITS', 'YOU BEAT TIME ITSELF. BUT YOU CANNOT BEAT WHAT IS ALREADY DEAD!'],
  ['THE SPIRITS ARE FREE. BUT FAR BELOW, SOMETHING DARKER STIRS.', 'THE MASTER OF EARTH', 'THESE MOUNTAINS ARE MINE. EVERY SINGLE RECTANGLE!'],
  ['A HOT, DRY VALLEY FULL OF BONES.', 'THE MASTER OF UNDEAD', 'RISE, MY FRIENDS! WE HAVE A GUEST!'],
  ['THE CAVE GETS DARKER WITH EVERY STEP.', 'THE GOLEM OF THE CAVE', 'GRRRMMM. YOU ARE STANDING ON MY TOES.'],
  ['TOMBSTONES AS FAR AS YOU CAN SEE.', 'THE GIANT SKELETON', 'I HAVE A BONE TO PICK WITH YOU. 206 OF THEM!'],
  ['THE UNDERWORLD. LAVA, SMOKE, AND TINY HORNED THINGS.', 'THE GIANT UNDERLING', 'THE UNDERLORD SAYS I CAN EAT YOU. HEE HEE!'],
  ['A BLACK RIVER FLOWS THROUGH THE UNDERWORLD.', 'RIVER MONSTER OF FATE', 'THE RIVER DECIDES WHO LIVES. IT HAS DECIDED.'],
  ['A HIGHWAY THAT GOES ON FOREVER. THE WORLD STARTS TO GLITCH.', 'REALITY', 'NOTHING IS REAL. NOT EVEN YOU.'],
  ['YOU REACH... THE PLACE. JUST THE PLACE.', 'THE NIGHT-MARE BREEDER', 'MY NIGHT-MARES WILL TRAMPLE YOUR DREAMS!'],
  ['A DARK ALLEY. SOMEONE IS CRACKING THEIR KNUCKLES.', 'THE GHOUL-ING ALLY CHAMP', 'I AM THE CHAMP OF THIS ALLY. NOBODY BEATS THE CHAMP!'],
  ['AN OCEAN WHERE NOTHING IS WHAT IT SEEMS.', 'THE SEA MONSTER OF LIES', 'I AM A TINY FRIENDLY FISH. TRUST ME. BLUB.'],
  ['THE PALACE OF DARKNESS. THE UNDERLORD AT LAST.', 'THE UNDERLORD', 'TIME FELL. SPIRITS FELL. NOW I WILL SWALLOW ALL THE LIGHT!'],
];
NEW_STORY_LINES.forEach(([intro, who, line], i) => {
  const level = 10 + i;
  STORY[level] = {
    theme: 11 + i, left: 'player', right: NEW_LEVEL_DEFS[i].boss + '1',
    lines: [['', intro], [who, line]],
  };
});
STORY[19].lines.push(['YOU', 'GOOD THING I BROUGHT A FLASHLIGHT. AND A SWORD.']);
STORY[30].lines.push(['YOU', 'THEN I WILL JUST HAVE TO SHINE BRIGHTER!']);
STORY.ending_time = STORY.ending;
STORY.ending_time.lines = [
  ['', 'THE MASTER OF TIME FADES AWAY, AND TIME FLOWS NORMALLY AGAIN.'],
  ['YOU', 'TEN CHESTS. TEN BOSSES. ONE VERY TIRED HERO.'],
  ['', 'BUT A COLD WIND BLOWS... THE MASTER OF SPIRITS HAS WOKEN UP. THE NEXT STORY IS OPEN!'],
];
STORY.ending_spirits = {
  theme: 19, left: 'player', right: 'chest_open',
  lines: [
    ['', 'THE MASTER OF SPIRITS VANISHES IN A PUFF OF MIST. THE GHOSTS CAN REST.'],
    ['YOU', 'TWENTY CHESTS! MY BACKPACK IS GETTING HEAVY.'],
    ['', 'THEN THE GROUND SHAKES. THE UNDERLORD IS COMING. THE LAST STORY IS OPEN!'],
  ],
};
STORY.ending_underlord = {
  theme: 4, left: 'player', right: 'chest_open',
  lines: [
    ['', 'THE UNDERLORD CRUMBLES, AND LIGHT POURS BACK INTO THE WORLD.'],
    ['YOU', 'TIME, SPIRITS AND DARKNESS. ALL BEATEN!'],
    ['', 'EVERY TREASURE IS YOURS. YOU ARE THE GREATEST HERO OF ALL. THE END!'],
  ],
};
