/**
 * Loader untuk custom emoji.
 *
 * Cara kerja:
 * 1. Jalankan `npm run upload-emojis` (lihat scripts/uploadEmojis.js) untuk
 *    upload seluruh file di /assets/icons sebagai Application Emoji milik bot Anda.
 * 2. Script tsb otomatis menulis hasil (nama -> <:nama:id>) ke data/emojis.json.
 * 3. File ini membaca data/emojis.json saat runtime. Jika sebuah emoji belum
 *    di-upload, fallback ke placeholder teks [nama] supaya bot TIDAK crash.
 */

const fs = require('fs');
const path = require('path');

const EMOJI_JSON_PATH = path.join(__dirname, '..', '..', 'data', 'emojis.json');

const REQUIRED_EMOJIS = [
  'cook', 'money', 'chair', 'table', 'customer', 'diamond', 'upgrade', 'chef',
  'restaurant', 'build', 'delete', 'move', 'rotate', 'undo', 'redo', 'save',
  'load', 'grid', 'template', 'theme', 'location', 'rename', 'star', 'cash',
  'menu', 'kitchen', 'staff', 'settings', 'success', 'error', 'info', 'lock',
  'sofa', 'booth', 'counter', 'cashier', 'stove', 'oven', 'fridge', 'plant',
  'lamp', 'sign', 'arrow_left', 'arrow_right', 'confirm', 'cancel',
  'fire', 'timer', 'plate', 'special', 'rating', 'perfect', 'combo', 'drink', 'kids',
  'trophy', 'quest',
];

function loadEmojiMap() {
  if (fs.existsSync(EMOJI_JSON_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(EMOJI_JSON_PATH, 'utf-8'));
    } catch (err) {
      console.warn('[emojis] Gagal parse data/emojis.json, memakai placeholder.', err.message);
    }
  }
  return {};
}

const emojiMap = loadEmojiMap();

const EMOJIS = {};
for (const name of REQUIRED_EMOJIS) {
  EMOJIS[name] = emojiMap[name] || `[${name}]`; // placeholder aman sebelum diupload
}

module.exports = { EMOJIS, REQUIRED_EMOJIS, EMOJI_JSON_PATH };
