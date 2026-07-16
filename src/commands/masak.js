const {
  SlashCommandBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  EmbedBuilder,
} = require('discord.js');

const Restaurant = require('../database/models/Restaurant');
const config = require('../config/config');
const { EMOJIS } = require('../config/emojis');
const { errorEmbed } = require('../utils/embeds');
const { getUnlockedMenu, TYPE_LABELS, MENU_CATALOG } = require('../systems/menuData');
const { hasKitchenEquipment, getDailySpecialKey, resolveCookQuality, applyCookResult } = require('../systems/cookingSystem');
const { getCookingBonus, getServiceBonus } = require('../systems/staffSystem');
const { getActiveEvent } = require('../systems/eventSystem');

const READY_WINDOW_MS = 4000; // waktu pemain untuk menekan "Angkat Masakan!" setelah matang

function selectRow(customId, placeholder, options) {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder().setCustomId(customId).setPlaceholder(placeholder).addOptions(options)
  );
}

async function execute(interaction) {
  const userId = interaction.user.id;
  const doc = await Restaurant.findOne({ userId });
  if (!doc || doc.slots.length === 0) {
    return interaction.reply({ embeds: [errorEmbed('Anda belum punya restoran. Gunakan `/restoran buat` dulu.')], ephemeral: true });
  }
  const slot = doc.slots.find((s) => s.slotIndex === doc.activeSlot) || doc.slots[0];

  if (!hasKitchenEquipment(slot.furniture)) {
    return interaction.reply({
      embeds: [errorEmbed('Restoran Anda belum punya alat masak (Kompor/Oven/Grill/dll). Bangun dulu lewat `/restoran edit`.')],
      ephemeral: true,
    });
  }

  const unlocked = getUnlockedMenu(slot.rating || 0);
  const grouped = {};
  for (const item of unlocked) {
    if (!grouped[item.type]) grouped[item.type] = [];
    grouped[item.type].push(item);
  }

  const typeOptions = Object.keys(grouped).map((type) => ({
    label: TYPE_LABELS[type] || type,
    value: type,
    description: `${grouped[type].length} menu tersedia`,
  }));

  await interaction.reply({
    embeds: [
      new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle(`${EMOJIS.cook} Dapur Restoran`)
        .setDescription(`Rating restoran: **${slot.rating || 0}** ${EMOJIS.star}\nPilih kategori menu yang mau dimasak:`),
    ],
    components: [selectRow('masak_pilih_kategori', 'Pilih kategori menu...', typeOptions)],
    ephemeral: true,
  });
  const message = await interaction.fetchReply();

  let categoryInteraction;
  try {
    categoryInteraction = await message.awaitMessageComponent({
      componentType: ComponentType.StringSelect,
      time: 30_000,
      filter: (i) => i.user.id === userId && i.customId === 'masak_pilih_kategori',
    });
  } catch {
    return interaction.editReply({ embeds: [errorEmbed('Waktu habis. Jalankan `/masak` lagi.')], components: [] }).catch(() => {});
  }

  const type = categoryInteraction.values[0];
  const items = grouped[type];
  const dailySpecialKey = getDailySpecialKey(Object.keys(MENU_CATALOG));

  const itemOptions = items.map((item) => ({
    label: `${item.name}${item.key === dailySpecialKey ? ' ⭐ SPECIAL' : ''}`,
    value: item.key,
    description: `Harga jual: ${item.price} | Cost: ${item.cost} | ${item.cookingTime}s`,
  }));

  await categoryInteraction.update({
    embeds: [
      new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle(`${EMOJIS.menu} ${TYPE_LABELS[type]}`)
        .setDescription('Pilih menu yang ingin dimasak:'),
    ],
    components: [selectRow('masak_pilih_item', 'Pilih menu...', itemOptions)],
  });

  let itemInteraction;
  try {
    itemInteraction = await message.awaitMessageComponent({
      componentType: ComponentType.StringSelect,
      time: 30_000,
      filter: (i) => i.user.id === userId && i.customId === 'masak_pilih_item',
    });
  } catch {
    return interaction.editReply({ embeds: [errorEmbed('Waktu habis. Jalankan `/masak` lagi.')], components: [] }).catch(() => {});
  }

  const menuKey = itemInteraction.values[0];
  const menuItem = { key: menuKey, ...MENU_CATALOG[menuKey] };
  const isDailySpecial = menuKey === dailySpecialKey;

  if (slot.cash < menuItem.cost) {
    return itemInteraction.update({
      embeds: [errorEmbed(`Cash tidak cukup untuk beli bahan **${menuItem.name}** (butuh ${menuItem.cost}).`)],
      components: [],
    });
  }

  await itemInteraction.update({
    embeds: [
      new EmbedBuilder()
        .setColor(config.colors.warning)
        .setTitle(`${EMOJIS.cook} Memasak ${menuItem.name}...`)
        .setDescription(`${EMOJIS.timer} ⬜⬜⬜⬜⬜ 0%`),
    ],
    components: [],
  });

  // Cook Animation: progress bar berjalan selama cookingTime
  const totalSteps = 5;
  const stepDelay = Math.max(500, (menuItem.cookingTime * 1000) / totalSteps);
  for (let step = 1; step <= totalSteps; step++) {
    await new Promise((r) => setTimeout(r, stepDelay));
    const filled = '🟧'.repeat(step) + '⬜'.repeat(totalSteps - step);
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setColor(config.colors.warning)
          .setTitle(`${EMOJIS.cook} Memasak ${menuItem.name}...`)
          .setDescription(`${EMOJIS.timer} ${filled} ${step * 20}%`),
      ],
      components: [],
    }).catch(() => {});
  }

  const readyRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('masak_angkat')
      .setLabel('Angkat Masakan!')
      .setEmoji(EMOJIS.fire !== '[fire]' ? EMOJIS.fire : '🔥')
      .setStyle(ButtonStyle.Success)
  );

  await interaction.editReply({
    embeds: [
      new EmbedBuilder()
        .setColor(config.colors.danger)
        .setTitle(`${EMOJIS.plate} ${menuItem.name} sudah matang!`)
        .setDescription('Cepat tekan tombol sebelum gosong!'),
    ],
    components: [readyRow],
  });

  const readyTimestamp = Date.now();
  let pressedInTimeMs = null;

  try {
    const collected = await message.awaitMessageComponent({
      componentType: ComponentType.Button,
      time: READY_WINDOW_MS,
      filter: (i) => i.user.id === userId && i.customId === 'masak_angkat',
    });
    pressedInTimeMs = Date.now() - readyTimestamp;
    await collected.deferUpdate();
  } catch {
    pressedInTimeMs = null; // tidak sempat menekan tombol
  }

  const quality = resolveCookQuality(pressedInTimeMs, READY_WINDOW_MS, getCookingBonus(slot.staff || []).perfectThresholdBonus);
  const slotLike = {
    cash: slot.cash,
    rating: slot.rating || 0,
    comboStreak: slot.comboStreak || 0,
    cookStats: slot.cookStats ? slot.cookStats.toObject?.() || slot.cookStats : undefined,
  };
  const drinkMultiplier = getServiceBonus(slot.staff || []).drinkProfitMultiplier;
  const activeEvent = getActiveEvent();
  const result = applyCookResult(slotLike, menuItem, quality, isDailySpecial, drinkMultiplier, activeEvent?.cashBonusMultiplier || 1);

  slot.cash = slotLike.cash;
  slot.rating = slotLike.rating;
  slot.comboStreak = slotLike.comboStreak;
  slot.cookStats = slotLike.cookStats;
  slot.updatedAt = new Date();
  await doc.save();

  const QUALITY_TEXT = {
    perfect: `${EMOJIS.perfect} **PERFECT COOK!**`,
    good: `${EMOJIS.success} Masakan berhasil dengan baik.`,
    burned: `${EMOJIS.fire} Masakan gosong...`,
    fire: `${EMOJIS.fire} **KEBAKARAN DAPUR!** Kerugian bahan + perbaikan.`,
  };

  const resultEmbed = new EmbedBuilder()
    .setColor(result.cashDelta >= 0 ? config.colors.primary : config.colors.danger)
    .setTitle(`${menuItem.name} — Hasil Masakan`)
    .setDescription(
      [
        QUALITY_TEXT[quality],
        isDailySpecial ? `${EMOJIS.special} Menu Spesial Hari Ini! (+30% bonus)` : null,
        activeEvent ? `${EMOJIS.special} Event **${activeEvent.name}** aktif! (+${Math.round((activeEvent.cashBonusMultiplier - 1) * 100)}% profit)` : null,
        '',
        `${EMOJIS.money} **Cash:** ${result.cashDelta >= 0 ? '+' : ''}${result.cashDelta} → total ${slot.cash.toLocaleString('id-ID')}`,
        `${EMOJIS.rating} **Rating:** ${result.ratingDelta >= 0 ? '+' : ''}${result.ratingDelta} → total ${slot.rating}`,
        `${EMOJIS.combo} **Combo Streak:** ${result.comboStreak}`,
      ]
        .filter(Boolean)
        .join('\n')
    );

  await interaction.editReply({ embeds: [resultEmbed], components: [] });
}

module.exports = {
  data: new SlashCommandBuilder().setName('masak').setDescription('Masak menu di dapur restoran Anda'),
  execute,
};
