const mongoose = require('mongoose');
const config = require('../config/config');

let isConnecting = false;

async function connectDatabase() {
  if (isConnecting) return;
  isConnecting = true;

  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 15000,
    });
    console.log('✅ [Database] Terhubung ke MongoDB Atlas.');
  } catch (err) {
    console.error('❌ [Database] Gagal konek MongoDB:', err.message);
    console.log('🔁 [Database] Mencoba lagi dalam 5 detik...');
    setTimeout(() => {
      isConnecting = false;
      connectDatabase();
    }, 5000);
    return;
  }
  isConnecting = false;
}

// Auto-reconnect kalau koneksi terputus (memastikan database "selalu online")
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  [Database] Koneksi terputus, mencoba reconnect...');
  connectDatabase();
});

mongoose.connection.on('error', (err) => {
  console.error('❌ [Database] Error koneksi:', err.message);
});

module.exports = { connectDatabase };
