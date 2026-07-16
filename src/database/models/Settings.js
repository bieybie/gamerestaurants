const mongoose = require('mongoose');

const SettingsSchema = new mongoose.Schema({
  _id: { type: String, default: 'global' },
  values: { type: mongoose.Schema.Types.Mixed, default: {} },
});

const Settings = mongoose.model('Settings', SettingsSchema);

let cache = null;
let cacheLoadedAt = 0;
const CACHE_TTL_MS = 15_000; // hindari query DB di setiap pemanggilan, cukup refresh tiap 15 detik

async function loadSettingsDoc() {
  const now = Date.now();
  if (cache && now - cacheLoadedAt < CACHE_TTL_MS) return cache;
  let doc = await Settings.findById('global');
  if (!doc) doc = await Settings.create({ _id: 'global', values: {} });
  cache = doc;
  cacheLoadedAt = now;
  return doc;
}

/**
 * Ambil nilai setting dinamis (bisa diubah admin lewat /admin config set),
 * fallback ke default dari config.js kalau belum pernah diset.
 */
async function getSetting(key, fallback) {
  const doc = await loadSettingsDoc();
  const value = doc.values?.[key];
  return value === undefined || value === null ? fallback : value;
}

async function setSetting(key, value) {
  const doc = await Settings.findById('global');
  const target = doc || new Settings({ _id: 'global', values: {} });
  target.values[key] = value;
  target.markModified('values');
  await target.save();
  cache = target;
  cacheLoadedAt = Date.now();
  return value;
}

async function getAllSettings() {
  const doc = await loadSettingsDoc();
  return doc.values || {};
}

module.exports = { Settings, getSetting, setSetting, getAllSettings };
