// Kebun Lestari — configuration: the garden's own palette, its six original crops,
// its four seasons, and the economy. Nothing here is copied from another game:
// every name, colour and number was chosen for this garden.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Own palette: warm soil, soft grass, terracotta wood, cream paper.
export const PALETTE = {
  grassLight: '#8fce62',
  grassDark: '#6db34a',
  grassEdge: '#5a9a3c',
  soilDry: '#9a6b43',
  soilMoist: '#6e4a2e',
  soilEdge: '#5d3d24',
  bedWood: '#b07a45',
  bedWoodDark: '#8a5c30',
  paper: '#fff8e7',
  paperDark: '#f3e6c8',
  ink: '#3d2b1f',
  inkSoft: '#6b543d',
  accent: '#e07840',
  accentDark: '#b85a28',
  gold: '#f2b705',
  waterBlue: '#4fa8d8',
  leafGreen: '#3f9e4d',
};

export const SEASONS = [
  { id: 'semi', name: 'Semi', label: 'Musim Semi', days: 7, sky: '#bfe8a8', tint: '#7cc46a', icon: '🌱', blurb: 'Hujan lembut, semua tumbuh subur.' },
  { id: 'panas', name: 'Panas', label: 'Musim Panas', days: 7, sky: '#ffe9a8', tint: '#f2c14e', icon: '☀️', blurb: 'Matahari terik — siram lebih sering!' },
  { id: 'gugur', name: 'Gugur', label: 'Musim Gugur', days: 7, sky: '#f7c98f', tint: '#d98e4a', icon: '🍂', blurb: 'Angin sejuk, umbi-umbian berjaya.' },
  { id: 'dingin', name: 'Dingin', label: 'Musim Dingin', days: 7, sky: '#cfe4f2', tint: '#8fb8d8', icon: '❄️', blurb: 'Tanah dingin — hanya yang tangguh tumbuh.' },
];
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;

// Six original crops. daysToHarvest is the number of watered days to ripen.
// seasonFit: 'best' grows twice as fast, 'ok' normal, 'slow' half speed.
export const CROPS = [
  {
    id: 'selada', name: 'Selada Embun', short: 'Selada', daysToHarvest: 2,
    seedPrice: 2, sellPrice: 6, yield: 2,
    bestSeason: 'semi', okSeasons: ['gugur'], slowSeasons: ['panas', 'dingin'],
    leaf: '#7ed957', leafDark: '#4da33a', fruit: '#a8e063',
    blurb: 'Cepat panen, segar untuk salad pagi.',
  },
  {
    id: 'wortel', name: 'Wortel Senja', short: 'Wortel', daysToHarvest: 3,
    seedPrice: 3, sellPrice: 9, yield: 2,
    bestSeason: 'gugur', okSeasons: ['semi', 'dingin'], slowSeasons: ['panas'],
    leaf: '#4da33a', leafDark: '#2f7a26', fruit: '#ff8c42',
    blurb: 'Akar manis yang tumbuh di tanah sejuk.',
  },
  {
    id: 'tomat', name: 'Tomat Mentari', short: 'Tomat', daysToHarvest: 4,
    seedPrice: 4, sellPrice: 14, yield: 3,
    bestSeason: 'panas', okSeasons: ['semi'], slowSeasons: ['gugur', 'dingin'],
    leaf: '#3f9e4d', leafDark: '#2b7a35', fruit: '#e8442e',
    blurb: 'Buah merah bulat, raja musim panas.',
  },
  {
    id: 'stroberi', name: 'Stroberi Fajar', short: 'Stroberi', daysToHarvest: 5,
    seedPrice: 5, sellPrice: 20, yield: 3,
    bestSeason: 'semi', okSeasons: ['panas'], slowSeasons: ['gugur', 'dingin'],
    leaf: '#3f9e4d', leafDark: '#2b7a35', fruit: '#ff4d6d',
    blurb: 'Manis merekah di ujung musim semi.',
  },
  {
    id: 'jagung', name: 'Jagung Pelangi', short: 'Jagung', daysToHarvest: 5,
    seedPrice: 5, sellPrice: 18, yield: 3,
    bestSeason: 'panas', okSeasons: ['gugur'], slowSeasons: ['semi', 'dingin'],
    leaf: '#5cb85c', leafDark: '#3d8b40', fruit: '#ffd23f',
    blurb: 'Tongkol kuning menjulang setinggi pagar.',
  },
  {
    id: 'labu', name: 'Labu Raksasa', short: 'Labu', daysToHarvest: 6,
    seedPrice: 6, sellPrice: 26, yield: 2,
    bestSeason: 'gugur', okSeasons: ['panas', 'dingin'], slowSeasons: ['semi'],
    leaf: '#4da33a', leafDark: '#2f7a26', fruit: '#ff9f1c',
    blurb: 'Panen paling lama, hadiah paling besar.',
  },
];

export const BEDS = 4; // garden beds, each a row of plots
export const PLOTS_PER_BED = 4;
export const PLOT_COUNT = BEDS * PLOTS_PER_BED;

export const START_COINS = 40;
export const START_SEEDS = { selada: 3, wortel: 3, tomat: 2, stroberi: 1, jagung: 1, labu: 1 };
export const CAN_CAPACITY = 12; // watering-can charges; refill at the pond
export const WATER_PER_PLOT = 1;
export const MOISTURE_MAX = 100;
export const MOISTURE_DECAY_PER_DAY = 30;
export const GOAL_COINS = 150; // earn this much in total sales for Panen Raya

export const TOOLS = [
  { id: 'plant', name: 'Tanam', key: 'B', hint: 'klik petak kosong' },
  { id: 'water', name: 'Siram', key: 'A', hint: 'klik petak' },
  { id: 'harvest', name: 'Panen', key: 'H', hint: 'klik tanaman ✓' },
  { id: 'shovel', name: 'Cangkul', key: 'X', hint: 'cabut tanaman' },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

// Growth speed multiplier for a crop in a season: 2 / 1 / 0.5.
export function seasonGrowthRate(crop, seasonId) {
  if (crop.bestSeason === seasonId) return 2;
  if (crop.okSeasons.includes(seasonId)) return 1;
  return 0.5;
}

export function seasonByIndex(i) {
  return SEASONS[((i % SEASON_COUNT) + SEASON_COUNT) % SEASON_COUNT];
}

// Deterministic seeded random (mulberry32) so every run draws the same garden.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
