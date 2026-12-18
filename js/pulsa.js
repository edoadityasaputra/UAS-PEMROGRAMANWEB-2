/* ============================================
   EdoPayAll - pulsa.js
   Alur pulsa & paket data: pilih provider, input nomor,
   auto-detect provider, pilih nominal/paket, bayar
   NIM: 231011401035
   ============================================ */

let selectedProvider = null;
let selectedNominal = null;      // number (pulsa) atau object (paket)
let selectedPulsaType = "pulsa"; // "pulsa" | "paket"
let pulsaMethod = null;
let detectedProvider = null;

/* ---------- Render halaman pulsa ---------- */
function renderPulsaPage() {
  const container = document.getElementById("view-pulsa");
  if (!container) return;

  container.innerHTML = `
    <!-- Pilih Provider -->
    <div class="card mb-3">
      <h2 class="card-title">Pilih Provider</h2>
      <div class="provider-grid" id="providerGrid">
        ${Object.entries(billData.providers).map(([name, data]) => `
          <div class="provider-card" data-provider="${name}">
            <i class="fa-solid fa-signal" style="font-size:1.5rem;color:${data.color}"></i>
            <span>${name}</span>
          </div>
        `).join("")}
      </div>
    </div>

    <!-- Form Nomor HP -->
    <div class="card mb-3">
      <h2 class="card-title">Nomor Tujuan</h2>
      <div class="form-group">
        <label class="form-label">Nomor HP (10-13 digit, mulai 08)</label>
        <input type="tel" id="inputPhone" class="input"
               placeholder="Contoh: 081234567890"
               maxlength="13" autocomplete="off">
        <div class="form-error hidden" id="errorPhone"></div>
        <div id="providerDetected" class="mt-2"></div>

  <!-- BOX CONTOH NOMOR HP -->
  <div class="sample-box">
    <div class="sample-box-header">
      <i class="fa-solid fa-lightbulb"></i>
      <span>Contoh nomor HP per provider (klik untuk isi otomatis):</span>
    </div>
    <div class="sample-list">
      <button type="button" class="sample-chip" data-phone="081234567890">081234567890 (Telkomsel)</button>
      <button type="button" class="sample-chip" data-phone="081712345678">081712345678 (XL)</button>
      <button type="button" class="sample-chip" data-phone="081412345678">081412345678 (Indosat)</button>
      <button type="button" class="sample-chip" data-phone="089612345678">089612345678 (Tri)</button>
      <button type="button" class="sample-chip" data-phone="088112345678">088112345678 (Smartfren)</button>
      <button type="button" class="sample-chip" data-phone="083112345678">083112345678 (Axis)</button>
    </div>
  </div>
</div>

      </div>
    </div>

    <!-- Tab Pulsa / Paket -->
    <div class="card mb-3">
      <div style="display:flex;gap:8px;margin-bottom:16px">
        <button class="btn btn-outline" id="tabPulsa" style="flex:1">Pulsa</button>
        <button class="btn btn-ghost" id="tabPaket" style="flex:1">Paket Data</button>
      </div>
      <div id="pulsaContent"></div>
    </div>

    <!-- Preview & Metode -->
    <div id="pulsaPreview"></div>
  `;

  container.querySelectorAll(".sample-chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.getElementById("inputPhone").value = chip.dataset.phone;
    document.getElementById("inputPhone").dispatchEvent(new Event("input"));
  });
});

  // Event provider
  container.querySelectorAll(".provider-card").forEach(card => {
    card.addEventListener("click", () => {
      selectedProvider = card.dataset.provider;
      container.querySelectorAll(".provider-card").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      updatePulsaPreview();
    });
  });

  // Event input phone
  document.getElementById("inputPhone").addEventListener("input", handlePhoneInput);

  // Event tab
  document.getElementById("tabPulsa").addEventListener("click", () => switchPulsaType("pulsa"));
  document.getElementById("tabPaket").addEventListener("click", () => switchPulsaType("paket"));

  // Render konten awal
  renderPulsaContent();
}

/* ---------- Handle input nomor HP ---------- */
function handlePhoneInput() {
  const input = document.getElementById("inputPhone");
  const errEl = document.getElementById("errorPhone");
  const detectedEl = document.getElementById("providerDetected");
  const phone = input.value.trim();

  errEl.classList.add("hidden");
  input.classList.remove("error");
  detectedEl.innerHTML = "";
  detectedProvider = null;

  if (!phone) {
    updatePulsaPreview();
    return;
  }

  if (!utils.isValidPhone(phone)) {
    if (phone.length >= 10) {
      input.classList.add("error");
      errEl.textContent = "Nomor HP harus 10-13 digit dan mulai dengan 08";
      errEl.classList.remove("hidden");
    }
    updatePulsaPreview();
    return;
  }

  // Auto-detect provider
  const provider = utils.detectProvider(phone);
  if (provider) {
    detectedProvider = provider;
    const color = billData.providers[provider].color;
    detectedEl.innerHTML = `
      <span class="badge badge-info">
        <i class="fa-solid fa-circle-check"></i>
        Terdeteksi: <strong style="color:${color}">${provider}</strong>
      </span>
    `;
    // Auto-select provider
    if (!selectedProvider || selectedProvider !== provider) {
      selectedProvider = provider;
      document.querySelectorAll(".provider-card").forEach(c => {
        c.classList.toggle("selected", c.dataset.provider === provider);
      });
    }
  } else {
    detectedEl.innerHTML = `<span class="badge badge-warning"><i class="fa-solid fa-triangle-exclamation"></i> Provider tidak dikenali</span>`;
  }

  updatePulsaPreview();
}

/* ---------- Switch tab pulsa / paket ---------- */
function switchPulsaType(type) {
  selectedPulsaType = type;
  selectedNominal = null;

  const tabPulsa = document.getElementById("tabPulsa");
  const tabPaket = document.getElementById("tabPaket");
  tabPulsa.className = type === "pulsa" ? "btn btn-outline" : "btn btn-ghost";
  tabPaket.className = type === "paket" ? "btn btn-outline" : "btn btn-ghost";

  renderPulsaContent();
  updatePulsaPreview();
}

/* ---------- Render konten nominal / paket ---------- */
function renderPulsaContent() {
  const container = document.getElementById("pulsaContent");
  if (!container) return;

  if (selectedPulsaType === "pulsa") {
    container.innerHTML = `
      <h3 style="font-size:1rem;margin-bottom:12px">Pilih Nominal Pulsa</h3>
      <div class="nominal-grid" id="nominalGrid">
        ${billData.nominalPulsa.map(n => `
          <div class="nominal-card" data-nominal="${n}">
            ${utils.formatRupiah(n)}
          </div>
        `).join("")}
      </div>
      <div class="form-group mt-2">
        <label class="form-label">Atau masukkan nominal custom (Rp10.000 - Rp1.000.000)</label>
        <input type="number" id="inputCustomNominal" class="input"
               placeholder="Contoh: 75000" min="10000" max="1000000" step="5000">
        <div class="form-error hidden" id="errorCustomNominal"></div>
      </div>
    `;

    container.querySelectorAll(".nominal-card").forEach(card => {
      card.addEventListener("click", () => {
        selectedNominal = Number(card.dataset.nominal);
        container.querySelectorAll(".nominal-card").forEach(c => c.classList.remove("selected"));
        card.classList.add("selected");
        document.getElementById("inputCustomNominal").value = "";
        updatePulsaPreview();
      });
    });

    document.getElementById("inputCustomNominal").addEventListener("input", (e) => {
      const val = Number(e.target.value);
      if (val) {
        selectedNominal = val;
        container.querySelectorAll(".nominal-card").forEach(c => c.classList.remove("selected"));
      }
      updatePulsaPreview();
    });
  } else {
    container.innerHTML = `
      <h3 style="font-size:1rem;margin-bottom:12px">Pilih Paket Data</h3>
      <div class="grid-cards" id="paketGrid">
        ${billData.paketData.map(p => `
          <div class="quick-card" data-paket="${p.id}">
            <div class="icon-wrap"><i class="fa-solid fa-wifi"></i></div>
            <strong>${p.name}</strong>
            <small class="text-muted">${p.desc}</small>
            <span style="color:var(--primary);font-weight:700">${utils.formatRupiah(p.price)}</span>
          </div>
        `).join("")}
      </div>
    `;

    container.querySelectorAll(".quick-card").forEach(card => {
      card.addEventListener("click", () => {
        const id = card.dataset.paket;
        selectedNominal = billData.paketData.find(p => p.id === id);
        container.querySelectorAll(".quick-card").forEach(c => c.classList.remove("selected"));
        card.classList.add("selected");
        updatePulsaPreview();
      });
    });
  }
}

/* ---------- Update preview & metode pembayaran ---------- */
function updatePulsaPreview() {
  const container = document.getElementById("pulsaPreview");
  if (!container) return;

  const phone = document.getElementById("inputPhone")?.value.trim() || "";

  const validPhone = utils.isValidPhone(phone);
  const validProvider = !!selectedProvider;
  const validNominal = !!selectedNominal;
  const validAll = validPhone && validProvider && validNominal;

  if (!validAll) {
    container.innerHTML = "";
    return;
  }

  const nominal = selectedPulsaType === "pulsa"
    ? selectedNominal
    : selectedNominal.price;
  const label = selectedPulsaType === "pulsa"
    ? `Pulsa ${utils.formatRupiah(selectedNominal)}`
    : selectedNominal.name;

  container.innerHTML = `
    <div class="card mb-3">
      <h2 class="card-title">Ringkasan Pembelian</h2>
      <div class="summary-box">
        <div class="summary-row"><span>Nomor Tujuan</span><strong>${phone}</strong></div>
        <div class="summary-row"><span>Provider</span><strong>${selectedProvider}</strong></div>
        <div class="summary-row"><span>Produk</span><strong>${label}</strong></div>
        <div class="summary-row total"><span>Total Bayar</span><strong>${utils.formatRupiah(nominal)}</strong></div>
      </div>
    </div>

    <div class="card mb-3">
      <h2 class="card-title">Pilih Metode Pembayaran</h2>
      <div class="method-grid" id="pulsaMethodGrid">
        ${Object.values(utils.PAYMENT_METHODS).map(m => `
          <div class="method-card" data-method="${m.id}">
            <i class="fa-solid ${m.icon}"></i>
            <strong>${m.name}</strong>
            <small class="text-muted">${m.desc}</small>
          </div>
        `).join("")}
      </div>
      <div id="pulsaMethodDetail" class="mt-2"></div>
    </div>

    <button class="btn btn-primary btn-block" id="btnBayarPulsa" disabled>
      <i class="fa-solid fa-credit-card"></i> Bayar Sekarang
    </button>
  `;

  // Event metode
  container.querySelectorAll("#pulsaMethodGrid .method-card").forEach(card => {
    card.addEventListener("click", () => {
      pulsaMethod = card.dataset.method;
      container.querySelectorAll("#pulsaMethodGrid .method-card").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      renderPulsaMethodDetail(nominal);
      document.getElementById("btnBayarPulsa").disabled = false;
    });
  });

  document.getElementById("btnBayarPulsa").addEventListener("click", () => handleBayarPulsa(nominal, label));
}

/* ---------- Render detail metode pulsa ---------- */
function renderPulsaMethodDetail(total) {
  const detail = document.getElementById("pulsaMethodDetail");
  if (!detail || !pulsaMethod) return;

  if (pulsaMethod === "va") {
    const va = utils.generateVA("BCA");
    detail.innerHTML = `
      <div class="summary-box">
        <div class="summary-row"><span>Bank</span><strong>BCA</strong></div>
        <div class="summary-row"><span>Nomor Virtual Account</span><strong style="font-size:1.1rem">${va}</strong></div>
        <div class="summary-row"><span>Total Bayar</span><strong>${utils.formatRupiah(total)}</strong></div>
      </div>
    `;
  } else if (pulsaMethod === "qris") {
    detail.innerHTML = `
      <div class="qris-box">
        <p>Scan QR Code berikut:</p>
        <div class="qris-code" id="pulsaQrisCode"></div>
        <p class="text-muted" style="font-size:0.85rem;margin-top:12px">
          Total: <strong>${utils.formatRupiah(total)}</strong>
        </p>
      </div>
    `;
    const qr = document.getElementById("pulsaQrisCode");
    if (qr && typeof QRCode !== "undefined") {
      new QRCode(qr, {
        text: `EDOPAYALL-PULSA|${document.getElementById("inputPhone").value}|${total}`,
        width: 180,
        height: 180
      });
    }
  } else if (pulsaMethod === "teller") {
    const kode = utils.generateId("TTL");
    detail.innerHTML = `
      <div class="summary-box">
        <div class="summary-row"><span>Kode Pembayaran</span><strong style="font-size:1.1rem">${kode}</strong></div>
        <div class="summary-row"><span>Total Bayar</span><strong>${utils.formatRupiah(total)}</strong></div>
      </div>
    `;
  }
}

/* ---------- Handle Bayar Pulsa ---------- */
async function handleBayarPulsa(total, label) {
  if (!pulsaMethod) {
    showToast("Pilih metode pembayaran terlebih dahulu", "warning");
    return;
  }

  if (appState.get().balance < total) {
    showToast("Saldo tidak cukup. Silakan top up.", "error");
    return;
  }

  const phone = document.getElementById("inputPhone").value.trim();

  showLoading("Memproses pembelian...");
  await utils.simulateApi(1500);

  const tx = {
    id: utils.generateId("PLS"),
    type: "pulsa",
    category: selectedPulsaType,
    customerId: phone,
    customerName: `Nomor ${phone}`,
    description: `${selectedProvider} - ${label}`,
    amount: total,
    method: pulsaMethod,
    methodName: utils.PAYMENT_METHODS[pulsaMethod].name,
    status: "success",
    date: new Date().toISOString()
  };

  appState.updateBalance(-total);
  appState.addHistory(tx);

  hideLoading();
  showToast("Pembelian berhasil!", "success");
  tagihan.showStruk(tx);

  // Reset form
  selectedProvider = null;
  selectedNominal = null;
  pulsaMethod = null;
  detectedProvider = null;
  renderPulsaPage();
}

/* ---------- Ekspor ke global window ---------- */
window.pulsa = {
  render: renderPulsaPage
};