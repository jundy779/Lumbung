# Konteks Proyek — Lumbung

> Dokumen rujukan lengkap untuk pengembangan Lumbung di editor/IDE.
> Versi aplikasi saat dokumen ini ditulis: **v28.3** (17 Okt 2026).
> Jika editor-mu membaca file konteks tertentu secara otomatis (misalnya `AGENTS.md`), salin atau ubah nama file ini sesuai editornya.

---

## 1. Ringkasan

**Lumbung** adalah dashboard operasional gudang 3D isometrik milik **PT Fusionify Digital Store** (Bogor). Lima gudang dan dua toko disimulasikan dalam satu kota: truk datang lewat tol, masuk halaman gudang, mundur ke dock, dibongkar/dimuat forklift, lalu berangkat ke toko atau luar kota. Terinspirasi video konsep **WareTrack**, tetapi dibangun ulang dari nol — nama, logo, model, dan kode milik sendiri.

| | |
|---|---|
| Repo | https://github.com/jundy779/Lumbung (branch `main`) |
| Produksi | https://lumbung.fusionify.id (Vercel, build otomatis dari `main`) |
| Pemilik | jundy779 — Muhammad Jundy Rabbani |
| Arah jangka panjang | Tampilan 3D "Toko Live" untuk FUSIONIFY BOT (bot auto order Telegram) |

---

## 2. Aturan Kerja (wajib)

1. **Identitas commit:** author & committer `jundy779 <54092710+jundy779@users.noreply.github.com>`.
2. **Jangan pernah** menambahkan tag/atribusi AI di commit — tidak ada `Co-authored-by` AI, tidak ada "Generated with …".
3. **Bahasa:** seluruh teks UI dan pesan commit dalam **Bahasa Indonesia**.
4. **Edit di `src/`**, lalu jalankan `npm run build`. Jangan mengedit `index.html` langsung — itu hasil rakitan.
5. Setiap perubahan perilaku simulasi **wajib diuji** terhadap invariant keselamatan (§11) sebelum di-push.
6. Hindari dependensi baru. Aplikasi sengaja tanpa framework dan tanpa build saat runtime.
7. Perbarui `CHANGELOG.md` (dan `README.md` bila fitur baru) di setiap rilis.

---

## 3. Stack & Build

| Komponen | Keterangan |
|---|---|
| Rendering | Three.js **r188** di `assets/three-r188.min.js` (hanya nama yang dipakai, dirakit `alat/rakit-three.mjs`), global `THREE` |
| Bahasa | JavaScript murni (ES2020), satu `<script>` besar |
| Font | Plus Jakarta Sans (Google Fonts) |
| Build | `node build.mjs` — menyambung `src/` menjadi satu file |
| Output | `index.html` (root) **dan** `public/index.html` (untuk Vercel) |
| Hosting | Vercel: `buildCommand: npm run build`, `outputDirectory: public` |

```bash
npm run build   # rakit src/ → index.html + public/index.html
npm start       # server lokal (npx serve) → http://localhost:3000
```

Urutan rakitan (penting — modul saling bergantung secara global):
`shell.html → a_core.js → a_i18n.js → a_i18n_en.js → b_layout.js → c_sim.js → d_part1.js → d_part2.js → e_ui.js`

`shell.html` diakhiri dengan `<script>` terbuka; `e_ui.js` menutupnya. Semua deklarasi top-level berbagi satu scope global.

---

## 4. Struktur File

```text
Lumbung/
├── src/
│   ├── shell.html   (~550 baris)  kerangka HTML + seluruh CSS
│   ├── a_core.js    (~100)  konstanta dunia, konfigurasi gudang, Store data, utilitas
│   ├── a_i18n.js            lapis terjemahan ID → EN (MutationObserver, token angka/ID, `T()` untuk teks kanvas)
│   ├── a_i18n_en.js         kamus bahasa Inggris (`I18N_EN`, `I18N_NAMES`), diakhiri `i18nStart()`
│   ├── b_layout.js  (~140)  pembuatan gudang/toko, slot, palet, armada, pekerja, shift
│   ├── c_sim.js     (~890)  SIMULATOR: truk, forklift, sopir, persimpangan, rute, cuaca, peringatan
│   ├── d_part1.js   (~620)  pembuat model 3D, pool instancing, kota & jalan & tol
│   ├── d_part2.js   (~540)  bangunan gudang/toko, pengikatan entitas, sinkronisasi per frame
│   └── e_ui.js      (~585)  UI: panel, KPI, menu, toast, seleksi, kamera, loop frame
├── index.html, public/   hasil build
├── build.mjs, package.json, vercel.json, _headers
├── README.md, CHANGELOG.md, CARA-DEPLOY.md, KONTEKS-PROYEK.md
```

---

## 5. Arsitektur Empat Lapis

```
Data (Store)  ←ditulis─  Simulator (c_sim)
     │                        ↑ perintah (arahkan truk, aksi peringatan, cuaca)
     ├─dibaca→ Tampilan 3D (d_part1/2)
     └─dibaca→ UI (e_ui)
```

- **Simulator tidak pernah menyentuh Three.js.** Tampilan hanya membaca Store setiap frame (`syncView`).
- Prinsip ini yang memungkinkan simulator diganti **data nyata** (WMS/GPS/Socket.IO) tanpa mengubah tampilan.

---

## 6. Dunia & Koordinat

Konstanta (`a_core.js`): `PX=100, PZ=76, ROAD=9, SW=3, PH=1.01, RT=7, GY=0.06`

- Kota adalah grid blok `PX × PZ`; jalan selebar `ROAD` (lajur kiri ±2,2 m dari as, **lalu lintas lajur kiri** seperti Indonesia).
- `GRID={x0:-2,x1:2,z0:-1,z1:2}`. Gudang/toko menempati sel `(gx, gz)`.
- **Jalan Lingkar** di `ZHW`; **Gerbang Tol Jagorawi** di `x=330`; **Tol Jagorawi** (4 lajur, median beton) dari `x≈346` sampai `620`.
- `HWY={zE:ZHW-2.2, zW:ZHW+2.2, xToll:330, xEnd:620, rTurn:4.4}`.

**Koordinat lokal gudang** (semua posisi truk/orang/forklift disimpan lokal terhadap gudangnya):

| Field | Arti |
|---|---|
| `ox, oz` | offset dunia gudang (dunia = lokal + offset) |
| `fz = D/2` | muka depan bangunan (pintu dock) |
| `zE = fz+3.4` | tepi depan platform dock |
| `zDock = fz+6.6` | posisi pusat truk saat merapat |
| `yardZ = zDock+6.4` | **jalur halaman** tempat truk berhenti & membuka pintu |
| `Zr = fz+19.6` | lajur jalan raya di depan gudang |
| `xs0, xs1` | batas platform (termasuk sayap barat staging) |

Tinggi platform dock = `PH` (1,01 m). Pekerja platform memakai `p.y = PH`.

---

## 7. Gudang & Toko

| ID | Nama | Profil | W×D | Dock | Forklift | Atap |
|---|---|---|---|---|---|---|
| BGR-01 | Hub Cibinong | `general` | 16×9 | 3 | 2 | pelana + annex |
| BGR-02 | Cross-Dock Sentul | `crossdock` | 26×10 | 5 | 3 | gergaji |
| BKS-01 | DC Cikarang | `dc` | 24×12 | 4 | 3 | pelana + annex |
| BGR-03 | Gudang Dingin Cileungsi | `cold` | 20×12 | 3 | 2 | datar |
| DPK-01 | Hub Robotik Depok | `robotic` | 28×12 | 5 | 4 | gergaji |
| TK-01 | Segar Mart | toko | 14×10 | 1 | 1 (FL-T, bongkar & muat retur) | — |
| TK-02 | Nusantara Plaza | mal | 22×12 | 1 | 1 (FL-T, bongkar & muat retur) | — |
| PBK-01 | Pabrik Pemasok Jagorawi | pabrik (dunia x 668..706, z −134..−110) | 38×24 | 4 (sisi barat) | — (dekorasi) | gergaji |

Profil disetel lewat `SITE_PROFILE` di `a_core.js` → `site.profile`.

**Perilaku per profil:**

| Profil | Visual | Perilaku simulasi |
|---|---|---|
| `general` | patokan; rak 8×3 lokasi | bongkar-muat campuran; siklus rak & picking (v48) |
| `crossdock` | rangka dock hijau (IN) / oranye (OUT), tanpa rak; lantai sortir dengan lajur terima/muat/tunda (v49) | dock `i < ceil(n/2)` hanya **bongkar**, sisanya hanya **muat** (`freeBayFor`); forklift ×1,10; forklift dock menurunkan/mengambil palet di balik pintu bay, 2 pallet jack menyortir di lajur satu arah (v49) |
| `dc` | jendela atap kaca, van & motor kurir ungu; rak 14×3 lokasi | `planMode` condong ke **muat** (stok rendah); motor kurir di lalu lintas kota; siklus rak & picking (v48) |
| `cold` | panel putih, kipas kondensor berputar, uap dingin, rangka karet dock, truk berpendingin; rak galvanis 11×3 | **cek suhu 5,5–7,5 dtk** setelah merapat sebelum forklift mulai (`t.coldCheck`); forklift ×0,85; siklus rak & picking (v48) |
| `robotic` | panel surya bersel, kaca gelap, charger truk listrik; grid robot goods-to-person 51 pod, 3 stasiun (v49) | forklift dock = **AGV tanpa sopir** + proyeksi jalur biru; ×1,12; 6 robot pengangkat membawa pod ke 2 stasiun petik + 1 stasiun isi ulang (v49) |

Seragam per profil: `PROFILE_UNIFORM` (b_layout). Forklift per profil: `FORK_LOOK` (d_part1).

---

## 8. Model Data (Store)

`Store.tables`: `sites, stores, docks, slots, pallets, trucks, forklifts, people, shipments, cars, signals`.
API: `Store.add(table, rec)`, `Store.get(table,id)`, `Store.all(table)`, `Store.find(id)`, `Store.emit(event)`, `Store.on(fn)`, `Store.events`, `Store.clock`, `Store.weather`.

- `relate(rec, name, table, idField)` membuat getter relasi (mis. `t.site`).
- `hidden(rec, key, val)` menambah field non-enumerable (tidak tampil di tabel data) — dipakai untuk state internal seperti `coldCheck`, `pendingDest`, `paceMul`, `drivers`, `shiftNow`.
- Event log: `logEvent(site, text, color, entity)` → `Store.emit`. Waktu memakai **`simNow()`** (jam simulasi, sama dengan jam asli di mode Real-time).

Field penting truk: `state, pos{x,z}, heading, v, path, s, rev, mode ('load'|'unload'), total, done, pending, bay, dest, crew, stuck, starve, cabDoor, cabWant, solid, circ, cwW`.

---

## 9. Simulator (`c_sim.js`)

### 9.1 Status truk

```
away → inbound → toll_in → approach → prep → reverse → docked → pull → close
      → depart → toll_out → highway → away
close → to_store → store_prep → store_reverse → store_docked → store_pull → store_close
      → approach (bawa retur) | leave → toll_out → highway
```

- **Halaman gudang:** `approachPath` keluar dari jalan raya lewat `yardTail` ke `yardZ`; truk berhenti di sana (`prep`), sopir membuka pintu belakang, lalu `reversePath` (radius `RY=6`) ke dock. **Pintu tidak pernah dibuka di jalan raya.**
- **Reservasi dock:** `regionOf / canAcquire / acquire / release / resBlock / onLane` menjaga area mundur tiap bay.
- **Persimpangan:** `JUNC`, `jRequest/jRelease/jReleaseAll`, `exitFree` (masuk hanya bila seluruh badan muat di seberang), lampu merah + kuning berkedip 22.00–05.00. Garis stop di **belakang zebra cross** (`j.pre`).
- **Jarak antre:** `FOLLOW_GAP=2.2` m di belakang kendaraan lain; dikecualikan untuk `TIGHT_STATES=['reverse','pull','store_reverse','store_pull']`.
- **Rute kota:** Dijkstra di grid (`route`, `routeCorners`, `polyPath`).

### 9.2 Sopir (crew)

- Keluar/masuk kabin: `crewOut/crewExit/crewEnter/crewIn` — pintu kabin (`cabDoor`) membuka, sopir melangkah ke tangga (`CAB_STEP`, `STEP_Y=0.55`), lalu turun/naik. Truk baru jalan setelah pintu tertutup.
- Rutinitas: buka/tutup pintu belakang (`driverStep`), istirahat di Pos Sopir (`crewDockLife`), menunggu di toko (`crewStoreLife`).
- Jalan kaki: `crewWalk` + `crewDanger` + `crewZones`; truk berhenti bila ada sopir di jalurnya.
- **Anti-macet:** `blockT` menyusut perlahan (tidak direset); setelah >1,5 dtk sopir boleh lewat 25 cm dari truk yang **benar-benar diam** (`truckStill`); setelah >2,5 dtk `crewDetour` memutar lewat ujung truk (tidak boleh masuk platform/jalan).

### 9.3 Forklift

Antrean tugas `span/path/lift/wait/do/travel/unspan`, anti-kebuntuan (jarak stasiun 2,6 m, pemecah kebuntuan bila tertahan >4 dtk), muat parsial bila stok habis (`t.starve`), isi daya bila baterai <25 % atau `f.forceCharge`.

### 9.3a Siklus gudang ber-rak (v48)

Gudang `general`/`dc`/`cold`: bongkar → staging atau pintu masuk dalam (`rk.dm`) → forklift dalam (reach truck `RT-01`) putaway ke rak → picker mengambil karton dari lokasi picking (level 0), menyusun palet pesanan di meja packing, wrapping, label → forklift dalam ke pintu keluar (`rk.dk`) → forklift dock memuat. Forklift dalam juga mengambil palet utuh untuk truk muat (`rkOutNeed`) dan mengisi ulang lokasi picking. Aturan lorong: RT bergerak hanya bila tidak ada picker di zona (`rk.inZone`), picker menunggu di meja packing (`p.zw`). Detail di CLAUDE.md v48.

### 9.3b Lantai cross-dock (v49)

BGR-02: slot di balik tiap pintu bay (`xd.door`, kode `PM1..3` bongkar, `PK4..5` muat) dilayani forklift dock dari luar (titik henti `z=fz-0,3`, badan bebas dari koridor `zc`) dan pallet jack dari lorong selatan. Baris L (lajur terima `R*` di belakang bay bongkar, lajur muat `L*` di belakang bay muat) dan baris N (lajur tunda `TD-*`). Dua pallet jack (`role:'jack'`) berjalan di lajur cincin satu arah (selatan ke timur, utara ke barat), parkir di lajur buntu dinding utara. Prioritas tugas (`xdJob`): isi pintu keluar untuk truk muat di dock → kosongkan pintu masuk → siapkan lajur muat. Staging luar tetap jadi cadangan. Aturan: forklift dock di ambang pintu menahan koridor hanya untuk forklift yang mundur dari trailer di x yang sama (`spanFree`, `a.xs`); jack menunggu (`wait4`) sebelum berputar ke slot bila forklift dock di dekat pintu itu; jack menjaga jarak 2,6 m dari jack di depannya (`xdGap`); jack yang berhenti di slot memakai bentuk arah lajurnya juga (`f.xh`). Pengawas dock berjaga di batas bay bongkar & muat.

### 9.3c Hub robotik goods-to-person (v49)

DPK-01: 51 pod (`Store.pods`, `kind:'pod'`) di grid 1,25 m: baris P1 & P2 dilayani dari lajur belakang B (ke barat), P3 dari lajur depan F (ke timur). 6 robot pengangkat (`role:'drive'`, `DRIVE_CIRC` satu lingkaran) hanya bergerak di lajur cincin dan masuk-keluar sel tegak lurus. Masuk kembali ke lajur hanya bila hulu kosong (`gtpClear`) dan robot itu langsung "mengklaim" titik masuknya (`f.xc`, ikut di `refreshCircles`). Stasiun (`gtp.st`) punya titik masuk `xin` dan keluar `xout=xin+1,6` yang terpisah; antrean urut kedatangan (`st.arr`); robot di belakang yang terhalang antrean diabaikan saat robot stasiun keluar. Pod tetap `reserved` sampai robot pengembalinya keluar dari sel. Stasiun petik mengurangi unit barang (`inv`), stasiun isi ulang menambahnya. Keputusan acak di `WRAND`.

### 9.3d Mesin gudang (v50)

Tabel `Store.machines` (`kind:'machine'`, `machineRecord` di b_layout). **Stretch wrapper** di tiap meja packing gudang ber-rak (`sl.wrap`, `WRP-01/02`): `PLANS.orderpick` memasang film, set `w.busy=palletId, w.t0=s.t`, menunggu `WRAP_T`=12 dtk (aksi `until`), lalu `packing='white'`. Tampilan memutar palet dan meja (`wrapPhase`, `palletSpin`). **Sorter paket** hanya di DC (`buildSorter`, `sortPlan` → `s.sp`, state `s.so`): sabuk sejajar x di `zB=fz-1,1` dari x −0,45 ke 8,25, kecepatan `SORT_V`=1,5 m/s, gerbang pindai di x 1,75, 6 jalur tujuan (`SORT_DEST`) tiap 0,98 m mulai x 2,55 dengan karung di sisi utara (`sackZ`), jalur petugas `walk=zB-1,72`, rol kontainer barat (1,85) & timur (8,95), bak no-read di ujung. `sortTick` (di `simSite`) menggerakkan paket, membelokkan ke karung yang belum penuh (`SACK_CAP`=40), sisanya ke bak no-read. `PLANS.sortind` (2 operator induksi, menunggu celah ≥ 0,72 m lewat `sortGap`) dan `PLANS.sortsack` (2 petugas karung, masing-masing 3 jalur + 1 rol kontainer; saat rekan istirahat menangani semua). Karung di rol kontainer (`CAGE_CAP`=12) dikosongkan `sortShip` saat truk muat DC berangkat. Semua acak lewat `WRAND`. Kedua plan menangani serah terima shift sendiri (dikecualikan dari `shiftTick`).

### 9.4 Pekerja & shift

- Shift Pagi 06.00–18.00, Malam 18.00–06.00 (`shiftAt`, `shiftTick`, `swapShift`). Nama & seragam berbeda per shift.
- Satpam serah terima di pos satpam lewat rute patroli; pejalan kaki boleh berpapasan dengan orang dari arah berlawanan.

### 9.5 Lalu lintas kota

Mobil per lajur (`LANES`), jarak antar-mobil ±2 m, berhenti di garis stop. ±1/5 mobil ditampilkan sebagai **motor kurir DC** (tampilan saja; simulasinya sama).

### 9.6 Waktu & cuaca

- `TIME_MODES`: `live` (WIB), `pagi`, `siang`, `sore`, `malam`, `cycle` (24 jam ≈ 8 menit). `setTimeMode`, `tickClock`.
- `WEATHER`: cerah, berawan, hujan, badai petir, kabut, badai pasir → `applyWX()` mengatur `WX.speed/fork/arrive/density/flash/night`.

### 9.7 Arahkan pengiriman

`destOptions(t)`, `setTruckDest(t, destId|'toll')`. Sebelum berangkat: ganti tujuan langsung. Di perjalanan: `redirectPath` dari persimpangan berikutnya; bila sedang di persimpangan, ditunda (`pendingDest`, `applyRedirect`). Satu dock per toko (`st.bays[0].truckId`).

### 9.8 Pusat peringatan

`alertsTick` (tiap 1,2 dtk dari `simCity`), `ALERTS`, `ALERT_LOG`, `runAlert(id, actionId)`, `openAlerts()`.

| ID | Kondisi | Aksi |
|---|---|---|
| `stuck:<truk>` | tertahan >60 dtk (bukan dock/parkir) — **kritis** | lihat truk; alihkan ke toko lain bila menuju toko |
| `starve:<truk>` | dock muat, `starve>10` | berangkatkan dengan muatan yang ada (`total=done+pending`) |
| `full:<site>` / `empty:<site>` | staging ≥90 % / ≤10 % | prioritas muat/bongkar 10 menit (`site.bias`) |
| `stock:<site>:<item>` | qty < `STOCK_LOW` (300) | pesan restock 600 unit (tiba saat truk bongkar berikutnya selesai, `applyRestock`) |
| `bat:<forklift>` | baterai <26 % dan tidak sedang ke/di pengisian | isi daya sekarang (`forceCharge`) |
| `wx` | badai petir / kabut / badai pasir | kembalikan cerah |

Siklus: `open` → (aksi) `done` "Sedang ditindaklanjuti" → hilang dari daftar & masuk riwayat saat kondisi pulih (`auto`/`resolved`). Ada histeresis agar tidak berkedip.

---

## 10. Tampilan 3D (`d_part1.js`, `d_part2.js`)

- **Semua model dibuat dari kode** (`Parts`, `gR`, `gCap`, …). Tidak ada file aset.
- **Instancing** (`InstPool`) untuk palet, orang, mobil, motor, lampu lalu lintas, titik jalur AGV → draw call rendah.
- **Pool orang:** kapasitas `n*2+16` karena lengan/paha/betis/kaki **berpasangan**. Ada peringatan konsol bila pool penuh.
- Truk: trailer berongga (ruang dalam ±2,45 m, atap y=3,44), pintu belakang & pintu kabin beranimasi, unit pendingin untuk gudang dingin.
- `View.clutter` disembunyikan oleh **Tampilan Bersih** (`applyClean`).
- Cuaca: hujan (LineSegments), debu (Sprites), kilat, kabut, lampu malam (`LAMPG`, `POOLS_L`), sorot lampu kendaraan.
- Penanda per frame: `syncView(dt, now)` — truk, forklift, palet (hanya yang `dirty`), orang, dock, sinyal, kipas, uap dingin, motor, titik AGV.

---

## 11. Invariant Keselamatan (harus selalu 0)

| Pemeriksaan | Target |
|---|---|
| Tabrakan truk–truk, mobil–mobil | 0 |
| Sopir tersenggol / menyentuh badan truk | 0 |
| Truk tertahan permanen / kebuntuan | 0 (tertahan wajar maks ±50 dtk di lampu merah Jalan Lingkar) |
| Kendaraan berhenti di atas zebra cross | 0 |
| Mobil menyerempet penyeberang jalan | 0 |
| Penyeberang di zebra saat kendaraan arahnya hijau | 0 |
| Pejalan kaki tertahan di tempat > 30 dtk (saling tunggu) | 0 |
| Lebih dari 1 forklift per gudang istirahat bersamaan / pekerja tertahan ke-dari kantin | 0 |
| Pintu truk dibuka di jalan raya | 0 |
| Cross-dock: truk merapat di dock arah yang salah | 0 |
| Gudang dingin: palet dipindah sebelum cek suhu | 0 |
| Truk yang diarahkan tiba di tujuan salah | 0 |
| Sopir tidak mendekat ke tujuannya >20 dtk | 0 |
| Orang dengan bagian tubuh hilang | 0 |
| Jarak antre truk (bemper–bemper) | rata-rata ±2–2,5 m, minimum ≥1,9 m |
| Truk sampai di dock tanpa check-in gerbang | 0 |
| Palang gerbang menutup di atas truk | 0 |
| Truk antre di jalan raya depan gerbang > 45 dtk | 0 |
| Truk menunggu di area tunggu > 10 menit | 0 |
| Truk merapat di bay milik gudang lain | 0 |
| Posisi truk melompat saat pindah gudang | 0 |
| Forklift dalam bergerak saat picker berada di lorong | 0 |
| Isi lokasi rak tidak cocok dengan posisi palet | 0 |
| Siklus gudang tertahan > 2,5–6 menit (pintu dalam, lorong, picker, pallet jack, robot, stasiun robot) | 0 |
| Mesin gudang: paket sorter hilang/bertumpuk, karung/rol kontainer melebihi kapasitas, wrapper berputar > 60 dtk | 0 |

**Metode uji (sejak v30):** `node tests/headless-sim.mjs [menit] [seed] [jam]` di terminal, atau `?selftest` di browser. Keduanya memakai pemeriksa yang sama (`makeSafetyChecker` di `c_sim.js`) dan menghasilkan sidik jari yang sama untuk seed yang sama. Sebelum push minimal jalankan: `13 7 siang`, `13 7 malam`, `13 7 cycle`, dan satu uji `30 11 siang`.

**Catatan alat uji:** SwiftShader tidak merender `backdrop-filter` dan animasi CSS bisa tidak berjalan saat WebGL berat; pita hitam di bawah panel pada screenshot headless adalah **artefak**, bukan bug.

---

## 12. UI (`e_ui.js`, `shell.html`)

- **Bar atas:** logo, pencarian (`/`), pemilih gudang, chip cuaca (membuka menu Waktu & Cuaca), tombol Tabel, jam, lonceng peringatan (lencana angka), avatar.
- **Kartu KPI** + sparkline (`renderSparks`), **panel detail** (`renderDetail`) per jenis objek, **pelacakan pengiriman** (`renderTrack`), panel **Operasi** dock/forklift/truk (`renderOps`).
- **Kartu "Arahkan pengiriman"** di panel truk (`destBlock`).
- **Seleksi:** kotak biru transparan + label status; tooltip saat hover (`hoverInfo`); toast (`showToast`).
- **Mode sinematik** (`startCine/stepCine`), **Tampilan Bersih**, **Ukuran tampilan** Ringkas/Otomatis/Besar.
- **Penyimpanan browser:** `lumbung.clean`, `lumbung.uiScale`, `lumbung.lang` (`id`/`en`).
- **Bahasa (v46):** teks UI tetap ditulis dalam Bahasa Indonesia. Setiap teks UI baru WAJIB ditambahkan padanannya di `src/a_i18n_en.js`; angka/jam/ID ditulis sebagai `{0}`, `{1}` di kunci. Teks di kanvas (papan nama, label) dibungkus `T()`. Elemen yang tidak boleh diterjemahkan diberi `data-noi18n`. Cek dengan `?lang=en&ujibahasa` (ikut di CI).
- **Urutan lapisan:** kanvas 3D → tilt-shift & vinyet (`z-index:1`) → label (`2`) → UI (`3`) → toast (`7`) → tooltip (`8`) → layar pembuka (`20`).
- **Variabel lebar panel detail:** `--dw` (354 px; 330 px di 821–1280 px). Kartu pelacakan dibatasi `calc(100% - 48px - var(--dw))`.
- **Skala otomatis:** hanya membesar bila layar lebar **dan** tinggi (≥1640×940 → 1,06; ≥1820×1020 → 1,12; ≥2300×1260 → 1,28); tinggi <620 px → 0,9.
- **Breakpoint utama:** ponsel ≤820 px; menengah 821–1280 px; layar pendek ≤820 px tinggi (panel Operasi dilipat jadi tombol).
- Mode gelap mengikuti `prefers-color-scheme`.

---

## 13. Performa

| Tampilan | Draw call (profil ponsel) |
|---|---|
| Satu gudang | ±116–122 |
| Seluruh kota | ±135–150 |

Ponsel/perangkat lemah (`LOWPOWER`): shadow map 1024, bayangan orang dimatikan, gudang yang tidak dilihat disimulasikan bergiliran tiap 2 frame.

v45: `PERF` di e_ui (batas 60 fps dengan jadwal rata, resolusi dinamis 0,25 langkah, shadow map diperkecil bila sudah di batas bawah, `?hq` mematikan; status di `window.__perf`). Rig orang dilewati traversal renderer (`rigUMW`, `RIG_OWN`) dan hanya dihitung di `updatePerson`; rig tersembunyi tidak dihitung ulang. Staf gudang di luar layar tidak dianimasikan (`sitesOnScreen`). Label peta hanya menulis DOM bila berubah (`tagSet`, `tagShow`). Geometri orang `PSEG/PRAD/PSPH`; di `LOWP` kardus palet tanpa sudut membulat dan `gR` bersudut besar 3 segmen.

---

## 14. Pelajaran dari Bug Sebelumnya (jangan diulang)

| Bug | Penyebab | Pelajaran |
|---|---|---|
| Orang "melayang" tanpa kaki | kapasitas pool instancing 1 slot/orang padahal anggota tubuh berpasangan | hitung kapasitas per **bagian**, bukan per objek; beri peringatan bila `alloc()` gagal |
| Truk tertahan oleh "lingkaran hantu" | `circlesAt` tidak memangkas array saat jumlah lingkaran berkurang | selalu set `out.length` saat menulis ulang array hasil |
| Atap gergaji bolong | cabang `else if` ganda yang kosong akibat penggantian teks | periksa hasil penggantian teks massal; ujikan visual setiap atap |
| Bar atas terburam | `.tilt` punya `z-index` sementara `#ui` tidak | tetapkan `z-index` eksplisit untuk semua lapisan tetap |
| Sopir bolak-balik di tempat | penghitung `blockT` direset setiap langkah bebas | gunakan penghitung yang menyusut, bukan reset |
| Kartu menimpa panel di jendela kecil | aturan layar pendek mengabaikan lebar panel detail | hitung tata letak dari variabel (`--dw`), uji di ≥6 ukuran termasuk ±990×530 |
| Alarm palsu "truk tertahan" | ambang 45 dtk < antrean lampu merah terpanjang | ukur kondisi normal dulu sebelum menetapkan ambang peringatan |
| Waktu peringatan ≠ jam di bar atas | `nowWIB()` vs jam simulasi | gunakan `simNow()` untuk semua stempel waktu kejadian |
| Pintu truk dibuka di jalan raya | titik berhenti sebelum mundur berada di lajur jalan | titik berhenti harus di dalam halaman (`yardZ`) |
| Truk berhenti di zebra cross | garis stop & titik berhenti di dalam area zebra | garis stop di belakang zebra (`j.pre`), di lajur kiri |
| Mobil saling kunci di persimpangan (v38→v39) | mobil depan keluar antrean (mengalah ke penyeberang), mobil di belakangnya merebut klaim | hanya kendaraan terdepan di lajurnya yang boleh mengklaim persimpangan |
| Dua operator gudang berhadapan selamanya (sejak v29) | keduanya menganggap yang lain penghalang diam | pejalan kaki yang tertahan 1,5 dtk mengalah (ID lebih besar) dan menyingkir; selalu ada pemeriksa "tertahan > 30 dtk" untuk setiap jenis agen |
| Warga menembus tangga stasiun (v36→v42.1) | tangga KRL ditambahkan di lapis tampilan tanpa memberi tahu rute pejalan kaki di simulasi | objek tampilan yang berdiri di jalur pejalan kaki wajib didaftarkan ke simulasi (`STATION_STAIRS` → `stairDetour`) |
| Tangga stasiun tidak tersambung (v36→v47) | tangga & peron dibuat terpisah tanpa memeriksa ketinggian dan jejak satu sama lain | objek yang menghubungkan dua lantai diperiksa dari kedua ujung (foto dari beberapa sudut), dan pohon/lampu kota tidak boleh berdiri di jejak bangunan tampilan |
| Satpam & QC memotong halaman setelah memberi jalan (v39→v48) | jalur dihitung ulang dari titik pertama rute, termasuk titik yang sudah dilewati | saat jalur dihitung ulang di tengah jalan, buang titik yang sudah dilewati; uji dengan seed berbeda karena bug seperti ini baru muncul saat urutan acak bergeser |
| Forklift dock & pallet jack saling kunci di cross-dock (v49, saat pengembangan) | forklift yang berhenti di ambang pintu dianggap tidak menempati koridor, lalu forklift lain mundur dari trailer di x yang sama ke badannya | kendaraan yang berhenti di zona transisi (ambang pintu) harus ikut aturan klaim koridor, tetapi hanya untuk x yang benar-benar dilalui, kalau tidak dua pintu bersebelahan saling kunci |
| Kendaraan menabrak yang sedang berputar di tempat (v49, saat pengembangan) | `lookAhead` mengabaikan objek yang sudah bertumpuk, dan putaran di tempat bisa membuat tumpukan itu | pengikut menjaga jarak dari bentuk kendaraan di depan pada kedua arah (sebelum & sesudah berputar), plus jarak minimum pusat-ke-pusat di lajur |
| Dua robot rebutan satu pod (v49, saat pengembangan) | pod dilepas (`reserved=false`) saat diturunkan, padahal robotnya masih di sel | sumber daya dilepas setelah pemakainya benar-benar pergi, bukan saat tugas utamanya selesai |
| Penyeberang tertahan di zebra sampai lampu kendaraan hijau (v38→v49) | ujung zebra berimpit dengan titik tunggu penyeberang sisi sebelah dan jalur pejalan trotoar; penyeberang lambat ikut antre di belakang mereka | selama di zebra, penyeberang hanya antre di belakang penyeberang lain dan melangkah cepat; tiap fitur yang menggeser urutan acak bisa memunculkan kasus lama seperti ini, jadi uji seed tambahan |
| Truk dari jalan depan menyalip truk yang lebih dulu menunggu di jalan samping (v49→v50) | lampu persimpangan memberi hijau ke arah jalan depan saat palang gerbang kosong; urutan masuk halaman hanya ditentukan lampu | antrean ke satu sumber daya (gerbang) diurutkan sejak mendekat, bukan siapa yang kebetulan dapat hijau; truk yang belum gilirannya melepas klaim persimpangan selama masih sempat berhenti |
| Ekor pallet jack masuk ke ruang slot pintu cross-dock (v49→v50) | jack berdiri di lajur selatan menghadap lajur muat; forklift dock mengambil palet di slot pintu x yang sama dari luar | dua kendaraan yang memakai ruang yang sama dari dua sisi saling mengecek niat (tujuan `span.zd` & status jack), bukan hanya posisi saat ini |
| Palet hiasan menimpa mesin baru (v50, saat pengembangan) | palet statis dekoratif di balik pintu bay dari masa sebelum ada isi gudang | saat menambah isi di dalam gedung, cari dulu hiasan lama di tempat yang sama (`makePallet_static`, `INT`) |
| Uji bergantung jam dinding | pemanasan startup berjalan di jam 12 bawaan, jendela makan ikut aktif | fitur berbasis jam ditahan selama pemanasan (`LUNCH_HOLD`) |

---

## 15. Status & Backlog

**Ditutup (v50):** temuan v49 seed `20 61 cycle` (truk antar-gudang dari jalan depan menyalip truk yang menunggu di jalan samping BGR-01). Perbaikan: `gateTurn` di c_sim memberi nomor giliran (`gtk`) ke truk yang lebih dulu < 40 m dari gerbang; truk lain < 70 m berhenti di garis persimpangan terakhir sebelum halaman (dan melepas klaim persimpangannya bila masih sempat berhenti) sampai truk bernomor lebih kecil lewat palang. Truk di belakang pada lajur yang sama dikecualikan, pengaman 30 dtk.

**Selesai (v49):** masuk ke dalam gudang: mode kamera `INV` (e_ui: `enterInside`/`exitInside`, `#inBar`, tombol `#insideBtn` sekarang masuk/keluar, ketuk dua kali gedung, Esc), cangkang & lantai dalam untuk semua gudang (`shellBase` di d_part2). Lantai cross-dock (`buildXd`, `xdJob`, pallet jack `role:'jack'`, petugas sortir `PLANS.xdcheck`). Hub robotik goods-to-person (`buildGtp`, `gtpJob`, robot `role:'drive'`, `Store.pods`, `PLANS.gtp`). Panel surya Hub Robotik bertekstur sel (`solarTex`). Pemeriksa `whStall`/`rackLoc` diperluas ke cross-dock & robot; cek tabrakan forklift memakai badan nyata. Berikutnya yang disarankan: variasi armada, rantai pasok kota.

**Selesai (v56):** mobil arteri belok di persimpangan H x ±250 (`initTurns` memberi `opts` L/R tanpa U di node H yang x-nya ada di `CAR_V`; `carPlan` peluang belok 16%/16% di node H), `laneRoomAfter` menolak belok masuk lajur `hw` bila ada badan truk dari mulut persimpangan sampai 14 m sesudahnya, `stepTurn` mereset `paidB` saat masuk lajur `hw`, mobil yang menunggu belok > 5 dtk (`c.tw`) ganti rencana jadi lurus. UI: tooltip persimpangan Jl. Lingkar Utara, `runLangTest` langkah `jalan` memanggil `roadInfo` untuk titik contoh (15 teks lama tanpa terjemahan ketahuan).

**Selesai (v57):** Simpang Susun Citeureup (c_sim `RAMP`, `RAMPS`, `initRamps`, `stepRamps`, `rampSweep`, `rampDivertOk`, `rampMergeOk`, `rampBlock`; mobil ramp `c.lane=-1` + `c.ramp={k,s,go}`), 4 mobil `CAR-CT-*`, motor dilarang masuk tol (`c.two`, `TOLL_LAST_X`), panah belok di persimpangan Jl. Lingkar Utara × x ±250, tooltip & i18n blok "v57". Jangan menambah akses ke ruas tol selain lewat ramp tidak sebidang seperti ini.

**Selesai (v58):** Mode Ringan (a_core `LIGHT={pref,on}`; d_part1 renderer tanpa MSAA/bayangan, PR 1, `canvasTex` setengah ukuran > 256 px, `rseg`/`gR`/`gTire`/orang lebih ringan, `Parts.build` membuang salinan CPU kecuali `keep`/`userData.cpu`; e_ui tombol `[data-light]`). Hanya tampilan, sidik jari tetap.

**Ditutup (v62.1):** pallet jack BGR-02 menyerempet jack lain saat berputar keluar parkir (`xdGo` `clear` diperlebar ke 3,6 m arah barat). Muncul di regresi pertama v62 seed `20 42 cycle`, dimunculkan ulang dari kode saat itu, lalu dipastikan hilang.

**Selesai (v74):** kota tampil bawaan di laptop, panel lipat, pemangkasan semua objek di luar layar (hanya lapis View/UI, sidik jari sama dengan v73). Rincian di CHANGELOG dan CLAUDE.md.

**Selesai (v75):** model forklift, gedung kota, gudang, toko, rumah, dan pohon berdaun (hanya lapis View, sidik jari sama dengan v74). Rincian di CHANGELOG dan CLAUDE.md.

**Selesai (v78):** kereta KRL, rel, peron, lantai tiket, dan plaza Stasiun Cibinong dibentuk ulang (hanya lapis View). Rincian di CHANGELOG dan CLAUDE.md.

**Selesai (v79):** jalan, persimpangan, Gerbang Tol Jagorawi, Simpang Susun Citeureup, trotoar tepi kota, dan bahu jalan dirapikan (hanya lapis View). Rincian di CHANGELOG dan CLAUDE.md.

**Selesai (v80):** Masjid Al-Hikmah, SPBU, warung, rumah kampung, dan tiga pabrik Citeureup dibangun ulang (hanya lapis View, gaya realistis; gaya klasik tetap). Rincian di CHANGELOG dan CLAUDE.md.

**Selesai (v81):** Desa dan sawah di pinggir kota diisi bangunan kecil, jalan kampung, warga, dan hewan (hanya lapis View, gaya realistis). Rincian di CHANGELOG dan CLAUDE.md.

**Selesai (v82):** Kota tampil bawaan di HP dan jalur gambar ringan khusus HP. **Ditunda:** "Tanya Lumbung" (asisten AI), menunggu API key Claude. Rincian di CHANGELOG dan CLAUDE.md.

**Selesai (v77):** taman, kafe, dan lapangan di blok kota diisi warga yang ikut jam & cuaca (hanya lapis View). Rincian di CHANGELOG dan CLAUDE.md.

**Selesai (v76):** halaman blok kota, toko, dan gudang diisi parkiran, taman, dan setapak (hanya lapis View). Rincian di CHANGELOG dan CLAUDE.md.

**Selesai (v73):** Three.js r128 → r188, tanpa CDN (hanya lapis View, sidik jari sama dengan v72). Rincian di CHANGELOG dan CLAUDE.md.

**Selesai (v72):** model kendaraan & orang dari profil, pemangkasan petak desa di luar layar, panel tanpa gambar ulang (hanya lapis View/UI, sidik jari sama dengan v71). Rincian di CHANGELOG dan CLAUDE.md.

**Selesai (v71):** perapian tampilan (hanya lapis View/UI, sidik jari sama dengan v70). Rincian di CHANGELOG dan CLAUDE.md.

**Selesai (v70):** truk kosong datang ke pabrik lewat gardu tol, Jl. Penghubung Pabrik, dan pos jaga gerbang kawasan, lalu mundur ke dock (`facInPath`, `facRevPath`, `t.fp` drive/prep/rev, giliran `F.arriving`); jalan kawasan dua lajur; putar ulang merekam forklift pabrik & proses truk pabrik.

**Selesai (v69):** proses pabrik: lini produksi dengan jadwal henti, gudang barang jadi, forklift muat palet demi palet, checker segel & surat jalan, jembatan timbang (`F.pr`, `factoryTick`, `wbBlock`, pemeriksa `pabrik`).

**Selesai (v68):** Kawasan Industri Citeureup: PBK-02 semen & PBK-03 pangan ikut jadi asal truk (hanya barang yang disimpan gudang tujuan), Jl. Kawasan Industri satu arah dengan satu truk keluar sekaligus, corong asap berasap (`SMOKE`). Perbaikan `rampBlock` lajur tol arah Bogor.

**Selesai (v67):** bloom lampu malam (`BLOOM`, `renderFrame`, menu Pendar lampu malam), otomatis mati di HP/Mode Ringan dan saat perangkat berat. Hanya tampilan.

**Selesai (v66):** sembilan jenis pohon (`treeEmit`), pohon pekarangan desa di luar tapak rumah, baris kelapa/bambu di pematang, kebun berbaris, pohon desa seukuran asli, peneduh Jl. Lingkar Utara satu jenis per ruas. Hanya tampilan.

**Selesai (v65.2):** penyisiran semua jalan: Jl. Lingkar Utara, badan tol, jalan kota di luar grid, dan jalan lokal Citeureup diteruskan sampai tepi dunia (dulu buntu di tengah sawah); jalan z −114 timur diberi palang jalan buntu sebelum pagar pabrik. Hanya tampilan.

**Selesai (v65.1):** perbaikan tampilan simpang susun Citeureup: jalan lokal arah Bogor tidak bolong di kaki jembatan, lengkung v57 di luar tol beraspal (dulu terlihat terpotong), dua ramp selatan tidak saling tembus (`RAMPW.zI` ZHW+14,35, ramp satu lajur 3,6 m). Sidik jari dicatat ulang.

**Selesai (v65):** Simpang Susun Citeureup arah Bogor (lajur tol arah barat; catatan backlog lama menyebutnya "arah Jakarta", itu keliru karena v57 sudah melayani arah timur yang rambunya "Arah Jakarta"). c_sim `RAMPW` (setelah `RAMP`), `RAMPS[2]` keluar (lajur `HWW` → `laneShift` ke lajur perlambatan selatan `zO` → naik ke 6 m → busur kanan R 24 di atas tol → turun di x 482 ke gardu `zB` −275 → utara) dan `RAMPS[3]` masuk (x 610 dari utara → gardu → naik → busur → turun di z `zI` → lajur percepatan → `laneShift` ke `HWW`). Tinggi dari `r.el` + `rampY(r,s)`; mobil punya `c.y`/`c.pitch`, `carCircW` kosong saat y > 2,2, pemeriksa `carCar`/`truckCar` membedakan tinggi. Pengalihan 30% di x `xD+10..xD+50`, `rampDivertOk(c,HWT,2)`, `rampMergeOk(c,HWT,3)`, `rampSweep`/`rampBlock` digeneralisasi per arah (`RAMP_SIDE`). 3 mobil `CAR-CW-*` (`rng(6565)`, `rw:true`). d_part1 blok "v65" (setelah v57), e_ui `roadInfo` cabang v65, rekaman putar ulang `KS=10`. Ikut diperbaiki: proksi mobil SPBU kini mencakup jalur sejauh jarak henti (petugas SPBU sempat memotong koridor keluar di depan mobil 4 m/s, seed `20 42 cycle`). Sidik jari dicatat ulang.

**Selesai (v64):** pintasan keyboard lengkap (hanya UI). e_ui blok "v64" setelah penangan tur: `KEY_GROUPS` (isi panel), `KEY_BTN` (huruf → selektor tombol yang di-`click()`, hanya bila terlihat dan tidak disabled), `openKeys`/`closeKeys` (panel `#keys`, dialog modal, Tab berputar di dalam, Esc menutup, fokus dikembalikan), `keyPan` (panah relatif `cam.theta`), `lpRun(kind,btn)` (dipakai klik `[data-rpt]` dan `U`/`X`). `?` di penangan tur capture kini membuka panel (dulu langsung tur). Penangan capture terpisah memblok tombol lain selama panel terbuka. Pintasan dilewati saat INPUT/TEXTAREA/SELECT fokus, Ctrl/Meta/Alt, `TOUR.on`, `RP.on`, `PHOTO.on`, `SIM_PAUSED`. CSS `#keys …`, baris menu `.keysrow` disembunyikan di `pointer:coarse`. i18n blok "v64".

**Selesai (v63):** laporan per gudang PDF & Excel (hanya membaca Store, sidik jari tetap). File baru `src/e_report.js` (dirakit sebelum `e_ui.js`): `lpData(s)` satu sumber data laporan, `lpPdf(D)` penulis PDF 1.4 (Helvetica WinAnsi + tabel lebar huruf `LP_HW/LP_HB`, logo JPEG dari kanvas, tabel dengan pindah halaman & kepala diulang, kaki halaman), `lpZip` (zip tanpa kompresi + CRC32), `lpStyles`/`lpSheet`/`lpXlsx(D)` (7 lembar, gaya sel, merge, freeze, autofilter, data bar, skala warna, rumus, logo PNG, Print_Titles), `lpDownload`, `lpBlock` (bagian Laporan di panel gudang, tombol `[data-rpt]`), uji `?ujilaporan` (`runReportTest`, `window.__ujilaporan`). Teks lewat `T()`; angka diformat id-ID lalu diubah `T()`.

**Selesai (v62):** kendaraan mampir SPBU. c_sim blok "v62" (sebelum `simCity`): `SPBU` (koordinat dunia dari `KAMPUNG`: `zr` jalan z 38, `xIn`/`xOut` mulut masuk/keluar, `zE`/`zP`/`zS`/`zW`, `pumps[5]`, `go`, `cars`, `exitBy`, `prox`), `initSpbu()` (akhir `initTraffic`, dua lajur pendek `sp:'in'|'out'` di z 40,2 / 35,8 + opsi belok di persimpangan (250,38)), `spEnter`, `spPath`, `spGateOk`, `stepSpbu` (fase in → fuel → out → gate → merge), `spBlock`. `carPlan` khusus persimpangan itu, `lookAheadTruck` & walker `loop` melihat kendaraan SPBU, pemeriksa ke-31 `spbu`. Berikutnya: simpang susun arah Jakarta.

**Selesai (v61):** ruang loker gudang. c_sim blok "v61" (sebelum "shift kerja"): `lockerGeo(s)` → `s.lk={x0,x1,z0,z1,door,front,spots[3],want:Set,in:Set,t0,tAll,swaps}` (lokal site, x `W/2+5,2..8,8`, z `−fz−6,4..−2,8`, pintu selatan di `W/2+7`), `lockerVia` (rute `lunchVia` tanpa dua titik terakhir → lajur kantin → depan pintu), `lockerPlan` (`shiftTick`: orang dengan `lunchSeat` di gudang `kind:'site'` tidak `swapShift` di tempat; keluar bergiliran `10+3·lkI` dtk setelah semua masuk, batas `90+3·lkI` dtk). d_part2 `lockerRoom(s,g)` (tanpa R()), `staffLot().lk` → `smWalkPath` berakhir di pintu loker. e_ui `lockerInfo`, chip 'Ganti shift', shot `loker<site>`. `SCHEMA.sites.locker`. Berikutnya: kendaraan mampir SPBU (butuh lajur mobil baru di blok kampung), simpang susun arah Jakarta.

**Selesai (v60):** kuli angkut bongkar karung. b_layout: kelas truk `bak` (bak kayu terbuka, cap 4, `bak:true`, dipasang di `kuliCrew` pada truk aktif terakhir BGR-01 & BKS-01, bukan lewat `FLEET_MIX`), barang inti `sack` (Semen 50 kg BGR-01, Beras 50 kg BKS-01; `newPallet` tidak memilihnya), `KULI_SITE`, `KULI_N` 10, `kuliGeo` (`s.kg`), `kuliCrew` (2 'Kuli angkut', plan `kuli`, `s.kl`). c_sim: `isSack`, `sackPlan` (selalu bongkar, satu truk karung per gudang), `fillCargo` karung lepas `sackL`, tumpukan aktif → palet `pad` di ujung bak → `sack`, `PLANS.kuli`, `kuliCarry`, `kuliLeave`, `kuliTick` (tinggi badan di tangga platform), span koridor milik kuli (`kuliSpanTry`/`kuliSpanFree`, `dir:0` jadi forklift tidak bisa mengikuti), `kuliReady`/`kuliSafe`/`padClear`, `findJob`/`startJob` cabang karung, tarik truk ditahan `kuliOn`. Pemeriksa `personHit` melewati kuli di bak truk karungnya sendiri. d_part1: bak kayu (`truckBodyGeo` cabang `C.bak`, papan belakang `tail`), `SACK_G`/`SACK_LAY`, `makePallet` jenis `sack`/`sackL`/`pad`. d_part2: kanal `shoulder` di `animPerson`, `kuliPost` (pos kuli), `syncKuli`, `palletTarget` `pad`. e_ui: `kuliInfo`, status 'Dibongkar kuli', progres palet di panel truk, shot `kuli<site>`, ikon karung.

**Selesai (v59):** kantor admin gudang (b_layout `lounge.adm` = 2 loket di x `walkX−0,3`, z `fz+8,45/9,55`; c_sim `crewStartRest` memesan loket, fase crew `admin` 7–12 dtk, `admFree`; d_part2 bangunan di selatan Pos Sopir; e_ui status sopir). Sisa backlog: ruang loker, kendaraan mampir SPBU.

**Selesai (v55):** tata jalan sesuai PP 23/2024 (tol tanpa persimpangan sebidang). c_sim: `HWY.zWg/zEg` (gardu truk lajur tengah ±6,5), `xMg0/xMg1` (truk pindah lajur di sisi arteri), `LINK` (jalan penghubung pabrik), node gabung eksklusif `MJ` (`MW` setelah gardu arah barat, `MF` mulut jalan penghubung; `j.ex`, `j.dir`, `j.rect`, `juncAt` memeriksa `MJ` dulu; pemegang klaim yang masih terhalang sebelum node melepas klaim), lajur mobil `hw` di z=ZHW (gardu `L.booth`, `c.paidB`), `hwTruckBlock` (mobil melihat truk), `lookAheadTruck` melihat mobil `hw` (`carCircW`), `gateHead`/`approachPath(site,bay,head)`, `factoryRoutePath` (truk pabrik langsung `approach`). Perbaikan mobil: `commit` dibatalkan bila berhenti sebelum garis, mobil tanpa ruang keluar `jDequeue`. d_part1: trotoar/kerb/lampu arteri (pengganti pagar), guardrail tol utuh, jalan penghubung + papan, label gardu (i=1 truk), palang mobil `View.barriers` `car:true`. d_part2: halaman pabrik keluar ke barat, sinkron palang mobil.

**Selesai (v54):** jalan tol vs jalan biasa. c_sim: `HWY.zWs/zEs` (lajur kiri tol ±6,1), `xShA/xShB` (pindah lajur ke gardu ±2,2), `vToll` 14, `laneShift`, `inboundPath(site,x0w)`, `highwayOutPath`, `factoryExitPath` & `TRUCK_SPAWN` di lajur kiri. d_part1: ruas tol beton (`--road-toll` realistis `#A9ACAE`, sambungan `JC`), `apron(x)` corong arteri→plaza→tol, plaza 3 lajur/arah (`ISL`, `LANE`), kios, lampu lajur, palang (`View.barriers` hanya lajur truk), rambu (`speed`, `board`, `sg`), `kBack` papan belakang rambu. Legenda `body.look-real`, `roadInfo` baru.

**Selesai (v53):** gerak tubuh realistis, semua di lapis tampilan kecuali dua field yang hanya dibaca tampilan (`p.box`, aksi idle `pose:'pick'` + `rk`/`pal` di `PLANS.orderpick`; sidik jari regresi tidak berubah). `animPerson` punya kanal `stair`/`stride`, `climb`, `pick`, `carry` yang dicampur pegas dan berlaku juga saat berjalan. Penumpang stasiun menapak per anak tangga (`stRun`), sopir naik/turun kabin dengan pose tiga titik tumpu (turun menghadap kabin), picker membungkuk sesuai tinggi palet dan membawa kardus (`syncCartons`), operator forklift turun dan istirahat ke kantin lewat jalur pejalan kaki platform dan tangga timur (`initForkBreak`/`syncForkBreak`/`forkSeatEmpty`).

**Selesai (v52):** ragam kendaraan kota (`vehType`, `cityVehPools`, `View.cveh` di d_part1/d_part2, hanya tampilan), kampung blok (2,1) (`KAMPUNG`, `kampungPlan`, `initKampung`, `kpRoute`, `sholatNow` di c_sim; `buildKampung` di d_part1, blok asli dibangun ke Parts buangan supaya R() kota tetap), petugas kebersihan (`cleanCrew`, `PLANS.clean`), K3 gudang (`siteSafety`, `syncChocks` di d_part2).

**Selesai (v51):** variasi armada (`TRUCK_CLASS`, `FLEET_MIX`, `truckClassFor`, `tClass/truckCap/truckDz/cargoOff`, `truckCirc/truckCircDrv` di b_layout; `cabL` di c_sim; `truckBodyGeo(car,cls)` dan `makeTruck(car,{cls})` di d_part1; `truckLamps(dz)` di d_part2). Pabrik pemasok `PBK-01` (`FACTORY_CONFIG`/`createFactory` di b_layout, tabel `factories`, state truk `factory`, `factoryStart`/`factoryStep`/`factoryExitPath`/`factoryRelease`, `buildFactoryView`/`syncFactory`). Jadwal kedatangan `enRoute(site)<2`. Toko hanya dilayani truk ≤ 4 palet atau reefer; pabrik hanya mengisi truk ≥ 4 palet.

**Berikutnya:** riwayat harian & laporan berkala, lalu data nyata/TypeScript.

**Selesai (v50):** sorter paket DC Cikarang (`buildSorter`, `sortTick`, `PLANS.sortind`/`sortsack`, `buildSorterView`/`syncSorters`), mesin stretch wrapping di meja packing (`machineRecord`, `wrapperView`/`syncWraps`), tabel `machines` + `SCHEMA.machines` (`machineSummary`), panel mesin & bagian Sorter paket di panel DC, truk di dock tembus pandang saat kamera di dalam gudang (`DOCK_XRAY`), giliran gerbang `gateTurn`, pemeriksa ke-30 `sorter`. Berikutnya yang disarankan: variasi armada, rantai pasok kota (pabrik pemasok).

**Selesai (v48):** isi gudang: rak selektif di BGR-01/BKS-01/BGR-03 (`racks`, `rackPlan`, pintu dalam & meja packing `islots`), forklift dalam reach truck (`role:'reach'`, `rtJob`/`rtStart`, aksi `rot`), picker pesanan (`PLANS.orderpick`, `zoneIn/zoneOut`), forklift dock `xferJob`, cangkang gedung yang bisa dibuka (`shell`, `stub`, `syncShells`, `INSIDE`, `#insideBtn`), panel Gudang & rak, tab Rak. Pemeriksa `aisleShare`, `rackLoc`, `whStall`. Perbaikan jalur pejalan kaki setelah memberi jalan dan jalan memutar sopir. Berikutnya yang disarankan: variasi armada (CDE/CDD/tronton wingbox/reefer), rantai pasok kota (pabrik, angkot, motor, SPBU, masjid, warung), rak otomatis Hub Robotik.

**Selesai (v47):** Stasiun Cibinong hidup (d_part2, hanya tampilan): concourse kaca di bawah peron (`STN.CY`/`STN.FL`, `STN.CX` = ±64), tangga utama + eskalator ke plaza utara (`ST_MAIN`), tangga samping di jejak `STATION_STAIRS` lama (`ST_SIDE`) yang kini naik ke concourse, lubang tangga di peron (`ST_OPEN`), atap polikarbonat, pintu KRL bergeser (`R.leaves`, `tr.door`), `railSvc` (KRL berhenti 00.30–04.15), plaza (parkir motor, ojek `STN.ojek`, gerobak `ST_CART`), penumpang (`stSpawn`/`stRun` antrean langkah, `stDemand` menurut jam), `stationInfo` (tooltip), `krlTitle`/`stationTexts` (sinematik & uji bahasa). buildCityView melewati pohon & lampu di jejak tangga tanpa mengubah urutan `R()`; `CITY_TREES`/`CITY_BLDG` dicatat.

**Selesai (v46):** versi bahasa Inggris (ID/EN): `a_i18n.js` + `a_i18n_en.js`, tombol `#langBtn`, baris Bahasa di menu Waktu & cuaca, `?lang=`, `setLang()` menyimpan lalu memuat ulang, uji `?ujibahasa` (`runLangTest` di e_ui) masuk `tests/uji-browser.mjs`. Simulasi tidak berubah.

**Selesai (v45.1):** uji otomatis GitHub Actions (`.github/workflows/uji.yml`): rakit sinkron, regresi 22 skenario + sidik jari `tests/sidik-jari.json` (`npm run uji`, `--perbarui` bila perilaku simulasi sengaja diubah), uji browser `npm run uji:browser`.

**Selesai (v45):** performa (lihat §13) dan sisa temuan audit: #4 model stok disatukan (`invMove` di c_sim: palet & unit barang bergerak bersama saat muat/bongkar, restock menambah palet `ceil(unit/50)`, barang antar-gudang = baris `extra` Titipan/Retur tanpa peringatan, `newPallet` hanya memilih barang inti), #6 notifikasi tidak dirender ulang saat sama/ditekan, #7 pemanasan dipecah dengan `breathe()` (urutan langkah sama, sidik jari tetap), #9 toast memakai `simNow()`, #10 kursor satu listener, #11 kode mati dibuang, #19 angka rumus ditandai perkiraan. #8 (bawaan Tampilan Bersih) dipertahankan karena juga paling ringan.

**Selesai (v42):** animasi manusia (`spr` pegas teredam kritis per sendi, `nz` derau halus, posisi & arah tampilan `v.rx/v.rz/v.rh` dihaluskan di `animPerson`, gerak khas per pose termasuk makan `eat` saat `p.lunch.phase==='eat'`) dan burung (`BIRD`, `initBirds`, `syncBirds`: merpati per gudang dengan spot tanah + tengger kanopi kantin, kabur oleh `birdThreat`; 4 kawanan kota; suara `flutter`). Hanya tampilan.

**Selesai (v42.2):** logo resmi (lencana biru #0D6CD7 dengan lumbung putih) di favicon, apple-touch-icon, og:image, bilah atas, layar pemuatan, tur, mode foto, atap & papan gudang, dan trailer armada Lumbung (`LOGO_SRC`, `drawLogo`, `logoTex` di d_part1). File sumber `assets/lumbung-logo.png`. Temuan audit #15 (domain di trailer) selesai. Hanya tampilan.

**Selesai (v43):** analitik dock (backlog ide "analitik dock"): `dockTick`/`dockSummary` di c_sim (hanya membaca, tanpa RAND), `dockBlock`/`bayBlock`/`dockGrid` di e_ui, `SCHEMA.sites.dockStats`. Okupansi = bay ditempati truk berstatus reverse/docked/pull. Tunggu = palang gerbang sampai docked.

**Selesai (v44):** gaya peta realistis bawaan (`LOOK`, `REAL_PAL`, `realTree`, `buildOutskirts`, shader permukaan & basah `GFX_U`, `groundDecals`, `RIPPLE`, `DAYKEYS_R`, ACES). Gaya klasik tetap ada (`?look=classic` / menu Gaya peta). Hanya tampilan.

**Selesai (v41):** motor staf & ojol (hanya tampilan, d_part2): `staffLot(s)` (pintu belakang `GX=W/2+17,8`, 8 slot parkir di belakang kantin, pintu staf `X-2`, jalur `walkX/walkZ`), dibangun di `buildSiteView` (pagar belakang dipotong, pohon/semak di celah dilewati), `SM`/`initStaffMotos`/`syncStaffMotos` (jadwal `SM_IN`/`SM_OUT` dari jam simulasi, rig pengendara 4 per gudang + 1 ojol, deteksi lompatan jam), `staffMotoInfo(s)` untuk panel & sinematik. Pool orang `+36`.

**Selesai (v40):** tema gelap manual (`THEME`, `isDark()`, `MQ_DARK` di a_core; skrip `<head>` memasang `data-theme`; `applyTheme(pref)` di e_ui; token CSS baru untuk semua warna yang dulu hardcode; scene 3D: `THEME_U.uDark` di shader global `cloudShader` memetakan warna netral terang ke biru tua, `THEMED`/`themedMat` untuk material bertoken, `noTheme()` untuk marka), tombol `#themeBtn`, tur perkenalan (`TOUR_STEPS`, `startTour`/`tourGo`/`tourPlace`/`endTour`, `localStorage['lumbung.tour']`, tombol `?`, `?notour`). Sidik jari simulasi tidak berubah.

**Selesai (v39):** istirahat makan & kantin. c_sim: `LUNCH` (pagi 12.00, malam 00.00, 1 jam, dua gelombang 30 mnt), `lunchNow`, `canteen(s)` (titik duduk, meja saji, lajur jalan, di-cache `s.cant`), `lunchVia`, `lunchWant`/`lunchPlan`/`lunchBack` (antrean aksi orang, label jalan), `forkLunch` (satu forklift per gudang bergiliran, bukan robotic), `lunchTick` (log), `LUNCH_HOLD` saat pemanasan, `PLANS.canteen` (petugas kantin). b_layout: `lunchSeat`/`lunchWave` untuk operator gudang & QC, peran 'Petugas kantin'. View: kantin di `buildSiteView`, `empty` (forklift tanpa operator). UI: `lunchInfo(s)`, chip Istirahat, shot sinematik kantin. Perbaikan: klaim persimpangan hanya untuk mobil terdepan, pejalan kaki mengalah (`a.bt`, sidestep), `xingFree` untuk penyeberang. Pemeriksa baru `lunch`, `personStall`; `selftestInit` menerima jam angka.

**Selesai (v38):** jenis jalan (token `--road-art`, `--road-toll`, garis ganda kuning arteri, `roadInfo` hover, kartu `#roadLegend`), mobil belok/putar balik (`initTurns`, `carPlan` per persimpangan di `c.plans`, `planMove`, `laneRoomAfter`, `startTurn`/`stepTurn` kurva Bezier kubik, `c.home` untuk lajur awal saat muncul ulang), lampu penyeberang (`pedPhase`, `buildPedSignals`, `syncPedSignals`), penyeberang jalan (`PLANS.cross`, `xingPts`, `pedCanStart`, `zebraBusy`, `movSides`, aksi orang `until`), `gateLoad` untuk menolak kiriman/alihan saat antrean gerbang penuh.

**Selesai (v37):** truk mogok di dock (`BK_CHANCE` 4%, `startBreakdown`, `sendMechanic`, `crewBreakLife`, `t.broken={t,need,mech,mechAt,cause}`, peringatan `brk:<truk>`), mekanik & asap & segitiga di tampilan (`View.mech`, `syncBreakdowns`), jas hujan (`coatLook`), komit truk saat lampu langsung merah setelah kuning berkedip.

**Selesai (v36):** suasana kota di lapis tampilan: KRL layang + Stasiun Cibinong (`RAIL`, `railSchedule`, `trainAt`, `buildRailView`, `syncRail` di d_part2.js; waktu kereta `RAIL.t` berjalan di View, bukan simulasi), bayangan awan (`CLOUD_U`, `cloudShader` dipasang di `MeshStandardMaterial.prototype.onBeforeCompile`, `initClouds`, `updateClouds`), suara WebAudio (`SND`, `sndTick`, `setSound`, tombol `#soundBtn`, tombol M), mode foto (`PHOTO`, `startPhoto`, `takePhoto`, tombol P).

**Selesai (v35):** garis waktu & putar ulang (`REC`, `recordTick`, `capture`, `applyRec`, `rpBackup`, `enterReplay`/`exitReplay`, `rpSeek` di e_ui.js; `RP` di d_part2.js). Perekam hanya membaca Store; putar ulang menjeda simulasi dan mengembalikan nilai live persis saat keluar.

**Selesai (v34):** lampu sinyal kendaraan di lapis tampilan (`updateSignalLamps`, `LAMP_ST`, `turnAhead`, `TRUCK_LAMPS`, `CAR_LAMPS` di d_part2.js): rem, mundur, sein, hazard truk + rem mobil; tanpa perubahan simulasi.

**Selesai (v33.1):** aturan "jangan menutup persimpangan" untuk mobil menghitung semua mobil di depan termasuk yang masih di dalam persimpangan (`exitRoom`, jarak antre 6,5 m), staging 15 slot per gudang (baris A 5, baris B 10).

**Selesai (v33):** pengiriman antar-gudang (`t.xfer`, state `transfer`, `siteTripPath`, `rehome` + `flushMoves` saat truk pindah pool, kembali ke pool asal `homeId`), alihkan truk di tol ke gudang lain (`redirectIncoming`), pindah bay (`changeBay`/`retargetLane`), serah bay di palang ke truk antrean terdepan, operator uji di selftest, pemeriksa `wrongSite` dan `jump`.

**Selesai (v32):** check-in gerbang & area tunggu. State truk baru `gate` dan `yard_wait`; `siteGate(s)` (geometri palang/pos/area tunggu + kapasitas), `gateS`, `laneRoom`, `assignFromQueue` (FIFO urut check-in), `gateTick`, `PLANS.gatekeeper`, truk retur ikut antrean (`t.queued`, tidak lagi `homeBay`), aturan kuning truk `t._commit`. Pemeriksa baru: gateSkip, gateArm, roadQueue, queueLong.

**Selesai (v31):** Tahap 3 KPI & grafik khas per gudang. `site.metrics` diisi `metricsTick()` di akhir `simSite()` (tanpa RAND, sidik jari tidak berubah), hook `kpiOnDock/kpiOnPull/kpiOnLoad/kpiOnUnload`, ringkasan `kpiSummary()` ikut `SCHEMA.sites.kpi`, grafik SVG + kanvas peta panas di `kpiBlock()`/`drawHeat()` (e_ui.js), pemeriksaan ke-16 "KPI gudang tidak valid".

**Selesai (v30):** simulasi ber-seed (`?seed=`), uji mandiri `?selftest` + `tests/headless-sim.mjs` dengan 15 pemeriksaan invariant, perbaikan lalu lintas (mobil melepas kunci persimpangan karena lampu merah di persimpangan berikutnya, keputusan kuning/merah yang konsisten dengan pengereman, aturan "jangan menutup persimpangan"), sopir bisa memutari truk yang menghalangi di ruas panjang, crash pekerja di mode siklus cepat.

**Selesai (v29):** mode sinematik bercerita (ikuti satu truk tanpa potong), kamera awal lebih dekat, tilt-shift ikut zoom, operator gudang & properti halaman, data demo milik sendiri, ID kiriman berurutan, `tests/headless-sim.mjs`.

**Selesai (v28.3):** lima gudang berkarakter, jalan tol vs jalan raya, alur halaman gudang, shift, sopir & pintu kabin, arahkan pengiriman, pusat peringatan, jarak antre, UI responsif & ringkas, deploy Vercel + domain.

**Belum dikerjakan (urutan disarankan):**

1. Ide lain: riwayat harian & laporan berkala (ringkasan per hari disimpan di browser, perbandingan dengan kemarin / 7 hari), bloom lampu malam.
2. Jangka panjang: integrasi data nyata / Toko Live FUSIONIFY BOT; migrasi ke TypeScript + Three.js terbaru.

**Batasan yang diketahui:** data masih simulasi; laporan "beberapa glitch" belum terdiagnosis (butuh rekaman layar).
