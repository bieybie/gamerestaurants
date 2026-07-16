/**
 * Generator ikon FLAT MODERN COLORFUL — digambar penuh dengan canvas (bukan
 * teks inisial). Setiap nama emoji punya bentuk siluet sendiri (koin, kursi,
 * meja, api, bintang, dst) di atas badge lingkaran berwarna, gaya "flat icon
 * pack" seperti yang biasa dibuat di Canva. Background PNG transparan supaya
 * terlihat bersih sebagai custom emoji Discord di tema apapun.
 *
 * Semua digambar otomatis lewat kode (@napi-rs/canvas) — tidak perlu desain
 * manual. Kalau nanti ingin gaya berbeda, cukup ubah fungsi glyph di bawah.
 */
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const { REQUIRED_EMOJIS } = require('../src/config/emojis');

const ICON_DIR = path.join(__dirname, '..', 'assets', 'icons');
if (!fs.existsSync(ICON_DIR)) fs.mkdirSync(ICON_DIR, { recursive: true });

const SIZE = 128;
const CX = SIZE / 2;
const CY = SIZE / 2;
const BADGE_R = SIZE / 2 - 6;
const S = BADGE_R * 0.62; // unit besaran glyph relatif terhadap badge

// Palet warna kurasi manual per makna ikon (fallback ke hash kalau tak terdaftar)
const COLOR_MAP = {
  money: '#2ECC71', cash: '#2ECC71', diamond: '#4D96FF', upgrade: '#4D96FF',
  star: '#FFD93D', rating: '#FFD93D', special: '#B983FF', perfect: '#FFD93D',
  fire: '#FF6B4A', combo: '#FF9F45', success: '#2ECC71', confirm: '#2ECC71',
  error: '#FF6B6B', cancel: '#FF6B6B', info: '#4D96FF', lock: '#7F8C8D',
  cook: '#FF9F45', chef: '#FF9F45', kitchen: '#FF6B4A', stove: '#FF6B4A',
  oven: '#E67E22', fridge: '#5DADE2', drink: '#4D96FF', plate: '#FFB199',
  chair: '#A9744F', table: '#8B5E3C', sofa: '#C0392B', booth: '#2980B9',
  counter: '#7F8C8D', cashier: '#00C2A8', customer: '#B983FF', staff: '#00C2A8',
  plant: '#6BCB77', lamp: '#FFD93D', sign: '#E67E22', grid: '#95A5A6',
  template: '#4D96FF', theme: '#B983FF', location: '#FF6FA5', rename: '#4D96FF',
  build: '#FF9F45', delete: '#FF6B6B', move: '#4D96FF', rotate: '#4D96FF',
  undo: '#95A5A6', redo: '#95A5A6', save: '#2ECC71', load: '#4D96FF',
  restaurant: '#FF6B4A', menu: '#7F8C8D', settings: '#7F8C8D', timer: '#FF9F45',
  arrow_left: '#95A5A6', arrow_right: '#95A5A6', kids: '#FF6FA5',
  trophy: '#FFD93D', quest: '#4D96FF',
};

function hashColor(name) {
  const palette = ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#B983FF', '#FF9F45', '#00C2A8', '#FF6FA5'];
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return palette[sum % palette.length];
}

function colorFor(name) {
  return COLOR_MAP[name] || hashColor(name);
}

function shadeColor(hex, percent) {
  const num = parseInt(hex.slice(1), 16);
  let r = (num >> 16) + Math.round(255 * percent);
  let g = ((num >> 8) & 0xff) + Math.round(255 * percent);
  let b = (num & 0xff) + Math.round(255 * percent);
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));
  return `rgb(${r},${g},${b})`;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function starPath(ctx, cx, cy, spikes, outerR, innerR, rotation = -Math.PI / 2) {
  let rot = rotation;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
  for (let i = 0; i < spikes; i++) {
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
  }
  ctx.closePath();
}

function drawBadgeBackground(ctx, color) {
  const grad = ctx.createLinearGradient(CX, CY - BADGE_R, CX, CY + BADGE_R);
  grad.addColorStop(0, shadeColor(color, 0.12));
  grad.addColorStop(1, color);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(CX, CY, BADGE_R, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.ellipse(CX, CY - BADGE_R * 0.35, BADGE_R * 0.62, BADGE_R * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
}

const glyphs = {
  coin(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.95, CY - S * 0.6, S * 1.9, S * 1.2, S * 0.18);
    ctx.fill();
    ctx.fillStyle = ctx._badgeColor;
    ctx.beginPath();
    ctx.arc(CX, CY, S * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
  chair(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.55, CY - S * 0.15, S * 1.1, S * 0.22, S * 0.06);
    ctx.fill();
    roundRectPath(ctx, CX - S * 0.55, CY - S * 0.9, S * 0.2, S * 0.75, S * 0.06);
    ctx.fill();
    ctx.fillRect(CX - S * 0.5, CY + S * 0.07, S * 0.14, S * 0.55);
    ctx.fillRect(CX + S * 0.36, CY + S * 0.07, S * 0.14, S * 0.55);
    ctx.restore();
  },
  table(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.95, CY - S * 0.55, S * 1.9, S * 0.28, S * 0.06);
    ctx.fill();
    ctx.fillRect(CX - S * 0.75, CY - S * 0.27, S * 0.15, S * 0.85);
    ctx.fillRect(CX + S * 0.6, CY - S * 0.27, S * 0.15, S * 0.85);
    ctx.restore();
  },
  sofa(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.95, CY - S * 0.2, S * 1.9, S * 0.55, S * 0.18);
    ctx.fill();
    roundRectPath(ctx, CX - S * 1.0, CY - S * 0.75, S * 0.35, S * 0.7, S * 0.15);
    ctx.fill();
    roundRectPath(ctx, CX + S * 0.65, CY - S * 0.75, S * 0.35, S * 0.7, S * 0.15);
    ctx.fill();
    ctx.restore();
  },
  person(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(CX, CY - S * 0.45, S * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.55, CY + S * 0.75);
    ctx.quadraticCurveTo(CX - S * 0.55, CY - S * 0.05, CX, CY - S * 0.05);
    ctx.quadraticCurveTo(CX + S * 0.55, CY - S * 0.05, CX + S * 0.55, CY + S * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
  diamond(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(CX, CY - S * 0.9);
    ctx.lineTo(CX + S * 0.8, CY - S * 0.15);
    ctx.lineTo(CX, CY + S * 0.9);
    ctx.lineTo(CX - S * 0.8, CY - S * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ctx._badgeColor;
    ctx.lineWidth = S * 0.08;
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.8, CY - S * 0.15);
    ctx.lineTo(CX + S * 0.8, CY - S * 0.15);
    ctx.moveTo(CX, CY - S * 0.9);
    ctx.lineTo(CX, CY + S * 0.9);
    ctx.stroke();
    ctx.restore();
  },
  chevronUp(ctx) {
    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const dy of [-S * 0.05, S * 0.45]) {
      ctx.beginPath();
      ctx.moveTo(CX - S * 0.55, CY + S * 0.15 + dy);
      ctx.lineTo(CX, CY - S * 0.35 + dy);
      ctx.lineTo(CX + S * 0.55, CY + S * 0.15 + dy);
      ctx.stroke();
    }
    ctx.restore();
  },
  chefHat(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(CX - S * 0.4, CY - S * 0.2, S * 0.3, S * 0.4, 0, 0, Math.PI * 2);
    ctx.ellipse(CX, CY - S * 0.45, S * 0.32, S * 0.45, 0, 0, Math.PI * 2);
    ctx.ellipse(CX + S * 0.4, CY - S * 0.2, S * 0.3, S * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    roundRectPath(ctx, CX - S * 0.55, CY + S * 0.05, S * 1.1, S * 0.5, S * 0.08);
    ctx.fill();
    ctx.restore();
  },
  forkKnife(ctx) {
    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.35, CY - S * 0.9);
    ctx.lineTo(CX - S * 0.35, CY + S * 0.9);
    ctx.stroke();
    for (const dx of [-S * 0.55, -S * 0.35, -S * 0.15]) {
      ctx.beginPath();
      ctx.moveTo(CX + dx, CY - S * 0.9);
      ctx.lineTo(CX + dx, CY - S * 0.3);
      ctx.lineWidth = S * 0.09;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(CX + S * 0.45, CY - S * 0.9);
    ctx.quadraticCurveTo(CX + S * 0.15, CY - S * 0.55, CX + S * 0.45, CY - S * 0.15);
    ctx.lineTo(CX + S * 0.45, CY + S * 0.9);
    ctx.lineWidth = S * 0.16;
    ctx.stroke();
    ctx.restore();
  },
  hammer(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.translate(CX, CY);
    ctx.rotate(-Math.PI / 4);
    roundRectPath(ctx, -S * 0.14, -S * 0.9, S * 0.28, S * 1.5, S * 0.08);
    ctx.fill();
    roundRectPath(ctx, -S * 0.55, -S * 0.95, S * 1.1, S * 0.45, S * 0.1);
    ctx.fill();
    ctx.restore();
  },
  trash(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.65, CY - S * 0.85, S * 1.3, S * 0.2, S * 0.05);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.5, CY - S * 0.6);
    ctx.lineTo(CX - S * 0.4, CY + S * 0.9);
    ctx.lineTo(CX + S * 0.4, CY + S * 0.9);
    ctx.lineTo(CX + S * 0.5, CY - S * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
  fourArrows(ctx) {
    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(CX, CY - S * 0.85);
    ctx.lineTo(CX, CY + S * 0.85);
    ctx.moveTo(CX - S * 0.85, CY);
    ctx.lineTo(CX + S * 0.85, CY);
    ctx.stroke();
    for (const [dx, dy, rot] of [[0, -0.85, 0], [0, 0.85, Math.PI], [-0.85, 0, -Math.PI / 2], [0.85, 0, Math.PI / 2]]) {
      ctx.save();
      ctx.translate(CX + dx * S, CY + dy * S);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(-S * 0.22, S * 0.22);
      ctx.lineTo(0, -S * 0.1);
      ctx.lineTo(S * 0.22, S * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  },
  rotateArrow(ctx) {
    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(CX, CY, S * 0.6, -Math.PI * 0.85, Math.PI * 0.55);
    ctx.stroke();
    ctx.save();
    ctx.translate(CX + Math.cos(Math.PI * 0.55) * S * 0.6, CY + Math.sin(Math.PI * 0.55) * S * 0.6);
    ctx.rotate(Math.PI * 0.55 + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(-S * 0.25, -S * 0.05);
    ctx.lineTo(S * 0.25, -S * 0.05);
    ctx.lineTo(0, S * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();
  },
  curvedArrow(ctx, direction = 1) {
    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.2;
    ctx.lineCap = 'round';
    const startAngle = direction > 0 ? Math.PI * 1.15 : -Math.PI * 0.15;
    const endAngle = direction > 0 ? Math.PI * 2.1 : -Math.PI * 1.1;
    ctx.beginPath();
    ctx.arc(CX, CY, S * 0.55, startAngle, endAngle, direction < 0);
    ctx.stroke();
    const tipAngle = endAngle;
    ctx.save();
    ctx.translate(CX + Math.cos(tipAngle) * S * 0.55, CY + Math.sin(tipAngle) * S * 0.55);
    ctx.rotate(tipAngle + (direction > 0 ? Math.PI / 2 : -Math.PI / 2));
    ctx.beginPath();
    ctx.moveTo(-S * 0.22, -S * 0.05);
    ctx.lineTo(S * 0.22, -S * 0.05);
    ctx.lineTo(0, S * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();
  },
  floppyDisk(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.8, CY - S * 0.85, S * 1.6, S * 1.7, S * 0.14);
    ctx.fill();
    ctx.fillStyle = ctx._badgeColor;
    ctx.fillRect(CX - S * 0.45, CY - S * 0.85, S * 0.9, S * 0.5);
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.5, CY + S * 0.15, S * 1.0, S * 0.55, S * 0.06);
    ctx.fill();
    ctx.restore();
  },
  folder(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.85, CY - S * 0.5);
    ctx.lineTo(CX - S * 0.3, CY - S * 0.5);
    ctx.lineTo(CX - S * 0.15, CY - S * 0.3);
    ctx.lineTo(CX + S * 0.85, CY - S * 0.3);
    ctx.lineTo(CX + S * 0.85, CY + S * 0.6);
    ctx.lineTo(CX - S * 0.85, CY + S * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
  gridIcon(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    const cell = S * 0.55;
    const gap = S * 0.18;
    for (const dx of [-1, 1]) {
      for (const dy of [-1, 1]) {
        roundRectPath(ctx, CX + dx * (cell / 2 + gap / 2) - cell / 2, CY + dy * (cell / 2 + gap / 2) - cell / 2, cell, cell, S * 0.08);
        ctx.fill();
      }
    }
    ctx.restore();
  },
  document(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.6, CY - S * 0.9, S * 1.2, S * 1.8, S * 0.1);
    ctx.fill();
    ctx.strokeStyle = ctx._badgeColor;
    ctx.lineWidth = S * 0.09;
    for (const dy of [-0.3, 0.05, 0.4]) {
      ctx.beginPath();
      ctx.moveTo(CX - S * 0.35, CY + dy * S);
      ctx.lineTo(CX + S * 0.35, CY + dy * S);
      ctx.stroke();
    }
    ctx.restore();
  },
  palette(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(CX, CY, S * 0.85, S * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ctx._badgeColor;
    const dots = [[-0.4, -0.25], [0, -0.4], [0.4, -0.2], [0.25, 0.25], [-0.25, 0.25]];
    for (const [dx, dy] of dots) {
      ctx.beginPath();
      ctx.arc(CX + dx * S, CY + dy * S, S * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },
  pin(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(CX, CY - S * 0.25, S * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.4, CY);
    ctx.lineTo(CX + S * 0.4, CY);
    ctx.lineTo(CX, CY + S * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = ctx._badgeColor;
    ctx.beginPath();
    ctx.arc(CX, CY - S * 0.25, S * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
  pencil(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.translate(CX, CY);
    ctx.rotate(Math.PI / 4);
    roundRectPath(ctx, -S * 0.18, -S * 0.9, S * 0.36, S * 1.5, S * 0.08);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-S * 0.18, S * 0.6);
    ctx.lineTo(S * 0.18, S * 0.6);
    ctx.lineTo(0, S * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
  starGlyph(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    starPath(ctx, CX, CY, 5, S * 0.95, S * 0.4);
    ctx.fill();
    ctx.restore();
  },
  linesMenu(ctx) {
    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.22;
    ctx.lineCap = 'round';
    for (const dy of [-0.5, 0, 0.5]) {
      ctx.beginPath();
      ctx.moveTo(CX - S * 0.7, CY + dy * S);
      ctx.lineTo(CX + S * 0.7, CY + dy * S);
      ctx.stroke();
    }
    ctx.restore();
  },
  stove(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.9, CY - S * 0.65, S * 1.8, S * 1.3, S * 0.12);
    ctx.fill();
    ctx.fillStyle = ctx._badgeColor;
    for (const dx of [-0.42, 0.42]) {
      ctx.beginPath();
      ctx.arc(CX + dx * S, CY - S * 0.1, S * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },
  boxAppliance(ctx, withWindow = true) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.75, CY - S * 0.9, S * 1.5, S * 1.8, S * 0.14);
    ctx.fill();
    if (withWindow) {
      ctx.fillStyle = ctx._badgeColor;
      ctx.beginPath();
      ctx.arc(CX, CY + S * 0.15, S * 0.42, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = ctx._badgeColor;
      ctx.fillRect(CX - S * 0.55, CY - S * 0.55, S * 1.1, S * 0.22);
    }
    ctx.restore();
  },
  plant(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.5, CY + S * 0.9);
    ctx.lineTo(CX - S * 0.35, CY + S * 0.25);
    ctx.lineTo(CX + S * 0.35, CY + S * 0.25);
    ctx.lineTo(CX + S * 0.5, CY + S * 0.9);
    ctx.closePath();
    ctx.fill();
    for (const [dx, rot] of [[-0.3, -0.5], [0, 0], [0.3, 0.5]]) {
      ctx.save();
      ctx.translate(CX + dx * S, CY - S * 0.1);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, -S * 0.35, S * 0.22, S * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  },
  lamp(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.6, CY - S * 0.2);
    ctx.lineTo(CX + S * 0.6, CY - S * 0.2);
    ctx.lineTo(CX + S * 0.25, CY - S * 0.85);
    ctx.lineTo(CX - S * 0.25, CY - S * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(CX - S * 0.06, CY - S * 0.2, S * 0.12, S * 1.1);
    ctx.restore();
  },
  signboard(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.9, CY - S * 0.6, S * 1.8, S * 1.0, S * 0.1);
    ctx.fill();
    ctx.fillRect(CX - S * 0.08, CY + S * 0.4, S * 0.16, S * 0.5);
    ctx.restore();
  },
  gear(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    const teeth = 8;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a1 = (i / teeth) * Math.PI * 2;
      const a2 = a1 + (Math.PI * 2) / teeth / 2;
      ctx.arc(CX, CY, S * 0.85, a1, a2);
      ctx.arc(CX, CY, S * 0.6, a2, a1 + (Math.PI * 2) / teeth, true);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = ctx._badgeColor;
    ctx.beginPath();
    ctx.arc(CX, CY, S * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
  trophy(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.55, CY - S * 0.75, S * 1.1, S * 0.85, S * 0.12);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.14;
    ctx.beginPath();
    ctx.arc(CX - S * 0.7, CY - S * 0.55, S * 0.25, Math.PI * 0.3, Math.PI * 1.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(CX + S * 0.7, CY - S * 0.55, S * 0.25, Math.PI * 1.4, Math.PI * 2.7);
    ctx.stroke();
    ctx.fillRect(CX - S * 0.12, CY + S * 0.05, S * 0.24, S * 0.35);
    roundRectPath(ctx, CX - S * 0.4, CY + S * 0.38, S * 0.8, S * 0.22, S * 0.06);
    ctx.fill();
    ctx.restore();
  },
  checklist(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.65, CY - S * 0.9, S * 1.3, S * 1.8, S * 0.12);
    ctx.fill();
    ctx.strokeStyle = ctx._badgeColor;
    ctx.lineWidth = S * 0.11;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const dy of [-0.45, -0.05, 0.35]) {
      ctx.beginPath();
      ctx.moveTo(CX - S * 0.4, CY + dy * S);
      ctx.lineTo(CX - S * 0.22, CY + dy * S + S * 0.14);
      ctx.lineTo(CX + S * 0.05, CY + dy * S - S * 0.16);
      ctx.stroke();
    }
    ctx.restore();
  },
  checkmark(ctx) {
    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.24;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.55, CY);
    ctx.lineTo(CX - S * 0.1, CY + S * 0.5);
    ctx.lineTo(CX + S * 0.6, CY - S * 0.5);
    ctx.stroke();
    ctx.restore();
  },
  crossMark(ctx) {
    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.24;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.5, CY - S * 0.5);
    ctx.lineTo(CX + S * 0.5, CY + S * 0.5);
    ctx.moveTo(CX + S * 0.5, CY - S * 0.5);
    ctx.lineTo(CX - S * 0.5, CY + S * 0.5);
    ctx.stroke();
    ctx.restore();
  },
  infoGlyph(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(CX, CY - S * 0.5, S * 0.12, 0, Math.PI * 2);
    ctx.fill();
    roundRectPath(ctx, CX - S * 0.12, CY - S * 0.25, S * 0.24, S * 0.8, S * 0.06);
    ctx.fill();
    ctx.restore();
  },
  padlock(ctx) {
    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.2;
    ctx.beginPath();
    ctx.arc(CX, CY - S * 0.15, S * 0.4, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, CX - S * 0.55, CY - S * 0.15, S * 1.1, S * 0.95, S * 0.12);
    ctx.fill();
    ctx.fillStyle = ctx._badgeColor;
    ctx.beginPath();
    ctx.arc(CX, CY + S * 0.25, S * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
  flame(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(CX, CY + S * 0.95);
    ctx.bezierCurveTo(CX - S * 0.7, CY + S * 0.4, CX - S * 0.45, CY - S * 0.2, CX - S * 0.15, CY - S * 0.95);
    ctx.bezierCurveTo(CX - S * 0.05, CY - S * 0.4, CX + S * 0.35, CY - S * 0.35, CX + S * 0.3, CY + S * 0.05);
    ctx.bezierCurveTo(CX + S * 0.5, CY - S * 0.1, CX + S * 0.65, CY + S * 0.2, CX + S * 0.4, CY + S * 0.55);
    ctx.bezierCurveTo(CX + S * 0.55, CY + S * 0.5, CX + S * 0.5, CY + S * 0.85, CX, CY + S * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
  clockTimer(ctx) {
    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.16;
    ctx.beginPath();
    ctx.arc(CX, CY + S * 0.05, S * 0.75, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(CX, CY + S * 0.05);
    ctx.lineTo(CX, CY - S * 0.4);
    ctx.moveTo(CX, CY + S * 0.05);
    ctx.lineTo(CX + S * 0.35, CY + S * 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.3, CY - S * 0.85);
    ctx.lineTo(CX + S * 0.3, CY - S * 0.85);
    ctx.stroke();
    ctx.restore();
  },
  plateFood(ctx) {
    ctx.save();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.14;
    ctx.beginPath();
    ctx.arc(CX, CY, S * 0.85, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(CX, CY, S * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
  lightningBolt(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(CX + S * 0.15, CY - S * 0.95);
    ctx.lineTo(CX - S * 0.45, CY + S * 0.1);
    ctx.lineTo(CX - S * 0.05, CY + S * 0.1);
    ctx.lineTo(CX - S * 0.15, CY + S * 0.95);
    ctx.lineTo(CX + S * 0.5, CY - S * 0.15);
    ctx.lineTo(CX + S * 0.1, CY - S * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
  cup(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.5, CY - S * 0.3);
    ctx.lineTo(CX + S * 0.5, CY - S * 0.3);
    ctx.lineTo(CX + S * 0.35, CY + S * 0.85);
    ctx.lineTo(CX - S * 0.35, CY + S * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.1, CY - S * 0.95);
    ctx.lineTo(CX + S * 0.05, CY - S * 0.35);
    ctx.stroke();
    ctx.restore();
  },
  balloon(ctx) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(CX, CY - S * 0.25, S * 0.55, S * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(CX - S * 0.15, CY + S * 0.35);
    ctx.lineTo(CX + S * 0.15, CY + S * 0.35);
    ctx.lineTo(CX, CY + S * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = S * 0.06;
    ctx.beginPath();
    ctx.moveTo(CX, CY + S * 0.55);
    ctx.lineTo(CX, CY + S * 0.95);
    ctx.stroke();
    ctx.restore();
  },
};

const NAME_TO_GLYPH = {
  cook: (ctx) => glyphs.flame(ctx),
  money: (ctx) => glyphs.coin(ctx),
  cash: (ctx) => glyphs.coin(ctx),
  chair: (ctx) => glyphs.chair(ctx),
  table: (ctx) => glyphs.table(ctx),
  counter: (ctx) => glyphs.table(ctx),
  cashier: (ctx) => glyphs.coin(ctx),
  customer: (ctx) => glyphs.person(ctx),
  staff: (ctx) => glyphs.person(ctx),
  diamond: (ctx) => glyphs.diamond(ctx),
  upgrade: (ctx) => glyphs.chevronUp(ctx),
  chef: (ctx) => glyphs.chefHat(ctx),
  restaurant: (ctx) => glyphs.forkKnife(ctx),
  build: (ctx) => glyphs.hammer(ctx),
  delete: (ctx) => glyphs.trash(ctx),
  move: (ctx) => glyphs.fourArrows(ctx),
  rotate: (ctx) => glyphs.rotateArrow(ctx),
  undo: (ctx) => glyphs.curvedArrow(ctx, -1),
  redo: (ctx) => glyphs.curvedArrow(ctx, 1),
  save: (ctx) => glyphs.floppyDisk(ctx),
  load: (ctx) => glyphs.folder(ctx),
  grid: (ctx) => glyphs.gridIcon(ctx),
  template: (ctx) => glyphs.document(ctx),
  theme: (ctx) => glyphs.palette(ctx),
  location: (ctx) => glyphs.pin(ctx),
  rename: (ctx) => glyphs.pencil(ctx),
  star: (ctx) => glyphs.starGlyph(ctx),
  rating: (ctx) => glyphs.starGlyph(ctx),
  special: (ctx) => glyphs.starGlyph(ctx),
  perfect: (ctx) => glyphs.starGlyph(ctx),
  menu: (ctx) => glyphs.linesMenu(ctx),
  kitchen: (ctx) => glyphs.stove(ctx),
  stove: (ctx) => glyphs.stove(ctx),
  oven: (ctx) => glyphs.boxAppliance(ctx, false),
  fridge: (ctx) => glyphs.boxAppliance(ctx, true),
  settings: (ctx) => glyphs.gear(ctx),
  success: (ctx) => glyphs.checkmark(ctx),
  confirm: (ctx) => glyphs.checkmark(ctx),
  error: (ctx) => glyphs.crossMark(ctx),
  cancel: (ctx) => glyphs.crossMark(ctx),
  info: (ctx) => glyphs.infoGlyph(ctx),
  lock: (ctx) => glyphs.padlock(ctx),
  sofa: (ctx) => glyphs.sofa(ctx),
  booth: (ctx) => glyphs.sofa(ctx),
  plant: (ctx) => glyphs.plant(ctx),
  lamp: (ctx) => glyphs.lamp(ctx),
  sign: (ctx) => glyphs.signboard(ctx),
  arrow_left: (ctx) => glyphs.curvedArrow(ctx, -1),
  arrow_right: (ctx) => glyphs.curvedArrow(ctx, 1),
  fire: (ctx) => glyphs.flame(ctx),
  timer: (ctx) => glyphs.clockTimer(ctx),
  plate: (ctx) => glyphs.plateFood(ctx),
  combo: (ctx) => glyphs.lightningBolt(ctx),
  drink: (ctx) => glyphs.cup(ctx),
  kids: (ctx) => glyphs.balloon(ctx),
  trophy: (ctx) => glyphs.trophy(ctx),
  quest: (ctx) => glyphs.checklist(ctx),
};

function drawIcon(name) {
  const canvas = createCanvas(SIZE, SIZE);
  const ctx = canvas.getContext('2d');
  const color = colorFor(name);
  ctx._badgeColor = color;

  drawBadgeBackground(ctx, color);

  const glyphFn = NAME_TO_GLYPH[name];
  if (glyphFn) {
    glyphFn(ctx);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${Math.round(S * 0.9)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name.slice(0, 2).toUpperCase(), CX, CY + 2);
  }

  return canvas.toBuffer('image/png');
}

function main() {
  let count = 0;
  for (const name of REQUIRED_EMOJIS) {
    const buffer = drawIcon(name);
    fs.writeFileSync(path.join(ICON_DIR, `${name}.png`), buffer);
    count++;
  }
  console.log(`✅ ${count} ikon flat-modern (bentuk asli, bukan inisial teks) dibuat di /assets/icons`);
}

main();
