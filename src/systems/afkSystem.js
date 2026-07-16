const { AFK_TIERS } = require('./afkData');
const { getSeatingCapacity } = require('./customerSystem');

const MS_PER_MINUTE = 60 * 1000;

function getEffectiveRatePerMinute(tier, slot) {
  const rating = slot.rating || 0;
  const staffCount = Math.min(slot.staff?.length || 0, 6);
  const capacity = Math.min(getSeatingCapacity(slot.furniture || []), 10);

  const ratingMult = 1 + rating * 0.01;
  const staffMult = 1 + staffCount * 0.05;
  const capacityMult = 1 + capacity * 0.03;

  return tier.baseRatePerMinute * ratingMult * staffMult * capacityMult;
}

function calculatePendingIncome(slot) {
  if (!slot.afkLevel || slot.afkLevel === 0) return { pending: 0, ratePerMinute: 0, tier: null, cappedAt: null };

  const tier = AFK_TIERS[slot.afkLevel];
  if (!tier) return { pending: 0, ratePerMinute: 0, tier: null, cappedAt: null };

  const ratePerMinute = getEffectiveRatePerMinute(tier, slot);
  const now = Date.now();
  const last = slot.lastAfkCollectAt ? new Date(slot.lastAfkCollectAt).getTime() : now;
  const maxMs = tier.maxAccumHours * 60 * MS_PER_MINUTE;
  const elapsedMs = Math.min(maxMs, Math.max(0, now - last));
  const elapsedMinutes = elapsedMs / MS_PER_MINUTE;
  const pending = Math.round(ratePerMinute * elapsedMinutes);
  const isCapped = now - last >= maxMs;

  return { pending, ratePerMinute: Math.round(ratePerMinute * 10) / 10, tier, cappedAt: isCapped ? tier.maxAccumHours : null };
}

function collectAfkIncome(slot) {
  const { pending } = calculatePendingIncome(slot);
  slot.cash = (slot.cash || 0) + pending;
  slot.lastAfkCollectAt = new Date();
  return pending;
}

module.exports = { getEffectiveRatePerMinute, calculatePendingIncome, collectAfkIncome };
