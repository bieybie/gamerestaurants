require('dotenv').config();

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID, // opsional, untuk deploy command cepat ke 1 server saat development
  mongoUri: process.env.MONGODB_URI,

  // Warna embed profesional (dipakai konsisten di seluruh game)
  colors: {
    primary: 0x2ECC71, // hijau resto
    warning: 0xF39C12,
    danger: 0xE74C3C,
    info: 0x3498DB,
    gold: 0xF1C40F,
    dark: 0x2C3E50,
  },

  // Konfigurasi grid build mode
  build: {
    gridWidth: 10,
    gridHeight: 8,
    maxUndoHistory: 20,
  },

  maxSaveSlots: 3,
  maxStaff: 6,

  economy: {
    serveCooldownMinutes: 5, // jeda antar /layani supaya tidak spam farming cash
  },
};
