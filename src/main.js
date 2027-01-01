// Phase 1 UI Controller — Dark-Fantasy Tarot Combat Sandbox

import { sfx } from './audio.js';
import {
  beginEnemyTurn,
  canPlayCard,
  createCombatState,
  devForcePoiseBreak,
  devRefillEnergy,
  getCardContext,
  getCurrentIntent,
  playCard,
  resolveEnemyAction,
  startNextPlayerTurn,
} from './combat.js';

const INTENT_ICONS = {
  attack: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
    <path d="M19 5L9 15"/>
    <path d="M19 5l-2 7-6 6-3-3 6-6 5-4z" fill="currentColor" fill-opacity="0.18"/>
    <path d="M5 13l6 6"/>
    <path d="M6.5 17.5L4 20"/>
  </svg>`,
  defend: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6l7-3z" fill="currentColor" fill-opacity="0.18"/>
  </svg>`,
  stunned: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="12 2 14.8 8.8 22 9.5 16.5 14.2 18.2 21.4 12 17.6 5.8 21.4 7.5 14.2 2 9.5 9.2 8.8 12 2" fill="currentColor" fill-opacity="0.22"/>
  </svg>`,
};

const dom = {
  battleShell: document.getElementById('battle-shell'),
  turnBadge: document.getElementById('turn-badge'),
  devToggle: document.getElementById('dev-toggle'),
  devBar: document.getElementById('dev-bar'),
  devBreakPoise: document.getElementById('dev-break-poise'),
  devEnergy: document.getElementById('dev-energy'),
  devWin: document.getElementById('dev-win'),
  devLose: document.getElementById('dev-lose'),
  muteBtn: document.getElementById('mute-btn'),
  iconSoundOn: document.getElementById('icon-sound-on'),
  iconSoundOff: document.getElementById('icon-sound-off'),
  resetBtn: document.getElementById('reset-btn'),

  enemyIntent: document.getElementById('enemy-intent'),
  intentIcon: document.getElementById('intent-icon'),
  intentName: document.getElementById('intent-name'),
  intentValue: document.getElementById('intent-value'),
  intentSubtag: document.getElementById('intent-subtag'),
  enemyFrame: document.getElementById('enemy-frame'),
  enemyBlockBadge: document.getElementById('enemy-block-badge'),
  enemyBlockValue: document.getElementById('enemy-block-value'),
  enemyBrokenRibbon: document.getElementById('enemy-broken-ribbon'),
  enemyHitFlash: document.getElementById('enemy-hit-flash'),
  poiseBurst: document.getElementById('poise-burst'),
  enemyFloats: document.getElementById('enemy-floats'),
  enemyHpTrack: document.querySelector('.enemy-hp-track'),
  enemyHpFill: document.getElementById('enemy-hp-fill'),
  enemyHpTrail: document.getElementById('enemy-hp-trail'),
  enemyHpText: document.getElementById('enemy-hp-text'),
  poisePips: document.getElementById('poise-pips'),
  poiseStatus: document.getElementById('poise-status'),

  combatLog: document.getElementById('combat-log'),
  playPrompt: document.getElementById('play-prompt'),
  selectedCardTitle: document.getElementById('selected-card-title'),
  selectedCardMeta: document.getElementById('selected-card-meta'),
  playSelectedBtn: document.getElementById('play-selected-btn'),

  energyOrb: document.getElementById('energy-orb'),
  energyValue: document.getElementById('energy-value'),
  playerHpTrack: document.querySelector('.player-hp-track'),
  playerHpFill: document.getElementById('player-hp-fill'),
  playerHpTrail: document.getElementById('player-hp-trail'),
  playerHpText: document.getElementById('player-hp-text'),
  playerBlockPill: document.getElementById('player-block-pill'),
  playerBlockText: document.getElementById('player-block-text'),
  playerRipostePill: document.getElementById('player-riposte-pill'),
  playerRiposteCount: document.getElementById('player-riposte-count'),
  playerFloats: document.getElementById('player-floats'),
  endTurnBtn: document.getElementById('end-turn-btn'),

  handZone: document.getElementById('hand-zone'),
  cardFan: document.getElementById('card-fan'),

  drawPileBtn: document.getElementById('draw-pile-btn'),
  drawCount: document.getElementById('draw-count'),
  discardPileBtn: document.getElementById('discard-pile-btn'),
  discardCount: document.getElementById('discard-count'),
  exhaustPileBtn: document.getElementById('exhaust-pile-btn'),
  exhaustCount: document.getElementById('exhaust-count'),

  breakCallout: document.getElementById('break-callout'),
  endModal: document.getElementById('end-modal'),
  endPlaque: document.querySelector('.end-plaque'),
  endCrest: document.getElementById('end-modal-crest'),
  endTitle: document.getElementById('end-modal-title'),
  endSubtitle: document.getElementById('end-modal-subtitle'),
  statTurns: document.getElementById('stat-turns'),
  statBreaks: document.getElementById('stat-breaks'),
  statBlocked: document.getElementById('stat-blocked'),
  rematchBtn: document.getElementById('rematch-btn'),

  pileModal: document.getElementById('pile-modal'),
  pileModalTitle: document.getElementById('pile-modal-title'),
  pileModalNote: document.getElementById('pile-modal-note'),
  pileModalList: document.getElementById('pile-modal-list'),
  pileModalClose: document.getElementById('pile-modal-close'),
};

let state = createCombatState();
let animateNextDeal = true;
let activeTimers = [];

function schedule(fn, ms) {
  const id = window.setTimeout(fn, ms);
  activeTimers.push(id);
  return id;
}

function clearTimers() {
  activeTimers.forEach((id) => window.clearTimeout(id));
  activeTimers = [];
}

function retriggerClass(el, className) {
  el.classList.remove(className);
  // Force reflow so rapid triggers replay cleanly
  void el.offsetWidth;
  el.classList.add(className);
}

function spawnFloat(container, text, variant, offsetX = 0) {
  const el = document.createElement('span');
  el.className = `float-num ${variant}`;
  el.textContent = text;
  el.style.setProperty('--fx', `${offsetX}px`);
  container.appendChild(el);
  window.setTimeout(() => el.remove(), 920);
}

function triggerPoiseBreakJuice() {
  sfx.poiseBreak();
  retriggerClass(dom.battleShell, 'shake-heavy');
  retriggerClass(dom.enemyHitFlash, 'flash-break');
  retriggerClass(dom.poiseBurst, 'active');

  dom.breakCallout.classList.remove('hidden');
  retriggerClass(dom.breakCallout, 'break-callout');
  schedule(() => {
    dom.breakCallout.classList.add('hidden');
  }, 1260);
}

function syncMuteUI() {
  dom.muteBtn.setAttribute('aria-pressed', String(sfx.muted));
  dom.iconSoundOn.classList.toggle('hidden', sfx.muted);
  dom.iconSoundOff.classList.toggle('hidden', !sfx.muted);
}

function renderEnemy() {
  const { enemy } = state;
  const intent = getCurrentIntent(state);

  // Intent banner
  dom.enemyIntent.className = `intent-banner intent-${intent.type}`;
  dom.intentIcon.innerHTML = INTENT_ICONS[intent.type] || INTENT_ICONS.attack;
  dom.intentName.textContent = intent.name;
  dom.intentValue.textContent = intent.tag;
  dom.intentSubtag.classList.toggle('hidden', !intent.vulnerableToPoise);

  // Frame states
  dom.enemyFrame.classList.toggle('is-broken', enemy.broken);
  dom.enemyBrokenRibbon.classList.toggle('hidden', !enemy.broken);

  // Enemy Block
  dom.enemyBlockBadge.classList.toggle('hidden', enemy.block <= 0);
  dom.enemyBlockValue.textContent = String(enemy.block);

  // Enemy HP
  const hpPct = (enemy.hp / enemy.maxHp) * 100;
  dom.enemyHpFill.style.width = `${hpPct}%`;
  dom.enemyHpTrail.style.width = `${hpPct}%`;
  dom.enemyHpText.textContent = `${enemy.hp} / ${enemy.maxHp} HP`;
  dom.enemyHpTrack.setAttribute('aria-valuenow', String(enemy.hp));

  // Poise pips
  const pips = dom.poisePips.querySelectorAll('.poise-pip');
  pips.forEach((pip, idx) => {
    const wasActive = pip.classList.contains('active');
    const isActive = idx < enemy.poise;
    pip.classList.toggle('active', isActive);
    if (wasActive && !isActive) {
      retriggerClass(pip, 'shattering');
    }
  });

  if (enemy.broken) {
    dom.poiseStatus.textContent = 'BROKEN · 1.5×';
    dom.poiseStatus.classList.add('broken');
  } else {
    dom.poiseStatus.textContent = `${enemy.poise} / ${enemy.maxPoise}`;
    dom.poiseStatus.classList.remove('broken');
  }
}

function renderPlayer() {
  const { player } = state;

  dom.turnBadge.textContent = `TURN ${state.turn}`;
  dom.energyValue.textContent = String(player.energy);
  dom.energyOrb.classList.toggle('empty', player.energy <= 0);

  const hpPct = (player.hp / player.maxHp) * 100;
  dom.playerHpFill.style.width = `${hpPct}%`;
  dom.playerHpTrail.style.width = `${hpPct}%`;
  dom.playerHpText.textContent = `${player.hp} / ${player.maxHp} HP`;
  dom.playerHpTrack.setAttribute('aria-valuenow', String(player.hp));

  dom.playerBlockText.textContent = `${player.block} Block`;
  dom.playerBlockPill.classList.toggle('has-block', player.block > 0);

  dom.playerRipostePill.classList.toggle('hidden', player.riposteStacks <= 0);
  dom.playerRiposteCount.textContent = String(player.riposteStacks);

  const isPlayerTurn = state.phase === 'player';
  dom.endTurnBtn.disabled = !isPlayerTurn;
  dom.endTurnBtn.querySelector('.end-turn-label').textContent = isPlayerTurn ? 'End Turn' : 'Enemy…';
}

function renderConduit() {
  const selected = state.hand.find((c) => c.uid === state.selectedUid);
  if (selected && state.phase === 'player') {
    const playable = canPlayCard(state, selected);
    dom.combatLog.classList.add('hidden');
    dom.playPrompt.classList.remove('hidden');
    dom.selectedCardTitle.textContent = `${selected.def.name} (${selected.def.cost} Energy)`;
    dom.selectedCardMeta.textContent = playable
      ? `${selected.def.gearSlot}: ${selected.def.gearName} · Tap card or Play`
      : `Need ${selected.def.cost} Energy (have ${state.player.energy})`;
    dom.playSelectedBtn.disabled = !playable;
    dom.playSelectedBtn.textContent = playable ? 'PLAY' : 'LOW ⚡';
  } else {
    dom.playPrompt.classList.add('hidden');
    dom.combatLog.classList.remove('hidden');
    dom.combatLog.textContent = state.statusMessage;
  }
}

function renderHand() {
  const { hand } = state;
  const ctx = getCardContext(state);
  const count = hand.length;
  const mid = (count - 1) / 2;

  // Dynamic card spacing keeps 1–5 cards strictly inside 390px with zero clipping
  const spacing = count <= 3 ? 98 : count === 4 ? 87 : 69;
  const angleStep = count <= 2 ? 2.2 : count <= 4 ? 2.4 : 2.1;

  dom.cardFan.innerHTML = '';

  hand.forEach((cardInstance, index) => {
    const def = cardInstance.def;
    const rel = index - mid;
    const tx = Math.round(rel * spacing);
    const ty = Math.round(rel * rel * 3.2);
    const rot = Number((rel * angleStep).toFixed(2));
    const isSelected = state.selectedUid === cardInstance.uid;
    const playable = canPlayCard(state, cardInstance);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tarot-card';
    btn.id = `hand-card-${index}`;
    btn.dataset.uid = cardInstance.uid;
    btn.dataset.cardId = def.id;
    btn.dataset.type = def.type;
    if (isSelected) btn.classList.add('selected');
    if (!playable) btn.classList.add('unplayable');
    if (animateNextDeal) {
      btn.classList.add('card-entering');
      btn.style.setProperty('--deal-delay', `${index * 45}ms`);
    }

    btn.style.setProperty('--tx', `${tx}px`);
    btn.style.setProperty('--ty', `${ty}px`);
    btn.style.setProperty('--rot', `${rot}deg`);
    btn.style.setProperty('--z', String(index + 1));
    btn.setAttribute('aria-pressed', String(isSelected));
    btn.setAttribute('aria-label', `${def.name}, ${def.cost} Energy`);

    const footerContent = isSelected
      ? (playable ? '<span>TAP TO PLAY</span>' : '<span>INSUFFICIENT ENERGY</span>')
      : `<span>${def.numeral}</span><span>${def.gearSlot}</span>`;

    btn.innerHTML = `
      <span class="card-cost" aria-hidden="true"><span class="card-cost-num">${def.cost}</span></span>
      <div class="card-head">
        <span class="card-title">${def.name}</span>
      </div>
      <div class="card-art" aria-hidden="true">${def.icon}</div>
      <div class="card-body">
        <p class="card-rules">${def.describe(ctx)}</p>
      </div>
      <div class="card-foot">${footerContent}</div>
    `;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onCardTap(cardInstance.uid);
    });

    dom.cardFan.appendChild(btn);
  });

  animateNextDeal = false;
}

function renderPiles() {
  dom.drawCount.textContent = String(state.drawPile.length);
  dom.discardCount.textContent = String(state.discardPile.length);
  dom.exhaustCount.textContent = String(state.exhaustPile.length);
  dom.exhaustPileBtn.classList.toggle('hidden', state.exhaustPile.length === 0);
}

function renderEndModal() {
  const ended = state.phase === 'victory' || state.phase === 'defeat';
  dom.endModal.classList.toggle('hidden', !ended);
  if (!ended) return;

  const isVictory = state.phase === 'victory';
  dom.endPlaque.classList.toggle('defeat', !isVictory);
  dom.endCrest.textContent = isVictory ? '★' : '☠';
  dom.endTitle.textContent = isVictory ? 'Overlord Toppled!' : 'Monologued To Defeat!';
  dom.endSubtitle.textContent = isVictory
    ? 'Varek dramatically faints onto his velvet cape! Nambour is saved—until next Saturday!'
    : 'Varek strikes a smug pose and starts a 20-minute victory speech. Show him who’s boss!';

  dom.statTurns.textContent = String(state.turn);
  dom.statBreaks.textContent = String(state.stats.poiseBreaks);
  dom.statBlocked.textContent = String(state.stats.damageBlocked);
}

function renderAll() {
  renderEnemy();
  renderPlayer();
  renderConduit();
  renderHand();
  renderPiles();
  renderEndModal();
}

function handleCardEvents(events) {
  let brokePoise = false;

  events.forEach((evt) => {
    switch (evt.type) {
      case 'player_block':
        sfx.blockClang();
        spawnFloat(dom.playerFloats, `+${evt.amount} BLOCK`, 'block', 0);
        break;

      case 'enemy_damaged':
        sfx.attackSlash(evt.heavy);
        retriggerClass(dom.enemyHitFlash, 'flash-hit');
        retriggerClass(dom.enemyFrame, 'enemy-recoil');
        retriggerClass(dom.battleShell, 'shake-light');
        if (evt.hpLost > 0) {
          spawnFloat(
            dom.enemyFloats,
            `-${evt.hpLost}${evt.boosted ? '!' : ''}`,
            evt.boosted ? 'dmg-boost' : 'dmg',
            evt.blocked > 0 ? -24 : 0
          );
        }
        if (evt.blocked > 0) {
          spawnFloat(dom.enemyFloats, `${evt.blocked} BLK`, 'block', 28);
        }
        break;

      case 'poise_damaged':
        if (!events.some((e) => e.type === 'poise_broken')) {
          sfx.poiseCrack();
          spawnFloat(dom.enemyFloats, `-${evt.pipsLost} POISE`, 'poise', 36);
        }
        break;

      case 'poise_broken':
        brokePoise = true;
        break;

      case 'energy_gained':
        sfx.secondWind();
        retriggerClass(dom.energyOrb, 'pulse');
        break;

      case 'cards_drawn':
        if (evt.count > 0) {
          sfx.cardDraw(0.06);
        }
        break;

      case 'victory':
        schedule(() => sfx.victory(), 180);
        break;

      default:
        break;
    }
  });

  if (brokePoise) {
    triggerPoiseBreakJuice();
  }
}

function onCardTap(uid) {
  if (state.phase !== 'player') return;
  const card = state.hand.find((c) => c.uid === uid);
  if (!card) return;

  if (state.selectedUid === uid) {
    if (canPlayCard(state, card)) {
      executePlayCard(uid);
    } else {
      // Deselect if tapping unplayable card again
      state.selectedUid = null;
      renderConduit();
      renderHand();
    }
  } else {
    state.selectedUid = uid;
    sfx.cardSelect();
    renderConduit();
    renderHand();
  }
}

function executePlayCard(uid) {
  const events = playCard(state, uid);
  if (!events) return;
  handleCardEvents(events);
  renderAll();
}

function onEndTurn() {
  if (state.phase !== 'player') return;
  sfx.turnEnd();

  beginEnemyTurn(state);
  renderAll();

  // Brief beat before Varek resolves his intent
  schedule(() => {
    const events = resolveEnemyAction(state);
    let brokeOnRiposte = false;

    events.forEach((evt) => {
      switch (evt.type) {
        case 'enemy_stun_skipped':
          spawnFloat(dom.enemyFloats, 'STUNNED', 'stun', 0);
          break;

        case 'enemy_block':
          sfx.blockClang();
          spawnFloat(dom.enemyFloats, `+${evt.amount} BLOCK`, 'block', 0);
          break;

        case 'enemy_attack':
          retriggerClass(dom.enemyFrame, 'enemy-lunge');
          retriggerClass(dom.battleShell, evt.hpLost > 0 ? 'shake-heavy' : 'shake-light');
          sfx.enemyHit(evt.blocked > 0);
          if (evt.hpLost > 0) {
            spawnFloat(dom.playerFloats, `-${evt.hpLost}`, 'player-dmg', -14);
          }
          if (evt.blocked > 0) {
            spawnFloat(dom.playerFloats, `BLK ${evt.blocked}`, 'block', 28);
          }
          break;

        case 'riposte_counter':
          schedule(() => {
            sfx.riposteTrigger();
            retriggerClass(dom.enemyHitFlash, 'flash-hit');
            retriggerClass(dom.enemyFrame, 'enemy-recoil');
            spawnFloat(
              dom.enemyFloats,
              `RIPOSTE -${evt.hpLost || evt.finalDamage}`,
              evt.boosted ? 'dmg-boost' : 'dmg',
              0
            );
            if (evt.brokenNow) {
              triggerPoiseBreakJuice();
            } else if (evt.pipsLost > 0) {
              sfx.poiseCrack();
              spawnFloat(dom.enemyFloats, `-${evt.pipsLost} POISE`, 'poise', 34);
            }
          }, 260);
          if (evt.brokenNow) brokeOnRiposte = true;
          break;

        case 'victory':
          schedule(() => sfx.victory(), 420);
          break;

        case 'defeat':
          schedule(() => sfx.defeat(), 240);
          break;

        default:
          break;
      }
    });

    renderAll();

    if (state.phase === 'victory' || state.phase === 'defeat') return;

    const nextTurnDelay = brokeOnRiposte ? 1050 : events.some((e) => e.type === 'riposte_counter') ? 780 : 620;
    schedule(() => {
      const startEvents = startNextPlayerTurn(state);
      const drawEvt = startEvents.find((e) => e.type === 'player_turn_started');
      animateNextDeal = true;
      if (drawEvt) {
        for (let i = 0; i < drawEvt.drawnCount; i += 1) {
          sfx.cardDraw(i * 0.055);
        }
      }
      renderAll();
    }, nextTurnDelay);
  }, 340);
}

function resetBattle() {
  clearTimers();
  dom.breakCallout.classList.add('hidden');
  dom.pileModal.classList.add('hidden');
  state = createCombatState();
  animateNextDeal = true;
  for (let i = 0; i < state.hand.length; i += 1) {
    sfx.cardDraw(i * 0.05);
  }
  renderAll();
}

function openPileModal(title, note, cards, sortAlpha = false) {
  dom.pileModalTitle.textContent = `${title} (${cards.length})`;
  dom.pileModalNote.textContent = cards.length === 0 ? 'This pile is empty.' : note;
  dom.pileModalList.innerHTML = '';

  const list = sortAlpha
    ? [...cards].sort((a, b) => a.def.name.localeCompare(b.def.name))
    : [...cards].reverse();

  list.forEach((card) => {
    const li = document.createElement('li');
    li.className = 'pile-item';
    li.innerHTML = `
      <div class="pile-item-left">
        <span class="pile-item-cost">${card.def.cost}</span>
        <span class="pile-item-name">${card.def.name}</span>
      </div>
      <span class="pile-item-slot">${card.def.gearSlot}</span>
    `;
    dom.pileModalList.appendChild(li);
  });

  dom.pileModal.classList.remove('hidden');
}

// Event Listeners
dom.playSelectedBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (state.selectedUid) {
    executePlayCard(state.selectedUid);
  }
});

dom.endTurnBtn.addEventListener('click', onEndTurn);
dom.rematchBtn.addEventListener('click', resetBattle);
dom.resetBtn.addEventListener('click', resetBattle);

dom.muteBtn.addEventListener('click', () => {
  sfx.toggleMute();
  syncMuteUI();
  if (!sfx.muted) sfx.cardSelect();
});

dom.devToggle.addEventListener('click', () => {
  const open = dom.devBar.classList.toggle('hidden');
  dom.devToggle.setAttribute('aria-expanded', String(!open));
});

dom.devBreakPoise.addEventListener('click', () => {
  const evts = devForcePoiseBreak(state);
  if (evts) {
    triggerPoiseBreakJuice();
    renderAll();
  }
});

dom.devEnergy.addEventListener('click', () => {
  devRefillEnergy(state);
  retriggerClass(dom.energyOrb, 'pulse');
  renderAll();
});

dom.devWin.addEventListener('click', () => {
  state.enemy.hp = 0;
  state.phase = 'victory';
  sfx.victory();
  renderAll();
});

dom.devLose.addEventListener('click', () => {
  state.player.hp = 0;
  state.phase = 'defeat';
  sfx.defeat();
  renderAll();
});

dom.drawPileBtn.addEventListener('click', () => {
  openPileModal('Draw Pile', 'Cards remaining in your draw pile (order hidden).', state.drawPile, true);
});

dom.discardPileBtn.addEventListener('click', () => {
  openPileModal('Discard Pile', 'Recently played or discarded cards.', state.discardPile, false);
});

dom.exhaustPileBtn.addEventListener('click', () => {
  openPileModal('Exhausted', 'Removed from this battle.', state.exhaustPile, false);
});

dom.pileModalClose.addEventListener('click', () => {
  dom.pileModal.classList.add('hidden');
});

dom.pileModal.addEventListener('click', (e) => {
  if (e.target === dom.pileModal) {
    dom.pileModal.classList.add('hidden');
  }
});

// Tap empty battle area to deselect card
dom.battleShell.addEventListener('click', () => {
  if (state.selectedUid) {
    state.selectedUid = null;
    renderConduit();
    renderHand();
  }
});

// Initial render
syncMuteUI();
renderAll();
