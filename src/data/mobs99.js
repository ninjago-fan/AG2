// The 99 mobs of the ten newest stories, plus chickens, the lava chicken and
// the elemental bats. Each mob is one line of data:
//   [name, body, colour, accent colour, feature, move, shot]
//   body    - which picture it is built from (MOB_BODIES)
//   feature - what it wears on its head (MOB_FEATURES)
//   move    - how it behaves (MoreEnemies.js): walk hop shoot lob charge pounce
//             blink shield split bomb | flying: drift swoop flyshoot dropper
//   shot    - texture of what it throws, for the moves that throw things

const MOB_SETS = {
  food: [
    ['Angry Burger', 'cube', '#c8803a', '#4fc24a', 'hat', 'hop'],
    ['Hot Dog-o', 'beast', '#e07040', '#ffcd3a', 'none', 'charge'],
    ['Broccoli Bully', 'shroom', '#4f9a3a', '#a8e070', 'none', 'walk'],
    ['Pizza Flapper', 'bird', '#ffcd3a', '#e43b44', 'none', 'swoop'],
    ['Donut Roller', 'eye', '#ff9ad0', '#8a5a2b', 'none', 'drift'],
    ['Pop-corn Popper', 'blob', '#fff2c0', '#e43b44', 'crown', 'lob', 'popcorn'],
    ['Spaghetti Snake', 'snake', '#ffe080', '#e43b44', 'none', 'walk'],
    ['Cupcake Knight', 'shroom', '#ff5a8a', '#c0c8d0', 'helm', 'shield'],
    ['Onion Crier', 'blob', '#e8d0f0', '#7b4fb8', 'leaf', 'shoot', 'water_ball'],
    ['Chili Devil', 'biped', '#e43b44', '#ff8a3a', 'horns', 'lob', 'ember_ball'],
  ],
  frost: [
    ['Snow Goon', 'biped', '#f0f8ff', '#ff8a3a', 'hat', 'lob', 'snowball'],
    ['Ice Cube-oid', 'cube', '#90d8ff', '#ffffff', 'none', 'hop'],
    ['Frost Wolf', 'beast', '#b8d0e8', '#4a6a8a', 'none', 'pounce'],
    ['Chilly Penguin', 'bird', '#2a3a5a', '#ffcd3a', 'none', 'dropper', 'snowball'],
    ['Icicle Bug', 'bug', '#4dd2ff', '#e8f8ff', 'spikes', 'walk'],
    ['Blizzard Wisp', 'ghost', '#d0f0ff', '#4dd2ff', 'none', 'flyshoot', 'shard'],
    ['Yeti Junior', 'biped', '#e8f0f8', '#6a8ab0', 'horns', 'charge'],
    ['Frozen Knight', 'biped', '#7aa8d0', '#c8ced8', 'helm', 'shield'],
    ['Slush Slime', 'blob', '#a8e0f0', '#5aa0d0', 'none', 'split'],
    ['Snow Owl-ien', 'flyer', '#f4f4f4', '#8ab0d0', 'none', 'swoop'],
  ],
  pirate: [
    ['Deck Scrubber', 'biped', '#4a6ad0', '#f4f4f4', 'band', 'walk'],
    ['Cannon Carl', 'cube', '#3a3a4a', '#ff8a3a', 'none', 'lob', 'cannonball'],
    ['Parrot Pest', 'bird', '#4fc24a', '#e43b44', 'none', 'swoop'],
    ['Sea Slug-ger', 'snake', '#8a5ad0', '#4dd2ff', 'antenna', 'walk'],
    ['Flying Fish-stick', 'fish', '#e8a050', '#ffcd3a', 'none', 'drift'],
    ['Peg Leg Pete', 'biped', '#9e2835', '#ffcd3a', 'hat', 'shoot', 'cannonball'],
    ['Barrel Roller', 'cube', '#8a5a2b', '#c0c8d0', 'none', 'charge'],
    ['Crabby Mate', 'bug', '#e43b44', '#ffcd3a', 'band', 'pounce'],
    ['Ghost Sailor', 'ghost', '#b8e0d0', '#2a5a6a', 'hat', 'flyshoot', 'wisp'],
    ['Jelly Zapper', 'eye', '#ff9ad0', '#4dd2ff', 'antenna', 'dropper', 'spark_ball'],
  ],
  jungle: [
    ['Banana Bandit', 'biped', '#ffe04a', '#6a4a1a', 'band', 'lob', 'p_banana'],
    ['Vine Viper', 'snake', '#3d9a45', '#a8f08a', 'leaf', 'pounce'],
    ['Mosquito Max', 'flyer', '#6a5a4a', '#e43b44', 'antenna', 'swoop'],
    ['Jaguar Jumper', 'beast', '#e8a040', '#3a2a1a', 'none', 'pounce'],
    ['Toad-stool', 'shroom', '#c84a3a', '#fff2c0', 'none', 'hop'],
    ['Tiki Totem', 'cube', '#a86a3a', '#4fc24a', 'flame', 'shoot', 'ember_ball'],
    ['Beetle Tank', 'bug', '#2a6a5a', '#8ae070', 'horns', 'shield'],
    ['Toucan Tosser', 'bird', '#1a1c2c', '#ff8a3a', 'none', 'dropper', 'rock_ball'],
    ['Fern Fiend', 'blob', '#4fc24a', '#246a2e', 'leaf', 'split'],
    ['Jungle Spirit', 'ghost', '#a8f0a0', '#3d9a45', 'leaf', 'flyshoot', 'spore'],
  ],
  toys: [
    ['Wind-up Soldier', 'biped', '#d03a3a', '#ffcd3a', 'helm', 'shoot', 'cannonball'],
    ['Block Head', 'cube', '#4aa8f0', '#ffcd3a', 'none', 'hop'],
    ['Teddy Terror', 'biped', '#a8703a', '#f0d0a0', 'bow', 'walk'],
    ['Jack in a Box', 'cube', '#b44cff', '#4fc24a', 'hat', 'bomb'],
    ['Paper Plane', 'bird', '#f4f4f4', '#9aa3b0', 'none', 'swoop'],
    ['Rubber Ducky', 'bird', '#ffe04a', '#ff8a3a', 'crown', 'dropper', 'water_ball'],
    ['Race Car Racer', 'bug', '#ff3a3a', '#f4f4f4', 'none', 'charge'],
    ['Yo-yo Yeller', 'eye', '#4dd2ff', '#ff5a8a', 'none', 'drift'],
    ['Puppet Prankster', 'biped', '#8ad04a', '#ff5a8a', 'hat', 'blink'],
    ['Marble Muncher', 'blob', '#7a8af0', '#ffffff', 'none', 'split'],
  ],
  facility: [
    ['Lab Rat', 'beast', '#d0d0d8', '#ff9ad0', 'none', 'pounce'],
    ['Test Subject 9', 'biped', '#9adfa0', '#f4f4f4', 'glasses', 'walk'],
    ['Security Cam', 'eye', '#5d6673', '#ff4040', 'none', 'flyshoot', 'laser'],
    ['Toxic Puddle', 'blob', '#a0f03a', '#4a8a1a', 'none', 'split'],
    ['Mad Scientist', 'biped', '#f4f4f4', '#4dd2ff', 'glasses', 'lob', 'goo_ball'],
    ['Drone Zone', 'flyer', '#707884', '#00e0ff', 'antenna', 'dropper', 'spark_ball'],
    ['Locker Lurker', 'cube', '#6a8a9a', '#1a1c2c', 'none', 'bomb'],
    ['Clone Trooper-ish', 'biped', '#c0c8d0', '#3b6fd9', 'helm', 'shield'],
    ['Wire Worm', 'snake', '#ff8a3a', '#00e0ff', 'antenna', 'charge'],
    ['Gas Ghost', 'ghost', '#c8f070', '#6a8a2a', 'none', 'drift'],
  ],
  desert: [
    ['Mummy Mike', 'biped', '#e8dcb8', '#b5a070', 'band', 'walk'],
    ['Scarab Scuttler', 'bug', '#2a8ab8', '#ffcd3a', 'none', 'pounce'],
    ['Sand Shark', 'fish', '#d8b070', '#8a6a3a', 'none', 'swoop'],
    ['Cactus Hugger', 'biped', '#4f9a45', '#ff5a8a', 'spikes', 'shoot', 'thorn'],
    ['Pharaoh Cat', 'beast', '#2a2a38', '#ffcd3a', 'crown', 'pounce'],
    ['Dust Devil', 'ghost', '#d8b880', '#a8804a', 'none', 'drift'],
    ['Camel Kicker', 'beast', '#c89a5a', '#8a5a2b', 'hat', 'charge'],
    ['Cursed Urn', 'cube', '#b8603a', '#4dd2ff', 'flame', 'lob', 'dark_orb'],
    ['Vulture Vic', 'bird', '#4a3a3a', '#ff9a8a', 'none', 'dropper', 'bone'],
    ['Cobra King-ling', 'snake', '#c8a02a', '#2a6a5a', 'crown', 'shoot', 'goo_ball'],
  ],
  clouds: [
    ['Cloud Puncher', 'blob', '#ffffff', '#a8d0f0', 'none', 'hop'],
    ['Thunder Sheep', 'beast', '#f0f0ff', '#ffcd3a', 'horns', 'charge'],
    ['Wind Sprite', 'ghost', '#d8fff0', '#4dd2ff', 'bow', 'flyshoot', 'sonic_ring'],
    ['Rain-drop Kid', 'biped', '#3a8fff', '#b8e0ff', 'none', 'lob', 'water_ball'],
    ['Sky Ray', 'fish', '#5a7ad0', '#f4f4f4', 'none', 'swoop'],
    ['Kite Knight', 'flyer', '#ff5a5a', '#ffcd3a', 'helm', 'dropper', 'feather'],
    ['Balloon Goon', 'eye', '#ff6a8a', '#f4f4f4', 'hat', 'drift'],
    ['Halo Harpy', 'bird', '#ffe8a0', '#b44cff', 'crown', 'flyshoot', 'feather'],
    ['Static Cube', 'cube', '#8a9ad0', '#fff2a0', 'antenna', 'blink'],
    ['Hail Mary-o', 'shroom', '#c0e0ff', '#ff5a8a', 'none', 'lob', 'snowball'],
  ],
  dream: [
    ['Pillow Fighter', 'cube', '#f0e0ff', '#b48ad0', 'band', 'charge'],
    ['Sleepwalker', 'biped', '#7a8ad0', '#f4f4f4', 'hat', 'walk'],
    ['Sheep Count-er', 'beast', '#ffffff', '#3a3a4a', 'none', 'hop'],
    ['Moon Moth', 'flyer', '#c8b0ff', '#fff2a0', 'antenna', 'swoop'],
    ['Under the Bed-ster', 'blob', '#4a2a6a', '#ff5a8a', 'horns', 'pounce'],
    ['Teddy Scare', 'biped', '#ff9ad0', '#6a2a5a', 'bow', 'blink'],
    ['Lullaby Bird', 'bird', '#8ad0f0', '#ffcd3a', 'none', 'flyshoot', 'sonic_ring'],
    ['Dream Eater', 'eye', '#b44cff', '#ffcd3a', 'crown', 'drift'],
    ['Alarm Clock-er', 'cube', '#ffcd3a', '#e43b44', 'antenna', 'bomb'],
    ['Wish Fish', 'fish', '#ffe080', '#ff5a8a', 'flame', 'dropper', 'star_shot'],
  ],
  cosmos: [
    ['Meteor Mite', 'bug', '#8a4a2a', '#ff6a00', 'flame', 'charge'],
    ['Black Hole Bob', 'eye', '#17121f', '#b44cff', 'none', 'drift'],
    ['Star Stabber', 'biped', '#2a2a5a', '#ffcd3a', 'spikes', 'shoot', 'star_shot'],
    ['Comet Cat', 'beast', '#4dd2ff', '#f4f4f4', 'flame', 'pounce'],
    ['Void Viper', 'snake', '#4a1a6a', '#ff3ad0', 'horns', 'blink'],
    ['Saturn Slammer', 'blob', '#e8b060', '#b44cff', 'hat', 'hop'],
    ['Nova Knight', 'biped', '#ff8a3a', '#fff2a0', 'helm', 'shield'],
    ['Astro-naught', 'flyer', '#d8dce4', '#3b6fd9', 'glasses', 'flyshoot', 'plasma'],
    ['The Last Ghost', 'ghost', '#3a3a5a', '#ff4060', 'crown', 'dropper', 'dark_orb'],
  ],
};

// Birds of the barnyard, and bats of every element.
const CHICKEN_MOBS = {
  chicken: ['Chicken', 'chicken', '#f8f4e8', '#e43b44', 'none', 'peck'],
  lavaChicken: ['Lava Chicken', 'chicken', '#ff6a00', '#ffe04a', 'flame', 'lob', 'ember_ball'],
};
// [name, colour, accent, effect, particles]
const BAT_ELEMENTS = {
  fireBat: ['Fire Bat', '#ff6a00', '#ffcd3a', 'ember_ball', 'fire'],
  iceBat: ['Ice Bat', '#90d8ff', '#ffffff', 'shard', 'ice'],
  waterBat: ['Water Bat', '#3a8fff', '#b8e0ff', 'water_ball', 'water'],
  earthBat: ['Earth Bat', '#8a6a4a', '#4fc24a', 'rock_ball', 'rock'],
  lightningBat: ['Lightning Bat', '#ffe04a', '#ffffff', 'spark_ball', 'zap'],
  natureBat: ['Nature Bat', '#4fc24a', '#ff9ad0', 'spore', 'goo'],
  shadowBat: ['Shadow Bat', '#3a2a5a', '#b44cff', 'dark_orb', 'shadow'],
  lightBat: ['Light Bat', '#fff2c0', '#ffcd3a', 'star_shot', 'gold'],
};

const FLYING_MOVES = ['drift', 'swoop', 'flyshoot', 'dropper'];

// ------------------------------------------------------------ pictures

// Each body paints itself and returns where its head is: { x, y, w } (centre,
// top row and half width). There are 5 empty rows on top for hats.
const MOB_BODIES = {
  blob: { w: 16, h: 17, box: [12, 9, 2, 7], draw(p, f, c, d, a) {
    p.ell(8, 11.5 + f * 0.5, 6.5, 5 - f * 0.5, c);
    p.rect(3, 15, 12, 15, d);
    p.px(4, 9, a); p.px(5, 8, a);
    p.px(11, 12, a); p.px(4, 13, a);
    eyes(p, 7, 10); p.rect(8, 13, 10, 13, OUTLINE);
    return { x: 8, y: 6 + f, w: 4 };
  } },
  biped: { w: 15, h: 21, box: [9, 14, 3, 6], draw(p, f, c, d, a) {
    legs(p, 4, 16, 3, d, f, 4);
    p.rect(4, 11, 10, 16, c); p.rect(4, 14, 10, 14, a);
    p.rect(2, 11, 3, 14 - f, d); p.rect(11, 11 + f, 12, 14, d);
    p.ell(7.5, 8, 3.6, 3.4, c);
    eyes(p, 7, 7); p.rect(7, 10, 9, 10, d);
    return { x: 7.5, y: 5, w: 3 };
  } },
  beast: { w: 20, h: 17, box: [15, 10, 2, 6], draw(p, f, c, d, a) {
    legs(p, 4, 12, 3, d, f, 8);
    p.ell(9, 10.5, 6, 3.2, c); p.px(7, 9, a); p.px(10, 10, a); p.px(5, 11, a);
    p.ell(15, 7.8, 3.2, 2.8, c); p.rect(17, 8, 18, 9, a);
    p.px(13, 5, d); p.px(16, 5, d);
    p.px(16, 7, '#f4f4f4'); p.px(17, 7, OUTLINE);
    p.line(3, 9, 1, f ? 5 : 7, d, 1);
    return { x: 15, y: 5, w: 3 };
  } },
  bird: { w: 18, h: 16, box: [12, 8, 3, 6], draw(p, f, c, d, a) {
    p.ell(8, 10, 4.8, 3.4, c);
    if (f) p.tri(4, 10, 10, 10, 6, 3, d); else p.tri(4, 9, 10, 9, 5, 15, d);
    p.ell(12.5, 8, 2.8, 2.6, c);
    p.tri(14.5, 7, 17.5, 9, 14.5, 10, a);
    p.px(13, 7, '#f4f4f4'); p.px(14, 7, OUTLINE);
    p.tri(4, 9, 0, 8, 1, 12, d);
    return { x: 12.5, y: 5, w: 2 };
  } },
  flyer: { w: 20, h: 16, box: [12, 8, 4, 6], draw(p, f, c, d, a) {
    const wy = f ? 4 : 13;
    p.tri(7, 8, 1, wy, 6, 11, d); p.tri(13, 8, 19, wy, 14, 11, d);
    p.ell(10, 10, 4, 4, c); p.rect(8, 12, 11, 12, a);
    eyes(p, 9, 9); p.px(9, 13, '#f4f4f4'); p.px(11, 13, '#f4f4f4');
    return { x: 10, y: 6, w: 3 };
  } },
  ghost: { w: 15, h: 19, box: [10, 12, 2, 6], draw(p, f, c, d, a) {
    ghostBody(p, 7.5, 5, 5, 13, c, d, f);
    eyes(p, 7, 9, a); p.rect(8, 12, 9, 13, d);
    return { x: 7.5, y: 5, w: 4 };
  } },
  bug: { w: 18, h: 14, box: [14, 7, 2, 6], draw(p, f, c, d, a) {
    for (let i = 0; i < 3; i++) p.line(5 + i * 4, 10, 4 + i * 4 + (f ? 1 : -1), 13, d);
    p.ell(8.5, 9, 6, 3.4, c); p.line(8, 6, 8, 11, d); p.px(5, 8, a); p.px(11, 8, a); p.px(6, 10, a);
    p.ell(14.5, 9.5, 2.4, 2.2, a);
    p.px(15, 9, OUTLINE);
    return { x: 14, y: 7, w: 2 };
  } },
  fish: { w: 19, h: 16, box: [14, 8, 2, 6], draw(p, f, c, d, a) {
    p.ell(10.5, 10, 6, 3.8, c); p.rect(7, 12, 13, 12, a);
    p.tri(5, 10, 0, f ? 6 : 7, 1, f ? 13 : 14, d); p.tri(8, 7, 13, 7, 9, 4, d);
    p.px(14, 9, '#f4f4f4'); p.px(15, 9, OUTLINE); p.rect(15, 11, 16, 11, OUTLINE);
    return { x: 12, y: 6, w: 3 };
  } },
  shroom: { w: 16, h: 19, box: [11, 12, 3, 6], draw(p, f, c, d, a) {
    p.rect(5, 11, 10, 16, '#f0e0c0'); p.rect(4 + f, 17, 6 + f, 17, d); p.rect(9 - f, 17, 11 - f, 17, d);
    p.ell(8, 10, 6.8, 4.6, c); p.rect(5, 12, 10, 14, '#f0e0c0');
    p.px(4, 9, a); p.px(5, 9, a); p.px(8, 7, a); p.px(9, 7, a); p.px(12, 9, a); p.px(11, 10, a);
    eyes(p, 7, 13);
    return { x: 8, y: 6, w: 4 };
  } },
  cube: { w: 15, h: 19, box: [11, 12, 2, 6], draw(p, f, c, d, a) {
    const y = f ? 1 : 0;
    p.rect(2, 6 + y, 12, 16, c); p.rect(2, 15, 12, 16, d); p.rect(11, 6 + y, 12, 16, d);
    p.rect(2, 12, 12, 12, a); p.rect(3, 7 + y, 4, 7 + y, a);
    eyes(p, 6, 9 + y); p.rect(6, 14, 9, 14, OUTLINE);
    p.rect(3, 17, 5, 17, d); p.rect(9, 17, 11, 17, d);
    return { x: 7.5, y: 6 + y, w: 4 };
  } },
  snake: { w: 20, h: 16, box: [15, 9, 2, 6], draw(p, f, c, d, a) {
    for (let x = 1; x < 13; x++) {
      const y = 12 + Math.round(Math.sin(x * 0.9 + f * 1.6) * 1.4);
      p.rect(x, y, x, y + 2, x % 3 ? c : a);
    }
    p.rect(12, 8, 14, 14, c); p.ell(15, 8, 3, 2.6, c);
    p.px(16, 7, '#f4f4f4'); p.px(17, 7, OUTLINE); if (f) p.rect(18, 9, 19, 9, '#e43b44');
    return { x: 14.5, y: 5, w: 2 };
  } },
  eye: { w: 15, h: 18, box: [11, 10, 2, 6], draw(p, f, c, d, a) {
    p.ell(7.5, 11, 5.6, 5.2, c); p.ell(8.5, 11, 3.2, 3.2, '#f4f4f4'); p.ell(9.2, 11, 1.7, 1.7, a); p.px(9, 11, OUTLINE);
    p.rect(3, 7 - f, 4, 8, d); p.rect(11, 7 - f, 12, 8, d);
    return { x: 7.5, y: 6, w: 4 };
  } },
  chicken: { w: 16, h: 18, box: [11, 11, 2, 6], draw(p, f, c, d, a) {
    p.rect(6, 15, 6, 17, '#ff9a2a'); p.rect(9, 15 - f, 9, 17 - f, '#ff9a2a');
    p.ell(7, 12, 4.8, 3.6, c); p.tri(3, 11, 0, 6, 5, 9, c);
    p.rect(5, 11, 8, 12 + f, d);
    p.ell(11, 8, 2.6, 2.8, c); p.rect(10, 4, 12, 5, '#e43b44'); p.px(11, 3, '#e43b44');
    p.tri(13, 7, 16, 9, 13, 10, '#ffb02a'); p.px(13, 11, '#e43b44');
    p.px(12, 7, OUTLINE); p.px(4, 9, a);
    return { x: 11, y: 4, w: 2 };
  } },
};

const MOB_FEATURES = {
  none() {},
  horns(p, h, a) { p.tri(h.x - h.w - 1, h.y - 3, h.x - h.w + 2, h.y + 1, h.x - h.w, h.y + 1, a); p.tri(h.x + h.w + 1, h.y - 3, h.x + h.w - 1, h.y + 1, h.x + h.w - 2, h.y + 1, a); },
  crown(p, h) { p.rect(h.x - 2, h.y - 2, h.x + 2, h.y, '#ffcd3a'); [-2, 0, 2].forEach(o => p.px(h.x + o, h.y - 3, '#ffcd3a')); p.px(h.x, h.y - 1, '#e43b44'); },
  hat(p, h, a) { p.rect(h.x - h.w, h.y, h.x + h.w, h.y, a); p.rect(h.x - 2, h.y - 3, h.x + 2, h.y - 1, a); },
  antenna(p, h, a) { p.line(h.x - 1, h.y, h.x - 2, h.y - 3, OUTLINE); p.line(h.x + 1, h.y, h.x + 2, h.y - 3, OUTLINE); p.px(h.x - 2, h.y - 4, a); p.px(h.x + 2, h.y - 4, a); },
  spikes(p, h, a) { for (let o = -h.w; o <= h.w; o += 2) p.line(h.x + o, h.y - 2, h.x + o, h.y, a); },
  leaf(p, h) { p.line(h.x, h.y, h.x, h.y - 2, '#246a2e'); p.ell(h.x + 1.5, h.y - 2.5, 2, 1.2, '#6ee06a'); },
  flame(p, h, a, f) { p.tri(h.x - 2, h.y + 1, h.x + 2, h.y + 1, h.x + (f ? 1 : -1), h.y - 4, '#ff6a00'); p.px(h.x, h.y - 1, '#ffe04a'); p.px(h.x, h.y, '#ffe04a'); },
  band(p, h, a) { p.rect(h.x - h.w, h.y + 1, h.x + h.w, h.y + 1, '#e43b44'); p.px(h.x - h.w - 1, h.y + 2, '#e43b44'); },
  bow(p, h) { p.tri(h.x - 3, h.y - 2, h.x, h.y, h.x - 3, h.y + 1, '#ff3a7a'); p.tri(h.x + 3, h.y - 2, h.x, h.y, h.x + 3, h.y + 1, '#ff3a7a'); p.px(h.x, h.y, '#ffcd3a'); },
  helm(p, h, a) { p.rect(h.x - h.w, h.y - 1, h.x + h.w, h.y + 1, a); p.rect(h.x - h.w + 1, h.y - 2, h.x + h.w - 1, h.y - 2, a); p.px(h.x, h.y - 3, '#e43b44'); p.px(h.x, h.y - 4, '#e43b44'); },
  glasses(p, h) { p.rect(h.x - 1, h.y + 2, h.x + 3, h.y + 2, OUTLINE); p.px(h.x, h.y + 2, '#4dd2ff'); p.px(h.x + 3, h.y + 2, '#4dd2ff'); },
};

// Paint one frame (0 or 1) of a mob. Returns a grid of colours.
function paintMob([, body, c, a, feature], f) {
  const b = MOB_BODIES[body];
  const p = makePainter(b.w, b.h);
  const head = b.draw(p, f, c, shadeColor(c, 0.62), a);
  MOB_FEATURES[feature || 'none'](p, head, a, f);
  p.outline();
  return p.g;
}

// Shots and things only the new mobs, rides and weapons use.
const MOB_SHOTS = {
  popcorn: { w: 7, h: 7, draw(p) { p.ell(3, 3, 2, 2, '#fff8e0'); p.ell(4.6, 4, 2, 2, '#ffe8a0'); p.outline('#b08a3a'); } },
  snowball: { w: 7, h: 7, draw(p) { p.ell(3.5, 3.5, 3, 3, '#f4fcff'); p.px(4, 4, '#a8d0f0'); p.px(2, 5, '#a8d0f0'); } },
  cannonball: { w: 7, h: 7, draw(p) { p.ell(3.5, 3.5, 3, 3, '#2a2a38'); p.px(2, 2, '#9aa3b0'); } },
  spark_ball: { w: 7, h: 7, draw(p) { p.ell(3.5, 3.5, 2, 2, '#fff2a0'); p.line(0, 3, 6, 3, '#ffcd3a'); p.line(3, 0, 3, 6, '#ffcd3a'); } },
  star_shot: { w: 7, h: 7, draw(p) { p.line(3, 0, 3, 6, '#ffe04a'); p.line(0, 3, 6, 3, '#ffe04a'); p.rect(2, 2, 4, 4, '#ffffff'); } },
  thorn: { w: 8, h: 3, draw(p) { p.line(0, 1, 7, 1, '#a8e070'); p.px(0, 0, '#4f9a45'); p.px(0, 2, '#4f9a45'); } },
  feather: { w: 9, h: 4, draw(p) { p.line(0, 2, 8, 1, '#ffffff'); p.rect(2, 0, 6, 1, '#e0d0ff'); } },
  p_banana: { w: 9, h: 7, draw(p) { bananaShape(p, 9, 7); } },
  egg: { w: 6, h: 7, draw(p) { p.ell(3, 3.6, 2.4, 3, '#fff8e8'); p.outline('#b5ac8c'); } },
  w_bananaGun: { w: 12, h: 12, draw(p) {
    p.line(1, 5, 9, 3, '#ffe04a', 2); p.px(11, 2, '#6a4a1a'); p.px(10, 2, '#6a4a1a'); p.line(2, 6, 9, 5, '#d8a82a');
    p.line(3, 7, 2, 10, '#8a5a2b', 2); p.px(5, 8, '#5d6673'); p.px(6, 7, '#5d6673');
  } },
  item_lavaChicken: { w: 11, h: 10, draw(p) {
    p.ell(5, 4.5, 3.8, 3.2, '#c85a1a'); p.px(4, 3, '#ffb04a'); p.px(6, 5, '#ffe04a'); p.px(3, 5, '#ff6a00');
    p.line(7, 7, 9, 9, '#f4f4f4'); p.px(9, 8, '#f4f4f4'); p.outline();
  } },
  bush: { w: 34, h: 16, draw(p) {
    [[7, 10, 6], [14, 7, 6], [22, 8, 6], [28, 11, 5]].forEach(([x, y, r], i) => p.ell(x, y, r, r - 0.5, i % 2 ? '#1c3a24' : '#234a2c'));
    p.rect(2, 12, 32, 15, '#1c3a24');
  } },
};

function bananaShape(p, w, h) {
  for (let i = 0; i <= 20; i++) {
    const t = i / 20, x = 1 + t * (w - 3), y = Math.sin(t * Math.PI) * (h - 4) + 1;
    p.rect(x, y, x + 1, y + 1, t > 0.6 ? '#ffe04a' : '#ffd02a');
  }
  p.px(0, 1, '#6a4a1a'); p.px(w - 1, 1, '#6a4a1a');
}

// The new rides, two frames each.
const RIDE_ART = {
  ride_dragon: { w: 28, h: 19, draw(p, f) {
    const c = '#8a2a3a', d = '#5a1a2a';
    p.tri(8, 8, 15, 8, f ? 4 : 7, f ? 0 : 17, '#ff8a3a');
    p.ell(12, 11, 7, 3.6, c); p.rect(7, 13, 16, 13, '#ffcd3a');
    p.line(5, 11, 0, 8, c, 2); p.tri(0, 5, 3, 8, 0, 10, '#ff8a3a');
    p.line(18, 10, 21, 5, c, 3); p.ell(23, 5, 3.4, 2.5, c); p.rect(24, 5, 27, 6, c);
    p.px(23, 4, '#ffe04a'); p.line(20, 1, 21, 3, '#ffcd3a'); p.line(22, 0, 23, 2, '#ffcd3a');
    legs(p, 8, 14, 3, d, f, 6); p.outline();
  } },
  ride_banana: { w: 28, h: 14, draw(p, f) {
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, x = 2 + t * 22, y = 2 + Math.sin(t * Math.PI) * 6;
      p.rect(x, y, x + 1, y + 4, i % 8 ? '#ffe04a' : '#ffd02a');
      p.px(x, y + 4, '#c8982a');
    }
    p.rect(1, 1, 2, 3, '#6a4a1a'); p.rect(25, 1, 26, 3, '#6a4a1a');
    [[5, 11], [13, 12], [21, 10]].forEach(([x, y], i) => p.px(x + (f ? 1 : 0), y + (i + f) % 2, '#ff9af0'));
    p.px(20, 7, OUTLINE); p.px(22, 6, OUTLINE); p.outline();
  } },
  ride_nut: { w: 20, h: 17, draw(p, f) {
    p.ell(10, 10, 7.5, 6, '#b8703a'); p.ell(10, 6, 8, 3.2, '#7a4a22');
    for (let x = 3; x < 17; x += 3) p.px(x + f, 6, '#a8703a');
    p.rect(9, 1, 10, 3, '#5a3a1a'); p.px(f ? 6 : 13, 11, '#e8a860'); p.px(f ? 12 : 7, 13, '#e8a860'); p.outline();
  } },
  ride_bolt: { w: 28, h: 14, draw(p, f) {
    const c = f ? '#fff2a0' : '#ffe04a';
    p.tri(1, 9 - f, 15, 3, 14, 9, c); p.tri(12, 5, 27, 5 + f, 13, 12, c);
    p.line(4, 8, 23, 6, '#ffffff', 2); p.outline('#b8802a');
  } },
};

// ------------------------------------------------------------ definitions

// Keys of each set's mobs, in order: MOB_KEYS.food[0] = 'food0'.
const MOB_KEYS = {};
const MOB_DATA = {};        // key -> its line of data
const MOB_CHARS = {};       // key -> its character in the level maps

(() => {
  let code = 0xE000;        // private characters, so they never clash with the letters
  const add = (key, data, stats, flying) => {
    MOB_DATA[key] = data;
    ENEMIES[key] = Object.assign({ name: data[0], move: data[5], shot: data[6] }, stats);
    const ch = String.fromCharCode(code++);
    MOB_CHARS[key] = ch;
    ENEMY_CHARS[ch] = key;
    if (flying) FLYING_ENEMIES.push(key);
  };
  const HP = { walk: 8, hop: 8, shoot: 6, lob: 6, charge: 8, pounce: 6, blink: 6, shield: 9, split: 7, bomb: 6, drift: 6, swoop: 5, flyshoot: 5, dropper: 5 };
  const FX = ['goo', 'ice', 'water', 'rock', 'confetti', 'spark', 'bone', 'ghost', 'shadow', 'ember'];
  Object.entries(MOB_SETS).forEach(([set, list], si) => {
    MOB_KEYS[set] = list.map((data, i) => {
      const key = set + i, move = data[5], flying = FLYING_MOVES.includes(move);
      add(key, data, {
        hp: HP[move] + Math.floor(si / 3), damage: move === 'charge' || move === 'shield' || move === 'bomb' ? 2 : 1,
        speed: move === 'walk' ? 44 : 34, score: 50 + si * 5, coins: [2, 4], gems: [0, 1], potionChance: 0.2, fx: FX[si],
        knockResist: move === 'shield' || move === 'charge' ? 0.4 : 1,
      }, flying);
      return key;
    });
  });
  add('chicken', CHICKEN_MOBS.chicken, { hp: 2, damage: 1, speed: 30, score: 10, coins: [1, 1], potionChance: 0.35, fx: 'feathers' });
  add('lavaChicken', CHICKEN_MOBS.lavaChicken, { hp: 6, damage: 1, speed: 46, score: 60, coins: [2, 4], potionChance: 0, fx: 'ember' });
  Object.entries(BAT_ELEMENTS).forEach(([key, [name, c, a, shot, fx]]) => {
    add(key, [name, 'flyer', c, a, 'none', 'swoop', shot], {
      hp: 3, damage: 1, speed: 40, score: 35, coins: [1, 3], potionChance: 0.15, fx, element: fx,
    }, true);
  });
})();
