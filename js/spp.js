/* ============================================
   EdoPayAll - spp.js
   Alur cicilan SPP: input NIM, pilih cicilan, bayar
   + fitur kode tagihan
   NIM: 231011401035
   ============================================ */

let currentNIM = null;
let sppItems = [];          // daftar cicilan NIM aktif
let selectedSppIds = new Set();
let sppMethod = null;

/* ---------- Render halaman SPP ---------- */
function renderSppPage() {
  const container = document.getElementById("view-spp");
  if (!container) return;

  container.innerHTML = `
    <!-- Input NIM -->
    <div class="card mb-3">
      <h2 class="card-title">Cek Tagihan Biaya Kuliah</h2>
      <div class="form-group">
        <label class="form-label">Nomor Induk Mahasiswa (NIM) — 12 digit</label>
        <input type="text" id="inputNIM" class="input"
               placeholder="Contoh: 231011401035"
               maxlength="12" autocomplete="off">
        <div class="form-error hidden" id="errorNIM"></div>
      </div>
        <!-- BOX CONTOH NIM -->
        <div class="sample-box">
          <div class="sample-box-header">
            <i class="fa-solid fa-lightbulb"></i>
            <span>Contoh NIM untuk testing (klik untuk isi otomatis):</span>
          </div>
          <div class="sample-list">
            ${billData.getSampleNumbers("spp").map(nim => `
              <button type="button" class="sample-chip" data-nim="${nim}">
                ${nim}
              </button>
            `).join("")}
          </div>
        </div>
      </div>
      <button class="btn btn-primary" id="btnLihatSpp">
        <i class="fa-solid fa-list-check"></i> Lihat Tagihan Semester
      </button>
    </div>

    <!-- Input Kode Tagihan -->
<div class="card mb-3">
  <h2 class="card-title">Cek Kode Tagihan</h2>
  <div class="form-group">
    <label class="form-label">Kode Tagihan (15 digit)</label>
    <input type="text" id="inputKodeTagihan" class="input"
           placeholder="Contoh: 986248962486438"
           maxlength="15" autocomplete="off">
    <div class="form-error hidden" id="errorKode"></div>

    <!-- BOX CONTOH KODE TAGIHAN -->
    <div class="sample-box">
      <div class="sample-box-header">
        <i class="fa-solid fa-lightbulb"></i>
        <span>Contoh kode tagihan untuk testing (klik untuk isi otomatis):</span>
      </div>
      <div class="sample-list">
        ${billData.getSampleKodeTagihan().map(kode => {
          const data = billData.kodeTagihan[kode];
          return `
            <button type="button" class="sample-chip" data-kode="${kode}">
              ${kode}
              <small style="opacity:0.7;margin-left:4px">(${data.tagihan})</small>
            </button>
          `;
        }).join("")}
      </div>
    </div>
  </div>
  <button class="btn btn-outline" id="btnCekKode">
    <i class="fa-solid fa-magnifying-glass"></i> Cek Kode Tagihan
  </button>
  <div id="hasilKode" class="mt-2"></div>
</div>

    <!-- Hasil cicilan SPP -->
    <div id="hasilSpp"></div>
  `;

  container.querySelectorAll(".sample-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.getElementById("inputNIM").value = chip.dataset.nim;
      document.getElementById("inputNIM").focus();
    });
  });

  document.getElementById("btnLihatSpp").addEventListener("click", handleLihatSpp);
  document.getElementById("btnCekKode").addEventListener("click", handleCekKode);

// Event klik chip contoh kode tagihan
container.querySelectorAll(".sample-chip[data-kode]").forEach(chip => {
  chip.addEventListener("click", () => {
    document.getElementById("inputKodeTagihan").value = chip.dataset.kode;
    document.getElementById("inputKodeTagihan").focus();
  });
});

  document.getElementById("inputNIM").addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleLihatSpp();
  });
  document.getElementById("inputKodeTagihan").addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleCekKode();
  });
}

/* ---------- Handle Lihat SPP ---------- */
async function handleLihatSpp() {
  const input = document.getElementById("inputNIM");
  const errEl = document.getElementById("errorNIM");
  const nim = input.value.trim();

  errEl.classList.add("hidden");
  input.classList.remove("error");
  document.getElementById("hasilSpp").innerHTML = "";

  if (!nim) {
    input.classList.add("error");
    errEl.textContent = "NIM tidak boleh kosong";
    errEl.classList.remove("hidden");
    return;
  }

  if (!utils.isValidNIM(nim)) {
    input.classList.add("error");
    errEl.textContent = "NIM harus 12 digit angka";
    errEl.classList.remove("hidden");
    return;
  }

  showLoading("Mencari data mahasiswa...");
  await utils.simulateApi(1000);

  const list = billData.spp[nim];
  hideLoading();

  if (!list) {
    input.classList.add("error");
    errEl.textContent = "NIM tidak terdaftar. Coba NIM lain.";
    errEl.classList.remove("hidden");
    return;
  }

  currentNIM = nim;
  sppItems = list;
  selectedSppIds = new Set();

  renderSppList();
}

/* ---------- Render daftar cicilan ---------- */
function renderSppList() {
  const container = document.getElementById("hasilSpp");
  if (!container || !currentNIM) return;

  const statusMap = appState.getSppStatus(currentNIM);

  container.innerHTML = `
    <div class="card mb-3">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <h2 class="card-title" style="margin:0">Daftar Tagihan Semester</h2>
        <span class="badge badge-info">NIM: ${currentNIM}</span>
      </div>

      <table class="spp-table">
        <thead>
          <tr>
            <th style="width:40px">No</th>
            <th style="width:40px">Pilih</th>
            <th>Deskripsi</th>
            <th style="text-align:right">Jumlah</th>
            <th style="width:110px">Status</th>
          </tr>
        </thead>
        <tbody>
          ${sppItems.map((item, idx) => {
            const status = statusMap[item.id] || item.status;
            const isPaid = status === "paid";
            return `
              <tr>
                <td>${idx + 1}</td>
                <td>
                  <input type="checkbox"
                         class="spp-check"
                         data-id="${item.id}"
                         ${isPaid ? "disabled" : ""}
                         aria-label="Pilih ${utils.escapeHtml(item.desc)}">
                </td>
                <td>${utils.escapeHtml(item.desc)}</td>
                <td style="text-align:right">${utils.formatRupiah(item.amount)}</td>
                <td>
                  <span class="badge ${isPaid ? 'badge-success' : 'badge-danger'}">
                    ${isPaid ? "Lunas" : "Belum Lunas"}
                  </span>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>

      <div class="summary-box">
        <div class="summary-row"><span>Jumlah Dipilih</span><strong id="sppCount">0</strong></div>
        <div class="summary-row total"><span>Total Bayar</span><strong id="sppTotal">Rp0</strong></div>
      </div>

      <div class="mt-2">
        <h3 style="font-size:1rem;margin-bottom:12px">Pilih Metode Pembayaran</h3>
        <div class="method-grid" id="sppMethodGrid">
          ${Object.values(utils.PAYMENT_METHODS).map(m => `
            <div class="method-card" data-method="${m.id}">
              <i class="fa-solid ${m.icon}"></i>
              <strong>${m.name}</strong>
              <small class="text-muted">${m.desc}</small>
            </div>
          `).join("")}
        </div>
        <div id="sppMethodDetail" class="mt-2"></div>
      </div>

      <button class="btn btn-primary btn-block mt-2" id="btnBayarSpp" disabled>
        <i class="fa-solid fa-credit-card"></i> Bayar Cicilan Terpilih
      </button>
    </div>
  `;

  // Event checkbox
  container.querySelectorAll(".spp-check").forEach(cb => {
    cb.addEventListener("change", () => {
      const id = Number(cb.dataset.id);
      if (cb.checked) selectedSppIds.add(id);
      else selectedSppIds.delete(id);
      updateSppSummary();
    });
  });

  // Event metode
  container.querySelectorAll("#sppMethodGrid .method-card").forEach(card => {
    card.addEventListener("click", () => {
      sppMethod = card.dataset.method;
      container.querySelectorAll("#sppMethodGrid .method-card").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      renderSppMethodDetail();
      updateSppPayButton();
    });
  });

  document.getElementById("btnBayarSpp").addEventListener("click", handleBayarSpp);
}

/* ---------- Update summary total ---------- */
function updateSppSummary() {
  const countEl = document.getElementById("sppCount");
  const totalEl = document.getElementById("sppTotal");
  if (!countEl || !totalEl) return;

  let total = 0;
  selectedSppIds.forEach(id => {
    const item = sppItems.find(i => i.id === id);
    if (item) total += item.amount;
  });

  countEl.textContent = selectedSppIds.size;
  totalEl.textContent = utils.formatRupiah(total);
  updateSppPayButton();
}

function updateSppPayButton() {
  const btn = document.getElementById("btnBayarSpp");
  if (btn) btn.disabled = selectedSppIds.size === 0 || !sppMethod;
}

/* ---------- Render detail metode SPP ---------- */
function renderSppMethodDetail() {
  const detail = document.getElementById("sppMethodDetail");
  if (!detail || !sppMethod) return;

  let total = 0;
  selectedSppIds.forEach(id => {
    const item = sppItems.find(i => i.id === id);
    if (item) total += item.amount;
  });

  if (sppMethod === "va") {
    const va = utils.generateVA("BCA");
    detail.innerHTML = `
      <div class="summary-box">
        <div class="summary-row"><span>Bank</span><strong>BCA</strong></div>
        <div class="summary-row"><span>Nomor Virtual Account</span><strong style="font-size:1.1rem">${va}</strong></div>
        <div class="summary-row"><span>Total Bayar</span><strong>${utils.formatRupiah(total)}</strong></div>
      </div>
    `;
  } else if (sppMethod === "qris") {
    detail.innerHTML = `
      <div class="qris-box">
        <p>Scan QR Code berikut:</p>
        <div class="qris-code" id="sppQrisCode"></div>
        <p class="text-muted" style="font-size:0.85rem;margin-top:12px">
          Total: <strong>${utils.formatRupiah(total)}</strong>
        </p>
      </div>
    `;
    const qr = document.getElementById("sppQrisCode");
    if (qr && typeof QRCode !== "undefined") {
      new QRCode(qr, {
        text: `EDOPAYALL-SPP|${currentNIM}|${total}`,
        width: 180,
        height: 180
      });
    }
  } else if (sppMethod === "teller") {
    const kode = utils.generateId("TTL");
    detail.innerHTML = `
      <div class="summary-box">
        <div class="summary-row"><span>Kode Pembayaran</span><strong style="font-size:1.1rem">${kode}</strong></div>
        <div class="summary-row"><span>Total Bayar</span><strong>${utils.formatRupiah(total)}</strong></div>
      </div>
    `;
  }
}

/* ---------- Handle Bayar SPP ---------- */
async function handleBayarSpp() {
  if (selectedSppIds.size === 0) {
    showToast("Pilih minimal satu cicilan", "warning");
    return;
  }
  if (!sppMethod) {
    showToast("Pilih metode pembayaran terlebih dahulu", "warning");
    return;
  }

  let total = 0;
  const items = [];
  selectedSppIds.forEach(id => {
    const item = sppItems.find(i => i.id === id);
    if (item) {
      total += item.amount;
      items.push(item);
    }
  });

  if (appState.get().balance < total) {
    showToast("Saldo tidak cukup. Silakan top up.", "error");
    return;
  }

  showLoading("Memproses pembayaran SPP...");
  await utils.simulateApi(1500);

  // Update status SPP
  selectedSppIds.forEach(id => {
    appState.setSppStatus(currentNIM, id, "paid");
  });

  // Buat transaksi
  const tx = {
    id: utils.generateId("SPP"),
    type: "spp",
    category: "spp",
    customerId: currentNIM,
    customerName: `Mahasiswa ${currentNIM}`,
    description: items.map(i => i.desc).join("; "),
    amount: total,
    method: sppMethod,
    methodName: utils.PAYMENT_METHODS[sppMethod].name,
    status: "success",
    date: new Date().toISOString()
  };

  appState.updateBalance(-total);
  appState.addHistory(tx);

  hideLoading();
  showToast("Pembayaran SPP berhasil!", "success");

  tagihan.showStruk(tx);

  // Reset & re-render list agar status terbaru terlihat
  selectedSppIds = new Set();
  sppMethod = null;
  renderSppList();
}

/* ---------- Handle Cek Kode Tagihan ---------- */
async function handleCekKode() {
  const input = document.getElementById("inputKodeTagihan");
  const errEl = document.getElementById("errorKode");
  const hasil = document.getElementById("hasilKode");
  const kode = input.value.trim();

  errEl.classList.add("hidden");
  input.classList.remove("error");
  hasil.innerHTML = "";

  if (!kode) {
    input.classList.add("error");
    errEl.textContent = "Kode tagihan tidak boleh kosong";
    errEl.classList.remove("hidden");
    return;
  }

  if (!/^\d{10,15}$/.test(kode)) {
    input.classList.add("error");
    errEl.textContent = "Kode tagihan harus 10-15 digit angka";
    errEl.classList.remove("hidden");
    return;
  }

  showLoading("Mencari kode tagihan...");
  await utils.simulateApi(900);

  const data = billData.kodeTagihan[kode];
  hideLoading();

  if (!data) {
    input.classList.add("error");
    errEl.textContent = "Kode tagihan tidak ditemukan";
    errEl.classList.remove("hidden");
    return;
  }

  hasil.innerHTML = `
    <div class="summary-box">
      <div class="summary-row"><span>Kode Tagihan</span><strong>${kode}</strong></div>
      <div class="summary-row"><span>Nama</span><strong>${utils.escapeHtml(data.nama)}</strong></div>
      <div class="summary-row"><span>NIM</span><span>${data.nim}</span></div>
      <div class="summary-row"><span>Tagihan</span><span>${utils.escapeHtml(data.tagihan)}</span></div>
      <div class="summary-row"><span>Semester</span><span>${data.semester}</span></div>
      <div class="summary-row"><span>Jumlah</span><strong>${utils.formatRupiah(data.jumlah)}</strong></div>
      <div class="summary-row">
        <span>Status</span>
        <span class="badge ${data.status === "paid" ? "badge-success" : "badge-danger"}">
          ${data.status === "paid" ? "Lunas" : "Belum Lunas"}
        </span>
      </div>
    </div>
    ${data.status === "paid"
      ? `<p class="text-muted mt-2">Tagihan ini sudah lunas.</p>`
      : `<button class="btn btn-primary btn-block mt-2" id="btnBayarKode">
           <i class="fa-solid fa-credit-card"></i> Bayar Tagihan Ini
         </button>`
    }
  `;

  const btnBayarKode = document.getElementById("btnBayarKode");
  if (btnBayarKode) {
    btnBayarKode.addEventListener("click", () => bayarKodeTagihan(kode, data));
  }
}

/* ---------- Bayar kode tagihan (pilih metode dulu) ---------- */
function bayarKodeTagihan(kode, data) {
  const html = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">Pilih Metode Pembayaran</h2>
        <button class="modal-close" onclick="utils.closeModal()">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="summary-box mb-2">
        <div class="summary-row"><span>Tagihan</span><strong>${utils.escapeHtml(data.tagihan)}</strong></div>
        <div class="summary-row total"><span>Total</span><strong>${utils.formatRupiah(data.jumlah)}</strong></div>
      </div>
      <div class="method-grid" id="kodeMethodGrid">
        ${Object.values(utils.PAYMENT_METHODS).map(m => `
          <div class="method-card" data-method="${m.id}">
            <i class="fa-solid ${m.icon}"></i>
            <strong>${m.name}</strong>
          </div>
        `).join("")}
      </div>
      <button class="btn btn-primary btn-block mt-2" id="btnKonfirmasiKode" disabled>
        Bayar Sekarang
      </button>
    </div>
  `;
  utils.openModal(html);

  let method = null;
  document.querySelectorAll("#kodeMethodGrid .method-card").forEach(card => {
    card.addEventListener("click", () => {
      method = card.dataset.method;
      document.querySelectorAll("#kodeMethodGrid .method-card").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      document.getElementById("btnKonfirmasiKode").disabled = false;
    });
  });

  document.getElementById("btnKonfirmasiKode").addEventListener("click", async () => {
    if (!method) return;
    if (appState.get().balance < data.jumlah) {
      showToast("Saldo tidak cukup", "error");
      return;
    }
    utils.closeModal();
    showLoading("Memproses pembayaran...");
    await utils.simulateApi(1400);

    data.status = "paid";
    const tx = {
      id: utils.generateId("KTG"),
      type: "spp",
      category: "kode-tagihan",
      customerId: data.nim,
      customerName: data.nama,
      description: `${data.tagihan} - Semester ${data.semester}`,
      amount: data.jumlah,
      method,
      methodName: utils.PAYMENT_METHODS[method].name,
      status: "success",
      date: new Date().toISOString()
    };
    appState.updateBalance(-data.jumlah);
    appState.addHistory(tx);
    hideLoading();
    showToast("Pembayaran berhasil!", "success");
    tagihan.showStruk(tx);
    document.getElementById("hasilKode").innerHTML = "";
  });
}

/* ---------- Ekspor ke global window ---------- */
window.spp = {
  render: renderSppPage
};