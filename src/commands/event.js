const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const config = require('../config/config');
const { EMOJIS } = require('../config/emojis');
const { EVENT_CALENDAR } = require('../systems/eventData');
const { getActiveEvent } = require('../systems/eventSystem');

function formatDate({ month, day }) {
  const months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${day} ${months[month]}`;
}

async function execute(interaction) {
  const active = getActiveEvent();

  const calendarLines = EVENT_CALENDAR.map((ev) => {
    const isActive = active?.key === ev.key;
    return `${isActive ? '🟢' : '⚪'} **${ev.name}** (${formatDate(ev.start)} - ${formatDate(ev.end)}) — +${Math.round((ev.cashBonusMultiplier - 1) * 100)}% profit`;
  });

  const embed = new EmbedBuilder()
    .setColor(active ? config.colors.gold : config.colors.info)
    .setTitle(`${EMOJIS.special} Event Musiman`)
    .setDescription(
      active
        ? `${EMOJIS.special} **${active.name}** sedang berlangsung!\n${active.description}\n\n**Kalender Event:**\n${calendarLines.join('\n')}`
        : `Tidak ada event yang sedang aktif saat ini.\n\n**Kalender Event:**\n${calendarLines.join('\n')}`
    )
    .setFooter({ text: 'Bonus profit otomatis berlaku di /masak dan /layani selama event aktif.' });

  await interaction.reply({ embeds: [embed] });
}

module.exports = {
  data: new SlashCommandBuilder().setName('event').setDescription('Lihat event musiman yang sedang aktif & kalender event'),
  execute,
};
