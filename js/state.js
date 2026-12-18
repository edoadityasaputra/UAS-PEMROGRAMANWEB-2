/* ============================================
   EdoPayAll - state.js
   State global + localStorage
   NIM: 231011401035
   ============================================ */

const STORAGE_KEY = "edopayall_state";

const defaultState = {
  balance: 1500000,
  user: {
    name: "Edo Pratama",
    nim: "231011401035"
  },
  history: [],
  sppStatus: {},   // { "231011401035": { 1: "paid", 2: "unpaid", ... } }
  darkMode: false
};

let state = { ...defaultState };

/* ---------- Load dari localStorage ---------- */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = { ...defaultState, ...parsed };
    }
  } catch (e) {
    console.warn("Gagal load state:", e);
    state = { ...defaultState };
  }
  return state;
}

/* ---------- Simpan ke localStorage ---------- */
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("Gagal simpan state:", e);
  }
}

/* ---------- Update Saldo ---------- */
function updateBalance(amount) {
  state.balance += amount;
  saveState();
  refreshBalanceDisplay();
}

function refreshBalanceDisplay() {
  const el = document.getElementById("balanceDisplay");
  if (el) el.textContent = window.utils.formatRupiah(state.balance);
}

/* ---------- Tambah Riwayat ---------- */
function addHistory(tx) {
  state.history.unshift(tx);
  if (state.history.length > 100) state.history.pop();
  saveState();
}

/* ---------- Clear Riwayat ---------- */
function clearHistory() {
  state.history = [];
  saveState();
}

/* ---------- SPP Status ---------- */
function getSppStatus(nim) {
  if (!state.sppStatus[nim]) {
    // Inisialisasi dari data dummy
    const list = billData.spp[nim] || [];
    state.sppStatus[nim] = {};
    list.forEach(item => {
      state.sppStatus[nim][item.id] = item.status;
    });
    saveState();
  }
  return state.sppStatus[nim];
}

function setSppStatus(nim, itemId, status) {
  if (!state.sppStatus[nim]) getSppStatus(nim);
  state.sppStatus[nim][itemId] = status;
  saveState();
}

/* ---------- Dark Mode ---------- */
function toggleDarkMode() {
  state.darkMode = !state.darkMode;
  document.body.classList.toggle("dark", state.darkMode);
  saveState();
  return state.darkMode;
}

function applyDarkMode() {
  if (state.darkMode) document.body.classList.add("dark");
  else document.body.classList.remove("dark");
}

/* ---------- Ekspor ke global window ---------- */
window.appState = {
  get: () => state,
  load: loadState,
  save: saveState,
  updateBalance,
  refreshBalanceDisplay,
  addHistory,
  clearHistory,
  getSppStatus,
  setSppStatus,
  toggleDarkMode,
  applyDarkMode
};