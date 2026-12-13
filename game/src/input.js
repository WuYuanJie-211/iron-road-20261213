// Mouse + keyboard. Clicks resolve against the hotspots render() recorded last frame;
// keys mirror the same actions (1-9 cards, E end turn, M map, S skip, R restart, Enter start).
import { EV_BLOCK, EV_CARD, EV_HEAL, EV_HIT, EV_LOSE, EV_TURN, EV_WIN, SCREEN_COMBAT, SCREEN_MAP, SCREEN_OVER, SCREEN_REWARD, SCREEN_SHOP, SCREEN_TITLE } from './world.js';
import { sfx, unlockAudio } from './audio.js';

export function makeUi() {
  return { hotspots: [], hover: -1, mouseX: 0, mouseY: 0 };
}

function playSfxFor(ev) {
  if (ev & EV_LOSE) sfx('lose');
  else if (ev & EV_WIN) sfx('win');
  else if (ev & EV_HIT) sfx('hit');
  else if (ev & EV_HEAL) sfx('heal');
  else if (ev & EV_BLOCK) sfx('block');
  else if (ev & EV_CARD) sfx('card');
  else if (ev & EV_TURN) sfx('turn');
}

function hitTest(ui, x, y) {
  for (let i = ui.hotspots.length - 1; i >= 0; i -= 1) {
    const h = ui.hotspots[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function bindInput(canvas, world, ui, toGameCoords) {
  canvas.addEventListener('pointermove', (e) => {
    const { x, y } = toGameCoords(e);
    ui.mouseX = x; ui.mouseY = y;
    const h = hitTest(ui, x, y);
    ui.hover = h && h.kind === 'card' ? h.index : h && h.kind === 'reward' ? 100 + h.index : -1;
    canvas.style.cursor = h ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    const { x, y } = toGameCoords(e);
    const h = hitTest(ui, x, y);
    if (!h) {
      if (world.screen === SCREEN_TITLE) playSfxFor(world.startRun());
      return;
    }
    if (h.kind === 'card') playSfxFor(world.selectCard(h.index));
    else if (h.kind === 'enemy' && world.selected >= 0) playSfxFor(world.playCard(world.selected, h.enemy));
    else if (h.kind === 'endturn') playSfxFor(world.endTurn());
    else if (h.kind === 'room') playSfxFor(world.enterRoom(h.room));
    else if (h.kind === 'reward') playSfxFor(world.chooseReward(h.index));
    else if (h.kind === 'skip') playSfxFor(world.chooseReward(-1));
    else if (h.kind === 'shopbuy') playSfxFor(world.shopBuy(h.buy));
    else if (h.kind === 'shopleave') playSfxFor(world.leaveShop());
  });

  window.addEventListener('keydown', (e) => {
    unlockAudio();
    const key = e.key.toLowerCase();
    if (world.screen === SCREEN_TITLE && (key === 'enter' || key === ' ')) { playSfxFor(world.startRun()); return; }
    if (world.screen === SCREEN_OVER && key === 'r') { world.reset(world.seed + 1); return; }
    if (world.screen === SCREEN_REWARD) {
      if (key >= '1' && key <= '3') playSfxFor(world.chooseReward(Number(key) - 1));
      else if (key === 's') playSfxFor(world.chooseReward(-1));
      return;
    }
    if (world.screen === SCREEN_SHOP) {
      if (key === '1') playSfxFor(world.shopBuy('heal'));
      else if (key === '2') playSfxFor(world.shopBuy('remove'));
      else if (key === '3') playSfxFor(world.shopBuy('card'));
      else if (key === 'l' || key === 'enter') playSfxFor(world.leaveShop());
      return;
    }
    if (world.screen === SCREEN_MAP) {
      if (key === 'm' && world.inCombat) { world.screen = SCREEN_COMBAT; return; }
      const rooms = world.reachable();
      if (key >= '1' && key <= String(rooms.length)) playSfxFor(world.enterRoom(rooms[Number(key) - 1]));
      return;
    }
    if (world.screen === SCREEN_COMBAT) {
      if (key === 'e') { playSfxFor(world.endTurn()); return; }
      if (key === 'm') { world.screen = SCREEN_MAP; return; }
      if (key >= '1' && key <= '9') {
        const idx = Number(key) - 1;
        const card = world.hand[idx];
        if (card && card.kind === 'attack' && !card.all) {
          const weakest = world.aliveEnemies().sort((a, b) => a.hp - b.hp)[0];
          playSfxFor(world.playCard(idx, weakest));
        } else playSfxFor(world.selectCard(idx));
      }
    }
  });
}
