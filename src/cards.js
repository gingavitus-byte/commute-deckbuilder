// 14-Card 80s Street Brawler Starter Deck + 5 Signature Dirty Moves + Status/Junk Cards
// Hand-to-hand martial arts/boxing, improvised street props, and Signature Dirty Moves (ZERO bladed weapons)

function renderDmg(base, { enemyBroken = false, attackBonus = 0 } = {}) {
  const boostedBase = base + attackBonus;
  const dmg = enemyBroken ? Math.round(boostedBase * 1.5) : boostedBase;
  const cls = enemyBroken || attackBonus > 0 ? 'val-boost' : 'val-dmg';
  return `<strong class="${cls}">${dmg}</strong>`;
}

export const CARD_DEFINITIONS = {
  one_two_jab: {
    id: 'one_two_jab',
    name: 'One-Two Jab',
    cost: 1,
    type: 'attack',
    signature: false,
    gearSlot: 'Knuckles',
    gearName: 'Taped Fists',
    numeral: 'I',
    damage: 8,
    block: 0,
    poiseBreak: 0,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <rect x="13" y="17" width="20" height="15" rx="4" fill="currentColor" fill-opacity="0.2"/>
      <path d="M18 17V24M23 17V24M28 17V24"/>
      <path d="M13 24H30C33 24 35 26 35 29C35 31 33 32 30 32H17"/>
      <path d="M17 32V38H29V32" fill="currentColor" fill-opacity="0.12"/>
      <path d="M36 12L41 9M38 19L43 19M36 26L41 29" stroke-width="2"/>
      <path d="M7 20H11M6 26H10" stroke-width="1.8" opacity="0.75"/>
    </svg>`,
    describe(ctx) {
      const extra = ctx.jabBonus || 0;
      return `Deal ${renderDmg(this.damage + extra, ctx)} dmg.`;
    },
  },

  folding_chair: {
    id: 'folding_chair',
    name: 'Folding Chair',
    cost: 2,
    type: 'attack',
    signature: false,
    gearSlot: 'Prop',
    gearName: 'Steel Folding Chair',
    numeral: 'II',
    damage: 18,
    block: 0,
    poiseBreak: 2,
    exhaust: true,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 9L24 39"/>
      <path d="M29 10L17 39"/>
      <rect x="15" y="11" width="14" height="8" rx="1.5" transform="rotate(-8 15 11)" fill="currentColor" fill-opacity="0.24"/>
      <path d="M16 25L33 23" stroke-width="3.2"/>
      <path d="M33 23L38 38"/>
      <path d="M35 12L41 9M37 18L42 17" stroke-width="1.8" opacity="0.8"/>
    </svg>`,
    describe(ctx) {
      const bonus = (ctx.turn1PoiseBonus || 0) + (ctx.chalkPoiseReady ? 1 : 0);
      const poise = this.poiseBreak + bonus;
      const poiseCls = bonus > 0 ? 'val-boost' : 'val-poise';
      return `Deal ${renderDmg(this.damage, ctx)} dmg.<br>Break <strong class="${poiseCls}">${poise}</strong> Poise. <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  cone_block: {
    id: 'cone_block',
    name: 'Cone Block',
    cost: 1,
    type: 'skill',
    signature: false,
    gearSlot: 'Prop',
    gearName: 'Roadwork Cone',
    numeral: 'III',
    damage: 0,
    block: 9,
    poiseBreak: 0,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 9H27L34 35H14L21 9Z" fill="currentColor" fill-opacity="0.22"/>
      <path d="M18.5 18H29.5M16.5 26H31.5" stroke-width="2.6"/>
      <rect x="9" y="35" width="30" height="4.5" rx="1.5" fill="currentColor" fill-opacity="0.28"/>
    </svg>`,
    describe(ctx = {}) {
      const total = this.block + (ctx.coneBonus || 0);
      const cls = ctx.coneBonus ? 'val-boost' : 'val-block';
      return `Gain <strong class="${cls}">${total}</strong> Block.`;
    },
  },

  bob_and_weave: {
    id: 'bob_and_weave',
    name: 'Bob & Weave',
    cost: 1,
    type: 'skill',
    signature: false,
    gearSlot: 'Footwork',
    gearName: 'Street High-Tops',
    numeral: 'IV',
    damage: 0,
    block: 6,
    counterDamage: 8,
    counterPoise: 1,
    poiseBreak: 0,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 17C14 31 24 33 34 20"/>
      <path d="M28 18L35 19L33 26"/>
      <circle cx="15" cy="14" r="4" fill="currentColor" fill-opacity="0.18"/>
      <path d="M19 34H37" stroke-width="1.8" opacity="0.7" stroke-dasharray="3 3"/>
      <path d="M37 12L41 10M39 16L43 16" stroke-width="1.8"/>
    </svg>`,
    describe(ctx) {
      const cDmg = this.counterDamage + (ctx.attackBonus || 0);
      const dmgCls = ctx.attackBonus > 0 ? 'val-boost' : 'val-dmg';
      return `Gain <strong class="val-block">${this.block}</strong> Block.<br>If hit: punch <strong class="${dmgCls}">${cDmg}</strong> &amp; <strong class="val-poise">${this.counterPoise}</strong> Poise.`;
    },
  },

  trolley_charge: {
    id: 'trolley_charge',
    name: 'Trolley Charge',
    cost: 2,
    type: 'attack',
    signature: false,
    gearSlot: 'Prop',
    gearName: 'Shopping Trolley',
    numeral: 'V',
    damage: 12,
    block: 0,
    poiseBreak: 2,
    poiseBreakAttacking: 3,
    exhaust: true,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 13H13L17 29H35L39 16H14" fill="currentColor" fill-opacity="0.18"/>
      <path d="M21 16V29M27 16V29M33 16L32 29M16 22H37" stroke-width="1.6"/>
      <circle cx="19" cy="35" r="3" fill="currentColor"/>
      <circle cx="33" cy="35" r="3" fill="currentColor"/>
      <path d="M6 21H10M5 26H11" stroke-width="2"/>
    </svg>`,
    describe(ctx) {
      const basePoise = ctx.enemyAttacking && !ctx.enemyBroken ? this.poiseBreakAttacking : this.poiseBreak;
      const bonus = (ctx.turn1PoiseBonus || 0) + (ctx.chalkPoiseReady ? 1 : 0);
      const activePoise = basePoise + bonus;
      const poiseCls = (ctx.enemyAttacking && !ctx.enemyBroken) || bonus > 0 ? 'val-boost' : 'val-poise';
      return `Deal ${renderDmg(this.damage, ctx)} dmg. Break <strong class="${poiseCls}">${activePoise}</strong> Poise${ctx.enemyAttacking && !ctx.enemyBroken ? '!' : ' (3 if atk)'}. <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  catch_your_breath: {
    id: 'catch_your_breath',
    name: 'Catch Your Breath',
    cost: 0,
    type: 'skill',
    signature: false,
    gearSlot: 'Grit',
    gearName: '80s Sweatband',
    numeral: 'VI',
    damage: 0,
    block: 0,
    poiseBreak: 0,
    drawCards: 1,
    gainEnergy: 1,
    exhaust: true,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 21C15 16 33 16 38 21V27C33 23 15 23 10 27V21Z" fill="currentColor" fill-opacity="0.24"/>
      <path d="M37 23L43 20M37 26L43 28"/>
      <path d="M18 33C21 31 27 31 30 33"/>
      <path d="M24 9L26 14L22 14L24 9Z" fill="currentColor"/>
    </svg>`,
    describe() {
      return `Draw <strong class="val-gold">1</strong>, gain <strong class="val-gold">+1</strong> Energy.<br><span class="kw-exhaust">Exhaust</span>`;
    },
  },

  // === 5 SIGNATURE DIRTY MOVES ===

  throat_jab: {
    id: 'throat_jab',
    name: 'Throat Jab',
    cost: 1,
    type: 'attack',
    signature: true,
    gearSlot: 'Dirty Move',
    gearName: 'Signature Dirty Move',
    numeral: '★',
    damage: 6,
    block: 0,
    poiseBreak: 0,
    cancelBuffPoise: 2,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 24H29L35 20L32 24L35 28L29 24" fill="currentColor" fill-opacity="0.22"/>
      <path d="M8 20H24M8 28H24" stroke-width="1.8" opacity="0.8"/>
      <circle cx="38" cy="24" r="5" stroke-dasharray="3 2"/>
      <path d="M38 14V16M38 32V34M44 24H46" stroke-width="2"/>
    </svg>`,
    describe(ctx) {
      const buffCls = ctx.enemyBuffing || ctx.chalkPoiseReady ? 'val-boost' : 'val-poise';
      const chalkSuffix = ctx.chalkPoiseReady ? ' (+1 Chalk!)' : '';
      return `Deal ${renderDmg(this.damage, ctx)} dmg. If Buff/Blk: <strong class="${buffCls}">cancel</strong> &amp; <strong class="${buffCls}">${2 + (ctx.chalkPoiseReady ? 1 : 0)}</strong> Poise${chalkSuffix}.`;
    },
  },

  low_blow: {
    id: 'low_blow',
    name: 'Low Blow',
    cost: 2,
    type: 'attack',
    signature: true,
    gearSlot: 'Dirty Move',
    gearName: 'Signature Dirty Move',
    numeral: '★',
    damage: 10,
    block: 0,
    poiseBreak: 2,
    appliesWeak: true,
    exhaust: true,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="24,8 28,18 39,16 31,24 38,34 27,31 24,41 21,31 10,34 17,24 9,16 20,18" fill="currentColor" fill-opacity="0.24"/>
      <circle cx="24" cy="24" r="4" fill="currentColor"/>
    </svg>`,
    describe(ctx) {
      const bonus = (ctx.turn1PoiseBonus || 0) + (ctx.chalkPoiseReady ? 1 : 0);
      const poise = this.poiseBreak + bonus;
      const cls = bonus > 0 ? 'val-boost' : 'val-poise';
      return `Deal ${renderDmg(this.damage, ctx)}, <strong class="${cls}">${poise}</strong> Poise, <strong class="val-sig">Weak</strong> (-50%). <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  whats_that: {
    id: 'whats_that',
    name: "What's That Behind You?",
    cost: 1,
    type: 'skill',
    signature: true,
    gearSlot: 'Dirty Move',
    gearName: 'Signature Dirty Move',
    numeral: '★',
    damage: 0,
    block: 0,
    poiseBreak: 0,
    cancelsIntent: true,
    drawCards: 1,
    exhaust: true,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 30H26L36 22L28 22L24 25H12V30Z" fill="currentColor" fill-opacity="0.22"/>
      <path d="M27 10C30.5 10 32.5 12 32.5 14.5C32.5 17 29.5 17.5 29.5 19.5"/>
      <circle cx="29.5" cy="22.5" r="1.2" fill="currentColor"/>
      <path d="M15 13C17 13 18.5 14.2 18.5 16C18.5 17.5 16.5 18 16.5 19.5" opacity="0.75"/>
    </svg>`,
    describe(ctx = {}) {
      const chalkBit = ctx.chalkPoiseReady ? ' +<strong class="val-boost">1</strong> Poise!' : '';
      return `<strong class="val-sig">Cancel</strong> enemy intent. Draw <strong class="val-gold">1</strong>.${chalkBit} <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  slap_of_disrespect: {
    id: 'slap_of_disrespect',
    name: 'Slap of Disrespect',
    cost: 0,
    type: 'attack',
    signature: true,
    gearSlot: 'Dirty Move',
    gearName: 'Signature Dirty Move',
    numeral: '★',
    damage: 2,
    block: 0,
    poiseBreak: 1,
    stripsAllBlock: true,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M15 35V20C15 18.5 17.5 18.5 17.5 20V25M17.5 25V14C17.5 12.5 20.5 12.5 20.5 14V24M20.5 24V12C20.5 10.5 23.5 10.5 23.5 12V24M23.5 24V15C23.5 13.5 26.5 13.5 26.5 15V26L30 22C31.5 20.5 33.5 22.5 32 24.5L26 35H15Z" fill="currentColor" fill-opacity="0.22"/>
      <path d="M35 12L41 9M36 18L43 18M34 25L40 28" stroke-width="2.1"/>
    </svg>`,
    describe(ctx) {
      const bonus = (ctx.turn1PoiseBonus || 0) + (ctx.chalkPoiseReady ? 1 : 0);
      const poise = this.poiseBreak + bonus;
      const cls = bonus > 0 ? 'val-boost' : 'val-poise';
      return `Deal ${renderDmg(this.damage, ctx)}. Strip <strong class="val-block">ALL</strong> Block &amp; <strong class="${cls}">${poise}</strong> Poise.`;
    },
  },

  crow_peck: {
    id: 'crow_peck',
    name: 'The Crow Peck',
    cost: 1,
    type: 'attack',
    signature: true,
    gearSlot: 'Dirty Move',
    gearName: 'Signature Dirty Move',
    numeral: '★',
    damage: 5,
    block: 0,
    poiseBreak: 0,
    appliesBlind: true,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 28L25 22L36 16" stroke-width="2.6"/>
      <path d="M11 33L27 27L38 25" stroke-width="2.6"/>
      <path d="M8 28C8 24 12 22 16 23L19 33C14 35 9 33 8 28Z" fill="currentColor" fill-opacity="0.22"/>
      <circle cx="38" cy="14" r="2.2" fill="currentColor"/>
      <circle cx="40" cy="25" r="2.2" fill="currentColor"/>
      <path d="M33 9L36 11M42 19L45 19" stroke-width="1.8"/>
    </svg>`,
    describe(ctx) {
      const chalkBit = ctx.chalkPoiseReady ? ' +<strong class="val-boost">1</strong> Poise!' : '';
      return `Deal ${renderDmg(this.damage, ctx)} dmg. Apply <strong class="val-sig">Blind</strong> (-50% next atk).${chalkBit}`;
    },
  },

  // Unplayable Scar card added when retreating from a lost Street Ambush (cleared at Home Sanctuary)
  scar: {
    id: 'scar',
    name: 'Street Scar',
    cost: 0,
    unplayable: true,
    type: 'scar',
    signature: false,
    gearSlot: 'Scar',
    gearName: 'Rest at Sanctuary',
    numeral: '✕',
    damage: 0,
    block: 0,
    poiseBreak: 0,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 16L36 32M15 34L34 13" stroke-width="3.2"/>
      <path d="M20 17L23 22M25 26L28 31M29 19L24 22" stroke-width="1.8"/>
    </svg>`,
    describe() {
      return `<strong class="val-dmg">Unplayable.</strong><br>Rest at Sanctuary to heal.`;
    },
  },

  // Temporary 1-fight Scroll Card bought from Traveling Merchant
  pocket_sand_scroll: {
    id: 'pocket_sand_scroll',
    name: 'Pocket Sand!',
    cost: 0,
    type: 'attack',
    signature: true,
    gearSlot: 'Scroll',
    gearName: 'Merchant Scroll',
    numeral: '★',
    damage: 4,
    block: 0,
    poiseBreak: 1,
    appliesBlind: true,
    exhaust: true,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 32C15 24 22 22 29 22" stroke-width="2.6"/>
      <circle cx="32" cy="16" r="2.2" fill="currentColor"/>
      <circle cx="38" cy="21" r="2.4" fill="currentColor"/>
      <circle cx="35" cy="29" r="2" fill="currentColor"/>
      <circle cx="27" cy="13" r="1.6" fill="currentColor"/>
      <circle cx="40" cy="13" r="1.6" fill="currentColor"/>
    </svg>`,
    describe(ctx) {
      const poise = this.poiseBreak + (ctx.chalkPoiseReady ? 1 : 0);
      const cls = ctx.chalkPoiseReady ? 'val-boost' : 'val-poise';
      return `Deal ${renderDmg(this.damage, ctx)}, <strong class="val-sig">Blind</strong> &amp; <strong class="${cls}">${poise}</strong> Poise. <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  // Unplayable junk card added by the "Kleptomaniac" Heir Trait
  stolen_milk_crate: {
    id: 'stolen_milk_crate',
    name: 'Stolen Milk Crate',
    cost: 0,
    unplayable: true,
    type: 'junk',
    signature: false,
    gearSlot: 'Stolen',
    gearName: 'Kleptomaniac Loot',
    numeral: '✖',
    damage: 0,
    block: 0,
    poiseBreak: 0,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="10" y="13" width="28" height="23" rx="2.5" fill="currentColor" fill-opacity="0.18"/>
      <path d="M10 20H38M10 28H38M19 13V36M29 13V36" stroke-width="1.7"/>
      <path d="M16 17H22M26 17H32" stroke-width="2.4"/>
    </svg>`,
    describe() {
      return `<strong class="val-dmg">Unplayable.</strong><br>Too bulky to drop!`;
    },
  },

  // Unplayable crash card shuffled on Turn 3 by "Triple-Scoop Pre-Workout" ritual
  the_jitters: {
    id: 'the_jitters',
    name: 'The Jitters',
    cost: 0,
    unplayable: true,
    type: 'junk',
    signature: false,
    gearSlot: 'Crash',
    gearName: 'Pre-Workout Crash',
    numeral: '⚡',
    damage: 0,
    block: 0,
    poiseBreak: 0,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="27,7 14,26 23,26 20,41 34,21 25,21" fill="currentColor" fill-opacity="0.24"/>
      <path d="M8 17L12 20L8 23M40 25L36 28L40 31" stroke-width="2"/>
    </svg>`,
    describe() {
      return `<strong class="val-dmg">Unplayable.</strong><br>Heart rate: 240 BPM!`;
    },
  },

  // Status card shuffled by Varek's "Over-Oiled Lariat"
  dazzled: {
    id: 'dazzled',
    name: 'Dazzled',
    cost: 1,
    type: 'status',
    signature: false,
    gearSlot: 'Status',
    gearName: 'Varek’s Oiled Glare',
    numeral: '★',
    damage: 0,
    block: 0,
    poiseBreak: 0,
    exhaust: true,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M24 6L28 19L41 24L28 29L24 42L20 29L7 24L20 19L24 6Z" fill="currentColor" fill-opacity="0.24"/>
      <circle cx="37" cy="12" r="2.2" fill="currentColor"/>
      <circle cx="11" cy="36" r="1.8" fill="currentColor"/>
    </svg>`,
    describe() {
      return `Blinded by oiled abs!<br>Clear card. <span class="kw-exhaust">Exhaust</span>`;
    },
  },
};

// Exact 14-card Street Brawler Starter Deck (9 base + 5 Signature Dirty Moves)
export const STARTER_DECK_LIST = [
  'one_two_jab',
  'one_two_jab',
  'cone_block',
  'cone_block',
  'bob_and_weave',
  'bob_and_weave',
  'folding_chair',
  'trolley_charge',
  'catch_your_breath',
  'throat_jab',
  'low_blow',
  'whats_that',
  'slap_of_disrespect',
  'crow_peck',
];

let nextUid = 1;

export function createCardInstance(cardId) {
  return {
    uid: `card_${nextUid++}`,
    def: CARD_DEFINITIONS[cardId],
  };
}

export function createStarterDeck(extraCards = []) {
  return [...STARTER_DECK_LIST, ...extraCards].map((cardId) => createCardInstance(cardId));
}

export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
