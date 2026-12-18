/* ============================================
   EdoPayAll - router.js
   Navigasi SPA antar view (dashboard, tagihan, spp, pulsa, riwayat)
   NIM: 231011401035
   ============================================ */

const VIEW_TITLES = {
  dashboard: "Beranda",
  tagihan: "Bayar Tagihan",
  spp: "Biaya Kuliah",
  pulsa: "Pulsa & Paket Data",
  riwayat: "Riwayat Transaksi"
};

let currentView = "dashboard";

/* ---------- Navigasi ke view tertentu ---------- */
function navigateTo(viewName) {
  if (!VIEW_TITLES[viewName]) {
    console.warn("View tidak dikenal:", viewName);
    return;
  }

  // Update nav item active
  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.toggle("active", item.dataset.view === viewName);
  });

  // Update view section
  document.querySelectorAll(".view").forEach(section => {
    section.classList.toggle("active", section.id === `view-${viewName}`);
  });

  // Update page title
  const titleEl = document.getElementById("pageTitle");
  if (titleEl) titleEl.textContent = VIEW_TITLES[viewName];

  // Update hash tanpa trigger scroll
  if (location.hash !== `#${viewName}`) {
    history.replaceState(null, "", `#${viewName}`);
  }

  currentView = viewName;

  // Scroll ke atas
  window.scrollTo({ top: 0, behavior: "smooth" });

  // Trigger event khusus per view (untuk refresh data)
  document.dispatchEvent(new CustomEvent("viewChanged", { detail: { view: viewName } }));
}

/* ---------- Inisialisasi router ---------- */
function initRouter() {
  // Klik nav item
  document.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo(item.dataset.view);
    });
  });

  // Baca hash saat load
  const hash = location.hash.replace("#", "");
  if (hash && VIEW_TITLES[hash]) {
    navigateTo(hash);
  } else {
    navigateTo("dashboard");
  }

  // Handle back/forward browser
  window.addEventListener("hashchange", () => {
    const h = location.hash.replace("#", "");
    if (h && VIEW_TITLES[h] && h !== currentView) {
      navigateTo(h);
    }
  });
}

/* ---------- Ekspor ke global window ---------- */
window.router = {
  navigateTo,
  init: initRouter,
  getCurrent: () => currentView
};