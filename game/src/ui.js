// Kebun Lestari — interface drawing and hit-testing: the top bar, the season
// calendar, the seed shop, the harvest basket, the tool bar and the message line.
import { PALETTE, CROPS, TOOLS, SEASONS, DAYS_PER_SEASON, GOAL_COINS, cropById, seasonGrowthRate } from './config.js';
import { seasonOf, basketCount, basketValue } from './world.js';
import { drawCropIcon } from './crops.js';

export const UI = {
  topH: 64,
  calY: 64, calH: 66,
  leftPanel: { x: 12, y: 150, w: 272, h: 500 },
  rightPanel: { x: 986, y: 150, w: 282, h: 396 },
  bottomBar: { x: 0, y: 668, w: 1280, h: 132 },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, x + 14, y + 22);
}

export function seedRowRect(i) {
  const p = UI.leftPanel;
  return { x: p.x + 10, y: p.y + 42 + i * 70, w: p.w - 20, h: 62 };
}

export function toolButtonRect(i) {
  const b = UI.bottomBar;
  return { x: 16 + i * 158, y: b.y + 14, w: 146, h: 46 };
}

export const END_DAY_RECT = { x: 1090, y: 682, w: 176, h: 100 };
export const SELL_RECT = { x: 1000, y: 462, w: 254, h: 40 };
export const MUSIC_RECT = { x: 1196, y: 12, w: 72, h: 40 };

function drawTopBar(ctx, world) {
  ctx.fillStyle = '#3d2b1f';
  ctx.fillRect(0, 0, 1280, UI.topH);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌻 Kebun Lestari', 16, 32);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#f3e6c8';
  ctx.fillText('Tanam • Siram • Panen • Jual — kebunmu, musimmu', 240, 33);
  // coins
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, 640, 12, 180, 40, 20);
  ctx.fill();
  ctx.fillStyle = '#3d2b1f';
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`🪙 ${world.coins} koin`, 730, 33);
  // day
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText(`Hari ${world.day}`, 880, 33);
  // music toggle
  ctx.fillStyle = world.musicOn ? '#3f9e4d' : '#6b543d';
  roundRect(ctx, MUSIC_RECT.x, MUSIC_RECT.y, MUSIC_RECT.w, MUSIC_RECT.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(world.musicOn ? '♪ ON' : '♪ OFF', MUSIC_RECT.x + 36, MUSIC_RECT.y + 21);
}

function drawCalendar(ctx, world) {
  const { season, seasonIndex, dayInSeason } = seasonOf(world);
  ctx.fillStyle = 'rgba(61,43,31,0.88)';
  ctx.fillRect(0, UI.calY, 1280, UI.calH);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${season.icon} ${season.label} — Hari ${dayInSeason} dari ${DAYS_PER_SEASON}`, 16, UI.calY + 24);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#f3e6c8';
  ctx.fillText(season.blurb, 16, UI.calY + 48);
  // day dots for this season
  for (let d = 0; d < DAYS_PER_SEASON; d++) {
    const cx = 480 + d * 34;
    const cy = UI.calY + 33;
    ctx.fillStyle = d < dayInSeason ? PALETTE.gold : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(cx, cy, d === dayInSeason - 1 ? 13 : 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d < dayInSeason ? '#3d2b1f' : '#fff8e7';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d + 1), cx, cy + 1);
  }
  // four season chips
  SEASONS.forEach((s, i) => {
    const x = 760 + i * 128;
    const active = i === seasonIndex;
    ctx.fillStyle = active ? s.tint : 'rgba(255,255,255,0.15)';
    roundRect(ctx, x, UI.calY + 12, 118, 42, 10);
    ctx.fill();
    ctx.fillStyle = active ? '#3d2b1f' : '#fff8e7';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${s.icon} ${s.name}`, x + 59, UI.calY + 33);
  });
}

function drawSeedShop(ctx, world, hover) {
  const p = UI.leftPanel;
  panel(ctx, p.x, p.y, p.w, p.h, '🌱 Benih  (klik untuk memilih)');
  const { season } = seasonOf(world);
  CROPS.forEach((crop, i) => {
    const r = seedRowRect(i);
    const selected = world.selectedCropId === crop.id;
    const owned = world.seeds[crop.id] ?? 0;
    const rate = seasonGrowthRate(crop, season.id);
    ctx.fillStyle = selected ? '#ffe9a8' : '#fff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : '#e3d3ae';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    drawCropIcon(ctx, crop.id, r.x + 30, r.y + 42, 50);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, r.x + 58, r.y + 18);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = PALETTE.inkSoft;
    const rateLabel = rate === 2 ? '⚡ 2× musim ini' : rate === 0.5 ? '🐢 lambat musim ini' : `${crop.daysToHarvest} hari panen`;
    ctx.fillText(rateLabel, r.x + 58, r.y + 36);
    // owned count + buy
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`Milik: ${owned} • hasil ${crop.yield}`, r.x + 58, r.y + 53);
    ctx.fillStyle = PALETTE.leafGreen;
    roundRect(ctx, r.x + r.w - 78, r.y + 34, 68, 24, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+ Beli ${crop.seedPrice}🪙`, r.x + r.w - 44, r.y + 47);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '12.5px sans-serif';
  ctx.fillText('Tombol 1–6 memilih benih. B = tanam, A = siram.', p.x + 14, p.y + p.h - 12);
}

function drawBasket(ctx, world) {
  const p = UI.rightPanel;
  panel(ctx, p.x, p.y, p.w, p.h, '🧺 Keranjang Panen');
  const entries = Object.entries(world.basket).filter(([, q]) => q > 0);
  if (entries.length === 0) {
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Masih kosong — panen tanaman', p.x + 14, p.y + 64);
    ctx.fillText('matang (tanda ✓) untuk mengisi.', p.x + 14, p.y + 86);
  } else {
    entries.forEach(([cropId, qty], i) => {
      const crop = cropById(cropId);
      const y = p.y + 56 + i * 34;
      drawCropIcon(ctx, cropId, p.x + 28, y + 6, 30);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '15px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${crop.name} × ${qty}`, p.x + 48, y + 6);
      ctx.textAlign = 'right';
      ctx.fillText(`${qty * crop.sellPrice}🪙`, p.x + p.w - 14, y + 6);
      ctx.textAlign = 'left';
    });
  }
  const total = basketValue(world);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`Nilai keranjang: ${total} koin`, p.x + 14, p.y + 296);
  ctx.fillStyle = total > 0 ? PALETTE.accent : '#b9a888';
  roundRect(ctx, SELL_RECT.x, SELL_RECT.y, SELL_RECT.w, SELL_RECT.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`💰 Jual Semua (${total}🪙)`, SELL_RECT.x + SELL_RECT.w / 2, SELL_RECT.y + 21);
  ctx.textAlign = 'left';
  // goal progress
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '13px sans-serif';
  ctx.fillText(`Target Panen Raya: ${Math.min(world.totalEarned, GOAL_COINS)}/${GOAL_COINS} koin terjual`, p.x + 14, p.y + 368);
  ctx.fillStyle = '#e3d3ae';
  roundRect(ctx, p.x + 14, p.y + 378, p.w - 28, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  const frac = Math.min(1, world.totalEarned / GOAL_COINS);
  if (frac > 0) {
    roundRect(ctx, p.x + 14, p.y + 378, (p.w - 28) * frac, 10, 5);
    ctx.fill();
  }
}

function drawToolBar(ctx, world, hover) {
  const b = UI.bottomBar;
  ctx.fillStyle = '#3d2b1f';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  TOOLS.forEach((tool, i) => {
    const r = toolButtonRect(i);
    const active = world.tool === tool.id;
    ctx.fillStyle = active ? PALETTE.accent : '#5d4632';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${tool.name}  [${tool.key}]`, r.x + r.w / 2, r.y + 19);
    ctx.font = '11.5px sans-serif';
    ctx.fillStyle = '#f3e6c8';
    ctx.fillText(tool.hint, r.x + r.w / 2, r.y + 37);
  });
  // watering-can gauge
  const gx = 660;
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`🚿 Ember: ${world.canWater}/${world.canCapacity}`, gx, b.y + 30);
  ctx.fillStyle = '#5d4632';
  roundRect(ctx, gx, b.y + 40, 200, 12, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.waterBlue;
  if (world.canWater > 0) {
    roundRect(ctx, gx, b.y + 40, 200 * (world.canWater / world.canCapacity), 12, 6);
    ctx.fill();
  }
  ctx.fillStyle = '#f3e6c8';
  ctx.font = '12.5px sans-serif';
  ctx.fillText('Isi ulang: klik kolam di kanan bawah kebun.', gx, b.y + 74);
  // message line
  const colors = { info: '#f3e6c8', good: '#a8e063', warn: '#ffb347', goal: '#ffd23f' };
  ctx.fillStyle = colors[world.messageKind] ?? '#f3e6c8';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(world.message, 16, b.y + 108);
  // end day button
  const r = END_DAY_RECT;
  ctx.fillStyle = PALETTE.leafGreen;
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 Akhiri Hari', r.x + r.w / 2, r.y + 40);
  ctx.font = '13px sans-serif';
  ctx.fillText('tombol [N]', r.x + r.w / 2, r.y + 66);
  ctx.textAlign = 'left';
  if (world.goalReached) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏆 PANEN RAYA TERCAPAI!', 880, b.y + 108);
    ctx.textAlign = 'left';
  }
}

export function renderUI(ctx, world, hover, time) {
  drawTopBar(ctx, world);
  drawCalendar(ctx, world);
  drawSeedShop(ctx, world, hover);
  drawBasket(ctx, world);
  drawToolBar(ctx, world, hover);
}

// Hit-testing for mouse clicks. Returns an action object or null.
export function hitTestUI(x, y, world) {
  if (x >= MUSIC_RECT.x && x < MUSIC_RECT.x + MUSIC_RECT.w && y >= MUSIC_RECT.y && y < MUSIC_RECT.y + MUSIC_RECT.h) {
    return { type: 'music' };
  }
  for (let i = 0; i < CROPS.length; i++) {
    const r = seedRowRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
      const buy = x >= r.x + r.w - 78 && y >= r.y + 34 && y < r.y + 58;
      return buy ? { type: 'buy', cropId: CROPS[i].id } : { type: 'seed', cropId: CROPS[i].id };
    }
  }
  for (let i = 0; i < TOOLS.length; i++) {
    const r = toolButtonRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return { type: 'tool', toolId: TOOLS[i].id };
  }
  if (x >= SELL_RECT.x && x < SELL_RECT.x + SELL_RECT.w && y >= SELL_RECT.y && y < SELL_RECT.y + SELL_RECT.h) {
    return { type: 'sell' };
  }
  const e = END_DAY_RECT;
  if (x >= e.x && x < e.x + e.w && y >= e.y && y < e.y + e.h) return { type: 'endday' };
  return null;
}
