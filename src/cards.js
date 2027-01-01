// Flex of the Bloodline — 3-Energy Setup-and-Payoff Card Pool
// Basic Street Attacks (Common), Signature/Special Cards (Illustrated), + Upgrades & Statuses

export function computeAttackDamage(baseDamage, ctx = {}) {
  const pump = ctx.pump || 0;
  const flatBonus = ctx.attackBonus || 0;
  let dmg = Math.max(0, baseDamage + pump + flatBonus);
  if (ctx.playerWeak > 0) {
    dmg = Math.floor(dmg * 0.75);
  }
  if (ctx.enemyOffBalance > 0) {
    dmg = Math.floor(dmg * 1.5);
  }
  if (ctx.enemyBroken) {
    dmg = Math.floor(dmg * 1.5);
  }
  return Math.max(0, dmg);
}

function renderDmg(baseDamage, ctx = {}, referenceBase = baseDamage) {
  const finalDmg = computeAttackDamage(baseDamage, ctx);
  let cls = 'val-dmg';
  if (finalDmg > referenceBase) {
    cls = 'val-boost';
  } else if (finalDmg < referenceBase) {
    cls = 'val-weak';
  }
  return `<strong class="${cls}">${finalDmg}</strong>`;
}

export const CARD_DEFINITIONS = {
  // ============================================================================
  // BASIC STREET ATTACKS (COMMON POOL)
  // ============================================================================
  jab: {
    id: 'jab',
    name: 'Jab',
    upgradedName: 'Jab+',
    rarity: 'common',
    upgradeCost: 30,
    recruitCost: 25,
    cost: 1,
    upgradedCost: 1,
    type: 'attack',
    signature: false,
    gearSlot: 'Common',
    gearName: 'Taped Fists',
    numeral: 'I',
    damage: 6,
    upgradedDamage: 9,
    hits: 1,
    block: 0,
    poiseBreak: 0,
    exhaust: false,
    upgradeSummary: '6 → 9 DMG',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <polygon points="44,5 59,11 49,21 61,29 45,35 48,25 36,22 47,15" fill="#ffd93b" stroke="#130b1e" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="11" y="13" width="28" height="19" rx="5" fill="#f4be96" stroke="#130b1e" stroke-width="2.6"/>
      <path d="M17 13V22M23 13V22M29 13V22" stroke="#130b1e" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="12" y="21" width="25" height="7" rx="2.5" fill="#fff7e6" stroke="#130b1e" stroke-width="2"/>
      <path d="M15 24.5H34" stroke="#ef5757" stroke-width="2"/>
      <rect x="15" y="31" width="16" height="9" rx="2" fill="#fff7e6" stroke="#130b1e" stroke-width="2.3"/>
      <path d="M5 17H9M3 24H8M5 31H10" stroke="#3ec5e8" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,
    getBaseDamage(ctx = {}, upgraded = false) {
      return (upgraded ? this.upgradedDamage : this.damage) + (ctx.jabBonus || 0);
    },
    describe(ctx = {}, upgraded = false) {
      const base = this.getBaseDamage(ctx, upgraded);
      const ref = upgraded ? this.upgradedDamage : this.damage;
      return `Deal ${renderDmg(base, ctx, ref)} dmg.`;
    },
  },

  haymaker: {
    id: 'haymaker',
    name: 'Haymaker',
    upgradedName: 'Haymaker+',
    rarity: 'common',
    upgradeCost: 35,
    recruitCost: 35,
    cost: 2,
    upgradedCost: 2,
    type: 'attack',
    signature: false,
    gearSlot: 'Common',
    gearName: 'Heavy Right Hook',
    numeral: 'II',
    damage: 15,
    upgradedDamage: 19,
    bonusDamage: 20,
    upgradedBonusDamage: 25,
    hits: 1,
    block: 0,
    poiseBreak: 1,
    exhaust: false,
    upgradeSummary: '15/20 → 19/25 DMG',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <path d="M7 29C14 14 27 9 43 13" stroke="#ff7417" stroke-width="5.5" stroke-linecap="round"/>
      <polygon points="39,5 59,15 47,26 57,36 38,34 42,24 31,20" fill="#ffd93b" stroke="#130b1e" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="13" y="18" width="22" height="16" rx="5" transform="rotate(-14 13 18)" fill="#f4be96" stroke="#130b1e" stroke-width="2.6"/>
      <path d="M16 25L33 21" stroke="#ef5757" stroke-width="2.4"/>
    </svg>`,
    getBaseDamage(ctx = {}, upgraded = false) {
      const noSkills = (ctx.skillsPlayedThisTurn || 0) === 0;
      if (upgraded) {
        return noSkills ? this.upgradedBonusDamage : this.upgradedDamage;
      }
      return noSkills ? this.bonusDamage : this.damage;
    },
    describe(ctx = {}, upgraded = false) {
      const noSkills = (ctx.skillsPlayedThisTurn || 0) === 0;
      const base = this.getBaseDamage(ctx, upgraded);
      const ref = upgraded ? this.upgradedDamage : this.damage;
      const tag = noSkills
        ? `<strong class="val-boost">No-Skill active!</strong>`
        : `(${upgraded ? 25 : 20} if 0 Skills)`;
      return `Deal ${renderDmg(base, ctx, ref)} dmg. ${tag}`;
    },
  },

  punch_to_throat: {
    id: 'punch_to_throat',
    name: 'Punch to the Throat',
    upgradedName: 'Punch to the Throat+',
    rarity: 'common',
    upgradeCost: 35,
    recruitCost: 35,
    cost: 1,
    upgradedCost: 1,
    type: 'attack',
    signature: false,
    gearSlot: 'Common',
    gearName: 'Dirty Street Jab',
    numeral: 'III',
    damage: 6,
    upgradedDamage: 8,
    hits: 1,
    block: 0,
    poiseBreak: 1,
    appliesMuzzled: 1,
    upgradedAppliesMuzzled: 2,
    exhaust: false,
    upgradeSummary: '6 DMG / 1 Muzzled → 8 DMG / 2 Muzzled',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <circle cx="48" cy="22" r="11" fill="#ef5757" stroke="#130b1e" stroke-width="2.4"/>
      <circle cx="48" cy="22" r="5" fill="#ffd93b" stroke="#130b1e" stroke-width="2"/>
      <path d="M7 18H36L45 22L36 26H7Z" fill="#f4be96" stroke="#130b1e" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="7" y="17" width="11" height="10" rx="2" fill="#ffffff" stroke="#130b1e" stroke-width="2"/>
      <path d="M48 5V9M48 35V39M58 22H62" stroke="#ffd93b" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,
    getBaseDamage(ctx = {}, upgraded = false) {
      return upgraded ? this.upgradedDamage : this.damage;
    },
    describe(ctx = {}, upgraded = false) {
      const base = this.getBaseDamage(ctx, upgraded);
      const muzzle = upgraded ? this.upgradedAppliesMuzzled : this.appliesMuzzled;
      return `Deal ${renderDmg(base, ctx, base)} dmg. Apply <strong class="val-sig">${muzzle} Muzzled</strong>.`;
    },
  },

  groin_kick: {
    id: 'groin_kick',
    name: 'Groin Kick',
    upgradedName: 'Groin Kick+',
    rarity: 'common',
    upgradeCost: 35,
    recruitCost: 30,
    cost: 1,
    upgradedCost: 1,
    type: 'attack',
    signature: false,
    gearSlot: 'Common',
    gearName: 'High-Top Punt',
    numeral: 'IV',
    damage: 5,
    upgradedDamage: 7,
    hits: 1,
    block: 0,
    poiseBreak: 1,
    appliesWeak: 2,
    upgradedAppliesWeak: 3,
    exhaust: false,
    upgradeSummary: '5 DMG / 2 Weak → 7 DMG / 3 Weak',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <polygon points="32,3 38,14 52,10 44,22 55,33 40,31 35,41 29,31 14,34 22,22 11,11 26,14" fill="#ff7417" stroke="#130b1e" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="32,10 36,18 45,16 39,23 45,30 36,28 32,35 28,28 19,30 25,23 19,16 28,18" fill="#ffd93b" stroke="#130b1e" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="32" cy="22" r="4" fill="#ef5757" stroke="#130b1e" stroke-width="1.8"/>
    </svg>`,
    getBaseDamage(ctx = {}, upgraded = false) {
      return upgraded ? this.upgradedDamage : this.damage;
    },
    describe(ctx = {}, upgraded = false) {
      const base = this.getBaseDamage(ctx, upgraded);
      const wk = upgraded ? this.upgradedAppliesWeak : this.appliesWeak;
      return `Deal ${renderDmg(base, ctx, base)} dmg. Apply <strong class="val-sig">${wk} Weak</strong>.`;
    },
  },

  crow_peck: {
    id: 'crow_peck',
    name: 'Crow Peck',
    upgradedName: 'Crow Peck+',
    rarity: 'common',
    upgradeCost: 35,
    recruitCost: 35,
    cost: 0,
    upgradedCost: 0,
    type: 'attack',
    signature: false,
    gearSlot: 'Common',
    gearName: 'Two-Finger Eye Poke',
    numeral: 'V',
    damage: 3,
    upgradedDamage: 2,
    hits: 1,
    upgradedHits: 2,
    block: 0,
    poiseBreak: 0,
    drawIfDebuffed: 1,
    exhaust: false,
    upgradeSummary: '3 DMG → 2 DMG × 2 (scales w/ Pump)',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <ellipse cx="48" cy="14" rx="7" ry="5" fill="#ffffff" stroke="#130b1e" stroke-width="2.2"/>
      <ellipse cx="50" cy="29" rx="7" ry="5" fill="#ffffff" stroke="#130b1e" stroke-width="2.2"/>
      <path d="M45 12L51 16M51 12L45 16M47 27L53 31M53 27L47 31" stroke="#ef5757" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M8 25L39 14M10 31L41 28" stroke="#f4be96" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M8 25L39 14M10 31L41 28" stroke="#130b1e" stroke-width="2" stroke-linecap="round"/>
      <circle cx="14" cy="28" r="8" fill="#f4be96" stroke="#130b1e" stroke-width="2.5"/>
    </svg>`,
    getBaseDamage(ctx = {}, upgraded = false) {
      return upgraded ? this.upgradedDamage : this.damage;
    },
    getHits(upgraded = false) {
      return upgraded ? this.upgradedHits : this.hits;
    },
    describe(ctx = {}, upgraded = false) {
      const base = this.getBaseDamage(ctx, upgraded);
      const hits = this.getHits(upgraded);
      const drawCls = ctx.enemyDebuffed ? 'val-boost' : 'val-gold';
      const hitStr = hits > 1
        ? `Deal ${renderDmg(base, ctx, base)}×${hits} dmg.`
        : `Deal ${renderDmg(base, ctx, base)} dmg.`;
      return `${hitStr} If debuffed: Draw <strong class="${drawCls}">1</strong>.`;
    },
  },

  sweep_the_leg: {
    id: 'sweep_the_leg',
    name: 'Sweep the Leg',
    upgradedName: 'Sweep the Leg+',
    rarity: 'common',
    upgradeCost: 35,
    recruitCost: 30,
    cost: 1,
    upgradedCost: 1,
    type: 'attack',
    signature: false,
    gearSlot: 'Common',
    gearName: 'Low Shin Kick',
    numeral: 'VI',
    damage: 7,
    upgradedDamage: 9,
    hits: 1,
    block: 0,
    poiseBreak: 1,
    appliesOffBalance: 1,
    upgradedAppliesOffBalance: 2,
    exhaust: false,
    upgradeSummary: '7 DMG / 1 Off-Bal → 9 DMG / 2 Off-Bal',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <path d="M8 31C22 36 41 34 55 21" stroke="#3ec5e8" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M12 22L36 27L48 18L55 23L39 36L10 30Z" fill="#ff3ea5" stroke="#130b1e" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="48,7 57,12 51,18 59,23 47,21" fill="#ffd93b" stroke="#130b1e" stroke-width="1.8" stroke-linejoin="round"/>
    </svg>`,
    getBaseDamage(ctx = {}, upgraded = false) {
      return upgraded ? this.upgradedDamage : this.damage;
    },
    describe(ctx = {}, upgraded = false) {
      const base = this.getBaseDamage(ctx, upgraded);
      const ob = upgraded ? this.upgradedAppliesOffBalance : this.appliesOffBalance;
      return `Deal ${renderDmg(base, ctx, base)} dmg. Apply <strong class="val-poise">${ob} Off-Balance</strong>.`;
    },
  },

  // ============================================================================
  // SIGNATURE / SPECIAL CARDS (UNCOMMON & RARE POOL — ILLUSTRATED ARTWORK)
  // ============================================================================
  slap_of_disrespect: {
    id: 'slap_of_disrespect',
    name: 'Slap of Disrespect',
    upgradedName: 'Slap of Disrespect+',
    rarity: 'uncommon',
    upgradeCost: 50,
    recruitCost: 50,
    cost: 0,
    upgradedCost: 0,
    type: 'attack',
    signature: true,
    gearSlot: 'Signature',
    gearName: 'Open-Palm Disrespect',
    numeral: '★',
    damage: 4,
    upgradedDamage: 6,
    hits: 1,
    block: 0,
    poiseBreak: 1,
    stripBlockAmount: 3,
    upgradedStripBlockAmount: 6,
    forcesAttack: true,
    drawCards: 0,
    upgradedDrawCards: 1,
    exhaust: true,
    artImage: './assets/cards/slap-of-disrespect.jpg',
    upgradeSummary: '4 DMG / -3 Blk → 6 DMG / -6 Blk / Draw 1',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <polygon points="44,6 59,10 49,21 60,31 44,35 48,24 39,21" fill="#ff3ea5" stroke="#130b1e" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M16 37V19C16 17 19.5 17 19.5 19V25V12C19.5 10 23.5 10 23.5 12V24V9C23.5 7 27.5 7 27.5 9V24V13C27.5 11 31.5 11 31.5 13V26L36 21C38 19 41 21.5 39 24.5L31 37H16Z" fill="#f4be96" stroke="#130b1e" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>`,
    getBaseDamage(ctx = {}, upgraded = false) {
      return upgraded ? this.upgradedDamage : this.damage;
    },
    describe(ctx = {}, upgraded = false) {
      const base = this.getBaseDamage(ctx, upgraded);
      const strip = upgraded ? this.upgradedStripBlockAmount : this.stripBlockAmount;
      const drawBit = upgraded ? ' Draw <strong class="val-gold">1</strong>.' : '';
      return `Deal ${renderDmg(base, ctx, base)}, -<strong class="val-block">${strip}</strong> Blk, force Atk.${drawBit} <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  whats_that: {
    id: 'whats_that',
    name: "What's That Behind You?",
    upgradedName: "What's That Behind You?+",
    rarity: 'rare',
    upgradeCost: 55,
    recruitCost: 55,
    cost: 1,
    upgradedCost: 0,
    type: 'skill',
    signature: true,
    gearSlot: 'Signature',
    gearName: 'Classic Fake-Out',
    numeral: '★',
    damage: 0,
    block: 0,
    poiseBreak: 0,
    cancelsAttackIntent: true,
    nextTurnEnergy: 1,
    exhaust: true,
    artImage: './assets/cards/whats-that-behind-you.jpg',
    upgradeSummary: 'Cost 1⚡ → Cost 0⚡',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <path d="M10 29H29L43 17L32 17L26 22H10V29Z" fill="#f4be96" stroke="#130b1e" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M41 8C46 8 49 11 49 14.5C49 18 44.5 18.5 44.5 22" stroke="#ffd93b" stroke-width="4.2" stroke-linecap="round"/>
      <circle cx="44.5" cy="28" r="2.6" fill="#ffd93b" stroke="#130b1e" stroke-width="1.5"/>
    </svg>`,
    describe(ctx = {}) {
      const cls = ctx.enemyAttacking ? 'val-boost' : 'val-sig';
      return `<strong class="${cls}">Cancel</strong> enemy Atk &amp; <strong class="val-gold">+1⚡</strong> next turn. <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  trolley_charge: {
    id: 'trolley_charge',
    name: 'Trolley Charge',
    upgradedName: 'Trolley Charge+',
    rarity: 'rare',
    upgradeCost: 55,
    recruitCost: 55,
    cost: 2,
    upgradedCost: 1,
    type: 'attack',
    signature: true,
    gearSlot: 'Prop',
    gearName: 'Shopping Trolley',
    numeral: '★',
    damage: 14,
    upgradedDamage: 14,
    perCardBonus: 4,
    hits: 1,
    block: 0,
    poiseBreak: 2,
    exhaust: false,
    artImage: './assets/cards/trolley-charge.jpg',
    upgradeSummary: 'Cost 2⚡ → Cost 1⚡',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <path d="M5 14H15M3 21H14M6 28H16" stroke="#3ec5e8" stroke-width="3" stroke-linecap="round"/>
      <path d="M14 9H21L26 29H49L55 13H22" fill="#c7d9ea" fill-opacity="0.32" stroke="#130b1e" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="29" cy="36" r="4.5" fill="#ff7417" stroke="#130b1e" stroke-width="2.4"/>
      <circle cx="46" cy="36" r="4.5" fill="#ff7417" stroke="#130b1e" stroke-width="2.4"/>
    </svg>`,
    getBaseDamage(ctx = {}, upgraded = false) {
      const played = ctx.cardsPlayedThisTurn || 0;
      return (upgraded ? this.upgradedDamage : this.damage) + played * this.perCardBonus;
    },
    describe(ctx = {}, upgraded = false) {
      const base = this.getBaseDamage(ctx, upgraded);
      const ref = upgraded ? this.upgradedDamage : this.damage;
      return `Deal ${renderDmg(base, ctx, ref)} dmg (+4/card played). <strong class="val-poise">2</strong> Poise.`;
    },
  },

  folding_chair: {
    id: 'folding_chair',
    name: 'Folding Chair',
    upgradedName: 'Folding Chair+',
    rarity: 'uncommon',
    upgradeCost: 50,
    recruitCost: 50,
    cost: 2,
    upgradedCost: 2,
    type: 'attack',
    signature: true,
    gearSlot: 'Prop',
    gearName: 'Steel Folding Chair',
    numeral: '★',
    damage: 18,
    upgradedDamage: 23,
    hits: 1,
    block: 0,
    poiseBreak: 2,
    shufflesCardId: 'splintered_chair',
    exhaust: false,
    artImage: './assets/cards/folding-chair.jpg',
    upgradeSummary: '18 → 23 DMG',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <polygon points="46,4 60,9 51,19 61,27 46,32 50,21 41,17" fill="#3ec5e8" stroke="#130b1e" stroke-width="2" stroke-linejoin="round"/>
      <path d="M16 7L29 40M36 8L20 40M41 24L47 40" stroke="#d8e6f2" stroke-width="4.2" stroke-linecap="round"/>
      <rect x="16" y="7" width="21" height="10" rx="2" transform="rotate(-7 16 7)" fill="#8fa8bf" stroke="#130b1e" stroke-width="2.4"/>
    </svg>`,
    getBaseDamage(ctx = {}, upgraded = false) {
      return upgraded ? this.upgradedDamage : this.damage;
    },
    describe(ctx = {}, upgraded = false) {
      const base = this.getBaseDamage(ctx, upgraded);
      return `Deal ${renderDmg(base, ctx, base)}, <strong class="val-poise">2</strong> Poise. Add Splintered Chair.`;
    },
  },

  splintered_chair: {
    id: 'splintered_chair',
    name: 'Splintered Chair',
    upgradedName: 'Splintered Chair+',
    rarity: 'token',
    cost: 1,
    upgradedCost: 1,
    type: 'attack',
    signature: false,
    gearSlot: 'Prop',
    gearName: 'Broken Chair Leg',
    numeral: '✦',
    damage: 5,
    upgradedDamage: 8,
    hits: 1,
    block: 0,
    poiseBreak: 1,
    exhaust: true,
    artImage: './assets/cards/folding-chair.jpg',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <path d="M12 34L44 10L51 16L19 40Z" fill="#c79557" stroke="#130b1e" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="44,10 54,7 51,16" fill="#ffd93b" stroke="#130b1e" stroke-width="1.8"/>
    </svg>`,
    getBaseDamage(ctx = {}, upgraded = false) {
      return upgraded ? this.upgradedDamage : this.damage;
    },
    describe(ctx = {}, upgraded = false) {
      const base = this.getBaseDamage(ctx, upgraded);
      return `Deal ${renderDmg(base, ctx, base)} dmg, <strong class="val-poise">1</strong> Poise. <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  bob_and_weave: {
    id: 'bob_and_weave',
    name: 'Bob and Weave',
    upgradedName: 'Bob and Weave+',
    rarity: 'common',
    upgradeCost: 35,
    recruitCost: 30,
    cost: 1,
    upgradedCost: 1,
    type: 'skill',
    signature: false,
    gearSlot: 'Footwork',
    gearName: 'Street High-Tops',
    numeral: 'VII',
    damage: 0,
    block: 7,
    upgradedBlock: 10,
    nextAttackDiscount: 1,
    poiseBreak: 0,
    exhaust: false,
    artImage: './assets/cards/bob-and-weave.jpg',
    upgradeSummary: '7 → 10 Block',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <path d="M10 14C16 34 32 36 47 16" stroke="#3ec5e8" stroke-width="6" stroke-linecap="round"/>
      <polygon points="40,11 54,10 51,24" fill="#ffd93b" stroke="#130b1e" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>`,
    getBlock(ctx = {}, upgraded = false) {
      return (upgraded ? this.upgradedBlock : this.block) + (ctx.coneBonus || 0);
    },
    describe(ctx = {}, upgraded = false) {
      const blk = this.getBlock(ctx, upgraded);
      const cls = ctx.coneBonus ? 'val-boost' : 'val-block';
      return `Gain <strong class="${cls}">${blk}</strong> Blk. Next Atk costs <strong class="val-gold">-1⚡</strong>.`;
    },
  },

  pre_workout: {
    id: 'pre_workout',
    name: 'Pre-Workout',
    upgradedName: 'Pre-Workout+',
    rarity: 'rare',
    upgradeCost: 55,
    recruitCost: 55,
    cost: 1,
    upgradedCost: 1,
    type: 'skill',
    signature: true,
    gearSlot: 'Signature',
    gearName: 'Iron Anchor Scoop',
    numeral: '★',
    damage: 0,
    block: 0,
    poiseBreak: 0,
    gainPump: 2,
    upgradedGainPump: 3,
    drawCards: 2,
    endTurnSelfDamage: 2,
    exhaust: true,
    artImage: './assets/cards/pre-workout.jpg',
    upgradeSummary: '+2 → +3 Pump',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <polygon points="34,3 23,20 31,20 28,36 42,16 33,16" fill="#3ec5e8" stroke="#130b1e" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>`,
    describe(ctx = {}, upgraded = false) {
      const pump = upgraded ? this.upgradedGainPump : this.gainPump;
      return `<strong class="val-boost">+${pump} Pump</strong>, Draw <strong class="val-gold">2</strong>. -2 HP end of turn. <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  // ============================================================================
  // RARE INTEL, SCROLL & STATUS/JUNK CARDS
  // ============================================================================
  redacted_dossier_card: {
    id: 'redacted_dossier_card',
    name: 'Redacted Dossier',
    upgradedName: 'Redacted Dossier+',
    rarity: 'rare',
    upgradeCost: 55,
    cost: 0,
    upgradedCost: 0,
    type: 'skill',
    signature: true,
    gearSlot: 'Rare Intel',
    gearName: 'Sterling’s Blackmail',
    numeral: '★',
    damage: 0,
    block: 0,
    poiseBreak: 2,
    stripsAllBlock: true,
    appliesOffBalance: 2,
    appliesWeak: 2,
    appliesMuzzled: 1,
    drawCards: 1,
    upgradedDrawCards: 2,
    exhaust: true,
    upgradeSummary: 'Draw 1 → Draw 2',
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <rect x="13" y="6" width="38" height="32" rx="4" fill="#e6cc93" stroke="#130b1e" stroke-width="2.6"/>
      <rect x="19" y="13" width="24" height="4.5" fill="#130b1e"/>
      <rect x="19" y="21" width="18" height="4.5" fill="#130b1e"/>
      <rect x="26" y="26" width="22" height="8" rx="1.5" transform="rotate(-8 26 26)" fill="#c93636" stroke="#130b1e" stroke-width="1.8"/>
    </svg>`,
    describe(ctx = {}, upgraded = false) {
      const draws = upgraded ? 2 : 1;
      return `Strip <strong class="val-block">ALL</strong> Blk, <strong class="val-poise">2</strong> Off-Bal, <strong class="val-sig">2</strong> Weak, Draw ${draws}. <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  pocket_sand_scroll: {
    id: 'pocket_sand_scroll',
    name: 'Pocket Sand!',
    upgradedName: 'Pocket Sand!+',
    rarity: 'token',
    cost: 0,
    upgradedCost: 0,
    type: 'attack',
    signature: true,
    gearSlot: 'Scroll',
    gearName: 'Merchant Scroll',
    numeral: '★',
    damage: 4,
    upgradedDamage: 6,
    hits: 1,
    block: 0,
    poiseBreak: 1,
    appliesWeak: 2,
    appliesBlind: true,
    exhaust: true,
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <path d="M10 35C18 24 28 21 38 20" stroke="#f7be63" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="38" cy="14" r="3.5" fill="#ffd93b" stroke="#130b1e" stroke-width="1.8"/>
      <circle cx="48" cy="20" r="4" fill="#ff9f1c" stroke="#130b1e" stroke-width="1.8"/>
      <circle cx="43" cy="31" r="3.2" fill="#ffd93b" stroke="#130b1e" stroke-width="1.8"/>
    </svg>`,
    getBaseDamage(ctx = {}, upgraded = false) {
      return upgraded ? this.upgradedDamage : this.damage;
    },
    describe(ctx = {}, upgraded = false) {
      const base = this.getBaseDamage(ctx, upgraded);
      return `Deal ${renderDmg(base, ctx, base)}, <strong class="val-sig">2 Weak</strong> &amp; <strong class="val-poise">1</strong> Poise. <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  scar: {
    id: 'scar',
    name: 'Street Scar',
    upgradedName: 'Street Scar',
    rarity: 'status',
    cost: 0,
    unplayable: true,
    type: 'scar',
    signature: false,
    gearSlot: 'Scar',
    gearName: 'Rest at Iron Anchor',
    numeral: '✕',
    damage: 0,
    block: 0,
    poiseBreak: 0,
    exhaust: false,
    icon: `<svg viewBox="0 0 64 44" fill="none">
      <rect x="13" y="16" width="38" height="12" rx="4" transform="rotate(-14 32 22)" fill="#e8b88a" stroke="#130b1e" stroke-width="2.4"/>
      <path d="M16 10L48 34M20 35L45 9" stroke="#ef5757" stroke-width="4.2" stroke-linecap="round"/>
    </svg>`,
    describe() {
      return `<strong class="val-dmg">Unplayable.</strong><br>Rest at Gym to heal.`;
    },
  },

  stolen_milk_crate: {
    id: 'stolen_milk_crate',
    name: 'Stolen Milk Crate',
    upgradedName: 'Stolen Milk Crate',
    rarity: 'status',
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
    </svg>`,
    describe() {
      return `<strong class="val-dmg">Unplayable.</strong><br>Too bulky to drop!`;
    },
  },

  the_jitters: {
    id: 'the_jitters',
    name: 'The Jitters',
    upgradedName: 'The Jitters',
    rarity: 'status',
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
    </svg>`,
    describe() {
      return `<strong class="val-dmg">Unplayable.</strong><br>Heart rate: 240 BPM!`;
    },
  },

  dazzled: {
    id: 'dazzled',
    name: 'Dazzled',
    upgradedName: 'Dazzled',
    rarity: 'status',
    cost: 1,
    upgradedCost: 1,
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
    </svg>`,
    describe() {
      return `Blinded by oiled abs!<br>Clear card. <span class="kw-exhaust">Exhaust</span>`;
    },
  },
};

// Trainable card pool available for recruiting at Iron Anchor Gym
export const RECRUITABLE_CARD_IDS = [
  'haymaker',
  'punch_to_throat',
  'crow_peck',
  'sweep_the_leg',
  'groin_kick',
  'slap_of_disrespect',
  'whats_that',
  'trolley_charge',
  'folding_chair',
  'pre_workout',
];

// Each illustrated Heir archetype gets 1 signature starter card alongside the 9-card lean core (10 cards total!)
export const HEIR_SIGNATURE_BY_CLASS = {
  gym_rat: 'pre_workout',
  aerobics_crusher: 'trolley_charge',
  pub_bouncer: 'folding_chair',
  street_scrapper: 'slap_of_disrespect',
  farmhand: 'haymaker',
};

export const CORE_9_CARDS = [
  'jab',
  'jab',
  'jab',
  'jab',
  'bob_and_weave',
  'bob_and_weave',
  'bob_and_weave',
  'sweep_the_leg',
  'groin_kick',
];

export function buildStarterDeckForClass(classId = 'gym_rat') {
  const sigId = HEIR_SIGNATURE_BY_CLASS[classId] || 'folding_chair';
  return [...CORE_9_CARDS, sigId].map((id) => ({ id, upgraded: false }));
}

export const STARTER_DECK_LIST = [...CORE_9_CARDS, 'folding_chair'];

export function getCardDisplayName(def, upgraded = false) {
  if (!def) return 'Unknown';
  return upgraded ? (def.upgradedName || `${def.name}+`) : def.name;
}

export function getCardBaseCost(def, upgraded = false) {
  if (!def || def.unplayable) return null;
  return upgraded && typeof def.upgradedCost === 'number' ? def.upgradedCost : def.cost;
}

let nextUid = 1;

export function createCardInstance(cardIdOrSpec, upgradedFlag = false) {
  const id = typeof cardIdOrSpec === 'string' ? cardIdOrSpec : cardIdOrSpec?.id;
  const upgraded = typeof cardIdOrSpec === 'string' ? Boolean(upgradedFlag) : Boolean(cardIdOrSpec?.upgraded);
  const def = CARD_DEFINITIONS[id] || CARD_DEFINITIONS.jab;
  return {
    uid: `card_${nextUid++}`,
    id: def.id,
    upgraded,
    def,
  };
}

export function createDeckFromHero(hero, extraCards = []) {
  const baseEntries = Array.isArray(hero?.deck) && hero.deck.length > 0
    ? hero.deck
    : buildStarterDeckForClass(hero?.classId);

  const combined = [
    ...baseEntries.map((entry) => createCardInstance(entry)),
    ...extraCards.map((entry) => createCardInstance(entry)),
  ];
  return combined;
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
