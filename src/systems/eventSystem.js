const { EVENT_CALENDAR } = require('./eventData');

/**
 * Cek apakah tanggal saat ini (month/day) berada dalam rentang event,
 * termasuk menangani rentang yang melewati pergantian tahun (misal
 * 28 Des - 2 Jan) dengan membandingkan "hari ke berapa dalam tahun".
 */
function isDateInRange(month, day, start, end) {
  const toOrdinal = (m, d) => m * 100 + d; // pembanding sederhana cukup akurat untuk kalender Gregorian
  const current = toOrdinal(month, day);
  const startOrd = toOrdinal(start.month, start.day);
  const endOrd = toOrdinal(end.month, end.day);

  if (startOrd <= endOrd) {
    return current >= startOrd && current <= endOrd;
  }
  // Rentang melewati pergantian tahun (misal start=Des, end=Jan)
  return current >= startOrd || current <= endOrd;
}

/**
 * Ambil event musiman yang sedang aktif hari ini, atau null kalau tidak ada.
 * Kalau lebih dari satu event tumpang tindih, ambil bonus terbesar.
 */
function getActiveEvent(date = new Date()) {
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const active = EVENT_CALENDAR.filter((ev) => isDateInRange(month, day, ev.start, ev.end));
  if (active.length === 0) return null;

  return active.reduce((best, ev) => (ev.cashBonusMultiplier > best.cashBonusMultiplier ? ev : best), active[0]);
}

function getEventMultiplier(date = new Date()) {
  const event = getActiveEvent(date);
  return event ? event.cashBonusMultiplier : 1;
}

module.exports = { isDateInRange, getActiveEvent, getEventMultiplier };
