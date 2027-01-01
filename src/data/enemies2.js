// Mobs and bosses of THE MASTER OF SPIRITS and THE UNDERLORD stories
// (behaviour in SpiritEnemies.js and SpiritBosses.js), plus the buff that
// makes every mob and boss tougher.

// Every mob and boss gets more health than its base `hp`.
const ENEMY_BUFF = { mobHp: 1.5, bossHp: 1.4, speed: 1.1 };

// From level 2 of the first story on, mobs and bosses are 10 times stronger:
// 10 times the health, and every hit hurts one more heart. Hard mode piles
// more on top.
const ENEMY_POWER = { hp: 10, hurt: 1 };
const HARD_MODE = { hp: 2, speed: 1.2, fireRate: 0.75, hurt: 1, gold: 2, xp: 2 };

Object.assign(ENEMIES, {
  werewolf:    { name: 'Werewolf', hp: 6, damage: 2, speed: 42, pounceRange: 120, score: 45, coins: [2, 4], potionChance: 0.2, fx: 'bone' },
  zombie:      { name: 'Zombie', hp: 7, damage: 1, speed: 22, knockResist: 0.5, score: 35, coins: [2, 3], potionChance: 0.2, fx: 'goo' },
  funZombie:   { name: 'Fun Sized Zombie', hp: 3, damage: 1, speed: 62, score: 25, coins: [1, 2], potionChance: 0.1, fx: 'goo' },
  crabGhost:   { name: 'Gem Crab Ghost', hp: 4, damage: 1, speed: 34, fireRate: 2300, score: 40, coins: [2, 3], gems: [0, 1], potionChance: 0.15, fx: 'amethyst' },
  mysticGolemite: { name: 'Mystic Golemite', hp: 5, damage: 1, hopEvery: 1600, hopSpeed: 85, hopVelocity: -240, knockResist: 0.4, score: 35, coins: [2, 3], potionChance: 0.15, fx: 'shadow' },
  lostSoul:    { name: 'Lost Soul', hp: 3, damage: 1, speed: 38, score: 30, coins: [1, 3], potionChance: 0.15, fx: 'ghost' },
  spirit:      { name: 'Spirit', hp: 4, damage: 1, speed: 36, fireRate: 2600, score: 40, coins: [2, 3], potionChance: 0.15, fx: 'ghost' },
  earthNinja:  { name: 'Earth Ninja', hp: 4, damage: 1, speed: 80, range: 180, throwRate: 1700, score: 40, coins: [2, 4], potionChance: 0.2, fx: 'rock' },
  zombieZombie:{ name: 'Zombie Zombie', hp: 10, damage: 2, speed: 20, knockResist: 0.3, score: 60, coins: [3, 4], potionChance: 0.25, fx: 'goo' },
  caveGolemite:{ name: 'Golemite of the Cave', hp: 7, damage: 1, hopEvery: 1500, hopSpeed: 95, hopVelocity: -220, knockResist: 0.3, score: 40, coins: [2, 4], gems: [0, 1], potionChance: 0.15, fx: 'rock' },
  funSkeleton: { name: 'Fun Sized Skeleton', hp: 3, damage: 1, speed: 50, range: 190, fireRate: 1300, score: 30, coins: [1, 3], potionChance: 0.2, fx: 'bone' },
  underling:   { name: 'Underling', hp: 4, damage: 1, hopEvery: 1200, fireRate: 2000, score: 40, coins: [2, 3], potionChance: 0.2, fx: 'ember' },
  mossnster:   { name: 'Moss-nster', hp: 9, damage: 2, speed: 18, fireRate: 2600, knockResist: 0.3, score: 55, coins: [3, 4], potionChance: 0.25, fx: 'rock' },
  necromancer: { name: 'Necromancer', hp: 6, damage: 1, fireRate: 2200, summonEvery: 4500, score: 60, coins: [3, 5], gems: [0, 1], potionChance: 0.3, fx: 'shadow' },
  nightmare:   { name: 'Night-mare', hp: 5, damage: 2, speed: 40, chargeSpeed: 230, score: 50, coins: [2, 4], potionChance: 0.2, fx: 'shadow' },
  ghouler:     { name: 'Late Night Ghoul-er', hp: 5, damage: 2, speed: 34, lungeSpeed: 220, score: 50, coins: [2, 4], potionChance: 0.2, fx: 'smoke' },
  lieBerry:    { name: 'Lie-berry', hp: 4, damage: 1, hopSpeed: 90, score: 35, coins: [2, 3], potionChance: 0.1, fx: 'blood' },
  darkGuard:   { name: 'Dark Guard', hp: 8, damage: 2, speed: 32, chargeSpeed: 180, chargeRange: 120, score: 60, coins: [3, 4], gems: [0, 1], potionChance: 0.25, fx: 'shadow' },
  spiritGuard: { name: 'Spirit Guard', hp: 7, damage: 1, speed: 30, range: 200, fireRate: 2000, blinkEvery: 3500, score: 60, coins: [3, 4], potionChance: 0.25, fx: 'ghost' },

  // The Master of Spirits story.
  butler:          { name: 'THE BUTLER', hp: 170, damage: 2, score: 6500, coins: [30, 30], gems: [8, 8], potionChance: 0, fx: 'spark', glow: 0xe8e8f0 },
  ghostBoss:       { name: 'THE GHOST', hp: 185, damage: 2, score: 7000, coins: [30, 30], gems: [8, 8], potionChance: 0, fx: 'ghost', glow: 0xe8fff0 },
  phantom:         { name: 'THE PHANTOM', hp: 200, damage: 2, score: 7500, coins: [32, 32], gems: [8, 8], potionChance: 0, fx: 'shadow', glow: 0xb44cff },
  giantBat:        { name: 'THE GIANT BAT', hp: 210, damage: 2, score: 8000, coins: [32, 32], gems: [9, 9], potionChance: 0, fx: 'purple', glow: 0x7b4fb8 },
  werewolfAlpha:   { name: 'THE WEREWOLF ALPHA', hp: 225, damage: 2, score: 8500, coins: [34, 34], gems: [9, 9], potionChance: 0, fx: 'bone', glow: 0xffe8b0 },
  giantZombie:     { name: 'THE GIANT ZOMBIE', hp: 245, damage: 2, score: 9000, coins: [34, 34], gems: [9, 9], potionChance: 0, fx: 'goo', glow: 0x8ae070 },
  crabGhostBoss:   { name: 'THE CRYSTAL CRAB GHOST', hp: 255, damage: 2, score: 9500, coins: [36, 36], gems: [12, 12], potionChance: 0, fx: 'amethyst', glow: 0xb44cff },
  mysticGolem:     { name: 'THE MYSTIC GOLEM', hp: 270, damage: 2, score: 10000, coins: [36, 36], gems: [10, 10], potionChance: 0, fx: 'shadow', glow: 0xb44cff },
  soulKing:        { name: 'THE SOUL KING', hp: 290, damage: 2, score: 11000, coins: [38, 38], gems: [10, 10], potionChance: 0, fx: 'ghost', glow: 0x9adfa0 },
  masterOfSpirits: { name: 'THE MASTER OF SPIRITS', hp: 330, damage: 2, score: 14000, coins: [44, 44], gems: [14, 14], potionChance: 0, fx: 'ghost', glow: 0x80ffd0 },

  // The Underlord story.
  masterOfEarth:   { name: 'THE MASTER OF EARTH', hp: 340, damage: 2, score: 15000, coins: [44, 44], gems: [12, 12], potionChance: 0, fx: 'rock', glow: 0x4fc24a },
  masterOfUndead:  { name: 'THE MASTER OF UNDEAD', hp: 355, damage: 2, score: 15500, coins: [44, 44], gems: [12, 12], potionChance: 0, fx: 'bone', glow: 0x9adfa0 },
  caveGolem:       { name: 'THE GOLEM OF THE CAVE', hp: 370, damage: 3, score: 16000, coins: [46, 46], gems: [14, 14], potionChance: 0, fx: 'rock', glow: 0x8a7a6a },
  giantSkeleton:   { name: 'THE GIANT SKELETON', hp: 385, damage: 2, score: 16500, coins: [46, 46], gems: [12, 12], potionChance: 0, fx: 'bone', glow: 0xe8e2c8 },
  giantUnderling:  { name: 'THE GIANT UNDERLING', hp: 400, damage: 2, score: 17000, coins: [48, 48], gems: [12, 12], potionChance: 0, fx: 'ember', glow: 0xff6a00 },
  riverMonster:    { name: 'RIVER MONSTER OF FATE', hp: 420, damage: 2, score: 17500, coins: [48, 48], gems: [14, 14], potionChance: 0, fx: 'water', glow: 0x3a8fff },
  reality:         { name: 'REALITY', hp: 430, damage: 2, score: 18000, coins: [50, 50], gems: [14, 14], potionChance: 0, fx: 'glitch', glow: 0xff3ad0 },
  nightmareBreeder:{ name: 'THE NIGHT-MARE BREEDER', hp: 445, damage: 2, score: 18500, coins: [50, 50], gems: [14, 14], potionChance: 0, fx: 'shadow', glow: 0x6a2aa8 },
  ghoulChamp:      { name: 'THE GHOUL-ING ALLY CHAMP', hp: 460, damage: 3, score: 19000, coins: [52, 52], gems: [14, 14], potionChance: 0, fx: 'smoke', glow: 0x9adf60 },
  seaMonster:      { name: 'THE SEA MONSTER OF LIES', hp: 480, damage: 2, score: 20000, coins: [52, 52], gems: [16, 16], potionChance: 0, fx: 'water', glow: 0x2ad0b0 },
  underlord:       { name: 'THE UNDERLORD', hp: 540, damage: 3, score: 30000, coins: [70, 70], gems: [20, 20], potionChance: 0, fx: 'shadow', glow: 0xe43b44 },
});

// The Gem Crab and the Crystal Crab are purple now.
ENEMIES.gemCrab.fx = 'amethyst';
ENEMIES.crystalCrab.fx = 'amethyst';
ENEMIES.crystalCrab.glow = 0xb44cff;

Object.assign(ENEMY_CHARS, {
  w: 'werewolf', z: 'zombie', y: 'funZombie', c: 'crabGhost', e: 'mysticGolemite', L: 'lostSoul',
  S: 'spirit', E: 'earthNinja', Z: 'zombieZombie', M: 'caveGolemite', f: 'funSkeleton', u: 'underling',
  N: 'mossnster', W: 'necromancer', I: 'nightmare', T: 'ghouler', q: 'lieBerry', D: 'darkGuard', U: 'spiritGuard',
});
FLYING_ENEMIES.push('crabGhost', 'lostSoul', 'spirit', 'nightmare');

// Every boss has a special ability of its own, used every so often (and
// right away when it gets angry). See Boss.castSpecial in SpiritBosses.js.
const BOSS_SPECIALS = {
  golem:           { name: 'OVERGROWTH', kind: 'spikes', n: 5 },
  crystalCrab:     { name: 'AMETHYST STORM', kind: 'ring', tex: 'shard_purple', n: 14, trail: 'amethyst' },
  stranger:        { name: 'SHADOW CLONES', kind: 'clones', tex: 'dagger_shadow' },
  dragon:          { name: 'FIRESTORM', kind: 'rain', tex: 'fireball', n: 14, trail: 'fire' },
  hauntedTree:     { name: 'ROOT PRISON', kind: 'cage', tex: 'acorn' },
  gateGuard:       { name: 'LOCKDOWN', kind: 'lasers' },
  giantAlien:      { name: 'ABDUCTION', kind: 'pull' },
  alienKing:       { name: 'ROYAL DECREE', kind: 'summon', type: 'alienGuard', count: 2, max: 3 },
  superComputer:   { name: 'SYSTEM CRASH', kind: 'reverse' },
  masterOfTime:    { name: 'TIME WARP', kind: 'slow' },

  butler:          { name: 'SERVE DINNER', kind: 'rain', tex: 'plate', n: 14 },
  ghostBoss:       { name: 'POSSESSION', kind: 'reverse' },
  phantom:         { name: 'PHANTOM CLONES', kind: 'clones', tex: 'scythe_wave' },
  giantBat:        { name: 'ECHO SCREECH', kind: 'ring', tex: 'sonic_ring', n: 12 },
  werewolfAlpha:   { name: 'HOWL AT THE MOON', kind: 'howl', type: 'werewolf' },
  giantZombie:     { name: 'UNDYING', kind: 'heal' },
  crabGhostBoss:   { name: 'CRYSTAL CAGE', kind: 'cage', tex: 'shard_purple', trail: 'amethyst' },
  mysticGolem:     { name: 'RUNE SHIELD', kind: 'shield' },
  soulKing:        { name: 'SOUL DRAIN', kind: 'drain' },
  masterOfSpirits: { name: 'SPIRIT STORM', kind: 'storm', tex: 'wisp' },

  masterOfEarth:   { name: 'EARTHQUAKE', kind: 'quake', tex: 'boulder' },
  masterOfUndead:  { name: 'RAISE THE DEAD', kind: 'summon', type: 'funSkeleton', count: 3, max: 4 },
  caveGolem:       { name: 'CAVE-IN', kind: 'quake', tex: 'stalactite' },
  giantSkeleton:   { name: 'BONE PRISON', kind: 'spikes', tex: 'bone_spike', n: 7 },
  giantUnderling:  { name: 'INFERNO', kind: 'wave', tint: 0xff6a00 },
  riverMonster:    { name: 'TIDAL SURGE', kind: 'wave', tint: 0x3a8fff },
  reality:         { name: 'REALITY WARP', kind: 'warp' },
  nightmareBreeder:{ name: 'STAMPEDE', kind: 'stampede' },
  ghoulChamp:      { name: "CHAMPION'S FURY", kind: 'fury' },
  seaMonster:      { name: 'LIES', kind: 'lies' },
  underlord:       { name: 'DARKNESS FALLS', kind: 'darkness' },
};
