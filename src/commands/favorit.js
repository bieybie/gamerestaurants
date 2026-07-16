const { SlashCommandBuilder } = require('discord.js');

const Restaurant = require('../database/models/Restaurant');
const { infoEmbed } = require('../utils/embeds');

async function execute(interaction) {
  const userId = interaction.user.id;
  const doc = await Restaurant.findOne({ userId });
  if (!doc || !doc.favorites || doc.favorites.length === 0) {
    return interaction.reply({
      embeds: [infoEmbed('Daftar Favorit', 'Belum ada restoran yang difavoritkan. Gunakan tombol "Favoritkan" saat `/kunjungi` restoran pemain lain.')],
      ephemeral: true,
    });
  }

  const hostDocs = await Restaurant.find({ userId: { $in: doc.favorites } });
  const lines = [];
  for (const favUserId of doc.favorites) {
    const hostDoc = hostDocs.find((d) => d.userId === favUserId);
    if (!hostDoc) {
      lines.push(`~~<@${favUserId}>~~ (restoran tidak ditemukan)`);
      continue;
    }
    const slot = hostDoc.slots.find((s) => s.slotIndex === hostDoc.activeSlot) || hostDoc.slots[0];
    lines.push(`**${slot?.name || 'Restoran'}** — <@${favUserId}> (Rating: ${slot?.rating || 0}, Likes: ${slot?.likes || 0})`);
  }

  await interaction.reply({
    embeds: [infoEmbed(`Daftar Favorit (${doc.favorites.length})`, `${lines.join('\n')}\n\nGunakan \`/kunjungi\` untuk mampir lagi.`)],
    ephemeral: true,
  });
}

module.exports = {
  data: new SlashCommandBuilder().setName('favorit').setDescription('Lihat daftar restoran yang Anda favoritkan'),
  execute,
};
