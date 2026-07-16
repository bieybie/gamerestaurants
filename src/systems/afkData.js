/**
 * Tier Sistem Otomatis (AFK Auto-Income). Harga dibuat mahal & bertingkat
 * sesuai permintaan — semakin tinggi tier, semakin mahal tapi semakin besar
 * pendapatan pasif per menit dan semakin lama batas akumulasi saat offline.
 * Rate akhir tetap dipengaruhi rating, jumlah staff, dan kapasitas kursi
 * restoran, supaya tetap terhubung dengan sistem lain (bukan sekadar beli
 * lalu auto-kaya tanpa mengembangkan restoran).
 */
const AFK_TIERS = [
  null, // index 0 = belum punya sistem otomatis sama sekali
  { level: 1, name: 'Asisten Part-Time', cost: 5000, baseRatePerMinute: 1.5, maxAccumHours: 4 },
  { level: 2, name: 'Manager Shift Otomatis', cost: 25000, baseRatePerMinute: 4, maxAccumHours: 8 },
  { level: 3, name: 'Auto-Pilot AI Chef', cost: 80000, baseRatePerMinute: 9, maxAccumHours: 24 },
];

const MAX_AFK_LEVEL = AFK_TIERS.length - 1;

module.exports = { AFK_TIERS, MAX_AFK_LEVEL };
