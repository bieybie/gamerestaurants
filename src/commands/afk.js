const { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder } = require('discord.js');

const Restaurant = require('../database/models/Restaurant');
const config = require('../config/config');
const { EMOJIS } = require('../config/emojis');
const { errorEmbed, successEmbed } = require('../utils/embeds');
const { AFK_TIERS, MAX_AFK_LEVEL } = require('../systems/afkData');
const { calculatePendingIncome, collectAfkIncome } = require('../systems/afkSystem');
const { renderDashboardCard } = require('../systems/renderer');

async function handleStatus(interaction) {
  const userId = interaction.user.id;
  const doc = await Restaurant.findOne({ userId });
  if (!doc || doc.slots.length === 0) {
    return interaction.reply({ embeds: [errorEmbed('Anda belum punya restoran. Gunakan `/restoran buat` dulu.')], ephemeral: true });
  }
  const slot = doc.slots.find((s) => s.slotIndex === doc.activeSlot) || doc.slots[0];

  const info = calculatePendingIncome(slot);
  let collectedText = '';

  if (info.pending > 0) {
    const collected = collectAfkIncome(slot);
    await doc.save();
    collectedText = `\n\n${EMOJIS.money} **+${collected.toLocaleString('id-ID')} cash** dikumpulkan dari Sistem Otomatis!`;
  }

  const imageBuffer = renderDashboardCard({
    name: slot.name,
    cash: slot.cash,
    rating: slot.rating || 0,
    staffCount: slot.staff?.length || 0,
    afkTierName: info.tier?.name || null,
    ratePerMinute: info.ratePerMinute,
    pending: 0,
    theme: slot.tema,
  });
  const attachment = new AttachmentBuilder(imageBuffer, { name: 'dashboard.png' });

  const embed = new EmbedBuilder()
    .setColor(config.colors.primary)
    .setTitle(`${EMOJIS.upgrade} Sistem Otomatis (AFK)`)
    .setDescription(
      slot.afkLevel > 0
        ? `Tier aktif: **${AFK_TIERS[slot.afkLevel].name}** (Level ${slot.afkLevel}/${MAX_AFK_LEVEL})\nRate: ~${info.ratePerMinute} cash/menit\nBatas akumulasi: ${AFK_TIERS[slot.afkLevel].maxAccumHours} jam${collectedText}`
        : `Belum aktif. Beli lewat \`/afk upgrade\` supaya restoran tetap menghasilkan cash walau Anda tidak menjalankan command sama sekali.${collectedText}`
    )
    .setImage('attachment://dashboard.png');

  await interaction.reply({ embeds: [embed], files: [attachment], ephemeral: true });
}

async function handleUpgrade(interaction) {
  const userId = interaction.user.id;
  const doc = await Restaurant.findOne({ userId });
  if (!doc || doc.slots.length === 0) {
    return interaction.reply({ embeds: [errorEmbed('Anda belum punya restoran. Gunakan `/restoran buat` dulu.')], ephemeral: true });
  }
  const slot = doc.slots.find((s) => s.slotIndex === doc.activeSlot) || doc.slots[0];

  if (slot.afkLevel >= MAX_AFK_LEVEL) {
    return interaction.reply({ embeds: [errorEmbed('Sistem Otomatis Anda sudah di level maksimum.')], ephemeral: true });
  }

  const pendingBefore = collectAfkIncome(slot);

  const nextLevel = slot.afkLevel + 1;
  const tier = AFK_TIERS[nextLevel];

  if (slot.cash < tier.cost) {
    await doc.save();
    return interaction.reply({
      embeds: [
        errorEmbed(
          `Cash tidak cukup untuk upgrade ke **${tier.name}** (butuh ${tier.cost.toLocaleString('id-ID')}, cash Anda ${slot.cash.toLocaleString('id-ID')}).` +
            (pendingBefore > 0 ? `\n\n${EMOJIS.money} +${pendingBefore.toLocaleString('id-ID')} dari sesi sebelumnya sudah dikumpulkan.` : '')
        ),
      ],
      ephemeral: true,
    });
  }

  slot.cash -= tier.cost;
  slot.afkLevel = nextLevel;
  slot.lastAfkCollectAt = new Date();
  await doc.save();

  await interaction.reply({
    embeds: [
      successEmbed(
        `${EMOJIS.upgrade} Berhasil upgrade ke **${tier.name}** (Level ${nextLevel}/${MAX_AFK_LEVEL})!\nRestoran akan terus menghasilkan cash walau Anda tidak online, sampai ${tier.maxAccumHours} jam akumulasi.\nSisa cash: ${slot.cash.toLocaleString('id-ID')}`
      ),
    ],
    ephemeral: true,
  });
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('afk')
    .setDescription('Sistem Otomatis — restoran tetap menghasilkan cash walau tidak online')
    .addSubcommand((sub) => sub.setName('status').setDescription('Lihat status & kumpulkan pendapatan otomatis'))
    .addSubcommand((sub) => sub.setName('upgrade').setDescription('Beli/upgrade tier Sistem Otomatis')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'status') return handleStatus(interaction);
    if (sub === 'upgrade') return handleUpgrade(interaction);
  },
};
