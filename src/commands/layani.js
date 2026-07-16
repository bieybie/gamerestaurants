const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const Restaurant = require('../database/models/Restaurant');
const config = require('../config/config');
const { EMOJIS } = require('../config/emojis');
const { errorEmbed } = require('../utils/embeds');
const { getUnlockedMenu } = require('../systems/menuData');
const { getSeatingCapacity, serveCustomerWave } = require('../systems/customerSystem');
const { getServiceBonus } = require('../systems/staffSystem');
const { getActiveEvent } = require('../systems/eventSystem');
const { getSetting } = require('../database/models/Settings');

const OUTCOME_LABEL = {
  happy: `${EMOJIS.success}`,
  complain: `${EMOJIS.error}`,
  dine_and_dash: `${EMOJIS.cancel}`,
};

function formatCooldown(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
}

async function execute(interaction) {
  const userId = interaction.user.id;
  const doc = await Restaurant.findOne({ userId });
  if (!doc || doc.slots.length === 0) {
    return interaction.reply({ embeds: [errorEmbed('Anda belum punya restoran. Gunakan `/restoran buat` dulu.')], ephemeral: true });
  }
  const slot = doc.slots.find((s) => s.slotIndex === doc.activeSlot) || doc.slots[0];

  const cooldownMinutes = await getSetting('serveCooldownMinutes', config.economy.serveCooldownMinutes);
  const cooldownMs = cooldownMinutes * 60 * 1000;
  if (slot.lastServedAt) {
    const elapsed = Date.now() - new Date(slot.lastServedAt).getTime();
    if (elapsed < cooldownMs) {
      return interaction.reply({
        embeds: [errorEmbed(`Restoran masih capek melayani gelombang sebelumnya. Coba lagi dalam **${formatCooldown(cooldownMs - elapsed)}**.`)],
        ephemeral: true,
      });
    }
  }

  const capacity = getSeatingCapacity(slot.furniture);
  if (capacity === 0) {
    return interaction.reply({
      embeds: [errorEmbed('Restoran Anda belum punya kursi/sofa/booth untuk pelanggan duduk. Bangun dulu lewat `/restoran edit`.')],
      ephemeral: true,
    });
  }

  const unlockedMenu = getUnlockedMenu(slot.rating || 0);
  if (unlockedMenu.length === 0) {
    return interaction.reply({ embeds: [errorEmbed('Belum ada menu yang bisa dipesan pelanggan.')], ephemeral: true });
  }

  const serviceBonus = getServiceBonus(slot.staff || []);
  const activeEvent = getActiveEvent();
  const wave = serveCustomerWave(unlockedMenu, capacity, slot.rating || 0, serviceBonus, activeEvent?.cashBonusMultiplier || 1);

  slot.cash = Math.max(0, slot.cash + wave.totalCash);
  slot.rating = Math.max(0, Math.round(((slot.rating || 0) + wave.totalRatingDelta) * 10) / 10);
  slot.lastServedAt = new Date();
  if (!slot.customerStats) slot.customerStats = { totalServed: 0, totalTips: 0, totalComplaints: 0, totalDineAndDash: 0 };
  slot.customerStats.totalServed += wave.customerCount;
  slot.customerStats.totalTips += wave.totalTips;
  slot.customerStats.totalComplaints += wave.complaints;
  slot.customerStats.totalDineAndDash += wave.dineAndDash;
  await doc.save();

  const lines = wave.results.slice(0, 10).map((r) => {
    const label = OUTCOME_LABEL[r.outcome] || '';
    const amountText = r.paid > 0 ? `${r.paid}${r.tip > 0 ? ` (+${r.tip} tip)` : ''}` : 'tidak bayar';
    return `${label} **${r.type}** pesan *${r.menuName}* — ${amountText}`;
  });
  if (wave.results.length > 10) lines.push(`*...dan ${wave.results.length - 10} pelanggan lainnya*`);

  const embed = new EmbedBuilder()
    .setColor(wave.totalCash >= 0 ? config.colors.primary : config.colors.danger)
    .setTitle(`${EMOJIS.customer} Gelombang Pelanggan Selesai Dilayani`)
    .setDescription(
      [
        wave.isOvercrowded ? `${EMOJIS.error} Restoran penuh! ${wave.turnedAway} calon pelanggan pergi karena tidak kebagian kursi.` : `Kapasitas: ${capacity} kursi | ${wave.customerCount} pelanggan datang`,
        activeEvent ? `${EMOJIS.special} Event **${activeEvent.name}** aktif! (+${Math.round((activeEvent.cashBonusMultiplier - 1) * 100)}% profit)` : null,
        '',
        ...lines,
        '',
        `${EMOJIS.money} **Total Cash:** +${wave.totalCash} (termasuk ${EMOJIS.money} tip: ${wave.totalTips})`,
        `${EMOJIS.rating} **Rating:** ${wave.totalRatingDelta >= 0 ? '+' : ''}${wave.totalRatingDelta} → total ${slot.rating}`,
        wave.complaints > 0 ? `${EMOJIS.error} Komplain: ${wave.complaints}` : null,
        wave.dineAndDash > 0 ? `${EMOJIS.cancel} Kabur tanpa bayar: ${wave.dineAndDash}` : null,
        '',
        `${EMOJIS.money} **Total Cash Restoran:** ${slot.cash.toLocaleString('id-ID')}`,
      ]
        .filter((l) => l !== null)
        .join('\n')
    )
    .setFooter({ text: `Cooldown: ${cooldownMinutes} menit sebelum bisa /layani lagi` });

  await interaction.reply({ embeds: [embed] });
}

module.exports = {
  data: new SlashCommandBuilder().setName('layani').setDescription('Buka restoran untuk melayani gelombang pelanggan'),
  execute,
};
