const {
  SlashCommandBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ComponentType,
} = require('discord.js');

const Restaurant = require('../database/models/Restaurant');
const config = require('../config/config');
const { errorEmbed, successEmbed, infoEmbed } = require('../utils/embeds');
const { buildPanelPayload } = require('../utils/buildPanel');
const buildSystem = require('../systems/buildSystem');
const { getSetting } = require('../database/models/Settings');

const TEMPLATES = [
  { label: 'Cafe Kecil', value: 'cafe_kecil', description: 'Ruang mungil, cocok untuk pemula' },
  { label: 'Restoran Keluarga', value: 'resto_keluarga', description: 'Ruang sedang, banyak meja' },
  { label: 'Fine Dining', value: 'fine_dining', description: 'Ruang elegan, kapasitas menengah' },
  { label: 'Food Court Stand', value: 'food_court', description: 'Ruang kecil serba cepat' },
];

const JENIS = [
  { label: 'Masakan Indonesia', value: 'indonesia' },
  { label: 'Masakan Jepang', value: 'jepang' },
  { label: 'Masakan Italia', value: 'italia' },
  { label: 'Fast Food', value: 'fast_food' },
  { label: 'Dessert & Bakery', value: 'dessert' },
];

const TEMA = [
  { label: 'Modern Minimalis', value: 'modern' },
  { label: 'Rustic Kayu', value: 'rustic' },
  { label: 'Outdoor Garden', value: 'outdoor' },
  { label: 'Klasik', value: 'default' },
];

const LOKASI = [
  { label: 'Pusat Kota', value: 'pusat_kota' },
  { label: 'Pinggir Pantai', value: 'pantai' },
  { label: 'Pegunungan', value: 'gunung' },
  { label: 'Kawasan Perumahan', value: 'perumahan' },
];

function selectRow(customId, placeholder, options) {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder().setCustomId(customId).setPlaceholder(placeholder).addOptions(options)
  );
}

async function stepSelect(interaction, message, customId, placeholder, options, userId) {
  await message.edit({ components: [selectRow(customId, placeholder, options)] });
  const collected = await message.awaitMessageComponent({
    componentType: ComponentType.StringSelect,
    time: 60_000,
    filter: (i) => i.user.id === userId && i.customId === customId,
  });
  return collected;
}

async function runCreateWizard(interaction) {
  const userId = interaction.user.id;

  const restaurantDoc = await Restaurant.findOne({ userId });
  const existingSlots = restaurantDoc?.slots?.length || 0;
  const maxSaveSlots = await getSetting('maxSaveSlots', config.maxSaveSlots);
  if (existingSlots >= maxSaveSlots) {
    return interaction.reply({
      embeds: [errorEmbed(`Slot restoran Anda sudah penuh (maks ${maxSaveSlots}). Hapus salah satu slot dulu dengan \`/restoran hapus\`.`)],
      ephemeral: true,
    });
  }

  await interaction.reply({
    embeds: [infoEmbed('Buat Restoran Baru', 'Pilih template restoran awal:')],
    components: [selectRow('wizard_template', 'Pilih template restoran...', TEMPLATES)],
    ephemeral: true,
  });
  const message = await interaction.fetchReply();

  let template, jenis, tema, lokasi;

  try {
    const s1 = await message.awaitMessageComponent({
      componentType: ComponentType.StringSelect,
      time: 60_000,
      filter: (i) => i.user.id === userId && i.customId === 'wizard_template',
    });
    template = s1.values[0];
    await s1.update({ embeds: [infoEmbed('Buat Restoran Baru', 'Pilih jenis masakan utama:')], components: [selectRow('wizard_jenis', 'Pilih jenis restoran...', JENIS)] });

    const s2 = await message.awaitMessageComponent({
      componentType: ComponentType.StringSelect,
      time: 60_000,
      filter: (i) => i.user.id === userId && i.customId === 'wizard_jenis',
    });
    jenis = s2.values[0];
    await s2.update({ embeds: [infoEmbed('Buat Restoran Baru', 'Pilih tema dekorasi:')], components: [selectRow('wizard_tema', 'Pilih tema restoran...', TEMA)] });

    const s3 = await message.awaitMessageComponent({
      componentType: ComponentType.StringSelect,
      time: 60_000,
      filter: (i) => i.user.id === userId && i.customId === 'wizard_tema',
    });
    tema = s3.values[0];
    await s3.update({ embeds: [infoEmbed('Buat Restoran Baru', 'Pilih lokasi restoran:')], components: [selectRow('wizard_lokasi', 'Pilih lokasi restoran...', LOKASI)] });

    const s4 = await message.awaitMessageComponent({
      componentType: ComponentType.StringSelect,
      time: 60_000,
      filter: (i) => i.user.id === userId && i.customId === 'wizard_lokasi',
    });
    lokasi = s4.values[0];

    const modal = new ModalBuilder().setCustomId('wizard_nama_modal').setTitle('Nama Restoran');
    const nameInput = new TextInputBuilder()
      .setCustomId('nama_restoran')
      .setLabel('Masukkan nama restoran Anda')
      .setStyle(TextInputStyle.Short)
      .setMaxLength(32)
      .setRequired(true);
    modal.addComponents(new ActionRowBuilder().addComponents(nameInput));
    await s4.showModal(modal);

    const modalSubmit = await s4.awaitModalSubmit({
      time: 60_000,
      filter: (i) => i.user.id === userId && i.customId === 'wizard_nama_modal',
    });
    const nama = modalSubmit.fields.getTextInputValue('nama_restoran').trim() || 'Restoranku';

    // Simpan slot baru ke database
    let doc = restaurantDoc;
    if (!doc) {
      doc = new Restaurant({ userId, username: interaction.user.username, slots: [] });
    }
    const nextSlotIndex = (doc.slots.reduce((max, s) => Math.max(max, s.slotIndex), 0) || 0) + 1;

    const newSlot = {
      slotIndex: nextSlotIndex,
      name: nama,
      template,
      jenis,
      tema,
      lokasi,
      furniture: [],
      gridWidth: config.build.gridWidth,
      gridHeight: config.build.gridHeight,
      cash: 5000,
      diamond: 10,
      updatedAt: new Date(),
    };
    doc.slots.push(newSlot);
    doc.activeSlot = nextSlotIndex;
    await doc.save();

    const session = buildSystem.startSession(userId, newSlot);
    const payload = buildPanelPayload(session);
    await modalSubmit.reply({
      embeds: [successEmbed(`Restoran **${nama}** berhasil dibuat di slot ${nextSlotIndex}!`)],
      ephemeral: true,
    });
    await interaction.followUp({ ...payload, ephemeral: true });
  } catch (err) {
    if (err?.code === 'InteractionCollectorError' || /time/i.test(err?.message || '')) {
      await interaction.editReply({ embeds: [errorEmbed('Waktu habis. Jalankan `/restoran buat` lagi.')], components: [] }).catch(() => {});
    } else {
      console.error('[restoran buat]', err);
      await interaction.followUp({ embeds: [errorEmbed('Terjadi kesalahan saat membuat restoran.')], ephemeral: true }).catch(() => {});
    }
  }
}

async function handleSlotList(interaction) {
  const userId = interaction.user.id;
  const doc = await Restaurant.findOne({ userId });
  if (!doc || doc.slots.length === 0) {
    return interaction.reply({
      embeds: [errorEmbed('Anda belum punya restoran. Gunakan `/restoran buat` dulu.')],
      ephemeral: true,
    });
  }

  const lines = doc.slots
    .sort((a, b) => a.slotIndex - b.slotIndex)
    .map((s) => `**Slot ${s.slotIndex}** — ${s.name} (${s.furniture.length} furniture, cash: ${s.cash})`)
    .join('\n');

  const options = doc.slots.map((s) => ({
    label: `Slot ${s.slotIndex}: ${s.name}`,
    value: String(s.slotIndex),
  }));

  await interaction.reply({
    embeds: [infoEmbed('Daftar Save Slot', lines)],
    components: [selectRow('select_load_slot', 'Pilih slot untuk dimuat/edit...', options)],
    ephemeral: true,
  });
}

async function handleEdit(interaction) {
  const userId = interaction.user.id;
  let session = buildSystem.getSession(userId);

  if (!session) {
    const doc = await Restaurant.findOne({ userId });
    if (!doc || doc.slots.length === 0) {
      return interaction.reply({ embeds: [errorEmbed('Anda belum punya restoran. Gunakan `/restoran buat` dulu.')], ephemeral: true });
    }
    const slot = doc.slots.find((s) => s.slotIndex === doc.activeSlot) || doc.slots[0];
    session = buildSystem.startSession(userId, slot);
  }

  const payload = buildPanelPayload(session);
  await interaction.reply({ ...payload, ephemeral: true });
}

async function handleSelesai(interaction) {
  const userId = interaction.user.id;
  const session = buildSystem.getSession(userId);
  if (!session) {
    return interaction.reply({ embeds: [errorEmbed('Tidak ada sesi edit yang aktif.')], ephemeral: true });
  }

  const doc = await Restaurant.findOne({ userId });
  const slot = doc.slots.find((s) => s.slotIndex === session.slotIndex);
  if (slot) {
    slot.backup = slot.toObject();
    const cashDelta = session.cash - session.initialCash;
    slot.name = session.name;
    slot.furniture = session.furniture;
    slot.cash = Math.max(0, slot.cash + cashDelta);
    slot.diamond = session.diamond;
    slot.gridWidth = session.gridWidth;
    slot.gridHeight = session.gridHeight;
    slot.updatedAt = new Date();
    await doc.save();
  }
  buildSystem.endSession(userId);

  await interaction.reply({ embeds: [successEmbed('Restoran disimpan dan sesi edit diakhiri. Sampai jumpa lagi, Chef!')], ephemeral: true });
}

async function handleHapus(interaction) {
  const userId = interaction.user.id;
  const slotIndex = interaction.options.getInteger('slot');
  const doc = await Restaurant.findOne({ userId });
  if (!doc) {
    return interaction.reply({ embeds: [errorEmbed('Anda belum punya restoran.')], ephemeral: true });
  }
  const idx = doc.slots.findIndex((s) => s.slotIndex === slotIndex);
  if (idx === -1) {
    return interaction.reply({ embeds: [errorEmbed(`Slot ${slotIndex} tidak ditemukan.`)], ephemeral: true });
  }
  const removed = doc.slots.splice(idx, 1)[0];
  await doc.save();
  buildSystem.endSession(userId);
  await interaction.reply({ embeds: [successEmbed(`Slot ${slotIndex} (${removed.name}) berhasil dihapus.`)], ephemeral: true });
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('restoran')
    .setDescription('Kelola restoran Restaurant Tycoon 3 Anda')
    .addSubcommand((sub) => sub.setName('buat').setDescription('Buat restoran baru'))
    .addSubcommand((sub) => sub.setName('slot').setDescription('Lihat & muat save slot restoran Anda'))
    .addSubcommand((sub) => sub.setName('edit').setDescription('Buka panel build mode untuk restoran aktif'))
    .addSubcommand((sub) => sub.setName('selesai').setDescription('Simpan & akhiri sesi edit restoran'))
    .addSubcommand((sub) =>
      sub
        .setName('hapus')
        .setDescription('Hapus salah satu save slot')
        .addIntegerOption((opt) => opt.setName('slot').setDescription('Nomor slot yang ingin dihapus').setRequired(true))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'buat') return runCreateWizard(interaction);
    if (sub === 'slot') return handleSlotList(interaction);
    if (sub === 'edit') return handleEdit(interaction);
    if (sub === 'selesai') return handleSelesai(interaction);
    if (sub === 'hapus') return handleHapus(interaction);
  },
};
