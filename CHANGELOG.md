# Changelog

## v82 · 31 Des 2026
Kota dan desa langsung tampil di HP, dan versi HP jauh lebih ringan. Simulasi tidak berubah (sidik jari sama dengan v81).

- **Tampilan awal HP:** kota tampil sejak awal dengan sudut lebih lebar, jadi jalan, pohon, dan taman ikut terlihat. Tampilan bersih tetap ada di menu titik tiga, dan pilihan yang pernah disimpan pengguna tetap dipakai.
- **Lebih ringan di HP** (diukur di peramban uji, profil HP): waktu gambar tampilan awal 453 → 307 ms walau sekarang kotanya tampil, area kampung 325 → 174 ms, pabrik 229 → 94 ms, sawah 101 → 60 ms. Mode Ringan: tampilan awal 108 → 66 ms.
- **JavaScript per frame** turun sekitar 30%: truk, forklift, mobil, dan orang di luar layar tidak dihitung, jam WIB tidak lagi memanggil format tanggal tiap frame, dan matriks adegan dihitung sekali.
- **Data 3D di HP** 187 → 139 MB.
- **Gambar tidak pecah lagi di HP spek rendah:** ketajaman otomatis dulu bisa turun sampai 0,75×, sekarang paling rendah 1,25× (Mode Ringan 1×), dan dikembalikan kalau ternyata tidak membuat lebih lancar. Mode Ringan kini memakai penghalus tepi dan resolusi awal 1,25×.
- **Perbaikan:** noda biru besar di parkiran belakang gudang diganti bayangan per mobil.

## v81 · 30 Des 2026
Desa dan sawah di pinggir kota sekarang berpenghuni. Simulasi tidak berubah (sidik jari sama dengan v80).

- **Sawah:** padi punya tinggi dan rumpun, sebagian menguning siap panen, petak berair berisi bibit, pematang berumput, saluran air berbibir semen, saung, orang-orangan sawah, tali berbendera, dan tumpukan jerami.
- **Kampung:** jalan beton antar-rumah, pagar hidup dan pagar bambu, tiang listrik berlampu, pos ronda, mushola, kolam ikan, kebun sayur, kandang kambing, jemuran gabah, jemuran baju, serta motor dan mobil warga.
- **Kegiatan:** petani menanam, memanen, mencangkul, dan memanggul gabah; kerbau membajak; bebek digembalakan; kuntul mencari makan lalu terbang; anak-anak main layang-layang; warga berjalan, mengobrol, dan memancing; ayam mematuk.
- **Mengikuti jam dan cuaca:** tengah hari sebagian petani istirahat di saung, saat hujan sawah kosong, malam hari pos ronda terisi.
- **Mode sinematik:** empat adegan baru di sawah.
- **Perbaikan:** rumah tani tidak lagi berdiri di tengah padi atau air; petaknya jadi halaman.

## v80 · 30 Des 2026
Masjid, SPBU, warung, dan tiga pabrik Citeureup dibangun ulang tampilannya. Simulasi tidak berubah (sidik jari sama dengan v79).

- **Masjid Al-Hikmah:** kubah berubin hijau emas dengan bulan sabit, jendela lengkung berkisi yang menyala malam hari, portal dan pintu kayu, serambi bertiang lengkung, menara berbalkon, gapura, pagar besi, beduk, rak sandal, tempat wudu berkeran, dan halaman bertaman.
- **SPBU:** kanopi beratap baja dengan panel surya dan lis lampu, pompa dengan layar, tiga nozel, dan selang, pelindung tiang, parit minyak, serta tutup tangki pendam. Minimarketnya berdinding kaca, ada musala kecil, AC, dan rak tabung gas.
- **Warung & rumah:** atap seng miring warna-warni, tenda bergaris, etalase, papan nama di atas atap, buah dan jajanan. Atap rumah warga bergenteng.
- **PBK-01:** atap gergaji berkaca, silo baja bergelombang dengan anjungan, cerobong bertangga, dan kantor dua lantai.
- **PBK-02:** menara pemanas berangka baja dengan siklon, tanur putar panjang, silo beton berpagar, dan galeri ban berjalan.
- **PBK-03:** atap pelana dengan panel surya, tangki baja tahan karat dengan anjungan dan pipa, ruang ketel, dan menara pendingin.
- **Semua pabrik:** dinding dan atap baja bergelombang, jendela pita yang menyala malam hari, kanopi dan nomor dock, pintu gulung, talang, dan hidran.
- **Perbaikan:** papan nama pabrik pangan tidak lagi terpotong atap, garis berkedip di tepi atap pabrik hilang, dan papan nama kampung ikut hilang di Tampilan Bersih.

## v79 · 30 Des 2026
Jalan kota, arteri, tol, dan simpang susun dirapikan. Jalur kendaraan dan simulasi tidak berubah (sidik jari sama dengan v78).

- **Persimpangan:** sudutnya membulat dengan kerb hitam putih, jadi truk yang belok tidak lagi melewati sudut trotoar yang lancip. Garis tepi terputus di mulut simpang, garis henti tidak dobel, dan pergantian warna aspal tepat di garis henti.
- **Panah belok:** satu marka bercabang, dulu tiga panah lepas yang bertumpuk.
- **Trotoar tepi kota:** trotoar menerus di sisi luar kota dan sepanjang Jl. Lingkar Utara, lengkap dengan saluran air bertutup. Lampu merah dan ujung zebra tidak lagi di atas rumput. Zebra di lengan simpang yang tidak ada jalannya dihapus.
- **Bahu jalan:** kerikil di pinggir jalan luar kota, Jl. Penghubung, dan jalan lokal Citeureup. Jalan luar kota kini punya garis tepi.
- **Gerbang Tol Jagorawi:** palang utuh (dulu potongannya melintang dan tampak terputus-putus), pembatas beton sepanjang plaza, garis tepi, garis tengah, pita penggaduh, dan bantalan benturan di ujung median.
- **Simpang Susun Citeureup:** ramp, lantai jembatan, dan tembok pembatas menerus mengikuti lengkung, celah rumput di ramp hilang, pagar pengaman berprofil W.
- **Jl. Penghubung Pabrik:** tikungannya melengkung dan bergaris tepi, dulu sudut 90 derajat.
- **Permukaan:** tambalan aspal, tutup got, dan tali air. Bekas roda tipis di tiap lajur hanya tampil di laptop.

## v78 · 30 Des 2026
Stasiun Cibinong dan kereta KRL dibangun ulang tampilannya. Jadwal kereta dan simulasi gudang tidak berubah (sidik jari sama dengan v77).

- **Kereta baru:** badan baja melengkung dengan pita merah dan kuning, hidung kabin membulat berkaca hitam, lampu depan putih dan lampu belakang merah, AC atap, roda dan kotak alat di kolong, sambungan antargerbong, dan pantograf yang menyentuh kawat. Rancangan sendiri, tanpa logo operator.
- **Rel:** kerikil, bantalan beton, dan rel baja. Tiang jalur layang di luar stasiun berkepala melebar.
- **Peron:** layar jadwal yang menghitung mundur kedatangan kereta, garis antre di tiap pintu, mesin minuman, papan peta jalur, tempat sampah terpilah, APAR, kamera pengawas, dan bangku baru.
- **Lantai tiket:** dari luar kaca terlihat gerbang tap, loket, dan orang. Malam hari ruangannya menyala.
- **Plaza:** bak pohon dan bunga, pita paving, jalur pemandu, tonggak pembatas, gerobak beretalase, serta motor parkir dan ojek model baru. Warga ikut duduk di bangkunya.
- **Perbaikan:** nama stasiun tidak lagi terpotong tiang jendela, tulisan papan gantung tidak lagi tergencet atau terbalik dari belakang.
- **Beban:** gerbong di luar layar tidak lagi digambar.

## v77 · 30 Des 2026
Taman dan halaman blok kota sekarang ada penghuninya. Simulasi tidak berubah (sidik jari sama dengan v76).

- **Taman bermain:** ayunan dan jungkat-jungkit benar-benar bergerak. Anak-anak antre perosotan (naik tangga, duduk, meluncur, lari memutar), nongkrong di kubah, kejar-kejaran, dan orang tuanya mengawasi dari tepi pasir.
- **Bangku, gazebo, air mancur, kafe:** warga duduk sendiri sambil main HP, mengobrol berdua, atau makan. Ada juga keluarga yang piknik di atas tikar.
- **Lapangan:** basket dan futsal tiga lawan tiga: menggiring, mengoper, menembak, berebut bola pantul, bersorak, dan skornya dihitung.
- **Pejalan kaki & pelari:** datang dan pulang lewat trotoar dan setapak, memutari pohon, kolam, dan pagar. Sebagian berdua atau menggandeng anak.
- **Ikut jam & cuaca:** ramai pagi dan sore, sepi malam. Begitu hujan semua lari pulang, kecuali yang berteduh di gazebo dan payung kafe.
- Sinematik dapat adegan taman bermain dan pertandingan. Pagar lapangan kini punya pintu masuk.
- **Beban dijaga:** figur dipinjam dari jatah tetap (84 di laptop, 26 di HP, 14 di Mode Ringan) untuk warga yang paling dekat dengan pusat layar. Blok di luar layar tidak dihitung.

## v76 · 30 Des 2026
Halaman kosong di blok kota diisi parkiran, jalan setapak, dan taman. Simulasi tidak berubah (sidik jari sama dengan v75).

- **Parkiran** di depan kantor, apartemen, mal, supermarket, dan depo: aspal bermarka, pulau hijau, mulut jalan ke jalan raya, pos dan palang, ratusan mobil parkir dengan warna yang wajar, parkir motor beratap di apartemen.
- **Taman kota** dapat air mancur, kolam berbatu, setapak melengkung, taman bermain, gazebo, kios kopi, dan bedeng bunga. Ketiganya dibuat berbeda.
- **Kantor:** taman belakang, lapangan basket atau futsal, dan alun-alun kafe. **Apartemen:** kolam renang, taman bermain, gazebo. **Depo:** peti kemas, kebun panel surya, pagar.
- **Toko dan mal:** taman dengan air mancur, meja kafe, gazebo atau taman bermain. Jalur truk tetap bebas.
- **Gudang:** pelat abu-abu di belakang gedung jadi taman berumput dengan setapak dan bangku. **Kampung:** pekarangan berumput dan gang paving.
- Semua hanya pajangan: mobil parkir tidak ikut simulasi lalu lintas.

## v75 · 30 Des 2026
Forklift, gedung, dan pohon kini sehalus truk dan mobil v72. Simulasi tidak berubah (sidik jari sama dengan v74).

- **Forklift dibentuk ulang:** pemberat belakang membulat, tiang angkat bersilinder hidrolik dan rantai, garpu yang menipis ke ujung, sandaran beban, lampu, kursi, setir, dan operator yang benar-benar duduk memegang setir. Reach truck, pallet jack, robot rak, dan AGV ikut.
- **Pohon berdaun:** kanopi, pelepah kelapa, daun pisang, bambu, dan cemara memakai lembar daun, dan bergoyang mengikuti angin cuaca. Mode Ringan tetap memakai bentuk sederhana.
- **Gedung kota:** empat gaya (apartemen berbalkon, sirip beton, kisi peneduh, dinding kaca), lobi kaca, kanopi, parapet, tandon air, AC atap, taman kecil. Malam hari hanya sebagian jendela yang menyala.
- **Gudang, toko, dan rumah:** ventilator turbin, lampu dinding, tangga atap, alas beton, atap bening; fasad mal dan supermarket berjendela dengan pintu masuk; rumah desa beratap genteng dengan teras.
- Perbaikan: pohon dulu setengah tembus pandang karena berbagi material dengan pagar pabrik.
- Perbaikan: warna aksen toko dulu dikonversi dua kali, jadi ungu Nusantara Plaza tampil biru tua.

## v74 · 29 Des 2026
Kota langsung tampil di laptop, layar kecil lebih lega, dan beban gambar jauh lebih ringan. Simulasi tidak berubah (sidik jari sama dengan v73).

- **Kota langsung tampil di laptop** pada kunjungan pertama, dengan kamera sedikit mundur supaya jalan ikut terlihat. HP dan perangkat ringan tetap mulai dari Tampilan Bersih. Pilihan pengguna diingat.
- **Kartu Pelacakan dan panel detail bisa dilipat.** Di layar sempit atau pendek kartu Pelacakan terlipat sejak awal. Memilih objek membuka panelnya lagi.
- **Bilah tombol peta** di layar pendek diringkas (tombol ··· membuka sisanya dalam dua kolom), jadi tidak lagi tertimpa kartu Pelacakan.
- Tombol zoom tidak lagi tertutup bilah "Di dalam gudang" di laptop.
- **Hanya yang terlihat kamera yang digambar:** palet, rak, orang, kendaraan, jalan, tol, dan halaman gudang. Di layar awal ukuran HP (Tampilan Bersih) segitiga per frame turun 81% (1,86 juta → 0,35 juta, tanpa bayangan). Gambarnya sama piksel per piksel di 27 pemandangan uji.

## v73 · 28 Des 2026
Mesin 3D naik dari Three.js r128 ke r188. Simulasi tidak berubah (sidik jari sama dengan v72).

- **Tepi bayangan di HP halus**, dulu bergerigi.
- **Genangan cahaya lampu jalan** bulat dan bersih. Dulu bergaris-garis karena berebut tampil dengan trotoar.
- **Three.js disimpan di repo** (`assets/three-r188.min.js`, hanya bagian yang dipakai), jadi peta tidak lagi bergantung pada CDN luar. Hanya font yang masih dari CDN.
- Warna, cahaya, cuaca, tema gelap, gaya klasik, dan Mode Ringan dicocokkan dengan v72.
- Browser tanpa WebGL 2 mendapat pesan yang jelas (Three.js sejak r163 tidak mendukung WebGL 1).

## v72 · 28 Des 2026
Model kendaraan & orang lebih realistis, plus beban gambar lebih ringan. Simulasi tidak berubah (sidik jari sama dengan v71).

- **Truk:** kabin dengan kaca depan miring, lengkung roda, pelindung matahari, wiper, spion bertangkai, deflektor angin di atap, bemper berlapis, tangki dan pelindung samping, stiker pantul merah putih, pelat nomor.
- **Mobil:** sedan, MPV, angkot, dan pikap punya bentuk badan sungguhan: kap mesin, kaca miring, pilar, spion, garis dan gagang pintu, velg, pelat nomor. Mobil di parkiran gudang ikut baru.
- **Motor** punya bodi, setang, knalpot, dan pengendara yang memegang setang.
- **Orang** tidak lagi tersusun dari kapsul: bahu, pinggang, betis, kepala, dan sepatu punya bentuk. Rompi punya garis pantul vertikal, helm punya pinggiran dan rusuk.
- **Lampu kendaraan** pas di posisinya untuk tiap jenis. Motor kini satu lampu, dulu dua cahaya melayang seperti mobil.
- **Desa dan pohon di luar layar tidak digambar lagi.** Jumlah segitiga per frame di layar awal ukuran HP turun 34% (3,68 juta → 2,42 juta) saat Tampilan Bersih mati, dan 8% saat menyala.
- **Panel tidak digambar ulang** bila isinya sama, dan ditahan selama digulir.

## v71 · 22 Des 2026
Perapian tampilan. Simulasi tidak berubah (sidik jari sama dengan v70).

- **"Bayangan hantu" di halaman hilang.** Garis tebal bersilang dan gumpalan gelap di depan dock sebenarnya jejak ban dan noda oli dari v44 yang terlalu tebal. Sekarang tipis dan hanya di dalam kotak bay.
- **Lantai halaman jadi pelat beton** dengan sambungan tiap 5 m dan rona yang sedikit berbeda per pelat, jadi tidak lagi abu-abu polos. Pudar sendiri saat kamera jauh.
- **Cahaya siang lebih kontras dan hangat, malam lebih terbaca.** Badan truk tidak lagi memantulkan langit siang saat malam. Lampu halaman gudang tetap menyala di Tampilan Bersih.
- **Ikon lonceng** tidak lagi tertutup lencana jumlah peringatan.
- **Cuaca di bilah atas mengikuti jam:** bulan saat malam cerah, suhu turun sampai pagi (dulu tetap matahari 31°C pukul 22.00).
- **Panel gudang:** angka utama naik ke atas, kegiatan (jam makan, kuli angkut, ruang loker, ganti shift) jadi satu daftar, emoji dibuang.
- **Bilah kontrol dikelompokkan** menjadi kamera, mode, dan suasana. Di HP hanya kontrol utama yang tampil, sisanya lewat tombol titik tiga.
- Di HP, tombol Operasi tidak lagi menimpa panel gudang.
- Label peta tidak lagi terpotong di balik kartu dan bilah kontrol. Truk yang dipilih tidak lagi tertutup kotak biru pucat. Cermin cembung di area tunggu punya sisi belakang abu-abu.

## v70 · 3 Des 2026
Truk tidak lagi muncul begitu saja di dock pabrik. Sekarang truk kosong datang dari tol, diperiksa di pos jaga kawasan, lalu mundur ke dock. Putar ulang juga merekam proses pabrik. Simulasi berubah (`tests/sidik-jari.json` dicatat ulang).

- **Rute masuk ke pabrik.** Truk yang dijadwalkan mengambil muatan pabrik keluar dari gardu tol Gol II–V seperti truk lain, masuk Jl. Lingkar Utara, belok kiri ke Jl. Penghubung Pabrik, lalu belok kiri lagi ke Jl. Kawasan Industri. Baknya masih kosong sepanjang jalan.
- **Jalan kawasan jadi dua lajur.** Jl. Kawasan Industri dan Jl. Penghubung Pabrik kini dua arah dengan lajur kiri: truk masuk di lajur utara dan lajur timur, truk keluar di lajur selatan dan lajur barat. Tikungan di ujung jalan penghubung dibuat sepusat, jadi truk masuk dan keluar tidak berpotongan. Mulut simpang di Jl. Lingkar Utara dilebarkan supaya truk yang belok kiri tidak memotong trotoar.
- **Pos jaga kawasan.** Truk berhenti di garis henti gerbang barat untuk diperiksa ±3,5 detik. Setelah itu truk baru masuk bila tidak ada truk lain yang sedang bermanuver di kawasan. Giliran ini dipakai bersama dengan truk yang keluar, jadi di dalam kawasan hanya ada satu truk yang bergerak pada satu waktu. Paling banyak dua truk menuju pabrik sekaligus, supaya antrean di gerbang kawasan tidak sampai ke Jl. Lingkar Utara.
- **Mundur ke dock.** Di halaman pabrik truk lewat lajur timur sampai melewati dock tujuan, membuka pintu belakang, lalu mundur melengkung masuk dock. Pintu gulung dock baru terbuka setelah truk merapat dan menutup lagi saat segel. Halaman diberi garis lajur dan panah arah.
- Jembatan timbang pindah ke lajur keluar. Layar berat dan palang dipindah ke sisi selatan supaya tidak menghalangi truk yang masuk.
- **Putar ulang** kini merekam forklift pabrik (posisi, tinggi garpu, palet yang dibawa, tugas), stok barang jadi, status lini, dan proses tiap truk pabrik (jumlah palet di bak, tahap muat, timbang, pemeriksaan di pos jaga). Saat diputar ulang, palet di bak dan pintu dock mengikuti rekaman.
- Status truk lebih rinci: menuju pabrik, pemeriksaan pos jaga kawasan, menunggu giliran masuk, menuju dock, mundur ke dock. Rute truk yang dipilih menampilkan jalan sampai dock pabrik. Sinematik punya shot truk mundur ke dock pabrik dan truk diperiksa di pos jaga.
- Pemeriksa `pabrik` diperluas: truk tidak boleh masuk kawasan tanpa giliran, hanya satu giliran aktif, dan truk tidak boleh menunggu di gerbang kawasan lebih dari 4 menit. Truk yang menuju dock pabrik ikut dihitung pemeriksa `stuck`.
- Perbaikan yang terungkap urutan acak baru: mobil di Jl. Lingkar Utara tidak lagi ikut antre di persimpangan selama ada truk di depannya sebelum persimpangan. Dulu mobil yang antre lebih dulu tetapi berada di belakang truk membuat antrean persimpangan x 250 saling tunggu saat lampu kuning berkedip, sehingga 17 truk tertahan (seed `30 12 malam`).
- Truk yang keluar dari dock Segar Mart kini memberi jalan pada mobil yang sedang melaju di lajur keluar SPBU. Dulu truk bisa memotong tepat di depan mobil yang tinggal 4 m (seed `20 13 pagi`).

## v69 · 3 Des 2026
Pabrik sekarang benar-benar bekerja: ada produksi, gudang barang jadi, forklift muat, checker, segel, dan jembatan timbang. Simulasi berubah (`tests/sidik-jari.json` dicatat ulang).

- **Lini produksi.** Tiap pabrik punya lini dengan kapasitas sendiri: Pabrik Pemasok Jagorawi 40 palet/jam, Pabrik Semen Bukit Kapur 24 palet/jam (mesin pengantong semen & palletizer), Pabrik Pangan Sawah Segar 32 palet/jam (lini pengisian, pengemasan & pembekuan). Palet jadi masuk gudang barang jadi di dalam gedung.
- **Jadwal henti seperti pabrik sungguhan.** Lini berhenti sebentar saat serah terima shift (06.00, 14.00, 22.00), saat perawatan kiln & packer pabrik semen (02.00–03.00), saat sanitasi lini (CIP) pabrik pangan (03.00–03.40), dan saat gudang barang jadi penuh. Lampu andon di gedung berubah warna sesuai status, dan asap corong menipis saat lini berhenti.
- **Truk dimuat palet demi palet.** Forklift pabrik mengambil palet dari gudang barang jadi, keluar lewat pintu dock, masuk ke bak truk, menaruh palet dari yang paling dalam, lalu mundur. Palet di bak muncul satu per satu. Pabrik Pemasok Jagorawi punya dua forklift, pabrik lain satu. Bila stok barang jadi habis, truk menunggu produksi.
- **Checker dock.** Petugas berdiri di platform di antara dock, mencatat saat muat, lalu menyegel pintu dan menyerahkan surat jalan sebelum truk berangkat.
- **Jembatan timbang.** Truk yang keluar kawasan berhenti di Pos Timbang di Jl. Penghubung Pabrik. Layar menampilkan berat (tara truk + muatan), palang naik setelah ditimbang.
- Panel pabrik menampilkan status lini, produksi hari ini, stok barang jadi, rata-rata waktu muat, alur proses, status tiap dock, dan tugas tiap forklift. Status truk kini lebih rinci (merapat, dimuat x/n, menunggu produksi, segel & surat jalan, timbang keluar). Sinematik punya shot forklift memuat truk dan truk di jembatan timbang.
- Pemeriksa keselamatan ke-32 `pabrik`: forklift hanya boleh masuk bak truk yang siap, truk tidak boleh keluar sebelum penuh, dan tidak boleh melewati jembatan timbang tanpa ditimbang.

## v68 · 3 Des 2026
Kawasan Industri Citeureup: dua pabrik baru ikut mengirim truk ke gudang, dan corong asapnya berasap. Simulasi berubah (`tests/sidik-jari.json` dicatat ulang).

- Dua pabrik baru di sebelah timur Pabrik Pemasok Jagorawi, di selatan tol: **PBK-02 Pabrik Semen Bukit Kapur** dan **PBK-03 Pabrik Pangan Sawah Segar**. Ketiganya membentuk Kawasan Industri Citeureup dan dihubungkan Jl. Kawasan Industri, jalan satu arah ke barat yang menyambung ke Jl. Penghubung Pabrik (bukan tol). Ujung timurnya diberi palang jalan buntu.
- Pabrik hanya mengirim barang yang memang disimpan gudang tujuan. Pabrik semen membawa palet semen dan helm proyek ke Hub Cibinong dan Hub Robotik Depok. Pabrik pangan membawa air minum, botol air, beras, dan kacang polong beku ke DC Cikarang, Cross-Dock Sentul, dan Gudang Dingin Cileungsi. Pabrik Pemasok Jagorawi tetap mengirim barang umum ke semua gudang.
- Hanya satu truk yang keluar dari kawasan pada satu waktu sampai melewati gerbang barat, jadi truk dari tiga pabrik tidak saling potong di jalan kawasan.
- Bentuk gedung beda per pabrik. Pabrik semen punya silo besar, ban berjalan, menara pemanas, dan cerobong setinggi 34 m. Pabrik pangan punya tangki baja tahan karat, ruang ketel dengan dua cerobong, dan unit pendingin di atap.
- Asap corong: gumpalan naik, membesar, lalu hanyut searah angin. Asap semen keabuan, uap pabrik pangan putih. Saat hujan asap lebih rendah dan tipis, saat malam lebih gelap. Hanya tampilan.
- Panel pabrik menampilkan produk, kawasan, dan rute keluar yang benar (dulu masih tertulis "Lajur barat Tol Jagorawi" sejak v55). Tooltip jalan mengenali Jl. Kawasan Industri. Sinematik punya shot truk keluar dari tiap pabrik dan shot corong asap.
- Perbaikan: mobil di lajur tol arah Bogor (v65) kini memperhatikan mobil dari pintu masuk Citeureup yang sedang bergabung. Dulu hanya lajur arah Jakarta yang melakukannya, sehingga pada seed `13 7 pagi` dua mobil bersenggolan di lajur percepatan.

## v67 · 2 Des 2026
Lampu malam sekarang berpendar. Hanya tampilan, simulasi tidak berubah (sidik jari sama dengan v66).

- Saat malam, lampu jalan, lampu dock, lampu dan sorot kendaraan, kanopi gerbang tol, jendela kereta, dan lampu stasiun memancarkan pendar halus. Pendar muncul perlahan menjelang malam dan hilang saat pagi. Siang hari efek ini tidak berjalan sama sekali, jadi tidak ada biaya tambahan.
- Pengaturan baru di menu Waktu & cuaca: **Pendar lampu malam** (Otomatis, Nyala, Mati). Otomatis = nyala di laptop & desktop, mati di HP dan di Mode Ringan supaya tetap ringan. Pilihan tersimpan dan langsung berlaku tanpa memuat ulang. Tautan bisa memaksa dengan `?bloom=1` atau `?bloom=0`.
- Bila perangkat mulai berat, performa adaptif mematikan pendar lebih dulu sebelum menurunkan resolusi.
- Mode foto ikut menyimpan gambar dengan pendar.
- Teknis: efek dibuat sendiri tanpa pustaka baru (render target MSAA 4× di WebGL2, bright pass ½ resolusi, blur gauss di ½ dan ¼ resolusi, campuran screen).

## v66 · 2 Des 2026
Pohon dirombak dari laporan Jundy: jenisnya beragam, penempatannya masuk akal, dan pohon di pekarangan rumah tidak lagi menembus bangunan. Hanya tampilan, simulasi tidak berubah (sidik jari sama dengan v65.2).

- Sembilan jenis pohon yang umum di Bogor dan sekitarnya: mangga/rambutan (bulat rimbun), trembesi (payung lebar), ketapang (bertingkat datar, kadang ada daun merah), kelapa (batang melengkung, pelepah terkulai, ada buahnya), pisang (rumpun batang dengan daun lebar dan daun kering), bambu (rumpun batang melengkung), cemara (kerucut bertingkat), flamboyan (payung dengan bunga jingga), dan semak/puring merah-kuning. Ukuran, condong batang, warna daun, dan jumlah daun berbeda tiap pohon.
- Desa di pinggiran kota: tiap rumah punya 1 sampai 3 pohon pekarangan di belakang atau samping rumah (mangga, pisang, kelapa, bambu) dan kadang semak di depan. Pohon yang tajuknya mengenai rumah, jalan, atau pohon lain dibuang, jadi tidak ada lagi pohon yang menembus atap.
- Sawah: kelapa atau rumpun bambu berbaris teratur di pematang, dan sesekali satu trembesi peneduh di sudut petak. Kebun ditanam berbaris dengan satu jenis per petak (mangga, kelapa, atau pisang).
- Pohon desa sekarang seukuran pohon sungguhan (tajuk mangga sekitar 4,5 m), bukan lagi tiang panjang dengan daun kecil.
- Jalan Lingkar Utara: pohon peneduh satu jenis per ruas sekitar 150 m, seperti deretan pohon jalan sungguhan. Pohon kota, gudang, toko, dan kampung ikut memakai jenis-jenis baru.
- Pohon desa digambar per bentuk dengan InstancedMesh. Draw call di tampilan awal turun dari 204 ke 191, segitiga naik sekitar 5%.

## v65.2 · 2 Des 2026
Penyisiran semua jalan di peta setelah laporan jalan terpotong. Hanya tampilan, simulasi tidak berubah (sidik jari sama dengan v65.1).

- Jl. Lingkar Utara dulu berhenti mendadak di x −294 di tengah sawah, padahal mobil muncul dari sana. Aspal, garis kuning ganda, dan garis tepinya sekarang diteruskan sampai tepi dunia. Trotoar dan lampu jalan tetap berhenti di batas kota.
- Jalan tol dulu berakhir di x 660, padahal lajur mobilnya sampai x 700. Akibatnya mobil yang mulai pudar terlihat melaju di atas rumput. Badan tol, guardrail, marka, dan lampu median sekarang diteruskan sampai tepi dunia.
- Semua jalan kota yang keluar dari grid, plus jalan lokal Citeureup di utara tol, dulu berhenti di ±660 dan terlihat buntu saat zoom keluar. Sekarang semuanya sampai tepi dunia (±1200).
- Jalan z −114 arah timur dulu menembus pagar halaman pabrik pemasok. Sekarang berakhir sebelum pagar dengan palang jalan buntu merah putih.

## v65.1 · 2 Des 2026
Perbaikan tampilan simpang susun dari laporan Jundy. Simulasi ikut berubah sedikit (lajur percepatan arah Bogor digeser), jadi sidik jari regresi dicatat ulang.

- Jalan lokal Citeureup yang baru tidak lagi bolong sebelum kaki jembatan. Dulu aspal berhenti sekitar 3 m sebelum lantai jembatan mulai terangkat, jadi terlihat celah rumput. Sekarang aspal diteruskan ke bawah kaki jembatan, dan tembok pembatas baru muncul setelah jalan mulai naik.
- Lengkung simpang susun Citeureup arah Jakarta (v57) di luar badan tol kini beraspal, sama dengan jalan lokalnya. Dulu aspal jalan lokal langsung berganti beton di pertemuan dua lengkung, jadi kelihatan seperti terpotong. Lantai jembatan arah Bogor juga beraspal.
- Dua ramp arah Bogor yang sejajar di sisi selatan tol dulu hanya berjarak 3,75 m dari as ke as, sehingga pelat jembatan yang naik dan yang turun saling tembus. Sekarang lajur percepatan digeser ke ZHW+14,35 dan lebar ramp jadi satu lajur 3,6 m, jadi ada celah sekitar 1 m di antara keduanya.

## v65 · 2 Des 2026
Fokus rilis ini: Simpang Susun Citeureup untuk arah sebaliknya (arah Bogor), dari backlog. Simulasi berubah, jadi sidik jari regresi dicatat ulang (`tests/sidik-jari.json`).

- Mobil di lajur tol arah barat (dari Jakarta, menuju Bogor) kini juga bisa keluar di Citeureup. Sekitar 30% mobil di lajur itu memutuskan keluar, pindah ke lajur perlambatan di sisi selatan, lalu naik **jembatan layang** yang melintas di atas badan tol ke gardu keluar dan jalan lokal di utara.
- Arah sebaliknya juga ada: mobil dari Jl. Raya Citeureup tap kartu di gardu masuk, naik jembatan layang kedua di atas tol, turun ke lajur percepatan di sisi selatan, lalu bergabung bila lajur tol kosong. Tiga mobil Citeureup baru (`CAR-CW-0..2`) bergantian keluar masuk.
- Ruas jembatan punya tinggi sungguhan (6 m di atas tol). Mobil di atas jembatan tidak dianggap bertabrakan dengan kendaraan di bawahnya, dan pemeriksa keselamatan ikut membedakan tinggi.
- Sisi utara tetap bersih dari persimpangan sebidang: ramp selatan tidak menyentuh Jl. Penghubung Pabrik (z −138), dan dua ramp naik ke jembatan sebelum melintasi tol. Ini mengikuti aturan yang sama dengan v55/v57.
- Tampilan: lantai jembatan beton dengan tembok pembatas, tiang penyangga yang menghindari badan tol dan jalan penghubung, timbunan berdinding di ujung tanjakan, dua jalan lokal baru (x 482 dan 610) dengan lampu jalan, gardu keluar & gardu masuk berkanopi dengan palang, rambu "Pintu keluar Citeureup", "KELUAR", "Masuk Tol Jagorawi · Arah Bogor", dan "Lajur percepatan". Guardrail selatan tol dibuka di mulut ramp, pohon & sawah tidak tumbuh di atas jalur baru.
- Mobil yang naik/turun jembatan ikut miring sesuai tanjakan, lampu dan sorot lampunya ikut naik. Putar ulang merekam tinggi dan kemiringan mobil.
- Perbaikan SPBU yang terungkap oleh urutan acak baru (seed `20 42 cycle`): petugas SPBU yang kembali ke pulau pompa memotong koridor keluar tepat di depan mobil yang melaju 15 km/j. Sekarang orang di sekitar SPBU tidak hanya melihat badan mobil, tetapi juga jalur sejauh jarak hentinya, jadi mereka menunggu mobil lewat dulu.
- Tooltip jalan mengenali pintu keluar & pintu masuk arah Bogor, kedua gardu, dan Jl. Raya Citeureup yang baru. Teks barunya punya versi bahasa Inggris dan ikut diuji `?ujibahasa`.

## v64 · 1 Des 2026
Fokus rilis ini: pintasan keyboard lengkap, dari backlog "pintasan keyboard lengkap". Hanya tampilan, simulasi tidak berubah.

- Peta bisa dikendalikan tanpa mouse: panah untuk menggeser peta (mengikuti arah kamera), `+`/`−` untuk zoom, `Q`/`E` untuk memutar, `H` atau `0` kembali ke tampilan awal, `1`–`5` langsung pindah ke gudang.
- Tombol huruf untuk fitur yang sering dipakai: `I` masuk/keluar gudang, `U` unduh laporan PDF gudang aktif, `X` unduh laporan Excel, `B` tampilan bersih, `C` mode sinematik, `R` putar ulang, `T` peta/tabel, `D` tema gelap/terang, `N` notifikasi, `W` waktu & cuaca. Pintasan lama (`/`, `M`, `P`, `Esc`) tetap.
- Tombol `?` sekarang membuka panel **Pintasan keyboard** berisi semua tombol, termasuk tombol khusus saat putar ulang. Dari panel itu tur perkenalan tetap bisa dimulai. Panel juga ada di menu Waktu & cuaca (disembunyikan di layar sentuh).
- Pintasan tidak aktif saat mengetik di kolom isian, saat tur, mode foto, atau putar ulang (yang punya tombolnya sendiri), dan hanya menekan tombol yang memang terlihat di layar. Panel bisa ditutup dengan `Esc`, fokus keyboard tetap di dalam panel, lalu kembali ke tempat semula.
- Tombol di kontrol peta diberi atribut `aria-keyshortcuts` untuk pembaca layar. Uji bahasa Inggris kini juga membuka panel pintasan.

## v63 · 1 Des 2026
Fokus rilis ini: laporan per gudang yang bisa diunduh sebagai PDF dan Excel, dari backlog "laporan/ekspor". Hanya membaca data, jadi simulasi tidak berubah (sidik jari 22 skenario regresi sama dengan v62.1).

**Laporan PDF**
- Panel setiap gudang punya bagian **Laporan** dengan dua tombol: Unduh PDF dan Unduh Excel. Berkas langsung terunduh, tanpa server dan tanpa pustaka tambahan.
- PDF A4 tegak, siap cetak: kepala biru dengan logo Lumbung, nama gudang, jenis, alamat, tanggal, jam simulasi, dan shift; catatan bahwa datanya simulasi; delapan kartu indikator (stok, bay sibuk, truk tiba & keluar, put-away, okupansi dock, tunggu di gerbang, tepat waktu bertanda perkiraan); tiga kotak kondisi saat ini (truk & gerbang, gudang, kinerja khas sesuai profil gudang); grafik okupansi dock 24 jam (jam terukur, perkiraan riwayat, dan jam berjalan dibedakan warnanya); tabel bay, truk aktif, inventaris, forklift, peringatan, dan kejadian terakhir.
- Tabel yang panjang berlanjut ke halaman berikutnya dengan kepala kolom diulang. Judul bagian tidak pernah tertinggal sendirian di bawah halaman. Tiap halaman punya kaki "Halaman X dari N".

**Laporan Excel (.xlsx)**
- Tujuh lembar: Ringkasan (kepala dengan logo, kartu indikator, kondisi saat ini, peringatan), Dock, Dock per jam, Truk, Inventaris, Forklift, dan Kejadian.
- Bergaya rapi: kepala tabel biru tua, baris selang-seling, status berwarna (hijau, kuning, merah, biru), kolom angka dengan format ribuan, persen, dan menit, baris kepala dibekukan, filter otomatis, data bar di progres truk dan stok, skala warna di peta okupansi per jam dan baterai forklift.
- Total memakai rumus Excel sungguhan (SUM, SUBTOTAL, AVERAGE, progres = palet selesai / palet total), jadi tetap benar setelah difilter. Siap cetak lanskap muat selebar kertas, kepala tabel diulang di tiap halaman cetak.

**Bahasa & uji**
- Dalam mode English isi laporan ikut bahasa Inggris, termasuk nama berkas (`Lumbung_Report_…`).
- Uji baru `?ujilaporan`: membuat PDF dan Excel tiap gudang, memeriksa struktur PDF (xref, offset objek), CRC tiap berkas di dalam zip, dan semua XML Excel; lalu sekali lagi dengan teks data berbahaya (tanda kurung, garis miring terbalik, `<`, `&`, kutip, karakter kontrol). Jadi uji ke-6 di `tests/uji-browser.mjs`. Uji bahasa juga membuat laporan semua gudang.

## v62.1 · 1 Des 2026
Perbaikan pallet jack di Cross-Dock Sentul (sidik jari regresi dicatat ulang).

- Di regresi pertama v62, skenario `20 42 cycle` sempat mencatat pallet jack BGR-02-PJ2 menyerempet PJ1. PJ2 baru keluar dari parkir ke lorong utara lalu berputar menghadap barat, padahal PJ1 sedang berhenti di slot lajur tunda 2 m di sebelah baratnya.
- Penyebabnya: syarat "lorong kosong" sebelum jack keluar parkir hanya memeriksa 1,6 m ke arah barat, padahal moncong jack yang berputar dan badan jack lain masing-masing menjangkau sekitar 1,65 m. Sekarang yang diperiksa 3,6 m.
- Kasusnya dimunculkan lagi dengan membangun ulang kode saat kegagalan itu, lalu dipastikan hilang setelah perbaikan. Delapan seed tambahan (51–58, 20 menit, siklus cepat) dan 22 skenario regresi lulus.

## v62 · 1 Des 2026
Fokus rilis ini: kendaraan yang benar-benar mampir ke SPBU kampung, dari backlog "kendaraan yang benar-benar mampir ke SPBU".

**Simulasi (sidik jari regresi dicatat ulang)**
- Mobil dan motor warga di Jl. x = 250 arah utara kini bisa belok kiri di persimpangan depan masjid, menyusuri jalan depan Segar Mart ke barat, lalu masuk SPBU. Belok masuk dan belok keluar persimpangan sama-sama belok kiri, jadi tidak ada yang memotong arus.
- Di dalam SPBU kendaraan antre ke salah satu dari lima pompa, berhenti untuk mengisi (motor ±10–20 detik, mobil ±18–40 detik), lalu keluar lewat sisi barat kios, menunggu celah di mulut jalan keluar, dan kembali ke utara lewat persimpangan yang sama.
- Kendaraan hanya mampir bila masih ada pompa kosong, dan satu kendaraan saja yang boleh berada di jalur keluar pada satu waktu.
- Pejalan kaki didahulukan: kendaraan berhenti untuk warga di trotoar, petugas SPBU, dan kasir. Warga di trotoar baru memberi jalan bila kendaraan sudah mulai melintas, sedangkan petugas SPBU memberi jalan pada kendaraan yang ada di halaman.
- Petugas SPBU yang menyetor uang ke kasir kini berjalan lurus di garis pulau pompa lalu menyusuri muka kios. Dulu mereka berjalan diagonal di antara lajur pompa, dan di uji awal versi ini sempat bersenggolan dengan mobil yang keluar.
- Jalan depan SPBU dipakai bersama truk Segar Mart. Kendaraan SPBU memperhatikan truk yang keluar dari dock dan yang datang dari persimpangan barat, dan truk juga memperhatikan kendaraan SPBU.
- Pemeriksa keselamatan baru (ke-31): kendaraan yang mampir tidak boleh menyerempet orang dan tidak boleh tertahan lebih dari 3 menit di luar waktu mengisi.

**Tampilan & bahasa**
- Mobil dan motor dekorasi yang dulu diam di pompa dihapus, karena kendaraan yang mengisi sekarang kendaraan sungguhan dari lalu lintas. Tinggal satu motor petugas yang parkir di samping kios.
- Papan "Masuk" dan "Keluar" di mulut jalan SPBU. Tiang harga digeser sedikit ke barat dan truk tangki BBM dipindah ke belakang kios supaya jalur keluar lega.
- Shot sinematik baru yang mengikuti kendaraan di SPBU. Ringkasan uji menampilkan jumlah kendaraan yang sudah mengisi.

## v61 · 1 Des 2026
Fokus rilis ini: ruang loker gudang, dari backlog "ruang loker gudang".

**Simulasi (sidik jari regresi dicatat ulang)**
- Tiap gudang punya ruang loker kecil di timur gedung, di antara gedung dan kantin, pintunya menghadap jalur pejalan kaki staf.
- Saat ganti shift (06.00 dan 18.00), operator gudang dan petugas QC tidak lagi berganti seragam di tempat. Mereka berjalan ke ruang loker, masuk, ganti seragam di dalam, lalu keluar sebagai petugas shift berikutnya dan kembali ke posnya. Satpam, supervisor, dan petugas lain tetap serah terima di posnya seperti sebelumnya.
- Petugas keluar dari loker bergiliran: mereka menunggu sampai semua rekan yang ikut ganti shift sudah masuk, lalu keluar satu per satu dengan jeda beberapa detik supaya tidak berdesakan di pintu. Ada batas waktu supaya tidak ada yang tertahan di dalam bila rekannya terlambat.

**Tampilan & bahasa**
- Bangunan ruang loker: dinding putih dengan plint dan lis atap biru, pintu terbuka, jendela, deret loker yang terlihat dari jendela, bangku lepas sepatu, rak sepatu, dan papan nama "Ruang Loker".
- Staf yang datang dan pulang naik motor kini berjalan ke pintu ruang loker, bukan ke pintu staf di sisi gedung.
- Panel gudang punya baris "Ruang loker" saat ada yang ganti seragam, dan panel pekerja menampilkan status "Ganti shift". Ada shot sinematik baru di depan ruang loker. Data mentah gudang menambah `locker` (jumlah yang sedang ganti, total ganti seragam).
- Semua teks baru punya terjemahan Inggris.

## v60 · 30 Nov 2026
Fokus rilis ini: kuli angkut yang membongkar karung dengan tangan, dari backlog "bongkar manual oleh kuli untuk muatan curah/karung".

**Simulasi (sidik jari regresi dicatat ulang)**
- Truk baru: truk bak kayu terbuka (CDD, maks 4 palet) yang membawa karung lepas, bukan palet. Satu truk per gudang di Hub Cibinong (Semen 50 kg) dan DC Cikarang (Beras 50 kg). Truk ini selalu datang untuk dibongkar, dan hanya satu yang dikirim ke gudang pada satu waktu.
- Dua kuli angkut per gudang menunggu di Pos Kuli Angkut, bangku di sebelah timur platform. Begitu truk karung merapat dan bak terbuka, mereka naik tangga platform, menyusuri tepi dock, lalu naik ke bak.
- Kuli memanggul karung satu per satu dari tumpukan ke palet kosong di ujung belakang bak. 10 karung = 1 palet. Begitu palet penuh, forklift dock mengambilnya seperti palet biasa lalu menaruhnya di staging. Selama forklift mengangkat, kuli menyingkir ke samping palet.
- Kuli dan forklift berbagi koridor dock dengan aturan yang sama seperti antar-forklift: kuli hanya melintas saat tidak ada forklift yang sedang memakai koridor di depan bay, dan forklift menunggu selama kuli melintas.
- Truk karung baru boleh keluar dari dock setelah kedua kuli turun.
- Forklift yang mengambil palet karung tetap memegang koridor dock sampai ia mundur, karena di posisi itu ekornya masih menjorok ke koridor, dan forklift lain tidak boleh membuntutinya. Versi awal fitur ini membuat dua kebuntuan forklift di uji regresi (seed `20 21 cycle` dan `30 12 malam`).
- Barang karung masuk ke inventori gudang sebagai barang inti baru (Semen 50 kg, Beras 50 kg), tetapi hanya datang lewat truk bak. Palet lama tidak berubah isinya.

**Tampilan & bahasa**
- Model truk bak kayu: lantai papan, dinding papan hijau dengan lis kuning, terpal biru tergulung di dinding depan, dan papan belakang yang jatuh menggantung saat dibuka.
- Karung tergambar sebagai tumpukan 5 lapis × 2 karung, warnanya mengikuti barang. Tumpukan di bak berkurang dan palet di ujung bak bertambah satu karung tiap kali kuli menaruhnya.
- Gerakan baru: kuli membungkuk mengambil karung, memanggulnya di bahu dengan satu tangan menahan, lalu membungkuk lagi menaruhnya. Naik dan turun tangga platform memakai langkah tangga.
- Pos Kuli Angkut: bangku kayu, galon air, karung kosong terlipat, dan papan nama.
- Panel gudang punya baris "Kuli angkut" (sedang membongkar truk mana, palet ke berapa, karung hari ini). Panel truk menampilkan status "Dibongkar kuli" dan progres "Kuli menyusun palet". Panel palet menyebut "Karung 50 kg" dan jumlahnya dalam karung.
- Mode sinematik punya shot "Kuli bongkar karung". Data mentah gudang menambah `kuli` (jumlah kuli, truk yang dibongkar, karung & palet hari ini).
- Semua teks baru sudah ada terjemahan bahasa Inggris. Sekalian diperbaiki: "sekarang waktu Dzuhur/Maghrib/…" di panel warga kampung dulu tidak ikut diterjemahkan.

## v59 · 30 Nov 2026
Fokus rilis ini: kantor admin di tiap gudang, dari backlog "kantor admin gudang". Sopir sekarang menyerahkan surat jalan dulu sebelum istirahat.

**Simulasi (sidik jari regresi dicatat ulang)**
- Sopir yang turun untuk istirahat saat truknya dibongkar/dimuat lewat dulu ke loket kantor admin, berdiri ±7–12 detik menyerahkan surat jalan, lalu lanjut ke Pos Sopir.
- Ada dua loket. Kalau keduanya sedang dipakai, sopir langsung ke Pos Sopir.
- Kalau muatan selesai saat sopir masih di loket atau masih di jalan, loket dilepas dan sopir kembali ke truk.

**Tampilan & bahasa**
- Kantor Admin kecil di selatan Pos Sopir. Dua loket berkaca menghadap jalur pejalan kaki, lengkap dengan meja loket, petugas di balik kaca, pintu, dan papan "Kantor Admin · Surat jalan · Dokumen".
- Status sopir di panel truk: "menuju kantor admin" dan "menyerahkan surat jalan di kantor admin". Teks baru sudah punya terjemahan bahasa Inggris.

## v58 · 30 Nov 2026
Fokus rilis ini: Mode Ringan supaya Lumbung tetap jalan di HP dengan RAM 2–4 GB. Hanya tampilan: simulasi dan sidik jari regresi tidak berubah.

**Mode Ringan**
- Nyala otomatis di perangkat yang melaporkan RAM 4 GB atau kurang (`navigator.deviceMemory`). Bisa dipaksa lewat menu Waktu & Cuaca (Otomatis / Nyala / Mati) atau tautan `?ringan=1` / `?ringan=0`.
- Tanpa bayangan, tanpa antialiasing, dan resolusi render 1×.
- Lingkaran memakai segmen lebih sedikit, dan sudut membulat kecil jadi tajam. Figur orang, palet, roda, dan lampu lalu lintas jauh lebih ringan.
- Tekstur kanvas di atas 256 px digambar setengah ukuran.
- Pinggiran kota memakai pohon lebih sedikit.
- Salinan CPU dari geometri statis gabungan dibuang setelah dikirim ke GPU. Geometri yang bisa diklik tetap disimpan, jadi memilih truk, forklift, dan orang tetap jalan.

**Hasil ukur (Chrome headless, profil HP 390×844, GPU software SwiftShader, jadi angka absolut bukan angka HP asli)**

| | Kualitas penuh | Mode Ringan |
|---|---|---|
| Segitiga per frame | ±2,30 juta | ±0,94 juta |
| Memori tekstur | ±113 MB | ±31 MB |
| Data geometri di memori JS | ±85 MB | ±20 MB |
| Memori proses halaman | ±487 MB | ±412 MB |
| Memori proses GPU | ±499 MB | ±390 MB |

## v57 · 30 Nov 2026
Fokus rilis ini: Tol Jagorawi punya pintu keluar dan pintu masuk di tengah ruas, lewat simpang susun, bukan persimpangan sebidang.

**Kenapa**
- Sampai v56 mobil hanya bisa keluar tol lewat gerbang di ujung ruas. Tol sungguhan punya pintu keluar/masuk di tengah ruas, dan aturannya (PP 23/2024) sambungan ke jalan umum harus tidak sebidang.

**Jalan & simulasi (sidik jari regresi dicatat ulang)**
- Simpang Susun Citeureup di sisi utara tol (x ≈ 450–630). Pintu keluar: mobil tol arah timur pindah ke lajur perlambatan di kiri, belok ke jalan lokal, lalu berhenti dan tap kartu di gardu keluar. Pintu masuk: dari jalan lokal ke gardu masuk, belok ke lajur percepatan, lalu bergabung ke tol.
- Sekitar 35% mobil tol arah timur keluar di Citeureup. Mobil hanya mulai menyimpang bila lajur kiri (lajur truk) kosong di sekitarnya, kalau tidak batal dan lurus. Jarak aman ke truk di belakang dihitung dari kecepatan truk, karena truk tol (70 km/j) jauh lebih cepat dari mobil yang sedang pindah lajur.
- Mobil di lajur percepatan hanya bergabung bila ada celah di lajur truk dan lajur mobil, juga dihitung dari kecepatan kendaraan di belakang. Versi awal v57 memakai jarak tetap dan regresi menangkap dua tabrakan truk–mobil saat bergabung (`13 7 pagi`, `15 5 pagi`). Kalau belum ada, mobil menunggu di ujung lajur percepatan.
- Di ruas bersama, mobil ramp, mobil tol, dan truk hanya memperhatikan kendaraan yang ada di depannya. Jadi mereka tidak bisa saling menunggu.
- Mobil yang keluar di Citeureup muncul lagi di pintu masuk setelah 6–20 detik, jadi jumlah mobil tetap. Ada 4 mobil warga Citeureup tambahan yang mulai dari jalan lokal.
- Motor (kurir dan motor warga) sekarang dilarang masuk tol. Di persimpangan arteri terakhir sebelum gerbang tol (x 250), motor arah timur wajib belok, dan motor dari jalan kota tidak belok ke arah tol. Mobil yang lajur asalnya tol tidak pernah tampil sebagai motor. Dulu motor bisa terlihat melaju di jalan tol.

**Tampilan & bahasa**
- Ramp beton mengikuti jalur simulasi persis, dengan marka tepi, guardrail di sisi lahan, dan pulau rumput di antara dua ramp. Garis tepi tol jadi putus-putus tebal di mulut ramp.
- Gerbang Tol Citeureup: pulau gardu, kios pembaca kartu di sisi kanan pengemudi, atap, dan palang yang terbuka setelah mobil tap kartu.
- Jalan lokal Jl. Raya Citeureup ke utara, dengan lampu jalan.
- Rambu "Pintu keluar Citeureup", "KELUAR", "Lajur percepatan · Beri jalan", "Masuk Tol Jagorawi", dan "Jl. Raya Citeureup".
- Panah belok (lurus, kiri, kanan) di keempat mulut persimpangan Jl. Lingkar Utara × x ±250.
- Tooltip baru untuk simpang susun, kedua ramp, gerbang tol, dan jalan lokal. Semua teks baru sudah punya terjemahan bahasa Inggris.

## v56 · 30 Nov 2026
Fokus rilis ini: mobil di Jl. Lingkar Utara tidak lagi cuma lurus, tapi bisa masuk dan keluar jalan kota.

**Simulasi (sidik jari regresi dicatat ulang)**
- Di dua persimpangan arteri yang punya lajur mobil utara–selatan (x ±250), mobil boleh belok kiri atau kanan. Belok masuk ke arteri juga boleh. Putar balik tidak boleh, karena arteri bergaris ganda.
- Mobil yang belok masuk ke arteri dari jalan kota dianggap belum bayar tol, jadi tetap tap kartu di gardu bila menuju tol.
- Mobil hanya belok masuk ke arteri bila mulut persimpangan dan 14 m sesudahnya bebas dari badan truk.
- Mobil yang sudah 5 detik menunggu belok karena jalan tujuannya penuh akan batal belok dan lurus saja. Dulu satu mobil yang menunggu belok ke jalan penuh bisa menahan seluruh lajur arteri, termasuk truk, lebih dari 2 menit (ketahuan saat menguji fitur ini).

**Tampilan & bahasa**
- Tooltip baru untuk persimpangan di Jl. Lingkar Utara (boleh belok kiri/kanan, tanpa putar balik).
- Tooltip jalan sekarang ikut diuji bahasa Inggris. Ternyata 15 teks tooltip jalan sejak v38 belum punya terjemahan, sekarang sudah.

## v55 · 30 Nov 2026
Fokus rilis ini: tata jalan yang sesuai aturan jalan tol di Indonesia, dan mobil kota ikut lewat Jl. Lingkar Utara dan Tol Jagorawi.

**Kenapa**
- PP 23/2024 tentang Jalan Tol mensyaratkan jalan tol tanpa persimpangan sebidang, dan tol hanya disambung ke jalan umum lewat jalan penghubung.
- Persimpangan berlampu merah di Jl. Lingkar Utara itu sah karena jalannya arteri, bukan tol. Masalahnya, arteri itu menyambung lurus dari tol dengan pagar besi seperti jalan bebas hambatan, jadi terlihat seperti tol yang punya lampu merah.
- Ada juga pelanggaran beneran: truk pabrik pemasok masuk ke badan tol lewat celah guardrail.

**Jalan**
- Jl. Lingkar Utara sekarang jelas jalan kota: trotoar berkerb dan lampu jalan di kedua sisi, menggantikan pagar besi. Trotoar terputus di mulut persimpangan.
- Celah guardrail pabrik dihapus, guardrail tol utuh di kedua sisi.
- Jalan penghubung pabrik (non-tol) baru: dari halaman pabrik ke barat sejajar tol (tidak menyentuh badan tol), lalu simpang tiga di Jl. Lingkar Utara dengan garis henti dan papan "Jl. Penghubung Pabrik · Bukan jalan tol".
- Gerbang Tol Jagorawi: lajur dalam (segaris arteri) sekarang Gol I untuk mobil, lajur tengah (segaris lajur kiri tol) Gol II–V untuk truk, lajur luar tutup. Palang lajur mobil ikut naik setelah mobil tap kartu.
- Tooltip jalan: tol "tanpa persimpangan sebidang", arteri "lampu merah & trotoar", tooltip baru untuk jalan penghubung.

**Simulasi (sidik jari regresi dicatat ulang)**
- 24 mobil kota sekarang lewat Jl. Lingkar Utara dan Tol Jagorawi. Mereka berhenti di lampu merah arteri dan tap kartu ±2 dtk di gardu Gol I sebelum palang naik.
- Mobil dan truk di arteri sekarang saling melihat dan antre satu sama lain. Dulu tidak perlu, karena mobil tidak pernah ada di jalan itu.
- Truk masuk dan keluar gardu lewat lajur tengah, lalu pindah ke lajur arteri di depan corong gerbang. Arah keluar kota: truk dan mobil hanya berpisah lajur, tidak saling potong. Arah masuk kota: satu-satunya titik gabung ada tepat setelah gardu, dan dipakai bergantian (satu jenis kendaraan pada satu waktu). Kendaraan yang masih terhalang di depan titik gabung (misalnya sedang tap kartu, atau ada mobil di depannya) tidak memegang giliran, supaya tidak saling kunci.
- Truk pabrik keluar lewat jalan penghubung, menunggu giliran di simpang tiga, lalu langsung menuju gudang tanpa lewat gardu tol.
- Perbaikan yang ikut terungkap: mobil yang "terlanjur jalan" saat kuning tapi akhirnya berhenti sebelum garis kini kembali mengikuti lampu. Mobil yang menunggu ruang kosong di seberang persimpangan juga keluar dari antrean. Dulu mobil dari utara di x=250 bisa menahan mobil arteri satu fase hijau penuh (±34 dtk).

## v54.1 · 30 Nov 2026
Benda bulat sekarang benar-benar bulat. Hanya tampilan, sidik jari simulasi 22 skenario regresi sama dengan v54.

- Jumlah sisi lingkaran (roda, ban, velg, tiang, tangki, drum, kepala dan badan orang, kerucut, dan lainnya) tidak lagi angka tetap per benda. Sekarang dihitung dari ukurannya, supaya tepi poligon menyimpang kurang dari 4 mm dari lingkaran asli (8 mm di HP). Di zoom terdekat itu kurang dari 1 piksel.
- Paling terasa di roda mobil, angkot, pikap, motor, dan forklift kecil yang dulu cuma 10 sisi (kelihatan seperti segi sepuluh). Sekarang 20 sisi.
- Benda besar dibatasi 48 sisi (28 di HP), bola 24 sisi (16 di HP), supaya beban grafis tetap ringan. Di tampilan dekat gudang jumlah segitiga per frame naik sekitar 4%.
- Perbaikan terjemahan: aktivitas warga "Sholat Dzuhur berjamaah" (dan empat waktu sholat lainnya) kini punya versi bahasa Inggris. Dulu lolos dari uji bahasa kalau uji tidak jalan pas jam sholat.

## v54 · 30 Nov 2026
Fokus rilis ini: jalan tol dan jalan biasa sekarang mudah dibedakan, dan truk memakai tol seperti di dunia nyata.

**Tampilan jalan**
- Tol Jagorawi sekarang berupa perkerasan beton terang dengan sambungan pelat tiap 5 m. Jl. Lingkar Utara (jalan arteri, bukan tol) tetap aspal gelap dengan garis ganda kuning. Di gaya realistis keduanya dulu sama-sama abu-abu gelap.
- Ruas tol dibuat lebih lebar: 2×2 lajur 3,6 m, bahu luar, median beton, guardrail, dan patok pengarah bermata merah.
- Gerbang Tol Jagorawi dibangun ulang menjadi gardu tol otomatis dengan 3 lajur per arah:
  - lajur tengah Gol II–V untuk truk, dua lajur luar Gol I untuk mobil;
  - kios pembaca kartu di sisi pengemudi, pulau gardu bergaris kuning-hitam;
  - lampu lajur (panah hijau, silang merah untuk lajur tutup);
  - badan jalan melebar dari Jl. Lingkar Utara ke plaza, lalu menyempit ke ruas tol.
- Rambu baru:
  - batas kecepatan tol (maks 100, min 60, truk maks 80) dan Jl. Lingkar Utara (50);
  - Awal/Akhir Jalan Tol, Truk & bus gunakan lajur kiri, Siapkan kartu uang elektronik.
- Papan hijau di atas tol sekarang dipasang di atas lajur arah yang benar. Rambu punya papan belakang, jadi tulisannya tidak terbaca terbalik dari belakang.
- Legenda jalan di gaya realistis sekarang memakai warna yang sama dengan peta, dan menambahkan baris Gerbang tol.
- Tooltip jalan menjelaskan bedanya: tol berbayar tanpa lampu merah, arteri gratis maks 50 km/j.

**Simulasi (sidik jari regresi dicatat ulang)**
- Di ruas tol truk memakai lajur kiri (lajur lambat), sesuai aturan kendaraan berat. Sekitar 30–60 m sebelum gerbang truk pindah ke lajur gardu Gol II–V.
- Batas kecepatan truk di tol naik dari 55 ke 70 km/j. Di Jl. Lingkar Utara dan jalan kota tetap lebih pelan.
- Truk dari pabrik pemasok masuk ke lajur kiri tol, lalu ikut pindah lajur yang sama.
- Perbaikan yang terungkap urutan acak baru: petugas karung di sorter DC kini boleh melewati rekan sorter yang sedang diam di posnya. Dulu keduanya bisa saling tunggu di lajur sorter yang sempit (seed `20 21 cycle`).

## v53 · 30 Nov 2026
Fokus rilis ini: gerak tubuh orang yang lebih mirip dunia nyata. Semuanya di lapis tampilan, jadi sidik jari simulasi 22 skenario regresi tidak berubah.

**Naik dan turun tangga**
- Penumpang KRL yang lewat tangga stasiun sekarang menapak per anak tangga. Badan naik atau turun bertahap mengikuti langkah, lutut kaki yang diayun terangkat lebih tinggi saat naik, dan saat turun lutut kaki tumpu menekuk menurunkan badan.
- Langkahnya sedikit lebih pelan di tangga. Penumpang di eskalator tetap berdiri diam.

**Sopir naik dan turun kabin truk**
- Pose tiga titik tumpu: satu kaki di anak tangga kabin, kedua tangan meraih pegangan, badan condong ke kabin.
- Saat turun, sopir menghadap kabin dan turun mundur, sesuai aturan K3 sopir truk.

**Picker di gudang ber-rak**
- Saat mengambil karton, picker membungkuk dan menekuk lutut sesuai tinggi palet di lokasi picking. Palet satu lapis berarti jongkok dalam, palet tiga lapis cukup sedikit membungkuk. Gerakannya berulang: menjangkau, memegang, lalu mengangkat ke dada.
- Kardus terlihat di tangan sejak diambil dari rak sampai ditaruh di palet pesanan di meja packing.

**Operator forklift istirahat makan**
- Saat giliran istirahat, operator turun dari kursi forklift sambil berpegangan, lalu berjalan ke kantin. Rutenya lewat jalur pejalan kaki di platform dock, tangga di ujung timur platform, dan sisi timur gedung.
- Di kantin ia mengambil makanan, duduk, dan makan, lalu kembali dan naik ke forklift sebelum gilirannya selesai.
- Di jalan ia berhenti memberi jalan bila ada forklift yang bergerak di depannya.
- Di mode Siklus cepat gilirannya hanya beberapa detik, jadi operator cukup turun dan minum di samping forklift.

## v52 · 30 Nov 2026
Fokus rilis ini: kehidupan kota yang lebih mirip Bogor sehari-hari, dan perlengkapan K3 di gudang.

**Kendaraan kota beragam (hanya tampilan)**
- Mobil di lalu lintas kota kini digambar sebagai sedan, MPV keluarga, angkot (warna per trayek, papan trayek di atap, pintu samping terbuka), pikap bak terbuka berisi karung dan krat, atau motor warga dengan jaket dan helm berwarna. Motor kurir ungu tetap ada.
- Jenisnya ditentukan dari ID mobil, jadi simulasi lalu lintas tidak berubah.

**Kampung di blok timur, dekat Hub Robotik Depok (simulasi berubah)**
- **SPBU** dengan kanopi, tiga pulau pompa, minimarket, toilet, musholla, papan harga, pompa angin, mobil dan motor yang sedang mengisi, serta truk tangki BBM yang membongkar ke tangki pendam.
- **Masjid Al-Hikmah** dengan kubah, menara, mihrab di dinding barat (arah kiblat), serambi bersajadah, tempat wudhu, rak sandal, pagar, dan parkir motor jamaah.
- **Deretan warung** yang menghadap jalan: Warung Makan, Kopi dan Gorengan, Bakso (lengkap dengan gerobaknya), Sembako, Pulsa dan Token, Tambal Ban. Ada juga rumah warga dan pangkalan ojek.
- **Warga dengan pekerjaannya masing-masing**:
  - Dua petugas SPBU mengisi BBM, mengarahkan kendaraan, dan menyetor uang ke kasir.
  - Kasir SPBU.
  - Empat pedagang yang memasak dan melayani.
  - Montir tambal ban.
  - Marbot yang menyapu halaman masjid.
  - Empat pembeli yang makan, ngopi, dan pindah warung.
- **Sholat berjamaah:** saat masuk waktu Subuh, Dzuhur, Ashar, Maghrib, dan Isya, sebagian warga berjalan ke masjid lalu duduk berbaris di serambi menghadap kiblat. Jamnya perkiraan untuk Bogor dan bisa bergeser beberapa menit sepanjang tahun.
- Semua warga kampung bisa diklik. Panelnya menampilkan peran, tempat, tugas, dan aktivitas saat ini. SPBU, masjid, warung, dan warganya juga muncul di pencarian. Ada shot sinematik baru: sholat berjamaah, petugas SPBU, dan warung siang.

**Gudang: K3 dan kebersihan**
- APAR di dinding muka dock di antara pintu bay.
- Rambu Wajib APD dan batas kecepatan 10 km/j di gerbang.
- Polisi tidur dan kerucut setelah palang.
- Cermin cembung di ujung area tunggu.
- Kotak P3K dan rambu titik kumpul di Pos Sopir.
- Tempat sampah terpilah (organik, anorganik, B3) di kantin.
- Ganjal roda kuning dipasang di roda belakang truk selama truk merapat di dock gudang atau toko.
- Petugas kebersihan baru di tiap gudang (simulasi berubah): menyapu area kantin, membersihkan meja saat jam makan, dan memilah sampah.

**Perbaikan**
- Nomor giliran gerbang kini dihapus begitu truk lewat palang. Sebelumnya truk yang kembali dari toko membawa retur masih menyimpan nomor lamanya, jadi truk lain di persimpangan terakhir mengalah ke truk yang posisinya masih jauh di toko (terungkap di seed `15 5 pagi`, antrean di jalan depan DC Cikarang).

**Uji**
- Sidik jari `tests/sidik-jari.json` dicatat ulang karena ada warga dan petugas baru. Uji bahasa dan pencarian ikut kata kunci `spbu` dan `warung`.

## v51 · 30 Nov 2026
Fokus rilis ini: armada truk yang beragam dan asal barang yang jelas. Truk bongkar sekarang bisa datang dari pabrik pemasok, bukan hanya muncul dari ujung tol.

**Variasi armada (simulasi berubah)**
- Ada lima kelas truk: **Tronton wingbox** (6 palet, pintu samping bersirip), **CDD box** (4 palet), **CDE box** (2 palet, roda lebih kecil), **Tronton reefer** dan **CDD reefer** (unit pendingin di depan bak).
- Komposisi armada mengikuti jenis gudang. Gudang Dingin Cileungsi hanya memakai reefer, DC Cikarang banyak CDD dan CDE, Cross-Dock Sentul didominasi tronton. Kelas tiap truk tetap sepanjang sesi (dihitung dari ID, tidak menggeser urutan acak lain).
- Jumlah palet per kiriman dibatasi kapasitas kelasnya. Palet di bak ditata dari belakang, jadi truk pendek tetap dibongkar dan dimuat forklift dari pintu belakang yang sama.
- Panjang kabin, posisi as roda, lampu, sein, sorot lampu malam, lingkaran tabrakan, posisi pintu kabin sopir, dan titik mogok ikut kelasnya. Pemeriksa jarak antre memakai panjang truk sebenarnya.
- Toko dilayani CDD dan CDE (serta reefer untuk barang dingin). Tronton kering yang memuat langsung berangkat ke luar kota.
- Panel truk menampilkan baris **Armada** (kelas dan kapasitas maksimum). Tabel truk punya kolom Armada, dan pencarian ikut mencocokkan kelas.

**Pabrik pemasok di ujung tol (simulasi berubah)**
- Di ujung timur Tol Jagorawi sekarang berdiri **Pabrik Pemasok Jagorawi** (PBK-01): gedung pabrik beratap gergaji, empat dock muat di sisi barat, silo, cerobong, pos jaga, palet produk siap kirim, dan pagar.
- Sebagian truk bongkar (tronton, reefer, dan CDD, sekitar 60% bila ada dock kosong) muncul di dock pabrik dengan pintu belakang terbuka, dimuat 14 sampai 24 detik, menutup pintu, lalu keluar lewat jalan pabrik dan celah guardrail ke lajur barat tol. Pintu gulung dock pabrik terbuka selama truk dimuat.
- Lajur tempat truk pabrik bergabung ada di timur titik muncul truk biasa, jadi tidak ada arus lain yang dipotong. Satu truk keluar pada satu waktu.
- Asal kiriman (KRM) truk ini tercatat sebagai pabrik. Status truk: **Dimuat di pabrik** lalu **Keluar pabrik**. Rute di peta dimulai dari dock pabrik.
- Pabrik bisa diklik: panel berisi dock yang terisi, truk berangkat hari ini, palet yang dikirim, dan komposisi armada. Pabrik juga muncul di pencarian dan punya shot sinematik sendiri.

**Jadwal kedatangan & keluar halaman (simulasi berubah)**
- Jumlah truk dari pool yang sedang menuju satu gudang dan belum check-in (termasuk yang sedang dimuat di pabrik) dibatasi sebanyak kapasitas area tunggunya: dua untuk gudang berlajur panjang, satu untuk Cross-Dock Sentul dan Hub Robotik Depok. Ini menutup dua kasus di versi awal v51 (seed `15 3 siang` dan `13 7 sore`): truk berikutnya menunggu dua kali proses check-in atau dua siklus lampu di jalan depan gudang (> 45 dtk).
- Truk yang turun dari halaman ke jalan depan (berangkat, antar-gudang, atau ke toko) sekarang menunggu sebelum belok bila ada truk lain yang sudah melaju di jalan depan dari arah barat. Sebelumnya truk dari bay timur bisa masuk tepat di samping truk dari bay barat (seed `20 31 siang` versi awal v51, di Cross-Dock Sentul).

**Perbaikan keselamatan yang terungkap oleh urutan acak baru (simulasi berubah)**
- Forklift dock yang ingin mengikuti forklift lain di koridor sekarang menjaga jarak 8 m (bukan 4,4 m) selama forklift di depannya masih mundur keluar dari trailer. Sebelumnya forklift pengikut bisa menabrak ekor forklift yang sedang mundur ke koridor (seed `30 12 malam`, Cross-Dock Sentul).
- Reach truck di DC Cikarang kini juga mengerem untuk operator induksi dan petugas karung sorter, bukan hanya picker (seed `20 42 cycle`: petugas karung yang memberi jalan melangkah ke lajur reach truck).
- Sopir yang berjalan kembali ke truknya boleh lewat lebih rapat (0,25 m) di depan truk yang sedang merapat di dock, sama seperti di samping truk yang berhenti. Sebelumnya sopir bisa terjepit di antara bemper truk docked dan truk yang sedang mundur ke bay sebelah, lalu keduanya saling tunggu (seed `20 42 cycle`, Hub Cibinong).

**Kontrak data**
- `trucks` menambah `truckClass` dan `capacityPallets`. Tabel baru `factories` (`id, name, type, address, docks[{code,truckId}], trucksLoadedToday, palletsToday`). Kiriman dari pabrik punya `origin` nama pabrik.

**Uji**
- Sidik jari `tests/sidik-jari.json` dicatat ulang (`npm run uji -- --perbarui`) karena perilaku simulasi berubah. Harness Node mencetak ringkasan `pabrik`. Uji bahasa dan uji XSS ikut membuka panel pabrik.

## v50 · 29 Nov 2026
Fokus rilis ini: mesin di dalam gudang, plus perbaikan antrean truk di gerbang.

**Sorter paket di DC Cikarang (simulasi berubah)**
- Di pita depan DC Cikarang sekarang ada **sorter paket linear** dengan roda pembelok (pop-up wheel sorter), jenis mesin yang dipakai pusat sortir e-commerce dan kurir.
- Alurnya: dua **operator induksi** meletakkan paket di sabuk dengan label menghadap atas. Paket lewat **gerbang pindai DWS** (baca label, ukur, timbang), lalu roda pembelok di jalur tujuannya naik dan mendorong paket ke chute rol. Paket meluncur ke karung di rak karung.
- Ada enam tujuan: Jakarta Timur, Bekasi, Karawang, Bogor, Depok, Tangerang. Tiap jalur punya papan tujuan dan lampu jalur (hijau, kuning saat ≥ 80%, merah berkedip saat penuh).
- Dua **petugas karung** mengikat karung yang penuh (40 paket), memasang karung baru, lalu memasukkan karung ke rol kontainer. Karung di rol kontainer ikut dimuat setiap ada truk muat DC yang berangkat.
- Label yang tidak terbaca (±1,5%) dan paket yang karung tujuannya penuh diteruskan ke **bak no-read** di ujung sabuk. Petugas memindainya manual, lalu paket diinduksi ulang.
- Saat jam makan, operator bergantian istirahat. Line tetap jalan dengan satu operator, dan satu petugas karung menangani semua jalur.
- Laju induksi mengikuti kesibukan per jam, sekitar 2.600 paket/jam di jam sibuk dengan dua operator. Lampu menara di ujung line menyala hijau saat normal, kuning saat ada karung penuh, dan merah saat bak no-read menumpuk.
- Panel DC Cikarang punya bagian **Sorter paket** (laju 10 menit terakhir, jumlah tersortir, no-read, isi karung per tujuan, petugas). Sorter bisa diklik untuk membuka panel mesinnya sendiri.

**Mesin stretch wrapping (simulasi berubah)**
- Meja packing di Hub Cibinong, DC Cikarang, dan Gudang Dingin Cileungsi sekarang berupa **mesin stretch wrapping semi-otomatis**: meja putar di bawah palet pesanan dan tiang dengan kereta film yang naik-turun.
- Picker menempelkan ujung film, mesin memutar palet selama 12 detik (aslinya ±60 detik, seluruh siklus gudang memang dipadatkan), lalu picker memotong film. Palet ikut berputar di tampilan 3D.

**Kontrak data**
- Tabel baru `machines` (`id, siteId, type, code, name`). Sorter menambah `status, beltSpeedMs, parcelsPerHour, inducted, sorted, onBelt, noReadPct, rejectBin, waitingReinduction, chutes[], rollCages[], sacksClosed, sacksShipped`. Wrapper menambah `status, palletId, palletsWrapped, cycleSec`.

**Tampilan**
- Saat kamera berada di dalam gudang, truk yang sedang merapat di dock gudang itu dibuat tembus pandang supaya area depan gudang (dan sorter) tidak tertutup trailer. Palet di dalam trailer tetap terlihat.
- Palet hiasan di balik pintu bay DC dilepas karena tempatnya kini dipakai sorter.
- Pencarian menemukan mesin (`SRT-01`, `WRP-01`). Shot sinematik baru: sorter paket dan mesin wrapping.

**Perbaikan antrean gerbang (simulasi berubah)**
- Temuan terbuka v49 ditutup: di seed `20 61 cycle`, truk antar-gudang dari jalan depan menyalip truk yang sudah menunggu di jalan samping BGR-01, sehingga truk itu tertahan ±50 dtk di jalan raya.
- Sekarang truk yang lebih dulu berada < 40 m dari gerbang mendapat nomor giliran. Truk lain yang mendekat (< 70 m) berhenti di garis persimpangan terakhir sebelum halaman sampai truk bernomor lebih kecil lewat palang. Truk di belakang pada lajur yang sama tidak ditunggu, dan setelah 30 dtk menunggu giliran truk boleh jalan (pengaman).

**Keselamatan & uji**
- Cross-dock: forklift dock kini menunggu di koridor bila pallet jack sedang melayani slot lajur di x pintu yang sama, dan pallet jack tidak mulai berbelok ke slot di x pintu yang sedang dituju forklift dock. Dulu ekor jack yang menghadap lajur muat bisa masuk ke ruang slot pintu saat forklift mengambil palet di sana (muncul di skenario `15 9 malam` setelah urutan acak bergeser).
- Pemeriksa ke-30 **Mesin gudang**: paket sorter tidak boleh hilang atau bertumpuk di sabuk, karung dan rol kontainer tidak boleh melebihi kapasitas, dan wrapper tidak boleh berputar lebih dari 60 dtk.
- Sidik jari regresi dicatat ulang dengan `--perbarui` karena perilaku simulasi berubah. Seed `20 61 cycle` kini lulus. Uji bahasa Inggris juga membuka semua mesin.

## v49 · 29 Nov 2026
Fokus rilis ini: masuk ke dalam gudang. Sekarang kelima gudang bisa dimasuki, dan isi Cross-Dock Sentul serta Hub Robotik Depok ikut hidup.

**Masuk ke dalam gudang (tampilan)**
- Tombol rumah di kontrol peta, tombol **Masuk ke dalam gudang** di panel gudang, atau ketuk dua kali gedung: kamera turun rendah ke lantai gudang, atap dan dinding dibuka, dan pandangan bisa digeser serta diputar tanpa keluar dari dinding gedung.
- Bilah di atas peta menampilkan gudang yang sedang dimasuki, tombol pindah ke gudang sebelumnya/berikutnya, dan tombol Keluar. Esc atau zoom keluar juga keluar. Selama di dalam, kartu KPI dan kartu pelacakan disembunyikan supaya lantai gudang terlihat lega.
- Atap otomatis terbuka saat kamera dekat kini berlaku untuk semua gudang, bukan hanya yang ber-rak.

**Panel surya Hub Robotik**
- Atap gergaji Hub Robotik dulu tampak seperti blok hitam karena panel suryanya hanya kotak biru tua. Sekarang tiap panel punya sel monokristal, garis busbar, dan bingkai aluminium, jadi jelas terbaca sebagai panel surya di tema terang maupun gelap.

**Lantai Cross-Dock Sentul (simulasi berubah)**
- Forklift dock menurunkan palet bongkar tepat di balik pintu bay bongkar dan mengambil palet muat dari balik pintu bay muat.
- Dua **pallet jack listrik** dengan operator berdiri menyortir palet di lantai: dari pintu masuk ke lajur muat bay tujuan (lajur terima atau lajur tunda bila penuh), lalu mengisi pintu keluar saat truk muat merapat. Jack berjalan di lajur satu arah dan parkir di lajur buntu dinding utara untuk mengisi daya.
- Petugas sortir berjaga di meja dekat dinding utara. Pengawas dock cross-dock kini berjaga di batas bay bongkar & muat, tidak lagi menyeberang di depan pintu yang dilewati forklift.
- Panel gudang punya bagian **Lantai cross-dock**: palet di lantai, jumlah dipindah jack, pintu muat yang siap, peta lantai yang bisa diketuk, dan status tiap jack.

**Hub Robotik Depok: goods-to-person (simulasi berubah)**
- Grid 51 **rak robot (pod)** berisi barang gudang. Enam robot pengangkat berjalan di lajur cincin satu arah, masuk ke bawah pod, mengangkatnya, lalu membawanya ke stasiun.
- Dua stasiun petik: operator mengambil barang dari pod untuk pesanan (stok unit barang berkurang, pesanan selesai tercatat). Satu stasiun isi ulang: pod yang hampir kosong diisi lagi. Paket jadi meluncur di konveyor ke kandang "Paket keluar".
- Panel gudang punya bagian **Lantai robotik** dengan peta grid (pod, stasiun, posisi robot), baris dipetik, pesanan selesai, dan status stasiun. Pod bisa diklik untuk melihat isinya. Kontrak data punya tabel baru `pods` (`id, siteId, code, item, qty, capacity, status, carriedBy`), `sites.warehouse` berisi ringkasan lantai cross-dock atau grid robot, dan `forklifts.type` menambah `pallet-jack` dan `drive-unit`.
- Shot sinematik baru: sortir cross-dock, stasiun petik, dan robot pengangkat.

**Keselamatan & uji**
- Pemeriksa "Siklus gudang tertahan" kini juga menjaga pallet jack, robot, stasiun robot, dan pintu masuk cross-dock; pemeriksa isi slot ikut slot lantai cross-dock dan pod robot. Pemeriksa tabrakan forklift dan orang kini memakai badan nyata kendaraan.
- Masalah yang ditemukan dan ditutup selama pengembangan: forklift di ambang pintu dan forklift yang mundur dari trailer di x yang sama saling kunci, pallet jack yang berputar di slot tersenggol pengikutnya, dua robot rebutan satu pod, dan robot yang keluar dari stasiun terhalang robot yang mengantre.
- Sopir truk mogok kini menelepon bengkel lebih ke tengah depan kabin (dulu 1,6 m ke samping). Di beberapa seed acak ia tersenggol truk yang sedang mundur ke bay sebelahnya.
- Penyeberang jalan kini melangkah cepat (minimal 1,45 m/s) di zebra dan hanya antre di belakang penyeberang lain. Dulu penyeberang yang lambat bisa tertahan pejalan kaki di sudut trotoar sampai lampu kendaraan berganti hijau (muncul di skenario `30 11 siang` setelah urutan acak bergeser).
- Sidik jari regresi dicatat ulang dengan `--perbarui` karena perilaku simulasi berubah. Uji bahasa Inggris kini juga membuka rak, pod, dan masuk ke tiap gudang.

## v48 · 28 Nov 2026
Fokus rilis ini: isi gudang. Sekarang Lumbung memperlihatkan siklus kerja gudang yang sebenarnya, dari palet diterima sampai pesanan dimuat ke truk.

**Siklus gudang (simulasi berubah, sidik jari regresi dicatat ulang dengan `--perbarui`)**
- **Rak selektif** di Hub Cibinong (24 lokasi), DC Cikarang (42), dan Gudang Dingin Cileungsi (33). Satu lorong forklift, satu baris rak menempel dinding belakang. Level lantai = lokasi picking, level atas = rak cadangan palet utuh. Kode lokasi `A-03-2` (lorong-kolom-level) tercetak di balok rak.
- **Cross-Dock Sentul tetap tanpa rak**, karena cross-dock memang tidak menyimpan barang. Panel gudangnya sekarang menjelaskan itu. Hub Robotik menyusul dengan rak otomatis.
- **Forklift dalam (reach truck)** satu per gudang ber-rak, dengan tiang teleskopik yang naik sampai level paling atas. Tugasnya berurutan prioritas: putaway palet yang sudah lama di pintu masuk, membawa palet pesanan ke pintu keluar, mengambil palet utuh untuk truk muat, putaway, lalu isi ulang lokasi picking yang kosong dari rak cadangan.
- **Pintu dalam masuk & keluar** di ujung fasad. Forklift dock mengantar palet bongkar ke pintu masuk (langsung putaway) bila staging sudah setengah penuh, dan memuat dari pintu keluar lebih dulu. Saat senggang, forklift dock mengumpankan putaway dari staging atau memindah palet pintu keluar ke staging.
- **Picking pesanan.** Dua picker per gudang mengambil palet kosong, berjalan ke lokasi picking, mengambil karton (stok unit barangnya berkurang), menyusun palet campuran di meja packing, membungkus dengan stretch film, mencetak label, lalu menunggu forklift dalam menjemput. Pesanan hanya dibuat saat masih kurang dari tiga palet pesanan di jalur keluar. Saat sepi mereka melakukan cycle count. Di jam makan, picker beristirahat bergantian di meja packing.
- **Aturan lorong.** Forklift dalam hanya bergerak bila tidak ada picker di zona kerja; picker menunggu di meja packing selama forklift memegang lorong, dan forklift memberi giliran 6 detik bila ada picker yang menunggu. Operator forklift dalam digantikan petugas cadangan saat jam makan, jadi putaway tidak berhenti.
- Rencana muat/bongkar truk memakai rak sebagai kelonggaran ±3 palet ke dua arah, dan truk muat tidak berangkat parsial selama rak masih bisa mengisi. Throughput dock setara v47: dari 10 run 15 menit (seed 61 sampai 65, pagi dan siang) total truk yang di-dock 361 di v48 dan 358 di v47. Per gudang per run bisa naik atau turun 1 sampai 2 truk karena urutan kejadian berubah.

**Tampilan**
- **Isi gudang terlihat.** Atap dan dinding gedung ber-rak turun menjadi dinding pendek saat kamera mendekat atau saat memilih sesuatu di dalamnya (rak, palet di rak, forklift dalam, picker). Tombol baru di kontrol peta berganti mode: otomatis, selalu terbuka, selalu tertutup.
- Lantai beton dalam gudang, marka lorong kuning, lajur picker hijau, tempat parkir & pengisian forklift dalam, meja packing dengan gulungan stretch film, tumpukan palet kosong, meja label dengan printer, papan MASUK/KELUAR di pintu dalam.
- Palet pesanan terlihat bertambah tinggi saat karton disusun, dan palet lokasi picking makin pendek saat diambil.

**Panel & data**
- Panel gudang punya bagian **Gudang & rak**: isi rak, putaway, palet utuh diambil, baris picking, pesanan dibungkus, peta isi rak per lokasi (bisa diketuk), status pintu dalam, forklift dalam, dan tiap picker. Tombol "Lihat isi gudang" membawa kamera ke lorong.
- Panel lokasi rak, palet pesanan (baris, isi barang), progres pesanan di panel picker, status "Menunggu lorong", tab tabel **Rak**, dan pencarian kode lokasi.
- Kontrak data: tabel `racks` (`id, siteId, code, level, role, palletId, reserved`), `sites.warehouse` (ringkasan rak & picking), dan `forklifts.type` (`counterbalance`, `reach-truck`, `agv`).
- Shot sinematik baru: forklift dalam di rak dan picking pesanan. Semua teks baru tersedia dalam bahasa Inggris.

**Keselamatan & perbaikan bug lama yang ditemukan uji baru**
- Tiga pemeriksa baru (total 29): forklift dalam bergerak saat picker di lorong, isi lokasi rak tidak cocok dengan posisi palet, dan siklus gudang tertahan (pintu masuk, lorong, atau picker > 4–6 menit). Semuanya 0 di 22 skenario regresi.
- **Pejalan kaki yang memberi jalan memotong halaman.** Setelah menyingkir, jalurnya dihitung ulang dari titik pertama rute, sehingga satpam bisa berbalik melintasi halaman dan menyerempet forklift di stasiun pengisian, dan petugas QC bisa menyerempet truk parkir. Sekarang titik yang sudah dilewati dibuang dulu, dan arah menyingkir dipilih ke sisi yang jauh dari truk/forklift. Bug ini ada sejak v39.
- **Sopir mengejar truk yang berangkat.** Sopir yang memutari truk diam lalu truk itu mulai berjalan, dulu terus menempel di depan truk > 20 detik. Sekarang jalan memutarnya dibatalkan dan sopir menyingkir ke samping.
- **Pekerja kembali dari kantin memotong jalan.** Bila urutan istirahat makan terpotong (misalnya oleh ganti shift), pekerja dulu kembali lewat titik awal rute kantin. Sekarang ia melanjutkan dari titik rute pulang yang paling dekat.
- Status truk di panel dock (misalnya "TRK-… · docking", "membongkar") sekarang ikut diterjemahkan dalam versi Inggris.

## v47.1 · 28 Nov 2026
Sorot lampu depan kendaraan dibuat seperti di dunia nyata (hanya tampilan, sidik jari 22 skenario regresi sama dengan v47).

- **Sebelumnya** sorotnya satu irisan abu-abu bertepi tajam sepanjang 9 m, terbalik pula: paling lebar di bemper lalu meruncing ke depan.
- **Sekarang** polanya mengikuti lampu dekat (low beam) dilihat dari atas: dua kerucut cahaya lembut dari dua lampu yang menyatu, agak gelap tepat di depan bemper, paling terang 3 sampai 9 m di depan, lalu memudar sampai ±33 m (truk) dan ±24 m (mobil).
- **Asimetris lalu lintas kiri.** Di Indonesia kita berjalan di lajur kiri, jadi lampu dekat sengaja lebih lebar dan lebih jauh ke sisi kiri (bahu jalan) supaya tidak menyilaukan pengemudi dari arah berlawanan. Sorot di Lumbung sekarang ikut begitu dan cahayanya tumpah sedikit ke trotoar atau rumput di kiri.
- Kecerahan diturunkan per sorot supaya antrean mobil di persimpangan tidak membuat zebra cross jadi putih menyala.

## v47 · 28 Nov 2026
Fokus rilis ini: Stasiun Cibinong yang dulu terasa ditinggalkan kini hidup seperti stasiun sungguhan.

**Bug yang diperbaiki**
- **Tangga stasiun tidak tersambung ke mana pun.** Tangga di x 62..82 naik ke bawah dek, padahal peron membentang sampai x ±82, jadi tidak ada jalan dari trotoar ke peron. Sekarang tangga samping naik ke bordes lalu masuk concourse, dengan jejak yang sama persis (rute warga di simulasi tidak berubah).
- **Pohon dan tiang lampu menembus tangga.** Dua pohon dan empat lampu trotoar berdiri di jejak tangga. Sekarang tidak digambar di sana, tanpa menggeser tata letak kota lainnya.
- **Kereta yang berhenti tertutup atap peron.** Dari kamera bawaan, KRL di stasiun nyaris tidak kelihatan. Atap peron kini panel polikarbonat tembus pandang di atas peron saja.
- **Papan nama bertumpuk.** "Stasiun Cibinong" menabrak tulisan "KRL · Commuter". Ukuran huruf kini menyesuaikan lebar teks.
- **Tiang listrik aliran atas hilang di dalam stasiun**, sehingga kabel melayang. Tiangnya kini berdiri di antara dua jalur.
- Lapis terjemahan (v46): setelah cache teks penuh, teks yang sudah berbahasa Inggris diproses ulang dan tercatat "belum diterjemahkan". Keluaran Inggris kini dikenali dan dilewati.

**Stasiun baru**
- Concourse berdinding kaca di bawah peron, membentang di atas jalan (jendelanya menyala hangat saat malam), tangga + eskalator ke plaza utara, lubang tangga di tiap peron dengan pagar kaca dan papan "Pintu Keluar".
- Peron: jalur pemandu kuning, bangku menghadap rel, tempat sampah, papan "Jalur 1 · Arah Jakarta Kota" dan "Jalur 2 · Arah Bogor", lampu atap.
- Plaza utara: gapura dan mesin tiket, parkir motor beratap dengan juru parkir, pangkalan ojek, tiga gerobak (kopi, gorengan, nasi uduk) di bawah pohon peneduh, lampu plaza.

**Kehidupan**
- Pintu KRL bergeser terbuka di sisi peron, berhenti 30 detik. KRL tidak beroperasi pukul 00.30 sampai 04.15 (diputuskan per putaran, jadi kereta tidak hilang di tengah jalan).
- Penumpang datang dari gedung, parkiran, ujung plaza, atau diantar ojek, naik eskalator, muncul dari tangga peron, menunggu di samping tanda pintu (sebagian duduk, main HP, melihat sekeliling), lalu naik saat pintu terbuka. Penumpang yang turun keluar lewat tangga peron dan tangga utama atau samping, lalu menuju ojek, gerobak, parkiran, atau kantor.
- Petugas peron mondar-mandir dan memberi isyarat sebelum kereta berangkat. Ojek mengantar penumpang keluar plaza lalu kembali, kadang membawa penumpang baru.
- Kepadatan mengikuti jam: sibuk pagi ke arah Jakarta, sibuk sore dari Jakarta, sepi larut malam.
- Tooltip stasiun: kereta berikutnya per jalur dan jumlah penumpang di peron. Tiga shot sinematik baru (penumpang naik turun, plaza, ojek); shot kini bisa memilih sudut putar kamera.
- Hemat performa: figur di luar layar tidak dihitung dan saat kamera jauh animasinya diperbarui selang-seling. Biaya JavaScript per frame di profil HP sama dengan v46 (Chrome headless, dalam batas derau).

**Uji**
- `?ujibahasa` kini juga memeriksa semua teks stasiun, semua judul sinematik, dan bingkai cerita tiap truk. Uji yang lebih lengkap ini menemukan puluhan teks lama (judul sinematik, bingkai cerita, alasan batal antar-gudang, teks jam makan) yang belum diterjemahkan karena dulu hanya muncul bila kebetulan terpilih. Semuanya sudah diterjemahkan, dan tiga putaran uji berturut-turut bersih.
- Semua kehidupan stasiun ada di lapis tampilan (tidak menulis Store), jadi 22 skenario regresi sidik jarinya sama dengan v46.


## v46 · 28 Nov 2026
- **Versi bahasa Inggris.** Seluruh Lumbung kini bisa dipakai dalam English: bar atas, panel gudang/truk/forklift/dock/pekerja/toko/palet, kartu pelacakan, tabel data, peringatan dan aksinya, log kejadian, toast, menu Waktu & cuaca, tur perkenalan, pencarian, mode foto, sinematik, grafik KPI dan analitik dock, sampai tulisan di peta 3D (papan nama gedung, AREA TUNGGU, gantry tol, marka jalur truk).
- Cara ganti: tombol **EN/ID** di kontrol peta, baris **Bahasa · Language** di menu Waktu & cuaca, atau `?lang=en` / `?lang=id` di URL. Pilihan disimpan di browser (`lumbung.lang`), dan ganti bahasa memuat ulang halaman supaya teks di peta 3D ikut berganti.
- Angka mengikuti bahasa (1.303 → 1,303; 97,1% → 97.1%; 12.30 → 12:30). ID data (TRK-3104, BGR-01-B2, plat nomor, kode lot) tidak diterjemahkan, nama gudang punya padanan Inggris (mis. Gudang Dingin Cileungsi → Cileungsi Cold Store), nama orang dan kota tetap.
- Cara kerjanya: teks Indonesia tetap sumber utama. Lapis terjemahan (`src/a_i18n.js`) mengamati perubahan halaman dan menerjemahkan teks serta atribut (`title`, `aria-label`, `placeholder`, `data-tip`) lewat kamus `src/a_i18n_en.js` (±650 entri). Angka, jam, dan ID diganti token dulu, jadi satu entri seperti `{0} palet disiapkan` berlaku untuk semua angka. JSON data mentah tidak diterjemahkan karena itu kontrak data.
- **Uji bahasa `?lang=en&ujibahasa`:** menjelajahi ±500 tampilan (semua gudang dan entitas, tabel, menu, peringatan, tur, enam cuaca, semua mode jam, beberapa menit simulasi) lalu melaporkan teks yang belum diterjemahkan. Ikut dijalankan di CI (`tests/uji-browser.mjs`), jadi teks UI baru yang lupa diterjemahkan langsung ketahuan.
- Perbaikan: memilih dock toko tidak lagi membuat label peta error (mencari site dari tabel `stores` juga). Deskripsi halaman tidak lagi memakai em dash.
- Simulasi tidak berubah: 22 skenario regresi sidik jarinya sama dengan v45.1.


## v45.1 · 28 Nov 2026
- **Uji otomatis di GitHub Actions** (`.github/workflows/uji.yml`), jalan di setiap push ke `main` dan setiap pull request:
  - **Rakit:** `index.html` di repo harus sama persis dengan hasil `npm run build`. Menangkap `index.html` yang diedit langsung atau lupa di-build.
  - **Regresi simulasi:** 22 skenario dibagi ke 4 mesin. Lulus bila semua pemeriksa keselamatan lulus **dan** sidik jari sama dengan yang tercatat di `tests/sidik-jari.json`. Jadi perubahan yang mestinya hanya tampilan tapi ternyata mengubah perilaku simulasi langsung ketahuan.
  - **Browser:** Chromium sungguhan memuat halaman tanpa error JavaScript, menjalankan `?selftest`, memastikan sidik jari browser sama dengan harness Node, dan menjalankan `?ujixss`.
- **`npm run uji`** (`tests/regresi.mjs`): regresi lengkap paralel sesuai jumlah inti CPU. `--perbarui` mencatat ulang sidik jari bila perubahan perilaku memang disengaja, `--bagian 2/4` untuk membagi ke beberapa mesin, `--tanpa-sidik` untuk pemeriksa keselamatan saja.
- **`npm run uji:browser`** (`tests/uji-browser.mjs`): uji browser yang sama dengan CI. Playwright dipasang terpisah (`npm i --no-save playwright`), tidak masuk `package.json`. `THREE_LOKAL=…` untuk menguji tanpa internet.
- **Skenario baru: ganti shift** `15 11 17.9` dan `15 12 5.9` (melewati 18.00 dan 06.00). Ternyata skenario "pagi" (07.00) dan "sore" (17.24) selalu menghasilkan simulasi identik untuk seed yang sama: keduanya jam sibuk lalu lintas dan sama-sama shift pagi, dan durasi ujinya tidak sampai melewati 18.00. Pergantian shift dengan jam berjalan normal sebelumnya hanya teruji di mode Siklus cepat.
- Tidak ada perubahan aplikasi.

## v45 · 28 Nov 2026
Fokus rilis ini: membereskan sisa temuan audit dan membuat Lumbung lebih ringan, terutama di HP.

**Lebih ringan**
- **Batas 60 fps.** Layar 90/120 Hz tidak lagi menggambar peta dua kali lebih sering dari yang perlu. Frame dilewati dengan jarak rata, jadi gerak tetap mulus sementara GPU dan baterai lebih hemat.
- **Kualitas menyesuaikan perangkat.** Bila rata-rata frame lebih dari 26 ms selama 2 detik, resolusi render turun bertahap (paling rendah 1× di desktop, 0,75× di HP). Bila sudah di batas bawah dan masih berat, peta bayangan diperkecil. Saat perangkat lega lagi, resolusi naik kembali. `?hq` mematikan penyesuaian ini (untuk foto atau rekaman).
- **Figur orang lebih hemat segitiga.** Kapsul dan bola tubuh memakai segmen lebih sedikit (±45% lebih sedikit segitiga di desktop, ±65% di HP). Di peta ukurannya kecil, jadi bedanya nyaris tidak terlihat.
- **HP:** kardus di palet tanpa sudut membulat, dan kotak bersudut besar cukup 3 segmen. Total segitiga per frame di profil HP turun dari ±1,84 juta menjadi ±1,15 juta (desktop ±1,84 juta menjadi ±1,51 juta).
- **Kerangka orang tidak dihitung dua kali.** Rig orang hanya dipakai untuk menghitung matriks instance, jadi kini dilewati saat renderer memperbarui seluruh scene. Rig yang tersembunyi tidak dihitung ulang tiap frame, dan figur tersembunyi tidak bisa diklik.
- **Staf gudang di luar layar tidak dianimasikan.** Saat gudangnya kembali terlihat, posisi langsung disamakan.
- **Label di atas peta** hanya menulis ke halaman bila isi, kelas, atau posisinya berubah. Sebelumnya setiap label ditulis ulang tiap frame (±850 perubahan DOM per 60 frame, sekarang 0 saat diam).
- Hover di peta kini cukup satu raycast (sebelumnya dua listener melakukan raycast sendiri-sendiri).
- Terukur di Chrome headless profil HP: waktu JavaScript per frame (median) turun dari ±8,6 ms menjadi ±7,1 ms.

**Temuan audit yang selesai**
- **#4 Model stok disatukan.** Angka palet di KPI dan unit per barang di daftar inventori kini bergerak bersama: setiap palet yang dimuat ke truk mengurangi palet dan unit barangnya sebanyak isi palet itu, setiap palet yang dibongkar menambah keduanya. Restock tiba sebagai palet (±50 unit per palet), jadi palet ikut bertambah. Barang dari gudang lain tampil sebagai **Titipan** atau **Retur**, hilang dari daftar saat habis, dan tidak memicu peringatan stok menipis.
- **#6** Panel notifikasi hanya ditulis ulang bila isinya berubah dan tidak saat tombol sedang ditekan, jadi klik tidak lagi hilang.
- **#7** Pemanasan simulasi dan pembangunan dunia dipecah per potongan ±40 ms. Layar pemuatan kini menampilkan tahap dan persentase, dan halaman tidak membeku dalam satu blok panjang. Jumlah dan urutan langkah simulasi sama persis, jadi sidik jari tidak berubah.
- **#9** Jam di toast memakai jam simulasi, sama dengan log dan peringatan.
- **#10** Kursor dan tooltip peta diatur di satu tempat.
- **#11** Kode mati dibuang (`makeGlowPointsOld`, `bodyHit`, `offsetPoly`, `labelTex`, `ribMat`, `SEVL`, `_I`, `ACT_LABEL`, `DIRV`, `jl`, blok kosong sinematik). `LOWPOWER` kini satu sumber dengan `LOWP`.
- **#14** README diperbarui (ukuran file, peta jalan).
- **#19** Angka yang masih rumus ditandai: KPI tepat waktu bertuliskan "perkiraan · demo" (dengan penjelasan saat kursor diarahkan), kolom tabel "Tepat waktu (perkiraan)", waktu langkah pelacakan dan ETA diberi tanda ±.
- Temuan #8 (bawaan Tampilan Bersih) sengaja dipertahankan: tampilan itu juga yang paling ringan untuk kunjungan pertama.

**Lainnya**
- `?debug` membuka `window.__L` (renderer, scene, kamera, View, Store) untuk diagnosis dan uji performa otomatis.
- Harness `tests/headless-sim.mjs` ikut mencetak stok per gudang (palet dan unit per barang).
- Simulasi tidak berubah: sidik jari 20 skenario regresi sama dengan v44.2.

## v44.2 · 30 Okt 2026
- Nama badan hukum di README, package.json, KONTEKS-PROYEK.md, dan CLAUDE.md dibenahi menjadi PT Fusionify Digital Store (nama resmi). Tidak ada perubahan kode.

## v44.1 · 26 Okt 2026
- **Keamanan tampilan (temuan audit #2):** semua teks data yang masuk ke panel sekarang di-escape dulu: nama dan alamat gudang, barang, sopir, pelat, pelanggan, asal dan tujuan pengiriman, status forklift, peran pekerja, teks kejadian, isi peringatan, tabel data, menu gudang, pencarian, label di atas peta, dan toast. Sekarang datanya masih dari konfigurasi sendiri, tapi begitu data WMS atau API masuk, teks tanpa escape bisa dipakai menyisipkan skrip.
- Warna dari data (warna carrier, warna kejadian) hanya diterima dalam bentuk hex, nama warna, rgb, atau hsl. Selain itu diganti abu supaya tidak bisa menyisipkan CSS.
- Tooltip penanda garis waktu putar ulang memakai `textContent`, tidak lagi `innerHTML`.
- **Uji baru `?ujixss`:** mengotori semua field teks dengan potongan HTML berbahaya, lalu merender semua panel, tabel, menu, notifikasi, pencarian, label, dan toast. Lulus bila tidak ada elemen sisipan yang hidup, tidak ada teks yang ter-escape dua kali, dan teks uji tampil apa adanya. Hasil juga di `window.__ujixss` untuk Playwright. Sudah dicoba dengan sengaja mencabut satu escape: uji langsung gagal.
- Hanya tampilan: simulasi dan sidik jarinya tidak berubah.

## v44 · 24 Okt 2026
- **Gaya peta realistis** (bawaan baru). Gaya lama tetap tersedia di Waktu & Cuaca → Gaya peta → Klasik. Mengganti gaya memuat ulang peta karena palet kota dibangun saat startup.
  - **Permukaan:** jalan aspal abu tua, apron dan trotoar beton, rumput di luar kota. Semua bidang datar di permukaan tanah mendapat butiran halus, bercak, dan noda besar dari derau posisi dunia (tanpa tekstur tambahan). Butiran halus memudar saat kamera jauh supaya tidak berkedip.
  - **Bekas ban dan noda oli** di halaman setiap gudang: jejak mundur di depan bay, jejak lalu-lalang di lajur halaman, noda tempat truk biasa berhenti.
  - **Cahaya:** tone mapping filmis (ACES), matahari lebih kuat dan cahaya langit lebih lemah sehingga bayangan lebih dalam, pantulan tanah kecokelatan, langit dan kabut biru keabuan, senja jingga keemasan, dan malam yang benar-benar gelap dengan genangan cahaya lampu jalan.
  - **Pohon:** kanopi bergumpal dengan sisi atas lebih terang kena matahari, plus pohon palem di tepi Jalan Lingkar dan di sebagian kota.
  - **Gedung kota:** fasad krem, abu, dan bata dengan atap beton gelap, menggantikan putih-biru.
  - **Pinggiran kota:** sawah berpetak dengan pematang dan baris padi (sebagian tergenang air, sebagian sudah panen), kampung rumah genteng yang jendelanya menyala di malam hari, kebun dan rumpun pohon. Jalan, rel KRL layang, Jalan Lingkar, dan gerbang tol tidak tertimpa. Rumah dan pohonnya ikut tersembunyi di Tampilan Bersih.
  - **Hujan:** tanah menggelap dan mengilap, genangan memantulkan warna langit, dan riak tetesan air muncul di sekitar kamera (riak juga tampil di gaya klasik). Tanah basah sekitar 15 detik setelah hujan mulai dan kering perlahan dalam sekitar 2 menit setelah reda.
- Di gaya realistis, tema gelap hanya menggelapkan panel. Peta tetap mengikuti jam dan cuaca, tidak dicat biru tua.
- Performa: rumah dan pohon pinggiran memakai InstancedMesh (beberapa draw call). Di ponsel kepadatan pohon dikurangi dan bayangannya dimatikan. Tambahan beban di ponsel sekitar 12% segitiga.
- Hanya tampilan: simulasi dan sidik jarinya tidak berubah.

## v43 · 20 Okt 2026
- **Analitik dock** di panel setiap gudang, dihitung langsung dari simulasi:
  - Tiga angka ringkas: okupansi bay 60 menit terakhir, waktu tunggu truk dari palang gerbang sampai menempel di dock (median dan batas 90%), dan bay tersibuk.
  - Peta okupansi bay × 24 jam: setiap sel menunjukkan berapa lama bay ditempati truk di jam itu (makin pekat makin sibuk), lengkap dengan jam puncak. Kolom jam berjalan diberi bingkai, riwayat sebelum aplikasi dibuka tampil sebagai perkiraan berwarna muda. Ketuk sel untuk membuka bay itu. Di Cross-Dock Sentul bay ditandai ↓ inbound dan ↑ outbound.
  - Grafik waktu tunggu 16 truk terakhir dengan garis median.
  - Tabel per bay: status, truk hari ini, okupansi 60 menit, dan rata-rata lama di dock.
- Panel **bay** kini punya bagian "Analitik bay": okupansi, rata-rata di dock, waktu tunggu ke bay itu, dan strip 24 jam.
- Tabel data tab Dock mendapat kolom "Okupansi 60 mnt" dan "Rata-rata di dock". Data publik gudang (`SCHEMA.sites`) mendapat field `dockStats`.
- Bay dihitung terpakai saat truknya mundur masuk, menempel di dock, atau menarik keluar, karena selama itu jalur bay tertutup bagi truk lain.
- Perbaikan kecil: jam yang hanya berisi data pemanasan startup tidak lagi tampil sebagai jam "terukur" di grafik Kinerja khas; jam itu kembali ke perkiraan riwayat saat jam berganti.
- Hanya mengukur, tidak mengubah keputusan simulasi: sidik jari simulasi sama dengan v42.2. Pemeriksa `kpi` ikut memvalidasi angka analitik dock (persen 0 sampai 100, waktu tunggu tidak negatif).

## v42.2 · 20 Okt 2026
- **Logo resmi Lumbung** (lencana biru bergelombang dengan lumbung putih) kini dipakai di seluruh aplikasi: ikon tab browser, ikon layar utama iPhone/iPad, gambar pratinjau saat tautan dibagikan, logo di bilah atas, layar pemuatan, kartu sambutan dan penutup tur, keterangan di mode foto, atap setiap gudang, papan nama di muka gedung, dan sisi trailer armada Lumbung sendiri. Armada mitra (Nusa Logistik dan lainnya) tetap memakai ikon generik supaya logo Lumbung tidak menempel di truk perusahaan lain.
- Alamat di trailer diganti dari `lumbung.id/lacak` ke domain resmi `lumbung.fusionify.id`.
- File logo ada di `assets/` (`lumbung-logo.png` 512 px, `apple-touch-icon.png` 180 px) dan ikut disalin ke `public/assets/` saat build. Ikon di dalam aplikasi ditanam sebagai data URI berukuran kecil (64, 128, 256 px, total sekitar 11 KB) supaya tetap satu file dan langsung tampil tanpa unduhan tambahan.
- Hanya tampilan, simulasi dan sidik jarinya tidak berubah.

## v42.1 · 20 Okt 2026
- Perbaikan: warga yang berjalan di trotoar sisi utara Stasiun Cibinong (blok barat laut) menembus kaki tangga dan kolom stasiun. Rute mereka kini memutar sekitar 2,3 m ke dalam blok saat melewati tangga, lalu kembali ke trotoar. Aturannya berlaku otomatis untuk setiap ruas rute warga yang melewati tangga stasiun. Teruji 10 menit simulasi: jarak terdekat pejalan kaki ke tangga 0,55 m, tidak ada yang menembus, dan 6 skenario regresi lulus.

## v42 · 20 Okt 2026
- **Gerak manusia lebih alami**: semua figur (staf, sopir, warga, penyeberang, mekanik, pengendara motor) kini digerakkan sendi berpegas teredam, jadi lengan, kepala, dan badan bergerak dengan percepatan dan perlambatan seperti orang sungguhan, tidak lagi "klik" pindah posisi. Posisi dan arah badan di layar dihaluskan, sehingga belokan tidak patah dan gerak tetap mulus di HP yang menyimulasikan gudang lain selang-seling. Terukur: lompatan arah hadap per frame turun dari 122 kali per 40 detik menjadi 0.
- Saat berjalan: pinggul berayun dan miring, badan berputar berlawanan arah langkah, kepala tetap menatap ke depan, panjang ayunan ikut kecepatan. Saat diam: memindah tumpuan berat badan, bernapas, sesekali menoleh.
- Gerakan sesuai kegiatan: menulis di clipboard sambil sesekali mengangkat kepala, menunjuk dengan badan ikut berputar, mengawasi dengan tangan di belakang punggung, menelepon sambil bertolak pinggang, mengobrol dengan dua tangan dan anggukan, petugas kantin memotong dan mengaduk, dan pekerja di kantin benar-benar menyuap makanan lalu mengunyah.
- **Burung**: merpati di halaman tiap gudang berjalan sambil mematuk di dekat kantin dan Pos Sopir, sesekali terbang dan bertengger berjajar di atas kanopi kantin dengan sayap terlipat, lalu kabur beterbangan saat staf, sopir, forklift, truk, atau motor mendekat (dengan suara kepak sayap bila suara dinyalakan). Empat kawanan merpati dan burung walet terbang berputar di atas kota dengan kepak dan melayang bergantian, miring saat berbelok. Malam hari dan saat hujan, kawanan kota pulang dan merpati bertengger.
- Semua di lapis tampilan, simulasi dan sidik jarinya tidak berubah.

## v41 · 20 Okt 2026
- **Pekerja datang dan pulang naik motor**: tiap gudang punya pintu belakang staf di pagar belakang sisi timur, parkir motor beratap polikarbonat untuk 8 motor di belakang kantin, dan pintu staf di dinding belakang gedung. Menjelang ganti shift (sekitar 05.42 dan 17.42) empat pekerja shift berikutnya masuk lewat pintu belakang, memarkir motor, turun, lalu berjalan ke pintu staf. Setelah ganti shift (sekitar 06.04 dan 18.04) pekerja shift sebelumnya keluar dari pintu staf, menyalakan motor, dan pulang. Selama shift, motor mereka tetap terparkir.
- **Ojol antar makanan**: di awal tiap gelombang istirahat (12.00, 12.30, 00.00, 00.30) satu pengemudi ojol berjaket hijau dengan tas makanan masuk lewat pintu belakang, berhenti di sisi timur kantin, menyerahkan pesanan, lalu pergi.
- Panel gudang menampilkan baris **Ganti shift** (berapa motor staf datang atau pulang) dan keterangan "ojol mengantar makanan" di baris jam makan. Motor yang datang atau pulang dan ojol di kantin juga jadi shot di mode sinematik.
- Semuanya di lapis tampilan dan dijadwalkan dari jam simulasi, jadi simulasi dan sidik jarinya tidak berubah. Saat jam melompat (ganti mode waktu, putar ulang) motor langsung menyesuaikan tanpa animasi. Di mode Siklus cepat, motor yang belum kebagian pengendara menunggu giliran, tidak muncul atau hilang tiba-tiba.
- Kapasitas pool figur orang dinaikkan supaya rig pengendara baru tidak membuat bagian tubuh figur lain hilang.

## v40 · 20 Okt 2026
- **Tema gelap manual**: pilih **Ikuti sistem**, **Terang**, atau **Gelap** di menu Waktu & cuaca, atau pakai tombol bulan di kontrol peta untuk ganti cepat. Pilihan disimpan di browser dan dipasang sebelum halaman tampil, jadi tidak ada kedipan terang saat dibuka.
- Scene 3D ikut gelap: tanah halaman, apron, dinding, platform dock, dan trailer berubah ke biru tua sesuai terangnya, sementara atap, rompi, palet, lampu, dan marka jalan tetap jelas. Pergantian tema dianimasikan halus tanpa memuat ulang peta, dan tetap menyatu dengan siklus siang-malam.
- Semua warna yang dulu terkunci terang kini punya versi gelap: layar pembuka, bilah shift, kartu peringatan dan toast, chip mogok, ikon panel, grafik KPI, peta panas, dan sakelar menu. Bilah alamat di ponsel ikut berganti warna.
- **Tur perkenalan**: pengunjung pertama disambut tur singkat (10 sampai 11 langkah) yang menyorot pilihan gudang, angka utama, panel detail, operasi, kontrol peta, peringatan, menu waktu & cuaca, dan pencarian. Langkah yang elemennya tidak tampil (misalnya panel detail di ponsel) otomatis dilewati. Navigasi dengan tombol atau keyboard (panah, Enter, Esc), dan bisa diulang dari menu Waktu & cuaca atau tombol **?**.
- Perbaikan: area gulir panel detail kadang tergambar sebagai kotak hitam di bawah panel, terutama di mode gelap atau setelah ganti tema.
- Simulasi tidak berubah (sidik jari sama dengan v39).

## v39 · 19 Okt 2026
- **Istirahat makan & kantin**: setiap gudang punya kantin beratap di belakang sisi timur gedung, lengkap dengan meja saji, dapur kecil, papan menu, dua meja panjang berbangku, galon, wastafel, dan petugas kantin yang melayani. Jalur pejalan kaki bermarka menghubungkan area kerja ke kantin.
- Shift pagi makan siang pukul 12.00 sampai 13.00, shift malam makan malam pukul 00.00 sampai 01.00. Pekerja dibagi dua gelombang 30 menit (operator gudang pertama dan petugas QC di gelombang 1, operator gudang kedua di gelombang 2), jadi area kerja tidak pernah kosong. Mereka berjalan ke kantin, mengambil makanan di meja saji, duduk makan sambil mengobrol, lalu kembali ke pos. Satpam, petugas gerbang, dan pengawas dock tetap berjaga.
- **Operator forklift bergiliran**: dalam jendela makan, satu forklift per gudang parkir di stasiunnya dengan kabin kosong, sementara forklift lain tetap melayani dock. Selama ada forklift yang jeda, dispatcher tidak mengirim truk tambahan ke area tunggu, supaya antrean tidak meluber ke jalan. AGV di Hub Robotik tidak ikut istirahat.
- Panel gudang menampilkan baris **Jam makan** (gelombang, berapa orang makan di kantin, berapa forklift jeda). Panel pekerja dan forklift menampilkan status "Istirahat". Log kejadian mencatat mulai, pergantian gelombang, dan selesainya istirahat. Kantin yang ramai juga muncul sebagai shot di mode sinematik.
- Perbaikan lalu lintas: mobil di belakang bisa merebut klaim persimpangan saat mobil di depannya keluar antrean untuk mengalah ke penyeberang, lalu keduanya saling kunci dan antrean merambat sampai Jalan Lingkar. Sekarang hanya mobil terdepan di lajurnya yang boleh mengklaim persimpangan.
- Perbaikan gerbang: truk yang tiba di palang dengan bay sendiri kini selalu menyerahkan bay itu ke truk yang lebih dulu menunggu di area tunggu (sebelumnya hanya saat lajur penuh). Tanpa ini truk bisa lolos palang lalu tertahan lebih dari 2 menit di belakang truk antrean di lajur tunggal.
- Perbaikan pejalan kaki: dua orang yang berpapasan di lorong (misalnya dua operator gudang di area rak) bisa berhenti berhadapan dan saling tunggu selamanya. Sekarang setelah 1,5 detik yang satu menyingkir ke samping untuk memberi jalan. Penyeberang jalan juga baru mulai menyeberang bila awal zebra kosong dari pejalan kaki yang lewat, supaya tidak tertahan di tengah jalan saat lampu kendaraan berganti hijau.
- Uji mandiri: 2 pemeriksaan baru (aturan istirahat dan pejalan kaki tertahan di tempat lebih dari 30 detik). Total 26 pemeriksaan di Node. `?selftest&jam=` kini juga menerima jam bebas, misalnya `jam=11.9` untuk menguji pergantian ke jam makan. 20 dari 20 skenario lulus (16 skenario regresi lama + 4 skenario jam makan: 11.54, 12.54, 23.54, dan 00.24).

## v38 · 19 Okt 2026
- **Jenis jalan dibedakan**: Tol Jagorawi kini beraspal paling gelap (garis tepi kuning di median), Jl. Lingkar Utara sebagai jalan arteri beraspal lebih gelap dengan garis tengah ganda kuning, dan jalan kota tetap terang dengan garis putus-putus. Saat peta diperkecil muncul kartu **Keterangan jalan**. Arahkan kursor ke jalan mana pun untuk melihat nama dan jenisnya (jalan tol, arteri, jalan kota, jalan akses tol, atau persimpangan).
- **Mobil bisa belok kiri, belok kanan, dan putar balik**: di enam persimpangan di tepi kota (Jl. Sukahati dan Jl. Raya Citeureup dengan Jl. Raya Jakarta–Bogor, Jl. Mayor Oking, dan Jl. Pajajaran) mobil memilih lurus, belok kiri, belok kanan, atau putar balik, dan bergerak melengkung mulus. Putar balik juga terjadi sesekali di persimpangan lain. Panah lajur di persimpangan itu menunjukkan lurus, kiri, dan kanan. Belokan tetap mengikuti lampu, memakai sistem klaim persimpangan yang sama dengan truk, dan hanya masuk bila lajur tujuan masih punya ruang.
- **Lampu penyeberang jalan** di setiap zebra persimpangan kota (merah = orang berdiri, hijau = orang berjalan, hijau berkedip = jangan mulai menyeberang), seirama dengan lampu kendaraan. Malam hari saat lampu kuning berkedip, lampu penyeberang padam.
- **Penyeberang jalan**: dua pejalan kaki di tiap persimpangan sudut berkeliling lewat keempat zebra. Mereka menunggu di tepi trotoar sampai lampu hijau, lalu menyeberang. Mobil yang belok mengalah pada penyeberang, kecuali mobil yang sudah melaju dekat dan tidak sempat mengerem.
- Kiriman antar-gudang dan pengalihan truk kini juga ditolak bila antrean check-in gerbang sudah penuh, supaya truk tidak menunggu lama di jalan raya depan gerbang.
- Uji mandiri: 2 pemeriksaan baru (mobil menyerempet penyeberang, penyeberang di zebra saat kendaraan arahnya hijau). Total 24 pemeriksaan di Node; 16 dari 16 skenario lulus. Dalam 10 menit simulasi tercatat ±310 belokan, ±80 putar balik, dan ±120 penyeberangan.

## v37 · 19 Okt 2026
- **Truk mogok di dock**: saat truk selesai dimuat atau dibongkar dan siap berangkat, ada peluang 4% mesinnya bermasalah (aki soak, mesin tidak mau menyala, selang radiator bocor, atau kabel starter putus). Truk menyalakan hazard, sopir turun ke depan kabin sambil menelepon bengkel, asap tipis keluar dari gril, dan segitiga pengaman dipasang. Bay tetap terisi sampai truk diperbaiki (3 sampai 5 menit bila dibiarkan).
- **Kirim mekanik**: peringatan kritis "TRK-xxxx mogok di Bay n" dan kartu merah di panel truk punya tombol "Kirim mekanik". Mekanik berseragam biru tua dan topi merah berjalan dari ujung halaman ke depan kabin, memeriksa mesin, lalu truk siap berangkat sekitar 1 menit kemudian. Status truk berubah "Mogok" → "Diperbaiki", dengan bilah progres dan perkiraan waktu.
- Truk mogok juga muncul sebagai shot di mode sinematik, dan operator uji di `?selftest` ikut mengirim mekanik.
- **Jas hujan**: saat hujan atau badai, staf gudang memakai jas hujan kuning, sopir memakai jas hujan biru tua, dan warga memakai jas hujan warna-warni.
- Perbaikan: pukul 05.00, lampu lalu lintas berpindah dari kuning berkedip langsung ke merah tanpa fase kuning. Truk yang sudah memegang persimpangan dan tidak sempat mengerem dulu berhenti di atas zebra cross. Sekarang truk itu tetap lewat, sama seperti aturan kuning.
- Catatan uji: 16 dari 16 skenario lulus. Tanpa mekanik pun (semua mogok dibiarkan 3 sampai 5 menit) uji 30 menit tetap lulus.

## v36 · 19 Okt 2026
- **KRL layang & Stasiun Cibinong**: jalur kereta komuter layang membentang di atas Jl. z=−38 tepat di belakang deretan gudang BKS-01, BGR-01, dan BGR-02, lengkap dengan pilar di median, tiang listrik aliran atas, peron samping berkanopi, tangga ke trotoar, dan papan nama stasiun. Dua rangkaian 8 kereta (arah Jakarta Kota dan arah Bogor) berjalan bergantian: melambat, berhenti 24 detik di stasiun, lalu berangkat lagi. Jendela kereta menyala di malam hari dan muncul sebagai shot di mode sinematik. Murni tampilan, tidak ada perlintasan sebidang, jadi simulasi truk dan mobil tidak berubah.
- **Bayangan awan berjalan**: bayangan awan lembut bergerak pelan di seluruh kota mengikuti angin saat cerah atau berawan, lalu menghilang saat hujan dan malam.
- **Suara suasana** (tombol speaker di kontrol peta atau tombol M, default mati): dengung kota mengikuti kepadatan lalu lintas, hujan, angin, guntur setelah kilat, bip mundur truk yang terdekat dengan kamera, gemuruh KRL, klakson saat berangkat, bel stasiun saat tiba, kicau burung pagi, dan jangkrik malam. Semua disintesis dengan WebAudio, tanpa file audio. Volume mengikuti jarak sumber ke titik pandang kamera.
- **Mode foto** (menu Waktu & Cuaca atau tombol P): semua panel disembunyikan, kamera tetap bisa digeser, diputar, dan di-zoom, label bisa dinyalakan, lalu "Ambil foto" (atau Enter) menyimpan PNG beresolusi layar dengan keterangan gudang, jam, dan cuaca.
- Perbaikan: di Tampilan Bersih, bayangan lembut parkiran staf tertinggal sebagai noda gelap di belakang gedung setelah mobil parkirnya disembunyikan. Sekarang ikut tersembunyi.

## v35 · 19 Okt 2026
- **Putar ulang (garis waktu)**: tombol jam berpanah baru di kontrol peta merekam 10 menit terakhir (5 menit di HP dan perangkat hemat daya) dan bisa memutarnya ulang. Bilah putar ulang punya tombol putar/jeda, mundur dan maju 10 detik, kecepatan 1×, 4×, 16×, slider waktu, jam kejadian lengkap dengan detik, dan keterangan "x mnt y dtk lalu".
- Setiap kejadian di log tampil sebagai titik berwarna di garis waktu (kejadian gudang lain tampil pudar). Arahkan kursor untuk melihat isinya; klik untuk lompat ke 3 detik sebelum kejadian dan langsung memilih truk atau objek terkait.
- Saat putar ulang, truk, sopir, forklift, palet, pekerja, mobil, lampu lalu lintas, palang gerbang, pintu dock, jam, cuaca, dan lampu sein ikut kembali ke keadaan saat itu. Panel detail menampilkan status pada waktu tersebut, jadi bisa ditelusuri kenapa sebuah truk tertahan.
- Simulasi dijeda selama putar ulang dan dilanjutkan persis dari titik yang sama setelah "Kembali ke live" (diuji: keadaan sebelum dan sesudah identik, sidik jari seed sama). Aksi yang mengubah operasi (arahkan truk, aksi peringatan, waktu & cuaca, tampilan bersih, sinematik) dinonaktifkan selama putar ulang.
- Pintasan: Spasi putar/jeda, ← → lompat 5 detik, Esc kembali ke live.

## v34 · 19 Okt 2026
- **Lampu sinyal truk**: lampu rem menyala merah terang saat truk mengerem, antre, atau berhenti di palang dan area tunggu; lampu mundur putih menyala selama truk mundur ke dock; lampu sein oranye berkedip di depan, belakang, dan samping kabin sebelum truk berbelok (termasuk saat masuk halaman gudang dan berayun sebelum mundur), lalu padam ±0,6 detik setelah belokan selesai.
- Truk yang tertahan lebih dari 25 detik menyalakan **lampu hazard** (kedua sein berkedip).
- **Lampu rem mobil**: mobil lalu lintas kota menyalakan lampu rem saat melambat dan saat antre di lampu merah.
- Siang hari lampu tampil sebagai lensa terang dengan pendar kecil; malam hari lampu belakang redup saat berjalan dan terang saat mengerem, plus cahaya sein dan lampu mundur.
- Arah sein dibaca dari jalur truk 10–22 m di depan, jadi kiri/kanan selalu sesuai belokan yang akan diambil. Semua dihitung di lapis tampilan, sehingga simulasi, uji keselamatan, dan sidik jari seed tidak berubah.

## v33.1 · 19 Okt 2026
- **Antrean mobil tidak lagi meluber ke zebra cross.** Aturan "jangan menutup persimpangan" sebelumnya hanya menghitung mobil yang sudah keluar persimpangan, sehingga mobil yang masih melintas di dalam persimpangan tidak ikut dihitung. Saat lampu masuk Jalan Lingkar merah, mobil terakhir bisa ikut masuk lalu berhenti dengan badan di atas zebra. Sekarang semua mobil di depan ikut dihitung, dengan jarak antre nyata 6,5 m. Kasus `20 13 pagi` dan `20 14 sore` kini lulus.
- **Staging gudang 50% lebih lega**: baris B diperpanjang ke barat sayap platform dari 5 jadi 10 slot, sehingga tiap gudang kini punya 15 slot (sebelumnya 10). Baris A tetap 5 slot karena berbagi lantai dengan charger forklift. Dalam uji 15 menit, waktu ketika gudang "staging penuh" (sisa < 4 slot) turun dari 76% jadi 18%, jadi pengiriman antar-gudang dan truk bongkar lebih jarang tertolak.
- Catatan uji: 16 dari 16 skenario lulus penuh (22 pemeriksaan per skenario, 20 sampai 22 pengiriman antar-gudang per 30 menit).

## v33 · 19 Okt 2026
- **Pengiriman antar-gudang**: truk muat bisa diarahkan ke gudang lain dari kartu "Arahkan pengiriman" (bagian baru "Antar ke gudang lain"). Setelah selesai dimuat, truk keluar halaman, menyeberang kota lewat rute terpendek tanpa putar balik, check-in di gerbang gudang tujuan, menunggu di area tunggu bila perlu, lalu dibongkar forklift gudang tujuan. Setelah itu truk keluar lewat tol dan kembali ke pool gudang asalnya.
- Sekitar 18% truk muat yang tidak ke toko kini otomatis mengirim sebagian stok ke gudang lain, jadi pengiriman antar-gudang terlihat tanpa perlu diatur manual.
- **Mengarahkan truk yang sedang datang**: truk yang masih di jalan tol bisa dialihkan ke gudang lain (masuk antrean gerbang gudang itu), dan truk yang sedang menuju dock bisa dipindah ke bay lain yang kosong selama belum mengunci area manuver.
- Setiap pilihan gudang menampilkan alasan bila tidak bisa dipilih (area tunggu penuh, staging penuh, stok kosong, tidak ada rute).
- Truk di palang yang sudah punya bay tetapi terhalang truk antrean di lajur kini menyerahkan bay-nya ke truk antrean paling depan, jadi urutan fisik di lajur selalu sama dengan urutan mendapat bay.
- Perkiraan isi staging tidak lagi mengurangi stok untuk truk muat yang masih antre (belum pasti dapat bay). Sebelumnya, pada kasus langka, staging bisa penuh sementara semua bay terisi truk bongkar dan truk muat terjebak di antrean.
- Perbaikan satpam: saat berbalik arah di ujung rute patroli atau saat pergantian shift, jalurnya bisa melenceng sampai ±4 m keluar pagar dan masuk ke lajur truk. Sekarang tidak lagi.
- Status, rute bertitik di peta, panel truk (asal → tujuan antar-gudang), pelacakan, pencarian ("antar-gudang"), dan sinematik ikut mendukung pengiriman antar-gudang.
- Uji mandiri kini punya "operator uji" yang tiap ±12 detik menjalankan perintah pengguna secara acak (pindah bay, alihkan truk datang, kirim antar-gudang/toko/tol), plus 2 pemeriksaan baru: truk merapat di bay gudang lain dan posisi truk melompat saat pindah gudang. Total 22 pemeriksaan di Node, 23 di browser.
- Catatan uji: 15 dari 16 skenario lulus penuh (setiap skenario 30 menit berisi 12 sampai 22 pengiriman antar-gudang). Satu kasus sisa bukan dari truk: `node tests/headless-sim.mjs 20 13 pagi`, antrean mobil di jalan ujung barat menuju Jalan Lingkar meluber sampai zebra cross saat jam sibuk (kelas masalah yang sama dengan catatan v30 dan v32).

## v32.2 · 19 Okt 2026
- KPI atas di HP kini tampil utuh bertiga dalam satu baris (Stok tersedia, Truk di lokasi, Tepat waktu). Sebelumnya deretan KPI harus digeser dan kartu ketiga terpotong dengan efek pudar di tepi kanan yang di mode gelap terlihat seperti bayangan rusak.
- Di HP ikon kartu dan keterangan kecil disembunyikan supaya angka tetap besar; label "Pengiriman tepat waktu" disingkat jadi "Tepat waktu".

## v32.1 · 19 Okt 2026
- **Pencarian di HP diperbaiki**. Sebelumnya kolom pencarian di layar 390 px terpotong jadi satu huruf dan hasilnya berupa dropdown kecil. Sekarang di layar ≤ 820 px kolom pencarian jadi tombol kaca pembesar, dan saat diketuk terbuka layar pencarian penuh: tombol kembali, kolom besar dengan teks 16 px (iOS tidak lagi zoom otomatis), tombol hapus teks, keyboard dengan tombol "Cari", dan daftar hasil yang mudah disentuh (baris ±58 px).
- Saat kolom masih kosong muncul **Pencarian cepat** (Area tunggu, Check-in gerbang, Memuat, Membongkar, Forklift, Toko, Petugas gerbang) lengkap dengan jumlahnya saat ini, plus daftar lima gudang. Berlaku juga di desktop.
- Teks yang cocok disorot di hasil, jumlah hasil ditampilkan ("8 dari 23 · ketik lebih spesifik"), di HP sampai 12 hasil.
- Memilih hasil langsung menutup layar pencarian dan membuka panel objek. Tombol kembali atau Esc menutupnya.
- Teks hasil pencarian kini di-escape (bagian dari temuan audit #2) dan warnanya tidak lagi pudar di desktop.

## v32 · 19 Okt 2026
- **Check-in gerbang**: setiap gudang punya pos Check-in dan palang di ujung jalan masuk halaman. Truk berhenti di palang, petugas gerbang berjalan ke jendela sopir untuk mengecek surat jalan, kembali ke pos, lalu membuka palang. Palang turun lagi setelah ekor truk lewat.
- **Area tunggu truk**: truk tidak lagi menunggu di luar peta saat semua bay penuh. Truk boleh datang, check-in, lalu menunggu di lajur halaman bertanda AREA TUNGGU. Bay yang kosong diberikan berurutan sesuai urutan check-in (FIFO), jadi truk yang sudah dapat bay tidak pernah terjebak di belakang truk yang masih menunggu.
- Kapasitas area tunggu dihitung dari panjang lajur (2 truk di Hub Cibinong, DC Cikarang, dan Gudang Dingin; 1 truk di Cross-Dock Sentul dan Hub Robotik). Palang hanya dibuka bila truk bisa melewati palang sepenuhnya, sehingga antrean tidak meluber ke jalan raya.
- Truk yang pulang dari toko membawa retur kini ikut antrean gerbang yang sama, bukan memesan bay sejak di toko.
- Petugas gerbang baru di tiap gudang (5 orang), ikut pergantian shift.
- Status truk baru: "Check-in gerbang" dan "Area tunggu", lengkap dengan posisi antrean di panel truk, kartu pelacakan, dan pencarian (ketik "area tunggu").
- Mode sinematik punya shot check-in gerbang dan menunggu di area tunggu.
- Truk kini memakai aturan kuning yang sama dengan mobil: bila tidak sempat berhenti saat lampu kuning, truk berkomitmen lewat dan tidak mengerem mendadak di atas zebra cross saat lampu menjadi merah.
- Uji mandiri bertambah 4 pemeriksaan: truk sampai di dock tanpa check-in, palang menutup di atas truk, truk antre di jalan raya depan gerbang > 45 dtk, dan truk menunggu di area tunggu > 10 menit. Laporan juga mencatat jumlah check-in dan waktu tunggu terlama.
- Data mentah gudang punya field `gate` (jumlah check-in, truk menunggu, kapasitas).
- Catatan uji: 15 dari 16 skenario lulus penuh (termasuk 30 menit siang, malam, dan siklus cepat seed 6 dan 21). Satu kasus sisa bukan dari truk: pada `node tests/headless-sim.mjs 20 14 sore`, antrean mobil di jalan ujung barat menuju Jalan Lingkar meluber sampai zebra cross saat jam sibuk sore. Ini kelas masalah lalu lintas mobil yang sama dengan catatan v30.

## v31 · 19 Okt 2026
- **Kinerja khas per gudang**: panel gudang kini punya bagian "Kinerja khas" dengan grafik yang dihitung dari simulasi, bukan rumus tampilan:
  - Gudang Dingin Cileungsi: suhu ruang 24 jam. Suhu naik ±0,54 °C untuk tiap pintu dock yang terbuka dan pulih ke −19 °C saat pintu tertutup; pita hijau menandai batas aman −20 s/d −17 °C.
  - Cross-Dock Sentul: waktu transit tiap palet, dari dibongkar di bay inbound sampai dimuat di bay outbound (16 palet terakhir + garis median).
  - DC Cikarang: paket keluar per jam dari isi palet yang benar-benar dimuat, 24 jam terakhir.
  - Hub Robotik Depok: peta panas pergerakan AGV (sel 1 × 1 m) dan utilisasi AGV rata-rata 2 menit.
  - Hub Cibinong: waktu truk di dock untuk 12 truk terakhir.
- Riwayat jam sebelum aplikasi dibuka ditampilkan sebagai perkiraan (biru muda, garis putus) supaya jelas beda dengan data terukur.
- Arahkan kursor ke batang, titik jam, atau sel peta panas untuk melihat angka persisnya. Tooltip di tepi kanan layar kini membuka ke kiri.
- Ringkasan KPI ikut di data mentah gudang (`kpi` di record `sites`), siap dipakai backend nanti.
- Di ponsel, ketuk gedung untuk membuka ringkasan gudang beserta grafiknya.
- Uji mandiri bertambah satu pemeriksaan: angka KPI harus terhingga dan masuk akal. Pengukuran KPI tidak memakai RNG simulasi, jadi sidik jari simulasi sama persis dengan v30 (`d15e868a` untuk seed 7, 2 menit, siang).
- Semua 9 skenario regresi v30 lulus penuh.

## v30 · 19 Okt 2026
- **Simulasi ber-seed**: `?seed=123` membuat keputusan acak simulator bisa diulang. Seed tampil di menu Waktu & Cuaca dengan tombol salin tautan.
- **Uji mandiri `?selftest`** (opsional `&menit=13&jam=malam`): simulasi dipercepat lalu muncul laporan 16 pemeriksaan keselamatan. Hasil juga ada di `window.__selftest` untuk otomasi.
- `tests/headless-sim.mjs [menit] [seed] [jam]` memakai pemeriksa yang sama dan keluar dengan kode 1 bila ada yang gagal. Browser dan terminal menghasilkan sidik jari keadaan yang sama untuk seed yang sama.
- Jam mode tetap (Pagi/Siang/Sore/Malam) kini maju dengan waktu simulasi, bukan jam dinding.
- Perbaikan lalu lintas yang ditemukan oleh uji mandiri:
  - Mobil melepas "kunci" persimpangan karena lampu merah di persimpangan *berikutnya* (±44 m di depan, dekat Jalan Lingkar), lalu tertahan di tengah persimpangan dan bisa bersenggolan dengan mobil dari arah lain.
  - Keputusan berhenti saat kuning/merah kini konsisten dengan kemampuan rem; mobil yang terlanjur lewat batas aman saat kuning melanjutkan, tidak lagi mengerem di atas zebra cross.
  - Aturan "jangan menutup persimpangan": mobil hanya masuk bila antrean di seberang (termasuk lampu yang akan merah saat tiba) menyisakan ruang sampai bemper belakang lewat zebra.
  - Hijau arah masuk Jalan Lingkar diperpanjang menjadi 7 detik agar antrean tidak meluber ke persimpangan sebelumnya.
  - Mobil tidak lagi muncul di dalam persimpangan saat halaman dibuka.
- Sopir yang jalannya terhalang badan truk di ruas panjang kini menemukan jalan memutar (sebelumnya pemeriksaan jalur terlalu jarang dan truk di depannya tidak terdeteksi).
- Perbaikan crash di mode Siklus cepat: operator gudang bisa kehabisan tugas saat pergantian shift sehingga simulasi berhenti.
- Nama perusahaan diseragamkan menjadi PT Fusionify Digital.
- Catatan uji: 9 dari 10 skenario lulus penuh (seed 1, 2, 3, 4, 5, 7, 11; siang, malam, siklus cepat; termasuk uji ketahanan 30 menit siang dan malam). Satu kasus sisa: pada uji 30 menit siklus cepat seed 21, satu mobil terdeteksi sekali (0,25 dtk) berhenti dengan badan di zebra saat lampu kuning berkedip malam dan antrean Jalan Lingkar meluber. Ulangi dengan `node tests/headless-sim.mjs 30 21 cycle`.

## v29 · 18 Okt 2026
- **Mode sinematik bercerita**: kamera mengikuti satu truk tanpa potong dari gerbang tol, masuk halaman, sopir membuka pintu, mundur ke dock, cek suhu (gudang dingin), sampai forklift bongkar-muat; juga perjalanan antar ke toko. Shot pindah otomatis bila truk lama tertahan antrean.
- Perpindahan kamera jarak jauh kini terbang mulus dengan kecepatan dibatasi, tidak lagi melompat.
- Tampilan awal lebih dekat: truk, forklift, dan pekerja tampil lebih besar.
- Efek tilt-shift ikut tingkat zoom, bayangan desktop lebih tajam (shadow map 4096).
- Halaman gudang lebih hidup: dua operator gudang per site, lampu halaman yang menyala di malam hari, kontainer bertumpuk, hand pallet di dekat rak.
- Data demo diganti angka Lumbung sendiri (stok, kapasitas, inventaris, on-time) dan format ID baru: truk `TRK-31xx` dst., kiriman `KRM-24181` dst. berurutan sehingga tidak pernah bentrok.
- Three.js tidak lagi dimuat dua kali.
- Skrip uji `tests/headless-sim.mjs` ditambahkan ke repo.

## v28.3 — 17 Okt 2026
- Kartu pelacakan tidak lagi menimpa panel gudang di jendela sempit/pendek (misalnya jendela artifact atau zoom browser besar).
- Area sangat pendek (tinggi < 620 px) otomatis memakai UI sedikit lebih kecil.

## v28.2 — 17 Okt 2026
- UI bawaan lebih ringkas: skala otomatis kini hanya membesar bila layar lebar **dan** tinggi, sehingga peta 3D lebih lega di layar 1080p.
- Pilihan **Ukuran tampilan** (Ringkas / Otomatis / Besar) di menu Waktu & Cuaca, tersimpan di browser.
- Kontrol peta di ponsel tidak lagi menimpa deretan KPI.

## v28.1 — 17 Okt 2026
- Sopir tidak lagi bolak-balik di tempat saat jalannya terhalang truk yang diam: setelah menunggu sebentar ia boleh lewat lebih dekat ke truk yang berhenti, dan memutar lewat ujung depan/belakang truk bila badan truk menghalangi langsung.

## v28 — 17 Okt 2026
- **Pusat peringatan yang bisa ditindaklanjuti**: truk tertahan, truk menunggu stok, gudang hampir penuh/kosong, stok menipis, baterai forklift rendah, dan cuaca ekstrem — masing-masing dengan tombol aksi yang langsung memengaruhi operasi, selesai otomatis, dan tercatat di riwayat.
- Lencana jumlah peringatan di ikon lonceng; lonceng kini juga tampil di ponsel.
- Waktu kejadian dan peringatan mengikuti jam simulasi.
- Perbaikan kartu KPI di ponsel yang labelnya meluber keluar kartu.

## v27
- Truk menjaga jarak aman ±2,2 m saat mengantre.
- Bar atas tidak lagi ikut terburam efek tilt-shift.

## v26 — 17 Okt 2026
- Perbaikan orang tergambar tanpa kaki dan lengan (kapasitas pool instancing kini 2× jumlah orang + peringatan bila penuh).
- Trailer truk ditinggikan 45 cm sehingga forklift tidak lagi menembus atap saat bongkar-muat.
- Bayangan kontak orang dipertegas.

## v24–v25
- Fitur **Arahkan pengiriman**: pilih tujuan truk (toko atau luar kota), termasuk pengalihan rute saat di perjalanan.

## v22–v23
- Lima gudang berkarakter: Gudang Dingin (cek suhu, truk berpendingin), Cross-Dock (inbound/outbound), DC (kurir motor, jendela atap kaca), Hub Robotik (AGV, panel surya).
- Jalan tol Jagorawi 4 lajur dibedakan dari jalan raya.
- Perbaikan atap gergaji yang tidak tergambar.

## v19–v21
- Truk berhenti dan membuka pintu di halaman gudang, bukan di jalan raya.
- Garis stop dipindah ke belakang zebra cross di lajur kiri.
- Poles desain: sparkline KPI, tooltip hover, toast, layar pembuka, vinyet.
- Tata letak responsif untuk laptop dengan scaling dan layar pendek.

## v16–v18
- Shift pagi & malam dengan seragam, nama, dan serah terima di pos satpam.
- Animasi pintu kabin dan sopir naik-turun.

## v1–v15
- Fondasi: empat lapis arsitektur, simulator truk & forklift, kota dengan lampu lalu lintas, cuaca & waktu, mode sinematik, tampilan bersih, optimasi instancing untuk ponsel.
