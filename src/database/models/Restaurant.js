const mongoose = require('mongoose');

const FurnitureSchema = new mongoose.Schema(
  {
    id: { type: String, required: true }, // instance id unik (uuid pendek)
    itemKey: { type: String, required: true }, // referensi ke furnitureData.js, mis. "meja_kayu"
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    rotation: { type: Number, default: 0 }, // 0, 90, 180, 270
    level: { type: Number, default: 1 },
  },
  { _id: false }
);

const StaffSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    roleKey: { type: String, required: true },
    roleName: { type: String, required: true },
    traitKey: { type: String, default: null },
    traitLabel: { type: String, default: null },
    skill: { type: Number, default: 50 },
    level: { type: Number, default: 1 },
    experience: { type: Number, default: 0 },
    salaryPerDay: { type: Number, default: 30 },
    hiredAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const SaveSlotSchema = new mongoose.Schema(
  {
    slotIndex: { type: Number, required: true }, // 1, 2, 3
    name: { type: String, default: 'Restoranku' },
    template: { type: String, default: null },
    jenis: { type: String, default: null },
    tema: { type: String, default: null },
    lokasi: { type: String, default: null },
    furniture: { type: [FurnitureSchema], default: [] },
    gridWidth: { type: Number, default: 10 },
    gridHeight: { type: Number, default: 8 },
    cash: { type: Number, default: 5000 },
    diamond: { type: Number, default: 10 },
    rating: { type: Number, default: 0 }, // naik dari hasil masak bagus, dipakai untuk unlock menu
    comboStreak: { type: Number, default: 0 }, // hasil masak sukses beruntun (Combo Cook)
    cookStats: {
      totalCooked: { type: Number, default: 0 },
      perfectCount: { type: Number, default: 0 },
      burnedCount: { type: Number, default: 0 },
    },
    customerStats: {
      totalServed: { type: Number, default: 0 },
      totalTips: { type: Number, default: 0 },
      totalComplaints: { type: Number, default: 0 },
      totalDineAndDash: { type: Number, default: 0 },
    },
    lastServedAt: { type: Date, default: null },
    staff: { type: [StaffSchema], default: [] },
    lastSalaryPaidAt: { type: Date, default: null },
    questState: {
      dailyDate: { type: String, default: null },
      dailySnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
      dailyClaimed: { type: [String], default: [] },
      weeklyWeekId: { type: String, default: null },
      weeklySnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
      weeklyClaimed: { type: [String], default: [] },
      achievementsClaimed: { type: [String], default: [] },
    },
    lastImageUrl: { type: String, default: null },
    afkLevel: { type: Number, default: 0 }, // 0 = belum beli, 1-3 = tier otomatisasi
    lastAfkCollectAt: { type: Date, default: null },
    likes: { type: Number, default: 0 },
    likedBy: { type: [String], default: [] },
    updatedAt: { type: Date, default: Date.now },
    backup: { type: mongoose.Schema.Types.Mixed, default: null }, // snapshot terakhir sebelum overwrite
  },
  { _id: false }
);

const RestaurantSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    username: { type: String },
    activeSlot: { type: Number, default: 1 },
    slots: { type: [SaveSlotSchema], default: [] },
    favorites: { type: [String], default: [] }, // userId restoran lain yang difavoritkan
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Restaurant', RestaurantSchema);
