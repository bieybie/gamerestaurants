const config = require('../config/config');
const { FURNITURE_CATALOG } = require('./furnitureData');

/**
 * Session builder disimpan in-memory (Map) selama pemain sedang mode Build.
 * Setelah pemain menekan Save, baru ditulis permanen ke MongoDB.
 * Ini menghindari terlalu banyak write ke database untuk setiap klik kecil.
 */
const sessions = new Map(); // key: userId -> session object

function shortId() {
  return Math.random().toString(36).slice(2, 8);
}

function startSession(userId, slot) {
  const session = {
    userId,
    slotIndex: slot.slotIndex,
    name: slot.name,
    template: slot.template,
    jenis: slot.jenis,
    tema: slot.tema,
    lokasi: slot.lokasi,
    gridWidth: slot.gridWidth || config.build.gridWidth,
    gridHeight: slot.gridHeight || config.build.gridHeight,
    furniture: JSON.parse(JSON.stringify(slot.furniture || [])),
    cash: slot.cash,
    initialCash: slot.cash, // dipakai untuk hitung delta cash saat persist (supaya tidak menimpa hasil /masak yang berjalan paralel)
    diamond: slot.diamond,
    rating: slot.rating || 0,
    comboStreak: slot.comboStreak || 0,
    cookStats: slot.cookStats ? JSON.parse(JSON.stringify(slot.cookStats)) : { totalCooked: 0, perfectCount: 0, burnedCount: 0 },
    mode: null, // 'build' | 'delete' | 'move' | 'rotate'
    selectedItemKey: null,
    selectedInstanceId: null,
    clipboard: null,
    history: [],
    redoStack: [],
  };
  sessions.set(userId, session);
  return session;
}

function getSession(userId) {
  return sessions.get(userId) || null;
}

function endSession(userId) {
  sessions.delete(userId);
}

function pushHistory(session) {
  session.history.push(JSON.stringify(session.furniture));
  if (session.history.length > config.build.maxUndoHistory) session.history.shift();
  session.redoStack = []; // aksi baru menghapus redo stack
}

function undo(session) {
  if (session.history.length === 0) return false;
  session.redoStack.push(JSON.stringify(session.furniture));
  const prev = session.history.pop();
  session.furniture = JSON.parse(prev);
  return true;
}

function redo(session) {
  if (session.redoStack.length === 0) return false;
  session.history.push(JSON.stringify(session.furniture));
  const next = session.redoStack.pop();
  session.furniture = JSON.parse(next);
  return true;
}

function isOccupied(session, x, y, excludeInstanceId = null) {
  return session.furniture.some(
    (f) => f.x === x && f.y === y && f.id !== excludeInstanceId
  );
}

function placeFurniture(session, itemKey, x, y) {
  const item = FURNITURE_CATALOG[itemKey];
  if (!item) return { ok: false, reason: 'Item tidak ditemukan.' };
  if (x < 0 || y < 0 || x >= session.gridWidth || y >= session.gridHeight) {
    return { ok: false, reason: 'Posisi di luar grid restoran.' };
  }
  if (isOccupied(session, x, y)) {
    return { ok: false, reason: 'Petak sudah terisi furniture lain.' };
  }
  if (session.cash < item.price) {
    return { ok: false, reason: 'Cash tidak cukup untuk membeli furniture ini.' };
  }

  pushHistory(session);
  session.furniture.push({
    id: shortId(),
    itemKey,
    x,
    y,
    rotation: 0,
    level: 1,
  });
  session.cash -= item.price;
  return { ok: true };
}

function deleteFurniture(session, instanceId) {
  const idx = session.furniture.findIndex((f) => f.id === instanceId);
  if (idx === -1) return { ok: false, reason: 'Furniture tidak ditemukan.' };
  pushHistory(session);
  session.furniture.splice(idx, 1);
  return { ok: true };
}

function moveFurniture(session, instanceId, newX, newY) {
  const furn = session.furniture.find((f) => f.id === instanceId);
  if (!furn) return { ok: false, reason: 'Furniture tidak ditemukan.' };
  if (newX < 0 || newY < 0 || newX >= session.gridWidth || newY >= session.gridHeight) {
    return { ok: false, reason: 'Posisi di luar grid restoran.' };
  }
  if (isOccupied(session, newX, newY, instanceId)) {
    return { ok: false, reason: 'Petak tujuan sudah terisi.' };
  }
  pushHistory(session);
  furn.x = newX;
  furn.y = newY;
  return { ok: true };
}

function rotateFurniture(session, instanceId) {
  const furn = session.furniture.find((f) => f.id === instanceId);
  if (!furn) return { ok: false, reason: 'Furniture tidak ditemukan.' };
  pushHistory(session);
  furn.rotation = (furn.rotation + 90) % 360;
  return { ok: true };
}

function copyFurniture(session, instanceId) {
  const furn = session.furniture.find((f) => f.id === instanceId);
  if (!furn) return { ok: false, reason: 'Furniture tidak ditemukan.' };
  session.clipboard = { itemKey: furn.itemKey, rotation: furn.rotation };
  return { ok: true };
}

function pasteFurniture(session, x, y) {
  if (!session.clipboard) return { ok: false, reason: 'Clipboard kosong. Copy furniture dulu.' };
  const result = placeFurniture(session, session.clipboard.itemKey, x, y);
  if (result.ok) {
    const placed = session.furniture[session.furniture.length - 1];
    placed.rotation = session.clipboard.rotation;
  }
  return result;
}

module.exports = {
  startSession,
  getSession,
  endSession,
  undo,
  redo,
  placeFurniture,
  deleteFurniture,
  moveFurniture,
  rotateFurniture,
  copyFurniture,
  pasteFurniture,
};
