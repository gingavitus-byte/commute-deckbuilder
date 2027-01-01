// Phase 1 Combat State Machine — Varek, Overlord of Nambour (Comedic 80s Cartoon Tone)

import { createStarterDeck, shuffle } from './cards.js';

export const VAREK_INTENTS = [
  {
    id: 'monologue_cleave',
    name: 'Monologue Cleave',
    type: 'attack',
    damage: 18,
    block: 0,
    vulnerableToPoise: false,
    tag: '18 DMG',
    detail: 'Gives a dramatic villain speech mid-swing!',
  },
  {
    id: 'flex_of_vanity',
    name: 'Flex of Vanity',
    type: 'defend',
    damage: 0,
    block: 12,
    vulnerableToPoise: false,
    tag: '+12 BLOCK',
    detail: 'Poses heroically, flexing +12 Block!',
  },
  {
    id: 'pompous_haymaker',
    name: 'Pompous Haymaker',
    type: 'attack',
    damage: 24,
    block: 0,
    vulnerableToPoise: true,
    tag: '24 DMG',
    detail: 'Too busy gloating — wide open for Poise Break (+1 Break)!',
  },
];

export const HAND_DRAW_COUNT = 4;
export const PLAYER_MAX_HP = 60;
export const PLAYER_MAX_ENERGY = 3;
export const ENEMY_MAX_HP = 90;
export const ENEMY_MAX_POISE = 3;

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
      poise: ENEMY_MAX_POISE,
      maxPoise: ENEMY_MAX_POISE,
      broken: false,
      brokenDuringEnemyTurn: false,
      intentIndex: 0,
    },
    drawPile: deck,
    hand: [],
    discardPile: [],
    exhaustPile: [],
    selectedUid: null,
    statusMessage: 'Varek twirls his mustache and clears his throat for a monologue! Tap a card.',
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
      block: 0,
      vulnerableToPoise: false,
      tag: 'STUNNED · 1.5× DMG',
      detail: 'Tripped over his velvet cape! Takes 1.5× damage this turn.',
    };
  }
  return VAREK_INTENTS[state.enemy.intentIndex % VAREK_INTENTS.length];
}

export function getCardContext(state) {
  const intent = getCurrentIntent(state);
  return {
    enemyBroken: state.enemy.broken,
    enemyAttacking: intent.type === 'attack',
    poiseVuln: Boolean(intent.vulnerableToPoise),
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

  return {
    finalDamage,
    hpLost: remaining,
    blocked,
    boosted,
  };
}

function applyPoiseBreak(state, basePoise, fromEnemyTurn = false) {
  if (state.enemy.broken || state.enemy.hp <= 0 || basePoise <= 0) {
    return { brokenNow: false, pipsLost: 0 };
  }
  const intent = VAREK_INTENTS[state.enemy.intentIndex % VAREK_INTENTS.length];
  const bonus = intent.vulnerableToPoise ? 1 : 0;
  const totalBreak = basePoise + bonus;
  const before = state.enemy.poise;
  state.enemy.poise = Math.max(0, state.enemy.poise - totalBreak);
  const pipsLost = before - state.enemy.poise;

  if (state.enemy.poise === 0) {
    state.enemy.broken = true;
    state.enemy.brokenDuringEnemyTurn = fromEnemyTurn;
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

  // 1. Block gain
  if (def.block > 0) {
    state.player.block += def.block;
    events.push({ type: 'player_block', amount: def.block });
  }

  // 2. Riposte stance
  if (def.id === 'riposte') {
    state.player.riposteStacks += 1;
    events.push({ type: 'riposte_ready', stacks: state.player.riposteStacks });
  }

  // 3. Damage
  if (def.damage > 0) {
    const dmgResult = applyDamageToEnemy(state, def.damage);
    events.push({
      type: 'enemy_damaged',
      cardId: def.id,
      heavy: def.id === 'heavy_cleave',
      ...dmgResult,
    });
  }

  // 4. Poise Break
  let poiseAmount = def.poiseBreak || 0;
  if (def.poiseBreakConditional && ctx.enemyAttacking && !ctx.enemyBroken) {
    poiseAmount += def.poiseBreakConditional;
  }
  if (poiseAmount > 0 && state.enemy.hp > 0) {
    const poiseResult = applyPoiseBreak(state, poiseAmount, false);
    if (poiseResult.pipsLost > 0) {
      events.push({ type: 'poise_damaged', pipsLost: poiseResult.pipsLost });
    }
    if (poiseResult.brokenNow) {
      events.push({ type: 'poise_broken' });
    }
  }

  // 5. Energy & Card Draw (Second Wind)
  if (def.gainEnergy) {
    state.player.energy += def.gainEnergy;
    events.push({ type: 'energy_gained', amount: def.gainEnergy });
  }
  if (def.drawCards) {
    const drawn = drawCards(state, def.drawCards);
    events.push({ type: 'cards_drawn', count: drawn.length, exhaust: def.exhaust });
  }

  // Comedic status message
  if (events.some((e) => e.type === 'poise_broken')) {
    state.statusMessage = 'POISE BROKEN! Varek trips on his own velvet cape — STUNNED (1.5× DMG)!';
  } else if (def.id === 'riposte') {
    state.statusMessage = `Riposte ready (+${def.block} Block)! If Varek swings, counter for 8 dmg & 1 Poise.`;
  } else if (def.id === 'second_wind') {
    state.statusMessage = 'Second Wind! Heroic theme music plays — drew 1 card & +1 Energy (Exhausted).';
  } else if (def.id === 'sunder' && poiseAmount === 0 && !ctx.enemyBroken) {
    state.statusMessage = 'Sunder dealt 6 dmg (Varek is just flexing — no Poise broken!).';
  } else if (def.damage > 0) {
    const dmgEvt = events.find((e) => e.type === 'enemy_damaged');
    state.statusMessage = `${def.name} walloped Varek for ${dmgEvt.finalDamage} dmg${dmgEvt.boosted ? ' (1.5× Cape-Tangled!)' : ''}!`;
  } else if (def.block > 0) {
    state.statusMessage = `${def.name} raised +${def.block} Block against Varek's theatrics.`;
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

// Phase 2: resolve Varek's action (stun recovery, defend, or attack + riposte)
export function resolveEnemyAction(state) {
  if (state.phase !== 'enemy') return [];
  const events = [];

  if (state.enemy.broken) {
    // Boss was stunned! Skip their action and recover poise for next turn.
    state.enemy.broken = false;
    state.enemy.brokenDuringEnemyTurn = false;
    state.enemy.poise = state.enemy.maxPoise;
    state.enemy.intentIndex = (state.enemy.intentIndex + 1) % VAREK_INTENTS.length;
    state.statusMessage = 'Varek untangles his cape, coughs nervously, and regains his Poise!';
    events.push({ type: 'enemy_stun_skipped' });
    return events;
  }

  const intent = VAREK_INTENTS[state.enemy.intentIndex % VAREK_INTENTS.length];

  if (intent.type === 'defend') {
    state.enemy.block += intent.block;
    state.statusMessage = `Varek strikes a ${intent.name} pose (+${intent.block} Block)! "BEHOLD!"`;
    events.push({ type: 'enemy_block', amount: intent.block, intent });
  } else if (intent.type === 'attack') {
    let remaining = intent.damage;
    let blocked = 0;
    if (state.player.block > 0) {
      blocked = Math.min(state.player.block, remaining);
      state.player.block -= blocked;
      remaining -= blocked;
      state.stats.damageBlocked += blocked;
    }

    state.player.hp = Math.max(0, state.player.hp - remaining);
    events.push({
      type: 'enemy_attack',
      intent,
      rawDamage: intent.damage,
      blocked,
      hpLost: remaining,
    });

    if (state.player.hp <= 0) {
      state.phase = 'defeat';
      state.statusMessage = `Flattened by Varek’s ${intent.name}! He begins a victory monologue.`;
      events.push({ type: 'defeat' });
      return events;
    }

    // Resolve Riposte counter-strikes if player survived the attack
    if (state.player.riposteStacks > 0) {
      const stacks = state.player.riposteStacks;
      for (let i = 0; i < stacks; i += 1) {
        if (state.enemy.hp <= 0) break;
        const dmgResult = applyDamageToEnemy(state, 8);
        const poiseResult = applyPoiseBreak(state, 1, true);
        events.push({
          type: 'riposte_counter',
          ...dmgResult,
          pipsLost: poiseResult.pipsLost,
          brokenNow: poiseResult.brokenNow,
        });
      }

      if (state.enemy.hp <= 0) {
        state.phase = 'victory';
        state.statusMessage = 'Your Riposte bonked Varek right out of Nambour!';
        events.push({ type: 'victory' });
        return events;
      }

      if (state.enemy.broken) {
        state.statusMessage = 'Riposte interrupted his monologue and SHATTERED Varek’s Poise!';
      } else {
        state.statusMessage = `Riposte zinged Varek mid-speech (${stacks > 1 ? `${stacks}× ` : ''}8 dmg & Poise)!`;
      }
    } else if (remaining === 0) {
      state.statusMessage = `Blocked all ${intent.damage} dmg from ${intent.name}! Varek looks offended.`;
    } else {
      state.statusMessage = `Varek’s ${intent.name} hit for ${remaining} HP${blocked > 0 ? ` (${blocked} blocked)` : ''}!`;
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
  } else if (nextIntent.vulnerableToPoise) {
    state.statusMessage = `Turn ${state.turn} — Pompous Haymaker! He’s gloating — break his Poise!`;
  } else if (nextIntent.type === 'defend') {
    state.statusMessage = `Turn ${state.turn} — Varek prepares Flex of Vanity (+12 Block).`;
  } else {
    state.statusMessage = `Turn ${state.turn} — Varek winds up ${nextIntent.name} (${nextIntent.tag})!`;
  }

  return [{ type: 'player_turn_started', drawnCount: drawn.length }];
}

// Dev sandbox helpers (Phase 1 combat testing only — no GPS/maps/bloodlines)
export function devForcePoiseBreak(state) {
  if (state.phase !== 'player' || state.enemy.broken) return null;
  state.enemy.poise = 0;
  state.enemy.broken = true;
  state.stats.poiseBreaks += 1;
  state.statusMessage = 'DEV: Poise shattered! Varek trips on his cape (1.5× DMG)!';
  return [{ type: 'poise_broken' }];
}

export function devRefillEnergy(state) {
  if (state.phase !== 'player') return;
  state.player.energy = state.player.maxEnergy;
  state.statusMessage = 'DEV: Arcane Energy Crystal recharged to 3!';
}
