// IRON ROAD drawing: flat vector shapes, thick outlines, big numbers. One function per
// screen; render() also records clickable hotspots into ui.hotspots for input.js.
import { PALETTE, SHOP_HEAL, SHOP_PRICES, VIEW } from './config.js';
import { SCREEN_COMBAT, SCREEN_MAP, SCREEN_OVER, SCREEN_REWARD, SCREEN_SHOP, SCREEN_TITLE } from './world.js';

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

/** Outlined text for floaters: stays readable over any sprite or backdrop. */
function textOutline(ctx, str, x, y, size, color) {
  ctx.font = `800 ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#10141f';
  ctx.lineWidth = 7;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function emberLabel(n) {
  return `${n} EMBER${n === 1 ? '' : 'S'}`;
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
  // cloak with a belt line and gold clasp
  ctx.fillStyle = '#3e8ef7';
  ctx.beginPath(); ctx.moveTo(-34, 70); ctx.lineTo(-22, -18); ctx.lineTo(22, -18); ctx.lineTo(34, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(16,20,31,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-27, 34); ctx.lineTo(27, 34); ctx.stroke();
  ctx.fillStyle = '#ffc233'; ctx.beginPath(); ctx.arc(0, 34, 5, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#10141f';
  // scarf tail streaming over the cloak
  ctx.fillStyle = '#e5484d';
  ctx.beginPath(); ctx.moveTo(10, -14); ctx.quadraticCurveTo(30, 2, 26, 26); ctx.lineTo(12, 20); ctx.quadraticCurveTo(16, 2, 8, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
  // helmet face plate
  ctx.fillStyle = '#d7deeb';
  rr(ctx, -20, -60, 40, 42, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#10141f'; ctx.fillRect(-14, -40, 28, 7);
  // conductor hat: wide brim, crown, gold band
  ctx.fillStyle = '#2c3345';
  ctx.beginPath(); ctx.ellipse(0, -60, 36, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  rr(ctx, -17, -86, 34, 28, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffc233'; ctx.fillRect(-17, -66, 34, 6);
  // scarf band at the neck
  ctx.fillStyle = '#e5484d';
  rr(ctx, -21, -20, 42, 13, 6); ctx.fill(); ctx.stroke();
  // shield
  ctx.fillStyle = '#2fbf71';
  ctx.beginPath(); ctx.moveTo(-52, -6); ctx.lineTo(-26, -6); ctx.lineTo(-26, 30); ctx.lineTo(-39, 46); ctx.lineTo(-52, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(16,20,31,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-39, -2); ctx.lineTo(-39, 38); ctx.stroke();
  // sword
  ctx.strokeStyle = '#d7deeb'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(30, 20); ctx.lineTo(58, -34); ctx.stroke();
  ctx.strokeStyle = '#10141f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(22, 6); ctx.lineTo(40, 16); ctx.stroke();
  // lantern hanging from the sword hand
  ctx.strokeStyle = '#10141f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(34, 24); ctx.lineTo(50, 40); ctx.stroke();
  ctx.fillStyle = '#2c3345'; rr(ctx, 40, 40, 22, 30, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffc233'; ctx.beginPath(); ctx.arc(51, 55, 6, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.arc(51, 55, 17, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.strokeStyle = '#10141f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(40, 48); ctx.lineTo(62, 48); ctx.moveTo(40, 62); ctx.lineTo(62, 62); ctx.stroke();
  if (block > 0) {
    ctx.strokeStyle = 'rgba(62,142,247,0.85)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawHound(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = 5; ctx.strokeStyle = '#10141f'; ctx.lineJoin = 'round';
  // segmented tail: three riveted links shrinking toward the tip
  ctx.fillStyle = '#8a4a12';
  for (const [tx, ty, tw, th] of [[-62, -24, 16, 12], [-76, -34, 13, 10], [-87, -43, 10, 8]]) {
    rr(ctx, tx, ty, tw, th, 4); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#d7deeb';
  ctx.beginPath(); ctx.arc(-54, -18, 2.5, 0, Math.PI * 2); ctx.arc(-70, -29, 2.5, 0, Math.PI * 2); ctx.fill();
  // legs
  ctx.fillStyle = '#8a4a12';
  for (const lx of [-44, -16, 22, 40]) { rr(ctx, lx, 20, 13, 42, 5); ctx.fill(); ctx.stroke(); }
  // body
  ctx.fillStyle = '#b5651d';
  rr(ctx, -58, -28, 104, 52, 20); ctx.fill(); ctx.stroke();
  // riveted back plate
  ctx.fillStyle = '#cf7a2e';
  rr(ctx, -50, -30, 66, 20, 9); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d7deeb';
  for (const rx of [-40, -22, -4, 10]) { ctx.beginPath(); ctx.arc(rx, -20, 3, 0, Math.PI * 2); ctx.fill(); }
  // riveted shoulder plate
  ctx.fillStyle = '#a85a18';
  ctx.beginPath(); ctx.arc(2, 4, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d7deeb'; ctx.beginPath(); ctx.arc(2, 4, 3.5, 0, Math.PI * 2); ctx.fill();
  // studded collar (the head overlaps its front edge)
  ctx.fillStyle = '#e5484d';
  rr(ctx, 16, -44, 13, 52, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffc233';
  for (const cy of [-34, -18, -2]) { ctx.beginPath(); ctx.arc(22.5, cy, 3, 0, Math.PI * 2); ctx.fill(); }
  // head
  ctx.fillStyle = '#b5651d';
  rr(ctx, 28, -52, 44, 38, 12); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(38, -52); ctx.lineTo(48, -74); ctx.lineTo(58, -50); ctx.closePath(); ctx.fill(); ctx.stroke(); // ear
  // jaw + fang
  ctx.fillStyle = '#a85a18'; rr(ctx, 44, -16, 28, 10, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(62, -16); ctx.lineTo(67, -16); ctx.lineTo(64.5, -8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(56, -38, 5, 0, Math.PI * 2); ctx.fill(); // eye
  ctx.fillStyle = '#10141f'; ctx.beginPath(); ctx.arc(70, -26, 4, 0, Math.PI * 2); ctx.fill(); // nose
  ctx.restore();
}

function drawGolem(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = 5; ctx.strokeStyle = '#10141f'; ctx.lineJoin = 'round';
  // antenna with a signal light
  ctx.strokeStyle = '#10141f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(0, -122); ctx.stroke();
  ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(0, -127, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.fillStyle = '#5b6b8c';
  rr(ctx, -46, -70, 92, 96, 12); ctx.fill(); ctx.stroke(); // torso
  rr(ctx, -26, -104, 52, 38, 8); ctx.fill(); ctx.stroke(); // head
  // shoulder pads over the arms
  ctx.fillStyle = '#46536e';
  rr(ctx, -84, -78, 36, 24, 8); ctx.fill(); ctx.stroke();
  rr(ctx, 48, -78, 36, 24, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5b6b8c';
  rr(ctx, -78, -58, 28, 74, 10); ctx.fill(); ctx.stroke(); // arms
  rr(ctx, 50, -58, 28, 74, 10); ctx.fill(); ctx.stroke();
  // rivets down the arm plates
  ctx.fillStyle = '#d7deeb';
  for (const ry of [-40, -18, 4]) {
    ctx.beginPath(); ctx.arc(-64, ry, 3, 0, Math.PI * 2); ctx.arc(64, ry, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#46536e';
  rr(ctx, -40, 26, 30, 44, 6); ctx.fill(); ctx.stroke(); // legs
  rr(ctx, 10, 26, 30, 44, 6); ctx.fill(); ctx.stroke();
  // chest grille under the core
  ctx.strokeStyle = 'rgba(16,20,31,0.6)'; ctx.lineWidth = 3;
  for (const gy of [-8, 2, 12]) { ctx.beginPath(); ctx.moveTo(-30, gy); ctx.lineTo(30, gy); ctx.stroke(); }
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
  // chain of links across the cloak, held by a gold clasp
  ctx.strokeStyle = '#aab4cc'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const cx = -28 + i * 14; const cy = -16 + Math.sin(i / 4 * Math.PI) * 8;
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#ffc233'; ctx.beginPath(); ctx.arc(0, -6, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // scythe: haft plus a crescent blade
  ctx.strokeStyle = '#9b5de5'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(34, 6); ctx.lineTo(64, -40); ctx.stroke();
  ctx.fillStyle = '#d7deeb'; ctx.lineWidth = 4; ctx.strokeStyle = '#10141f';
  ctx.beginPath();
  ctx.moveTo(64, -40); ctx.quadraticCurveTo(90, -46, 86, -20); ctx.quadraticCurveTo(74, -32, 60, -31);
  ctx.closePath(); ctx.fill(); ctx.stroke();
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
  // riveted boiler band across the chest
  ctx.fillStyle = '#5a2e20'; ctx.fillRect(-72, -64, 144, 10);
  ctx.fillStyle = '#d7deeb';
  for (const rx of [-56, -28, 0, 28, 56]) { ctx.beginPath(); ctx.arc(rx, -59, 3, 0, Math.PI * 2); ctx.fill(); }
  // ember sparks drifting off the furnace door
  ctx.fillStyle = '#ffc233';
  for (const [sx, sy, sr] of [[-52, -20, 3], [54, -8, 2.5], [-48, 16, 2.5], [50, 28, 3], [0, -52, 2.5]]) {
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#5a2e20';
  rr(ctx, -104, -70, 30, 96, 12); ctx.fill(); ctx.stroke(); // arms
  rr(ctx, 74, -70, 30, 96, 12); ctx.fill(); ctx.stroke();
  // claw fingers
  ctx.fillStyle = '#d7deeb';
  for (const baseX of [-98, 80]) {
    for (let i = 0; i < 3; i += 1) {
      const cx = baseX + i * 9;
      ctx.beginPath(); ctx.moveTo(cx, 26); ctx.lineTo(cx + 7, 26); ctx.lineTo(cx + 3.5, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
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
  // Main number plus a plain-words sublabel that names the unit: "4×2" over
  // "4 DMG · 2 HITS" can only read as two hits of 4 damage, never 8 total.
  const label = intent.kind === 'atk' ? `${intent.dmg}${intent.hits > 1 ? `×${intent.hits}` : ''}`
    : intent.kind === 'blk' ? `${intent.blk}` : `+${intent.str}`;
  const sub = intent.kind === 'atk' ? (intent.hits > 1 ? `${intent.dmg} DMG · ${intent.hits} HITS` : 'DMG')
    : intent.kind === 'blk' ? 'BLOCK' : 'STRENGTH';
  const color = intent.kind === 'atk' ? PALETTE.intentAtk : intent.kind === 'blk' ? PALETTE.intentDef : PALETTE.intentBuff;
  const w = 172; const h = 54;
  ctx.fillStyle = '#10141f'; rr(ctx, x - w / 2, y - h / 2, w, h, 10); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 3; rr(ctx, x - w / 2, y - h / 2, w, h, 10); ctx.stroke();
  // icon
  ctx.save(); ctx.translate(x - 54, y); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round';
  if (intent.kind === 'atk') {
    ctx.beginPath(); ctx.moveTo(-9, 11); ctx.lineTo(9, -11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(3, 8); ctx.stroke();
  } else if (intent.kind === 'blk') {
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(10, -7); ctx.lineTo(10, 3); ctx.lineTo(0, 13); ctx.lineTo(-10, 3); ctx.lineTo(-10, -7); ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
      const a2 = a + Math.PI / 5;
      ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
      ctx.lineTo(Math.cos(a2) * 5.5, Math.sin(a2) * 5.5);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  text(ctx, label, x + 18, y - 8, 25, '#ffffff', 'center', 800);
  text(ctx, sub, x + 18, y + 15, 12, PALETTE.inkDim, 'center', 700);
  text(ctx, 'NEXT', x, y - h / 2 - 11, 12, PALETTE.inkDim);
}

/** Simple bold glyph per card, drawn centred at (0,0) inside a medallion of radius r. */
function cardGlyph(ctx, card, r, color) {
  ctx.save();
  ctx.strokeStyle = '#2c3345'; ctx.fillStyle = color; ctx.lineWidth = Math.max(3, r * 0.16);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const s = r / 26;
  ctx.scale(s, s);
  if (card.id === 'strike' || card.id === 'jab') {
    // sword (jab is the short one)
    const len = card.id === 'jab' ? 15 : 20;
    ctx.beginPath(); ctx.moveTo(-len * 0.7, len * 0.7); ctx.lineTo(len * 0.7, -len * 0.7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(2, 8); ctx.stroke();
    ctx.beginPath(); ctx.arc(-len * 0.85, len * 0.85, 3.4, 0, Math.PI * 2); ctx.fill();
  } else if (card.id === 'heavy') {
    // hammer
    ctx.beginPath(); ctx.moveTo(-12, 16); ctx.lineTo(6, -4); ctx.stroke();
    ctx.save(); ctx.translate(9, -8); ctx.rotate(-0.7);
    rr(ctx, -13, -8, 26, 15, 3); ctx.fill(); ctx.stroke(); ctx.restore();
  } else if (card.id === 'cleave') {
    // axe
    ctx.beginPath(); ctx.moveTo(-8, 18); ctx.lineTo(8, -14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, -16); ctx.quadraticCurveTo(22, -12, 20, 4); ctx.quadraticCurveTo(10, -2, 4, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (card.id === 'guard') {
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(15, -11); ctx.lineTo(15, 4); ctx.lineTo(0, 19); ctx.lineTo(-15, 4); ctx.lineTo(-15, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (card.id === 'ironwall') {
    // battlement
    ctx.beginPath();
    ctx.moveTo(-18, 16); ctx.lineTo(-18, -8); ctx.lineTo(-11, -8); ctx.lineTo(-11, -16); ctx.lineTo(-4, -16); ctx.lineTo(-4, -8);
    ctx.lineTo(4, -8); ctx.lineTo(4, -16); ctx.lineTo(11, -16); ctx.lineTo(11, -8); ctx.lineTo(18, -8); ctx.lineTo(18, 16); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (card.id === 'surge') {
    // lightning bolt
    ctx.beginPath(); ctx.moveTo(4, -20); ctx.lineTo(-10, 2); ctx.lineTo(-1, 2); ctx.lineTo(-5, 20); ctx.lineTo(11, -4); ctx.lineTo(1, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (card.id === 'mend') {
    // healing cross
    ctx.beginPath();
    ctx.moveTo(-6, -18); ctx.lineTo(6, -18); ctx.lineTo(6, -6); ctx.lineTo(18, -6); ctx.lineTo(18, 6); ctx.lineTo(6, 6);
    ctx.lineTo(6, 18); ctx.lineTo(-6, 18); ctx.lineTo(-6, 6); ctx.lineTo(-18, 6); ctx.lineTo(-18, -6); ctx.lineTo(-6, -6); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (card.id === 'brand') {
    // flame
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.quadraticCurveTo(14, -6, 12, 6); ctx.quadraticCurveTo(10, 18, 0, 19);
    ctx.quadraticCurveTo(-11, 18, -12, 5); ctx.quadraticCurveTo(-13, -6, -5, -12); ctx.quadraticCurveTo(-4, -5, 1, -4);
    ctx.quadraticCurveTo(2, -12, 0, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    // anvil
    ctx.beginPath();
    ctx.moveTo(-19, -8); ctx.lineTo(10, -8); ctx.quadraticCurveTo(19, -7, 20, -13); ctx.lineTo(20, -4);
    ctx.quadraticCurveTo(12, 0, 5, 1); ctx.lineTo(5, 8); ctx.lineTo(13, 8); ctx.lineTo(13, 15); ctx.lineTo(-13, 15);
    ctx.lineTo(-13, 8); ctx.lineTo(-5, 8); ctx.lineTo(-5, 1); ctx.quadraticCurveTo(-13, 0, -19, -3); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const color = KIND_COLOR[card.kind];
  ctx.save();
  // Playable cards carry a gold halo so affordability reads at a glance — a 0-cost card
  // stays lit at 0 energy while its cost-1 neighbours go dark.
  if (opts.playable && !opts.selected) {
    ctx.strokeStyle = 'rgba(255,194,51,0.95)'; ctx.lineWidth = 3;
    rr(ctx, x - 4, y - 4, w + 8, h + 8, 16); ctx.stroke();
  }
  // Dimmed cards are drawn fully opaque first, then washed grey below — drawing
  // the whole card at low alpha would let the arena show through the card face.
  ctx.fillStyle = '#f4f1e6'; rr(ctx, x, y, w, h, 14); ctx.fill();
  // rarity frame: uncommon gets a steel inner line, rare a gold inner line
  if (card.rarity === 'uncommon') {
    ctx.strokeStyle = '#8fa3c4'; ctx.lineWidth = 3; rr(ctx, x + 5, y + 5, w - 10, h - 10, 11); ctx.stroke();
  } else if (card.rarity === 'rare') {
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; rr(ctx, x + 5, y + 5, w - 10, h - 10, 11); ctx.stroke();
  }
  ctx.strokeStyle = opts.selected ? PALETTE.gold : '#10141f'; ctx.lineWidth = opts.selected ? 6 : 4;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
  // Header band; the name keeps one font size on every card and squeezes to fit
  // the span between the cost orb and the band's right edge, keeping at least
  // 8px of clear padding on both sides so long names never touch either.
  ctx.fillStyle = color; rr(ctx, x + 6, y + 6, w - 12, 40, 9); ctx.fill();
  const nameStr = card.name.toUpperCase();
  const nameSize = 17;
  ctx.font = `700 ${nameSize}px ${FONT}`;
  const nameW = ctx.measureText(nameStr).width;
  const nameLeft = x + 52; // cost orb's right edge (x+24, r19) plus 9px
  const nameRight = x + w - 14; // band's right edge minus 8px
  const avail = nameRight - nameLeft - 16;
  ctx.save();
  ctx.translate((nameLeft + nameRight) / 2, y + 27);
  if (nameW > avail) ctx.scale(avail / nameW, 1);
  text(ctx, nameStr, 0, 0, nameSize, '#ffffff');
  ctx.restore();
  // cost orb
  ctx.fillStyle = '#10141f'; ctx.beginPath(); ctx.arc(x + 24, y + 26, 19, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, String(card.cost), x + 24, y + 27, 22, PALETTE.gold);
  // glyph medallion
  const medY = y + h * 0.33; const medR = Math.min(34, h * 0.115);
  ctx.save();
  ctx.globalAlpha *= 0.16; ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x + w / 2, medY, medR + 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.translate(x + w / 2, medY); cardGlyph(ctx, card, medR, color); ctx.restore();
  // big number
  const big = card.kind === 'attack' ? card.dmg : card.kind === 'block' ? card.blk : card.kind === 'power' ? `+${card.str}` : card.draw ? `+${card.draw}` : `+${card.heal}`;
  const bigLabel = card.kind === 'attack' ? (card.all ? 'DMG TO ALL' : 'DAMAGE') : card.kind === 'block' ? 'BLOCK' : card.kind === 'power' ? 'STRENGTH' : card.draw ? 'DRAW' : 'HEAL';
  text(ctx, String(big), x + w / 2, y + h * 0.56, Math.round(h * 0.23), color, 'center', 800);
  text(ctx, bigLabel, x + w / 2, y + h * 0.56 + h * 0.115, 13, '#5a6274');
  wrap(ctx, card.text, x + w / 2, y + h * 0.77, w - 24, 15, '#2c3345', 18);
  // Unplayable wash: a solid grey veil clipped to the card face, composited over
  // the opaque card — the card reads desaturated and spent, and no background
  // can bleed through. The border is re-stroked so the card edge stays crisp.
  if (opts.dim) {
    ctx.save();
    rr(ctx, x, y, w, h, 14); ctx.clip();
    ctx.fillStyle = 'rgba(108,116,134,0.58)';
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.strokeStyle = '#10141f'; ctx.lineWidth = 4;
    rr(ctx, x, y, w, h, 14); ctx.stroke();
  }
  // Footer at full strength even on dimmed cards: type label bottom-left, keyboard hint
  // as a keycap bottom-right — the key number must never read as a second stat.
  ctx.globalAlpha = 1;
  if (opts.key != null) {
    text(ctx, KIND_LABEL[card.kind], x + 14, y + h - 15, 13, color, 'left', 800);
    const kw = 22; const kh = 20; const kx = x + w - 12 - kw; const ky = y + h - 25;
    ctx.fillStyle = '#10141f'; rr(ctx, kx, ky, kw, kh, 5); ctx.fill();
    ctx.strokeStyle = '#5a6274'; ctx.lineWidth = 2; rr(ctx, kx, ky, kw, kh, 5); ctx.stroke();
    text(ctx, String(opts.key), kx + kw / 2, ky + kh / 2 + 1, 13, '#f4f1e6');
  } else {
    text(ctx, KIND_LABEL[card.kind], x + w / 2, y + h - 15, 13, color, 'center', 800);
  }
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
  // One source of truth for the header: the fight you are in, else the room you pick next.
  const total = world.map.length;
  let roomLabel;
  if (world.inCombat && world.room) roomLabel = `ROOM ${world.room.row + 1} OF ${total} · ${world.room.kind.toUpperCase()}`;
  else if (world.screen === SCREEN_OVER) roomLabel = world.won ? 'RUN COMPLETE' : 'THE ROAD ENDS';
  else if (world.screen === SCREEN_REWARD && world.room) roomLabel = `ROOM ${world.room.row + 1} OF ${total} · CLEARED`;
  else if (world.screen === SCREEN_SHOP && world.room) roomLabel = `ROOM ${world.room.row + 1} OF ${total} · SHOP`;
  else roomLabel = `ROOM ${Math.min(world.atRow + 2, total)} OF ${total} · CHOOSE`;
  text(ctx, roomLabel, VIEW.width / 2, 33, 19, PALETTE.ink);
  text(ctx, `◆ ${emberLabel(world.embers)}`, VIEW.width - 24, 33, 19, PALETTE.gold, 'right');
}

function floaters(ctx, world) {
  for (const f of world.floaters) {
    const rise = f.t * 46;
    ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
    textOutline(ctx, f.text, f.x, f.y - rise, 30, f.color);
  }
  ctx.globalAlpha = 1;
}

function banner(ctx, world) {
  if (world.bannerT <= 0 || !world.banner) return;
  // Full strength, then a short fade tail — FIGHT! is gone well before the turn plays out.
  ctx.globalAlpha = Math.min(1, world.bannerT / 0.3);
  textOutline(ctx, world.banner, VIEW.width / 2, 100, 34, PALETTE.gold);
  ctx.globalAlpha = 1;
}

// ---------- screens ----------

function arenaBackdrop(ctx) {
  // Back wall in flat bands (keeps the palette small), riveted posts, beam, lanterns.
  const wallBands = ['#2b3348', '#293147', '#262e42', '#242b3e', '#222839', '#202635'];
  wallBands.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, 64 + i * 65, VIEW.width, 65);
  });
  ctx.fillStyle = 'rgba(16,20,31,0.35)';
  for (let x = 84; x < VIEW.width; x += 168) ctx.fillRect(x, 64, 14, 388);
  ctx.fillStyle = '#171c26'; ctx.fillRect(0, 138, VIEW.width, 10);
  for (const x of [300, 640, 980]) {
    ctx.strokeStyle = '#10141f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, 148); ctx.lineTo(x, 162); ctx.stroke();
    ctx.fillStyle = '#ffc233'; ctx.beginPath(); ctx.arc(x, 170, 7, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.10; ctx.beginPath(); ctx.arc(x, 170, 30, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  // Floor: the iron road itself — two rails converging to a vanishing point, ties between.
  const floorBands = ['#232a3c', '#1f2636', '#1b2130', '#161b27'];
  floorBands.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, 452 + i * 67, VIEW.width, 67);
  });
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 452); ctx.lineTo(VIEW.width, 452); ctx.stroke();
  ctx.strokeStyle = '#3d4a66'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(120, VIEW.height); ctx.lineTo(560, 452); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1160, VIEW.height); ctx.lineTo(720, 452); ctx.stroke();
  ctx.fillStyle = '#2c3345';
  for (let i = 0; i < 6; i += 1) {
    const t = i / 5;
    const y = 470 + t * t * 220;
    const half = 90 + t * 330;
    ctx.fillRect(640 - half, y, half * 2, 6 + t * 8);
  }
  // Banded vignette so the fighters pop against the edges.
  ctx.save();
  ctx.strokeStyle = 'rgba(5,7,12,0.16)';
  for (const [rx, ry] of [[790, 470], [700, 400], [615, 335]]) {
    ctx.lineWidth = 95;
    ctx.beginPath(); ctx.ellipse(640, 392, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function groundShadow(ctx, x, w) {
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#05070c';
  ctx.beginPath(); ctx.ellipse(x, 432, w, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawCombat(ctx, world, ui) {
  topBar(ctx, world);
  arenaBackdrop(ctx);

  // player
  groundShadow(ctx, 250, 84);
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
    if (e.dead) {
      // KO beat: the fallen enemy stays on stage greyed out under a DEFEATED label,
      // HP bar empty, until the death beat ends and the reward screen takes over.
      groundShadow(ctx, e.x, e.boss ? 110 : 80);
      ctx.save();
      ctx.globalAlpha = 0.45;
      SPRITES[e.id](ctx, e.x, 345);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = 0.35; ctx.fillStyle = '#8b93a7';
      ctx.beginPath(); ctx.arc(e.x, 330, 84, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      textOutline(ctx, 'DEFEATED', e.x, 168, 24, '#ff6b6b');
      text(ctx, e.name.toUpperCase(), e.x, 460, 16, PALETTE.inkDim);
      hpBar(ctx, e.x, 472, 180, 0, e.maxHp, 0);
      continue;
    }
    const bob = Math.sin(world.time * 2 + e.uid) * 4;
    if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.arc(e.x, 330, 84, 0, Math.PI * 2); ctx.fill(); }
    groundShadow(ctx, e.x, e.boss ? 110 : 80);
    SPRITES[e.id](ctx, e.x, 345 + bob);
    text(ctx, e.name.toUpperCase(), e.x, 460, 16, PALETTE.ink);
    hpBar(ctx, e.x, 472, 180, e.hp, e.maxHp, e.block);
    intentChip(ctx, e.x, 168, e.intent);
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
  pile(ctx, 200, ey, world.drawPile.length, 'DRAW', '#3e8ef7');
  pile(ctx, 1085, ey, world.discard.length, 'DISCARD', '#5b6b8c');

  const btn = { x: 1130, y: 520, w: 126, h: 52 };
  if (world.winT > 0) {
    // KO beat: the fight is won and input is locked, so the button becomes a
    // cleared chip instead of implying the player must still end the turn.
    const chip = { x: 1118, y: btn.y, w: 150, h: btn.h };
    ctx.fillStyle = '#2fbf71'; rr(ctx, chip.x, chip.y, chip.w, chip.h, 12); ctx.fill();
    ctx.strokeStyle = '#10141f'; ctx.lineWidth = 4; rr(ctx, chip.x, chip.y, chip.w, chip.h, 12); ctx.stroke();
    text(ctx, 'ROOM CLEARED ✓', chip.x + chip.w / 2, chip.y + chip.h / 2 + 1, 13, '#10141f', 'center', 800);
  } else {
    ctx.fillStyle = PALETTE.gold; rr(ctx, btn.x, btn.y, btn.w, btn.h, 12); ctx.fill();
    ctx.strokeStyle = '#10141f'; ctx.lineWidth = 4; rr(ctx, btn.x, btn.y, btn.w, btn.h, 12); ctx.stroke();
    text(ctx, 'END TURN', btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 19, '#10141f', 'center', 800);
    ui.hotspots.push({ kind: 'endturn', ...btn });
  }
  text(ctx, `TURN ${world.turn}`, btn.x + btn.w / 2, btn.y - 20, 15, PALETTE.inkDim);

  // hand
  const cw = 148; const ch = 196; const gap = 12;
  const totalW = world.hand.length * cw + (world.hand.length - 1) * gap;
  const startX = VIEW.width / 2 - totalW / 2;
  world.hand.forEach((card, i) => {
    const lift = (world.selected === i ? 22 : ui.hover === i ? 12 : 0);
    const x = startX + i * (cw + gap); const y = 514 - lift;
    drawCard(ctx, card, x, y, cw, ch, {
      selected: world.selected === i,
      dim: card.cost > world.player.energy,
      playable: card.cost <= world.player.energy,
      key: i + 1,
    });
    ui.hotspots.push({ kind: 'card', index: i, x, y, w: cw, h: ch });
  });
  if (world.selected >= 0) textOutline(ctx, 'CHOOSE A TARGET', VIEW.width / 2, 100, 20, PALETTE.gold);

  floaters(ctx, world);
  banner(ctx, world);
}

const ROOM_STYLE = {
  fight: { label: 'FIGHT', color: '#e5484d' },
  elite: { label: 'ELITE', color: '#9b5de5' },
  rest: { label: 'REST +16', color: '#2fbf71' },
  shop: { label: 'SHOP', color: '#ff9f43' },
  boss: { label: 'BOSS', color: '#ffc233' },
};

function roomPos(room, rows) {
  const x = 140 + room.x * (VIEW.width - 280);
  // Rows spread 190..648: with node radii 36-40 the vertical gap stays ≥11px,
  // so every connector — REST → BOSS included — shows between the circles.
  const y = 648 - (room.row / (rows - 1)) * 458;
  return { x, y };
}

function drawMap(ctx, world, ui) {
  topBar(ctx, world);
  text(ctx, 'THE IRON ROAD — PICK THE NEXT ROOM', VIEW.width / 2, 98, 26, PALETTE.ink, 'center', 800);
  const rows = world.map.length;
  const reachable = new Set(world.reachable());
  const here = world.path[world.path.length - 1] ?? null;
  // connectors under the nodes; the edges you can take next glow gold
  ctx.lineCap = 'round';
  for (let r = 0; r < rows - 1; r += 1) {
    for (const a of world.map[r]) {
      for (const b of world.map[r + 1]) {
        const pa = roomPos(a, rows); const pb = roomPos(b, rows);
        const live = a === here && reachable.has(b);
        ctx.strokeStyle = live ? PALETTE.gold : '#5a6a8c';
        ctx.lineWidth = live ? 4 : 3;
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
      }
    }
  }
  // visited trail: dashed gold line through the rooms already taken, in order
  if (world.path.length > 1) {
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 5; ctx.setLineDash([12, 9]);
    ctx.beginPath();
    world.path.forEach((room, i) => {
      const p = roomPos(room, rows);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke(); ctx.setLineDash([]);
  }
  for (const row of world.map) {
    for (const room of row) {
      const { x, y } = roomPos(room, rows);
      const style = ROOM_STYLE[room.kind];
      const isNext = reachable.has(room);
      const r = room.kind === 'boss' ? 40 : 36;
      ctx.fillStyle = room.cleared ? '#3a4358' : style.color;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      if (isNext) {
        // Every reachable next room wears the same double ring — gold outer,
        // white inner — exactly as the legend's NEXT ROOM swatch draws it.
        // (Gold alone washed out on the orange shop node; the pair reads on
        // every node colour, so both choices carry it.)
        ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.strokeStyle = room.current ? '#ffffff' : '#10141f';
        ctx.lineWidth = room.current ? 6 : 4; ctx.stroke();
      }
      // Glyph up, label inside the node — sized to the chord so REST +16 never clips the rim.
      if (room.cleared) {
        text(ctx, '✓', x, y - 11, 28, '#2fbf71', 'center', 800);
        text(ctx, style.label, x, y + 17, 13, PALETTE.inkDim, 'center', 800);
      } else {
        if (room.kind === 'boss') text(ctx, '♛', x, y - 11, 32, '#10141f', 'center', 800);
        else if (room.kind === 'rest') text(ctx, '+', x, y - 11, 30, '#ffffff', 'center', 800);
        else if (room.kind === 'shop') text(ctx, '◆', x, y - 11, 24, '#10141f', 'center', 800);
        else text(ctx, '⚔', x, y - 11, 24, '#ffffff', 'center', 800);
        text(ctx, style.label, x, y + 17, 13, room.kind === 'boss' || room.kind === 'shop' ? '#10141f' : '#ffffff', 'center', 800);
      }
      // Price tag on the shop node, so embers read as spendable before you ever enter.
      if (room.kind === 'shop' && !room.cleared) {
        const tag = `HEAL ${SHOP_HEAL} HP ◆${SHOP_PRICES.heal} · CARD ◆${SHOP_PRICES.card}`;
        ctx.font = `700 13px ${FONT}`;
        const tw = ctx.measureText(tag).width + 22;
        ctx.fillStyle = '#10141f'; rr(ctx, x - r - 10 - tw, y - 13, tw, 26, 13); ctx.fill();
        ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2; rr(ctx, x - r - 10 - tw, y - 13, tw, 26, 13); ctx.stroke();
        text(ctx, tag, x - r - 10 - tw / 2, y + 1, 13, PALETTE.gold, 'center', 700);
      }
      if (isNext) ui.hotspots.push({ kind: 'room', room, x: x - r, y: y - r, w: r * 2, h: r * 2 });
    }
  }
  // Legend, bottom-left where no nodes reach. Edge styles are spelled out so the
  // solid gold lines to unvisited rooms never read as the dashed road already taken.
  const lx = 44; let ly = 532;
  text(ctx, 'LEGEND', lx, ly, 14, PALETTE.inkDim, 'left', 800); ly += 26;
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(lx + 9, ly, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(lx + 9, ly, 6, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'NEXT ROOM', lx + 28, ly, 14, PALETTE.ink, 'left'); ly += 24;
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 20, ly); ctx.stroke();
  text(ctx, 'PATH TO NEXT ROOM', lx + 28, ly, 14, PALETTE.ink, 'left'); ly += 24;
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4; ctx.setLineDash([7, 5]);
  ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 20, ly); ctx.stroke(); ctx.setLineDash([]);
  text(ctx, 'ROAD TAKEN', lx + 28, ly, 14, PALETTE.ink, 'left'); ly += 24;
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(lx + 9, ly, 9, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'YOU ARE HERE', lx + 28, ly, 14, PALETTE.ink, 'left'); ly += 24;
  text(ctx, '✓', lx + 9, ly, 16, '#2fbf71', 'center', 800);
  text(ctx, 'CLEARED', lx + 28, ly, 14, PALETTE.ink, 'left'); ly += 24;
  ctx.fillStyle = ROOM_STYLE.shop.color;
  ctx.beginPath(); ctx.arc(lx + 9, ly, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#10141f'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, '◆', lx + 9, ly + 1, 10, '#10141f', 'center', 800);
  text(ctx, 'SHOP · SPEND EMBERS', lx + 28, ly, 14, PALETTE.ink, 'left');
  text(ctx, `HP ${world.player.hp}/${world.player.maxHp} · DECK ${world.deck.length} CARDS · ${emberLabel(world.embers)}`, VIEW.width / 2, 702, 18, PALETTE.ink);
  text(ctx, world.inCombat ? 'Mid-fight — press M to return to the battle.' : 'Clear the BOSS room to finish the run.', VIEW.width / 2, 128, 17, PALETTE.inkDim);
  floaters(ctx, world);
}

/** The iron-road floor as a band at the screen's foot — grounds the reward and shop screens. */
function floorBand(ctx, y0) {
  const bands = ['#232a3c', '#1f2636', '#1b2130', '#161b27'];
  const bh = (VIEW.height - y0) / bands.length;
  bands.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, y0 + i * bh, VIEW.width, bh + 1);
  });
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(VIEW.width, y0); ctx.stroke();
  ctx.strokeStyle = '#3d4a66'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(220, VIEW.height); ctx.lineTo(560, y0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1060, VIEW.height); ctx.lineTo(720, y0); ctx.stroke();
  ctx.fillStyle = '#2c3345';
  for (let i = 0; i < 3; i += 1) {
    const t = i / 2;
    const y = y0 + 14 + t * t * (VIEW.height - y0 - 26);
    const half = 80 + t * 240;
    ctx.fillRect(640 - half, y, half * 2, 5 + t * 5);
  }
}

function drawReward(ctx, world, ui) {
  topBar(ctx, world);
  floorBand(ctx, 624);
  // Content block centred between the top bar and the floor band.
  text(ctx, 'ROOM CLEARED — ADD A CARD TO YOUR DECK', VIEW.width / 2, 150, 30, PALETTE.gold, 'center', 800);
  text(ctx, `HP ${world.player.hp}/${world.player.maxHp} · DECK ${world.deck.length} CARDS`, VIEW.width / 2, 188, 18, PALETTE.inkDim);
  text(ctx, `+${emberLabel(world.lastEmbers)} · SHOP: HEAL ${SHOP_HEAL} HP ◆${SHOP_PRICES.heal} · REMOVE ◆${SHOP_PRICES.remove} · CARD ◆${SHOP_PRICES.card}`, VIEW.width / 2, 216, 18, PALETTE.gold, 'center', 800);
  const cw = 210; const ch = 292; const gap = 36;
  const totalW = 3 * cw + 2 * gap;
  const startX = VIEW.width / 2 - totalW / 2;
  world.rewardChoices.forEach((card, i) => {
    const x = startX + i * (cw + gap); const y = 248 - (ui.hover === 100 + i ? 12 : 0);
    drawCard(ctx, card, x, y, cw, ch, { selected: ui.hover === 100 + i, key: i + 1 });
    ui.hotspots.push({ kind: 'reward', index: i, x, y, w: cw, h: ch });
  });
  // Current deck beside the choices, so synergy is judgeable before picking.
  const groups = new Map();
  for (const c of world.deck) groups.set(c.id, { card: c, n: (groups.get(c.id)?.n ?? 0) + 1 });
  const kindOrder = { attack: 0, block: 1, skill: 2, power: 3 };
  const lines = [...groups.values()].sort((a, b) => kindOrder[a.card.kind] - kindOrder[b.card.kind] || a.card.name.localeCompare(b.card.name));
  const px = 1024; const py = 248; const pw = 232; const ph = 292;
  ctx.fillStyle = PALETTE.panel; rr(ctx, px, py, pw, ph, 14); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 3; rr(ctx, px, py, pw, ph, 14); ctx.stroke();
  text(ctx, `YOUR DECK · ${world.deck.length}`, px + pw / 2, py + 26, 17, PALETTE.gold, 'center', 800);
  // Row spacing shrinks as the deck diversifies, so the list never reaches the summary lines.
  const step = Math.min(24, (ph - 122) / Math.max(1, lines.length));
  lines.forEach(({ card, n }, i) => {
    const ly = py + 60 + i * step;
    ctx.fillStyle = KIND_COLOR[card.kind];
    ctx.beginPath(); ctx.arc(px + 22, ly, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, card.name.toUpperCase(), px + 38, ly, 15, PALETTE.ink, 'left', 700);
    text(ctx, `×${n}`, px + pw - 16, ly, 15, PALETTE.inkDim, 'right', 700);
  });
  const kindCount = { attack: 0, block: 0, skill: 0, power: 0 };
  for (const c of world.deck) kindCount[c.kind] += 1;
  text(ctx, `MIX ATK×${kindCount.attack} BLK×${kindCount.block} SKL×${kindCount.skill} POW×${kindCount.power}`, px + pw / 2, py + ph - 46, 13, PALETTE.ink, 'center', 700);
  text(ctx, 'Pick a card to add it.', px + pw / 2, py + ph - 22, 14, PALETTE.inkDim);
  const btn = { x: VIEW.width / 2 - 90, y: 562, w: 180, h: 52 };
  ctx.fillStyle = PALETTE.panel; rr(ctx, btn.x, btn.y, btn.w, btn.h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 3; rr(ctx, btn.x, btn.y, btn.w, btn.h, 12); ctx.stroke();
  text(ctx, 'SKIP (S)', btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 19, PALETTE.ink);
  ui.hotspots.push({ kind: 'skip', ...btn });
  floaters(ctx, world);
}

function drawShop(ctx, world, ui) {
  topBar(ctx, world);
  floorBand(ctx, 624);
  text(ctx, 'THE EMBER SHOP', VIEW.width / 2, 138, 40, PALETTE.gold, 'center', 800);
  text(ctx, `◆ ${emberLabel(world.embers)} · HP ${world.player.hp}/${world.player.maxHp} · DECK ${world.deck.length} CARDS`, VIEW.width / 2, 182, 20, PALETTE.ink);
  const offers = [
    {
      buy: 'heal', glyphCard: { id: 'mend' }, color: PALETTE.skill,
      title: `HEAL ${SHOP_HEAL} HP`, desc: 'Patch up before the next fight.',
      price: SHOP_PRICES.heal, blocked: world.player.hp >= world.player.maxHp ? 'FULL HP' : null,
    },
    {
      buy: 'remove', glyphCard: null, color: PALETTE.attack,
      title: 'REMOVE A CARD', desc: 'Thin the deck: drop a Strike.',
      price: SHOP_PRICES.remove, blocked: world.deck.length <= 5 ? 'DECK TOO THIN' : null,
    },
    {
      buy: 'card', glyphCard: { id: 'brand' }, color: PALETTE.power,
      title: 'BUY A CARD', desc: 'Add a random card to your deck.',
      price: SHOP_PRICES.card, blocked: null,
    },
  ];
  const pw = 300; const ph = 268; const gap = 30;
  const startX = VIEW.width / 2 - (3 * pw + 2 * gap) / 2;
  offers.forEach((offer, i) => {
    const x = startX + i * (pw + gap); const y = 222;
    const afford = world.embers >= offer.price && !offer.blocked;
    ctx.fillStyle = PALETTE.panel; rr(ctx, x, y, pw, ph, 14); ctx.fill();
    ctx.strokeStyle = afford ? offer.color : PALETTE.panelEdge; ctx.lineWidth = afford ? 4 : 3;
    rr(ctx, x, y, pw, ph, 14); ctx.stroke();
    // glyph medallion
    ctx.save();
    ctx.globalAlpha = 0.16; ctx.fillStyle = offer.color;
    ctx.beginPath(); ctx.arc(x + pw / 2, y + 62, 40, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (offer.glyphCard) {
      ctx.save(); ctx.translate(x + pw / 2, y + 62); cardGlyph(ctx, offer.glyphCard, 34, offer.color); ctx.restore();
    } else {
      text(ctx, '✕', x + pw / 2, y + 64, 44, offer.color, 'center', 800);
    }
    text(ctx, offer.title, x + pw / 2, y + 124, 24, PALETTE.ink, 'center', 800);
    wrap(ctx, offer.desc, x + pw / 2, y + 150, pw - 40, 16, PALETTE.inkDim, 20);
    text(ctx, `◆ ${offer.price}`, x + pw / 2, y + 194, 28, PALETTE.gold, 'center', 800);
    const btn = { x: x + pw / 2 - 90, y: y + ph - 62, w: 180, h: 46 };
    ctx.fillStyle = afford ? PALETTE.gold : '#3a4358'; rr(ctx, btn.x, btn.y, btn.w, btn.h, 11); ctx.fill();
    ctx.strokeStyle = '#10141f'; ctx.lineWidth = 3; rr(ctx, btn.x, btn.y, btn.w, btn.h, 11); ctx.stroke();
    text(ctx, afford ? 'BUY' : offer.blocked ?? `NEED ◆${offer.price}`, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 18, afford ? '#10141f' : PALETTE.inkDim, 'center', 800);
    if (afford) ui.hotspots.push({ kind: 'shopbuy', buy: offer.buy, ...btn });
  });
  const leave = { x: VIEW.width / 2 - 110, y: 528, w: 220, h: 54 };
  ctx.fillStyle = PALETTE.gold; rr(ctx, leave.x, leave.y, leave.w, leave.h, 12); ctx.fill();
  ctx.strokeStyle = '#10141f'; ctx.lineWidth = 4; rr(ctx, leave.x, leave.y, leave.w, leave.h, 12); ctx.stroke();
  text(ctx, 'LEAVE SHOP (L)', leave.x + leave.w / 2, leave.y + leave.h / 2 + 1, 20, '#10141f', 'center', 800);
  ui.hotspots.push({ kind: 'shopleave', ...leave });
  text(ctx, 'Keys 1-3 buy · L leaves. Embers come from won fights.', VIEW.width / 2, 608, 16, PALETTE.inkDim);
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
    'Win fights for embers — spend them at the SHOP on the road',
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
  else if (world.screen === SCREEN_SHOP) drawShop(ctx, world, ui);
  else if (world.screen === SCREEN_OVER) drawOver(ctx, world);
}
