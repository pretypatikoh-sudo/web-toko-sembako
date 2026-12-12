'use strict';

/* ==========================================================
   PRETY BERKAH JAYA - transaksi.js
   Halaman Transaksi: pilih produk, keranjang, total otomatis,
   pembayaran + kembalian, simpan transaksi (stok berkurang),
   struk, dan riwayat.
   ========================================================== */

const formItem = document.getElementById('form-item');
const elPilih = document.getElementById('pilih-produk');
const elJumlah = document.getElementById('jumlah-beli');
const elInfo = document.getElementById('info-produk');
const elTabelKeranjang = document.getElementById('tabel-keranjang');
const btnKosongkan = document.getElementById('btn-kosongkan');
const formBayar = document.getElementById('form-bayar');
const inputBayar = document.getElementById('uang-bayar');
const btnSimpan = document.getElementById('btn-simpan');
const dlgStruk = document.getElementById('dialog-struk');

// Keranjang: [{ idProduk, nama, harga, jumlah }]
let keranjang = [];

/* ---------- Pilihan produk ---------- */
const cariProduk = (id) => ambilProduk().find((p) => p.id === id);
const jumlahDiKeranjang = (id) => {
  const item = keranjang.find((i) => i.idProduk === id);
  return item ? item.jumlah : 0;
};

function isiPilihanProduk() {
  const dipilih = elPilih.value;
  const tersedia = ambilProduk()
    .filter((p) => p.stok > 0)
    .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));

  let opsi = '<option value="">Pilih produk...</option>';
  for (const p of tersedia) {
    opsi += `<option value="${p.id}">${esc(p.nama)} - ${formatRupiah(p.harga)} (stok ${p.stok})</option>`;
  }
  elPilih.innerHTML = opsi;
  elPilih.value = dipilih;
  if (elPilih.value !== dipilih) elPilih.selectedIndex = 0; // produk terpilih sudah habis/dihapus
  tampilkanInfoProduk();
}

function tampilkanInfoProduk() {
  const p = elPilih.value ? cariProduk(Number(elPilih.value)) : null;
  if (!p) {
    elInfo.textContent = 'Pilih produk untuk melihat harga dan stok.';
    return;
  }
  const sisa = p.stok - jumlahDiKeranjang(p.id);
  elInfo.innerHTML = `<span>Harga <strong>${formatRupiah(p.harga)}</strong></span>
    <span>Stok <strong>${p.stok}</strong></span>
    <span>Bisa ditambahkan <strong>${sisa}</strong></span>`;
}

/* ---------- Tambah ke keranjang (dengan validasi) ---------- */
function tambahKeKeranjang(e) {
  e.preventDefault();
  bersihkanError(formItem);

  const p = elPilih.value ? cariProduk(Number(elPilih.value)) : null;
  const mentah = elJumlah.value.trim();
  const jumlah = Number(mentah);

  if (!p) setError(formItem, 'produk', 'Pilih produk terlebih dahulu.');

  if (mentah === '') {
    setError(formItem, 'jumlah', 'Jumlah wajib diisi.');
  } else if (!Number.isInteger(jumlah) || jumlah < 1) {
    setError(formItem, 'jumlah', 'Jumlah harus bilangan bulat minimal 1.');
  } else if (p && jumlah + jumlahDiKeranjang(p.id) > p.stok) {
    const sisa = p.stok - jumlahDiKeranjang(p.id);
    setError(formItem, 'jumlah', sisa > 0
      ? `Jumlah melebihi stok. Maksimal yang bisa ditambahkan: ${sisa}.`
      : 'Stok produk ini sudah seluruhnya ada di keranjang.');
  }
  if (formItem.querySelector('.invalid')) return;

  const ada = keranjang.find((i) => i.idProduk === p.id);
  if (ada) {
    ada.jumlah += jumlah;
  } else {
    keranjang.push({ idProduk: p.id, nama: p.nama, harga: p.harga, jumlah });
  }

  elPilih.selectedIndex = 0;
  elJumlah.value = 1;
  tampilkanInfoProduk();
  tampilkanKeranjang();
  tampilToast(`${p.nama} ditambahkan ke keranjang.`);
}

/* ---------- Keranjang ---------- */
function tampilkanKeranjang() {
  const produk = ambilProduk();
  let html = '';

  keranjang.forEach((item, i) => {
    const p = produk.find((x) => x.id === item.idProduk);
    const stokMaks = p ? p.stok : item.jumlah;
    html += `
      <tr data-idx="${i}">
        <td class="sel-nama sel-produk" data-label="Produk"><div><strong>${esc(item.nama)}</strong><small>${formatRupiah(item.harga)} / item</small></div></td>
        <td data-label="Jumlah">
          <div class="stepper">
            <button type="button" data-aksi="kurang" aria-label="Kurangi jumlah ${esc(item.nama)}"${item.jumlah <= 1 ? ' disabled' : ''}>${ikon('minus', 14)}</button>
            <span>${item.jumlah}</span>
            <button type="button" data-aksi="tambah" aria-label="Tambah jumlah ${esc(item.nama)}"${item.jumlah >= stokMaks ? ' disabled' : ''}>${ikon('plus', 14)}</button>
          </div>
        </td>
        <td class="kanan" data-label="Subtotal"><strong>${formatRupiah(item.harga * item.jumlah)}</strong></td>
        <td class="aksi">
          <button class="btn-icon bahaya" type="button" data-aksi="hapus" title="Hapus dari keranjang" aria-label="Hapus ${esc(item.nama)} dari keranjang">${ikon('trash', 16)}</button>
        </td>
      </tr>`;
  });

  elTabelKeranjang.innerHTML = html;
  const kosong = keranjang.length === 0;
  document.getElementById('wrap-keranjang').classList.toggle('tersembunyi', kosong);
  document.getElementById('keranjang-kosong').classList.toggle('tersembunyi', !kosong);
  btnSimpan.disabled = kosong;
  btnKosongkan.disabled = kosong;
  setTeks('total-bayar', formatRupiah(hitungTotal(keranjang)));
  perbaruiPembayaran();
}

function ubahJumlah(indeks, selisih) {
  const item = keranjang[indeks];
  const p = item ? cariProduk(item.idProduk) : null;
  if (!item || !p) return;
  const baru = item.jumlah + selisih;
  if (baru < 1 || baru > p.stok) return;
  item.jumlah = baru;
  tampilkanInfoProduk();
  tampilkanKeranjang();
}

function hapusItem(indeks) {
  keranjang.splice(indeks, 1);
  tampilkanInfoProduk();
  tampilkanKeranjang();
}

async function kosongkanKeranjang() {
  const ya = await konfirmasi({
    judul: 'Kosongkan keranjang?',
    pesan: 'Semua barang di keranjang akan dihapus.',
    tombol: 'Ya, kosongkan',
    bahaya: true
  });
  if (!ya) return;
  keranjang = [];
  tampilkanInfoProduk();
  tampilkanKeranjang();
}

// Menyamakan keranjang dengan stok/harga terbaru. Mengembalikan true jika ada yang berubah.
function sinkronkanKeranjang() {
  let berubah = false;
  const produk = ambilProduk();
  keranjang = keranjang.filter((item) => {
    const p = produk.find((x) => x.id === item.idProduk);
    if (!p || p.stok < 1) { berubah = true; return false; }
    if (item.jumlah > p.stok) { item.jumlah = p.stok; berubah = true; }
    if (item.harga !== p.harga || item.nama !== p.nama) { item.harga = p.harga; item.nama = p.nama; berubah = true; }
    return true;
  });
  return berubah;
}

/* ---------- Pembayaran: kembalian otomatis & peringatan ---------- */
function bacaUangBayar() {
  const mentah = inputBayar.value.trim();
  return { mentah, nilai: Number(mentah) };
}

// Dipanggil setiap isian uang atau isi keranjang berubah
function perbaruiPembayaran() {
  const total = hitungTotal(keranjang);
  const { mentah, nilai } = bacaUangBayar();
  const box = document.getElementById('kembalian-box');
  const elPeringatan = document.getElementById('peringatan-bayar');
  let kelas = '';
  let kembalian = 0;
  let peringatan = '';

  if (keranjang.length > 0 && mentah !== '') {
    if (!Number.isInteger(nilai) || nilai < 0) {
      kelas = 'kurang';
      peringatan = 'Uang pembayaran harus berupa bilangan bulat, minimal 0.';
    } else if (nilai < total) {
      kelas = 'kurang';
      peringatan = `Uang pembayaran kurang ${formatRupiah(total - nilai)}.`;
    } else {
      kelas = 'cukup';
      kembalian = nilai - total;
    }
  }

  setTeks('bayar-total', formatRupiah(total));
  setTeks('kembalian-nilai', formatRupiah(kembalian));
  box.className = 'kembalian-box' + (kelas ? ' ' + kelas : '');
  elPeringatan.innerHTML = peringatan ? ikon('alert', 16) + '<span>' + esc(peringatan) + '</span>' : '';
  elPeringatan.classList.toggle('tersembunyi', peringatan === '');
}

/* ---------- Simpan transaksi (validasi bayar + konfirmasi) ---------- */
async function simpanTransaksi(e) {
  e.preventDefault();
  bersihkanError(formBayar);

  if (keranjang.length === 0) {
    tampilToast('Keranjang masih kosong.', 'error');
    return;
  }

  const total = hitungTotal(keranjang);
  const { mentah, nilai } = bacaUangBayar();

  if (mentah === '') {
    setError(formBayar, 'bayar', 'Masukkan uang pembayaran pelanggan.');
  } else if (!Number.isInteger(nilai) || nilai < 0) {
    setError(formBayar, 'bayar', 'Uang pembayaran harus berupa bilangan bulat, minimal 0.');
  } else if (nilai > 1000000000) {
    setError(formBayar, 'bayar', 'Uang pembayaran terlalu besar.');
  } else if (nilai < total) {
    setError(formBayar, 'bayar', ''); // pesannya sudah tampil di kotak peringatan
    perbaruiPembayaran();
    tampilToast(`Uang pembayaran kurang ${formatRupiah(total - nilai)}. Transaksi belum disimpan.`, 'error');
  }
  if (formBayar.querySelector('.invalid')) {
    inputBayar.focus();
    return;
  }

  const ya = await konfirmasi({
    judul: 'Selesaikan transaksi?',
    pesan: `${hitungJumlahBarang(keranjang)} barang, total ${formatRupiah(total)}. Dibayar ${formatRupiah(nilai)}, kembalian ${formatRupiah(nilai - total)}. Stok akan dikurangi.`,
    tombol: 'Ya, simpan transaksi'
  });
  if (!ya) return;

  // Data bisa berubah selama dialog terbuka (misalnya dari tab lain): periksa ulang
  if (sinkronkanKeranjang()) {
    isiPilihanProduk();
    tampilkanKeranjang();
    tampilToast('Keranjang disesuaikan dengan stok & harga terbaru. Periksa lagi sebelum menyimpan.', 'error');
    return;
  }

  // Kurangi stok (tidak pernah di bawah 0)
  const produk = ambilProduk();
  const daftarItem = [];
  for (const item of keranjang) {
    const p = produk.find((x) => x.id === item.idProduk);
    p.stok = Math.max(0, p.stok - item.jumlah);
    daftarItem.push(buatItem(p, item.jumlah));
  }
  tulisProduk(produk);

  const riwayat = ambilTransaksi();
  const idBaru = riwayat.reduce((maks, t) => Math.max(maks, t.id), 0) + 1;
  const transaksi = buatTransaksi(idBaru, new Date().toISOString(), daftarItem, nilai);
  riwayat.push(transaksi);
  tulisTransaksi(riwayat);

  keranjang = [];
  inputBayar.value = '';
  isiPilihanProduk();
  tampilkanKeranjang();
  tampilkanRiwayat();
  tampilkanStruk(transaksi);
  tampilToast(`Transaksi ${transaksi.kode} berhasil disimpan.`);
}

/* ---------- Struk ---------- */
function tampilkanStruk(t) {
  const baris = (label, nilai, kelas = '') => `<div class="struk-baris ${kelas}"><span>${label}</span><span>${nilai}</span></div>`;
  const daftarBarang = t.item.map((it) => `
    <div class="struk-item">
      <strong>${esc(it.nama)}</strong>
      ${baris(`${it.jumlah} &times; ${formatRupiah(it.harga)}`, formatRupiah(it.harga * it.jumlah))}
    </div>`).join('');

  document.getElementById('isi-struk').innerHTML = `
    <div class="struk-kepala"><strong>PRETY BERKAH JAYA</strong><small>Toko Sembako</small></div>
    ${baris('No. Transaksi', esc(t.kode))}
    ${baris('Tanggal', formatWaktu(t.waktu))}
    <hr class="struk-garis">
    ${daftarBarang}
    <hr class="struk-garis">
    <div class="struk-total">
      ${baris('Total Belanja', formatRupiah(t.total), 'besar')}
      ${baris('Uang Pembayaran', formatRupiah(t.bayar))}
      ${baris('Kembalian', formatRupiah(t.kembalian), 'kembali')}
    </div>
    <p class="struk-terima">Terima kasih telah berbelanja</p>`;
  dlgStruk.showModal();
}

/* ---------- Riwayat transaksi ---------- */
function tampilkanRiwayat() {
  const riwayat = ambilTransaksi();
  const daftar = document.getElementById('daftar-riwayat');

  if (riwayat.length === 0) {
    setTeks('ringkas-riwayat', '');
    daftar.innerHTML = `<li class="kosong">${ikon('receipt', 28)}<span>Belum ada transaksi tersimpan.</span></li>`;
    return;
  }

  setTeks('ringkas-riwayat', `${riwayat.length} transaksi - total ${formatRupiah(riwayat.reduce((jml, t) => jml + t.total, 0))}`);
  daftar.innerHTML = riwayat.slice().reverse().map((t) => {
    // Transaksi lama (sebelum fitur pembayaran) tidak punya data bayar/kembalian
    const sudahBayar = typeof t.bayar === 'number';
    const barisBayar = sudahBayar
      ? `<li class="rincian-total"><span>Uang pembayaran</span><span>${formatRupiah(t.bayar)}</span></li>
         <li class="rincian-total"><span>Kembalian</span><span>${formatRupiah(t.kembalian)}</span></li>`
      : '';
    return `
    <li class="riwayat-item">
      <details>
        <summary>
          <div class="rw-kiri">
            <strong>${esc(t.kode)}</strong>
            <small>${formatWaktu(t.waktu)} &middot; ${hitungJumlahBarang(t.item)} barang</small>
          </div>
          <span class="rw-total">${formatRupiah(t.total)}</span>
        </summary>
        <ul class="rincian">
          ${t.item.map((it) => `<li><span>${esc(it.nama)} &times; ${it.jumlah} <small>@ ${formatRupiah(it.harga)}</small></span><span>${formatRupiah(it.harga * it.jumlah)}</span></li>`).join('')}
          <li class="rincian-total"><span>Total belanja</span><span>${formatRupiah(t.total)}</span></li>
          ${barisBayar}
        </ul>
      </details>
    </li>`;
  }).join('');
}

/* ---------- Event listener ---------- */
document.addEventListener('DOMContentLoaded', () => {
  pasangBersihErrorSaatInput(formItem);
  pasangBersihErrorSaatInput(formBayar);
  pasangDialog(dlgStruk);
  isiPilihanProduk();
  tampilkanKeranjang();
  tampilkanRiwayat();

  elPilih.addEventListener('change', tampilkanInfoProduk);
  formItem.addEventListener('submit', tambahKeKeranjang);
  formBayar.addEventListener('submit', simpanTransaksi);
  inputBayar.addEventListener('input', perbaruiPembayaran);
  btnKosongkan.addEventListener('click', kosongkanKeranjang);

  // Tombol di dalam keranjang (event delegation)
  elTabelKeranjang.addEventListener('click', (e) => {
    const tombol = e.target.closest('[data-aksi]');
    if (!tombol || tombol.disabled) return;
    const indeks = Number(tombol.closest('tr').dataset.idx);
    switch (tombol.dataset.aksi) {
      case 'kurang': ubahJumlah(indeks, -1); break;
      case 'tambah': ubahJumlah(indeks, 1); break;
      case 'hapus': hapusItem(indeks); break;
    }
  });
});
