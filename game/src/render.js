// Kebun Lestari — garden rendering: sky, grass, the four beds (the hero),
// the pond, the fence, butterflies, and the watering can in the player's hand.
import { PALETTE, CANVAS_W, CANVAS_H, BEDS, PLOTS_PER_BED, cropById, mulberry32 } from './config.js';
import { bedOf, plotInBed, growthStage, isReady, seasonOf } from './world.js';
import { drawCrop } from './crops.js';

// Garden geometry, shared with input.js through this exported layout.
export const LAYOUT = {
  garden: { x: 300, y: 150, w: 660, h: 500 },
  bedGap: 28,
  plotGap: 10,
  pond: { x: 1000, y: 560, w: 230, h: 110 },
};

export function bedRect(bed) {
  const g = LAYOUT.garden;
  const bedH = (g.h - (BEDS - 1) * LAYOUT.bedGap) / BEDS;
  return { x: g.x, y: g.y + bed * (bedH + LAYOUT.bedGap), w: g.w, h: bedH };
}

export function plotRect(plotIndex) {
  const bed = bedRect(bedOf(plotIndex));
  const inBed = plotInBed(plotIndex);
  const plotW = (bed.w - 2 * 12 - (PLOTS_PER_BED - 1) * LAYOUT.plotGap) / PLOTS_PER_BED;
  return {
    x: bed.x + 12 + inBed * (plotW + LAYOUT.plotGap),
    y: bed.y + 12,
    w: plotW,
    h: bed.h - 24,
  };
}

export function plotCenter(plotIndex) {
  const r = plotRect(plotIndex);
  return { x: r.x + r.w / 2, y: r.y + r.h * 0.78 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, season) {
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(0.55, '#dff2c0');
  grad.addColorStop(1, '#b7dd8a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // sun / moon glow
  ctx.fillStyle = 'rgba(255, 244, 180, 0.9)';
  ctx.beginPath();
  ctx.arc(1150, 70, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 244, 180, 0.35)';
  ctx.beginPath();
  ctx.arc(1150, 70, 52, 0, Math.PI * 2);
  ctx.fill();
  // drifting clouds (seeded so every render is identical)
  const rnd = mulberry32(42);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 5; i++) {
    const cx = rnd() * CANVAS_W;
    const cy = 30 + rnd() * 70;
    const cw = 50 + rnd() * 60;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + cw * 0.4, cy + 6, cw * 0.6, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGrass(ctx, time) {
  ctx.fillStyle = PALETTE.grassLight;
  ctx.fillRect(0, 130, CANVAS_W, CANVAS_H - 130);
  // mown stripes
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 6; i++) ctx.fillRect(0, 130 + i * 115, CANVAS_W, 55);
  // grass tufts, seeded
  const rnd = mulberry32(7);
  ctx.strokeStyle = PALETTE.grassEdge;
  ctx.lineWidth = 2;
  for (let i = 0; i < 90; i++) {
    const x = rnd() * CANVAS_W;
    const y = 150 + rnd() * (CANVAS_H - 170);
    if (x > LAYOUT.garden.x - 20 && x < LAYOUT.garden.x + LAYOUT.garden.w + 20 && y > LAYOUT.garden.y - 10 && y < LAYOUT.garden.y + LAYOUT.garden.h + 10) continue;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 7);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 3, y - 8);
    ctx.stroke();
  }
  // butterflies
  const rndB = mulberry32(99);
  for (let i = 0; i < 3; i++) {
    const bx = 340 + rndB() * 560 + Math.sin(time / 700 + i * 2) * 24;
    const by = 170 + rndB() * 90 + Math.cos(time / 900 + i) * 14;
    const flap = Math.sin(time / 90 + i * 3) * 0.5;
    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = ['#ffd23f', '#ff8fb3', '#b388ff'][i];
    ctx.beginPath();
    ctx.ellipse(-5, -flap * 3, 6, 4 - flap, -0.4, 0, Math.PI * 2);
    ctx.ellipse(5, flap * 3, 6, 4 - flap, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawFence(ctx) {
  ctx.fillStyle = '#c98f5a';
  ctx.strokeStyle = '#a06a35';
  ctx.lineWidth = 2;
  for (let i = 0; i < 11; i++) {
    const x = 20 + i * 92;
    ctx.fillRect(x, 640, 14, 70);
    ctx.beginPath();
    ctx.moveTo(x, 640); ctx.lineTo(x + 7, 628); ctx.lineTo(x + 14, 640);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(10, 660, 960, 8);
  ctx.fillRect(10, 688, 960, 8);
}

function drawPlot(ctx, world, plotIndex, hover, time) {
  const r = plotRect(plotIndex);
  const plot = world.plots[plotIndex];
  const moist = plot.moisture > 0;
  ctx.fillStyle = moist ? PALETTE.soilMoist : PALETTE.soilDry;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  // furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    const y = r.y + (r.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(r.x + 8, y);
    ctx.lineTo(r.x + r.w - 8, y);
    ctx.stroke();
  }
  // moisture sheen
  if (moist) {
    ctx.fillStyle = 'rgba(90,160,220,0.18)';
    roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 8);
    ctx.fill();
  }
  const c = plotCenter(plotIndex);
  if (plot.cropId) {
    const stage = growthStage(plot);
    // sized by plot height so leaves never poke out of the bed
    drawCrop(ctx, plot.cropId, stage, c.x, c.y, r.h * 1.05, time);
    if (isReady(plot)) {
      // ready glow + bounce marker
      const bob = Math.sin(time / 250) * 3;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(c.x + r.w * 0.32, c.y - r.h * 0.42 + bob, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.accentDark;
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✓', c.x + r.w * 0.32, c.y - r.h * 0.42 + bob + 1);
    }
    if (plot.withered) {
      ctx.fillStyle = 'rgba(60,30,10,0.55)';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LAYU', c.x, r.y + 16);
    }
  } else if (hover === plotIndex) {
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 8);
    ctx.fill();
  }
  // hover outline for the active tool
  if (hover === plotIndex) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
    ctx.stroke();
  }
  // moisture drops indicator
  if (plot.cropId && plot.moisture <= 0 && !plot.withered) {
    ctx.fillStyle = PALETTE.waterBlue;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💧?', c.x, r.y + 16);
  }
}

function drawBeds(ctx, world, hover, time) {
  for (let b = 0; b < BEDS; b++) {
    const br = bedRect(b);
    ctx.fillStyle = PALETTE.bedWood;
    roundRect(ctx, br.x - 8, br.y - 8, br.w + 16, br.h + 16, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.bedWoodDark;
    roundRect(ctx, br.x - 8, br.y - 8, br.w + 16, 10, 7);
    ctx.fill();
    // bed label in the gap above the bed
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`BEDENG ${b + 1}`, br.x - 8, br.y - 14);
  }
  for (let i = 0; i < world.plots.length; i++) drawPlot(ctx, world, i, hover, time);
}

function drawPond(ctx, world, hoverPond, time) {
  const p = LAYOUT.pond;
  ctx.fillStyle = '#7ec8e3';
  roundRect(ctx, p.x, p.y, p.w, p.h, 40);
  ctx.fill();
  ctx.fillStyle = '#4fa8d8';
  roundRect(ctx, p.x + 8, p.y + 8, p.w - 16, p.h - 16, 34);
  ctx.fill();
  // ripples near the top and bottom edges, clear of the label
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const rx = p.x + 40 + i * 70 + Math.sin(time / 800 + i) * 6;
    const ry = i % 2 === 0 ? p.y + 20 : p.y + p.h - 20;
    ctx.beginPath();
    ctx.ellipse(rx, ry, 26, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('💧 KOLAM', p.x + p.w / 2, p.y + p.h / 2 - 10);
  ctx.font = '13px sans-serif';
  ctx.fillText('klik: isi ember', p.x + p.w / 2, p.y + p.h / 2 + 12);
  if (hoverPond) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    roundRect(ctx, p.x - 3, p.y - 3, p.w + 6, p.h + 6, 43);
    ctx.stroke();
  }
}

// The watering can the player holds: drawn at the cursor when the water tool
// is active, and resting on the fence otherwise.
export function drawWateringCan(ctx, x, y, s, tilt = -0.15, pouring = false) {
  // soft halo so the can reads against the plants
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x + s * 0.2, y, s * 0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  // body
  ctx.fillStyle = '#3f9e4d';
  roundRect(ctx, -s * 0.5, -s * 0.35, s, s * 0.7, s * 0.18);
  ctx.fill();
  ctx.fillStyle = '#2b7a35';
  roundRect(ctx, -s * 0.5, s * 0.15, s, s * 0.2, s * 0.1);
  ctx.fill();
  // spout
  ctx.strokeStyle = '#2b7a35';
  ctx.lineWidth = s * 0.12;
  ctx.beginPath();
  ctx.moveTo(s * 0.45, -s * 0.05);
  ctx.lineTo(s * 0.85, -s * 0.35);
  ctx.stroke();
  // rose head
  ctx.fillStyle = '#2b7a35';
  ctx.beginPath();
  ctx.arc(s * 0.88, -s * 0.38, s * 0.14, 0, Math.PI * 2);
  ctx.fill();
  // handle
  ctx.strokeStyle = '#2b7a35';
  ctx.lineWidth = s * 0.09;
  ctx.beginPath();
  ctx.moveTo(-s * 0.42, -s * 0.3);
  ctx.quadraticCurveTo(-s * 0.85, -s * 0.25, -s * 0.7, s * 0.1);
  ctx.stroke();
  ctx.restore();
  if (pouring) {
    ctx.fillStyle = 'rgba(79,168,216,0.9)';
    for (let i = 0; i < 5; i++) {
      const dx = x + s * 0.95 + (i % 2) * 8;
      const dy = y - s * 0.1 + i * 14 + ((Date.now() / 12 + i * 30) % 40);
      ctx.beginPath();
      ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function renderGarden(ctx, world, hover, time) {
  const { season } = seasonOf(world);
  drawSky(ctx, season);
  drawGrass(ctx, time);
  drawFence(ctx);
  drawBeds(ctx, world, hover, time);
  drawPond(ctx, world, hover === 'pond', time);
}
