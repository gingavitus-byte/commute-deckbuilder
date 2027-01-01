// Flex of the Bloodline — Illustrated 3-Tier Enemy Roster, 5 Merchants,
// Tiered Arenas, Suburb Overlords & 5% Rare Spawn Commissioner Julian "The Fixer" Sterling

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

// Arena Backdrop Routing by Tier & Encounter Type
export const ARENA_BACKDROPS = {
  tier1: [
    './assets/arenas/midnight-mall-carpark.jpg',
    './assets/arenas/graffiti-alley.jpg',
  ],
  tier2: './assets/arenas/corner-store.jpg',
  merchant: './assets/arenas/corner-store.jpg',
  rare: './assets/arenas/corner-store.jpg',
  tier3: './assets/arenas/kumite-floor.jpg',
};

export function getArenaForTier(tierOrKind = 1, seedStr = '') {
  if (tierOrKind === 'merchant' || tierOrKind === 'rare' || tierOrKind === 2 || tierOrKind === 'tier2') {
    return ARENA_BACKDROPS.tier2;
  }
  if (tierOrKind === 'tier3' || (typeof tierOrKind === 'number' && tierOrKind >= 3)) {
    return ARENA_BACKDROPS.tier3;
  }
  const idx = seedStr
    ? hashString(seedStr) % ARENA_BACKDROPS.tier1.length
    : Math.floor(Math.random() * ARENA_BACKDROPS.tier1.length);
  return ARENA_BACKDROPS.tier1[idx];
}

export const TIER_META = {
  1: {
    tier: 1,
    name: 'Bronze',
    crest: '🥉',
    badgeClass: 'tier-bronze',
    twistLabel: 'Standard Overlord · 50% Phase 2 Enrage',
    extraPoise: 0,
    startBlock: 0,
    attackBlockGain: 0,
    startStrength: 0,
    enrageStrength: 3,
    enrageBlock: 0,
    poisonBurn: 0,
    goldReward: 50,
  },
  2: {
    tier: 2,
    name: 'Silver',
    crest: '🥈',
    badgeClass: 'tier-silver',
    twistLabel: '+1 Poise · Faction Iron-Plate (+12 Start Block & +4 Block/Atk)',
    extraPoise: 1,
    startBlock: 12,
    attackBlockGain: 4,
    startStrength: 0,
    enrageStrength: 3,
    enrageBlock: 6,
    poisonBurn: 0,
    goldReward: 75,
  },
  3: {
    tier: 3,
    name: 'Gold',
    crest: '🥇',
    badgeClass: 'tier-gold',
    twistLabel: '+1 Poise · Toxic Gym-Oil (+2 Poison Burn on hits & +1 STR)',
    extraPoise: 1,
    startBlock: 8,
    attackBlockGain: 0,
    startStrength: 1,
    enrageStrength: 4,
    enrageBlock: 8,
    poisonBurn: 2,
    goldReward: 105,
  },
  4: {
    tier: 4,
    name: 'Obsidian',
    crest: '💎',
    badgeClass: 'tier-obsidian',
    twistLabel: '+2 Poise · Obsidian Swole-Lord (+2 STR & Brutal 50% Enrage)',
    extraPoise: 2,
    startBlock: 14,
    attackBlockGain: 4,
    startStrength: 2,
    enrageStrength: 4,
    enrageBlock: 16,
    poisonBurn: 2,
    goldReward: 145,
  },
};

export function getTierMeta(tier) {
  const clamped = Math.max(1, Math.min(4, tier || 1));
  if (tier > 4) {
    return {
      ...TIER_META[4],
      tier,
      name: `Obsidian +${tier - 4}`,
      startStrength: 2 + (tier - 4),
      goldReward: 145 + (tier - 4) * 25,
    };
  }
  return TIER_META[clamped];
}

export const RIVAL_FACTIONS = [
  'The Iron Bro-Lords',
  'Neon Yakuza-Trolls',
  'Velvet Cape Syndicate',
  'Obsidian Swole-Cult',
  'Chrome Alley Enforcers',
];

// ============================================================================
// TIER 1 STREET MOBS (6 Illustrated Mobs — Midnight Mall Carpark / Graffiti Alley)
// ============================================================================
export const TIER1_MOBS = [
  {
    id: 'switchblade_mugger',
    name: 'Switchblade Mugger',
    shortName: 'Mugger',
    subtitle: 'Tier 1 Street Ambush · Back-Alley Cutpurse',
    portrait: './assets/enemies/tier1/switchblade-mugger.jpg',
    enemyTier: 1,
    isOverlord: false,
    hp: 56,
    poise: 2,
    goldReward: 22,
    intelReward: 1,
    stunName: 'Dropped His Blade!',
    stunDetail: 'Fumbling in the alley shadows! Takes 1.5× dmg!',
    introMsg: '"Empty your gym bag, pal!" Switchblade Mugger steps out from the dumpster!',
    intents: [
      { id: 'cheap_slash', name: 'Alley Cheap-Shot', type: 'attack', damage: 10, block: 0, strengthGain: 0, addsDazzled: false, warning: false },
      { id: 'alley_duck', name: 'Duck Behind Dumpster', type: 'defend', damage: 0, block: 9, strengthGain: 1, addsDazzled: false, warning: false },
      { id: 'lunge_mug', name: 'Desperate Alley Lunge', type: 'attack', damage: 15, block: 0, strengthGain: 0, addsDazzled: false, warning: true },
    ],
  },
  {
    id: 'varsity_slugger',
    name: 'Varsity Slugger',
    shortName: 'Slugger',
    subtitle: 'Tier 1 Street Ambush · Letterman Bully',
    portrait: './assets/enemies/tier1/varsity-slugger.jpg',
    enemyTier: 1,
    isOverlord: false,
    hp: 64,
    poise: 3,
    goldReward: 25,
    intelReward: 1,
    stunName: 'Struck Out!',
    stunDetail: 'Swung himself dizzy! Takes 1.5× dmg!',
    introMsg: '"State champs ’84, baby!" Varsity Slugger taps his bat against the asphalt!',
    intents: [
      { id: 'warm_up_swing', name: 'Letterman Bunt', type: 'attack', damage: 11, block: 0, strengthGain: 0, addsDazzled: false, warning: false },
      { id: 'chest_bump', name: 'Varsity Chest-Puff', type: 'defend', damage: 0, block: 10, strengthGain: 1, addsDazzled: false, warning: false },
      { id: 'grand_slam', name: 'Parking-Lot Grand Slam', type: 'attack', damage: 17, block: 0, strengthGain: 0, addsDazzled: false, warning: true },
    ],
  },
  {
    id: 'crowbar_heavy',
    name: 'Crowbar Heavy',
    shortName: 'Crowbar',
    subtitle: 'Tier 1 Street Ambush · Dockyard Bruiser',
    portrait: './assets/enemies/tier1/crowbar-heavy.jpg',
    enemyTier: 1,
    isOverlord: false,
    hp: 70,
    poise: 3,
    goldReward: 26,
    intelReward: 1,
    stunName: 'Wrench Jammed!',
    stunDetail: 'Off-balance and wide open! Takes 1.5× dmg!',
    introMsg: '"Nobody walks past this lot without paying!" Crowbar Heavy cracks his knuckles!',
    intents: [
      { id: 'iron_guard', name: 'Crossed Crowbar Guard', type: 'defend', damage: 0, block: 11, strengthGain: 1, addsDazzled: false, warning: false },
      { id: 'pry_swing', name: 'Rusty Pry-Bar Swing', type: 'attack', damage: 12, block: 0, strengthGain: 0, addsDazzled: false, warning: false },
      { id: 'overhead_smash', name: 'Overhead Carpark Smash', type: 'attack', damage: 18, block: 0, strengthGain: 0, addsDazzled: false, warning: true },
    ],
  },
  {
    id: 'punk_chain_swinger',
    name: 'Punk Chain-Swinger',
    shortName: 'Chain Punk',
    subtitle: 'Tier 1 Street Ambush · Mohawk Menace',
    portrait: './assets/enemies/tier1/punk-chain-swinger.jpg',
    enemyTier: 1,
    isOverlord: false,
    hp: 62,
    poise: 3,
    goldReward: 24,
    intelReward: 1,
    stunName: 'Tangled in Chains!',
    stunDetail: 'Wrapped his own mohawk! Takes 1.5× dmg!',
    introMsg: '"Nice sweatband, nerd!" Punk Chain-Swinger whips a rusty bike chain!',
    intents: [
      { id: 'chain_whip', name: 'Bike-Chain Whip', type: 'attack', damage: 11, block: 0, strengthGain: 0, addsDazzled: true, warning: false },
      { id: 'spike_stance', name: 'Studded Jacket Brace', type: 'defend', damage: 0, block: 10, strengthGain: 0, addsDazzled: false, warning: false },
      { id: 'whirlwind_chain', name: 'Alley Chain Tornado', type: 'attack', damage: 16, block: 0, strengthGain: 0, addsDazzled: false, warning: true },
    ],
  },
  {
    id: 'skate_punk',
    name: 'Skate Punk',
    shortName: 'Skate Punk',
    subtitle: 'Tier 1 Street Ambush · Kickflip Menace',
    portrait: './assets/enemies/tier1/skate-punk.jpg',
    enemyTier: 1,
    isOverlord: false,
    hp: 54,
    poise: 2,
    goldReward: 22,
    intelReward: 1,
    stunName: 'Wiped Out!',
    stunDetail: 'Ate concrete off a curb! Takes 1.5× dmg!',
    introMsg: '"Outta the ramp, muscle-head!" Skate Punk ollies straight at your shins!',
    intents: [
      { id: 'deck_slap', name: 'Grip-Tape Deck Slap', type: 'attack', damage: 10, block: 0, strengthGain: 0, addsDazzled: false, warning: false },
      { id: 'rail_grind', name: 'Show-Off Rail Grind', type: 'defend', damage: 0, block: 8, strengthGain: 2, addsDazzled: false, warning: false },
      { id: 'truck_bash', name: 'Flying Kickflip Bash', type: 'attack', damage: 15, block: 0, strengthGain: 0, addsDazzled: false, warning: true },
    ],
  },
  {
    id: 'grease_monkey',
    name: 'Grease Monkey',
    shortName: 'Grease Monkey',
    subtitle: 'Tier 1 Street Ambush · Chop-Shop Mechanic',
    portrait: './assets/enemies/tier1/grease-monkey.jpg',
    enemyTier: 1,
    isOverlord: false,
    hp: 66,
    poise: 3,
    goldReward: 25,
    intelReward: 1,
    stunName: 'Slipped on Motor Oil!',
    stunDetail: 'Flailing in 10W-40! Takes 1.5× dmg!',
    introMsg: '"Who let a Jónsson near my garage?!" Grease Monkey hefts a giant torque wrench!',
    intents: [
      { id: 'oil_rag', name: 'Oil-Slick Rag Toss', type: 'attack', damage: 10, block: 0, strengthGain: 0, addsDazzled: true, warning: false },
      { id: 'hubcap_shield', name: 'Chrome Hubcap Block', type: 'defend', damage: 0, block: 11, strengthGain: 1, addsDazzled: false, warning: false },
      { id: 'wrench_wallop', name: 'Torque-Wrench Wallop', type: 'attack', damage: 16, block: 0, strengthGain: 0, addsDazzled: false, warning: true },
    ],
  },
];

// ============================================================================
// TIER 2 LIEUTENANTS (5 Illustrated Enforcers — Corner Store Arena)
// ============================================================================
export const TIER2_LIEUTENANTS = [
  {
    id: 'boris_romanov',
    name: 'Boris "The Bear" Romanov',
    shortName: 'Boris Romanov',
    subtitle: 'Tier 2 Syndicate Lieutenant · Tracksuit Enforcer',
    portrait: './assets/enemies/tier2/boris-romanov.jpg',
    enemyTier: 2,
    isOverlord: false,
    hp: 98,
    poise: 4,
    startBlock: 8,
    goldReward: 38,
    intelReward: 2,
    stunName: 'Dropped His Lug Wrench!',
    stunDetail: 'Bear staggered! Takes 1.5× dmg!',
    introMsg: '"Another Jónsson? Tell Björn I kept his gym warm." Boris hefts a steel lug wrench!',
    intents: [
      { id: 'lug_smash', name: 'Tracksuit Lug-Wrench Bash', type: 'attack', damage: 14, block: 0, strengthGain: 0, addsDazzled: false, warning: false },
      { id: 'bear_guard', name: 'Siberian Bear Guard', type: 'defend', damage: 0, block: 13, strengthGain: 2, addsDazzled: false, warning: false },
      { id: 'bear_hug', name: 'Crushing Bear Slam', type: 'attack', damage: 21, block: 0, strengthGain: 0, addsDazzled: false, warning: true },
    ],
  },
  {
    id: 'steel_jaw_vance',
    name: 'Steel-Jaw Vance',
    shortName: 'Steel-Jaw',
    subtitle: 'Tier 2 Syndicate Lieutenant · Chrome-Chinned Bruiser',
    portrait: './assets/enemies/tier2/steel-jaw-vance.jpg',
    enemyTier: 2,
    isOverlord: false,
    hp: 92,
    poise: 4,
    startBlock: 10,
    goldReward: 36,
    intelReward: 2,
    stunName: 'Jaw Unhinged!',
    stunDetail: 'Rattled his iron fillings! Takes 1.5× dmg!',
    introMsg: '"Hit my chin, kid—I dare ya!" Steel-Jaw Vance blocks the corner store door!',
    intents: [
      { id: 'iron_headbutt', name: 'Chrome-Chin Headbutt', type: 'attack', damage: 13, block: 0, strengthGain: 0, addsDazzled: true, warning: false },
      { id: 'steel_shell', name: 'Steel-Jaw Brace', type: 'defend', damage: 0, block: 14, strengthGain: 1, addsDazzled: false, warning: false },
      { id: 'haymaker_jaw', name: 'Battering-Ram Haymaker', type: 'attack', damage: 20, block: 0, strengthGain: 0, addsDazzled: false, warning: true },
    ],
  },
  {
    id: 'roxy_valdez',
    name: 'Roxy Valdez',
    shortName: 'Roxy Valdez',
    subtitle: 'Tier 2 Syndicate Lieutenant · Kickboxing Queenpin',
    portrait: './assets/enemies/tier2/roxy-valdez.jpg',
    enemyTier: 2,
    isOverlord: false,
    hp: 88,
    poise: 3,
    startBlock: 6,
    goldReward: 36,
    intelReward: 2,
    stunName: 'Footwork Broken!',
    stunDetail: 'Caught mid-spin! Takes 1.5× dmg!',
    introMsg: '"Iron Anchor’s gone, Jónsson. Step off my turf!" Roxy snaps a high roundhouse!',
    intents: [
      { id: 'neon_roundhouse', name: 'Neon Spin-Kick', type: 'attack', damage: 14, block: 0, strengthGain: 0, addsDazzled: false, warning: false },
      { id: 'bob_guard', name: 'Muay Thai Check', type: 'defend', damage: 0, block: 11, strengthGain: 2, addsDazzled: false, warning: false },
      { id: 'axe_kick', name: 'Corner-Store Axe Kick', type: 'attack', damage: 20, block: 0, strengthGain: 0, addsDazzled: false, warning: true },
    ],
  },
  {
    id: 'mad_dog_murdock',
    name: 'Mad-Dog Murdock',
    shortName: 'Mad-Dog',
    subtitle: 'Tier 2 Syndicate Lieutenant · Rabid Pit Brawler',
    portrait: './assets/enemies/tier2/mad-dog-murdock.jpg',
    enemyTier: 2,
    isOverlord: false,
    hp: 94,
    poise: 4,
    startBlock: 4,
    goldReward: 38,
    intelReward: 2,
    stunName: 'Muzzled!',
    stunDetail: 'Seeing stars outside the bodega! Takes 1.5× dmg!',
    introMsg: '"FRESH MEAT FOR THE PIT!" Mad-Dog Murdock foams at the mouth!',
    intents: [
      { id: 'wild_flurry', name: 'Rabid Haymaker Flurry', type: 'attack', damage: 15, block: 0, strengthGain: 0, addsDazzled: false, warning: false },
      { id: 'pit_roar', name: 'Frothing War-Bark', type: 'defend', damage: 0, block: 10, strengthGain: 3, addsDazzled: false, warning: false },
      { id: 'pit_clothesline', name: 'Chain-Link Clothesline', type: 'attack', damage: 22, block: 0, strengthGain: 0, addsDazzled: false, warning: true },
    ],
  },
  {
    id: 'viper_lee',
    name: 'Viper Lee',
    shortName: 'Viper Lee',
    subtitle: 'Tier 2 Syndicate Lieutenant · Alley Kung-Fu Striker',
    portrait: './assets/enemies/tier2/viper-lee.jpg',
    enemyTier: 2,
    isOverlord: false,
    hp: 86,
    poise: 3,
    startBlock: 6,
    goldReward: 36,
    intelReward: 2,
    stunName: 'Stance Shattered!',
    stunDetail: 'Tripped over a milk crate! Takes 1.5× dmg!',
    introMsg: '"Your father’s Iron Anchor style is outdated!" Viper Lee drops into snake stance!',
    intents: [
      { id: 'venom_palm', name: 'Blinding Cobra Palm', type: 'attack', damage: 13, block: 0, strengthGain: 0, addsDazzled: true, warning: false },
      { id: 'snake_coil', name: 'Coiled Viper Stance', type: 'defend', damage: 0, block: 12, strengthGain: 2, addsDazzled: false, warning: false },
      { id: 'fang_strike', name: 'Twin-Fang Flying Kick', type: 'attack', damage: 19, block: 0, strengthGain: 0, addsDazzled: false, warning: true },
    ],
  },
];

// Combined street ambush pool export (backwards-compatible name STREET_MISFITS)
export const STREET_MISFITS = [...TIER1_MOBS, ...TIER2_LIEUTENANTS];

// ============================================================================
// TIER 3 SUBURB OVERLORDS (5 Illustrated Overlords — Kumite Floor Arena)
// ============================================================================
export const TIER3_OVERLORDS = [
  {
    id: 'colonel_iron_lats',
    baseName: 'Colonel Iron Lats',
    faction: 'The Iron Bro-Lords',
    portrait: './assets/enemies/tier3/colonel-iron-lats.jpg',
    homeSuburb: 'nambour',
    weaknessNote: 'Weakness: Throat Jab cancels Blinding Flex; break his 4 Poise before Pose-Down!',
  },
  {
    id: 'kazuma_chrome_flexer',
    baseName: 'Kazuma the Chrome-Flexer',
    faction: 'Neon Yakuza-Trolls',
    portrait: './assets/enemies/tier3/kazuma-chrome-flexer.jpg',
    homeSuburb: 'shinjuku',
    weaknessNote: 'Weakness: Slap of Disrespect strips his chrome armor; Blind halves his Cleave!',
  },
  {
    id: 'brutus_velvet_sultan',
    baseName: 'Brutus the Velvet Sultan',
    faction: 'Velvet Cape Syndicate',
    portrait: './assets/enemies/tier3/brutus-velvet-sultan.jpg',
    homeSuburb: 'istanbul',
    weaknessNote: 'Weakness: Folding Chair + Trolley Charge shatter his velvet guard cleanly!',
  },
  {
    id: 'big_daddy_suede',
    baseName: 'Big Daddy Suede',
    faction: 'Chrome Alley Enforcers',
    portrait: './assets/enemies/tier3/big-daddy-suede.jpg',
    homeSuburb: null,
    weaknessNote: 'Weakness: "What’s That Behind You?" ruins his big Pose-Down telegraph!',
  },
  {
    id: 'baron_von_fume',
    baseName: 'Baron Von Fume',
    faction: 'Obsidian Swole-Cult',
    portrait: './assets/enemies/tier3/baron-von-fume.jpg',
    homeSuburb: null,
    weaknessNote: 'Weakness: Low Blow cuts his Toxic Oil swing by 50% and breaks 2 Poise!',
  },
];

// ============================================================================
// 5 ILLUSTRATED TRAVELING MERCHANTS (Corner Store Arena)
// ============================================================================
export const MERCHANTS = [
  {
    id: 'shady_sal',
    name: 'Shady Sal',
    title: 'Back-Alley Trenchcoat Peddler',
    portrait: './assets/merchants/shady-sal.jpg',
    arena: ARENA_BACKDROPS.merchant,
    quote: '"Psst! Hot meat pie, black-market tonic, or pocket sand—tell nobody Sal sent ya."',
  },
  {
    id: 'big_kev',
    name: 'Big Kev',
    title: 'Corner-Store Supplement King',
    portrait: './assets/merchants/big-kev.jpg',
    arena: ARENA_BACKDROPS.merchant,
    quote: '"For a Jónsson? Mate, I got the extra-spicy pies and banned 1985 gym juice."',
  },
  {
    id: 'old_man_iron',
    name: 'Old Man Iron',
    title: 'Iron Anchor Veteran Spotter',
    portrait: './assets/merchants/old-man-iron.jpg',
    arena: ARENA_BACKDROPS.merchant,
    quote: '"Trained with your old man Björn in ’74. Stock up and break those Syndicate crooks."',
  },
  {
    id: 'barbs_pawn',
    name: "Barb's Pawn",
    title: 'Midnight Pawn & Street Props',
    portrait: './assets/merchants/barbs-pawn.jpg',
    arena: ARENA_BACKDROPS.merchant,
    quote: '"No refunds, no receipts! Grab a pie, a tonic, or a dirty trick before the bell."',
  },
  {
    id: 'synth_wave_stevie',
    name: 'Synth-Wave Stevie',
    title: 'Boombox & Neon Tape Hustler',
    portrait: './assets/merchants/synth-wave-stevie.jpg',
    arena: ARENA_BACKDROPS.merchant,
    quote: '"Fresh basslines and hot snacks, baby! Pump the volume and crack some Poise!"',
  },
];

export function pickMerchant(seedStr = '') {
  const idx = seedStr
    ? hashString(seedStr) % MERCHANTS.length
    : Math.floor(Math.random() * MERCHANTS.length);
  return MERCHANTS[idx];
}

export function getMerchantById(id) {
  return MERCHANTS.find((m) => m.id === id) || MERCHANTS[0];
}

export function pickStreetMisfit(seedStr = '', unlockedTier = 1) {
  const seed = seedStr ? hashString(seedStr) : Math.floor(Math.random() * 99999);
  // Unlocked Tier 2+ suburbs have a 40% chance to ambush with a Tier 2 Syndicate Lieutenant (including Boris Romanov!)
  const rollTier2 = unlockedTier >= 2 && (seed % 10) < 4;
  const pool = rollTier2 ? TIER2_LIEUTENANTS : TIER1_MOBS;
  return pool[seed % pool.length];
}

export function getStreetMisfitById(id) {
  return STREET_MISFITS.find((m) => m.id === id) || TIER1_MOBS[0];
}

// ============================================================================
// 5% RARE SPAWN: COMMISSIONER JULIAN "THE FIXER" STERLING + 1d3 GUARDS
// Soft-missing portrait guarded cleanly until assets/enemies/rare/commissioner-sterling.jpg is uploaded!
// ============================================================================
export const COMMISSIONER_STERLING_ART = {
  path: './assets/enemies/rare/commissioner-sterling.jpg',
  available: true,
};

export function buildSterlingSecurityDetail(guardIndex = 1, totalGuards = 2) {
  const idx = Math.max(1, Number(guardIndex) || 1);
  const total = Math.max(1, Math.min(3, Number(totalGuards) || 2));
  const waveNum = idx;
  const totalWaves = total + 1;
  const hp = 20 + Math.floor(Math.random() * 7); // 20–26 HP

  return {
    id: `sterling_security_detail_${idx}_of_${total}`,
    name: `Sterling Security Detail (${idx}/${total})`,
    shortName: `Guard ${idx}`,
    subtitle: `Syndicate Security · Wave ${waveNum}/${totalWaves}`,
    portrait: './assets/enemies/tier1/crowbar-heavy.jpg',
    softMissingArt: false,
    arena: ARENA_BACKDROPS.rare,
    enemyTier: 1,
    isRareFixer: true,
    isBodyguard: true,
    guardIndex: idx,
    guardCount: total,
    isOverlord: false,
    hp,
    poise: 2,
    startBlock: 4,
    startStrength: 0,
    goldReward: 0,
    intelReward: 0,
    stunName: 'Baton Dropped!',
    stunDetail: 'Earpiece shattered! Takes 1.5× dmg!',
    waveLabel: `GUARD ${idx}/${total}`,
    wavePipLabel: `Guard ${idx}`,
    waveEntryLog: idx === 1
      ? `Guard 1/${total} blocks your path in front of Commissioner Sterling!`
      : `Bodyguard ${idx}/${total} steps in!`,
    waveCallout: idx === 1 ? 'BACK OFF, JÓNSSON!' : `GUARD ${idx}/${total} STEPPING IN!`,
    introMsg: `Sterling Security Detail (1/${total}) raises a riot baton! Clear all ${total} guard${total > 1 ? 's' : ''} to reach Commissioner Sterling!`,
    intents: [
      { id: 'baton_strike', name: 'Blunt Baton Strike', type: 'attack', damage: 9, block: 0, strengthGain: 0, addsDazzled: false, warning: false },
      { id: 'shield_up', name: 'Syndicate Shield-Up', type: 'defend', damage: 0, block: 9, strengthGain: 1, addsDazzled: false, warning: false },
      { id: 'heavy_baton', name: 'Heavy Baton Sweep', type: 'attack', damage: 12, block: 0, strengthGain: 0, addsDazzled: false, warning: false },
    ],
  };
}

export function buildRareFixerConfig(guardCount = 2, suburbName = 'Nambour') {
  const guards = Math.max(1, Math.min(3, Number(guardCount) || 2));
  const totalWaves = guards + 1;

  return {
    id: `commissioner_sterling_g${guards}`,
    name: 'Commissioner Julian "The Fixer" Sterling',
    shortName: 'Commissioner Sterling',
    subtitle: `5% RARE BOSS · Final Wave ${totalWaves}/${totalWaves} (${suburbName})`,
    portrait: COMMISSIONER_STERLING_ART.available ? COMMISSIONER_STERLING_ART.path : null,
    expectedPortraitPath: COMMISSIONER_STERLING_ART.path,
    softMissingArt: !COMMISSIONER_STERLING_ART.available,
    arena: ARENA_BACKDROPS.rare,
    enemyTier: 2,
    isRareFixer: true,
    isBodyguard: false,
    guardCount: guards,
    isOverlord: false,
    hp: 78,
    poise: 3,
    startBlock: 10,
    startStrength: guards >= 3 ? 1 : 0,
    goldReward: 75,
    intelReward: 2,
    stunName: 'Briefcase Spilled!',
    stunDetail: 'Redacted files flying everywhere! Takes 1.5× dmg!',
    waveLabel: 'FINAL WAVE · FIXER',
    wavePipLabel: 'Commissioner',
    waveEntryLog: 'Commissioner Sterling enters the ring!',
    waveCallout: 'FINE—I’LL HANDLE THIS MYSELF!',
    introMsg: `"Your father Björn wouldn’t sell the Iron Anchor, Jónsson. Detail—handle this!" (${guards} Bodyguard${guards > 1 ? 's' : ''} + The Fixer!)`,
    intents: [
      { id: 'bribe_ref', name: 'Bribe the Ref & Shield Wall', type: 'defend', damage: 0, block: 12, strengthGain: 2, addsDazzled: false, warning: false },
      { id: 'briefcase_bash', name: 'Monogrammed Briefcase Bash', type: 'attack', damage: 13, block: 0, strengthGain: 0, addsDazzled: false, warning: false },
      { id: 'eviction_order', name: 'Iron Anchor Eviction Order', type: 'attack', damage: 17, block: 0, strengthGain: 0, addsDazzled: true, warning: true },
    ],
  };
}

export function buildRareFixerQueue(guardCount = null, suburbName = 'Nambour') {
  const guards =
    typeof guardCount === 'number' && guardCount >= 1 && guardCount <= 3
      ? Math.floor(guardCount)
      : Math.floor(Math.random() * 3) + 1; // 1d3 bodyguards

  const queue = [];
  for (let i = 1; i <= guards; i += 1) {
    queue.push(buildSterlingSecurityDetail(i, guards));
  }
  queue.push(buildRareFixerConfig(guards, suburbName));
  return queue;
}

export function getOverlordIdentity(suburbName, weekKey, tier = 1, nemesisEntry = null) {
  const cleanSuburb = suburbName || 'Nambour';
  const key = cleanSuburb.toLowerCase();
  const seed = hashString(`${key}:${weekKey}:t${tier}`);

  let template;
  if (!weekKey.includes('wipe') && tier === 1) {
    template = TIER3_OVERLORDS.find((o) => o.homeSuburb === key) || TIER3_OVERLORDS[seed % TIER3_OVERLORDS.length];
  } else {
    template = TIER3_OVERLORDS[seed % TIER3_OVERLORDS.length];
  }

  const baseName = template.baseName;
  const faction = weekKey.includes('wipe')
    ? RIVAL_FACTIONS[seed % RIVAL_FACTIONS.length]
    : template.faction;

  const isKingslayer = Boolean(nemesisEntry && nemesisEntry.active);
  const displayShort = isKingslayer && !baseName.includes('Kingslayer')
    ? `${baseName} the Kingslayer`
    : baseName;

  return {
    baseName,
    displayShort,
    fullName: `${displayShort}, Overlord of ${cleanSuburb}`,
    faction,
    portrait: template.portrait,
    weaknessNote: template.weaknessNote,
    isKingslayer,
  };
}

export function buildOverlordConfig(suburbName, weekKey, tier = 1, nemesisEntry = null, dossierActive = false) {
  const tierMeta = getTierMeta(tier);
  const identity = getOverlordIdentity(suburbName, weekKey, tier, nemesisEntry);

  // Smooth early Turn 1 spike: cap Tier 1 opening Cleave at 16 DMG (18 DMG at Tier 2+)
  const openingCleaveDmg = tier <= 1 ? 16 : 18;
  const hp = 130;
  const poise = 4 + tierMeta.extraPoise;
  const slainHeir = nemesisEntry?.active ? nemesisEntry.lastSlainName : null;

  // Redacted Dossier effect: -20% Final Boss Armor (Start Block, Enrage Block, Attack Block, Blinding Flex Block) + reveals weaknesses!
  const armorScale = dossierActive ? 0.8 : 1;
  const startBlock = Math.floor((tierMeta.startBlock || 0) * armorScale);
  const enrageBlock = Math.floor((tierMeta.enrageBlock || 0) * armorScale);
  const attackBlockGain = Math.floor((tierMeta.attackBlockGain || 0) * armorScale);
  const flexBlock = Math.floor(14 * armorScale);

  // Tier 3 Overlords always fight on the Kumite Floor arena
  const arena = ARENA_BACKDROPS.tier3;

  return {
    id: `overlord_${suburbName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_t${tier}`,
    name: identity.fullName,
    shortName: identity.displayShort,
    baseName: identity.baseName,
    suburb: suburbName,
    subtitle: `Tier ${tier} ${tierMeta.name} Overlord · ${identity.faction}`,
    portrait: identity.portrait,
    arena,
    enemyTier: tier,
    isOverlord: true,
    tier,
    tierMeta,
    faction: identity.faction,
    isKingslayer: identity.isKingslayer,
    dossierApplied: Boolean(dossierActive),
    weaknessNote: identity.weaknessNote,
    nemesisTaunt: slainHeir
      ? `HAHA! YOU FIGHT JUST LIKE ${slainHeir.split(' ')[0].toUpperCase()} DID!`
      : null,
    vengeanceBonusGold: identity.isKingslayer ? 50 : 0,
    hp,
    poise,
    startBlock,
    attackBlockGain,
    startStrength: tierMeta.startStrength,
    poisonBurn: tierMeta.poisonBurn,
    enrageStrength: tierMeta.enrageStrength,
    enrageBlock,
    hasEnrage: true,
    goldReward: tierMeta.goldReward,
    stunName: 'Guard Shattered!',
    stunDetail: 'Reeling across the ring! Takes 1.5× dmg!',
    introMsg: dossierActive
      ? `📁 REDACTED DOSSIER! -20% Boss Armor! ${identity.weaknessNote}`
      : slainHeir
        ? `KINGSLAYER NEMESIS! ${identity.displayShort} remembers slaying ${slainHeir}!`
        : `${identity.displayShort} oils his pauldrons! (${tierMeta.twistLabel})`,
    intents: [
      {
        id: 'ego_fueled_cleave',
        name: 'Ego-Fueled Cleave',
        type: 'attack',
        damage: openingCleaveDmg,
        block: 0,
        strengthGain: 0,
        addsDazzled: false,
        warning: false,
      },
      {
        id: 'blinding_flex',
        name: 'Blinding Flex',
        type: 'defend',
        damage: 0,
        block: flexBlock,
        strengthGain: 3,
        addsDazzled: false,
        warning: false,
      },
      {
        id: 'over_oiled_lariat',
        name: 'Over-Oiled Lariat',
        type: 'attack',
        damage: 14,
        block: 0,
        strengthGain: 0,
        addsDazzled: true,
        warning: false,
      },
      {
        id: 'cataclysmic_pose_down',
        name: 'Cataclysmic Pose-Down',
        type: 'attack',
        damage: 28,
        block: 0,
        strengthGain: 0,
        addsDazzled: false,
        warning: true,
      },
    ],
  };
}
