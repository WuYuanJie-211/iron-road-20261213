// IRON ROAD bootstrap: canvas scaling, the render loop, and ?shot= staging for screenshots.
// Normal play runs a fixed cosmetic step; rules only move on player actions.
import { VIEW } from './config.js';
import { World } from './world.js';
import { render } from './render.js';
import { bindInput, makeUi } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const shot = params.get('shot');

const world = new World(seed);
const ui = makeUi();

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function viewTransform() {
  const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  const ox = (canvas.width - VIEW.width * scale) / 2;
  const oy = (canvas.height - VIEW.height * scale) / 2;
  return { scale, ox, oy };
}

function toGameCoords(e) {
  const rect = canvas.getBoundingClientRect();
  const { scale, ox, oy } = viewTransform();
  const px = (e.clientX - rect.left) * (canvas.width / rect.width);
  const py = (e.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - ox) / scale, y: (py - oy) / scale };
}

bindInput(canvas, world, ui, toGameCoords);

if (shot) {
  stageShot(shot, world);
  const { scale, ox, oy } = viewTransform();
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  render(ctx, world, ui);
  status.textContent = `IRON ROAD screenshot scene ${shot}`;
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    world.step(dt);
    const { scale, ox, oy } = viewTransform();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#10141f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    render(ctx, world, ui);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
