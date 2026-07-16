/**
 * Kalender Event Musiman. Tanggal pakai bulan (1-12) & hari, dicek terhadap
 * tanggal server saat ini. Event dengan rentang yang melewati pergantian
 * tahun (misal 28 Des - 2 Jan) ditangani oleh eventSystem.js.
 * Ramadan & Imlek sengaja tidak dimasukkan karena tanggalnya mengikuti
 * kalender lunar dan butuh data referensi tahunan terpisah — bisa ditambah
 * manual tiap tahun lewat entry baru di sini kalau diperlukan.
 */
const EVENT_CALENDAR = [
  {
    key: 'new_year',
    name: 'Tahun Baru',
    icon: 'special',
    start: { month: 12, day: 28 },
    end: { month: 1, day: 2 },
    cashBonusMultiplier: 1.3,
    description: 'Rayakan tahun baru! Semua profit masak & layani pelanggan +30%.',
  },
  {
    key: 'valentine',
    name: "Valentine's Day",
    icon: 'special',
    start: { month: 2, day: 12 },
    end: { month: 2, day: 16 },
    cashBonusMultiplier: 1.15,
    description: 'Nuansa kasih sayang di restoran! Profit +15%.',
  },
  {
    key: 'independence_day',
    name: 'Hari Kemerdekaan RI',
    icon: 'special',
    start: { month: 8, day: 14 },
    end: { month: 8, day: 19 },
    cashBonusMultiplier: 1.25,
    description: 'Merah Putih! Profit masak & layani pelanggan +25%.',
  },
  {
    key: 'halloween',
    name: 'Halloween',
    icon: 'special',
    start: { month: 10, day: 28 },
    end: { month: 10, day: 31 },
    cashBonusMultiplier: 1.2,
    description: 'Restoran bernuansa seram! Profit +20%.',
  },
  {
    key: 'christmas',
    name: 'Natal',
    icon: 'special',
    start: { month: 12, day: 20 },
    end: { month: 12, day: 27 },
    cashBonusMultiplier: 1.3,
    description: 'Suasana Natal hangat! Profit +30%.',
  },
];

module.exports = { EVENT_CALENDAR };
