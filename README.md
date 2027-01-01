# AG1

A side-scrolling pixel-art platformer that runs in a web browser with no internet connection.
Run right, collect gold and runes, buy and upgrade weapons, fight your way through 13 stories
(142 levels) and beat the boss, or two bosses, guarding each treasure chest.
Play with a keyboard or with touch buttons on an iPad.

## How to run

**Option 1: open the file.** Double-click `index.html` (or drag it into a browser window).

**Option 2: local server (use this if option 1 shows a blank screen or saving doesn't work).**
Some browsers restrict pages opened from `file://`. From this folder, run either:

```bash
node serve.js
```

```bash
python -m http.server 8000
```

Then open <http://localhost:8000> in your browser. Stop the server with `Ctrl+C`.

Everything the game needs is in this folder. Phaser 3 is included as `lib/phaser.min.js`, and
all graphics and sounds are generated in code. Only the idea chat needs a connection.

## iPad or computer

The first screen asks what you're playing on. Click or tap to choose (you can switch later in
**SETTINGS** on the main menu).

- **iPad:** on-screen buttons. Left/right arrows (slide your finger between them), V to crouch,
  JUMP, HIT, DASH, WPN (next weapon), RIDE (pegasus, once you own it) and the round **pause
  button** at the bottom middle of the screen. Tap a weapon icon to switch to it and a rune icon
  to use its power; they sit under the hearts and the score. Drag either row, or the yellow scroll bar under it, to
  see the rest. Your battle items are on the right edge. Every menu can be tapped.
- **Computer:** the keyboard controls below. Menus can also be clicked.

## Controls (keyboard)

| Key | Action |
| --- | --- |
| Left / Right arrows | Move |
| Up arrow | Jump. Press again in mid-air to double jump. Release early for a shorter jump. |
| Down arrow | Crouch. Flying shots pass over you; melee, falling rocks and shockwaves still hit. |
| Space (or J) | Attack with the equipped weapon (hold to keep attacking) |
| Shift | Dash. You can't be hurt while dashing. One dash per jump. |
| D / S / H / A / C / W | Dagger / Sword / Hammer / Battle Axe / Claws / Shock Whip |
| B / F / T / M / R | Bow / Fire Wand / Throwing Axe / Bombs / Boom-arang |
| I / N / U / L / O | Ice / Earth / Air / Lightning / Void Wand |
| 0 | Banana Gun |
| Tab | Next weapon |
| 1 - 9 | Rune powers, in order: Earth, Crystal, Shadow, Water, Ice, Light, Undead, Time, Air |
| - = [ ] \\ ; ' \` | Life, Death, Nature, Fire, Mind, Metal, Energy, Form |
| , . / | Your three battle items |
| Q E Z X G K | Rune powers too: Earth, Shadow, Water, Ice, Undead, Air |
| P | Get on or off your ride |
| Y | Spawn a random mob (sandbox mode only) |
| V | Shaders on/off |
| Esc | Pause (in the pause menu: Q quits to the main menu, or click BACK TO MAP) |

## Rules

- **Platforms are deadly from the side and from below.** Landing on top of ground or a platform is
  safe. Walking into a wall, bumping your head on a ceiling, or falling into a pit kills you.
  Clipping just the **corner** of a ledge or ceiling bounces you off instead.
- Dying sends you back to the start of the level with the stats you had when the level began.
  Once a boss fight has started, dying puts you back at the boss instead.
- After taking damage you are invincible for about one second.
- Each level ends in a boss arena. Beat the boss and the treasure chest drops from the sky.
- Touching the chest completes the level, saves your progress, and takes you back to the map.
- The first time you reach each level, a short cutscene plays. Press Enter/Space or tap for the
  next line, or skip it with Esc or the SKIP button.

## Stories and the map

There are 13 stories, each with its own map: **The Master of Time** (10 levels), **The Master
of Spirits** (10 levels), **The Underlord** (11 levels), and ten newer ones about food, frost,
pirates, the jungle, toys, the facility, the desert, the clouds, dreams and the cosmos (10 to 12
levels each). In the newer stories a middle level and the last level have two bosses at once. Beating a story's final boss opens the
next story. Switch maps with the < > arrows (or Up/Down).

- Pick a level on the map to play it. Levels you've finished (gold dots) can be played again as
  often as you like.
- Locked levels (grey dots) open one at a time: finish the last level you unlocked to open the
  next one.
- The **shop** is in the top right corner of the map: click or tap it to shop.
- **Double-click (or double-tap) the shop** to visit **the trader**, a dark wizard. He shows a clue
  for each of his secret codes. Tell him a code (TELL HIM A CODE) and he gives you a reward that
  lasts forever. The rewards can be switched off and on again in SETTINGS.
- **Hard mode:** every level you finish unlocks it (H, or the HARD MODE button on the map). Mobs have
  twice the health again, move and shoot faster and hit harder, for double gold and XP. Levels
  beaten in hard mode get a red ring.
- The story's final boss sneaks along with you: now and then the top of a shadowy head comes up
  behind a bush. It never says anything.

## Sandbox mode

**SANDBOX** on the main menu: play any level of any story with every weapon (fully upgraded),
every rune, all the pets, the pegasus, lots of gold and god mode (you can't die; switch it off in
the sandbox menu). Press Y (or MOB on an iPad) in a level to spawn a random mob. The sandbox shop
is free to use. Nothing in the sandbox is saved.

## Settings

**SETTINGS** on the main menu: music volume, sound volume, shaders, iPad or computer controls,
**rune links** (pick a rune for jump, attack and crouch: doing the movement casts the rune whenever
it's charged), and an on/off switch for each trader reward you've earned.

## Strength

Mobs and bosses have 10 times as much health everywhere except the first level, and every hit costs
one more heart. Change `ENEMY_POWER` and `HARD_MODE` in `src/data/enemies2.js` to tune this.

## Player level and battle items

Beating mobs gives XP. Every level up gives +1 power per two levels (25 at most) and one of 800
battle items: 100 in each of 8 rarities (common, uncommon, rare, epic, legendary, mythic,
galactical, divine). The higher your level, the better the chances of the rare ones; the
**BACKPACK** (main menu or map) shows the exact chances for your next level up. Carry three of them
into battle. They recharge after use and are yours for every future run.

## Level creator

**LEVEL CREATOR** on the main menu: draw ground and platforms, place coins, gems, any mob and up to
two bosses, pick one of the looks, save and play. Levels are kept on this device (30 at most).

## Idea chat

**IDEA CHAT** on the main menu: send ideas for the next update, with a link or a `.mcsong` song from
Music Creator. Cussing is refused, and phone numbers and email addresses are hidden.

Everyone shares one chat, on a small free server on Cloudflare; its address is `ONLINE_SERVER` in
`src/systems/Ideas.js`, and [server/README.md](server/README.md) tells how it was set up. Without internet,
ideas wait on the device. Empty the address to use the server in `node serve.js` instead.

Nobody checks messages before they show up. A grown-up can delete bad ones on the server's `/admin` page.

## Levels and bosses

| Level | Mobs | Boss |
| --- | --- | --- |
| 1 Green Meadow | slimes, bats, golemites | Grassy Golem: ground slams, boulders, golemite helpers |
| 2 Crystal Cave | crystal gem crabs, skeletons | Crystal Crab: shard sprays, charges, gem crabs |
| 3 Shadow Castle | ninjas, skeletons | The Mysterious Stranger: teleports, shadow daggers, dash strikes |
| 4 Dragon's Peak | everything so far | The Dark Dragon: fire breath, meteor showers, low swoops |
| 5 The Dark Forest | ogres | The Haunted Tree: root spikes (watch for the red marks), acorns, bats and ogres |
| 6 Area 51.2 | governmental guards | Portal Gate Guard: laser bursts, shield charges, guards from the portal |
| 7 Alien Planet | aliens | The Giant Alien: jump slams, eye lasers along the red line, aliens |
| 8 Alien Castle | alien guards, aliens | The Alien King: plasma fans, lightning strikes, dives, alien guards |
| 9 Technology Dimension | robots, guards, glitch mobs | The Super Computer: low lasers (jump), high lasers (crouch), data bombs, robots |
| 10 The Time-Space Continuum | glitch mobs and mobs from every era | The Master of Time: clock-hand spirals, sand rain, teleports, glitch mobs |

### The Master of Spirits

| Level | Mobs | Boss |
| --- | --- | --- |
| 1 Midnight Mansion | zombies, fun sized zombies, lost souls, bats | The Butler (special: Serve Dinner) |
| 2 The Basement | zombies, fun sized skeletons | The Ghost (special: Possession, reverses your controls) |
| 3 The Workshop | mystic golemites, spirits | The Phantom (special: Phantom Clones) |
| 4 Bat Stables | werewolves, bats, night-mares | The Giant Bat (special: Echo Screech) |
| 5 Werewolf Field | werewolves, zombies, lost souls | The Werewolf Alpha (special: Howl at the Moon) |
| 6 The Haunted House | zombies, lie-berries, spirits | The Giant Zombie (special: Undying, heals) |
| 7 The Haunted Dungeon | zombie zombies, spirit guards, gem crab ghosts | The Crystal Crab Ghost (special: Crystal Cage) |
| 8 The Portal Chamber | mystic golemites, spirit guards | The Mystic Golem (special: Rune Shield) |
| 9 The Pathway of Souls | lost souls, spirits, spirit guards | The Soul King (special: Soul Drain) |
| 10 The Castle of Spirits | spirit guards, zombie zombies, werewolves | The Master of Spirits (special: Spirit Storm) |

### The Underlord

| Level | Mobs | Boss |
| --- | --- | --- |
| 1 The Rectangle Mountains | earth ninjas, golemites of the cave | The Master of Earth (special: Earthquake) |
| 2 Death Valley | fun sized skeletons, zombies, underlings | The Master of Undead (special: Raise the Dead) |
| 3 The Cave | golemites of the cave, moss-nsters | The Golem of the Cave (special: Cave-in) |
| 4 The Bone Graveyard | fun sized skeletons, necromancers, zombie zombies | The Giant Skeleton (special: Bone Prison) |
| 5 The Underworld | underlings, necromancers, dark guards, night-mares | The Giant Underling (special: Inferno) |
| 6 The River of Fate | moss-nsters, lie-berries | River Monster of Fate (special: Tidal Surge) |
| 7 The Highway of Life | late night ghoul-ers, underlings, night-mares | Reality (special: Reality Warp, teleports you) |
| 8 The Place | lie-berries, ghoul-ers, glitch mobs, spirits | The Night-mare Breeder (special: Stampede) |
| 9 The Ghoul-ing Ally | ghoul-ers, dark guards, zombies | The Ghoul-ing Ally Champ (special: Champion's Fury) |
| 10 Ocean of Lies | lie-berries, moss-nsters, night-mares | The Sea Monster of Lies (special: Lies, fake hearts that explode) |
| 11 The Palace of Darkness | dark guards, necromancers, underlings, ghoul-ers | The Underlord (special: Darkness Falls) |

Bosses get faster and add attacks once they're below half health. **Every boss has a special
ability** (its name flashes on screen); it uses it every 10 seconds or so and right away when it
gets angry. The first story's bosses have one too: Overgrowth, Amethyst Storm, Shadow Clones,
Firestorm, Root Prison, Lockdown, Abduction, Royal Decree, System Crash and Time Warp. Bosses
sometimes drop a rune you don't have yet. All mobs and bosses are tougher than before.

The Gem Crab and the Crystal Crab are purple now. Lie-berries look exactly like health potions
until you get close. Zombie zombies split into two fun sized zombies. Late night ghoul-ers are
almost invisible until they lunge.

New mobs: **Ogres** (big, slow, smash shockwaves when you're close), **Governmental Guards**
(patrol and fire lasers), **Aliens** (hop and fire plasma), **Alien Guards** (a shield blocks
half of every hit from the front; they charge with spears), **Robots** (charge up a fast laser
beam), **Glitch Mobs** (blink right next to you).

**99 newer mobs** live in the ten newer stories, and **chickens**, **lava chickens** and eight
**elemental bats** turn up everywhere.

**Bonus level (Sky Vault):** a portal floats near the start of Crystal Cave. With the Earth Rune
you can jump into it for 45 seconds of coin and gem grabbing. It can be played once per run.

## Secrets and runes

- **Secret passages** are fake walls with faint cracks and the occasional sparkle. Walk straight
  into them: they're not solid, and they hide treasure.
- Every level except Dragon's Peak hides a **rune** in a secret passage (in the new stories every
  level hides one, and bosses sometimes drop one you're missing). Each rune gives a power. The
  number in brackets is the level of story 1 it's hidden in:

| Rune | Keys | Superpower | Recharge |
| --- | --- | --- | --- |
| Earth (1) | 1 or Q | Stone Skin: 4 seconds where nothing hurts you and enemies you touch take damage | 20 s |
| Crystal (2) | 2 | Crystal Storm: a ring of shards that cut through enemies | 10 s |
| Shadow (3) | 3 or E | Void Blast: damages every enemy on screen and wipes out their shots | 25 s |
| Water (5) | 4 or Z | Tidal Wave: a wave rolls ahead, washing away mobs and their shots | 12 s |
| Ice (6) | 5 or X | Frost Nova: freezes every mob near you | 16 s |
| Light (9) | 6 | Healing Light: heals 5 hearts and refills armor | 30 s |
| Undead (8) | 7 or G | Ghost Army: friendly ghosts hunt down mobs | 15 s |
| Time (10) | 8 | Time Stop: every mob, boss and shot freezes for 5 seconds | 30 s |
| Air (7) | 9 or K | Sky Leap: launches you high and gives back all your jumps | 8 s |
| Life | - | Second Wind: heals 2 hearts, then 1 more every second for 8 seconds | 35 s |
| Death | = | Reaper: the 3 closest mobs lose half their health; bosses lose a slice | 28 s |
| Nature | [ | Wild Vines: vines hurt mobs and hold them still | 15 s |
| Fire | ] | Inferno: fireballs fly out in every direction | 12 s |
| Mind | \ | Mind Trick: mobs on screen attack each other for 5 seconds | 22 s |
| Metal | ; | Iron Body: 4 armor hearts and flying saw blades | 22 s |
| Energy | ' | Overcharge: attack twice as fast; the other runes recharge 8 seconds | 25 s |
| Form | ` | Giant Form: 6 seconds of being huge, unhurtable and squashing mobs | 30 s |

- **Rune vaults** are glowing walls in the rune's colour. They bounce you back (harmlessly) until
  you own the rune they need; after that they open like a secret passage.

## Weapons

**Weapons are only sold in the shop** (there are none to find in levels any more). The first time
you buy a weapon you also get a permanent bonus. Shots from ranged weapons aim at the nearest mob.

| Weapon | Key | What it does | Special upgrade |
| --- | --- | --- | --- |
| Dagger | D | Fast melee (you start with it) | Dash Attack: dashing cuts every mob you pass |
| Sword | S | Medium melee | Overhang: swings send a slicing wave forward |
| Hammer | H | Slow melee, big knockback, sometimes stuns | Stun: stuns more often and for longer |
| Battle Axe | A | Wide heavy melee | Crackle: sparks jump to more mobs |
| Claws | C | Super fast slashes | Frenzy: every hit makes you attack even faster |
| Shock Whip | W | Long-reaching crackling whip | Flash: stuns the mobs you hit |
| Bow | B | Arrows | Multi Shot: one more arrow per level |
| Fire Wand | F | Fireballs | Minigun: much faster, extra fireballs at high levels |
| Throwing Axe | T | Spinning arc, cuts through every enemy | Blade Barrage: one more axe per level |
| Bombs | M | Bounce, then explode | Chain Reaction: blasts throw out mini bombs |
| Boom-arang | R | Flies out and comes back, grabs coins | Split: one more boom-arang per level |
| Ice Wand | I | Freezes mobs for 3 seconds | Blizzard: a hit freezes everything around it |
| Earth Wand | N | Quake: mobs on your platform lose half their health | Crack: the ground cracks under mobs anywhere on screen |
| Air Wand | U | Tornado that sucks up mobs and shots | Hurricane: bigger tornadoes, and more of them |
| Lightning Wand | L | A bolt that bounces to every mob on screen, grabbing money | Gold Rush: each level multiplies the coins you get with it |
| Void Wand | O | A void circle around you takes 3/4 of mobs' health | Darkness: a bigger void that pulls mobs in |
| Banana Gun | 0 | Shoots bananas; mobs slip on the peels | The Whole Bunch: one more banana per level |

Bosses shrug off the strongest effects: the earth, void and air wands only take a slice of a
boss's health, and freezes and stuns wear off faster.

## Items

Mobs sometimes drop magic items. They work as soon as you pick them up:

- **Shield Potion:** a bubble blocks all damage for 8 seconds.
- **Frenzy Potion:** attack twice as fast for 8 seconds.
- **Explode Potion:** a big blast that hits every mob near you.
- **Time Freeze Apple:** stops every mob and shot for 5 seconds.
- **Lava Chicken** (from lava chickens): heals you, sets off a ring of fire and doubles your attack speed.

Also: gold coin (+1 gold), gem (+5 gold), health potion (+3 HP), heart container (+5 max HP).

## Shop and shopkeeper

Open the shop from the map (top right corner). The shopkeeper has opinions, and plays some jazz
("blockie Jazz", on repeat). Tabs:

- **Weapons** to buy or equip.
- **Forge:** every weapon you own has four upgrade tracks, each up to level 5:
  - **Damage:** +1 damage and 5% faster attacks per level.
  - **Area of Effect (AoE):** hits splash onto nearby mobs for half damage (melee swings get
    bigger instead). Bigger each level.
  - **Afterburn:** a mob you hit takes 2 more damage per level, spread over the next 2 seconds
    (on top of the weapon's own damage).
  - **Special:** the weapon's own trick (see the weapons table).
- **Armor:** blue shield hearts that take hits first and refill every level.
- **Upgrades:** +1 max HP, +1 power, Swift Boots, Quick Hands, Dash Recharge, Triple Jump.
- **Pets** and **rides**. These stay yours for every future run.

Loot that mobs drop hops out into a little heap (things may lie on top of each other) and stays
there until you pick it up.

## Pets and rides

Up to **four pets** come along at once (pick them in the shop's PETS tab). Pets can't be hurt.

- **Coco-nut:** a monkey that lobs coconuts at mobs.
- **Fire Phoenix:** flies above you and shoots little fireballs.
- **Rhi-no-no-no:** charges in and rams mobs.
- **Sonic Wave Spider:** shoots sonic waves that go through mobs.
- **Water Snake:** spits water that knocks mobs far away.
- **Healing Unicorn:** heals you 1 heart every 6 seconds when you're hurt.
- **Shield Turtle:** puts a shield bubble around you every 14 seconds.
- **Wind Weasel:** zooms into mobs like a gust of wind.
- **Electric Eel:** zaps a mob, and the zap jumps to two more.
- **Laser Lizard:** fires laser beams that go through mobs.

The **Pegasus** is a mount (P, or RIDE on iPad). While riding you run faster, get two extra
mid-air jumps, and can still attack. Hits take the pegasus' 3 white hearts first; if they run
out it throws you off and rests for 20 seconds. When nobody rides it, it flies along beside you
and can't be hurt, and mobs never aim at it. It doesn't count as one of your pets.

Other rides, in the same shop tab (one comes along at a time): the **Giant Nut** rolls over mobs,
the **Magic Banana** shoots bananas, the **Lightning Bolt** zaps, and the **Dragon** breathes fire.

## Wardrobe

Skins are free: pick one in **WARDROBE** on the main menu, along with optional accessories:
a hat, a necklace, a face item and a belt. You can also **make your own skin**: pick colours for
the hair, skin, shirt and pants, then press **SAVE SKIN** and give it a name. Saved skins show up
in the SKIN list (DELETE removes the one you're wearing). Your choice is used in every run.

## Daily and weekly tasks

**TASKS** on the main menu shows three fun tasks that change every day (defeat mobs,
collect coins, freeze mobs, catch your boom-arang...). Finishing one earns a star. Three bigger
tasks change every Monday and earn three stars each. They're just for fun.

## Saving and leaderboard

Progress is saved to the browser's `localStorage` when you finish a level, on the map, and when
you buy something: which levels are unlocked and finished, max HP, weapons and their upgrades,
gold, armor, upgrades, runes, score and your run time. The main menu shows **Continue** when a
save exists. The wardrobe (and your saved skins), pets, pegasus, trader rewards, daily tasks and
settings are kept separately and survive new games.

A **timer** runs while you play a level (shown under the score). The **leaderboard** lists runs
by score, by level reached, or by time (furthest level first, then fastest); switch with the tabs
or Left/Right. You enter three letters (type them or tap the arrows) after beating the game, or
when you quit a run from the pause menu with a high enough score. The same run also goes on the **WORLD** board,
and on the **FRIENDS** board of everyone who typed the same friend code. Both use the online server
([server/README.md](server/README.md)); without internet, runs wait on the device. Leave with BACK TO MENU,
Enter or Esc.

## Shaders

With WebGL (any modern browser), the game uses a CRT-style screen effect (scanlines, slight color
fringing, vignette) and glows on runes, items, portals and bosses. Toggle with V, from the pause
screen, or in SETTINGS. The game still runs without WebGL; the effects are just skipped.

## Project layout

```
index.html            loads Phaser and the game scripts
serve.js              tiny local web server (node serve.js)
lib/phaser.min.js     Phaser 3.80.1 (local copy)
src/main.js           Phaser config, scene registration
src/data/             weapons (+ forge tracks and specials), enemies and enemies2 (mobs, bosses,
                      boss specials), levels (story 1), stories (the three stories, the level
                      generator for stories 2 and 3, their themes and cutscenes), gear (armor,
                      skins, accessories, upgrades, runes, items, pets, pegasus, trader codes),
                      mobs99 (the 99 mobs, rides and shots),
                      newstories (stories 4 to 13), loot (battle items), music2,
                      story (cutscenes), sprites, sprites2 and sprites3 (pixel art), music
src/scenes/           Boot (+ BootExtra: new art and themes), Device, Menu, Map, Trader, Settings,
                      Sandbox, Wardrobe, Daily, Cutscene, Game (+ GameMagic: wands, runes, items,
                      pegasus; + GameUpgrades: forge effects, level end, sandbox; + GameMega:
                      two bosses, hard mode, XP, newest runes, peels, rides), Backpack, Creator, Ideas, UI
                      (HUD), Touch (iPad buttons), Pause, Shop, Win, Leaderboard (+ name entry)
src/entities/         Player, Enemy, NewEnemies and SpiritEnemies, Boss, NewBosses and
                      SpiritBosses (+ every boss's special), MoreEnemies, Projectile (+ Bomb, Boomerang,
                      Tornado), Pickup, Companions (pets, pegasus)
src/systems/          SaveManager (state, save, profile, pets, leaderboard), Controls (keyboard
                      and touch), Daily, LevelUp, Ideas and Clean (chat and its word filter), Scores, Sound and Music (Web Audio synth), Shaders, TextPrompt
                      (typing codes and skin names)
```

Story 1's levels are described in `src/data/levels.js` as ground segments, platforms, secrets,
rune vaults and entity positions, which are turned into a grid of characters (see the legend at
the top of that file). Stories 2 and 3 are generated from a seed by `genLevel()` in
`src/data/stories.js`, following the same platform rules.

