/**
 * Katalog Staff MVP. Mencakup sebagian besar tipe staff di spesifikasi awal
 * (Chef, Head Chef, Waiter, Cashier, Cleaner, Security, Bartender, Manager).
 * Farmer & Delivery Staff belum diimplementasikan (menyusul kalau ada sistem
 * bahan baku / delivery).
 */

const ROLES = {
  chef: { name: 'Chef', icon: 'chef', baseSalary: 50, description: 'Meningkatkan peluang Perfect Cook di /masak' },
  head_chef: { name: 'Head Chef', icon: 'chef', baseSalary: 95, description: 'Chef senior — bonus Perfect Cook lebih besar' },
  waiter: { name: 'Waiter', icon: 'customer', baseSalary: 40, description: 'Meningkatkan kepuasan pelanggan & tip di /layani' },
  cashier: { name: 'Kasir', icon: 'cashier', baseSalary: 35, description: 'Mengurangi pelanggan kabur tanpa bayar' },
  cleaner: { name: 'Cleaner', icon: 'success', baseSalary: 30, description: 'Bonus pasif kecil ke rating restoran' },
  security: { name: 'Security', icon: 'lock', baseSalary: 45, description: 'Mengurangi kabur tanpa bayar lebih besar' },
  bartender: { name: 'Bartender', icon: 'drink', baseSalary: 38, description: 'Bonus profit untuk menu minuman' },
  manager: { name: 'Manager', icon: 'settings', baseSalary: 100, description: 'Memotong total pengeluaran gaji staff lain' },
};

const TRAITS = {
  cepat: { label: 'Cepat', skillMod: 10, salaryMult: 1.0 },
  ramah: { label: 'Ramah', skillMod: 5, salaryMult: 1.05, tipBonus: 0.08 },
  hemat: { label: 'Hemat', skillMod: 0, salaryMult: 0.8 },
  berpengalaman: { label: 'Berpengalaman', skillMod: 20, salaryMult: 1.2 },
  rajin: { label: 'Rajin', skillMod: 12, salaryMult: 1.05 },
  malas: { label: 'Malas', skillMod: -15, salaryMult: 0.85 },
  ceroboh: { label: 'Ceroboh', skillMod: -10, salaryMult: 0.9 },
  teliti: { label: 'Teliti', skillMod: 15, salaryMult: 1.1 },
};

const FIRST_NAMES = ['Budi', 'Siti', 'Andi', 'Dewi', 'Rian', 'Sri', 'Agus', 'Wati', 'Joko', 'Rina', 'Dedi', 'Lina', 'Eko', 'Tari', 'Hendra', 'Yuni'];
const LAST_NAMES = ['Saputra', 'Wijaya', 'Kusuma', 'Pratama', 'Lestari', 'Santoso', 'Utami', 'Wibowo', 'Handayani', 'Setiawan'];

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomName() {
  return `${pickRandom(FIRST_NAMES)} ${pickRandom(LAST_NAMES)}`;
}

function generateCandidate() {
  const roleKeys = Object.keys(ROLES);
  const roleKey = pickRandom(roleKeys);
  const role = ROLES[roleKey];
  const traitKeys = Object.keys(TRAITS);
  const traitKey = pickRandom(traitKeys);
  const trait = TRAITS[traitKey];

  const baseSkill = 40 + Math.floor(Math.random() * 30); // 40-69 sebelum trait
  const skill = Math.max(5, Math.min(100, baseSkill + trait.skillMod));
  const salaryPerDay = Math.max(10, Math.round(role.baseSalary * trait.salaryMult));
  const hireCost = salaryPerDay * 3;

  return {
    name: randomName(),
    roleKey,
    roleName: role.name,
    traitKey,
    traitLabel: trait.label,
    skill,
    salaryPerDay,
    hireCost,
    level: 1,
    experience: 0,
  };
}

function generateCandidates(count = 3) {
  return Array.from({ length: count }, () => generateCandidate());
}

module.exports = { ROLES, TRAITS, generateCandidate, generateCandidates };
