const { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');

const Restaurant = require('../database/models/Restaurant');
const config = require('../config/config');
const { EMOJIS } = require('../config/emojis');
const { errorEmbed } = require('../utils/embeds');
const { renderRestaurantImage } = require('../systems/renderer');

const TIP_AMOUNT = 50;

function buildVisitEmbed(hostUser, slot) {
  return new EmbedBuilder()
    .setColor(config.colors.primary)
    .setTitle(`${EMOJIS.restaurant} ${slot.name}`)
    .setDescription(`Milik **${hostUser.username}**`)
    .addFields(
      { name: `${EMOJIS.rating} Rating`, value: String(slot.rating || 0), inline: true },
      { name: `${EMOJIS.star} Likes`, value: String(slot.likes || 0), inline: true },
      { name: `${EMOJIS.chair} Furniture`, value: String(slot.furniture?.length || 0), inline: true }
    )
    .setImage('attachment://restaurant.png')
    .setFooter({ text: 'Beri like, favoritkan, atau kirim tip ke restoran ini!' });
}

async function execute(interaction) {
  const visitorId = interaction.user.id;
  const targetUser = interaction.options.getUser('user');

  if (targetUser.id === visitorId) {
    return interaction.reply({ embeds: [errorEmbed('Gunakan `/restoran edit` untuk melihat restoran Anda sendiri.')], ephemeral: true });
  }
  if (targetUser.bot) {
    return interaction.reply({ embeds: [errorEmbed('Tidak bisa mengunjungi bot.')], ephemeral: true });
  }

  const hostDoc = await Restaurant.findOne({ userId: targetUser.id });
  if (!hostDoc || hostDoc.slots.length === 0) {
    return interaction.reply({ embeds: [errorEmbed(`${targetUser.username} belum punya restoran.`)], ephemeral: true });
  }
  const slot = hostDoc.slots.find((s) => s.slotIndex === hostDoc.activeSlot) || hostDoc.slots[0];

  const imageBuffer = renderRestaurantImage(slot);
  const attachment = new AttachmentBuilder(imageBuffer, { name: 'restaurant.png' });

  const alreadyLiked = (slot.likedBy || []).includes(visitorId);
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('visit_like').setLabel(alreadyLiked ? 'Sudah Like' : 'Like').setStyle(ButtonStyle.Primary).setDisabled(alreadyLiked),
    new ButtonBuilder().setCustomId('visit_favorite').setLabel('Favoritkan').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('visit_tip').setLabel(`Beri Tip (${TIP_AMOUNT} cash)`).setStyle(ButtonStyle.Success)
  );

  await interaction.reply({ embeds: [buildVisitEmbed(targetUser, slot)], files: [attachment], components: [row] });
  const message = await interaction.fetchReply();

  const collector = message.createMessageComponentCollector({ componentType: ComponentType.Button, time: 60_000 });

  collector.on('collect', async (i) => {
    if (i.user.id !== visitorId) {
      return i.reply({ embeds: [errorEmbed('Hanya pengunjung yang memulai kunjungan ini yang bisa memakai tombol ini.')], ephemeral: true });
    }

    const freshHostDoc = await Restaurant.findOne({ userId: targetUser.id });
    const freshSlot = freshHostDoc?.slots.find((s) => s.slotIndex === slot.slotIndex);
    if (!freshSlot) {
      return i.reply({ embeds: [errorEmbed('Restoran ini sudah tidak tersedia.')], ephemeral: true });
    }

    if (i.customId === 'visit_like') {
      if ((freshSlot.likedBy || []).includes(visitorId)) {
        return i.reply({ embeds: [errorEmbed('Anda sudah pernah like restoran ini.')], ephemeral: true });
      }
      freshSlot.likedBy = [...(freshSlot.likedBy || []), visitorId];
      freshSlot.likes = (freshSlot.likes || 0) + 1;
      await freshHostDoc.save();

      const updatedRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('visit_like').setLabel('Sudah Like').setStyle(ButtonStyle.Primary).setDisabled(true),
        new ButtonBuilder().setCustomId('visit_favorite').setLabel('Favoritkan').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('visit_tip').setLabel(`Beri Tip (${TIP_AMOUNT} cash)`).setStyle(ButtonStyle.Success)
      );
      await i.update({ embeds: [buildVisitEmbed(targetUser, freshSlot)], components: [updatedRow] });
      return;
    }

    if (i.customId === 'visit_favorite') {
      const visitorDoc = await Restaurant.findOne({ userId: visitorId });
      if (!visitorDoc) {
        return i.reply({ embeds: [errorEmbed('Anda perlu punya restoran sendiri (`/restoran buat`) untuk bisa menyimpan favorit.')], ephemeral: true });
      }
      if (visitorDoc.favorites.includes(targetUser.id)) {
        return i.reply({ embeds: [errorEmbed(`${targetUser.username} sudah ada di daftar favorit Anda.`)], ephemeral: true });
      }
      visitorDoc.favorites.push(targetUser.id);
      await visitorDoc.save();
      return i.reply({ embeds: [{ color: config.colors.primary, description: `${EMOJIS.star} Ditambahkan ke favorit! Lihat lagi lewat \`/favorit\`.` }], ephemeral: true });
    }

    if (i.customId === 'visit_tip') {
      const visitorDoc = await Restaurant.findOne({ userId: visitorId });
      if (!visitorDoc || visitorDoc.slots.length === 0) {
        return i.reply({ embeds: [errorEmbed('Anda perlu punya restoran sendiri untuk bisa mengirim tip.')], ephemeral: true });
      }
      const visitorSlot = visitorDoc.slots.find((s) => s.slotIndex === visitorDoc.activeSlot) || visitorDoc.slots[0];
      if (visitorSlot.cash < TIP_AMOUNT) {
        return i.reply({ embeds: [errorEmbed(`Cash Anda tidak cukup untuk mengirim tip (butuh ${TIP_AMOUNT}).`)], ephemeral: true });
      }

      visitorSlot.cash -= TIP_AMOUNT;
      freshSlot.cash = (freshSlot.cash || 0) + TIP_AMOUNT;
      await visitorDoc.save();
      await freshHostDoc.save();

      await i.reply({
        embeds: [{ color: config.colors.primary, description: `${EMOJIS.money} Anda mengirim tip ${TIP_AMOUNT} cash ke ${targetUser.username}!` }],
        ephemeral: true,
      });
      await interaction.editReply({ embeds: [buildVisitEmbed(targetUser, freshSlot)], files: [attachment], components: [row] }).catch(() => {});
    }
  });
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kunjungi')
    .setDescription('Kunjungi restoran pemain lain')
    .addUserOption((opt) => opt.setName('user').setDescription('Pemain yang ingin dikunjungi').setRequired(true)),
  execute,
};
