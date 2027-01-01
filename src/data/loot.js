// Level-up items. Every time you level up you get one: 8 rarities with 100
// items each (10 kinds x 10 names). You carry three into battle; each can be
// used again and again once it has recharged.

// chance: how likely the rarity is at level 1. The numbers are weights: they
// are compared with each other, so common comes up most and divine hardly ever.
const RARITIES = [
  { key: 'common',     name: 'COMMON',     chance: 89.9, color: 0xc0c8d0, power: 1,   names: ['RUSTY', 'DUSTY', 'WOBBLY', 'SQUEAKY', 'OLD', 'TINY', 'CHEWED', 'SOGGY', 'PLAIN', 'BENT'] },
  { key: 'uncommon',   name: 'UNCOMMON',   chance: 81.4, color: 0x6ee06a, power: 1.6, names: ['SHINY', 'STURDY', 'LUCKY', 'FRESH', 'SNEAKY', 'JOLLY', 'SPEEDY', 'PEPPY', 'CLEVER', 'MINTY'] },
  { key: 'rare',       name: 'RARE',       chance: 72.3, color: 0x4da0ff, power: 2.5, names: ['SILVER', 'FROSTY', 'HUMMING', 'POLISHED', 'DARING', 'GLOWING', 'TWISTED', 'SECRET', 'BRAVE', 'STORMY'] },
  { key: 'epic',       name: 'EPIC',       chance: 57.4, color: 0xb44cff, power: 4,   names: ['GOLDEN', 'ROARING', 'ENCHANTED', 'FEARLESS', 'BLAZING', 'HAUNTED', 'MIGHTY', 'WICKED', 'ROYAL', 'THUNDERING'] },
  { key: 'legendary',  name: 'LEGENDARY',  chance: 39.9, color: 0xffa02a, power: 6.5, names: ['HERO\'S', 'DRAGON\'S', 'ANCIENT', 'CRIMSON', 'PHOENIX', 'TITAN\'S', 'UNBREAKABLE', 'CHAMPION\'S', 'SUNFORGED', 'FORGOTTEN'] },
  { key: 'mythic',     name: 'MYTHIC',     chance: 21.3, color: 0xff4a6a, power: 10,  names: ['KRAKEN\'S', 'PHANTOM', 'TIMELESS', 'BLOOD MOON', 'SPHINX\'S', 'MINOTAUR\'S', 'OLYMPIAN', 'CURSED KING\'S', 'DREAMING', 'RUNIC'] },
  { key: 'galactical', name: 'GALACTICAL', chance: 9.7,  color: 0x4ae0ff, power: 16,  names: ['NEBULA', 'SUPERNOVA', 'BLACK HOLE', 'COMET', 'SATURN\'S', 'STARFORGED', 'COSMIC', 'ECLIPSE', 'ANDROMEDA', 'METEORIC'] },
  { key: 'divine',     name: 'DIVINE',     chance: 0.9,  color: 0xfff2a0, power: 30,  names: ['HEAVENLY', 'ETERNAL', 'INFINITE', 'ANGELIC', 'ALMIGHTY', 'HALOED', 'CELESTIAL', 'FIRST LIGHT', 'IMMORTAL', 'PERFECT'] },
];

// What an item does in battle (GameMega.js, useLoot). value(p, r): the number
// shown in its description, from the item's power and its rarity (0-7).
const LOOT_KINDS = [
  { key: 'fire',   name: 'FIRE SCROLL',   value: p => 12 * p, text: v => `3 HOMING FIREBALLS, ${v} DAMAGE EACH.` },
  { key: 'bomb',   name: 'BOOM BOTTLE',   value: p => 22 * p, text: v => `A BIG EXPLOSION AROUND YOU, ${v} DAMAGE.` },
  { key: 'heal',   name: 'HEART JUICE',   value: (p, r) => 2 + r, text: v => `HEALS ${v} HEARTS.` },
  { key: 'bubble', name: 'BUBBLE WAND',   value: (p, r) => 3 + r, text: v => `A SHIELD BUBBLE FOR ${v} SECONDS.` },
  { key: 'snow',   name: 'SNOW GLOBE',    value: (p, r) => 3 + r, text: v => `FREEZES EVERY MOB ON SCREEN FOR ${v} SECONDS.` },
  { key: 'drum',   name: 'THUNDER DRUM',  value: p => 10 * p, text: v => `LIGHTNING HITS EVERY MOB ON SCREEN, ${v} DAMAGE.` },
  { key: 'pepper', name: 'RAGE PEPPER',   value: (p, r) => 5 + r, text: v => `ATTACK TWICE AS FAST FOR ${v} SECONDS.` },
  { key: 'watch',  name: 'STOPWATCH',     value: (p, r) => 2 + r, text: v => `STOPS TIME FOR ${v} SECONDS.` },
  { key: 'whistle', name: 'GHOST WHISTLE', value: p => 9 * p, text: v => `4 GHOSTS HUNT DOWN MOBS, ${v} DAMAGE EACH.` },
  { key: 'star',   name: 'FALLING STAR',  value: p => 16 * p, text: v => `STARS FALL ON THE 5 CLOSEST MOBS, ${v} DAMAGE EACH.` },
];

const LOOT_SLOTS = 3;
const LOOT_KEYS = [',', '.', '/'];

// An item is a number: rarity * 100 + (name * 10 + kind).
function lootItem(id) {
  const r = Math.floor(id / 100), kind = LOOT_KINDS[id % 10], n = Math.floor((id % 100) / 10);
  const rar = RARITIES[r];
  // Later names in a list are a little stronger.
  const value = Math.round(kind.value(rar.power * (1 + n * 0.04), r));
  return {
    id, r, rarity: rar, kind: kind.key, name: rar.names[n] + ' ' + kind.name, value, desc: kind.text(value),
    cooldown: Math.round(26000 - r * 1400 - n * 200), icon: 'loot_' + kind.key,
  };
}
const LOOT_COUNT = RARITIES.length * 100;

const LOOT_ART = {
  fire(p) { p.rect(2, 2, 9, 9, '#f0e0b0'); p.rect(1, 1, 10, 2, '#c8a060'); p.rect(1, 9, 10, 10, '#c8a060'); p.tri(3, 8, 8, 8, 6, 3, '#ff6a00'); p.px(5, 7, '#ffe04a'); },
  bomb(p) { p.ell(5.5, 7.5, 4, 3.6, '#3d9a45'); p.rect(4, 1, 7, 4, '#8ae070'); p.rect(4, 1, 7, 1, '#8a5a2b'); p.px(4, 7, '#ffffff'); p.px(8, 0, '#ffcd3a'); },
  heal(p) { p.rect(3, 3, 8, 10, '#ffffff'); p.rect(4, 5, 7, 9, '#ff5a8a'); p.line(7, 0, 6, 4, '#ff5a8a'); },
  bubble(p) { p.ell(5.5, 4, 3.6, 3.6, '#4dd2ff'); p.ell(5.5, 4, 2.2, 2.2, '#e8f8ff'); p.line(5, 8, 5, 11, '#ff9ad0', 2); },
  snow(p) { p.ell(6, 5, 4.6, 4.4, '#b8f0ff'); p.tri(3, 8, 9, 8, 6, 3, '#3d9a45'); p.px(3, 3, '#ffffff'); p.px(8, 4, '#ffffff'); p.rect(2, 9, 9, 10, '#8a5a2b'); },
  drum(p) { p.rect(2, 4, 9, 9, '#e43b44'); p.rect(2, 3, 9, 4, '#f4f4f4'); p.rect(2, 9, 9, 9, '#ffcd3a'); p.line(7, 4, 5, 7, '#ffe04a'); p.line(5, 7, 7, 7, '#ffe04a'); p.line(7, 7, 5, 9, '#ffe04a'); },
  pepper(p) { p.line(8, 3, 6, 7, '#e43b44', 3); p.line(6, 7, 2, 10, '#e43b44', 2); p.rect(8, 0, 9, 2, '#3d9a45'); p.px(7, 4, '#ff9a8a'); },
  watch(p) { p.ell(6, 7, 4.4, 4.2, '#ffcd3a'); p.ell(6, 7, 3, 3, '#ffffff'); p.line(5, 7, 5, 5, '#1a1c2c'); p.line(5, 7, 7, 7, '#1a1c2c'); p.rect(5, 1, 6, 2, '#c28a1e'); },
  whistle(p) { p.ell(4.5, 7, 3.4, 3.2, '#9adfa0'); p.rect(5, 4, 10, 6, '#9adfa0'); p.px(4, 7, '#1a1c2c'); p.px(2, 2, '#e8fff0'); p.px(4, 1, '#e8fff0'); },
  star(p) { p.tri(6, 0, 3, 7, 9, 7, '#ffe04a'); p.tri(0, 4, 11, 4, 6, 8, '#ffe04a'); p.tri(2, 10, 6, 4, 6, 8, '#ffe04a'); p.tri(9, 10, 5, 4, 5, 8, '#ffe04a'); },
};
