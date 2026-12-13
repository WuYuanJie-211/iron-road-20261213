// Screenshot scenes behind ?shot=turn|played|reward|map. Each scene drives the real rules
// with a simple autopilot (block when the telegraphed damage beats current block, otherwise
// hit the weakest enemy, powers early), so every frame is a moment a real run passes through
// and the same seed always stages the same frame. Progression is monotonic: fresh fight →
// cards spent → fight won, draft open → reward taken, back on the map choosing room 2
// with the cleared first room behind and HP, deck and embers carried over unchanged.
import { SCREEN_COMBAT } from './world.js';

function incomingDamage(world) {
  return world.aliveEnemies().reduce((sum, e) => sum + (e.intent.kind === 'atk' ? e.intent.dmg * e.intent.hits : 0), 0);
}

function weakest(world) {
  return world.aliveEnemies().sort((a, b) => a.hp - b.hp)[0];
}

/** Play one card by autopilot policy; returns false when nothing useful is affordable. */
function autopilotPlay(world) {
  const hand = world.hand;
  const affordable = hand.map((c, i) => [c, i]).filter(([c]) => c.cost <= world.player.energy);
  if (!affordable.length) return false;
  // Powers first: they pay off every later turn.
  const power = affordable.find(([c]) => c.kind === 'power');
  if (power) { world.playCard(power[1], null); return true; }
  // Block when the telegraphed hit would get through.
  if (incomingDamage(world) > world.player.block) {
    const blk = affordable.filter(([c]) => c.kind === 'block').sort((a, b) => b[0].blk - a[0].blk)[0];
    if (blk) { world.playCard(blk[1], null); return true; }
  }
  // Draw skills keep the hand full.
  const draw = affordable.find(([c]) => c.kind === 'skill' && c.draw);
  if (draw && world.hand.length <= 5) { world.playCard(draw[1], null); return true; }
  // Otherwise the biggest attack into the weakest enemy.
  const atk = affordable.filter(([c]) => c.kind === 'attack').sort((a, b) => b[0].dmg - a[0].dmg)[0];
  if (atk) { world.playCard(atk[1], weakest(world)); return true; }
  const anyBlock = affordable.find(([c]) => c.kind === 'block');
  if (anyBlock) { world.playCard(anyBlock[1], null); return true; }
  return false;
}

function autopilotTurn(world) {
  let guard = 0;
  while (world.screen === SCREEN_COMBAT && autopilotPlay(world) && guard < 12) guard += 1;
  if (world.screen === SCREEN_COMBAT) world.endTurn();
}

function settle(world, seconds) {
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i += 1) world.step(1 / 60);
}

function freshFight(world) {
  world.startRun();
  world.enterRoom(world.map[0][0]);
}

export function stageShot(name, world) {
  freshFight(world);
  if (name === 'turn') {
    settle(world, 0.4);
    return;
  }
  if (name === 'played') {
    // Let the FIGHT! banner finish first (it lives 1.4s), then play the lethal setup:
    // Heavy Blow (15) and Strike (7) spend all 3 energy and leave the 26-HP hound on
    // 4 HP, with the 0-cost Jab still haloed in hand as the finisher. Freeze mid-flight
    // so both damage floaters are still up.
    settle(world, 1.6);
    const playById = (id) => {
      const i = world.hand.findIndex((c) => c.id === id);
      if (i >= 0) world.playCard(i, weakest(world));
    };
    playById('heavy');
    playById('strike');
    settle(world, 0.22);
    return;
  }
  // reward and map both need the fight won first.
  let guard = 0;
  while (world.screen === SCREEN_COMBAT && guard < 60) { autopilotTurn(world); guard += 1; }
  if (name === 'map') {
    // The moment right after the reward pick: take the Anvil Heart offered first on the
    // reward screen, then the map is choosing room 2 — room 1 cleared behind, the two
    // row-2 fights ringed as next rooms, the shop above them with its price tag, and
    // HP, deck and embers exactly as the reward frame left them.
    const pick = world.rewardChoices.findIndex((c) => c.id === 'anvil');
    world.chooseReward(pick >= 0 ? pick : 0);
  }
  settle(world, 0.4);
}
