// Flex of the Bloodline — 3-Energy Setup-and-Payoff Combat Engine
// Supports Off-Balance, Weak (-25%), Muzzled, Pump, Exhaust, Poise Break, Multi-Wave Queue,
// 10 Chaotic Heir Traits, Pre-Fight Rituals & Live Dynamic Damage Previews

import {
  DRAMA_QUEEN_LINES,
  getHeroMaxHp,
  hasTrait,
  MAIN_CHARACTER_LINES,
} from './bloodline.js';
import {
  computeAttackDamage,
  createCardInstance,
  createDeckFromHero,
  getCardBaseCost,
  getCardDisplayName,
  shuffle,
} from './cards.js';
import { buildOverlordConfig } from './enemies.js';

export const HAND_DRAW_COUNT = 4;
export const PLAYER_MAX_ENERGY = 3;

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function getHeroAttackBonus(state) {
  let bonus = (state.gymHeavyBag || 0) + (state.tonicActive ? 2 : 0);
  if (hasTrait(state.hero, 'no_indoor_voice')) bonus += 2;
  if (hasTrait(state.hero, 'bad_knees')) bonus += 3;
  if (state.soreLoserActive) bonus += 4;
  if (state.activeRitual === 'chicken_broccoli') bonus += 3;
  if (state.activeRitual === 'triple_scoop' && state.turn <= 2) bonus += 4;
  return bonus;
}

export function getTurn1PoiseBonus(state) {
  return state.soreLoserActive && state.turn === 1 ? 1 : 0;
}

export function getEffectiveCardCost(state, cardOrDef, upgradedArg = false) {
  const isInstance = Boolean(cardOrDef && cardOrDef.def);
  const def = isInstance ? cardOrDef.def : cardOrDef;
  const upgraded = isInstance ? Boolean(cardOrDef.upgraded) : Boolean(upgradedArg);
  if (!def || def.unplayable) return null;

  let cost = getCardBaseCost(def, upgraded);
  if (
    hasTrait(state.hero, 'two_left_feet') &&
    state.turn === 1 &&
    def.id === 'bob_and_weave'
  ) {
    cost = 0;
  }
  if (def.type === 'attack' && (state.player?.nextAttackDiscount || 0) > 0) {
    cost = Math.max(0, cost - state.player.nextAttackDiscount);
  }
  return cost;
}

export function formatCardTitle(state, rawNameOrCard, upgradedArg = false) {
  const isInstance = Boolean(rawNameOrCard && typeof rawNameOrCard === 'object' && rawNameOrCard.def);
  const baseName = isInstance
    ? getCardDisplayName(rawNameOrCard.def, rawNameOrCard.upgraded)
    : (typeof rawNameOrCard === 'string'
      ? (upgradedArg && !rawNameOrCard.endsWith('+') ? `${rawNameOrCard}+` : rawNameOrCard)
      : 'Card');

  if (hasTrait(state.hero, 'no_indoor_voice')) {
    return `${baseName.toUpperCase()}!!`;
  }
  return baseName;
}

function buildActiveEnemyState(cfg, hero) {
  const enemyMaxPoise = cfg.poise + (hasTrait(hero, 'no_indoor_voice') ? 1 : 0);
  const enrageThreshold = cfg.hasEnrage ? Math.floor(cfg.hp / 2) : 0;

  return {
    id: cfg.id,
    name: cfg.name,
    shortName: cfg.shortName,
    subtitle: cfg.subtitle,
    portrait: cfg.portrait ?? null,
    softMissingArt: Boolean(cfg.softMissingArt),
    isOverlord: Boolean(cfg.isOverlord),
    isKingslayer: Boolean(cfg.isKingslayer),
    isBodyguard: Boolean(cfg.isBodyguard),
    waveLabel: cfg.waveLabel || null,
    nemesisTaunt: cfg.nemesisTaunt || null,
    hp: cfg.hp,
    maxHp: cfg.hp,
    block: cfg.startBlock || 0,
    strength: cfg.startStrength || 0,
    poise: enemyMaxPoise,
    maxPoise: enemyMaxPoise,
    hasEnrage: Boolean(cfg.hasEnrage),
    enrageThreshold,
    enrageStrength: cfg.enrageStrength || 3,
    enrageBlock: cfg.enrageBlock || 0,
    attackBlockGain: cfg.attackBlockGain || 0,
    poisonBurn: cfg.poisonBurn || 0,
    stunName: cfg.stunName || 'Cape Tangled!',
    stunDetail: cfg.stunDetail || 'Takes 1.5× damage this turn.',
    intents: cfg.intents,
    broken: false,
    brokenDuringEnemyTurn: false,
    enraged: false,
    offBalance: 0, // Vulnerable (+50% dmg taken from Attacks)
    weak: 0, // Deals 25% less Attack dmg
    muzzled: 0, // Halves/suppresses next non-attack buff/setup intent
    blind: false,
    forcedAttack: false, // Set by Slap of Disrespect
    intentCancelled: false,
    cancelledReason: null, // 'distracted'
    intentIndex: 0,
  };
}

export function isEnemyDebuffed(enemy) {
  if (!enemy) return false;
  return Boolean(
    (enemy.offBalance || 0) > 0 ||
    (enemy.weak || 0) > 0 ||
    (enemy.muzzled || 0) > 0 ||
    enemy.blind ||
    enemy.broken
  );
}

export function advanceEnemyWave(state) {
  if (!state || !Array.isArray(state.encounterQueue)) {
    return { advanced: false };
  }
  if (state.waveIndex >= state.encounterQueue.length) {
    return { advanced: false };
  }

  const defeatedShortName = state.enemy?.shortName || 'Enemy';
  state.waveIndex += 1;
  const nextCfg = state.encounterQueue[state.waveIndex - 1];
  state.enemy = buildActiveEnemyState(nextCfg, state.hero);
  state.intentRevealed = Boolean(state.dossierApplied) || !hasTrait(state.hero, 'forgot_glasses');

  const entryLog =
    nextCfg.waveEntryLog || `${nextCfg.shortName || nextCfg.name} enters the ring!`;
  state.statusMessage = `${defeatedShortName} KO'd! ${entryLog}`;

  return {
    advanced: true,
    defeatedShortName,
    waveIndex: state.waveIndex,
    totalWaves: state.encounterQueue.length,
    nextEnemy: state.enemy,
    entryLog,
    callout: nextCfg.waveCallout || null,
  };
}

export function createCombatState(bloodline, enemyOrQueue = null) {
  const hero = bloodline.currentHero;

  let encounterQueue;
  if (Array.isArray(enemyOrQueue) && enemyOrQueue.length > 0) {
    encounterQueue = enemyOrQueue.map((entry) => ({ ...entry }));
  } else if (enemyOrQueue && Array.isArray(enemyOrQueue.encounterQueue) && enemyOrQueue.encounterQueue.length > 0) {
    encounterQueue = enemyOrQueue.encounterQueue.map((entry) => ({ ...entry }));
  } else {
    encounterQueue = [enemyOrQueue ? { ...enemyOrQueue } : buildOverlordConfig('Nambour', 'default', 1, null)];
  }

  const firstCfg = encounterQueue[0];
  const finalCfg = encounterQueue[encounterQueue.length - 1];
  const activeRitual = hero.activeRitual || null;

  const soreLoserActive =
    hasTrait(hero, 'sore_loser') &&
    (Boolean(finalCfg.isKingslayer) || (finalCfg.isOverlord && Boolean(bloodline.nemesis?.varekKilledPrevGen)));

  const extraCards = [];
  if (hasTrait(hero, 'kleptomaniac')) extraCards.push('stolen_milk_crate');
  for (let s = 0; s < (hero.scars || 0); s += 1) {
    extraCards.push('scar');
  }
  if (Array.isArray(hero.scrollCards)) {
    hero.scrollCards.forEach((id) => extraCards.push(id));
  }
  if (Array.isArray(hero.rareCards)) {
    hero.rareCards.forEach((id) => extraCards.push(id));
  }

  const deck = shuffle(createDeckFromHero(hero, extraCards));

  const baseMaxHp = getHeroMaxHp(hero, bloodline);
  const tempMaxHpBonus = activeRitual === 'cheat_day' ? 15 : 0;
  const playerMaxHp = baseMaxHp + tempMaxHpBonus;

  let startHp = Math.min(baseMaxHp, Math.max(1, hero.currentHp || baseMaxHp));
  let ritualStartHpDelta = 0;
  if (activeRitual === 'cheat_day') {
    startHp = playerMaxHp;
    ritualStartHpDelta = 15;
  } else if (activeRitual === 'chicken_broccoli') {
    const prev = startHp;
    startHp = Math.max(1, startHp - 5);
    ritualStartHpDelta = startHp - prev;
  }

  const ritualTurn1Energy =
    activeRitual === 'mixtape' || activeRitual === 'triple_scoop' ? 1 : 0;
  const turn1BonusEnergy =
    (hasTrait(hero, 'main_character') ? 1 : 0) +
    (hasTrait(hero, 'caffeinated') ? 1 : 0) +
    (hero.tonicActive ? 1 : 0) +
    ritualTurn1Energy;

  const turn1DrawCount =
    HAND_DRAW_COUNT +
    (activeRitual === 'mixtape' ? 1 : 0) +
    (activeRitual === 'cheat_day' ? -1 : 0);

  const state = {
    turn: 1,
    phase: 'player', // 'player' | 'enemy' | 'victory' | 'defeat'
    hero,
    encounterQueue,
    waveIndex: 1, // 1-based active wave counter
    enemyConfig: finalCfg,
    arena: firstCfg.arena || finalCfg.arena || './assets/arenas/midnight-mall-carpark.jpg',
    isOverlordFight: Boolean(finalCfg.isOverlord),
    isRareFixerFight: Boolean(finalCfg.isRareFixer),
    dossierApplied: Boolean(finalCfg.dossierApplied),
    gymHeavyBag: bloodline.gymUpgrades?.heavyBag || 0,
    gymWristTape: bloodline.gymUpgrades?.wristTape || 0,
    tonicActive: Boolean(hero.tonicActive),
    activeRitual,
    ritualStartHpDelta,
    chalkPoiseReady: activeRitual === 'chalk_foam_roll',
    preWorkoutCrashed: false,
    jabBonus: hero.cardUpgrades?.jabBonus || 0,
    coneBonus: hero.cardUpgrades?.coneBonus || 0,
    soreLoserActive,
    intentRevealed: Boolean(finalCfg.dossierApplied) || !hasTrait(hero, 'forgot_glasses'),
    turn1StolenGold: hasTrait(hero, 'kleptomaniac') ? 15 : 0,
    player: {
      hp: startHp,
      maxHp: playerMaxHp,
      block: (bloodline.gymUpgrades?.wristTape || 0) * 2,
      energy: PLAYER_MAX_ENERGY + turn1BonusEnergy,
      maxEnergy: PLAYER_MAX_ENERGY,
      nextTurnBonusEnergy: 0,
      pump: 0, // Strength (+flat dmg per Attack hit for rest of combat)
      weak: 0, // -25% Attack dmg dealt
      offBalance: 0, // +50% Attack dmg taken
      nextAttackDiscount: 0, // Set by Bob and Weave (-1 Energy on next Attack this turn)
      cardsPlayedThisTurn: 0, // Powers Trolley Charge (+4 per card played)
      skillsPlayedThisTurn: 0, // Powers Haymaker (no-Skill bonus)
      endTurnSelfDamage: 0, // Set by Pre-Workout (2 self-damage at end of turn)
      riposteStacks: 0,
      trippedFirstHit: false,
    },
    enemy: buildActiveEnemyState(firstCfg, hero),
    drawPile: deck,
    hand: [],
    discardPile: [],
    exhaustPile: [],
    selectedUid: null,
    statusMessage: soreLoserActive
      ? 'SORE LOSER VENGEANCE! +4 attack dmg & +1 extra Poise on Turn 1!'
      : firstCfg.introMsg || `${firstCfg.shortName} squares up! Tap a card to ready.`,
    stats: {
      cardsPlayed: 0,
      poiseBreaks: 0,
      damageDealt: 0,
      damageBlocked: 0,
    },
  };

  drawCards(state, turn1DrawCount);
  return state;
}

export function getCurrentIntent(state) {
  if (state.enemy.broken) {
    return {
      id: 'stunned',
      name: state.enemy.stunName,
      type: 'stunned',
      damage: 0,
      totalDamage: 0,
      block: 0,
      strengthGain: 0,
      addsDazzled: false,
      warning: false,
      tag: 'STUNNED · 1.5× DMG',
      subtag: null,
      detail: state.enemy.stunDetail,
    };
  }

  if (state.enemy.intentCancelled) {
    return {
      id: 'cancelled',
      name: 'Looking Behind!',
      type: 'cancelled',
      damage: 0,
      totalDamage: 0,
      block: 0,
      strengthGain: 0,
      addsDazzled: false,
      warning: false,
      tag: 'ATK NEGATED',
      subtag: 'SKIP TURN',
      detail: 'Turned around looking for nothing!',
    };
  }

  const intents = state.enemy.intents;
  let base = intents[state.enemy.intentIndex % intents.length];

  // Slap of Disrespect forces enemy intent to Attack (Enraged) if currently non-attacking!
  let forcedEnragedAttack = false;
  if (state.enemy.forcedAttack && base.type !== 'attack') {
    const firstAtk = intents.find((it) => it.type === 'attack');
    base = firstAtk
      ? { ...firstAtk, name: `Enraged ${firstAtk.name}`, warning: false }
      : {
          id: 'enraged_swing',
          name: 'Enraged Wild Swing',
          type: 'attack',
          damage: 12,
          block: 0,
          strengthGain: 0,
          addsDazzled: false,
          warning: false,
        };
    forcedEnragedAttack = true;
  }

  let totalDamage = 0;
  let effectiveBlock = base.block || 0;
  let effectiveStrengthGain = base.strengthGain || 0;
  let muzzledApplied = false;

  if (base.type === 'attack') {
    const raw = base.damage + state.enemy.strength;
    let mult = 1;
    if ((state.enemy.weak || 0) > 0) mult *= 0.75; // Weak: -25% Attack damage
    if (state.enemy.blind) mult *= 0.5;
    if ((state.player.offBalance || 0) > 0) mult *= 1.5;
    totalDamage = Math.floor(raw * mult);
  } else if (base.type === 'defend' && (state.enemy.muzzled || 0) > 0) {
    // Muzzled: halves Block and suppresses Strength/setup buff!
    effectiveBlock = Math.floor(effectiveBlock * 0.5);
    effectiveStrengthGain = 0;
    muzzledApplied = true;
  }

  let tag = '';
  let subtag = null;

  if (base.type === 'defend') {
    tag = `+${effectiveBlock} BLK`;
    if (muzzledApplied) {
      subtag = 'MUZZLED ½';
    } else if (effectiveStrengthGain > 0) {
      subtag = `+${effectiveStrengthGain} STR`;
    }
  } else {
    tag = `${totalDamage} DMG`;
    if (forcedEnragedAttack) {
      subtag = 'ENRAGED ATK';
    } else if ((state.enemy.weak || 0) > 0 && state.enemy.blind) {
      subtag = 'WEAK+BLIND';
    } else if (state.enemy.blind) {
      subtag = 'BLIND -50%';
    } else if ((state.enemy.weak || 0) > 0) {
      subtag = 'WEAK -25%';
    } else if (base.warning) {
      subtag = '⚠ DANGER';
    } else if (base.addsDazzled) {
      subtag = '+1 DAZZLED';
    } else if (state.enemy.poisonBurn > 0) {
      subtag = `+${state.enemy.poisonBurn} OIL`;
    } else if (state.enemy.strength > 0) {
      subtag = `BASE ${base.damage} +${state.enemy.strength}`;
    }
  }

  return {
    ...base,
    block: effectiveBlock,
    strengthGain: effectiveStrengthGain,
    muzzledApplied,
    forcedEnragedAttack,
    totalDamage,
    tag,
    subtag,
  };
}

export function getCardContext(state) {
  const intent = getCurrentIntent(state);
  return {
    pump: state.player.pump || 0,
    attackBonus: getHeroAttackBonus(state),
    playerWeak: state.player.weak || 0,
    enemyOffBalance: state.enemy.offBalance || 0,
    enemyWeak: state.enemy.weak || 0,
    enemyMuzzled: state.enemy.muzzled || 0,
    enemyDebuffed: isEnemyDebuffed(state.enemy),
    enemyBroken: state.enemy.broken,
    enemyAttacking: intent.type === 'attack',
    enemyBuffing: intent.type === 'defend',
    cardsPlayedThisTurn: state.player.cardsPlayedThisTurn || 0,
    skillsPlayedThisTurn: state.player.skillsPlayedThisTurn || 0,
    nextAttackDiscount: state.player.nextAttackDiscount || 0,
    turn1PoiseBonus: getTurn1PoiseBonus(state),
    chalkPoiseReady: Boolean(state.chalkPoiseReady),
    jabBonus: state.jabBonus || 0,
    coneBonus: state.coneBonus || 0,
  };
}

export function drawCards(state, count) {
  const drawn = [];
  for (let i = 0; i < count; i += 1) {
    if (state.drawPile.length === 0) {
      if (state.discardPile.length === 0) break;
      state.drawPile = shuffle(state.discardPile);
      state.discardPile = [];
    }
    const card = state.drawPile.pop();
    if (card) {
      state.hand.push(card);
      drawn.push(card);
    }
  }
  return drawn;
}

export function canPlayCard(state, cardInstance) {
  if (state.phase !== 'player') return false;
  if (!cardInstance || cardInstance.def.unplayable) return false;
  const effectiveCost = getEffectiveCardCost(state, cardInstance);
  return state.player.energy >= effectiveCost;
}

function shuffleIntoDiscard(state, cardId, upgraded = false) {
  const card = createCardInstance(cardId, upgraded);
  const idx = Math.floor(Math.random() * (state.discardPile.length + 1));
  state.discardPile.splice(idx, 0, card);
  return card;
}

function shuffleHandInPlace(hand) {
  if (hand.length < 2) return;
  const originalOrder = hand.map((c) => c.uid).join(',');
  for (let attempt = 0; attempt < 5; attempt += 1) {
    for (let i = hand.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [hand[i], hand[j]] = [hand[j], hand[i]];
    }
    if (hand.map((c) => c.uid).join(',') !== originalOrder) break;
  }
}

function checkPhase2Enrage(state) {
  if (!state.enemy.hasEnrage || state.enemy.enraged) return false;
  if (state.enemy.hp <= 0 || state.enemy.hp > state.enemy.enrageThreshold) return false;

  state.enemy.enraged = true;
  state.enemy.strength += state.enemy.enrageStrength;
  if (state.enemy.enrageBlock > 0) {
    state.enemy.block += state.enemy.enrageBlock;
  }
  state.enemy.poise = state.enemy.maxPoise;
  state.enemy.broken = false;
  state.enemy.brokenDuringEnemyTurn = false;
  return true;
}

function applyDamageToEnemy(state, baseDamage, includeAttackBonus = true) {
  const ctx = getCardContext(state);
  const finalDamage = includeAttackBonus
    ? computeAttackDamage(baseDamage, ctx)
    : computeAttackDamage(baseDamage, {
        enemyOffBalance: state.enemy.offBalance || 0,
        enemyBroken: state.enemy.broken,
      });

  const boosted = finalDamage > baseDamage;
  let remaining = finalDamage;
  let blocked = 0;

  if (state.enemy.block > 0) {
    blocked = Math.min(state.enemy.block, remaining);
    state.enemy.block -= blocked;
    remaining -= blocked;
  }

  state.enemy.hp = Math.max(0, state.enemy.hp - remaining);
  state.stats.damageDealt += remaining;

  const triggeredEnrage = checkPhase2Enrage(state);

  return {
    finalDamage,
    hpLost: remaining,
    blocked,
    boosted,
    triggeredEnrage,
  };
}

function applyPoiseBreak(state, basePoise, fromEnemyTurn = false) {
  if (state.enemy.broken || state.enemy.hp <= 0 || basePoise <= 0) {
    return { brokenNow: false, pipsLost: 0 };
  }
  const before = state.enemy.poise;
  state.enemy.poise = Math.max(0, state.enemy.poise - basePoise);
  const pipsLost = before - state.enemy.poise;

  if (state.enemy.poise === 0) {
    state.enemy.broken = true;
    state.enemy.brokenDuringEnemyTurn = fromEnemyTurn;
    state.enemy.intentCancelled = false;
    state.enemy.cancelledReason = null;
    state.stats.poiseBreaks += 1;
    return { brokenNow: true, pipsLost };
  }

  return { brokenNow: false, pipsLost };
}

export function playCard(state, uid) {
  if (state.phase !== 'player') return null;
  const idx = state.hand.findIndex((c) => c.uid === uid);
  if (idx === -1) return null;

  const card = state.hand[idx];
  const def = card.def;
  const upgraded = Boolean(card.upgraded);
  if (def.unplayable) return null;

  const effectiveCost = getEffectiveCardCost(state, card);
  if (state.player.energy < effectiveCost) return null;

  const events = [];
  // Snapshot context BEFORE incrementing cardsPlayedThisTurn so Trolley Charge & Haymaker match preview!
  const ctx = getCardContext(state);
  const wasEnemyDebuffed = ctx.enemyDebuffed;

  state.player.energy -= effectiveCost;
  state.hand.splice(idx, 1);
  state.selectedUid = null;
  state.stats.cardsPlayed += 1;
  state.player.cardsPlayedThisTurn += 1;

  if (def.type === 'skill') {
    state.player.skillsPlayedThisTurn += 1;
  } else if (def.type === 'attack' && state.player.nextAttackDiscount > 0) {
    state.player.nextAttackDiscount = 0;
  }

  if (def.exhaust) {
    state.exhaustPile.push(card);
  } else {
    state.discardPile.push(card);
  }

  events.push({ type: 'card_played', card });

  if (hasTrait(state.hero, 'caffeinated') && state.hand.length >= 2) {
    shuffleHandInPlace(state.hand);
    events.push({ type: 'hand_shuffled' });
  }

  if (def.id === 'dazzled') {
    events.push({ type: 'dazzled_cleared' });
    state.statusMessage = 'Shook off Dazzled! Your vision clears (Exhausted).';
    return events;
  }

  // Block stripping (Slap of Disrespect partial strip / Redacted Dossier full strip)
  let strippedBlock = 0;
  if (def.stripsAllBlock && state.enemy.block > 0) {
    strippedBlock = state.enemy.block;
    state.enemy.block = 0;
    events.push({ type: 'enemy_block_stripped', amount: strippedBlock });
  } else if (def.stripBlockAmount) {
    const stripCap = upgraded ? (def.upgradedStripBlockAmount || def.stripBlockAmount) : def.stripBlockAmount;
    if (state.enemy.block > 0) {
      strippedBlock = Math.min(state.enemy.block, stripCap);
      state.enemy.block -= strippedBlock;
      events.push({ type: 'enemy_block_stripped', amount: strippedBlock });
    }
  }

  // Player Block gain (Bob and Weave)
  const blockVal = typeof def.getBlock === 'function'
    ? def.getBlock(ctx, upgraded)
    : (def.block || 0);
  if (blockVal > 0) {
    state.player.block += blockVal;
    events.push({ type: 'player_block', amount: blockVal });

    if (hasTrait(state.hero, 'bad_knees')) {
      state.player.hp = Math.max(0, state.player.hp - 1);
      events.push({ type: 'bad_knees_crack', amount: 1 });
      if (state.player.hp <= 0) {
        state.phase = 'defeat';
        state.statusMessage = 'Your Bad Knees gave out mid-block!';
        events.push({ type: 'defeat' });
        return events;
      }
    }
  }

  // Bob and Weave: Next Attack played this turn costs 1 less Energy (min 0)
  if (def.nextAttackDiscount) {
    state.player.nextAttackDiscount += def.nextAttackDiscount;
    events.push({ type: 'attack_discount_ready', amount: state.player.nextAttackDiscount });
  }

  // Pre-Workout: +Pump (Strength) for rest of combat + end-of-turn self-damage
  const pumpGain = def.gainPump
    ? (upgraded ? (def.upgradedGainPump || def.gainPump) : def.gainPump)
    : 0;
  if (pumpGain > 0) {
    state.player.pump += pumpGain;
    events.push({ type: 'player_pump', amount: pumpGain, total: state.player.pump });
  }
  if (def.endTurnSelfDamage) {
    state.player.endTurnSelfDamage += def.endTurnSelfDamage;
  }

  // What's That Behind You?: Cancel enemy Attack intent this turn & +1 Energy next turn
  let negatedAttack = false;
  if (def.cancelsAttackIntent && !state.enemy.broken && ctx.enemyAttacking) {
    negatedAttack = true;
    state.enemy.intentCancelled = true;
    state.enemy.cancelledReason = 'distracted';
    events.push({ type: 'intent_cancelled', reason: 'distracted' });
    events.push({ type: 'comic_callout', text: 'HUH?!' });
  }
  if (def.nextTurnEnergy) {
    state.player.nextTurnBonusEnergy += def.nextTurnEnergy;
    events.push({ type: 'next_turn_energy', amount: def.nextTurnEnergy });
  }

  // Slap of Disrespect: Force enemy intent to Attack (Enraged)
  let forcedAtk = false;
  if (def.forcesAttack && !state.enemy.broken && !state.enemy.intentCancelled) {
    if (!ctx.enemyAttacking) {
      state.enemy.forcedAttack = true;
      forcedAtk = true;
      events.push({ type: 'enemy_forced_attack' });
    }
  }

  // Main Character Syndrome one-liner
  if (def.type === 'attack' && hasTrait(state.hero, 'main_character')) {
    events.push({ type: 'hero_callout', text: pickRandom(MAIN_CHARACTER_LINES) });
  }

  // Attack damage (supports single-hit and multi-hit like Crow Peck+!)
  let triggeredEnrage = false;
  let totalFinalDamage = 0;
  const baseDmg = typeof def.getBaseDamage === 'function'
    ? def.getBaseDamage(ctx, upgraded)
    : (def.damage || 0);
  const hits = typeof def.getHits === 'function'
    ? def.getHits(upgraded)
    : (def.hits || 1);

  if (def.type === 'attack' && baseDmg > 0) {
    const sfxMap = {
      folding_chair: 'chair',
      splintered_chair: 'chair',
      trolley_charge: 'trolley',
      slap_of_disrespect: 'slap',
      groin_kick: 'low_blow',
      punch_to_throat: 'dirty_jab',
      crow_peck: 'dirty_jab',
      sweep_the_leg: 'punch',
      pocket_sand_scroll: 'dirty_jab',
    };

    for (let h = 0; h < hits; h += 1) {
      if (state.enemy.hp <= 0) break;
      const dmgResult = applyDamageToEnemy(state, baseDmg, true);
      totalFinalDamage += dmgResult.finalDamage;
      if (dmgResult.triggeredEnrage) {
        triggeredEnrage = true;
        events.push({ type: 'enemy_enraged' });
      }
      events.push({
        type: 'enemy_damaged',
        cardId: def.id,
        hitIndex: h,
        sfxKind: sfxMap[def.id] || 'punch',
        ...dmgResult,
      });
    }
  }

  // Trait #2: Dodgy Kebab (playing any 2-cost base/effective card triggers +4 toxic dmg)
  let kebabTriggered = false;
  if (hasTrait(state.hero, 'dodgy_kebab') && effectiveCost === 2 && state.enemy.hp > 0) {
    kebabTriggered = true;
    const kebabDmg = applyDamageToEnemy(state, 4, false);
    events.push({ type: 'kebab_blast', ...kebabDmg });
    if (kebabDmg.triggeredEnrage && !triggeredEnrage) {
      triggeredEnrage = true;
      events.push({ type: 'enemy_enraged' });
    }
  }

  // Folding Chair: Shuffle 1-cost Splintered Chair into discard pile
  if (def.shufflesCardId) {
    shuffleIntoDiscard(state, def.shufflesCardId, false);
    events.push({ type: 'card_shuffled_discard', cardId: def.shufflesCardId });
  }

  // Apply Debuffs (Off-Balance, Weak, Muzzled, Blind)
  if (state.enemy.hp > 0) {
    const obStacks = def.appliesOffBalance
      ? (upgraded ? (def.upgradedAppliesOffBalance || def.appliesOffBalance) : def.appliesOffBalance)
      : 0;
    if (obStacks > 0) {
      state.enemy.offBalance = (state.enemy.offBalance || 0) + obStacks;
      events.push({ type: 'enemy_debuff', debuff: 'off_balance', amount: obStacks });
    }

    const weakStacks = def.appliesWeak
      ? (upgraded ? (def.upgradedAppliesWeak || def.appliesWeak) : def.appliesWeak)
      : 0;
    if (weakStacks > 0) {
      state.enemy.weak = (state.enemy.weak || 0) + weakStacks;
      events.push({ type: 'enemy_debuff', debuff: 'weak', amount: weakStacks });
    }

    const muzzleStacks = def.appliesMuzzled
      ? (upgraded ? (def.upgradedAppliesMuzzled || def.appliesMuzzled) : def.appliesMuzzled)
      : 0;
    if (muzzleStacks > 0) {
      state.enemy.muzzled = (state.enemy.muzzled || 0) + muzzleStacks;
      events.push({ type: 'enemy_debuff', debuff: 'muzzled', amount: muzzleStacks });
    }

    if (def.appliesBlind) {
      state.enemy.blind = true;
      events.push({ type: 'enemy_debuff', debuff: 'blind', amount: 1 });
    }
  }

  // Comic callouts on Signature / Dirty moves
  if (state.enemy.hp > 0 && !triggeredEnrage) {
    if (def.id === 'slap_of_disrespect') {
      events.push({ type: 'comic_callout', text: forcedAtk ? 'OH IT’S ON!!' : (strippedBlock > 0 ? 'MY GUARD!!' : 'HOW DARE YOU!') });
    } else if (def.id === 'groin_kick') {
      events.push({ type: 'comic_callout', text: 'NOT COOL!' });
    } else if (def.id === 'crow_peck' || def.id === 'pocket_sand_scroll') {
      events.push({ type: 'comic_callout', text: 'MY EYES!' });
    } else if (def.id === 'punch_to_throat') {
      events.push({ type: 'comic_callout', text: 'GACK!!' });
    } else if (def.id === 'sweep_the_leg') {
      events.push({ type: 'comic_callout', text: 'WHOA!!' });
    } else if (def.id === 'redacted_dossier_card') {
      events.push({ type: 'comic_callout', text: 'HOW DID YOU GET THAT?!' });
    }
  }

  // Poise Break calculation
  let poiseAmount = def.poiseBreak || 0;
  if (def.type === 'attack' && getTurn1PoiseBonus(state) > 0) {
    poiseAmount += 1;
  }
  const isPropOrSignature = def.signature || (def.gearSlot === 'Prop' && def.type === 'attack');
  if (state.chalkPoiseReady && isPropOrSignature) {
    poiseAmount += 1;
    state.chalkPoiseReady = false;
    events.push({ type: 'chalk_poise_bonus' });
  }

  if (poiseAmount > 0 && state.enemy.hp > 0 && !triggeredEnrage) {
    const poiseResult = applyPoiseBreak(state, poiseAmount, false);
    if (poiseResult.pipsLost > 0) {
      events.push({ type: 'poise_damaged', pipsLost: poiseResult.pipsLost });
    }
    if (poiseResult.brokenNow) {
      events.push({ type: 'poise_broken' });
    }
  }

  // Card Draw (unconditional or conditional Crow Peck debuff draw)
  let totalDraw = def.drawCards
    ? (upgraded && typeof def.upgradedDrawCards === 'number' ? def.upgradedDrawCards : def.drawCards)
    : (upgraded && def.upgradedDrawCards ? def.upgradedDrawCards : 0);

  let crowDrew = false;
  if (def.drawIfDebuffed && wasEnemyDebuffed) {
    totalDraw += def.drawIfDebuffed;
    crowDrew = true;
  }

  if (totalDraw > 0) {
    const drawn = drawCards(state, totalDraw);
    events.push({ type: 'cards_drawn', count: drawn.length, exhaust: def.exhaust });
  }

  // Dynamic Status Message
  const kebabSuffix = kebabTriggered ? ' (+4 Dodgy Kebab gas!)' : '';
  const foe = state.enemy.shortName;
  const displayCard = getCardDisplayName(def, upgraded);

  if (triggeredEnrage) {
    state.statusMessage = `BEHOLD MY FINAL FLEX! ${foe} enrages (+${state.enemy.enrageStrength} STR) & resets Poise!`;
  } else if (events.some((e) => e.type === 'poise_broken')) {
    state.statusMessage = `POISE BROKEN! ${foe} is STUNNED (${state.enemy.stunName} · 1.5× DMG)!${kebabSuffix}`;
  } else if (def.id === 'pre_workout') {
    state.statusMessage = `${displayCard}! +${pumpGain} Pump & drew 2 cards (-2 HP at end of turn).`;
  } else if (def.id === 'bob_and_weave') {
    state.statusMessage = `${displayCard} (+${blockVal} Blk)! Next Attack costs -1⚡ this turn.`;
  } else if (def.id === 'slap_of_disrespect') {
    state.statusMessage = `SLAP! ${totalFinalDamage} dmg${strippedBlock ? `, -${strippedBlock} Blk` : ''}${forcedAtk ? ', forced Enraged Attack!' : ''}${upgraded ? ' & drew 1!' : '!'}`;
  } else if (def.id === 'whats_that') {
    state.statusMessage = negatedAttack
      ? `"HUH?!" Negated ${foe}'s Attack & queued +1⚡ next turn!`
      : `Fake-out! Queued +1⚡ next turn (no Attack to negate).`;
  } else if (def.id === 'folding_chair') {
    state.statusMessage = `CLANG! ${displayCard} smashed ${foe} for ${totalFinalDamage} dmg & shuffled Splintered Chair!${kebabSuffix}`;
  } else if (def.id === 'trolley_charge') {
    state.statusMessage = `CRASH! ${displayCard} (${ctx.cardsPlayedThisTurn} setup cards) hit for ${totalFinalDamage} dmg!${kebabSuffix}`;
  } else if (def.id === 'haymaker') {
    const bonusNote = ctx.skillsPlayedThisTurn === 0 ? ' (No-Skill Bonus!)' : '';
    state.statusMessage = `${displayCard} walloped ${foe} for ${totalFinalDamage} dmg${bonusNote}!${kebabSuffix}`;
  } else if (def.id === 'sweep_the_leg') {
    state.statusMessage = `${displayCard} hit for ${totalFinalDamage} dmg & applied Off-Balance (+50% dmg)!`;
  } else if (def.id === 'groin_kick') {
    state.statusMessage = `NOT COOL! ${displayCard} hit for ${totalFinalDamage} dmg & applied Weak (-25% Atk)!`;
  } else if (def.id === 'punch_to_throat') {
    state.statusMessage = `GACK! ${displayCard} hit for ${totalFinalDamage} dmg & applied Muzzled!`;
  } else if (def.id === 'crow_peck') {
    state.statusMessage = `"MY EYES!" ${displayCard} dealt ${totalFinalDamage} dmg${crowDrew ? ' & drew 1 card!' : '!'}`;
  } else if (def.id === 'redacted_dossier_card') {
    state.statusMessage = `DOSSIER LEAKED! Stripped Block, applied Off-Balance + Weak + Muzzled & drew ${totalDraw}!`;
  } else if (totalFinalDamage > 0) {
    state.statusMessage = `${displayCard} hit ${foe} for ${totalFinalDamage} dmg!`;
  }

  // Wave / Victory check
  if (state.enemy.hp <= 0) {
    const wave = advanceEnemyWave(state);
    if (wave.advanced) {
      events.push({ type: 'wave_advanced', ...wave });
    } else {
      state.phase = 'victory';
      state.statusMessage = state.enemy.isOverlord
        ? `${foe} yells "THIS ISN’T OVER!" and topples off the ramparts!`
        : `${foe} scrambles away down the alley!`;
      events.push({ type: 'victory' });
    }
  }

  return events;
}

export function beginEnemyTurn(state) {
  if (state.phase !== 'player') return [];
  const events = [];

  // Pre-Workout end-of-turn self-damage!
  if (state.player.endTurnSelfDamage > 0) {
    const burn = state.player.endTurnSelfDamage;
    state.player.endTurnSelfDamage = 0;
    state.player.hp = Math.max(0, state.player.hp - burn);
    events.push({ type: 'pre_workout_burn', amount: burn });
    if (state.player.hp <= 0) {
      state.phase = 'defeat';
      state.statusMessage = 'Pre-Workout heart palpitations took you out!';
      events.push({ type: 'defeat' });
      return events;
    }
  }

  state.phase = 'enemy';
  state.selectedUid = null;
  state.player.nextAttackDiscount = 0;

  // Tick down player turn-based debuffs
  if (state.player.weak > 0) state.player.weak -= 1;
  if (state.player.offBalance > 0) state.player.offBalance -= 1;

  const discardedCount = state.hand.length;
  while (state.hand.length > 0) {
    state.discardPile.push(state.hand.pop());
  }

  state.enemy.block = 0;

  events.push({ type: 'turn_ended', discardedCount });
  return events;
}

function tickEnemyStatusesAtTurnEnd(enemy) {
  if (enemy.offBalance > 0) enemy.offBalance -= 1;
  if (enemy.weak > 0) enemy.weak -= 1;
  if (enemy.muzzled > 0) enemy.muzzled -= 1;
  enemy.blind = false;
  enemy.forcedAttack = false;
}

export function resolveEnemyAction(state) {
  if (state.phase !== 'enemy') return [];
  const events = [];
  const foe = state.enemy.shortName;
  const intents = state.enemy.intents;

  if (state.enemy.broken) {
    state.enemy.broken = false;
    state.enemy.brokenDuringEnemyTurn = false;
    state.enemy.intentCancelled = false;
    state.enemy.cancelledReason = null;
    state.enemy.poise = state.enemy.maxPoise;
    tickEnemyStatusesAtTurnEnd(state.enemy);
    state.enemy.intentIndex = (state.enemy.intentIndex + 1) % intents.length;
    state.statusMessage = `${foe} recovers and resets ${state.enemy.maxPoise} Poise!`;
    events.push({ type: 'enemy_stun_skipped' });
    return events;
  }

  if (state.enemy.intentCancelled) {
    state.enemy.intentCancelled = false;
    state.enemy.cancelledReason = null;
    tickEnemyStatusesAtTurnEnd(state.enemy);
    state.enemy.intentIndex = (state.enemy.intentIndex + 1) % intents.length;
    state.statusMessage = `"Hey, nobody’s back there!" ${foe} wasted their attack!`;
    events.push({
      type: 'enemy_cancelled_skipped',
      callout: 'HUH?!',
    });
    return events;
  }

  const intent = getCurrentIntent(state);

  if (intent.type === 'defend') {
    state.enemy.block += intent.block;
    if (intent.strengthGain > 0) {
      state.enemy.strength += intent.strengthGain;
    }
    if (intent.muzzledApplied) {
      events.push({ type: 'comic_callout', text: '*GACK!* MUZZLED!' });
      state.statusMessage = `MUZZLED! ${foe}'s ${intent.name} was halved (+${intent.block} Block, 0 STR)!`;
    } else {
      state.statusMessage = `${foe} uses ${intent.name}! +${intent.block} Block${intent.strengthGain ? ` & +${intent.strengthGain} STR` : ''}!`;
    }
    events.push({
      type: 'enemy_flex',
      block: intent.block,
      strengthGain: intent.strengthGain,
      intent,
    });
  } else if (intent.type === 'attack') {
    let rawDamage = intent.totalDamage;
    const wasBlind = state.enemy.blind;
    const wasWeak = (state.enemy.weak || 0) > 0;

    if (wasBlind) {
      events.push({ type: 'comic_callout', text: 'MY EYES!' });
    } else if (wasWeak) {
      events.push({ type: 'comic_callout', text: 'OOOF...' });
    }

    let tripped = false;
    if (hasTrait(state.hero, 'two_left_feet') && !state.player.trippedFirstHit) {
      tripped = true;
      state.player.trippedFirstHit = true;
      rawDamage += 2;
      events.push({ type: 'hero_callout', text: 'WHOA—TRIPPED! (+2)' });
    }

    let remaining = rawDamage;
    let blocked = 0;

    if (state.player.block > 0) {
      blocked = Math.min(state.player.block, remaining);
      state.player.block -= blocked;
      remaining -= blocked;
      state.stats.damageBlocked += blocked;
    }

    let poisonExtra = 0;
    if (remaining > 0 && state.enemy.poisonBurn > 0) {
      poisonExtra = state.enemy.poisonBurn;
      remaining += poisonExtra;
    }

    if (state.enemy.attackBlockGain > 0) {
      state.enemy.block += state.enemy.attackBlockGain;
    }

    state.player.hp = Math.max(0, state.player.hp - remaining);

    let addedDazzled = false;
    let immuneToDazzled = false;
    if (intent.addsDazzled) {
      if (hasTrait(state.hero, 'forgot_glasses')) {
        immuneToDazzled = true;
      } else {
        shuffleIntoDiscard(state, 'dazzled');
        addedDazzled = true;
      }
    }

    let dramaTriggered = false;
    if (remaining > 0 && state.player.hp > 0 && hasTrait(state.hero, 'drama_queen')) {
      dramaTriggered = true;
      state.player.nextTurnBonusEnergy += 1;
      events.push({ type: 'hero_callout', text: pickRandom(DRAMA_QUEEN_LINES) });
    }

    events.push({
      type: 'enemy_attack',
      intent,
      rawDamage,
      blocked,
      hpLost: remaining,
      poisonExtra,
      addedDazzled,
      immuneToDazzled,
      tripped,
      dramaTriggered,
      wasBlind,
      wasWeak,
    });

    if (state.player.hp <= 0) {
      state.phase = 'defeat';
      state.statusMessage = state.enemy.isOverlord
        ? `Slain by ${state.enemy.name}! Your bloodline must carry on.`
        : `Overwhelmed by ${foe}! You retreat bruised with a Street Scar.`;
      events.push({ type: 'defeat' });
      return events;
    }

    if (remaining === 0) {
      state.statusMessage = `Full-Blocked ${intent.name}!${immuneToDazzled ? ' (Dazzled immune!)' : addedDazzled ? ' (+1 Dazzled!)' : ''}`;
    } else {
      const extraNote = dramaTriggered
        ? ' Drama Queen: +1⚡ next turn!'
        : poisonExtra > 0
          ? ` (+${poisonExtra} Toxic Oil!)`
          : '';
      state.statusMessage = `${intent.name} dealt ${remaining} HP!${extraNote}`;
    }
  }

  tickEnemyStatusesAtTurnEnd(state.enemy);
  state.enemy.intentIndex = (state.enemy.intentIndex + 1) % intents.length;
  return events;
}

export function startNextPlayerTurn(state) {
  if (state.phase !== 'enemy') return [];
  state.turn += 1;
  state.player.block = 0;
  state.player.riposteStacks = 0;
  state.player.cardsPlayedThisTurn = 0;
  state.player.skillsPlayedThisTurn = 0;
  state.player.nextAttackDiscount = 0;

  const events = [];
  let bonusEnergy = state.player.nextTurnBonusEnergy || 0;
  state.player.nextTurnBonusEnergy = 0;

  // Triple-Scoop Pre-Workout ritual: +1 Energy on Turn 2, then CRASH on Turn 3!
  let preWorkoutCrashedNow = false;
  let tripleScoopTurn2 = false;
  if (state.activeRitual === 'triple_scoop') {
    if (state.turn === 2) {
      bonusEnergy += 1;
      tripleScoopTurn2 = true;
    } else if (state.turn === 3 && !state.preWorkoutCrashed) {
      state.preWorkoutCrashed = true;
      preWorkoutCrashedNow = true;
      bonusEnergy -= 1;
      shuffleIntoDiscard(state, 'the_jitters');
      events.push({ type: 'pre_workout_crash' });
    }
  }

  state.player.energy = Math.max(0, state.player.maxEnergy + bonusEnergy);
  state.intentRevealed = Boolean(state.dossierApplied) || !hasTrait(state.hero, 'forgot_glasses');

  const drawn = drawCards(state, HAND_DRAW_COUNT);
  state.phase = 'player';

  const nextIntent = getCurrentIntent(state);
  if (preWorkoutCrashedNow) {
    state.statusMessage = 'PRE-WORKOUT CRASH! -1⚡ Energy this turn & shuffled "The Jitters" into Discard!';
  } else if (state.enemy.broken) {
    state.statusMessage = `Turn ${state.turn} — ${state.enemy.stunName} All attacks deal 1.5× DMG!`;
  } else if (tripleScoopTurn2) {
    state.statusMessage = 'Turn 2 — TRIPLE-SCOOP PEAK! +1⚡ Energy & +4 ATK DMG (Crash next turn!)';
  } else if (bonusEnergy > 0) {
    state.statusMessage = `Turn ${state.turn} — Bonus energy (+${bonusEnergy}⚡)!`;
  } else if (hasTrait(state.hero, 'forgot_glasses')) {
    state.statusMessage = `Turn ${state.turn} — Intent is blurry! Tap the Intent banner to squint.`;
  } else if (nextIntent.warning) {
    state.statusMessage = `⚠ Turn ${state.turn} — ${nextIntent.name.toUpperCase()} (${nextIntent.totalDamage} DMG)!`;
  } else {
    state.statusMessage = `Turn ${state.turn} — ${state.enemy.shortName} telegraphs ${nextIntent.name} (${nextIntent.tag})!`;
  }

  events.push({ type: 'player_turn_started', drawnCount: drawn.length, bonusEnergy });
  return events;
}

export function devForcePoiseBreak(state) {
  if (state.phase !== 'player' || state.enemy.broken) return null;
  state.enemy.poise = 0;
  state.enemy.broken = true;
  state.enemy.intentCancelled = false;
  state.enemy.cancelledReason = null;
  state.stats.poiseBreaks += 1;
  state.statusMessage = `DEV: All ${state.enemy.maxPoise} Poise shattered!`;
  return [{ type: 'poise_broken' }];
}

export function devTriggerEnrage(state) {
  if (state.phase !== 'player' || !state.enemy.hasEnrage || state.enemy.enraged) return null;
  state.enemy.hp = Math.min(state.enemy.hp, state.enemy.enrageThreshold);
  const fired = checkPhase2Enrage(state);
  if (!fired) return null;
  state.statusMessage = `DEV: BEHOLD MY FINAL FLEX! +${state.enemy.enrageStrength} STR & Poise reset!`;
  return [{ type: 'enemy_enraged' }];
}

export function devRefillEnergy(state) {
  if (state.phase !== 'player') return;
  state.player.energy = state.player.maxEnergy;
  state.statusMessage = 'DEV: Arcane Energy Crystal recharged to 3!';
}
