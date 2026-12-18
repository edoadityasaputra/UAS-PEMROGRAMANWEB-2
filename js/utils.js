/* ============================================
   EdoPayAll - utils.js
   Helper: format, validasi, toast, loading, modal, simulateApi
   NIM: 231011401035
   ============================================ */

/* ---------- Format ---------- */
function formatRupiah(num) {
  return "Rp" + Number(num).toLocaleString("id-ID");
}

function formatRupiahPlain(num) {
  return Number(num).toLocaleString("id-ID");
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  const bulan = [
    "Januari","Februari","Maret","April","Mei","Juni",
    "Juli","Agustus","September","Oktober","November","Desember"
  ];
  return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
}

function formatDateTime(iso) {
  const d = new Date(iso);
  const pad = n => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function generateId(prefix = "TX") {
  return prefix + Date.now().toString(36).toUpperCase() +
         Math.random().toString(36).slice(2, 6).toUpperCase();
}

/* ---------- Validasi ---------- */
function isValidPhone(phone) {
  return /^08\d{8,11}$/.test(phone);
}

function isValidNIM(nim) {
  return /^\d{12}$/.test(nim);
}

function isValidCustomerId(id) {
  return /^\d{8,12}$/.test(id);
}

function isValidSeminarCode(code) {
  return /^[A-Z0-9]{6,12}$/i.test(code);
}

function detectProvider(phone) {
  if (!isValidPhone(phone)) return null;
  const prefix4 = phone.slice(0, 4);
  for (const [name, data] of Object.entries(billData.providers)) {
    if (data.prefix.includes(prefix4)) return name;
  }
  return null;
}

/* ---------- Toast Notification ---------- */
function showToast(message, type = "success", duration = 3000) {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const icons = {
    success: "fa-circle-check",
    error: "fa-circle-xmark",
    warning: "fa-triangle-exclamation",
    info: "fa-circle-info"
  };

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fa-solid ${icons[type] || icons.info}"></i>
    <span>${message}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("hide");
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/* ---------- Loading Overlay ---------- */
function showLoading(text = "Memproses...") {
  const overlay = document.getElementById("loadingOverlay");
  const label = document.getElementById("loadingText");
  if (label) label.textContent = text;
  if (overlay) overlay.classList.remove("hidden");
}

function hideLoading() {
  const overlay = document.getElementById("loadingOverlay");
  if (overlay) overlay.classList.add("hidden");
}

/* ---------- Modal ---------- */
function openModal(html) {
  const container = document.getElementById("modalContainer");
  if (!container) return;
  container.innerHTML = html;
  container.classList.remove("hidden");

  // Tutup via klik overlay
  container.onclick = (e) => {
    if (e.target === container) closeModal();
  };

  // Tutup via ESC
  document.addEventListener("keydown", escCloseModal);
}

function closeModal() {
  const container = document.getElementById("modalContainer");
  if (!container) return;
  container.classList.add("hidden");
  container.innerHTML = "";
  document.removeEventListener("keydown", escCloseModal);
}

function escCloseModal(e) {
  if (e.key === "Escape") closeModal();
}

/* ---------- Simulasi API Call ---------- */
function simulateApi(delay = 1200) {
  return new Promise(resolve => setTimeout(resolve, delay));
}

/* ---------- Escape HTML (anti-XSS) ---------- */
function escapeHtml(str) {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* ---------- Metode Pembayaran ---------- */
const PAYMENT_METHODS = {
  va: {
    id: "va",
    name: "Virtual Account",
    icon: "fa-building-columns",
    desc: "Transfer via m-Banking / ATM"
  },
  qris: {
    id: "qris",
    name: "QRIS",
    icon: "fa-qrcode",
    desc: "Scan pakai e-wallet / mobile banking"
  },
  teller: {
    id: "teller",
    name: "Bayar di Teller",
    icon: "fa-store",
    desc: "Bayar di kasir / minimarket"
  }
};

/* ---------- Generate Nomor VA ---------- */
function generateVA(bank = "BCA") {
  const bankCode = { BCA: "014", BNI: "009", Mandiri: "008", BRI: "002" }[bank] || "014";
  const unique = Date.now().toString().slice(-8);
  return bankCode + "88" + unique;
}

/* ---------- Daftar Lokasi Teller (simulasi) ---------- */
const TELLER_LOCATIONS = [
  "Indomaret Jl. Merdeka No. 12, Jakarta",
  "Alfamart Jl. Sudirman No. 45, Bandung",
  "Kantor Pos Jl. Diponegoro No. 8, Surabaya",
  "Bank BCA Cabang Utama Jl. Thamrin, Jakarta",
  "Kantor PLN Jl. Gatot Subroto, Medan"
];

/* ---------- Hitung Total Tagihan ---------- */
function calcTotal(bill) {
  return (bill.amount || 0) + (bill.penalty || 0);
}

/* ---------- Ekspor ke global window ---------- */
window.utils = {
  formatRupiah,
  formatRupiahPlain,
  formatDate,
  formatDateTime,
  generateId,
  isValidPhone,
  isValidNIM,
  isValidCustomerId,
  isValidSeminarCode,
  detectProvider,
  showToast,
  showLoading,
  hideLoading,
  openModal,
  closeModal,
  simulateApi,
  escapeHtml,
  PAYMENT_METHODS,
  generateVA,
  TELLER_LOCATIONS,
  calcTotal
};