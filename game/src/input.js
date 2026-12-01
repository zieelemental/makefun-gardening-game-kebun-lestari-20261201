// Kebun Lestari — mouse and keyboard input: clicking plots, the pond, the shop
// and the tool bar; arrow keys move a plot cursor, Enter applies the tool.
import { CANVAS_W, CANVAS_H, CROPS, TOOLS } from './config.js';
import { plotRect, LAYOUT } from './render.js';
import { hitTestUI } from './ui.js';
import {
  plantSeed, waterPlot, harvestPlot, clearPlot, refillCan, endDay, sellBasket,
  buySeed, setMessage,
} from './world.js';
import { sfx, setMusic, unlockAudio } from './audio.js';

export function createInputState() {
  return {
    mouseX: -1, mouseY: -1,
    hoverPlot: -1, hoverPond: false,
    cursorPlot: 0, // keyboard cursor
    useKeyboardCursor: false,
    pouring: false, pourUntil: 0,
  };
}

function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CANVAS_W / rect.width;
  const scaleY = CANVAS_H / rect.height;
  return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
}

function plotAt(x, y, world) {
  for (let i = 0; i < world.plots.length; i++) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

function pondAt(x, y) {
  const p = LAYOUT.pond;
  return x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h;
}

function applyTool(world, plotIndex, input) {
  if (plotIndex < 0) return;
  let ok = false;
  if (world.tool === 'plant') ok = plantSeed(world, plotIndex);
  else if (world.tool === 'water') {
    ok = waterPlot(world, plotIndex);
    if (ok) { input.pouring = true; input.pourUntil = Date.now() + 450; }
  }
  else if (world.tool === 'harvest') ok = harvestPlot(world, plotIndex);
  else if (world.tool === 'shovel') ok = clearPlot(world, plotIndex);
  if (ok) {
    if (world.tool === 'plant') sfx.plant();
    else if (world.tool === 'water') sfx.water();
    else if (world.tool === 'harvest') sfx.harvest();
    else sfx.click();
  } else {
    sfx.error();
  }
}

function doAction(world, action, input) {
  if (!action) return false;
  if (action.type === 'music') {
    world.musicOn = setMusic(!world.musicOn);
    setMessage(world, world.musicOn ? 'Musik kebun menyala ♪' : 'Musik dimatikan.', 'info');
    return true;
  }
  if (action.type === 'seed') {
    world.selectedCropId = action.cropId;
    world.tool = 'plant';
    sfx.click();
    return true;
  }
  if (action.type === 'buy') {
    if (buySeed(world, action.cropId)) sfx.coin();
    else sfx.error();
    return true;
  }
  if (action.type === 'tool') {
    world.tool = action.toolId;
    sfx.click();
    return true;
  }
  if (action.type === 'sell') {
    if (sellBasket(world) > 0) sfx.coin();
    else sfx.error();
    return true;
  }
  if (action.type === 'endday') {
    endDay(world);
    sfx.day();
    return true;
  }
  return false;
}

export function attachInput(canvas, world, input) {
  canvas.addEventListener('mousemove', (e) => {
    const { x, y } = toGameCoords(canvas, e.clientX, e.clientY);
    input.mouseX = x;
    input.mouseY = y;
    input.useKeyboardCursor = false;
    input.hoverPlot = plotAt(x, y, world);
    input.hoverPond = pondAt(x, y);
  });

  canvas.addEventListener('mouseleave', () => {
    input.hoverPlot = -1;
    input.hoverPond = false;
  });

  canvas.addEventListener('click', (e) => {
    unlockAudio();
    const { x, y } = toGameCoords(canvas, e.clientX, e.clientY);
    if (doAction(world, hitTestUI(x, y, world), input)) return;
    if (pondAt(x, y)) {
      if (refillCan(world)) sfx.water();
      else sfx.error();
      return;
    }
    const plot = plotAt(x, y, world);
    if (plot >= 0) applyTool(world, plot, input);
  });

  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (key >= '1' && key <= String(CROPS.length)) {
      world.selectedCropId = CROPS[Number(key) - 1].id;
      world.tool = 'plant';
      sfx.click();
      return;
    }
    const toolKey = TOOLS.find((t) => t.key.toLowerCase() === key);
    if (toolKey) {
      world.tool = toolKey.id;
      sfx.click();
      return;
    }
    if (key === 'n') { endDay(world); sfx.day(); return; }
    if (key === 'm') {
      world.musicOn = setMusic(!world.musicOn);
      return;
    }
    if (key === 'r') { if (refillCan(world)) sfx.water(); return; }
    if (key === 'arrowleft' || key === 'arrowright' || key === 'arrowup' || key === 'arrowdown') {
      e.preventDefault();
      input.useKeyboardCursor = true;
      const cols = 4;
      let p = input.cursorPlot;
      if (key === 'arrowleft') p = Math.max(0, p - 1);
      if (key === 'arrowright') p = Math.min(world.plots.length - 1, p + 1);
      if (key === 'arrowup') p = Math.max(0, p - cols);
      if (key === 'arrowdown') p = Math.min(world.plots.length - 1, p + cols);
      input.cursorPlot = p;
      input.hoverPlot = p;
      return;
    }
    if (key === 'enter' || key === ' ') {
      e.preventDefault();
      const plot = input.useKeyboardCursor ? input.cursorPlot : input.hoverPlot;
      applyTool(world, plot, input);
    }
  });
}
