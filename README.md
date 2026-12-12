# web-toko-sembako
Website Toko Sembako
# PRETY BERKAH JAYA - Inventory & Sales Management Toko Sembako

Tugas UAS Pemrograman Web 1. Website statis (tanpa backend) bertema **Soft Lilac Aesthetic**.

## Cara menjalankan
1. Ekstrak file ZIP.
2. Buka `index.html` dengan dua kali klik (Chrome, Edge, Firefox, atau Safari terbaru).
3. Tidak perlu internet, server, atau instalasi: jQuery dan font Poppins sudah ada di dalam folder.

Data produk & transaksi disimpan di LocalStorage browser sehingga tetap ada setelah refresh.
Untuk mengembalikan data awal, klik **Kembalikan data contoh** di halaman Produk.

## Pembayaran & struk (halaman Transaksi)
1. Pilih produk, tambahkan ke keranjang; total belanja dihitung otomatis.
2. Isi **Uang pembayaran**. Kembalian tampil otomatis; jika uang kurang muncul peringatan dan transaksi tidak bisa disimpan.
3. Klik **Simpan Transaksi**, konfirmasi, lalu **struk** tampil (no. transaksi, tanggal, barang, jumlah, harga, subtotal, total, uang pembayaran, kembalian).
4. Transaksi baru menyimpan `bayar` dan `kembalian` di LocalStorage. Transaksi lama (tanpa data bayar) tetap tampil dan tidak diubah.

## Struktur folder
```
prety-berkah-jaya/
├── index.html        Dashboard (ringkasan, stok menipis, transaksi terakhir)
├── produk.html       Kelola produk (tambah, edit, hapus, cari, tambah stok)
├── transaksi.html    Kasir: keranjang, total otomatis, simpan, riwayat
├── css/style.css     Seluruh desain + responsif
├── js/main.js        Data LocalStorage, format Rupiah, navigasi, toast, dialog, Dashboard
├── js/produk.js      Logika halaman Produk
├── js/transaksi.js   Logika halaman Transaksi
├── js/jquery.min.js  jQuery 3 (lokal)
└── assets/           Font Poppins & favicon
```

## Pemenuhan ketentuan UAS
| Ketentuan | Implementasi |
|---|---|
| 3 halaman terhubung | index, produk, transaksi (navigasi sidebar / menu bawah di HP) |
| Function | `hitungTotal`, `statusStok`, `validasiFormProduk`, `simpanTransaksi`, dll. |
| Selection | `if / else if` dan `switch` (status stok, validasi, aksi tombol, sapaan) |
| Looping | `for...of`, `forEach`, `map`, `filter`, `reduce`, jQuery `.each()` |
| Object | data produk/transaksi, `KUNCI`, `MENU`, `IKON`, `statusStok()` |
| DOM & EventListener | `addEventListener` (submit, click, input, change), event delegation |
| jQuery | pencarian produk + filter kategori (`produk.js`, fungsi `terapkanFilter`) |
| Validasi form | form produk, tambah stok, dan tambah ke keranjang (pesan error per kolom) |
| CSS responsif | media query 1100 / 960 / 860 / 760 / 480 px |
| LocalStorage | kunci `pbj_produk` dan `pbj_transaksi`, dipakai bersama semua halaman |
