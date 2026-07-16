const buildSystem = require('../../systems/buildSystem');
const { buildPanelPayload } = require('../../utils/buildPanel');
const { errorEmbed } = require('../../utils/embeds');

module.exports = {
  match: (customId) => customId.startsWith('modal_position_place_') || customId.startsWith('modal_position_move_'),
  async execute(interaction) {
    const userId = interaction.user.id;
    const session = buildSystem.getSession(userId);
    if (!session) {
      return interaction.reply({ embeds: [errorEmbed('Sesi build sudah berakhir. Jalankan `/restoran edit` lagi.')], ephemeral: true });
    }

    const xRaw = interaction.fields.getTextInputValue('pos_x').trim();
    const yRaw = interaction.fields.getTextInputValue('pos_y').trim();
    const x = parseInt(xRaw, 10);
    const y = parseInt(yRaw, 10);

    if (Number.isNaN(x) || Number.isNaN(y)) {
      return interaction.reply({ embeds: [errorEmbed('Posisi X dan Y harus berupa angka.')], ephemeral: true });
    }

    let result;
    if (interaction.customId.startsWith('modal_position_place_')) {
      const itemKey = interaction.customId.replace('modal_position_place_', '');
      result = buildSystem.placeFurniture(session, itemKey, x, y);
    } else {
      const instanceId = interaction.customId.replace('modal_position_move_', '');
      result = buildSystem.moveFurniture(session, instanceId, x, y);
    }

    if (!result.ok) {
      return interaction.reply({ embeds: [errorEmbed(result.reason)], ephemeral: true });
    }

    const payload = buildPanelPayload(session);
    await interaction.update(payload);
  },
};
