// Phase 3 Combat Engine — Street Ambush Misfits, Tiered Suburb Overlords, 10 Heir Traits & Scars

import {
  DRAMA_QUEEN_LINES,
  getHeroMaxHp,
  hasTrait,
  MAIN_CHARACTER_LINES,
} from './bloodline.js';
import { createCardInstance, createStarterDeck, shuffle } from './cards.js';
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

export function getEffectiveCardCost(state, def) {
  if (def.unplayable) return null;
  if (
    hasTrait(state.hero, 'two_left_feet') &&
    state.turn === 1 &&
    (def.id === 'cone_block' || def.id === 'bob_and_weave')
  ) {
    return 0;
  }
  return def.cost;
}

export function formatCardTitle(state, rawName) {
  if (hasTrait(state.hero, 'no_indoor_voice')) {
    return `${rawName.toUpperCase()}!!`;
  }
  return rawName;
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
    weak: false,
    blind: false,
    intentCancelled: false,
    cancelledReason: null, // 'distracted' | 'throat_jab'
    intentIndex: 0,
  };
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

  const deck = shuffle(createStarterDeck(extraCards));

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
    enemyConfig: finalCfg, // Final enemy holds overall encounter loot/stakes metadata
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
    const isThroat = state.enemy.cancelledReason === 'throat_jab';
    return {
      id: 'cancelled',
      name: isThroat ? 'Gasping For Air!' : 'Looking Behind!',
      type: 'cancelled',
      damage: 0,
      totalDamage: 0,
      block: 0,
      strengthGain: 0,
      addsDazzled: false,
      warning: false,
      tag: isThroat ? 'BUFF CANCELLED' : 'CONFUSED',
      subtag: 'SKIP TURN',
      detail: isThroat
        ? 'Throat Jab ruined their buff!'
        : 'Turned around looking for nothing!',
    };
  }

  const intents = state.enemy.intents;
  const base = intents[state.enemy.intentIndex % intents.length];
  let totalDamage = 0;

  if (base.type === 'attack') {
    const raw = base.damage + state.enemy.strength;
    let mult = 1;
    if (state.enemy.weak) mult *= 0.5;
    if (state.enemy.blind) mult *= 0.5;
    totalDamage = Math.floor(raw * mult);
  }

  let tag = '';
  let subtag = null;

  if (base.type === 'defend') {
    tag = `+${base.block} BLK`;
    if (base.strengthGain > 0) {
      subtag = `+${base.strengthGain} STR`;
    }
  } else {
    tag = `${totalDamage} DMG`;
    if (state.enemy.weak && state.enemy.blind) {
      subtag = 'WEAK+BLIND';
    } else if (state.enemy.blind) {
      subtag = 'BLIND -50%';
    } else if (state.enemy.weak) {
      subtag = 'WEAK -50%';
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
    totalDamage,
    tag,
    subtag,
  };
}

export function getCardContext(state) {
  const intent = getCurrentIntent(state);
  return {
    enemyBroken: state.enemy.broken,
    enemyAttacking: intent.type === 'attack',
    enemyBuffing: intent.type === 'defend',
    attackBonus: getHeroAttackBonus(state),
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
  const effectiveCost = getEffectiveCardCost(state, cardInstance.def);
  return state.player.energy >= effectiveCost;
}

function shuffleIntoDiscard(state, cardId) {
  const card = createCardInstance(cardId);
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
  const withTraitBonus = includeAttackBonus ? baseDamage + getHeroAttackBonus(state) : baseDamage;
  const boosted = state.enemy.broken;
  const finalDamage = boosted ? Math.round(withTraitBonus * 1.5) : withTraitBonus;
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
  if (def.unplayable) return null;

  const effectiveCost = getEffectiveCardCost(state, def);
  if (state.player.energy < effectiveCost) return null;

  const events = [];
  const ctx = getCardContext(state);

  state.player.energy -= effectiveCost;
  state.hand.splice(idx, 1);
  state.selectedUid = null;
  state.stats.cardsPlayed += 1;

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

  let strippedBlock = 0;
  if (def.stripsAllBlock && state.enemy.block > 0) {
    strippedBlock = state.enemy.block;
    state.enemy.block = 0;
    events.push({ type: 'enemy_block_stripped', amount: strippedBlock });
  }

  if (def.block > 0) {
    const blockAmount = def.block + (def.id === 'cone_block' ? state.coneBonus : 0);
    state.player.block += blockAmount;
    events.push({ type: 'player_block', amount: blockAmount });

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

  if (def.id === 'bob_and_weave') {
    state.player.riposteStacks += 1;
    events.push({ type: 'counter_ready', stacks: state.player.riposteStacks });
  }

  let cancelledBuff = false;
  if (def.cancelsIntent && !state.enemy.broken) {
    state.enemy.intentCancelled = true;
    state.enemy.cancelledReason = 'distracted';
    events.push({ type: 'intent_cancelled', reason: 'distracted' });
    events.push({ type: 'comic_callout', text: 'HUH?!' });
  }

  if (def.cancelBuffPoise && ctx.enemyBuffing && !state.enemy.broken) {
    cancelledBuff = true;
    state.enemy.intentCancelled = true;
    state.enemy.cancelledReason = 'throat_jab';
    events.push({ type: 'intent_cancelled', reason: 'throat_jab' });
  }

  let triggeredEnrage = false;
  if (def.type === 'attack' && hasTrait(state.hero, 'main_character')) {
    events.push({ type: 'hero_callout', text: pickRandom(MAIN_CHARACTER_LINES) });
  }

  if (def.damage > 0) {
    const baseDmg = def.damage + (def.id === 'one_two_jab' ? state.jabBonus : 0);
    const dmgResult = applyDamageToEnemy(state, baseDmg, true);
    triggeredEnrage = dmgResult.triggeredEnrage;
    const sfxMap = {
      folding_chair: 'chair',
      trolley_charge: 'trolley',
      slap_of_disrespect: 'slap',
      low_blow: 'low_blow',
      throat_jab: 'dirty_jab',
      crow_peck: 'dirty_jab',
      pocket_sand_scroll: 'dirty_jab',
    };
    events.push({
      type: 'enemy_damaged',
      cardId: def.id,
      sfxKind: sfxMap[def.id] || 'punch',
      ...dmgResult,
    });
    if (triggeredEnrage) {
      events.push({ type: 'enemy_enraged' });
    }
  }

  let kebabTriggered = false;
  if (hasTrait(state.hero, 'dodgy_kebab') && def.cost === 2 && state.enemy.hp > 0) {
    kebabTriggered = true;
    const kebabDmg = applyDamageToEnemy(state, 4, false);
    events.push({ type: 'kebab_blast', ...kebabDmg });
    if (kebabDmg.triggeredEnrage && !triggeredEnrage) {
      triggeredEnrage = true;
      events.push({ type: 'enemy_enraged' });
    }
  }

  if (def.appliesWeak && state.enemy.hp > 0) {
    state.enemy.weak = true;
    events.push({ type: 'enemy_debuff', debuff: 'weak' });
  }
  if (def.appliesBlind && state.enemy.hp > 0) {
    state.enemy.blind = true;
    events.push({ type: 'enemy_debuff', debuff: 'blind' });
  }

  if (state.enemy.hp > 0 && !triggeredEnrage) {
    if (def.id === 'slap_of_disrespect') {
      events.push({ type: 'comic_callout', text: strippedBlock > 0 ? 'MY GUARD!!' : 'HOW DARE YOU!' });
    } else if (def.id === 'low_blow') {
      events.push({ type: 'comic_callout', text: 'NOT COOL!' });
    } else if (def.id === 'crow_peck' || def.id === 'pocket_sand_scroll') {
      events.push({ type: 'comic_callout', text: 'MY EYES!' });
    } else if (def.id === 'throat_jab') {
      events.push({ type: 'comic_callout', text: cancelledBuff ? 'GACK!!' : 'COUGH!' });
    } else if (def.id === 'redacted_dossier_card') {
      events.push({ type: 'comic_callout', text: 'HOW DID YOU GET THAT?!' });
    }
  }

  let poiseAmount = def.poiseBreak || 0;
  if (def.poiseBreakAttacking && ctx.enemyAttacking && !ctx.enemyBroken) {
    poiseAmount = def.poiseBreakAttacking;
  }
  if (cancelledBuff && def.cancelBuffPoise) {
    poiseAmount += def.cancelBuffPoise;
  }
  if (def.type === 'attack' && getTurn1PoiseBonus(state) > 0) {
    poiseAmount += 1;
  }
  const isPropOrSignature = def.signature || (def.gearSlot === 'Prop' && def.type === 'attack');
  let usedChalkBonus = false;
  if (state.chalkPoiseReady && isPropOrSignature) {
    poiseAmount += 1;
    state.chalkPoiseReady = false;
    usedChalkBonus = true;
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

  if (def.gainEnergy) {
    state.player.energy += def.gainEnergy;
    events.push({ type: 'energy_gained', amount: def.gainEnergy });
  }
  if (def.drawCards) {
    const drawn = drawCards(state, def.drawCards);
    events.push({ type: 'cards_drawn', count: drawn.length, exhaust: def.exhaust });
  }

  const kebabSuffix = kebabTriggered ? ' (+4 Dodgy Kebab gas!)' : '';
  const foe = state.enemy.shortName;
  if (triggeredEnrage) {
    state.statusMessage = `BEHOLD MY FINAL FLEX! ${foe} enrages (+${state.enemy.enrageStrength} STR) & resets Poise!`;
  } else if (events.some((e) => e.type === 'poise_broken')) {
    state.statusMessage = `POISE BROKEN! ${foe} is STUNNED (${state.enemy.stunName} · 1.5× DMG)!${kebabSuffix}`;
  } else if (def.id === 'slap_of_disrespect') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = strippedBlock > 0
      ? `SLAP! Stripped ${strippedBlock} Block, dealt ${dmgEvt.finalDamage} dmg & broke ${poiseAmount} Poise!`
      : `SLAP OF DISRESPECT! Dealt ${dmgEvt.finalDamage} dmg & broke ${poiseAmount} Poise!`;
  } else if (def.id === 'whats_that') {
    state.statusMessage = `"HUH?!" ${foe} turned around confused! Intent cancelled & drew 1 card.`;
  } else if (def.id === 'throat_jab') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = cancelledBuff
      ? `GACK! Throat Jab dealt ${dmgEvt.finalDamage} dmg, cancelled buff & broke ${poiseAmount} Poise!`
      : `Throat Jab dealt ${dmgEvt.finalDamage} dmg.`;
  } else if (def.id === 'low_blow') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `NOT COOL! Low Blow dealt ${dmgEvt.finalDamage} dmg, ${poiseAmount} Poise & Weak!${kebabSuffix}`;
  } else if (def.id === 'crow_peck' || def.id === 'pocket_sand_scroll') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `"MY EYES!" ${def.name} dealt ${dmgEvt.finalDamage} dmg & applied Blind (-50% next atk)!`;
  } else if (def.id === 'redacted_dossier_card') {
    state.statusMessage = strippedBlock > 0
      ? `DOSSIER LEAKED! Stripped ${strippedBlock} Block, applied Weak + Blind, broke ${poiseAmount} Poise & drew 1!`
      : `DOSSIER LEAKED! Applied Weak + Blind, broke ${poiseAmount} Poise & drew 1 card!`;
  } else if (def.id === 'bob_and_weave') {
    state.statusMessage = `Bob & Weave (+${def.block} Block)${hasTrait(state.hero, 'bad_knees') ? ' · *CRACK* (-1 HP)' : ''}! Counter-punch ready.`;
  } else if (def.id === 'catch_your_breath') {
    state.statusMessage = 'Pre-Workout Surge! Drew 1 card & gained +1 Energy (Exhausted).';
  } else if (def.id === 'folding_chair') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `CLANG! Folded a steel chair over ${foe} for ${dmgEvt.finalDamage} dmg & ${poiseAmount} Poise!${kebabSuffix}`;
  } else if (def.id === 'trolley_charge') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `CRASH! Shopping trolley nailed ${foe} for ${dmgEvt.finalDamage} dmg & ${poiseAmount} Poise!${kebabSuffix}`;
  } else if (def.damage > 0) {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `One-Two Jab popped ${foe} for ${dmgEvt.finalDamage} dmg${dmgEvt.boosted ? ' (1.5× Stunned!)' : ''}!`;
  } else if (def.block > 0) {
    const blkAmt = def.block + (def.id === 'cone_block' ? state.coneBonus : 0);
    state.statusMessage = `Cone Block (+${blkAmt} Block)${hasTrait(state.hero, 'bad_knees') ? ' · Bad Knees cracked (-1 HP)!' : '.'}`;
  }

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
  state.phase = 'enemy';
  state.selectedUid = null;

  const discardedCount = state.hand.length;
  while (state.hand.length > 0) {
    state.discardPile.push(state.hand.pop());
  }

  state.enemy.block = 0;

  return [{ type: 'turn_ended', discardedCount }];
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
    state.enemy.intentIndex = (state.enemy.intentIndex + 1) % intents.length;
    state.statusMessage = `${foe} recovers and resets ${state.enemy.maxPoise} Poise!`;
    events.push({ type: 'enemy_stun_skipped' });
    return events;
  }

  if (state.enemy.intentCancelled) {
    const wasThroat = state.enemy.cancelledReason === 'throat_jab';
    state.enemy.intentCancelled = false;
    state.enemy.cancelledReason = null;
    state.enemy.intentIndex = (state.enemy.intentIndex + 1) % intents.length;
    state.statusMessage = wasThroat
      ? `${foe} wheezes and skips their buff!`
      : `"Hey, nobody’s back there!" ${foe} wasted their turn!`;
    events.push({
      type: 'enemy_cancelled_skipped',
      callout: wasThroat ? '*COUGH!*' : 'HUH?!',
    });
    return events;
  }

  const intent = getCurrentIntent(state);

  if (intent.type === 'defend') {
    state.enemy.block += intent.block;
    if (intent.strengthGain > 0) {
      state.enemy.strength += intent.strengthGain;
    }
    state.statusMessage = `${foe} uses ${intent.name}! +${intent.block} Block${intent.strengthGain ? ` & +${intent.strengthGain} STR` : ''}!`;
    events.push({
      type: 'enemy_flex',
      block: intent.block,
      strengthGain: intent.strengthGain,
      intent,
    });
  } else if (intent.type === 'attack') {
    let rawDamage = intent.totalDamage;
    const wasBlind = state.enemy.blind;
    const wasWeak = state.enemy.weak;

    state.enemy.weak = false;
    state.enemy.blind = false;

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

    // Tier 3/4 Toxic Gym-Oil twist adds +poisonBurn on unblocked hit
    let poisonExtra = 0;
    if (remaining > 0 && state.enemy.poisonBurn > 0) {
      poisonExtra = state.enemy.poisonBurn;
      remaining += poisonExtra;
    }

    // Tier 2/4 Faction Iron-Plate twist: boss fortifies Block on attack turns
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

    if (state.player.riposteStacks > 0) {
      const stacks = state.player.riposteStacks;
      let anyEnrage = false;
      for (let i = 0; i < stacks; i += 1) {
        if (state.enemy.hp <= 0) break;
        const dmgResult = applyDamageToEnemy(state, 8, true);
        if (dmgResult.triggeredEnrage) {
          anyEnrage = true;
          events.push({ type: 'enemy_enraged' });
        }
        const poiseResult = dmgResult.triggeredEnrage
          ? { brokenNow: false, pipsLost: 0 }
          : applyPoiseBreak(state, 1, true);
        events.push({
          type: 'riposte_counter',
          ...dmgResult,
          pipsLost: poiseResult.pipsLost,
          brokenNow: poiseResult.brokenNow,
        });
      }

      if (state.enemy.hp <= 0) {
        const wave = advanceEnemyWave(state);
        if (wave.advanced) {
          events.push({ type: 'wave_advanced', ...wave });
          return events;
        }
        state.phase = 'victory';
        state.statusMessage = `Your Bob & Weave counter-punch KO’d ${foe}!`;
        events.push({ type: 'victory' });
        return events;
      }

      if (anyEnrage) {
        state.statusMessage = `BEHOLD MY FINAL FLEX! Your counter-punch triggered ${foe}’s Phase 2 Enrage!`;
      } else if (state.enemy.broken) {
        state.statusMessage = `Bob & Weave counter-punch SHATTERED all ${state.enemy.maxPoise} Poise!`;
      } else {
        state.statusMessage = `Bob & Weave counter-punched ${foe}!${addedDazzled ? ' · +1 Dazzled!' : ''}`;
      }
    } else if (remaining === 0) {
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

  state.enemy.intentIndex = (state.enemy.intentIndex + 1) % intents.length;
  return events;
}

export function startNextPlayerTurn(state) {
  if (state.phase !== 'enemy') return [];
  state.turn += 1;
  state.player.block = 0;
  state.player.riposteStacks = 0;

  const events = [];
  let bonusEnergy = state.player.nextTurnBonusEnergy || 0;
  state.player.nextTurnBonusEnergy = 0;

  // Triple-Scoop Pre-Workout: +1 Energy on Turn 2, then CRASH on Turn 3!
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
    state.statusMessage = `Turn ${state.turn} — Drama Queen energy (+${bonusEnergy}⚡)!`;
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
