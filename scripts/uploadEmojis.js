/**
 * Upload otomatis seluruh file di /assets/icons sebagai Application Emoji
 * milik bot Anda (bukan emoji server, jadi bisa dipakai di semua server bot ini).
 *
 * Jalankan: npm run generate-icons   (jika belum ada file di /assets/icons)
 *           npm run upload-emojis
 *
 * Butuh DISCORD_TOKEN & CLIENT_ID di .env. Hasil ditulis ke data/emojis.json
 * dan otomatis dipakai oleh src/config/emojis.js saat bot berikutnya dijalankan.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const ICON_DIR = path.join(__dirname, '..', 'assets', 'icons');
const OUTPUT_PATH = path.join(__dirname, '..', 'data', 'emojis.json');
const API_BASE = 'https://discord.com/api/v10';

if (!TOKEN || !CLIENT_ID) {
  console.error('❌ DISCORD_TOKEN atau CLIENT_ID belum diisi di .env');
  process.exit(1);
}

function fileToDataUri(filePath) {
  const buffer = fs.readFileSync(filePath);
  const base64 = buffer.toString('base64');
  return `data:image/png;base64,${base64}`;
}

async function listExistingEmojis() {
  const res = await fetch(`${API_BASE}/applications/${CLIENT_ID}/emojis`, {
    headers: { Authorization: `Bot ${TOKEN}` },
  });
  if (!res.ok) throw new Error(`Gagal ambil daftar emoji: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.items || [];
}

async function uploadEmoji(name, dataUri) {
  const res = await fetch(`${API_BASE}/applications/${CLIENT_ID}/emojis`, {
    method: 'POST',
    headers: {
      Authorization: `Bot ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, image: dataUri }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${text}`);
  }
  return res.json();
}

async function deleteEmoji(id) {
  await fetch(`${API_BASE}/applications/${CLIENT_ID}/emojis/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bot ${TOKEN}` },
  });
}

async function main() {
  if (!fs.existsSync(ICON_DIR)) {
    console.error('❌ Folder /assets/icons tidak ditemukan. Jalankan `npm run generate-icons` dulu.');
    process.exit(1);
  }
  const files = fs.readdirSync(ICON_DIR).filter((f) => f.endsWith('.png'));
  if (files.length === 0) {
    console.error('❌ Tidak ada file .png di /assets/icons.');
    process.exit(1);
  }

  console.log(`🔎 Mengecek emoji aplikasi yang sudah ada...`);
  const existing = await listExistingEmojis();
  const existingByName = new Map(existing.map((e) => [e.name, e]));

  const result = {};
  if (fs.existsSync(OUTPUT_PATH)) {
    Object.assign(result, JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf-8')));
  }

  for (const file of files) {
    const name = path.basename(file, '.png').replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 32);
    const filePath = path.join(ICON_DIR, file);

    try {
      if (existingByName.has(name)) {
        console.log(`♻️  Menghapus emoji lama "${name}" untuk diganti versi baru...`);
        await deleteEmoji(existingByName.get(name).id);
      }
      console.log(`⬆️  Uploading "${name}"...`);
      const dataUri = fileToDataUri(filePath);
      const uploaded = await uploadEmoji(name, dataUri);
      result[name] = `<:${uploaded.name}:${uploaded.id}>`;
      console.log(`✅ ${name} -> ${result[name]}`);
      // Hindari rate limit
      await new Promise((r) => setTimeout(r, 700));
    } catch (err) {
      console.error(`❌ Gagal upload "${name}": ${err.message}`);
    }
  }

  if (!fs.existsSync(path.dirname(OUTPUT_PATH))) fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(result, null, 2));
  console.log(`\n🎉 Selesai! ${Object.keys(result).length} emoji tersimpan di ${OUTPUT_PATH}`);
  console.log('   Restart bot Anda supaya emoji baru terpakai di seluruh embed & tombol.');
}

main().catch((err) => {
  console.error('❌ Upload gagal total:', err);
  process.exit(1);
});
