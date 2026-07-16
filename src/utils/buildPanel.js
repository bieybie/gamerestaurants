const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  AttachmentBuilder,
} = require('discord.js');
const { EMOJIS } = require('../config/emojis');
const { buildRestaurantEmbed } = require('./embeds');
const { renderRestaurantImage } = require('../systems/renderer');
const { getFurnitureByCategory, FURNITURE_CATALOG } = require('../systems/furnitureData');

function modeLabel(mode) {
  const map = {
    build: 'Build Mode AKTIF',
    delete: 'Delete Mode AKTIF',
    move: 'Move Mode AKTIF',
    rotate: 'Rotate Mode AKTIF',
  };
  return map[mode] || 'Mode: Tidak ada (pilih salah satu tombol di bawah)';
}

function buildControlRows(session) {
  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('btn_build_mode')
      .setLabel('Build')
      .setEmoji(EMOJIS.build !== `[build]` ? EMOJIS.build : '🛠️')
      .setStyle(session.mode === 'build' ? ButtonStyle.Success : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('btn_delete_mode')
      .setLabel('Delete')
      .setStyle(session.mode === 'delete' ? ButtonStyle.Danger : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('btn_move_mode')
      .setLabel('Move')
      .setStyle(session.mode === 'move' ? ButtonStyle.Primary : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('btn_rotate_mode')
      .setLabel('Rotate')
      .setStyle(session.mode === 'rotate' ? ButtonStyle.Primary : ButtonStyle.Secondary)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('btn_undo').setLabel('Undo').setStyle(ButtonStyle.Secondary).setDisabled(session.history.length === 0),
    new ButtonBuilder().setCustomId('btn_redo').setLabel('Redo').setStyle(ButtonStyle.Secondary).setDisabled(session.redoStack.length === 0),
    new ButtonBuilder().setCustomId('btn_save').setLabel('Simpan').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('btn_selesai').setLabel('Selesai').setStyle(ButtonStyle.Danger)
  );

  const rows = [row1, row2];

  if (session.mode === 'build') {
    const grouped = getFurnitureByCategory();
    const options = [];
    for (const [category, items] of Object.entries(grouped)) {
      for (const item of items) {
        options.push({
          label: `${item.name} (${item.price} cash)`,
          description: `Kategori: ${category}`,
          value: item.key,
        });
      }
    }
    const furnitureSelect = new StringSelectMenuBuilder()
      .setCustomId('select_furniture')
      .setPlaceholder('Pilih furniture untuk ditempatkan...')
      .addOptions(options.slice(0, 25));
    rows.push(new ActionRowBuilder().addComponents(furnitureSelect));
  } else if (['delete', 'move', 'rotate'].includes(session.mode)) {
    if (session.furniture.length > 0) {
      const options = session.furniture.slice(0, 25).map((f) => {
        const item = FURNITURE_CATALOG[f.itemKey];
        return {
          label: `${item ? item.name : f.itemKey} @ (${f.x},${f.y})`,
          description: `Rotasi: ${f.rotation}°`,
          value: f.id,
        };
      });
      const instanceSelect = new StringSelectMenuBuilder()
        .setCustomId('select_instance')
        .setPlaceholder('Pilih furniture yang ada di restoran...')
        .addOptions(options);
      rows.push(new ActionRowBuilder().addComponents(instanceSelect));
    }
  }

  return rows;
}

function buildPanelPayload(session) {
  const imageBuffer = renderRestaurantImage(session);
  const attachment = new AttachmentBuilder(imageBuffer, { name: 'restaurant.png' });

  const embed = buildRestaurantEmbed(session);
  embed.addFields({ name: 'Status Mode', value: modeLabel(session.mode) });

  const components = buildControlRows(session);

  return { embeds: [embed], files: [attachment], components };
}

module.exports = { buildPanelPayload };
