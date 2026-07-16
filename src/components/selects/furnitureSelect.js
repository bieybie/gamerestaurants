const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
const buildSystem = require('../../systems/buildSystem');
const { errorEmbed } = require('../../utils/embeds');

module.exports = {
  match: (customId) => customId === 'select_furniture',
  async execute(interaction) {
    const userId = interaction.user.id;
    const session = buildSystem.getSession(userId);
    if (!session) {
      return interaction.reply({ embeds: [errorEmbed('Sesi build sudah berakhir. Jalankan `/restoran edit` lagi.')], ephemeral: true });
    }

    const itemKey = interaction.values[0];

    const modal = new ModalBuilder()
      .setCustomId(`modal_position_place_${itemKey}`)
      .setTitle('Posisi Furniture');

    const xInput = new TextInputBuilder()
      .setCustomId('pos_x')
      .setLabel(`Posisi X (0 - ${session.gridWidth - 1})`)
      .setStyle(TextInputStyle.Short)
      .setRequired(true);
    const yInput = new TextInputBuilder()
      .setCustomId('pos_y')
      .setLabel(`Posisi Y (0 - ${session.gridHeight - 1})`)
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    modal.addComponents(
      new ActionRowBuilder().addComponents(xInput),
      new ActionRowBuilder().addComponents(yInput)
    );

    await interaction.showModal(modal);
  },
};
