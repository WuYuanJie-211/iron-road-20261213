// IRON ROAD rules: run state, the room map, turn-based combat with telegraphed intents,
// card rewards and scoring. Pure logic — no canvas, no DOM — so the screenshot autopilot
// and the real input path drive exactly the same actions.
import { CARDS, ENEMIES, MAP_ROWS, PLAYER, REWARD_POOL, SCORE, SHOP_HEAL, SHOP_PRICES, STARTER_DECK } from './config.js';
import { makeRng, pick, randInt, shuffle } from './rng.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_MAP = 'map';
export const SCREEN_COMBAT = 'combat';
export const SCREEN_REWARD = 'reward';
export const SCREEN_SHOP = 'shop';
export const SCREEN_OVER = 'over';

export const EV_HIT = 1;
export const EV_BLOCK = 2;
export const EV_HEAL = 4;
export const EV_CARD = 8;
export const EV_TURN = 16;
export const EV_WIN = 32;
export const EV_LOSE = 64;

let uid = 1;

function makeCard(id) {
  return { uid: uid++, ...CARDS[id] };
}

function makeEnemy(id, depth, rng) {
  const base = ENEMIES[id];
  const hp = Math.round(base.hp + base.scale * depth);
  return {
    uid: uid++, id, name: base.name, boss: !!base.boss,
    hp, maxHp: hp, block: 0, strength: 0,
    moveIndex: randInt(rng, 0, base.moves.length - 1),
    intent: null, flash: 0, dead: false,
  };
}

export class World {
  constructor(seed = 7) {
    this.reset(seed);
  }

  reset(seed = 7) {
    uid = 1;
    this.rng = makeRng(seed);
    this.seed = seed;
    this.screen = SCREEN_TITLE;
    this.inCombat = false;
    this.room = null;
    this.time = 0;
    this.player = { hp: PLAYER.maxHp, maxHp: PLAYER.maxHp, block: 0, strength: 0, energy: 0 };
    this.deck = STARTER_DECK.map(makeCard);
    this.drawPile = [];
    this.hand = [];
    this.discard = [];
    this.powers = [];
    this.enemies = [];
    this.turn = 0;
    this.selected = -1; // hand index awaiting a target
    this.floaters = [];
    this.banner = '';
    this.bannerT = 0;
    this.winT = 0; // death beat: seconds left showing the KO before the reward screen
    this.rewardChoices = [];
    this.roomsCleared = 0;
    this.elitesCleared = 0;
    this.damageDealt = 0;
    this.embers = 0;
    this.lastEmbers = 0; // embers won in the fight just cleared — the reward screen shows it
    this.won = false;
    // Map: rows of room nodes with x positions spread across the width.
    this.map = MAP_ROWS.map((row, r) => row.map((room, i) => ({
      row: r, index: i, kind: room.kind, foes: room.foes ?? [],
      x: (i + 1) / (row.length + 1), cleared: false, current: false,
    })));
    this.atRow = -1;
    this.atIndex = 0;
    this.path = []; // rooms entered, in order — the map draws this as the visited trail
    this.score = 0;
  }

  // ---------- run flow ----------

  startRun() {
    this.screen = SCREEN_MAP;
    this.banner = 'CHOOSE YOUR ROAD';
    this.bannerT = 2;
    return EV_TURN;
  }

  /** Rooms reachable from the current position (row 0 at run start); none mid-fight or mid-shop. */
  reachable() {
    if (this.inCombat || this.screen === SCREEN_SHOP) return [];
    const nextRow = this.atRow + 1;
    if (nextRow >= this.map.length) return [];
    return this.map[nextRow];
  }

  enterRoom(room) {
    this.atRow = room.row;
    this.atIndex = room.index;
    if (this.path[this.path.length - 1] !== room) this.path.push(room);
    for (const row of this.map) for (const r of row) r.current = r === room;
    if (room.kind === 'shop') {
      this.room = room;
      this.screen = SCREEN_SHOP;
      this.banner = 'THE EMBER SHOP';
      this.bannerT = 2;
      return EV_TURN;
    }
    if (room.kind === 'rest') {
      const healed = Math.min(16, this.player.maxHp - this.player.hp);
      this.player.hp += healed;
      room.cleared = true;
      this.roomsCleared += 1;
      this.addFloater(640, 300, `+${healed} HP`, '#2fbf71');
      this.banner = 'RESTED AT THE SIDING';
      this.bannerT = 2;
      this.screen = SCREEN_MAP;
      return EV_HEAL;
    }
    this.startCombat(room);
    return EV_TURN;
  }

  /** Spend embers at the shop: 'heal' patches HP, 'remove' thins the deck, 'card' drafts blind. */
  shopBuy(kind) {
    if (this.screen !== SCREEN_SHOP) return 0;
    const price = SHOP_PRICES[kind];
    if (price === undefined || this.embers < price) return 0;
    if (kind === 'heal') {
      if (this.player.hp >= this.player.maxHp) return 0;
      this.embers -= price;
      const healed = Math.min(SHOP_HEAL, this.player.maxHp - this.player.hp);
      this.player.hp += healed;
      this.addFloater(640, 300, `+${healed} HP`, '#2fbf71');
      return EV_HEAL;
    }
    if (kind === 'remove') {
      if (this.deck.length <= 5) return 0;
      this.embers -= price;
      // Thin the weakest link first: a Strike if one is left, else any common, else the first card.
      let idx = this.deck.findIndex((c) => c.id === 'strike');
      if (idx < 0) idx = this.deck.findIndex((c) => c.rarity === 'common');
      if (idx < 0) idx = 0;
      const [gone] = this.deck.splice(idx, 1);
      this.addFloater(640, 300, `REMOVED ${gone.name.toUpperCase()}`, '#aab4cc');
      return EV_CARD;
    }
    // 'card': a random card from the reward pool joins the deck.
    this.embers -= price;
    const card = makeCard(pick(this.rng, REWARD_POOL));
    this.deck.push(card);
    this.addFloater(640, 300, `+ ${card.name.toUpperCase()}`, '#ffc233');
    return EV_CARD;
  }

  leaveShop() {
    if (this.screen !== SCREEN_SHOP) return 0;
    this.room.cleared = true;
    this.roomsCleared += 1;
    this.screen = SCREEN_MAP;
    this.banner = 'CHOOSE YOUR ROAD';
    this.bannerT = 2;
    return EV_TURN;
  }

  startCombat(room) {
    this.inCombat = true;
    this.winT = 0;
    this.floaters = [];
    this.banner = room.kind === 'boss' ? 'THE FURNACE KING' : 'FIGHT!';
    this.bannerT = 1.4;
    this.screen = SCREEN_COMBAT;
    this.room = room;
    this.enemies = room.foes.map((id) => makeEnemy(id, room.row, this.rng));
    // Stage positions (centre x per enemy) so floaters and rendering agree.
    this.enemies.forEach((e, i) => { e.x = 760 + i * 230 - (this.enemies.length - 1) * 115; });
    for (const e of this.enemies) this.rollIntent(e);
    this.player.block = 0;
    this.player.strength = 0;
    this.powers = [];
    this.drawPile = shuffle(this.rng, [...this.deck]);
    this.hand = [];
    this.discard = [];
    this.turn = 0;
    this.startTurn();
  }

  rollIntent(enemy) {
    const moves = ENEMIES[enemy.id].moves;
    enemy.moveIndex = (enemy.moveIndex + randInt(this.rng, 1, moves.length)) % moves.length;
    const m = moves[enemy.moveIndex];
    enemy.intent = { ...m, dmg: m.dmg ? m.dmg + enemy.strength : 0 };
  }

  startTurn() {
    this.turn += 1;
    this.player.block = 0;
    this.player.energy = PLAYER.energy;
    this.selected = -1;
    this.drawCards(PLAYER.draw);
    return EV_TURN;
  }

  drawCards(n) {
    for (let i = 0; i < n; i += 1) {
      if (this.drawPile.length === 0) {
        if (this.discard.length === 0) return;
        this.drawPile = shuffle(this.rng, this.discard);
        this.discard = [];
      }
      this.hand.push(this.drawPile.pop());
    }
  }

  // ---------- combat actions ----------

  aliveEnemies() {
    return this.enemies.filter((e) => !e.dead);
  }

  canPlay(handIndex) {
    const card = this.hand[handIndex];
    return !!card && card.cost <= this.player.energy && this.screen === SCREEN_COMBAT;
  }

  /** Select a card; attacks wait for a target, everything else resolves at once. */
  selectCard(handIndex) {
    if (!this.canPlay(handIndex)) return 0;
    const card = this.hand[handIndex];
    if (card.kind === 'attack' && !card.all) {
      this.selected = this.selected === handIndex ? -1 : handIndex;
      return EV_CARD;
    }
    return this.playCard(handIndex, null);
  }

  playCard(handIndex, target) {
    if (this.winT > 0) return 0; // the fight is won; the KO beat is playing out
    const card = this.hand[handIndex];
    if (!card || card.cost > this.player.energy) return 0;
    this.hand.splice(handIndex, 1);
    this.selected = -1;
    this.player.energy -= card.cost;
    let ev = EV_CARD;
    if (card.kind === 'attack') {
      const targets = card.all ? this.aliveEnemies() : [target ?? this.aliveEnemies()[0]];
      for (const t of targets) {
        if (!t) continue;
        const dealt = this.damageEnemy(t, card.dmg + this.player.strength);
        this.damageDealt += dealt;
        ev |= EV_HIT;
      }
      this.discard.push(card);
    } else if (card.kind === 'block') {
      this.player.block += card.blk;
      this.addFloater(250, 232, `+${card.blk} BLOCK`, '#3e8ef7');
      this.discard.push(card);
      ev |= EV_BLOCK;
    } else if (card.kind === 'skill') {
      if (card.draw) this.drawCards(card.draw);
      if (card.heal) {
        const healed = Math.min(card.heal, this.player.maxHp - this.player.hp);
        this.player.hp += healed;
        this.addFloater(250, 232, `+${healed} HP`, '#2fbf71');
        ev |= EV_HEAL;
      }
      this.discard.push(card);
    } else if (card.kind === 'power') {
      this.player.strength += card.str ?? 0;
      if (card.blk) this.player.block += card.blk;
      this.powers.push(card);
      this.addFloater(250, 232, `+${card.str} STRENGTH`, '#9b5de5');
      ev |= EV_BLOCK;
    }
    // Last enemy down: hold the combat screen for a short death beat — greyed sprite,
    // DEFEATED label, damage floaters still up — then step() hands over to winCombat.
    if (this.aliveEnemies().length === 0 && this.winT <= 0) this.winT = 0.9;
    return ev;
  }

  damageEnemy(enemy, amount) {
    const blocked = Math.min(enemy.block, amount);
    enemy.block -= blocked;
    const through = amount - blocked;
    enemy.hp -= through;
    enemy.flash = 0.35;
    this.addFloater((enemy.x ?? 900) + 118, 292, through > 0 ? `-${through}` : 'BLOCKED', through > 0 ? '#ffd166' : '#aab4cc');
    if (enemy.hp <= 0) enemy.dead = true;
    return through;
  }

  endTurn() {
    if (this.screen !== SCREEN_COMBAT || this.winT > 0) return 0;
    this.discard.push(...this.hand);
    this.hand = [];
    this.selected = -1;
    let ev = EV_TURN;
    for (const enemy of this.aliveEnemies()) {
      const intent = enemy.intent;
      if (intent.kind === 'atk') {
        for (let h = 0; h < intent.hits; h += 1) {
          const blocked = Math.min(this.player.block, intent.dmg);
          this.player.block -= blocked;
          const through = intent.dmg - blocked;
          this.player.hp -= through;
          this.addFloater(250, 232, through > 0 ? `-${through}` : 'BLOCKED', through > 0 ? '#ff6b6b' : '#aab4cc');
          ev |= EV_HIT;
          if (this.player.hp <= 0) return ev | this.loseRun();
        }
      } else if (intent.kind === 'blk') {
        enemy.block += intent.blk;
        this.addFloater((enemy.x ?? 900) + 118, 292, `+${intent.blk} BLOCK`, '#3e8ef7');
      } else if (intent.kind === 'buff') {
        enemy.strength += intent.str;
        this.addFloater((enemy.x ?? 900) + 118, 292, `+${intent.str} STR`, '#ffc233');
      }
      this.rollIntent(enemy);
    }
    ev |= this.startTurn();
    return ev;
  }

  winCombat() {
    this.inCombat = false;
    this.floaters = [];
    const room = this.room;
    room.cleared = true;
    this.roomsCleared += 1;
    if (room.kind === 'elite') this.elitesCleared += 1;
    if (room.kind === 'boss') return this.winRun();
    // Ember pay is fixed by room kind — fights 1, elites 2 — so shop prices
    // (heal 1, remove/card 2) always read against known earnings.
    this.lastEmbers = room.kind === 'elite' ? 2 : 1;
    this.embers += this.lastEmbers;
    this.rewardChoices = shuffle(this.rng, [...REWARD_POOL]).slice(0, 3).map(makeCard);
    this.screen = SCREEN_REWARD;
    this.banner = 'ROOM CLEARED';
    this.bannerT = 2;
    return EV_WIN;
  }

  chooseReward(index) {
    if (this.screen !== SCREEN_REWARD) return 0;
    if (index >= 0 && this.rewardChoices[index]) this.deck.push(this.rewardChoices[index]);
    this.rewardChoices = [];
    this.screen = SCREEN_MAP;
    this.banner = 'CHOOSE YOUR ROAD';
    this.bannerT = 2;
    return EV_CARD;
  }

  winRun() {
    this.won = true;
    this.screen = SCREEN_OVER;
    this.score = this.computeScore();
    return EV_WIN;
  }

  loseRun() {
    this.won = false;
    this.screen = SCREEN_OVER;
    this.score = this.computeScore();
    return EV_LOSE;
  }

  computeScore() {
    return this.roomsCleared * SCORE.room + this.elitesCleared * SCORE.elite
      + (this.won ? SCORE.boss : 0) + Math.max(0, this.player.hp) * SCORE.hpLeft
      + this.embers * SCORE.ember + Math.floor(this.damageDealt / 2);
  }

  // ---------- cosmetic time ----------

  addFloater(x, y, text, color) {
    // Stack simultaneous floaters upward so they never print over each other or a sprite:
    // anchors sit clear of the sprites (player head top ~261, enemy bodies end ~x+104).
    const clash = this.floaters.filter((f) => Math.abs(f.x - x) < 90).length;
    this.floaters.push({ x, y: y - clash * 36, text, color, t: 0, life: 1.1 });
  }

  /** Advance cosmetic timers; the one rule step() owns is ending the KO death beat. */
  step(dt) {
    this.time += dt;
    if (this.winT > 0) {
      this.winT -= dt;
      if (this.winT <= 0) this.winCombat();
    }
    if (this.bannerT > 0) this.bannerT -= dt;
    for (const f of this.floaters) f.t += dt;
    this.floaters = this.floaters.filter((f) => f.t < f.life);
    for (const e of this.enemies) if (e.flash > 0) e.flash -= dt;
  }
}
