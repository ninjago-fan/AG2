// The player's own level. Defeating mobs gives XP; every level up hands you a
// random battle item (loot.js) and every second level one more power. It is
// saved in the profile, so it stays with you in every run.
const LevelUp = {
  MAX: 99,
  MAX_POWER: 25,

  get level() { return Profile.get().heroLevel; },
  get xp() { return Profile.get().heroXp; },
  need(level = this.level) { return 20 + 15 * (level - 1); },
  power(level = this.level) { return Math.min(this.MAX_POWER, Math.floor(level / 2)); },

  // Chance of every rarity at a level (they add up to 1). Each level tips the
  // scale a little from the common end to the divine end.
  chances(level = this.level) {
    const w = RARITIES.map((r, i) => r.chance * Math.exp(0.015 * (level - 1) * i));
    const sum = w.reduce((a, b) => a + b, 0);
    return w.map(v => v / sum);
  },

  // A random item, one you don't have yet if that rarity has any left.
  roll(level = this.level, rnd = Math.random) {
    const c = this.chances(level);
    let x = rnd(), r = 0;
    while (r < c.length - 1 && x >= c[r]) { x -= c[r]; r++; }
    const bag = Profile.get().bag;
    let ids = Array.from({ length: 100 }, (v, i) => r * 100 + i);
    const fresh = ids.filter(id => !bag.includes(id));
    if (fresh.length) ids = fresh;
    return ids[Math.floor(rnd() * ids.length)];
  },

  // Returns the items you got (one for every level gained).
  gain(amount) {
    const p = Profile.get();
    const got = [];
    if (p.heroLevel >= this.MAX) return got;
    p.heroXp += Math.max(0, Math.round(amount));
    while (p.heroLevel < this.MAX && p.heroXp >= this.need(p.heroLevel)) {
      p.heroXp -= this.need(p.heroLevel);
      p.heroLevel++;
      const id = this.roll(p.heroLevel);
      if (!p.bag.includes(id)) p.bag.push(id);
      this.autoEquip(id);
      got.push(lootItem(id));
    }
    if (p.heroLevel >= this.MAX) p.heroXp = 0;
    if (got.length) Profile.save();
    return got;
  },

  // Fill an empty slot, or swap out a worse item of the same kind.
  autoEquip(id) {
    const eq = Profile.get().lootSlots;
    if (eq.includes(id)) return;
    const item = lootItem(id);
    const same = eq.findIndex(e => e !== null && lootItem(e).kind === item.kind);
    if (same >= 0) { if (lootItem(eq[same]).r < item.r) eq[same] = id; return; }
    const empty = eq.indexOf(null);
    if (empty >= 0) eq[empty] = id;
  },

  equip(slot, id) {
    const eq = Profile.get().lootSlots;
    const other = eq.indexOf(id);
    if (other >= 0) eq[other] = eq[slot];
    eq[slot] = id;
    Profile.save();
  },
};
