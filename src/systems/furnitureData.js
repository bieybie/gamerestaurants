/**
 * Katalog furniture MVP. Untuk versi penuh (sesuai spek awal: 40+ kategori),
 * tinggal tambahkan entri baru mengikuti pola yang sama — sistem build sudah
 * generik dan otomatis mendukung kategori/skin/level baru tanpa perlu ubah kode inti.
 */
const FURNITURE_CATALOG = {
  meja_kayu: {
    name: 'Meja Kayu',
    category: 'Meja',
    price: 200,
    color: '#8B5E3C',
    width: 1,
    height: 1,
    icon: 'table',
  },
  kursi_kayu: {
    name: 'Kursi Kayu',
    category: 'Kursi',
    price: 100,
    color: '#A9744F',
    width: 1,
    height: 1,
    icon: 'chair',
  },
  sofa_merah: {
    name: 'Sofa Merah',
    category: 'Sofa',
    price: 450,
    color: '#C0392B',
    width: 2,
    height: 1,
    icon: 'sofa',
  },
  booth_biru: {
    name: 'Booth Biru',
    category: 'Booth',
    price: 500,
    color: '#2980B9',
    width: 2,
    height: 1,
    icon: 'booth',
  },
  counter_kasir: {
    name: 'Meja Kasir',
    category: 'Kasir',
    price: 600,
    color: '#7F8C8D',
    width: 2,
    height: 1,
    icon: 'cashier',
  },
  kompor_gas: {
    name: 'Kompor Gas',
    category: 'Kompor',
    price: 350,
    color: '#95A5A6',
    width: 1,
    height: 1,
    icon: 'stove',
  },
  oven_modern: {
    name: 'Oven Modern',
    category: 'Oven',
    price: 700,
    color: '#34495E',
    width: 1,
    height: 1,
    icon: 'oven',
  },
  kulkas: {
    name: 'Kulkas',
    category: 'Freezer',
    price: 400,
    color: '#5DADE2',
    width: 1,
    height: 2,
    icon: 'fridge',
  },
  tanaman_hias: {
    name: 'Tanaman Hias',
    category: 'Tanaman',
    price: 80,
    color: '#27AE60',
    width: 1,
    height: 1,
    icon: 'plant',
  },
  lampu_gantung: {
    name: 'Lampu Gantung',
    category: 'Lampu',
    price: 150,
    color: '#F1C40F',
    width: 1,
    height: 1,
    icon: 'lamp',
  },
  sign_board: {
    name: 'Papan Nama',
    category: 'Sign Board',
    price: 250,
    color: '#E67E22',
    width: 2,
    height: 1,
    icon: 'sign',
  },
};

function getFurnitureByCategory() {
  const grouped = {};
  for (const [key, item] of Object.entries(FURNITURE_CATALOG)) {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category].push({ key, ...item });
  }
  return grouped;
}

module.exports = { FURNITURE_CATALOG, getFurnitureByCategory };
