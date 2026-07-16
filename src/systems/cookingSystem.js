const { FURNITURE_CATALOG } = require('./furnitureData');

const KITCHEN_CATEGORIES = ['Kompor', 'Oven', 'Grill', 'Fryer', 'Pizza Oven', 'Sushi Station', 'Bakery Station', 'Coffee Machine', 'Drink Machine'];

function hasKitchenEquipment(furnitureList) {
  return furnitureList.some((f) => {
    const item = FURNITURE_CATALOG[f.itemKey];
    return item && KITCHEN_CATEGORIES.includes(item.category);
  });
}

/**
 * Menentukan "Menu Spesial Hari Ini" secara deterministik dari tanggal,
 * supaya semua pemain melihat special yang sama pada hari yang sama tanpa
 * perlu disimpan di database (Daily Special).
 */
function getDailySpecialKey(menuKeys) {
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  let hash = 0;
  for (const ch of today) hash = (hash * 31 + ch.charCodeAt(0)) % 100000;
  return menuKeys[hash % menuKeys.length];
}

/**
 * Menghitung hasil akhir memasak berdasarkan seberapa cepat pemain menekan
 * tombol "Angkat Masakan!" setelah masakan siap (Perfect Cook / Food Quality).
 * Jika tidak ditekan sama sekali dalam window waktu -> Burned / Kitchen Fire.
 */
function resolveCookQuality(pressedInTimeMs, windowMs, perfectThresholdBonus = 0) {
  if (pressedInTimeMs === null) {
    // Kitchen Fire adalah kejadian langka di antara masakan yang gosong total
    const isFire = Math.random() < 0.15;
    return isFire ? 'fire' : 'burned';
  }
  const ratio = pressedInTimeMs / windowMs;
  if (ratio <= 0.35 + perfectThresholdBonus) return 'perfect';
  return 'good';
}

function applyCookResult(slotLike, menuItem, quality, isDailySpecial, drinkProfitMultiplier = 1, eventMultiplier = 1) {
  const typeMultiplier = menuItem.type === 'minuman' ? drinkProfitMultiplier : 1;
  const profit = (menuItem.price - menuItem.cost) * typeMultiplier * eventMultiplier;
  const comboMultiplier = 1 + Math.min(slotLike.comboStreak || 0, 5) * 0.02; // max +10%
  const specialMultiplier = isDailySpecial ? 1.3 : 1;

  let cashDelta = 0;
  let ratingDelta = 0;
  let resetCombo = false;

  if (quality === 'perfect') {
    cashDelta = Math.round(profit * 1.5 * comboMultiplier * specialMultiplier);
    ratingDelta = 2;
  } else if (quality === 'good') {
    cashDelta = Math.round(profit * comboMultiplier * specialMultiplier);
    ratingDelta = 0.5;
  } else if (quality === 'burned') {
    cashDelta = -Math.round(menuItem.cost * 0.5);
    ratingDelta = -1;
    resetCombo = true;
  } else if (quality === 'fire') {
    cashDelta = -Math.round(menuItem.cost + 20); // biaya bahan + kerusakan dapur
    ratingDelta = -3;
    resetCombo = true;
  }

  slotLike.cash = Math.max(0, (slotLike.cash || 0) + cashDelta);
  slotLike.rating = Math.max(0, Math.round(((slotLike.rating || 0) + ratingDelta) * 10) / 10);
  slotLike.comboStreak = resetCombo ? 0 : (slotLike.comboStreak || 0) + 1;

  if (!slotLike.cookStats) slotLike.cookStats = { totalCooked: 0, perfectCount: 0, burnedCount: 0 };
  slotLike.cookStats.totalCooked += 1;
  if (quality === 'perfect') slotLike.cookStats.perfectCount += 1;
  if (quality === 'burned' || quality === 'fire') slotLike.cookStats.burnedCount += 1;

  return { cashDelta, ratingDelta, comboStreak: slotLike.comboStreak };
}

module.exports = {
  KITCHEN_CATEGORIES,
  hasKitchenEquipment,
  getDailySpecialKey,
  resolveCookQuality,
  applyCookResult,
};
