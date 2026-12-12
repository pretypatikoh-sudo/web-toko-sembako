'use strict';

/* ==========================================================
   PRETY BERKAH JAYA - main.js
   Dipakai di SEMUA halaman: data (LocalStorage), format,
   layout/navigasi, toast, dialog konfirmasi, dan Dashboard.
   ========================================================== */

/* ---------- Konfigurasi (object) ---------- */
const KUNCI = { produk: 'pbj_produk', transaksi: 'pbj_transaksi' };
const BATAS_STOK_MENIPIS = 10;
const KATEGORI = ['Beras', 'Minyak Goreng', 'Gula & Pemanis', 'Telur', 'Tepung', 'Mie & Pasta', 'Bumbu Dapur', 'Minuman', 'Lainnya'];
const MENU = [
  { href: 'index.html', halaman: 'dashboard', label: 'Dashboard', ikon: 'home' },
  { href: 'produk.html', halaman: 'produk', label: 'Produk', ikon: 'box' },
  { href: 'transaksi.html', halaman: 'transaksi', label: 'Transaksi', ikon: 'cart' }
];

/* ---------- Ikon SVG (satu gaya garis agar konsisten) ---------- */
const IKON = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L21 7H6"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9 8h6M9 12h6"/>',
  wallet: '<rect x="2" y="6" width="20" height="13" rx="3"/><path d="M2 10h20"/><circle cx="17" cy="14.5" r="1"/>',
  alert: '<path d="M12 3l10 18H2L12 3z"/><path d="M12 10v5M12 18h.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/><path d="M10 11v5M14 11v5"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  basket: '<path d="M3 10h18l-2 10H5L3 10z"/><path d="M8 10l3-6M16 10l-3-6"/>'
};

function ikon(nama, ukuran = 20) {
  return `<svg class="ikon" width="${ukuran}" height="${ukuran}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[nama] || ''}</svg>`;
}

// Mengganti <span data-ikon="nama"> dengan SVG-nya
function pasangIkon(akar = document) {
  akar.querySelectorAll('[data-ikon]').forEach((el) => {
    el.innerHTML = ikon(el.dataset.ikon, Number(el.dataset.ukuran) || 20);
  });
}

/* ---------- Helper umum ---------- */
const pemformatAngka = new Intl.NumberFormat('id-ID');
const formatRupiah = (angka) => 'Rp ' + pemformatAngka.format(Math.round(angka));

function formatWaktu(iso) {
  return new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// Mencegah teks buatan pengguna dibaca sebagai HTML
function esc(teks) {
  const peta = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(teks).replace(/[&<>"']/g, (c) => peta[c]);
}

function setTeks(id, teks) {
  const el = document.getElementById(id);
  if (el) el.textContent = teks;
}

/* ---------- LocalStorage (satu sumber data untuk semua halaman) ---------- */
const cadanganMemori = {}; // dipakai hanya bila LocalStorage diblokir browser

function bacaData(kunci) {
  try {
    const mentah = localStorage.getItem(kunci);
    return mentah === null ? null : JSON.parse(mentah);
  } catch (err) {
    return kunci in cadanganMemori ? cadanganMemori[kunci] : null;
  }
}

function simpanData(kunci, nilai) {
  cadanganMemori[kunci] = nilai;
  try {
    localStorage.setItem(kunci, JSON.stringify(nilai));
  } catch (err) { /* penyimpanan penuh/diblokir: data tetap ada di memori sesi ini */ }
}

const ambilProduk = () => bacaData(KUNCI.produk) || [];
const tulisProduk = (daftar) => simpanData(KUNCI.produk, daftar);
const ambilTransaksi = () => bacaData(KUNCI.transaksi) || [];
const tulisTransaksi = (daftar) => simpanData(KUNCI.transaksi, daftar);

/* ---------- Logika bersama ---------- */
// Status stok: habis / menipis / aman
function statusStok(stok) {
  if (stok <= 0) return { kelas: 'badge-bad', label: 'Habis' };
  if (stok <= BATAS_STOK_MENIPIS) return { kelas: 'badge-warn', label: 'Menipis' };
  return { kelas: 'badge-ok', label: 'Aman' };
}

function hitungTotal(daftarItem) {
  let total = 0;
  for (const item of daftarItem) {
    total += item.harga * item.jumlah;
  }
  return total;
}

function hitungJumlahBarang(daftarItem) {
  return daftarItem.reduce((jumlah, item) => jumlah + item.jumlah, 0);
}

function buatItem(produk, jumlah) {
  return { idProduk: produk.id, nama: produk.nama, harga: produk.harga, jumlah, subtotal: produk.harga * jumlah };
}

// bayar bersifat opsional: transaksi lama (tanpa pembayaran) tetap valid
function buatTransaksi(id, waktuISO, daftarItem, bayar) {
  const transaksi = {
    id,
    kode: 'TRX-' + String(id).padStart(4, '0'),
    waktu: waktuISO,
    item: daftarItem,
    total: hitungTotal(daftarItem)
  };
  if (typeof bayar === 'number') {
    transaksi.bayar = bayar;
    transaksi.kembalian = bayar - transaksi.total;
  }
  return transaksi;
}

/* ---------- Data contoh (muncul saat pertama kali dibuka) ---------- */
function resetDataContoh() {
  const produk = [
    { id: 1, nama: 'Beras Premium 5 kg', kategori: 'Beras', harga: 72000, stok: 25 },
    { id: 2, nama: 'Beras Medium 5 kg', kategori: 'Beras', harga: 64000, stok: 30 },
    { id: 3, nama: 'Minyak Goreng 1 L', kategori: 'Minyak Goreng', harga: 18000, stok: 40 },
    { id: 4, nama: 'Minyak Goreng 2 L', kategori: 'Minyak Goreng', harga: 35000, stok: 18 },
    { id: 5, nama: 'Gula Pasir 1 kg', kategori: 'Gula & Pemanis', harga: 17500, stok: 30 },
    { id: 6, nama: 'Telur Ayam 1 kg', kategori: 'Telur', harga: 28000, stok: 8 },
    { id: 7, nama: 'Tepung Terigu 1 kg', kategori: 'Tepung', harga: 13000, stok: 22 },
    { id: 8, nama: 'Mie Instan Goreng', kategori: 'Mie & Pasta', harga: 3500, stok: 120 },
    { id: 9, nama: 'Mie Instan Kuah Soto', kategori: 'Mie & Pasta', harga: 3300, stok: 96 },
    { id: 10, nama: 'Kecap Manis 275 ml', kategori: 'Bumbu Dapur', harga: 14000, stok: 6 },
    { id: 11, nama: 'Garam Dapur 250 g', kategori: 'Bumbu Dapur', harga: 3000, stok: 50 },
    { id: 12, nama: 'Teh Celup Isi 25', kategori: 'Minuman', harga: 9500, stok: 35 },
    { id: 13, nama: 'Susu Kental Manis 370 g', kategori: 'Minuman', harga: 13500, stok: 4 },
    { id: 14, nama: 'Kopi Sachet Hitam', kategori: 'Minuman', harga: 1500, stok: 60 }
  ];
  tulisProduk(produk);

  // Riwayat contoh: [jam yang lalu, [[idProduk, jumlah], ...]]
  const jam = 3600 * 1000;
  const contoh = [
    [50, [[1, 2], [3, 1], [5, 2]]],
    [26, [[8, 10], [6, 1], [7, 2]]],
    [3, [[4, 1], [11, 2], [12, 1]]]
  ];
  const transaksi = contoh.map(([jamLalu, beli], i) => {
    const waktu = new Date(Date.now() - jamLalu * jam).toISOString();
    const item = beli.map(([id, jumlah]) => buatItem(produk.find((p) => p.id === id), jumlah));
    return buatTransaksi(i + 1, waktu, item);
  });
  tulisTransaksi(transaksi);
}

function siapkanDataAwal() {
  if (bacaData(KUNCI.produk) === null) resetDataContoh();
}

/* ---------- Layout bersama: sidebar/navigasi, dialog konfirmasi, toast ---------- */
function renderLayout() {
  const halaman = document.body.dataset.halaman;
  const tautan = MENU.map((m) => {
    const aktif = m.halaman === halaman;
    return `<a href="${m.href}" class="nav-link${aktif ? ' aktif' : ''}"${aktif ? ' aria-current="page"' : ''}>${ikon(m.ikon)}<span>${m.label}</span></a>`;
  }).join('');

  document.getElementById('sidebar').innerHTML = `
    <a class="brand" href="index.html" aria-label="PRETY BERKAH JAYA, ke Dashboard">
      <span class="brand-logo">${ikon('basket', 24)}</span>
      <span class="brand-teks"><strong>PRETY BERKAH JAYA</strong><small>Toko Sembako</small></span>
    </a>
    <nav class="nav" aria-label="Navigasi utama">${tautan}</nav>
    <p class="sidebar-foot">Inventory &amp; Sales Management<br>UAS Pemrograman Web 1</p>`;

  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="dialog-konfirmasi" class="dialog dialog-kecil" aria-labelledby="konfirmasi-judul">
      <form method="dialog" class="dialog-isi">
        <span class="dialog-ikon" id="konfirmasi-ikon"></span>
        <h2 id="konfirmasi-judul"></h2>
        <p class="muted" id="konfirmasi-pesan"></p>
        <div class="dialog-aksi">
          <button class="btn btn-ghost" value="batal">Batal</button>
          <button class="btn btn-primary" id="konfirmasi-ok" value="ya"></button>
        </div>
      </form>
    </dialog>
    <div class="toast-area" id="toast-area" aria-live="polite"></div>`);

  pasangDialog(document.getElementById('dialog-konfirmasi'));
}

// Dialog: tombol [data-tutup] dan klik di luar kotak menutup dialog
function pasangDialog(dlg) {
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || e.target.closest('[data-tutup]')) dlg.close();
  });
}

// Dialog konfirmasi berbasis Promise: await konfirmasi({...}) -> true / false
function konfirmasi({ judul, pesan, tombol = 'Ya, lanjutkan', bahaya = false }) {
  return new Promise((selesai) => {
    const dlg = document.getElementById('dialog-konfirmasi');
    const tombolOk = document.getElementById('konfirmasi-ok');
    document.getElementById('konfirmasi-judul').textContent = judul;
    document.getElementById('konfirmasi-pesan').textContent = pesan;
    document.getElementById('konfirmasi-ikon').className = 'dialog-ikon' + (bahaya ? ' bahaya' : '');
    document.getElementById('konfirmasi-ikon').innerHTML = ikon(bahaya ? 'trash' : 'check', 26);
    tombolOk.textContent = tombol;
    tombolOk.className = 'btn ' + (bahaya ? 'btn-danger' : 'btn-primary');
    dlg.returnValue = '';
    dlg.addEventListener('close', () => selesai(dlg.returnValue === 'ya'), { once: true });
    dlg.showModal();
  });
}

function tampilToast(pesan, jenis = 'sukses') {
  const area = document.getElementById('toast-area');
  if (!area) return;
  const toast = document.createElement('div');
  toast.className = 'toast' + (jenis === 'error' ? ' toast-error' : '');
  toast.innerHTML = ikon(jenis === 'error' ? 'alert' : 'check', 18) + '<span></span>';
  toast.querySelector('span').textContent = pesan;
  area.appendChild(toast);
  setTimeout(() => toast.remove(), 3400);
}

/* ---------- Validasi form: tampilkan / hapus pesan error ---------- */
function setError(form, nama, pesan) {
  const pesanEl = form.querySelector(`[data-error="${nama}"]`);
  const input = form.elements[nama];
  if (pesanEl) pesanEl.textContent = pesan;
  if (input) {
    input.classList.add('invalid');
    input.setAttribute('aria-invalid', 'true');
  }
}

function bersihkanError(form) {
  form.querySelectorAll('[data-error]').forEach((el) => { el.textContent = ''; });
  form.querySelectorAll('.invalid').forEach((el) => {
    el.classList.remove('invalid');
    el.removeAttribute('aria-invalid');
  });
}

// Error sebuah kolom hilang begitu pengguna mulai memperbaikinya
function pasangBersihErrorSaatInput(form) {
  const bersihkan = (e) => {
    if (!e.target.classList.contains('invalid')) return;
    e.target.classList.remove('invalid');
    e.target.removeAttribute('aria-invalid');
    const pesanEl = form.querySelector(`[data-error="${e.target.name}"]`);
    if (pesanEl) pesanEl.textContent = '';
  };
  form.addEventListener('input', bersihkan);
  form.addEventListener('change', bersihkan);
}

/* ---------- Dashboard (hanya berjalan di index.html) ---------- */
function renderDashboard() {
  const produk = ambilProduk();
  const transaksi = ambilTransaksi();

  let totalStok = 0;
  let totalPenjualan = 0;
  const menipis = [];
  for (const p of produk) {
    totalStok += p.stok;
    if (p.stok <= BATAS_STOK_MENIPIS) menipis.push(p);
  }
  for (const t of transaksi) {
    totalPenjualan += t.total;
  }
  menipis.sort((a, b) => a.stok - b.stok);

  // Sapaan sesuai jam
  const jam = new Date().getHours();
  let sapaan;
  if (jam < 11) sapaan = 'Selamat pagi';
  else if (jam < 15) sapaan = 'Selamat siang';
  else if (jam < 18) sapaan = 'Selamat sore';
  else sapaan = 'Selamat malam';
  setTeks('sapaan', sapaan + ', pemilik toko');
  setTeks('tanggal-hari-ini', new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));

  // Kartu ringkasan
  setTeks('stat-produk', pemformatAngka.format(produk.length));
  setTeks('stat-stok', pemformatAngka.format(totalStok));
  setTeks('ket-stok', menipis.length + ' produk stok menipis');
  setTeks('stat-transaksi', pemformatAngka.format(transaksi.length));
  setTeks('stat-penjualan', formatRupiah(totalPenjualan));

  // Daftar stok menipis
  setTeks('jumlah-menipis', menipis.length > 0 ? menipis.length + ' produk' : '');
  const daftarMenipis = document.getElementById('daftar-menipis');
  if (menipis.length === 0) {
    daftarMenipis.innerHTML = `<li class="kosong">${ikon('check', 28)}<span>Semua stok produk masih aman.</span></li>`;
  } else {
    daftarMenipis.innerHTML = menipis.map((p) => {
      const status = statusStok(p.stok);
      return `<li class="baris-daftar">
        <div><strong>${esc(p.nama)}</strong><small>${esc(p.kategori)}</small></div>
        <div class="baris-kanan">
          <span><span class="badge ${status.kelas}">${status.label}</span> &nbsp;Sisa ${p.stok}</span>
          <a class="link-kecil" href="produk.html?restock=${p.id}">Tambah stok</a>
        </div>
      </li>`;
    }).join('');
  }

  // Transaksi terakhir (5 terbaru)
  const daftarTerakhir = document.getElementById('daftar-terakhir');
  if (transaksi.length === 0) {
    daftarTerakhir.innerHTML = `<li class="kosong">${ikon('receipt', 28)}<span>Belum ada transaksi.</span></li>`;
  } else {
    daftarTerakhir.innerHTML = transaksi.slice(-5).reverse().map((t) => `
      <li class="baris-daftar">
        <div><strong>${esc(t.kode)}</strong><small>${formatWaktu(t.waktu)} &middot; ${hitungJumlahBarang(t.item)} barang</small></div>
        <strong>${formatRupiah(t.total)}</strong>
      </li>`).join('');
  }
}

/* ---------- Inisialisasi ---------- */
document.addEventListener('DOMContentLoaded', () => {
  siapkanDataAwal();
  renderLayout();
  pasangIkon(document);
  if (document.body.dataset.halaman === 'dashboard') renderDashboard();
});

// Tombol "kembali" browser bisa menampilkan halaman lama dari cache: muat ulang agar data terbaru
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload();
});
