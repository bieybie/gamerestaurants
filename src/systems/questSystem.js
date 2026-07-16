const CUMULATIVE_METRICS = ['cookCount', 'perfectCount', 'serveCount', 'tipTotal', 'ratingGain'];

function getCurrentDayId() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

function getCurrentWeekId() {
  const now = new Date();
  const jan1 = new Date(now.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((now - jan1) / 86400000) + 1;
  const week = Math.ceil((dayOfYear + jan1.getDay()) / 7);
  return `${now.getFullYear()}-W${week}`;
}

/**
 * Ambil nilai mentah metric dari slot (dipakai untuk snapshot maupun nilai
 * "saat ini" — selisih keduanya menghasilkan progress kumulatif).
 */
function getRawMetricValue(slot, metric) {
  switch (metric) {
    case 'cookCount':
      return slot.cookStats?.totalCooked || 0;
    case 'perfectCount':
    case 'perfectCountAbsolute':
      return slot.cookStats?.perfectCount || 0;
    case 'serveCount':
      return slot.customerStats?.totalServed || 0;
    case 'tipTotal':
      return slot.customerStats?.totalTips || 0;
    case 'ratingGain':
    case 'ratingAbsolute':
      return slot.rating || 0;
    case 'cashAbsolute':
      return slot.cash || 0;
    case 'staffCountAbsolute':
      return slot.staff?.length || 0;
    case 'furnitureCountAbsolute':
      return slot.furniture?.length || 0;
    case 'restaurantExists':
      return 1;
    default:
      return 0;
  }
}

/**
 * Pastikan snapshot harian/mingguan masih untuk periode saat ini; kalau sudah
 * ganti hari/minggu, reset snapshot & daftar klaim (quest baru dimulai).
 * Fungsi ini MEMUTASI slot.questState — caller wajib menyimpan ke database.
 */
function ensurePeriodState(slot) {
  if (!slot.questState) {
    slot.questState = {
      dailyDate: null,
      dailySnapshot: {},
      dailyClaimed: [],
      weeklyWeekId: null,
      weeklySnapshot: {},
      weeklyClaimed: [],
      achievementsClaimed: [],
    };
  }
  const qs = slot.questState;

  const today = getCurrentDayId();
  if (qs.dailyDate !== today) {
    qs.dailyDate = today;
    qs.dailySnapshot = {};
    for (const m of CUMULATIVE_METRICS) qs.dailySnapshot[m] = getRawMetricValue(slot, m);
    qs.dailyClaimed = [];
  }

  const week = getCurrentWeekId();
  if (qs.weeklyWeekId !== week) {
    qs.weeklyWeekId = week;
    qs.weeklySnapshot = {};
    for (const m of CUMULATIVE_METRICS) qs.weeklySnapshot[m] = getRawMetricValue(slot, m);
    qs.weeklyClaimed = [];
  }

  if (!qs.achievementsClaimed) qs.achievementsClaimed = [];
}

function getQuestProgress(quest, slot, periodType) {
  const current = getRawMetricValue(slot, quest.metric);

  if (periodType === 'achievement') {
    return Math.max(0, current);
  }

  const snapshot = periodType === 'daily' ? slot.questState.dailySnapshot : slot.questState.weeklySnapshot;
  const base = snapshot?.[quest.metric] ?? current;
  return Math.max(0, current - base);
}

function isClaimed(quest, slot, periodType) {
  if (periodType === 'daily') return slot.questState.dailyClaimed.includes(quest.key);
  if (periodType === 'weekly') return slot.questState.weeklyClaimed.includes(quest.key);
  return slot.questState.achievementsClaimed.includes(quest.key);
}

/**
 * Klaim satu quest kalau progressnya sudah mencapai target dan belum pernah
 * diklaim. Mengembalikan reward yang didapat, atau null kalau belum eligible.
 * Fungsi ini MEMUTASI slot (cash/diamond + daftar klaim) — caller wajib save.
 */
function claimQuest(quest, slot, periodType) {
  if (isClaimed(quest, slot, periodType)) return null;
  const progress = getQuestProgress(quest, slot, periodType);
  if (progress < quest.target) return null;

  slot.cash = (slot.cash || 0) + (quest.reward.cash || 0);
  slot.diamond = (slot.diamond || 0) + (quest.reward.diamond || 0);

  if (periodType === 'daily') slot.questState.dailyClaimed.push(quest.key);
  else if (periodType === 'weekly') slot.questState.weeklyClaimed.push(quest.key);
  else slot.questState.achievementsClaimed.push(quest.key);

  return quest.reward;
}

module.exports = {
  getCurrentDayId,
  getCurrentWeekId,
  ensurePeriodState,
  getQuestProgress,
  isClaimed,
  claimQuest,
};
