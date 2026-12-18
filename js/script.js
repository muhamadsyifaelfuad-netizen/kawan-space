/* Kawan Space - script.js
   JS murni : data, validasi, hitung total, render lewat DOM, event submit/input/change/scroll
   jQuery   : AJAX, efek (fade/slide/animate), event click/mouseenter/mouseleave/keyup, .on() untuk elemen dinamis */

$.fx.off = window.matchMedia('(prefers-reduced-motion: reduce)').matches; // hormati preferensi gerak
document.documentElement.classList.add('js');

/* ===== Data dan konstanta ===== */
const LATAR_AWAL = '#C4DAE8';
const GRATIS_ONGKIR = 50000, ONGKIR = 8000, EXTRA_LARGE = 6000, EXTRA_SHOT = 5000;
const STATUS = ['Diproses', 'Siap', 'Selesai'];
const TAGLINE = {
  minuman: { judul: 'Diseduh pelan, disajikan segar', isi: 'Pilih salah satu dari enam minuman andalan kami.' },
  makanan: { judul: 'Dimasak segar, siap nemenin tugas', isi: 'Pilih salah satu dari enam makanan dan pastry kami.' }
};

function muat(kunci) { try { return JSON.parse(localStorage.getItem(kunci)) || []; } catch (e) { return []; } }
function simpan(kunci, nilai) { try { localStorage.setItem(kunci, JSON.stringify(nilai)); } catch (e) { /* storage penuh/diblokir */ } }

let menu = [];                         // diisi dari AJAX
let grup = 'minuman';                  // tab aktif: 'minuman' atau 'makanan'
let produkAktif = null;                // produk yang sedang tampil di panggung
let keranjang = muat('ks_keranjang');  // array item keranjang
let pesanan = muat('ks_pesanan');      // array pesanan yang sudah dikirim

/* ===== Fungsi bantu ===== */
const rp = n => 'Rp' + n.toLocaleString('id-ID');
const nilai = id => document.getElementById(id).value.trim();

function cariMenu(id) {                // pakai break begitu ketemu
  let hasil = null;
  for (const m of menu) { if (m.id === id) { hasil = m; break; } }
  return hasil;
}
function daftarGrup(g) {               // ambil 6 menu sesuai tab; continue untuk melewati yang bukan grupnya
  const hasil = [];
  for (const m of menu) {
    if (m.minuman !== (g === 'minuman')) continue;
    hasil.push(m);
  }
  return hasil;
}
function ubahLatar(warna) { document.getElementById('panggung').style.setProperty('--tint', warna || LATAR_AWAL); } // hanya panggung menu yang berubah warna
function toast(pesan, tipe) {
  $('#toast').stop(true, true).attr('class', 'toast ' + tipe).text(pesan).fadeIn(250).delay(2600).fadeOut(400);
}
function hitung() {
  let subtotal = 0;
  for (const i of keranjang) { subtotal += i.harga * i.jumlah; }
  const antar = nilai('metode') === 'Antar';
  const ongkir = antar && subtotal > 0 && subtotal < GRATIS_ONGKIR ? ONGKIR : 0;
  return { subtotal, ongkir, total: subtotal + ongkir };
}

/* ===== Brand: huruf muncul satu per satu (CSS yang menganimasikan) ===== */
(function ejaBrand() {
  const brand = document.querySelector('.brand');
  const teks = brand.textContent;
  brand.setAttribute('aria-label', teks + ', ke beranda');
  brand.textContent = '';
  [...teks].forEach((huruf, i) => {
    const s = document.createElement('span');
    s.textContent = huruf === ' ' ? '\u00A0' : huruf;
    s.style.setProperty('--i', i);
    s.setAttribute('aria-hidden', 'true');
    brand.appendChild(s);
  });
})();

/* ===== AJAX: ambil menu dari data/menu.json ===== */
function muatMenu() {
  $('#status').stop(true, true).show().removeClass('gagal').text('Memuat menu...');
  $.ajax({ url: 'data/menu.json', dataType: 'json' })
    .done(function (data) {
      menu = data.menu;
      terapkanGrup('minuman', false);   // false: latar halaman belum diubah sebelum pengunjung memilih
      isiLencana();
      $('#panggung').fadeIn(400);
      $('#status').text(menu.length + ' menu berhasil dimuat.').delay(2500).fadeOut(400);
    })
    .fail(function () {
      $('#status').addClass('gagal').html('Menu gagal dimuat. Jalankan lewat Live Server atau GitHub Pages, lalu <button type="button" class="link" id="ulang">coba lagi</button>.');
      toast('Gagal memuat data menu.', 'err');
    });
}
$('#status').on('click', '#ulang', muatMenu);

function isiLencana() {                // kartu "Paling dicari" = menu dengan rating tertinggi
  let terbaik = menu[0];
  for (const m of menu) { if (m.rating > terbaik.rating) terbaik = m; }
  document.getElementById('lencana').textContent = terbaik.nama;
  document.getElementById('lencanaRating').textContent = '★ ' + terbaik.rating;
}

/* ===== Showcase menu (DOM murni + efek jQuery) ===== */
// Bingkai foto: ikon bawaan (dari CSS) tampil dulu. Kalau "gambar" diisi di JSON, foto asli menutupinya.
function buatFoto(m, besar) {
  const foto = document.createElement('span');
  foto.className = 'foto ' + (m.minuman ? 'ikon-minum' : 'ikon-makan') + (besar ? ' besar' : '');
  if (m.gambar) {
    const img = new Image(); img.alt = m.nama; img.src = m.gambar;
    img.addEventListener('load', () => foto.classList.add('ada'));
    img.addEventListener('error', () => img.remove());
    foto.appendChild(img);
  }
  return foto;
}

function renderThumbs() {
  const wadah = document.getElementById('thumbs');
  wadah.textContent = '';
  for (const m of daftarGrup(grup)) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'thumb'; b.dataset.id = m.id;
    b.setAttribute('aria-label', m.nama); b.setAttribute('aria-pressed', 'false');
    const nama = document.createElement('span'); nama.className = 'nama-thumb'; nama.textContent = m.nama;
    b.append(buatFoto(m, false), nama);
    wadah.appendChild(b);
  }
}

function terapkanGrup(g, ubahTint) {   // dipanggil saat tab diklik atau menu pertama dimuat
  grup = g;
  $('#tabs .chip').removeClass('aktif').attr('aria-pressed', 'false');
  $('#tabs .chip[data-grup="' + g + '"]').addClass('aktif').attr('aria-pressed', 'true');
  $('#tJudul').text(TAGLINE[g].judul);
  $('#tIsi').text(TAGLINE[g].isi);
  renderThumbs();
  const daftar = daftarGrup(g);
  if (daftar.length) pilihProduk(daftar[0], ubahTint);
}

function pilihProduk(m, ubahTint) {
  produkAktif = m;
  ubahLatar(m.latar);                                // latar panggung ikut warna produk
  document.getElementById('panggung').classList.toggle('gelap', m.gelap === true);   // latar gelap: teks jadi krem              // tutup panel detail produk sebelumnya

  muatTeksBesar(m.judul || m.nama);   // nama lengkap (atau "judul" dari JSON), bukan kata pertama saja
  buatPartikel(m.partikel);           // partikel sesuai jenis menu  document.getElementById('sLabel').textContent = m.kategori + (m.label ? ', ' + m.label : '');
  document.getElementById('sNama').textContent = m.nama;
  document.getElementById('sMeta').textContent = '★ ' + m.rating;
  document.getElementById('sDesk').textContent = m.deskripsi;
  document.getElementById('sHarga').textContent = rp(m.harga);
  const tengah = document.getElementById('tengah');
  tengah.textContent = '';
  tengah.appendChild(buatFoto(m, true));

  $('.thumb').removeClass('aktif').attr('aria-pressed', 'false');
  $('.thumb[data-id="' + m.id + '"]').addClass('aktif').attr('aria-pressed', 'true');

  // crossfade: konten baru memudar masuk
  $('#teksBesar, #kiri, #tengah').stop(true).css('opacity', 0).animate({ opacity: 1 }, 450);
}
/* ===== Teks besar: kecilkan font otomatis sampai muat satu baris ===== */
function muatTeksBesar(teks) {
  const el = document.getElementById('teksBesar');
  el.textContent = teks;
  el.style.fontSize = '';
  let ukuran = parseFloat(getComputedStyle(el).fontSize);
  while (el.scrollWidth > el.clientWidth && ukuran > 28) { ukuran -= 4; el.style.fontSize = ukuran + 'px'; }
}
window.addEventListener('resize', () => { if (produkAktif) muatTeksBesar(produkAktif.judul || produkAktif.nama); });
if (document.fonts) document.fonts.ready.then(() => { if (produkAktif) muatTeksBesar(produkAktif.judul || produkAktif.nama); });

/* ===== Partikel latar panggung: elemen dibuat lewat DOM, jenisnya ikut menu (biji, daun, remah, keju) ===== */
function buatPartikel(jenis) {
  const wadah = document.getElementById('partikel');
  wadah.textContent = '';
  if (!jenis) return;
  for (let i = 0; i < 14; i++) {
    const p = document.createElement('span');
    p.className = 'p p-' + jenis;
    p.style.left = Math.random() * 96 + '%';
    p.style.setProperty('--u', (16 + Math.random() * 22) + 'px');   // ukuran
    p.style.setProperty('--d', (9 + Math.random() * 9) + 's');      // lama jatuh
    p.style.animationDelay = (-Math.random() * 18) + 's';           // delay negatif: langsung tersebar
    wadah.appendChild(p);
  }
  $(wadah).hide().fadeIn(600);                                       // efek jQuery
}
/* ===== Panel detail menu ===== */
function bukaDetail(m) {
  let opsi = '';
  if (m.minuman) {
    opsi = '<fieldset><legend>Ukuran</legend><label><input type="radio" name="ukuran" value="Regular" checked> Regular</label>' +
      '<label><input type="radio" name="ukuran" value="Large"> Large (+' + rp(EXTRA_LARGE) + ')</label></fieldset>' +
      '<fieldset><legend>Suhu</legend><label><input type="radio" name="suhu" value="Panas" checked> Panas</label>' +
      '<label><input type="radio" name="suhu" value="Es"> Es</label></fieldset>' +
      '<label class="baris">Gula <select id="gula"><option>Normal</option><option>Less</option><option>Tanpa gula</option></select></label>';
    if (m.kategori === 'Kopi') opsi += '<label class="baris"><input type="checkbox" id="shot"> Extra shot (+' + rp(EXTRA_SHOT) + ')</label>';
  }
  const html = '<h3>' + m.nama + '</h3><p class="meta">' + m.kategori + ', ★ ' + m.rating + '</p>' +
    '<p><strong>Bahan:</strong> ' + m.bahan.join(', ') + '</p><form id="opsiMenu">' + opsi + '</form>' +
    '<p class="harga-besar" id="hargaDetail">' + rp(m.harga) + '</p>' +
    '<button type="button" class="btn" id="btnTambah" data-id="' + m.id + '">Tambah ke keranjang</button>' +
    '<button type="button" class="link" id="tutupDetail">Tutup</button>';
  $('#detail').stop(true).html(html);

// Arahkan pengunjung ke area pemesanan
document.getElementById('pesan').scrollIntoView({
  behavior: 'smooth',
  block: 'start'
});
}

function bacaVarian(m) {               // baca pilihan ukuran, suhu, gula, extra shot
  if (!m.minuman) return { teks: '', tambahan: 0 };
  const form = document.getElementById('opsiMenu');
  const ukuran = form.querySelector('input[name=ukuran]:checked').value;
  const suhu = form.querySelector('input[name=suhu]:checked').value;
  const gula = document.getElementById('gula').value;
  const shot = document.getElementById('shot');
  const pakaiShot = shot !== null && shot.checked;
  let tambahan = 0;
  if (ukuran === 'Large') tambahan += EXTRA_LARGE;
  if (pakaiShot) tambahan += EXTRA_SHOT;
  return { teks: ukuran + ', ' + suhu + ', gula ' + gula.toLowerCase() + (pakaiShot ? ', extra shot' : ''), tambahan };
}

/* ===== Keranjang ===== */
function renderKeranjang() {
  const $daftar = $('#isiKeranjang').empty();
  let jumlahItem = 0;
  for (const i of keranjang) {
    jumlahItem += i.jumlah;
    $daftar.append('<li data-uid="' + i.uid + '"><div><strong>' + i.nama + '</strong><small>' + i.varian + '</small><span>' + rp(i.harga * i.jumlah) + '</span></div>' +
      '<div class="qty"><button type="button" class="kurang" aria-label="Kurangi">-</button><b>' + i.jumlah + '</b>' +
      '<button type="button" class="tambah" aria-label="Tambah">+</button><button type="button" class="hapus-item" aria-label="Hapus item">x</button></div></li>');
  }
  if (!keranjang.length) $daftar.html('<li class="kosong">Keranjang masih kosong. Pilih menu dulu.</li>');

  const h = hitung();
  const sisa = GRATIS_ONGKIR - h.subtotal;
  $('#badge').text(jumlahItem);
  $('#subtotal').text(rp(h.subtotal));
  $('#infoOngkir').text(sisa > 0 ? 'Belanja ' + rp(sisa) + ' lagi untuk gratis ongkir antar.' : 'Gratis ongkir antar.');
  $('#isiBar').css('width', Math.min(100, h.subtotal / GRATIS_ONGKIR * 100) + '%');
  document.getElementById('ringkasan').textContent = h.subtotal
    ? 'Subtotal ' + rp(h.subtotal) + ', ongkir ' + rp(h.ongkir) + ', total ' + rp(h.total) + '.'
    : 'Keranjang masih kosong.';
  simpan('ks_keranjang', keranjang);
}

function ubahJumlah(uid, selisih) {
  for (const i of keranjang) { if (i.uid === uid) { i.jumlah += selisih; break; } }
  keranjang = keranjang.filter(i => i.jumlah > 0);
  renderKeranjang();
}

function bukaKeranjang() { $('#overlay').fadeIn(200); $('#keranjang').animate({ right: 0 }, 350); }
function tutupKeranjang() { $('#overlay').fadeOut(200); $('#keranjang').animate({ right: '-440px' }, 300); }

/* ===== Validasi formulir ===== */
function setError(id, pesan) {
  document.getElementById('err-' + id).textContent = pesan;
  document.getElementById(id).setAttribute('aria-invalid', pesan ? 'true' : 'false');
  return pesan === '';
}
function validasi() {
  const antar = nilai('metode') === 'Antar';
  const hasil = [   // semua kolom dicek, supaya semua pesan error muncul sekaligus
    setError('nama', nilai('nama') === '' ? 'Nama wajib diisi.' : nilai('nama').length < 3 ? 'Nama minimal 3 huruf.' : ''),
    setError('email', nilai('email') === '' ? 'Email wajib diisi.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(nilai('email')) ? 'Format email belum benar. Contoh: nama@email.com' : ''),
    setError('hp', nilai('hp') === '' ? 'Nomor HP wajib diisi.' : !/^(\+62|0)8\d{8,11}$/.test(nilai('hp')) ? 'Nomor HP harus diawali 08 atau +628 dan berisi 10-13 digit. Contoh: 081234567890' : ''),
    setError('alamat', antar && nilai('alamat').length < 10 ? 'Alamat antar wajib diisi, minimal 10 karakter.' : '')
  ];
  return hasil.every(Boolean);
}

/* ===== Daftar pesanan ===== */
function renderPesanan() {
  const tbody = document.getElementById('bodyPesanan');
  tbody.textContent = '';
  if (!pesanan.length) {
    const td = tbody.insertRow().insertCell();
    td.colSpan = 6; td.className = 'kosong'; td.textContent = 'Belum ada pesanan. Pesanan yang kamu kirim muncul di sini.';
    return;
  }
  for (const p of pesanan) {
    const tr = tbody.insertRow(); tr.dataset.id = p.id;
    [p.id, p.nama + ' (' + p.metode + ')', p.ringkas, rp(p.total)].forEach(teks => { tr.insertCell().textContent = teks; });
    const stat = document.createElement('button');
    stat.type = 'button'; stat.className = 'stat s' + p.status; stat.textContent = STATUS[p.status]; stat.title = 'Klik untuk ubah status';
    tr.insertCell().appendChild(stat);
    const hapus = document.createElement('button');
    hapus.type = 'button'; hapus.className = 'hapus'; hapus.textContent = 'Hapus';
    tr.insertCell().appendChild(hapus);
  }
}

/* ===== Event: JS murni (addEventListener) ===== */
document.getElementById('catatan').addEventListener('input', function () {   // hitung karakter catatan
  document.getElementById('hitungCatatan').textContent = this.value.length + '/100';
});

document.getElementById('metode').addEventListener('change', function () {
  $('#wrapAlamat')[this.value === 'Antar' ? 'slideDown' : 'slideUp'](250); // efek jQuery
  renderKeranjang();
});

document.getElementById('formPesan').addEventListener('submit', function (e) {
  e.preventDefault();                                   // cegah reload halaman
  if (!validasi()) return toast('Isian belum benar. Cek pesan di bawah kolom.', 'err');
  if (!keranjang.length) return toast('Keranjang masih kosong. Pilih menu dulu.', 'err');

  const h = hitung();
  pesanan.push({
    id: 'KS-' + Date.now().toString().slice(-6),
    nama: nilai('nama'), metode: nilai('metode'),
    ringkas: keranjang.map(i => i.jumlah + 'x ' + i.nama).join(', '),
    total: h.total, status: 0
  });
  simpan('ks_pesanan', pesanan);
  keranjang = [];
  renderKeranjang();
  renderPesanan();
  $('#formPesan input, #formPesan textarea').val('');   // jQuery .val() untuk reset
  $('#metode').val('Ambil');
  $('#hitungCatatan').text('0/100');
  $('#wrapAlamat').slideUp(200);
  toast('Pesanan masuk! Kami siapkan secepatnya.', 'ok');
  document.getElementById('pesanan').scrollIntoView({ behavior: 'smooth' });
});

/* ===== Event: jQuery ===== */
$('#tabs').on('click', '.chip', function () {           // ganti tab Minuman / Makanan
  terapkanGrup($(this).attr('data-grup'), true);
});

$('#thumbs')                                            // .on() untuk thumbnail yang dibuat dinamis
  .on('mouseenter', '.thumb', function () { $(this).addClass('sorot'); })
  .on('mouseleave', '.thumb', function () { $(this).removeClass('sorot'); })
  .on('click', '.thumb', function () { const m = cariMenu(+$(this).attr('data-id')); if (m) pilihProduk(m, true); });

$('#btnPesan').on('click', function () { if (produkAktif) bukaDetail(produkAktif); });

$('#detail')
  .on('change', '#opsiMenu', function () {              // harga detail ikut berubah saat opsi diganti
    const m = cariMenu(+$('#btnTambah').attr('data-id'));
    $('#hargaDetail').text(rp(m.harga + bacaVarian(m).tambahan));
  })
  .on('click', '#btnTambah', function () {
    const m = cariMenu(+$(this).attr('data-id'));
    const v = bacaVarian(m);
    let ada = null;
    for (const i of keranjang) { if (i.id === m.id && i.varian === v.teks) { ada = i; break; } }
    if (ada) ada.jumlah++;
    else keranjang.push({ uid: 'u' + Date.now() + Math.floor(Math.random() * 1000), id: m.id, nama: m.nama, varian: v.teks, harga: m.harga + v.tambahan, jumlah: 1 });
    renderKeranjang();
    toast(m.nama + ' masuk keranjang.', 'ok');
    $('#btnKeranjang').stop(true, true).animate({ marginTop: '-6px' }, 120).animate({ marginTop: 0 }, 160); // tombol keranjang memantul
  })
  .on('click', '#tutupDetail', function () {
  $('#detail').html(`
    <div class="detail-empty">
      <span class="empty-icon" aria-hidden="true">☕</span>
      <h3>Belum ada menu dipilih</h3>
      <p>Pilih menu dari daftar, lalu klik tombol "Pesan menu ini" untuk melihat detailnya di sini.</p>
    </div>
  `);
});

$('#isiKeranjang')
  .on('click', '.tambah', function () { ubahJumlah($(this).closest('li').attr('data-uid'), 1); })
  .on('click', '.kurang', function () { ubahJumlah($(this).closest('li').attr('data-uid'), -1); })
  .on('click', '.hapus-item', function () {
    const $li = $(this).closest('li'), uid = $li.attr('data-uid');
    keranjang = keranjang.filter(i => i.uid !== uid);
    $li.slideUp(200, function () { $(this).remove(); renderKeranjang(); });
  });

$('#bodyPesanan')
  .on('click', '.stat', function () {                   // klik status: Diproses, Siap, Selesai
    const id = $(this).closest('tr').attr('data-id');
    for (const p of pesanan) { if (p.id === id) { p.status = (p.status + 1) % STATUS.length; break; } }
    simpan('ks_pesanan', pesanan);
    renderPesanan();
  })
  .on('click', '.hapus', function () {
    const $tr = $(this).closest('tr'), id = $tr.attr('data-id');
    pesanan = pesanan.filter(p => p.id !== id);
    simpan('ks_pesanan', pesanan);
    $tr.fadeOut(250, function () { $(this).remove(); if (!pesanan.length) renderPesanan(); });
    toast('Pesanan ' + id + ' dihapus.', 'ok');
  });

$('#formPesan input, #formPesan textarea').keyup(function () {   // hapus pesan error saat mengetik
  if (document.getElementById('err-' + this.id)) setError(this.id, '');
});

$('#btnKeranjang').click(bukaKeranjang);
$('#tutupKeranjang, #overlay, #keForm').click(tutupKeranjang);

/* ===== Scroll reveal: elemen muncul sekali saat terlihat ===== */
document.querySelectorAll('[data-delay]').forEach(el => { el.style.transitionDelay = el.dataset.delay + 'ms'; });
const pengamat = new IntersectionObserver(entri => {
  entri.forEach(e => { if (e.isIntersecting) { e.target.classList.add('show'); pengamat.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => pengamat.observe(el));

/* ===== Tautan navigasi aktif mengikuti scroll ===== */
const tautanNav = document.querySelectorAll('nav a');
function aktifkanTautan(id) { tautanNav.forEach(a => a.classList.toggle('aktif', a.getAttribute('href') === '#' + id)); }
const pengamatNav = new IntersectionObserver(entri => {
  entri.forEach(e => { if (e.isIntersecting) aktifkanTautan(e.target.id); });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main > section, footer#kontak').forEach(b => pengamatNav.observe(b));
window.addEventListener('scroll', function () {         // footer pendek: aktifkan "Kontak" kalau sudah di dasar halaman
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) aktifkanTautan('kontak');
}, { passive: true });

/* ===== Mulai ===== */
renderKeranjang();
renderPesanan();
muatMenu();