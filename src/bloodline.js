// Phase 2: Generational Bloodlines, 10 Chaotic Rogue Legacy Traits, 80s Bodybuilding Looks & Nemesis Memory

import { buildStarterDeckForClass, CARD_DEFINITIONS } from './cards.js';
import { rollBrawlerLook } from './portrait.js';

const STORAGE_KEY = 'commute_deckbuilder_bloodline_v2';

export const HEIR_TRAITS = {
  no_indoor_voice: {
    id: 'no_indoor_voice',
    name: 'No Indoor Voice',
    icon: '📢',
    tagline: 'ALL CAPS!! cards & +2 attack dmg, but Boss gets +1 Max Poise.',
  },
  dodgy_kebab: {
    id: 'dodgy_kebab',
    name: 'Dodgy Kebab',
    icon: '🌯',
    tagline: '2-Energy cards let rip (+4 toxic bonus dmg & synth-fart SFX).',
  },
  main_character: {
    id: 'main_character',
    name: 'Main Character Syndrome',
    icon: '🕶️',
    tagline: 'Attacks yell cheesy 80s one-liners & +1 Energy Turn 1, but -10 Max HP.',
  },
  bad_knees: {
    id: 'bad_knees',
    name: 'Bad Knees',
    icon: '🦴',
    tagline: 'Block cards crack (-1 self-HP), but all attacks deal +3 bonus dmg.',
  },
  caffeinated: {
    id: 'caffeinated',
    name: 'Caffeinated to the Eyeballs',
    icon: '☕',
    tagline: '+1 Energy Turn 1 & jittery cards; hand shuffles order after every play.',
  },
  forgot_glasses: {
    id: 'forgot_glasses',
    name: 'Forgot Their Glasses',
    icon: '👓',
    tagline: 'Intent numbers blur until tapped; Dazzled-immune & +30% Gold.',
  },
  drama_queen: {
    id: 'drama_queen',
    name: 'Drama Queen',
    icon: '🎭',
    tagline: 'Unblocked HP hits trigger theatrical outbursts & +1 Energy next turn.',
  },
  kleptomaniac: {
    id: 'kleptomaniac',
    name: 'Kleptomaniac',
    icon: '🛒',
    tagline: 'Steal 15 Gold Turn 1 (kept on defeat), but deck adds Stolen Milk Crate.',
  },
  sore_loser: {
    id: 'sore_loser',
    name: 'Sore Loser',
    icon: '💢',
    tagline: 'If Boss killed your last hero: +4 attack dmg & +1 extra Poise Turn 1.',
  },
  two_left_feet: {
    id: 'two_left_feet',
    name: 'Two Left Feet',
    icon: '👟',
    tagline: 'Crooked fan; Block/Counter cost 0 Turn 1, but first hit taken deals +2 dmg.',
  },
};

export const ALL_TRAIT_IDS = Object.keys(HEIR_TRAITS);

export const MAIN_CHARACTER_LINES = [
  'KEEP THE CHANGE!',
  'TIME TO TAKE OUT THE TRASH!',
  'CLASS IS IN SESSION!',
];

export const DRAMA_QUEEN_LINES = [
  'MY SPLEEN!',
  'TELL MA I TRIED!',
  'NOT THE FACE!',
];

export const BLOODLINE_LORE = {
  surname: 'Jónsson',
  patriarch: 'Björn "The Iron Anchor" Jónsson',
  gymName: 'Iron Anchor Gym (Est. 1972)',
  gymHeader: './assets/banners/iron-anchor-gym-header.jpg',
  oath: 'My name is Jónsson. You took the Iron Anchor. You murdered our father. Prepare to be broken.',
};

export const BRAWLER_CLASSES = [
  {
    id: 'gym_rat',
    name: 'Gym Rat',
    baseHp: 60,
    gender: 'male',
    portrait: './assets/heirs/gym-rat.jpg',
    note: 'Chalk-dusted barbell fanatic & taped fists.',
  },
  {
    id: 'aerobics_crusher',
    name: 'Aerobics Crusher',
    baseHp: 58,
    gender: 'female',
    portrait: './assets/heirs/aerobics-crusher.jpg',
    note: 'High-tempo neon powerhouse with iron kicks.',
  },
  {
    id: 'pub_bouncer',
    name: 'Pub Bouncer',
    baseHp: 64,
    gender: 'male',
    portrait: './assets/heirs/pub-bouncer.jpg',
    note: 'Tosses riff-raff & steel folding chairs.',
  },
  {
    id: 'street_scrapper',
    name: 'Street Scrapper',
    baseHp: 58,
    gender: 'female',
    portrait: './assets/heirs/street-scrapper.jpg',
    note: 'Dirty tricks, fast feet & zero mercy.',
  },
  {
    id: 'farmhand',
    name: 'Farmhand',
    baseHp: 66,
    gender: 'male',
    portrait: './assets/heirs/farmhand.jpg',
    note: 'Hay-bale grip & unbreakable shoulders.',
  },
];

export function getHeirPortrait(hero) {
  if (hero?.portrait && hero.portrait.startsWith('./assets/heirs/')) {
    return hero.portrait;
  }
  const byClass = BRAWLER_CLASSES.find((c) => c.id === hero?.classId);
  if (byClass) return byClass.portrait;
  if (hero?.classId === 'alley_pugilist') {
    return hero.gender === 'female'
      ? './assets/heirs/aerobics-crusher.jpg'
      : './assets/heirs/gym-rat.jpg';
  }
  return hero?.gender === 'female'
    ? './assets/heirs/street-scrapper.jpg'
    : './assets/heirs/gym-rat.jpg';
}

const MALE_NAMES = [
  'Dirk', 'Sledge', 'Butch', 'Kip', 'Rocky', 'Bazza',
  'Dazza', 'Bruce', 'Vinnie', 'Tank', 'Chaz', 'Rip', 'Brick', 'Sven', 'Magnus',
];

const FEMALE_NAMES = [
  'Barb', 'Tanya', 'Roxanne', 'Brenda', 'Sheila', 'Marge',
  'Roxy', 'Trixie', 'Kylie', 'Shazza', 'Mona', 'Vicki', 'Freja', 'Astrid',
];

const FAMILY_NAME = BLOODLINE_LORE.surname;

export function toRoman(num) {
  const table = [
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let n = Math.max(1, num);
  let out = '';
  for (const [val, sym] of table) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

export const GYM_UPGRADES = [
  { id: 'ironJaw', name: 'Iron Jaw Sparring', maxLevel: 3, baseCost: 40, desc: '+5 Max HP for all future Heirs' },
  { id: 'heavyBag', name: 'Garage Heavy Bag', maxLevel: 3, baseCost: 55, desc: '+1 Base Attack DMG for all Heirs' },
  { id: 'wristTape', name: 'Reinforced Tape', maxLevel: 3, baseCost: 45, desc: '+2 Starting Block each fight' },
];

// Garage Gym Pre-Fight Rituals (Campfire Rest buffs — pick 1 active for the next combat encounter)
export const PRE_FIGHT_RITUALS = [
  {
    id: 'mixtape',
    name: 'Fresh 80s Mixtape',
    shortName: '80s Mixtape',
    hudLabel: 'Mixtape',
    icon: '📼',
    cost: 0,
    desc: 'Next fight: +1 Energy & +1 card drawn on Turn 1.',
    badgeTone: 'cyan',
  },
  {
    id: 'chicken_broccoli',
    name: 'Chicken & Broccoli Rage',
    shortName: 'Broccoli Rage',
    hudLabel: 'Broccoli',
    icon: '🍗',
    cost: 0,
    desc: '+3 Attack DMG all fight, but start hangry at -5 HP.',
    badgeTone: 'amber',
  },
  {
    id: 'triple_scoop',
    name: 'Triple-Scoop Pre-Workout',
    shortName: 'Triple-Scoop',
    hudLabel: '3× Scoop',
    icon: '🥤',
    cost: 10,
    desc: '+1⚡ & +4 ATK DMG Turns 1–2. Turn 3: CRASH (-1⚡ & +1 Jitters).',
    badgeTone: 'neon',
  },
  {
    id: 'cheat_day',
    name: 'Cheat Day Overload',
    shortName: 'Cheat Day',
    hudLabel: 'Cheat Day',
    icon: '🍕',
    cost: 10,
    desc: 'Heal to 100% HP & +15 temp Max HP next fight, but Turn 1 draws -1 card.',
    badgeTone: 'gold',
  },
  {
    id: 'chalk_foam_roll',
    name: 'Chalk Up & Foam Roll',
    shortName: 'Chalk & Roll',
    hudLabel: 'Chalk Up',
    icon: '🏋️',
    cost: 0,
    desc: 'Clear all Scars, heal +20 HP & 1st Street Prop/Signature breaks +1 Poise.',
    badgeTone: 'emerald',
  },
];

export function getPreFightRitual(ritualId) {
  if (!ritualId) return null;
  return PRE_FIGHT_RITUALS.find((r) => r.id === ritualId) || null;
}

export function getGymUpgradeCost(bloodline, upgradeId) {
  const spec = GYM_UPGRADES.find((u) => u.id === upgradeId);
  const lvl = bloodline.gymUpgrades?.[upgradeId] || 0;
  return spec.baseCost + lvl * 25;
}

export function getHeroMaxHp(hero, bloodline = null) {
  const base = hero.baseHp || 60;
  const gymBonus = (bloodline?.gymUpgrades?.ironJaw || 0) * 5;
  const penalty = hero.traits.includes('main_character') ? 10 : 0;
  return Math.max(30, base + gymBonus - penalty);
}

export function hasTrait(hero, traitId) {
  return Boolean(hero && Array.isArray(hero.traits) && hero.traits.includes(traitId));
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function hydrateHeroFields(hero, bloodline = null) {
  if (typeof hero.name === 'string' && hero.name.includes('McBrawl')) {
    hero.name = hero.name.replace(/McBrawl/g, FAMILY_NAME);
  }
  if (hero.classId === 'alley_pugilist') {
    const migrated = hero.gender === 'female' ? BRAWLER_CLASSES[1] : BRAWLER_CLASSES[0];
    hero.classId = migrated.id;
    hero.className = migrated.name;
  }
  hero.portrait = getHeirPortrait(hero);
  const maxHp = getHeroMaxHp(hero, bloodline);
  hero.maxHp = maxHp;
  if (typeof hero.currentHp !== 'number' || hero.currentHp <= 0) {
    hero.currentHp = maxHp;
  } else {
    hero.currentHp = Math.min(hero.currentHp, maxHp);
  }
  hero.scars = Number(hero.scars || 0);
  hero.tonicActive = Boolean(hero.tonicActive);
  hero.activeRitual = getPreFightRitual(hero.activeRitual) ? hero.activeRitual : null;
  hero.scrollCards = Array.isArray(hero.scrollCards) ? hero.scrollCards : [];
  hero.rareCards = Array.isArray(hero.rareCards) ? hero.rareCards : [];
  hero.cardUpgrades = hero.cardUpgrades && typeof hero.cardUpgrades === 'object'
    ? hero.cardUpgrades
    : { jabBonus: 0, coneBonus: 0 };

  if (!Array.isArray(hero.deck) || hero.deck.length === 0) {
    hero.deck = buildStarterDeckForClass(hero.classId);
  } else {
    // Sanitize saved deck entries to ensure every ID exists in CARD_DEFINITIONS
    const sanitized = hero.deck
      .map((entry) => {
        const id = typeof entry === 'string' ? entry : entry?.id;
        if (!id || !CARD_DEFINITIONS[id]) return null;
        return { id, upgraded: Boolean(entry?.upgraded) };
      })
      .filter(Boolean);
    hero.deck = sanitized.length > 0 ? sanitized : buildStarterDeckForClass(hero.classId);
  }

  return hero;
}

export function generateHeirCandidates(generation, varekKilledPrevGen = false, bloodline = null) {
  const pool = [...ALL_TRAIT_IDS].sort(() => Math.random() - 0.5);

  if (varekKilledPrevGen) {
    const slIdx = pool.indexOf('sore_loser');
    if (slIdx > 2) {
      [pool[0], pool[slIdx]] = [pool[slIdx], pool[0]];
    }
  }

  // Pick 3 distinct illustrated 80s Heir classes (guaranteed mix of male & female portraits)
  const maleClasses = BRAWLER_CLASSES.filter((c) => c.gender === 'male').sort(() => Math.random() - 0.5);
  const femaleClasses = BRAWLER_CLASSES.filter((c) => c.gender === 'female').sort(() => Math.random() - 0.5);
  const pickedClasses = Math.random() < 0.5
    ? [maleClasses[0], femaleClasses[0], maleClasses[1]]
    : [femaleClasses[0], maleClasses[0], femaleClasses[1]];

  const shuffledTops = ['fishnet', 'stringer', 'cutoff', 'leotard'].sort(() => Math.random() - 0.5);
  const shuffledAccents = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);

  const usedNames = new Set();
  const candidates = [];
  let cursor = 0;

  for (let i = 0; i < 3; i += 1) {
    const brawlerClass = pickedClasses[i];
    const gender = brawlerClass.gender;
    const namePool = gender === 'female' ? FEMALE_NAMES : MALE_NAMES;
    let first = pickRandom(namePool);
    while (usedNames.has(first)) {
      first = pickRandom(namePool);
    }
    usedNames.add(first);

    const traitCount = i === 0 ? 1 : 2;
    const traits = [];
    for (let t = 0; t < traitCount; t += 1) {
      traits.push(pool[cursor % pool.length]);
      cursor += 1;
    }

    const hero = hydrateHeroFields(
      {
        id: `hero_g${generation}_${Date.now()}_${i}`,
        name: `${first} ${FAMILY_NAME}`,
        gender,
        portrait: brawlerClass.portrait,
        look: rollBrawlerLook(gender, {
          topStyle: shuffledTops[i],
          accentIndex: shuffledAccents[i],
          headgear: i % 2 === 0 ? 'sweatband' : 'bandana',
        }),
        generation,
        classId: brawlerClass.id,
        className: brawlerClass.name,
        baseHp: brawlerClass.baseHp,
        traits,
        wins: 0,
      },
      bloodline
    );
    candidates.push(hero);
  }

  return candidates;
}

function createInitialBloodline() {
  const starterTrait = pickRandom(ALL_TRAIT_IDS);
  const starterClass = Math.random() < 0.5 ? BRAWLER_CLASSES[0] : BRAWLER_CLASSES[1];
  const gender = starterClass.gender;
  const first = gender === 'female' ? 'Freja' : 'Dirk';
  const bloodline = {
    generation: 1,
    gold: 25,
    gymUpgrades: { ironJaw: 0, heavyBag: 0, wristTape: 0 },
    redactedDossierActive: false,
    redactedDossiersClaimed: 0,
    currentHero: null,
    nemesis: {
      varekKilledPrevGen: false,
      lastSlainName: null,
      lastSlainGen: null,
    },
    heirlooms: [],
    fallen: [],
  };
  bloodline.currentHero = hydrateHeroFields(
    {
      id: `hero_g1_${Date.now()}`,
      name: `${first} ${FAMILY_NAME}`,
      gender,
      portrait: starterClass.portrait,
      look: rollBrawlerLook(gender),
      generation: 1,
      classId: starterClass.id,
      className: starterClass.name,
      baseHp: starterClass.baseHp,
      traits: [starterTrait],
      wins: 0,
    },
    bloodline
  );
  return bloodline;
}

export function loadBloodline() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialBloodline();
      saveBloodline(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.currentHero || !Array.isArray(parsed.currentHero.traits)) {
      const fresh = createInitialBloodline();
      saveBloodline(fresh);
      return fresh;
    }
    parsed.gymUpgrades = {
      ironJaw: Number(parsed.gymUpgrades?.ironJaw || 0),
      heavyBag: Number(parsed.gymUpgrades?.heavyBag || 0),
      wristTape: Number(parsed.gymUpgrades?.wristTape || 0),
    };
    parsed.redactedDossierActive = Boolean(parsed.redactedDossierActive);
    parsed.redactedDossiersClaimed = Number(parsed.redactedDossiersClaimed || 0);
    parsed.currentHero.traits = parsed.currentHero.traits.filter((id) => Boolean(HEIR_TRAITS[id]));
    if (parsed.currentHero.traits.length === 0) {
      parsed.currentHero.traits = [pickRandom(ALL_TRAIT_IDS)];
    }
    if (!parsed.currentHero.look) {
      const inferredGender = FEMALE_NAMES.some((n) => parsed.currentHero.name.startsWith(n))
        ? 'female'
        : 'male';
      parsed.currentHero.gender = inferredGender;
      parsed.currentHero.look = rollBrawlerLook(inferredGender);
    }
    hydrateHeroFields(parsed.currentHero, parsed);
    saveBloodline(parsed);
    return parsed;
  } catch {
    return createInitialBloodline();
  }
}

export function saveBloodline(bloodline) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bloodline));
  } catch {
    // ignore storage quota errors
  }
}

export function restAtSanctuary(bloodline) {
  const hero = bloodline.currentHero;
  const clearedScars = hero.scars || 0;
  hero.scars = 0;
  hero.maxHp = getHeroMaxHp(hero, bloodline);
  hero.currentHp = hero.maxHp;
  saveBloodline(bloodline);
  return { clearedScars, healedTo: hero.maxHp };
}

export function buyGymUpgrade(bloodline, upgradeId) {
  const spec = GYM_UPGRADES.find((u) => u.id === upgradeId);
  if (!spec) return { ok: false, reason: 'Unknown upgrade.' };
  const lvl = bloodline.gymUpgrades[upgradeId] || 0;
  if (lvl >= spec.maxLevel) return { ok: false, reason: 'Already maxed!' };
  const cost = getGymUpgradeCost(bloodline, upgradeId);
  if (bloodline.gold < cost) return { ok: false, reason: `Need ${cost}G.` };

  bloodline.gold -= cost;
  bloodline.gymUpgrades[upgradeId] = lvl + 1;
  bloodline.currentHero.maxHp = getHeroMaxHp(bloodline.currentHero, bloodline);
  if (upgradeId === 'ironJaw') {
    bloodline.currentHero.currentHp = Math.min(
      bloodline.currentHero.maxHp,
      bloodline.currentHero.currentHp + 5
    );
  }
  saveBloodline(bloodline);
  return { ok: true, newLevel: lvl + 1, cost };
}

export function selectPreFightRitual(bloodline, ritualId) {
  const ritual = getPreFightRitual(ritualId);
  if (!ritual) return { ok: false, reason: 'Unknown ritual.' };

  const hero = bloodline.currentHero;
  if (hero.activeRitual === ritual.id) {
    return { ok: false, reason: `${ritual.name} is already active!` };
  }

  const cost = ritual.cost || 0;
  if (cost > 0 && bloodline.gold < cost) {
    return { ok: false, reason: `Need ${cost}G for ${ritual.name}.` };
  }

  if (cost > 0) {
    bloodline.gold -= cost;
  }

  hero.maxHp = getHeroMaxHp(hero, bloodline);
  let clearedScars = 0;
  let healedAmount = 0;

  if (ritual.id === 'cheat_day') {
    const prevHp = hero.currentHp;
    hero.currentHp = hero.maxHp;
    healedAmount = Math.max(0, hero.currentHp - prevHp);
  } else if (ritual.id === 'chalk_foam_roll') {
    clearedScars = hero.scars || 0;
    hero.scars = 0;
    const prevHp = hero.currentHp;
    hero.currentHp = Math.min(hero.maxHp, prevHp + 20);
    healedAmount = Math.max(0, hero.currentHp - prevHp);
  }

  hero.activeRitual = ritual.id;
  saveBloodline(bloodline);

  return {
    ok: true,
    ritual,
    costPaid: cost,
    clearedScars,
    healedAmount,
  };
}

export function recordStreetAmbushLoss(bloodline) {
  const hero = bloodline.currentHero;
  hero.scars = (hero.scars || 0) + 1;
  // Non-lethal retreat: hero escapes bruised at 30% HP with 1 new Scar card!
  hero.currentHp = Math.max(12, Math.floor(hero.maxHp * 0.3));
  hero.tonicActive = false;
  hero.activeRitual = null;
  hero.scrollCards = [];
  saveBloodline(bloodline);
  return { totalScars: hero.scars };
}

export function recordVictory(bloodline, baseGold = 50, bonusGold = 0) {
  const glassesBonus = hasTrait(bloodline.currentHero, 'forgot_glasses');
  const rawTotal = baseGold + bonusGold;
  const goldEarned = glassesBonus ? Math.round(rawTotal * 1.3) : rawTotal;

  bloodline.gold += goldEarned;
  bloodline.currentHero.wins = (bloodline.currentHero.wins || 0) + 1;
  bloodline.currentHero.tonicActive = false;
  bloodline.currentHero.activeRitual = null;
  bloodline.currentHero.scrollCards = [];
  saveBloodline(bloodline);
  return { goldEarned, glassesBonus };
}

export function recordHeroDeath(bloodline, killerName = 'Colonel Iron Lats, Overlord of Nambour') {
  const hero = bloodline.currentHero;
  const today = new Date().toISOString().slice(0, 10);

  bloodline.fallen.unshift({
    name: hero.name,
    generation: hero.generation,
    className: hero.className,
    traits: [...hero.traits],
    wins: hero.wins || 0,
    slainBy: killerName,
    date: today,
  });
  bloodline.fallen = bloodline.fallen.slice(0, 12);

  bloodline.nemesis = {
    varekKilledPrevGen: true,
    lastSlainName: hero.name,
    lastSlainGen: hero.generation,
  };

  hero.activeRitual = null;
  saveBloodline(bloodline);
}

export function grantRedactedDossierReward(bloodline, bonusGold = 75) {
  const hero = bloodline.currentHero;
  const glassesBonus = hasTrait(hero, 'forgot_glasses');
  const goldEarned = glassesBonus ? Math.round(bonusGold * 1.3) : bonusGold;

  bloodline.gold += goldEarned;
  bloodline.redactedDossierActive = true;
  bloodline.redactedDossiersClaimed = (bloodline.redactedDossiersClaimed || 0) + 1;
  hero.wins = (hero.wins || 0) + 1;
  hero.tonicActive = false;
  hero.activeRitual = null;
  hero.scrollCards = [];
  if (!Array.isArray(hero.rareCards)) hero.rareCards = [];
  if (!hero.rareCards.includes('redacted_dossier_card')) {
    hero.rareCards.push('redacted_dossier_card');
  }
  saveBloodline(bloodline);
  return { goldEarned, glassesBonus, rareCardName: 'Redacted Dossier' };
}

export function getCardUpgradeCost(cardId) {
  const def = CARD_DEFINITIONS[cardId];
  return def?.upgradeCost || 40;
}

export function getCardRecruitCost(cardId) {
  const def = CARD_DEFINITIONS[cardId];
  return def?.recruitCost || 45;
}

export function upgradeHeroDeckCard(bloodline, deckIndex) {
  const hero = bloodline.currentHero;
  if (!hero || !Array.isArray(hero.deck)) return { ok: false, reason: 'No active deck.' };
  const idx = Number(deckIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= hero.deck.length) {
    return { ok: false, reason: 'Invalid card slot.' };
  }
  const entry = hero.deck[idx];
  const def = CARD_DEFINITIONS[entry?.id];
  if (!def) return { ok: false, reason: 'Unknown card.' };
  if (entry.upgraded) return { ok: false, reason: `${def.upgradedName || `${def.name}+`} is already upgraded!` };

  const cost = getCardUpgradeCost(def.id);
  if (bloodline.gold < cost) {
    return { ok: false, reason: `Need ${cost}G to train ${def.name}+.` };
  }

  bloodline.gold -= cost;
  hero.deck[idx] = { id: def.id, upgraded: true };
  saveBloodline(bloodline);
  return {
    ok: true,
    cost,
    cardId: def.id,
    upgradedName: def.upgradedName || `${def.name}+`,
  };
}

export function recruitCardToHeroDeck(bloodline, cardId) {
  const hero = bloodline.currentHero;
  if (!hero || !Array.isArray(hero.deck)) return { ok: false, reason: 'No active deck.' };
  const def = CARD_DEFINITIONS[cardId];
  if (!def) return { ok: false, reason: 'Unknown technique.' };
  if (hero.deck.length >= 16) {
    return { ok: false, reason: 'Deck is at max 16 cards — keep it lean!' };
  }
  const cost = getCardRecruitCost(cardId);
  if (bloodline.gold < cost) {
    return { ok: false, reason: `Need ${cost}G to learn ${def.name}.` };
  }

  bloodline.gold -= cost;
  hero.deck.push({ id: def.id, upgraded: false });
  saveBloodline(bloodline);
  return { ok: true, cost, cardName: def.name };
}

export function crownHeir(bloodline, chosenHeir) {
  bloodline.generation = chosenHeir.generation;
  bloodline.currentHero = hydrateHeroFields(
    { ...chosenHeir, deck: buildStarterDeckForClass(chosenHeir.classId) },
    bloodline
  );
  bloodline.currentHero.currentHp = bloodline.currentHero.maxHp;
  bloodline.currentHero.scars = 0;
  bloodline.currentHero.tonicActive = false;
  bloodline.currentHero.activeRitual = null;
  bloodline.currentHero.scrollCards = [];
  bloodline.currentHero.rareCards = [];
  saveBloodline(bloodline);
  return bloodline;
}

export function addStolenGold(bloodline, amount) {
  bloodline.gold += amount;
  saveBloodline(bloodline);
  return bloodline.gold;
}
