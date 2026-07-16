const Restaurant = require('../../database/models/Restaurant');
const buildSystem = require('../../systems/buildSystem');
const { buildPanelPayload } = require('../../utils/buildPanel');
const { errorEmbed } = require('../../utils/embeds');

module.exports = {
  match: (customId) => customId === 'select_load_slot',
  async execute(interaction) {
    const userId = interaction.user.id;
    const slotIndex = parseInt(interaction.values[0], 10);

    const doc = await Restaurant.findOne({ userId });
    const slot = doc?.slots.find((s) => s.slotIndex === slotIndex);
    if (!slot) {
      return interaction.reply({ embeds: [errorEmbed('Slot tidak ditemukan.')], ephemeral: true });
    }

    doc.activeSlot = slotIndex;
    await doc.save();

    const session = buildSystem.startSession(userId, slot);
    const payload = buildPanelPayload(session);
    await interaction.update(payload);
  },
};
