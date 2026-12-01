// Kebun Lestari — world state and rules: planting, watering, growth between days,
// harvest, the season calendar, the seed & harvest inventory, and the coin economy.
// All game rules live here; rendering only reads this state, never changes it.
import {
  BEDS, PLOTS_PER_BED, PLOT_COUNT, CROPS, START_COINS, START_SEEDS,
  CAN_CAPACITY, MOISTURE_MAX, MOISTURE_DECAY_PER_DAY, GOAL_COINS,
  DAYS_PER_SEASON, SEASON_COUNT, cropById, seasonByIndex, seasonGrowthRate,
} from './config.js';

export function createWorld() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) {
    plots.push({ cropId: null, growth: 0, moisture: 40, dryDays: 0, withered: false });
  }
  return {
    day: 1, // absolute day, 1-based
    coins: START_COINS,
    totalEarned: 0,
    seeds: { ...START_SEEDS },
    basket: {}, // cropId -> harvested count
    plots,
    canWater: CAN_CAPACITY,
    canCapacity: CAN_CAPACITY,
    selectedCropId: 'tomat',
    tool: 'plant',
    message: 'Selamat datang di Kebun Lestari! Pilih benih, tanam, siram, lalu panen.',
    messageKind: 'info',
    goalReached: false,
    stats: { planted: 0, watered: 0, harvested: 0, daysPlayed: 0 },
  };
}

export function seasonOf(world) {
  const seasonIndex = Math.floor((world.day - 1) / DAYS_PER_SEASON) % SEASON_COUNT;
  const dayInSeason = ((world.day - 1) % DAYS_PER_SEASON) + 1;
  return { season: seasonByIndex(seasonIndex), seasonIndex, dayInSeason };
}

// Growth stage 0..3: 0 sprout, 1 young, 2 nearly ripe, 3 ready to harvest.
export function growthStage(plot) {
  const crop = cropById(plot.cropId);
  if (!crop || plot.withered) return -1;
  const frac = Math.min(1, plot.growth / crop.daysToHarvest);
  if (frac >= 1) return 3;
  if (frac >= 0.66) return 2;
  if (frac >= 0.33) return 1;
  return 0;
}

export function isReady(plot) {
  return plot.cropId && !plot.withered && growthStage(plot) === 3;
}

export function setMessage(world, text, kind = 'info') {
  world.message = text;
  world.messageKind = kind;
}

export function buySeed(world, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (world.coins < crop.seedPrice) {
    setMessage(world, `Koin kurang untuk benih ${crop.name} (butuh ${crop.seedPrice}).`, 'warn');
    return false;
  }
  world.coins -= crop.seedPrice;
  world.seeds[cropId] = (world.seeds[cropId] ?? 0) + 1;
  setMessage(world, `Membeli 1 benih ${crop.name} seharga ${crop.seedPrice} koin.`, 'info');
  return true;
}

export function plantSeed(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot) return false;
  if (plot.cropId) { setMessage(world, 'Petak ini sudah ditanami.', 'warn'); return false; }
  const cropId = world.selectedCropId;
  if ((world.seeds[cropId] ?? 0) <= 0) {
    setMessage(world, `Benih ${cropById(cropId).name} habis — beli dulu di panel Benih.`, 'warn');
    return false;
  }
  world.seeds[cropId] -= 1;
  plot.cropId = cropId;
  plot.growth = 0;
  plot.withered = false;
  plot.dryDays = 0;
  world.stats.planted += 1;
  setMessage(world, `${cropById(cropId).name} ditanam. Siram agar tumbuh!`, 'good');
  return true;
}

export function waterPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot) return false;
  if (world.canWater <= 0) {
    setMessage(world, 'Ember siram kosong! Klik kolam untuk mengisi ulang.', 'warn');
    return false;
  }
  world.canWater -= 1;
  plot.moisture = MOISTURE_MAX;
  plot.dryDays = 0;
  world.stats.watered += 1;
  setMessage(world, 'Disiram — tanah lembap dan siap tumbuh.', 'good');
  return true;
}

export function refillCan(world) {
  if (world.canWater >= world.canCapacity) {
    setMessage(world, 'Ember siram sudah penuh.', 'info');
    return false;
  }
  world.canWater = world.canCapacity;
  setMessage(world, 'Ember siram diisi penuh dari kolam. Segar!', 'good');
  return true;
}

export function harvestPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot || !isReady(plot)) {
    setMessage(world, 'Belum ada yang bisa dipanen di petak ini.', 'warn');
    return false;
  }
  const crop = cropById(plot.cropId);
  world.basket[crop.id] = (world.basket[crop.id] ?? 0) + crop.yield;
  plot.cropId = null;
  plot.growth = 0;
  plot.withered = false;
  plot.moisture = Math.max(0, plot.moisture - 10);
  world.stats.harvested += crop.yield;
  setMessage(world, `Panen ${crop.yield} ${crop.name}! Masuk keranjang — jual untuk koin.`, 'good');
  return true;
}

export function clearPlot(world, plotIndex) {
  const plot = world.plots[plotIndex];
  if (!plot) return false;
  if (!plot.cropId && plot.moisture <= 0) { setMessage(world, 'Petak ini sudah kosong.', 'info'); return false; }
  const name = plot.cropId ? cropById(plot.cropId).name : 'tanah';
  plot.cropId = null;
  plot.growth = 0;
  plot.withered = false;
  plot.dryDays = 0;
  setMessage(world, `Mencangkul ${name} — petak siap ditanami lagi.`, 'info');
  return true;
}

export function sellBasket(world) {
  let total = 0;
  let count = 0;
  for (const [cropId, qty] of Object.entries(world.basket)) {
    const crop = cropById(cropId);
    if (!crop || qty <= 0) continue;
    total += qty * crop.sellPrice;
    count += qty;
  }
  if (count === 0) {
    setMessage(world, 'Keranjang masih kosong — panen dulu sebelum menjual.', 'warn');
    return 0;
  }
  world.basket = {};
  world.coins += total;
  world.totalEarned += total;
  setMessage(world, `Menjual ${count} hasil panen seharga ${total} koin. Kerja bagus!`, 'good');
  if (!world.goalReached && world.totalEarned >= GOAL_COINS) {
    world.goalReached = true;
    setMessage(world, `PANEN RAYA! Kamu sudah meraup ${world.totalEarned} koin — kebunmu legendaris!`, 'goal');
  }
  return total;
}

// One night passes: watered crops grow (faster in their best season),
// dry soil dries further, thirsty crops wither, and the calendar moves on.
export function endDay(world) {
  const { season } = seasonOf(world);
  let grown = 0;
  let withered = 0;
  for (const plot of world.plots) {
    if (plot.cropId && !plot.withered) {
      if (plot.moisture > 0) {
        const rate = seasonGrowthRate(cropById(plot.cropId), season.id);
        plot.growth += rate;
        grown += 1;
      } else {
        plot.dryDays += 1;
        if (plot.dryDays >= 2) {
          plot.withered = true;
          withered += 1;
        }
      }
    }
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_DECAY_PER_DAY);
  }
  world.day += 1;
  world.stats.daysPlayed += 1;
  const next = seasonOf(world);
  let text = `Hari ${world.day} — ${next.season.label}. ${grown} tanaman tumbuh semalam.`;
  if (withered > 0) text += ` ${withered} tanaman layu karena kehausan!`;
  if (next.dayInSeason === 1 && world.day > 1) text += ` Musim berganti: ${next.season.blurb}`;
  setMessage(world, text, withered > 0 ? 'warn' : 'info');
  return { grown, withered };
}

export function bedOf(plotIndex) {
  return Math.floor(plotIndex / PLOTS_PER_BED);
}

export function plotInBed(plotIndex) {
  return plotIndex % PLOTS_PER_BED;
}

export function basketCount(world) {
  return Object.values(world.basket).reduce((a, b) => a + b, 0);
}

export function basketValue(world) {
  return Object.entries(world.basket).reduce((sum, [id, qty]) => {
    const crop = cropById(id);
    return sum + (crop ? qty * crop.sellPrice : 0);
  }, 0);
}

export { BEDS, PLOTS_PER_BED, PLOT_COUNT, CROPS };
