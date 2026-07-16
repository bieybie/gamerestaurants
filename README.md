# 🍽️ Restaurant Tycoon 3 — Discord Edition (MVP)

Game simulasi restoran yang dimainkan sepenuhnya di Discord, terinspirasi dari Roblox
*Restaurant Tycoon 3*. Dibangun dengan **discord.js v14**, **Node.js**, dan **MongoDB**.

> **Baca dulu — soal cakupan proyek ini:**
> Spesifikasi awal yang diminta (100+ sistem: AI NPC, multiplayer real-time, staff,
> economy penuh, event musiman, dst.) adalah skala proyek studio game, bukan sesuatu
> yang bisa "selesai lengkap" dalam satu deliverable. Versi ini dikembangkan
> **bertahap** sesuai prioritas yang kita sepakati. Sejauh ini sudah tersedia:
> - ✅ Membuat restoran (template, jenis, tema, lokasi, nama)
> - ✅ Save slot (maks 3), simpan/muat, auto-persist ke database
> - ✅ Build Mode: taruh, hapus, pindah, putar furniture di grid
> - ✅ Undo / Redo
> - ✅ Gambar restoran ter-render otomatis (berubah setiap build) via Canvas
> - ✅ **Sistem Menu & Cooking**: `/masak` — pilih kategori & menu, minigame
>   "Angkat Masakan!" (Cook Animation + Food Quality: Perfect/Good/Burned),
>   Kitchen Fire (kejadian langka), Combo Cook (bonus streak), Daily Special
>   (menu spesial harian +30% profit, berbeda tiap hari), rating restoran yang
>   membuka menu baru (Unlock Requirement)
> - ✅ **Sistem Customer + Economy**: `/layani` — gelombang pelanggan datang
>   (8 tipe: Keluarga, Pasangan, VIP, Turis, Pebisnis, Food Critic, Lansia,
>   Anak-anak), kapasitas kursi dari Build Mode, pelanggan puas/komplain/kabur
>   tanpa bayar, tip, dan efek ke rating restoran — dengan cooldown antar sesi
> - ✅ **Sistem Staff**: `/staff rekrut|daftar|gaji|pecat` — 8 role (Chef, Head
>   Chef, Waiter, Kasir, Cleaner, Security, Bartender, Manager), tiap staff
>   punya skill & trait acak (positif maupun negatif) yang mempengaruhi
>   /masak & /layani secara nyata (Chef → lebih sering Perfect Cook, Waiter →
>   pelanggan lebih puas & lebih banyak tip, Security/Kasir → mengurangi kabur
>   tanpa bayar, Bartender → profit minuman naik, Manager → potong total gaji),
>   plus sistem gaji harian yang harus dibayar manual
> - ✅ **Sistem Quest & Leaderboard**: `/quest` — Daily/Weekly/Achievement quest
>   yang progress-nya otomatis mengikuti aktivitas /masak, /layani, /staff, dan
>   Build Mode (reset otomatis tiap hari/minggu, achievement permanen); `/leaderboard`
>   — peringkat global lintas pemain untuk Cash, Rating, Cooking Score, Pelanggan
>   Terlayani, dan Building/Decoration Score
> - ✅ **Sistem Otomatis (AFK Auto-Income)**: `/afk status|upgrade` — beli tier
>   otomatisasi (harga mahal & bertingkat: 5.000 / 25.000 / 80.000) supaya
>   restoran tetap menghasilkan cash walau tidak ada command yang dijalankan;
>   rate-nya tetap dipengaruhi rating, staff, dan kapasitas kursi restoran,
>   dengan tampilan dashboard bergambar (canvas) tiap dicek
> - ✅ **Panel Admin**: `/admin config get|set|reset` (ubah cooldown, max save
>   slot, max staff secara real-time tanpa redeploy) dan `/admin cash|rating|
>   reset-cooldown|info` untuk menyesuaikan data pemain tertentu — dibatasi
>   untuk Administrator server atau `OWNER_ID` di `.env`
> - ✅ **Sistem Multiplayer**: `/kunjungi` — lihat layout restoran pemain lain
>   (gambar Canvas), beri Like, Favoritkan, atau kirim Tip cash langsung ke
>   pemiliknya; `/favorit` — daftar restoran yang sudah Anda favoritkan
> - ✅ **Sistem Event Musiman**: `/event` — Tahun Baru, Valentine, Kemerdekaan
>   RI, Halloween, Natal — masing-masing otomatis memberi bonus profit di
>   `/masak` & `/layani` selama tanggalnya aktif, tanpa perlu diaktifkan manual
> - ✅ UI penuh Embed + Button + Select Menu + Modal + Custom Emoji (via script upload)
> - ✅ Command Handler, Event Handler, Component Handler modular
> - ✅ Database MongoDB Atlas (gratis, selalu online, auto-reconnect)
>
> Dengan ini seluruh kategori sistem di spesifikasi awal sudah punya
> implementasi MVP-nya masing-masing. Yang **tidak** dikerjakan sepenuhnya
> sesuai skala aslinya (dan realistis butuh tim/waktu jauh lebih besar):
> katalog menu/furniture baru hanya sebagian kecil dari 150+/40+ yang diminta,
> Co-Owner & Trade Item antar pemain, Ramadan/Imlek (butuh kalender lunar),
> serta AI NPC yang benar-benar berjalan sendiri di background (semua di sini
> berbasis command, bukan tick loop otomatis 24/7).
>
> **Soal "semua dalam bentuk canvas":** layout restoran (Build Mode) dan dashboard
> AFK sudah dirender sebagai gambar PNG lewat canvas, dan akan terus jadi pola
> default untuk fitur baru yang memang butuh visual (peta, kartu status, dsb).
> Untuk data berbentuk daftar/tabel (daftar staff, progress quest, leaderboard),
> saya sengaja tetap pakai Embed Discord biasa — mengubah semuanya jadi gambar
> justru membuat teksnya tidak bisa di-copy, tidak accessible/screen-reader
> friendly, dan lebih lambat di-generate tiap kali dipanggil. Kalau ada layar
> spesifik yang menurut Anda tetap perlu versi gambar, sebutkan saja nanti.

---

## 📁 Struktur Project

```
restaurant-tycoon-bot/
├── src/
│   ├── index.js                  # Entry point bot
│   ├── deployCommands.js         # Script daftar slash command ke Discord
│   ├── config/
│   │   ├── config.js             # Token, warna embed, konfigurasi grid
│   │   └── emojis.js             # Loader custom emoji (baca data/emojis.json)
│   ├── database/
│   │   ├── connect.js            # Koneksi MongoDB + auto-reconnect
│   │   └── models/
│   │       ├── Restaurant.js     # Schema restoran + save slot
│   │       ├── User.js           # Schema profil pemain
│   │       └── Settings.js       # Setting runtime yang bisa diubah /admin config
│   ├── handlers/
│   │   ├── commandHandler.js     # Auto-load semua slash command
│   │   ├── eventHandler.js       # Auto-load semua event Discord
│   │   └── componentHandler.js   # Auto-load button/select/modal handler
│   ├── events/
│   │   ├── ready.js
│   │   └── interactionCreate.js
│   ├── commands/
│   │   ├── restoran.js           # /restoran buat|slot|edit|selesai|hapus
│   │   ├── masak.js              # /masak — pilih & masak menu (minigame kualitas)
│   │   ├── layani.js             # /layani — layani gelombang pelanggan (customer + economy)
│   │   ├── staff.js              # /staff rekrut|daftar|gaji|pecat
│   │   ├── quest.js              # /quest — daily/weekly quest & achievement
│   │   ├── leaderboard.js        # /leaderboard — peringkat global lintas pemain
│   │   ├── afk.js                # /afk status|upgrade — sistem otomatis (AFK income)
│   │   ├── admin.js              # /admin — konfigurasi runtime & kelola data pemain
│   │   ├── kunjungi.js           # /kunjungi — kunjungi restoran pemain lain (multiplayer)
│   │   ├── favorit.js            # /favorit — daftar restoran yang difavoritkan
│   │   └── event.js              # /event — event musiman aktif & kalender
│   ├── components/
│   │   ├── buttons/buildPanelButtons.js
│   │   ├── selects/furnitureSelect.js
│   │   ├── selects/instanceSelect.js
│   │   ├── selects/slotLoadSelect.js
│   │   └── modals/positionModal.js
│   ├── systems/
│   │   ├── buildSystem.js        # Logika build mode (place/move/rotate/undo/redo)
│   │   ├── renderer.js           # Render layout restoran jadi gambar PNG
│   │   ├── furnitureData.js      # Katalog furniture
│   │   ├── menuData.js           # Katalog menu makanan/minuman/anak
│   │   ├── cookingSystem.js      # Logika masak: kualitas, kitchen fire, combo, daily special
│   │   ├── customerSystem.js     # Logika pelanggan: tipe, kapasitas kursi, kepuasan, tip
│   │   ├── staffData.js          # Katalog role & trait staff, generator kandidat
│   │   ├── staffSystem.js        # Logika gaji & agregasi bonus staff ke cooking/customer
│   │   ├── questData.js          # Katalog daily/weekly quest & achievement
│   │   ├── questSystem.js        # Logika snapshot periode, progress, & klaim quest
│   │   ├── afkData.js            # Tier harga & rate Sistem Otomatis (AFK)
│   │   ├── afkSystem.js          # Logika hitung & kumpulkan pendapatan pasif
│   │   ├── eventData.js          # Kalender event musiman & bonus profit
│   │   └── eventSystem.js        # Deteksi event aktif (termasuk rentang lintas tahun)
│   └── utils/
│       ├── embeds.js             # Embed builder terpusat
│       └── buildPanel.js         # UI panel build mode (embed+button+select+image)
├── scripts/
│   ├── generateIcons.js          # Generate ikon placeholder (starting point)
│   └── uploadEmojis.js           # Upload otomatis ikon jadi Application Emoji
├── assets/icons/                 # File PNG ikon (48+ nama, lihat emojis.js)
├── data/emojis.json              # Hasil mapping nama -> <:nama:id> (auto-generate)
├── .env.example
├── package.json
└── README.md
```

---

## 🧰 Persiapan Awal

1. Install [Node.js](https://nodejs.org) versi 18 atau lebih baru.
2. Buat aplikasi bot di [Discord Developer Portal](https://discord.com/developers/applications):
   - New Application → beri nama → tab **Bot** → klik **Reset Token**, salin tokennya.
   - Di tab **Bot**, aktifkan tidak perlu privileged intent apapun untuk versi MVP ini.
   - Di tab **OAuth2 → URL Generator**: centang `bot` dan `applications.commands`,
     centang permission `Send Messages`, `Embed Links`, `Attach Files`,
     `Use Application Commands`. Buka URL yang dihasilkan untuk invite bot ke server Anda.
   - Salin **Application ID** (CLIENT_ID) dari tab **General Information**.

---

## 1️⃣ Inisialisasi npm & Install Dependency

```bash
# masuk ke folder project
cd restaurant-tycoon-bot

# install semua dependency (package.json sudah disiapkan)
npm install
```

Dependency utama yang dipakai:
- `discord.js` — library Discord bot
- `dotenv` — baca file `.env`
- `mongoose` — koneksi & model MongoDB
- `@napi-rs/canvas` — render gambar restoran (dipilih karena pakai **prebuilt binary**,
  jadi tidak butuh kompilasi native seperti paket `canvas` biasa — ini penting supaya
  install di Railway tidak gagal karena build tools).

---

## 2️⃣ Konfigurasi Environment (.env)

```bash
cp .env.example .env
```

Isi file `.env`:

```env
DISCORD_TOKEN=token_bot_anda
CLIENT_ID=application_id_anda
GUILD_ID=id_server_untuk_testing   # opsional, kosongkan jika mau deploy global
MONGODB_URI=mongodb+srv://...
```

**Cara dapat `MONGODB_URI` gratis (MongoDB Atlas Free Tier):**
1. Daftar di https://www.mongodb.com/cloud/atlas/register
2. Buat **Cluster** baru → pilih tier **M0 Free**.
3. Database Access → buat user & password.
4. Network Access → Add IP Address → pilih **Allow Access from Anywhere** (`0.0.0.0/0`)
   supaya Railway bisa konek.
5. Connect → Drivers → salin connection string, ganti `<password>` dengan password Anda,
   tempel ke `MONGODB_URI`.

---

## 3️⃣ Menjalankan Bot Secara Lokal

```bash
# daftarkan slash command dulu (sekali saja, atau setiap kali command berubah)
npm run deploy-commands

# generate ikon placeholder + upload jadi custom emoji (sekali saja di awal)
npm run generate-icons
npm run upload-emojis

# jalankan bot
npm start
```

Kalau berhasil, di terminal akan muncul:
```
✅ [Database] Terhubung ke MongoDB Atlas.
✅ [CommandHandler] Command dimuat: /restoran
✅ [ComponentHandler] 1 button, 3 select, 1 modal handler dimuat.
✅ [EventHandler] Event dimuat: ...
🎮 [Bot] Login sebagai NamaBot#0000
```

Coba di Discord: `/restoran buat`.

> 💡 Untuk development, gunakan `npm run dev` (perlu `nodemon`, sudah ada di
> `devDependencies`) supaya bot auto-restart setiap file disimpan.

---

## 4️⃣ Membuat Repository GitHub & Push Project

```bash
git init
git add .
git commit -m "Initial commit: Restaurant Tycoon 3 Discord bot MVP"
```

Buat repo baru di https://github.com/new (jangan centang "Initialize with README").

```bash
git remote add origin https://github.com/USERNAME/restaurant-tycoon-bot.git
git branch -M main
git push -u origin main
```

> File `.env` dan `data/emojis.json` **tidak ikut ter-push** (sudah ada di `.gitignore`)
> supaya token Anda tidak bocor ke publik.

---

## 5️⃣ Deploy ke Railway

1. Buka https://railway.app → login dengan GitHub.
2. **New Project → Deploy from GitHub repo** → pilih repo `restaurant-tycoon-bot`.
3. Railway otomatis mendeteksi Node.js dan menjalankan `npm install` + `npm start`.
4. Buka tab **Variables**, tambahkan environment variable yang sama seperti `.env`:
   - `DISCORD_TOKEN`
   - `CLIENT_ID`
   - `MONGODB_URI`
   - (`GUILD_ID` opsional — kosongkan untuk deploy command global di production)
5. Buka tab **Settings → Deploy**, pastikan **Start Command** = `npm start`.

### Menghubungkan Database ke Railway
Karena kita pakai **MongoDB Atlas** (bukan database Railway), tidak perlu provisioning
tambahan di Railway — cukup pastikan `MONGODB_URI` di Variables sudah benar dan
Network Access di Atlas mengizinkan `0.0.0.0/0`. Koneksi otomatis reconnect kalau putus
(lihat `src/database/connect.js`), jadi database akan **selalu online** selama Atlas
cluster-nya aktif (free tier tidak pernah "sleep" seperti beberapa platform lain).

### Menjalankan Bot & Mengecek Log
- Tab **Deployments** → klik deployment aktif → **View Logs** untuk melihat log real-time
  (sama seperti output `npm start` di lokal).
- Kalau bot tidak online di Discord, cek log untuk pesan error paling atas.

---

## 6️⃣ Mengatasi Error Umum

| Gejala | Penyebab Umum | Solusi |
|---|---|---|
| `DISCORD_TOKEN belum diisi` | `.env`/Variables kosong | Isi `DISCORD_TOKEN` dengan benar |
| Bot online tapi `/restoran` tidak muncul | Command belum di-deploy | Jalankan `npm run deploy-commands` |
| `Missing Access` / `Missing Permissions` | Bot belum diundang dengan scope benar | Undang ulang bot pakai OAuth2 URL yang mencentang `applications.commands` |
| `MongooseServerSelectionError` | IP belum di-whitelist / URI salah | Cek Network Access Atlas & `MONGODB_URI` |
| Emoji tampil sebagai `[nama]` bukan gambar | Belum jalankan `upload-emojis` | Jalankan `npm run generate-icons && npm run upload-emojis`, lalu restart bot |
| `Unknown interaction` / interaksi gagal | User menekan tombol setelah bot restart (sesi in-memory hilang) | Jalankan `/restoran edit` lagi untuk membuka sesi baru |
| Error saat `npm install` soal `node-gyp`/compiler | Memakai paket `canvas` versi native | Project ini sudah pakai `@napi-rs/canvas` (prebuilt), pastikan `package.json` tidak diubah ke `canvas` biasa |

---

## 7️⃣ Update Bot Melalui GitHub

```bash
git add .
git commit -m "Update: deskripsi perubahan"
git push
```

Railway otomatis mendeteksi push baru ke branch `main` dan re-deploy (Continuous
Deployment aktif secara default). Pantau progresnya di tab **Deployments**.

---

## 8️⃣ Backup & Restore Database

**Backup manual (mudah, tanpa tool tambahan):**
1. MongoDB Atlas → cluster Anda → **Browse Collections**.
2. Pilih database `restotycoon3` → collection `restaurants` → **Export Collection**
   (format JSON) → simpan file ke komputer Anda secara berkala.

**Backup otomatis (opsional, level lebih lanjut):**
Atlas Free Tier (M0) tidak menyediakan backup otomatis bawaan — untuk itu perlu upgrade
ke tier M10+. Alternatif gratis: jadwalkan `mongodump` via GitHub Actions/cron job yang
menyimpan hasil dump ke storage lain.

**Restore:**
1. Atlas → Browse Collections → collection tujuan → **Insert Document** / **Import**
   file JSON hasil backup, atau gunakan `mongorestore` dari command line:
   ```bash
   mongorestore --uri="mongodb+srv://user:pass@cluster.mongodb.net" dump/
   ```

**Catatan tambahan:** Selain backup manual di Atlas, aplikasi ini juga otomatis
menyimpan **satu salinan snapshot terakhir** di field `backup` pada setiap save slot
setiap kali Anda mengakhiri sesi lewat `/restoran selesai` — berguna sebagai
pengaman ringan terhadap kesalahan build yang tidak sengaja tersimpan.

---

## 9️⃣ Migrasi ke Database Berbayar (Kalau Nanti Perlu)

Karena semua akses database melalui **Mongoose** dan model terpusat di
`src/database/models/`, migrasi cukup mudah:

1. Buat cluster baru di tier berbayar (M10+) di Atlas, atau provider lain yang
   mendukung koneksi MongoDB standar.
2. Export data dari cluster lama: `mongodump --uri="<uri_lama>"`
3. Import ke cluster baru: `mongorestore --uri="<uri_baru>" dump/`
4. Ganti `MONGODB_URI` di Railway Variables ke connection string baru.
5. Redeploy (`git commit --allow-empty -m "trigger redeploy" && git push`, atau klik
   **Redeploy** di dashboard Railway).

Tidak ada perubahan kode yang diperlukan selama tetap memakai MongoDB — cukup ganti
connection string.

---

## 🎨 Tentang Custom Emoji (Penting Dibaca)

Sesuai permintaan, seluruh ikon di bot ini memakai **custom emoji**, bukan emoji
Unicode bawaan (bukan 🍔🍕, tapi `<:nama:id>` milik bot Anda sendiri).

**Soal siapa yang "upload":** saya tidak bisa mengeksekusi upload itu dari sisi saya
langsung ke akun Anda — bukan karena malas, tapi dua batasan teknis nyata:
1. Sandbox tempat saya menjalankan kode **diblokir mengakses `discord.com`**
   (dicoba langsung: `x-deny-reason: host_not_allowed`).
2. Lebih penting lagi: saya **tidak punya dan tidak seharusnya meminta token bot
   Anda**. Token bot itu setara kredensial penuh — kalau ditempel ke chat, siapapun
   yang bisa membaca percakapan ini bisa mengambil alih bot Anda sepenuhnya. Ini
   praktik keamanan standar Discord sendiri, bukan pembatasan yang saya buat-buat.

Karena itu, upload **harus** dijalankan dari komputer/server Anda memakai token
yang sudah ada di `.env` Anda sendiri. Yang saya bisa (dan sudah) buat supaya ini
sedekat mungkin dengan "otomatis, satu langkah":

1. **Desain ikonnya sudah saya gambar sendiri** secara vektor (procedural, lewat
   kode Canvas 2D) untuk **seluruh 55 nama emoji** yang dipakai bot ini — masing-masing
   punya bentuk uniknya sendiri (uang, kursi, topi koki, api, dsb.), bukan lagi
   lingkaran polos berisi huruf, dan tentu bukan emoji Unicode bawaan.
   File-nya sudah ada jadi di `/assets/icons`, tidak perlu Anda gambar apa-apa.
2. **Satu perintah untuk upload ke akun bot Anda:**
   ```bash
   npm run upload-emojis
   ```
   Script ini otomatis membaca seluruh file di `/assets/icons`, mengunggahnya
   sebagai *Application Emoji* milik bot Anda lewat Discord API, lalu menulis hasil
   ID-nya (`<:nama:id>`) ke `data/emojis.json` — tidak ada upload manual satu-satu
   di server manapun.
3. Restart bot — seluruh embed & tombol otomatis memakai emoji baru tersebut
   (`src/config/emojis.js` membaca file itu saat startup).

**Jujur soal kualitas desain:** ikon-ikon ini digambar dari bentuk geometris
(lingkaran, garis, kurva) lewat kode — bukan hasil desain manual di aplikasi Canva
sungguhan, karena saya tidak punya akses ke Canva. Tampilannya sudah flat, modern,
dan berwarna (bukan sekadar placeholder huruf lagi), tapi kalau Anda ingin gaya yang
lebih detail/organik/branded, tinggal buka file PNG 128x128 di `/assets/icons`
(nama filenya sudah sesuai konvensi kode) di Canva, timpa ulang, lalu jalankan lagi
`npm run upload-emojis` — prosesnya tetap satu perintah yang sama.

Kalau suatu saat menambah fitur baru yang butuh emoji baru: tambahkan nama ke array
`REQUIRED_EMOJIS` di `src/config/emojis.js`, tambahkan desainnya di
`scripts/generateIcons.js` (atau taruh PNG manual dengan nama sama di
`/assets/icons`), lalu jalankan ulang `npm run generate-icons && npm run upload-emojis`.

---

## 🗺️ Roadmap & Cara Menambah Fitur

Struktur project ini sengaja dibuat modular supaya sistem-sistem besar dari
spesifikasi awal (menu & cooking, customer AI, staff, economy lanjutan, multiplayer,
quest, event musiman, leaderboard, dsb.) bisa ditambahkan bertahap:

- **Command baru** → tambah file di `src/commands/`, otomatis ter-load oleh
  `commandHandler.js`.
- **Event Discord baru** → tambah file di `src/events/`, otomatis ter-load.
- **Tombol/select/modal baru** → tambah file di `src/components/{buttons,selects,modals}/`
  dengan format `{ match(customId), execute(interaction) }`, otomatis ter-load oleh
  `componentHandler.js`.
- **Data game baru** (menu makanan, staff, dsb.) → ikuti pola `furnitureData.js`
  (objek katalog + fungsi grouping), lalu buat schema Mongoose baru di
  `src/database/models/` bila perlu persist ke database.
- **Sistem gameplay baru** (cooking, customer, economy) → buat file baru di
  `src/systems/`, mengikuti pola `buildSystem.js` (fungsi murni yang memanipulasi
  session/state, dipanggil dari command atau component handler).

---

## 📜 Daftar Command

| Command | Fungsi |
|---|---|
| `/restoran buat` | Wizard buat restoran baru (template, jenis, tema, lokasi, nama) |
| `/restoran slot` | Lihat & muat save slot yang sudah ada |
| `/restoran edit` | Buka panel Build Mode untuk restoran aktif |
| `/restoran selesai` | Simpan progress & akhiri sesi edit |
| `/restoran hapus slot:<n>` | Hapus salah satu save slot |
| `/masak` | Pilih kategori & menu, lalu mainkan minigame "Angkat Masakan!" |
| `/layani` | Buka restoran untuk melayani gelombang pelanggan (customer + economy) |
| `/staff rekrut` | Rekrut staff baru dari 3 kandidat acak |
| `/staff daftar` | Lihat daftar staff & total gaji tertunggak |
| `/staff gaji` | Bayar gaji staff yang tertunggak |
| `/staff pecat` | Pecat salah satu staff |
| `/quest` | Lihat & klaim quest harian, mingguan, dan achievement |
| `/leaderboard` | Lihat peringkat restoran teratas lintas pemain |
| `/afk status` | Lihat status & kumpulkan pendapatan Sistem Otomatis |
| `/afk upgrade` | Beli/upgrade tier Sistem Otomatis (AFK income) |
| `/admin config get\|set\|reset` | **[Admin]** Lihat/ubah/reset konfigurasi runtime bot |
| `/admin cash\|rating\|reset-cooldown\|info` | **[Admin]** Kelola data restoran pemain tertentu |
| `/kunjungi user:<@pemain>` | Kunjungi, like, favoritkan, atau beri tip ke restoran pemain lain |
| `/favorit` | Lihat daftar restoran yang Anda favoritkan |
| `/event` | Lihat event musiman yang sedang aktif & kalender lengkap |

### Cara Kerja Sistem Cooking

1. Restoran wajib punya minimal satu alat masak (Kompor/Oven/Grill/dll) di layout
   build sebelum bisa `/masak` — kalau belum ada, bot akan menolak dan mengarahkan
   ke `/restoran edit`.
2. Menu yang muncul di pilihan otomatis terbatas sesuai **rating restoran** Anda
   (`unlockRating` di `menuData.js`) — makin tinggi rating, makin banyak menu premium
   terbuka.
3. Setelah pilih menu, muncul **Cook Animation** (progress bar) selama beberapa detik,
   lalu tombol **"Angkat Masakan!"** aktif dengan waktu terbatas:
   - Ditekan cepat → **Perfect Cook** (bonus profit + rating naik banyak)
   - Ditekan agak lambat tapi masih sempat → **Good Cook** (profit normal)
   - Tidak sempat ditekan → **Burned** (rugi sebagian bahan, rating turun), dengan
     kemungkinan kecil menjadi **Kitchen Fire** (rugi lebih besar)
4. **Combo Cook**: memasak berhasil beruntun (Perfect/Good) menambah bonus cash kecil
   yang terus bertambah sampai batas maksimum; combo reset kalau gosong.
5. **Daily Special**: satu menu acak (berbeda tiap hari, sama untuk semua pemain)
   mendapat bonus profit +30% sepanjang hari itu — ditandai ⭐ di pilihan menu.
6. Hasil cash/rating langsung tersimpan ke database setiap selesai masak (tidak perlu
   `/restoran selesai` untuk cooking).

### Cara Kerja Sistem Customer + Economy

1. **Kapasitas** dihitung otomatis dari jumlah furniture kategori Kursi/Sofa/Booth
   yang sudah ditempatkan lewat Build Mode — makin banyak kursi, makin banyak
   pelanggan yang bisa dilayani sekaligus.
2. Setiap `/layani`, sejumlah acak calon pelanggan (1-6) "datang". Kalau jumlahnya
   melebihi kapasitas kursi, sisanya **pergi karena resto penuh** (rating sedikit
   turun) — jadi menambah kursi itu penting.
3. Tiap pelanggan yang kebagian kursi punya salah satu dari **8 tipe** (Keluarga,
   Pasangan, VIP, Turis, Pebisnis, Food Critic, Lansia, Anak-anak) dengan
   kecenderungan budget, tip, dan kesabaran berbeda, lalu memilih menu favorit
   dari menu yang sudah unlock (Anak-anak condong pilih menu kategori "anak").
4. Hasil tiap pelanggan dipengaruhi rating restoran saat ini:
   - **Puas** → bayar penuh + kemungkinan tip, rating naik sedikit
   - **Komplain** → tetap bayar (kadang lebih sedikit), rating turun
   - **Kabur tanpa bayar** (dine-and-dash) → tidak bayar sama sekali, rating turun
     lebih banyak — lebih sering terjadi kalau resto kepenuhan
   - **Food Critic** punya dampak rating 3x lebih besar (positif maupun negatif)
     dibanding tipe lain — perlakukan dengan hati-hati!
5. Ada **cooldown** (default 5 menit, bisa diubah di `config.economy.serveCooldownMinutes`)
   supaya tidak bisa spam `/layani` untuk farming cash tanpa henti.
6. Semua hasil (cash, tip, rating, statistik pelanggan) langsung tersimpan ke
   database setiap sesi selesai.

### Cara Kerja Sistem Staff

1. `/staff rekrut` menampilkan **3 kandidat acak** setiap kali dipanggil — tiap
   kandidat punya role (Chef, Head Chef, Waiter, Kasir, Cleaner, Security,
   Bartender, Manager), skill (5-100), trait acak (bisa positif seperti
   *Berpengalaman*/*Teliti*, atau negatif seperti *Malas*/*Ceroboh*), dan biaya
   rekrut satu kali (3x gaji harian). Maksimal **6 staff** sekaligus per restoran.
2. Staff memberi bonus **nyata** ke sistem lain, bukan sekadar dekorasi:
   - **Chef / Head Chef** → menaikkan ambang batas Perfect Cook di `/masak`
   - **Waiter** → menaikkan kepuasan pelanggan & peluang tip di `/layani`
   - **Kasir / Security** → menekan peluang pelanggan kabur tanpa bayar
   - **Bartender** → menaikkan profit khusus menu minuman
   - **Cleaner** → bonus kecil pasif ke rating tiap `/layani`
   - **Manager** → memotong total tagihan gaji staff lain (sampai -30%)
   Semua bonus dihitung dari total skill staff terkait dan di-cap supaya tidak
   ada satu staff yang membuat game jadi terlalu mudah.
3. Staff **tidak otomatis dipotong gajinya** — gaji terus menumpuk (maks 14 hari
   setara, supaya tidak membengkak tanpa batas) dan harus dibayar manual lewat
   `/staff gaji`. Kalau cash tidak cukup, staff tetap bekerja tapi tunggakan
   terus berjalan — jadi tetap perhatikan cash flow Anda.
4. `/staff pecat` memberhentikan staff tanpa pengembalian biaya rekrut.

### Cara Kerja Sistem Quest & Leaderboard

1. **Daily Quest** (reset tiap hari) dan **Weekly Quest** (reset tiap minggu)
   progress-nya dihitung otomatis dari selisih statistik sejak awal periode —
   jadi Anda tidak perlu melakukan apapun secara khusus, cukup main seperti
   biasa (`/masak`, `/layani`) dan progress akan terisi sendiri.
2. **Achievement** bersifat permanen (target absolut, misal "Cash Mencapai
   10.000") dan hanya bisa diklaim sekali seumur hidup restoran.
3. Buka `/quest` kapan saja untuk melihat progress semua quest, lalu tekan
   **"Klaim Semua yang Selesai"** untuk mengumpulkan seluruh reward cash/diamond
   yang sudah eligible sekaligus.
4. `/leaderboard` mengambil **slot aktif** tiap pemain (bukan seluruh save slot)
   dan meranking berdasarkan kategori yang dipilih: Cash, Rating, Cooking Score
   (jumlah Perfect Cook), Pelanggan Terlayani, atau Building/Decoration Score
   (jumlah furniture terpasang).

### Cara Kerja Sistem Otomatis (AFK Auto-Income)

1. Beli tier pertama lewat `/afk upgrade` (harga mulai 5.000 cash, naik ke
   25.000 lalu 80.000 untuk tier berikutnya — sengaja dibuat mahal & bertahap).
2. Begitu aktif, restoran **terus menghasilkan cash berdasarkan waktu berlalu**
   sejak terakhir dikumpulkan — tidak perlu menjalankan command apapun sama
   sekali untuk mulai menghasilkan.
3. Rate cash/menit dipengaruhi rating restoran, jumlah staff, dan kapasitas
   kursi — jadi restoran yang sudah dikembangkan lewat sistem lain akan
   mendapat pendapatan pasif lebih besar, bukan angka tetap.
4. Akumulasi dibatasi (4/8/24 jam tergantung tier) supaya tidak menumpuk tanpa
   batas kalau dibiarkan sangat lama — jadi tetap disarankan cek `/afk status`
   secara berkala.
5. `/afk status` menampilkan **dashboard bergambar** (canvas) berisi cash,
   rating, jumlah staff, dan status Sistem Otomatis, sekaligus otomatis
   mengumpulkan pendapatan yang tertunda.

### Cara Kerja Panel Admin

1. `/admin` hanya bisa dipakai oleh **Administrator server** tempat command
   dijalankan, atau akun dengan `OWNER_ID` yang cocok di `.env` (berguna kalau
   admin ingin mengatur lewat DM ke bot).
2. `/admin config get` menampilkan seluruh setting yang bisa diubah beserta
   nilai saat ini. `/admin config set key:<nama> value:<angka>` mengubahnya
   **langsung berlaku tanpa perlu restart bot** (tersimpan di database, bukan
   di file `.env`/`config.js`). `/admin config reset` mengembalikan ke default.
   Setting yang tersedia saat ini: `serveCooldownMinutes`, `maxSaveSlots`, `maxStaff`.
3. `/admin cash` dan `/admin rating` bisa **menambah** atau **mengganti total**
   (mode `add`/`set`) cash/rating restoran pemain tertentu — berguna untuk
   event, kompensasi bug, atau testing.
4. `/admin reset-cooldown` melepas cooldown `/layani` seorang pemain, dan
   `/admin info` menampilkan ringkasan lengkap restoran siapapun untuk keperluan
   moderasi/dukungan.
5. Untuk menambah setting baru yang bisa diatur admin: tambahkan entri baru ke
   `CONFIGURABLE_KEYS` di `src/commands/admin.js`, lalu di kode fitur terkait
   panggil `getSetting('namaKey', config.defaultValue)` alih-alih membaca
   `config.js` langsung.

### Cara Kerja Sistem Multiplayer

1. `/kunjungi user:<@pemain>` menampilkan layout restoran pemain lain (gambar
   Canvas yang sama seperti Build Mode) beserta rating & jumlah like — cash
   pemilik **tidak ditampilkan** ke pengunjung untuk privasi.
2. Tombol **Like** hanya bisa ditekan sekali per pengunjung per restoran
   (dicatat lewat `likedBy`), tombol **Favoritkan** menyimpan pemain tsb ke
   daftar pribadi Anda (`/favorit` untuk melihatnya lagi), dan tombol
   **Beri Tip** memindahkan cash sungguhan dari restoran Anda ke restoran yang
   dikunjungi (bukan cash gratis — perlu cash yang cukup).
3. Tombol-tombol ini aktif selama 60 detik setelah `/kunjungi` dijalankan.

### Cara Kerja Sistem Event Musiman

1. Event (Tahun Baru, Valentine, Kemerdekaan RI, Halloween, Natal) aktif
   **otomatis** berdasarkan tanggal server — tidak perlu diaktifkan manual
   oleh siapapun, termasuk admin.
2. Selama event aktif, seluruh profit dari `/masak` (kecuali kerugian akibat
   gosong/kebakaran) dan `/layani` (harga yang dibayar pelanggan) mendapat
   bonus persentase sesuai event tsb, dan otomatis disebutkan di embed hasil.
3. `/event` bisa dipakai kapan saja untuk mengecek event apa yang sedang
   berlangsung dan melihat kalender lengkap setahun.
4. Untuk menambah event baru (misal ulang tahun server Anda): tambahkan entri
   baru ke `EVENT_CALENDAR` di `src/systems/eventData.js` dengan tanggal mulai/
   selesai dan `cashBonusMultiplier` — otomatis langsung berlaku tanpa ubah
   kode lain.

Selamat membangun restoran Anda! 🍜🍕🍰
