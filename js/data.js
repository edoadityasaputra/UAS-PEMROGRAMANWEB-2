/* ============================================
   EdoPayAll - data.js
   Data dummy: PLN, PDAM, Internet, Seminar, SPP, Provider
   NIM: 231011401035
   ============================================ */

const billData = {

  /* ---------- PLN (Listrik) — 5 nomor ---------- */
  pln: {
    "123456789012": {
      name: "Edo",
      address: "Jl. Merdeka No. 10, Jakarta Pusat",
      period: "November 2025",
      amount: 245000,
      penalty: 5000,
      dueDate: "2025-12-20",
      power: "1300 VA"
    },
    "234567890123": {
      name: "Aditya",
      address: "Jl. Sudirman No. 25, Bandung",
      period: "November 2025",
      amount: 187500,
      penalty: 0,
      dueDate: "2025-12-20",
      power: "900 VA"
    },
    "345678901234": {
      name: "Saputra",
      address: "Jl. Diponegoro No. 8, Surabaya",
      period: "November 2025",
      amount: 412000,
      penalty: 10000,
      dueDate: "2025-12-18",
      power: "2200 VA"
    },
    "456789012345": {
      name: "Dewi Lestari",
      address: "Jl. Gatot Subroto No. 15, Medan",
      period: "November 2025",
      amount: 320000,
      penalty: 0,
      dueDate: "2025-12-20",
      power: "1300 VA"
    },
    "567890123456": {
      name: "Rudi Hartono",
      address: "Jl. Ahmad Yani No. 3, Semarang",
      period: "November 2025",
      amount: 156000,
      penalty: 0,
      dueDate: "2025-12-20",
      power: "450 VA"
    }
  },

  /* ---------- PDAM — 3 nomor ---------- */
  pdam: {
    "800123456789": {
      name: "Edo",
      address: "Jl. Merdeka No. 10, Jakarta Pusat",
      period: "November 2025",
      amount: 85000,
      penalty: 0,
      dueDate: "2025-12-15"
    },
    "800234567890": {
      name: "Aditya",
      address: "Jl. Sudirman No. 25, Bandung",
      period: "November 2025",
      amount: 72000,
      penalty: 3000,
      dueDate: "2025-12-15"
    },
    "800345678901": {
      name: "Saputra",
      address: "Jl. Diponegoro No. 8, Surabaya",
      period: "November 2025",
      amount: 95000,
      penalty: 0,
      dueDate: "2025-12-15"
    }
  },

  /* ---------- Internet — 3 nomor ---------- */
  internet: {
    "900123456789": {
      name: "Edo",
      address: "Jl. Merdeka No. 10, Tangerang Selatan",
      period: "November 2025",
      amount: 350000,
      penalty: 0,
      dueDate: "2025-12-10",
      provider: "IndiHome"
    },
    "900234567890": {
      name: "Aditya",
      address: "Jl. Sudirman No. 25, Bandung",
      period: "November 2025",
      amount: 300000,
      penalty: 15000,
      dueDate: "2025-12-10",
      provider: "Biznet"
    },
    "900345678901": {
      name: "Indriyani",
      address: "Jl. Gatot Subroto No. 15, Medan",
      period: "November 2025",
      amount: 275000,
      penalty: 0,
      dueDate: "2025-12-10",
      provider: "First Media"
    }
  },

  /* ---------- Seminar / Event — 3 kode alphanumeric ---------- */
  seminar: {
    "SEM2025A1": {
      name: "Edo Aditya Saputra",
      address: "Universitas Pamulang",
      period: "Seminar Nasional 2025",
      amount: 150000,
      penalty: 0,
      dueDate: "2025-12-25",
      event: "Seminar Nasional Teknologi & Inovasi 2025"
    },
    "SEM2025B2": {
      name: "Edo Aditya Saputra",
      address: "Universitas Pamulang",
      period: "Workshop UI/UX 2025",
      amount: 200000,
      penalty: 0,
      dueDate: "2025-12-28",
      event: "Workshop UI/UX Design 2025"
    },
    "SEM2025C3": {
      name: "Edo Aditya Saputra",
      address: "Universitas Pamulang",
      period: "Konferensi AI 2025",
      amount: 250000,
      penalty: 0,
      dueDate: "2025-12-30",
      event: "Konferensi Artificial Intelligence 2025"
    }
  },

  /* ---------- SPP / Biaya Kuliah — 3 NIM, 6-8 cicilan ---------- */
  spp: {
    "231011401035": [
      { id: 1, desc: "SPP Semester Ganjil 2025/2026 - Cicilan 1", amount: 2500000, status: "unpaid", semester: "20251" },
      { id: 2, desc: "SPP Semester Ganjil 2025/2026 - Cicilan 2", amount: 2500000, status: "unpaid", semester: "20251" },
      { id: 3, desc: "SPP Semester Ganjil 2025/2026 - Cicilan 3", amount: 2500000, status: "paid", semester: "20251" },
      { id: 4, desc: "SPP Semester Genap 2025/2026 - Cicilan 1", amount: 2500000, status: "unpaid", semester: "20252" },
      { id: 5, desc: "Biaya Praktikum Jaringan Komputer", amount: 750000, status: "unpaid", semester: "20251" },
      { id: 6, desc: "Biaya Praktikum Pemrograman Web", amount: 500000, status: "unpaid", semester: "20252" },
      { id: 7, desc: "Biaya UTS Semester Ganjil 2025/2026", amount: 1250000, status: "unpaid", semester: "20251" },
      { id: 8, desc: "Biaya UAS Semester Ganjil 2025/2026", amount: 1250000, status: "unpaid", semester: "20251" }
    ],
    "231011401036": [
      { id: 1, desc: "SPP Semester Ganjil 2025/2026 - Cicilan 1", amount: 3000000, status: "paid", semester: "20251" },
      { id: 2, desc: "SPP Semester Ganjil 2025/2026 - Cicilan 2", amount: 3000000, status: "unpaid", semester: "20251" },
      { id: 3, desc: "SPP Semester Ganjil 2025/2026 - Cicilan 3", amount: 3000000, status: "unpaid", semester: "20251" },
      { id: 4, desc: "SPP Semester Genap 2025/2026 - Cicilan 1", amount: 3000000, status: "unpaid", semester: "20252" },
      { id: 5, desc: "Biaya Praktikum Basis Data", amount: 600000, status: "unpaid", semester: "20252" },
      { id: 6, desc: "Biaya UTS Semester Ganjil 2025/2026", amount: 1500000, status: "unpaid", semester: "20251" }
    ],
    "231011401037": [
      { id: 1, desc: "SPP Semester Ganjil 2025/2026 - Cicilan 1", amount: 2200000, status: "unpaid", semester: "20251" },
      { id: 2, desc: "SPP Semester Ganjil 2025/2026 - Cicilan 2", amount: 2200000, status: "unpaid", semester: "20251" },
      { id: 3, desc: "SPP Semester Ganjil 2025/2026 - Cicilan 3", amount: 2200000, status: "unpaid", semester: "20251" },
      { id: 4, desc: "Biaya Praktikum Pemrograman Web", amount: 500000, status: "unpaid", semester: "20251" },
      { id: 5, desc: "Biaya UTS Semester Ganjil 2025/2026", amount: 1000000, status: "unpaid", semester: "20251" },
      { id: 6, desc: "Biaya UAS Semester Ganjil 2025/2026", amount: 1000000, status: "unpaid", semester: "20251" },
      { id: 7, desc: "Biaya Kegiatan Kemahasiswaan", amount: 300000, status: "paid", semester: "20251" }
    ]
  },

  /* ---------- Kode Tagihan khusus ---------- */
  kodeTagihan: {
    "986248962486438": {
      nim: "231011401035",
      nama: "Edo Aditya Saputra",
      tagihan: "Tagihan UTS",
      semester: "20252",
      jumlah: 1250000,
      status: "unpaid"
    },
    "986248962486439": {
      nim: "231011401035",
      nama: "Edo Aditya Saputra",
      tagihan: "Tagihan UAS",
      semester: "20252",
      jumlah: 1250000,
      status: "unpaid"
    },
    "986248962486440": {
      nim: "231011401036",
      nama: "Diyan Indriyani",
      tagihan: "Tagihan UTS",
      semester: "20252",
      jumlah: 1500000,
      status: "unpaid"
    }
  },

  /* ---------- Provider Pulsa & Prefix ---------- */
  providers: {
    Telkomsel: {
      prefix: ["0811", "0812", "0813", "0821", "0822", "0823", "0851", "0852", "0853"],
      color: "#E11D48"
    },
    XL: {
      prefix: ["0817", "0818", "0819", "0859", "0877", "0878"],
      color: "#2563EB"
    },
    Indosat: {
      prefix: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"],
      color: "#F59E0B"
    },
    Tri: {
      prefix: ["0895", "0896", "0897", "0898", "0899"],
      color: "#7C3AED"
    },
    Smartfren: {
      prefix: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"],
      color: "#DC2626"
    },
    Axis: {
      prefix: ["0831", "0832", "0833", "0838"],
      color: "#9333EA"
    }
  },

  /* ---------- Nominal Pulsa ---------- */
  nominalPulsa: [10000, 25000, 50000, 100000, 200000],

  /* ---------- Paket Data Populer ---------- */
  paketData: [
    { id: "pd1", name: "1 GB / 1 Hari", price: 5000, desc: "Kuota utama 1 GB" },
    { id: "pd2", name: "3 GB / 7 Hari", price: 15000, desc: "Kuota utama 3 GB" },
    { id: "pd3", name: "8 GB / 30 Hari", price: 35000, desc: "Kuota utama 8 GB" },
    { id: "pd4", name: "15 GB / 30 Hari", price: 55000, desc: "Kuota utama 15 GB" },
    { id: "pd5", name: "25 GB / 30 Hari", price: 85000, desc: "Kuota utama 25 GB" },
    { id: "pd6", name: "50 GB / 30 Hari", price: 150000, desc: "Kuota utama 50 GB" }
  ],

  /* ---------- Kategori Layanan (untuk dashboard) ---------- */
  layananKategori: [
    { id: "pln", name: "Listrik PLN", icon: "fa-bolt", color: "amber" },
    { id: "pdam", name: "PDAM", icon: "fa-droplet", color: "blue" },
    { id: "internet", name: "Internet", icon: "fa-wifi", color: "teal" },
    { id: "seminar", name: "Seminar/Event", icon: "fa-calendar-check", color: "purple" }
  ],

  /* ---------- Contoh Nomor HP per Provider (untuk box contoh di pulsa) ---------- */
  contohNomorHP: {
    Telkomsel: "081234567890",
    XL: "081712345678",
    Indosat: "081412345678",
    Tri: "089612345678",
    Smartfren: "088112345678",
    Axis: "083112345678"
  }
};

/* ---------- Helper: Ambil daftar contoh nomor ---------- */
billData.getSampleNumbers = function(kategori) {
  if (kategori === "seminar") return Object.keys(billData.seminar);
  if (kategori === "spp") return Object.keys(billData.spp);
  const data = billData[kategori];
  return data ? Object.keys(data) : [];
};

/* ---------- Helper: Ambil daftar contoh nomor HP ---------- */
billData.getSamplePhones = function() {
  return Object.entries(billData.contohNomorHP).map(([provider, phone]) => ({
    provider,
    phone,
    color: billData.providers[provider]?.color || "#0D9488"
  }));
};

/* ---------- Helper: Ambil daftar contoh kode tagihan ---------- */
billData.getSampleKodeTagihan = function() {
  return Object.keys(billData.kodeTagihan);
};

/* Ekspor ke global window */
window.billData = billData;