/**
 * Katalog Quest. Metric "kumulatif" (cookCount, perfectCount, serveCount,
 * tipTotal, ratingGain) dihitung sebagai selisih dari snapshot awal periode
 * (harian/mingguan) — jadi progress otomatis reset tiap periode baru tanpa
 * perlu menambah counter terpisah di setiap command lain. Metric "absolut"
 * (untuk Achievement) dibandingkan langsung ke nilai slot saat ini.
 */

const DAILY_QUESTS = [
  { key: 'daily_cook_3', title: 'Masak 3 Menu', metric: 'cookCount', target: 3, reward: { cash: 100 } },
  { key: 'daily_perfect_1', title: 'Raih 1 Perfect Cook', metric: 'perfectCount', target: 1, reward: { cash: 150 } },
  { key: 'daily_serve_10', title: 'Layani 10 Pelanggan', metric: 'serveCount', target: 10, reward: { cash: 200 } },
  { key: 'daily_tip_50', title: 'Kumpulkan Tip Total 50', metric: 'tipTotal', target: 50, reward: { cash: 80 } },
];

const WEEKLY_QUESTS = [
  { key: 'weekly_cook_25', title: 'Masak 25 Menu', metric: 'cookCount', target: 25, reward: { cash: 800, diamond: 2 } },
  { key: 'weekly_serve_60', title: 'Layani 60 Pelanggan', metric: 'serveCount', target: 60, reward: { cash: 1000, diamond: 3 } },
  { key: 'weekly_rating_5', title: 'Naikkan Rating +5', metric: 'ratingGain', target: 5, reward: { cash: 600 } },
];

const ACHIEVEMENTS = [
  { key: 'ach_welcome', title: 'Restoran Pertama', metric: 'restaurantExists', target: 1, reward: { cash: 200 } },
  { key: 'ach_cash_10000', title: 'Cash Mencapai 10.000', metric: 'cashAbsolute', target: 10000, reward: { diamond: 5 } },
  { key: 'ach_rating_20', title: 'Rating Restoran Mencapai 20', metric: 'ratingAbsolute', target: 20, reward: { diamond: 5 } },
  { key: 'ach_first_staff', title: 'Rekrut Staff Pertama', metric: 'staffCountAbsolute', target: 1, reward: { cash: 150 } },
  { key: 'ach_perfect_10', title: 'Total 10 Perfect Cook', metric: 'perfectCountAbsolute', target: 10, reward: { diamond: 3 } },
  { key: 'ach_furniture_10', title: 'Tempatkan 10 Furniture', metric: 'furnitureCountAbsolute', target: 10, reward: { cash: 300 } },
];

module.exports = { DAILY_QUESTS, WEEKLY_QUESTS, ACHIEVEMENTS };
