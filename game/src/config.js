// IRON ROAD tuning: canvas geometry, palette, the card pool, the enemy roster and the run map.
// Everything balance-shaped lives here so world.js stays rules-only and render.js stays drawing-only.

export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  bg: '#232936',
  bgDeep: '#171c26',
  panel: '#2c3345',
  panelEdge: '#4a5570',
  ink: '#f2f4fa',
  inkDim: '#aab4cc',
  gold: '#ffc233',
  attack: '#e5484d',
  block: '#3e8ef7',
  skill: '#2fbf71',
  power: '#9b5de5',
  hp: '#e5484d',
  hpBack: '#4a2430',
  blockChip: '#3e8ef7',
  intentAtk: '#e5484d',
  intentDef: '#3e8ef7',
  intentBuff: '#ffc233',
};

export const PLAYER = { maxHp: 62, energy: 3, draw: 5 };

/**
 * Card pool. kind drives colour and targeting: attack needs a target enemy; block and skill
 * apply to the player; power stays in play for the rest of the fight.
 * Fields: id, name, cost, kind, dmg, blk, draw, heal, str (strength), text (one short line).
 */
export const CARDS = {
  strike: { id: 'strike', name: 'Strike', cost: 1, kind: 'attack', rarity: 'common', dmg: 7, text: 'Deal 7 damage.' },
  jab: { id: 'jab', name: 'Jab', cost: 0, kind: 'attack', rarity: 'common', dmg: 4, text: 'Deal 4 damage.' },
  heavy: { id: 'heavy', name: 'Heavy Blow', cost: 2, kind: 'attack', rarity: 'uncommon', dmg: 15, text: 'Deal 15 damage.' },
  cleave: { id: 'cleave', name: 'Cleave', cost: 2, kind: 'attack', rarity: 'uncommon', dmg: 9, all: true, text: 'Deal 9 to ALL enemies.' },
  guard: { id: 'guard', name: 'Guard', cost: 1, kind: 'block', rarity: 'common', blk: 8, text: 'Gain 8 Block.' },
  ironwall: { id: 'ironwall', name: 'Iron Wall', cost: 2, kind: 'block', rarity: 'uncommon', blk: 15, text: 'Gain 15 Block.' },
  surge: { id: 'surge', name: 'Surge', cost: 1, kind: 'skill', rarity: 'common', draw: 2, text: 'Draw 2 cards.' },
  mend: { id: 'mend', name: 'Mend', cost: 2, kind: 'skill', rarity: 'uncommon', heal: 9, text: 'Heal 9 HP.' },
  brand: { id: 'brand', name: 'Ember Brand', cost: 1, kind: 'power', rarity: 'rare', str: 2, text: 'Gain 2 Strength.' },
  anvil: { id: 'anvil', name: 'Anvil Heart', cost: 2, kind: 'power', rarity: 'rare', str: 3, blk: 6, text: 'Gain 3 Strength, 6 Block.' },
};

/** The ten-card starting deck. */
export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'jab', 'guard', 'guard', 'guard', 'heavy', 'surge'];

/** Cards offered as fight rewards (never the pure starters in bulk). */
export const REWARD_POOL = ['heavy', 'cleave', 'ironwall', 'surge', 'mend', 'brand', 'anvil', 'jab'];

/**
 * Enemy roster. `moves` is the intent cycle the enemy telegraphs: atk (damage, x hits),
 * blk (gains block), buff (gains strength). hp scales a little per room depth.
 */
export const ENEMIES = {
  hound: {
    id: 'hound', name: 'Rust Hound', hp: 26, scale: 1.6,
    moves: [{ kind: 'atk', dmg: 6, hits: 1 }, { kind: 'atk', dmg: 4, hits: 2 }, { kind: 'buff', str: 2 }],
  },
  golem: {
    id: 'golem', name: 'Iron Golem', hp: 40, scale: 2.2,
    moves: [{ kind: 'blk', blk: 10 }, { kind: 'atk', dmg: 11, hits: 1 }, { kind: 'atk', dmg: 8, hits: 1 }],
  },
  wraith: {
    id: 'wraith', name: 'Rail Wraith', hp: 30, scale: 1.8,
    moves: [{ kind: 'atk', dmg: 9, hits: 1 }, { kind: 'buff', str: 3 }, { kind: 'atk', dmg: 5, hits: 2 }],
  },
  furnace: {
    id: 'furnace', name: 'Furnace King', hp: 95, scale: 0, boss: true,
    moves: [{ kind: 'atk', dmg: 13, hits: 1 }, { kind: 'blk', blk: 14 }, { kind: 'atk', dmg: 7, hits: 3 }, { kind: 'buff', str: 3 }],
  },
};

/**
 * The run map: rows of rooms, bottom to top. Each room lists the rooms above it it connects to.
 * The top room is the boss; clearing it ends the run.
 */
export const MAP_ROWS = [
  [{ kind: 'fight', foes: ['hound'] }],
  [{ kind: 'shop' }, { kind: 'fight', foes: ['wraith'] }],
  [{ kind: 'fight', foes: ['hound', 'hound'] }, { kind: 'fight', foes: ['golem'] }],
  [{ kind: 'elite', foes: ['golem', 'wraith'] }, { kind: 'fight', foes: ['wraith', 'hound'] }],
  [{ kind: 'rest' }],
  [{ kind: 'boss', foes: ['furnace'] }],
];

/** The ember shop: embers won in fights buy healing, deck thinning, or a random card.
 * A fight pays 1 ember and an elite 2, so prices stay within a room or two of earnings:
 * heal costs the single ember a first fight pays, so the room-2 shop is never a dead node. */
export const SHOP_PRICES = { heal: 1, remove: 2, card: 2 };
export const SHOP_HEAL = 20;

/** Score weights for the run summary. */
export const SCORE = { room: 120, elite: 200, boss: 500, hpLeft: 6, ember: 25 };
