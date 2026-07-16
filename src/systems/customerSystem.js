const { FURNITURE_CATALOG } = require('./furnitureData');

const SEATING_CATEGORIES = ['Kursi', 'Sofa', 'Booth'];

/**
 * Tipe pelanggan (subset dari spesifikasi awal: Family, Couple, VIP, Tourist,
 * Businessman, Food Critic, Elderly, Child). Masing-masing punya karakteristik
 * budget, kecenderungan tip, dan kesabaran berbeda.
 */
const CUSTOMER_TYPES = {
  keluarga: { name: 'Keluarga', budgetMult: 1.1, tipBonus: 0.05, patience: 0.6 },
  pasangan: { name: 'Pasangan', budgetMult: 1.2, tipBonus: 0.08, patience: 0.5 },
  vip: { name: 'VIP', budgetMult: 1.8, tipBonus: 0.2, patience: 0.3, ratingImpact: 1.5 },
  turis: { name: 'Turis', budgetMult: 1.0, tipBonus: 0.05, patience: 0.7 },
  pebisnis: { name: 'Pebisnis', budgetMult: 1.3, tipBonus: 0.1, patience: 0.4 },
  food_critic: { name: 'Food Critic', budgetMult: 1.0, tipBonus: 0.0, patience: 0.5, ratingImpact: 3 },
  lansia: { name: 'Lansia', budgetMult: 0.9, tipBonus: 0.1, patience: 0.8 },
  anak: { name: 'Anak-anak', budgetMult: 0.8, tipBonus: 0.05, patience: 0.4 },
};

function getSeatingCapacity(furnitureList) {
  return furnitureList.filter((f) => {
    const item = FURNITURE_CATALOG[f.itemKey];
    return item && SEATING_CATEGORIES.includes(item.category);
  }).length;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickCustomerType() {
  const keys = Object.keys(CUSTOMER_TYPES);
  const key = pickRandom(keys);
  return { key, ...CUSTOMER_TYPES[key] };
}

/**
 * Pilih menu favorit pelanggan dari daftar menu yang sudah unlock, dibobot
 * berdasarkan popularitas. Pelanggan "Anak-anak" condong memilih menu tipe 'anak'.
 */
function pickFavoriteMenu(unlockedMenu, customerTypeKey) {
  if (unlockedMenu.length === 0) return null;
  let pool = unlockedMenu;
  if (customerTypeKey === 'anak') {
    const kidsMenu = unlockedMenu.filter((m) => m.type === 'anak');
    if (kidsMenu.length > 0) pool = kidsMenu;
  }
  const totalWeight = pool.reduce((sum, m) => sum + m.popularity, 0);
  let roll = Math.random() * totalWeight;
  for (const item of pool) {
    roll -= item.popularity;
    if (roll <= 0) return item;
  }
  return pool[pool.length - 1];
}

/**
 * Menentukan hasil satu pelanggan: puas & bayar penuh + mungkin tip, komplain
 * (tetap bayar tapi rating turun), atau pergi tanpa membayar (dine-and-dash)
 * kalau restoran kepenuhan/servicenya buruk.
 */
function resolveCustomer(customerType, menuItem, rating, isOvercrowded, serviceBonus = {}, eventMultiplier = 1) {
  const satisfactionChance = Math.max(
    0.1,
    Math.min(0.95, 0.55 + rating * 0.015 - (isOvercrowded ? 0.2 : 0) + (serviceBonus.satisfactionBonus || 0))
  );
  const isSatisfied = Math.random() < satisfactionChance;
  const drinkMult = menuItem.type === 'minuman' ? serviceBonus.drinkProfitMultiplier || 1 : 1;
  const basePrice = Math.round(menuItem.price * customerType.budgetMult * (0.95 + Math.random() * 0.2) * drinkMult * eventMultiplier);

  if (isSatisfied) {
    const tipRoll = Math.random() < 0.35 + customerType.tipBonus + (serviceBonus.tipChanceBonus || 0);
    const tip = tipRoll ? Math.round(basePrice * (0.05 + Math.random() * 0.15)) : 0;
    return {
      outcome: 'happy',
      paid: basePrice,
      tip,
      ratingDelta: 0.2 * (customerType.ratingImpact || 1),
    };
  }

  const staysDespiteUnhappy = Math.random() < customerType.patience;
  if (staysDespiteUnhappy) {
    return {
      outcome: 'complain',
      paid: basePrice,
      tip: 0,
      ratingDelta: -0.5 * (customerType.ratingImpact || 1),
    };
  }

  const dineAndDashChance = Math.max(0.05, 0.3 + (isOvercrowded ? 0.3 : 0) - (serviceBonus.dineAndDashReduction || 0));
  if (Math.random() < dineAndDashChance) {
    return {
      outcome: 'dine_and_dash',
      paid: 0,
      tip: 0,
      ratingDelta: -1 * (customerType.ratingImpact || 1),
    };
  }

  return {
    outcome: 'complain',
    paid: Math.round(basePrice * 0.7),
    tip: 0,
    ratingDelta: -0.5 * (customerType.ratingImpact || 1),
  };
}

/**
 * Simulasikan satu gelombang pelanggan datang, masing-masing di-resolve
 * hasilnya, lalu total dampaknya ke cash/rating dihitung sekaligus.
 */
function serveCustomerWave(unlockedMenu, capacity, rating, serviceBonus = {}, eventMultiplier = 1) {
  const demand = 1 + Math.floor(Math.random() * 6); // 1-6 calon pelanggan yang datang
  const turnedAway = Math.max(0, demand - capacity);
  const customerCount = Math.min(demand, capacity);
  const isOvercrowded = turnedAway > 0;

  const results = [];
  let totalCash = 0;
  let totalTips = 0;
  let totalRatingDelta = (isOvercrowded ? -0.2 * Math.min(turnedAway, 5) : 0) + (serviceBonus.passiveRatingBonus || 0);
  let complaints = 0;
  let dineAndDash = 0;

  for (let i = 0; i < customerCount; i++) {
    const type = pickCustomerType();
    const menuItem = pickFavoriteMenu(unlockedMenu, type.key);
    if (!menuItem) continue;
    const outcome = resolveCustomer(type, menuItem, rating, isOvercrowded, serviceBonus, eventMultiplier);

    totalCash += outcome.paid + outcome.tip;
    totalTips += outcome.tip;
    totalRatingDelta += outcome.ratingDelta;
    if (outcome.outcome === 'complain') complaints++;
    if (outcome.outcome === 'dine_and_dash') dineAndDash++;

    results.push({ type: type.name, menuName: menuItem.name, ...outcome });
  }

  return {
    results,
    customerCount: results.length,
    turnedAway,
    totalCash,
    totalTips,
    totalRatingDelta: Math.round(totalRatingDelta * 10) / 10,
    complaints,
    dineAndDash,
    isOvercrowded,
  };
}

module.exports = {
  CUSTOMER_TYPES,
  SEATING_CATEGORIES,
  getSeatingCapacity,
  serveCustomerWave,
};
