// Ten more stories (levels 32 and up): 111 levels, each with its own boss.
// The middle and the last level of every story have two bosses at once.
//   set     - the story's mobs (MOB_SETS in mobs99.js)
//   themes  - three looks the story goes through (same format as NEW_THEMES)
//   levels  - [level name, boss name, what the boss says, which mob it looks
//             like (index in the set), second boss name (optional)]

const MORE_STORIES = [
  {
    key: 'food', name: 'THE HUNGRY KINGDOM', color: 0xffa04a, set: 'food',
    intro: 'PEACE AT LAST... UNTIL EVERY FRIDGE IN THE WORLD FLEW OPEN AND THE FOOD WALKED OUT.',
    ending: 'THE HUNGRY KINGDOM IS FULL AND SLEEPY. BUT WHO LEFT THE FREEZER DOOR OPEN?',
    themes: [
      { skyTop: '#ffb0c8', skyBottom: '#fff0d8', far: '#ff8ab0', near: '#c86a8a', nearShade: '#ffffff', style: 'candy', tile: 'dirt', top: '#ff9ad0', fill: '#a8603a', plat: '#f0d0a0' },
      { skyTop: '#5a2a1a', skyBottom: '#f0a050', far: '#8a4a2a', near: '#5a2a1a', nearShade: '#ffe080', style: 'workshop', tile: 'planks', top: '#ffcd3a', fill: '#8a5028', plat: '#c87a3a' },
      { skyTop: '#3a0a1a', skyBottom: '#c84a3a', far: '#7a1a2a', near: '#4a0a1a', nearShade: '#ffcd3a', style: 'castle', tile: 'bricks', top: '#ffe0a0', fill: '#9a4a3a', plat: '#e8b070' },
    ],
    levels: [
      ['Breakfast Beach', 'THE TOASTER TITAN', 'I AM READY TO POP OFF!', 0],
      ['Salad Swamp', 'SIR BROCCOLI', 'EAT YOUR GREENS? NO. THE GREENS EAT YOU.', 2],
      ['Mustard Meadow', 'THE TOP DOG', 'I RELISH THIS FIGHT!', 1],
      ['Pizza Peaks', 'PEPPERONI TONY', 'NOBODY CUTS ME INTO SLICES!', 3],
      ['Popcorn Plains', 'THE KERNEL AND THE ONION', 'ATTENTION! THE KERNEL HAS ARRIVED. HIS FRIEND WILL MAKE YOU CRY.', 5, 8],
      ['Spaghetti Junction', 'THE GREAT NOODLE', 'YOU ARE IN A TANGLE NOW.', 6],
      ['Donut Drive', 'GLAZE THE GIANT', 'I HAVE A HOLE IN ME AND I AM STILL TOUGHER THAN YOU.', 4],
      ['Chili Canyon', 'EL PICANTE', 'IS IT HOT IN HERE, OR IS IT ME? IT IS ME.', 9],
      ['Frosting Fortress', 'DAME CUPCAKE', 'I AM SWEET. MY SWORD IS NOT.', 7],
      ['The Royal Kitchen', 'THE HUNGRY KING', 'FINALLY. THE MAIN COURSE HAS ARRIVED. AND IT IS YOU!', 0, 9],
    ],
  },
  {
    key: 'frost', name: 'THE FROZEN THRONE', color: 0x90d8ff, set: 'frost',
    intro: 'THE COLD CREEPS OUT OF THE FREEZER AND SWALLOWS A WHOLE COUNTRY.',
    ending: 'THE ICE MELTS INTO A BRAND NEW OCEAN. ON THE HORIZON: BLACK SAILS!',
    themes: [
      { skyTop: '#6ab0e0', skyBottom: '#e8f8ff', far: '#b8d8f0', near: '#8ab8d8', nearShade: '#ffffff', style: 'pines', tile: 'dirt', top: '#ffffff', fill: '#7aa0c0', plat: '#b8e0f8' },
      { skyTop: '#04102a', skyBottom: '#2a7a9a', far: '#1a4a6a', near: '#0e2a4a', nearShade: '#a8f0ff', style: 'cave', tile: 'blocks', top: '#c8f0ff', fill: '#3a6a9a', plat: '#8ad0f0' },
      { skyTop: '#0a0a2a', skyBottom: '#6a8ac8', far: '#4a6aa8', near: '#2a3a6a', nearShade: '#e8f8ff', style: 'castle', tile: 'bricks', top: '#e8f8ff', fill: '#5a7ab0', plat: '#a8c8e8' },
    ],
    levels: [
      ['Snowball Hill', 'FROSTY THE GOON MAN', 'A CARROT FOR A NOSE AND ANGER FOR A HEART!', 0],
      ['Penguin Parade', 'EMPEROR WADDLE', 'NOOT. THAT MEANS YOU ARE DOOMED.', 3],
      ['Slippery Slope', 'THE ICE BLOCKER', 'NONE SHALL PASS. OR STAND UP.', 1],
      ['Howling Glacier', 'THE WHITE WOLF', 'THE PACK IS COLD, AND SO IS REVENGE.', 2],
      ['Icicle Cavern', 'QUEEN ICICLE', 'STAY STILL. THIS WILL ONLY STING FOREVER.', 4],
      ['Frozen Lake', 'SLUSH AND SLEET', 'WE ARE TWO SCOOPS OF TROUBLE!', 8, 5],
      ['Owl Hollow', 'THE SNOW HOOTER', 'HOO? YOU. HOO IS FINISHED? YOU.', 9],
      ['Blizzard Bridge', 'THE WHITEOUT', 'YOU CANNOT HIT WHAT YOU CANNOT SEE.', 5],
      ['Yeti Village', 'PAPA YETI', 'WHO WOKE UP THE BABY?!', 6],
      ['Crystal Lake', 'THE MIRROR KNIGHT', 'EVERY HIT YOU TAKE MAKES ME SHINIER.', 7],
      ['The Frozen Gate', 'THE GATE FREEZER', 'THE THRONE ROOM IS CLOSED FOR WINTER. IT IS ALWAYS WINTER.', 1],
      ['The Frozen Throne', 'THE FROST KING', 'I HAVE SAT ON THIS COLD CHAIR FOR 1000 YEARS. I AM IN A BAD MOOD.', 7, 6],
    ],
  },
  {
    key: 'pirate', name: 'THE PIRATE SEAS', color: 0xff6a5a, set: 'pirate',
    intro: 'YOU BORROW A BOAT. THE PIRATES WANT IT BACK. AND YOUR TREASURE TOO.',
    ending: 'THE PIRATES SWIM HOME. YOUR BOAT HITS AN ISLAND NOBODY HAS EVER DRAWN ON A MAP.',
    themes: [
      { skyTop: '#3a9ad8', skyBottom: '#c8f0ff', far: '#2a7ab0', near: '#1a5a8a', nearShade: '#8ae0ff', style: 'water', tile: 'dirt', top: '#f0dca0', fill: '#c8a060', plat: '#8a5a2b' },
      { skyTop: '#2a1a3a', skyBottom: '#ff8a5a', far: '#6a3a5a', near: '#3a1a3a', nearShade: '#ffcd6a', style: 'water', tile: 'planks', top: '#c88a4a', fill: '#6a4020', plat: '#a86a30' },
      { skyTop: '#020a14', skyBottom: '#1a4a4a', far: '#0e2a30', near: '#0a1a20', nearShade: '#6ae0b0', style: 'cave', tile: 'planks', top: '#6a8a7a', fill: '#2a3a34', plat: '#5a6a4a' },
    ],
    levels: [
      ['Sandy Cove', 'FIRST MATE MOP', 'I JUST CLEANED THIS BEACH!', 0],
      ['Shark Shallows', 'CAPTAIN CRUNCHFIN', 'JUST ONE BITE. A BIG ONE.', 4],
      ['Parrot Port', 'POLLY THE PLUNDERER', 'POLLY WANTS YOUR WALLET! SQUAWK!', 2],
      ['Cannon Cliffs', 'BIG CARL', 'FIRE! FIRE! FIRE! SORRY, I ONLY KNOW ONE WORD. FIRE!', 1],
      ['Barrel Bay', 'THE BARREL BROTHERS', 'ROLL LEFT! NO, MY LEFT! OH NO.', 6, 1],
      ['Jellyfish Jetty', 'THE SHOCK QUEEN', 'GOOD NEWS: I AM SHOCKED TO SEE YOU.', 9],
      ['Slug Reef', 'LORD SLUGSWORTH', 'I AM COMING TO GET YOU. VERY. SLOWLY.', 3],
      ['Crab Key', 'ADMIRAL PINCH', 'SIDEWAYS IS THE ONLY WAY!', 7],
      ['The Sunken Ship', 'THE GHOST CAPTAIN', 'I WENT DOWN WITH MY SHIP. NOW YOU CAN TOO.', 8],
      ['Skull Island', 'DREAD PIRATE PETE', 'I HAVE ONE GOOD LEG AND IT IS THE KICKING ONE.', 5],
      ['The Treasure Vault', 'THE PIRATE KING', 'X MARKS THE SPOT WHERE YOU LOSE!', 5, 8],
    ],
  },
  {
    key: 'jungle', name: 'THE LOST JUNGLE', color: 0x6ee06a, set: 'jungle',
    intro: 'THE TREES WHISPER. THE VINES WIGGLE. SOMETHING HAS STOLEN EVERY BANANA.',
    ending: 'THE BANANAS ARE SAFE. UNDER THE LAST TEMPLE YOU HEAR... MUSIC BOXES?',
    themes: [
      { skyTop: '#2a8a6a', skyBottom: '#d8f8a0', far: '#2a7a4a', near: '#1a5a34', nearShade: '#8ad04a', style: 'pines', tile: 'dirt', top: '#5ac04a', fill: '#5a3a20', plat: '#7a5a2a' },
      { skyTop: '#0a1a14', skyBottom: '#3a6a3a', far: '#1a3a24', near: '#102418', nearShade: '#a8ff6a', style: 'moonHills', tile: 'dirt', top: '#3a8a4a', fill: '#2a2414', plat: '#5a4a2a' },
      { skyTop: '#3a2a0a', skyBottom: '#d8a03a', far: '#8a6a2a', near: '#5a4018', nearShade: '#4fc24a', style: 'blocks', tile: 'blocks', top: '#a8a070', fill: '#6a5a3a', plat: '#8a7a4a' },
    ],
    levels: [
      ['Vine Valley', 'THE BANANA BOSS', 'FINDERS KEEPERS. I FOUND ALL OF THEM.', 0],
      ['Mosquito Marsh', 'MAXIMUM MOSQUITO', 'BZZZZ. I ONLY WANT A SIP.', 2],
      ['Toad Hollow', 'THE HIGH TOAD', 'RIBBIT. THAT IS TOAD FOR GOODBYE.', 4],
      ['Snake Pass', 'QUEEN VIPER', 'SSSSO NICCCCE TO EAT YOU.', 1],
      ['Beetle Bridge', 'RHINO BEETLE', 'BONK FIRST. TALK LATER. BONK!', 6],
      ['Tiki Village', 'TIKI AND TAKA', 'WE SPENT 300 YEARS STANDING STILL. WATCH US GO!', 5, 5],
      ['Toucan Treetops', 'THE BIG BEAK', 'THIS BILL IS DUE!', 7],
      ['Jaguar Ruins', 'SHADOW CLAW', 'YOU NEVER HEARD ME. THAT WAS THE PLAN.', 3],
      ['Temple of Ferns', 'THE OVERGROWN', 'I SKIPPED MY HAIRCUT FOR 900 YEARS.', 8],
      ['The Lost Temple', 'THE JUNGLE KING', 'THIS IS MY JUNGLE. TAKE YOUR FOOTPRINTS BACK!', 3, 9],
    ],
  },
  {
    key: 'toys', name: 'THE TOY FACTORY', color: 0xff7ac0, set: 'toys',
    intro: 'A FACTORY THAT CLOSED LONG AGO IS MAKING TOYS AGAIN. NOBODY IS INSIDE. NOBODY HUMAN.',
    ending: 'THE TOYS WIND DOWN. BEHIND THE LAST DOOR IS A SIGN: TH- F-C-L-TY. HMM.',
    themes: [
      { skyTop: '#ffd06a', skyBottom: '#fff4d0', far: '#ff9a6a', near: '#4aa8f0', nearShade: '#e43b44', style: 'blocks', tile: 'blocks', top: '#e43b44', fill: '#3b6fd9', plat: '#4fc24a' },
      { skyTop: '#2a1a4a', skyBottom: '#c86ad0', far: '#5a3a8a', near: '#3a2060', nearShade: '#ffe04a', style: 'workshop', tile: 'planks', top: '#ffcd3a', fill: '#7a4a9a', plat: '#ff8ac0' },
      { skyTop: '#14141e', skyBottom: '#5a4a6a', far: '#34304a', near: '#201c30', nearShade: '#ff6a9a', style: 'mansion', tile: 'blocks', top: '#b0a0c8', fill: '#4a4060', plat: '#8a6ab0' },
    ],
    levels: [
      ['The Toy Shop', 'GENERAL NUTKNOCKER', 'WIND ME UP AND SEE WHAT HAPPENS.', 0],
      ['Block Town', 'THE BLOCK BOSS', 'I AM BUILT DIFFERENT. OUT OF BLOCKS.', 1],
      ['Teddy Bear Picnic', 'BIG TEDDY', 'COME HERE. I GIVE THE BEST CRUSHING HUGS.', 2],
      ['Paper Skies', 'ACE ORIGAMI', 'I WILL FOLD YOU INTO A SWAN!', 4],
      ['Bath Time', 'DUCKZILLA', 'SQUEAK. SQUEAK. ROAR.', 5],
      ['Race Track', 'TURBO AND NITRO', 'FIRST PLACE OR NO PLACE!', 6, 6],
      ['Yo-yo Yard', 'THE UP AND DOWNER', 'I HAVE MY UPS AND DOWNS. THESE ARE YOUR DOWNS.', 7],
      ['Puppet Theater', 'MASTER OF STRINGS', 'DANCE, LITTLE HERO. DANCE!', 8],
      ['Marble Mountain', 'KING MARBLE', 'I HAVE NOT LOST MY MARBLES. I AM THEM.', 9],
      ['Wrapping Room', 'THE SURPRISE', 'DO NOT OPEN UNTIL DOOM DAY!', 3],
      ['The Dark Attic', 'THE FORGOTTEN TOY', 'NOBODY PLAYS WITH ME ANY MORE. YOU WILL.', 2],
      ['The Factory Heart', 'THE TOY MAKER', 'I MADE EVERY ONE OF THEM. NOW I WILL MAKE YOU INTO ONE!', 0, 3],
    ],
  },
  {
    key: 'facility', name: 'THE FACILITY', color: 0xa0f03a, set: 'facility',
    intro: 'WHITE WALLS. GREEN SLIME. A VOICE SAYS: PLEASE DO NOT TOUCH ANYTHING. YOU TOUCH SOMETHING.',
    ending: 'THE FACILITY SHUTS DOWN. ITS EMERGENCY EXIT OPENS INTO... THE MIDDLE OF A DESERT.',
    themes: [
      { skyTop: '#c8d8e0', skyBottom: '#f4f8fa', far: '#a8b8c4', near: '#8a9aa8', nearShade: '#4dd2ff', style: 'dungeon', tile: 'blocks', top: '#f4f4f4', fill: '#9aa8b4', plat: '#4dd2ff' },
      { skyTop: '#0a1a0a', skyBottom: '#3a6a1a', far: '#1a3a1a', near: '#102410', nearShade: '#a0f03a', style: 'lava', tile: 'blocks', top: '#a0f03a', fill: '#3a4a3a', plat: '#6a8a4a' },
      { skyTop: '#1a0408', skyBottom: '#5a1a2a', far: '#3a1018', near: '#22080e', nearShade: '#ff4040', style: 'city', tile: 'blocks', top: '#c0c8d0', fill: '#3a3a4a', plat: '#8a3a4a' },
    ],
    levels: [
      ['The Front Desk', 'THE RECEPTIONIST', 'DO YOU HAVE AN APPOINTMENT? NO? THEN DOOM.', 1],
      ['Rat Lab', 'SPECIMEN SQUEAK', 'THEY TESTED CHEESE ON ME. IT WORKED TOO WELL.', 0],
      ['Camera Corridor', 'THE BIG EYE', 'I SAW THAT. I SAW ALL OF IT.', 2],
      ['Slime Storage', 'PROJECT PUDDLE', 'DO NOT MOP ME.', 3],
      ['Drone Dock', 'ALPHA DRONE AND ZAP', 'TARGET FOUND. TARGET LOOKS SILLY.', 5, 8],
      ['Locker Hall', 'LOCKER 13', 'YOU SHOULD NOT HAVE TRIED THAT LOCK.', 6],
      ['Clone Bay', 'THE FIRST CLONE', 'I AM THE ORIGINAL COPY!', 7],
      ['Wire Tunnels', 'THE MAIN CABLE', 'PLUG IN. POWER UP. KNOCK OUT.', 8],
      ['Foggy Lab 7', 'THE GREEN CLOUD', 'SORRY. THAT WAS ME.', 9],
      ['The Control Room', 'DOCTOR WRONG', 'MY EXPERIMENTS NEVER FAIL. THEY JUST EXPLODE.', 4],
      ['The Facility Core', 'THE DIRECTOR', 'YOU TOUCHED SOMETHING. NOBODY TOUCHES ANYTHING!', 4, 7],
    ],
  },
  {
    key: 'desert', name: 'THE DESERT OF KINGS', color: 0xffd06a, set: 'desert',
    intro: 'SAND IN YOUR SHOES. SAND IN YOUR HAT. AND A PYRAMID THAT WAS NOT THERE YESTERDAY.',
    ending: 'THE PYRAMID SINKS BACK TO SLEEP. A STAIRCASE OF CLOUDS COMES DOWN FROM THE SKY.',
    themes: [
      { skyTop: '#4a9ad8', skyBottom: '#ffe8b0', far: '#e0b060', near: '#c8904a', nearShade: '#8a5a2a', style: 'pyramids', tile: 'dirt', top: '#f0d080', fill: '#c89850', plat: '#a87838' },
      { skyTop: '#1a0a2a', skyBottom: '#d86a4a', far: '#8a4a3a', near: '#4a2428', nearShade: '#ffcd3a', style: 'pyramids', tile: 'blocks', top: '#e0a860', fill: '#8a5a3a', plat: '#c88a4a' },
      { skyTop: '#140c04', skyBottom: '#6a4a1a', far: '#3a2a10', near: '#241a0a', nearShade: '#ffb03a', style: 'dungeon', tile: 'bricks', top: '#ffcd3a', fill: '#6a5028', plat: '#3a8a9a' },
    ],
    levels: [
      ['Dusty Dunes', 'THE WRAPPED ONE', 'DO NOT PULL THAT STRING. DO NOT.', 0],
      ['Scarab Nest', 'GOLDEN SCARAB', 'I ROLLED THE SUN UP THIS MORNING. YOU ARE WELCOME.', 1],
      ['Cactus Garden', 'PRICKLES', 'FREE HUGS!', 3],
      ['Shark Dunes', 'JAWS OF SAND', 'YES, I SWIM IN SAND. DEAL WITH IT.', 2],
      ['The Oasis', 'HUMPS AND BUMPS', 'WE SPIT. SORRY IN ADVANCE.', 6, 6],
      ['Vulture Rock', 'BARON BEAK', 'I WILL WAIT. I AM VERY GOOD AT WAITING.', 8],
      ['Dust Storm', 'THE SPINNER', 'ROUND AND ROUND AND DOWN YOU GO!', 5],
      ['Cat Temple', 'THE PHARAOH CAT', 'MEOW. THAT WAS A ROYAL ORDER.', 4],
      ['Hall of Urns', 'THE CURSED VASE', 'YOU BREAK IT, IT BREAKS YOU.', 7],
      ['The Great Pyramid', 'THE PHARAOH', 'I WAS ASLEEP FOR 4000 YEARS. FIVE MORE MINUTES!', 9, 0],
    ],
  },
  {
    key: 'clouds', name: 'THE CLOUD CITY', color: 0xa8d8ff, set: 'clouds',
    intro: 'UP, UP, UP. A CITY SITS ON THE CLOUDS. THE WEATHER HERE HAS FEELINGS. ANGRY ONES.',
    ending: 'THE SUN COMES OUT. YOU ARE SO TIRED THAT YOU FALL ASLEEP ON A CLOUD. ZZZ...',
    themes: [
      { skyTop: '#5ab0f8', skyBottom: '#e8f8ff', far: '#ffffff', near: '#d0e8f8', nearShade: '#ffffff', style: 'clouds', tile: 'dirt', top: '#ffffff', fill: '#b8d8f0', plat: '#ffe08a' },
      { skyTop: '#2a2a4a', skyBottom: '#7a8ab0', far: '#5a6a8a', near: '#3a4a6a', nearShade: '#fff2a0', style: 'clouds', tile: 'dirt', top: '#a8b0c8', fill: '#5a6480', plat: '#fff2a0' },
      { skyTop: '#ff9a6a', skyBottom: '#ffe8c0', far: '#ffc0a0', near: '#f0a0a0', nearShade: '#ffffff', style: 'castle', tile: 'bricks', top: '#ffffff', fill: '#e8b8c8', plat: '#ffcd6a' },
    ],
    levels: [
      ['Fluffy Fields', 'CUMULUS REX', 'I AM SOFT. MY PUNCHES ARE NOT.', 0],
      ['Sheep Skies', 'THE THUNDER RAM', 'BAA-BOOM!', 1],
      ['Rainbow Road-ish', 'PRINCE PUDDLE', 'I AM NOT CRYING. THAT IS RAIN.', 3],
      ['Kite Heights', 'THE KITE LORD', 'NO STRINGS ATTACHED. ONLY CLAWS.', 5],
      ['Whistling Winds', 'THE WHISTLER', 'FWEEEEEE! THAT MEANS FIGHT!', 2],
      ['Balloon Festival', 'POP AND BANG', 'DO NOT POP US! WE WILL POP YOU!', 6, 9],
      ['Ray Lagoon', 'THE MANTA', 'I GLIDE. YOU FALL.', 4],
      ['Hail Alley', 'HAILSTORM HARRY', 'INCOMING! INCOMING! INCOMING!', 9],
      ['Static Station', 'AMP', 'HAIR UP! HANDS UP!', 8],
      ['Harpy Nest', 'MOTHER HARPY', 'WHO TOUCHED MY EGGS?', 7],
      ['Storm Front', 'THE TEMPEST', 'I AM THE WEATHER TODAY. AND TOMORROW.', 2],
      ['The Cloud Palace', 'THE STORM QUEEN', 'KNEEL, OR I WILL RAIN ON YOUR PARADE!', 7, 1],
    ],
  },
  {
    key: 'dream', name: 'THE DREAM WORLD', color: 0xc8a0ff, set: 'dream',
    intro: 'YOU ARE ASLEEP. THE SHEEP YOU WERE COUNTING HAVE STOPPED JUMPING. THEY ARE LOOKING AT YOU.',
    ending: 'YOU WAKE UP! BUT THE STARS ARE GOING OUT, ONE BY ONE. THIS IS THE BIG ONE.',
    themes: [
      { skyTop: '#4a2a8a', skyBottom: '#ffb0e0', far: '#8a5ac8', near: '#5a3a9a', nearShade: '#fff2a0', style: 'moonHills', tile: 'dirt', top: '#e0b0ff', fill: '#7a5ab0', plat: '#ffb0d8' },
      { skyTop: '#0a0a2a', skyBottom: '#4a4ab0', far: '#2a2a6a', near: '#1a1a4a', nearShade: '#c8b0ff', style: 'void', tile: 'planks', top: '#8a9af0', fill: '#3a3a7a', plat: '#c8b0ff' },
      { skyTop: '#14000a', skyBottom: '#6a1a5a', far: '#3a0a34', near: '#240620', nearShade: '#ff5ac0', style: 'souls', tile: 'dirt', top: '#c83a9a', fill: '#3a1434', plat: '#8a2a7a' },
    ],
    levels: [
      ['Pillow Fort', 'THE PILLOW KING', 'PILLOW FIGHT! NO RULES!', 0],
      ['Counting Meadow', 'SHEEP NUMBER 999', 'ONE MORE AND YOU SLEEP FOREVER.', 2],
      ['Moth Moon', 'LADY LUNA MOTH', 'OOH. A LIGHT. IT IS YOU. I WANT IT.', 3],
      ['Sleepy Street', 'THE SLEEP WALKER', 'ZZZ... MUST... ZZZ... FIGHT...', 1],
      ['Lullaby Lake', 'HUSH AND SHUSH', 'HUSH LITTLE HERO, DO NOT SAY A WORD.', 6, 7],
      ['Under the Bed', 'THE THING', 'YOU CHECKED EVERYWHERE BUT HERE.', 4],
      ['Wishing Well', 'THE WISH GRANTER', 'I WISH YOU WOULD LOSE. GRANTED!', 9],
      ['Teddy Nightmare', 'STITCHES', 'YOU LEFT ME IN THE WASHING MACHINE!', 5],
      ['Alarm Tower', 'THE BIG ALARM', 'BEEP BEEP BEEP BEEP BEEP BEEP!', 8],
      ['Dream Vortex', 'THE DREAM EATER', 'YUM. THIS ONE TASTES LIKE FLYING.', 7],
      ['The Deepest Dream', 'THE SANDMAN', 'ONE PINCH OF SAND AND YOU ARE MINE!', 1, 4],
    ],
  },
  {
    key: 'cosmos', name: 'THE END OF EVERYTHING', color: 0xff5ad0, set: 'cosmos',
    intro: 'THE LAST STARS FLICKER. AT THE EDGE OF SPACE, SOMEONE IS SWITCHING THEM OFF.',
    ending: 'EVERY STAR SWITCHES BACK ON. THEY SPELL YOUR NAME. THIRTEEN STORIES, ALL OF THEM YOURS. THE END!',
    themes: [
      { skyTop: '#02020e', skyBottom: '#2a1a5a', far: '#3a2a7a', near: '#1a1440', nearShade: '#ffcd3a', style: 'souls', tile: 'dirt', top: '#8a7ad8', fill: '#2a2450', plat: '#5a4aa0' },
      { skyTop: '#0e0204', skyBottom: '#8a2a0a', far: '#4a1408', near: '#240a06', nearShade: '#ff8a3a', style: 'lava', tile: 'dirt', top: '#ff8a3a', fill: '#4a2018', plat: '#8a4a2a' },
      { skyTop: '#000000', skyBottom: '#1a001a', far: '#ff3ad0', near: '#0a000a', nearShade: '#4dd2ff', style: 'void', tile: 'blocks', top: '#ffffff', fill: '#14101e', plat: '#b44cff' },
    ],
    levels: [
      ['Launch Pad', 'METEOR MIKE', 'I FELL FROM SPACE JUST TO FIGHT YOU.', 0],
      ['Comet Trail', 'THE COMET CAT', 'I ONLY VISIT EVERY 76 YEARS. MAKE IT COUNT.', 3],
      ['Rings of Saturn', 'LORD OF THE RINGS-ISH', 'I LIKED THE PLANET SO I PUT SOME RINGS ON IT.', 5],
      ['Star Graveyard', 'THE STAR STABBER', 'TWINKLE TWINKLE, LITTLE STAR. NOT ANY MORE.', 2],
      ['Space Station', 'COMMANDER NAUGHT', 'HOUSTON, YOU HAVE A PROBLEM.', 7],
      ['Twin Suns', 'NOVA AND SUPERNOVA', 'TWICE THE SUN. TWICE THE BURN!', 6, 0],
      ['Viper Nebula', 'THE NEBULA SNAKE', 'I AM 9 LIGHT YEARS LONG. THIS IS JUST MY HEAD.', 4],
      ['The Black Hole', 'EVENT HORIZON', 'EVERYTHING FALLS IN. EVERYTHING.', 1],
      ['The Last Star', 'THE LIGHT KEEPER', 'I KEPT THE LAST LIGHT. I AM NOT SHARING.', 6],
      ['Edge of Space', 'THE EDGE LORD', 'THERE IS NOTHING BEHIND ME. I CHECKED.', 2],
      ['Nowhere', 'NOBODY', 'NOBODY CAN BEAT YOU. HELLO. I AM NOBODY.', 8],
      ['The End', 'THE END', 'EVERY STORY HAS AN END. I AM IT.', 8, 1],
    ],
  },
];

// Attack sets the new bosses are built from. T stands for the story's shot.
const BOSS_STYLES = [
  { move: 'walk', speed: 34, attacks: ['slam', 'volley', 'charge', 'summon'], special: 'rain' },
  { move: 'walk', speed: 30, attacks: ['arc', 'tremor', 'volley', 'summon'], special: 'quake' },
  { move: 'walk', speed: 40, teleports: true, attacks: ['teleport', 'volley', 'homing', 'summon'], special: 'clones' },
  { move: 'walk', speed: 28, attacks: ['arc', 'spikes', 'slam', 'summon'], special: 'spikes' },
  { move: 'walk', speed: 36, attacks: ['laser', 'charge', 'rain', 'summon'], special: 'lasers' },
  { move: 'walk', speed: 32, attacks: ['ring', 'slam', 'arc', 'summon'], special: 'cage' },
  { move: 'walk', speed: 44, attacks: ['charge', 'tremor', 'volley', 'summon'], special: 'fury' },
  { move: 'walk', speed: 30, attacks: ['homing', 'lightning', 'arc', 'summon'], special: 'storm' },
];
const FLYING_BOSS_STYLES = [
  { move: 'hover', attacks: ['dive', 'ring', 'volley', 'summon'], special: 'ring' },
  { move: 'hover', attacks: ['homing', 'dive', 'rain', 'summon'], special: 'storm' },
  { move: 'hover', attacks: ['lightning', 'volley', 'charge', 'summon'], special: 'pull' },
];
const SPECIAL_NAMES = {
  rain: 'DOWNPOUR', quake: 'BIG STOMP', clones: 'SEEING DOUBLE', spikes: 'POINTY FLOOR', lasers: 'LASER SHOW', cage: 'GOTCHA',
  fury: 'TEMPER TANTRUM', storm: 'SPIN CYCLE', ring: 'SHOCK RING', pull: 'COME HERE',
};

const BOSS_LOOKS = {};      // boss key -> mob data it is painted from, three times as big
const BOSS_CONFIGS_MORE = {};   // joined to BOSS_CONFIGS in SpiritBosses.js

(() => {
  const TIPS = ['NEXT STOP: @.', 'THE PATH LEADS TO @.', 'A SIGN SAYS: @. SOMEONE SCRIBBLED: TURN BACK.', 'YOU TIPTOE INTO @.',
    '@. IT IS MUCH TOO QUIET HERE.', 'ANOTHER CHEST WAITS IN @.'];
  let bossN = 0;
  MORE_STORIES.forEach((st, si) => {
    const first = LEVELS.length;
    const themeBase = 11 + NEW_THEMES.length;
    NEW_THEMES.push(...st.themes.map((t, i) => Object.assign({ name: st.key + i }, t)));
    const keys = MOB_KEYS[st.set];
    const ground = keys.filter(k => !FLYING_ENEMIES.includes(k));
    const flyers = keys.filter(k => FLYING_ENEMIES.includes(k));
    const shots = MOB_SETS[st.set].map(m => m[6]).filter(Boolean);
    const count = st.levels.length;

    const makeBoss = (key, name, look, n, pair) => {
      const data = MOB_SETS[st.set][look];
      const body = MOB_BODIES[data[1]];
      const flies = FLYING_ENEMIES.includes(keys[look]);
      const style = (flies ? FLYING_BOSS_STYLES : BOSS_STYLES)[(n + si) % (flies ? FLYING_BOSS_STYLES : BOSS_STYLES).length];
      const shot = data[6] || shots[n % shots.length];
      const scale = pair ? 2 : 3;
      const [bw, bh, bx, by] = body.box;
      BOSS_LOOKS[key] = { data: [name, data[1], data[2], data[3], n === count - 1 && !pair ? 'crown' : (data[4] === 'none' ? 'horns' : data[4])], scale };
      ENEMIES[key] = {
        name, hp: Math.round((300 + bossN * 2.2) * (pair ? 0.6 : 1)), damage: n === count - 1 ? 3 : 2, score: 20000 + bossN * 200,
        coins: [30, 50], gems: [10, 16], potionChance: 0, fx: ENEMIES[keys[look]].fx, glow: parseInt(data[3].slice(1), 16),
      };
      const summonType = (flies ? ground : keys)[n % (flies ? ground : keys).length];
      const counts = { volley: 4, arc: 4, ring: 10, homing: 3, spikes: 4, rain: 9 };
      BOSS_CONFIGS_MORE[key] = {
        body: [bw * scale, bh * scale, bx * scale, by * scale], move: style.move, speed: style.speed, teleports: style.teleports,
        attacks: style.attacks.map(k => (k === 'summon' ? { kind: k, type: summonType, count: pair ? 1 : 2, max: 3 }
          : { kind: k, n: counts[k], tex: k === 'spikes' ? 'root' : shot })),
      };
      BOSS_SPECIALS[key] = { name: SPECIAL_NAMES[style.special], kind: style.special, tex: style.special === 'spikes' ? 'root' : shot, n: { rain: 14, ring: 12, spikes: 6 }[style.special] };
      bossN++;
    };

    st.levels.forEach(([name, bossName, line, look, look2], i) => {
      const boss = st.key + 'Boss' + i;
      const two = look2 !== undefined;
      // Two bosses: the name covers both ("X AND Y"), or the second is a helper.
      const names = two && bossName.includes(' AND ') ? bossName.split(' AND ') : [bossName, 'THE RIGHT HAND'];
      makeBoss(boss, two ? names[0] : bossName, look, i, two && i < count - 1);
      if (two) makeBoss(boss + 'b', names[1], look2, i, true);
      const flying = FLYING_ENEMIES.includes(keys[look]);
      const a = i % ground.length, mob = (list, k) => MOB_CHARS[list[k % list.length]];
      // Every mob of the story gets its turn; chickens and bats visit too.
      const extra = si === 0 ? [MOB_CHARS.chicken, MOB_CHARS.lavaChicken] : (i % 3 === 0 ? [MOB_CHARS.chicken] : []);
      const bats = Object.keys(BAT_ELEMENTS);
      const level = LEVELS.length;
      const def = genLevel({
        name, boss, boss2: two ? boss + 'b' : null,
        theme: themeBase + Math.min(2, Math.floor(i * 3 / count)),
        mobs: [mob(ground, a), mob(ground, a + 1), mob(ground, a + 2), mob(ground, a + 3)].concat(extra),
        flyers: [mob(flyers, i), mob(flyers, i + 1), MOB_CHARS[bats[(si + i) % bats.length]]],
        bossFlies: flying,
        seed: 9001 + level * 173,
        width: 156 + (i % 5) * 6,
        rune: RUNE_ORDER[(level * 5) % RUNE_ORDER.length],
        runeWall: RUNE_ORDER[(level * 7 + 3) % RUNE_ORDER.length],
        difficulty: { enemySpeed: 1.5 + si * 0.03, fireRate: 0.62 - si * 0.01, swoop: 1.4, hpBonus: 2 + si },
      });
      LEVELS.push(Object.assign({}, def, { map: buildLevelMap(def) }));
      STORY[level] = {
        theme: def.theme, left: 'player', right: boss + '1', right2: two ? boss + 'b1' : null,
        lines: [['', i === 0 ? st.intro : TIPS[(i + si) % TIPS.length].replace('@', name.toUpperCase())], [bossName, line]],
      };
      if (i === count - 1) STORY[level].lines.push(['YOU', 'ONE MORE CHEST. ONE MORE BOSS. LET US DO THIS!']);
    });
    STORY['ending_' + st.key] = {
      theme: themeBase, left: 'player', right: 'chest_open',
      lines: [['', names_(st) + ' IS BEATEN!'], ['YOU', 'ANOTHER STORY FOR MY BOOK.'], ['', st.ending]],
    };
    STORIES.push({ key: st.key, name: st.name, first, count, theme: themeBase + 2, color: st.color, boss: st.key + 'Boss' + (count - 1), peeks: [st.key + 'Boss' + (count - 1)] });
  });
  function names_(st) { return st.levels[st.levels.length - 1][1]; }
})();

// The first two stories already peek at their next villain; The Underlord's
// levels now hide the first new king as well.
STORIES[2].peeks.push(STORIES[3].boss);
STORY.ending_underlord.lines[2] = ['', 'EVERY TREASURE IS YOURS... OR IS IT? SOMEWHERE, A FRIDGE DOOR CREAKS OPEN. THE NEXT STORY IS OPEN!'];
STORY.ending_spirits.lines[2] = ['', 'THEN THE GROUND SHAKES. THE UNDERLORD IS COMING. THE NEXT STORY IS OPEN!'];

// Chickens and elemental bats move into the older levels too.
(() => {
  const sprinkle = (lv, chars, flying, seed) => {
    const def = LEVELS[lv], rnd = levelRandom(seed);
    const rows = def.map.map(r => [...r]);
    const end = def.width - ARENA_WIDTH - 4;
    chars.forEach((ch, i) => {
      const from = 16 + (end - 16) * i / chars.length, to = 16 + (end - 16) * (i + 1) / chars.length;
      for (let tries = 0; tries < 60; tries++) {
        const x = Math.floor(from + rnd() * (to - from));
        const top = rows.findIndex(r => r[x] === '#');
        if (top < 6 || top > 14) continue;
        const y = flying ? top - 6 : top - 1;
        const near = [-2, -1, 0, 1, 2].some(d => rows[y][x + d] !== '.' || (!flying && rows[top][x + d] !== '#'));
        const inSecret = (def.secrets || []).concat(def.runeWalls || []).some(s => x >= s[0] - 1 && x <= s[2] + 1);
        if (near || inSecret) continue;
        rows[y][x] = ch;
        break;
      }
    });
    def.map = rows.map(r => r.join(''));
  };
  const c = MOB_CHARS;
  [[0, 3], [4, 2], [11, 2], [14, 3], [20, 2]].forEach(([lv, n]) => sprinkle(lv, new Array(n).fill(c.chicken), false, 50 + lv));
  [[3, 2], [24, 3]].forEach(([lv, n]) => sprinkle(lv, new Array(n).fill(c.lavaChicken), false, 70 + lv));
  const bats = Object.keys(BAT_ELEMENTS);
  for (let lv = 1; lv < 31; lv++) sprinkle(lv, [c[bats[lv % 8]], c[bats[(lv * 3 + 1) % 8]]], true, 90 + lv);
})();
