const Restaurant = require('../../database/models/Restaurant');
const buildSystem = require('../../systems/buildSystem');
const { buildPanelPayload } = require('../../utils/buildPanel');
const { errorEmbed, successEmbed } = require('../../utils/embeds');

const IDS = ['btn_build_mode', 'btn_delete_mode', 'btn_move_mode', 'btn_rotate_mode', 'btn_undo', 'btn_redo', 'btn_save', 'btn_selesai'];

async function persistSession(userId, session) {
  const doc = await Restaurant.findOne({ userId });
  if (!doc) return;
  const slot = doc.slots.find((s) => s.slotIndex === session.slotIndex);
  if (!slot) return;
  // Gabungkan delta cash dari sesi build (biaya beli furniture) dengan cash
  // terbaru di database, supaya tidak menimpa hasil /masak yang mungkin
  // berjalan paralel di sesi lain.
  const cashDelta = session.cash - session.initialCash;
  slot.name = session.name;
  slot.furniture = session.furniture;
  slot.cash = Math.max(0, slot.cash + cashDelta);
  slot.diamond = session.diamond;
  slot.gridWidth = session.gridWidth;
  slot.gridHeight = session.gridHeight;
  slot.updatedAt = new Date();
  await doc.save();
  session.cash = slot.cash;
  session.initialCash = slot.cash;
}

module.exports = {
  match: (customId) => IDS.includes(customId),
  async execute(interaction) {
    const userId = interaction.user.id;
    const session = buildSystem.getSession(userId);
    if (!session) {
      return interaction.reply({ embeds: [errorEmbed('Sesi build sudah berakhir. Jalankan `/restoran edit` lagi.')], ephemeral: true });
    }

    const { customId } = interaction;

    if (customId === 'btn_build_mode') session.mode = session.mode === 'build' ? null : 'build';
    else if (customId === 'btn_delete_mode') session.mode = session.mode === 'delete' ? null : 'delete';
    else if (customId === 'btn_move_mode') session.mode = session.mode === 'move' ? null : 'move';
    else if (customId === 'btn_rotate_mode') session.mode = session.mode === 'rotate' ? null : 'rotate';
    else if (customId === 'btn_undo') buildSystem.undo(session);
    else if (customId === 'btn_redo') buildSystem.redo(session);
    else if (customId === 'btn_save') {
      await persistSession(userId, session);
      const payload = buildPanelPayload(session);
      await interaction.update(payload);
      return interaction.followUp({ embeds: [successEmbed('Progress restoran berhasil disimpan.')], ephemeral: true });
    } else if (customId === 'btn_selesai') {
      await persistSession(userId, session);
      buildSystem.endSession(userId);
      return interaction.update({
        embeds: [successEmbed('Restoran disimpan dan sesi edit diakhiri. Sampai jumpa lagi, Chef!')],
        files: [],
        components: [],
      });
    }

    const payload = buildPanelPayload(session);
    await interaction.update(payload);
  },
};
