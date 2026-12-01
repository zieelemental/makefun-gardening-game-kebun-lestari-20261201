// Kebun Lestari — entry point: canvas setup, the frame loop, and the deterministic
// showcase scenes (?scene=cover|planting|harvest|market) used for screenshots.
// The scenes are built only from the game's own world rules and state.
import { CANVAS_W, CANVAS_H, cropById } from './config.js';
import { createWorld, seasonOf, setMessage } from './world.js';
import { renderGarden, drawWateringCan, plotRect } from './render.js';
import { renderUI } from './ui.js';
import { attachInput, createInputState } from './input.js';
import { setMusic } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const world = createWorld();
world.musicOn = false;
const input = createInputState();
attachInput(canvas, world, input);

function resizeCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_W, window.innerHeight / CANVAS_H);
  canvas.style.width = `${Math.floor(CANVAS_W * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_H * scale)}px`;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// ---- showcase scenes: fixed garden states for screenshots, all from game state ----
function setPlot(world, i, cropId, growth, moisture) {
  const p = world.plots[i];
  p.cropId = cropId;
  p.growth = growth;
  p.moisture = moisture;
  p.withered = false;
  p.dryDays = 0;
}

function applyScene(name) {
  if (name === 'cover') {
    // Day 6 of spring: beds full at every stage, can in hand, basket started.
    world.day = 6;
    world.coins = 86;
    world.totalEarned = 64;
    world.seeds = { selada: 4, wortel: 3, tomat: 3, stroberi: 2, jagung: 2, labu: 1 };
    world.basket = { selada: 4, wortel: 2 };
    world.canWater = 8;
    world.tool = 'water';
    world.selectedCropId = 'tomat';
    setPlot(world, 0, 'selada', 1.2, 80);
    setPlot(world, 1, 'selada', 2.0, 70);
    setPlot(world, 2, 'wortel', 2.2, 90);
    setPlot(world, 3, 'wortel', 3.0, 60);
    setPlot(world, 4, 'tomat', 2.6, 80);
    setPlot(world, 5, 'tomat', 4.0, 50);
    setPlot(world, 6, 'tomat', 3.4, 90);
    setPlot(world, 7, 'stroberi', 3.2, 70);
    setPlot(world, 8, 'stroberi', 5.0, 40);
    setPlot(world, 9, 'jagung', 2.4, 80);
    setPlot(world, 10, 'jagung', 5.0, 60);
    setPlot(world, 11, 'labu', 4.4, 90);
    setPlot(world, 12, 'labu', 6.0, 50);
    setPlot(world, 13, 'selada', 0.6, 100);
    setPlot(world, 14, 'wortel', 1.0, 100);
    setPlot(world, 15, 'tomat', 1.4, 100);
    input.hoverPlot = 5;
    input.mouseX = 620;
    input.mouseY = 330;
    setMessage(world, 'Kebunmu subur! Tomat dan labu siap panen — klik tanaman bertanda ✓.', 'good');
  } else if (name === 'planting') {
    // Day 1: first seeds in the ground, sprouts just out.
    world.day = 1;
    world.tool = 'plant';
    world.selectedCropId = 'selada';
    world.canWater = 12;
    setPlot(world, 0, 'selada', 0.4, 100);
    setPlot(world, 1, 'selada', 0.4, 100);
    setPlot(world, 4, 'wortel', 0.2, 90);
    setPlot(world, 5, 'tomat', 0.3, 90);
    input.hoverPlot = 2;
    setMessage(world, 'Hari pertama! Tanam benih Selada Embun di petak kosong.', 'info');
  } else if (name === 'harvest') {
    // Day 8, first day of summer: a big harvest morning, basket filling up.
    world.day = 8;
    world.coins = 124;
    world.totalEarned = 96;
    world.seeds = { selada: 2, wortel: 2, tomat: 4, stroberi: 1, jagung: 2, labu: 1 };
    world.basket = { tomat: 6, selada: 4, wortel: 4 };
    world.canWater = 10;
    world.tool = 'harvest';
    setPlot(world, 0, 'tomat', 4.0, 60);
    setPlot(world, 1, 'tomat', 4.0, 60);
    setPlot(world, 2, 'wortel', 3.0, 50);
    setPlot(world, 3, 'selada', 2.0, 70);
    setPlot(world, 4, 'stroberi', 5.0, 40);
    setPlot(world, 5, 'jagung', 4.2, 80);
    setPlot(world, 6, 'jagung', 5.0, 60);
    setPlot(world, 7, 'labu', 5.2, 80);
    setPlot(world, 8, 'tomat', 2.2, 90);
    setPlot(world, 9, 'selada', 1.0, 100);
    setPlot(world, 10, 'wortel', 1.6, 100);
    setPlot(world, 11, 'stroberi', 2.0, 90);
    input.hoverPlot = 0;
    setMessage(world, 'Panen besar! Klik tanaman bertanda ✓, lalu jual keranjangmu.', 'good');
  } else if (name === 'market') {
    // Day 13 of summer: tall corn, ripe pumpkins, a full basket, goal nearly met.
    world.day = 13;
    world.coins = 214;
    world.totalEarned = 142;
    world.seeds = { selada: 5, wortel: 4, tomat: 3, stroberi: 3, jagung: 2, labu: 2 };
    world.basket = { jagung: 6, labu: 4, tomat: 3, stroberi: 3 };
    world.canWater = 6;
    world.tool = 'water';
    setPlot(world, 0, 'jagung', 5.0, 70);
    setPlot(world, 1, 'jagung', 4.6, 80);
    setPlot(world, 2, 'labu', 6.0, 50);
    setPlot(world, 3, 'labu', 5.4, 60);
    setPlot(world, 4, 'tomat', 4.0, 40);
    setPlot(world, 5, 'tomat', 3.6, 70);
    setPlot(world, 6, 'stroberi', 5.0, 50);
    setPlot(world, 7, 'stroberi', 3.8, 80);
    setPlot(world, 8, 'wortel', 3.0, 60);
    setPlot(world, 9, 'selada', 2.0, 90);
    setPlot(world, 10, 'jagung', 2.8, 100);
    setPlot(world, 11, 'labu', 3.0, 90);
    input.hoverPlot = 2;
    setMessage(world, 'Musim panas berjaya — jagung dan labu siap dijual mahal!', 'good');
  }
}

const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');
if (scene) applyScene(scene);

// ---- frame loop ----
let lastMessage = '';
function frame(time) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  const hover = input.useKeyboardCursor ? input.cursorPlot : input.hoverPlot;
  renderGarden(ctx, world, input.hoverPond ? 'pond' : hover, time);
  renderUI(ctx, world, hover, time);

  // keyboard cursor outline
  if (input.useKeyboardCursor) {
    const r = plotRect(input.cursorPlot);
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
    ctx.setLineDash([]);
  }

  // the watering can in the player's hand
  if (world.tool === 'water') {
    if (input.pouring && Date.now() > input.pourUntil) input.pouring = false;
    const cx = input.mouseX >= 0 ? input.mouseX : 620;
    const cy = input.mouseY >= 0 ? input.mouseY : 330;
    drawWateringCan(ctx, cx, cy - 30, 56, -0.15, input.pouring);
  }

  if (world.message !== lastMessage) {
    lastMessage = world.message;
    const { season } = seasonOf(world);
    statusEl.textContent = `Hari ${world.day}, ${season.label}. ${world.message}`;
  }
  requestAnimationFrame(frame);
}

setMusic(false);
requestAnimationFrame(frame);
