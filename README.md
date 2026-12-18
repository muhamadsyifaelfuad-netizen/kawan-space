# Kawan Space: Menu dan Pemesanan Online

Project Ujian Akhir Semester (UAS) Pemrograman Web 1, Universitas Pamulang Kampus Serang.

## Identitas

| | |
|---|---|
| Nama | M Syifa El Fuad |
| NIM | 241091700371 |
| Program Studi | Sistem Informasi S-1, Semester 5 |
| Mata Kuliah | Pemrograman Web 1 |
| Nomor Absensi | 22 |
| Tema | Website Menu dan Pemesanan Makanan Online |

## Deskripsi

**Kawan Space** adalah website coffee and eatery fiktif di dekat Kampus Unpam Serang. Pengunjung dapat melihat menu minuman dan makanan, mengatur pilihan pesanan, memasukkannya ke keranjang, lalu mengirim pesanan lewat formulir. Pesanan tercatat di tabel dan dapat dikelola. Seluruh data disimulasikan di browser tanpa backend atau database.

## Tujuan

- Menyediakan informasi menu yang jelas: kategori, harga, rating, deskripsi, dan bahan.
- Menyederhanakan proses pemesanan, dari memilih menu sampai pesanan tercatat.
- Menerapkan HTML, CSS, JavaScript, DOM, event handling, jQuery, dan AJAX dalam satu website yang utuh.

## Fitur Utama

- Beranda dengan navigasi melayang dan tautan aktif yang mengikuti scroll.
- Animasi ejaan nama brand dan efek muncul bertahap saat scroll.
- Menu interaktif dengan tab Minuman dan Makanan (12 menu). Warna latar dan partikel berubah sesuai menu yang dipilih.
- Opsi pesanan minuman: ukuran, suhu, tingkat gula, dan extra shot untuk kopi. Harga berubah otomatis.
- Keranjang geser dari kanan: tambah, kurangi, hapus item, dan bar progres gratis ongkir.
- Formulir pemesanan dengan validasi nama, email, nomor HP, dan alamat (wajib jika diantar).
- Tabel pesanan dengan ubah status (Diproses, Siap, Selesai) dan hapus data.
- Keranjang dan pesanan tersimpan setelah refresh (localStorage).
- Tampilan responsif untuk komputer dan smartphone.

## Teknologi

HTML5, CSS3, JavaScript, jQuery 3.7.1 (CDN), AJAX (`$.ajax`) dengan data JSON. Font dari Google Fonts: Abril Fatface, Playfair Display, dan Inter. Tanpa framework.

## Struktur Folder

```
kawan-space/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── data/
│   └── menu.json
├── assets/
│   ├── hero-bg.jpg
│   └── menu/            (foto produk)
├── screenshots/         (dokumentasi)
└── README.md
```

## Cara Menjalankan

1. Unduh atau clone repository ini.
2. Buka foldernya di VS Code.
3. Pasang ekstensi **Live Server**, klik kanan `index.html`, lalu pilih **Open with Live Server**.

Jangan membuka `index.html` dengan klik dua kali. Browser memblokir AJAX ke file JSON pada protokol `file://`, sehingga menu tidak akan termuat.

Website online: https://muhamadsyifaelfuad-netizen.github.io/kawan-space/

## Screenshot

| Beranda | Menu |
|---|---|
| ![Beranda](screenshots/beranda.png) | ![Menu](screenshots/menu.png) |

| Detail dan Keranjang | Validasi Formulir |
|---|---|
| ![Detail dan Keranjang](screenshots/detail-keranjang.png) | ![Validasi](screenshots/validasi.png) |

| Daftar Pesanan | Tampilan Mobile |
|---|---|
| ![Pesanan](screenshots/pesanan.png) | ![Mobile](screenshots/mobile.png) |

## Penjelasan Implementasi

**HTML.** Struktur memakai elemen semantik: `header`, `nav`, `main`, `section`, `article`, `aside`, dan `footer`. Setiap kolom formulir punya `label` yang terhubung lewat atribut `for`, dan kolom wajib diberi tanda bintang.

**CSS.** Warna dikelola dengan CSS variables. Layout memakai Grid dan Flexbox. Responsif dengan media query (breakpoint 900px dan 560px). Animasi memakai `transition` dan `@keyframes`, serta menghormati `prefers-reduced-motion`. Panggung menu punya varian latar gelap yang mengubah warna teks agar tetap terbaca.

**JavaScript.** Variabel dan konstanta (`const`, `let`), tipe data string, number, boolean, array, dan object. Percabangan (`if`, ternary) dan fungsi seperti `hitung()`, `validasi()`, dan `bacaVarian()`. Array menampung menu, keranjang, dan pesanan, diproses dengan perulangan `for...of` dan `forEach`. `break` dipakai di `cariMenu()` dan `continue` di `daftarGrup()`. Keranjang dan pesanan disimpan di localStorage.

**DOM.** Elemen dibuat dengan `createElement` (foto, thumbnail, baris tabel, partikel), diisi dengan `textContent` dan `setAttribute`, serta dihapus dengan `remove()`. Gaya dan kelas diubah lewat `style.setProperty` dan `classList`.

**Event Handling.** `addEventListener` dipakai untuk `submit` (dengan `preventDefault()`), `input` (penghitung karakter catatan), `change` (metode pemesanan), dan `scroll`. `IntersectionObserver` dipakai untuk tautan navigasi aktif dan efek muncul saat scroll.

**jQuery.** Selector ID, class, dan tag. Manipulasi dengan `.text()`, `.html()`, `.val()`, `.append()`, dan `.remove()`. Efek `.fadeIn()`, `.fadeOut()`, `.slideDown()`, `.slideUp()`, dan `.animate()`. Event `.click()`, `.mouseenter()`, `.mouseleave()`, dan `.keyup()`. Elemen yang dibuat dinamis (thumbnail, item keranjang, baris tabel) ditangani dengan `.on()` (event delegation).

**AJAX.** Fungsi `muatMenu()` memanggil `$.ajax()` ke `data/menu.json`. Selama menunggu tampil "Memuat menu...". Jika berhasil, menu ditampilkan tanpa reload halaman. Jika gagal, muncul pesan kesalahan beserta tombol coba lagi.

## Sumber Aset

## Sumber Aset

- Foto latar beranda: dikumpulkan dari Pinterest, hanya untuk keperluan tugas kuliah (non-komersial). Hak cipta tetap milik pembuat aslinya.
- Foto produk: dikumpulkan dari Pinterest, latar belakangnya dihapus dengan remove.bg. Hanya untuk keperluan tugas kuliah (non-komersial). Hak cipta tetap milik pembuat aslinya.
- Font: Abril Fatface, Playfair Display, dan Inter dari Google Fonts (SIL Open Font License).
- Library: jQuery 3.7.1 melalui CDN resmi (code.jquery.com).
## Video Tutorial

[https://www.youtube.com/watch?v=MEia8ES2cHE]