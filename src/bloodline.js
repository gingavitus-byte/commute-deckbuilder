// Phase 2: Generational Bloodlines, 10 Chaotic Rogue Legacy Traits, 80s Bodybuilding Looks & Nemesis Memory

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

export const BRAWLER_CLASSES = [
  { id: 'alley_pugilist', name: 'Alley Pugilist', baseHp: 60, note: 'Taped fists & iron chin.' },
  { id: 'pub_bouncer', name: 'Pub Bouncer', baseHp: 64, note: 'Tosses riff-raff & folding chairs.' },
  { id: 'street_scrapper', name: 'Street Scrapper', baseHp: 58, note: 'Dirty tricks & fast feet.' },
];

const MALE_NAMES = [
  'Dirk', 'Sledge', 'Butch', 'Kip', 'Rocky', 'Bazza',
  'Dazza', 'Bruce', 'Vinnie', 'Tank', 'Chaz', 'Rip', 'Brick',
];

const FEMALE_NAMES = [
  'Barb', 'Tanya', 'Roxanne', 'Brenda', 'Sheila', 'Marge',
  'Roxy', 'Trixie', 'Kylie', 'Shazza', 'Mona', 'Vicki',
];

const FAMILY_NAME = 'McBrawl';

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

export function getHeroMaxHp(hero) {
  const base = hero.baseHp || 60;
  const penalty = hero.traits.includes('main_character') ? 10 : 0;
  return Math.max(30, base - penalty);
}

export function hasTrait(hero, traitId) {
  return Boolean(hero && Array.isArray(hero.traits) && hero.traits.includes(traitId));
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateHeirCandidates(generation, varekKilledPrevGen = false) {
  const pool = [...ALL_TRAIT_IDS].sort(() => Math.random() - 0.5);

  if (varekKilledPrevGen) {
    const slIdx = pool.indexOf('sore_loser');
    if (slIdx > 2) {
      [pool[0], pool[slIdx]] = [pool[slIdx], pool[0]];
    }
  }

  // Always mix both male and female 80s bodybuilding brawlers with 3 distinct tops & neon accents
  const genders = Math.random() < 0.5
    ? ['male', 'female', 'male']
    : ['female', 'male', 'female'];
  const shuffledTops = ['fishnet', 'stringer', 'cutoff', 'leotard'].sort(() => Math.random() - 0.5);
  const shuffledAccents = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);

  const usedNames = new Set();
  const candidates = [];
  let cursor = 0;

  for (let i = 0; i < 3; i += 1) {
    const gender = genders[i];
    const namePool = gender === 'female' ? FEMALE_NAMES : MALE_NAMES;
    let first = pickRandom(namePool);
    while (usedNames.has(first)) {
      first = pickRandom(namePool);
    }
    usedNames.add(first);

    const brawlerClass = BRAWLER_CLASSES[i % BRAWLER_CLASSES.length];
    const traitCount = i === 0 ? 1 : 2;
    const traits = [];
    for (let t = 0; t < traitCount; t += 1) {
      traits.push(pool[cursor % pool.length]);
      cursor += 1;
    }

    const hero = {
      id: `hero_g${generation}_${Date.now()}_${i}`,
      name: `${first} ${FAMILY_NAME}`,
      gender,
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
    };
    hero.maxHp = getHeroMaxHp(hero);
    candidates.push(hero);
  }

  return candidates;
}

function createInitialBloodline() {
  const starterTrait = pickRandom(ALL_TRAIT_IDS);
  const gender = Math.random() < 0.5 ? 'male' : 'female';
  const first = gender === 'female' ? 'Roxanne' : 'Dirk';
  const hero = {
    id: `hero_g1_${Date.now()}`,
    name: `${first} ${FAMILY_NAME}`,
    gender,
    look: rollBrawlerLook(gender),
    generation: 1,
    classId: 'alley_pugilist',
    className: 'Alley Pugilist',
    baseHp: 60,
    traits: [starterTrait],
    wins: 0,
  };
  hero.maxHp = getHeroMaxHp(hero);

  return {
    generation: 1,
    gold: 0,
    currentHero: hero,
    nemesis: {
      varekKilledPrevGen: false,
      lastSlainName: null,
      lastSlainGen: null,
    },
    heirlooms: [],
    fallen: [],
  };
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
      saveBloodline(parsed);
    }
    parsed.currentHero.maxHp = getHeroMaxHp(parsed.currentHero);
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

export function recordVictory(bloodline, locationName = 'Nambour') {
  const baseGold = 50;
  const glassesBonus = hasTrait(bloodline.currentHero, 'forgot_glasses');
  const goldEarned = glassesBonus ? Math.round(baseGold * 1.3) : baseGold;

  bloodline.gold += goldEarned;
  bloodline.currentHero.wins = (bloodline.currentHero.wins || 0) + 1;
  bloodline.nemesis.varekKilledPrevGen = false;

  // Stamp a Regional Family Heirloom cosmetic (survives death!)
  const heirloomId = `nambour_mustache_gen_${bloodline.generation}`;
  let newHeirloom = null;
  if (!bloodline.heirlooms.some((h) => h.id === heirloomId)) {
    const today = new Date().toISOString().slice(0, 10);
    newHeirloom = {
      id: heirloomId,
      name: 'Varek’s Bronze Mustache Comb',
      location: locationName,
      date: today,
      generation: bloodline.generation,
      heroName: bloodline.currentHero.name,
    };
    bloodline.heirlooms.unshift(newHeirloom);
  }

  saveBloodline(bloodline);
  return { goldEarned, glassesBonus, newHeirloom };
}

export function recordHeroDeath(bloodline, killerName = 'Varek, Overlord of Nambour') {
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

  saveBloodline(bloodline);
}

export function crownHeir(bloodline, chosenHeir) {
  bloodline.generation = chosenHeir.generation;
  bloodline.currentHero = {
    ...chosenHeir,
    maxHp: getHeroMaxHp(chosenHeir),
  };
  saveBloodline(bloodline);
  return bloodline;
}

export function addStolenGold(bloodline, amount) {
  bloodline.gold += amount;
  saveBloodline(bloodline);
  return bloodline.gold;
}
