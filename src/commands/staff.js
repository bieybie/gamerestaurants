const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder, ComponentType, EmbedBuilder } = require('discord.js');

const Restaurant = require('../database/models/Restaurant');
const config = require('../config/config');
const { EMOJIS } = require('../config/emojis');
const { errorEmbed, successEmbed, infoEmbed } = require('../utils/embeds');
const { generateCandidates, ROLES } = require('../systems/staffData');
const { calculateOwedSalary, applyManagerDiscount } = require('../systems/staffSystem');
const { getSetting } = require('../database/models/Settings');

function shortId() {
  return Math.random().toString(36).slice(2, 8);
}

function selectRow(customId, placeholder, options) {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder().setCustomId(customId).setPlaceholder(placeholder).addOptions(options)
  );
}

async function handleRekrut(interaction) {
  const userId = interaction.user.id;
  const doc = await Restaurant.findOne({ userId });
  if (!doc || doc.slots.length === 0) {
    return interaction.reply({ embeds: [errorEmbed('Anda belum punya restoran. Gunakan `/restoran buat` dulu.')], ephemeral: true });
  }
  const slot = doc.slots.find((s) => s.slotIndex === doc.activeSlot) || doc.slots[0];

  const maxStaff = await getSetting('maxStaff', config.maxStaff);
  if ((slot.staff?.length || 0) >= maxStaff) {
    return interaction.reply({
      embeds: [errorEmbed(`Restoran sudah punya maksimal ${maxStaff} staff. Pecat salah satu dulu lewat \`/staff pecat\` untuk merekrut yang baru.`)],
      ephemeral: true,
    });
  }

  const candidates = generateCandidates(3);
  const options = candidates.map((c, i) => ({
    label: `${c.name} — ${c.roleName}`,
    value: String(i),
    description: `Trait: ${c.traitLabel} | Skill: ${c.skill} | Gaji: ${c.salaryPerDay}/hari | Rekrut: ${c.hireCost}`,
  }));

  await interaction.reply({
    embeds: [
      infoEmbed(
        'Kandidat Staff',
        candidates
          .map((c) => `${EMOJIS[ROLES[c.roleKey].icon] || EMOJIS.staff} **${c.name}** — ${c.roleName}\n${ROLES[c.roleKey].description}\nTrait: *${c.traitLabel}* | Skill: ${c.skill} | Gaji: ${c.salaryPerDay}/hari | Biaya rekrut: ${c.hireCost}`)
          .join('\n\n')
      ),
    ],
    components: [selectRow('staff_rekrut_pilih', 'Pilih kandidat untuk direkrut...', options)],
    ephemeral: true,
  });
  const message = await interaction.fetchReply();

  let picked;
  try {
    picked = await message.awaitMessageComponent({
      componentType: ComponentType.StringSelect,
      time: 30_000,
      filter: (i) => i.user.id === userId && i.customId === 'staff_rekrut_pilih',
    });
  } catch {
    return interaction.editReply({ embeds: [errorEmbed('Waktu habis. Jalankan `/staff rekrut` lagi.')], components: [] }).catch(() => {});
  }

  const candidate = candidates[parseInt(picked.values[0], 10)];

  const freshDoc = await Restaurant.findOne({ userId });
  const freshSlot = freshDoc.slots.find((s) => s.slotIndex === slot.slotIndex);
  if (freshSlot.cash < candidate.hireCost) {
    return picked.update({ embeds: [errorEmbed(`Cash tidak cukup untuk merekrut ${candidate.name} (butuh ${candidate.hireCost}).`)], components: [] });
  }
  if ((freshSlot.staff?.length || 0) >= maxStaff) {
    return picked.update({ embeds: [errorEmbed(`Restoran sudah punya maksimal ${maxStaff} staff.`)], components: [] });
  }

  freshSlot.cash -= candidate.hireCost;
  freshSlot.staff.push({
    id: shortId(),
    name: candidate.name,
    roleKey: candidate.roleKey,
    roleName: candidate.roleName,
    traitKey: candidate.traitKey,
    traitLabel: candidate.traitLabel,
    skill: candidate.skill,
    level: 1,
    experience: 0,
    salaryPerDay: candidate.salaryPerDay,
    hiredAt: new Date(),
  });
  if (!freshSlot.lastSalaryPaidAt) freshSlot.lastSalaryPaidAt = new Date();
  await freshDoc.save();

  await picked.update({
    embeds: [successEmbed(`${candidate.name} berhasil direkrut sebagai **${candidate.roleName}**! Sisa cash: ${freshSlot.cash.toLocaleString('id-ID')}`)],
    components: [],
  });
}

async function handleDaftar(interaction) {
  const userId = interaction.user.id;
  const doc = await Restaurant.findOne({ userId });
  if (!doc || doc.slots.length === 0) {
    return interaction.reply({ embeds: [errorEmbed('Anda belum punya restoran. Gunakan `/restoran buat` dulu.')], ephemeral: true });
  }
  const slot = doc.slots.find((s) => s.slotIndex === doc.activeSlot) || doc.slots[0];

  if (!slot.staff || slot.staff.length === 0) {
    return interaction.reply({ embeds: [infoEmbed('Daftar Staff', 'Belum ada staff yang direkrut. Gunakan `/staff rekrut`.')], ephemeral: true });
  }

  const owed = applyManagerDiscount(slot.staff, calculateOwedSalary(slot.staff, slot.lastSalaryPaidAt));

  const lines = slot.staff.map((s) => {
    const icon = EMOJIS[ROLES[s.roleKey]?.icon] || EMOJIS.staff;
    return `${icon} **${s.name}** — ${s.roleName} (Lv.${s.level})\nSkill: ${s.skill} | Trait: ${s.traitLabel} | Gaji: ${s.salaryPerDay}/hari`;
  });

  await interaction.reply({
    embeds: [
      infoEmbed(
        `Staff Restoran (${slot.staff.length}/${await getSetting('maxStaff', config.maxStaff)})`,
        `${lines.join('\n\n')}\n\n${EMOJIS.money} **Total gaji tertunggak:** ${owed.toLocaleString('id-ID')} (bayar lewat \`/staff gaji\`)`
      ),
    ],
    ephemeral: true,
  });
}

async function handleGaji(interaction) {
  const userId = interaction.user.id;
  const doc = await Restaurant.findOne({ userId });
  if (!doc || doc.slots.length === 0) {
    return interaction.reply({ embeds: [errorEmbed('Anda belum punya restoran. Gunakan `/restoran buat` dulu.')], ephemeral: true });
  }
  const slot = doc.slots.find((s) => s.slotIndex === doc.activeSlot) || doc.slots[0];

  if (!slot.staff || slot.staff.length === 0) {
    return interaction.reply({ embeds: [errorEmbed('Tidak ada staff yang perlu digaji.')], ephemeral: true });
  }

  const owed = applyManagerDiscount(slot.staff, calculateOwedSalary(slot.staff, slot.lastSalaryPaidAt));
  if (owed <= 0) {
    return interaction.reply({ embeds: [successEmbed('Tidak ada gaji tertunggak saat ini.')], ephemeral: true });
  }
  if (slot.cash < owed) {
    return interaction.reply({
      embeds: [errorEmbed(`Cash tidak cukup untuk membayar gaji staff (butuh ${owed.toLocaleString('id-ID')}, cash Anda ${slot.cash.toLocaleString('id-ID')}). Staff akan tetap bekerja tapi tunggakan terus bertambah.`)],
      ephemeral: true,
    });
  }

  slot.cash -= owed;
  slot.lastSalaryPaidAt = new Date();
  await doc.save();

  await interaction.reply({
    embeds: [successEmbed(`Gaji staff sebesar ${owed.toLocaleString('id-ID')} berhasil dibayar. Sisa cash: ${slot.cash.toLocaleString('id-ID')}`)],
    ephemeral: true,
  });
}

async function handlePecat(interaction) {
  const userId = interaction.user.id;
  const doc = await Restaurant.findOne({ userId });
  if (!doc || doc.slots.length === 0) {
    return interaction.reply({ embeds: [errorEmbed('Anda belum punya restoran. Gunakan `/restoran buat` dulu.')], ephemeral: true });
  }
  const slot = doc.slots.find((s) => s.slotIndex === doc.activeSlot) || doc.slots[0];

  if (!slot.staff || slot.staff.length === 0) {
    return interaction.reply({ embeds: [errorEmbed('Tidak ada staff untuk dipecat.')], ephemeral: true });
  }

  const options = slot.staff.map((s) => ({ label: `${s.name} — ${s.roleName}`, value: s.id, description: `Skill: ${s.skill} | Gaji: ${s.salaryPerDay}/hari` }));

  await interaction.reply({
    embeds: [infoEmbed('Pecat Staff', 'Pilih staff yang ingin dipecat (tidak ada uang kembali):')],
    components: [selectRow('staff_pecat_pilih', 'Pilih staff...', options)],
    ephemeral: true,
  });
  const message = await interaction.fetchReply();

  let picked;
  try {
    picked = await message.awaitMessageComponent({
      componentType: ComponentType.StringSelect,
      time: 30_000,
      filter: (i) => i.user.id === userId && i.customId === 'staff_pecat_pilih',
    });
  } catch {
    return interaction.editReply({ embeds: [errorEmbed('Waktu habis.')], components: [] }).catch(() => {});
  }

  const freshDoc = await Restaurant.findOne({ userId });
  const freshSlot = freshDoc.slots.find((s) => s.slotIndex === slot.slotIndex);
  const idx = freshSlot.staff.findIndex((s) => s.id === picked.values[0]);
  if (idx === -1) {
    return picked.update({ embeds: [errorEmbed('Staff tidak ditemukan (mungkin sudah dipecat).')], components: [] });
  }
  const removed = freshSlot.staff.splice(idx, 1)[0];
  await freshDoc.save();

  await picked.update({ embeds: [successEmbed(`${removed.name} (${removed.roleName}) telah dipecat.`)], components: [] });
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('staff')
    .setDescription('Kelola staff restoran Anda')
    .addSubcommand((sub) => sub.setName('rekrut').setDescription('Rekrut staff baru dari 3 kandidat acak'))
    .addSubcommand((sub) => sub.setName('daftar').setDescription('Lihat daftar staff & gaji tertunggak'))
    .addSubcommand((sub) => sub.setName('gaji').setDescription('Bayar gaji staff yang tertunggak'))
    .addSubcommand((sub) => sub.setName('pecat').setDescription('Pecat salah satu staff')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'rekrut') return handleRekrut(interaction);
    if (sub === 'daftar') return handleDaftar(interaction);
    if (sub === 'gaji') return handleGaji(interaction);
    if (sub === 'pecat') return handlePecat(interaction);
  },
};
