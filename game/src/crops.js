// Kebun Lestari — how each crop looks at every growth stage.
// Every plant is drawn from code (arcs, leaves, stems); no image files, no borrowed art.
// drawCrop(ctx, crop, stage, x, y, s, time): x,y is the plot centre, s the plot size.
import { cropById } from './config.js';

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y, h, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 3, y - h * 0.6, x, y - h);
  ctx.stroke();
}

function fruit(ctx, x, y, r, color, shine = true) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (shine) {
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sprout(ctx, x, y, s, color) {
  stem(ctx, x, y, s * 0.22, color);
  leaf(ctx, x, y - s * 0.16, s * 0.2, -0.7, color);
  leaf(ctx, x, y - s * 0.16, s * 0.2, 0.7, color);
}

function witheredPlant(ctx, x, y, s) {
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2.5;
  for (const a of [-0.6, 0, 0.6]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.sin(a) * 8, y - s * 0.22, x + Math.sin(a) * 12, y - s * 0.34);
    ctx.stroke();
  }
}

const DRAWERS = {
  selada(ctx, stage, x, y, s, crop) {
    if (stage === 0) { sprout(ctx, x, y, s, crop.leaf); return; }
    const r = s * (0.16 + stage * 0.07);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      leaf(ctx, x + Math.cos(a) * r * 0.4, y - r * 0.25 + Math.sin(a) * r * 0.3, r * 1.1, a + 0.6, i % 2 ? crop.leaf : crop.leafDark);
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x, y - r * 0.2, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    if (stage === 3) {
      ctx.fillStyle = '#d7f7a0';
      ctx.beginPath();
      ctx.arc(x, y - r * 0.2, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  wortel(ctx, stage, x, y, s, crop) {
    if (stage === 0) { sprout(ctx, x, y, s, crop.leaf); return; }
    const h = s * (0.2 + stage * 0.1);
    leaf(ctx, x, y - h * 0.7, h, -0.5, crop.leaf);
    leaf(ctx, x, y - h * 0.7, h, 0.5, crop.leafDark);
    leaf(ctx, x, y - h * 0.7, h * 0.85, 0, crop.leaf);
    if (stage >= 2) {
      // orange root tip poking out of the soil
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.09, y - s * 0.02);
      ctx.quadraticCurveTo(x, y + s * 0.12, x + s * 0.09, y - s * 0.02);
      ctx.quadraticCurveTo(x, y + s * 0.03, x - s * 0.09, y - s * 0.02);
      ctx.fill();
    }
    if (stage === 3) {
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.arc(x - s * 0.14, y - s * 0.1, s * 0.03, 0, Math.PI * 2);
      ctx.arc(x + s * 0.14, y - s * 0.08, s * 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  tomat(ctx, stage, x, y, s, crop) {
    if (stage === 0) { sprout(ctx, x, y, s, crop.leaf); return; }
    const h = s * (0.24 + stage * 0.08);
    stem(ctx, x, y, h, crop.leafDark);
    leaf(ctx, x - 2, y - h * 0.5, s * 0.24, -1.0, crop.leaf);
    leaf(ctx, x + 2, y - h * 0.6, s * 0.24, 1.0, crop.leafDark);
    leaf(ctx, x, y - h * 0.9, s * 0.22, 0.2, crop.leaf);
    if (stage >= 1) {
      fruit(ctx, x - s * 0.12, y - h * 0.42, s * 0.06, stage >= 2 ? '#7ed957' : '#9ed65a');
      fruit(ctx, x + s * 0.13, y - h * 0.55, s * 0.06, stage >= 2 ? '#7ed957' : '#9ed65a');
    }
    if (stage === 3) {
      fruit(ctx, x - s * 0.12, y - h * 0.42, s * 0.09, crop.fruit);
      fruit(ctx, x + s * 0.13, y - h * 0.55, s * 0.09, crop.fruit);
      fruit(ctx, x, y - h * 0.75, s * 0.09, crop.fruit);
    }
  },
  stroberi(ctx, stage, x, y, s, crop) {
    if (stage === 0) { sprout(ctx, x, y, s, crop.leaf); return; }
    const r = s * (0.14 + stage * 0.05);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      leaf(ctx, x + Math.cos(a) * r * 0.5, y - r * 0.3 + Math.sin(a) * r * 0.4, r * 0.95, a, i % 2 ? crop.leaf : crop.leafDark);
    }
    if (stage >= 2) {
      ctx.fillStyle = '#fff';
      for (const [dx, dy] of [[-0.3, -0.5], [0.35, -0.45], [0, -0.7]]) {
        ctx.beginPath();
        ctx.arc(x + dx * r * 2, y + dy * r * 2, s * 0.035, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (stage === 3) {
      for (const [dx, dy] of [[-0.35, 0.1], [0.3, 0.15], [0, -0.15]]) {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath();
        ctx.moveTo(x + dx * s, y + dy * s - s * 0.05);
        ctx.quadraticCurveTo(x + dx * s + s * 0.07, y + dy * s + s * 0.05, x + dx * s, y + dy * s + s * 0.1);
        ctx.quadraticCurveTo(x + dx * s - s * 0.07, y + dy * s + s * 0.05, x + dx * s, y + dy * s - s * 0.05);
        ctx.fill();
      }
    }
  },
  jagung(ctx, stage, x, y, s, crop) {
    if (stage === 0) { sprout(ctx, x, y, s, crop.leaf); return; }
    const h = s * (0.3 + stage * 0.14);
    stem(ctx, x, y, h, crop.leafDark);
    leaf(ctx, x, y - h * 0.35, s * 0.34, -0.9, crop.leaf);
    leaf(ctx, x, y - h * 0.55, s * 0.34, 0.9, crop.leafDark);
    leaf(ctx, x, y - h * 0.75, s * 0.3, -0.6, crop.leaf);
    if (stage >= 2) {
      // yellow cob hugging the stalk
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(x + s * 0.1, y - h * 0.45, s * 0.07, s * 0.13, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8b800';
      ctx.beginPath();
      ctx.ellipse(x + s * 0.1, y - h * 0.45, s * 0.035, s * 0.11, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 3) {
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(x, y - h - s * 0.04, s * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  labu(ctx, stage, x, y, s, crop) {
    if (stage === 0) { sprout(ctx, x, y, s, crop.leaf); return; }
    const h = s * (0.2 + stage * 0.07);
    // sprawling vine
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.22, y - s * 0.05);
    ctx.quadraticCurveTo(x, y - h * 0.7, x + s * 0.22, y - s * 0.05);
    ctx.stroke();
    leaf(ctx, x - s * 0.14, y - h * 0.4, s * 0.24, -0.8, crop.leaf);
    leaf(ctx, x + s * 0.14, y - h * 0.4, s * 0.24, 0.8, crop.leafDark);
    if (stage >= 2) {
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.arc(x, y - s * 0.04, s * (0.1 + stage * 0.03), 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 3) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(x, y - s * 0.04, s * 0.17, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d97e06';
      ctx.lineWidth = 2;
      for (const dx of [-0.07, 0, 0.07]) {
        ctx.beginPath();
        ctx.ellipse(x + dx * s, y - s * 0.04, s * 0.02, s * 0.14, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      stem(ctx, x, y - s * 0.18, s * 0.1, crop.leafDark);
    }
  },
};

// Draw one crop at a plot. stage -1 means withered.
export function drawCrop(ctx, cropId, stage, x, y, s, time = 0) {
  const crop = cropById(cropId);
  if (!crop) return;
  ctx.save();
  // gentle sway so the garden feels alive
  const sway = Math.sin(time / 900 + x * 0.05) * 0.02;
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.translate(-x, -y);
  if (stage === -1) {
    witheredPlant(ctx, x, y, s);
  } else {
    DRAWERS[crop.id](ctx, stage, x, y, s, crop);
  }
  ctx.restore();
}

// Small crop icon for the seed shop / basket (a ripe plant, simplified).
export function drawCropIcon(ctx, cropId, x, y, s) {
  drawCrop(ctx, cropId, 3, x, y, s, 0);
}
