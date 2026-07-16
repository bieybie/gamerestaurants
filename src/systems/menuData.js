/**
 * Katalog menu MVP. Spesifikasi awal minta 50 makanan + 50 minuman + 50 menu anak
 * (150 total) — untuk MVP ini disediakan subset representatif (24 item, lintas
 * beberapa masakan) yang sudah lengkap datanya (harga, cost, waktu masak, dsb).
 * Menambah item baru cukup menambah entri baru mengikuti pola yang sama, sistem
 * cooking sudah generik dan otomatis mendukungnya tanpa ubah kode inti.
 */

const MENU_CATALOG = {
  // ==== MAKANAN ====
  nasi_goreng: { name: 'Nasi Goreng', type: 'makanan', cuisine: 'Indonesia', price: 45, cost: 15, cookingTime: 4, popularity: 5, calories: 550, unlockRating: 0 },
  sate_ayam: { name: 'Sate Ayam', type: 'makanan', cuisine: 'Indonesia', price: 55, cost: 20, cookingTime: 5, popularity: 4, calories: 400, unlockRating: 0 },
  rendang: { name: 'Rendang', type: 'makanan', cuisine: 'Indonesia', price: 80, cost: 30, cookingTime: 6, popularity: 5, calories: 600, unlockRating: 10 },
  sushi_salmon: { name: 'Sushi Salmon', type: 'makanan', cuisine: 'Jepang', price: 90, cost: 35, cookingTime: 5, popularity: 5, calories: 300, unlockRating: 5 },
  ramen: { name: 'Ramen', type: 'makanan', cuisine: 'Jepang', price: 65, cost: 25, cookingTime: 5, popularity: 4, calories: 500, unlockRating: 0 },
  bibimbap: { name: 'Bibimbap', type: 'makanan', cuisine: 'Korea', price: 70, cost: 28, cookingTime: 5, popularity: 4, calories: 480, unlockRating: 5 },
  pizza_margherita: { name: 'Pizza Margherita', type: 'makanan', cuisine: 'Italia', price: 85, cost: 32, cookingTime: 6, popularity: 5, calories: 700, unlockRating: 0 },
  spaghetti_carbonara: { name: 'Spaghetti Carbonara', type: 'makanan', cuisine: 'Italia', price: 75, cost: 28, cookingTime: 5, popularity: 4, calories: 650, unlockRating: 5 },
  burger_klasik: { name: 'Burger Klasik', type: 'makanan', cuisine: 'Amerika', price: 50, cost: 18, cookingTime: 4, popularity: 5, calories: 600, unlockRating: 0 },
  steak_sirloin: { name: 'Steak Sirloin', type: 'makanan', cuisine: 'Amerika', price: 120, cost: 50, cookingTime: 7, popularity: 5, calories: 750, unlockRating: 15 },
  butter_chicken: { name: 'Butter Chicken', type: 'makanan', cuisine: 'India', price: 78, cost: 30, cookingTime: 6, popularity: 4, calories: 550, unlockRating: 10 },
  paella: { name: 'Paella', type: 'makanan', cuisine: 'Spanyol', price: 95, cost: 38, cookingTime: 7, popularity: 4, calories: 620, unlockRating: 15 },

  // ==== MINUMAN ====
  es_teh: { name: 'Es Teh Manis', type: 'minuman', cuisine: 'Indonesia', price: 12, cost: 3, cookingTime: 2, popularity: 5, calories: 90, unlockRating: 0 },
  es_jeruk: { name: 'Es Jeruk', type: 'minuman', cuisine: 'Indonesia', price: 15, cost: 5, cookingTime: 2, popularity: 4, calories: 100, unlockRating: 0 },
  matcha_latte: { name: 'Matcha Latte', type: 'minuman', cuisine: 'Jepang', price: 28, cost: 10, cookingTime: 3, popularity: 4, calories: 180, unlockRating: 5 },
  cappuccino: { name: 'Cappuccino', type: 'minuman', cuisine: 'Italia', price: 25, cost: 8, cookingTime: 3, popularity: 5, calories: 120, unlockRating: 0 },
  milkshake_coklat: { name: 'Milkshake Coklat', type: 'minuman', cuisine: 'Amerika', price: 22, cost: 7, cookingTime: 3, popularity: 5, calories: 350, unlockRating: 0 },
  bubble_tea: { name: 'Bubble Tea', type: 'minuman', cuisine: 'China', price: 24, cost: 8, cookingTime: 3, popularity: 5, calories: 300, unlockRating: 5 },
  mango_lassi: { name: 'Mango Lassi', type: 'minuman', cuisine: 'India', price: 20, cost: 6, cookingTime: 2, popularity: 4, calories: 220, unlockRating: 5 },
  sangria: { name: 'Sangria Buah', type: 'minuman', cuisine: 'Spanyol', price: 35, cost: 14, cookingTime: 3, popularity: 3, calories: 200, unlockRating: 10 },

  // ==== MENU ANAK ====
  nugget_ayam: { name: 'Nugget Ayam', type: 'anak', cuisine: 'Fast Food', price: 30, cost: 10, cookingTime: 3, popularity: 5, calories: 350, unlockRating: 0 },
  mac_and_cheese: { name: 'Mac and Cheese', type: 'anak', cuisine: 'Amerika', price: 32, cost: 11, cookingTime: 3, popularity: 5, calories: 400, unlockRating: 0 },
  onigiri_lucu: { name: 'Onigiri Karakter', type: 'anak', cuisine: 'Jepang', price: 28, cost: 9, cookingTime: 3, popularity: 4, calories: 250, unlockRating: 5 },
  es_krim_pelangi: { name: 'Es Krim Pelangi', type: 'anak', cuisine: 'Dessert', price: 25, cost: 8, cookingTime: 2, popularity: 5, calories: 300, unlockRating: 0 },
};

function getMenuGroupedByType() {
  const grouped = {};
  for (const [key, item] of Object.entries(MENU_CATALOG)) {
    if (!grouped[item.type]) grouped[item.type] = [];
    grouped[item.type].push({ key, ...item });
  }
  return grouped;
}

function getUnlockedMenu(rating) {
  return Object.entries(MENU_CATALOG)
    .filter(([, item]) => item.unlockRating <= rating)
    .map(([key, item]) => ({ key, ...item }));
}

const TYPE_LABELS = {
  makanan: 'Makanan',
  minuman: 'Minuman',
  anak: 'Menu Anak-anak',
};

module.exports = { MENU_CATALOG, getMenuGroupedByType, getUnlockedMenu, TYPE_LABELS };
