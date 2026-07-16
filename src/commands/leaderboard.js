const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder, EmbedBuilder, ComponentType } = require('discord.js');

const Restaurant = require('../database/models/Restaurant');
const config = require('../config/config');
const { EMOJIS } = require('../config/emojis');
const { errorEmbed } = require('../utils/embeds');

const CATEGORIES = {
  cash: { label: 'Cash Terbanyak', icon: 'money', getValue: (slot) => slot.cash || 0, unit: '' },
  rating: { label: 'Rating Tertinggi', icon: 'rating', getValue: (slot) => slot.rating || 0, unit: '' },
  cooking: { label: 'Cooking Score (Perfect Cook)', icon: 'perfect', getValue: (slot) => slot.cookStats?.perfectCount || 0, unit: '' },
  customer: { label: 'Pelanggan Terlayani', icon: 'customer', getValue: (slot) => slot.customerStats?.totalServed || 0, unit: '' },
  furniture: { label: 'Building & Decoration Score', icon: 'grid', getValue: (slot) => slot.furniture?.length || 0, unit: ' furniture' },
};

function selectRow() {
  const options = Object.entries(CATEGORIES).map(([key, cat]) => ({ label: cat.label, value: key }));
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder().setCustomId('leaderboard_pilih_kategori').setPlaceholder('Pilih kategori leaderboard...').addOptions(options)
  );
}

async function buildLeaderboardEmbed(categoryKey) {
  const category = CATEGORIES[categoryKey];
  const allDocs = await Restaurant.find({}, 'userId username activeSlot slots').lean();

  const entries = [];
  for (const doc of allDocs) {
    const slot = doc.slots.find((s) => s.slotIndex === doc.activeSlot) || doc.slots[0];
    if (!slot) continue;
    entries.push({
      userId: doc.userId,
      username: doc.username || 'Pemain',
      restaurantName: slot.name || 'Restoran',
      value: category.getValue(slot),
    });
  }

  entries.sort((a, b) => b.value - a.value);
  const top = entries.slice(0, 10);

  const medals = ['🥇', '🥈', '🥉'];
  const lines = top.map((e, i) => {
    const rank = medals[i] || `${i + 1}.`;
    return `${rank} **${e.restaurantName}** (${e.username}) — ${e.value.toLocaleString('id-ID')}${category.unit}`;
  });

  return new EmbedBuilder()
    .setColor(config.colors.gold)
    .setTitle(`${EMOJIS.trophy} Leaderboard: ${category.label}`)
    .setDescription(lines.length > 0 ? lines.join('\n') : 'Belum ada data untuk kategori ini.')
    .setFooter({ text: `Menampilkan top ${top.length} dari ${entries.length} restoran` });
}

async function execute(interaction) {
  await interaction.reply({
    embeds: [
      new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle(`${EMOJIS.trophy} Leaderboard`)
        .setDescription('Pilih kategori yang ingin dilihat:'),
    ],
    components: [selectRow()],
  });
  const message = await interaction.fetchReply();

  let picked;
  try {
    picked = await message.awaitMessageComponent({
      componentType: ComponentType.StringSelect,
      time: 30_000,
      filter: (i) => i.user.id === interaction.user.id && i.customId === 'leaderboard_pilih_kategori',
    });
  } catch {
    return interaction.editReply({ embeds: [errorEmbed('Waktu habis. Jalankan `/leaderboard` lagi.')], components: [] }).catch(() => {});
  }

  const embed = await buildLeaderboardEmbed(picked.values[0]);
  await picked.update({ embeds: [embed], components: [selectRow()] });
}

module.exports = {
  data: new SlashCommandBuilder().setName('leaderboard').setDescription('Lihat peringkat restoran teratas di berbagai kategori'),
  execute,
};
