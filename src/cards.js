// 12-Card 80s Street Brawler Starter Deck & Status Card Definitions
// Hand-to-hand martial arts/boxing + improvised everyday street props (ZERO bladed weapons for the hero)

export const CARD_DEFINITIONS = {
  one_two_jab: {
    id: 'one_two_jab',
    name: 'One-Two Jab',
    cost: 1,
    type: 'attack',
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
    describe({ enemyBroken }) {
      const dmg = enemyBroken ? Math.round(this.damage * 1.5) : this.damage;
      const cls = enemyBroken ? 'val-boost' : 'val-dmg';
      return `Deal <strong class="${cls}">${dmg}</strong> dmg.`;
    },
  },

  folding_chair: {
    id: 'folding_chair',
    name: 'Folding Chair',
    cost: 2,
    type: 'attack',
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
    describe({ enemyBroken }) {
      const dmg = enemyBroken ? Math.round(this.damage * 1.5) : this.damage;
      const dmgCls = enemyBroken ? 'val-boost' : 'val-dmg';
      return `Deal <strong class="${dmgCls}">${dmg}</strong> dmg.<br>Break <strong class="val-poise">${this.poiseBreak}</strong> Poise. <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  cone_block: {
    id: 'cone_block',
    name: 'Cone Block',
    cost: 1,
    type: 'skill',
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
    describe() {
      return `Gain <strong class="val-block">${this.block}</strong> Block.`;
    },
  },

  bob_and_weave: {
    id: 'bob_and_weave',
    name: 'Bob & Weave',
    cost: 1,
    type: 'skill',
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
    describe() {
      return `Gain <strong class="val-block">${this.block}</strong> Block.<br>If hit: punch <strong class="val-dmg">${this.counterDamage}</strong> &amp; <strong class="val-poise">${this.counterPoise}</strong> Poise.`;
    },
  },

  trolley_charge: {
    id: 'trolley_charge',
    name: 'Trolley Charge',
    cost: 2,
    type: 'attack',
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
    describe({ enemyBroken, enemyAttacking }) {
      const dmg = enemyBroken ? Math.round(this.damage * 1.5) : this.damage;
      const dmgCls = enemyBroken ? 'val-boost' : 'val-dmg';
      const activePoise = enemyAttacking && !enemyBroken ? this.poiseBreakAttacking : this.poiseBreak;
      const poiseCls = enemyAttacking && !enemyBroken ? 'val-boost' : 'val-poise';
      return `Deal <strong class="${dmgCls}">${dmg}</strong> dmg. Break <strong class="${poiseCls}">${activePoise}</strong> Poise${enemyAttacking && !enemyBroken ? '!' : ' (3 if atk)'}. <span class="kw-exhaust">Exhaust</span>`;
    },
  },

  catch_your_breath: {
    id: 'catch_your_breath',
    name: 'Catch Your Breath',
    cost: 0,
    type: 'skill',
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

  // Status card shuffled by Varek's "Over-Oiled Lariat"
  dazzled: {
    id: 'dazzled',
    name: 'Dazzled',
    cost: 1,
    type: 'status',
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

// Exact 12-card Street Brawler Starter Deck
export const STARTER_DECK_LIST = [
  'one_two_jab',
  'one_two_jab',
  'one_two_jab',
  'folding_chair',
  'folding_chair',
  'cone_block',
  'cone_block',
  'cone_block',
  'bob_and_weave',
  'bob_and_weave',
  'trolley_charge',
  'catch_your_breath',
];

let nextUid = 1;

export function createCardInstance(cardId) {
  return {
    uid: `card_${nextUid++}`,
    def: CARD_DEFINITIONS[cardId],
  };
}

export function createStarterDeck() {
  return STARTER_DECK_LIST.map((cardId) => createCardInstance(cardId));
}

export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
