/* ============================================
   EdoPayAll - riwayat.js
   Tabel riwayat transaksi + filter + clear + chart
   NIM: 231011401035
   ============================================ */

let riwayatFilter = "all";
let riwayatSearch = "";
let chartInstance = null;

/* ---------- Render halaman riwayat ---------- */
function renderRiwayatPage() {
  const container = document.getElementById("view-riwayat");
  if (!container) return;

  container.innerHTML = `
    <div class="card mb-3">
      <div class="filter-bar">
        <input type="text" id="searchRiwayat" class="input"
               placeholder="Cari ID / deskripsi..." value="${utils.escapeHtml(riwayatSearch)}">
        <select id="filterRiwayat" class="input" style="max-width:200px">
          <option value="all" ${riwayatFilter === "all" ? "selected" : ""}>Semua Kategori</option>
          <option value="tagihan" ${riwayatFilter === "tagihan" ? "selected" : ""}>Tagihan</option>
          <option value="spp" ${riwayatFilter === "spp" ? "selected" : ""}>SPP</option>
          <option value="pulsa" ${riwayatFilter === "pulsa" ? "selected" : ""}>Pulsa</option>
        </select>
        <button class="btn btn-danger" id="btnClearRiwayat">
          <i class="fa-solid fa-trash"></i> Clear Riwayat
        </button>
      </div>
      <div id="riwayatTable"></div>
    </div>

    <div class="card">
      <h2 class="card-title">Statistik Pengeluaran</h2>
      <div class="chart-container">
        <canvas id="chartRiwayat"></canvas>
      </div>
    </div>
  `;

  document.getElementById("searchRiwayat").addEventListener("input", (e) => {
    riwayatSearch = e.target.value;
    renderRiwayatTable();
  });
  document.getElementById("filterRiwayat").addEventListener("change", (e) => {
    riwayatFilter = e.target.value;
    renderRiwayatTable();
    renderChart();
  });
  document.getElementById("btnClearRiwayat").addEventListener("click", handleClearRiwayat);

  renderRiwayatTable();
  renderChart();
}

/* ---------- Filter data ---------- */
function getFilteredHistory() {
  let list = appState.get().history;

  if (riwayatFilter !== "all") {
    list = list.filter(tx => tx.type === riwayatFilter);
  }

  if (riwayatSearch.trim()) {
    const q = riwayatSearch.toLowerCase();
    list = list.filter(tx =>
      (tx.id || "").toLowerCase().includes(q) ||
      (tx.description || "").toLowerCase().includes(q) ||
      (tx.customerName || "").toLowerCase().includes(q)
    );
  }

  return list;
}

/* ---------- Render tabel ---------- */
function renderRiwayatTable() {
  const container = document.getElementById("riwayatTable");
  if (!container) return;

  const list = getFilteredHistory();

  if (list.length === 0) {
    container.innerHTML = `
      <div class="text-center" style="padding:40px 20px;color:var(--text-muted)">
        <i class="fa-solid fa-inbox" style="font-size:2.5rem;margin-bottom:12px;opacity:0.5"></i>
        <p>Belum ada transaksi${riwayatFilter !== "all" ? " pada kategori ini" : ""}.</p>
      </div>
    `;
    return;
  }

  const badgeColor = {
    tagihan: "badge-info",
    spp: "badge-warning",
    pulsa: "badge-success"
  };

  container.innerHTML = `
    <div style="overflow-x:auto">
      <table class="table">
        <thead>
          <tr>
            <th>Tanggal</th>
            <th>ID</th>
            <th>Kategori</th>
            <th>Deskripsi</th>
            <th>Metode</th>
            <th style="text-align:right">Jumlah</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${list.map(tx => `
            <tr>
              <td>${utils.formatDateTime(tx.date)}</td>
              <td><code style="font-size:0.8rem">${tx.id}</code></td>
              <td><span class="badge ${badgeColor[tx.type] || "badge-info"}">${tx.type}</span></td>
              <td>${utils.escapeHtml(tx.description)}</td>
              <td>${tx.methodName}</td>
              <td style="text-align:right;font-weight:700">${utils.formatRupiah(tx.amount)}</td>
              <td><span class="badge badge-success">Sukses</span></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* ---------- Render chart statistik ---------- */
function renderChart() {
  const canvas = document.getElementById("chartRiwayat");
  if (!canvas || typeof Chart === "undefined") return;

  // Destroy chart lama
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  const list = getFilteredHistory();
  const totals = { tagihan: 0, spp: 0, pulsa: 0 };
  list.forEach(tx => {
    if (totals[tx.type] !== undefined) totals[tx.type] += tx.amount;
  });

  const labels = ["Tagihan", "SPP", "Pulsa"];
  const data = [totals.tagihan, totals.spp, totals.pulsa];

  if (data.every(v => v === 0)) {
    return;
  }

  chartInstance = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: ["#3B82F6", "#F59E0B", "#10B981"],
        borderWidth: 0,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            padding: 16,
            font: { family: "Plus Jakarta Sans", size: 12 }
          }
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.label}: ${utils.formatRupiah(ctx.parsed)}`
          }
        }
      }
    }
  });
}

/* ---------- Handle clear riwayat ---------- */
function handleClearRiwayat() {
  const total = appState.get().history.length;
  if (total === 0) {
    showToast("Riwayat sudah kosong", "info");
    return;
  }

  const html = `
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">Konfirmasi Hapus</h2>
        <button class="modal-close" onclick="utils.closeModal()">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <p class="mb-2">Yakin ingin menghapus <strong>${total}</strong> transaksi dari riwayat?</p>
      <p class="text-muted mb-3" style="font-size:0.85rem">Tindakan ini tidak dapat dibatalkan.</p>
      <div style="display:flex;gap:8px">
        <button class="btn btn-ghost" onclick="utils.closeModal()" style="flex:1">Batal</button>
        <button class="btn btn-danger" id="btnKonfirmasiClear" style="flex:1">
          <i class="fa-solid fa-trash"></i> Hapus
        </button>
      </div>
    </div>
  `;
  utils.openModal(html);

  document.getElementById("btnKonfirmasiClear").addEventListener("click", () => {
    appState.clearHistory();
    utils.closeModal();
    showToast("Riwayat berhasil dihapus", "success");
    renderRiwayatTable();
    renderChart();
  });
}

/* ---------- Ekspor ke global window ---------- */
window.riwayat = {
  render: renderRiwayatPage
};