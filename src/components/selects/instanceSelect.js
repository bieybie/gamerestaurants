const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
const buildSystem = require('../../systems/buildSystem');
const { buildPanelPayload } = require('../../utils/buildPanel');
const { errorEmbed } = require('../../utils/embeds');

module.exports = {
  match: (customId) => customId === 'select_instance',
  async execute(interaction) {
    const userId = interaction.user.id;
    const session = buildSystem.getSession(userId);
    if (!session) {
      return interaction.reply({ embeds: [errorEmbed('Sesi build sudah berakhir. Jalankan `/restoran edit` lagi.')], ephemeral: true });
    }

    const instanceId = interaction.values[0];

    if (session.mode === 'delete') {
      const result = buildSystem.deleteFurniture(session, instanceId);
      if (!result.ok) return interaction.reply({ embeds: [errorEmbed(result.reason)], ephemeral: true });
      return interaction.update(buildPanelPayload(session));
    }

    if (session.mode === 'rotate') {
      const result = buildSystem.rotateFurniture(session, instanceId);
      if (!result.ok) return interaction.reply({ embeds: [errorEmbed(result.reason)], ephemeral: true });
      return interaction.update(buildPanelPayload(session));
    }

    if (session.mode === 'move') {
      const modal = new ModalBuilder()
        .setCustomId(`modal_position_move_${instanceId}`)
        .setTitle('Pindahkan Furniture');
      const xInput = new TextInputBuilder()
        .setCustomId('pos_x')
        .setLabel(`Posisi X baru (0 - ${session.gridWidth - 1})`)
        .setStyle(TextInputStyle.Short)
        .setRequired(true);
      const yInput = new TextInputBuilder()
        .setCustomId('pos_y')
        .setLabel(`Posisi Y baru (0 - ${session.gridHeight - 1})`)
        .setStyle(TextInputStyle.Short)
        .setRequired(true);
      modal.addComponents(
        new ActionRowBuilder().addComponents(xInput),
        new ActionRowBuilder().addComponents(yInput)
      );
      return interaction.showModal(modal);
    }

    return interaction.reply({ embeds: [errorEmbed('Mode tidak dikenali. Pilih Delete/Move/Rotate dulu.')], ephemeral: true });
  },
};
