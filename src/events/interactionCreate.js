const { errorEmbed } = require('../utils/embeds');
const { routeComponent } = require('../handlers/componentHandler');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    try {
      if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;
        await command.execute(interaction, client);
        return;
      }

      const handled = await routeComponent(interaction, client);
      if (!handled && interaction.isRepliable()) {
        // Tidak ada handler cocok — kemungkinan panel lama / customId tidak dikenal.
        console.warn(`[Interaction] Tidak ada handler untuk customId: ${interaction.customId}`);
      }
    } catch (err) {
      console.error('❌ [Interaction] Error tidak tertangani:', err);
      const payload = { embeds: [errorEmbed('Terjadi kesalahan tak terduga. Coba lagi.')], ephemeral: true };
      try {
        if (interaction.deferred || interaction.replied) {
          await interaction.followUp(payload);
        } else {
          await interaction.reply(payload);
        }
      } catch (_) {
        // interaction sudah expired / tidak bisa dibalas, abaikan
      }
    }
  },
};
