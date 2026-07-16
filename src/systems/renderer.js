const { createCanvas } = require('@napi-rs/canvas');
const { FURNITURE_CATALOG } = require('./furnitureData');

const CELL_SIZE = 48;
const PADDING = 24;

const THEME_BACKGROUNDS = {
  default: '#F5E6CA',
  modern: '#EAEAEA',
  rustic: '#D8C3A5',
  outdoor: '#C8E6C9',
};

/**
 * Render layout restoran (grid + furniture) menjadi PNG buffer.
 * Dipanggil ulang setiap kali ada perubahan build supaya gambar restoran
 * di embed selalu representasi terbaru (sesuai requirement "Sistem Image").
 */
function renderRestaurantImage(session) {
  const width = session.gridWidth * CELL_SIZE + PADDING * 2;
  const height = session.gridHeight * CELL_SIZE + PADDING * 2 + 60;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background
  const bg = THEME_BACKGROUNDS[session.tema] || THEME_BACKGROUNDS.default;
  ctx.fillStyle = '#1E1E24';
  ctx.fillRect(0, 0, width, height);

  // Judul restoran
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(session.name || 'Restoranku', PADDING, 34);

  // Lantai
  ctx.fillStyle = bg;
  ctx.fillRect(PADDING, 60, session.gridWidth * CELL_SIZE, session.gridHeight * CELL_SIZE);

  // Grid lines
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= session.gridWidth; gx++) {
    ctx.beginPath();
    ctx.moveTo(PADDING + gx * CELL_SIZE, 60);
    ctx.lineTo(PADDING + gx * CELL_SIZE, 60 + session.gridHeight * CELL_SIZE);
    ctx.stroke();
  }
  for (let gy = 0; gy <= session.gridHeight; gy++) {
    ctx.beginPath();
    ctx.moveTo(PADDING, 60 + gy * CELL_SIZE);
    ctx.lineTo(PADDING + session.gridWidth * CELL_SIZE, 60 + gy * CELL_SIZE);
    ctx.stroke();
  }

  // Furniture
  for (const furn of session.furniture) {
    const item = FURNITURE_CATALOG[furn.itemKey];
    if (!item) continue;

    const px = PADDING + furn.x * CELL_SIZE;
    const py = 60 + furn.y * CELL_SIZE;
    const w = item.width * CELL_SIZE;
    const h = item.height * CELL_SIZE;

    ctx.save();
    ctx.translate(px + w / 2, py + h / 2);
    ctx.rotate((furn.rotation * Math.PI) / 180);

    ctx.fillStyle = item.color;
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    roundRect(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 6);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    ctx.fillStyle = '#111111';
    ctx.font = '10px sans-serif';
    ctx.fillText(item.name.slice(0, 10), px + 2, py + h - 4);
  }

  // Footer info
  ctx.fillStyle = '#BBBBBB';
  ctx.font = '12px sans-serif';
  ctx.fillText(
    `Grid: ${session.gridWidth}x${session.gridHeight}  |  Tema: ${session.tema || '-'}  |  Furniture: ${session.furniture.length}`,
    PADDING,
    height - 8
  );

  return canvas.toBuffer('image/png');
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

module.exports = { renderRestaurantImage, renderDashboardCard };

/**
 * Render kartu dashboard ringkas (cash, rating, staff, status AFK) sebagai
 * gambar PNG — dipakai oleh /afk dan bisa dipakai command lain yang butuh
 * ringkasan visual cepat tanpa perlu embed field panjang.
 */
function renderDashboardCard({ name, cash, rating, staffCount, afkTierName, ratePerMinute, pending, theme }) {
  const width = 520;
  const height = 260;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  const bg = THEME_BACKGROUNDS[theme] || '#1E1E24';
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#20232A');
  grad.addColorStop(1, '#2C3E50');
  ctx.fillStyle = grad;
  roundRect(ctx, 0, 0, width, height, 18);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(name || 'Restoranku', 24, 42);

  ctx.font = '13px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('Dashboard Restoran', 24, 62);

  const stats = [
    ['Cash', cash?.toLocaleString('id-ID') ?? '0', '#2ECC71'],
    ['Rating', String(rating ?? 0), '#F1C40F'],
    ['Staff', String(staffCount ?? 0), '#00C2A8'],
  ];
  let sx = 24;
  const sy = 100;
  for (const [label, value, color] of stats) {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    roundRect(ctx, sx, sy, 145, 70, 12);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(value, sx + 14, sy + 34);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '12px sans-serif';
    ctx.fillText(label, sx + 14, sy + 54);
    sx += 160;
  }

  // Panel status AFK
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  roundRect(ctx, 24, 188, width - 48, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 14px sans-serif';
  if (afkTierName) {
    ctx.fillText(`🔁 ${afkTierName} — ${ratePerMinute}/menit`, 36, 210);
    ctx.fillStyle = '#2ECC71';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`Pendapatan tertunda: +${pending?.toLocaleString('id-ID') ?? 0}`, 36, 230);
  } else {
    ctx.fillText('Sistem Otomatis belum aktif — beli lewat /afk upgrade', 36, 218);
  }

  return canvas.toBuffer('image/png');
}
