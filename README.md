# EdoPayAll

## Deskripsi

EdoPayAll adalah aplikasi web simulasi pembayaran multi-layanan untuk mengecek dan membayar tagihan, biaya kuliah, pulsa, serta paket data. Aplikasi dibuat dengan HTML, CSS, dan JavaScript tanpa proses build atau backend; data transaksi dan preferensi disimpan di browser.

> Pembayaran di aplikasi ini hanya simulasi menggunakan data contoh, bukan transaksi sungguhan.

## Cara Menjalankan

1. Unduh atau clone repositori ini.
2. Buka file `index.html` langsung di browser.

Tidak perlu instalasi atau server lokal. Koneksi internet diperlukan untuk memuat beberapa pustaka dan font dari CDN.

## Fitur

- Dashboard dengan saldo simulasi, ringkasan transaksi, layanan cepat, dan promo.
- Top up saldo dengan nominal pilihan atau nominal khusus.
- Cek dan bayar tagihan PLN, PDAM, internet, serta seminar/event.
- Cek tagihan biaya kuliah berdasarkan NIM dan kode tagihan; pilih beberapa cicilan sekaligus.
- Pembelian pulsa dan paket data untuk Telkomsel, XL, Indosat, Tri, Smartfren, dan Axis, termasuk deteksi provider otomatis.
- Pilihan metode pembayaran simulasi: Virtual Account, QRIS, dan pembayaran melalui teller.
- Bukti pembayaran yang dapat dicetak atau diunduh sebagai PDF.
- Riwayat transaksi dengan pencarian, filter kategori, statistik pengeluaran, dan opsi hapus riwayat.
- Penyimpanan saldo, riwayat, status cicilan, dan preferensi dark mode di `localStorage`.
- Tampilan responsif untuk desktop dan perangkat mobile.

## Screenshot

### Desktop

**1. Beranda — ringkasan saldo dan layanan utama**

![1. Beranda: saldo, statistik transaksi, dan layanan cepat](screenshots/desktop/1BERANDA1.png)

**2. Beranda — promo dan transaksi terbaru**

![2. Beranda: promo spesial dan transaksi terakhir](screenshots/desktop/2BERANDA2.png)

**3. Bayar tagihan — memilih kategori layanan**

![3. Bayar tagihan: pilihan PLN, PDAM, Internet, dan Seminar/Event](screenshots/desktop/3BAYARTAGIHAN.png)

**4. Cek tagihan — detail tagihan pelanggan**

![4. Cek tagihan: nomor pelanggan dan rincian tagihan](screenshots/desktop/4CEKTAGIHAN.png)

**5. Bukti pembayaran — cetak atau unduh PDF**

![5. Bukti pembayaran tagihan dengan opsi cetak dan PDF](screenshots/desktop/5BAYARTAGIHAN2.png)

**6. Biaya kuliah — daftar cicilan dan status pembayaran**

![6. Biaya kuliah: daftar cicilan semester dan status lunas](screenshots/desktop/6BAYARKULIAH.png)

**7. Cek biaya kuliah — masukkan NIM atau kode tagihan**

![7. Cek biaya kuliah: formulir NIM dan kode tagihan](screenshots/desktop/7CEKBAYARKULIAH.png)

**8. Pulsa dan paket data — pilih provider dan produk**

![8. Pulsa dan paket data: pilihan provider, nomor tujuan, dan tab produk](screenshots/desktop/8PULSAPAKET.png)

**9. Cek nomor dan pilih pulsa — deteksi provider otomatis**

![9. Cek nomor dan pilih pulsa: provider terdeteksi dan pilihan nominal](screenshots/desktop/9CEKNOMOR.png)

**10. Beli pulsa — ringkasan pembelian dan metode pembayaran**

![10. Beli pulsa: ringkasan pembelian dan pilihan metode pembayaran](screenshots/desktop/10%20CEK%20BELI%20PULSA.png)

**11. Riwayat transaksi — pencarian, filter, dan statistik pengeluaran**

![11. Riwayat transaksi: tabel transaksi dan grafik pengeluaran](screenshots/desktop/11RIWAYAT.png)