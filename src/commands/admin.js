const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

const Restaurant = require('../database/models/Restaurant');
const config = require('../config/config');
const { EMOJIS } = require('../config/emojis');
const { errorEmbed, successEmbed, infoEmbed } = require('../utils/embeds');
const { getSetting, setSetting, getAllSettings } = require('../database/models/Settings');

// Whitelist supaya admin tidak bisa menulis key sembarangan yang tidak dipakai kode manapun
const CONFIGURABLE_KEYS = {
  serveCooldownMinutes: { label: 'Cooldown /layani (menit)', default: config.economy.serveCooldownMinutes, type: 'number' },
  maxSaveSlots: { label: 'Maksimal save slot restoran', default: config.maxSaveSlots, type: 'number' },
  maxStaff: { label: 'Maksimal staff per restoran', default: config.maxStaff, type: 'number' },
};

function isAuthorized(interaction) {
  const isOwner = process.env.OWNER_ID && interaction.user.id === process.env.OWNER_ID;
  const isGuildAdmin = interaction.inGuild() && interaction.memberPermissions?.has(PermissionFlagsBits.Administrator);
  return Boolean(isOwner || isGuildAdmin);
}

async function handleConfigGet(interaction) {
  const lines = await Promise.all(
    Object.entries(CONFIGURABLE_KEYS).map(async ([key, meta]) => {
      const value = await getSetting(key, meta.default);
      return `**${meta.label}** (\`${key}\`): ${value}${value === meta.default ? ' *(default)*' : ' *(diubah admin)*'}`;
    })
  );
  await interaction.reply({ embeds: [infoEmbed('Konfigurasi Bot Saat Ini', lines.join('\n'))], ephemeral: true });
}

async function handleConfigSet(interaction) {
  const key = interaction.options.getString('key');
  const value = interaction.options.getNumber('value');

  const meta = CONFIGURABLE_KEYS[key];
  if (!meta) {
    return interaction.reply({
      embeds: [errorEmbed(`Key tidak dikenal. Pilihan valid: ${Object.keys(CONFIGURABLE_KEYS).join(', ')}`)],
      ephemeral: true,
    });
  }
  if (value <= 0) {
    return interaction.reply({ embeds: [errorEmbed('Value harus lebih besar dari 0.')], ephemeral: true });
  }

  await setSetting(key, value);
  await interaction.reply({ embeds: [successEmbed(`**${meta.label}** berhasil diubah ke **${value}**.`)], ephemeral: true });
}

async function handleConfigReset(interaction) {
  const key = interaction.options.getString('key');
  const meta = CONFIGURABLE_KEYS[key];
  if (!meta) {
    return interaction.reply({ embeds: [errorEmbed('Key tidak dikenal.')], ephemeral: true });
  }
  await setSetting(key, meta.default);
  await interaction.reply({ embeds: [successEmbed(`**${meta.label}** dikembalikan ke default (${meta.default}).`)], ephemeral: true });
}

async function getTargetSlot(targetUser) {
  const doc = await Restaurant.findOne({ userId: targetUser.id });
  if (!doc || doc.slots.length === 0) return { doc: null, slot: null };
  const slot = doc.slots.find((s) => s.slotIndex === doc.activeSlot) || doc.slots[0];
  return { doc, slot };
}

async function handleCash(interaction) {
  const targetUser = interaction.options.getUser('user');
  const amount = interaction.options.getInteger('amount');
  const mode = interaction.options.getString('mode') || 'add';

  const { doc, slot } = await getTargetSlot(targetUser);
  if (!doc) {
    return interaction.reply({ embeds: [errorEmbed(`${targetUser.username} belum punya restoran.`)], ephemeral: true });
  }

  slot.cash = mode === 'set' ? Math.max(0, amount) : Math.max(0, slot.cash + amount);
  await doc.save();

  await interaction.reply({
    embeds: [successEmbed(`Cash restoran ${targetUser.username} sekarang: **${slot.cash.toLocaleString('id-ID')}**`)],
    ephemeral: true,
  });
}

async function handleRating(interaction) {
  const targetUser = interaction.options.getUser('user');
  const amount = interaction.options.getNumber('amount');
  const mode = interaction.options.getString('mode') || 'add';

  const { doc, slot } = await getTargetSlot(targetUser);
  if (!doc) {
    return interaction.reply({ embeds: [errorEmbed(`${targetUser.username} belum punya restoran.`)], ephemeral: true });
  }

  slot.rating = Math.max(0, mode === 'set' ? amount : (slot.rating || 0) + amount);
  await doc.save();

  await interaction.reply({
    embeds: [successEmbed(`Rating restoran ${targetUser.username} sekarang: **${slot.rating}**`)],
    ephemeral: true,
  });
}

async function handleResetCooldown(interaction) {
  const targetUser = interaction.options.getUser('user');
  const { doc, slot } = await getTargetSlot(targetUser);
  if (!doc) {
    return interaction.reply({ embeds: [errorEmbed(`${targetUser.username} belum punya restoran.`)], ephemeral: true });
  }

  slot.lastServedAt = null;
  await doc.save();

  await interaction.reply({ embeds: [successEmbed(`Cooldown \`/layani\` milik ${targetUser.username} sudah direset.`)], ephemeral: true });
}

async function handleInfo(interaction) {
  const targetUser = interaction.options.getUser('user');
  const { doc, slot } = await getTargetSlot(targetUser);
  if (!doc) {
    return interaction.reply({ embeds: [errorEmbed(`${targetUser.username} belum punya restoran.`)], ephemeral: true });
  }

  const embed = new EmbedBuilder()
    .setColor(config.colors.info)
    .setTitle(`${EMOJIS.info} Info Restoran: ${targetUser.username}`)
    .setDescription(
      [
        `${EMOJIS.restaurant} Nama: ${slot.name}`,
        `${EMOJIS.money} Cash: ${slot.cash.toLocaleString('id-ID')}`,
        `${EMOJIS.diamond} Diamond: ${slot.diamond}`,
        `${EMOJIS.rating} Rating: ${slot.rating || 0}`,
        `${EMOJIS.staff} Staff: ${slot.staff?.length || 0}`,
        `${EMOJIS.chair} Furniture: ${slot.furniture?.length || 0}`,
        `${EMOJIS.upgrade} AFK Level: ${slot.afkLevel || 0}`,
        `Slot aktif: ${doc.activeSlot} dari ${doc.slots.length} slot`,
      ].join('\n')
    );

  await interaction.reply({ embeds: [embed], ephemeral: true });
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('admin')
    .setDescription('[Admin] Kelola konfigurasi bot & data pemain')
    .addSubcommandGroup((group) =>
      group
        .setName('config')
        .setDescription('Kelola konfigurasi runtime bot')
        .addSubcommand((sub) => sub.setName('get').setDescription('Lihat semua konfigurasi saat ini'))
        .addSubcommand((sub) =>
          sub
            .setName('set')
            .setDescription('Ubah nilai konfigurasi')
            .addStringOption((opt) =>
              opt.setName('key').setDescription('Nama setting').setRequired(true).addChoices(
                { name: 'serveCooldownMinutes', value: 'serveCooldownMinutes' },
                { name: 'maxSaveSlots', value: 'maxSaveSlots' },
                { name: 'maxStaff', value: 'maxStaff' }
              )
            )
            .addNumberOption((opt) => opt.setName('value').setDescription('Nilai baru').setRequired(true))
        )
        .addSubcommand((sub) =>
          sub
            .setName('reset')
            .setDescription('Kembalikan setting ke default')
            .addStringOption((opt) =>
              opt.setName('key').setDescription('Nama setting').setRequired(true).addChoices(
                { name: 'serveCooldownMinutes', value: 'serveCooldownMinutes' },
                { name: 'maxSaveSlots', value: 'maxSaveSlots' },
                { name: 'maxStaff', value: 'maxStaff' }
              )
            )
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('cash')
        .setDescription('Set atau tambah cash restoran pemain')
        .addUserOption((opt) => opt.setName('user').setDescription('Target pemain').setRequired(true))
        .addIntegerOption((opt) => opt.setName('amount').setDescription('Jumlah cash').setRequired(true))
        .addStringOption((opt) =>
          opt.setName('mode').setDescription('add (tambah) atau set (ganti total)').addChoices({ name: 'add', value: 'add' }, { name: 'set', value: 'set' })
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('rating')
        .setDescription('Set atau tambah rating restoran pemain')
        .addUserOption((opt) => opt.setName('user').setDescription('Target pemain').setRequired(true))
        .addNumberOption((opt) => opt.setName('amount').setDescription('Jumlah rating').setRequired(true))
        .addStringOption((opt) =>
          opt.setName('mode').setDescription('add (tambah) atau set (ganti total)').addChoices({ name: 'add', value: 'add' }, { name: 'set', value: 'set' })
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('reset-cooldown')
        .setDescription('Reset cooldown /layani milik pemain')
        .addUserOption((opt) => opt.setName('user').setDescription('Target pemain').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub
        .setName('info')
        .setDescription('Lihat info lengkap restoran pemain')
        .addUserOption((opt) => opt.setName('user').setDescription('Target pemain').setRequired(true))
    ),

  async execute(interaction) {
    if (!isAuthorized(interaction)) {
      return interaction.reply({ embeds: [errorEmbed('Command ini hanya untuk Administrator server atau owner bot.')], ephemeral: true });
    }

    const group = interaction.options.getSubcommandGroup(false);
    const sub = interaction.options.getSubcommand();

    if (group === 'config') {
      if (sub === 'get') return handleConfigGet(interaction);
      if (sub === 'set') return handleConfigSet(interaction);
      if (sub === 'reset') return handleConfigReset(interaction);
      return;
    }

    if (sub === 'cash') return handleCash(interaction);
    if (sub === 'rating') return handleRating(interaction);
    if (sub === 'reset-cooldown') return handleResetCooldown(interaction);
    if (sub === 'info') return handleInfo(interaction);
  },
};
