// Phase 3 Controller: Arrival-First GPS, Weekly Escalation, Nemesis Memory,
// Provenance Wardrobe, Parchment Territory Ledger + Full Phase 1/2 Combat & Bloodlines

import { sfx } from './sfx.js';
import {
  addStolenGold,
  BLOODLINE_LORE,
  buyGymUpgrade,
  crownHeir,
  generateHeirCandidates,
  getCardRecruitCost,
  getCardUpgradeCost,
  getGymUpgradeCost,
  getHeirPortrait,
  getHeroMaxHp,
  getPreFightRitual,
  grantRedactedDossierReward,
  GYM_UPGRADES,
  hasTrait,
  HEIR_TRAITS,
  loadBloodline,
  PRE_FIGHT_RITUALS,
  recordHeroDeath,
  recordStreetAmbushLoss,
  recordVictory,
  recruitCardToHeroDeck,
  restAtSanctuary,
  saveBloodline,
  selectPreFightRitual,
  toRoman,
  upgradeHeroDeckCard,
} from './bloodline.js';
import {
  CARD_DEFINITIONS,
  getCardBaseCost,
  getCardDisplayName,
  RECRUITABLE_CARD_IDS,
} from './cards.js';
import {
  advanceEnemyWave,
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
import {
  ARENA_BACKDROPS,
  buildRareFixerConfig,
  buildRareFixerQueue,
  getArenaForTier,
  getMerchantById,
  getStreetMisfitById,
  getTierMeta,
} from './enemies.js';
import { haptics } from './haptics.js';
import { describeBrawlerLook } from './portrait.js';
import {
  downloadTrophyCardPng,
  renderHeirTrophyCard,
  shareOrDownloadTrophyCard,
} from './trophyCard.js';
import {
  detectRealLocation,
  ensureTerritory,
  formatDurationShort,
  getActiveNemesis,
  getActiveOverlordPreview,
  getCellCooldownRemainingMs,
  getCurrentWeekKey,
  getEquippedCosmeticItems,
  getNextMondayResetLabel,
  getSuburbOverlordSummary,
  isSuburbSecured,
  loadWorld,
  markCellVisited,
  recordNemesisKill,
  resolveOverlordVictoryInWorld,
  rollArrivalEncounter,
  saveWorld,
  spoofWorldLocation,
  toggleCosmeticEquip,
  triggerWeeklyBossWipe,
} from './world.js';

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
  gpsRefreshBtn: document.getElementById('gps-refresh-btn'),
  backArrivalBtn: document.getElementById('back-arrival-btn'),
  bloodlineBtn: document.getElementById('bloodline-btn'),
  heroGenBadge: document.getElementById('hero-gen-badge'),
  heroTraitIcons: document.getElementById('hero-trait-icons'),
  goldBadge: document.getElementById('gold-badge'),

  devToggle: document.getElementById('dev-toggle'),
  devBar: document.getElementById('dev-bar'),
  devCombatRow: document.getElementById('dev-combat-row'),
  devGpsNambour: document.getElementById('dev-gps-nambour'),
  devGpsShinjuku: document.getElementById('dev-gps-shinjuku'),
  devGpsIstanbul: document.getElementById('dev-gps-istanbul'),
  devGpsRandom: document.getElementById('dev-gps-random'),
  devForceEncounter: document.getElementById('dev-force-encounter'),
  devSpawnFixer: document.getElementById('dev-spawn-fixer'),
  devGrantIntel: document.getElementById('dev-grant-intel'),
  devWeeklyWipe: document.getElementById('dev-weekly-wipe'),
  devHeirs: document.getElementById('dev-heirs'),
  devBreakPoise: document.getElementById('dev-break-poise'),
  devEnrage: document.getElementById('dev-enrage'),
  devEnergy: document.getElementById('dev-energy'),
  devWin: document.getElementById('dev-win'),
  devLose: document.getElementById('dev-lose'),

  hapticsBtn: document.getElementById('haptics-btn'),
  iconHapticsOn: document.getElementById('icon-haptics-on'),
  iconHapticsOff: document.getElementById('icon-haptics-off'),
  muteBtn: document.getElementById('mute-btn'),
  iconSoundOn: document.getElementById('icon-sound-on'),
  iconSoundOff: document.getElementById('icon-sound-off'),

  viewArrival: document.getElementById('view-arrival'),
  viewGym: document.getElementById('view-gym'),
  viewWardrobe: document.getElementById('view-wardrobe'),
  viewLedger: document.getElementById('view-ledger'),
  viewCombat: document.getElementById('view-combat'),
  arrivalContent: document.getElementById('arrival-content'),
  gymContent: document.getElementById('gym-content'),
  wardrobeContent: document.getElementById('wardrobe-content'),
  ledgerContent: document.getElementById('ledger-content'),

  hubNav: document.getElementById('hub-nav'),
  tabArrival: document.getElementById('tab-arrival'),
  tabGym: document.getElementById('tab-gym'),
  tabWardrobe: document.getElementById('tab-wardrobe'),
  tabLedger: document.getElementById('tab-ledger'),

  combatArenaBg: document.getElementById('combat-arena-bg'),
  combatEnemyName: document.getElementById('combat-enemy-name'),
  enemyWavePill: document.getElementById('enemy-wave-pill'),
  enemyWaveTrack: document.getElementById('enemy-wave-track'),
  bossArtFrame: document.querySelector('.stage-boss-art-frame'),
  enemyPortraitImg: document.getElementById('enemy-portrait-img'),
  enemySoftMissingCard: document.getElementById('enemy-soft-missing-card'),
  enemySoftMissingName: document.getElementById('enemy-soft-missing-name'),
  enemyHpHalfMarker: document.getElementById('enemy-hp-half-marker'),
  enemyIntent: document.getElementById('enemy-intent'),
  intentIcon: document.getElementById('intent-icon'),
  intentKicker: document.getElementById('intent-kicker'),
  intentName: document.getElementById('intent-name'),
  intentValue: document.getElementById('intent-value'),
  intentSubtag: document.getElementById('intent-subtag'),
  enemyFrame: document.getElementById('enemy-frame'),
  enemyEnragedBadge: document.getElementById('enemy-enraged-badge'),
  enemyOffBalanceBadge: document.getElementById('enemy-offbalance-badge'),
  enemyWeakBadge: document.getElementById('enemy-weak-badge'),
  enemyMuzzledBadge: document.getElementById('enemy-muzzled-badge'),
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
  playerPumpPill: document.getElementById('player-pump-pill'),
  playerDiscountPill: document.getElementById('player-discount-pill'),
  playerRipostePill: document.getElementById('player-riposte-pill'),
  playerRiposteCount: document.getElementById('player-riposte-count'),
  playerRitualPill: document.getElementById('player-ritual-pill'),
  playerRitualIcon: document.getElementById('player-ritual-icon'),
  playerRitualLabel: document.getElementById('player-ritual-label'),
  ritualTooltip: document.getElementById('ritual-tooltip'),
  ritualTooltipIcon: document.getElementById('ritual-tooltip-icon'),
  ritualTooltipName: document.getElementById('ritual-tooltip-name'),
  ritualTooltipState: document.getElementById('ritual-tooltip-state'),
  ritualTooltipDesc: document.getElementById('ritual-tooltip-desc'),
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
  endShareTrophyBtn: document.getElementById('end-share-trophy-btn'),
  endWardrobeBtn: document.getElementById('end-wardrobe-btn'),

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

  trophyModal: document.getElementById('trophy-modal'),
  trophyModalTitle: document.getElementById('trophy-modal-title'),
  trophyModalClose: document.getElementById('trophy-modal-close'),
  trophyCardPreview: document.getElementById('trophy-card-preview'),
  trophyShareNote: document.getElementById('trophy-share-note'),
  trophyShareBtn: document.getElementById('trophy-share-btn'),
  trophyDownloadBtn: document.getElementById('trophy-download-btn'),
};

let bloodline = loadBloodline();
let world = loadWorld();
let activeScreen = 'arrival'; // 'arrival' | 'wardrobe' | 'ledger' | 'combat'
let state = null; // active combat state when in 'combat'
let animateNextDeal = true;
let activeTimers = [];
let comicTimer = null;
let heroCalloutTimer = null;
let lastOutcomeHandled = null;
let lastOutcomeSummary = null;
let gpsToast = '';
let ritualTooltipOpen = false;
let currentTrophyBundle = null;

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
  }, 1550);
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
  haptics.poiseBreak();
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
  const sfxOn = sfx.enabled;
  dom.muteBtn.setAttribute('aria-pressed', String(!sfxOn));
  dom.iconSoundOn.classList.toggle('hidden', !sfxOn);
  dom.iconSoundOff.classList.toggle('hidden', sfxOn);
  dom.muteBtn.classList.toggle('is-off', !sfxOn);

  const gymSfxBtn = document.getElementById('gym-sfx-toggle');
  if (gymSfxBtn) {
    gymSfxBtn.setAttribute('aria-pressed', String(sfxOn));
    gymSfxBtn.classList.toggle('is-on', sfxOn);
    gymSfxBtn.classList.toggle('is-off', !sfxOn);
    gymSfxBtn.textContent = sfxOn ? '🔊 SFX ON' : '🔇 SFX OFF';
  }
}

function syncHapticsUI() {
  dom.hapticsBtn.setAttribute('aria-pressed', String(haptics.enabled));
  dom.iconHapticsOn.classList.toggle('hidden', !haptics.enabled);
  dom.iconHapticsOff.classList.toggle('hidden', haptics.enabled);
  dom.hapticsBtn.classList.toggle('is-off', !haptics.enabled);

  const gymHapticsBtn = document.getElementById('gym-haptics-toggle');
  if (gymHapticsBtn) {
    gymHapticsBtn.setAttribute('aria-pressed', String(haptics.enabled));
    gymHapticsBtn.classList.toggle('is-on', haptics.enabled);
    gymHapticsBtn.classList.toggle('is-off', !haptics.enabled);
    gymHapticsBtn.textContent = haptics.enabled ? '📳 HAPTICS ON' : '📴 HAPTICS OFF';
  }
}

async function openTrophyCardModal(status = 'active', slainBy = null) {
  const hero = bloodline.currentHero;
  if (!hero) return;
  haptics.tap();
  sfx.cardSelect();

  dom.trophyModalTitle.textContent = status === 'fallen' ? 'Fallen Heir Trophy Card' : 'Heir Trophy Card';
  dom.trophyShareNote.textContent = 'Rendering 1080×1350 Collector Edition card…';
  dom.trophyShareBtn.disabled = true;
  dom.trophyDownloadBtn.disabled = true;
  dom.trophyModal.classList.remove('hidden');

  try {
    const rendered = await renderHeirTrophyCard({
      hero,
      world,
      status,
      slainBy,
    });
    currentTrophyBundle = { ...rendered, hero, status };
    dom.trophyCardPreview.src = rendered.dataUrl;
    dom.trophyShareNote.textContent = `${rendered.width}×${rendered.height} PNG ready · Tap Share or Save!`;
    dom.trophyShareBtn.disabled = false;
    dom.trophyDownloadBtn.disabled = false;
  } catch {
    dom.trophyShareNote.textContent = 'Could not render Trophy Card preview.';
  }
}

function renderWardrobeBadgesHtml(worldState, maxBadges = 3) {
  const items = getEquippedCosmeticItems(worldState);
  if (items.length === 0) return '';
  return `
    <div class="wardrobe-badge-row" aria-label="Equipped Wardrobe Heirlooms">
      ${items
        .slice(0, maxBadges)
        .map((item) => `<span class="wardrobe-mini-badge">🏅 ${item.name}</span>`)
        .join('')}
    </div>
  `;
}

function renderTopBloodline() {
  const hero = bloodline.currentHero;
  dom.heroGenBadge.textContent = `GEN ${toRoman(hero.generation)}`;
  dom.heroTraitIcons.textContent = hero.traits
    .map((id) => HEIR_TRAITS[id]?.icon || '')
    .join('');
  dom.goldBadge.textContent = `${bloodline.gold}G`;
  dom.playerHeroTag.textContent = hero.name.split(' ')[0];

  if (dom.heroHudPortrait) {
    const portraitSrc = getHeirPortrait(hero);
    dom.heroHudPortrait.innerHTML = `<img src="${portraitSrc}" alt="${hero.name}" class="heir-illustrated-img stage-heir-img" draggable="false" />`;
    dom.heroHudPortrait.setAttribute(
      'aria-label',
      `${hero.name} (${hero.className})`
    );
  }
}

function setScreen(screenName) {
  activeScreen = screenName;
  const inCombat = screenName === 'combat';

  dom.viewArrival.classList.toggle('hidden', screenName !== 'arrival');
  dom.viewGym.classList.toggle('hidden', screenName !== 'gym');
  dom.viewWardrobe.classList.toggle('hidden', screenName !== 'wardrobe');
  dom.viewLedger.classList.toggle('hidden', screenName !== 'ledger');
  dom.viewCombat.classList.toggle('hidden', !inCombat);

  dom.hubNav.classList.toggle('hidden', inCombat);
  dom.turnBadge.classList.toggle('hidden', !inCombat);
  dom.gpsRefreshBtn.classList.toggle('hidden', inCombat);
  dom.backArrivalBtn.classList.toggle('hidden', !inCombat);
  dom.devCombatRow.classList.toggle('hidden', !inCombat);

  [dom.tabArrival, dom.tabGym, dom.tabWardrobe, dom.tabLedger].forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === screenName);
  });

  renderTopBloodline();
  if (screenName === 'arrival') renderArrivalScreen();
  if (screenName === 'gym') renderGymScreen();
  if (screenName === 'wardrobe') renderWardrobeScreen();
  if (screenName === 'ledger') renderLedgerScreen();
  if (screenName === 'combat' && state) renderCombatAll();
}

// ============================================================================
// SCREEN 1: ARRIVAL-FIRST HOME SCREEN (NO LIVE WALKING MAP)
// ============================================================================
function renderArrivalScreen() {
  const loc = world.location;
  const terr = ensureTerritory(world, loc.suburb);
  const hero = bloodline.currentHero;
  const isHome = Boolean(world.homeCellId && world.homeCellId === loc.cellId);
  const secured = isSuburbSecured(world, terr.name);
  const dossierActive = Boolean(bloodline.redactedDossierActive);
  const overlord = getActiveOverlordPreview(world, dossierActive);
  const cooldownMs = getCellCooldownRemainingMs(world, loc.cellId);

  if (!world.activeEncounter || world.activeEncounter.cellId !== loc.cellId) {
    rollArrivalEncounter(world, false);
  }
  const enc = world.activeEncounter;

  // Intel progress pips (0..3)
  const intelPipsHtml = [0, 1, 2]
    .map((i) => `<span class="intel-pip${i < terr.intel ? ' filled' : ''}"></span>`)
    .join('');

  // Threat Tier selector buttons (player can pick any unlocked tier!)
  const tierButtonsHtml = [1, 2, 3, 4]
    .map((t) => {
      const meta = getTierMeta(t);
      const locked = t > terr.unlockedTier;
      const selected = t === (terr.selectedTier || 1);
      return `
        <button type="button" class="tier-select-btn ${meta.badgeClass}${selected ? ' active' : ''}" data-select-tier="${t}" ${locked ? 'disabled' : ''}>
          ${meta.crest} T${t} ${meta.name}
        </button>
      `;
    })
    .join('');

  // Encounter Card Body
  let encounterCardHtml = '';
  if (isHome && enc.type === 'sanctuary') {
    const activeRitualObj = getPreFightRitual(hero.activeRitual);
    encounterCardHtml = `
      <div id="arrival-sanctuary-banner" class="arrival-card sanctuary-card sanctuary-banner-clickable" role="button" tabindex="0" aria-label="Open Iron Anchor Gym">
        <div class="bronze-rivets" aria-hidden="true">
          <span class="rivet tl"></span><span class="rivet tr"></span>
          <span class="rivet bl"></span><span class="rivet br"></span>
        </div>
        <div class="arrival-kicker-row sanctuary-kicker-safe">
          <span class="arrival-tag sanctuary-tag">🏠 HOME SANCTUARY</span>
          <span class="arrival-sub-tag">IRON ANCHOR · EST. 1972</span>
        </div>
        <h2 class="arrival-card-title">${BLOODLINE_LORE.gymName}</h2>
        <p class="arrival-card-copy">
          ${activeRitualObj ? `Primed: <strong>${activeRitualObj.icon} ${activeRitualObj.name}</strong> · ` : ''}
          Tap to open Pre-Fight Rituals, Street Gear Loadout &amp; Jónsson Bloodline Upgrades!
        </p>
        <div class="sanctuary-banner-actions">
          <button id="sanctuary-open-gym-btn" class="primary-cta-btn" type="button">
            🏋️ OPEN IRON ANCHOR GYM →
          </button>
          <button id="sanctuary-rest-btn" class="secondary-btn" type="button">
            Rest Full (${hero.currentHp}/${hero.maxHp} HP${hero.scars > 0 ? ` · Clear ${hero.scars} Scar${hero.scars > 1 ? 's' : ''}` : ''})
          </button>
        </div>
      </div>
    `;
  } else if (enc.type === 'rare_fixer') {
    const guardCount = enc.guardCount || 2;
    const totalWaves = guardCount + 1;
    const fixerCfg = buildRareFixerConfig(guardCount, loc.suburb);
    const hasPortrait = Boolean(fixerCfg.portrait && !fixerCfg.softMissingArt);
    encounterCardHtml = `
      <div class="arrival-card rare-fixer-card">
        <div class="bronze-rivets" aria-hidden="true">
          <span class="rivet tl"></span><span class="rivet tr"></span>
          <span class="rivet bl"></span><span class="rivet br"></span>
        </div>
        <div class="arrival-art-banner rare-fixer-banner">
          <img src="${hasPortrait ? fixerCfg.portrait : ARENA_BACKDROPS.rare}" alt="${fixerCfg.name}" class="arrival-art-img" draggable="false" />
          <div class="arrival-art-scrim${hasPortrait ? '' : ' rare-scrim'}"></div>
          ${
            hasPortrait
              ? ''
              : `
                <div class="fixer-classified-emblem" aria-hidden="true">
                  <span class="fixer-classified-stamp">5% RARE · ${totalWaves} WAVES</span>
                  <span class="fixer-classified-glyph">🕶️📁</span>
                </div>
              `
          }
          <span class="arrival-tag fixer-tag">★ RARE SYNDICATE FIXER</span>
          <span class="arrival-stakes-tag">${guardCount} GUARD${guardCount > 1 ? 'S' : ''} + FIXER</span>
        </div>
        <div class="arrival-card-body">
          <h2 class="arrival-card-title">${fixerCfg.name}</h2>
          <p class="arrival-card-copy">Fight <strong>${guardCount}× Sterling Security Detail</strong> one-by-one before facing Commissioner Sterling in the final wave!</p>
          <div class="arrival-reward-row fixer-loot-row">
            <span>📁 Redacted Dossier (-20% Boss Armor)</span>
            <span>💰 +75G · +2 Intel</span>
            <span>★ Rare Card</span>
          </div>
          <button id="start-fixer-btn" class="primary-cta-btn fixer-cta-btn" type="button">
            FIGHT ${totalWaves}-WAVE GAUNTLET! (CLAIM DOSSIER)
          </button>
        </div>
      </div>
    `;
  } else if (enc.type === 'ambush') {
    const misfit = getStreetMisfitById(enc.enemyId);
    const tierBadge = misfit.enemyTier === 2 ? '⚔ TIER 2 LIEUTENANT' : '⚔ TIER 1 STREET AMBUSH';
    encounterCardHtml = `
      <div class="arrival-card ambush-card${misfit.enemyTier === 2 ? ' is-lieutenant' : ''}">
        <div class="bronze-rivets" aria-hidden="true">
          <span class="rivet tl"></span><span class="rivet tr"></span>
          <span class="rivet bl"></span><span class="rivet br"></span>
        </div>
        <div class="arrival-art-banner">
          <img src="${misfit.portrait}" alt="${misfit.name}" class="arrival-art-img" draggable="false" />
          <div class="arrival-art-scrim"></div>
          <span class="arrival-tag ambush-tag">${tierBadge}</span>
          <span class="arrival-stakes-tag">NON-LETHAL · SCAR ON LOSS</span>
        </div>
        <div class="arrival-card-body">
          <h2 class="arrival-card-title">${misfit.name}</h2>
          <p class="arrival-card-copy">${misfit.introMsg}</p>
          <div class="arrival-reward-row">
            <span>💰 +${misfit.goldReward}G</span>
            <span>◆ +1 Boss Intel</span>
            <span>♥ ${misfit.hp} HP · ${misfit.poise} Poise</span>
          </div>
          <button id="start-ambush-btn" class="primary-cta-btn" type="button">
            THROW HANDS! (START BRAWL)
          </button>
        </div>
      </div>
    `;
  } else if (enc.type === 'merchant') {
    const merchant = getMerchantById(enc.merchantId);
    encounterCardHtml = `
      <div class="arrival-card merchant-card">
        <div class="bronze-rivets" aria-hidden="true">
          <span class="rivet tl"></span><span class="rivet tr"></span>
          <span class="rivet bl"></span><span class="rivet br"></span>
        </div>
        <div class="merchant-art-banner">
          <img src="${merchant.arena || ARENA_BACKDROPS.merchant}" alt="Corner Store Backdrop" class="merchant-backdrop-img" draggable="false" />
          <div class="arrival-art-scrim"></div>
          <img src="${merchant.portrait}" alt="${merchant.name}" class="merchant-portrait-thumb" draggable="false" />
          <div class="merchant-banner-copy">
            <span class="arrival-tag merchant-tag">🛒 ${merchant.title}</span>
            <h2 class="arrival-card-title merchant-banner-title">${merchant.name}</h2>
          </div>
        </div>
        <div class="arrival-card-body">
          <p class="arrival-card-copy">${merchant.quote}</p>
          <div class="merchant-items">
            <div class="merchant-row">
              <div>
                <strong>🥧 Hot Meat Pie Heal</strong>
                <span>Restore +25 HP immediately</span>
              </div>
              <button type="button" class="shop-buy-btn" data-shop="heal" ${enc.boughtHeal || bloodline.gold < 20 || hero.currentHp >= hero.maxHp ? 'disabled' : ''}>
                ${enc.boughtHeal ? 'SOLD' : '20G'}
              </button>
            </div>
            <div class="merchant-row">
              <div>
                <strong>🧪 Adrenaline Tonic</strong>
                <span>Next fight: +1⚡ Turn 1 &amp; +2 DMG</span>
              </div>
              <button type="button" class="shop-buy-btn" data-shop="tonic" ${enc.boughtTonic || hero.tonicActive || bloodline.gold < 30 ? 'disabled' : ''}>
                ${enc.boughtTonic || hero.tonicActive ? 'ACTIVE' : '30G'}
              </button>
            </div>
            <div class="merchant-row">
              <div>
                <strong>📜 Scroll: Pocket Sand!</strong>
                <span>Next fight: 0⚡ 4 dmg, Blind &amp; 1 Poise</span>
              </div>
              <button type="button" class="shop-buy-btn" data-shop="scroll" ${enc.boughtScroll || bloodline.gold < 25 ? 'disabled' : ''}>
                ${enc.boughtScroll ? 'BOUGHT' : '25G'}
              </button>
            </div>
          </div>
          <button id="leave-encounter-btn" class="secondary-btn" type="button">Move Along (Complete Cell)</button>
        </div>
      </div>
    `;
  } else if (enc.type === 'shrine') {
    encounterCardHtml = `
      <div class="arrival-card shrine-card">
        <div class="bronze-rivets" aria-hidden="true">
          <span class="rivet tl"></span><span class="rivet tr"></span>
          <span class="rivet bl"></span><span class="rivet br"></span>
        </div>
        <div class="arrival-kicker-row">
          <span class="arrival-tag shrine-tag">🏋️ ROADSIDE GYM STASH</span>
          <span class="arrival-sub-tag">RISK / REWARD</span>
        </div>
        <h2 class="arrival-card-title">Abandoned Alley Barbell</h2>
        <p class="arrival-card-copy">${enc.outcomeText || 'An antique iron barbell and a fresh roll of boxing tape gleam beneath the violet sky.'}</p>
        ${
          enc.resolved
            ? '<p class="shrine-done-note">Cell looted! Move ~150m to a new cell or challenge the Overlord.</p>'
            : `
              <div class="shrine-choices">
                <button type="button" class="shrine-btn risk-btn" data-shrine="barbell" ${hero.currentHp <= 10 ? 'disabled' : ''}>
                  <strong>💪 Max-Out Deadlifts (-10 HP)</strong>
                  <span>Claim +35 Gold &amp; +1 Boss Intel Fragment</span>
                </button>
                <button type="button" class="shrine-btn" data-shrine="upgrade_jab">
                  <strong>🥊 Fresh Knuckle Tape (Free)</strong>
                  <span>Boost Jab (+3 DMG for ${hero.name.split(' ')[0]})</span>
                </button>
                <button type="button" class="shrine-btn" data-shrine="upgrade_cone">
                  <strong>👟 Fresh High-Top Laces (Free)</strong>
                  <span>Boost Bob and Weave (+3 Block for ${hero.name.split(' ')[0]})</span>
                </button>
              </div>
            `
        }
      </div>
    `;
  } else {
    encounterCardHtml = `
      <div class="arrival-card cooldown-card">
        <div class="bronze-rivets" aria-hidden="true">
          <span class="rivet tl"></span><span class="rivet tr"></span>
          <span class="rivet bl"></span><span class="rivet br"></span>
        </div>
        <div class="arrival-kicker-row">
          <span class="arrival-tag cooldown-tag">⏳ CELL SCOUTED</span>
          <span class="arrival-sub-tag">${formatDurationShort(cooldownMs || 1)} COOLDOWN</span>
        </div>
        <h2 class="arrival-card-title">${loc.street} Is Quiet</h2>
        <p class="arrival-card-copy">You’ve already cleared this ~150m block. Arrive in a fresh cell in ${terr.name} — or use <strong>DEV</strong> to spoof location or force an encounter.</p>
      </div>
    `;
  }

  // Overlord Challenge Panel
  const canChallengeOverlord = terr.intel >= 3;
  const overlordSectionHtml = `
    <div class="overlord-panel${overlord.isKingslayer ? ' is-kingslayer' : ''}">
      <div class="overlord-top">
        <div class="overlord-title-col">
          <span class="overlord-kicker">
            ${overlord.isKingslayer ? '☠ KINGSLAYER NEMESIS · +50G BOUNTY' : `TIER 3 OVERLORD · ${overlord.faction}`}
          </span>
          <h3 class="overlord-name">${overlord.name}</h3>
        </div>
        <span class="overlord-status-pill ${secured ? 'secured' : 'open'}">
          ${secured ? '✓ SECURED' : `INTEL ${terr.intel}/3`}
        </span>
      </div>
      ${
        dossierActive
          ? `<div class="dossier-active-strip">📁 REDACTED DOSSIER ACTIVE: -20% Boss Armor · Weaknesses Revealed!</div>`
          : ''
      }
      <div class="intel-bar-row">
        <span class="intel-label">BOSS INTEL</span>
        <div class="intel-pips">${intelPipsHtml}</div>
        <span class="intel-count">${terr.intel} / 3</span>
      </div>
      <div class="tier-selector-row">${tierButtonsHtml}</div>
      <p class="tier-twist-note">${overlord.tierMeta.twistLabel}</p>
      <button id="challenge-overlord-btn" class="overlord-cta-btn" type="button" ${canChallengeOverlord ? '' : 'disabled'}>
        ${
          canChallengeOverlord
            ? `⚔ CHALLENGE ${overlord.shortName.toUpperCase()} (LETHAL STAKES!)`
            : `COLLECT ${3 - terr.intel} MORE INTEL TO UNLOCK OVERLORD`
        }
      </button>
    </div>
  `;

  dom.arrivalContent.innerHTML = `
    <!-- Location Header (NO Live Walking Map!) -->
    <div class="location-banner">
      <div class="location-main">
        <span class="loc-kicker">ARRIVAL LOCATION · ${loc.cellId.replace('cell_', 'GRID ')}</span>
        <div class="loc-title-row">
          <h1 class="loc-suburb">${loc.street}, <span>${loc.suburb}</span></h1>
          <button id="set-sanctuary-btn" class="sanctuary-toggle-btn${isHome ? ' is-home' : ''}" type="button">
            ${isHome ? '🏠 Home Camp' : '🏠 Set Sanctuary'}
          </button>
        </div>
        ${gpsToast ? `<p class="gps-toast">${gpsToast}</p>` : ''}
      </div>

      <!-- Compact Hero Arrival Status Strip (Clean Illustrated Portrait + Wardrobe Badges) -->
      <div class="arrival-hero-strip">
        <div class="arrival-hero-avatar">
          <img src="${getHeirPortrait(hero)}" alt="${hero.name}" class="heir-illustrated-img" draggable="false" />
        </div>
        <div class="arrival-hero-info">
          <div class="arrival-hero-name">${hero.name} <small>Gen ${toRoman(hero.generation)} · ${hero.className}</small></div>
          <div class="arrival-hero-stats">
            <span class="mini-stat hp">♥ ${hero.currentHp}/${hero.maxHp}</span>
            ${hero.scars > 0 ? `<span class="mini-stat scar">✕ ${hero.scars} Scar${hero.scars > 1 ? 's' : ''}</span>` : '<span class="mini-stat ok">No Scars</span>'}
            ${getPreFightRitual(hero.activeRitual) ? `<span class="mini-stat ritual">${getPreFightRitual(hero.activeRitual).icon} ${getPreFightRitual(hero.activeRitual).shortName}</span>` : ''}
            ${dossierActive ? '<span class="mini-stat dossier">📁 Dossier</span>' : ''}
            ${hero.tonicActive ? '<span class="mini-stat buff">🧪 Tonic</span>' : ''}
            ${hero.scrollCards.length > 0 ? '<span class="mini-stat buff">📜 Sand</span>' : ''}
          </div>
          ${renderWardrobeBadgesHtml(world, 2)}
        </div>
      </div>
    </div>

    ${encounterCardHtml}
    ${overlordSectionHtml}
  `;

  // Wire Arrival screen buttons
  document.getElementById('set-sanctuary-btn')?.addEventListener('click', () => {
    sfx.cardSelect();
    if (world.homeCellId === loc.cellId) {
      world.homeCellId = null;
      world.homeLabel = null;
      gpsToast = 'Home Sanctuary unset.';
    } else {
      world.homeCellId = loc.cellId;
      world.homeLabel = `${loc.street}, ${loc.suburb}`;
      gpsToast = `Home Sanctuary set at ${loc.street}!`;
    }
    rollArrivalEncounter(world, false);
    saveWorld(world);
    renderArrivalScreen();
  });

  document.getElementById('arrival-sanctuary-banner')?.addEventListener('click', (e) => {
    if (e.target.closest('#sanctuary-rest-btn')) return;
    haptics.tap();
    sfx.cardSelect();
    setScreen('gym');
  });

  document.getElementById('sanctuary-rest-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const res = restAtSanctuary(bloodline);
    haptics.tap();
    sfx.catchBreath();
    gpsToast = res.clearedScars > 0
      ? `Rested! Healed to ${res.healedTo} HP & cleared ${res.clearedScars} Scar card(s)!`
      : `Rested at Iron Anchor Gym! Full ${res.healedTo} HP.`;
    renderTopBloodline();
    renderArrivalScreen();
  });

  document.getElementById('start-fixer-btn')?.addEventListener('click', () => {
    const fixerQueue = buildRareFixerQueue(enc.guardCount, loc.suburb);
    haptics.tap();
    sfx.enrageRoar();
    startCombatWithEnemy(fixerQueue);
  });

  document.getElementById('start-ambush-btn')?.addEventListener('click', () => {
    const misfit = getStreetMisfitById(enc.enemyId);
    sfx.cardSelect();
    startCombatWithEnemy({
      ...misfit,
      arena: enc.arena || misfit.arena || getArenaForTier(misfit.enemyTier || 1, loc.cellId),
    });
  });

  dom.arrivalContent.querySelectorAll('[data-shop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.dataset.shop;
      if (item === 'heal' && bloodline.gold >= 20 && !enc.boughtHeal) {
        bloodline.gold -= 20;
        bloodline.currentHero.currentHp = Math.min(
          bloodline.currentHero.maxHp,
          bloodline.currentHero.currentHp + 25
        );
        enc.boughtHeal = true;
        sfx.catchBreath();
        gpsToast = 'Ate a scorching Hot Meat Pie (+25 HP)!';
      } else if (item === 'tonic' && bloodline.gold >= 30 && !enc.boughtTonic) {
        bloodline.gold -= 30;
        bloodline.currentHero.tonicActive = true;
        enc.boughtTonic = true;
        sfx.coinSteal();
        gpsToast = 'Adrenaline Tonic ready for your next fight!';
      } else if (item === 'scroll' && bloodline.gold >= 25 && !enc.boughtScroll) {
        bloodline.gold -= 25;
        bloodline.currentHero.scrollCards.push('pocket_sand_scroll');
        enc.boughtScroll = true;
        sfx.coinSteal();
        gpsToast = 'Pocket Sand! Scroll tucked in your dolphin shorts!';
      }
      saveBloodline(bloodline);
      saveWorld(world);
      renderTopBloodline();
      renderArrivalScreen();
    });
  });

  document.getElementById('leave-encounter-btn')?.addEventListener('click', () => {
    sfx.cardSelect();
    markCellVisited(world, loc.cellId);
    rollArrivalEncounter(world, false);
    renderArrivalScreen();
  });

  dom.arrivalContent.querySelectorAll('[data-shrine]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.dataset.shrine;
      if (choice === 'barbell' && bloodline.currentHero.currentHp > 10) {
        bloodline.currentHero.currentHp -= 10;
        bloodline.gold += 35;
        terr.intel = Math.min(3, terr.intel + 1);
        enc.outcomeText = 'Ripped a gritty deadlift (-10 HP)! Found +35 Gold & +1 Boss Intel!';
        sfx.coinSteal();
      } else if (choice === 'upgrade_jab') {
        bloodline.currentHero.cardUpgrades.jabBonus = (bloodline.currentHero.cardUpgrades.jabBonus || 0) + 3;
        enc.outcomeText = 'Wrapped fresh knuckle tape! Jab now deals +3 bonus DMG!';
        sfx.catchBreath();
      } else if (choice === 'upgrade_cone') {
        bloodline.currentHero.cardUpgrades.coneBonus = (bloodline.currentHero.cardUpgrades.coneBonus || 0) + 3;
        enc.outcomeText = 'Laced up fresh high-tops! Bob and Weave now grants +3 bonus Block!';
        sfx.blockClang();
      }
      enc.resolved = true;
      markCellVisited(world, loc.cellId);
      saveBloodline(bloodline);
      saveWorld(world);
      renderTopBloodline();
      renderArrivalScreen();
    });
  });

  dom.arrivalContent.querySelectorAll('[data-select-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = Number(btn.dataset.selectTier);
      if (t <= terr.unlockedTier) {
        terr.selectedTier = t;
        sfx.cardSelect();
        saveWorld(world);
        renderArrivalScreen();
      }
    });
  });

  document.getElementById('challenge-overlord-btn')?.addEventListener('click', () => {
    if (terr.intel < 3) return;
    sfx.enrageRoar();
    const bossCfg = getActiveOverlordPreview(world, Boolean(bloodline.redactedDossierActive));
    startCombatWithEnemy(bossCfg);
  });
}

// ============================================================================
// SCREEN 2: IRON ANCHOR GYM (EST. 1972) — 1-TAP DEDICATED TAB
// ============================================================================
function renderGymScreen() {
  const hero = bloodline.currentHero;
  const activeRitualObj = getPreFightRitual(hero.activeRitual);
  const homeLabel = world.homeLabel || `${world.location.street}, ${world.location.suburb}`;
  const dossierActive = Boolean(bloodline.redactedDossierActive);

  const ritualsHtml = PRE_FIGHT_RITUALS.map((r) => {
    const isSelected = hero.activeRitual === r.id;
    const canAfford = r.cost === 0 || bloodline.gold >= r.cost;
    const btnLabel = isSelected ? '✓ READY' : (r.cost === 0 ? 'FREE' : `${r.cost}G`);
    return `
      <div class="ritual-row${isSelected ? ' is-active' : ''}" data-ritual-id="${r.id}">
        <span class="ritual-icon-badge" aria-hidden="true">${r.icon}</span>
        <div class="ritual-info">
          <span class="ritual-name">${r.name}</span>
          <span class="ritual-desc">${r.desc}</span>
        </div>
        <button
          type="button"
          class="ritual-pick-btn${isSelected ? ' is-active' : ''}"
          data-ritual-pick="${r.id}"
          ${isSelected || !canAfford ? 'disabled' : ''}
        >${btnLabel}</button>
      </div>
    `;
  }).join('');

  const heroDeck = Array.isArray(hero.deck) ? hero.deck : [];
  const trainCardsHtml = heroDeck
    .map((entry, idx) => {
      const def = CARD_DEFINITIONS[entry.id];
      if (!def) return '';
      const isUpgraded = Boolean(entry.upgraded);
      const displayName = getCardDisplayName(def, isUpgraded);
      const displayCost = getCardBaseCost(def, isUpgraded);
      const costGold = getCardUpgradeCost(def.id);
      const canTrain = !isUpgraded && bloodline.gold >= costGold;
      const thumbHtml = def.artImage
        ? `<img src="${def.artImage}" alt="${displayName}" draggable="false" />`
        : def.icon;
      const subCopy = isUpgraded
        ? `Upgraded! (${def.upgradeSummary || 'Enhanced'})`
        : `Train → ${def.upgradedName || `${def.name}+`} (${def.upgradeSummary || 'Upgrade'})`;

      return `
        <div class="train-card-row${isUpgraded ? ' is-upgraded' : ''}">
          <span class="train-card-thumb" aria-hidden="true">${thumbHtml}</span>
          <div class="train-card-info">
            <span class="train-card-name${isUpgraded ? ' upgraded' : ''}">
              ${displayName}
              <span class="train-cost-pill">${displayCost}⚡</span>
            </span>
            <span class="train-card-sub">${subCopy}</span>
          </div>
          <button
            type="button"
            class="train-upgrade-btn${isUpgraded ? ' is-done' : ''}"
            data-train-card-idx="${idx}"
            ${isUpgraded || !canTrain ? 'disabled' : ''}
          >${isUpgraded ? '✓ MAX +' : `UPG ${costGold}G`}</button>
        </div>
      `;
    })
    .join('');

  const deckFull = heroDeck.length >= 16;
  const recruitCardsHtml = RECRUITABLE_CARD_IDS.map((cardId) => {
    const def = CARD_DEFINITIONS[cardId];
    if (!def) return '';
    const ownedCount = heroDeck.filter((e) => e.id === cardId).length;
    const costGold = getCardRecruitCost(cardId);
    const canBuy = !deckFull && bloodline.gold >= costGold;
    const thumbHtml = def.artImage
      ? `<img src="${def.artImage}" alt="${def.name}" draggable="false" />`
      : def.icon;
    return `
      <div class="train-card-row">
        <span class="train-card-thumb" aria-hidden="true">${thumbHtml}</span>
        <div class="train-card-info">
          <span class="train-card-name">
            ${def.name}
            <span class="train-cost-pill">${def.cost}⚡</span>
          </span>
          <span class="train-card-sub">${def.rarity.toUpperCase()} · Owned: ${ownedCount} · +${def.upgradeSummary || ''}</span>
        </div>
        <button
          type="button"
          class="train-upgrade-btn recruit-btn"
          data-recruit-card="${cardId}"
          ${canBuy ? '' : 'disabled'}
        >${deckFull ? 'FULL' : `ADD ${costGold}G`}</button>
      </div>
    `;
  }).join('');

  const gymHtml = GYM_UPGRADES.map((u) => {
    const lvl = bloodline.gymUpgrades[u.id] || 0;
    const maxed = lvl >= u.maxLevel;
    const cost = getGymUpgradeCost(bloodline, u.id);
    const canBuy = !maxed && bloodline.gold >= cost;
    return `
      <div class="gym-row">
        <div class="gym-info">
          <span class="gym-name">${u.name} <small>Lv ${lvl}/${u.maxLevel}</small></span>
          <span class="gym-desc">${u.desc}</span>
        </div>
        <button type="button" class="gym-buy-btn" data-gym-buy="${u.id}" ${canBuy ? '' : 'disabled'}>
          ${maxed ? 'MAX' : `${cost}G`}
        </button>
      </div>
    `;
  }).join('');

  dom.gymContent.innerHTML = `
    <div class="gym-hero-banner">
      <img
        src="${BLOODLINE_LORE.gymHeader}"
        alt="${BLOODLINE_LORE.gymName}"
        class="gym-hero-img"
        draggable="false"
      />
      <div class="gym-hero-scrim" aria-hidden="true"></div>
      <div class="gym-settings-pills" role="group" aria-label="Audio and haptics settings">
        <button
          id="gym-sfx-toggle"
          type="button"
          class="gym-toggle-pill ${sfx.enabled ? 'is-on' : 'is-off'}"
          aria-pressed="${String(sfx.enabled)}"
        >
          ${sfx.enabled ? '🔊 SFX ON' : '🔇 SFX OFF'}
        </button>
        <button
          id="gym-haptics-toggle"
          type="button"
          class="gym-toggle-pill ${haptics.enabled ? 'is-on' : 'is-off'}"
          aria-pressed="${String(haptics.enabled)}"
        >
          ${haptics.enabled ? '📳 HAPTICS ON' : '📴 HAPTICS OFF'}
        </button>
      </div>
      <div class="gym-hero-copy">
        <span class="gym-hero-kicker">FOUNDED BY ${BLOODLINE_LORE.patriarch.toUpperCase()}</span>
        <h1 class="gym-hero-title">${BLOODLINE_LORE.gymName}</h1>
        <p class="gym-hero-oath">“${BLOODLINE_LORE.oath}”</p>
      </div>
    </div>

    ${gpsToast ? `<p class="gps-toast gym-toast">${gpsToast}</p>` : ''}
    ${
      dossierActive
        ? `<div class="dossier-active-strip gym-dossier-strip">📁 REDACTED DOSSIER SECURED · -20% Final Boss Armor &amp; Weaknesses Revealed!</div>`
        : ''
    }

    <div class="arrival-card sanctuary-card">
      <div class="bronze-rivets" aria-hidden="true">
        <span class="rivet tl"></span><span class="rivet tr"></span>
        <span class="rivet bl"></span><span class="rivet br"></span>
      </div>
      <div class="arrival-kicker-row sanctuary-kicker-safe">
        <span class="arrival-tag sanctuary-tag">🏠 RECOVERY CAMP</span>
        <span class="arrival-sub-tag">${homeLabel}</span>
      </div>
      <button id="gym-rest-btn" class="primary-cta-btn" type="button">
        Rest &amp; Heal Full (${hero.currentHp}/${hero.maxHp} HP${hero.scars > 0 ? ` · Clear ${hero.scars} Scar${hero.scars > 1 ? 's' : ''}` : ''})
      </button>

      <div class="sanctuary-subhead">
        <span class="sanctuary-subhead-title">🥊 Train / Upgrade Card (+)</span>
        <span class="sanctuary-subhead-note">${heroDeck.length} Cards · 💰 ${bloodline.gold}G</span>
      </div>
      <div id="gym-train-card-list" class="train-card-list">${trainCardsHtml}</div>

      <div class="sanctuary-subhead">
        <span class="sanctuary-subhead-title">🔥 Pre-Fight Rituals</span>
        <span class="sanctuary-subhead-note">${activeRitualObj ? `${activeRitualObj.icon} ${activeRitualObj.shortName} Primed` : 'Pick 1 · Next Fight'}</span>
      </div>
      <div id="sanctuary-ritual-list" class="ritual-list">${ritualsHtml}</div>

      <div class="sanctuary-subhead">
        <span class="sanctuary-subhead-title">🏋️ Permanent Jónsson Upgrades</span>
        <span class="sanctuary-subhead-note">💰 ${bloodline.gold}G Treasury</span>
      </div>
      <div class="gym-list">${gymHtml}</div>

      <div class="sanctuary-subhead">
        <span class="sanctuary-subhead-title">📚 Learn Street Techniques</span>
        <span class="sanctuary-subhead-note">${heroDeck.length}/16 Lean Deck Cap</span>
      </div>
      <div id="gym-recruit-card-list" class="train-card-list">${recruitCardsHtml}</div>
    </div>
  `;

  document.getElementById('gym-sfx-toggle')?.addEventListener('click', () => {
    sfx.toggle();
    syncMuteUI();
    haptics.tap();
    if (sfx.enabled) sfx.cardPlay();
  });

  document.getElementById('gym-haptics-toggle')?.addEventListener('click', () => {
    haptics.toggle();
    syncHapticsUI();
    if (sfx.enabled) sfx.cardPlay();
  });

  document.getElementById('gym-rest-btn')?.addEventListener('click', () => {
    const res = restAtSanctuary(bloodline);
    haptics.tap();
    sfx.catchBreath();
    gpsToast = res.clearedScars > 0
      ? `Rested! Healed to ${res.healedTo} HP & cleared ${res.clearedScars} Scar card(s)!`
      : `Rested at Iron Anchor Gym! Full ${res.healedTo} HP.`;
    renderTopBloodline();
    renderGymScreen();
  });

  dom.gymContent.querySelectorAll('[data-train-card-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const res = upgradeHeroDeckCard(bloodline, Number(btn.dataset.trainCardIdx));
      if (res.ok) {
        haptics.heavyProp();
        sfx.coinSteal();
        gpsToast = `Trained ${res.upgradedName}! (-${res.cost}G)`;
        renderTopBloodline();
        renderGymScreen();
      } else if (res.reason) {
        gpsToast = res.reason;
        renderGymScreen();
      }
    });
  });

  dom.gymContent.querySelectorAll('[data-recruit-card]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const res = recruitCardToHeroDeck(bloodline, btn.dataset.recruitCard);
      if (res.ok) {
        haptics.tap();
        sfx.coinSteal();
        gpsToast = `Added ${res.cardName} to your deck! (-${res.cost}G)`;
        renderTopBloodline();
        renderGymScreen();
      } else if (res.reason) {
        gpsToast = res.reason;
        renderGymScreen();
      }
    });
  });

  dom.gymContent.querySelectorAll('[data-ritual-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const res = selectPreFightRitual(bloodline, btn.dataset.ritualPick);
      if (res.ok) {
        haptics.tap();
        if (res.ritual.id === 'mixtape') {
          sfx.mixtapeHype();
        } else {
          sfx.ritualActivate();
        }
        const extras = [];
        if (res.clearedScars > 0) extras.push(`cleared ${res.clearedScars} Scar(s)`);
        if (res.healedAmount > 0) extras.push(`+${res.healedAmount} HP`);
        const suffix = extras.length > 0 ? ` (${extras.join(', ')})` : '';
        gpsToast = `${res.ritual.icon} ${res.ritual.name} primed for your next fight!${suffix}`;
        renderTopBloodline();
        renderGymScreen();
      } else if (res.reason) {
        gpsToast = res.reason;
        renderGymScreen();
      }
    });
  });

  dom.gymContent.querySelectorAll('[data-gym-buy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const res = buyGymUpgrade(bloodline, btn.dataset.gymBuy);
      if (res.ok) {
        haptics.tap();
        sfx.coinSteal();
        gpsToast = `Iron Anchor Gym upgraded to Lv ${res.newLevel}!`;
        renderTopBloodline();
        renderGymScreen();
      }
    });
  });
}

// ============================================================================
// SCREEN 3: REGIONAL TROPHY COSMETICS — THE PROVENANCE WARDROBE
// ============================================================================
function renderWardrobeScreen() {
  const hero = bloodline.currentHero;
  const equippedItems = getEquippedCosmeticItems(world);
  const equippedIds = new Set(Object.values(world.equippedSlots || {}));

  const wardrobeListHtml = world.wardrobe.length > 0
    ? world.wardrobe
      .map((item) => {
        const isEquipped = equippedIds.has(item.id);
        return `
          <article class="cosmetic-card${isEquipped ? ' is-equipped' : ''}">
            <div class="cosmetic-card-top">
              <div>
                <h3 class="cosmetic-name">${item.name}</h3>
                <span class="cosmetic-slot">${item.suburb} · ${item.slotLabel}</span>
              </div>
              <button type="button" class="equip-btn${isEquipped ? ' equipped' : ''}" data-equip-id="${item.id}">
                ${isEquipped ? '✓ EQUIPPED' : 'EQUIP'}
              </button>
            </div>
            <p class="cosmetic-blurb">${item.blurb}</p>
            <div class="provenance-stamp">${item.provenanceStamp}</div>
          </article>
        `;
      })
      .join('')
    : `
      <div class="wardrobe-empty-card">
        <h3>No Regional Trophy Cosmetics Claimed Yet</h3>
        <p>Defeat a Suburb Overlord to permanently claim their Regional Trophy Heirloom (survives Heir death!):</p>
        <ul class="hub-preview-list">
          <li><strong>Shinjuku:</strong> Neon Oni Mask</li>
          <li><strong>Istanbul:</strong> Bosphorus Corsair Coat</li>
          <li><strong>Nambour:</strong> Hinterland Sun-Shades &amp; Cane Hat</li>
          <li><strong>Any Other Suburb:</strong> Procedural Regional Trophy!</li>
        </ul>
      </div>
    `;

  dom.wardrobeContent.innerHTML = `
    <div class="wardrobe-header">
      <h1 class="screen-title">The Provenance Wardrobe</h1>
      <p class="screen-sub">Family Heirloom trophies survive Heir death &amp; display as stamped badges beside your brawler.</p>
    </div>

    <div class="wardrobe-showcase">
      <div class="wardrobe-avatar-frame">
        <img src="${getHeirPortrait(hero)}" alt="${hero.name}" class="heir-illustrated-img" draggable="false" />
      </div>
      <div class="wardrobe-hero-meta">
        <span class="wardrobe-hero-name">${hero.name}</span>
        <span class="wardrobe-hero-sub">Gen ${toRoman(hero.generation)} · ${hero.className}</span>
        <span class="wardrobe-hero-look">${describeBrawlerLook(hero.look)}</span>
        <span class="wardrobe-equipped-count">Equipped Badges: ${equippedItems.length} Trophy Heirloom${equippedItems.length === 1 ? '' : 's'}</span>
        ${renderWardrobeBadgesHtml(world, 4)}
        <button id="wardrobe-share-trophy-btn" class="wardrobe-share-btn" type="button">🏆 Share Trophy Card</button>
      </div>
    </div>

    <div class="cosmetic-list">${wardrobeListHtml}</div>
  `;

  document.getElementById('wardrobe-share-trophy-btn')?.addEventListener('click', () => {
    openTrophyCardModal('active');
  });

  dom.wardrobeContent.querySelectorAll('[data-equip-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleCosmeticEquip(world, btn.dataset.equipId);
      haptics.tap();
      sfx.cardSelect();
      renderTopBloodline();
      renderWardrobeScreen();
    });
  });
}

// ============================================================================
// SCREEN 4: STYLIZED PARCHMENT TERRITORY LEDGER (NO LIVE WALKING MAP)
// ============================================================================
function renderLedgerScreen() {
  const territories = Object.values(world.territories || {});
  const resetLabel = getNextMondayResetLabel(new Date());

  const terrRowsHtml = territories
    .map((terr) => {
      const secured = isSuburbSecured(world, terr.name);
      const bestMeta = terr.bestTierCleared > 0 ? getTierMeta(terr.bestTierCleared) : null;
      const currentMeta = getTierMeta(terr.selectedTier || 1);
      const summary = getSuburbOverlordSummary(world, terr.name);
      const isCurrent = world.location.suburb.toLowerCase() === terr.name.toLowerCase();

      return `
        <article class="parchment-territory-row${isCurrent ? ' is-current' : ''}">
          <div class="terr-row-top">
            <div class="terr-name-wrap">
              <span class="terr-crest">${bestMeta ? bestMeta.crest : '🛡️'}</span>
              <div>
                <h3 class="terr-name">${terr.name}${isCurrent ? ' <small>(HERE)</small>' : ''}</h3>
                <span class="terr-faction">${summary.faction} · ${summary.displayShort}</span>
              </div>
            </div>
            <span class="terr-seal ${secured ? 'seal-secured' : 'seal-contested'}">
              ${secured ? 'SECURED' : `T${terr.selectedTier} OPEN`}
            </span>
          </div>
          <div class="terr-row-meta">
            <span>Best Crest: <strong>${bestMeta ? `${bestMeta.crest} Tier ${bestMeta.tier} ${bestMeta.name}` : 'Unclaimed'}</strong></span>
            <span>Unlocked: <strong>T1–T${terr.unlockedTier}</strong> · Intel <strong>${terr.intel}/3</strong></span>
          </div>
          <div class="terr-row-meta">
            <span>Active Twist: <strong>${currentMeta.name}</strong></span>
            <span>Clears: <strong>${terr.clears || 0}</strong></span>
          </div>
        </article>
      `;
    })
    .join('');

  const nemesisHtml = world.nemesisLog.length > 0
    ? world.nemesisLog
      .map(
        (n) => `
          <div class="nemesis-entry ${n.active ? 'nem-active' : 'nem-avenged'}">
            <div class="nem-top">
              <strong>${n.active ? '☠' : '⚔'} ${n.bossTitle} (${n.suburb})</strong>
              <span class="nem-status">${n.active ? 'ACTIVE · +50G' : 'AVENGED'}</span>
            </div>
            <p class="nem-copy">
              Slew ${n.slainHeirs.map((h) => `${h.name} (Gen ${toRoman(h.generation)})`).join(', ')}.
              ${n.avengedBy ? ` Avenged by ${n.avengedBy}!` : ' Taunts your next Heir in combat!'}
            </p>
          </div>
        `
      )
      .join('')
    : '<p class="parchment-empty">No Overlord has claimed a Jónsson life yet. Keep your guard up!</p>';

  dom.ledgerContent.innerHTML = `
    <div class="parchment-ledger-sheet">
      <div class="parchment-head">
        <span class="parchment-kicker">SUBURBAN CONQUEST CHRONICLE</span>
        <h1 class="parchment-title">Territory Ledger</h1>
        <div class="weekly-reset-pill">⏳ Weekly Reset: ${resetLabel} · Week ${getCurrentWeekKey(world)}</div>
      </div>

      <section class="parchment-section">
        <h2 class="parchment-subhead">Suburbs &amp; Threat Crests</h2>
        <div class="parchment-list">${terrRowsHtml}</div>
      </section>

      <section class="parchment-section">
        <h2 class="parchment-subhead">Nemesis Memory &amp; Kingslayers</h2>
        <div class="parchment-list">${nemesisHtml}</div>
      </section>
    </div>
  `;
}

// ============================================================================
// SCREEN 4: COMBAT ARENA (PHASE 1.5 + PHASE 2 INTACT!)
// ============================================================================
function startCombatWithEnemy(enemyConfig) {
  clearTimers();
  dom.breakCallout.classList.add('hidden');
  dom.enrageCallout.classList.add('hidden');
  dom.comicCallout.classList.add('hidden');
  dom.heroCallout.classList.add('hidden');
  dom.pileModal.classList.add('hidden');
  dom.heirModal.classList.add('hidden');
  dom.bloodlineModal.classList.add('hidden');
  dom.endModal.classList.add('hidden');

  lastOutcomeHandled = null;
  lastOutcomeSummary = null;
  ritualTooltipOpen = false;
  dom.ritualTooltip.classList.add('hidden');
  state = createCombatState(bloodline, enemyConfig);
  animateNextDeal = true;

  setScreen('combat');

  // Kingslayer Nemesis opening taunt!
  if (state.enemy.nemesisTaunt) {
    schedule(() => {
      showComicCallout(state.enemy.nemesisTaunt);
    }, 260);
  }

  // Active Pre-Fight Ritual opening hype / callouts / Web Audio synth cues!
  const activeRitual = getPreFightRitual(state.activeRitual);
  if (activeRitual) {
    schedule(() => {
      if (activeRitual.id === 'mixtape') {
        sfx.mixtapeHype();
        retriggerClass(dom.energyOrb, 'pulse');
        spawnFloat(dom.playerFloats, '📼 +1⚡ +1 CARD!', 'gold', 0);
        showHeroCallout('PUMP UP THE JAM!!');
      } else if (activeRitual.id === 'chicken_broccoli') {
        spawnFloat(dom.playerFloats, '-5 HANGRY · +3 DMG', 'player-dmg', 0);
        showHeroCallout('HANGRY GAINS!!');
      } else if (activeRitual.id === 'triple_scoop') {
        sfx.mixtapeHype();
        retriggerClass(dom.energyOrb, 'pulse');
        spawnFloat(dom.playerFloats, '🥤 +1⚡ +4 DMG!', 'gold', 0);
        showHeroCallout('THREE SCOOPS DEEP!!');
      } else if (activeRitual.id === 'cheat_day') {
        spawnFloat(dom.playerFloats, '🍕 +15 MAX HP!', 'gold', 0);
        showHeroCallout('TOO MANY CARBS...');
      } else if (activeRitual.id === 'chalk_foam_roll') {
        spawnFloat(dom.playerFloats, '🏋️ +1 PROP/SIG POISE', 'poise', 0);
        showHeroCallout('CHALKED UP!!');
      }
    }, 200);
  }

  // Trait #8: Kleptomaniac — steal 15 Gold immediately on Turn 1 (kept even on defeat!)
  if (state.turn1StolenGold > 0) {
    addStolenGold(bloodline, state.turn1StolenGold);
    renderTopBloodline();
    schedule(() => {
      sfx.coinSteal();
      spawnFloat(dom.playerFloats, `+${state.turn1StolenGold}G YOINK!`, 'gold', 0);
      if (!activeRitual) showHeroCallout('YOINK! +15 GOLD!');
    }, activeRitual ? 520 : 180);
  } else if (state.soreLoserActive && !activeRitual) {
    schedule(() => {
      showHeroCallout('THIS IS FOR LAST GEN!!');
    }, 180);
  }

  for (let i = 0; i < state.hand.length; i += 1) {
    sfx.cardDraw(i * 0.05);
  }
  if ((Array.isArray(state.encounterQueue) && state.encounterQueue.length > 1) || state.enemy?.isOverlord) {
    sfx.waveAlert();
    haptics.waveAlert();
  }
  renderCombatAll();
}

function triggerWaveAdvanceJuice(waveEvt) {
  sfx.waveAlert();
  haptics.waveAlert();
  if (dom.bossArtFrame) {
    retriggerClass(dom.bossArtFrame, 'wave-enter');
  }
  retriggerClass(dom.battleShell, 'shake-light');
  spawnFloat(
    dom.enemyFloats,
    waveEvt.waveIndex >= waveEvt.totalWaves
      ? 'FINAL WAVE!'
      : `WAVE ${waveEvt.waveIndex}/${waveEvt.totalWaves}!`,
    'gold',
    0
  );
  if (waveEvt.callout) {
    showComicCallout(waveEvt.callout);
  }
}

function renderEnemy() {
  const { enemy } = state;
  const intent = getCurrentIntent(state);
  const needsSquint = hasTrait(state.hero, 'forgot_glasses') && !state.intentRevealed;
  const totalWaves = Array.isArray(state.encounterQueue) ? state.encounterQueue.length : 1;
  const isMultiWave = totalWaves > 1;

  if (dom.combatArenaBg && state.arena && dom.combatArenaBg.getAttribute('src') !== state.arena) {
    dom.combatArenaBg.setAttribute('src', state.arena);
  }

  dom.combatEnemyName.textContent = enemy.name;
  if (dom.enemyWavePill) {
    dom.enemyWavePill.classList.toggle('hidden', !isMultiWave);
    if (isMultiWave) {
      const isFinal = state.waveIndex >= totalWaves;
      dom.enemyWavePill.textContent = isFinal
        ? `FINAL ${state.waveIndex}/${totalWaves}`
        : `WAVE ${state.waveIndex}/${totalWaves}`;
      dom.enemyWavePill.classList.toggle('is-final-wave', isFinal);
    }
  }

  if (dom.enemyWaveTrack) {
    dom.enemyWaveTrack.classList.toggle('hidden', !isMultiWave);
    if (isMultiWave) {
      dom.enemyWaveTrack.innerHTML = state.encounterQueue
        .map((entry, idx) => {
          const waveNum = idx + 1;
          const isCleared = waveNum < state.waveIndex;
          const isActive = waveNum === state.waveIndex;
          const isBoss = waveNum === totalWaves;
          const label = entry.wavePipLabel || (isBoss ? 'Commissioner' : `Guard ${waveNum}`);
          const cls = [
            'wave-pip',
            isCleared ? 'is-cleared' : '',
            isActive ? 'is-active' : '',
            isBoss ? 'is-boss' : '',
          ]
            .filter(Boolean)
            .join(' ');
          const prefix = isCleared ? '✓ ' : '';
          const arrow = idx < totalWaves - 1 ? '<span class="wave-arrow" aria-hidden="true">→</span>' : '';
          return `<span class="${cls}">${prefix}${label}</span>${arrow}`;
        })
        .join('');
    } else {
      dom.enemyWaveTrack.innerHTML = '';
    }
  }

  const useSoftMissing = Boolean(enemy.softMissingArt || !enemy.portrait);
  dom.enemyPortraitImg.classList.toggle('hidden', useSoftMissing);
  dom.enemySoftMissingCard.classList.toggle('hidden', !useSoftMissing);
  if (useSoftMissing) {
    dom.enemySoftMissingName.textContent = enemy.shortName || enemy.name;
  } else {
    if (dom.enemyPortraitImg.getAttribute('src') !== enemy.portrait) {
      dom.enemyPortraitImg.setAttribute('src', enemy.portrait);
    }
    dom.enemyPortraitImg.alt = enemy.name;
  }
  dom.enemyHpHalfMarker.classList.toggle('hidden', !enemy.hasEnrage);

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

  dom.intentValue.classList.toggle('is-blurred', needsSquint);
  dom.intentSubtag.classList.toggle('is-blurred', needsSquint);

  if (intent.subtag) {
    dom.intentSubtag.textContent = intent.subtag;
    dom.intentSubtag.classList.remove('hidden');
  } else {
    dom.intentSubtag.classList.add('hidden');
  }

  dom.enemyFrame.classList.toggle('is-broken', enemy.broken);
  dom.enemyFrame.classList.toggle('is-enraged', enemy.enraged);
  dom.enemyBrokenRibbon.textContent = `${enemy.stunName.toUpperCase()} · 1.5× DMG`;
  dom.enemyBrokenRibbon.classList.toggle('hidden', !enemy.broken);

  dom.enemyEnragedBadge.classList.toggle('hidden', !enemy.enraged);

  const obCount = enemy.offBalance || 0;
  dom.enemyOffBalanceBadge.classList.toggle('hidden', obCount <= 0);
  dom.enemyOffBalanceBadge.textContent = `OFF-BAL ${obCount}`;

  const weakCount = enemy.weak || 0;
  dom.enemyWeakBadge.classList.toggle('hidden', weakCount <= 0);
  dom.enemyWeakBadge.textContent = `WEAK ${weakCount}`;

  const muzzleCount = enemy.muzzled || 0;
  dom.enemyMuzzledBadge.classList.toggle('hidden', muzzleCount <= 0);
  dom.enemyMuzzledBadge.textContent = `MUZZLED ${muzzleCount}`;

  dom.enemyBlindBadge.classList.toggle('hidden', !enemy.blind);

  dom.enemyStrBadge.classList.toggle('hidden', enemy.strength <= 0);
  dom.enemyStrBadge.textContent = `+${enemy.strength} STR`;

  dom.enemyBlockBadge.classList.toggle('hidden', enemy.block <= 0);
  dom.enemyBlockValue.textContent = String(enemy.block);

  const hpPct = (enemy.hp / enemy.maxHp) * 100;
  dom.enemyHpFill.style.width = `${hpPct}%`;
  dom.enemyHpTrail.style.width = `${hpPct}%`;
  dom.enemyHpText.textContent = `${enemy.hp} / ${enemy.maxHp} HP`;
  dom.enemyHpTrack.setAttribute('aria-valuemax', String(enemy.maxHp));
  dom.enemyHpTrack.setAttribute('aria-valuenow', String(enemy.hp));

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

  const ritual = getPreFightRitual(state.activeRitual);
  dom.playerBlockText.textContent = `${player.block} Blk`;
  dom.playerBlockPill.classList.toggle('has-block', player.block > 0);

  const pump = player.pump || 0;
  dom.playerPumpPill.classList.toggle('hidden', pump <= 0);
  dom.playerPumpPill.textContent = `💪 +${pump} PUMP`;

  const discount = player.nextAttackDiscount || 0;
  dom.playerDiscountPill.classList.toggle('hidden', discount <= 0);
  dom.playerDiscountPill.textContent = `-${discount}⚡ ATK`;

  dom.playerRipostePill.classList.toggle('hidden', player.riposteStacks <= 0);
  dom.playerRiposteCount.textContent = String(player.riposteStacks);

  if (ritual) {
    let statusTag = 'ACTIVE';
    let pillExtra = '';
    let stateClass = '';
    if (ritual.id === 'triple_scoop') {
      if (state.preWorkoutCrashed || state.turn >= 3) {
        statusTag = state.turn === 3 ? 'CRASHED (-1⚡)' : 'CRASHED';
        pillExtra = 'is-crashed';
        stateClass = 'crashed';
      } else {
        statusTag = `PEAK · TURN ${state.turn}/2`;
      }
    } else if (ritual.id === 'chalk_foam_roll') {
      if (state.chalkPoiseReady) {
        statusTag = '+1 POISE READY';
      } else {
        statusTag = 'BONUS USED';
        pillExtra = 'is-spent';
        stateClass = 'spent';
      }
    } else if (ritual.id === 'mixtape' || ritual.id === 'cheat_day') {
      if (state.turn > 1) {
        statusTag = ritual.id === 'cheat_day' ? '+15 MAX HP ACTIVE' : 'TURN 1 APPLIED';
        if (ritual.id === 'mixtape') {
          pillExtra = 'is-spent';
          stateClass = 'spent';
        }
      } else {
        statusTag = ritual.id === 'mixtape' ? 'TURN 1 HYPE' : 'SLUGGISH T1';
      }
    } else if (ritual.id === 'chicken_broccoli') {
      statusTag = '+3 ATK ALL FIGHT';
    }

    dom.playerRitualPill.className = `status-pill ritual-pill tone-${ritual.badgeTone}${pillExtra ? ` ${pillExtra}` : ''}`;
    dom.playerRitualIcon.textContent = ritual.icon;
    dom.playerRitualLabel.textContent = ritual.hudLabel || ritual.shortName;
    dom.playerRitualPill.setAttribute('aria-expanded', String(ritualTooltipOpen));

    dom.ritualTooltipIcon.textContent = ritual.icon;
    dom.ritualTooltipName.textContent = ritual.name;
    dom.ritualTooltipState.textContent = statusTag;
    dom.ritualTooltipState.className = `ritual-tooltip-state${stateClass ? ` ${stateClass}` : ''}`;
    dom.ritualTooltipDesc.textContent = ritual.desc;
    dom.ritualTooltip.classList.toggle('hidden', !ritualTooltipOpen);
  } else {
    dom.playerRitualPill.classList.add('hidden');
    dom.ritualTooltip.classList.add('hidden');
    ritualTooltipOpen = false;
  }

  dom.playerHeroTag.classList.remove('hidden');

  const isPlayerTurn = state.phase === 'player';
  dom.endTurnBtn.disabled = !isPlayerTurn;
  dom.endTurnBtn.querySelector('.end-turn-label').textContent = isPlayerTurn ? 'End Turn' : 'Enemy…';
}

function renderConduit() {
  const selected = state.hand.find((c) => c.uid === state.selectedUid);
  if (selected && state.phase === 'player') {
    const playable = canPlayCard(state, selected);
    const displayName = formatCardTitle(state, selected);
    const effCost = getEffectiveCardCost(state, selected);

    dom.combatLog.classList.add('hidden');
    dom.playPrompt.classList.remove('hidden');

    if (selected.def.unplayable) {
      dom.selectedCardTitle.textContent = displayName;
      dom.selectedCardMeta.textContent = selected.def.id === 'scar'
        ? 'Unplayable Scar — rest at Iron Anchor Gym to clear!'
        : selected.def.id === 'the_jitters'
          ? 'Unplayable Pre-Workout Crash jitters!'
          : 'Unplayable Kleptomaniac baggage!';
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
  const crookedRots = [-3.2, 4.1, -3.8, 2.9, -2.5];
  const crookedYs = [7, -6, 9, -4, 6];

  dom.cardFan.innerHTML = '';

  hand.forEach((cardInstance, index) => {
    const def = cardInstance.def;
    const upgraded = Boolean(cardInstance.upgraded);
    const rel = index - mid;
    const tx = Math.round(rel * spacing);
    const baseTy = Math.round(rel * rel * 3.2);
    const ty = isCrooked ? baseTy + crookedYs[index % crookedYs.length] : baseTy;
    const baseRot = rel * angleStep;
    const rot = Number((isCrooked ? baseRot + crookedRots[index % crookedRots.length] : baseRot).toFixed(2));
    const isSelected = state.selectedUid === cardInstance.uid;
    const playable = canPlayCard(state, cardInstance);
    const baseCost = getCardBaseCost(def, upgraded);
    const effCost = getEffectiveCardCost(state, cardInstance);
    const discounted = !def.unplayable && effCost < baseCost;
    const titleText = formatCardTitle(state, cardInstance);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tarot-card';
    btn.id = `hand-card-${index}`;
    btn.dataset.uid = cardInstance.uid;
    btn.dataset.cardId = def.id;
    btn.dataset.type = def.type;
    if (def.signature) btn.dataset.signature = 'true';
    if (upgraded) btn.classList.add('is-upgraded');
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

    const cardArtHtml = def.artImage
      ? `<div class="card-art has-art-img" aria-hidden="true"><img src="${def.artImage}" alt="${def.name}" class="card-art-img" draggable="false" /></div>`
      : `<div class="card-art" aria-hidden="true">${def.icon}</div>`;

    btn.innerHTML = `
      ${signatureBadge}
      <span class="card-cost${costExtraClass}" aria-hidden="true"><span class="card-cost-num">${costLabel}</span></span>
      <div class="card-head">
        <span class="card-title">${titleText}</span>
      </div>
      ${cardArtHtml}
      <div class="card-body">
        <p class="card-rules">${def.describe(ctx, upgraded)}</p>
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
  dom.deckCaption.textContent = `DECK ${totalDeckSize}`;
}

function handleOutcomePersistence() {
  if (!state) return;
  const isOverlord = state.isOverlordFight;
  const isRareFixer = state.isRareFixerFight;
  const loc = world.location;
  const terr = ensureTerritory(world, loc.suburb);

  if (state.phase === 'victory' && lastOutcomeHandled !== 'victory') {
    lastOutcomeHandled = 'victory';
    // Persist remaining HP cleanly (with slight post-fight breather)
    bloodline.currentHero.currentHp = Math.min(
      bloodline.currentHero.maxHp,
      Math.max(1, state.player.hp + 6)
    );

    if (isOverlord) {
      const vengeanceBonus = state.enemyConfig.vengeanceBonusGold || 0;
      const goldRes = recordVictory(bloodline, state.enemyConfig.goldReward || 50, vengeanceBonus);
      const worldRes = resolveOverlordVictoryInWorld(world, terr.name, state.enemyConfig, bloodline.currentHero);
      bloodline.nemesis.varekKilledPrevGen = false;
      if (state.dossierApplied) {
        bloodline.redactedDossierActive = false;
      }
      saveBloodline(bloodline);

      lastOutcomeSummary = {
        type: 'overlord_win',
        goldEarned: goldRes.goldEarned,
        glassesBonus: goldRes.glassesBonus,
        vengeanceAvenged: worldRes.vengeanceAvenged,
        cosmetic: worldRes.cosmeticResult.item,
        cosmeticIsNew: worldRes.cosmeticResult.isNew,
        unlockedTier: worldRes.territory.unlockedTier,
      };
    } else if (isRareFixer) {
      const dossierRes = grantRedactedDossierReward(bloodline, state.enemyConfig.goldReward || 75);
      bloodline.currentHero.wins = (bloodline.currentHero.wins || 0) + 1;
      saveBloodline(bloodline);
      terr.intel = Math.min(3, terr.intel + 2);
      markCellVisited(world, loc.cellId);
      rollArrivalEncounter(world, false);
      saveWorld(world);

      lastOutcomeSummary = {
        type: 'fixer_win',
        goldEarned: dossierRes.goldEarned,
        glassesBonus: dossierRes.glassesBonus,
        addedRareCard: dossierRes.addedRareCard,
        intelNow: terr.intel,
      };
    } else {
      const goldRes = recordVictory(bloodline, state.enemyConfig.goldReward || 24, 0);
      terr.intel = Math.min(3, terr.intel + 1);
      markCellVisited(world, loc.cellId);
      rollArrivalEncounter(world, false);
      saveWorld(world);

      lastOutcomeSummary = {
        type: 'ambush_win',
        goldEarned: goldRes.goldEarned,
        glassesBonus: goldRes.glassesBonus,
        intelNow: terr.intel,
      };
    }
  } else if (state.phase === 'defeat' && lastOutcomeHandled !== 'defeat') {
    lastOutcomeHandled = 'defeat';
    if (isOverlord) {
      // LETHAL STAKES: Hero permanently dies + Boss becomes Kingslayer Nemesis!
      recordHeroDeath(bloodline, state.enemy.name);
      recordNemesisKill(world, terr.name, state.enemyConfig, bloodline.currentHero);
      lastOutcomeSummary = { type: 'overlord_death' };
    } else {
      // NON-LETHAL STREET AMBUSH / FIXER: Retreat with +1 Scar card!
      const scarRes = recordStreetAmbushLoss(bloodline);
      markCellVisited(world, loc.cellId);
      rollArrivalEncounter(world, false);
      lastOutcomeSummary = { type: 'ambush_retreat', totalScars: scarRes.totalScars };
    }
  }
}

function renderEndModal() {
  const ended = state && (state.phase === 'victory' || state.phase === 'defeat');
  dom.endModal.classList.toggle('hidden', !ended);
  if (!ended) return;

  handleOutcomePersistence();
  renderTopBloodline();

  const isVictory = state.phase === 'victory';
  dom.endPlaque.classList.toggle('defeat', !isVictory);
  dom.endCrest.textContent = isVictory ? (lastOutcomeSummary?.type === 'fixer_win' ? '📁' : '★') : (state.isOverlordFight ? '☠' : '🩹');
  dom.endWardrobeBtn.classList.add('hidden');
  dom.endShareTrophyBtn.classList.add('hidden');

  if (lastOutcomeSummary?.type === 'overlord_win') {
    const s = lastOutcomeSummary;
    dom.endTitle.textContent = 'Suburb Secured!';
    dom.endSubtitle.textContent = `${state.hero.name} toppled ${state.enemy.name}!`;
    const parts = [`+${s.goldEarned} Gold${s.glassesBonus ? ' (+30% Glasses!)' : ''}`];
    if (s.vengeanceAvenged) parts.push('⚔ Vengeance Avenged!');
    if (s.cosmetic) {
      parts.push(`${s.cosmeticIsNew ? 'NEW Trophy' : 'Trophy'}: ${s.cosmetic.name}`);
    }
    dom.endReward.textContent = parts.join(' · ');
    dom.endReward.classList.remove('hidden');
    dom.rematchBtn.textContent = 'Back to Arrival';
    dom.endWardrobeBtn.classList.remove('hidden');
  } else if (lastOutcomeSummary?.type === 'fixer_win') {
    const s = lastOutcomeSummary;
    dom.endTitle.textContent = 'Redacted Dossier Claimed!';
    dom.endSubtitle.textContent = `Commissioner Sterling bolted — leaving the Syndicate's Iron Anchor file behind!`;
    dom.endReward.textContent = `+${s.goldEarned} Gold · +2 Boss Intel (${s.intelNow}/3) · -20% Final Boss Armor & Weaknesses Revealed · Rare Card: Redacted Dossier!`;
    dom.endReward.classList.remove('hidden');
    dom.rematchBtn.textContent = 'Back to Arrival';
  } else if (lastOutcomeSummary?.type === 'ambush_win') {
    const s = lastOutcomeSummary;
    dom.endTitle.textContent = 'Street Cleared!';
    dom.endSubtitle.textContent = `${state.enemy.shortName} fled down ${world.location.street}!`;
    dom.endReward.textContent = `+${s.goldEarned} Gold · +1 Boss Intel (${s.intelNow}/3)${s.intelNow >= 3 ? ' — OVERLORD UNLOCKED!' : ''}`;
    dom.endReward.classList.remove('hidden');
    dom.rematchBtn.textContent = 'Back to Arrival';
  } else if (lastOutcomeSummary?.type === 'ambush_retreat') {
    dom.endTitle.textContent = 'Tactical Retreat!';
    dom.endSubtitle.textContent = `${state.hero.name} escaped ${state.enemy.shortName} alive—but bruised!`;
    dom.endReward.textContent = `+1 Unplayable Street Scar added (${lastOutcomeSummary.totalScars} total). Rest at Iron Anchor Gym to clear.`;
    dom.endReward.classList.remove('hidden');
    dom.rematchBtn.textContent = 'Retreat to Street';
  } else {
    dom.endTitle.textContent = `Gen ${toRoman(state.hero.generation)} Fallen!`;
    dom.endSubtitle.textContent = `${state.hero.name} was slain permanently by ${state.enemy.name}.`;
    dom.endReward.textContent = `Treasury Kept: ${bloodline.gold}G · Boss earned "Kingslayer" Nemesis title!`;
    dom.endReward.classList.remove('hidden');
    dom.rematchBtn.textContent = 'Choose Next Heir';
    dom.endShareTrophyBtn.classList.remove('hidden');
  }

  dom.statTurns.textContent = String(state.turn);
  dom.statBreaks.textContent = String(state.stats.poiseBreaks);
  dom.statBlocked.textContent = String(state.stats.damageBlocked);
}

function renderCombatAll() {
  renderTopBloodline();
  renderEnemy();
  renderPlayer();
  renderConduit();
  renderHand();
  renderPiles();
  renderEndModal();
}

// ============================================================================
// HEIR SELECTION & BLOODLINE LEDGER MODALS
// ============================================================================
function openHeirSelection(nextGenNumber = bloodline.generation + 1) {
  dom.endModal.classList.add('hidden');
  dom.bloodlineModal.classList.add('hidden');
  dom.pileModal.classList.add('hidden');

  const nemesis = getActiveNemesis(world, world.location.suburb);
  const varekNemesis = Boolean(nemesis) || Boolean(bloodline.nemesis?.varekKilledPrevGen);
  const candidates = generateHeirCandidates(nextGenNumber, varekNemesis, bloodline);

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
            <img src="${getHeirPortrait(heir)}" alt="${heir.name}" class="heir-illustrated-img" draggable="false" />
          </div>
          <span class="heir-look-tag">${heir.className}</span>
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
      dom.heirModal.classList.add('hidden');
      state = null;
      setScreen('arrival');
    });

    dom.heirCardsList.appendChild(card);
  });

  dom.heirModal.classList.remove('hidden');
}

function openBloodlineModal() {
  const hero = bloodline.currentHero;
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

  const heirloomsHtml = world.wardrobe.length > 0
    ? world.wardrobe
      .map(
        (c) => `
          <div class="ledger-row">
            <strong>🏅 ${c.name}</strong>
            <span>${c.provenanceStamp}</span>
          </div>
        `
      )
      .join('')
    : '<p class="ledger-empty">Defeat a Suburb Overlord to claim a permanent Regional Trophy Cosmetic.</p>';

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
    <div class="bloodline-lore-box">
      <strong>${BLOODLINE_LORE.gymName}</strong>
      <span>Patriarch: ${BLOODLINE_LORE.patriarch}</span>
      <em>“${BLOODLINE_LORE.oath}”</em>
    </div>
    <div class="ledger-section">
      <div class="ledger-hero-banner">
        <div class="ledger-portrait-frame">
          <img src="${getHeirPortrait(hero)}" alt="${hero.name}" class="heir-illustrated-img" draggable="false" />
        </div>
        <div class="ledger-hero-meta">
          <div class="ledger-hero-head">
            <span>${hero.name}</span>
            <span class="ledger-gold">💰 ${bloodline.gold}G</span>
          </div>
          <div class="ledger-sub">Gen ${toRoman(hero.generation)} · ${hero.className} · ${hero.currentHp}/${getHeroMaxHp(hero, bloodline)} HP</div>
          <div class="ledger-look-caption">${describeBrawlerLook(hero.look)}</div>
          ${renderWardrobeBadgesHtml(world, 3)}
        </div>
      </div>
      ${traitHtml}
    </div>
    <div class="ledger-section">
      <h3 class="ledger-heading">Regional Trophy Heirlooms</h3>
      ${heirloomsHtml}
    </div>
    <div class="ledger-section">
      <h3 class="ledger-heading">Fallen Bloodline</h3>
      ${fallenHtml}
    </div>
    <button id="ledger-retire-btn" class="rematch-btn ledger-btn" type="button">Retire &amp; Choose Next Heir</button>
  `;

  document.getElementById('ledger-retire-btn')?.addEventListener('click', () => {
    openHeirSelection(bloodline.generation + 1);
  });

  dom.bloodlineModal.classList.remove('hidden');
}

// ============================================================================
// COMBAT EVENTS & INPUT HANDLERS
// ============================================================================
const HEAVY_FINISHER_IDS = new Set([
  'haymaker',
  'trolley_charge',
  'folding_chair',
  'splintered_chair',
]);

function handleCardEvents(events) {
  let brokePoise = false;
  let enragedNow = false;
  let debuffSoundPlayed = false;
  let hapticPriority = 0;
  let hapticKind = null;

  const queueHaptic = (priority, kind) => {
    if (priority > hapticPriority) {
      hapticPriority = priority;
      hapticKind = kind;
    }
  };

  events.forEach((evt) => {
    switch (evt.type) {
      case 'card_played':
        sfx.cardPlay();
        queueHaptic(1, 'cardPlay');
        if (evt.card?.def?.exhaust) {
          queueHaptic(3, 'exhaustCard');
        }
        break;
      case 'dazzled_cleared':
        sfx.dazzledSparkle();
        spawnFloat(dom.playerFloats, 'CLEARED!', 'block', 0);
        break;
      case 'enemy_block_stripped':
        spawnFloat(dom.enemyFloats, `-${evt.amount} BLK!`, 'block', 34);
        break;
      case 'player_block':
        sfx.blockGain();
        queueHaptic(2, 'block');
        spawnFloat(dom.playerFloats, `+${evt.amount} BLOCK`, 'block', 0);
        break;
      case 'bad_knees_crack':
        schedule(() => {
          sfx.kneeCrack();
          haptics.enemyDamage();
          spawnFloat(dom.playerFloats, '-1 🦴', 'player-dmg', -34);
        }, 70);
        break;
      case 'intent_cancelled':
        if (evt.reason === 'distracted') sfx.distractWhoosh();
        break;
      case 'enemy_damaged': {
        const isHeavyFinisher =
          HEAVY_FINISHER_IDS.has(evt.cardId) ||
          evt.sfxKind === 'chair' ||
          evt.sfxKind === 'trolley';
        if (isHeavyFinisher) {
          sfx.heavyHit();
          queueHaptic(3, 'heavyFinisher');
          retriggerClass(dom.battleShell, 'shake-heavy');
        } else if (evt.sfxKind === 'slap' || evt.cardId === 'slap_of_disrespect') {
          sfx.slapDisrespect();
          debuffSoundPlayed = true;
          queueHaptic(2, 'slapDisrespect');
          retriggerClass(dom.battleShell, 'shake-light');
        } else {
          sfx.lightHit();
          queueHaptic(2, 'lightAttack');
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
      }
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
      case 'enemy_debuff': {
        if (!debuffSoundPlayed) {
          sfx.statusDebuff();
          debuffSoundPlayed = true;
        }
        const labels = {
          off_balance: `+${evt.amount || 1} OFF-BAL!`,
          weak: `+${evt.amount || 1} WEAK!`,
          muzzled: `+${evt.amount || 1} MUZZLED!`,
          blind: 'BLIND!',
        };
        spawnFloat(dom.enemyFloats, labels[evt.debuff] || 'DEBUFF!', 'status', -34);
        break;
      }
      case 'player_pump':
        sfx.mixtapeHype();
        spawnFloat(dom.playerFloats, `💪 +${evt.amount} PUMP!`, 'gold', 0);
        break;
      case 'attack_discount_ready':
        spawnFloat(dom.playerFloats, '-1⚡ NEXT ATK!', 'block', 24);
        break;
      case 'next_turn_energy':
        spawnFloat(dom.playerFloats, `+${evt.amount}⚡ NEXT TURN`, 'gold', 18);
        break;
      case 'enemy_forced_attack':
        if (!debuffSoundPlayed) {
          sfx.statusDebuff();
          debuffSoundPlayed = true;
        }
        spawnFloat(dom.enemyFloats, 'FORCED ATK!', 'dmg-boost', 24);
        break;
      case 'card_shuffled_discard':
        spawnFloat(dom.playerFloats, '+SPLINTERED CHAIR', 'status', 0);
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
      case 'chalk_poise_bonus':
        spawnFloat(dom.enemyFloats, '🏋️ +1 CHALK POISE!', 'poise', -36);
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
        if (evt.count > 0) sfx.cardDraw(0.06);
        break;
      case 'wave_advanced':
        schedule(() => triggerWaveAdvanceJuice(evt), 160);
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
  } else if (hapticKind && typeof haptics[hapticKind] === 'function') {
    haptics[hapticKind]();
  }
}

function onCardTap(uid) {
  if (!state || state.phase !== 'player') return;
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
    haptics.tap();
    sfx.cardSelect();
    renderConduit();
    renderHand();
  }
}

function executePlayCard(uid) {
  const events = playCard(state, uid);
  if (!events) return;
  handleCardEvents(events);
  renderCombatAll();
}

function onEndTurn() {
  if (!state || state.phase !== 'player') return;
  sfx.turnEnd();

  const endEvents = beginEnemyTurn(state);
  endEvents.forEach((evt) => {
    if (evt.type === 'pre_workout_burn') {
      sfx.kneeCrack();
      haptics.enemyDamage();
      spawnFloat(dom.playerFloats, `-${evt.amount} PRE-WORKOUT`, 'player-dmg', 0);
    } else if (evt.type === 'defeat') {
      schedule(() => sfx.defeat(), 220);
    }
  });
  renderCombatAll();
  if (state.phase === 'defeat') return;

  schedule(() => {
    const events = resolveEnemyAction(state);
    let brokeOnRiposte = false;
    let enragedOnRiposte = false;
    let waveAdvancedOnRiposte = false;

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
          sfx.blockGain();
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
            haptics.enemyDamage();
            spawnFloat(dom.playerFloats, `-${evt.hpLost}`, 'player-dmg', -18);
          } else if (evt.blocked > 0) {
            haptics.block();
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
        case 'wave_advanced':
          waveAdvancedOnRiposte = true;
          schedule(() => triggerWaveAdvanceJuice(evt), 340);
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

    renderCombatAll();

    if (state.phase === 'victory' || state.phase === 'defeat') return;

    const nextTurnDelay = enragedOnRiposte
      ? 1450
      : waveAdvancedOnRiposte
        ? 1100
        : brokeOnRiposte
          ? 1050
          : events.some((e) => e.type === 'riposte_counter')
            ? 780
            : 640;

    schedule(() => {
      ritualTooltipOpen = false;
      const startEvents = startNextPlayerTurn(state);
      const drawEvt = startEvents.find((e) => e.type === 'player_turn_started');
      const crashedEvt = startEvents.find((e) => e.type === 'pre_workout_crash');
      animateNextDeal = true;
      if (crashedEvt) {
        sfx.preWorkoutCrash();
        retriggerClass(dom.battleShell, 'shake-light');
        showHeroCallout('PRE-WORKOUT CRASH!');
        spawnFloat(dom.playerFloats, '-1⚡ CRASH!', 'player-dmg', -18);
        schedule(() => {
          spawnFloat(dom.playerFloats, '+1 THE JITTERS!', 'status', 20);
        }, 160);
      } else if (drawEvt?.bonusEnergy > 0) {
        retriggerClass(dom.energyOrb, 'pulse');
      }
      if (drawEvt) {
        for (let i = 0; i < drawEvt.drawnCount; i += 1) {
          sfx.cardDraw(i * 0.055);
        }
      }
      renderCombatAll();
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
    if (card.def.type === 'status' || card.def.type === 'junk' || card.def.type === 'scar') {
      li.classList.add('pile-item-status');
    }
    if (card.def.signature) li.classList.add('pile-item-signature');
    const titleStr = state ? formatCardTitle(state, card) : getCardDisplayName(card.def, card.upgraded);
    const costVal = getCardBaseCost(card.def, card.upgraded);
    const costStr = card.def.unplayable ? '✖' : String(costVal);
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

// ============================================================================
// GLOBAL EVENT LISTENERS & DEBUG GPS BAR
// ============================================================================
[dom.tabArrival, dom.tabGym, dom.tabWardrobe, dom.tabLedger].forEach((btn) => {
  btn.addEventListener('click', () => {
    haptics.tap();
    sfx.cardSelect();
    setScreen(btn.dataset.tab);
  });
});

dom.gpsRefreshBtn.addEventListener('click', async () => {
  gpsToast = 'Checking GPS coordinates…';
  renderArrivalScreen();
  const res = await detectRealLocation(world);
  gpsToast = res.ok
    ? (res.offlineFallback
      ? `Offline GPS: ${res.location.street}, ${res.location.suburb}`
      : `Arrived at ${res.location.street}, ${res.location.suburb}!`)
    : res.reason;
  renderArrivalScreen();
});

dom.backArrivalBtn.addEventListener('click', () => {
  clearTimers();
  dom.endModal.classList.add('hidden');
  state = null;
  setScreen('arrival');
});

dom.bloodlineBtn.addEventListener('click', openBloodlineModal);
dom.heroHudPortrait.addEventListener('click', (e) => {
  e.stopPropagation();
  openBloodlineModal();
});

dom.hapticsBtn.addEventListener('click', () => {
  haptics.toggle();
  syncHapticsUI();
  sfx.cardSelect();
});

dom.muteBtn.addEventListener('click', () => {
  sfx.toggleMute();
  syncMuteUI();
  haptics.tap();
  if (!sfx.muted) sfx.cardSelect();
});

dom.devToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  const closed = dom.devBar.classList.toggle('hidden');
  dom.devToggle.setAttribute('aria-expanded', String(!closed));
});

dom.devBar.addEventListener('click', (e) => {
  e.stopPropagation();
});

// Debug GPS Spoofing & World Actions
function handleSpoof(presetKey) {
  sfx.cardSelect();
  spoofWorldLocation(world, presetKey);
  gpsToast = `DEV GPS spoofed to ${world.location.street}, ${world.location.suburb}!`;
  if (activeScreen === 'combat') {
    clearTimers();
    dom.endModal.classList.add('hidden');
    state = null;
  }
  setScreen('arrival');
}

dom.devGpsNambour.addEventListener('click', () => handleSpoof('nambour'));
dom.devGpsShinjuku.addEventListener('click', () => handleSpoof('shinjuku'));
dom.devGpsIstanbul.addEventListener('click', () => handleSpoof('istanbul'));
dom.devGpsRandom.addEventListener('click', () => handleSpoof('random'));

dom.devForceEncounter.addEventListener('click', () => {
  sfx.cardSelect();
  rollArrivalEncounter(world, true);
  gpsToast = `DEV: Forced fresh Arrival Encounter (${world.activeEncounter.type})!`;
  if (activeScreen === 'combat') {
    clearTimers();
    dom.endModal.classList.add('hidden');
    state = null;
  }
  setScreen('arrival');
});

dom.devSpawnFixer?.addEventListener('click', () => {
  sfx.waveAlert();
  haptics.waveAlert();
  rollArrivalEncounter(world, true, 'rare_fixer');
  gpsToast = `DEV: Forced 5% Rare Syndicate Fixer (Commissioner Sterling + ${world.activeEncounter.guardCount} Guards)!`;
  if (activeScreen === 'combat') {
    clearTimers();
    dom.endModal.classList.add('hidden');
    state = null;
  }
  setScreen('arrival');
});

dom.devGrantIntel.addEventListener('click', () => {
  const terr = ensureTerritory(world, world.location.suburb);
  terr.intel = 3;
  saveWorld(world);
  sfx.coinSteal();
  gpsToast = `DEV: Granted +3 Boss Intel in ${terr.name}! Overlord unlocked!`;
  if (activeScreen !== 'combat') {
    setScreen('arrival');
  }
});

dom.devWeeklyWipe.addEventListener('click', () => {
  const newWeek = triggerWeeklyBossWipe(world);
  sfx.enrageRoar();
  gpsToast = `DEV: Weekly Boss Wipe! Rival Factions took over (${newWeek})!`;
  if (activeScreen === 'combat') {
    clearTimers();
    dom.endModal.classList.add('hidden');
    state = null;
  }
  setScreen('ledger');
});

dom.devHeirs.addEventListener('click', () => {
  openHeirSelection(bloodline.generation + 1);
});

// Combat Controls & Combat Dev Helpers
dom.enemyIntent.addEventListener('click', (e) => {
  e.stopPropagation();
  if (state && hasTrait(state.hero, 'forgot_glasses') && !state.intentRevealed) {
    state.intentRevealed = true;
    sfx.squintClick();
    showHeroCallout('*SQUINTS HARD*');
    renderEnemy();
  }
});

dom.playerRitualPill.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!state || !state.activeRitual) return;
  ritualTooltipOpen = !ritualTooltipOpen;
  sfx.cardSelect();
  renderPlayer();
});

dom.ritualTooltip.addEventListener('click', (e) => {
  e.stopPropagation();
  ritualTooltipOpen = false;
  renderPlayer();
});

dom.battleShell.addEventListener('click', () => {
  if (ritualTooltipOpen && state) {
    ritualTooltipOpen = false;
    renderPlayer();
  }
});

dom.playSelectedBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (state && state.selectedUid) {
    executePlayCard(state.selectedUid);
  }
});

dom.endTurnBtn.addEventListener('click', () => {
  haptics.tap();
  onEndTurn();
});

dom.rematchBtn.addEventListener('click', () => {
  dom.endModal.classList.add('hidden');
  if (lastOutcomeSummary?.type === 'overlord_death') {
    openHeirSelection(bloodline.generation + 1);
  } else {
    state = null;
    setScreen('arrival');
  }
});

dom.endShareTrophyBtn.addEventListener('click', () => {
  const killer = state?.enemy?.name || bloodline.fallen?.[0]?.slainBy || 'Suburb Overlord';
  openTrophyCardModal('fallen', killer);
});

dom.endWardrobeBtn.addEventListener('click', () => {
  dom.endModal.classList.add('hidden');
  state = null;
  setScreen('wardrobe');
});

dom.trophyShareBtn.addEventListener('click', async () => {
  if (!currentTrophyBundle) return;
  haptics.tap();
  sfx.cardSelect();
  const res = await shareOrDownloadTrophyCard(currentTrophyBundle);
  if (res.method === 'share') {
    dom.trophyShareNote.textContent = 'Shared via native Share Sheet!';
  } else if (res.method === 'download') {
    dom.trophyShareNote.textContent = `Downloaded ${currentTrophyBundle.filename}!`;
  } else {
    dom.trophyShareNote.textContent = 'Share cancelled — tap Save PNG anytime!';
  }
});

dom.trophyDownloadBtn.addEventListener('click', () => {
  if (!currentTrophyBundle) return;
  haptics.tap();
  sfx.coinSteal();
  downloadTrophyCardPng(currentTrophyBundle.dataUrl, currentTrophyBundle.filename);
  dom.trophyShareNote.textContent = `Saved ${currentTrophyBundle.filename}!`;
});

dom.trophyModalClose.addEventListener('click', () => dom.trophyModal.classList.add('hidden'));
dom.trophyModal.addEventListener('click', (e) => {
  if (e.target === dom.trophyModal) dom.trophyModal.classList.add('hidden');
});

dom.devBreakPoise.addEventListener('click', () => {
  if (!state) return;
  const evts = devForcePoiseBreak(state);
  if (evts) {
    triggerPoiseBreakJuice();
    renderCombatAll();
  }
});

dom.devEnrage.addEventListener('click', () => {
  if (!state) return;
  const evts = devTriggerEnrage(state);
  if (evts) {
    triggerEnrageJuice();
    renderCombatAll();
  }
});

dom.devEnergy.addEventListener('click', () => {
  if (!state) return;
  devRefillEnergy(state);
  retriggerClass(dom.energyOrb, 'pulse');
  renderCombatAll();
});

dom.devWin.addEventListener('click', () => {
  if (!state) return;
  state.enemy.hp = 0;
  const wave = advanceEnemyWave(state);
  if (wave.advanced) {
    triggerWaveAdvanceJuice(wave);
    renderCombatAll();
    return;
  }
  state.phase = 'victory';
  sfx.victory();
  renderCombatAll();
});

dom.devLose.addEventListener('click', () => {
  if (!state) return;
  state.player.hp = 0;
  state.phase = 'defeat';
  sfx.defeat();
  renderCombatAll();
});

dom.drawPileBtn.addEventListener('click', () => {
  if (!state) return;
  openPileModal('Draw Pile', 'Cards remaining in your draw pile (order hidden).', state.drawPile, true);
});

dom.discardPileBtn.addEventListener('click', () => {
  if (!state) return;
  openPileModal('Discard Pile', 'Recently played, discarded, or status cards.', state.discardPile, false);
});

dom.exhaustPileBtn.addEventListener('click', () => {
  if (!state) return;
  openPileModal('Exhausted', 'Removed from this battle.', state.exhaustPile, false);
});

dom.pileModalClose.addEventListener('click', () => dom.pileModal.classList.add('hidden'));
dom.pileModal.addEventListener('click', (e) => {
  if (e.target === dom.pileModal) dom.pileModal.classList.add('hidden');
});

dom.bloodlineModalClose.addEventListener('click', () => dom.bloodlineModal.classList.add('hidden'));
dom.bloodlineModal.addEventListener('click', (e) => {
  if (e.target === dom.bloodlineModal) dom.bloodlineModal.classList.add('hidden');
});

dom.battleShell.addEventListener('click', () => {
  if (!dom.devBar.classList.contains('hidden')) {
    dom.devBar.classList.add('hidden');
    dom.devToggle.setAttribute('aria-expanded', 'false');
  }
  if (state && state.selectedUid) {
    state.selectedUid = null;
    renderConduit();
    renderHand();
  }
});

// Phase 4: Register Offline-First Service Worker (cache-first for local commute play)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .catch(() => {
        // ignore SW registration failures on non-HTTPS/restricted contexts
      });
  });
}

// Boot directly into Arrival-First Home Screen!
syncMuteUI();
syncHapticsUI();
if (!world.activeEncounter) {
  rollArrivalEncounter(world, false);
}
setScreen('arrival');
