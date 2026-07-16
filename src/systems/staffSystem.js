const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MAX_OWED_DAYS = 14; // owed salary dihitung maksimal 14 hari biar tidak membengkak tak terbatas kalau lama tak dibayar

/**
 * Hitung total gaji yang harus dibayar untuk seluruh staff sejak terakhir gajian.
 */
function calculateOwedSalary(staffList, lastPaidAt) {
  if (!staffList || staffList.length === 0) return 0;
  const now = Date.now();
  const last = lastPaidAt ? new Date(lastPaidAt).getTime() : now;
  const daysElapsed = Math.min(MAX_OWED_DAYS, (now - last) / MS_PER_DAY);
  const totalDailySalary = staffList.reduce((sum, s) => sum + s.salaryPerDay, 0);
  return Math.round(totalDailySalary * daysElapsed);
}

/**
 * Manager memotong total pengeluaran gaji staff lain (efisiensi operasional).
 */
function applyManagerDiscount(staffList, owedAmount) {
  const managerCount = staffList.filter((s) => s.roleKey === 'manager').length;
  if (managerCount === 0) return owedAmount;
  const discount = Math.min(0.3, managerCount * 0.1); // maks -30%
  return Math.round(owedAmount * (1 - discount));
}

/**
 * Agregasi bonus staff untuk sistem Cooking (/masak): chef & head_chef menaikkan
 * kemungkinan Perfect Cook, dengan menggeser ambang batas kualitas.
 */
function getCookingBonus(staffList) {
  if (!staffList || staffList.length === 0) return { perfectThresholdBonus: 0 };
  let bonus = 0;
  for (const s of staffList) {
    if (s.roleKey === 'chef') bonus += s.skill * 0.002; // skill 100 -> +0.2 ke ambang perfect (0.35 -> 0.55)
    if (s.roleKey === 'head_chef') bonus += s.skill * 0.0035;
  }
  return { perfectThresholdBonus: Math.min(0.35, bonus) }; // cap supaya tidak selalu perfect
}

/**
 * Agregasi bonus staff untuk sistem Customer (/layani): waiter menaikkan
 * kepuasan & tip, cashier/security menekan dine-and-dash, bartender menaikkan
 * profit menu minuman, cleaner memberi bonus rating pasif kecil.
 */
function getServiceBonus(staffList) {
  const result = {
    satisfactionBonus: 0,
    tipChanceBonus: 0,
    dineAndDashReduction: 0,
    drinkProfitMultiplier: 1,
    passiveRatingBonus: 0,
  };
  if (!staffList || staffList.length === 0) return result;

  for (const s of staffList) {
    if (s.roleKey === 'waiter') {
      result.satisfactionBonus += s.skill * 0.0015;
      result.tipChanceBonus += s.skill * 0.001;
    }
    if (s.roleKey === 'cashier') result.dineAndDashReduction += s.skill * 0.002;
    if (s.roleKey === 'security') result.dineAndDashReduction += s.skill * 0.003;
    if (s.roleKey === 'bartender') result.drinkProfitMultiplier += s.skill * 0.002;
    if (s.roleKey === 'cleaner') result.passiveRatingBonus += s.skill * 0.001;
  }

  result.satisfactionBonus = Math.min(0.3, result.satisfactionBonus);
  result.tipChanceBonus = Math.min(0.3, result.tipChanceBonus);
  result.dineAndDashReduction = Math.min(0.5, result.dineAndDashReduction);
  result.drinkProfitMultiplier = Math.min(1.5, result.drinkProfitMultiplier);
  result.passiveRatingBonus = Math.min(0.5, result.passiveRatingBonus);

  return result;
}

module.exports = {
  MAX_OWED_DAYS,
  calculateOwedSalary,
  applyManagerDiscount,
  getCookingBonus,
  getServiceBonus,
};
