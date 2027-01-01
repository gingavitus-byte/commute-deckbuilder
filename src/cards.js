// 12-Card Gear-Driven Starter Deck & Tarot Card Definitions

export const CARD_DEFINITIONS = {
  strike: {
    id: 'strike',
    name: 'Strike',
    cost: 1,
    type: 'attack',
    gearSlot: 'Weapon',
    gearName: 'Iron Broadsword',
    numeral: 'I',
    damage: 8,
    block: 0,
    poiseBreak: 0,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M36 8L14 30"/>
      <path d="M36 8L32 18L22 28L14 30L16 22L26 12L36 8Z" fill="currentColor" fill-opacity="0.14"/>
      <path d="M11 27L21 37"/>
      <path d="M15 33L9 39"/>
      <circle cx="8" cy="40" r="2" fill="currentColor"/>
    </svg>`,
    describe({ enemyBroken }) {
      const dmg = enemyBroken ? Math.round(this.damage * 1.5) : this.damage;
      const cls = enemyBroken ? 'val-boost' : 'val-dmg';
      return `Deal <strong class="${cls}">${dmg}</strong> dmg.`;
    },
  },

  heavy_cleave: {
    id: 'heavy_cleave',
    name: 'Heavy Cleave',
    cost: 2,
    type: 'attack',
    gearSlot: 'Weapon',
    gearName: 'Iron Broadsword',
    numeral: 'II',
    damage: 16,
    block: 0,
    poiseBreak: 1,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M11 39L32 18"/>
      <path d="M19 9C30 9 39 17 40 28L28 31L18 21L19 9Z" fill="currentColor" fill-opacity="0.24"/>
      <path d="M25 14C31 15 34 19 35 24" stroke-width="1.8"/>
      <path d="M8 42L14 36" stroke-width="3"/>
      <path d="M9 19L15 16M11 12L16 12" stroke-width="1.8" opacity="0.75"/>
    </svg>`,
    describe({ enemyBroken, poiseVuln }) {
      const dmg = enemyBroken ? Math.round(this.damage * 1.5) : this.damage;
      const dmgCls = enemyBroken ? 'val-boost' : 'val-dmg';
      const poise = !enemyBroken && poiseVuln ? this.poiseBreak + 1 : this.poiseBreak;
      const poiseCls = !enemyBroken && poiseVuln ? 'val-boost' : 'val-poise';
      return `Deal <strong class="${dmgCls}">${dmg}</strong> dmg.<br>Break <strong class="${poiseCls}">${poise}</strong> Poise.`;
    },
  },

  brace: {
    id: 'brace',
    name: 'Brace',
    cost: 1,
    type: 'skill',
    gearSlot: 'Off-Hand',
    gearName: 'Rivet Buckler',
    numeral: 'III',
    damage: 0,
    block: 8,
    poiseBreak: 0,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M24 7L38 13V24C38 33 31.8 39.2 24 42C16.2 39.2 10 33 10 24V13L24 7Z" fill="currentColor" fill-opacity="0.15"/>
      <path d="M24 12V36"/>
      <path d="M15 21H33"/>
    </svg>`,
    describe() {
      return `Gain <strong class="val-block">${this.block}</strong> Block.`;
    },
  },

  riposte: {
    id: 'riposte',
    name: 'Riposte',
    cost: 1,
    type: 'skill',
    gearSlot: 'Off-Hand',
    gearName: 'Rivet Buckler',
    numeral: 'IV',
    damage: 0,
    block: 6,
    riposteDamage: 8,
    ripostePoise: 1,
    poiseBreak: 0,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M13 14L24 9L35 14V22C35 29 30.2 34.4 24 37C17.8 34.4 13 29 13 22V14Z" fill="currentColor" fill-opacity="0.12"/>
      <path d="M16 32L34 14"/>
      <path d="M27 14H34V21"/>
    </svg>`,
    describe({ enemyAttacking, poiseVuln }) {
      const poise = enemyAttacking && poiseVuln ? this.ripostePoise + 1 : this.ripostePoise;
      const poiseCls = enemyAttacking && poiseVuln ? 'val-boost' : 'val-poise';
      return `Gain <strong class="val-block">${this.block}</strong> Block.<br>If hit: <strong class="val-dmg">${this.riposteDamage}</strong> dmg &amp; <strong class="${poiseCls}">${poise}</strong> Poise.`;
    },
  },

  sunder: {
    id: 'sunder',
    name: 'Sunder',
    cost: 1,
    type: 'attack',
    gearSlot: 'Armor',
    gearName: 'Iron Gauntlet',
    numeral: 'V',
    damage: 6,
    block: 0,
    poiseBreakConditional: 2,
    poiseBreak: 0,
    exhaust: false,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="24,7 36,20 29,40 19,40 12,20" fill="currentColor" fill-opacity="0.14"/>
      <path d="M24 7L21 20L27 25L22 40"/>
      <path d="M10 14L15 17M38 14L33 17"/>
    </svg>`,
    describe({ enemyBroken, enemyAttacking, poiseVuln }) {
      const dmg = enemyBroken ? Math.round(this.damage * 1.5) : this.damage;
      const dmgCls = enemyBroken ? 'val-boost' : 'val-dmg';
      const poise = enemyAttacking && !enemyBroken && poiseVuln
        ? this.poiseBreakConditional + 1
        : this.poiseBreakConditional;
      const poiseCls = enemyAttacking && !enemyBroken ? 'val-boost' : 'val-poise';
      return `Deal <strong class="${dmgCls}">${dmg}</strong> dmg.<br>Break <strong class="${poiseCls}">${poise}</strong> Poise if attacking.`;
    },
  },

  second_wind: {
    id: 'second_wind',
    name: 'Second Wind',
    cost: 0,
    type: 'skill',
    gearSlot: 'Boots',
    gearName: 'Wayfarer Greaves',
    numeral: 'VI',
    damage: 0,
    block: 0,
    poiseBreak: 0,
    drawCards: 1,
    gainEnergy: 1,
    exhaust: true,
    icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M15 9H33L24 24L33 39H15L24 24L15 9Z" fill="currentColor" fill-opacity="0.14"/>
      <path d="M12 9H36M12 39H36"/>
      <circle cx="24" cy="33" r="1.8" fill="currentColor"/>
    </svg>`,
    describe() {
      return `Draw <strong class="val-gold">1</strong>, gain <strong class="val-gold">+1</strong> Energy.<br><span class="kw-exhaust">Exhaust</span>`;
    },
  },
};

// Exact 12-card Phase 1 Starter Deck
export const STARTER_DECK_LIST = [
  'strike',
  'strike',
  'strike',
  'heavy_cleave',
  'heavy_cleave',
  'brace',
  'brace',
  'brace',
  'riposte',
  'riposte',
  'sunder',
  'second_wind',
];

let nextUid = 1;

export function createStarterDeck() {
  return STARTER_DECK_LIST.map((cardId) => ({
    uid: `card_${nextUid++}`,
    def: CARD_DEFINITIONS[cardId],
  }));
}

export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
