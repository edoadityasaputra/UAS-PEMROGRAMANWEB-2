/* ============================================
   EdoPayAll - app.js
   Inisialisasi utama: load state, init router, render views
   NIM: 231011401035
   ============================================ */

/* ---------- Render Dashboard (Modern) ---------- */
function renderDashboard() {
  const container = document.getElementById("view-dashboard");
  if (!container) return;

  const st = appState.get();
  const history = st.history;

  // Statistik
  const totalTransaksi = history.length;
  const totalPengeluaran = history.reduce((sum, tx) => sum + tx.amount, 0);
  const totalTagihan = history.filter(tx => tx.type === "tagihan").length;
  const totalSpp = history.filter(tx => tx.type === "spp").length;
  const totalPulsa = history.filter(tx => tx.type === "pulsa").length;

  // Recent transactions (3 terakhir)
  const recent = history.slice(0, 3);

  // Greeting berdasarkan jam
  const hour = new Date().getHours();
  let greeting = "Selamat malam";
  if (hour >= 5 && hour < 11) greeting = "Selamat pagi";
  else if (hour >= 11 && hour < 15) greeting = "Selamat siang";
  else if (hour >= 15 && hour < 18) greeting = "Selamat sore";

  // Persentase saldo (max 5jt sebagai patokan)
  const maxSaldo = 5000000;
  const persenSaldo = Math.min(100, Math.round((st.balance / maxSaldo) * 100));

  // Warna kategori
  const kategoriColor = {
    pln: "#F59E0B",
    pdam: "#3B82F6",
    internet: "#0D9488",
    seminar: "#8B5CF6",
    spp: "#EC4899",
    pulsa: "#10B981"
  };

  container.innerHTML = `
    <!-- Greeting Header -->
    <div class="dashboard-greeting">
      <div>
        <h2 class="greeting-text">${greeting}, <span class="greeting-name">${st.user.name.split(" ")[0]}</span> 👋</h2>
        <p class="greeting-sub">Ada ${totalTagihan + totalSpp + totalPulsa} transaksi berhasil. Yuk cek tagihanmu hari ini!</p>
      </div>
      <div class="greeting-date">
        <i class="fa-regular fa-calendar"></i>
        ${new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </div>
    </div>

    <!-- Hero: Balance Card Modern -->
    <div class="dashboard-hero">
      <div class="balance-card-modern">
        <div class="balance-card-pattern"></div>
        <div class="balance-card-content">
          <div class="balance-top">
            <span class="balance-label-modern">
              <i class="fa-solid fa-wallet"></i> Saldo EdoPayAll
            </span>
            <button class="balance-eye" id="toggleBalance" aria-label="Sembunyikan saldo">
              <i class="fa-solid fa-eye"></i>
            </button>
          </div>
          <div class="balance-amount-modern" id="balanceAmount">
            ${utils.formatRupiah(st.balance)}
          </div>
          <div class="balance-progress">
            <div class="balance-progress-bar" style="width:${persenSaldo}%"></div>
          </div>
          <div class="balance-meta">
            <span>${persenSaldo}% dari batas aman</span>
            <span>ID: ${st.user.nim}</span>
          </div>
          <div class="balance-actions-modern">
            <button class="btn-modern btn-light" onclick="router.navigateTo('tagihan')">
              <i class="fa-solid fa-file-invoice-dollar"></i> Bayar Tagihan
            </button>
            <button class="btn-modern btn-glass" onclick="router.navigateTo('pulsa')">
              <i class="fa-solid fa-mobile-screen"></i> Isi Pulsa
            </button>
            <button class="btn-modern btn-glass" onclick="openTopUpModal()">
              <i class="fa-solid fa-plus"></i> Top Up
            </button>
          </div>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="quick-stats">
        <div class="stat-card-modern">
          <div class="stat-icon-modern" style="background:#DBEAFE;color:#2563EB">
            <i class="fa-solid fa-receipt"></i>
          </div>
          <div>
            <div class="stat-value-modern">${totalTransaksi}</div>
            <div class="stat-label-modern">Total Transaksi</div>
          </div>
        </div>
        <div class="stat-card-modern">
          <div class="stat-icon-modern" style="background:#FEF3C7;color:#D97706">
            <i class="fa-solid fa-money-bill-wave"></i>
          </div>
          <div>
            <div class="stat-value-modern">${utils.formatRupiah(totalPengeluaran)}</div>
            <div class="stat-label-modern">Total Pengeluaran</div>
          </div>
        </div>
        <div class="stat-card-modern">
          <div class="stat-icon-modern" style="background:#D1FAE5;color:#059669">
            <i class="fa-solid fa-check-circle"></i>
          </div>
          <div>
            <div class="stat-value-modern">${totalTagihan + totalSpp + totalPulsa}</div>
            <div class="stat-label-modern">Transaksi Sukses</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Layanan Cepat -->
    <div class="section-header">
      <h3 class="section-title">Layanan Cepat</h3>
      <span class="section-sub">Pilih layanan yang ingin dibayar</span>
    </div>
    <div class="quick-access-grid-modern">
      ${billData.layananKategori.map(k => `
        <div class="quick-card-modern" onclick="router.navigateTo('tagihan')" style="--card-color:${kategoriColor[k.id] || '#0D9488'}">
          <div class="quick-icon-modern">
            <i class="fa-solid ${k.icon}"></i>
          </div>
          <div class="quick-info">
            <strong>${k.name}</strong>
            <small>Bayar sekarang</small>
          </div>
          <i class="fa-solid fa-chevron-right quick-arrow"></i>
        </div>
      `).join("")}
      <div class="quick-card-modern" onclick="router.navigateTo('spp')" style="--card-color:#EC4899">
        <div class="quick-icon-modern">
          <i class="fa-solid fa-graduation-cap"></i>
        </div>
        <div class="quick-info">
          <strong>Biaya Kuliah</strong>
          <small>Cek SPP & cicilan</small>
        </div>
        <i class="fa-solid fa-chevron-right quick-arrow"></i>
      </div>
      <div class="quick-card-modern" onclick="router.navigateTo('pulsa')" style="--card-color:#10B981">
        <div class="quick-icon-modern">
          <i class="fa-solid fa-mobile-screen"></i>
        </div>
        <div class="quick-info">
          <strong>Pulsa & Paket</strong>
          <small>Isi pulsa / kuota</small>
        </div>
        <i class="fa-solid fa-chevron-right quick-arrow"></i>
      </div>
    </div>

    <!-- Promo Banner Modern -->
    <div class="section-header">
      <h3 class="section-title">Promo Spesial</h3>
      <span class="section-sub">Jangan lewatkan penawaran ini</span>
    </div>
    <div class="promo-grid-modern">
      <div class="promo-card-modern promo-amber" onclick="router.navigateTo('pulsa')">
        <div class="promo-badge">HOT</div>
        <div class="promo-content">
          <h4>Diskon 10% Paket Data</h4>
          <p>Berlaku sampai 31 Desember 2025</p>
          <button class="promo-btn">Ambil Promo <i class="fa-solid fa-arrow-right"></i></button>
        </div>
        <i class="fa-solid fa-wifi promo-icon-bg"></i>
      </div>
      <div class="promo-card-modern promo-blue" onclick="router.navigateTo('tagihan')">
        <div class="promo-badge">NEW</div>
        <div class="promo-content">
          <h4>Bayar Tagihan Tanpa Denda</h4>
          <p>Hemat hingga Rp25.000</p>
          <button class="promo-btn">Bayar Sekarang <i class="fa-solid fa-arrow-right"></i></button>
        </div>
        <i class="fa-solid fa-file-invoice-dollar promo-icon-bg"></i>
      </div>
    </div>

    <!-- Recent Transactions -->
    ${recent.length > 0 ? `
      <div class="section-header">
        <h3 class="section-title">Transaksi Terakhir</h3>
        <a href="#riwayat" class="section-link" onclick="event.preventDefault();router.navigateTo('riwayat')">
          Lihat Semua <i class="fa-solid fa-arrow-right"></i>
        </a>
      </div>
      <div class="recent-list">
        ${recent.map(tx => {
          const iconMap = {
            tagihan: "fa-file-invoice-dollar",
            spp: "fa-graduation-cap",
            pulsa: "fa-mobile-screen"
          };
          const colorMap = {
            tagihan: "#3B82F6",
            spp: "#EC4899",
            pulsa: "#10B981"
          };
          return `
            <div class="recent-item">
              <div class="recent-icon" style="background:${colorMap[tx.type] || '#0D9488'}15;color:${colorMap[tx.type] || '#0D9488'}">
                <i class="fa-solid ${iconMap[tx.type] || 'fa-receipt'}"></i>
              </div>
              <div class="recent-info">
                <strong>${utils.escapeHtml(tx.description)}</strong>
                <small>${utils.formatDateTime(tx.date)} • ${tx.methodName}</small>
              </div>
              <div class="recent-amount">
                <span>-${utils.formatRupiah(tx.amount)}</span>
                <span class="badge badge-success">Sukses</span>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    ` : `
      <div class="empty-state">
        <i class="fa-solid fa-inbox"></i>
        <p>Belum ada transaksi. Yuk mulai bayar tagihan pertamamu!</p>
        <button class="btn btn-primary" onclick="router.navigateTo('tagihan')">
          <i class="fa-solid fa-file-invoice-dollar"></i> Bayar Tagihan
        </button>
      </div>
    `}
  `;

  // Toggle visibility saldo
  const toggleBtn = document.getElementById("toggleBalance");
  const balanceEl = document.getElementById("balanceAmount");
  if (toggleBtn && balanceEl) {
    let hidden = false;
    toggleBtn.addEventListener("click", () => {
      hidden = !hidden;
      balanceEl.textContent = hidden ? "••••••••" : utils.formatRupiah(st.balance);
      toggleBtn.innerHTML = hidden
        ? '<i class="fa-solid fa-eye-slash"></i>'
        : '<i class="fa-solid fa-eye"></i>';
    });
  }
}

/* ---------- Refresh semua view saat view berubah ---------- */
document.addEventListener("viewChanged", (e) => {
  const view = e.detail.view;
  if (view === "dashboard") renderDashboard();
  if (view === "tagihan") tagihan.render();
  if (view === "spp") spp.render();
  if (view === "pulsa") pulsa.render();
  if (view === "riwayat") riwayat.render();
});

/* ---------- Handle Dark Mode Toggle ---------- */
function initDarkMode() {
  const btn = document.getElementById("darkModeToggle");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const isDark = appState.toggleDarkMode();
    btn.innerHTML = isDark
      ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
      : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
  });
}

/* ---------- Mobile Menu Toggle (off-canvas drawer) ---------- */
function initMobileMenu() {
  const btn = document.getElementById("mobileMenuBtn");
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");

  if (!btn || !sidebar || !overlay) return;

  function openSidebar() {
    sidebar.classList.add("open");
    overlay.classList.add("active");
    btn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeSidebar() {
    sidebar.classList.remove("open");
    overlay.classList.remove("active");
    btn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  btn.addEventListener("click", () => {
    if (sidebar.classList.contains("open")) closeSidebar();
    else openSidebar();
  });

  overlay.addEventListener("click", closeSidebar);

  // Tutup saat nav item diklik (mobile)
  document.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", () => {
      if (window.innerWidth < 1024) closeSidebar();
    });
  });

  // Tutup via ESC
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebar.classList.contains("open")) {
      closeSidebar();
    }
  });
}

/* ---------- Top Up Saldo Modal ---------- */
function openTopUpModal() {
  const html = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title" id="modalTitle">Top Up Saldo</h2>
        <button class="modal-close" onclick="utils.closeModal()">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <p class="text-muted mb-2">Pilih nominal top up atau masukkan nominal custom:</p>

      <div class="nominal-grid mb-2" id="topupNominalGrid">
        ${[50000, 100000, 200000, 500000, 1000000].map(n => `
          <div class="nominal-card" data-nominal="${n}">
            ${utils.formatRupiah(n)}
          </div>
        `).join("")}
      </div>

      <div class="form-group">
        <label class="form-label">Atau masukkan nominal custom (Rp10.000 - Rp5.000.000)</label>
        <input type="number" id="inputTopupCustom" class="input"
               placeholder="Contoh: 750000" min="10000" max="5000000" step="10000">
        <div class="form-error hidden" id="errorTopup"></div>
      </div>

      <button class="btn btn-primary btn-block" id="btnProsesTopup">
        <i class="fa-solid fa-wallet"></i> Top Up Sekarang
      </button>
    </div>
  `;
  utils.openModal(html);

  let selectedNominal = null;

  // Event pilih nominal
  document.querySelectorAll("#topupNominalGrid .nominal-card").forEach(card => {
    card.addEventListener("click", () => {
      selectedNominal = Number(card.dataset.nominal);
      document.querySelectorAll("#topupNominalGrid .nominal-card").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      document.getElementById("inputTopupCustom").value = "";
    });
  });

  // Event input custom
  document.getElementById("inputTopupCustom").addEventListener("input", (e) => {
    const val = Number(e.target.value);
    if (val) {
      selectedNominal = val;
      document.querySelectorAll("#topupNominalGrid .nominal-card").forEach(c => c.classList.remove("selected"));
    }
  });

  // Event proses
  document.getElementById("btnProsesTopup").addEventListener("click", async () => {
    const errEl = document.getElementById("errorTopup");
    errEl.classList.add("hidden");

    if (!selectedNominal) {
      errEl.textContent = "Pilih nominal atau masukkan nominal custom";
      errEl.classList.remove("hidden");
      return;
    }

    if (selectedNominal < 10000) {
      errEl.textContent = "Minimal top up Rp10.000";
      errEl.classList.remove("hidden");
      return;
    }

    if (selectedNominal > 5000000) {
      errEl.textContent = "Maksimal top up Rp5.000.000";
      errEl.classList.remove("hidden");
      return;
    }

    utils.closeModal();
    utils.showLoading("Memproses top up...");
    await utils.simulateApi(1200);

    appState.updateBalance(selectedNominal);
    utils.hideLoading();
    utils.showToast(`Top up ${utils.formatRupiah(selectedNominal)} berhasil!`, "success");

    // Re-render dashboard
    renderDashboard();
  });
}

/* ---------- Inisialisasi utama ---------- */
function initApp() {
  // 1. Load state dari localStorage
  appState.load();
  appState.applyDarkMode();

  // 2. Update saldo display
  appState.refreshBalanceDisplay();

  // 3. Init dark mode toggle
  initDarkMode();

  // 4. Init mobile menu (off-canvas drawer)
  initMobileMenu();

  // 5. Init router (navigasi SPA antar view)
  router.init();

  // 6. Render dashboard awal
  renderDashboard();

  // 7. Render view lain saat pertama kali diakses
  //    (ditangani oleh event viewChanged di app.js)

  // 8. Update icon dark mode sesuai state tersimpan
  const darkBtn = document.getElementById("darkModeToggle");
  if (darkBtn) {
    const isDark = appState.get().darkMode;
    darkBtn.innerHTML = isDark
      ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
      : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
  }

  // 9. Log info
  console.log("%cEdoPayAll", "color:#0D9488;font-size:20px;font-weight:bold");
  console.log("%cNIM: 231011401035", "color:#64748B;font-size:12px");
  console.log("%cAplikasi siap digunakan! 🚀", "color:#10B981;font-size:12px");
}

/* ---------- Jalankan saat DOM ready ---------- */
document.addEventListener("DOMContentLoaded", initApp);