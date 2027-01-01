// Phase 1.5 + Signature Dirty Moves Combat Engine — Varek, Overlord of Nambour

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
export const PLAYER_MAX_HP = 60;
export const PLAYER_MAX_ENERGY = 3;
export const ENEMY_MAX_HP = 130;
export const ENEMY_MAX_POISE = 4;
export const ENEMY_ENRAGE_HP = Math.floor(ENEMY_MAX_HP / 2); // 65 HP (<= 50%)

export function createCombatState() {
  const deck = shuffle(createStarterDeck());
  const state = {
    turn: 1,
    phase: 'player', // 'player' | 'enemy' | 'victory' | 'defeat'
    player: {
      hp: PLAYER_MAX_HP,
      maxHp: PLAYER_MAX_HP,
      block: 0,
      energy: PLAYER_MAX_ENERGY,
      maxEnergy: PLAYER_MAX_ENERGY,
      riposteStacks: 0,
    },
    enemy: {
      name: 'Varek, Overlord of Nambour',
      shortName: 'Varek',
      subtitle: 'Self-Proclaimed Tier I Overlord',
      hp: ENEMY_MAX_HP,
      maxHp: ENEMY_MAX_HP,
      block: 0,
      strength: 0,
      poise: ENEMY_MAX_POISE,
      maxPoise: ENEMY_MAX_POISE,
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
    statusMessage: 'Varek oils his pauldrons and winds up an Ego-Fueled Cleave!',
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
  if (!cardInstance) return false;
  return state.player.energy >= cardInstance.def.cost;
}

function shuffleIntoDiscard(state, cardId) {
  const card = createCardInstance(cardId);
  const idx = Math.floor(Math.random() * (state.discardPile.length + 1));
  state.discardPile.splice(idx, 0, card);
  return card;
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

function applyDamageToEnemy(state, baseDamage) {
  const boosted = state.enemy.broken;
  const finalDamage = boosted ? Math.round(baseDamage * 1.5) : baseDamage;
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
  if (state.player.energy < def.cost) return null;

  const events = [];
  const ctx = getCardContext(state);

  // Spend energy & move card out of hand
  state.player.energy -= def.cost;
  state.hand.splice(idx, 1);
  state.selectedUid = null;
  state.stats.cardsPlayed += 1;

  if (def.exhaust) {
    state.exhaustPile.push(card);
  } else {
    state.discardPile.push(card);
  }

  events.push({ type: 'card_played', card });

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

  // 1. Block gain
  if (def.block > 0) {
    state.player.block += def.block;
    events.push({ type: 'player_block', amount: def.block });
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

  // 4. Damage
  let triggeredEnrage = false;
  if (def.damage > 0) {
    const dmgResult = applyDamageToEnemy(state, def.damage);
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

  // 7. Poise Break
  let poiseAmount = def.poiseBreak || 0;
  if (def.poiseBreakAttacking && ctx.enemyAttacking && !ctx.enemyBroken) {
    poiseAmount = def.poiseBreakAttacking;
  }
  if (cancelledBuff && def.cancelBuffPoise) {
    poiseAmount += def.cancelBuffPoise;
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

  // Street Brawler + Signature Dirty Move narration
  if (triggeredEnrage) {
    state.statusMessage = 'BEHOLD MY FINAL FLEX! Varek enrages (+3 STR) and resets Poise to 4!';
  } else if (events.some((e) => e.type === 'poise_broken')) {
    state.statusMessage = 'POISE BROKEN! Varek trips on his velvet cape — STUNNED (1.5× DMG)!';
  } else if (def.id === 'slap_of_disrespect') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = strippedBlock > 0
      ? `SLAP! Stripped ${strippedBlock} Block, dealt ${dmgEvt.finalDamage} dmg & broke 1 Poise!`
      : `SLAP OF DISRESPECT! Dealt ${dmgEvt.finalDamage} dmg & broke 1 Poise!`;
  } else if (def.id === 'whats_that') {
    state.statusMessage = '"HUH?!" Varek turned around confused! Intent cancelled & drew 1 card (Exhausted).';
  } else if (def.id === 'throat_jab') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = cancelledBuff
      ? `GACK! Throat Jab dealt ${dmgEvt.finalDamage} dmg, cancelled Varek's Flex & broke 2 Poise!`
      : `Throat Jab dealt ${dmgEvt.finalDamage} dmg (use on Blinding Flex to cancel & break 2 Poise!).`;
  } else if (def.id === 'low_blow') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `NOT COOL! Low Blow dealt ${dmgEvt.finalDamage} dmg, broke 2 Poise & applied Weak (-50% next atk)!`;
  } else if (def.id === 'crow_peck') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `"MY EYES!" The Crow Peck dealt ${dmgEvt.finalDamage} dmg & applied Blind (-50% next atk)!`;
  } else if (def.id === 'bob_and_weave') {
    state.statusMessage = `Bob & Weave ready (+${def.block} Block)! If Varek swings, counter-punch for 8 dmg & 1 Poise.`;
  } else if (def.id === 'catch_your_breath') {
    state.statusMessage = 'Caught your breath! Drew 1 card & gained +1 Energy (Exhausted).';
  } else if (def.id === 'folding_chair') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `CLANG! Folded a steel chair over Varek for ${dmgEvt.finalDamage} dmg & 2 Poise (Exhausted)!`;
  } else if (def.id === 'trolley_charge') {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `CRASH! Shopping trolley nailed Varek for ${dmgEvt.finalDamage} dmg & ${poiseAmount} Poise (Exhausted)!`;
  } else if (def.damage > 0) {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `One-Two Jab popped Varek for ${dmgEvt.finalDamage} dmg${dmgEvt.boosted ? ' (1.5× Cape-Tangled!)' : ''}!`;
  } else if (def.block > 0) {
    state.statusMessage = `Cone Block! Raised a roadwork cone for +${def.block} Block.`;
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

  // Enemy's old block from previous turn expires right before enemy acts
  state.enemy.block = 0;

  return [{ type: 'turn_ended', discardedCount }];
}

// Phase 2: resolve Varek's action (stunned, cancelled, Blinding Flex, or attack + Weak/Blind + Dazzled + counter-punch)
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
    state.statusMessage = 'Varek untangles his cape, glares furiously, and resets 4 Poise!';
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
    const rawDamage = intent.totalDamage;
    const wasBlind = state.enemy.blind;
    const wasWeak = state.enemy.weak;

    // Consume Weak and Blind on this attack
    state.enemy.weak = false;
    state.enemy.blind = false;

    if (wasBlind) {
      events.push({ type: 'comic_callout', text: 'MY EYES!' });
    } else if (wasWeak) {
      events.push({ type: 'comic_callout', text: 'OOOF...' });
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

    let addedDazzled = false;
    if (intent.addsDazzled) {
      shuffleIntoDiscard(state, 'dazzled');
      addedDazzled = true;
    }

    events.push({
      type: 'enemy_attack',
      intent,
      rawDamage,
      blocked,
      hpLost: remaining,
      addedDazzled,
      wasBlind,
      wasWeak,
    });

    if (state.player.hp <= 0) {
      state.phase = 'defeat';
      state.statusMessage = `Flattened by ${intent.name}! Varek begins a 20-minute victory speech.`;
      events.push({ type: 'defeat' });
      return events;
    }

    // Resolve Bob & Weave counter-punches if player survived the attack
    if (state.player.riposteStacks > 0) {
      const stacks = state.player.riposteStacks;
      let anyEnrage = false;
      for (let i = 0; i < stacks; i += 1) {
        if (state.enemy.hp <= 0) break;
        const dmgResult = applyDamageToEnemy(state, 8);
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
        state.statusMessage = 'Bob & Weave counter-punch clocked Varek and SHATTERED all 4 Poise!';
      } else {
        state.statusMessage = `Bob & Weave counter-punched Varek (${stacks > 1 ? `${stacks}× ` : ''}8 dmg & 1 Poise)${addedDazzled ? ' · +1 Dazzled!' : ''}`;
      }
    } else if (remaining === 0) {
      state.statusMessage = `Full-Blocked ${intent.name}!${addedDazzled ? ' (1 Dazzled shuffled into discard!)' : ' Varek looks offended.'}`;
    } else {
      const debuffNote = wasBlind ? ' (Blinded -50%!)' : wasWeak ? ' (Weakened -50%!)' : '';
      state.statusMessage = `${intent.name} dealt ${remaining} HP${debuffNote}${blocked > 0 ? ` (${blocked} blocked)` : ''}${addedDazzled ? ' & shuffled Dazzled!' : '!'}`;
    }
  }

  // Advance to next telegraphed intent
  state.enemy.intentIndex = (state.enemy.intentIndex + 1) % VAREK_INTENTS.length;
  return events;
}

// Phase 3: begin new player turn
export function startNextPlayerTurn(state) {
  if (state.phase !== 'enemy') return [];
  state.turn += 1;
  state.player.block = 0;
  state.player.riposteStacks = 0;
  state.player.energy = state.player.maxEnergy;

  const drawn = drawCards(state, HAND_DRAW_COUNT);
  state.phase = 'player';

  const nextIntent = getCurrentIntent(state);
  if (state.enemy.broken) {
    state.statusMessage = `Turn ${state.turn} — Varek’s cape is tangled! All attacks deal 1.5× DMG!`;
  } else if (nextIntent.warning) {
    state.statusMessage = `⚠ Turn ${state.turn} — CATACLYSMIC POSE-DOWN (${nextIntent.totalDamage} DMG)! Full-Block, Break, or Disrupt!`;
  } else if (nextIntent.type === 'defend') {
    state.statusMessage = `Turn ${state.turn} — Blinding Flex (+14 Block & +3 STR)! Throat Jab cancels it!`;
  } else if (nextIntent.addsDazzled) {
    state.statusMessage = `Turn ${state.turn} — Over-Oiled Lariat (${nextIntent.totalDamage} DMG + Dazzled incoming)!`;
  } else {
    state.statusMessage = `Turn ${state.turn} — Varek telegraphs ${nextIntent.name} (${nextIntent.tag})!`;
  }

  return [{ type: 'player_turn_started', drawnCount: drawn.length }];
}

// Dev sandbox helpers (Phase 1.5 combat testing only — no GPS/maps/bloodlines)
export function devForcePoiseBreak(state) {
  if (state.phase !== 'player' || state.enemy.broken) return null;
  state.enemy.poise = 0;
  state.enemy.broken = true;
  state.enemy.intentCancelled = false;
  state.enemy.cancelledReason = null;
  state.stats.poiseBreaks += 1;
  state.statusMessage = 'DEV: All 4 Poise shattered! Varek trips on his cape (1.5× DMG)!';
  return [{ type: 'poise_broken' }];
}

export function devTriggerEnrage(state) {
  if (state.phase !== 'player' || state.enemy.enraged) return null;
  state.enemy.hp = Math.min(state.enemy.hp, ENEMY_ENRAGE_HP);
  const fired = checkPhase2Enrage(state);
  if (!fired) return null;
  state.statusMessage = 'DEV: BEHOLD MY FINAL FLEX! +3 STR & Poise reset to 4!';
  return [{ type: 'enemy_enraged' }];
}

export function devRefillEnergy(state) {
  if (state.phase !== 'player') return;
  state.player.energy = state.player.maxEnergy;
  state.statusMessage = 'DEV: Arcane Energy Crystal recharged to 3!';
}
