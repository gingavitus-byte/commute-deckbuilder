// Phase 2 Combat Engine — Varek, Overlord of Nambour + 10 Chaotic Rogue Legacy Heir Traits

import {
  DRAMA_QUEEN_LINES,
  getHeroMaxHp,
  hasTrait,
  MAIN_CHARACTER_LINES,
} from './bloodline.js';
import { createCardInstance, createStarterDeck, shuffle } from './cards.js';

export const VAREK_INTENTS = [
  {
    id: 'ego_fueled_cleave',
    name: 'Ego-Fueled Cleave',
    type: 'attack',
    damage: 20,
    block: 0,
    strengthGain: 0,
    addsDazzled: false,
    warning: false,
    detail: 'Swings with pure unchecked arrogance!',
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
    detail: 'Gains +14 Block and +3 permanent Strength!',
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
    detail: 'Deals dmg & shuffles 1 Dazzled into your discard!',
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
    detail: 'WARNING! Full-Block, Break Poise, or Disrupt to survive!',
  },
];

export const HAND_DRAW_COUNT = 4;
export const PLAYER_MAX_ENERGY = 3;
export const ENEMY_MAX_HP = 130;
export const ENEMY_BASE_POISE = 4;
export const ENEMY_ENRAGE_HP = Math.floor(ENEMY_MAX_HP / 2); // 65 HP (<= 50%)

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function getHeroAttackBonus(state) {
  let bonus = 0;
  if (hasTrait(state.hero, 'no_indoor_voice')) bonus += 2;
  if (hasTrait(state.hero, 'bad_knees')) bonus += 3;
  if (state.soreLoserActive) bonus += 4;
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

export function createCombatState(bloodline) {
  const hero = bloodline.currentHero;
  const soreLoserActive =
    hasTrait(hero, 'sore_loser') && Boolean(bloodline.nemesis?.varekKilledPrevGen);

  const extraCards = hasTrait(hero, 'kleptomaniac') ? ['stolen_milk_crate'] : [];
  const deck = shuffle(createStarterDeck(extraCards));

  const playerMaxHp = getHeroMaxHp(hero);
  const turn1BonusEnergy =
    (hasTrait(hero, 'main_character') ? 1 : 0) +
    (hasTrait(hero, 'caffeinated') ? 1 : 0);

  const enemyMaxPoise = ENEMY_BASE_POISE + (hasTrait(hero, 'no_indoor_voice') ? 1 : 0);

  const state = {
    turn: 1,
    phase: 'player', // 'player' | 'enemy' | 'victory' | 'defeat'
    hero,
    soreLoserActive,
    intentRevealed: !hasTrait(hero, 'forgot_glasses'),
    turn1StolenGold: hasTrait(hero, 'kleptomaniac') ? 15 : 0,
    player: {
      hp: playerMaxHp,
      maxHp: playerMaxHp,
      block: 0,
      energy: PLAYER_MAX_ENERGY + turn1BonusEnergy,
      maxEnergy: PLAYER_MAX_ENERGY,
      nextTurnBonusEnergy: 0,
      riposteStacks: 0,
      trippedFirstHit: false,
    },
    enemy: {
      name: 'Varek, Overlord of Nambour',
      shortName: 'Varek',
      subtitle: 'Self-Proclaimed Tier I Overlord',
      hp: ENEMY_MAX_HP,
      maxHp: ENEMY_MAX_HP,
      block: 0,
      strength: 0,
      poise: enemyMaxPoise,
      maxPoise: enemyMaxPoise,
      broken: false,
      brokenDuringEnemyTurn: false,
      enraged: false,
      weak: false,
      blind: false,
      intentCancelled: false,
      cancelledReason: null, // 'distracted' | 'throat_jab'
      intentIndex: 0,
    },
    drawPile: deck,
    hand: [],
    discardPile: [],
    exhaustPile: [],
    selectedUid: null,
    statusMessage: soreLoserActive
      ? 'SORE LOSER VENGEANCE! +4 attack dmg & +1 extra Poise on Turn 1!'
      : hasTrait(hero, 'kleptomaniac')
        ? 'Kleptomaniac! Yoinked +15 Gold (kept even on defeat), lugging a Stolen Milk Crate!'
        : hasTrait(hero, 'forgot_glasses')
          ? 'Forgot your glasses! Tap the blurred Intent badge to squint!'
          : 'Varek oils his pauldrons and winds up an Ego-Fueled Cleave!',
    stats: {
      cardsPlayed: 0,
      poiseBreaks: 0,
      damageDealt: 0,
      damageBlocked: 0,
    },
  };

  drawCards(state, HAND_DRAW_COUNT);
  return state;
}

export function getCurrentIntent(state) {
  if (state.enemy.broken) {
    return {
      id: 'stunned',
      name: 'Cape Tangled!',
      type: 'stunned',
      damage: 0,
      totalDamage: 0,
      block: 0,
      strengthGain: 0,
      addsDazzled: false,
      warning: false,
      tag: 'STUNNED · 1.5× DMG',
      subtag: null,
      detail: 'Tripped over his velvet cape! Takes 1.5× damage this turn.',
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
        ? 'Throat Jab ruined his dramatic flex!'
        : 'Turned around looking for nothing!',
    };
  }

  const base = VAREK_INTENTS[state.enemy.intentIndex % VAREK_INTENTS.length];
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
  if (state.enemy.enraged) return false;
  if (state.enemy.hp <= 0 || state.enemy.hp > ENEMY_ENRAGE_HP) return false;

  state.enemy.enraged = true;
  state.enemy.strength += 3;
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

  // Spend energy & move card out of hand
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

  // Trait #5: Caffeinated to the Eyeballs — shuffle remaining hand order after every card played
  if (hasTrait(state.hero, 'caffeinated') && state.hand.length >= 2) {
    shuffleHandInPlace(state.hand);
    events.push({ type: 'hand_shuffled' });
  }

  // Status card: Dazzled clears on play & exhausts
  if (def.id === 'dazzled') {
    events.push({ type: 'dazzled_cleared' });
    state.statusMessage = 'Shook off Dazzled! Your vision clears (Exhausted).';
    return events;
  }

  // 0. Slap of Disrespect strips ALL enemy Block BEFORE dealing damage
  let strippedBlock = 0;
  if (def.stripsAllBlock && state.enemy.block > 0) {
    strippedBlock = state.enemy.block;
    state.enemy.block = 0;
    events.push({ type: 'enemy_block_stripped', amount: strippedBlock });
  }

  // 1. Block gain (+ Trait #4 Bad Knees: crack SFX & 1 self-damage!)
  if (def.block > 0) {
    state.player.block += def.block;
    events.push({ type: 'player_block', amount: def.block });

    if (hasTrait(state.hero, 'bad_knees')) {
      state.player.hp = Math.max(0, state.player.hp - 1);
      events.push({ type: 'bad_knees_crack', amount: 1 });
      if (state.player.hp <= 0) {
        state.phase = 'defeat';
        state.statusMessage = 'Your Bad Knees gave out mid-block! Tragic end to the generation.';
        events.push({ type: 'defeat' });
        return events;
      }
    }
  }

  // 2. Bob & Weave counter-punch stance
  if (def.id === 'bob_and_weave') {
    state.player.riposteStacks += 1;
    events.push({ type: 'counter_ready', stacks: state.player.riposteStacks });
  }

  // 3. Signature Intent Cancellation ("What's That Behind You?" or "Throat Jab" vs Buff/Block)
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

  // 4. Damage (+ Trait #3 Main Character Syndrome one-liner on any attack)
  let triggeredEnrage = false;
  if (def.type === 'attack' && hasTrait(state.hero, 'main_character')) {
    events.push({ type: 'hero_callout', text: pickRandom(MAIN_CHARACTER_LINES) });
  }

  if (def.damage > 0) {
    const dmgResult = applyDamageToEnemy(state, def.damage, true);
    triggeredEnrage = dmgResult.triggeredEnrage;
    const sfxMap = {
      folding_chair: 'chair',
      trolley_charge: 'trolley',
      slap_of_disrespect: 'slap',
      low_blow: 'low_blow',
      throat_jab: 'dirty_jab',
      crow_peck: 'dirty_jab',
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

  // Trait #2: Dodgy Kebab — playing ANY 2-Energy card triggers synth-fart & 4 toxic bonus dmg!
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

  // 5. Signature Debuffs (Weak / Blind)
  if (def.appliesWeak && state.enemy.hp > 0) {
    state.enemy.weak = true;
    events.push({ type: 'enemy_debuff', debuff: 'weak' });
  }
  if (def.appliesBlind && state.enemy.hp > 0) {
    state.enemy.blind = true;
    events.push({ type: 'enemy_debuff', debuff: 'blind' });
  }

  // 6. Signature Comic-Book Boss Callouts
  if (state.enemy.hp > 0 && !triggeredEnrage) {
    if (def.id === 'slap_of_disrespect') {
      events.push({ type: 'comic_callout', text: strippedBlock > 0 ? 'MY GUARD!!' : 'HOW DARE YOU!' });
    } else if (def.id === 'low_blow') {
      events.push({ type: 'comic_callout', text: 'NOT COOL!' });
    } else if (def.id === 'crow_peck') {
      events.push({ type: 'comic_callout', text: 'MY EYES!' });
    } else if (def.id === 'throat_jab') {
      events.push({ type: 'comic_callout', text: cancelledBuff ? 'GACK!!' : 'COUGH!' });
    }
  }

  // 7. Poise Break (+ Trait #9 Sore Loser: +1 extra Poise on Turn 1 attacks)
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

  if (poiseAmount > 0 && state.enemy.hp > 0 && !triggeredEnrage) {
    const poiseResult = applyPoiseBreak(state, poiseAmount, false);
    if (poiseResult.pipsLost > 0) {
      events.push({ type: 'poise_damaged', pipsLost: poiseResult.pipsLost });
    }
    if (poiseResult.brokenNow) {
      events.push({ type: 'poise_broken' });
    }
  }

  // 8. Energy & Card Draw (Catch Your Breath / What's That Behind You?)
  if (def.gainEnergy) {
    state.player.energy += def.gainEnergy;
    events.push({ type: 'energy_gained', amount: def.gainEnergy });
  }
  if (def.drawCards) {
    const drawn = drawCards(state, def.drawCards);
    events.push({ type: 'cards_drawn', count: drawn.length, exhaust: def.exhaust });
  }

  // Narration
  const kebabSuffix = kebabTriggered ? ' (+4 Dodgy Kebab gas!)' : '';
  if (triggeredEnrage) {
    state.statusMessage = `BEHOLD MY FINAL FLEX! Varek enrages (+3 STR) and resets Poise to ${state.enemy.maxPoise}!`;
  } else if (events.some((e) => e.type === 'poise_broken')) {
    state.statusMessage = `POISE BROKEN! Varek trips on his velvet cape — STUNNED (1.5× DMG)!${kebabSuffix}`;
  } else if (def.id === 'slap_of_disrespect') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = strippedBlock > 0
      ? `SLAP! Stripped ${strippedBlock} Block, dealt ${dmgEvt.finalDamage} dmg & broke ${poiseAmount} Poise!`
      : `SLAP OF DISRESPECT! Dealt ${dmgEvt.finalDamage} dmg & broke ${poiseAmount} Poise!`;
  } else if (def.id === 'whats_that') {
    state.statusMessage = '"HUH?!" Varek turned around confused! Intent cancelled & drew 1 card (Exhausted).';
  } else if (def.id === 'throat_jab') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = cancelledBuff
      ? `GACK! Throat Jab dealt ${dmgEvt.finalDamage} dmg, cancelled Varek's Flex & broke ${poiseAmount} Poise!`
      : `Throat Jab dealt ${dmgEvt.finalDamage} dmg (use on Blinding Flex to cancel & break 2 Poise!).`;
  } else if (def.id === 'low_blow') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `NOT COOL! Low Blow dealt ${dmgEvt.finalDamage} dmg, ${poiseAmount} Poise & Weak!${kebabSuffix}`;
  } else if (def.id === 'crow_peck') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `"MY EYES!" The Crow Peck dealt ${dmgEvt.finalDamage} dmg & applied Blind (-50% next atk)!`;
  } else if (def.id === 'bob_and_weave') {
    state.statusMessage = `Bob & Weave (+${def.block} Block)${hasTrait(state.hero, 'bad_knees') ? ' · *CRACK* (-1 HP)' : ''}! Counter-punch ready.`;
  } else if (def.id === 'catch_your_breath') {
    state.statusMessage = 'Caught your breath! Drew 1 card & gained +1 Energy (Exhausted).';
  } else if (def.id === 'folding_chair') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `CLANG! Folded a steel chair for ${dmgEvt.finalDamage} dmg & ${poiseAmount} Poise!${kebabSuffix}`;
  } else if (def.id === 'trolley_charge') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `CRASH! Trolley nailed Varek for ${dmgEvt.finalDamage} dmg & ${poiseAmount} Poise!${kebabSuffix}`;
  } else if (def.damage > 0) {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `One-Two Jab popped Varek for ${dmgEvt.finalDamage} dmg${dmgEvt.boosted ? ' (1.5× Cape-Tangled!)' : ''}!`;
  } else if (def.block > 0) {
    state.statusMessage = `Cone Block (+${def.block} Block)${hasTrait(state.hero, 'bad_knees') ? ' · Bad Knees cracked (-1 HP)!' : '.'}`;
  }

  // Check Victory
  if (state.enemy.hp <= 0) {
    state.phase = 'victory';
    state.statusMessage = 'Varek yells "THIS ISN’T OVER!" and topples off the ramparts!';
    events.push({ type: 'victory' });
  }

  return events;
}

// Phase 1 of ending turn: discard hand & lock player controls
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

// Phase 2: resolve Varek's action
export function resolveEnemyAction(state) {
  if (state.phase !== 'enemy') return [];
  const events = [];

  if (state.enemy.broken) {
    state.enemy.broken = false;
    state.enemy.brokenDuringEnemyTurn = false;
    state.enemy.intentCancelled = false;
    state.enemy.cancelledReason = null;
    state.enemy.poise = state.enemy.maxPoise;
    state.enemy.intentIndex = (state.enemy.intentIndex + 1) % VAREK_INTENTS.length;
    state.statusMessage = `Varek untangles his cape, glares furiously, and resets ${state.enemy.maxPoise} Poise!`;
    events.push({ type: 'enemy_stun_skipped' });
    return events;
  }

  if (state.enemy.intentCancelled) {
    const wasThroat = state.enemy.cancelledReason === 'throat_jab';
    state.enemy.intentCancelled = false;
    state.enemy.cancelledReason = null;
    state.enemy.intentIndex = (state.enemy.intentIndex + 1) % VAREK_INTENTS.length;
    state.statusMessage = wasThroat
      ? 'Varek wheezes and skips his Blinding Flex!'
      : '"Hey, nobody’s back there!" Varek wasted his turn!';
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
    state.statusMessage = `Varek strikes ${intent.name}! +${intent.block} Block & +${intent.strengthGain} permanent STR!`;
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

    // Trait #10: Two Left Feet — trip on first hit taken for +2 extra damage!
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

    state.player.hp = Math.max(0, state.player.hp - remaining);

    // Trait #6: Forgot Their Glasses — immune to Dazzled cards!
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

    // Trait #7: Drama Queen — unblocked HP damage triggers outburst & +1 Energy next turn!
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
      addedDazzled,
      immuneToDazzled,
      tripped,
      dramaTriggered,
      wasBlind,
      wasWeak,
    });

    if (state.player.hp <= 0) {
      state.phase = 'defeat';
      state.statusMessage = `Fallen to ${intent.name}! ${state.hero.name}’s bloodline must carry on.`;
      events.push({ type: 'defeat' });
      return events;
    }

    // Resolve Bob & Weave counter-punches if player survived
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
        state.phase = 'victory';
        state.statusMessage = 'Your Bob & Weave counter-punch KO’d Varek right off the citadel!';
        events.push({ type: 'victory' });
        return events;
      }

      if (anyEnrage) {
        state.statusMessage = 'BEHOLD MY FINAL FLEX! Your counter-punch triggered Varek’s Phase 2 Enrage!';
      } else if (state.enemy.broken) {
        state.statusMessage = `Bob & Weave counter-punch clocked Varek and SHATTERED all ${state.enemy.maxPoise} Poise!`;
      } else {
        state.statusMessage = `Bob & Weave counter-punched Varek!${addedDazzled ? ' · +1 Dazzled!' : ''}`;
      }
    } else if (remaining === 0) {
      state.statusMessage = `Full-Blocked ${intent.name}!${immuneToDazzled ? ' (Too blurry to be Dazzled!)' : addedDazzled ? ' (+1 Dazzled shuffled!)' : ''}`;
    } else {
      const extraNote = dramaTriggered
        ? ' Drama Queen: +1⚡ next turn!'
        : tripped
          ? ' (Tripped +2 dmg!)'
          : immuneToDazzled
            ? ' (Glasses-free: Dazzled immune!)'
            : '';
      state.statusMessage = `${intent.name} dealt ${remaining} HP!${extraNote}`;
    }
  }

  state.enemy.intentIndex = (state.enemy.intentIndex + 1) % VAREK_INTENTS.length;
  return events;
}

// Phase 3: begin new player turn
export function startNextPlayerTurn(state) {
  if (state.phase !== 'enemy') return [];
  state.turn += 1;
  state.player.block = 0;
  state.player.riposteStacks = 0;

  const bonusEnergy = state.player.nextTurnBonusEnergy || 0;
  state.player.nextTurnBonusEnergy = 0;
  state.player.energy = state.player.maxEnergy + bonusEnergy;

  // Re-blur enemy intent for "Forgot Their Glasses" each turn until tapped
  state.intentRevealed = !hasTrait(state.hero, 'forgot_glasses');

  const drawn = drawCards(state, HAND_DRAW_COUNT);
  state.phase = 'player';

  const nextIntent = getCurrentIntent(state);
  if (state.enemy.broken) {
    state.statusMessage = `Turn ${state.turn} — Varek’s cape is tangled! All attacks deal 1.5× DMG!`;
  } else if (bonusEnergy > 0) {
    state.statusMessage = `Turn ${state.turn} — Drama Queen energy (+${bonusEnergy}⚡)! Make a scene!`;
  } else if (hasTrait(state.hero, 'forgot_glasses')) {
    state.statusMessage = `Turn ${state.turn} — Intent is blurry! Tap the Intent banner to squint.`;
  } else if (nextIntent.warning) {
    state.statusMessage = `⚠ Turn ${state.turn} — CATACLYSMIC POSE-DOWN (${nextIntent.totalDamage} DMG)! Block, Break, or Disrupt!`;
  } else if (nextIntent.type === 'defend') {
    state.statusMessage = `Turn ${state.turn} — Blinding Flex (+14 Block & +3 STR)! Throat Jab cancels it!`;
  } else {
    state.statusMessage = `Turn ${state.turn} — Varek telegraphs ${nextIntent.name} (${nextIntent.tag})!`;
  }

  return [{ type: 'player_turn_started', drawnCount: drawn.length, bonusEnergy }];
}

// Dev sandbox helpers
export function devForcePoiseBreak(state) {
  if (state.phase !== 'player' || state.enemy.broken) return null;
  state.enemy.poise = 0;
  state.enemy.broken = true;
  state.enemy.intentCancelled = false;
  state.enemy.cancelledReason = null;
  state.stats.poiseBreaks += 1;
  state.statusMessage = `DEV: All ${state.enemy.maxPoise} Poise shattered! Varek trips on his cape (1.5× DMG)!`;
  return [{ type: 'poise_broken' }];
}

export function devTriggerEnrage(state) {
  if (state.phase !== 'player' || state.enemy.enraged) return null;
  state.enemy.hp = Math.min(state.enemy.hp, ENEMY_ENRAGE_HP);
  const fired = checkPhase2Enrage(state);
  if (!fired) return null;
  state.statusMessage = `DEV: BEHOLD MY FINAL FLEX! +3 STR & Poise reset to ${state.enemy.maxPoise}!`;
  return [{ type: 'enemy_enraged' }];
}

export function devRefillEnergy(state) {
  if (state.phase !== 'player') return;
  state.player.energy = state.player.maxEnergy;
  state.statusMessage = 'DEV: Arcane Energy Crystal recharged to 3!';
}
