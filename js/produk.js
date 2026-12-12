'use strict';

/* ==========================================================
   PRETY BERKAH JAYA - produk.js
   Halaman Produk: tampil, tambah, edit, hapus, tambah stok,
   validasi form, dan pencarian (jQuery).
   ========================================================== */

const elTabel = document.getElementById('tabel-produk');
const dlgProduk = document.getElementById('dialog-produk');
const formProduk = document.getElementById('form-produk');
const dlgRestock = document.getElementById('dialog-restock');
const formRestock = document.getElementById('form-restock');

let idDiedit = null;   // null = mode tambah, angka = id produk yang sedang diedit
let idRestock = null;  // id produk yang stoknya sedang ditambah

/* ---------- Menampilkan daftar produk ---------- */
function tampilkanProduk() {
  const daftar = ambilProduk();
  let html = '';

  daftar.forEach((p, i) => {
    const status = statusStok(p.stok);
    html += `
      <tr data-id="${p.id}" data-kategori="${esc(p.kategori)}" data-cari="${esc((p.nama + ' ' + p.kategori).toLowerCase())}">
        <td class="sel-no" data-label="No">${i + 1}</td>
        <td class="sel-nama" data-label="Produk"><strong>${esc(p.nama)}</strong></td>
        <td data-label="Kategori"><span class="chip">${esc(p.kategori)}</span></td>
        <td class="kanan" data-label="Harga">${formatRupiah(p.harga)}</td>
        <td data-label="Stok"><span class="stok-sel"><strong class="stok-angka">${pemformatAngka.format(p.stok)}</strong><span class="badge ${status.kelas}">${status.label}</span></span></td>
        <td class="aksi" data-label="Aksi">
          <button class="btn-icon" type="button" data-aksi="restock" title="Tambah stok" aria-label="Tambah stok ${esc(p.nama)}">${ikon('layers', 16)}</button>
          <button class="btn-icon" type="button" data-aksi="edit" title="Edit produk" aria-label="Edit ${esc(p.nama)}">${ikon('edit', 16)}</button>
          <button class="btn-icon bahaya" type="button" data-aksi="hapus" title="Hapus produk" aria-label="Hapus ${esc(p.nama)}">${ikon('trash', 16)}</button>
        </td>
      </tr>`;
  });

  elTabel.innerHTML = html;
  terapkanFilter();
}

/* ---------- Pencarian & filter kategori (jQuery) ---------- */
function terapkanFilter() {
  const kata = $('#cari').val().toLowerCase().trim();
  const kategori = $('#filter-kategori').val();
  const $baris = $('#tabel-produk tr');
  let terlihat = 0;

  $baris.each(function () {
    const $tr = $(this);
    const cocokKata = $tr.attr('data-cari').indexOf(kata) !== -1;
    const cocokKategori = kategori === '' || $tr.attr('data-kategori') === kategori;
    const tampil = cocokKata && cocokKategori;
    $tr.toggleClass('tersembunyi', !tampil);
    if (tampil) terlihat++;
  });

  $('#info-hasil').text('Menampilkan ' + terlihat + ' dari ' + $baris.length + ' produk');
  $('#kosong-cari').toggleClass('tersembunyi', terlihat > 0);
  $('#teks-kosong').text($baris.length === 0
    ? 'Belum ada produk. Klik "Tambah Produk" untuk mulai.'
    : 'Produk tidak ditemukan. Coba kata kunci atau kategori lain.');
}

/* ---------- Form tambah / edit ---------- */
function isiPilihanKategori() {
  let opsi = '';
  for (const k of KATEGORI) {
    opsi += `<option value="${esc(k)}">${esc(k)}</option>`;
  }
  $('#filter-kategori').append(opsi);
  $('#f-kategori').append(opsi);
}

function bukaFormTambah() {
  idDiedit = null;
  formProduk.reset();
  bersihkanError(formProduk);
  document.getElementById('judul-form').textContent = 'Tambah Produk';
  dlgProduk.showModal();
  formProduk.elements.nama.focus();
}

function bukaFormEdit(id) {
  const p = ambilProduk().find((x) => x.id === id);
  if (!p) return;
  idDiedit = id;
  formProduk.reset();
  bersihkanError(formProduk);
  document.getElementById('judul-form').textContent = 'Edit Produk';
  formProduk.elements.nama.value = p.nama;
  formProduk.elements.kategori.value = p.kategori;
  formProduk.elements.harga.value = p.harga;
  formProduk.elements.stok.value = p.stok;
  dlgProduk.showModal();
  formProduk.elements.nama.focus();
}

// Mengembalikan { valid, data } dan menampilkan pesan error per kolom
function validasiFormProduk() {
  bersihkanError(formProduk);
  const nama = formProduk.elements.nama.value.trim().replace(/\s+/g, ' ');
  const kategori = formProduk.elements.kategori.value;
  const hargaMentah = formProduk.elements.harga.value.trim();
  const stokMentah = formProduk.elements.stok.value.trim();
  const harga = Number(hargaMentah);
  const stok = Number(stokMentah);
  let valid = true;

  const tandai = (kolom, pesan) => {
    setError(formProduk, kolom, pesan);
    valid = false;
  };

  if (nama === '') {
    tandai('nama', 'Nama produk wajib diisi.');
  } else if (nama.length < 3) {
    tandai('nama', 'Nama produk minimal 3 karakter.');
  } else {
    const kembar = ambilProduk().some((p) => p.id !== idDiedit && p.nama.toLowerCase() === nama.toLowerCase());
    if (kembar) tandai('nama', 'Produk dengan nama ini sudah ada.');
  }

  if (kategori === '') tandai('kategori', 'Pilih kategori produk.');

  if (hargaMentah === '') {
    tandai('harga', 'Harga wajib diisi dengan angka.');
  } else if (!Number.isInteger(harga) || harga <= 0) {
    tandai('harga', 'Harga harus bilangan bulat lebih dari 0.');
  } else if (harga > 100000000) {
    tandai('harga', 'Harga terlalu besar (maksimal Rp 100.000.000).');
  }

  if (stokMentah === '') {
    tandai('stok', 'Stok wajib diisi dengan angka.');
  } else if (!Number.isInteger(stok) || stok < 0) {
    tandai('stok', 'Stok harus bilangan bulat 0 atau lebih.');
  } else if (stok > 100000) {
    tandai('stok', 'Stok terlalu besar (maksimal 100.000).');
  }

  return { valid, data: { nama, kategori, harga, stok } };
}

function simpanFormProduk(e) {
  e.preventDefault();
  const hasil = validasiFormProduk();
  if (!hasil.valid) {
    const pertama = formProduk.querySelector('.invalid');
    if (pertama) pertama.focus();
    return;
  }

  const daftar = ambilProduk();
  if (idDiedit === null) {
    const idBaru = daftar.reduce((maks, p) => Math.max(maks, p.id), 0) + 1;
    daftar.push({ id: idBaru, ...hasil.data });
    tampilToast('Produk berhasil ditambahkan.');
  } else {
    const p = daftar.find((x) => x.id === idDiedit);
    if (p) Object.assign(p, hasil.data);
    tampilToast('Perubahan produk disimpan.');
  }

  tulisProduk(daftar);
  dlgProduk.close();
  tampilkanProduk();
}

/* ---------- Hapus produk (dengan konfirmasi) ---------- */
async function hapusProduk(id) {
  const p = ambilProduk().find((x) => x.id === id);
  if (!p) return;

  const ya = await konfirmasi({
    judul: 'Hapus produk?',
    pesan: `"${p.nama}" akan dihapus dari daftar produk. Riwayat transaksi tidak ikut berubah.`,
    tombol: 'Ya, hapus',
    bahaya: true
  });
  if (!ya) return;

  tulisProduk(ambilProduk().filter((x) => x.id !== id));
  tampilkanProduk();
  tampilToast('Produk dihapus.');
}

/* ---------- Tambah stok ---------- */
function bukaRestock(id) {
  const p = ambilProduk().find((x) => x.id === id);
  if (!p || dlgRestock.open) return;
  idRestock = id;
  formRestock.reset();
  bersihkanError(formRestock);
  document.getElementById('info-restock').textContent = `${p.nama} - stok saat ini ${pemformatAngka.format(p.stok)}`;
  dlgRestock.showModal();
  formRestock.elements.tambah.focus();
}

function simpanRestock(e) {
  e.preventDefault();
  bersihkanError(formRestock);
  const mentah = formRestock.elements.tambah.value.trim();
  const tambah = Number(mentah);

  if (mentah === '') {
    setError(formRestock, 'tambah', 'Jumlah stok masuk wajib diisi.');
  } else if (!Number.isInteger(tambah) || tambah < 1) {
    setError(formRestock, 'tambah', 'Jumlah harus bilangan bulat minimal 1.');
  } else if (tambah > 100000) {
    setError(formRestock, 'tambah', 'Jumlah terlalu besar (maksimal 100.000).');
  }
  if (formRestock.querySelector('.invalid')) {
    formRestock.elements.tambah.focus();
    return;
  }

  const daftar = ambilProduk();
  const p = daftar.find((x) => x.id === idRestock);
  if (p) {
    p.stok += tambah;
    tulisProduk(daftar);
    tampilToast(`Stok ${p.nama} bertambah ${pemformatAngka.format(tambah)}.`);
  }
  dlgRestock.close();
  tampilkanProduk();
}

/* ---------- Event listener ---------- */
document.addEventListener('DOMContentLoaded', () => {
  isiPilihanKategori();
  pasangDialog(dlgProduk);
  pasangDialog(dlgRestock);
  pasangBersihErrorSaatInput(formProduk);
  pasangBersihErrorSaatInput(formRestock);
  tampilkanProduk();

  document.getElementById('btn-tambah').addEventListener('click', bukaFormTambah);
  formProduk.addEventListener('submit', simpanFormProduk);
  formRestock.addEventListener('submit', simpanRestock);

  // Satu listener untuk semua tombol aksi di tabel (event delegation)
  elTabel.addEventListener('click', (e) => {
    const tombol = e.target.closest('[data-aksi]');
    if (!tombol) return;
    const id = Number(tombol.closest('tr').dataset.id);
    switch (tombol.dataset.aksi) {
      case 'edit': bukaFormEdit(id); break;
      case 'hapus': hapusProduk(id); break;
      case 'restock': bukaRestock(id); break;
    }
  });

  // Pencarian & filter (jQuery)
  $('#cari').on('input', terapkanFilter);
  $('#filter-kategori').on('change', terapkanFilter);

  document.getElementById('btn-reset').addEventListener('click', async () => {
    const ya = await konfirmasi({
      judul: 'Kembalikan data contoh?',
      pesan: 'Semua produk dan riwayat transaksi saat ini akan diganti dengan data contoh.',
      tombol: 'Ya, kembalikan',
      bahaya: true
    });
    if (!ya) return;
    resetDataContoh();
    tampilkanProduk();
    tampilToast('Data contoh dikembalikan.');
  });

  // Dibuka dari Dashboard lewat tautan "Tambah stok" (produk.html?restock=ID)
  const idDariUrl = new URLSearchParams(location.search).get('restock');
  if (idDariUrl) {
    bukaRestock(Number(idDariUrl));
    try { history.replaceState(null, '', location.pathname); } catch (err) { /* abaikan */ }
  }
});
