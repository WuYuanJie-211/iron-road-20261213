// IRON ROAD drawing: flat vector shapes, thick outlines, big numbers. One function per
// screen; render() also records clickable hotspots into ui.hotspots for input.js.
import { PALETTE, VIEW } from './config.js';
import { SCREEN_COMBAT, SCREEN_MAP, SCREEN_OVER, SCREEN_REWARD, SCREEN_TITLE } from './world.js';

const FONT = 'system-ui, "Segoe UI", Roboto, sans-serif';
const KIND_COLOR = { attack: PALETTE.attack, block: PALETTE.block, skill: PALETTE.skill, power: PALETTE.power };
const KIND_LABEL = { attack: 'ATTACK', block: 'BLOCK', skill: 'SKILL', power: 'POWER' };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrap(ctx, str, x, y, maxWidth, size, color, lineHeight) {
  ctx.font = `600 ${size}px ${FONT}`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const trial = line ? `${line} ${w}` : w;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = w; } else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineHeight, size, color, 'center', 600));
  return lines.length;
}

// ---------- sprites (flat vector, drawn around centre x, ground y) ----------

function drawPlayer(ctx, x, y, block) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 5; ctx.strokeStyle = '#10141f'; ctx.lineJoin = 'round';
  // cloak
  ctx.fillStyle = '#3e8ef7';
  ctx.beginPath(); ctx.moveTo(-34, 70); ctx.lineTo(-22, -18); ctx.lineTo(22, -18); ctx.lineTo(34, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
  // helmet
  ctx.fillStyle = '#d7deeb';
  rr(ctx, -20, -62, 40, 44, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#10141f'; ctx.fillRect(-14, -40, 28, 7);
  // plume
  ctx.fillStyle = '#ffc233';
  ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(26, -84); ctx.lineTo(30, -58); ctx.closePath(); ctx.fill(); ctx.stroke();
  // shield
  ctx.fillStyle = '#2fbf71';
  ctx.beginPath(); ctx.moveTo(-52, -6); ctx.lineTo(-26, -6); ctx.lineTo(-26, 30); ctx.lineTo(-39, 46); ctx.lineTo(-52, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
  // sword
  ctx.strokeStyle = '#d7deeb'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(30, 20); ctx.lineTo(58, -34); ctx.stroke();
  ctx.strokeStyle = '#10141f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(22, 6); ctx.lineTo(40, 16); ctx.stroke();
  if (block > 0) {
    ctx.strokeStyle = 'rgba(62,142,247,0.85)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawHound(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = 5; ctx.strokeStyle = '#10141f'; ctx.lineJoin = 'round';
  ctx.fillStyle = '#b5651d';
  rr(ctx, -58, -28, 104, 52, 20); ctx.fill(); ctx.stroke(); // body
  rr(ctx, 28, -52, 44, 38, 12); ctx.fill(); ctx.stroke(); // head
  ctx.beginPath(); ctx.moveTo(38, -52); ctx.lineTo(48, -74); ctx.lineTo(58, -50); ctx.closePath(); ctx.fill(); ctx.stroke(); // ear
  ctx.fillStyle = '#8a4a12';
  for (const lx of [-44, -16, 22, 40]) { rr(ctx, lx, 20, 13, 42, 5); ctx.fill(); ctx.stroke(); } // legs
  ctx.strokeStyle = '#b5651d'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-56, -18); ctx.lineTo(-84, -44); ctx.stroke(); // tail
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(56, -38, 5, 0, Math.PI * 2); ctx.fill(); // eye
  ctx.fillStyle = '#10141f'; ctx.beginPath(); ctx.arc(70, -26, 4, 0, Math.PI * 2); ctx.fill(); // nose
  ctx.restore();
}

function drawGolem(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = 5; ctx.strokeStyle = '#10141f'; ctx.lineJoin = 'round';
  ctx.fillStyle = '#5b6b8c';
  rr(ctx, -46, -70, 92, 96, 12); ctx.fill(); ctx.stroke(); // torso
  rr(ctx, -26, -104, 52, 38, 8); ctx.fill(); ctx.stroke(); // head
  rr(ctx, -78, -58, 28, 74, 10); ctx.fill(); ctx.stroke(); // arms
  rr(ctx, 50, -58, 28, 74, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#46536e';
  rr(ctx, -40, 26, 30, 44, 6); ctx.fill(); ctx.stroke(); // legs
  rr(ctx, 10, 26, 30, 44, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffc233';
  ctx.beginPath(); ctx.arc(0, -30, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); // core
  ctx.fillRect(-16, -88, 10, 6); ctx.fillRect(6, -88, 10, 6); // eyes
  ctx.restore();
}

function drawWraith(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = 5; ctx.strokeStyle = '#10141f'; ctx.lineJoin = 'round';
  ctx.fillStyle = '#4b3a6b';
  ctx.beginPath();
  ctx.moveTo(0, -96); ctx.lineTo(46, -30); ctx.lineTo(56, 66); ctx.lineTo(30, 50); ctx.lineTo(10, 70);
  ctx.lineTo(-10, 50); ctx.lineTo(-30, 70); ctx.lineTo(-56, 66); ctx.lineTo(-46, -30); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#17102a';
  ctx.beginPath(); ctx.arc(0, -58, 24, 0, Math.PI * 2); ctx.fill(); // hood shadow
  ctx.fillStyle = '#7df9ff';
  ctx.beginPath(); ctx.arc(-9, -58, 4.5, 0, Math.PI * 2); ctx.arc(9, -58, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#9b5de5'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(34, 6); ctx.lineTo(64, -40); ctx.stroke(); // scythe arm
  ctx.restore();
}

function drawFurnace(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = 6; ctx.strokeStyle = '#10141f'; ctx.lineJoin = 'round';
  ctx.fillStyle = '#6e3b2a';
  rr(ctx, -72, -110, 144, 180, 16); ctx.fill(); ctx.stroke(); // body
  rr(ctx, -20, -150, 40, 44, 8); ctx.fill(); ctx.stroke(); // chimney
  ctx.fillStyle = '#2a1408';
  rr(ctx, -40, -36, 80, 76, 34); ctx.fill(); ctx.stroke(); // furnace door
  ctx.fillStyle = '#ff8c1a';
  ctx.beginPath(); ctx.moveTo(-26, 34); ctx.lineTo(-10, -8); ctx.lineTo(2, 20); ctx.lineTo(12, -16); ctx.lineTo(26, 34); ctx.closePath(); ctx.fill(); // flames
  ctx.fillStyle = '#ffc233';
  ctx.beginPath(); ctx.moveTo(-44, -108); ctx.lineTo(-30, -136); ctx.lineTo(-12, -112); ctx.lineTo(0, -140); ctx.lineTo(12, -112); ctx.lineTo(30, -136); ctx.lineTo(44, -108); ctx.closePath(); ctx.fill(); ctx.stroke(); // crown
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-34, -84, 16, 8); ctx.fillRect(18, -84, 16, 8); // eyes
  ctx.fillStyle = '#5a2e20';
  rr(ctx, -104, -70, 30, 96, 12); ctx.fill(); ctx.stroke(); // arms
  rr(ctx, 74, -70, 30, 96, 12); ctx.fill(); ctx.stroke();
  ctx.restore();
}

const SPRITES = { hound: drawHound, golem: drawGolem, wraith: drawWraith, furnace: drawFurnace };

// ---------- shared pieces ----------

function hpBar(ctx, x, y, w, hp, maxHp, block) {
  const h = 20;
  ctx.fillStyle = PALETTE.hpBack; rr(ctx, x - w / 2, y, w, h, 6); ctx.fill();
  ctx.fillStyle = PALETTE.hp; rr(ctx, x - w / 2, y, Math.max(0, w * hp / maxHp), h, 6); ctx.fill();
  ctx.strokeStyle = '#10141f'; ctx.lineWidth = 3; rr(ctx, x - w / 2, y, w, h, 6); ctx.stroke();
  text(ctx, `${Math.max(0, hp)} / ${maxHp}`, x, y + h / 2 + 1, 15, '#ffffff');
  if (block > 0) {
    ctx.fillStyle = PALETTE.blockChip;
    ctx.beginPath(); ctx.arc(x - w / 2 - 4, y + h / 2, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#10141f'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, String(block), x - w / 2 - 4, y + h / 2 + 1, 15, '#ffffff');
  }
}

function intentChip(ctx, x, y, intent) {
  const label = intent.kind === 'atk' ? `${intent.dmg}${intent.hits > 1 ? `×${intent.hits}` : ''}`
    : intent.kind === 'blk' ? `${intent.blk}` : `+${intent.str}`;
  const color = intent.kind === 'atk' ? PALETTE.intentAtk : intent.kind === 'blk' ? PALETTE.intentDef : PALETTE.intentBuff;
  const w = 104; const h = 44;
  ctx.fillStyle = '#10141f'; rr(ctx, x - w / 2, y - h / 2, w, h, 10); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 3; rr(ctx, x - w / 2, y - h / 2, w, h, 10); ctx.stroke();
  // icon
  ctx.save(); ctx.translate(x - 30, y); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round';
  if (intent.kind === 'atk') {
    ctx.beginPath(); ctx.moveTo(-8, 10); ctx.lineTo(8, -10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(3, 8); ctx.stroke();
  } else if (intent.kind === 'blk') {
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(9, -6); ctx.lineTo(9, 3); ctx.lineTo(0, 12); ctx.lineTo(-9, 3); ctx.lineTo(-9, -6); ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
      const a2 = a + Math.PI / 5;
      ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
      ctx.lineTo(Math.cos(a2) * 5, Math.sin(a2) * 5);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  text(ctx, label, x + 16, y + 1, 24, '#ffffff');
  text(ctx, 'NEXT', x, y - h / 2 - 12, 12, PALETTE.inkDim);
}

function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const color = KIND_COLOR[card.kind];
  ctx.save();
  if (opts.dim) ctx.globalAlpha = 0.55;
  ctx.fillStyle = '#f4f1e6'; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = opts.selected ? PALETTE.gold : '#10141f'; ctx.lineWidth = opts.selected ? 6 : 4;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
  // header band (name shrinks to fit beside the cost orb)
  ctx.fillStyle = color; rr(ctx, x + 6, y + 6, w - 12, 40, 9); ctx.fill();
  const nameStr = card.name.toUpperCase();
  let nameSize = 19;
  ctx.font = `700 ${nameSize}px ${FONT}`;
  while (ctx.measureText(nameStr).width > w - 62 && nameSize > 11) {
    nameSize -= 1;
    ctx.font = `700 ${nameSize}px ${FONT}`;
  }
  text(ctx, nameStr, x + w / 2 + 14, y + 27, nameSize, '#ffffff');
  // cost orb
  ctx.fillStyle = '#10141f'; ctx.beginPath(); ctx.arc(x + 24, y + 26, 19, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, String(card.cost), x + 24, y + 27, 22, PALETTE.gold);
  // big number
  const big = card.kind === 'attack' ? card.dmg : card.kind === 'block' ? card.blk : card.kind === 'power' ? `+${card.str}` : card.draw ? `+${card.draw}` : `+${card.heal}`;
  const bigLabel = card.kind === 'attack' ? (card.all ? 'DMG TO ALL' : 'DAMAGE') : card.kind === 'block' ? 'BLOCK' : card.kind === 'power' ? 'STRENGTH' : card.draw ? 'DRAW' : 'HEAL';
  text(ctx, String(big), x + w / 2, y + h * 0.40, 52, color);
  text(ctx, bigLabel, x + w / 2, y + h * 0.40 + 36, 14, '#5a6274');
  wrap(ctx, card.text, x + w / 2, y + h * 0.70, w - 24, 15, '#2c3345', 19);
  text(ctx, KIND_LABEL[card.kind], x + w / 2, y + h - 16, 13, color);
  ctx.restore();
}

function pile(ctx, x, y, count, label, color) {
  ctx.fillStyle = color; rr(ctx, x - 38, y - 52, 76, 104, 10); ctx.fill();
  ctx.strokeStyle = '#10141f'; ctx.lineWidth = 4; rr(ctx, x - 38, y - 52, 76, 104, 10); ctx.stroke();
  ctx.strokeStyle = 'rgba(16,20,31,0.5)'; ctx.lineWidth = 3; rr(ctx, x - 28, y - 42, 56, 84, 7); ctx.stroke();
  text(ctx, String(count), x, y + 2, 30, '#ffffff');
  text(ctx, label, x, y + 70, 14, PALETTE.inkDim);
}

function topBar(ctx, world) {
  ctx.fillStyle = PALETTE.bgDeep; ctx.fillRect(0, 0, VIEW.width, 64);
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(VIEW.width, 64); ctx.stroke();
  text(ctx, 'IRON ROAD', 24, 33, 26, PALETTE.gold, 'left', 800);
  const roomLabel = world.room ? `ROOM ${world.room.row + 1} OF ${world.map.length} · ${world.room.kind.toUpperCase()}` : 'THE ROAD AWAITS';
  text(ctx, roomLabel, VIEW.width / 2, 33, 19, PALETTE.ink);
  text(ctx, `◆ ${world.embers} EMBERS`, VIEW.width - 24, 33, 19, PALETTE.gold, 'right');
}

function floaters(ctx, world) {
  for (const f of world.floaters) {
    const rise = f.t * 46;
    ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
    text(ctx, f.text, f.x, f.y - rise, 30, f.color, 'center', 800);
  }
  ctx.globalAlpha = 1;
}

function banner(ctx, world) {
  if (world.bannerT <= 0 || !world.banner) return;
  ctx.globalAlpha = Math.min(1, world.bannerT);
  text(ctx, world.banner, VIEW.width / 2, 108, 34, PALETTE.gold, 'center', 800);
  ctx.globalAlpha = 1;
}

// ---------- screens ----------

function drawCombat(ctx, world, ui) {
  topBar(ctx, world);
  // ground
  ctx.fillStyle = '#1b2130'; ctx.fillRect(0, 452, VIEW.width, 268);
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 452); ctx.lineTo(VIEW.width, 452); ctx.stroke();
  // rail ties
  ctx.fillStyle = '#2c3345';
  for (let x = 30; x < VIEW.width; x += 90) ctx.fillRect(x, 486, 44, 10);

  // player
  drawPlayer(ctx, 250, 345, world.player.block);
  text(ctx, 'THE CONDUCTOR', 250, 460, 16, PALETTE.ink);
  hpBar(ctx, 250, 472, 190, world.player.hp, world.player.maxHp, world.player.block);
  if (world.player.strength > 0) text(ctx, `STR +${world.player.strength}`, 250, 508, 15, PALETTE.power);
  if (world.powers.length) {
    world.powers.forEach((p, i) => {
      ctx.fillStyle = PALETTE.power; rr(ctx, 130 + i * 64, 96, 56, 56, 10); ctx.fill();
      ctx.strokeStyle = '#10141f'; ctx.lineWidth = 3; rr(ctx, 130 + i * 64, 96, 56, 56, 10); ctx.stroke();
      text(ctx, `+${p.str}`, 158 + i * 64, 125, 20, '#ffffff');
    });
  }

  // enemies
  for (const e of world.enemies) {
    if (e.dead) continue;
    const bob = Math.sin(world.time * 2 + e.uid) * 4;
    if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.arc(e.x, 330, 84, 0, Math.PI * 2); ctx.fill(); }
    SPRITES[e.id](ctx, e.x, 345 + bob);
    text(ctx, e.name.toUpperCase(), e.x, 460, 16, PALETTE.ink);
    hpBar(ctx, e.x, 472, 180, e.hp, e.maxHp, e.block);
    intentChip(ctx, e.x, 196, e.intent);
    ui.hotspots.push({ kind: 'enemy', enemy: e, x: e.x - 95, y: 230, w: 190, h: 240 });
    if (world.selected >= 0) {
      ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      rr(ctx, e.x - 100, 222, 200, 256, 16); ctx.stroke(); ctx.setLineDash([]);
    }
  }

  // energy + piles + end turn
  const ey = 620;
  ctx.fillStyle = '#10141f'; ctx.beginPath(); ctx.arc(120, ey, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, `${world.player.energy}/3`, 120, ey + 1, 26, PALETTE.gold);
  text(ctx, 'ENERGY', 120, ey + 58, 13, PALETTE.inkDim);
  pile(ctx, 200, ey, world.drawPile.length, 'DECK', '#3e8ef7');
  pile(ctx, 1085, ey, world.discard.length, 'DISCARD', '#5b6b8c');

  const btn = { x: 1130, y: 520, w: 126, h: 52 };
  ctx.fillStyle = PALETTE.gold; rr(ctx, btn.x, btn.y, btn.w, btn.h, 12); ctx.fill();
  ctx.strokeStyle = '#10141f'; ctx.lineWidth = 4; rr(ctx, btn.x, btn.y, btn.w, btn.h, 12); ctx.stroke();
  text(ctx, 'END TURN', btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 19, '#10141f', 'center', 800);
  ui.hotspots.push({ kind: 'endturn', ...btn });
  text(ctx, `TURN ${world.turn}`, btn.x + btn.w / 2, btn.y - 20, 15, PALETTE.inkDim);

  // hand
  const cw = 148; const ch = 196; const gap = 12;
  const totalW = world.hand.length * cw + (world.hand.length - 1) * gap;
  const startX = VIEW.width / 2 - totalW / 2;
  world.hand.forEach((card, i) => {
    const lift = (world.selected === i ? 22 : ui.hover === i ? 12 : 0);
    const x = startX + i * (cw + gap); const y = 514 - lift;
    drawCard(ctx, card, x, y, cw, ch, { selected: world.selected === i, dim: card.cost > world.player.energy });
    text(ctx, String(i + 1), x + cw - 16, y + ch - 16, 13, '#5a6274');
    ui.hotspots.push({ kind: 'card', index: i, x, y, w: cw, h: ch });
  });
  if (world.selected >= 0) text(ctx, 'CHOOSE A TARGET', VIEW.width / 2, 116, 20, PALETTE.gold, 'center', 800);

  floaters(ctx, world);
  banner(ctx, world);
}

const ROOM_STYLE = {
  fight: { label: 'FIGHT', color: '#e5484d' },
  elite: { label: 'ELITE', color: '#9b5de5' },
  rest: { label: 'REST +16', color: '#2fbf71' },
  boss: { label: 'BOSS', color: '#ffc233' },
};

function roomPos(room, rows) {
  const x = 140 + room.x * (VIEW.width - 280);
  const y = 632 - (room.row / (rows - 1)) * 434;
  return { x, y };
}

function drawMap(ctx, world, ui) {
  topBar(ctx, world);
  text(ctx, 'THE IRON ROAD — PICK THE NEXT ROOM', VIEW.width / 2, 98, 26, PALETTE.ink, 'center', 800);
  const rows = world.map.length;
  const reachable = new Set(world.reachable());
  // paths
  ctx.strokeStyle = '#4a5570'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let r = 0; r < rows - 1; r += 1) {
    for (const a of world.map[r]) {
      for (const b of world.map[r + 1]) {
        const pa = roomPos(a, rows); const pb = roomPos(b, rows);
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
      }
    }
  }
  for (const row of world.map) {
    for (const room of row) {
      const { x, y } = roomPos(room, rows);
      const style = ROOM_STYLE[room.kind];
      const isNext = reachable.has(room);
      const r = room.kind === 'boss' ? 44 : 40;
      ctx.fillStyle = room.cleared ? '#3a4358' : style.color;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = room.current ? '#ffffff' : isNext ? PALETTE.gold : '#10141f';
      ctx.lineWidth = room.current || isNext ? 6 : 4; ctx.stroke();
      if (room.cleared) {
        text(ctx, '✓', x, y - 10, 32, '#2fbf71', 'center', 800);
        text(ctx, style.label, x, y + 24, 14, PALETTE.inkDim, 'center', 800);
      } else {
        // Glyph up, label inside the node: rows are too close for labels between nodes.
        if (room.kind === 'boss') text(ctx, '♛', x, y - 12, 38, '#10141f', 'center', 800);
        else if (room.kind === 'rest') text(ctx, '+', x, y - 12, 34, '#ffffff', 'center', 800);
        else text(ctx, '⚔', x, y - 12, 28, '#ffffff', 'center', 800);
        text(ctx, style.label, x, y + 24, 14, room.kind === 'boss' ? '#10141f' : '#ffffff', 'center', 800);
      }
      if (isNext) ui.hotspots.push({ kind: 'room', room, x: x - r, y: y - r, w: r * 2, h: r * 2 });
    }
  }
  text(ctx, `HP ${world.player.hp}/${world.player.maxHp} · DECK ${world.deck.length} CARDS · ROOMS CLEARED ${world.roomsCleared}`, VIEW.width / 2, 702, 18, PALETTE.ink);
  text(ctx, world.inCombat ? 'Mid-fight — press M to return to the battle.' : 'Clear the BOSS room to finish the run.', VIEW.width / 2, 128, 17, PALETTE.inkDim);
  floaters(ctx, world);
}

function drawReward(ctx, world, ui) {
  topBar(ctx, world);
  text(ctx, 'ROOM CLEARED — ADD A CARD TO YOUR DECK', VIEW.width / 2, 130, 30, PALETTE.gold, 'center', 800);
  text(ctx, `HP ${world.player.hp}/${world.player.maxHp} · DECK ${world.deck.length} CARDS`, VIEW.width / 2, 168, 18, PALETTE.inkDim);
  const cw = 210; const ch = 292; const gap = 36;
  const totalW = 3 * cw + 2 * gap;
  const startX = VIEW.width / 2 - totalW / 2;
  world.rewardChoices.forEach((card, i) => {
    const x = startX + i * (cw + gap); const y = 220 - (ui.hover === 100 + i ? 12 : 0);
    drawCard(ctx, card, x, y, cw, ch, { selected: ui.hover === 100 + i });
    ui.hotspots.push({ kind: 'reward', index: i, x, y, w: cw, h: ch });
  });
  const btn = { x: VIEW.width / 2 - 90, y: 560, w: 180, h: 52 };
  ctx.fillStyle = PALETTE.panel; rr(ctx, btn.x, btn.y, btn.w, btn.h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 3; rr(ctx, btn.x, btn.y, btn.w, btn.h, 12); ctx.stroke();
  text(ctx, 'SKIP (S)', btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 19, PALETTE.ink);
  ui.hotspots.push({ kind: 'skip', ...btn });
  floaters(ctx, world);
}

function drawTitle(ctx, world) {
  ctx.fillStyle = PALETTE.bgDeep; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawPlayer(ctx, 250, 380, 0);
  drawFurnace(ctx, 1030, 380);
  text(ctx, 'IRON ROAD', VIEW.width / 2, 170, 92, PALETTE.gold, 'center', 800);
  text(ctx, 'A roguelike deckbuilder on the last train line.', VIEW.width / 2, 232, 24, PALETTE.ink);
  wrap(ctx, 'Fight room to room. Spend 3 energy a turn, read enemy intents, draft a stronger deck, and beat the Furnace King to finish the run.', VIEW.width / 2, 292, 640, 19, PALETTE.inkDim, 26);
  const lines = [
    'CLICK a card, then CLICK an enemy to attack',
    'Keys 1-9 play cards · E ends the turn · M opens the map',
    'Block resets each turn — spend energy before it is wasted',
  ];
  lines.forEach((l, i) => text(ctx, l, VIEW.width / 2, 410 + i * 34, 19, PALETTE.ink));
  if (Math.floor(world.time * 1.6) % 2 === 0) text(ctx, 'PRESS ENTER', VIEW.width / 2, 560, 30, PALETTE.gold, 'center', 800);
  text(ctx, `SEED ${world.seed}`, VIEW.width / 2, 660, 14, PALETTE.inkDim);
}

function drawOver(ctx, world) {
  topBar(ctx, world);
  const won = world.won;
  text(ctx, won ? 'RUN COMPLETE' : 'THE ROAD ENDS', VIEW.width / 2, 150, 64, won ? PALETTE.gold : PALETTE.attack, 'center', 800);
  text(ctx, won ? 'The Furnace King is scrap. The line is yours.' : 'The train rolls on without you.', VIEW.width / 2, 200, 21, PALETTE.inkDim);
  const rows = [
    ['ROOMS CLEARED', String(world.roomsCleared)],
    ['ELITES BEATEN', String(world.elitesCleared)],
    ['DAMAGE DEALT', String(world.damageDealt)],
    ['HP REMAINING', `${Math.max(0, world.player.hp)} / ${world.player.maxHp}`],
    ['EMBERS', String(world.embers)],
    ['DECK SIZE', String(world.deck.length)],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, VIEW.width / 2 - 170, 280 + i * 44, 20, PALETTE.inkDim, 'right');
    text(ctx, v, VIEW.width / 2 + 170, 280 + i * 44, 22, PALETTE.ink, 'left', 800);
  });
  text(ctx, `SCORE ${world.score}`, VIEW.width / 2, 580, 40, PALETTE.gold, 'center', 800);
  text(ctx, 'PRESS R TO RIDE AGAIN', VIEW.width / 2, 640, 22, PALETTE.ink);
}

export function render(ctx, world, ui) {
  ui.hotspots = [];
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (world.screen === SCREEN_TITLE) drawTitle(ctx, world);
  else if (world.screen === SCREEN_MAP) drawMap(ctx, world, ui);
  else if (world.screen === SCREEN_COMBAT) drawCombat(ctx, world, ui);
  else if (world.screen === SCREEN_REWARD) drawReward(ctx, world, ui);
  else if (world.screen === SCREEN_OVER) drawOver(ctx, world);
}
