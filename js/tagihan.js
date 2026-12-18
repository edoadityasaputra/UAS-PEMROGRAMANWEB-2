/* ============================================
   EdoPayAll - tagihan.js
   Alur bayar tagihan umum: PLN, PDAM, Internet, Seminar
   NIM: 231011401035
   ============================================ */

let selectedKategori = "pln";
let currentBill = null;      // { category, id, data, total }
let selectedMethod = null;   // "va" | "qris" | "teller"
let qrisTimer = null;

/* ---------- Render form tagihan ---------- */
function renderTagihanForm() {
  const container = document.getElementById("view-tagihan");
  if (!container) return;

  container.innerHTML = `
    <div class="card mb-3">
      <h2 class="card-title">Pilih Kategori Layanan</h2>
      <div class="grid-cards" id="kategoriGrid">
        ${billData.layananKategori.map(k => `
          <div class="quick-card ${k.id === selectedKategori ? 'selected' : ''}" data-kategori="${k.id}">
            <div class="icon-wrap"><i class="fa-solid ${k.icon}"></i></div>
            <span>${k.name}</span>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="card mb-3">
      <h2 class="card-title">Cek Tagihan</h2>
        <div class="form-group">
          <label class="form-label" id="labelInput">
            ${getLabelForKategori(selectedKategori)}
          </label>
          <input type="text" id="inputNomor" class="input"
                placeholder="${getPlaceholderForKategori(selectedKategori)}"
                autocomplete="off">
          <div class="form-error hidden" id="errorNomor"></div>

          <!-- BOX CONTOH NOMOR -->
          <div class="sample-box">
            <div class="sample-box-header">
              <i class="fa-solid fa-lightbulb"></i>
              <span>Contoh nomor untuk testing (klik untuk isi otomatis):</span>
            </div>
            <div class="sample-list" id="sampleList">
              ${billData.getSampleNumbers(selectedKategori).map(num => `
                <button type="button" class="sample-chip" data-num="${num}">
                  ${num}
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      <button class="btn btn-primary" id="btnCekTagihan">
        <i class="fa-solid fa-magnifying-glass"></i> Cek Tagihan
      </button>
    </div>

    <div id="hasilTagihan"></div>
  `;

  // Event kategori
  container.querySelectorAll(".quick-card").forEach(card => {
    card.addEventListener("click", () => {
      selectedKategori = card.dataset.kategori;
      currentBill = null;
      selectedMethod = null;
      renderTagihanForm();
    });
  });

  // Event cek tagihan
  document.getElementById("btnCekTagihan").addEventListener("click", handleCekTagihan);
  // Event klik chip contoh nomor
  container.querySelectorAll(".sample-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.getElementById("inputNomor").value = chip.dataset.num;
      document.getElementById("inputNomor").focus();
    });
  });
  // Enter key di input
  document.getElementById("inputNomor").addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleCekTagihan();
  });
}

function getLabelForKategori(kat) {
  const labels = {
    pln: "Nomor Pelanggan PLN (12 digit)",
    pdam: "Nomor Pelanggan PDAM (12 digit)",
    internet: "Nomor Pelanggan Internet (12 digit)",
    seminar: "Kode Referensi Seminar (alphanumeric)"
  };
  return labels[kat] || "Nomor Pelanggan";
}

function getPlaceholderForKategori(kat) {
  const ph = {
    pln: "Contoh: 123456789012",
    pdam: "Contoh: 800123456789",
    internet: "Contoh: 900123456789",
    seminar: "Contoh: SEM2025A1"
  };
  return ph[kat] || "Masukkan nomor";
}

/* ---------- Handle Cek Tagihan ---------- */
async function handleCekTagihan() {
  const input = document.getElementById("inputNomor");
  const errorEl = document.getElementById("errorNomor");
  const nomor = input.value.trim();

  errorEl.classList.add("hidden");
  input.classList.remove("error");

  // Validasi
  if (!nomor) {
    showError(input, errorEl, "Nomor tidak boleh kosong");
    return;
  }

  if (selectedKategori === "seminar") {
    if (!utils.isValidSeminarCode(nomor)) {
      showError(input, errorEl, "Kode seminar harus 6-12 karakter alfanumerik");
      return;
    }
  } else {
    if (!utils.isValidCustomerId(nomor)) {
      showError(input, errorEl, "Nomor harus 8-12 digit angka");
      return;
    }
  }

  // Loading
  showLoading("Mengecek tagihan...");
  await utils.simulateApi(1000);

  // Cari di data
  const kategoriData = billData[selectedKategori];
  const bill = kategoriData ? kategoriData[nomor] : null;

  hideLoading();

  if (!bill) {
    showError(input, errorEl, "Nomor tidak terdaftar. Coba nomor lain.");
    document.getElementById("hasilTagihan").innerHTML = "";
    return;
  }

  currentBill = {
    category: selectedKategori,
    id: nomor,
    data: bill,
    total: utils.calcTotal(bill)
  };

  renderHasilTagihan();
}

function showError(input, errorEl, msg) {
  input.classList.add("error");
  errorEl.textContent = msg;
  errorEl.classList.remove("hidden");
}

/* ---------- Render hasil cek tagihan ---------- */
function renderHasilTagihan() {
  if (!currentBill) return;
  const { category, id, data, total } = currentBill;
  const container = document.getElementById("hasilTagihan");

  container.innerHTML = `
    <div class="card mb-3">
      <h2 class="card-title">Detail Tagihan</h2>
      <div class="summary-box">
        <div class="summary-row"><span>Nama Pelanggan</span><strong>${utils.escapeHtml(data.name)}</strong></div>
        <div class="summary-row"><span>Alamat</span><span>${utils.escapeHtml(data.address)}</span></div>
        <div class="summary-row"><span>Periode</span><span>${utils.escapeHtml(data.period)}</span></div>
        ${data.power ? `<div class="summary-row"><span>Daya</span><span>${data.power}</span></div>` : ""}
        ${data.provider ? `<div class="summary-row"><span>Provider</span><span>${data.provider}</span></div>` : ""}
        ${data.event ? `<div class="summary-row"><span>Event</span><span>${utils.escapeHtml(data.event)}</span></div>` : ""}
        <div class="summary-row"><span>Tagihan Pokok</span><span>${utils.formatRupiah(data.amount)}</span></div>
        ${data.penalty > 0 ? `<div class="summary-row"><span>Denda</span><span style="color:var(--danger)">${utils.formatRupiah(data.penalty)}</span></div>` : ""}
        <div class="summary-row"><span>Jatuh Tempo</span><span>${utils.formatDate(data.dueDate)}</span></div>
        <div class="summary-row total"><span>Total Bayar</span><span>${utils.formatRupiah(total)}</span></div>
      </div>
    </div>

    <div class="card mb-3">
      <h2 class="card-title">Pilih Metode Pembayaran</h2>
      <div class="method-grid" id="methodGrid">
        ${Object.values(utils.PAYMENT_METHODS).map(m => `
          <div class="method-card" data-method="${m.id}">
            <i class="fa-solid ${m.icon}"></i>
            <strong>${m.name}</strong>
            <small class="text-muted">${m.desc}</small>
          </div>
        `).join("")}
      </div>
      <div id="methodDetail" class="mt-2"></div>
    </div>

    <button class="btn btn-primary btn-block" id="btnBayarTagihan" disabled>
      <i class="fa-solid fa-credit-card"></i> Bayar Sekarang
    </button>
  `;

  // Event pilih metode
  document.querySelectorAll("#methodGrid .method-card").forEach(card => {
    card.addEventListener("click", () => {
      selectedMethod = card.dataset.method;
      document.querySelectorAll("#methodGrid .method-card").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      renderMethodDetail();
      document.getElementById("btnBayarTagihan").disabled = false;
    });
  });

  // Event bayar
  document.getElementById("btnBayarTagihan").addEventListener("click", handleBayarTagihan);
}

/* ---------- Render detail metode pembayaran ---------- */
function renderMethodDetail() {
  const detail = document.getElementById("methodDetail");
  if (!detail || !selectedMethod || !currentBill) return;

  if (selectedMethod === "va") {
    const vaNumber = utils.generateVA("BCA");
    detail.innerHTML = `
      <div class="summary-box">
        <div class="summary-row"><span>Bank</span><strong>BCA</strong></div>
        <div class="summary-row"><span>Nomor Virtual Account</span><strong style="font-size:1.1rem">${vaNumber}</strong></div>
        <div class="summary-row"><span>Total Bayar</span><strong>${utils.formatRupiah(currentBill.total)}</strong></div>
      </div>
      <p class="text-muted" style="font-size:0.85rem;margin-top:12px">
        <i class="fa-solid fa-circle-info"></i>
        Transfer ke nomor VA di atas melalui m-Banking, ATM, atau internet banking sebelum 24 jam.
      </p>
    `;
  } else if (selectedMethod === "qris") {
    detail.innerHTML = `
      <div class="qris-box">
        <p>Scan QR Code berikut dengan e-wallet atau mobile banking:</p>
        <div class="qris-code" id="qrisCode"></div>
        <div class="countdown" id="qrisCountdown">
          <i class="fa-solid fa-clock"></i> <span id="countdownText">05:00</span>
        </div>
        <p class="text-muted" style="font-size:0.85rem;margin-top:12px">
          Total: <strong>${utils.formatRupiah(currentBill.total)}</strong>
        </p>
      </div>
    `;
    // Generate QR
    const qrContainer = document.getElementById("qrisCode");
    if (qrContainer && typeof QRCode !== "undefined") {
      new QRCode(qrContainer, {
        text: `EDOPAYALL|${currentBill.id}|${currentBill.total}`,
        width: 180,
        height: 180
      });
    }
    startQrisCountdown();
  } else if (selectedMethod === "teller") {
    const kode = utils.generateId("TTL");
    detail.innerHTML = `
      <div class="summary-box">
        <div class="summary-row"><span>Kode Pembayaran</span><strong style="font-size:1.1rem">${kode}</strong></div>
        <div class="summary-row"><span>Total Bayar</span><strong>${utils.formatRupiah(currentBill.total)}</strong></div>
      </div>
      <p class="text-muted" style="font-size:0.85rem;margin-top:12px;margin-bottom:8px">
        <i class="fa-solid fa-circle-info"></i> Tunjukkan kode pembayaran ke kasir di lokasi berikut:
      </p>
      <ul style="padding-left:20px;font-size:0.85rem;line-height:1.8">
        ${utils.TELLER_LOCATIONS.map(loc => `<li>${loc}</li>`).join("")}
      </ul>
    `;
  }
}

/* ---------- Countdown QRIS ---------- */
function startQrisCountdown() {
  if (qrisTimer) clearInterval(qrisTimer);
  let detik = 300;
  const textEl = document.getElementById("countdownText");
  if (!textEl) return;

  qrisTimer = setInterval(() => {
    detik--;
    if (detik <= 0) {
      clearInterval(qrisTimer);
      textEl.textContent = "EXPIRED";
      showToast("QR Code sudah kedaluwarsa. Silakan pilih metode lain.", "warning");
      return;
    }
    const m = String(Math.floor(detik / 60)).padStart(2, "0");
    const s = String(detik % 60).padStart(2, "0");
    textEl.textContent = `${m}:${s}`;
  }, 1000);
}

/* ---------- Handle Bayar Tagihan ---------- */
async function handleBayarTagihan() {
  if (!currentBill) return;
  if (!selectedMethod) {
    showToast("Pilih metode pembayaran terlebih dahulu", "warning");
    return;
  }

  // Cek saldo cukup
  if (appState.get().balance < currentBill.total) {
    showToast("Saldo tidak cukup. Silakan top up.", "error");
    return;
  }

  showLoading("Memproses pembayaran...");
  await utils.simulateApi(1500);

  // Buat transaksi
  const tx = {
    id: utils.generateId("TAG"),
    type: "tagihan",
    category: currentBill.category,
    customerId: currentBill.id,
    customerName: currentBill.data.name,
    description: `${currentBill.category.toUpperCase()} - ${currentBill.data.period}`,
    amount: currentBill.total,
    method: selectedMethod,
    methodName: utils.PAYMENT_METHODS[selectedMethod].name,
    status: "success",
    date: new Date().toISOString()
  };

  appState.updateBalance(-currentBill.total);
  appState.addHistory(tx);

  hideLoading();
  showToast("Pembayaran berhasil!", "success");

  showStruk(tx);
  document.getElementById("hasilTagihan").innerHTML = "";
  currentBill = null;
  selectedMethod = null;
}

/* ---------- Struk / Bukti Pembayaran (reusable) ---------- */
function showStruk(tx) {
  const html = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">Bukti Pembayaran</h2>
        <button class="modal-close" onclick="utils.closeModal()">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div class="receipt receipt-print" id="strukPrint">
        <div class="receipt-header">
          <h3>EdoPayAll</h3>
          <p style="font-size:0.8rem">Bukti Pembayaran Resmi</p>
          <p style="font-size:0.75rem">${utils.formatDateTime(tx.date)}</p>
        </div>

        <div class="receipt-row"><span>No. Transaksi</span><span>${tx.id}</span></div>
        <div class="receipt-row"><span>Jenis</span><span>${tx.type.toUpperCase()}</span></div>
        <div class="receipt-row"><span>Pelanggan</span><span>${utils.escapeHtml(tx.customerName || "-")}</span></div>
        <div class="receipt-row"><span>ID</span><span>${tx.customerId || "-"}</span></div>
        <div class="receipt-row"><span>Deskripsi</span><span>${utils.escapeHtml(tx.description)}</span></div>
        <div class="receipt-row"><span>Metode</span><span>${tx.methodName}</span></div>
        <div class="receipt-row receipt-total"><span>TOTAL</span><span>${utils.formatRupiah(tx.amount)}</span></div>

        <p style="text-align:center;font-size:0.75rem;margin-top:16px">
          Terima kasih telah menggunakan EdoPayAll
        </p>
      </div>

      <div class="mt-2" style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-outline" onclick="window.print()" style="flex:1">
          <i class="fa-solid fa-print"></i> Cetak
        </button>
        <button class="btn btn-primary" onclick="downloadStrukPDF('${tx.id}')" style="flex:1">
          <i class="fa-solid fa-file-pdf"></i> PDF
        </button>
        <button class="btn btn-ghost" onclick="utils.closeModal()" style="flex:1">
          Tutup
        </button>
      </div>
    </div>
  `;
  utils.openModal(html);
}

/* ---------- Download Struk PDF ---------- */
function downloadStrukPDF(txId) {
  const tx = appState.get().history.find(h => h.id === txId);
  if (!tx) return;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: [80, 150] });

  let y = 10;
  doc.setFontSize(12);
  doc.text("EdoPayAll", 40, y, { align: "center" });
  y += 6;
  doc.setFontSize(8);
  doc.text("Bukti Pembayaran Resmi", 40, y, { align: "center" });
  y += 4;
  doc.text(utils.formatDateTime(tx.date), 40, y, { align: "center" });
  y += 6;
  doc.line(5, y, 75, y);
  y += 5;

  const rows = [
    ["No. Transaksi", tx.id],
    ["Jenis", tx.type.toUpperCase()],
    ["Pelanggan", tx.customerName || "-"],
    ["ID", tx.customerId || "-"],
    ["Deskripsi", tx.description],
    ["Metode", tx.methodName],
    ["TOTAL", utils.formatRupiah(tx.amount)]
  ];

  doc.setFontSize(9);
  rows.forEach(([label, val]) => {
    doc.text(label, 5, y);
    doc.text(String(val), 75, y, { align: "right" });
    y += 5;
  });

  y += 4;
  doc.line(5, y, 75, y);
  y += 6;
  doc.setFontSize(7);
  doc.text("Terima kasih telah menggunakan EdoPayAll", 40, y, { align: "center" });

  doc.save(`struk-${tx.id}.pdf`);
}

/* ---------- Ekspor ke global window ---------- */
window.tagihan = {
  render: renderTagihanForm,
  showStruk,
  downloadStrukPDF
};