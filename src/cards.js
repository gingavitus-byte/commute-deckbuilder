// 14-Card 80s Street Brawler Starter Deck + 5 Signature Dirty Moves + Status/Junk Cards
// Bold, high-contrast 80s neon/bronze color comic emblems (ZERO bladed weapons)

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
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <polygon points="44,5 59,11 49,21 61,29 45,35 48,25 36,22 47,15" fill="#ffd93b" stroke="#130b1e" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="11" y="13" width="28" height="19" rx="5" fill="#f4be96" stroke="#130b1e" stroke-width="2.6"/>
      <path d="M17 13V22M23 13V22M29 13V22" stroke="#130b1e" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="12" y="21" width="25" height="7" rx="2.5" fill="#fff7e6" stroke="#130b1e" stroke-width="2"/>
      <path d="M15 24.5H34" stroke="#ef5757" stroke-width="2"/>
      <rect x="15" y="31" width="16" height="9" rx="2" fill="#fff7e6" stroke="#130b1e" stroke-width="2.3"/>
      <path d="M5 17H9M3 24H8M5 31H10" stroke="#3ec5e8" stroke-width="2.6" stroke-linecap="round"/>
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
    artImage: './assets/cards/folding-chair.jpg',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <polygon points="46,4 60,9 51,19 61,27 46,32 50,21 41,17" fill="#3ec5e8" stroke="#130b1e" stroke-width="2" stroke-linejoin="round"/>
      <path d="M16 7L29 40M36 8L20 40M41 24L47 40" stroke="#d8e6f2" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M16 7L29 40M36 8L20 40M41 24L47 40" stroke="#130b1e" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="16" y="7" width="21" height="10" rx="2" transform="rotate(-7 16 7)" fill="#8fa8bf" stroke="#130b1e" stroke-width="2.4"/>
      <path d="M18 25L42 22" stroke="#ffd93b" stroke-width="5" stroke-linecap="round"/>
      <path d="M18 25L42 22" stroke="#130b1e" stroke-width="2" stroke-linecap="round"/>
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
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <path d="M32 3L51 9V21C51 32 42 39 32 42C22 39 13 32 13 21V9L32 3Z" fill="#3ec5e8" fill-opacity="0.28" stroke="#7be5ff" stroke-width="2"/>
      <path d="M27 7H37L46 34H18L27 7Z" fill="#ff7417" stroke="#130b1e" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="24.2,15.5 39.8,15.5 41.8,21.5 22.2,21.5" fill="#ffffff" stroke="#130b1e" stroke-width="1.8"/>
      <polygon points="20.8,26 43.2,26 44.8,30.5 19.2,30.5" fill="#ffffff" stroke="#130b1e" stroke-width="1.8"/>
      <rect x="13" y="34" width="38" height="6" rx="2" fill="#e85d04" stroke="#130b1e" stroke-width="2.4"/>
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
    artImage: './assets/cards/bob-and-weave.jpg',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <path d="M10 14C16 34 32 36 47 16" stroke="#3ec5e8" stroke-width="6" stroke-linecap="round"/>
      <path d="M10 14C16 34 32 36 47 16" stroke="#b6f3ff" stroke-width="2.4" stroke-linecap="round"/>
      <polygon points="40,11 54,10 51,24" fill="#ffd93b" stroke="#130b1e" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M13 33H33C36 33 38 35 38 38H11V25L18 25L22 30H31" fill="#ff3ea5" stroke="#130b1e" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M11 38H38" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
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
    artImage: './assets/cards/trolley-charge.jpg',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <path d="M5 14H15M3 21H14M6 28H16" stroke="#3ec5e8" stroke-width="3" stroke-linecap="round"/>
      <path d="M14 9H21L26 29H49L55 13H22" fill="#c7d9ea" fill-opacity="0.32" stroke="#130b1e" stroke-width="3" stroke-linejoin="round"/>
      <path d="M14 9H21L26 29H49L55 13H22" stroke="#eef6ff" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M31 13V29M39 13V29M47 13L45 29M24 21H52" stroke="#ffd93b" stroke-width="2"/>
      <circle cx="29" cy="36" r="4.5" fill="#ff7417" stroke="#130b1e" stroke-width="2.4"/>
      <circle cx="46" cy="36" r="4.5" fill="#ff7417" stroke="#130b1e" stroke-width="2.4"/>
    </svg>`,
    describe(ctx) {
      const basePoise = ctx.enemyAttacking && !ctx.enemyBroken ? this.poiseBreakAttacking : this.poiseBreak;
      const bonus = (ctx.turn1PoiseBonus || 0) + (ctx.chalkPoiseReady ? 1 : 0);
      const activePoise = basePoise + bonus;
      const poiseCls = (ctx.enemyAttacking && !ctx.enemyBroken) || bonus > 0 ? 'val-boost' : 'val-poise';
      const suffix = ctx.enemyAttacking && !ctx.enemyBroken ? '!' : ' (3 if atk).';
      return `Deal ${renderDmg(this.damage, ctx)} dmg. Break <strong class="${poiseCls}">${activePoise}</strong> Poise${suffix} <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  catch_your_breath: {
    id: 'catch_your_breath',
    name: 'Pre-Workout Surge',
    cost: 0,
    type: 'skill',
    signature: false,
    gearSlot: 'Grit',
    gearName: 'Iron Anchor Scoop',
    numeral: 'VI',
    damage: 0,
    block: 0,
    poiseBreak: 0,
    drawCards: 1,
    gainEnergy: 1,
    exhaust: true,
    artImage: './assets/cards/pre-workout.jpg',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <polygon points="34,3 23,20 31,20 28,36 42,16 33,16" fill="#3ec5e8" stroke="#130b1e" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M12 20C20 14 44 14 52 20V28C44 23 20 23 12 28V20Z" fill="#ffffff" stroke="#130b1e" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M13 24C21 19 43 19 51 24" stroke="#ff3ea5" stroke-width="3.2"/>
      <path d="M51 22L60 18M51 26L60 30" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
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
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <circle cx="48" cy="22" r="11" fill="#ef5757" stroke="#130b1e" stroke-width="2.4"/>
      <circle cx="48" cy="22" r="5" fill="#ffd93b" stroke="#130b1e" stroke-width="2"/>
      <path d="M7 18H36L45 22L36 26H7Z" fill="#f4be96" stroke="#130b1e" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="7" y="17" width="11" height="10" rx="2" fill="#ffffff" stroke="#130b1e" stroke-width="2"/>
      <path d="M48 5V9M48 35V39M58 22H62" stroke="#ffd93b" stroke-width="2.6" stroke-linecap="round"/>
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
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <polygon points="32,3 38,14 52,10 44,22 55,33 40,31 35,41 29,31 14,34 22,22 11,11 26,14" fill="#ff7417" stroke="#130b1e" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="32,10 36,18 45,16 39,23 45,30 36,28 32,35 28,28 19,30 25,23 19,16 28,18" fill="#ffd93b" stroke="#130b1e" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="32" cy="22" r="4" fill="#ef5757" stroke="#130b1e" stroke-width="1.8"/>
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
    artImage: './assets/cards/whats-that-behind-you.jpg',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <path d="M10 29H29L43 17L32 17L26 22H10V29Z" fill="#f4be96" stroke="#130b1e" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M41 8C46 8 49 11 49 14.5C49 18 44.5 18.5 44.5 22" stroke="#ffd93b" stroke-width="4.2" stroke-linecap="round"/>
      <circle cx="44.5" cy="28" r="2.6" fill="#ffd93b" stroke="#130b1e" stroke-width="1.5"/>
      <path d="M21 9C24 9 26 10.8 26 13C26 15 23.5 15.5 23.5 17.5" stroke="#3ec5e8" stroke-width="3" stroke-linecap="round"/>
      <circle cx="23.5" cy="21" r="1.8" fill="#3ec5e8"/>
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
    artImage: './assets/cards/slap-of-disrespect.jpg',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <polygon points="44,6 59,10 49,21 60,31 44,35 48,24 39,21" fill="#ff3ea5" stroke="#130b1e" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M16 37V19C16 17 19.5 17 19.5 19V25V12C19.5 10 23.5 10 23.5 12V24V9C23.5 7 27.5 7 27.5 9V24V13C27.5 11 31.5 11 31.5 13V26L36 21C38 19 41 21.5 39 24.5L31 37H16Z" fill="#f4be96" stroke="#130b1e" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M10 15L14 17M8 23H13M10 31L14 29" stroke="#ffd93b" stroke-width="2.6" stroke-linecap="round"/>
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
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <ellipse cx="48" cy="14" rx="7" ry="5" fill="#ffffff" stroke="#130b1e" stroke-width="2.2"/>
      <ellipse cx="50" cy="29" rx="7" ry="5" fill="#ffffff" stroke="#130b1e" stroke-width="2.2"/>
      <path d="M45 12L51 16M51 12L45 16M47 27L53 31M53 27L47 31" stroke="#ef5757" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M8 25L39 14M10 31L41 28" stroke="#f4be96" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M8 25L39 14M10 31L41 28" stroke="#130b1e" stroke-width="2" stroke-linecap="round"/>
      <circle cx="14" cy="28" r="8" fill="#f4be96" stroke="#130b1e" stroke-width="2.5"/>
    </svg>`,
    describe(ctx) {
      const chalkBit = ctx.chalkPoiseReady ? ' +<strong class="val-boost">1</strong> Poise!' : '';
      return `Deal ${renderDmg(this.damage, ctx)} dmg. Apply <strong class="val-sig">Blind</strong> (-50% next atk).${chalkBit}`;
    },
  },

  // Rare Tactical Card dropped by Commissioner Julian "The Fixer" Sterling
  redacted_dossier_card: {
    id: 'redacted_dossier_card',
    name: 'Redacted Dossier',
    cost: 0,
    type: 'skill',
    signature: true,
    gearSlot: 'Rare Intel',
    gearName: 'Sterling’s Blackmail',
    numeral: '★',
    damage: 0,
    block: 0,
    poiseBreak: 2,
    stripsAllBlock: true,
    appliesWeak: true,
    appliesBlind: true,
    drawCards: 1,
    exhaust: true,
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <rect x="13" y="6" width="38" height="32" rx="4" fill="#e6cc93" stroke="#130b1e" stroke-width="2.6"/>
      <rect x="19" y="13" width="24" height="4.5" fill="#130b1e"/>
      <rect x="19" y="21" width="18" height="4.5" fill="#130b1e"/>
      <rect x="26" y="26" width="22" height="8" rx="1.5" transform="rotate(-8 26 26)" fill="#c93636" stroke="#130b1e" stroke-width="1.8"/>
    </svg>`,
    describe(ctx = {}) {
      const poise = this.poiseBreak + (ctx.chalkPoiseReady ? 1 : 0);
      return `Strip <strong class="val-block">ALL</strong> Blk, <strong class="val-sig">Weak+Blind</strong>, <strong class="val-poise">${poise}</strong> Poise, Draw 1. <span class="kw-exhaust">Exhaust</span>`;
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
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <rect x="13" y="16" width="38" height="12" rx="4" transform="rotate(-14 32 22)" fill="#e8b88a" stroke="#130b1e" stroke-width="2.4"/>
      <path d="M16 10L48 34M20 35L45 9" stroke="#ef5757" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M24 14L27 20M31 21L34 27M38 14L33 19" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    describe() {
      return `<strong class="val-dmg">Unplayable.</strong><br>Rest at Gym to heal.`;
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
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <path d="M10 35C18 24 28 21 38 20" stroke="#f7be63" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="38" cy="14" r="3.5" fill="#ffd93b" stroke="#130b1e" stroke-width="1.8"/>
      <circle cx="48" cy="20" r="4" fill="#ff9f1c" stroke="#130b1e" stroke-width="1.8"/>
      <circle cx="43" cy="31" r="3.2" fill="#ffd93b" stroke="#130b1e" stroke-width="1.8"/>
      <circle cx="54" cy="11" r="2.6" fill="#fff0a3" stroke="#130b1e" stroke-width="1.5"/>
      <circle cx="55" cy="29" r="2.6" fill="#ffd93b" stroke="#130b1e" stroke-width="1.5"/>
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
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <rect x="13" y="8" width="38" height="28" rx="3" fill="#2c82e6" stroke="#130b1e" stroke-width="2.6"/>
      <path d="M13 17H51M13 26H51M25 8V36M39 8V36" stroke="#130b1e" stroke-width="2.2"/>
      <rect x="27" y="11" width="10" height="4" rx="1.5" fill="#130b1e"/>
      <path d="M17 12H23M41 12H47" stroke="#7be5ff" stroke-width="2.2" stroke-linecap="round"/>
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
    artImage: './assets/cards/pre-workout.jpg',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <polygon points="36,4 19,24 31,24 27,40 46,18 34,18" fill="#b8f72c" stroke="#130b1e" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M9 14L15 18L9 22L15 26M55 16L49 20L55 24L49 28" stroke="#ff3ea5" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    describe() {
      return `<strong class="val-dmg">Unplayable.</strong><br>Heart rate: 240 BPM!`;
    },
  },

  // Status card shuffled by an Overlord's "Over-Oiled Lariat"
  dazzled: {
    id: 'dazzled',
    name: 'Dazzled',
    cost: 1,
    type: 'status',
    signature: false,
    gearSlot: 'Status',
    gearName: 'Overlord’s Oiled Glare',
    numeral: '★',
    damage: 0,
    block: 0,
    poiseBreak: 0,
    exhaust: true,
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <polygon points="32,3 37,17 52,22 37,27 32,41 27,27 12,22 27,17" fill="#ff9ad0" stroke="#130b1e" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="32,11 35,19 43,22 35,25 32,33 29,25 21,22 29,19" fill="#ffffff"/>
      <circle cx="51" cy="10" r="3" fill="#ffd93b" stroke="#130b1e" stroke-width="1.5"/>
      <circle cx="14" cy="34" r="2.6" fill="#3ec5e8" stroke="#130b1e" stroke-width="1.5"/>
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
