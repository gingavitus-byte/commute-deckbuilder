// Phase 2 UI Controller — Bloodlines, 10 Chaotic Heir Traits, Heir Selection & Street Brawler Combat

import { sfx } from './audio.js';
import {
  addStolenGold,
  crownHeir,
  generateHeirCandidates,
  hasTrait,
  HEIR_TRAITS,
  loadBloodline,
  recordHeroDeath,
  recordVictory,
  toRoman,
} from './bloodline.js';
import {
  beginEnemyTurn,
  canPlayCard,
  createCombatState,
  devForcePoiseBreak,
  devRefillEnergy,
  devTriggerEnrage,
  formatCardTitle,
  getCardContext,
  getCurrentIntent,
  getEffectiveCardCost,
  playCard,
  resolveEnemyAction,
  startNextPlayerTurn,
} from './combat.js';
import { describeBrawlerLook, renderBrawlerSVG } from './portrait.js';

const INTENT_ICONS = {
  attack: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M19 5L9 15"/>
    <path d="M19 5l-2 7-6 6-3-3 6-6 5-4z" fill="currentColor" fill-opacity="0.22"/>
    <path d="M5 13l6 6"/>
    <path d="M6.5 17.5L4 20"/>
  </svg>`,
  warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" fill="currentColor" fill-opacity="0.24"/>
    <line x1="12" y1="9" x2="12" y2="13.5"/>
    <circle cx="12" cy="17" r="1" fill="currentColor"/>
  </svg>`,
  defend: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6l7-3z" fill="currentColor" fill-opacity="0.22"/>
  </svg>`,
  stunned: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="12 2 14.8 8.8 22 9.5 16.5 14.2 18.2 21.4 12 17.6 5.8 21.4 7.5 14.2 2 9.5 9.2 8.8 12 2" fill="currentColor" fill-opacity="0.26"/>
  </svg>`,
  cancelled: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.16"/>
    <path d="M9.5 9.2a2.7 2.7 0 0 1 5.1.8c0 1.8-2.6 2.1-2.6 3.5"/>
    <circle cx="12" cy="17" r="0.9" fill="currentColor"/>
  </svg>`,
};

const dom = {
  battleShell: document.getElementById('battle-shell'),
  turnBadge: document.getElementById('turn-badge'),
  bloodlineBtn: document.getElementById('bloodline-btn'),
  heroGenBadge: document.getElementById('hero-gen-badge'),
  heroTraitIcons: document.getElementById('hero-trait-icons'),
  goldBadge: document.getElementById('gold-badge'),
  devToggle: document.getElementById('dev-toggle'),
  devBar: document.getElementById('dev-bar'),
  devHeirs: document.getElementById('dev-heirs'),
  devBreakPoise: document.getElementById('dev-break-poise'),
  devEnrage: document.getElementById('dev-enrage'),
  devEnergy: document.getElementById('dev-energy'),
  devWin: document.getElementById('dev-win'),
  devLose: document.getElementById('dev-lose'),
  muteBtn: document.getElementById('mute-btn'),
  iconSoundOn: document.getElementById('icon-sound-on'),
  iconSoundOff: document.getElementById('icon-sound-off'),
  resetBtn: document.getElementById('reset-btn'),

  enemyIntent: document.getElementById('enemy-intent'),
  intentIcon: document.getElementById('intent-icon'),
  intentKicker: document.getElementById('intent-kicker'),
  intentName: document.getElementById('intent-name'),
  intentValue: document.getElementById('intent-value'),
  intentSubtag: document.getElementById('intent-subtag'),
  enemyFrame: document.getElementById('enemy-frame'),
  enemyEnragedBadge: document.getElementById('enemy-enraged-badge'),
  enemyWeakBadge: document.getElementById('enemy-weak-badge'),
  enemyBlindBadge: document.getElementById('enemy-blind-badge'),
  enemyStrBadge: document.getElementById('enemy-str-badge'),
  enemyBlockBadge: document.getElementById('enemy-block-badge'),
  enemyBlockValue: document.getElementById('enemy-block-value'),
  enemyBrokenRibbon: document.getElementById('enemy-broken-ribbon'),
  enemyHitFlash: document.getElementById('enemy-hit-flash'),
  poiseBurst: document.getElementById('poise-burst'),
  comicCallout: document.getElementById('comic-callout'),
  heroCallout: document.getElementById('hero-callout'),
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
  heroHudPortrait: document.getElementById('hero-hud-portrait'),
  playerHpTrack: document.querySelector('.player-hp-track'),
  playerHpFill: document.getElementById('player-hp-fill'),
  playerHpTrail: document.getElementById('player-hp-trail'),
  playerHpText: document.getElementById('player-hp-text'),
  playerBlockPill: document.getElementById('player-block-pill'),
  playerBlockText: document.getElementById('player-block-text'),
  playerRipostePill: document.getElementById('player-riposte-pill'),
  playerRiposteCount: document.getElementById('player-riposte-count'),
  playerHeroTag: document.getElementById('player-hero-tag'),
  playerFloats: document.getElementById('player-floats'),
  endTurnBtn: document.getElementById('end-turn-btn'),

  handZone: document.getElementById('hand-zone'),
  cardFan: document.getElementById('card-fan'),

  drawPileBtn: document.getElementById('draw-pile-btn'),
  drawCount: document.getElementById('draw-count'),
  deckCaption: document.getElementById('deck-caption'),
  discardPileBtn: document.getElementById('discard-pile-btn'),
  discardCount: document.getElementById('discard-count'),
  exhaustPileBtn: document.getElementById('exhaust-pile-btn'),
  exhaustCount: document.getElementById('exhaust-count'),

  breakCallout: document.getElementById('break-callout'),
  enrageCallout: document.getElementById('enrage-callout'),
  endModal: document.getElementById('end-modal'),
  endPlaque: document.querySelector('.end-plaque'),
  endCrest: document.getElementById('end-modal-crest'),
  endTitle: document.getElementById('end-modal-title'),
  endSubtitle: document.getElementById('end-modal-subtitle'),
  endReward: document.getElementById('end-modal-reward'),
  statTurns: document.getElementById('stat-turns'),
  statBreaks: document.getElementById('stat-breaks'),
  statBlocked: document.getElementById('stat-blocked'),
  rematchBtn: document.getElementById('rematch-btn'),

  heirModal: document.getElementById('heir-modal'),
  heirGenKicker: document.getElementById('heir-gen-kicker'),
  heirTreasuryPill: document.getElementById('heir-treasury-pill'),
  heirNemesisPill: document.getElementById('heir-nemesis-pill'),
  heirCardsList: document.getElementById('heir-cards-list'),

  bloodlineModal: document.getElementById('bloodline-modal'),
  bloodlineModalClose: document.getElementById('bloodline-modal-close'),
  bloodlineContent: document.getElementById('bloodline-content'),

  pileModal: document.getElementById('pile-modal'),
  pileModalTitle: document.getElementById('pile-modal-title'),
  pileModalNote: document.getElementById('pile-modal-note'),
  pileModalList: document.getElementById('pile-modal-list'),
  pileModalClose: document.getElementById('pile-modal-close'),
};

let bloodline = loadBloodline();
let state = null;
let animateNextDeal = true;
let activeTimers = [];
let comicTimer = null;
let heroCalloutTimer = null;
let lastOutcomeHandled = null;
let lastVictorySummary = null;

function schedule(fn, ms) {
  const id = window.setTimeout(fn, ms);
  activeTimers.push(id);
  return id;
}

function clearTimers() {
  activeTimers.forEach((id) => window.clearTimeout(id));
  activeTimers = [];
  if (comicTimer) {
    window.clearTimeout(comicTimer);
    comicTimer = null;
  }
  if (heroCalloutTimer) {
    window.clearTimeout(heroCalloutTimer);
    heroCalloutTimer = null;
  }
}

function retriggerClass(el, className) {
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

function spawnFloat(container, text, variant, offsetX = 0) {
  const el = document.createElement('span');
  el.className = `float-num ${variant}`;
  el.textContent = text;
  el.style.setProperty('--fx', `${offsetX}px`);
  container.appendChild(el);
  window.setTimeout(() => el.remove(), 960);
}

function showComicCallout(text) {
  if (comicTimer) {
    window.clearTimeout(comicTimer);
    comicTimer = null;
  }
  dom.comicCallout.textContent = text;
  dom.comicCallout.classList.remove('hidden');
  retriggerClass(dom.comicCallout, 'comic-callout');
  comicTimer = window.setTimeout(() => {
    dom.comicCallout.classList.add('hidden');
    comicTimer = null;
  }, 1300);
}

function showHeroCallout(text) {
  if (heroCalloutTimer) {
    window.clearTimeout(heroCalloutTimer);
    heroCalloutTimer = null;
  }
  dom.heroCallout.textContent = text;
  dom.heroCallout.classList.remove('hidden');
  retriggerClass(dom.heroCallout, 'hero-callout');
  heroCalloutTimer = window.setTimeout(() => {
    dom.heroCallout.classList.add('hidden');
    heroCalloutTimer = null;
  }, 1450);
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

function triggerEnrageJuice() {
  sfx.enrageRoar();
  retriggerClass(dom.battleShell, 'shake-heavy');
  retriggerClass(dom.enemyHitFlash, 'flash-enrage');

  dom.enrageCallout.classList.remove('hidden');
  retriggerClass(dom.enrageCallout, 'enrage-callout');
  schedule(() => {
    dom.enrageCallout.classList.add('hidden');
  }, 1650);
}

function syncMuteUI() {
  dom.muteBtn.setAttribute('aria-pressed', String(sfx.muted));
  dom.iconSoundOn.classList.toggle('hidden', sfx.muted);
  dom.iconSoundOff.classList.toggle('hidden', !sfx.muted);
}

function startNewBattle() {
  clearTimers();
  dom.breakCallout.classList.add('hidden');
  dom.enrageCallout.classList.add('hidden');
  dom.comicCallout.classList.add('hidden');
  dom.heroCallout.classList.add('hidden');
  dom.pileModal.classList.add('hidden');
  dom.heirModal.classList.add('hidden');
  dom.bloodlineModal.classList.add('hidden');

  lastOutcomeHandled = null;
  lastVictorySummary = null;
  state = createCombatState(bloodline);
  animateNextDeal = true;

  // Trait #8: Kleptomaniac — steal 15 Gold immediately on Turn 1 (kept even on defeat!)
  if (state.turn1StolenGold > 0) {
    addStolenGold(bloodline, state.turn1StolenGold);
    schedule(() => {
      sfx.coinSteal();
      spawnFloat(dom.playerFloats, `+${state.turn1StolenGold}G YOINK!`, 'gold', 0);
      showHeroCallout('YOINK! +15 GOLD!');
    }, 180);
  } else if (state.soreLoserActive) {
    schedule(() => {
      showHeroCallout('THIS IS FOR LAST GEN!!');
    }, 180);
  }

  for (let i = 0; i < state.hand.length; i += 1) {
    sfx.cardDraw(i * 0.05);
  }
  renderAll();
}

function renderTopBloodline() {
  const hero = state.hero;
  dom.heroGenBadge.textContent = `GEN ${toRoman(hero.generation)}`;
  dom.heroTraitIcons.textContent = hero.traits
    .map((id) => HEIR_TRAITS[id]?.icon || '')
    .join('');
  dom.goldBadge.textContent = `${bloodline.gold}G`;
  dom.playerHeroTag.textContent = hero.name.split(' ')[0];
  if (dom.heroHudPortrait && hero.look) {
    dom.heroHudPortrait.innerHTML = renderBrawlerSVG(hero.look, 'bust');
    dom.heroHudPortrait.setAttribute(
      'aria-label',
      `${hero.name} (${describeBrawlerLook(hero.look)})`
    );
  }
}

function renderEnemy() {
  const { enemy } = state;
  const intent = getCurrentIntent(state);
  const needsSquint = hasTrait(state.hero, 'forgot_glasses') && !state.intentRevealed;

  // Intent banner
  const bannerClasses = ['intent-banner', `intent-${intent.type}`];
  if (intent.warning && !enemy.weak && !enemy.blind) bannerClasses.push('intent-warning');
  if (needsSquint) bannerClasses.push('intent-squintable');
  dom.enemyIntent.className = bannerClasses.join(' ');
  dom.intentIcon.innerHTML = intent.warning
    ? INTENT_ICONS.warning
    : (INTENT_ICONS[intent.type] || INTENT_ICONS.attack);
  dom.intentKicker.textContent = needsSquint ? 'TAP TO SQUINT 👓' : 'INTENT';
  dom.intentName.textContent = intent.name;
  dom.intentValue.textContent = intent.tag;

  // Trait #6: Forgot Their Glasses — blur intent numbers until tapped!
  dom.intentValue.classList.toggle('is-blurred', needsSquint);
  dom.intentSubtag.classList.toggle('is-blurred', needsSquint);

  if (intent.subtag) {
    dom.intentSubtag.textContent = intent.subtag;
    dom.intentSubtag.classList.remove('hidden');
  } else {
    dom.intentSubtag.classList.add('hidden');
  }

  // Battlefield frame states
  dom.enemyFrame.classList.toggle('is-broken', enemy.broken);
  dom.enemyFrame.classList.toggle('is-enraged', enemy.enraged);
  dom.enemyBrokenRibbon.classList.toggle('hidden', !enemy.broken);

  // Boss mini HUD badges
  dom.enemyEnragedBadge.classList.toggle('hidden', !enemy.enraged);
  dom.enemyWeakBadge.classList.toggle('hidden', !enemy.weak);
  dom.enemyBlindBadge.classList.toggle('hidden', !enemy.blind);

  dom.enemyStrBadge.classList.toggle('hidden', enemy.strength <= 0);
  dom.enemyStrBadge.textContent = `+${enemy.strength} STR`;

  dom.enemyBlockBadge.classList.toggle('hidden', enemy.block <= 0);
  dom.enemyBlockValue.textContent = String(enemy.block);

  // Enemy HP (130 max)
  const hpPct = (enemy.hp / enemy.maxHp) * 100;
  dom.enemyHpFill.style.width = `${hpPct}%`;
  dom.enemyHpTrail.style.width = `${hpPct}%`;
  dom.enemyHpText.textContent = `${enemy.hp} / ${enemy.maxHp} HP`;
  dom.enemyHpTrack.setAttribute('aria-valuenow', String(enemy.hp));

  // Dynamic Poise Pips (4 normally, 5 with No Indoor Voice!)
  const existingPips = dom.poisePips.querySelectorAll('.poise-pip');
  if (existingPips.length !== enemy.maxPoise) {
    dom.poisePips.innerHTML = '';
    for (let i = 0; i < enemy.maxPoise; i += 1) {
      const pip = document.createElement('span');
      pip.className = 'poise-pip active';
      pip.dataset.pip = String(i);
      dom.poisePips.appendChild(pip);
    }
  }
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
  dom.playerHpTrack.setAttribute('aria-valuemax', String(player.maxHp));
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
    const displayName = formatCardTitle(state, selected.def.name);
    const effCost = getEffectiveCardCost(state, selected.def);

    dom.combatLog.classList.add('hidden');
    dom.playPrompt.classList.remove('hidden');

    if (selected.def.unplayable) {
      dom.selectedCardTitle.textContent = displayName;
      dom.selectedCardMeta.textContent = 'Unplayable Kleptomaniac baggage!';
      dom.playSelectedBtn.disabled = true;
      dom.playSelectedBtn.textContent = 'STUCK';
    } else {
      dom.selectedCardTitle.textContent = `${displayName} (${effCost}⚡)`;
      dom.selectedCardMeta.textContent = playable
        ? `${selected.def.signature ? '★ SIGNATURE · ' : ''}${selected.def.gearName} · Tap card or Play`
        : `Need ${effCost} Energy (have ${state.player.energy})`;
      dom.playSelectedBtn.disabled = !playable;
      dom.playSelectedBtn.textContent = playable ? (selected.def.id === 'dazzled' ? 'CLEAR' : 'PLAY') : 'LOW ⚡';
    }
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

  const isCaffeinated = hasTrait(state.hero, 'caffeinated');
  const isCrooked = hasTrait(state.hero, 'two_left_feet');

  dom.cardFan.classList.toggle('is-caffeinated', isCaffeinated);
  dom.cardFan.classList.toggle('is-crooked', isCrooked);

  const spacing = count <= 3 ? 98 : count === 4 ? 87 : 69;
  const angleStep = count <= 2 ? 2.2 : count <= 4 ? 2.4 : 2.1;

  // Quirky crooked offsets for "Two Left Feet"
  const crookedRots = [-3.2, 4.1, -3.8, 2.9, -2.5];
  const crookedYs = [7, -6, 9, -4, 6];

  dom.cardFan.innerHTML = '';

  hand.forEach((cardInstance, index) => {
    const def = cardInstance.def;
    const rel = index - mid;
    const tx = Math.round(rel * spacing);
    const baseTy = Math.round(rel * rel * 3.2);
    const ty = isCrooked ? baseTy + crookedYs[index % crookedYs.length] : baseTy;
    const baseRot = rel * angleStep;
    const rot = Number((isCrooked ? baseRot + crookedRots[index % crookedRots.length] : baseRot).toFixed(2));
    const isSelected = state.selectedUid === cardInstance.uid;
    const playable = canPlayCard(state, cardInstance);
    const effCost = getEffectiveCardCost(state, def);
    const discounted = !def.unplayable && effCost < def.cost;
    const titleText = formatCardTitle(state, def.name);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tarot-card';
    btn.id = `hand-card-${index}`;
    btn.dataset.uid = cardInstance.uid;
    btn.dataset.cardId = def.id;
    btn.dataset.type = def.type;
    if (def.signature) btn.dataset.signature = 'true';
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
    btn.style.setProperty('--jitter-delay', `${index * 95}ms`);
    btn.setAttribute('aria-pressed', String(isSelected));
    btn.setAttribute('aria-label', `${titleText}, ${def.unplayable ? 'Unplayable' : `${effCost} Energy`}`);

    const footerContent = isSelected
      ? (def.unplayable
        ? '<span>UNPLAYABLE</span>'
        : playable
          ? (def.id === 'dazzled' ? '<span>TAP TO CLEAR</span>' : '<span>TAP TO PLAY</span>')
          : '<span>LOW ENERGY</span>')
      : `<span>${def.numeral}</span><span>${def.gearSlot}</span>`;

    const signatureBadge = def.signature
      ? '<span class="signature-badge" aria-hidden="true">SIGNATURE</span>'
      : '';

    const costLabel = def.unplayable ? '✖' : String(effCost);
    const costExtraClass = discounted ? ' cost-discounted' : '';

    btn.innerHTML = `
      ${signatureBadge}
      <span class="card-cost${costExtraClass}" aria-hidden="true"><span class="card-cost-num">${costLabel}</span></span>
      <div class="card-head">
        <span class="card-title">${titleText}</span>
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
  const totalDeckSize =
    state.drawPile.length + state.hand.length + state.discardPile.length + state.exhaustPile.length;
  dom.drawCount.textContent = String(state.drawPile.length);
  dom.discardCount.textContent = String(state.discardPile.length);
  dom.exhaustCount.textContent = String(state.exhaustPile.length);
  dom.exhaustPileBtn.classList.toggle('hidden', state.exhaustPile.length === 0);
  dom.deckCaption.textContent = `${totalDeckSize}-CARD BRAWLER DECK`;
}

function handleOutcomePersistence() {
  if (state.phase === 'victory' && lastOutcomeHandled !== 'victory') {
    lastOutcomeHandled = 'victory';
    lastVictorySummary = recordVictory(bloodline, 'Nambour');
  } else if (state.phase === 'defeat' && lastOutcomeHandled !== 'defeat') {
    lastOutcomeHandled = 'defeat';
    recordHeroDeath(bloodline, state.enemy.name);
  }
}

function renderEndModal() {
  const ended = state.phase === 'victory' || state.phase === 'defeat';
  dom.endModal.classList.toggle('hidden', !ended);
  if (!ended) return;

  handleOutcomePersistence();
  renderTopBloodline();

  const isVictory = state.phase === 'victory';
  dom.endPlaque.classList.toggle('defeat', !isVictory);
  dom.endCrest.textContent = isVictory ? '★' : '☠';

  if (isVictory) {
    dom.endTitle.textContent = 'Overlord Toppled!';
    dom.endSubtitle.textContent = `${state.hero.name} (Gen ${toRoman(state.hero.generation)}) defeated Varek!`;
    if (lastVictorySummary) {
      const bonusTxt = lastVictorySummary.glassesBonus ? ' (+30% Glasses Bonus!)' : '';
      const heirloomTxt = lastVictorySummary.newHeirloom
        ? ` · Heirloom: ${lastVictorySummary.newHeirloom.name}`
        : '';
      dom.endReward.textContent = `+${lastVictorySummary.goldEarned} Gold${bonusTxt}${heirloomTxt}`;
      dom.endReward.classList.remove('hidden');
    }
    dom.rematchBtn.textContent = 'Fight Again!';
  } else {
    dom.endTitle.textContent = `Gen ${toRoman(state.hero.generation)} Fallen!`;
    dom.endSubtitle.textContent = `${state.hero.name} was slain permanently by Varek. Your bloodline endures!`;
    dom.endReward.textContent = `Treasury Kept: ${bloodline.gold}G · Varek is now a Nemesis!`;
    dom.endReward.classList.remove('hidden');
    dom.rematchBtn.textContent = 'Choose Next Heir';
  }

  dom.statTurns.textContent = String(state.turn);
  dom.statBreaks.textContent = String(state.stats.poiseBreaks);
  dom.statBlocked.textContent = String(state.stats.damageBlocked);
}

function openHeirSelection(nextGenNumber = bloodline.generation + 1) {
  dom.endModal.classList.add('hidden');
  dom.bloodlineModal.classList.add('hidden');
  dom.pileModal.classList.add('hidden');

  const varekNemesis = Boolean(bloodline.nemesis?.varekKilledPrevGen);
  const candidates = generateHeirCandidates(nextGenNumber, varekNemesis);

  dom.heirGenKicker.textContent = `GENERATION ${toRoman(nextGenNumber)} · CHOOSE YOUR HEIR`;
  dom.heirTreasuryPill.textContent = `💰 ${bloodline.gold}G Treasury`;
  dom.heirNemesisPill.classList.toggle('hidden', !varekNemesis);

  dom.heirCardsList.innerHTML = '';

  candidates.forEach((heir, idx) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'heir-card';
    card.id = `heir-choice-${idx}`;

    const traitsMarkup = heir.traits
      .map((traitId) => {
        const t = HEIR_TRAITS[traitId];
        const soreActive = traitId === 'sore_loser' && varekNemesis;
        return `
          <div class="heir-trait-row${soreActive ? ' trait-vengeance' : ''}">
            <div class="heir-trait-head">
              <span class="heir-trait-icon">${t.icon}</span>
              <span class="heir-trait-name">${t.name}</span>
              ${soreActive ? '<span class="vengeance-tag">ACTIVE!</span>' : ''}
            </div>
            <p class="heir-trait-desc">${t.tagline}</p>
          </div>
        `;
      })
      .join('');

    card.innerHTML = `
      <div class="heir-card-layout">
        <div class="heir-portrait-col">
          <div class="heir-portrait-frame">
            ${renderBrawlerSVG(heir.look, 'full')}
          </div>
          <span class="heir-look-tag">${describeBrawlerLook(heir.look)}</span>
        </div>
        <div class="heir-info-col">
          <div class="heir-card-top">
            <div class="heir-identity">
              <span class="heir-name">${heir.name}</span>
              <span class="heir-class">${heir.className}</span>
            </div>
            <span class="heir-hp-badge">♥ ${heir.maxHp}</span>
          </div>
          <div class="heir-traits-wrap">${traitsMarkup}</div>
          <div class="heir-select-cta">SELECT HEIR →</div>
        </div>
      </div>
    `;

    card.addEventListener('click', () => {
      sfx.cardSelect();
      crownHeir(bloodline, heir);
      startNewBattle();
    });

    dom.heirCardsList.appendChild(card);
  });

  dom.heirModal.classList.remove('hidden');
}

function openBloodlineModal() {
  const hero = state.hero;
  const traitHtml = hero.traits
    .map((id) => {
      const t = HEIR_TRAITS[id];
      return `
        <div class="ledger-trait">
          <strong>${t.icon} ${t.name}</strong>
          <span>${t.tagline}</span>
        </div>
      `;
    })
    .join('');

  const heirloomsHtml = bloodline.heirlooms.length > 0
    ? bloodline.heirlooms
      .map(
        (h) => `
          <div class="ledger-row">
            <strong>🏅 ${h.name}</strong>
            <span>${h.location} · Gen ${toRoman(h.generation)} · ${h.date}</span>
          </div>
        `
      )
      .join('')
    : '<p class="ledger-empty">Defeat Varek to claim your first Family Heirloom.</p>';

  const fallenHtml = bloodline.fallen.length > 0
    ? bloodline.fallen
      .map(
        (f) => `
          <div class="ledger-row fallen-row">
            <strong>☠ ${f.name} (Gen ${toRoman(f.generation)})</strong>
            <span>${f.className} · Slain by ${f.slainBy}</span>
          </div>
        `
      )
      .join('')
    : '<p class="ledger-empty">No fallen ancestors yet.</p>';

  dom.bloodlineContent.innerHTML = `
    <div class="ledger-section">
      <div class="ledger-hero-banner">
        <div class="ledger-portrait-frame">${renderBrawlerSVG(hero.look, 'full')}</div>
        <div class="ledger-hero-meta">
          <div class="ledger-hero-head">
            <span>${hero.name}</span>
            <span class="ledger-gold">💰 ${bloodline.gold}G</span>
          </div>
          <div class="ledger-sub">Gen ${toRoman(hero.generation)} · ${hero.className} · ${hero.maxHp} HP</div>
          <div class="ledger-look-caption">${describeBrawlerLook(hero.look)}</div>
        </div>
      </div>
      ${traitHtml}
    </div>
    <div class="ledger-section">
      <h3 class="ledger-heading">Family Heirlooms</h3>
      ${heirloomsHtml}
    </div>
    <div class="ledger-section">
      <h3 class="ledger-heading">Fallen Bloodline</h3>
      ${fallenHtml}
    </div>
    <button id="ledger-retire-btn" class="rematch-btn ledger-btn" type="button">Retire &amp; Preview Heirs</button>
  `;

  const retireBtn = document.getElementById('ledger-retire-btn');
  if (retireBtn) {
    retireBtn.addEventListener('click', () => {
      openHeirSelection(bloodline.generation + 1);
    });
  }

  dom.bloodlineModal.classList.remove('hidden');
}

function renderAll() {
  renderTopBloodline();
  renderEnemy();
  renderPlayer();
  renderConduit();
  renderHand();
  renderPiles();
  renderEndModal();
}

function handleCardEvents(events) {
  let brokePoise = false;
  let enragedNow = false;

  events.forEach((evt) => {
    switch (evt.type) {
      case 'dazzled_cleared':
        sfx.dazzledSparkle();
        spawnFloat(dom.playerFloats, 'CLEARED!', 'block', 0);
        break;

      case 'enemy_block_stripped':
        spawnFloat(dom.enemyFloats, `-${evt.amount} BLK!`, 'block', 34);
        break;

      case 'player_block':
        sfx.blockClang();
        spawnFloat(dom.playerFloats, `+${evt.amount} BLOCK`, 'block', 0);
        break;

      case 'bad_knees_crack':
        schedule(() => {
          sfx.kneeCrack();
          spawnFloat(dom.playerFloats, '-1 🦴', 'player-dmg', -34);
        }, 70);
        break;

      case 'intent_cancelled':
        if (evt.reason === 'distracted') {
          sfx.distractWhoosh();
        }
        break;

      case 'enemy_damaged':
        if (evt.sfxKind === 'chair') {
          sfx.chairClang();
          retriggerClass(dom.battleShell, 'shake-heavy');
        } else if (evt.sfxKind === 'trolley') {
          sfx.trolleyCrash();
          retriggerClass(dom.battleShell, 'shake-heavy');
        } else if (evt.sfxKind === 'slap') {
          sfx.slapDisrespect();
          retriggerClass(dom.battleShell, 'shake-light');
        } else if (evt.sfxKind === 'low_blow') {
          sfx.lowBlow();
          retriggerClass(dom.battleShell, 'shake-heavy');
        } else if (evt.sfxKind === 'dirty_jab') {
          sfx.dirtyJab();
          retriggerClass(dom.battleShell, 'shake-light');
        } else {
          sfx.punchHit(true);
          retriggerClass(dom.battleShell, 'shake-light');
        }
        retriggerClass(dom.enemyHitFlash, 'flash-hit');
        retriggerClass(dom.enemyFrame, 'enemy-recoil');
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

      case 'kebab_blast':
        schedule(() => {
          sfx.kebabFart();
          spawnFloat(
            dom.enemyFloats,
            evt.hpLost > 0 ? `-${evt.hpLost} 💨` : `${evt.blocked} GAS`,
            'kebab-green',
            -38
          );
        }, 140);
        break;

      case 'enemy_debuff':
        spawnFloat(
          dom.enemyFloats,
          evt.debuff === 'blind' ? 'BLIND!' : 'WEAK!',
          'status',
          -34
        );
        break;

      case 'comic_callout':
        showComicCallout(evt.text);
        break;

      case 'hero_callout':
        showHeroCallout(evt.text);
        break;

      case 'poise_damaged':
        if (!events.some((e) => e.type === 'poise_broken')) {
          sfx.poiseCrack();
          spawnFloat(dom.enemyFloats, `-${evt.pipsLost} POISE`, 'poise', 38);
        }
        break;

      case 'poise_broken':
        brokePoise = true;
        break;

      case 'enemy_enraged':
        enragedNow = true;
        break;

      case 'energy_gained':
        sfx.catchBreath();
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

      case 'defeat':
        schedule(() => sfx.defeat(), 220);
        break;

      default:
        break;
    }
  });

  if (enragedNow) {
    triggerEnrageJuice();
  } else if (brokePoise) {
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

  schedule(() => {
    const events = resolveEnemyAction(state);
    let brokeOnRiposte = false;
    let enragedOnRiposte = false;

    events.forEach((evt) => {
      switch (evt.type) {
        case 'enemy_stun_skipped':
          spawnFloat(dom.enemyFloats, 'STUNNED', 'stun', 0);
          break;

        case 'enemy_cancelled_skipped':
          sfx.distractWhoosh();
          showComicCallout(evt.callout || 'HUH?!');
          spawnFloat(dom.enemyFloats, 'CANCELLED!', 'poise', 0);
          break;

        case 'comic_callout':
          showComicCallout(evt.text);
          break;

        case 'hero_callout':
          showHeroCallout(evt.text);
          break;

        case 'enemy_flex':
          sfx.blockClang();
          schedule(() => sfx.dazzledSparkle(), 130);
          spawnFloat(dom.enemyFloats, `+${evt.block} BLK`, 'block', -28);
          if (evt.strengthGain > 0) {
            spawnFloat(dom.enemyFloats, `+${evt.strengthGain} STR`, 'str', 30);
          }
          break;

        case 'enemy_attack':
          retriggerClass(dom.enemyFrame, 'enemy-lunge');
          retriggerClass(dom.battleShell, evt.hpLost > 0 ? 'shake-heavy' : 'shake-light');
          sfx.enemyHit(evt.blocked > 0);
          if (evt.hpLost > 0) {
            spawnFloat(dom.playerFloats, `-${evt.hpLost}`, 'player-dmg', -18);
          }
          if (evt.blocked > 0) {
            spawnFloat(dom.playerFloats, `BLK ${evt.blocked}`, 'block', 26);
          }
          if (evt.addedDazzled) {
            schedule(() => {
              sfx.dazzledSparkle();
              spawnFloat(dom.playerFloats, '+1 DAZZLED!', 'status', 0);
            }, 180);
          } else if (evt.immuneToDazzled) {
            schedule(() => {
              spawnFloat(dom.playerFloats, 'NO GLASSES: IMMUNE!', 'gold', 0);
            }, 180);
          }
          break;

        case 'enemy_enraged':
          enragedOnRiposte = true;
          break;

        case 'riposte_counter':
          schedule(() => {
            sfx.counterPunch();
            retriggerClass(dom.enemyHitFlash, 'flash-hit');
            retriggerClass(dom.enemyFrame, 'enemy-recoil');
            spawnFloat(
              dom.enemyFloats,
              `COUNTER -${evt.hpLost || evt.finalDamage}`,
              evt.boosted ? 'dmg-boost' : 'dmg',
              0
            );
            if (evt.triggeredEnrage) {
              triggerEnrageJuice();
            } else if (evt.brokenNow) {
              triggerPoiseBreakJuice();
            } else if (evt.pipsLost > 0) {
              sfx.poiseCrack();
              spawnFloat(dom.enemyFloats, `-${evt.pipsLost} POISE`, 'poise', 36);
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

    const nextTurnDelay = enragedOnRiposte
      ? 1450
      : brokeOnRiposte
        ? 1050
        : events.some((e) => e.type === 'riposte_counter')
          ? 780
          : 640;

    schedule(() => {
      const startEvents = startNextPlayerTurn(state);
      const drawEvt = startEvents.find((e) => e.type === 'player_turn_started');
      animateNextDeal = true;
      if (drawEvt?.bonusEnergy > 0) {
        retriggerClass(dom.energyOrb, 'pulse');
      }
      if (drawEvt) {
        for (let i = 0; i < drawEvt.drawnCount; i += 1) {
          sfx.cardDraw(i * 0.055);
        }
      }
      renderAll();
    }, nextTurnDelay);
  }, 340);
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
    if (card.def.type === 'status' || card.def.type === 'junk') li.classList.add('pile-item-status');
    if (card.def.signature) li.classList.add('pile-item-signature');
    const titleStr = formatCardTitle(state, card.def.name);
    const costStr = card.def.unplayable ? '✖' : String(card.def.cost);
    li.innerHTML = `
      <div class="pile-item-left">
        <span class="pile-item-cost">${costStr}</span>
        <span class="pile-item-name">${titleStr}</span>
      </div>
      <span class="pile-item-slot">${card.def.signature ? '★ SIGNATURE' : card.def.gearSlot}</span>
    `;
    dom.pileModalList.appendChild(li);
  });

  dom.pileModal.classList.remove('hidden');
}

// Event Listeners
dom.enemyIntent.addEventListener('click', (e) => {
  e.stopPropagation();
  if (hasTrait(state.hero, 'forgot_glasses') && !state.intentRevealed) {
    state.intentRevealed = true;
    sfx.squintClick();
    showHeroCallout('*SQUINTS HARD*');
    renderEnemy();
  }
});

dom.playSelectedBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (state.selectedUid) {
    executePlayCard(state.selectedUid);
  }
});

dom.endTurnBtn.addEventListener('click', onEndTurn);

dom.rematchBtn.addEventListener('click', () => {
  if (state.phase === 'defeat') {
    openHeirSelection(bloodline.generation + 1);
  } else {
    startNewBattle();
  }
});

dom.resetBtn.addEventListener('click', startNewBattle);
dom.bloodlineBtn.addEventListener('click', openBloodlineModal);
dom.heroHudPortrait.addEventListener('click', (e) => {
  e.stopPropagation();
  openBloodlineModal();
});

dom.muteBtn.addEventListener('click', () => {
  sfx.toggleMute();
  syncMuteUI();
  if (!sfx.muted) sfx.cardSelect();
});

dom.devToggle.addEventListener('click', () => {
  const open = dom.devBar.classList.toggle('hidden');
  dom.devToggle.setAttribute('aria-expanded', String(!open));
});

dom.devHeirs.addEventListener('click', () => {
  openHeirSelection(bloodline.generation + 1);
});

dom.devBreakPoise.addEventListener('click', () => {
  const evts = devForcePoiseBreak(state);
  if (evts) {
    triggerPoiseBreakJuice();
    renderAll();
  }
});

dom.devEnrage.addEventListener('click', () => {
  const evts = devTriggerEnrage(state);
  if (evts) {
    triggerEnrageJuice();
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
  openPileModal('Discard Pile', 'Recently played, discarded, or status cards.', state.discardPile, false);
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

dom.bloodlineModalClose.addEventListener('click', () => {
  dom.bloodlineModal.classList.add('hidden');
});

dom.bloodlineModal.addEventListener('click', (e) => {
  if (e.target === dom.bloodlineModal) {
    dom.bloodlineModal.classList.add('hidden');
  }
});

dom.battleShell.addEventListener('click', () => {
  if (state.selectedUid) {
    state.selectedUid = null;
    renderConduit();
    renderHand();
  }
});

// Initial render
syncMuteUI();
startNewBattle();
