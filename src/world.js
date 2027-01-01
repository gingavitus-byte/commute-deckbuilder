// Phase 3 World Engine: Arrival-First GPS, ~150m Cell Cooldowns, Weekly Escalation,
// Nemesis Memory, Home Sanctuary, and Regional Trophy Cosmetics (Provenance Wardrobe)

import {
  ARENA_BACKDROPS,
  buildOverlordConfig,
  getArenaForTier,
  getOverlordIdentity,
  pickMerchant,
  pickStreetMisfit,
} from './enemies.js';

const WORLD_STORAGE_KEY = 'commute_deckbuilder_world_v3';
export const CELL_COOLDOWN_MS = 4 * 60 * 60 * 1000; // 4 hours per ~150m cell

export const GPS_PRESETS = {
  nambour: {
    id: 'nambour',
    lat: -26.6271,
    lon: 152.9592,
    street: 'Currie St',
    suburb: 'Nambour',
    region: 'Queensland, AU',
  },
  shinjuku: {
    id: 'shinjuku',
    lat: 35.6938,
    lon: 139.7034,
    street: 'Kabukicho Alley',
    suburb: 'Shinjuku',
    region: 'Tokyo, JP',
  },
  istanbul: {
    id: 'istanbul',
    lat: 41.0256,
    lon: 28.9742,
    street: 'Galata Steps',
    suburb: 'Istanbul',
    region: 'Bosphorus, TR',
  },
};

const RANDOM_SUBURBS = [
  { lat: -32.0569, lon: 115.7439, street: 'High St', suburb: 'Fremantle', region: 'Coastal WA' },
  { lat: -37.8005, lon: 144.9786, street: 'Brunswick St', suburb: 'Fitzroy', region: 'Inner Valley' },
  { lat: 50.8225, lon: -0.1372, street: 'The Lanes', suburb: 'Brighton', region: 'South Coast' },
  { lat: -27.4698, lon: 153.0251, street: 'Boundary St', suburb: 'West End', region: 'River Bend' },
  { lat: 51.4613, lon: -0.1156, street: 'Electric Ave', suburb: 'Brixton', region: 'South London' },
  { lat: -28.0023, lon: 153.4145, street: 'Cavill Ave', suburb: 'Surfers Paradise', region: 'Gold Coast' },
];

// Curated Global Hub Cosmetics + Procedural Biome Fallback
const CURATED_COSMETICS = {
  shinjuku: {
    visualKey: 'neon_oni_mask',
    name: 'Neon Oni Mask',
    slot: 'face',
    slotLabel: 'Face / Mask',
    blurb: 'Glowing cyber-oni mask worn over the brawler’s face & headband.',
  },
  istanbul: {
    visualKey: 'bosphorus_corsair_coat',
    name: 'Bosphorus Corsair Coat',
    slot: 'coat',
    slotLabel: 'Coat / Cape',
    blurb: 'Ornate gold-trimmed crimson coat draped over their gym tank.',
  },
  nambour: {
    visualKey: 'hinterland_shades_hat',
    name: 'Hinterland Sun-Shades & Cane Hat',
    slot: 'head',
    slotLabel: 'Head / Shades',
    blurb: 'Retro 80s neon wraparound shades & wide-brim bush cane hat.',
  },
};

const BIOME_FALLBACK_COSMETICS = [
  {
    visualKey: 'coastal_storm_cape',
    nameTemplate: (suburb) => `${suburb} Storm-Cape`,
    slot: 'coat',
    slotLabel: 'Coat / Cape',
    blurb: 'Billowing coastal storm-cape trimmed in electric cyan.',
  },
  {
    visualKey: 'suburban_king_sweatband',
    nameTemplate: (suburb) => `${suburb} King's Sweatband`,
    slot: 'head',
    slotLabel: 'Head Crown',
    blurb: 'Jeweled antique-gold crown sweatband of the local streets.',
  },
  {
    visualKey: 'valley_brawler_belt',
    nameTemplate: (suburb) => `${suburb} Brawler's Belt`,
    slot: 'belt',
    slotLabel: 'Lifting Belt',
    blurb: 'Gleaming championship gold weightlifting belt.',
  },
];

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

export function normalizeSuburbKey(suburbName) {
  return String(suburbName || 'nambour').trim().toLowerCase();
}

// Quantize lat/lon into ~150m grid cells (~0.00135 deg)
export function hashCoordsToCell(lat, lon) {
  const step = 0.00135;
  const gx = Math.floor(lat / step);
  const gy = Math.floor(lon / step);
  return `cell_${gx}_${gy}`;
}

// Monday 00:00 local time weekly key
export function getLocalWeekKey(date = new Date(), wipeEpoch = 0) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  // Convert Sunday(0)..Saturday(6) to Monday(0)..Sunday(6)
  const daySinceMon = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - daySinceMon);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return wipeEpoch > 0 ? `${y}-${m}-${day}-wipe${wipeEpoch}` : `${y}-${m}-${day}`;
}

export function getNextMondayResetLabel(now = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daySinceMon = (next.getDay() + 6) % 7;
  const daysUntilMon = daySinceMon === 0 ? 7 : 7 - daySinceMon;
  next.setDate(next.getDate() + daysUntilMon);
  const diffMs = Math.max(0, next.getTime() - now.getTime());
  const days = Math.floor(diffMs / (24 * 3600 * 1000));
  const hours = Math.floor((diffMs % (24 * 3600 * 1000)) / (3600 * 1000));
  return `${days}d ${hours}h (Mon 00:00)`;
}

export function formatMonthYear(date = new Date()) {
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function createInitialWorld() {
  const loc = {
    ...GPS_PRESETS.nambour,
    cellId: hashCoordsToCell(GPS_PRESETS.nambour.lat, GPS_PRESETS.nambour.lon),
    source: 'default',
  };
  return {
    wipeEpoch: 0,
    location: loc,
    homeCellId: null,
    homeLabel: null,
    cellCooldowns: {},
    territories: {
      nambour: {
        name: 'Nambour',
        intel: 0,
        unlockedTier: 1,
        selectedTier: 1,
        bestTierCleared: 0,
        securedWeekKey: null,
        clears: 0,
      },
    },
    nemesisLog: [],
    wardrobe: [], // Permanent Family Heirloom Regional Cosmetics
    equippedSlots: {}, // { face, head, coat, belt } -> cosmeticId
    activeEncounter: null,
  };
}

export function loadWorld() {
  try {
    const raw = localStorage.getItem(WORLD_STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialWorld();
      saveWorld(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.location || !parsed.territories) {
      const fresh = createInitialWorld();
      saveWorld(fresh);
      return fresh;
    }
    parsed.nemesisLog = Array.isArray(parsed.nemesisLog) ? parsed.nemesisLog : [];
    parsed.wardrobe = Array.isArray(parsed.wardrobe) ? parsed.wardrobe : [];
    parsed.equippedSlots = parsed.equippedSlots && typeof parsed.equippedSlots === 'object'
      ? parsed.equippedSlots
      : {};
    parsed.cellCooldowns = parsed.cellCooldowns || {};
    parsed.wipeEpoch = Number(parsed.wipeEpoch || 0);
    return parsed;
  } catch {
    return createInitialWorld();
  }
}

export function saveWorld(world) {
  try {
    localStorage.setItem(WORLD_STORAGE_KEY, JSON.stringify(world));
  } catch {
    // ignore storage quota errors
  }
}

export function ensureTerritory(world, suburbName) {
  const key = normalizeSuburbKey(suburbName);
  if (!world.territories[key]) {
    world.territories[key] = {
      name: suburbName,
      intel: 0,
      unlockedTier: 1,
      selectedTier: 1,
      bestTierCleared: 0,
      securedWeekKey: null,
      clears: 0,
    };
  }
  return world.territories[key];
}

export function getCurrentWeekKey(world) {
  return getLocalWeekKey(new Date(), world.wipeEpoch || 0);
}

export function isSuburbSecured(world, suburbName) {
  const terr = ensureTerritory(world, suburbName);
  return Boolean(terr.securedWeekKey && terr.securedWeekKey === getCurrentWeekKey(world));
}

export function getActiveNemesis(world, suburbName) {
  const key = normalizeSuburbKey(suburbName);
  return world.nemesisLog.find((n) => n.suburbKey === key && n.active) || null;
}

export function getEquippedVisualKeys(world) {
  const equippedIds = Object.values(world.equippedSlots || {}).filter(Boolean);
  return equippedIds
    .map((id) => world.wardrobe.find((c) => c.id === id)?.visualKey)
    .filter(Boolean);
}

export function toggleCosmeticEquip(world, cosmeticId) {
  const item = world.wardrobe.find((c) => c.id === cosmeticId);
  if (!item) return false;
  const currentInSlot = world.equippedSlots[item.slot];
  if (currentInSlot === cosmeticId) {
    delete world.equippedSlots[item.slot];
  } else {
    world.equippedSlots[item.slot] = cosmeticId;
  }
  saveWorld(world);
  return world.equippedSlots[item.slot] === cosmeticId;
}

export function getRegionalCosmeticSpec(suburbName) {
  const key = normalizeSuburbKey(suburbName);
  if (CURATED_COSMETICS[key]) {
    return {
      ...CURATED_COSMETICS[key],
      suburb: suburbName,
      suburbKey: key,
    };
  }
  const idx = hashStr(key) % BIOME_FALLBACK_COSMETICS.length;
  const tpl = BIOME_FALLBACK_COSMETICS[idx];
  return {
    visualKey: tpl.visualKey,
    name: tpl.nameTemplate(suburbName),
    slot: tpl.slot,
    slotLabel: tpl.slotLabel,
    blurb: tpl.blurb,
    suburb: suburbName,
    suburbKey: key,
  };
}

export function grantRegionalCosmetic(world, suburbName, bossName, generation) {
  const spec = getRegionalCosmeticSpec(suburbName);
  const existing = world.wardrobe.find((c) => c.suburbKey === spec.suburbKey);
  if (existing) {
    return { item: existing, isNew: false };
  }

  const monthYear = formatMonthYear(new Date());
  const cleanBoss = bossName.replace(/,\s*Overlord of.*$/i, '').trim();
  const provenanceStamp = `Claimed from ${cleanBoss}, Overlord of ${suburbName} — Gen ${generation} (${monthYear})`;

  const item = {
    id: `cosmetic_${spec.suburbKey}_${Date.now()}`,
    suburbKey: spec.suburbKey,
    suburb: suburbName,
    visualKey: spec.visualKey,
    name: spec.name,
    slot: spec.slot,
    slotLabel: spec.slotLabel,
    blurb: spec.blurb,
    bossName: cleanBoss,
    generation,
    monthYear,
    provenanceStamp,
  };

  world.wardrobe.unshift(item);
  // Auto-equip newly won trophy cosmetic if that slot is open so player sees it immediately!
  if (!world.equippedSlots[item.slot]) {
    world.equippedSlots[item.slot] = item.id;
  }
  saveWorld(world);
  return { item, isNew: true };
}

export function recordNemesisKill(world, suburbName, bossConfig, fallenHero) {
  const key = normalizeSuburbKey(suburbName);
  const existing = world.nemesisLog.find((n) => n.suburbKey === key && n.active);
  const today = new Date().toISOString().slice(0, 10);

  if (existing) {
    existing.kills += 1;
    existing.lastSlainName = fallenHero.name;
    existing.lastSlainGen = fallenHero.generation;
    existing.slainHeirs.unshift({ name: fallenHero.name, generation: fallenHero.generation, date: today });
    existing.updatedAt = today;
  } else {
    world.nemesisLog.unshift({
      id: `nem_${key}_${Date.now()}`,
      suburbKey: key,
      suburb: suburbName,
      bossBaseName: bossConfig.baseName || bossConfig.shortName,
      bossTitle: `${bossConfig.baseName || bossConfig.shortName} the Kingslayer`,
      tier: bossConfig.tier || 1,
      active: true,
      kills: 1,
      lastSlainName: fallenHero.name,
      lastSlainGen: fallenHero.generation,
      slainHeirs: [{ name: fallenHero.name, generation: fallenHero.generation, date: today }],
      avengedBy: null,
      updatedAt: today,
    });
  }
  world.nemesisLog = world.nemesisLog.slice(0, 16);
  saveWorld(world);
}

export function resolveOverlordVictoryInWorld(world, suburbName, bossConfig, hero) {
  const terr = ensureTerritory(world, suburbName);
  const tier = bossConfig.tier || terr.selectedTier || 1;
  const weekKey = getCurrentWeekKey(world);

  terr.clears += 1;
  terr.intel = 0; // Consumed to fight Overlord
  terr.securedWeekKey = weekKey;
  terr.bestTierCleared = Math.max(terr.bestTierCleared || 0, tier);
  if (tier >= terr.unlockedTier && terr.unlockedTier < 4) {
    terr.unlockedTier = tier + 1;
    terr.selectedTier = terr.unlockedTier;
  }

  // Resolve Nemesis Vengeance if this boss was a Kingslayer!
  let vengeanceAvenged = null;
  const nem = getActiveNemesis(world, suburbName);
  if (nem) {
    nem.active = false;
    nem.avengedBy = `${hero.name} (Gen ${hero.generation})`;
    nem.avengedDate = new Date().toISOString().slice(0, 10);
    vengeanceAvenged = nem;
  }

  // Grant Regional Trophy Cosmetic on first defeat!
  const cosmeticResult = grantRegionalCosmetic(
    world,
    suburbName,
    bossConfig.baseName || bossConfig.shortName,
    hero.generation
  );

  saveWorld(world);
  return {
    territory: terr,
    vengeanceAvenged,
    cosmeticResult,
  };
}

export function triggerWeeklyBossWipe(world) {
  world.wipeEpoch = (world.wipeEpoch || 0) + 1;
  // Clear all cell cooldowns & mark secured suburbs open for Rival Faction escalation
  world.cellCooldowns = {};
  Object.values(world.territories).forEach((terr) => {
    if (terr.securedWeekKey) {
      terr.securedWeekKey = null;
      terr.intel = Math.max(terr.intel, 0);
      if (terr.bestTierCleared > 0 && terr.unlockedTier < 4) {
        terr.unlockedTier = Math.min(4, Math.max(terr.unlockedTier, terr.bestTierCleared + 1));
      }
      terr.selectedTier = terr.unlockedTier;
    }
  });
  world.activeEncounter = null;
  saveWorld(world);
  return getCurrentWeekKey(world);
}

export function getCellCooldownRemainingMs(world, cellId) {
  const last = world.cellCooldowns[cellId];
  if (!last) return 0;
  const elapsed = Date.now() - last;
  return Math.max(0, CELL_COOLDOWN_MS - elapsed);
}

export function formatDurationShort(ms) {
  const totalMin = Math.ceil(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function markCellVisited(world, cellId) {
  world.cellCooldowns[cellId] = Date.now();
  saveWorld(world);
}

export function getEquippedCosmeticItems(world) {
  if (!world || !world.equippedSlots || !Array.isArray(world.wardrobe)) return [];
  const ids = Object.values(world.equippedSlots).filter(Boolean);
  return ids
    .map((id) => world.wardrobe.find((item) => item.id === id))
    .filter(Boolean);
}

export function rollArrivalEncounter(world, forceFresh = false, forceType = null) {
  const loc = world.location;
  const cellId = loc.cellId;
  const terr = ensureTerritory(world, loc.suburb);

  if (world.homeCellId && world.homeCellId === cellId && !forceFresh && !forceType) {
    world.activeEncounter = {
      type: 'sanctuary',
      cellId,
      resolved: false,
    };
    saveWorld(world);
    return world.activeEncounter;
  }

  const remainingMs = forceFresh || forceType ? 0 : getCellCooldownRemainingMs(world, cellId);
  if (remainingMs > 0) {
    world.activeEncounter = {
      type: 'cooldown',
      cellId,
      remainingMs,
      resolved: true,
    };
    saveWorld(world);
    return world.activeEncounter;
  }

  // Arrival Encounter Weights:
  // 5% Rare Spawn (Commissioner Julian "The Fixer" Sterling + 1d3 Guards)
  // 52% Street Ambush (Tier 1 Mobs / Tier 2 Lieutenants in T2+ suburbs)
  // 23% Traveling Merchant (5 illustrated merchants on Corner Store backdrop)
  // 20% Roadside Gym Stash / Shrine
  const roll = Math.random();
  let encounter;
  if (forceType === 'rare_fixer' || (!forceType && roll < 0.05)) {
    const guardCount = 1 + Math.floor(Math.random() * 3); // 1d3 Syndicate Guards
    encounter = {
      type: 'rare_fixer',
      cellId,
      enemyId: 'commissioner_sterling',
      guardCount,
      arena: ARENA_BACKDROPS.rare,
      resolved: false,
    };
  } else if (forceType === 'ambush' || (!forceType && roll < 0.57)) {
    const seed = `${cellId}:${Date.now()}:${Math.random()}`;
    const misfit = pickStreetMisfit(seed, terr.unlockedTier || 1);
    encounter = {
      type: 'ambush',
      cellId,
      enemyId: misfit.id,
      enemyName: misfit.name,
      enemySubtitle: misfit.subtitle,
      enemyPortrait: misfit.portrait,
      enemyTier: misfit.enemyTier || 1,
      arena: getArenaForTier(misfit.enemyTier || 1, seed),
      resolved: false,
    };
  } else if (forceType === 'merchant' || (!forceType && roll < 0.80)) {
    const seed = `${cellId}:${Date.now()}:${Math.random()}`;
    const merchant = pickMerchant(seed);
    encounter = {
      type: 'merchant',
      cellId,
      merchantId: merchant.id,
      arena: ARENA_BACKDROPS.merchant,
      boughtHeal: false,
      boughtTonic: false,
      boughtScroll: false,
      resolved: false,
    };
  } else {
    encounter = {
      type: 'shrine',
      cellId,
      resolved: false,
      outcomeText: null,
    };
  }

  world.activeEncounter = encounter;
  saveWorld(world);
  return encounter;
}

export function spoofWorldLocation(world, presetKey) {
  let target;
  if (presetKey === 'random') {
    const pick = RANDOM_SUBURBS[Math.floor(Math.random() * RANDOM_SUBURBS.length)];
    // Slightly jitter lat/lon by ~200m so repeated random spoofs land in fresh cells
    const jitter = () => (Math.random() - 0.5) * 0.005;
    target = { ...pick, lat: pick.lat + jitter(), lon: pick.lon + jitter(), source: 'spoof' };
  } else {
    const base = GPS_PRESETS[presetKey] || GPS_PRESETS.nambour;
    // Slight offset if already in same suburb so spoof feels responsive
    target = { ...base, source: 'spoof' };
  }

  target.cellId = hashCoordsToCell(target.lat, target.lon);
  world.location = target;
  ensureTerritory(world, target.suburb);
  rollArrivalEncounter(world, false);
  saveWorld(world);
  return world;
}

export function getActiveOverlordPreview(world, dossierActive = false) {
  const terr = ensureTerritory(world, world.location.suburb);
  const nem = getActiveNemesis(world, terr.name);
  const weekKey = getCurrentWeekKey(world);
  return buildOverlordConfig(terr.name, weekKey, terr.selectedTier || 1, nem, dossierActive);
}

export function getSuburbOverlordSummary(world, suburbName) {
  const terr = ensureTerritory(world, suburbName);
  const nem = getActiveNemesis(world, terr.name);
  const weekKey = getCurrentWeekKey(world);
  return getOverlordIdentity(terr.name, weekKey, terr.selectedTier || 1, nem);
}

// Browser Geolocation API + OpenStreetMap Nominatim reverse-geocoding (with clean offline/denied fallback)
export async function detectRealLocation(world) {
  if (!navigator.geolocation) {
    return { ok: false, reason: 'Geolocation unavailable — using fallback suburb.' };
  }

  try {
    const pos = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: false,
        timeout: 4200,
        maximumAge: 60000,
      });
    });

    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;
    const cellId = hashCoordsToCell(lat, lon);

    let street = 'Local Street';
    let suburb = world.location.suburb || 'Nambour';
    let region = 'Detected Area';
    let offlineFallback = false;

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      offlineFallback = true;
      street = `Offline Sector ${cellId.replace('cell_', '')}`;
    } else {
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 3500);
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`;
        const res = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        window.clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          const addr = data.address || {};
          street = addr.road || addr.pedestrian || addr.footway || addr.neighbourhood || 'Local Street';
          suburb = addr.suburb || addr.town || addr.village || addr.city_district || addr.city || suburb;
          region = addr.state || addr.country || region;
        } else {
          offlineFallback = true;
          street = `Offline Sector ${cellId.replace('cell_', '')}`;
        }
      } catch {
        // Nominatim unreachable (commute tunnel / offline) — keep quantized GPS cell cleanly
        offlineFallback = true;
        street = `Offline Sector ${cellId.replace('cell_', '')}`;
      }
    }

    world.location = {
      lat,
      lon,
      street,
      suburb,
      region,
      cellId,
      source: offlineFallback ? 'gps-offline' : 'gps',
    };
    ensureTerritory(world, suburb);
    rollArrivalEncounter(world, false);
    saveWorld(world);
    return { ok: true, offlineFallback, location: world.location };
  } catch {
    return {
      ok: false,
      reason: navigator.onLine === false
        ? 'Offline commute mode — using local suburb cache (spoof via DEV).'
        : 'GPS denied/unavailable — using local suburb fallback (spoof via DEV).',
    };
  }
}
