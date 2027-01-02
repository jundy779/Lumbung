<div align="center">

![LUMBUNG](https://capsule-render.vercel.app/api?type=waving&height=190&text=LUMBUNG&fontSize=56&fontAlignY=36&color=gradient&customColorList=12,20,24&animation=twinkling&fontColor=ffffff)

# Dashboard Operasional Gudang 3D

<img src="assets/lumbung-logo.png" width="96" alt="Logo Lumbung">

**Lumbung v49** · oleh PT Fusionify Digital Store

<img src="https://readme-typing-svg.demolab.com?font=Plus+Jakarta+Sans&weight=700&size=22&duration=2600&pause=900&color=2E5BFF&center=true&vCenter=true&width=760&lines=Lima+gudang+dalam+satu+tampilan+3D;Truk%2C+forklift%2C+dan+pekerja+bergerak+real-time;Arahkan+pengiriman+langsung+dari+peta;Siang%2C+malam%2C+hujan%2C+badai+%E2%80%94+semua+tersimulasi" alt="Animasi manfaat Lumbung">

Pantau dock, truk, forklift, stok, pekerja, dan pengiriman di lima gudang — dalam satu peta 3D isometrik yang hidup.

[![Three.js](https://img.shields.io/badge/THREE.JS-r188-2E5BFF?style=flat-square)](#teknologi)
[![Single File](https://img.shields.io/badge/SATU_FILE-~650_KB-0EA5E9?style=flat-square)](#struktur-proyek)
[![Gudang](https://img.shields.io/badge/GUDANG-5_KARAKTER-7C3AED?style=flat-square)](#lima-gudang-lima-karakter)
[![Tabrakan](https://img.shields.io/badge/TABRAKAN-0-22C55E?style=flat-square)](#kualitas--pengujian)
[![Mobile](https://img.shields.io/badge/PONSEL-%E2%89%A4150_DRAW_CALL-38BDF8?style=flat-square)](#performa)
[![Status](https://img.shields.io/badge/STATUS-AKTIF_DIKEMBANGKAN-22C55E?style=flat-square)](#peta-jalan)

[![Buka Demo](https://img.shields.io/badge/Buka_Demo-lumbung.fusionify.id-2E5BFF?style=for-the-badge&logo=googlechrome&logoColor=white)](https://lumbung.fusionify.id)

</div>

---

## Jelajahi Lumbung

| | |
|---|---|
| [✨ Fitur Utama](#fitur-utama) | [🏭 Lima Gudang, Lima Karakter](#lima-gudang-lima-karakter) |
| [🚚 Alur Truk](#alur-truk) | [🧱 Arsitektur](#arsitektur) |
| [🛠️ Teknologi](#teknologi) | [📁 Struktur Proyek](#struktur-proyek) |
| [▶️ Menjalankan](#menjalankan-di-komputer) | [🌐 Deploy](#deploy) |
| [🖱️ Kontrol](#kontrol--interaksi) | [✅ Kualitas & Pengujian](#kualitas--pengujian) |
| [⚠️ Batasan](#batasan-yang-diketahui) | [🗺️ Peta Jalan](#peta-jalan) |

---

## Fitur Utama

### 🏭 Lima Gudang Berkarakter
Setiap gudang punya bentuk bangunan, kendaraan, peralatan, seragam, dan **cara kerja** sendiri — dari gudang umum, cross-dock, pusat distribusi, rantai dingin, sampai hub robotik.

### 🚚 Truk & Pengiriman yang Bisa Diarahkan
Truk datang lewat tol, **check-in di gerbang gudang** (petugas mengecek surat jalan lalu membuka palang), menunggu di **area tunggu** bila semua bay terisi, lalu sopir membuka pintu belakang dan mundur ke dock. Pilih truk dan **arahkan tujuannya** ke toko mana pun — bahkan saat truk sudah di perjalanan, rute dihitung ulang dari persimpangan berikutnya. Truk muat juga bisa dikirim **antar-gudang**, truk yang masih di tol bisa dialihkan ke gudang lain, dan truk yang sedang menuju dock bisa dipindah ke bay lain.

### 🚪 Masuk ke Dalam Gudang
Ketuk tombol rumah di kontrol peta, tombol **Masuk ke dalam gudang** di panel, atau ketuk dua kali gedungnya. Kamera turun ke lantai gudang, atap dan dinding dibuka, lalu kamu bisa menggeser dan memutar pandangan di dalam gedung. Bilah di atas menampilkan nama gudang, tombol untuk pindah ke gudang sebelah/berikutnya, dan tombol Keluar (atau tekan Esc).

### 📦 Isi Gudang: Rak, Putaway & Picking
Di Hub Cibinong, DC Cikarang, dan Gudang Dingin, atap gedung juga terbuka sendiri saat kamera mendekat. Di dalamnya ada rak selektif dengan kode lokasi di balok, forklift dalam (reach truck) bertiang teleskopik, dan dua picker. Palet bongkar masuk lewat pintu dalam lalu disimpan ke rak (putaway); picker mengambil karton dari lokasi picking, menyusun dan membungkus palet pesanan di meja packing; forklift dalam membawanya ke pintu keluar untuk dimuat, dan mengisi ulang lokasi picking dari rak cadangan. Forklift dalam hanya bergerak saat lorong kosong dari picker.

### ⚙️ Mesin Gudang: Sorter Paket & Stretch Wrapping
DC Cikarang punya **sorter paket linear** dengan roda pembelok di dekat dinding depan. Operator induksi meletakkan paket di sabuk, gerbang pindai DWS membaca label, roda pembelok mendorong paket ke chute tujuannya (Jakarta Timur, Bekasi, Karawang, Bogor, Depok, Tangerang), dan paket meluncur ke karung. Petugas karung mengikat karung penuh dan memasukkannya ke rol kontainer yang ikut truk berikutnya. Label tak terbaca atau karung penuh berakhir di bak no-read untuk dipindai manual. Di gudang ber-rak, meja packing berupa **mesin stretch wrapping** yang memutar palet pesanan sementara kereta film naik-turun.

### 🔀 Lantai Cross-Dock
Cross-Dock Sentul tidak menyimpan barang. Forklift dock menurunkan palet tepat di balik pintu bay bongkar, dua **pallet jack listrik** menyortirnya lewat lajur satu arah ke lajur muat (atau lajur terima & lajur tunda bila penuh), lalu forklift dock memuatnya dari balik pintu bay muat. Petugas sortir mencocokkan surat jalan di meja dekat dinding.

### 🤖 Hub Robotik Goods-to-Person
Hub Robotik Depok punya grid 51 rak robot (pod). Enam robot pengangkat berjalan di lajur cincin satu arah, menyelinap ke bawah pod, mengangkatnya, lalu membawanya ke stasiun. Operator di dua stasiun petik mengambil barang untuk pesanan tanpa berjalan ke lorong, dan operator di stasiun isi ulang mengisi pod yang hampir kosong. Paket jadi meluncur di konveyor ke kandang "Paket keluar". Atapnya dipenuhi panel surya.

### 🏗️ Forklift & AGV
Forklift memindahkan palet antara slot dan truk dengan antrean tugas, anti-kebuntuan, dan stasiun pengisian. Di Hub Robotik, **AGV otonom** memproyeksikan jalurnya di lantai.

### 👷 Pekerja & Shift
Shift Pagi (06.00–18.00) dan Shift Malam (18.00–06.00) dengan seragam dan nama berbeda. Satpam berjalan ke pos untuk serah terima; sopir truk istirahat di Pos Sopir; operator gudang berkeliling memeriksa rak, palet masuk, dan tumpukan krat. Jam makan (12.00 dan 00.00) dibagi dua gelombang: pekerja berjalan ke kantin di belakang gudang, mengambil makanan, lalu makan bersama, sementara operator forklift istirahat bergiliran satu per gudang supaya dock tetap terlayani. Menjelang dan sesudah ganti shift, pekerja datang dan pulang naik motor lewat pintu belakang staf, dan saat jam makan ojol mengantar pesanan ke kantin. Semua figur bergerak luwes (sendi berpegas, pinggul berayun, gerakan sesuai kegiatan), dan merpati mematuk di halaman lalu kabur saat didekati.

### 🌦️ Waktu & Cuaca
Real-time (WIB), pagi, siang, sore, malam, atau siklus cepat — plus cerah, berawan, hujan, badai petir, kabut, dan badai pasir. Cuaca memengaruhi kecepatan truk, forklift, dan jarak pandang.

### 🌾 Gaya Peta Realistis
Aspal, beton, dan rumput bertekstur, bekas ban dan noda oli di halaman gudang, cahaya filmis dengan senja keemasan dan malam gelap, pohon rindang dan palem, serta sawah dan kampung di pinggir kota. Saat malam, lampu jalan, dock, dan kendaraan berpendar (otomatis mati di HP supaya ringan; atur di menu Waktu & cuaca). Saat hujan, tanah basah mengilap, ada genangan yang memantulkan langit, dan riak tetesan air. Gaya isometrik bersih yang lama tetap bisa dipilih (Gaya peta → Klasik).

### 🌙 Tema & Tur
Tema terang, gelap, atau ikuti sistem (menu Waktu & cuaca atau tombol bulan di kontrol peta). Di gaya Klasik peta 3D ikut gelap tanpa dimuat ulang; di gaya Realistis hanya panel yang gelap, sedangkan peta tetap mengikuti jam dan cuaca. Pengunjung pertama mendapat tur singkat yang bisa diulang dengan tombol **?**.

### 🌐 Bahasa Indonesia & English
Seluruh antarmuka tersedia dalam dua bahasa: panel, tabel, peringatan, log kejadian, tur, pencarian, sampai tulisan di peta 3D (papan nama, marka, gantry tol). Ganti lewat tombol **EN/ID** di kontrol peta atau menu Waktu & cuaca, atau buka `?lang=en`. Pilihan disimpan di browser. Angka ikut format bahasanya (1.303 jadi 1,303) dan ID data seperti TRK-3104 tetap apa adanya.

### 🚆 Stasiun Cibinong yang Hidup
Stasiun KRL layang bergaya stasiun MRT di atas jalan: concourse kaca di bawah peron, tangga + eskalator ke plaza utara, dan dua tangga samping ke trotoar. Penumpang datang dari gedung kantor, parkiran motor, atau diantar ojek, naik eskalator, menunggu di samping tanda pintu, lalu naik saat pintu KRL bergeser terbuka. Yang turun keluar lewat tangga peron ke ojek pangkalan, gerobak kopi dan gorengan, parkiran, atau kantor. Petugas peron memberi isyarat sebelum kereta berangkat. Ramainya mengikuti jam (sibuk pagi ke arah Jakarta, sibuk sore dari Jakarta), dan KRL berhenti beroperasi pukul 00.30 sampai 04.15. Arahkan kursor ke stasiun untuk melihat kereta berikutnya.

### 🛣️ Kota, Jalan Raya & Tol
Grid jalan kota dengan lampu lalu lintas, zebra cross, dan garis stop di lajur kiri; Jalan Lingkar; serta **Tol Jagorawi** 4 lajur dengan median beton, guardrail, dan gantry hijau.

### 🎬 Sinematik & Tampilan Bersih
Mode sinematik **bercerita**: kamera mengikuti satu truk tanpa potong, dari Gerbang Tol Jagorawi, masuk halaman, sopir membuka pintu, mundur ke dock, sampai forklift mulai bongkar-muat, lalu terbang mulus ke cerita berikutnya. Tampilan Bersih menyembunyikan rambu dan lalu lintas kota agar fokus ke operasional gudang.

### 🚨 Peringatan yang Bisa Ditindaklanjuti
Pusat peringatan memantau operasi terus-menerus dan setiap peringatan punya **tombol aksi yang langsung mengubah jalannya operasi**:

| Peringatan | Aksi |
|---|---|
| Truk tertahan > 60 detik | Lihat truk · alihkan ke toko lain |
| Truk menunggu stok untuk dimuat | Berangkatkan dengan muatan yang ada |
| Gudang hampir penuh / hampir kosong | Prioritaskan truk muat / bongkar 10 menit |
| Stok barang menipis | Pesan restock (tiba bersama truk bongkar berikutnya) |
| Baterai forklift rendah | Kirim ke stasiun pengisian |
| Cuaca ekstrem | Kembalikan cuaca cerah |

Peringatan selesai otomatis saat kondisinya pulih, dan semuanya tercatat di riwayat.

### 🧾 Laporan PDF & Excel per Gudang
Dari panel gudang, unduh **laporan PDF A4** siap cetak (logo, kartu indikator, kondisi saat ini, grafik okupansi dock 24 jam, tabel bay, truk, inventaris, forklift, peringatan, kejadian) atau **workbook Excel** tujuh lembar yang bergaya rapi: kepala tabel berwarna, status berwarna, filter otomatis, baris kepala dibekukan, data bar & skala warna, rumus total, siap cetak lanskap. Dibuat langsung di browser tanpa server. Semua angka tetap data simulasi dan ditandai begitu di laporan.

### 📊 Panel & KPI
Kartu KPI dengan grafik tren mini, grafik **Kinerja khas** per jenis gudang (suhu ruang 24 jam, waktu transit cross-dock, paket per jam, peta panas AGV, waktu truk di dock) yang dihitung langsung dari simulasi, **Analitik dock** (okupansi bay × 24 jam, waktu tunggu gerbang → dock, bay tersibuk, tabel per bay), panel detail per objek, pelacakan pengiriman, notifikasi toast, tooltip saat hover, mode gelap, dan tata letak responsif dari ponsel sampai layar lebar.

---

## Lima Gudang, Lima Karakter

| Gudang | Profil | Ciri visual | Cara kerja khas |
|---|---|---|---|
| **BGR-01** Hub Cibinong | Gudang umum | Bangunan bergelombang biru, rak tinggi | Bongkar-muat campuran, simpan di rak |
| **BGR-02** Cross-Dock Sentul | Transit cepat | Dock hijau (inbound) & oranye (outbound), lantai sortir tanpa rak | Dock kiri hanya bongkar, dock kanan hanya muat; pallet jack menyortir di dalam |
| **BKS-01** DC Cikarang | Pusat distribusi | Jendela atap kaca, armada van & motor kurir ungu, sorter paket | Lebih banyak mengirim; paket disortir mesin ke karung per kota tujuan |
| **BGR-03** Gudang Dingin Cileungsi | Rantai dingin | Panel putih, kipas kondensor berputar, uap dingin, truk berpendingin | **Cek suhu muatan** sebelum bongkar; forklift lebih hati-hati |
| **DPK-01** Hub Robotik Depok | Otomatisasi | Panel surya, kaca gelap, charger truk listrik, grid rak robot | **AGV tanpa sopir** di dock; robot pengangkat rak ke stasiun petik |

Ditambah dua tujuan pengiriman: **TK-01 Segar Mart** dan **TK-02 Nusantara Plaza**, dan tiga asal barang di **Kawasan Industri Citeureup** di selatan tol: **PBK-01 Pabrik Pemasok Jagorawi** (barang umum), **PBK-02 Pabrik Semen Bukit Kapur** (semen & helm proyek), dan **PBK-03 Pabrik Pangan Sawah Segar** (air minum, beras, sayur beku). Corong asap pabrik mengeluarkan asap yang naik dan hanyut terbawa angin. Di dalam pabrik ada lini produksi dengan jadwal shift dan perawatan, forklift yang memuat truk palet demi palet, checker yang menyegel muatan, dan jembatan timbang di pintu keluar kawasan. Truk datang ke pabrik dalam keadaan kosong: keluar gardu tol, lewat Jl. Penghubung Pabrik, diperiksa di pos jaga gerbang kawasan, lalu mundur ke dock.

Armadanya juga beragam: tronton wingbox (6 palet), CDD box (4 palet), CDE box (2 palet), serta tronton dan CDD reefer untuk rantai dingin. Truk besar membawa barang dari pabrik ke gudang, truk kecil mengantar ke toko.

---

## Alur Truk

```mermaid
flowchart LR
  T0[Tol masuk, bak kosong] --> PJ[Pos jaga kawasan] --> PD[Mundur ke dock pabrik] --> P
  P[Dimuat di pabrik pemasok] --> PT[Pos timbang] --> B
  A[Tol masuk] --> B[Jalan kota]
  B --> C0[Check-in gerbang]
  C0 --> W{Bay kosong?}
  W -- belum --> AT[Area tunggu] --> C
  W -- ya --> C[Halaman gudang]
  C --> D[Buka pintu belakang]
  D --> E[Mundur ke dock]
  E --> F{Mode}
  F -- Bongkar --> G[Forklift bongkar]
  F -- Muat --> H[Forklift muat]
  G --> I[Tutup pintu]
  H --> I
  I --> J{Tujuan}
  J -- Toko --> K[Antar ke toko] --> L[Retur?] -- ya --> C0
  J -- Luar kota --> M[Tol keluar]
  L -- tidak --> M
```

Aturan keselamatan yang dijaga simulator:

- Truk berhenti **di belakang garis stop**, tidak pernah di atas zebra cross.
- Truk masuk persimpangan hanya jika ada ruang untuk **seluruh badannya** di seberang.
- Pintu belakang dibuka **di halaman gudang**, tidak di jalan raya.
- Truk berhenti bila ada sopir atau pekerja di jalurnya.
- Bay dibagikan sesuai urutan check-in, dan palang hanya dibuka bila truk muat sepenuhnya di area tunggu, jadi antrean tidak meluber ke jalan raya.
- Mobil belok kiri/kanan atau putar balik mengikuti lampu dan hanya bila lajur tujuan punya ruang; mobil yang belok mengalah pada penyeberang jalan, dan penyeberang hanya mulai saat lampu penyeberang hijau.
- Truk menyalakan sein sebelum berbelok, lampu rem saat mengerem atau antre, lampu mundur saat mundur ke dock, dan hazard bila tertahan lama. Mobil kota ikut menyalakan lampu rem.

---

## Arsitektur

Empat lapis yang terpisah tegas — sehingga simulator bisa diganti data nyata tanpa menyentuh tampilan.

```mermaid
flowchart TB
  D[(Lapis Data<br/>Store: sites, docks, slots, pallets,<br/>trucks, forklifts, shipments, people)]
  S[Lapis Simulator<br/>truk, forklift, sopir, shift,<br/>persimpangan, cuaca & waktu]
  V[Lapis Tampilan 3D<br/>Three.js + instancing]
  U[Lapis UI<br/>panel, KPI, menu, toast]
  S -->|menulis| D
  D -->|dibaca| V
  D -->|dibaca| U
  U -->|perintah: arahkan truk, cuaca| S
```

| Lapis | Tanggung jawab |
|---|---|
| **Data** | Tabel entitas, relasi, log kejadian, jam & cuaca |
| **Simulator** | State machine truk, antrean tugas forklift, rute Dijkstra di grid kota, klaim persimpangan, prosedur per profil gudang |
| **Tampilan 3D** | Model dibuat dari kode, `InstancedMesh` untuk palet, orang, mobil, dan motor; sinkronisasi per frame |
| **UI** | Panel detail, pelacakan, KPI + sparkline, menu Waktu & Cuaca, mode sinematik |

---

## Teknologi

| Komponen | Pilihan |
|---|---|
| Rendering 3D | Three.js r188 (`assets/`, dirakit `alat/rakit-three.mjs`) |
| Bahasa | JavaScript murni (tanpa framework, tanpa build saat runtime) |
| Tipografi | Plus Jakarta Sans |
| Model 3D | Dibuat dari kode — tidak ada file aset eksternal |
| Bayangan & cahaya | Shadow map, PMREM environment, sprite cahaya malam |
| Distribusi | Satu file `index.html` |

---

## Struktur Proyek

```text
Lumbung/
├── src/
│   ├── shell.html     # kerangka HTML & seluruh CSS
│   ├── a_core.js      # store data, konfigurasi gudang & toko, utilitas
│   ├── a_i18n.js      # lapis terjemahan (ID → EN) berbasis DOM
│   ├── a_i18n_en.js   # kamus bahasa Inggris
│   ├── b_layout.js    # pembuatan gudang, slot, palet, armada, pekerja
│   ├── c_sim.js       # simulator: truk, forklift, sopir, shift, persimpangan, rute, cuaca
│   ├── d_part1.js     # model 3D, pool instancing, kota & jalan
│   ├── d_part2.js     # bangunan gudang, sinkronisasi tampilan per frame
│   ├── e_report.js    # laporan per gudang: penulis PDF & XLSX tanpa pustaka
│   └── e_ui.js        # antarmuka, panel, KPI, interaksi
├── assets/            # logo Lumbung (og:image, apple-touch-icon), disalin ke public/assets saat build
├── tests/
│   ├── headless-sim.mjs  # uji simulator tanpa browser: node tests/headless-sim.mjs 30
│   ├── regresi.mjs       # 22 skenario paralel + sidik jari (npm run uji)
│   ├── sidik-jari.json   # sidik jari tercatat tiap skenario
│   └── uji-browser.mjs   # Chromium: halaman, ?selftest, ?ujixss, ?ujibahasa, ?ujilaporan (npm run uji:browser)
├── .github/workflows/uji.yml  # uji otomatis di GitHub Actions
├── index.html         # hasil rakitan — file yang di-deploy
├── build.mjs          # merakit src/ → index.html
├── package.json
├── vercel.json        # konfigurasi Vercel
├── _headers           # konfigurasi Cloudflare Pages / Netlify
├── CARA-DEPLOY.md     # panduan deploy ke lumbung.fusionify.id
├── KONTEKS-PROYEK.md  # rujukan lengkap untuk pengembangan (arsitektur, aturan, backlog)
├── CLAUDE.md          # peta kode rinci (nomor baris, temuan audit, resep pengembangan)
├── CHANGELOG.md
└── README.md
```

---

## Menjalankan di Komputer

Butuh Node.js 18+ (hanya untuk merakit; aplikasinya sendiri tanpa dependensi).

```bash
npm run build   # rakit src/ menjadi index.html
npm start       # server lokal → http://localhost:3000
```

Atau cukup buka `index.html` langsung di browser.

> Butuh koneksi internet untuk memuat font dari CDN (Three.js sudah ada di `assets/`).

---

## Deploy

Ringkasnya (Vercel):

1. Unggah folder ini di **vercel.com/new**.
2. Tambahkan domain `lumbung.fusionify.id` di **Settings → Domains**.
3. Tambahkan DNS `CNAME lumbung → cname.vercel-dns.com`.

Panduan lengkap — termasuk Cloudflare Pages dan Nginx — ada di [`CARA-DEPLOY.md`](CARA-DEPLOY.md).

---

## Kontrol & Interaksi

| Aksi | Cara |
|---|---|
| Geser peta | Seret dengan mouse / satu jari, atau tombol panah |
| Zoom | Scroll / cubit dua jari, atau tombol `+` `−` |
| Putar kamera | Tombol putar di kontrol peta, atau `Q` / `E` |
| Pilih objek | Klik truk, forklift, pekerja, dock, palet, gudang, atau toko |
| Info cepat | Arahkan kursor ke objek |
| Cari | Tekan `/` lalu ketik ID truk, forklift, palet, atau lokasi |
| Arahkan truk | Pilih truk yang sedang dimuat atau menuju toko → kartu **Arahkan pengiriman** |
| Peringatan | Klik ikon lonceng → tab **Peringatan** → pilih aksi |
| Waktu & cuaca | Klik chip cuaca di bar atas |
| Tampilan Bersih | Tombol ✦ di kontrol peta |
| Ukuran tampilan | Menu Waktu & Cuaca → **Ringkas / Otomatis / Besar** |
| Mode sinematik | Tombol kamera di kontrol peta |
| Tabel data | Tombol **Tabel** di bar atas |
| Bahasa | Tombol **EN/ID** di kontrol peta, atau `?lang=en` / `?lang=id` |
| Pintasan keyboard | Tekan `?` untuk daftar lengkap: `1`–`5` pindah gudang, `I` masuk gudang, `U`/`X` unduh laporan PDF/Excel, `B` bersih, `C` sinematik, `R` putar ulang, `T` tabel, `D` tema, `N` notifikasi, `W` cuaca, `H` tampilan awal |

---

## Kualitas & Pengujian

Simulator diuji otomatis dengan skenario 13 menit (siang, malam, dan siklus cepat) serta uji ketahanan 30 menit. Uji yang sama bisa dijalankan siapa saja:

- **Di browser:** buka `lumbung.fusionify.id/?selftest` (opsional `&menit=13&jam=malam&seed=7`, atau jam bebas seperti `&jam=11.9`). Simulasi dipercepat lalu muncul laporan 31 pemeriksaan keselamatan (termasuk validitas angka KPI, gerbang check-in, perpindahan truk antar-gudang, dan aturan lorong forklift dalam vs picker). Selama uji, "operator uji" otomatis ikut memindah bay, mengalihkan truk, dan mengirim antar-gudang.
- **Uji XSS:** buka `lumbung.fusionify.id/?ujixss`. Semua teks data dikotori potongan HTML berbahaya lalu semua panel dirender; lulus bila tidak ada yang berubah jadi elemen hidup. Muat ulang tanpa `?ujixss` setelahnya.
- **Uji bahasa:** buka `lumbung.fusionify.id/?lang=en&ujibahasa`. Semua gudang, entitas, tabel, menu, peringatan, tur, cuaca, dan jam dijelajahi otomatis dalam bahasa Inggris, lalu muncul daftar teks yang belum diterjemahkan. Lulus bila kosong.
- **Uji laporan:** buka `lumbung.fusionify.id/?ujilaporan`. PDF dan Excel semua gudang dibuat lalu diperiksa strukturnya (xref PDF, CRC zip, semua XML), termasuk dengan teks data berbahaya. Hasil di konsol dan `window.__ujilaporan`.
- **Di terminal:** `node tests/headless-sim.mjs 13 7 siang` (menit, seed, jam). Keluar dengan kode 1 bila ada pemeriksaan yang gagal, jadi bisa dipakai sebelum push.
- **Regresi lengkap:** `npm run uji` menjalankan 22 skenario sekaligus dan membandingkan sidik jarinya dengan `tests/sidik-jari.json`. Kalau perilaku simulasi memang sengaja diubah, catat ulang dengan `node tests/regresi.mjs --perbarui`.
- **Uji browser:** `npm i --no-save playwright && npx playwright install chromium`, lalu `npm run build && npm run uji:browser`.
- **Otomatis:** semua uji di atas jalan di GitHub Actions setiap push ke `main` dan setiap pull request (`.github/workflows/uji.yml`).
- **Seed:** `?seed=123` membuat keputusan acak simulator bisa diulang. Seed yang sedang dipakai tampil di menu Waktu & Cuaca, lengkap dengan tombol salin tautan. Browser dan terminal menghasilkan sidik jari keadaan yang sama untuk seed, durasi, dan jam yang sama.

| Pemeriksaan | Hasil |
|---|---|
| Tabrakan truk, mobil, forklift, sopir | **0** |
| Kebuntuan / truk tertahan permanen | **0** |
| Kendaraan berhenti di zebra cross | **0** (16 skenario regresi lulus sejak v33.1) |
| Pintu truk dibuka di jalan raya | **0** |
| Cross-dock: truk di dock arah yang salah | **0** dari >8.000 pemeriksaan per 13 menit |
| Gudang dingin: palet dipindah sebelum cek suhu | **0** |
| Truk yang diarahkan tiba di tujuan yang salah | **0** |
| Truk sampai di dock tanpa check-in gerbang | **0** |
| Palang gerbang menutup di atas truk | **0** |
| Truk antre di jalan raya depan gerbang > 45 dtk | **0** |
| Pejalan kaki saling tunggu / tertahan > 30 dtk | **0** |
| Lebih dari 1 forklift per gudang istirahat bersamaan | **0** |
| Forklift dalam bergerak saat picker di lorong | **0** |
| Isi lokasi rak tidak cocok dengan posisi palet | **0** |
| Siklus gudang tertahan (pintu dalam, lorong, picker) | **0** |
| Mesin gudang: paket sorter hilang/bertumpuk, karung melebihi kapasitas, wrapper macet | **0** |
| Pergantian shift tuntas | 100% |
| Orang dengan bagian tubuh hilang | **0** dari 99 |
| Tata letak di 6 ukuran layar (390 px – 1600 px) | Tidak ada yang meluap atau tertutup |

---

## Performa

| Tampilan | Draw call (profil ponsel) |
|---|---|
| Satu gudang | ±116–122 |
| Badai petir | ±117–123 |
| Seluruh kota | ±135–150 |

Ponsel dan perangkat hemat daya otomatis memakai bayangan lebih ringan dan simulasi bergiliran untuk gudang yang tidak sedang dilihat.

Sejak v45:
- Peta digambar paling banyak 60 kali per detik, juga di layar 90/120 Hz.
- Kualitas menyesuaikan perangkat: bila frame mulai berat, resolusi render turun bertahap lalu naik lagi saat lega. Tambahkan `?hq` untuk mematikannya (misalnya saat mengambil foto).
- Figur orang, kardus, dan kotak bersudut memakai geometri lebih hemat di ponsel. Segitiga per frame di profil ponsel turun sekitar 37%.
- Layar pemuatan menampilkan tahap dan persentase, halaman tidak membeku selama simulasi dipanaskan.

---

## Batasan yang Diketahui

- **Data masih simulasi** — belum terhubung ke WMS, GPS armada, atau sensor dock.
- Tujuan pengiriman: dua toko, empat gudang lain, dan luar kota via tol.

---

## Peta Jalan

- [x] KPI & grafik khas per jenis gudang (suhu 24 jam, waktu transit, peta panas AGV) · v31
- [x] Simulasi dengan *seed* + mode uji mandiri (`?selftest`) · v30
- [x] Check-in gerbang & area tunggu truk · v32
- [x] Pengiriman antar-gudang & mengarahkan truk yang sedang datang · v33
- [x] Lampu sein, rem, mundur, dan hazard truk · v34
- [x] Garis waktu & putar ulang 10 menit terakhir · v35
- [x] KRL layang, bayangan awan, suara suasana, dan mode foto · v36
- [x] Truk mogok + kirim mekanik, jas hujan · v37
- [x] Jenis jalan dibedakan, mobil belok & putar balik, lampu & penyeberang jalan · v38
- [x] Istirahat makan bergiliran & kantin pekerja · v39
- [x] Tema gelap manual & tur perkenalan · v40
- [x] Pekerja naik motor saat ganti shift & ojol antar makanan · v41
- [x] Gerak manusia alami & burung merpati · v42
- [x] Logo resmi di aplikasi, ikon, atap gudang & armada · v42.2
- [x] Analitik dock: okupansi bay per jam, waktu tunggu, bay tersibuk · v43
- [x] Gaya peta realistis: tekstur permukaan, cahaya filmis, sawah & kampung, efek hujan · v44
- [x] Lebih ringan (batas 60 fps, kualitas menyesuaikan perangkat) & model stok palet-unit disatukan · v45
- [x] Versi bahasa Inggris (ID/EN) · v46
- [x] Stasiun KRL hidup: concourse, eskalator, penumpang naik turun, ojek & pedagang · v47
- [x] Isi gudang: rak, forklift dalam, putaway, picking pesanan, packing, atap yang bisa dibuka · v48
- [x] Masuk ke dalam gudang, lantai sortir cross-dock, hub robotik goods-to-person · v49
- [x] Sorter paket di DC, mesin stretch wrapping, giliran masuk gerbang · v50
- [x] Variasi armada (CDE, CDD, tronton wingbox, reefer) sesuai jenis muatan · v51
- [x] Pabrik pemasok di ujung tol sebagai asal truk bongkar · v51
- [x] Kehidupan kota: angkot, MPV, pikap, motor warga, SPBU, masjid, deretan warung, warga dengan pekerjaannya · v52
- [x] Perlengkapan K3 gudang (APAR, rambu APD, ganjal roda, P3K, titik kumpul) dan petugas kebersihan · v52
- [x] Gerak tubuh realistis: langkah per anak tangga, naik kabin tiga titik tumpu, picker membungkuk dan membawa kardus, operator forklift istirahat ke kantin · v53
- [x] Jalan tol beda jelas dengan jalan biasa: tol beton 2×2 lajur, gerbang tol otomatis 3 lajur per arah, rambu, truk di lajur kiri · v54
- [x] Tata jalan sesuai aturan tol: arteri jadi jalan kota (trotoar, lampu jalan), jalan penghubung pabrik non-tol, mobil kota lewat arteri & tol dengan tap kartu di gardu · v55
- [x] Mobil di Jl. Lingkar Utara bisa belok masuk/keluar jalan kota di persimpangan x ±250 · v56
- [x] Simpang Susun Citeureup: pintu keluar & pintu masuk tol di tengah ruas, tanpa persimpangan sebidang · v57
- [x] Motor dilarang masuk tol · v57
- [x] Mode Ringan untuk HP RAM 2–4 GB (otomatis, bisa diatur di menu Waktu & Cuaca) · v58
- [x] Kantor admin gudang: sopir menyerahkan surat jalan sebelum istirahat · v59
- [x] Kuli angkut: truk bak kayu membawa karung semen/beras, dua kuli memanggul karung ke palet di ujung bak, forklift memindah palet jadi ke staging · v60
- [x] Ruang loker gudang: operator & QC ganti seragam di loker saat serah terima shift · v61
- [x] Kendaraan yang benar-benar mampir ke SPBU: belok dari lalu lintas, antre di pompa, isi BBM, lalu kembali ke jalan · v62
- [x] Laporan per gudang: PDF A4 siap cetak & Excel bergaya (7 lembar, filter, format bersyarat, rumus) · v63
- [x] Pintasan keyboard lengkap + panel daftar pintasan (`?`) · v64
- [x] Simpang Susun Citeureup arah Bogor: pintu keluar & pintu masuk lewat jembatan layang di atas tol · v65
- [x] Pendar lampu malam (bloom), otomatis mati di HP · v67
- [x] Kawasan Industri Citeureup: pabrik semen & pabrik pangan ikut jadi asal truk, corong asap berasap · v68
- [x] Proses pabrik: lini produksi, gudang barang jadi, forklift muat, checker & segel, jembatan timbang · v69
- [x] Truk kosong datang ke pabrik lewat pos jaga kawasan, lalu mundur ke dock; putar ulang merekam proses pabrik · v70
- [x] Perapian tampilan: lantai beton, cahaya siang & malam, panel gudang, bilah kontrol HP · v71
- [x] Model truk, mobil, motor & orang lebih realistis, desa di luar layar tidak digambar · v72
- [x] Three.js terbaru (r188), tanpa CDN · v73
- [x] Kota langsung tampil di laptop, panel bisa dilipat, hanya yang terlihat yang digambar · v74
- [x] Forklift, gedung, dan pohon dibentuk ulang, daun bergoyang mengikuti angin · v75
- [x] Halaman blok kota: parkiran, taman, lapangan, kolam, setapak · v76
- [x] Warga di taman: bermain, piknik, basket & futsal, jalan sore · v77
- [x] Stasiun & kereta KRL model baru, layar jadwal peron, plaza hijau · v78
- [x] Jalan, persimpangan, gerbang tol, dan simpang susun dirapikan, trotoar tepi kota, bahu jalan · v79
- [x] Masjid, SPBU, warung, dan tiga pabrik Citeureup model baru · v80
- [x] Desa dan sawah hidup: petani, kerbau, bebek, layang-layang, jalan kampung · v81
- [x] Kota langsung tampil di HP dan versi HP lebih ringan · v82
- [ ] Integrasi data nyata — termasuk sebagai tampilan "Toko Live" FUSIONIFY BOT
- [ ] Migrasi ke TypeScript

---

## Kredit

Terinspirasi oleh video konsep dashboard gudang **WareTrack**. Lumbung dibangun ulang dari nol: nama, logo, model 3D, dan kode adalah milik sendiri — tidak ada aset atau merek WareTrack yang disalin.

<div align="center">

**© 2026 PT Fusionify Digital Store** · Bogor, Indonesia

</div>
