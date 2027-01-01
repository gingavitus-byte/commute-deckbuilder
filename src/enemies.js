// Phase 3 Enemy Roster: 3 Comedic Street Ambush Misfits + Deterministic Tiered Suburb Overlords

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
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
  'Gilded Toll-Corsairs',
  'Obsidian Swole-Cult',
  'Velvet Cape Syndicate',
];

const OVERLORD_FIRST_NAMES = [
  'Varek', 'Kazuma', 'Barbaros', 'Rexor', 'Korgath', 'Malakor',
  'Zoltan', 'Drakus', 'Brutus', 'Vexor', 'Gorgon', 'Thrax',
];

const OVERLORD_EPITHETS = [
  'the Chrome-Flexer',
  'the Velvet Sultan',
  'the Oiled Tyrant',
  'the Golden Pose-Lord',
  'the Spiked Show-Off',
  'the Neon Warlord',
];

// 3 Comedic Street Ambush Misfits (Non-lethal stakes: losing retreats with 1 Scar card)
export const STREET_MISFITS = [
  {
    id: 'three_goblins',
    name: 'Three Goblins in a Trenchcoat',
    shortName: '3 Goblins',
    subtitle: 'Street Ambush · Totally One Tall Guy',
    portrait: './assets/goblins.jpg',
    isOverlord: false,
    hp: 62,
    poise: 3,
    goldReward: 22,
    stunName: 'Coat Collapsed!',
    stunDetail: 'Three goblins tumbling everywhere! Takes 1.5× dmg!',
    introMsg: '"Greetings, fellow adult!" Three Goblins in a Trenchcoat block the alley!',
    intents: [
      {
        id: 'wobbly_kick',
        name: 'Wobbly Trenchcoat Kick',
        type: 'attack',
        damage: 11,
        block: 0,
        strengthGain: 0,
        addsDazzled: false,
        warning: false,
      },
      {
        id: 'whisper_argument',
        name: 'Whispering Argument',
        type: 'defend',
        damage: 0,
        block: 9,
        strengthGain: 1,
        addsDazzled: false,
        warning: false,
      },
      {
        id: 'top_goblin_headbutt',
        name: 'Top-Goblin Sign Bonk',
        type: 'attack',
        damage: 16,
        block: 0,
        strengthGain: 0,
        addsDazzled: false,
        warning: true,
      },
    ],
  },
  {
    id: 'bram_dwarf',
    name: 'Bram the Pint-Heavy Dwarf',
    shortName: 'Bram',
    subtitle: 'Street Ambush · Rowdy Pub Brawler',
    portrait: './assets/bram.jpg',
    isOverlord: false,
    hp: 72,
    poise: 3,
    goldReward: 26,
    stunName: 'Spilled His Pint!',
    stunDetail: 'Mourning his frothy ale! Takes 1.5× dmg!',
    introMsg: '"Oi! You bumped me tankard!" Bram squares up outside the pub!',
    intents: [
      {
        id: 'frothy_toss',
        name: 'Frothy Stein Toss',
        type: 'attack',
        damage: 12,
        block: 0,
        strengthGain: 0,
        addsDazzled: false,
        warning: false,
      },
      {
        id: 'one_more_pint',
        name: 'One More For The Road',
        type: 'defend',
        damage: 0,
        block: 10,
        strengthGain: 2,
        addsDazzled: false,
        warning: false,
      },
      {
        id: 'belly_flop',
        name: 'Staggering Belly-Flop',
        type: 'attack',
        damage: 18,
        block: 0,
        strengthGain: 0,
        addsDazzled: false,
        warning: true,
      },
    ],
  },
  {
    id: 'snively_bandit',
    name: 'Snively the Toll-Road Bandit',
    shortName: 'Snively',
    subtitle: 'Street Ambush · Unlicensed Toll Collector',
    portrait: './assets/snively.jpg',
    isOverlord: false,
    hp: 58,
    poise: 2,
    goldReward: 24,
    stunName: 'Dropped Receipts!',
    stunDetail: 'Scrambling for his toll ledger! Takes 1.5× dmg!',
    introMsg: '"Halt! Pay the pedestrian surcharge!" Snively unfurls a 6-foot receipt!',
    intents: [
      {
        id: 'cape_flourish',
        name: 'Dramatic Cape Flourish',
        type: 'defend',
        damage: 0,
        block: 10,
        strengthGain: 0,
        addsDazzled: false,
        warning: false,
      },
      {
        id: 'pocket_stickup',
        name: 'Flashy Coin Stickup',
        type: 'attack',
        damage: 10,
        block: 0,
        strengthGain: 0,
        addsDazzled: true,
        warning: false,
      },
      {
        id: 'toll_tax',
        name: 'Overpriced Toll Tax',
        type: 'attack',
        damage: 16,
        block: 0,
        strengthGain: 0,
        addsDazzled: false,
        warning: true,
      },
    ],
  },
];

export function pickStreetMisfit(seedStr = '') {
  if (seedStr) {
    const idx = hashString(seedStr) % STREET_MISFITS.length;
    return STREET_MISFITS[idx];
  }
  return STREET_MISFITS[Math.floor(Math.random() * STREET_MISFITS.length)];
}

export function getOverlordIdentity(suburbName, weekKey, tier = 1, nemesisEntry = null) {
  const cleanSuburb = suburbName || 'Nambour';
  const key = cleanSuburb.toLowerCase();
  const seed = hashString(`${key}:${weekKey}:t${tier}`);
  const faction = RIVAL_FACTIONS[seed % RIVAL_FACTIONS.length];

  // Keep iconic Varek for Nambour Tier 1 (unless Rival Faction rotated in a later week/tier)
  let baseName;
  if (key === 'nambour' && tier === 1 && !weekKey.includes('wipe')) {
    baseName = 'Varek';
  } else if (key === 'shinjuku' && tier === 1 && !weekKey.includes('wipe')) {
    baseName = 'Kazuma the Chrome-Flexer';
  } else if (key === 'istanbul' && tier === 1 && !weekKey.includes('wipe')) {
    baseName = 'Barbaros the Velvet Sultan';
  } else {
    const first = OVERLORD_FIRST_NAMES[seed % OVERLORD_FIRST_NAMES.length];
    const epithet = OVERLORD_EPITHETS[(seed >>> 3) % OVERLORD_EPITHETS.length];
    baseName = `${first} ${epithet}`;
  }

  const isKingslayer = Boolean(nemesisEntry && nemesisEntry.active);
  const displayShort = isKingslayer && !baseName.includes('Kingslayer')
    ? `${baseName} the Kingslayer`
    : baseName;

  return {
    baseName,
    displayShort,
    fullName: `${displayShort}, Overlord of ${cleanSuburb}`,
    faction,
    isKingslayer,
  };
}

function pickOverlordPortrait(identity, suburbName) {
  const name = String(identity.baseName || '').toLowerCase();
  const faction = String(identity.faction || '').toLowerCase();
  const sub = String(suburbName || '').toLowerCase();

  if (
    name.includes('velvet') ||
    name.includes('sultan') ||
    name.includes('barbaros') ||
    sub === 'istanbul' ||
    faction.includes('velvet') ||
    faction.includes('corsair')
  ) {
    return './assets/overlord_sultan.jpg';
  }
  if (
    name.includes('chrome') ||
    name.includes('kazuma') ||
    name.includes('neon') ||
    sub === 'shinjuku' ||
    faction.includes('yakuza')
  ) {
    return './assets/overlord_chrome.jpg';
  }
  if (
    faction.includes('obsidian') ||
    name.includes('malakor') ||
    name.includes('drakus') ||
    name.includes('gorgon') ||
    name.includes('thrax') ||
    name.includes('vexor')
  ) {
    return './assets/overlord_skull.jpg';
  }
  return './assets/varek.jpg';
}

export function buildOverlordConfig(suburbName, weekKey, tier = 1, nemesisEntry = null) {
  const tierMeta = getTierMeta(tier);
  const identity = getOverlordIdentity(suburbName, weekKey, tier, nemesisEntry);
  const portrait = pickOverlordPortrait(identity, suburbName);

  // Smooth early Turn 1 spike: cap Tier 1 opening Cleave at 16 DMG (18 DMG at Tier 2+)
  const openingCleaveDmg = tier <= 1 ? 16 : 18;
  const hp = 130;
  const poise = 4 + tierMeta.extraPoise;
  const slainHeir = nemesisEntry?.active ? nemesisEntry.lastSlainName : null;

  return {
    id: `overlord_${suburbName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_t${tier}`,
    name: identity.fullName,
    shortName: identity.displayShort,
    baseName: identity.baseName,
    suburb: suburbName,
    subtitle: `Tier ${tier} ${tierMeta.name} Overlord · ${identity.faction}`,
    portrait,
    isOverlord: true,
    tier,
    tierMeta,
    faction: identity.faction,
    isKingslayer: identity.isKingslayer,
    nemesisTaunt: slainHeir
      ? `HAHA! YOU FIGHT JUST LIKE ${slainHeir.split(' ')[0].toUpperCase()} DID!`
      : null,
    vengeanceBonusGold: identity.isKingslayer ? 50 : 0,
    hp,
    poise,
    startBlock: tierMeta.startBlock,
    attackBlockGain: tierMeta.attackBlockGain,
    startStrength: tierMeta.startStrength,
    poisonBurn: tierMeta.poisonBurn,
    enrageStrength: tierMeta.enrageStrength,
    enrageBlock: tierMeta.enrageBlock,
    hasEnrage: true,
    goldReward: tierMeta.goldReward,
    stunName: 'Cape Tangled!',
    stunDetail: 'Tripped over his velvet cape! Takes 1.5× dmg!',
    introMsg: slainHeir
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
        block: 14,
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
