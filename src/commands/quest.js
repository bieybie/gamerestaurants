const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');

const Restaurant = require('../database/models/Restaurant');
const config = require('../config/config');
const { EMOJIS } = require('../config/emojis');
const { errorEmbed } = require('../utils/embeds');
const { DAILY_QUESTS, WEEKLY_QUESTS, ACHIEVEMENTS } = require('../systems/questData');
const { ensurePeriodState, getQuestProgress, isClaimed, claimQuest } = require('../systems/questSystem');

function formatReward(reward) {
  const parts = [];
  if (reward.cash) parts.push(`${EMOJIS.money} ${reward.cash}`);
  if (reward.diamond) parts.push(`${EMOJIS.diamond} ${reward.diamond}`);
  return parts.join(' + ');
}

function formatQuestLine(quest, slot, periodType) {
  const progress = Math.min(quest.target, getQuestProgress(quest, slot, periodType));
  const claimed = isClaimed(quest, slot, periodType);
  const done = progress >= quest.target;
  const status = claimed ? `${EMOJIS.success} Diklaim` : done ? `${EMOJIS.perfect} Siap diklaim!` : `${progress}/${quest.target}`;
  return `**${quest.title}** — ${status}\n${EMOJIS.rating} Reward: ${formatReward(quest.reward)}`;
}

function buildQuestEmbed(slot) {
  return new EmbedBuilder()
    .setColor(config.colors.info)
    .setTitle(`${EMOJIS.quest} Quest & Achievement`)
    .addFields(
      { name: `${EMOJIS.timer} Daily Quest`, value: DAILY_QUESTS.map((q) => formatQuestLine(q, slot, 'daily')).join('\n\n') },
      { name: `${EMOJIS.grid} Weekly Quest`, value: WEEKLY_QUESTS.map((q) => formatQuestLine(q, slot, 'weekly')).join('\n\n') },
      { name: `${EMOJIS.trophy} Achievement`, value: ACHIEVEMENTS.map((q) => formatQuestLine(q, slot, 'achievement')).join('\n\n') }
    )
    .setFooter({ text: 'Daily reset tiap hari, Weekly reset tiap minggu. Achievement cukup sekali seumur hidup restoran.' });
}

async function execute(interaction) {
  const userId = interaction.user.id;
  const doc = await Restaurant.findOne({ userId });
  if (!doc || doc.slots.length === 0) {
    return interaction.reply({ embeds: [errorEmbed('Anda belum punya restoran. Gunakan `/restoran buat` dulu.')], ephemeral: true });
  }
  const slot = doc.slots.find((s) => s.slotIndex === doc.activeSlot) || doc.slots[0];

  ensurePeriodState(slot);
  await doc.save();

  const claimButton = new ButtonBuilder()
    .setCustomId('quest_klaim_semua')
    .setLabel('Klaim Semua yang Selesai')
    .setStyle(ButtonStyle.Success);

  await interaction.reply({
    embeds: [buildQuestEmbed(slot)],
    components: [new ActionRowBuilder().addComponents(claimButton)],
    ephemeral: true,
  });
  const message = await interaction.fetchReply();

  let clicked;
  try {
    clicked = await message.awaitMessageComponent({
      componentType: ComponentType.Button,
      time: 30_000,
      filter: (i) => i.user.id === userId && i.customId === 'quest_klaim_semua',
    });
  } catch {
    return; // biarkan embed apa adanya kalau tidak ada interaksi, tidak perlu error
  }

  const freshDoc = await Restaurant.findOne({ userId });
  const freshSlot = freshDoc.slots.find((s) => s.slotIndex === slot.slotIndex);
  ensurePeriodState(freshSlot);

  let totalCash = 0;
  let totalDiamond = 0;
  let claimedCount = 0;

  for (const quest of DAILY_QUESTS) {
    const reward = claimQuest(quest, freshSlot, 'daily');
    if (reward) {
      totalCash += reward.cash || 0;
      totalDiamond += reward.diamond || 0;
      claimedCount++;
    }
  }
  for (const quest of WEEKLY_QUESTS) {
    const reward = claimQuest(quest, freshSlot, 'weekly');
    if (reward) {
      totalCash += reward.cash || 0;
      totalDiamond += reward.diamond || 0;
      claimedCount++;
    }
  }
  for (const quest of ACHIEVEMENTS) {
    const reward = claimQuest(quest, freshSlot, 'achievement');
    if (reward) {
      totalCash += reward.cash || 0;
      totalDiamond += reward.diamond || 0;
      claimedCount++;
    }
  }

  await freshDoc.save();

  if (claimedCount === 0) {
    return clicked.update({ embeds: [buildQuestEmbed(freshSlot)], components: [] });
  }

  const summaryEmbed = buildQuestEmbed(freshSlot);
  summaryEmbed.setDescription(
    `${EMOJIS.success} Berhasil klaim **${claimedCount}** quest! Dapat ${EMOJIS.money} ${totalCash} cash${totalDiamond > 0 ? ` + ${EMOJIS.diamond} ${totalDiamond} diamond` : ''}.`
  );
  await clicked.update({ embeds: [summaryEmbed], components: [] });
}

module.exports = {
  data: new SlashCommandBuilder().setName('quest').setDescription('Lihat & klaim quest harian, mingguan, dan achievement'),
  execute,
};
