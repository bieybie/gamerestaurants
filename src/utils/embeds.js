const { EmbedBuilder } = require('discord.js');
const config = require('../config/config');
const { EMOJIS } = require('../config/emojis');

function baseEmbed({ title, description, color = config.colors.primary }) {
  return new EmbedBuilder()
    .setColor(color)
    .setTitle(title)
    .setDescription(description || null)
    .setTimestamp()
    .setFooter({ text: 'Restaurant Tycoon 3 • Discord Edition' });
}

function buildRestaurantEmbed(session) {
  const embed = baseEmbed({
    title: `${EMOJIS.restaurant} ${session.name}`,
    description: [
      `${EMOJIS.template} **Template:** ${session.template || '-'}`,
      `${EMOJIS.menu} **Jenis:** ${session.jenis || '-'}`,
      `${EMOJIS.theme} **Tema:** ${session.tema || '-'}`,
      `${EMOJIS.location} **Lokasi:** ${session.lokasi || '-'}`,
      '',
      `${EMOJIS.money} **Cash:** ${session.cash.toLocaleString('id-ID')}`,
      `${EMOJIS.diamond} **Diamond:** ${session.diamond}`,
      `${EMOJIS.rating} **Rating:** ${session.rating || 0} ${EMOJIS.star}`,
      `${EMOJIS.grid} **Grid:** ${session.gridWidth}x${session.gridHeight}`,
      `${EMOJIS.chair} **Total Furniture:** ${session.furniture.length}`,
    ].join('\n'),
    color: config.colors.primary,
  });
  embed.setImage('attachment://restaurant.png');
  return embed;
}

function errorEmbed(message) {
  return baseEmbed({
    title: `${EMOJIS.error} Terjadi Kesalahan`,
    description: message,
    color: config.colors.danger,
  });
}

function successEmbed(message) {
  return baseEmbed({
    title: `${EMOJIS.success} Berhasil`,
    description: message,
    color: config.colors.primary,
  });
}

function infoEmbed(title, message) {
  return baseEmbed({
    title: `${EMOJIS.info} ${title}`,
    description: message,
    color: config.colors.info,
  });
}

module.exports = { baseEmbed, buildRestaurantEmbed, errorEmbed, successEmbed, infoEmbed };
