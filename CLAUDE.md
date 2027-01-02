# CLAUDE.md · Peta Teknis Lumbung v49

Dokumen ini adalah "otak cadangan" proyek Lumbung. Ditulis dari pembacaan penuh seluruh `src/` (3.434 baris), uji jalan di Chromium headless (desktop 1440×900 dan ponsel 390×844), dan simulasi headless 30 serta 150 menit. Taruh file ini di root repo supaya sesi AI berikutnya langsung paham tanpa membaca ulang 320 KB kode.

Patokan versi: `package.json` 82.0.0 (peta baris di bawah masih mengacu ke 28.0.0), CHANGELOG terakhir v28.3 (17 Okt 2026). Kalau kode berubah, perbarui bagian yang terdampak, terutama nomor baris.

**Hubungan dengan `KONTEKS-PROYEK.md`:** dokumen itu ringkasan resmi proyek (aturan kerja, invariant keselamatan §11, pelajaran dari bug §14, backlog §15). `CLAUDE.md` ini pelengkapnya: peta kode yang lebih rinci dengan nomor baris, temuan audit, dan resep pengembangan. Kalau keduanya bertentangan soal aturan kerja, `KONTEKS-PROYEK.md` yang berlaku.

**Perubahan v82 (31 Des 2026), kota bawaan di HP + jalur ringan HP (hanya View/UI, sidik jari sama dengan v81)**:
- Bawaan Tampilan Bersih kini mati di semua perangkat (hanya nyala bila `lumbung.bersih='1'`). `HOME_ZOOM` HP: 0,58 (0,82 di Tampilan Bersih).
- d_part2 `lowShader(sh,m)` dipasang di prototipe `MeshStandardMaterial.onBeforeCompile` **hanya bila `LOWP`**: `NZ_GLSL` (`gNoise`/`gFbm` dari tekstur `NZ_TEX`), `SH1_GLSL` (makro `getShadow` dua ketukan), `ENV_GLSL` (pantulan dari gradien, ganti warna `vehEnv()` = ganti juga di sini), `FLAT_GLSL` untuk `litFlat(m)` (kasar > 0,5, bukan logam, tanpa `envMap`): cahaya Lambert tanpa kilau. `customProgramCacheKey` membedakan `litFlat`. Mengubah `roughness`/`envMap` setelah kompilasi di HP perlu `needsUpdate`.
- `onView(x,z,r,h)` (dunia, termasuk panjang bayangan) dipakai `syncView`: truk & forklift jauh `v.far` → grup disembunyikan (`visUMW` melewati matriksnya) beserta paletnya; orang jauh `v.off2`; mobil jauh `CAR_OFF`. `View.noCull=true` mematikan untuk uji banding. Di HP pose orang dihitung selang-seling.
- **`syncView` tidak lagi memanggil `scene.updateMatrixWorld()`.** Kode baru yang membaca `matrixWorld` di tengah frame wajib `updateWorldMatrix(true,false)` dulu.
- Ketajaman HP: `PERF.min` 1,25 (Mode Ringan: awal 1,25, min 1, MSAA menyala lagi; menggantikan angka 0,75 di catatan v45 dan "tanpa antialias, pixel ratio 1" di v58). Urutan `perfTick` saat berat: bloom mati → `SH_K=3` (bayangan tiap tiga frame, `LOWP`) → turun 0,25. Setelah turun, `PERF.coba` membandingkan 2 dtk berikutnya: tidak lebih cepat minimal 8% → ketajaman dikembalikan dan `PERF.kunci=true`.
- `renderFrame` di HP memperbarui peta bayangan tiap dua frame. Startup (setelah `tileInit`): benda mungil/papan bergambar tidak membayangi di HP; permukaan paling bawah selebar > 150 m diberi `renderOrder` 1–3 supaya digambar terakhir (semua perangkat).
- `Parts.build` di HP: normal `Int8`×4, warna `Uint16`×4 (normalized), index 16 bit bila cukup; tidak berlaku untuk `geometry()`/`keep`.
- `nowWIB()` = UTC+7 dihitung langsung. "Tanya Lumbung" ditunda sampai ada API key.

**Perubahan v81 (30 Des 2026), desa & sawah hidup (hanya View/UI, gaya realistis, sidik jari sama dengan v80)**:
- d_part1 sebelum `buildOutskirts`: `DESA={sc,saung,ronda,lanes,blk,shot}`. `sawah81(g,PL,TT,RT)` (petak, ubin, rumah tani) dan `kampung81(g,K,H)` dipanggil di `buildOutskirts` setelah daftar rumah jadi, sebelum penyaringan pohon. **Ragam baru wajib dari `hsh`, bukan `R()`**, supaya letak petak & rumah tidak bergeser. `dBlk(x,z,hw,hd)` mencatat tapak (kotak 16 m), `dHit` memeriksanya; pohon ikut menghindarinya dan jalan di `DESA.lanes`.
- Tekstur `PADI_TEX` (padat), `PADI_A`/`BIBIT_A` (alphaTest lewat `alphaMat`; `PADI_A` hanya `HI`), 4 m per ulangan. Tinggi: air 0,09, pematang 0,22, bibit 0,2, padi 0,29–0,51, jalan kampung 0,085. Petak `halaman` = petak yang terkena rumah tani.
- Kegiatan: `DESA.sc.push({k,x,z,w,d,r,u})` → `dsMain[k](S,t,D,h,wet,day)` di d_part2 (blok "v81" sebelum "v36: bayangan awan"). Semuanya fungsi waktu tertutup, jadi tidak ada keadaan yang harus disamakan. Orang: `dsOrg(S,i,{kid,warga})` lalu `S.V.push(a)`, digambar `syncLife` memakai `LIFE.rigs` (jatah tetap `LF_CAP`). Hewan & alat: `dsPut(kolam,matriks,warna)`, slot diisi ulang tiap frame dan sisanya disembunyikan `dsEnd()`. Caping & karung dipasang `dsAfter()` dari matriks kepala.
- `syncDesa` hanya menghitung kegiatan yang masuk layar dan < `DS_R()` m (170 desktop, 95 HP). Pose baru di `lfOver`: `tanam`, `bajak`, `galah`, `layang`, `cangkul`, `garuk`. Sinematik `desaShots` mengikuti `dsSubj(S)`, teksnya di `desaTexts` (ikut uji bahasa). `?debug` → `__L.DESA`, `__L.DS`.
- Semua bangunan kecil & jalan kampung masuk `View.clutter`; sawah tetap tampil di Tampilan Bersih, penghuninya tidak.

**Perubahan v80 (30 Des 2026), masjid, SPBU, warung, pabrik (hanya View, gaya realistis; gaya klasik memakai kode lama, sidik jari sama dengan v79)**:
- d_part1 sebelum `buildKampung`: tekstur berulang `SEAM_TEX` (atap baja), `CLAD_TEX` (dinding baja), `GRID_TEX()`/`LAT_TEX()` = `{map,glow}` (jendela pabrik, kisi masjid), `DOME_TEX`, `BAND_TEX`. `sheet(P,w,h,warna,x,y,z,ry,rx,su,sv)` = bidang dengan uv meter; atap: `rx=-π/2±miring`. `pipe80` (pipa lewat titik), `rail80` (pagar pengaman), `ladder80` (tangga bersangkar, `ry` = arah membelakangi bangunan), `archPts/gArchFill/gArchFrame/gSpandrel` (lengkung lancip), `gExt(luar,lubang,tebal)` (**`ExtrudeGeometry` tidak ada di bundel Three**), `gDome80`/`dome80`, `finial80`, `G80(g,Parts,rough,tekstur,{cast,clutter,mat})`, `glow80(mesh,glow,max)` (menyala malam lewat `View.nightMats`). Satu tekstur = satu Parts.
- `masjid80`, `spbu80`, `warung80` dipanggil `buildKampung` bila `LOOK.real`. Titik yang harus bebas benda: `KP_SAJADAH`, `KP_SWEEP`, `KP_SEATS`, jalur warung z 29,6, muka kios z −3,6, jalur mobil `SPBU`. Semua anak grup yang dibuat `buildKampung` masuk `View.clutter`.
- d_part2 `pabrik80(g,F,look,ACC,B,CL,RF,GW,MT)` sebelum `buildFactoryView`. Corong `SMOKE` gaya realistis didorong terpisah di `buildFactoryView`: **posisi cerobong diubah = ubah keduanya**. Dinding barat hanya dilapisi di atas ambang pintu dock.
- **Bola kecil jangan `gSph(1,…)` yang diskala** (dihaluskan menurut jari-jari 1 m, ±1.800 segitiga); pakai `SPH80()` atau `gSph(r)`. `gloss()` hanya di `HI`.

**Perubahan v79 (30 Des 2026), jalan (hanya View, sidik jari sama dengan v78)**:
- d_part1 sebelum `buildCityView`: `sweep(pts,sec,{closed,caps})` menyapu penampang `[[geser,tinggi],…]` sepanjang titik `[x,y,z]` (geser > 0 = kiri arah jalur, tulis dari kecil ke besar supaya menghadap atas/luar, `sec` boleh fungsi). `rpath(pts,r,closed)` membulatkan sudut dan mencatat `cor`; `gFillet(c)` = juring aspal di sudut; `cutPath`, `pathLen`, `kerbBW`, `gTurnArrow`. **Benda menerus di tikungan (jalan, kerb, pagar, marka) pakai `sweep`, jangan deretan kotak.** Penampang siap pakai `S_KERB/S_WALK/S_LINE/S_RAIL/S_NJ`; jalur trotoar & pagar ditulis dengan lahan di KIRI.
- `RC=3,4` (jari-jari sudut simpang), `RC2=5,5` (mulut Jl. Penghubung), `ARM(x,z,sisi)` = lengan simpang yang ada jalannya (dipakai zebra & `buildPedSignals`). Tiang lampu di `ROAD/2+2,1`; titik tunggu penyeberang (`xingPts`) berada 1,1 m di belakang kerb lurus, jadi `RC` jangan di atas ±4.
- Pelat blok = `ShapeGeometry` di y 0,08, kerb 0,115 (di bawah mulut parkiran 0,125). Sisi yang dilewati truk (`flat`: gudang & toko selatan/utara/barat, kampung utara) memakai kerb rata 0,086. Trotoar luar kota: daftar jalur `P` di blok jalan lingkar.
- `runs(P,step,syarat,peta)` memotong jalur `RAMPS` jadi titik untuk `sweep`. Tinggi permukaan jalan: 0,04 < mulut simpang arteri 0,0425 < tambalan 0,0475 < bekas roda 0,0495 < marka 0,05.
- Blok "v79" setelah rambu tol: bahu kerikil (`shoulderTex`, alphaTest), plaza tol, tambalan/tutup got (`hsh`), bekas roda (`trackTex79`, tembus pandang, hanya `HI`). Tambalan & bekas roda masuk `View.clutter`.

**Perubahan v78 (30 Des 2026), stasiun & kereta KRL (hanya View/UI, sidik jari sama dengan v77)**:
- d_part2 sebelum `buildRailView`: `twoFace(w,h,d)` (papan dua muka, tulisan tidak terbalik), `trackTex` (kerikil + bantalan, 1,4 m × 6,6 m per ulangan), `hallTex(malam)` (isi lantai tiket, ulangan 14 m), `thinBox(P)` (membungkus `P.box`: lembar < 7 cm, dan di HP semua sudut < 0,1, tanpa pembulatan), `krlParts(L,b)` → `{car(P,cab),lamps(P,depan)}`. Hidung kabin `nose(y)` linear supaya kaca & pita bidang datar. Titik tetap: `ST_DOORX`, lebar sisi 1,45–1,51, atap 4,05 dan pantograf 5,1 di atas `RAIL.top`. **Tanpa logo operator kereta.**
- `R.mid/cab/win/leaves[].im/head/tail` kini `InstPool` (pakai `.set(i,m)`), jadi ikut pemangkasan layar. `R.head`/`R.tail` = lampu kabin terdepan/belakang per rangkaian.
- Layar jadwal: `STN.pids[k].set([jalur,jam,tujuan,status])` menggambar ulang kanvas hanya saat isinya berubah; diisi `pidsTick` (tiap 0,5 dtk, dari `syncRail`) lewat `pidsRows`. Teks baru di sini wajib masuk `stationTexts()` + entri EN.
- `motoParts(B,D)` (d_part1) = motor tanpa pengendara, dipakai `buildParked(list,clutter)`, parkiran stasiun (`clutter=false`, tetap tampil di Tampilan Bersih), dan ojek.
- Plaza memakai `yardKit` (gaya realistis), jadi bangku & penghalangnya masuk `YARD` dan warga `LIFE` memakainya. Rute `stPlazaDest`, ojek (z −47,1 / −52,6), dan x −12,2 wajib bebas benda.

**Perubahan v77 (30 Des 2026), warga di taman & halaman blok kota (hanya View/UI, sidik jari sama dengan v76)**:
- d_part1 `YARD={obs,way,seat,play,court,pts,ng}` diisi `yardKit` saat halaman dibangun (koordinat dunia): `solid(x,z,hx,hz,lonjong)` = penghalang jalan kaki, `way` = setapak/paving, `seat {t,g,x,z,h,y}` (`t`: bangku, kafe, gazebo, berdiri, orangtua; `g` = kelompok duduk), `play`, `court`, `pts`. **Benda halaman baru yang tidak boleh ditembus wajib `K.solid`** (alat `yardKit` lain sudah memanggilnya sendiri). Ayunan & papan jungkat-jungkit tidak lagi di Parts statis. Pagar lapangan punya pintu di sisi selatan (x +4,55..+6,55). Kubah panjat di x −1,5.
- d_part2 blok "v77" (setelah stasiun): `LIFE={blocks,rigs,plays,courts,swg,saw,ball,shown}`. `initLife()` dipanggil di `bindEntities` (blok gudang dilewati; blok toko `nav=false`: pengunjung menetap). `lfDens(k,h)` = keramaian per jam & cuaca (`anak`, `dewasa`, `kafe`, `olahraga`); tiap orang punya ambang `u`. `lfNav(B)` petak 0,75 m (0 terhalang, 2 setapak, 3 trotoar, 6 lain), `lfPath` A* + pelurusan, `lfExit` titik trotoar. Mesin: `lfSlot` (out/come/in/go), `lfStroll`, `lfKid` per permainan, `lfGame` (basket & futsal satu mesin: giring, oper, bidik, terbang, jatuh, lepas). `lfSettle` menyamakan keadaan saat blok baru terlihat atau jam melompat.
- Figur: `LF_CAP()` 84/26/14 (`LIFE_RIGS()` ikut `peoplePools`), dipinjamkan ke orang terdekat dengan `cam.target`. `a.ex` = posisi persis tanpa penghalusan, `a.rx` = kemiringan badan, `a.ov` = pose tambahan di `lfOver` (setelah `animPerson`), `a.gy` = tinggi bayangan bulat. Anak = `rig.g.scale` 0,6–0,76 + kepala 1,24.
- e_ui: `lifeShots()` di `cineCandidates`, `lifeTexts()` di uji bahasa, `__L.LIFE/YARD/lfPath/syncLife` (?debug). Uji cepat: panggil `__L.syncLife(1/30)` berulang.

**Perubahan v76 (30 Des 2026), halaman blok kota (hanya View, sidik jari sama dengan v75)**:
- d_part1 sebelum `buildCityView`: `yardKit(P,T,BB,WT,ox,oz)` = alat halaman (`rect(x0,z0,x1,z1,atas,warna,tebal)`, `lawn`, `path`, `curve`, `stalls`, `mouth`, `kerb`, `park`, `court`, `playground`, `pool`, `fountain`, `gazebo`, `cafe`, `flowers`, `hedge`, `post`, …). Tinggi permukaan: pelat 0,08 < aspal 0,125 < marka 0,137 < paving 0,15 < rumput 0,16 < setapak 0,175. **Permukaan baru ikuti urutan ini supaya tidak berkedip.** Tidak memanggil `R()`.
- `PARKED` + `buildParked()` (startup, sebelum `bindEntities`): mobil & motor parkir lewat `InstPool` per jenis, masuk `View.clutter`. Halaman baru cukup memanggil `K.park` sebelum itu.
- `buildCityView`: `blockYard(gx,gz,cx,cz,kind,bl)` (u,v = relatif pusat blok; kind 0 kantor, 1 apartemen, 2 taman, 3 depo), `parkMirror`, `KEEP` (area bebas pohon acak; `tree()` tetap mengambil `R()` sama banyak). Mulut jalan hanya di u −33/0/33 supaya tidak menabrak pohon & lampu trotoar. Blok stasiun (0,−1): parkir di utara, plaza KRL z > −61 dibiarkan.
- d_part2 `storeYard` (toko; jalur truk z > fz+8 wajib kosong), taman belakang gudang di `buildSiteView` (`GRASS`). `View.lampPts` elemen ke-5 = tinggi lembar cahaya (bawaan 0,12).

**Perubahan v75 (30 Des 2026), forklift, gedung, pohon (hanya View, sidik jari sama dengan v74)**:
- d_part1 daun: `LEAFY` (gaya realistis & bukan Mode Ringan), `LEAF_TEX()` atlas 2 × 2 (`LEAF_CELL` broad/fine/frond/blade), `gLeafBall(cell,n)`, `gLeafCone(n)`, `gFrond(cell)`, `gCore(d)` (inti gumpal berindeks), `gTrunk`. Geometri daun bertanda `userData.leaf`. `leafInto(P)` = pemancar untuk `treeEmit` yang mengarahkan daun ke `P.leaf`; `Parts.build` merakitnya jadi **anak mesh** (tidak ikut `P.geometry()`). InstancedMesh pinggiran memakai `leafMat(true)`. Normal dipaksa menghadap keluar di shader. **Jangan pakai `alphaToCoverage`** (alpha bocor ke kanvas, muncul bintik putih malam hari). Angin: `LEAF_U.uT/uWd`, diisi `updateClouds`.
- Gedung kota: `cityBldg(P,W,G,x,z,w,h,d,type)` tipe `apt/sirip/kisi/kaca`, `cityLawn`, `turbine`, `gBldg` (UV per sisi, 4 sel per ulangan), `WIN4()`/`PANE4()` = `{map,glow}`. Ragam dari `hsh`, bukan `R()`; `roofStuff` tetap dipanggil ke Parts buangan supaya urutan `R()` sama. Rumah desa: `houseBody`, `houseRoof`, `HOUSE4()`, `TILE_TEX()`, teras (`porch`, `awn`).
- Forklift: `forkParts` memakai `gBody` (kunci `fk…`, `jk…`, `dv…`), `forkCarriage(A,tall)` untuk garpu & sandaran. Batas luar, posisi tiang (z 0,7), lampu putar, dan `stage` reach truck tidak berubah. `FORK_LOOK.reach` bertanda `reach:true`.
- **`Parts.build` memakai material bersama (`vcMat`). Sebelum mengubah `transparent`/`opacity`/`emissive`, `clone()` dulu.**
- d_part2: detail gudang (blok "v75" di `buildSiteView`, masuk `SHT`/`SHG` jadi ikut cangkang), detail toko & mal di `buildStoreView`.

**Perubahan v74 (29 Des 2026), kota bawaan di laptop + panel lipat + gambar hanya yang terlihat (hanya View/UI, sidik jari sama dengan v73)**:
- `InstPool` (d_part1): data asli di `src`/`srcC`/`sph`, buffer GPU diisi `cull()` tiap `renderFrame` lewat `poolCull(_frus)`. **Jangan menulis `pool.mesh.setMatrixAt`/`mesh.count`/`mesh.instanceMatrix` langsung; pakai `set`/`color`/`release`.** `flush()` kosong (sisa kompatibilitas). Posisi instance di buffer tidak sama dengan nomor slot.
- `tileInit()` (startup, setelah `initWeatherFX`) mendaftarkan mesh `Parts` ≥ 1.500 segitiga & radius ≥ 30 m ke `TILE_M`; `meshCull` menyusun ulang index per petak 40 m (`TILE_P`), urutan bagian dipertahankan. Mesh ini wajib diam (kotak petak dihitung sekali dalam koordinat dunia). Mesh `Parts` lebar yang dibuat setelah startup tidak ikut.
- `shadowReach()` = panjang bayangan per meter tinggi, dipakai supaya benda di luar layar yang bayangannya masuk layar tetap digambar.
- **Semua render adegan wajib lewat `renderFrame()`** (memanggil pemangkasan). `renderer.render` langsung memakai hasil pemangkasan frame sebelumnya.
- e_ui: `FOLD={track,detail}`, `setFold(k,on,quiet)`, kelas body `fold-track`/`fold-detail`, `localStorage['lumbung.lipat.*']`. Tampilan Bersih: kunci baru `lumbung.bersih`, hanya disimpan saat pengguna memilih (`lumbung.clean` lama hanya dihormati bila `'0'`); bawaan = `LOWPOWER`. `HOME_ZOOM` desktop 0,96 (1,5 di Tampilan Bersih).
- Uji visual: `__L.TILE_M`, `__L.renderFrame`.

**Perubahan v73 (28 Des 2026), Three.js r188 (hanya View, sidik jari sama dengan v72)**. Catatan lama yang menyebut r128, `encoding`, `updateRange`, atau `WebGLMultisampleRenderTarget` sudah tidak berlaku:
- `assets/three-r188.min.js` = IIFE global `THREE` berisi **hanya nama `THREE.*` yang dipakai di src/**. Memakai kelas/konstanta baru → `npm run build` berhenti dengan pesan; jalankan ulang `alat/rakit-three.mjs` (petunjuk di file itu, butuh `three` + `esbuild` sementara). Naik versi = ganti nama file di shell.html juga.
- `THREE.ColorManagement.enabled=false`: warna tetap wajib diubah sendiri lewat `C()`/`convertSRGBToLinear()`. Tekstur warna: `colorSpace=THREE.SRGBColorSpace`.
- Intensitas lampu dikali `LPI` (π) saat dipasang; angka di `DAYKEYS*` tetap memakai skala lama.
- **`InstancedMesh` baru wajib `frustumCulled=false`** (sejak r15x bawaannya true dengan bola batas yang tidak ikut instance bergerak).
- Bloom: `renderFrame` menggambar ke layar, `copyFramebufferToTexture` → bright/blur → `mix` ditumpuk dengan blending screen (`CustomBlending`). `BLOOM.rt` = `FramebufferTexture`.
- `renderer.info.render` kini ikut menghitung pass bayangan, jadi angka draw call/segitiga tidak bisa dibandingkan langsung dengan catatan ≤ v72.
- Lembar cahaya di atas tanah wajib di atas tinggi trotoar + `polygonOffset` (`POOLS_L` y 0,12).
- Uji browser tanpa internet: `TANPA_INTERNET=1` (pengganti `THREE_LOKAL`).

**Perubahan v72 (28 Des 2026), model kendaraan & orang + pemangkasan petak (hanya View/UI, sidik jari sama dengan v71)**:
- d_part1 (setelah `gRim`): `smoothGeo(t,deg)` (segitiga lepas → indeks + normal halus), `loftX`, `gBody(key,pts,hw,bev)` (profil samping `[z,y]` ditarik selebar ±`hw(y)`), `gSide(key,pts,hw,s)` (lembar di sisi badan; bila sisi badan menekuk, pecah jadi beberapa lembar di titik tekuknya), `gRings(key,rings,n)` (tabung lonjong `[y,rx,rz,cz]`), `archLine` (lengkung roda), `lin`, `HI` (= bukan LOWP/Mode Ringan). **`key` = kunci cache: geometri dengan ukuran berbeda wajib beda key.** `gR` hanya mendukung `forceS` 3 atau 5.
- Model: `modelCar('sedan'|'mpv',B,D)`, `modelAngkot`, `modelPickup`, `modelMoto` (B = bagian berwarna, D = detail), dipakai `carPools`, `cityVehPools`, dan `addCar`. `vR`/`vS` = kotak/bola sederhana di HP. Titik pasang truk (pintu kabin, tangga, lampu, pintu belakang z −3,2) dan sendi orang tidak berubah.
- d_part2: `CAR_LAMPS_V` (lampu rem) dan `VL_POS` (cahaya) per jenis kendaraan; jenis baru wajib diisi di keduanya.
- `tiledMesh(geo,mat,items)` + `tileCull(frustum)` (dipanggil `renderFrame`): instance statis per petak 60 m, hanya petak yang terlihat disalin ke buffer. Dipakai rumah & pohon desa. Jangan `setMatrixAt` langsung ke mesh ini.
- e_ui: `setHTML(el,h)` untuk `#detail`, `#track`, `#opsList`; `paused()` menahan 1,2 dtk setelah gulir.
- Sudah dicoba dan dibuang: `matrixAutoUpdate=false` untuk objek statis (1.226 dari 6.374 objek, waktu matriks tetap ±0,5 ms per lintasan).

**Perubahan v71 (22 Des 2026), perapian tampilan (hanya View/UI, sidik jari sama dengan v70)**:
- d_part2: `groundDecals` hanya jejak pendek & noda kecil di kotak bay. `GFX_COLOR` menambah `slab` (sambungan pelat 5 m + rona per pelat, hanya untuk warna netral terang di y<0,9 m, jadi aspal & rumput tidak kena). `GFX_U.uEnvK` mengalikan `envMapIntensity` lewat `#define` di `cloudShader` (1 siang → 0,3 malam, gaya realistis). `DAYKEYS_R` dikalibrasi ulang.
- `View.lampPts` elemen ke-4 = 1 untuk lampu milik gudang; `initWeatherFX` mengurutkannya di depan (`View.nSiteLamp`) dan Tampilan Bersih hanya menggambar bagian itu. **Lampu baru yang tiangnya tetap terlihat di Tampilan Bersih harus diberi penanda 1.**
- e_ui: `tempNow(w,h)` (suhu teks menurut jam), `activityRows(s,n)` (`.actv`), `readUiBox`/`underUi` (label peta disembunyikan di balik kartu). `#moreBtn` membuka tombol `[data-x]` di `.mapctl` pada ≤820 px; tombol baru yang jarang dipakai cukup diberi `data-x`.

**Perubahan v70 (3 Des 2026), truk kosong datang ke pabrik + putar ulang pabrik (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- c_sim blok "v70" (setelah `factoryStart`): `KAW_LN=1,6` (setengah jarak lajur), `KAW_IN=LINK.z−1,6` (lajur timur/masuk Jl. Kawasan Industri), `KAW_OUT=LINK.z+1,6` (lajur barat/keluar), `LINK_IN=LINK.x+1,6` (Jl. Penghubung lajur selatan), `LINK_OUT=LINK.x−1,6`, `KAW_HOLD` (pusat truk di garis henti pos jaga gerbang barat, x0+0,4), `KW_CHECK=3,5` dtk, `FAC_R=7,8` (jari-jari mundur), `FAC_IN_MAX=2`, `FAC_GO=['go','drive','prep','rev']`, `facIncoming()`, `facHidden(t,idx)` (palet bak disembunyikan selama truk pabrik `inbound/toll_in/factory` dan `idx ≥ facN`; dipakai d_part2), `facInPath(site,F,d)` (`gateHead` → Jl. Lingkar Utara → belok kiri ke `LINK_IN` → `KAW_IN` → lajur halaman `exitX+1,6` sampai `d.z+FAC_R`), `facRevPath(site,d)` (seperempat lingkaran pusat `(d.x−1,2, d.z+FAC_R)` + lurus 1,2 m, dipakai dengan `rev=true`).
- Alur: `dispatch` memilih pabrik hanya bila `facIncoming()<FAC_IN_MAX`; `factoryStart` kini HANYA memesan dock (`t.fac/facId`, `fp='go'`), truk tetap `inbound` dari tol dengan bak kosong. `toll_in` selesai + `t.fac` → `state='factory'`, `fp='drive'`, `t.kwS` (s jalur di `KAW_HOLD`). `drive`: berhenti di garis henti (`t.kwWait`, `t.kwT`), setelah `KW_CHECK` dtk ambil giliran `F.arriving` bila `!facLeaving(t)`; jalan tanpa giliran dibatasi sampai `kwS`. Ujung jalur → `prep` (pintu belakang dibuka tanpa sopir turun) → `rev` → `arrive` (giliran dilepas, posisi dikunci ke dock) → `load` (setelah 2 dtk) → `seal` → `ready` seperti v69. **`facLeaving(t)` sekarang memeriksa `F.leaving` dan `F.arriving`**: satu giliran untuk seluruh kawasan (masuk sampai merapat, keluar sampai x < 640). `factoryRelease` ikut melepas `arriving`. `createFactory` menambah `arriving:null`.
- Truk keluar (`factoryRoutePath`) memakai lajur kiri: `exitX−1,6` → `KAW_OUT` → `LINK_OUT` → `HWY.zW`. Tikungan Jl. Penghubung/Jl. Kawasan sepusat (pusat ±(287,6; −145,6)), jadi lajur masuk & keluar tidak berpotongan. `WB.z=LINK.z+1,6` (pelat di lajur keluar).
- `t.stuck` tidak naik saat `kwWait`/`prep`/`arrive`; teleport 300 dtk & pemeriksa `stuck` mencakup `factory` fase `drive/rev`. Pemeriksa `pabrik` + masuk kawasan tanpa giliran, >1 giliran aktif, menunggu di gerbang > 4 mnt.
- d_part1: `strip` pelebaran sudut mulut simpang (2,4 m di kiri-kanan `LINK.x±LW`), potongan trotoar `LINK.x±5,8`. d_part2 `buildFactoryView`: helper `arrow(x,z,ry)` (panah lantai), garis henti pos jaga hanya lajur `KAW_IN`, garis henti halaman hanya lajur keluar, `AZ1=z1+8`, layar timbang & tiangnya di sisi selatan (`wz+2,7`), palang 5 ruas. `syncFactory`: pintu dock terbuka hanya `fp` `arrive/load`.
- e_ui: `truckStatus` (`inbound` → 'Menuju pabrik', `factory` fase drive/prep/rev), `facPre(t)`, `truckEta` termasuk sisa jalan ke pabrik, panel truk "PBK · dock · x/n palet", rute truk pra-dock (`facInPath`+`facRevPath`, cincin di dock pabrik), shot sinematik `pabrik-in-NN` & `poskawasan`, `roadInfo` jalan kawasan "dua arah".
- Perbaikan umum (terungkap urutan acak baru): `stepTraffic` menghitung `tbk` (jarak ke truk `hwTruckBlock` / mobil ramp `rampBlock` di lajur `hw`, atau truk di lajur `sp`); mobil dengan `tbk` lebih pendek dari jarak ke `pIn` persimpangan melepas klaim & keluar antrean (dulu hanya untuk node `ex`; seed `30 12 malam` macet di H3 saat kuning berkedip). `lookAheadTruck` zona SPBU: mobil lajur `sp` yang melaju (v > 0,5) ditambah lingkaran sejauh `min(7, 1,2v+1,5)` m di depan badan, jadi truk keluar Segar Mart tidak memotong tepat di depan mobil (seed `20 13 pagi`).
- Putar ulang: `TS=24` (truk + `facN, fp, facId, fac, wbDone, kwWait, kwT`), `REC.E.FA` (pabrik: `pr.fg`, `pr.state`) & `REC.E.K` (forklift pabrik `FKS=6`: x, z, h, lift, carry, ph); `rpBackup` menyimpan semuanya. i18n blok "v70".

**Perubahan v69 (3 Des 2026), proses pabrik (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- b_layout `FACTORIES`: `line`, `rate` (palet/jam: 40/24/32), `fgCap` (32/24/28), `forks` (2/1/1), `stop` ([jam mulai, jam selesai, alasan]).
- c_sim blok "v69" (setelah `factoryStep`): `FAC_SHIFT=[6,14,22]`, `FAC_CHG=0,12` jam, `FAC_SEAL=8` dtk, `FAC_V=1,6`, `WB={x:622,z:LINK.z,stop:5,5}`. `facInit(F)` → hidden `F.pr={fg,acc,made,loaded,trucks,lt[],state,why,rate,rng,forks[]}` (RNG pabrik sendiri `rng(SEED^strHash(id+'#proses'))`, bukan RAND). `facLine(F,h)` → `run/shift/stop/full`. `factoryTick(dt)` dipanggil di awal `simStore` untuk toko pertama (`stores()[0]`), jadi ikut semua jalur (aplikasi, pemanasan, selftest, harness, `ff`). Forklift pabrik (koordinat dunia, bukan Store): fase `in → fetch (3,2–6 dtk, FG−1) → out (pintu x0−0,9 → titik taruh `facSpot(t,k)`) → drop (1,6 dtk, `t.facN++`) → back`. Satu forklift melayani dock-nya sendiri (dock dibagi rata). `factoryStep`: `t.fp` `arrive → load (facW, facHold bila FG habis) → seal` (hanya setelah tidak ada forklift di lajur dock itu; pintu ditutup) `→ ready` → mutex keluar → `approach` + `t.wbS` (s jalur di x ≤ WB.x). `wbBlock(t,dt)` di `moveStep` truk `approach` belum `gated`: berhenti 5,5 dtk, `t.wbDone`. `factorySummary(F)` (ikut `SCHEMA.factories.production`). Pemeriksa ke-32 `pabrik`.
- d_part2: andon (`ANDON` per status), forklift `makeForklift('general')` + palet bawaan (`makePallet`, `updatePallet` manual), `initFactoryCrew()` (dipanggil di `bindEntities` setelah `initForkBreak`; checker per pabrik + operator timbang, pool orang +6), Pos Timbang (pelat, pos, layar `WBV.redraw`, palang `WBV.arm`), palet di bak disembunyikan bila `index ≥ t.facN` selama `factory`, asap tipis saat lini tidak `run`/`full` (`SMOKE.src[].fid`). `worldPos` `kind:'wpos'`.
- e_ui: `truckStatus` per fase (`Dimuat di pabrik x/n`, `Menunggu produksi`, `Segel & surat jalan`, `Timbang keluar`), `truckEta` dari sisa palet, panel pabrik (status lini, produksi, FG, waktu muat, alur proses `.fsteps`, dock, forklift, jadwal henti), shot sinematik `muat<PBK>` dan `timbang`. i18n blok "v69".

**Perubahan v68 (3 Des 2026), Kawasan Industri Citeureup (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- b_layout: `FACTORIES` (3 config: PBK-01 umum, PBK-02 semen `items:['Semen 50 kg','Helm Proyek']`, PBK-03 pangan `items:[Air Mineral 24-pak, Botol Air 600ml, Kacang Polong Beku 10 kg, Beras 50 kg]`; geometri sama: dock `x0−6,4`, lajur keluar `x0−17`, `look`, `acc`), `FACTORY_CONFIG=FACTORIES[0]` (alias lama), `KAWASAN={name,x0:PBK-01.exitX−6,x1:x1 terakhir+14}`. `createFactory()` membuat semua; dock punya `fid`, record punya hidden `cfg`.
- c_sim: `factoryOf(id)` (tanpa id = PBK-01), `facItems(F,site)`, `factoryChoices(site)` (dock kosong + memproduksi barang gudang itu), `facDock(t)` → `{F,d}` dari `t.facId` + `t.fac` (**kode dock P1.. hanya unik per pabrik**), `facLeaving(t)` (mutex keluar GLOBAL untuk seluruh kawasan), `factoryLeft(site,t)` (dock dilepas `t.s>14`, mutex dilepas saat x dunia < 640). `factoryStart` menimpa `item/col` muatan dengan produk pabrik (barang `sack` → `packing:'sack'`, 10 karung). Dispatch: `C=factoryChoices`, RAND < 0,6, lalu RAND memilih pabrik. `goAway` mengosongkan `facId`.
- Perbaikan v65: `rampBlock` kini dipakai lajur `HWW` juga (dulu hanya `HWL`), dan pita lateral untuk mobil ramp masuk (k1/k3) 3,1 m (dulu 1,0), supaya mobil lajur tol mengalah ke mobil yang sedang menyeberang lajur truk saat bergabung (temuan `13 7 pagi`).
- d_part1: jalan penghubung diteruskan sebagai Jl. Kawasan Industri sampai `KAWASAN.x1` (palang buntu), papan nama kawasan di gerbang barat, `outskirtsBlocked` sampai `KAWASAN.x1+8`.
- d_part2: `buildFactoryView()` mengulang semua pabrik (`View.factories[]`, halaman beton mulai `LINK.z+3,4`, pagar kawasan di utara jalan, bentuk per `look`), `syncFactory` untuk semua dock. Asap: `SMOKE={src,bands[4],t,op}`, `smokeTex`, `smokeInit()`, `smokeSync(dt)` (dipanggil dari `syncFactory`; 4 `Sprites` per pita umur karena opasitas per instance tidak bisa; warna × (1−0,7·malam), hujan menurunkan & menipiskan, `windKmh` memanjangkan hanyutan; LOWP 60% gumpalan). **Corong asap baru: dorong ke `SMOKE.src` sebelum `smokeInit()`.**
- e_ui: rute truk pabrik memakai `facDock`, `roadInfo` cabang Jl. Kawasan Industri, panel pabrik (Produk, Kawasan, rute keluar), shot sinematik `pabrik-02`/`pabrik-out-03` dst. + `asap`, `__L.SMOKE`. Harness Node mencetak `pabrik[]` per pabrik. i18n blok "v68".

**Perubahan v67 (2 Des 2026), bloom lampu malam (hanya tampilan, sidik jari sama dengan v66)**: e_ui blok "v67" sebelum "performa adaptif". `BLOOM={pref,perfOff,k,rt,A,B,C,D,M,q,sc,cam}`, `bloomWant()` (`?bloom=0|1` > `localStorage['lumbung.bloom']` `'1'`/`'0'` > otomatis `!LOWP && !perfOff`), `bloomInit()` (rt = `WebGLMultisampleRenderTarget` 4× di WebGL2, `texture.encoding=sRGB` supaya keluaran sama persis dengan layar; A/B ½, C/D ¼ resolusi; ShaderMaterial `bright` (th 0,76, 4 tap), `blur` (gauss 9 tap linear), `mix` (screen)), `bloomTick(dt)` (kekuatan `k` mengikuti `(ENV.cur.n−0,22)/0,5`, 0 saat `SIM_PAUSED`), `renderFrame()` (k ≤ 0,004 → render langsung). **Semua render adegan ke layar wajib lewat `renderFrame()`**, bukan `renderer.render(scene,camera)` (frame loop & `takePhoto` sudah). `perfTick`: rata-rata > 26 ms saat bloom aktif & pref auto → `BLOOM.perfOff=true` dulu. Menu Waktu & cuaca baris `[data-bloom]` (tanpa muat ulang). Catatan uji: `renderer.info.render.calls` saat bloom aktif hanya menghitung pass terakhir. `?debug` → `__L.BLOOM`, `__L.renderFrame`.

**Perubahan v66 (2 Des 2026), ragam & penempatan pohon (hanya tampilan, sidik jari sama dengan v65.2)**: d_part1 (pengganti badan `realTree` lama): `TG` (geometri satuan: `trunk` silinder meruncing alas di y 0, `pole` tiang bambu, `leaf` kotak berporos di pangkal ke +z, `cone`, `lump` = `gIco(1)` atau `gIco(0)`), `TREE_R` (jari-jari tajuk per jenis pada skala 1), `tShade`, `treeEmit(E,x,z,s,sp,hs,q)` dengan jenis `mg tb kt kl ps bb cm fb pd` dan pemancar `E(geo,warna,x,y,z,ry,rx,sx,sy,sz)` (Euler YXZ, rx positif = ujung +z turun), `TREE_MIX`/`treePick`. `realTree(P,x,z,s,kind,ox,oz)`: `kind` 0 = campuran berdaun lebar menurut hash, 1 = kelapa, atau kode jenis langsung; tidak memanggil RNG. `buildOutskirts`: kandidat `[x,z,s·1,35,sp,pri]` (pekarangan rumah pri 2–2,2, pematang/kebun 1,2–1,6, acak 1), lalu disaring urut prioritas terhadap `outskirtsBlocked`, tapak rumah diputar + tajuk (grid 8 m), dan pohon lain (jarak < 0,62·(r1+r2)). Render: satu `InstancedMesh` per geometri (`GRP`), lumpur `gIco(0)`. Jl. Lingkar Utara: jenis per ruas `floor(x/150)`. **Pohon baru: pakai `realTree`/`treeEmit`, jangan gumpal manual; pohon di dekat bangunan wajib dicek terhadap tapak + jari-jari tajuk.**

**Perubahan v65.2 (2 Des 2026), jalan sampai tepi dunia (hanya tampilan, sidik jari sama dengan v65.1)**: d_part1 blok jalan lingkar: `WE=1200` (tanah `PlaneGeometry(2400)`), strip `CAR_H`/`CAR_V` + marka ke ±`WE` (dulu ±660), kecuali `CAR_H` z −114 arah timur yang berakhir di `FACTORY_CONFIG.exitX−11` (halaman pabrik mulai `exitX−6`) dengan palang jalan buntu. Aspal arteri, garis kuning ganda, dan garis tepi Jl. Lingkar Utara mulai dari −`WE` (dulu −294,5; trotoar & lampu tetap mulai di `XW`). Badan tol `x1=WE` (dulu 660, lajur mobil sampai 700). Jalan lokal utara v57/v65 ke −1200. `outskirtsBlocked`: pita ±15 m sekitar `ZHW` tanpa batas x. **Jalan baru yang keluar dari kota wajib sampai tepi dunia, atau diberi ujung yang jelas (palang/bundaran).**

**Perubahan v65.1 (2 Des 2026), perbaikan tampilan simpang susun (simulasi berubah karena `RAMPW.zI`, `tests/sidik-jari.json` dicatat ulang)**: `RAMPW.zI` ZHW+13,5 → ZHW+14,35 (as ke as dengan lajur perlambatan 4,6 m). d_part1 blok v65: ramp satu lajur (lantai 3,3, pelat 3,6, tembok di ±1,65, timbunan 3,4, kepala tiang 3,6, marka ±1,35, pita darat 4,0), tembok pembatas hanya bila y > 0,12, lantai jembatan & ruas darat di luar badan tol (`z>ZHW+TH+0,5`) pakai aspal `RM` (`PA`), `strip` jalan lokal diteruskan 7,5 m melewati titik y=0 (dulu celah ±3 m sebelum lantai jembatan terangkat), pagar selatan di `zI+2,15`. Blok v57: pita lengkung di luar badan tol (`z<ZHW−TH−0,5`) pakai aspal `PA`, menyambung dengan `strip` jalan lokal. **Dua ramp sejajar tidak boleh berjarak as ke as kurang dari lebar pelat + 0,8 m.**

**Perubahan v65 (2 Des 2026), Simpang Susun Citeureup arah Bogor (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- c_sim `RAMPW={zO:ZHW+9,75 (lajur perlambatan selatan), zI:ZHW+13,5 (lajur percepatan), R:24, H:6 (tinggi jembatan), xD:650 (titik pisah), xG:586, xU:506 (ujung lantai 6 m), xN2:482 (jalan lokal keluar), xN3:610 (jalan lokal masuk), zB:−275 (gardu), zN:−440, xM0:496/xM1:466 (lajur percepatan → laneShift ke HWW), climb:80}`. `HWW` = indeks lajur mobil tol arah barat. `RAMPS[2]` (k2, keluar, `dir:−1, lane:HWW, exit`) dan `RAMPS[3]` (k3, masuk) dibangun di `initRamps` setelah k0/k1; `r.el` = simpul `[s,y]`, `rampY(r,s)` → `[y,dy]` (smoothstep). `r.band` = pita z ruas bersama, `RAMP_SIDE(k)` = sisi tol (k<2 utara).
- Mobil: `c.y`, `c.pitch` (dipasang `stepRamps`, direset di ujung ramp). **`carCircW` mengembalikan [] bila y > 2,2** (mobil di jembatan tidak menghalangi lalu lintas di bawah); pemeriksa `carCar` melewati pasangan |Δy| > 2,2 dan `truckCar` melewati mobil y > 2,2. Di lajur `HWW` mobil mengundi `c.xr` sekali (30%) di x `xD+10..xD+50`, menyimpang di `xD` bila `rampDivertOk(c,HWT,2)`. `rampSweep`/`rampDivertOk`/`rampMergeOk`/`rampBlock` menerima indeks ramp dan memfilter per arah (`L.dir`, `RAMP_SIDE`). 3 mobil `CAR-CW-*` (`rng(6565)`, `rw:true` = muncul ulang di k3).
- d_part1 blok "v65" (setelah blok v57): ruas darat selatan (`PV`, RMT), lantai jembatan (`DT`) + pelat & tembok pembatas (`DK`, `addR` dengan pitch), timbunan berdinding bila y < 2,6, tiang tiap ±13 m kecuali di badan tol/`LINK.z`/ramp darat lain, marka tepi, pagar selatan di `zI+2,6`, jalan lokal x 482/610 (`strip` ke z −660, lampu satu sisi), gardu satu lajur + palang (`View.barriers` `ax:'z'`), rambu. Sisi selatan: guardrail tol & pohon dilewati di x `xM1−6..xD+6`, garis tepi putus-putus di mulut ramp, loop pita v57 dibatasi `RAMPS.slice(0,2)`. `outskirtsBlocked` menambah area selatan dan dua jalan lokal.
- d_part2: matriks mobil `Euler(pitch,heading,0,'YXZ')`, y `0,04+c.y`; `veh(...,oy)` menaikkan lampu & sorot. e_ui: rekaman putar ulang mobil `KS=10` (+y, pitch), `roadInfo` cabang v65 (gardu, Jl. Raya Citeureup, ramp), langkah `jalan` `runLangTest` menambah titik v65, `?debug` → `__L.roadInfo`, `__L.RAMPS`. i18n blok "v65".
- c_sim `stepSpbu`: proksi `SPBU.prox` mobil yang melaju (v > 0,3) ditambah lingkaran r 0,95 sepanjang `c.sp.P` sejauh `min(7, 1,2v+1,5)` m di depan badan, supaya orang tidak melangkah ke jalur mobil yang mendekat (temuan `20 42 cycle`, petugas SPBU vs mobil fase `out`). Lingkaran dipasang setelah `pr.cw=spCirc(...)` di akhir langkah mobil, bukan saat proksi dibuat (nilai awal ditimpa).
- **Aturan tetap: tidak ada akses sebidang ke ruas tol.** Ramp baru menyeberangi tol lewat jembatan, bukan memotongnya.

**Perubahan v64 (1 Des 2026), pintasan keyboard lengkap (hanya UI, sidik jari tidak berubah)**: e_ui blok "v64" setelah penangan keydown tur. `?` (di penangan capture tur) → `openKeys()`/`closeKeys()` panel `#keys` (dibuat sekali di body, isi dari `KEY_GROUPS`, `<kbd>` di `[data-noi18n]`). Penangan capture kedua memblok semua tombol kecuali `?` selama panel terbuka (Esc tutup, Tab berputar). Penangan utama: `1`–`9` → `switchSite`, `0` → `#home`, `+`/`=`/`-`/`_` → `zoomTo`, panah → `keyPan` (hanya bila fokus di body/kanvas), `c` saat sinematik → `stopCine`, `u`/`x` → `lpRun`, huruf lain lewat `KEY_BTN` → `.click()` tombolnya (lewati bila `disabled` atau `!offsetParent`). Dilewati saat Ctrl/Meta/Alt, input fokus, `TOUR.on`, `RP.on`, `PHOTO.on`, `SIM_PAUSED`. **Pintasan baru: tambahkan ke `KEY_BTN` + `KEY_GROUPS` + entri EN, dan jangan pakai huruf yang sudah dipakai (`/ ? m p` juga dipakai penangan lama).** `runLangTest` membuka panel pintasan.

**Perubahan v63 (1 Des 2026), laporan per gudang PDF & Excel (hanya membaca Store, sidik jari 22 skenario regresi sama dengan v62.1)**:
- build.mjs: `e_report.js` dirakit di antara `d_part2.js` dan `e_ui.js` (e_ui menutup `<script>`, jadi file baru harus sebelum e_ui).
- `src/e_report.js`: `LP_C` (palet warna laporan), `lpData(s)` → `{name,type,address,shift,kpis[8],box1..3,dock,hours[24]{h,est,cur,avg,v[]},bays,trucks,inv,forks,alerts,events,seed}`. Memakai fungsi e_ui (`siteNumbers`, `truckStatus`, `forkStatus`, `dockStatus`) yang baru ada setelah startup, jadi hanya dipanggil saat klik/uji.
- PDF: `lpWin` (teks → byte WinAnsi, `→`/`≥` diganti ASCII), `lpWid`/`lpCut`/`lpWrap` (lebar Helvetica dari `LP_HW`/`LP_HB`), `lpPdf(D)` (kepala biru + logo `lpLogoJpeg`, `sec(title,note,min)` mencegah judul yatim, `table()` dengan kolom `pill`/`prog`/`bar`/`dot`, kaki "Halaman X dari N" ditulis setelah tata letak). Koordinat dari atas (`Y=v=>H-v`).
- XLSX: `lpZip` (store, CRC32), `lpStyles().st({font,fill,border,num,h,v,wrap,ind,shrink})` → indeks xf (cache JSON), `lpSheet` (set/fill/merge/ht/freeze/filter/cf/titles, urutan elemen worksheet sesuai skema), `lpXlsx(D)` 7 lembar. Rumus diberi nilai cache + `fullCalcOnLoad`.
- e_ui: `lpBlock(s)` di panel gudang setelah grid statistik, klik `[data-rpt]` → `lpDownload` + toast, `?ujilaporan` → `runReportTest`, `runLangTest` membuat laporan semua gudang, `__L.lpBuild/lpData/runReportTest`. CSS `.rptbtns`. i18n blok "v63".
- **Teks laporan baru wajib lewat `T()` dan punya entri EN**; jangan meng-`T()` ulang string yang sudah diterjemahkan (catatan bagian & sel memanggil `T()` sendiri).

**Perubahan v62.1 (1 Des 2026), pallet jack cross-dock (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**: `xdGo` (c_sim) syarat keluar parkir `clear` kini memeriksa jack lain di lorong utara pada x `hx−3,6..hx+7` (dulu `hx−1,6`). Jack berputar di tempat (`rot` ke −π/2) di mulut parkir, dan aksi `rot` tidak memeriksa tabrakan, jadi ruang putarnya harus dijamin oleh syarat ini. Jangkauan jack dari pusat = 1,2 + 0,45 = 1,65 m (`JACK_CIRC`).

**Perubahan v62 (1 Des 2026), kendaraan mampir SPBU (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- c_sim blok "v62" (sebelum `simCity`, setelah `KAMPUNG`): `SPBU` (koordinat dunia) `{zr:38, xIn:192,5, xOut:161,5, zE:50,5 (koridor masuk), zP:61 (posisi pompa), zS:70,5 (koridor keluar), zW:47,8 (titik tunggu keluar), xJ:250, pumps[5] (x = pulau ±1,95, kecuali sisi barat pulau pertama), go:Set (mobil yang berencana belok), cars:Set (di dalam SPBU), exitBy (token jalur keluar), prox (proksi untuk warga), jid, li, lo, n9, served, liters}`. `initSpbu()` (akhir `initTraffic`): lajur `sp:'in'` (c 40,2, dir −1, x 262 → 196,5) dan `sp:'out'` (c 35,8, dir +1, x 166 → 262) DITAMBAH SETELAH `initTurns`, jadi persimpangan lain tidak mendapat opsi belok ke lajur ini; juncs/stops dibatasi ke rentang lajur; opsi khusus: lajur x=250 arah utara (`n9`) `L→li`, lajur `lo` `L→n9`. `initCityWalkers` mengabaikan lajur `sp` saat memilih persimpangan penyeberang.
- `carPlan` di persimpangan `jid`: lajur `lo` selalu L; lajur `n9` L bila `r` 0,035..0,255 dan `go+cars < pumps` (masuk `go`); pembatalan belok v56 tidak berlaku di lajur `sp` dan menghapus `go`. `stepTraffic`: lajur `sp` memakai `hwTruckBlock(L,c,SPT)` (truk dekat z 38) + `spBlock`, presence selalu 1, ujung lajur `in` → `spEnter` (pilih pompa kosong dengan RAND, `c.lane=-1`, hidden `c.sp={ph,pump,s,t,P,walk,w}`). `stepRamps` melewati `c.sp`. `stepSpbu(dt,cars)` (setelah `stepRamps`): fase `in` (jalur `spPath`: belok ke koridor masuk, barat, belok ke lajur pompa) → `fuel` (motor 10–20 dtk, mobil 18–40 dtk, `served`/`liters`) → `out` (ambil token `exitBy`, pompa dilepas, selatan → barat di z 70,5 → utara di x 161,5) → `gate` (`spGateOk`: warga trotoar, truk dalam 30 m dari mulut keluar / kotak jalan depan Segar Mart, mobil lajur `lo` p<12) → `merge` (kurva ke lajur `lo`, token dilepas). Sapuan maju terhadap orang (warga `loop` diabaikan setelah `walk`), sesama mobil SPBU, mobil lajur, dan truk. `SPBU.prox` = proksi semua mobil SPBU (`walk` = sedang melintasi trotoar): warga `loop` hanya melihat yang `walk`, orang kampung (`p.kp`) melihat semua. Mobil berhenti (block 0) bila orang sudah menempel badannya, bukan mengabaikannya. `kpRoute` zona S: pulau pompa ↔ muka kios lewat (x pulau, z lokal −3,6) supaya memotong jalur mobil tegak lurus. `lookAheadTruck` menambah mobil `sp`/lajur `sp`. Pemeriksa ke-31 `spbu`, metrik `spbu:{served,liters}`.
- d_part1 `buildKampung`: mobil & motor dekorasi di pompa dihapus (sisa satu motor petugas di samping kios), tiang harga ke x lokal −42,6, truk tangki ke z lokal 11,5 (belakang kios), papan Masuk/Keluar di z lokal −29,6. e_ui: shot sinematik `isibbm`, `__L.SPBU` (?debug). i18n blok "v62".

**Perubahan v61 (1 Des 2026), ruang loker gudang (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- c_sim blok "v61" (sebelum "shift kerja"): `lockerGeo(s)` (dipanggil di akhir `populateSite` untuk `kind:'site'`) → hidden `s.lk={x0:W/2+5,2, x1:W/2+8,8, z0:−fz−6,4, z1:−fz−2,8, door:{W/2+7, −fz−2,25}, front:{W/2+7, −fz−1,4}, spots[3], want:Set, in:Set, t0, tAll, swaps}`. `lockerVia(s,p)` = `lunchVia` tanpa dua titik terakhir + (lajur kantin, front.z) + front + door. `lockerPlan(s,p,want)`: jalan → titik di dalam → `until` (keluar bila semua yang `want` sudah masuk dan lewat `10+3·p.lkI` dtk, atau `90+3·lkI` dtk sejak orang pertama masuk) → `swapShift` → keluar → kembali (`p.shifting=false`). `shiftTick` memanggilnya untuk orang ber-`lunchSeat` (2 operator + QC) di gudang; yang lain tetap `swapShift` di tempat.
- d_part2: `lockerRoom(s,g)` (dipanggil di akhir `buildSiteView` setelah `kuliPost`, tanpa R()). `staffLot(s).lk` = pintu loker; `smWalkPath` memakai `L.lk||L.door` (pengendara motor staf masuk/keluar lewat ruang loker).
- e_ui: `lockerInfo(s)` (baris "Ruang loker" di panel gudang), chip pekerja 'Ganti shift' (`e.lkI!=null&&e.shifting`), shot sinematik `loker<site>`. a_core `SCHEMA.sites.locker={changing,swaps}`. i18n blok "v61".

**Perubahan v60 (30 Nov 2026), kuli angkut bongkar karung (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- b_layout: `TRUCK_CLASS.bak` (bak kayu terbuka, cap 4, dz −1,1, `bak:true`). **Tidak ada di `FLEET_MIX`**: `kuliCrew` mengganti kelas truk aktif terakhir (`s.trucks[bayCount+3]`, tidak ikut `seedDocks`) di gudang `KULI_SITE` (general BGR-01, dc BKS-01). Barang inti baru bertanda `sack` (`SITE_CONFIG.inventory` elemen ke-4 `'sack'`): Semen 50 kg (BGR-01), Beras 50 kg (BKS-01); `newPallet` melewatinya, jadi urutan R() palet lama sama. `KULI_N=10` karung per palet. `kuliGeo(s)` → `s.kg={sx (tangga platform timur xs1+0,6), zBot, zTop, zBand (pita tepi dock zE−0,45), zIn, padZ (palet di ujung bak zE+0,5), zDrop, zWait, zSafe (zE+1,3), xe, seats[2]}`. `kuliCrew` → 2 'Kuli angkut' (`rng(idx*977+421)`, plan `kuli`, y GY, `civ`), hidden `p.kl={i,at:'home'|'in'|'out',carry,claim,st,tid}` dan `s.kl={crew,t,k,left,hand,n,pad,span,hold,sacks,pallets,trucks}`. Seragam di `SHIFT_UNIFORM`, dikecualikan dari `PROFILE_UNIFORM` dan `shiftTick`.
- c_sim blok "v60" (sebelum "shift kerja"): `isSack`, `sackPlan` (kasus `away`: truk karung selalu bongkar, total ≤ ruang staging, satu truk karung per gudang), `fillCargo` karung lepas (`packing:'sackL'`, qty 10, 500 kg), `xferCheck` menolak gudang tanpa kuli, pabrik tidak mengisi truk karung. Siklus: `kuliTick` memasang `K.t` (truk karung `docked`, pintu terbuka) → kuli dari bangku ke kaki tangga, `kuliSpanTry` (span koridor `dir:0` milik kuli: forklift `spanFree` selalu menolak; kuli hanya mengambil span bila tidak ada span forklift yang bersinggungan dan tidak ada forklift dock di pita koridor ±1,35 m) → naik tangga, pita tepi dock, masuk bak di `b.x+0,67` → `kuliSpanFree`. `kuliActivate` memindah record tumpukan aktif (indeks `kuliNext` = cargo tertinggi) ke `location:{type:'pad',id:dock}` `packing:'pad'`; `kuliCarry` (klaim karung `K.left--`/`K.hand++`, ambil `pick`, panggul `carry`, `until padClear`, taruh `K.n++`); 10 karung → `packing:'sack'` dan `findJob` boleh mengambilnya (`kuliReady` = pad penuh, tak ada karung di tangan, `kuliSafe`: tidak ada span kuli & kuli di bak z ≥ zSafe). `startJob` cabang karung: `travel` dengan `keep:true` ke (`b.x`, `padZ−1,18`) menghadap dock, `t.done++` saat diangkat. **`keep`**: `buildTravel(f,dest,onExit,keep)` tidak menambah `unspan`, span bertanda `keep` tidak boleh dibuntuti (`spanFree`) dan tidak dilepas pemecah deadlock; aksi `span` berikutnya mengganti span lama. Tanpa ini ekor forklift di posisi ambil (z ≈ zc+1,2) menahan forklift lain di koridor sementara ia menunggu span baru (kebuntuan seed `20 21 cycle` & `30 12 malam` versi awal). Selesai → `kuliLeave` (tempat tunggu ±0,62 di samping palet, span, keluar lewat rute yang sama). Truk tidak ditarik selama `kuliOn`. Tinggi badan di tangga platform dihitung `kuliTick` (`p.y`, `p.kl.st`). Pemeriksa `personHit` melewati kuli di bak truk karungnya sendiri yang `docked`.
- View: d_part1 `truckBodyGeo` cabang `C.bak` (lantai papan, dinding papan hijau + lis kuning, dinding depan tinggi, terpal tergulung), `makeTruck` papan belakang `userData.tail` (d_part2 memutar `rotation.x`, jatuh menggantung). `SACK_G`/`SACK_LAY` (lokal palet, 5 lapis × 2, arah lapis bergantian), `palletPools().sack` (1600), `makePallet(kind,r,L,noBlob,col)` jenis `sack`/`sackL`/`pad`. d_part2: `palletTarget` `pad`, kanal `shoulder` di `animPerson` (lengan i=1 menahan karung di bahu, badan condong), cabang kuli di loop orang (`pick` 0,55, `shoulder`, `stair`), `kuliPost` (bangku, galon, karung terlipat, papan "Pos Kuli Angkut"), `syncKuli` (InstPool per gudang: sisa tumpukan aktif, karung di palet `pad`, karung di bahu).
- e_ui: `kuliInfo` (baris "Kuli angkut" di panel gudang), `truckStatus` 'Dibongkar kuli', progres "Kuli menyusun palet" di panel truk, `palletWhere` `pad`, panel palet 'Karung 50 kg', ikon `sack` di `ICON3D`, shot sinematik `kuli<site>`. `SCHEMA.sites.kuli`. ±40 entri i18n blok "v60" (+ perbaikan lama: "sekarang waktu {sholat}").

**Perubahan v59 (30 Nov 2026), kantor admin gudang (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- b_layout `lounge.adm={x:walkX−0,3, z:[fz+8,45, fz+9,55], face:−π/2, wall:walkX−0,9, who:[null,null]}` (dua loket di sisi barat jalur pejalan kaki vertikal `walkX`, antara `walkZ` dan `lounge.entry`).
- c_sim `crewStartRest`: memesan loket kosong (`d.adm`, `d.admDone`), rute berhenti di loket; `crewTick` fase `admin` (timer `7+(strHash(id)%50)/10`, tanpa RAND; pose `clipboard` lalu `point`), lalu rute `L.entry → kursi`. `admFree(L,t,d)` dipanggil saat selesai, di `crewStartReturn`, dan di jalan pintas `crewDockLife` (fase `admin` ikut dibatalkan bila muatan habis).
- d_part2: bangunan Kantor Admin di blok Pos Sopir (`L.adm.wall`, lebar 3 m, dua jendela + meja loket + petugas statis di balik kaca, papan `kSign`). e_ui `crewLabel`: 'menuju kantor admin' / 'menyerahkan surat jalan di kantor admin'. i18n blok "v59".

**Perubahan v58 (30 Nov 2026), Mode Ringan untuk HP RAM 2–4 GB (hanya tampilan, sidik jari 22 skenario regresi sama dengan v57)**:
- a_core (sebelum `LOOK`): `LIGHT={pref:'auto'|'on'|'off', on}`. Urutan: `?ringan=1|0` > `localStorage['lumbung.light']` (`'1'`/`'0'`, dihapus = otomatis) > `navigator.deviceMemory ≤ 4`. Dibaca sekali saat startup; tombol `[data-light]` di menu Waktu & Cuaca (di bawah Gaya peta, status di `.lnote`) menyimpan lalu memuat ulang.
- d_part1: `LIGHT.on` → `WebGLRenderer` tanpa antialias + `powerPreference:'low-power'`, `LOWP` ikut nyala, pixel ratio 1, `shadowMap.enabled=false`. `canvasTex`: kanvas > 256 px dibuat setengah ukuran dengan `ctx.scale(0,5)` (fungsi gambar tetap memakai koordinat penuh), anisotropi 2. `RTOL` 0,02 / `RCAP` 16 / `RCAP_S` 10, `rseg` batas bawah maks 5, `gR` sudut r < 0,12 jadi tajam, `gTire` sudut profil 2 langkah, orang `PSEG/PRAD/PSPH` 2/5/6, `buildOutskirts` `dens` 0,2.
- `Parts.build` di Mode Ringan: `onUpload` mengganti array atribut & index dengan array kosong setelah diunggah ke GPU, **kecuali** `this.keep` (`geometry()` dan cache `bracketCache`, karena dipakai ulang) atau `geometry.userData.cpu` (dipasang `tagRef`, karena raycast `recordAt` butuh posisi). **Geometri Parts baru yang dibaca lagi di CPU setelah render pertama wajib memakai `geometry()` / `keep=true`.**
- `?debug` → `__L` menambah `POOLS`, `PAL()`, `PPL()` (uji memori per pool).

**Perubahan v57 (30 Nov 2026), Simpang Susun Citeureup + motor dilarang masuk tol (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- c_sim `RAMP={x:525,zA:ZHW−9,75,R:24,zB:−216,zN:−440,xD:450,xS:590,xM:630}` (setelah `LINK`). `initRamps()` (akhir `initTraffic`) membangun `RAMPS[0]` keluar (lajur mobil −2,2 → `laneShift` ke lajur perlambatan `zA` → busur kiri R 24 → jalan lokal x 522,8 ke utara) dan `RAMPS[1]` masuk (x 527,2 ke selatan → busur kiri → lajur percepatan → `laneShift` ke lajur mobil di `xM`), `r.booth` (gardu di `zB`), `r.sM` (ujung lajur percepatan), `HWL` (indeks lajur mobil tol arah timur), dan 4 mobil `CAR-CT-*` (`rng(5757)`, mulai menunggu di jalan lokal).
- Mobil ramp: `c.lane=-1`, `c.ramp={k,s,go}`; menunggu masuk = `c.lane=-1` tanpa `ramp` dengan `c.wait>0`. `stepRamps(dt,HWT)` dipanggil di akhir `stepTraffic`: ikut mobil depan di ramp yang sama, gardu (`paidB`/`bT` 2,2 dtk), `rampMergeOk` di ujung lajur percepatan, `rampSweep` di ruas dekat tol. Di lajur `HWL` mobil mengundi `c.xr` sekali (35%) di x `xD−50..xD−10`, menyimpang di `xD` hanya bila `rampDivertOk`. Celah ke truk di belakang di `rampDivertOk`/`rampMergeOk` = `10+v·3,2` / `12+v·4` m (jarak tetap di versi awal menghasilkan tabrakan truk–mobil saat bergabung). Lajur `HWL` memakai `rampBlock`. **Aturan anti saling tunggu**: di ruas bersama tiap kendaraan hanya memperhatikan lawan yang pusatnya ≥ 0,5 m di depannya (x lebih besar); truk lewat `lookAheadTruck` (kini juga melihat mobil ramp). Kode yang memakai `LANES[c.lane]` wajib menjaga `c.lane===-1` (contoh: `pedCanStart`).
- Motor: `c.two` (hidden, di `initTraffic`) = `strHash(id)%5===0` atau `vehType` motor, dan lajur asal bukan tol. `carPlan` di node H `x===TOLL_LAST_X` (250): motor di `HWL` wajib belok, motor lain tidak belok ke `HWL`; batal belok v56 untuk motor di `HWL` = belok arah sebaliknya. d_part2 `bindEntities`: kurir & motor hanya untuk `c.two`.
- d_part1: blok "v57" sebelum rambu v54 (ramp `RAMPS` sebagai pita beton RMT sedikit di bawah permukaan tol, marka tepi di luar badan tol, guardrail sisi kiri jalan, guardrail tepi tol `[xD−12,482]`, `[x±12]`, `[600,xM+16]`, jalan lokal, pelataran & gardu, `View.barriers` `ax:'z'`, lampu jalan, rambu). Sisi utara tol di x `xD−12..xM+16`: garis tepi putus-putus tebal di mulut ramp, guardrail & patok lama dilewati (`inGap`), pohon dilewati. `outskirtsBlocked` menambah simpang susun & jalan lokal. Panah belok di `MK` kini juga untuk node `ZHW` x `CAR_V`. d_part2: palang `ax:'z'` berputar di `rotation.z`.
- e_ui: `rampDist`, cabang `roadInfo` simpang susun (diuji di langkah `jalan` `runLangTest`). ±30 entri i18n blok "v57".

**Perubahan v56 (30 Nov 2026), mobil arteri belok masuk/keluar jalan kota (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- c_sim `initTurns`: node `H` yang x-nya ada di `CAR_V` (±250) mendapat `jc.opts` L/R (tanpa U: garis ganda); node `H` lain & node `ex` tetap tanpa opsi. `carPlan`: di node `H` peluang L 16%, R 16%, sisanya lurus.
- `laneRoomAfter`: lajur tujuan `hw` ditolak bila lingkaran badan truk ada di pita lajur dari `pIn−2` sampai `pOut+14`. `stepTurn` selesai di lajur `hw` → `c.paidB=false` (mobil dari jalan kota tetap tap kartu di gardu).
- `stepTraffic`: `c.tw` = lama menunggu belok tanpa ruang di garis; > 5 dtk → `c.plans[jid]='S'` (berlaku di semua persimpangan). Tanpa ini satu mobil yang menunggu belok kanan ke x=250 selatan (antrean sampai z −114) menahan lajur timur arteri & truk `depart` > 2 mnt.
- e_ui: `roadInfo` punya cabang persimpangan Jl. Lingkar Utara; `runLangTest` langkah `jalan` memanggil `roadInfo` di titik contoh (dulu tooltip jalan tidak pernah diuji bahasa). ±17 entri i18n blok "v56".

**Perubahan v55 (30 Nov 2026), tata jalan sesuai aturan tol + mobil di arteri & tol (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- Aturan dunia nyata: PP 23/2024 Pasal 7 = jalan tol tanpa persimpangan sebidang, disambung ke jalan umum lewat jalan penghubung. Jl. Lingkar Utara (x < `xToll−40`) adalah arteri, jadi persimpangan berlampu di sana sah. **Jangan menambah akses/persimpangan ke ruas tol (x ≥ `xToll+28`).**
- c_sim: `HWY.zWg/zEg=ZHW±6,5` (gardu Gol II–V truk = lajur tengah, segaris lajur kiri tol ±6,1), `xMg0=298`/`xMg1=318` (truk pindah lajur ±6,5 ↔ ±2,2 di sisi arteri). Lajur gardu dalam ±2,2 = mobil Gol I. `inboundPath` (lajur kiri → gardu tengah), `gateHead(site)` + `approachPath(site,bay,head)` (head = titik awal, bawaan gardu), `departPath`/`storeToTollPath` (pindah ke −6,5 sebelum gardu), `highwayOutPath`. `xShA/xShB` tidak dipakai lagi.
- Node gabung eksklusif `MJ` (dibuat di `initJunctions`): `MW` (x `xMg0−2..xToll+1,5`, setelah gardu arah barat) dan `MF` (mulut jalan penghubung, x `LINK.x±8`). Properti `ex` (di `jRequest` hanya gerak identik yang boleh bersamaan, jadi `Sx3` truk vs `Sx-` mobil bergantian), `dir:−1` (hanya lajur mobil arah barat), `rect` (dipakai `juncAt`, diperiksa sebelum node grid/H). `initTurns` & pemeriksaan zebra melewati node `ex`. Pemegang klaim node `ex` yang masih terhalang sebelum masuk node melepas klaim (truk: `la<d+0,6` di `truckJunctionBlock`; mobil: `block` < jarak ke `pIn` → `jRelease`+`jDequeue`), kalau tidak pengikut bisa mengklaim node di depan pemimpinnya dan saling kunci (seed `20 14 sore` v55 awal).
- Mobil `hw`: dua lajur `ax:'x', st:ZHW` dari x `−292,5` ke 700 (`L.hw`, `L.boothX` → `L.booth`). `stepTraffic`: `HWT` (truk di koridor) + `hwTruckBlock(L,c,HWT)` (lingkaran badan truk di pita lajur), gardu: berhenti di `L.booth`, `c.bT` 2,2 dtk → `c.paidB` (direset saat muncul ulang). `lookAheadTruck` menambah mobil `hw` (`carCircW`). Perbaikan umum mobil: `c.commit` dibatalkan bila mobil berhenti sebelum garis; mobil tanpa ruang keluar (`!exitOk`) `jDequeue` alih-alih menahan antrean persimpangan.
- Pabrik: `LINK={x:280,z:−138}`. `factoryRoutePath(site,d,bay)` = dock → `exitX` → `LINK.z` → barat → utara ke lajur arteri barat → `approachPath`. `factoryStep` langsung `state='approach'` + `fromFac`; dock dilepas di `t.s>14`, mutex `F.leaving` di `t.s>30`, `fromFac` dihapus saat `gated`. UI: `truckStatus` 'Keluar pabrik' saat `approach && fromFac && s<40`, rute memakai `factoryRoutePath`.
- View: d_part1 trotoar (`WALK`/`CURB`, terputus di persimpangan & `LINK.x`) + lampu jalan tiap 30 m (`View.lampPts`) menggantikan pagar arteri; guardrail tol utuh (`inGap` selalu false); jalan penghubung (`strip`, marka, garis henti, papan `kSign`); `outskirtsBlocked` menambah jalan penghubung; label gardu `i===1` = truk; `View.barriers` lajur 0 & 1 dengan `car:true` untuk lajur mobil (d_part2: terbuka bila mobil dalam 6,5 m sudah `paidB` atau melaju). d_part2 `buildFactoryView`: jalan keluar utara ke tol dihapus, pagar barat terbuka di `LINK.z`, pos jaga dipindah.
- UI/i18n: `roadInfo` (tol "tanpa persimpangan sebidang", arteri "lampu merah & trotoar", "Jl. Penghubung Pabrik"), ±10 entri di blok "v55".

**Perubahan v54.1 (30 Nov 2026), lingkaran halus (hanya tampilan)**: d_part1 `RTOL` (0,004 m; LOWP 0,008), `RCAP` (48; LOWP 28), `RCAP_S` (bola 24; LOWP 16), `rseg(r,s,cap)` = max(s, ceil(π/acos(1−RTOL/r))). Dipakai `gCyl`, `gCone`, `gSph`, `gCylT`, `gHemi`, `gCap` (rad), `gTire`, `gWheelLo`, `gRim`; argumen `s` sekarang batas bawah. **Lingkaran baru pakai helper ini atau `rseg`, jangan angka segmen tetap.** Geometri mentah yang sengaja bersegi (atap limas `ConeGeometry(…,4)`, batang pohon instanced 5 sisi) tidak ikut.

**Perubahan v54 (30 Nov 2026), jalan tol vs jalan biasa (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- c_sim: `HWY` menambah `zWs=ZHW+6,1`/`zEs=ZHW−6,1` (lajur kiri tol untuk truk), `xShA=400`/`xShB=368` (ruas pindah lajur ke gardu Gol II–V di ±2,2, segaris Jl. Lingkar Utara), `vToll=14` (70 km/j). `laneShift(xa,za,xb,zb)` = kurva S. `inboundPath(site,x0w)` (lajur kiri → pindah lajur → gardu `xToll+7`), `highwayOutPath` (gardu `xToll−7` → pindah lajur → lajur kiri), `factoryExitPath` masuk lajur kiri lalu memakai `inboundPath(site,xShA)`, `TRUCK_SPAWN` dan posisi muncul truk di `zWs`.
- d_part1 (blok jalan lingkar & tol): `XA=xToll−40` (ujung aspal arteri), `XB=xToll+28` (awal ruas tol), `TH=10,6` (setengah lebar tol), `PL=13` (setengah lebar plaza), `apron(x)` = setengah lebar badan jalan (juga dipakai pohon). Ruas tol: lajur 3,6 m (garis kuning ±0,75, putus-putus ±4,35, tepi ±7,95), sambungan beton `JC` tiap 5 m, guardrail `TH+0,5` (celah pabrik tetap), patok pengarah, lampu median, gantry di `xToll+92` dengan papan di atas lajur arahnya. Plaza = `ShapeGeometry` (rotateX −π/2), pulau `ISL=[0,4,35,8,65]`, lajur `LANE=[2,2,6,5,10,8]`, kios di `xt±4` (sisi kanan pengemudi), atap ±4,8 m, lampu lajur (lajur terluar merah ✕), palang di `xt±1,8`: hanya lajur truk yang masuk `View.barriers`, lajur mobil palang diam tertutup. Rambu: `speed()` (kanvas lingkaran merah/biru), `board`, `sg`; `kBack(m,w,h)` (setelah `kSign`) = papan belakang abu-abu. `REAL_TOK` `--road-art:#5A5E66`, `--road-toll:#A9ACAE`.
- UI: `body.look-real` (e_ui startup) → swatch legenda gaya realistis; baris legenda "Gerbang tol" (`.legend .gt`); `roadInfo` membedakan Gerbang Tol (x `xToll−40..xToll+28`), Tol Jagorawi, dan Jl. Lingkar Utara (bukan tol). ±30 entri i18n di blok "v54".

**Perubahan v53 (30 Nov 2026), gerak tubuh realistis (hanya tampilan, sidik jari 22 skenario regresi sama dengan v52)**:
- `animPerson` (d_part2) punya kanal opsional di objek masukan: `stair` (+1/−1) + `stride` (panjang dua langkah), `climb` (0..1 posisi di tangga kabin), `pick` (kedalaman membungkuk 0..1), `carry` (kardus di dada). Masing-masing dicampur pegas (`v.stT/clT/pkT/caT`) dan **berlaku juga saat berjalan** (berbeda dengan `pose` yang hanya saat diam). `v.hY`/`v.hZ` = posisi tangan untuk kardus.
- Stasiun: `stRun` ruas `walk` dengan beda tinggi > 0,3 m dan bukan `stand` (eskalator) memakai tinggi bertingkat per anak tangga (0,17 m) dan mengisi `p.stair/p.stride`; `stDraw(…,gait)`.
- Sopir: di `syncView` saat `crew.ex/en==='climb'` animPerson menerima `climb`; turun memakai heading `t.heading+π/2` (menghadap kabin).
- Picker: `PLANS.orderpick` memakai aksi idle `pose:'pick'` dengan `rk` (rak) atau `pal` (palet pesanan), dan hidden `p.box` (diisi di aksi `do` yang sudah ada, jadi urutan aksi & WRAND sama). `syncView` menghitung kedalaman dari `layers` palet. `syncCartons()` (InstPool `CARTON`, 12) menggambar kardus di tangan.
- Operator forklift: `initForkBreak()` (1 rig per gudang non-robotic, dipanggil di `bindEntities`, pool rig +42), `syncForkBreak(dt)` (setelah `syncBreakdowns`), `forkSeatEmpty(f)` menggantikan `f.lunch` untuk mesh `empty`. Status `idle → down → go → food → go → eat → back → walkin → up → seated`, atau `near` bila sisa slot < 2×waktu jalan + 40 dtk. Sisa slot `fbRemain` dari laju jam yang diukur (`View.fbRate`). Rute `fbRoute`: jalur pejalan kaki platform `z=zc−1,16` (= fz+0,34) → tangga platform `xs1+0,6` (4 anak tangga, puncak `zE−0,25`) → sisi timur gedung `x=W/2+0,55` → `z=fz−7,3` → lajur & pintu kantin → meja saji → kursi 7. Memberi jalan pada forklift dock yang bergerak di sisi dinding yang sama; pada orang maksimal 3 dtk per ruas. Putar ulang: operator tetap di kursi.
- `?debug` → `__L` menambah `syncForkBreak`, `animPerson`, `updatePerson` (uji visual pose).

**Perubahan v52 (30 Nov 2026), kehidupan kota + K3 gudang (simulasi berubah karena warga & petugas baru, `tests/sidik-jari.json` dicatat ulang)**:
- Ragam kendaraan kota (hanya tampilan): d_part1 `vehType(id)` (hash `id+'#jenis'`: motor 16%, angkot 14%, MPV 22%, pikap 10%, sisanya sedan), `cityVehPools(n)` → `CITYV.{mpv,angkot,pickup,motor}` masing-masing `{body (instanceColor), detail (warna vertex)}`, `ANGKOT_COL`, `MOTOR_COL`. d_part2 `bindEntities`: mobil kurir lama (`strHash%5===0`, `View.motos`) tetap; sisanya `View.cveh` (`{P,i,ty}`) atau sedan (`View.cars`). Sinkron mobil satu loop untuk ketiganya; lampu rem melewati motor warga.
- Kampung (c_sim sebelum `simCity`): `KAMPUNG` (blok gx 2, gz 1; koordinat lokal blok relatif `cx,cz`; `isl`, `canopy`, `kiosk`, `hall`, `serambi`, `warung[6]`, `wNames`, `gaps`, `sholat`), `kw(x,z)`, `sholatNow(h)` (jendela −0,03..+0,2 jam), `kpZone`/`kpRoute` (rute lewat lorong antar-warung, sisi timur kios SPBU, gerbang selatan masjid, dan memutari ruang utama masjid), `kpGo`, `KP_SEATS` (6 kursi warung), `KP_SAJADAH` (18 titik di serambi, menghadap barat), `KP_SWEEP`, `kpSholat`, `kampungPlan` (per `p.role`), `initKampung()` (dipanggil di akhir `initCityWalkers`, `rng(52521)`, 13 orang `KOTA-P…` dengan hidden `kp`, `kpHome`, `kpJamaah`, `kpLast`, `kpW`). `PLANS.kampung`.
- View kampung: `buildCityView` memakai `let city/bldg/glass/trees/BB` + `MUTE`; isi asli blok kampung tetap dibuat ke Parts buangan (R() sama banyak, `CITY_TREES/CITY_BLDG` tidak diisi), lalu `buildKampung(g,P,TR,BB,lamp)` (tanpa R()). Helper `kSign`, `kMotor`. Orang kampung di-`tagRef` (panel `person` cabang `e.kp` di e_ui). Pencarian: warga kampung + tiga tempat (`flyTo`). Shot sinematik `masjid`, `spbu`, `warung`.
- Gudang: `cleanCrew(s)` (b_layout, `rng(idx*977+313)`, 'Petugas kebersihan', seragam di `SHIFT_UNIFORM`, dikecualikan dari `PROFILE_UNIFORM`), `PLANS.clean` (titik di dalam kantin + tempat sampah). d_part2 `siteSafety(s,g,shell)` di akhir `buildSiteView` (APAR di shell, rambu `k3Tex` apd/speed/kumpul/p3k/apar, polisi tidur & kerucut setelah palang, cermin cembung, P3K & titik kumpul di lounge, tempat sampah terpilah di kantin), `syncChocks()` (ganjal roda `CHOCK` InstPool di roda belakang truk `docked`/`store_docked`, posisi dari `TRUCK_CLASS.rear`).
- i18n ±110 entri di blok "v52"; nama warung & masjid masuk `I18N_NAMES` dan `i18nNames` (jadi token). Nama warung tanpa `&` (dulu `&amp;` hasil `esc()` jadi kunci terpisah).

**Perubahan v51 (30 Nov 2026), variasi armada + pabrik pemasok + jadwal kedatangan (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- Kelas truk (b_layout, sebelum `truckRecord`): `TRUCK_CLASS` {tronton,cdd,cde,reefer,cddr} dengan `cap` (6/4/2/6/4), `dz` (geser kabin & ujung depan: 0, −1,1, −2,2), `wing`, `reefer`, `rear[]` (z as belakang), `tire`. `FLEET_MIX` per profil, `truckClassFor(site,id)` dari `strHash(id+'#armada')` (bukan RAND). Helper `tClass(t)`, `truckCap(t)`, `truckDz(t)`, `cargoOff(t)=6-cap` (indeks palet di bak digeser ke belakang), `truckCirc(t)`/`truckCircDrv(t)` (lingkaran per kelas, menggantikan `TRUCK_CIRC_DRV`). Pintu belakang selalu di z lokal −3,2, jadi geometri dock tidak berubah.
- c_sim: `cabL(t,x,z)=tLocal(t,x,z+truckDz(t))` untuk semua titik pintu kabin, tangga, `BK_SPOT`. `trailerSpot` memakai `cargoOff`. `dispatch`/`seedDocks` membatasi `t.total` ke `truckCap`. Pemeriksa `gap` memakai `3.42+truckDz(a)`. Toko hanya untuk truk `truckCap<=4` atau reefer; pabrik hanya untuk `truckCap>=4`.
- View: `truckBodyGeo(car,cls)` (d_part1, cache per kelas), `makeTruck(car,{cls})` (as, roda kemudi, unit reefer, blob), `TL_DZ`/`truckLamps(dz)` (d_part2), sorot lampu malam `3.4+truckDz`. `palletTarget` truk memakai `cargoPos(index+cargoOff)`.
- Pabrik pemasok (koordinat DUNIA, bukan lokal site): `FACTORY_CONFIG` (b_layout; gedung x 668..706, z −134..−110, `dockX` 661,6, `exitX` 651, dock z −130,5/−125,5/−120,5/−115,5), `createFactory()` dipanggil setelah `createStore` di e_ui dan harness. Tabel Store `factories` (`kind:'factory'`), `SCHEMA.factories`. c_sim: `factoryOf`, `factoryStart` (di akhir `dispatch` untuk truk bongkar, 60% bila ada dock kosong; truk diletakkan di dock menghadap barat, `t.path=null` supaya `stuck` tidak naik, pintu terbuka), state `factory` → `factoryStep` (tunggu 14–24 dtk, tutup pintu, mutex `F.leaving`) → `inbound` dengan `t.fromFac` dan `factoryExitPath` (barat ke `exitX`, utara lewat celah guardrail, barat di `HWY.zW`). Dock dilepas setelah `t.s>14`, mutex setelah x dunia < 640, sisanya di `goAway`/`factoryRelease`. `gateLoad`, `bayChangeOk`, dan `destOptions` (incoming) mengenali state `factory`.
- Jadwal kedatangan: `enRoute(site)` = truk belum `gated` di state factory/inbound/toll_in/approach/gate. Kasus `away` tidak mengirim truk baru bila ≥ `min(2, siteGate(site).cap)` (menutup `roadQueue` seed `15 3 siang` & `13 7 sore` versi awal v51).
- `zrYield(site,t)` (c_sim, sebelum `resBlock`): truk depart/transfer/to_store yang masih di ruas lurus turun dari halaman (pusat < `Zr-RT-0,6`) berhenti bila ada truk melaju ke timur di jalan depan (|z−Zr|<1,6) di antara `bay.x+RT-32` dan titik masuknya (menutup tabrakan seed `20 31 siang` versi awal v51).
- Perbaikan yang terungkap urutan acak baru: `spanFree` memakai jarak ikut 8 m (bukan 4,4) bila pemilik span belum di koridor atau masih `rev` (seed `30 12 malam`); look-ahead RT ikut `site.so.crew` (operator induksi & petugas karung, hidden); `truckStill` juga benar untuk truk `docked` tanpa jalur, sehingga sopir yang sabar boleh lewat 0,25 m di depan bemper truk docked (seed `20 42 cycle`).
- View pabrik (d_part2 akhir): `factorySign`, `buildFactoryView()` (dipanggil setelah `buildStoreView` di startup), `syncFactory(dt)` (di `syncView`, pintu gulung & lampu dock). d_part1: celah guardrail selatan tol `exitX±5,6`, `outskirtsBlocked` area pabrik. `worldPos` untuk `factory`.
- UI: panel `factory` di `renderDetail`, `truckStatus` 'Dimuat di pabrik'/'Keluar pabrik', `truckEta`, rute dari dock pabrik (`updateRoute`), pencarian, shot sinematik `pabrik`/`pabrik-out`, `runLangTest` & `?ujixss` ikut pabrik. Panel truk baris Armada, kolom tabel Armada. ±45 entri i18n di blok "v51".

**Perubahan v50 (29 Nov 2026), mesin gudang + giliran gerbang (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- Tabel Store baru `machines` (`kind:'machine'`, SCHEMA `machines` → `machineSummary` di c_sim). `machineRecord(s,type,key,code,name,o)` di b_layout, daftar per gudang di `s.machines` (hidden).
- Stretch wrapper (`type:'wrapper'`, `WRP-01/02`, tiap meja packing gudang ber-rak, `sl.wrap`): `PLANS.orderpick` → idle pasang film, `w.busy=palletId`, `w.t0=s.t`, aksi `until` sampai `WRAP_T` (12 dtk), `packing='white'`, idle potong film. View: `wrapperView` (meja putar `disc`, tiang, kereta film `car`), `syncWraps`, `wrapPhase(m,s)` (4 putaran, kereta naik-turun), `palletSpin(p)` memutar mesh palet di sinkron palet; `palletTarget` slot ber-wrapper +0,07 m.
- Sorter paket (`type:'sorter'`, `SRT-01`, hanya profil `dc`, `buildSorter` dipanggil di `createSite`, `sortCrew` di akhir `populateSite` dengan `rng(idx*977+146)`): `sortPlan(s)` → `s.sp={zB:fz-1.1,walk:zB-1.72,x0:-0.45,x1:8.25,top:0.95,scan:1.75,ind[2],indZ,binZ,ch[6]{x:2.55+i*0.98},sackZ:zB-1.02,rej,cage[2]{x,z,stand},rejStand,hmi,rest[2]}`. State `s.so={m,belt[],seq,sacks[6]{n,full,claim},cage[2],inducted,sorted,rejects,noread,pend,retry,sacksDone,sent,rec[],ops}`. Konstanta `SORT_DEST` (6 kota, bobot, warna), `SORT_V=1.5`, `SACK_CAP=40`, `CAGE_CAP=12`. `sortTick(site,dt)` (di `simSite` setelah `gtpTick`), `sortInduct`, `sortGap` (celah 0,72 m), `sortRate` (bucket 30 dtk, 10 menit), `sortShip(site,t)` (dipanggil saat truk muat berangkat di bay: `outToday++`), `PLANS.sortind` (2 operator, laju ikut `sortAct(h)`, istirahat bergantian per gelombang makan), `PLANS.sortsack` (2 petugas, jalur 1–3 + rol barat / 4–6 + bak no-read + rol timur, saat rekan istirahat menangani semua, istirahat di `P.rest`). Keduanya dikecualikan dari `shiftTick`. Invariant: `inducted === sorted + rejects + belt.length`.
- View (d_part2): `buildSorterView(s,g)` dipanggil di akhir `buildRackView` bila `s.so` (rangka, sabuk bertekstur `BELT_TEX` yang offset-nya digeser, modul roda + `glow` per jalur, chute rol, rak karung + papan tujuan `storeSign`, lampu jalur, gerbang DWS + sinar, meja umpan rol, troli paket, HMI, lampu menara `bcn`, rol kontainer kawat, marka). `syncSorters(dt)` (di `syncView` setelah `syncGtp`): paket `InstPool` (+ label putih) di posisi dunia, isi karung (skala), lampu jalur, lampu menara, karung di rol kontainer & yang dibawa petugas (`p.carry`, posisi dari rig). `DOCK_XRAY`: truk prep/reverse/docked/pull/close di gudang yang sedang dimasuki (`INV.site`) opasitas ×0,3. DC: dua palet hiasan per pintu bay (`makePallet_static`) tetap dibuat lalu dilepas supaya urutan R tata letak sama.
- UI (e_ui): `machinePanel(e,s)` (sorter & wrapper), `sortBlock(s)` (di `rackBlock` DC), `sortTiles`, `sortChutes` (CSS `.sochutes/.soch`, `.bar.r`), `INSIDE.inside` mengenali mesin & kru sorter, pencarian mesin, label peta memakai `code` mesin, shot sinematik `paket<site>` & `wrap<site>`, `runLangTest` membuka semua mesin, `?debug` → `__L.select`. ±80 entri i18n di blok "v50"; nama `SORT_DEST` masuk `i18nNames`.
- Giliran gerbang: `gateTurn(site,t,dg,dt)` di state `approach` (truk belum `gated`): nomor `gtk` saat < 40 m dari gerbang (`gtkS` = id gudang, direset di `goAway` dan sejak v52 saat truk `gated`, supaya truk retur dari toko tidak membawa nomor lama), truk < 70 m tanpa nomor lebih kecil berhenti di garis persimpangan terakhir sebelum gerbang dan melepas klaim/antrean persimpangan bila masih sempat berhenti. Dikecualikan: truk di belakang pada lajur yang sama; pengaman 30 dtk (`gtkW`). Menutup temuan seed `20 61 cycle`.
- Cross-dock: `span` menyimpan `xd`/`zd` (tujuan). `buildTravel` menambah `wait4` `xdJackClear(site,x)` sebelum maju ke slot pintu cross-dock (tidak ada jack di lajur selatan x itu yang sedang melayani slot). `doorFree` jack juga menolak bila ada forklift dock dengan `span.zd<fz` di x itu.
- Pemeriksa ke-30 `sorter` (30 di Node). Metrik `warehouse[]` menambah `wrapped` (gudang ber-rak) dan entri `sorter` (DC).

**Perubahan v49 (29 Nov 2026), masuk ke dalam gudang + lantai cross-dock + hub robotik goods-to-person (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- Kamera dalam (e_ui, sebelum `INSIDE`): `INV={site,phi:0.52,zMin:2.1,zMax:6.4}`, `inZoom()`, `zoomTo(z)` (dipakai wheel/pinch/`#zIn`/`#zOut`; zoom keluar di bawah `zMin` = keluar), `inClamp()` (target dijepit ke dalam dinding, dipanggil di frame loop sebelum `applyCam`), `enterInside(s)`/`exitInside()`. Frame loop: `INV.site` → phi menuju `INV.phi`; keluar memakai `cine.phiBack`. `#insideBtn` sekarang masuk/keluar (mode auto/on/off v48 dihapus; buka otomatis saat dekat tetap ada di `INSIDE.want`). `#inBar` (shell.html) dengan `#inPrev`/`#inNext`/`#inExit`; `body.inside` menyembunyikan KPI, kartu pelacakan, legenda jalan. Ketuk dua kali gedung = masuk; Esc (tanpa seleksi) = keluar. `switchSite` saat di dalam pindah ke dalam gudang lain; `home()` keluar. `inBtn(s)` di panel semua gudang.
- d_part2: `shellBase(s,g,shell,extra)` (lantai dalam + dinding pendek + `View.shells`) untuk SEMUA gudang; `buildRackView` memanggilnya, gudang lain lewat `buildInterior` → `buildXdView`/`buildGtpView`. Panel surya: `SOL` Parts + `solarTex()` (sel monokristal, `noTheme`), bingkai aluminium di `SHT`. `gPlane` di d_part1.
- Cross-dock (b_layout `xdPlan`/`xdSlot`/`buildXd`/`xdCrew`, c_sim blok v49): `s.xp={zD,zJ,zL,zN,zNr,zP,xW,xE,homes,desk}`, slot dalam di `s.islots` dengan `xd:true, role in|out|recv|lane|buf, ln S|N, jspot, spot` (hanya pintu). `s.xd={door[],lane{},recv{},buf[],moved,direct,jacks,sup}`. Pallet jack `role:'jack'` (`JACK_CIRC`, `f.home`), `xdDecide`/`xdJob`/`xdStart`/`xdGo` (rute ditunda lewat aksi `do` supaya dihitung dari posisi saat itu)/`xdRoute`/`xdHome`/`xdGap`/`xdSummary`. Aksi baru `wait4` di `forkStep` (lanjut bila `fn()` true). `findJob`: muat dari pintu keluar bay (tunggu bila jack sedang mengantar ke sana), bongkar ke pintu masuk bay. `planMode` menambah `xdCap`/`xdStock`. `spanFree`: forklift di ambang pintu cross-dock menahan koridor hanya untuk span yang mundur dari trailer di x yang sama (`a.xs`, ekor forklift masuk ke ambang); aksi `span` juga menyimpan `xd` (tujuan) untuk diagnosis. Sopir truk mogok: `BK_SPOT` dipindah ke (−1,05; 4,35). `refreshCircles` menambah lingkaran arah lajur saat `f.xh` (jack berhenti & berputar di slot). Pengawas dock cross-dock tidak berjalan (berjaga di antara bay bongkar & muat), dan forklift dock melihatnya (`xd.sup`). `PLANS.xdcheck` (petugas sortir di meja dekat dinding utara).
- Hub robotik (b_layout `gtpPlan`/`buildGtp`/`gtpCrew`, c_sim blok v49): Store tabel baru `pods` (`kind:'pod'`, SCHEMA `pods`), `s.gp` (grid, lajur `zF`=0 ke timur & `zB`=−3,75 ke barat, `xW/xE`=±12,5, baris P1/P2/P3, stasiun `xin`), `s.gtp={pods,bots,chargers,st,lines,orders,units,decants}`. Robot `role:'drive'` (`DRIVE_CIRC`), `gtpDecide`/`gtpJob`/`gtpStart`/`gtpGo`/`gtpEnter`/`gtpExitCell`/`gtpClear`/`gtpWork`/`gtpTick`/`gtpSummary`. `f.xc` = klaim titik masuk lajur (ikut `cw`). Robot boleh mengambil tugas saat mengisi daya bila baterai > 40. `PLANS.gtp` (operator berdiri di stasiun). Util AGV & peta panas hanya menghitung AGV dock (`!f.role`).
- Pejalan kaki: `walkTo(p,pts,label,v)` menerima kecepatan per aksi; penyeberang (`PLANS.cross`) menyeberang ≥1,45 m/s dan, selama `p.xing`, hanya antre di belakang penyeberang lain.
- Pemeriksa: `forkFork` & `personHit` memakai lingkaran badan nyata (`circlesAt`), bukan `cw` yang berisi lingkaran klaim. `whStall` diperluas (pintu masuk cross-dock > 6 mnt, pallet jack/robot tertahan > 2,5 mnt, stasiun robot > 2 mnt), `rackLoc` (slot cross-dock ↔ palet, pod dibawa tanpa tugas). Masih 29 pemeriksaan di Node.
- View: `makeForklift('jack'|'drive')` (forkParts `o.jack`/`o.drive`), `View.gtp` + `syncGtp()` (pod instanced rangka + bin berwarna per barang, kotak pilih ikut pod), `worldPos`/`applySelVis` untuk `pod`. UI: `xdBlock`/`xdMap`, `gtpBlock`/`gtpMap`, panel `pod`, label forklift untuk jack & robot, shot sinematik `sortir<site>`, `robot<site>`, `grid<site>`. `runLangTest` kini juga membuka rak, pod, dan masuk ke tiap gudang. ±135 entri i18n di blok "v49".

**Perubahan v48 (28 Nov 2026), isi gudang: rak, putaway, picking (simulasi berubah, `tests/sidik-jari.json` dicatat ulang)**:
- Hanya profil `RACK_PROF={general,dc,cold}` (b_layout). Crossdock tanpa rak (sengaja), robotic menyusul.
- b_layout: `rackPlan(s)` → `s.rp={zF,zA,zB,lane,front,xd,LV,cols,home,pack[2]{x,stand},stack,label}` (lokal site). `zF=fz-2,4` pita depan (pintu dalam & meja packing), `zA=fz-5,18` lorong forklift dalam (sumbu x), `zB=zA-2,78` baris rak (membelakangi dinding), `lane=zA-1,85` lajur picker, `front=zF-0,95` lajur depan. `LV=[0,1.25,2.5]` (tinggi balok di atas lantai PH; ruang bersih BGR-01 hanya 3,6 m, jadi `rkFits(s,r,p)` di b_layout menolak palet 3 lapis di level teratas BGR-01; `rkFreeLocs(s,p)` memakainya). Kolom tiap 1,42 m dari `-W/2+1` sampai `W/2-4,2` (ujung timur = parkir & charger RT, `home`). `innerSlot` = record `slots` dengan `inner:true`, `spot` (luar, forklift dock, hanya pintu) dan `ispot/pre` (dalam, RT); disimpan di `s.islots` (BUKAN `s.slots`): `rk.dm` pintu masuk `-xd`, `rk.dk` pintu keluar `+xd`, `rk.pk[2]` meja packing. `buildRacks` membuat record `racks` (`code A-kk-l`, `role pick|reserve`, `spot/pre`) + palet awal dari `rng(idx*977+71)` (bukan R site, supaya nama pekerja tetap). `rackCrew` (di akhir `populateSite`): forklift `role:'reach'` `RT-01` (`restIdx=forkCount`, ikut `s.forks`) + 2 orang `role:'Picker'`, `plan:'orderpick'`, `y=PH`, hidden `pack`,`zw`; `s.rk.pick`.
- c_sim blok "v48" (sebelum "shift kerja"): `WRAND=rng(SEED^0x5A17C0DE)` untuk semua keputusan acak di dalam gudang (turunan SEED, tetap bisa diulang; dipisah dari RAND supaya keputusan gudang tidak menggeser urutan acak truk/lalu lintas). `rkStock`, `rkFreeLocs`, `rkStageFull` (staging ≥ 50%), `rkCanFeed` (truk muat tidak `starve` selama rak bisa mengisi), `rkOutNeed` (kebutuhan palet truk muat di/menuju gudang dikurangi yang tersedia), `rkDoorClear` (tidak ada forklift dock < 2,1 m dari spot luar pintu). `rtJob` prioritas: DM menunggu > 45 dtk (`rk.dmT`) → palet pesanan siap → ambil palet utuh (`rkOutNeed>0`) → putaway → isi ulang lokasi picking (kolom sama dulu). `rtDecide` (dipanggil dari `decide` bila `f.role==='reach'`), `rtStart` (`rtGo` = `rot` di tempat lalu jalan di lorong ke `pre`, angkat, maju pelan ke `spot`; `rtOut` mundur; `rtHome`), `rtDone` (putaway menambah `putToday`; ambil/pesanan menandai `P.out`). Aksi baru `rot` di `forkStep` (`f.rotating`), laju angkat RT 0,7 m/s, look-ahead RT mencakup `rk.pick`.
- Aturan lorong: `rk.hold` (RT memegang), `rk.want` (RT minta), `rk.inZone` (Set picker di zona). Picker memakai `zoneIn` (aksi `until`, menandai `p.zw` saat menunggu) dan `zoneOut`; semua jalan di luar posisi berdiri di meja packing adalah zona. RT mulai hanya bila `inZone` kosong, memberi giliran 6 dtk (`rk.since`) bila ada `zw`. RT selalu kembali ke `home` lalu melepas lorong. Posisi berdiri picker (`stand`, 1 m di timur meja) aman dari RT di semua slot depan (sudah dihitung dengan `FORK_CIRC`).
- `PLANS.orderpick`: serah terima shift sendiri (dikecualikan dari `shiftTick`), istirahat di meja saat gelombang makannya, palet kosong → `rkNewOrder` (`order:ORD-51201..`, `need` 4–8 baris) → tiap baris `rkTake` (kurangi `qty` palet lokasi picking & `inv.qty`; palet habis dihapus + log) dan `rkPut` → wrapping (`packing='white'`) → meja label → `ready`. `rkOrderWant` = < 3 palet pesanan di jalur keluar; selain itu cycle count / siaga.
- Forklift dock: `findJob` memuat dari `rk.dk` lebih dulu dan membongkar ke `rk.dm` bila `rkStageFull`; `xferJob`/`startXfer` saat senggang (DK → staging bila tidak ada truk muat di dock; staging → DM bila ≥3 palet biasa dan staging ≥ 50%). Reservasi pintu dilepas di akhir tugas (forklift sudah mundur). `planMode` memakai kelonggaran rak ±3 (`rf`,`rr`). `forkLunch` tidak berlaku untuk RT dan membagi slot hanya di antara forklift dock.
- Pemeriksa baru: `aisleShare`, `rackLoc`, `whStall` (29 di Node). Metrik `warehouse[]` per gudang.
- Perbaikan umum (berlaku semua gudang): `personStep` menyimpan `a.st` dan membuang titik rute yang sudah dilewati sebelum menghitung ulang jalur setelah memberi jalan (dulu kembali ke titik pertama dan memotong halaman), arah menyingkir ke sisi yang jauh dari truk/forklift; `crewWalk` membatalkan jalan memutar (`d.detN`, `d.detOf`) bila truk yang diputari mulai berjalan, dan menyingkir ke samping truk yang berjalan.
- View (d_part2): cangkang gedung dipisah. Di blok gedung `swall`/`SHW`/`SHT`/`SHG` + `shell` (Group) menggantikan `wall`/`WP`/`TP`/`GLS` untuk dinding tinggi, atap, fasad, kusen & pintu dock, lampu dock, `INT`, papan nama, `bpk`. Yang tetap: plinth fasad, annex, kontainer, lantai fasad. Gedung ber-rak punya bukaan pintu dalam di `edges` (`IDH=2,35`, ambang atas `DW`), papan nama 2,4×0,75 di `H-0,45`. `buildRackView(s,g,shell)`: lantai, rak (`RK`), label lokasi (`rackLabelTex`, level 0 di lantai), pick box per lokasi (`tagRef 'racks'`), marka (`IN`, noTheme), meja packing, tumpukan palet kosong, meja label, kusen pintu dalam (`SX` di shell), dinding pendek `stub`. `View.shells` + `syncShells(dt)` (di `syncView`): t 1=tertutup, cangkang mengecil `scale.y` lalu disembunyikan; pick box gedung ada di dalam cangkang sehingga `recordAt` melewatinya saat terbuka. `palletTarget` tipe `rack`; mesh palet dibangun ulang bila `packing|layers` berubah (`v.shape`, `View.reselect`). `makeForklift('reach')` + `m.stage` (tiang dalam naik bila `lift>1,55`). Pool palet diperbesar (base 620, box 5800, tape 5000, blob 1250, film 600).
- UI (e_ui): `INSIDE={mode:auto|on|off,inside(rec),want(s),open(s),cycle()}`; otomatis terbuka bila `cam.zoom≥1,2` dan target < max(16, 0,9·W) m dari gedung, atau `sel` ada di dalam. Tombol `#insideBtn` (titik mode `.imode`). `rackBlock(s)` + `rackMap(s)` (SVG, sel `data-sel`), panel `rack`, palet pesanan, picker, RT; `palletWhere` untuk pintu dalam/meja packing/rak; `select` rak berisi → paletnya; `worldPos` rak; tab tabel `racks`; pencarian kode lokasi; shot sinematik `rak<site>`/`picking<site>`. `?debug` → `__L.ff(detik)` mempercepat simulasi tanpa render (uji visual), `__L.INSIDE`.
- i18n: ±110 entri di blok "v48" `a_i18n_en.js`. Kode pintu `DM`/`DK` tidak ditokenkan `I18N_TOK`, jadi teks yang memuatnya ditulis lengkap.

**Perubahan v47.1 (28 Nov 2026), sorot lampu depan realistis (hanya tampilan)**: d_part2 `BEAM_W=12`, `BEAM_L=34`, `beamTex` 128×512 dibuat per piksel (dua lampu di x ±0,72; kerucut gauss sudut σ 0,36 rad ke kiri/bahu jalan dan 0,24 ke kanan, jangkauan kiri 0,97·L dan kanan 0,72·L, `smoothstep(0,2..2,8)` dekat bemper, peluruhan eksponensial). **Baris atas kanvas = bemper** (PlaneGeometry di-rotateX(-π/2) lalu translate +L/2), kanan kanvas = +x lokal = kiri kendaraan. Parameter `beam` di `veh()` kini skala (truk 1, mobil 0,72, 0 = mati) dan dipasang ke `_vs`. Opasitas `0,28·L`.

**Perubahan v47 (28 Nov 2026), Stasiun Cibinong hidup (hanya tampilan, sidik jari 22 skenario regresi sama dengan v46)**:
- d_part2 (pengganti `railTex`..`syncRail`): `railTex(text,sub,W)` mengecilkan huruf bila nama terlalu panjang; `stnTex` papan petunjuk. `STN={PT,FL,CY:5.6,CX:64,peds,pool,side,ojek,vend,fixed}`; `PT`=lantai peron (TOP+1,08), `FL`=lantai concourse (CY+0,4). Konstanta: `ST_OPEN` (lubang tangga peron [-34,-26] & [26,34], sisi luar offset 5,45..6,85), `ST_COLX`, `ST_BENCH`, `ST_DOORX`/`ST_DOORS` (x pintu saat kereta berhenti di x=0), `ST_MAIN` (tangga x -1,35 / eskalator x 1,35, z -45,2..-55,2), `ST_SIDE` (jejak sama dengan `STATION_STAIRS`: flight xf→xt lalu bordes ke ±CX), `ST_BLDG` (pintu gedung kantor blok 0,-1), `ST_OJX`, `ST_CART`. `railSvc(h)` = KRL beroperasi kecuali 00.30–04.15; diputuskan per putaran jadwal (`tr.cyc`, `tr.on`).
- `buildRailView`: peron dipecah di sekitar lubang (`seg`), concourse kaca (`WIN` + `View.nightMats`), tangga & eskalator (kemiringan: tangga utama `rx=-sl`, tangga samping `rz=d*sl` dengan d = arah naik), plaza utara (parkir motor `bike()`, pangkalan ojek, gerobak, lampu), papan via `sign()`. Daun pintu kereta: `R.leaves` 4 InstancedMesh (sisi × arah geser), digeser `tr.door` hanya di sisi peron (`face`).
- Kehidupan: `initStation()` dipanggil di `bindEntities` setelah `initBirds` (rig dibuat setelah `peoplePools(...+ST_RIGS())`). Penumpang = antrean langkah `{t:'at'|'walk'|'hide'|'idle'|'sit'|'wait'|'fn'}` dijalankan `stRun`; langkah `fn` yang menambah rantai di akhir memakai `p.q.push`. `stArrive` (plaza/samping/concourse → lubang peron → titik tunggu, 70% di samping pintu), `stWaitSteps` (naik saat `tr.door>0,85` dan sisa berhenti > 6,2 dtk), `stAlight` (saat pintu terbuka), `stPlazaDest` (ojek/gerobak/parkir/gedung/tepi plaza). `stDemand(h)` = jumlah menunggu/turun/laju datang. 30% pool disisakan untuk penumpang turun. `stOjek` (base→mount→out→away→back). `syncStation(dt)` dipanggil setelah `syncRail` di `syncView`. Performa: `stDraw` memeriksa frustum per figur, animasi selang-seling saat `cam.zoom<1,15`.
- `stationInfo(x,z)` (tooltip, e_ui `stationAt` mencek bidang lantai peron lalu tanah), `krlTitle(tr,ph)`, `stationTexts()` (dipakai `runLangTest`). Shot sinematik `peron`, `plaza`, `ojek`; shot boleh punya `theta`.
- d_part1 `buildCityView`: `inStation(x,z)` melewati pohon (R() tetap dipanggil) dan lampu di jejak tangga samping; `CITY_TREES`, `CITY_BLDG` dicatat. `?debug` → `window.__L` kini juga memuat `cam, RAIL, STN, syncRail, syncStation, setTimeMode, setWeather, syncView, CITY_TREES, CITY_BLDG` (uji visual: set `RAIL.t` lalu panggil `syncRail/syncStation` berulang, karena di SwiftShader waktu kereta berjalan lambat).
- a_i18n: `i18nOut()` = himpunan keluaran Inggris; teks/pola yang sudah Inggris tidak diterjemahkan ulang (cache `I18N.made` dinaikkan ke 20.000). `runLangTest` kini memanggil `stationTexts()`, `cineCandidates()`, dan `storyFrame` (kind arrive & lainnya) tiap truk aktif.
- Catatan kamera: `camera.lookAt(target.x,0,target.z)`, jadi untuk membingkai benda setinggi H, geser target sejauh H/tan(phi) menjauhi kamera (lihat shot `peron`).

**Perubahan v46 (28 Nov 2026), bahasa Inggris (hanya tampilan, sidik jari 22 skenario regresi sama dengan v45.1)**:
- build.mjs: urutan rakit `shell.html, a_core.js, a_i18n.js, a_i18n_en.js, b_layout.js, c_sim.js, d_part1.js, d_part2.js, e_ui.js`.
- a_i18n.js: `LANG` (`?lang=` > `localStorage['lumbung.lang']` > `id`), `EN`, `I18N` (cache `made`, `miss`), `I18N_ATTR=['title','aria-label','placeholder','alt','data-tip']`. `i18nNames()` membangun regex nama data (kota, pelanggan, sopir, pekerja, carrier, `SITE_CONFIG`, `STORE_CONFIG`, nama jalan, record Store). `I18N_TOK` menukar ID (`TRK-3104`, `BGR-01-B2`), kode lot/slot, plat, jam, bulan, dan angka dengan `{n}`; `i18nTemplate` → kunci; `trCore` mencari persis → templat → dipecah di ` · `, ` → `, `, `, `: `. `trText(s)` (= `T`) juga mengubah format angka (1.303 → 1,303) dan `i18nOne` ("1 trucks" → "1 truck"). `i18nStart()` memasang `html lang="en"`, menerjemahkan body, lalu MutationObserver (childList, characterData, atribut di `I18N_ATTR`). Elemen `[data-noi18n]` dilewati (JSON data mentah, pilihan bahasa, hasil pencarian yang sudah diterjemahkan sendiri). `setLang(l)` menyimpan lalu memuat ulang tanpa `?lang`.
- a_i18n_en.js: `I18N_NAMES` (jenis & nama gudang/toko, barang, kota) dan `I18N_EN` (±650 entri, dikelompokkan per bagian UI), diakhiri `i18nStart()`. **Teks UI baru wajib ditambahkan di sini**, kalau tidak `?ujibahasa` di CI gagal.
- d_part1/d_part2: semua `fillText` kanvas dibungkus `T()` (papan nama, AREA TUNGGU, gantry tol, JALUR TRUK, slogan trailer).
- e_ui: `#langBtn` (shell.html, sebelum `#themeBtn`), baris `[data-lang]` di menu Waktu & cuaca, `searchIndex`/`renderResults` memakai `T()`, `<pre data-noi18n>` untuk data mentah. `runLangTest()` (`?ujibahasa&menit=n`): menjelajah semua gudang & entitas, data mentah, tabel, menu, notifikasi, pencarian, tur, foto, sinematik, enam cuaca (`alertsTick(5)`), semua mode jam, lalu n menit siklus cepat dengan aksi peringatan; hasil `window.__ujibahasa={pass,lang,miss,views,galat}`. Tur otomatis tidak jalan saat `ujibahasa`. Perbaikan `drawLabels`: dock toko mencari site di `stores` juga.
- tests/uji-browser.mjs: uji ke-5 `?lang=en&ujibahasa` (env `MENIT_BAHASA`, bawaan 3).

**Perubahan v45.1 (28 Nov 2026), uji otomatis**: `.github/workflows/uji.yml` (rakit: `index.html` harus sama dengan hasil build; regresi 22 skenario dibagi 4 mesin; browser via Playwright Chromium). `tests/regresi.mjs` (`npm run uji`, `--perbarui`, `--bagian k/n`, `--tanpa-sidik`, `--paralel n`) membandingkan sidik jari dengan `tests/sidik-jari.json`: **perubahan yang mengubah perilaku simulasi wajib menjalankan `--perbarui` dan menyebutnya di CHANGELOG**; perubahan tampilan tidak boleh mengubah file itu. `tests/uji-browser.mjs` (`npm run uji:browser`, env `CHROME_PATH`, `THREE_LOKAL`, `MENIT/SEED/JAM`) juga memastikan sidik jari `?selftest` sama dengan harness Node. Skenario baru `15 11 17.9`, `15 12 5.9` (ganti shift); pagi (07.00) dan sore (17.24) identik untuk seed yang sama karena keduanya jam sibuk & shift pagi.

**Perubahan v45 (28 Nov 2026), performa & sisa temuan audit (simulasi tidak berubah: sidik jari 20 skenario regresi sama dengan v44.2)**:
- e_ui (sebelum `frame`): `PERF` = batas 60 fps berjadwal (`PERF.drawn`, frame dilewati bila `now < drawn+16,67-2`; tidak berlaku saat `SIM_PAUSED`), `perfTick(rdt)` tiap 2 dtk: rata-rata > 26 ms → `perfSetPR(pr-0,25)` sampai `PERF.min` (1 desktop, 0,75 `LOWP`), lalu shadow map dibagi dua (min 1024, `sun.shadow.map` di-dispose); < 20 ms tiga kali → naik lagi sampai `PERF.base`. Abaikan frame > 0,25 dtk dan tab tersembunyi. `?hq` mematikan. Status di `window.__perf`.
- d_part1: rig orang (`makePerson`) memakai `g.updateMatrixWorld=rigUMW` yang hanya jalan bila `RIG_OWN` (dipasang di `updatePerson`). Jadi traversal renderer melewati ±2.600 node rig. `updatePerson` langsung keluar bila figur sudah tersembunyi (`rig.shown`), dan menyetel `rig.g.visible` supaya figur tersembunyi tidak bisa diklik. **Objek yang ditempel ke rig (mis. `selVis`) matriksnya hanya dihitung di `updatePerson`.**
- d_part1: geometri orang `PSEG/PRAD/PSPH` + `pCap` (desktop 5/10/12, `LOWP` 4/8/10); `gCap(r,len,seg,rad)` kini menerima jumlah segmen radial. `LOWP`: kardus palet & film tanpa sudut membulat, `gR` dengan r ≥ 0,12 memakai 3 segmen (bukan 5).
- d_part2: `sitesOnScreen()` (frustum vs bola 75 m di `s.ox/s.oz`); staf gudang yang gudangnya di luar layar dilewati di `syncView` (`v.off`, saat kembali `v.rx=null` → posisi disamakan). Warga kota tetap dianimasikan.
- e_ui: label peta `tagSet(el,cls,html)`/`tagShow(el,on)` + posisi dibulatkan 0,5 px, hanya menulis DOM bila berubah. Hover kanvas: satu listener (`canvas.classList` `hover`) dengan satu raycast.
- e_ui startup: `breathe(pct,msg,force)` memberi napas ke browser tiap ±40 ms selama pemanasan (tiap 25 langkah) dan di antara `buildCityView`/`buildOutskirts`/`buildSiteView`/sisanya; teks & lebar `.lbar em` jadi progres. `holdKeys` (capture) menahan keydown selama memuat karena handler lain bisa menyentuh `let` yang belum terdefinisi. Jumlah & urutan langkah sama dengan harness.
- c_sim: `invMove(site,pid,±1)` dipanggil bersama `stockDelta∓1` di muat/bongkar forklift; `applyRestock` menambah `ceil(restock/UNIT_PER_PALLET)` palet. Barang dari gudang lain = baris `extra` (maks `INV_MAX` 8), dibuang saat 0, tidak diperingatkan. b_layout `newPallet` hanya memilih barang inti (`!extra`), jumlah panggilan R() sama.
- e_ui: notifikasi `notifHtml`/`notifPress`/`notifDirty`; toast `when=simNow()` dan peringatan kritis memakai `a.t`; `if(cine.on){}` diganti kondisi eksplisit; `?debug` → `window.__L={renderer,scene,camera,View,Store}`. Tanda perkiraan: KPI tepat waktu `perkiraan · demo` + `title`, kolom tabel, ± di ETA & langkah pelacakan, chip inventori Titipan/Retur.
- Harness Node mencetak `stok` per gudang (palet + unit per barang).
- Hasil ukur (Chrome headless + SwiftShader, jadi angka absolut tidak mewakili perangkat nyata): segitiga per frame 1,84 juta → 1,51 juta (desktop) / 1,15 juta (profil HP); waktu callback frame JS median 8,6 → 7,1 ms (profil HP); perubahan DOM label 854 → 0 per 60 frame.

**Perubahan v44 (24 Okt 2026), gaya peta realistis (hanya tampilan, sidik jari `26dd78b3` untuk `3 7 siang` tetap)**:
- a_core: `LOOK.real` (bawaan true; `localStorage['lumbung.look']='classic'` atau `?look=classic|real`), `LK(classic,real)`. Dibaca sekali saat startup; tombol `[data-look]` di menu Waktu & Cuaca menyimpan pilihan lalu memuat ulang halaman.
- d_part1: `REAL_TOK` + `tokColor(v)` (token tanah/jalan tidak ikut tema UI), `REAL_PAL` (Map warna klasik → realistis, dipakai di `Parts.add` untuk warna khas apron/rumput/daun/batang/platform), `Parts.addR` (rotasi YXZ), ACES tone mapping exposure 0,9, `FACADES`/`FACADE(x,z)` (warna fasad dari posisi, bukan R(), supaya tata letak sama di dua gaya), `gIco`, `gCylT`, `hsh(x,z,k)`, `TREE_G`, `realTree(P,x,z,s,kind,ox,oz)` (kind 0 kanopi gumpal, 1 palem). Pohon kota/site/toko/Jalan Lingkar memakai `realTree` di gaya realistis; pemanggilan `R()` dipertahankan supaya urutan acak tata letak tidak bergeser.
- d_part1 akhir: `RICE_TEX`, `HOUSE_TEX`, `HOUSE_GLOW`, `outskirtsBlocked(x,z,m)` (kota, Jalan Lingkar & tol, gerbang tol, penghubung, `CAR_H`/`CAR_V`, rel `RAIL.z`), `buildOutskirts()` (dipanggil di startup setelah `buildCityView`): petak 48×40 m dari x −708..708, z −540..560 → sawah (Parts + RICE_TEX, petak air terpisah roughness 0,12), kampung (rumah InstancedMesh badan + atap ExtrudeGeometry, `instanceColor`, jendela malam via `View.nightMats`), kebun. Pohon = InstancedMesh batang (silinder 5 sisi tanpa tutup) + kanopi ikosahedron kasar ×2. `dens` 0,45 di LOWP, tanpa bayangan di LOWP. Rumah & pohon masuk `View.clutter`.
- d_part2: `DAYKEYS_R` (dipakai `dayAt` bila realistis), `envTarget` memperjauh kabut cerah ×1,35 dan lampu isi 0,06. `GFX_U={uReal,uWet,uSky}` + `GFX_NOISE`/`GFX_COLOR` disuntik di `cloudShader`: varying `vNW` (normal dunia), `gUp` = bidang menghadap atas di y<0,9 m; butiran (memudar 70–190 m dari kamera), bercak, noda; saat `uWet` permukaan digelapkan, roughness turun, genangan (`gPud`) dari fbm besar + `indirectSpecular` warna langit. `ENV.wet` (naik τ15 dtk, turun τ110 dtk) di `updateWeather`. `RIPPLE` (InstancedMesh cincin aditif di sekitar `cam.target`, kedua gaya). `TIRE_TEX`, `OIL_TEX`, `groundDecals(g,s)` di akhir `buildSiteView` (gaya realistis).
- e_ui: `applyTheme` tidak menyetel `uDark` dan clear color/kabut dari token di gaya realistis.

**Perubahan v43 (20 Okt 2026), analitik dock (hanya mengukur, sidik jari simulasi tetap `26dd78b3` untuk `3 7 siang`)**:
- c_sim.js (blok "v43" setelah `kpiOnPull`): `DOCK_BUSY` (reverse/docked/pull), `initDockStats(site,m)` → `m.dk={h,n,hours[24]{w,occ[n],seed,pw},mins[60]{k,w,occ[n]},waits[≤16]{id,mode,bay,min},bay[n]{n,sum},seedH}`. Riwayat perkiraan dari `rng(SEED^strHash(id+'#dock'))`, bukan RAND. `dockTick(site,m,dt)` dipanggil di akhir `metricsTick`: isi bucket jam (`m.h`) & irisan menit (`floor(site.t/60)%60`), dan pasang `t.gateT` (hidden) saat truk di `gate`; dibersihkan di away/transfer/depart. `kpiOnDock` mencatat tunggu `site.t-t.gateT`; `kpiOnPull` menambah `bay` ke entri dwell dan akumulasi `dk.bay[i]`. `dockHourPct(b,i)`, `quant(a,p)`, `dockSummary(site)` → `{windowMin,occupancyPct,medianWaitMin,p90WaitMin,waitSamples,busiestDockId,bays[{dockId,label,occupancyPct,trucksToday,avgDwellMin}]}` (ikut `SCHEMA.sites.dockStats`).
- `kpiUnwarm(hours,h,seed)`: saat jam berganti, bucket yang tidak pernah menerima data setelah pemanasan (`pw` hanya dipasang bila `!LUNCH_HOLD`) dikembalikan ke salinan perkiraan (`m.seedH`, `dk.seedH`). Berlaku juga untuk `m.hours` KPI v31.
- e_ui.js (sebelum `HEAT_RAMP`): `niceMax`, `fpct`, `bayTag`/`bayRole` (crossdock ↓/↑), `dockGrid(s,only)` (SVG bay × 24 jam, opasitas = persen, `.dcell.sd` perkiraan, `.dnow` kolom jam berjalan, sel `.khit` punya `data-sel` dock + `data-tip`), `dockBlock(s)` (di panel gudang setelah `kpiBlock`: `.dtiles`, kartu peta + jam puncak (bucket ≥120 dtk), kartu tunggu `kBars`, tabel `.dtab`), `bayBlock(e)` (panel dock). `TABLES.docks` +2 kolom. CSS di shell.html blok "v43 · Analitik dock".
- Harness Node mencetak `dock` per site. Pemeriksa `kpi` memvalidasi okupansi 0..100 dan tunggu ≥ 0.

**Perubahan v42.2 (20 Okt 2026), logo resmi (hanya tampilan)**: `LOGO_SRC` (data URI PNG 256 px, 48 warna) + `LOGO_IMG`, `logoReady`, `drawLogo(ctx,cx,cy,size)`, `logoTex(w,h,draw)` di d_part1 tepat sebelum `canvasTex`. `logoTex` = `canvasTex` yang menggambar ulang dan `needsUpdate` saat `LOGO_IMG` selesai didekode (data URI tetap asinkron). Dipakai `roofDecal`, `signTex`, dan `trailerTex` khusus `car.name==='Lumbung'` (armada mitra tetap ikon rumah generik). Logo di sisi trailer tertutup daun pintu belakang saat truk di dock (pintu terlipat ke sisi), terlihat saat truk berjalan. shell.html: favicon PNG 64 px data URI, `apple-touch-icon` dan `og:image` ke `/assets/…`, `.brand-logo` (32 px) di bilah atas, `.splash-logo` (72 px, data URI 128 px) di layar pemuatan, `#tour .tlogo` (langkah pertama & terakhir). e_ui `takePhoto` menggambar logo sebelum teks "Lumbung". `build.mjs` menyalin `assets/*` ke `public/assets/`. Sumber logo: `assets/lumbung-logo.png` 512 px; untuk mengganti logo, buat ulang ketiga data URI (64/128/256) dari file itu.

**Perubahan v42.1 (20 Okt 2026), warga memutari tangga stasiun**: `STATION_STAIRS` (c_sim, sebelum `initCityWalkers`, koordinat dunia: tangga 62..82 di z −31,9 dan −44,1 + kolom 2,6 m) dan `stairDetour(pts,cz)`: ruas rute `loop` yang melewati tangga mendapat 4 titik tambahan (masuk ±2,3 m ke dalam blok, lewat, kembali). Titik sudut asli tetap objek yang sama, jadi `ri` awal dicari dengan `route.indexOf(corner)`. Hanya blok (−1,−1) yang terkena. Jejak tangga di `buildRailView` (d_part2) dan `STATION_STAIRS` harus diubah bersamaan. Sidik jari simulasi berubah (posisi warga), uji keselamatan tetap lulus.

**Perubahan v42 (20 Okt 2026), gerak manusia alami & burung (hanya tampilan)**:
- `animPerson` (d_part2) ditulis ulang. `spr(o,k,target,w,dt)` = pegas teredam kritis bentuk tertutup (state kecepatan di `o.userData.sv`), menggantikan `jl` (masih ada, tidak dipakai). Kekakuan per kelompok: kaki `lerp(9,26,w)`, lengan `lerp(7.5,17,w)`, badan `lerp(7,14,w)`, kepala 6. Posisi & arah tampilan `v.rx/v.rz/v.rh` dihaluskan (posisi `1-e^(-16dt)`, arah maks 6,5 rad/dtk saat berjalan, 4,2 saat diam; lompat >2,5 m langsung disamakan). **Rig yang dipakai ulang di tempat jauh harus `v.rx=null`** (sudah di rig sopir saat muncul).
- `P` = pose aktif atau pose terakhir saat memudar (`v.lastPose`), jadi lengan tidak meloncat saat pose berakhir. Pose: clipboard (menulis `wr` bergantian dengan melihat), point, look (tangan di belakang punggung + memindai), phone (tangan lain di pinggang, kepala miring), chat (dua tangan + angguk), sitchat, makan (`eat` = `sitchat` + `p.lunch.phase==='eat'`: siklus suap `bite`), drink, push (petugas kantin memotong/mengaduk), sit. Diam: `nz()` untuk memindah tumpuan (`ws`) dan menoleh (`gl`), napas.
- Burung: blok "v42" sebelum "v34: lampu sinyal". `BIRD`, `birdPools` (badan & sayap InstPool dengan `instanceColor`, sayap DoubleSide dicerminkan skala −x), `mkBird`, `drawBird(b,wingA)` (sayap: Euler `YZX` = lipat ke belakang `b.open` lalu kepak), `wingOf` (kepak/melayang), `birdSpots(s)` (tanah: timur-selatan kantin & depan Pos Sopir; tengger: 6 titik di atas balok depan kanopi kantin, y 3,14), `initBirds` (dipanggil di `bindEntities` setelah `initStaffMotos`), `birdThreat` (orang, forklift, truk, sopir, motor staf, ojol dalam 3,4 m), `birdTakeoff` (busur parabola, jeda acak, suara `flutter` bila dekat kamera), `syncBirds(dt)` (akhir `syncView`). Kawanan kota: 4 lintasan Lissajous angka delapan 15–22 m, pulang saat malam (`ENV.cur.n>0,55`)/hujan/badai pasir. Merpati bertengger saat malam/hujan. Waktu burung = waktu tampilan (`BIRD.t`).
- e_ui `sndOneShot('flutter')`: noise bandpass 1,1 kHz berdenyut 9 kali.
- Catatan uji Playwright: mode jam bawaan `live` memakai jam WIB nyata; tes subuh/malam membuat burung bertengger. Set `setTimeMode('pagi')` dulu.

**Perubahan v41 (20 Okt 2026), motor staf & ojol (hanya tampilan, simulasi tidak berubah)**:
- d_part2.js awal: `LOTS` + `staffLot(s)` → `{X,fz,CZ,GX,zg,rows,slots[8],out,door,walkX,walkZ,ojol}` (lokal site). Pintu belakang di `GX=W/2+17,8` (jauh dari tiang lampu x=21,75), slot parkir `x=X+12,2..15,8` di baris `CZ-4,8` & `CZ-7,0` (utara kantin), pintu staf `(X-2, -fz)`. `buildSiteView`: tiang & papan pintu belakang, jalur bermarka, area parkir beratap (atap `GLS` tembus pandang), pintu staf; pagar utara dipotong `GX±1,7`; pohon dan semak baris pagar dilewati di celah itu.
- Blok "v41" setelah `syncBreakdowns`: `SM` (state), `SM_IN={pagi:5.70,malam:17.70}`, `SM_OUT={pagi:18.06,malam:6.06}`, warna jaket/helm/motor, `smPools()` (InstPool motor dengan `instanceColor` + pool ojol dengan tas), `initStaffMotos()` (dipanggil di `bindEntities`; 8 motor/gudang, 4 rig pengendara + 1 rig ojol), `smMove`, `smArrivePath`, `smWalkPath`, `syncStaffMotos(dt)` (di akhir `syncView`). Status motor: `away`/`arrive`/`parked`/`leave` dengan sub-animasi `ride`→`off`→`walk` (datang) atau `walk`→`on`→`ride` (pulang). Bila tidak ada rig bebas, motor menunggu giliran (tidak teleport). Lompatan jam (`dh<0` atau `>0,2` jam) → keadaan disamakan tanpa animasi. Ojol dipicu saat jam melewati 12.00/12.30/00.00/00.30.
- `peoplePools(people+trucks+36)` di `bindEntities` (dua tempat). Tanpa ini pool penuh dan bagian tubuh figur hilang (`window.__poolWarned`).
- UI: `staffMotoInfo(s)` → baris chip "Ganti shift" di panel gudang, "ojol mengantar makanan" di `lunchInfo`, shot sinematik `motor<site>`/`ojol<site>` dengan `rec` getter posisi live.
- Gunung Salak tidak dibuat: kamera selalu menunduk ≥25° (phi 0,66, FOV 26), jadi cakrawala tidak pernah terlihat dan gunung sejauh apa pun tertutup tanah.

**Perubahan v40 (20 Okt 2026), tema gelap manual & tur perkenalan (hanya tampilan, sidik jari simulasi sama dengan v39)**:
- Tema: `THEME.pref` (`auto`/`light`/`dark`, `localStorage['lumbung.theme']`), `MQ_DARK`, `isDark()` di a_core.js (setelah `cssVar`). Skrip kecil di `<head>` shell.html memasang `data-theme` sebelum CSS dibaca. CSS memakai pola lama (blok `@media (prefers-color-scheme:dark){:root:not([data-theme="light"])…}` + `:root[data-theme="dark"]`), sekarang dengan token baru: `--sim-*`, `--shift-*`, `--shiftn-*`, `--dicy-*`, `--dict-*`, `--storm-*`, `--neg`, `--toggle-off`, `--kic-a/b`, `--load-a/b`, `--lbar`, `--bad-bg/ink`, `--sd`, `--al-line`, `--panel-line`, `--ok-ink`, `--kramp`, dan `color-scheme`. **Jangan menulis warna terang langsung di CSS komponen**; tambahkan token di ketiga blok.
- `applyTheme(pref,save)` (e_ui, dekat akhir): `data-theme`, simpan, `THEME_U.want`, warnai ulang `THEMED`, clear color & fog, `meta[name=theme-color]`, `#themeBtn`, `refreshUI`. `MQ_DARK` change → `applyTheme('auto',false)` bila pref auto. Peta panas KPI memakai `isDark()`.
- Scene: `THEME_U={uDark,want}` (d_part2, sebelum `cloudShader`). `cloudShader` (onBeforeCompile di prototipe MeshStandardMaterial) menambah uniform `uDark` (bersama) dan `uThemeK` (per material, 0 bila `material.userData.noTheme`), lalu setelah `#include <color_fragment>` memetakan warna netral terang (luminans ≥0,3, saturasi rendah) ke biru tua sesuai terangnya. `uDark` dianimasikan di `updateWeather`. d_part1: `THEMED` + `themedMat(var,opts)` untuk tanah/jalan bertoken (warnanya diganti saat tema berubah), `noTheme(mesh)` untuk marka (LN kota/site/toko, MK panah lajur).
- `.detail{clip-path:inset(0 round var(--r-lg))}`: area gulir panel detail kadang tergambar hitam di luar panel (kotak hitam di bawah panel di mode gelap / setelah ganti tema).
- Tur: `TOUR_STEPS` (title, body, `bodyM` ponsel, `t`=daftar selektor alternatif, `hint:'map'`), `startTour` (langkah dengan target tak terlihat dibuang), `tourGo`, `tourPlace` (rAF: sorotan `.tspot` dengan box-shadow 9999px + kartu `.tcard` di bawah/atas/samping target, dijepit ke layar), `endTour` (`localStorage['lumbung.tour']='1'`). Keydown capture: panah/Enter/Esc/Tab selama tur dan memblok pintasan lain; `?` membuka tur. Otomatis 1,4 dtk setelah startup untuk pengunjung pertama, kecuali `?selftest`, `?notour`, putar ulang, foto, sinematik. Playwright: set `localStorage['lumbung.tour']='1'` atau pakai `?notour`.

**Perubahan v39 (19 Okt 2026), istirahat makan & kantin**:
- c_sim.js (setelah `walkTo`): `LUNCH={pagi:{h0:12},malam:{h0:0}}`, `lunchNow(h)` → `{key,L,d,wave}` (d = jam sejak mulai, wave 0/1 per 30 mnt), `LUNCH_HOLD` (true selama pemanasan startup di e_ui & harness, karena jam bawaan 12 = jam makan). `canteen(s)`: kantin di `x=W/2+15,6`, `z=-fz-9,5` (lokal), 8 kursi (`seats` {x,z,h,aisle}), `counter`, `staff[2]`, `entry`, `lane=W/2+13,6`; di-cache `s.cant`. `lunchVia(s,p)` jalur dari area kerja ke pintu kantin (QC lewat `x=W/2+7`). Orang dengan `lunchSeat` (operator gudang ×2, QC) di `populateSite`: `lunchWant` → `lunchPlan` (jalan, ambil makanan, duduk `sitchat` dengan aksi `until` sampai gelombangnya lewat dan minimal 15 dtk) → `lunchBack`. `p.lunch={key,phase:'go'|'eat'|'back',t0,via}`, `p.lunchDone`. Bila antrean aksi habis saat `p.lunch` masih ada (mis. serah terima shift memotong), `personStep` memanggil `lunchBack(…,true)`.
- Pejalan kaki ke/dari kantin hanya antre di belakang orang yang berjalan searah (orang diam dilewati).
- Forklift: `forkLunch(site,f)` → slot `floor(d·n)` = `restIdx` (satu per gudang, bergiliran, tidak untuk robotic/toko). `decide` memarkir forklift di stasiunnya dan menandai `f.lunch`; `forkStep` melepasnya saat slot berakhir. `findJob` tetap untuk forklift lain. Kasus `away`: truk tanpa bay tidak di-dispatch ke area tunggu selama ada `f.lunch` di site itu (tanpa ini `30 11 siang` gagal `roadQueue` di BGR-01 yang hanya punya 2 forklift).
- `lunchTick(site)` (dipanggil setelah `shiftTick`) menulis log saat mulai/ganti gelombang/selesai. `PLANS.canteen` = 'Petugas kantin' (seragam putih, topi merah; dikecualikan dari `PROFILE_UNIFORM`).
- Perbaikan `stepTraffic`: mobil hanya boleh `jRequest` bila mobil di depannya (`lead`) sudah lewat persimpangan atau sedang memegangnya. Sebelumnya lead yang `jDequeue` (mengalah ke zebra) membuat mobil di belakang merebut klaim → saling kunci (terlihat di `13 7 malam` dengan urutan RNG v39).
- Perbaikan `personStep` (walk): `a.bt` waktu tertahan; >1,5 dtk dan berhadapan dengan pejalan yang juga tertahan → yang `id`-nya lebih besar menyisip aksi jalan 0,9 m ke samping + idle 1,6 dtk; >6 dtk tertahan oleh apa pun → menyingkir juga. Dua operator gudang dulu saling tunggu selamanya di 4 dari 5 gudang (bug sejak v29, tidak tertangkap karena belum ada pemeriksa).
- `gateTick`: serah bay di palang kini tanpa syarat `!laneRoom`. Truk ber-bay di palang + ada truk `yard_wait` → bay diserahkan ke `gq` terkecil (kegagalan `20 31 siang`: TRK-3104 tertahan di belakang TRK-3357).
- `xingFree(p,a,b)`: penyeberang mulai hanya bila 2,6 m pertama zebra kosong dari pejalan kaki lain yang tidak sedang menunggu.
- Pemeriksa baru: `lunch` (>1 forklift istirahat bersamaan > 2 dtk, atau pekerja ke/dari kantin tertahan > 30 dtk), `personStall` (orang di aksi walk dengan v<0,05 > 30 dtk). Metrik `meals`, `forkLunchSec`. `selftestInit({jam})` menerima jam angka (`11.9`), juga di `?selftest&jam=`.
- View: kantin di `buildSiteView` (sebelum krat di timur): kanopi bergaris, meja saji + makanan, dapur, papan menu, 2 meja + 4 bangku, galon, wastafel, tanaman, jalur bermarka, `View.lampPts`. `makeForklift` punya mesh `empty` (tanpa operator) yang tampil saat `f.lunch`.
- UI: `lunchInfo(s)` (e_ui, setelah `forkStatus`) untuk baris "Jam makan" di panel gudang; `forkStatus` 'Istirahat'; chip pekerja 'Istirahat'/'Ke/dari kantin'; shot sinematik `kantin<site>`.

**Perubahan v38 (19 Okt 2026), jalan, belokan mobil, penyeberang**:
- Arah hadap kuadran `h`: 0=+z, 1=+x, 2=−z, 3=−x. Lajur kiri: belok kiri = `h+1`, kanan = `h+3`, putar balik = `h+2`. Sisi zebra: `ENTER_SIDE=['N','W','S','E'][h]`, `EXIT_SIDE=['S','E','N','W'][h]`.
- c_sim.js (sebelum `stepTraffic`): `laneH`, `laneOf`, `laneWorld`, `findLane`, `initTurns()` (dipanggil di akhir `initTraffic`, mengisi `jc.opts={L,R,U}` per lajur & persimpangan grid; belok hanya di persimpangan dua lajur mobil = x ±250 × z −114/−38/190, putar balik di semua persimpangan grid). `carPlan(c,jc)` mengundi sekali per persimpangan (RAND) dan menyimpannya di `c.plans[jid]` (**jangan satu slot**: rencana persimpangan berikutnya pernah menimpa rencana persimpangan yang sedang dilalui → putar balik di dalam persimpangan yang diklaim sebagai lurus → tabrakan). `planMove` → kode gerak `S…`/`T{in}{out}`/`U{in}`, `vT2` (batas kecepatan belok). `laneRoomAfter(li,j,c)` = `exitRoom` lajur tujuan dengan satu panjang mobil ekstra. Mobil mulai belok saat memegang persimpangan dan `c.p ≥ pIn−2,2`: `startTurn` (Bezier kubik 24 sampel, kontrol di titik potong lajur; putar balik kontrol menjorok ke tengah), `stepTurn` (selama belok `c.p` beku sehingga pengikut tetap antre), selesai → `c.lane`, `c.p=pOut−1`, `c.plans[jid]='S'`. `c.tt` mencegah mobil diproses dua kali setelah pindah lajur; `c.home` = lajur awal untuk muncul ulang.
- Penyeberang: `pedPhase(sig,ax)` (jalan saat hijau sumbu yang sejajar; mulai hanya 4,5 dtk pertama; padam saat kuning berkedip & di Jalan Lingkar), `ZEB_AX` (N/S ikut H, E/W ikut V), `zebraRect`, `xingPts(j,side)` [tunggu, tepi seberang, sudut luar], `zebraBusy`, `movSides(m)` (U = sisi masuknya), `pedCanStart` (lampu, tidak ada kendaraan di persimpangan yang lewat sisi itu, tidak ada mobil di zebra, mobil yang melaju >2 m/s dalam 16 m didahulukan). `PLANS.cross` + aksi `until` di `personStep`; `p.xing` dipasang di langkah yang sama dengan keputusan. 12 penyeberang dibuat di awal `initCityWalkers`.
- Mobil berhenti di garis bila zebra yang akan dilewati sedang dipakai (kecuali tidak sempat berhenti). Pemeriksa baru `pedHit`, `pedRed`.
- `gateLoad(site)` + `xferCheck`: tolak kiriman/alihan bila truk yang belum lewat palang + antrean ≥ kapasitas + 1.
- Tampilan: token `--road-art`/`--road-toll` (shell.html), Jl. Lingkar Utara = mesh arteri + garis ganda kuning, tol memakai `--road-toll`. `ROAD_NAMES_H/V` global (d_part1). Panah belok tambahan di persimpangan belok. `buildPedSignals`/`syncPedSignals` (d_part2): 240 kepala lampu, dua `InstancedMesh` ikon (merah berdiri, hijau berjalan) diwarnai `instanceColor`. `roadInfo(x,z)` (e_ui) untuk tooltip jalan; kartu `#roadLegend` tampil saat `body.zoomed-out` (zoom < 0,95, bukan Tampilan Bersih). Rekaman putar ulang mobil kini menyimpan x, z, heading, dan lajur (`KS=8`).

**Perubahan v37 (19 Okt 2026), truk mogok & jas hujan**:
- c_sim.js (setelah `crewStartWait`): `BK_CHANCE=0.04`, `startBreakdown(site,t)` (sekali per kunjungan dock lewat `t.bkRoll`, diundi saat `docked` siap tarik, 1 panggilan RAND + `need` + `pick` penyebab), `sendMechanic(t)` (`need=min(need,t+65)`), `crewBreakLife(t)` (sopir pakai task `wait` dengan rute ke `BK_SPOT` (-1,62; 3,95) lokal, pose phone/look; kembali ke kabin saat `t>=need`). Kasus `docked`: bila `t.broken` → hitung waktu, tidak menarik keluar; selesai saat sopir sudah di kabin. `t.bkRoll=false` saat `pull`.
- Peringatan `brk:<truk>` (crit) dengan aksi `mech` di `alertsTick`; status `done` setelah mekanik dikirim. Operator uji: 50% per tick mengirim mekanik ke truk mogok pertama (`operatorActions.mech`).
- Tampilan: `View.mech` (1 rig per gudang, dibuat di `bindEntities`, memakai slot cadangan pool orang), `syncBreakdowns(dt,now)` di akhir `syncView` (mekanik berjalan dari `walkX/walkZ` ke `tLocal(t,0.35,4.25)`, asap `Sprites` dari gril, kerucut segitiga). Hazard: `L.hazard` juga menyala bila `t.broken`. UI: `truckStatus` 'Mogok'/'Diperbaiki' (kelas `.chip.bad`), kartu `.brk` dengan tombol `[data-mech]` di panel truk, shot sinematik.
- Jas hujan: `coatLook(look,id)` dipakai di `syncView` untuk orang (kunci `look.ver|wet`) dan rig sopir (`D.wet`) saat `ENV.rain>0.35`.
- `truckJunctionBlock`: lampu merah tanpa kuning (F → R pukul 05.00) + truk memegang persimpangan + tidak sempat berhenti → `t._commit`.

**Perubahan v36 (19 Okt 2026), suasana kota (semua di lapis tampilan, sidik jari simulasi tetap `cfcd7f0c` untuk `2 7 siang`)**:
- KRL layang (d_part2.js akhir): `RAIL={z:-38,y:9.2,x0:-780,x1:780,v:16,acc:0.7,dwell:24,idle:40,...}`. Jalur di atas jalan horizontal z=−38 (median, pilar dilewati di dekat persimpangan `nearJ`). `railSchedule()` + `trainAt(t)` = profil jalan → melambat → berhenti → berangkat → jalan → luar; dua rangkaian (`R.trains`, arah ±1, selang setengah periode, lajur kiri). `syncRail(dt)` dipanggil di akhir `syncView`, menambah `RAIL.t` (waktu tampilan, tidak ikut putar ulang). Instanced: `R.mid` (badan), `R.cab` (ujung kabin, 4), `R.win` (jendela, `View.nightMats`). Shot sinematik `krl` di `cineCandidates`. Rangkaian tidak termasuk `View.clutter` (tetap tampil di Tampilan Bersih).
- Awan: `CLOUD_U` (uniform tekstur, offset, jumlah) disuntik lewat `THREE.MeshStandardMaterial.prototype.onBeforeCompile=cloudShader` (mengalikan `directDiffuse/directSpecular` dengan 1−amt·awan pada posisi dunia xz/520). Material yang punya `onBeforeCompile` sendiri tidak terkena. `updateClouds(dt,E)` di `updateWeather`: cerah 0,3, berawan 0,45, hilang saat hujan/malam.
- Suara (e_ui.js): `SND` + `sndInit` (noise putih & coklat, loop berfilter: city, rain, wind, train, cricket; osilator bip), `sndOneShot` (thunder, horn, chime, bird), `sndTick(dt)` dipanggil di frame loop setelah `updateWeather`. Preferensi `localStorage['lumbung.sound']`; AudioContext baru dibuat setelah interaksi pengguna.
- Mode foto (e_ui.js): `PHOTO`, `startPhoto/stopPhoto/takePhoto` (render lalu salin kanvas + keterangan, unduh PNG), `select` dibungkus agar klik peta tidak memilih objek saat foto. CSS `body.photo` menyembunyikan `#ui` kecuali `#photoBar`; `body.photo-labels` menampilkan label.
- Parkiran staf: blob bayangan dibangun terpisah dan masuk `View.clutter` (kecuali profil `dc` yang van/motornya tetap tampil).

**Perubahan v35 (19 Okt 2026), garis waktu & putar ulang**:
- e_ui.js (blok "v35" sebelum frame loop). `REC`: `dt` 0,5 dtk waktu simulasi, `max` 1200 frame (600 di LOWPOWER), `frames[]` berisi `{t,hour,wx,d:Float32Array}`, `pal` (Map palet → riwayat `[t,kunciLokasi]` hanya saat berubah), `ev` (kejadian `Store.on` dengan waktu rekam `rt`), tabel string `str/smap` (`sid()`), entitas tetap `recEnts()` (truk, forklift, orang, mobil, lampu, site, dock).
- Tata letak frame (stride): truk `TS=17` (x,z,heading,v,state,doorsT,cabDoor,presence,rev,siteIdx,dockIdx,mode,done,total,curv,stuck,turn) + sopir `CS=7` (on,x,z,h,v,pose,y), forklift `FS=6`, orang `PS=6`, mobil `KS=4` (p,v,active,presence; x/z/heading dihitung ulang dari `LANES`), lampu 2, palang gerbang 1 per site, pintu dock 1. ±10,5 KB per frame (±13 MB untuk 10 menit).
- `recordTick(dt)` dipanggil di frame loop setelah `simCity` (hanya saat simulasi berjalan). Tidak menulis Store → simulasi & sidik jari tidak berubah.
- `enterReplay()`: menyimpan `rpBackup()` (nilai JS asli tiap field yang akan ditulis, plus `hasOwnProperty`), objek lokasi palet asli, `Store.clock`, `Store.weather`; `RP.on=true`; frame loop memanggil `rpStep` alih-alih simulasi. `rpSeek(T)` → `applyRec(A,B,a)` (interpolasi posisi/heading; tidak diinterpolasi bila pindah site atau lompat >25 m) + `applyPallets(T)` (palet yang belum ada pada T disembunyikan lewat `RP.hide`). `exitReplay()` menulis balik cadangan persis. Teruji: keadaan Store sebelum/sesudah identik dan `simFingerprint()` sama.
- Saat `RP.on`: `setTruckDest`, `runAlert`, `setWeather`, `setTimeMode` dibungkus dan menolak dengan pesan; CSS `body.replay` menonaktifkan kartu Arahkan pengiriman, tombol cuaca/bersih/sinematik, dan menyembunyikan kartu pelacakan & Operasi. Sparkline tidak menambah sampel. Sein memakai `RP.turn` (dari rekaman), bukan `turnAhead`.
- UI: tombol `#replayBtn` di `.mapctl`, bilah `#replayBar.rpbar` (jangan pakai kelas `.replay` untuk elemen: `body.replay` adalah kelas mode), penanda `.rpm` (warna kejadian, `.dim` untuk gudang lain, `data-tip`), pill jam atas `.live.rp` menampilkan "Putar ulang" + jam dengan detik (`hms`).

**Perubahan v34 (19 Okt 2026), lampu sinyal kendaraan**:
- Semua di `d_part2.js` setelah `updateVehicleLights`, **hanya lapis View** (membaca Store, tidak menulis), jadi sidik jari simulasi tetap sama (`cfcd7f0c` untuk `2 7 siang`).
- `LAMP_ST` (Map record kendaraan → `{pv,bT,ph,turn,turnT,brake,rev,hazard,blinkOn,truck}`) diisi `updateSignalLamps(dt,now)` yang dipanggil di `updateWeather` tepat sebelum `updateVehicleLights(L)`.
- Rem: perlambatan > 0,9 m/s² (ditahan 0,35 dtk) atau diam (< 0,25 m/s) di status `LAMP_HOLD` (jalan, gerbang, area tunggu). Tidak menyala saat `prep`/`docked`. Mobil: perlambatan atau v < 0,3.
- Mundur: `t.rev` atau status `reverse`/`store_reverse`.
- Sein: `turnAhead(t)` mengambil sampel tangen jalur `t.path` 2..(8+2v, 10–22) m di depan; |Δheading| > 0,38 rad → arah. Konvensi: heading = `atan2(tx,tz)`, Δ>0 = belok kiri = sisi lokal +x (lalu lintas lajur kiri, kabin kanan). `P.ci` dikembalikan setelah sampling. Ditahan 0,6 dtk. Hazard bila `t.stuck > 25`. Kedip 0,75 dtk dengan fase per ID (`strHash`).
- Visual: `LAMPS` (InstPool kotak `MeshBasicMaterial` + instanceColor, 1 draw call, `TRUCK_LAMPS` 10 lensa per truk termasuk sein samping kabin, `CAR_LAMPS` 2 per mobil, hanya yang menyala yang diisi) + `HALO` (Sprites normal-blend, pendar kecil untuk lampu truk yang menyala). Malam: `updateVehicleLights` membaca `LAMP_ST` untuk lampu belakang redup/terang, sprite sein oranye dan mundur putih; kapasitas `VLIGHT` = truk×9 + (mobil+forklift)×4.
- Motor kurir (`View.motos`) tidak diberi lampu rem.

**Perubahan v33.1 (19 Okt 2026)**:
- `exitRoom` (c_sim.js, lalu lintas mobil): jumlah mobil di depan `m` kini menghitung semua mobil aktif di depan yang posisinya sebelum `stopAt` (sebelumnya hanya yang sudah lewat `pOut-6`, sehingga mobil yang masih di dalam persimpangan terlewat), dan jarak per mobil 6,5 m (6,2 jarak ikut + 0,3 sisa rem). Ini menutup kasus mobil berhenti di zebra persimpangan `-2_-1` saat antre masuk Jalan Lingkar (lajur 7, x=-250).
- Staging: `createSite` (b_layout.js) membuat baris A 5 slot (`c<5`) dan baris B 10 slot (`c<10`, x sampai `-W/2-18,35`, masih di dalam `xs0=-W/2-20,6`). Kode lain sudah memakai `s.slots.length`. Kode slot `B6`–`B10` baru. Charger tetap di sisi utara koridor (`z=fz-0,4`), jadi tidak berbenturan dengan baris B (`z=fz+5`).
- Regresi 16 skenario (lihat `reg.sh` di bawah bagian 10) lulus semua.

**Perubahan v33 (19 Okt 2026), antar-gudang & mengarahkan truk datang (backlog D)**:
- Prinsip: posisi truk tetap disimpan dalam koordinat lokal gudang pemiliknya (`t.siteId`). Pindah gudang = `rehome(t,A,B)`: geser `pos`, `crew`, dan titik `path` sebesar `A.o - B.o`, pindahkan dari `A.trucks` ke `B.trucks`, ubah `siteId` palet muatan. Dilakukan di `flushMoves(site)` setelah loop truk di `simSite` (jangan splice saat iterasi) lewat penanda hidden `t.moveTo`.
- Antar-gudang: `t.xfer` (hidden, id gudang tujuan) dipilih lewat `setTruckDest` atau otomatis 18% di `close`. Di `close`: `xferCheck` + `siteTripPath(A,t,B)` (seperti `storeTripPath` tetapi `route` mulai dengan arah 'E' sehingga boleh belok kanan ke selatan, dan ekor `yardTail(B, gatePseudo(B))`), state `transfer`, `siteGate(B).incoming` (Map) menahan slot antrean B. Serah terima ke B ketika region di A sudah dilepas dan truk di jalan depan A; lalu state `approach`, `queued`, `mode='unload'`, `xferFrom`. Selesai bongkar → `depart` lewat tol B → `goAway` menandai `moveTo=homeId` (kembali ke pool asal).
- `queuedCount` termasuk `incoming`. `expectedOcc` menambah muatan truk `incoming`; truk antrean muat tidak lagi dihitung mengurangi isi (mencegah kebuntuan staging penuh).
- `xferCheck(t,B)`: area tunggu (`cap+1`, slot ekstra = menunggu di palang), staging (`slots - expectedOcc`), stok (truk datang mode muat), rute.
- Truk datang (`inbound`/`toll_in`): `redirectIncoming(t,B)` langsung `rehome` (masih di jalan tol) dan masuk antrean B.
- Pindah bay: `bayChangeOk` (inbound/toll_in/gate, atau approach tanpa `t.res` dan masih ≥8 m sebelum region baru; crossdock arah sesuai) + `changeBay` → `retargetLane(t,x)` mengganti ujung jalur di lajur halaman.
- Serah bay di palang (`gateTick`): truk `gate` ber-bay yang tidak punya `laneRoom` menyerahkan bay ke truk `yard_wait` dengan `gq` terkecil; truk di palang jadi `queued` dan jalurnya dipotong ke `headX` (`cutLaneTo`).
- `destOptions(t)` → `{enroute,incoming,before,list(toko),sites,bays,toll}`; `destBlock` (e_ui) menampilkan bagian Toko / Antar ke gudang lain / Pindah bay.
- `laneTarget`: putar balik (den<0,6) tanpa miter.
- Selftest: `selftestOperator` (RNG terpisah dari seed) tiap 12 dtk; metrik `transfers`, `operatorActions`. Pemeriksa `wrongSite`, `jump`.
- View: `syncView` memindah mesh truk + rig sopir ke grup gudang baru bila `siteId` berubah.

**Perubahan v32.1 (19 Okt 2026), pencarian ponsel**: markup `.search` kini `#qBack` + `.qfield` (ikon, `#q`, `#qClear`, kbd) + `#results`. Di ≤820 px `.search` = tombol 40 px; `openSearch()`/`closeSearch()` mengatur kelas body `search-open` (layar pencarian penuh, `.results` fixed). `renderResults()` menampilkan saran cepat `Q_SUGGEST` (dengan jumlah) + daftar gudang saat kosong, sorotan `hl()`, batas 8 (desktop) / 12 (ponsel). `closeMenus()` ikut menutup pencarian.

**Perubahan v32 (19 Okt 2026), check-in gerbang & area tunggu (backlog C)**:
- Geometri (koordinat lokal site, sama untuk semua site karena `xL=-51.75`): truk berhenti di gerbang dengan pusat `xc=xL+21` di akhir kurva masuk (`yardTail`), palang di `armX=xL+25.2` membentang `yardZ-1.8..yardZ+2.1`, pos Check-in di sisi selatan lajur (`booth`), petugas berdiri di `home`. Ujung area tunggu `headX=bay0.x-6.4` (depan truk 0,6 m sebelum region bay pertama). Semua di `siteGate(s)` (c_sim.js, setelah `TRUCK_SPAWN`), di-cache di `s.tgate` (hidden).
- Kapasitas `g.cap` = jumlah truk yang muat sepenuhnya di antara palang dan `headX` (2 untuk BGR-01/BKS-01/BGR-03, 1 untuk BGR-02/DPK-01).
- Alur: `away` → dispatch dengan bay (hanya bila tidak ada truk antre & bay kosong) atau tanpa bay (`t.queued=true`, peluang 0,5 per percobaan, bila `queuedCount<cap`) → `inbound` → `toll_in` → `approach` (jalur ke `gatePseudo` bila belum ada bay) → berhenti di `gateS(site,path)` → `gate` (petugas cek, `t.gateChecked`; palang dibuka petugas bila `laneRoom`; pengaman otomatis 45 dtk) → `approach` (punya bay) atau `yard_wait` (maju sampai `headX`/antre di belakang truk lain) → `assignFromQueue` memberi bay ke truk antre dengan `t.gq` (nomor urut check-in) terkecil, memperpanjang jalurnya ke `bay.x+RY` (atau jalur baru bila jalur sudah habis) → `approach` → `prep` dst.
- Kenapa bebas kebuntuan: bay hanya dibagikan ke truk paling depan di antrean fisik (urut gerbang), truk retur dari toko tidak lagi memesan bay di toko (`homeBay` dihapus) melainkan ikut antrean, dan maksimal 2 truk retur per site < jumlah bay bongkar.
- `t.stuck` tidak bertambah di `gate`/`yard_wait`. `goAway` membersihkan `queued/gq/gated` dan referensi gerbang.
- `truckJunctionBlock`: aturan kuning truk `t._commit` (truk yang tidak sempat berhenti saat kuning tidak mengerem mendadak saat merah).
- `PLANS.gatekeeper` (idempoten, membaca keadaan gerbang tiap ~1 dtk) + `personRecord(...,'Petugas gerbang')` di `populateSite`. Seragam di `SHIFT_UNIFORM`, dikecualikan dari `PROFILE_UNIFORM`.
- View: pos Check-in, tiang + lengan palang (`View.gates`, rotasi dari `tgate.armT`), garis stop, kotak & tulisan AREA TUNGGU di `buildSiteView`.
- UI: `truckStatus` 'Check-in gerbang'/'Area tunggu', `queuePos`, `qText`, `siteNumbers().waiting`, ETA/Rute/Bay di panel truk, kartu pelacakan, shot sinematik & cerita, status truk ikut indeks pencarian.
- Pemeriksa: `gateSkip`, `gateArm`, `roadQueue` (radius 45 m dari gerbang), `queueLong`; metrik `gateCheckins`, `queuedTrucks`, `maxQueue`, `maxQueueWaitSec`. Total 20 pemeriksaan di Node, 21 di browser.
- `SCHEMA.sites.gate = {checkins, waiting, capacity}`.

**Perubahan v31 (19 Okt 2026), Tahap 3 KPI khas per gudang**:
- `c_sim.js` (sebelum `simSite`): `KPI_COLD`, `kpiAct(h)`, `initMetrics(site)`, `metricsTick(site,dt)` (dipanggil di akhir `simSite`), hook `kpiOnDock` (reverse→docked), `kpiOnPull` (docked→pull), `kpiOnLoad` (palet masuk trailer), `kpiOnUnload` (palet masuk slot, set `pallet.inT`), `kpiHourVal`, `median`, `kpiSummary(site)`.
- Data: `site.t` (detik simulasi per site) dan `site.metrics` (hidden). Isi per profil: cold `temp/open/hours[24]`, dc `recent/hours[24]`, crossdock `transit[≤16]`, robotic `heat{g:Float32Array,cols,rows,x0,z0}` + `util` (EMA 2 menit), semua profil `dwell[≤12]`. Bucket jam `{s,w,seed}`; `seed:true` = perkiraan riwayat dari `rng(SEED^strHash(site.id))`, **bukan RAND**, supaya sidik jari simulasi tidak berubah (tetap `d15e868a`).
- Model suhu: `dT/dt = -(T+19)/150 + 0.0036·pintuTerbuka`. Batas aman −20 s/d −17 °C.
- `SCHEMA.sites` punya field `kpi` (dari `kpiSummary`). Pemeriksa ke-16 `kpi` di `makeSafetyChecker`. Harness Node mencetak `kpi` per site.
- `e_ui.js`: `profileLine` memakai `kpiSummary`; `kpiBlock(s)` (bagian "Kinerja khas" di panel gudang, setelah grid2), helper `kBars`, `kAxisY`, `barD`, `kCard`, `kLegend`, `drawHeat(s)` (kanvas, dipanggil setelah `renderDetail` mengisi innerHTML). Tooltip grafik: atribut `data-tip="judul|keterangan"` + listener delegasi di `#detail` yang memakai `#hoverTip`; kelas `.flip` membuka ke kiri di tepi kanan.
- `esc()` kini deklarasi fungsi (ter-hoist), karena render pertama terjadi sebelum baris definisinya.
- Ponsel: ketuk gedung → kelas body `site-sheet` menampilkan panel gudang (sebelumnya panel gudang tidak pernah tampil di ponsel).
- CSS grafik: `.kcard`, `.kchart` (`.kb`, `.kb.sd`, `.kl`, `.kband`, `.kref`, `.khit`), `.klg`, `.kheat`, `.kempty` di shell.html.

**Perubahan v30 (19 Okt 2026)**:
- `a_core.js`: `QS` (parameter URL), `SEED`, `SEEDED`, `RAND = rng(SEED)`. **Aturan: semua keputusan acak di b_layout & c_sim wajib lewat `RAND()`**, bukan `Math.random()` (View/UI boleh `Math.random`). `pick()` memakai `RAND` sebagai default. Di Node, seed dari global `__LUMBUNG_SEED`.
- Jam mode tetap maju dengan akumulasi `dt` (`Store.clock.el`), bukan `performance.now()`.
- Akhir `c_sim.js`: `SAFETY_LABELS`, `makeSafetyChecker()` (15 pemeriksaan, hanya membaca Store), `selftestInit({jam,cuaca})`, `selftestStep(dt,C)`, `simFingerprint()`.
- `e_ui.js`: `SIM_PAUSED` (frame loop tidak menjalankan simulasi saat uji), `runSelftest()` untuk `?selftest&menit=&jam=&seed=`, hasil di `window.__selftest`, helper `esc()`, baris "Seed simulasi" + salin tautan di menu Waktu & Cuaca.
- `tests/headless-sim.mjs [menit] [seed] [jam]`: pemanasan identik dengan startup aplikasi, lalu pemeriksa yang sama; exit code 1 bila gagal. Sidik jari Node = browser untuk seed/menit/jam yang sama (terbukti: `d15e868a` untuk 2 menit, seed 7, siang).
- Lalu lintas (`stepTraffic`): kunci persimpangan dilepas hanya bila lampu **persimpangan itu sendiri** merah (`redSigs`), sebelumnya lampu merah di persimpangan berikutnya dalam 45 m ikut melepas kunci; keputusan kuning (6 m/s²) / merah (8 m/s²) + `c.commit`; `exitRoom()` = aturan jangan menutup persimpangan (memprediksi lampu saat tiba dan antrean di seberang; saat kuning berkedip, persimpangan berikutnya yang terpakai dianggap titik berhenti); mobil yang badannya masih di persimpangan boleh merapat 4,4 m; `clearOfJunctions()` saat spawn; hijau masuk Jalan Lingkar 7 dtk.
- `crewDetour`: sampel jalur tiap 0,5 m sampai 8 m (sebelumnya 6 sampel di seluruh ruas, sehingga truk di depan sopir lolos).
- `PLANS.picker` dan `personStep`: tidak pernah meninggalkan antrean aksi kosong (sebelumnya crash di mode Siklus cepat).
- Temuan #5 (simulasi tanpa seed) dan #16 (nama perusahaan, kini "PT Fusionify Digital Store") selesai. Backlog B selesai.

**Perubahan v29 (18 Okt 2026)** yang memengaruhi isi dokumen ini:
- Data demo diganti angka Lumbung sendiri (sebelumnya identik dengan video konsep WareTrack). ID truk `TRK-{3104+i*59+idx*97}` (parkir `TRK-{4705+i*11+idx*23}`), ID kiriman `KRM-{24181..}` berurutan lewat `SHIP_SEQ` (b_layout.js).
- Three.js hanya dimuat sekali (baris duplikat di a_core.js dihapus). Temuan #1 dan #3 di bagian 11 sudah selesai.
- Tampilan awal lebih dekat: `HOME_ZOOM()` di e_ui.js (desktop 1,5, ponsel 0,82).
- Mode sinematik punya **mode cerita** (`storyCandidates`, `storyFrame`, `glide` di e_ui.js): ikuti satu truk dari tol sampai dock lalu forklift; pindah cerita bila truk diam > 10 dtk; perpindahan jauh dibatasi kecepatannya.
- Tilt-shift ikut zoom lewat variabel CSS `--tilt`; shadow map desktop 4096, frustum bayangan minimum 18.
- Plan pekerja baru `PLANS.picker` (c_sim.js) + 2 "Operator gudang" per site di area timur (rak, palet, krat), jauh dari forklift (uji: jarak minimum ≥16 m) dan truk.
- Properti halaman baru di `buildSiteView`: lampu halaman (ikut `View.lampPts`, menyala malam), kontainer kedua bertumpuk, hand pallet dekat rak.
- Populasi: 35 staf gudang (7 per site) + 14 warga + 50 sopir = 99 figur.
- Nomor baris di bawah mengacu ke v28.3. Di v29, e_ui.js bertambah ±45 baris mulai bagian sinematik, c_sim.js ±10 baris mulai `PLANS`.

## 0. Aturan kerja (wajib, dari KONTEKS-PROYEK.md §2)

1. Identitas commit: author & committer `jundy779 <54092710+jundy779@users.noreply.github.com>`.
2. **Jangan pernah menambahkan tag/atribusi AI di commit**: tidak ada `Co-authored-by` AI, tidak ada "Generated with", tidak ada link sesi.
3. Seluruh teks UI dan pesan commit dalam Bahasa Indonesia.
4. Edit di `src/`, lalu `npm run build`. Jangan mengedit `index.html` langsung.
5. Setiap perubahan perilaku simulasi wajib diuji terhadap invariant keselamatan (KONTEKS-PROYEK.md §11) sebelum di-push. Mulai dari `node tests/headless-sim.mjs 30`, lalu cek visual di browser.
6. Hindari dependensi baru. Aplikasi sengaja tanpa framework dan tanpa build saat runtime.
7. Perbarui `CHANGELOG.md` (dan `README.md` bila fitur baru) di setiap rilis.
8. Integrasi Claude API apa pun wajib memakai prompt caching (bagian 14).

---

## 1. Ringkasan satu paragraf

Lumbung adalah dashboard operasional gudang 3D isometrik milik FUSIONIFY (PT Fusionify Digital Store). Lima gudang dan dua toko tujuan hidup di satu peta kota fiktif area Bogor/Depok/Cikarang. Truk datang lewat Tol Jagorawi, mundur ke dock, dibongkar atau dimuat forklift, lalu mengantar ke toko atau keluar kota. Semua data masih **simulasi di browser**; tidak ada backend, tidak ada API, tidak ada database. Hasil build berupa satu file `index.html` yang memuat Three.js r128 dan font Plus Jakarta Sans dari CDN. Target deploy: `lumbung.fusionify.id`.

---

## 2. Struktur repo & build

| Path | Isi | Baris |
|---|---|---|
| `src/shell.html` | `<head>`, seluruh CSS (token warna, responsif, dark mode), markup UI statis, tag `<script>` Three.js | 554 |
| `src/a_core.js` | Pembuka `<script>` + `(async function(){`, utilitas, konfigurasi dunia, `SITE_CONFIG`, master data, **Store** (lapis Data), `SCHEMA` | 100 |
| `src/b_layout.js` | Pembuat record awal: palet, shipment, truk, site, orang, toko (`STORE_CONFIG`) | 140 |
| `src/c_sim.js` | **Simulator**: jalur, gerak, tabrakan, persimpangan, truk, sopir, forklift, pekerja, shift, lalu lintas, cuaca/waktu, router kota, pusat peringatan, pengarahan truk, simulasi toko | 894 |
| `src/d_part1.js` | **View 3D bagian 1**: renderer, kamera, geometri & material, `Parts`, `InstPool`, tekstur canvas, model truk/forklift/palet/orang/mobil, `buildCityView` | 618 |
| `src/d_part2.js` | **View 3D bagian 2**: `buildSiteView`, `bindEntities`, `syncView` per frame, picking, visual seleksi, efek cuaca & cahaya, `buildStoreView`, Tampilan Bersih | 543 |
| `src/e_ui.js` | **UI**: panel detail, pelacakan, tab operasi, KPI + sparkline, menu waktu/cuaca, tabel, pencarian, notifikasi/peringatan, sinematik, label, lalu **startup & frame loop**, penutup `})();</script></body></html>` | 585 |
| `build.mjs` | Menggabung 7 file di atas apa adanya (tanpa pemisah) ke `index.html` dan `public/index.html` | 12 |
| `index.html` | Hasil build (sudah dicek identik byte-per-byte dengan hasil `node build.mjs`) | 321 KB |
| `vercel.json` | `buildCommand: npm run build`, `outputDirectory: public`, header keamanan + cache 5 menit | |
| `_headers` | Header yang sama untuk Cloudflare Pages / Netlify | |
| `tests/headless-sim.mjs` | **Baru (ditambahkan saat audit)**: menjalankan lapis Data + Simulator di Node tanpa browser untuk uji invarian | |

Hal penting soal build:
- Urutan file di `build.mjs` **wajib** dipertahankan. Semua file berbagi satu scope fungsi `async` raksasa, jadi `const` di `a_core.js` terlihat di `e_ui.js`. Tidak ada modul, tidak ada import.
- `a_core.js` baris 1 dan `shell.html` baris 554 **sama-sama** memuat `three.min.js` → Three.js termuat dua kali (konsol: `WARNING: Multiple instances of Three.js being imported`). Hapus salah satu.
- `public/` ada di `.gitignore`; Vercel membuatnya lewat `npm run build`.
- Perintah: `npm run build` lalu `npm start` (`npx serve .`, port 3000). Butuh Node 18+ hanya untuk merakit.

---

## 3. Arsitektur empat lapis

```
Store (Data)  ◄──menulis── Simulator (c_sim)  ◄──perintah── UI (arahkan truk, cuaca, aksi peringatan)
     │
     ├──dibaca──► View3D (d_part1, d_part2)   syncView() tiap frame
     └──dibaca──► UI (e_ui)                    refreshUI() tiap 0,5 detik
```

Klaim desainnya: simulator bisa diganti adapter WMS/GPS tanpa menyentuh View dan UI. Kenyataannya **sebagian benar**. View hanya membaca Store, itu konsisten. Tetapi UI juga memanggil fungsi simulator secara langsung (`setTruckDest`, `destOptions`, `runAlert`, `openAlerts`, `setWeather`, `setTimeMode`, `reversePath`, `approachPath`, `departPath`, `storeTripPath`, `storeReversePath`, `highwayOutPath`, `ontimeNow`, `forkWorking`) dan membaca `ALERTS`/`ALERT_LOG` langsung (e_ui:366, 473). Lihat bagian 12 untuk daftar yang harus disediakan adapter.

---

## 4. Lapis Data: `Store` (a_core.js:65-82)

Tabel berupa `Map` dengan kunci `id`:
`stores, sites, docks, slots, racks, pods, machines, pallets, trucks, forklifts, people, shipments, cars, signals, factories`

API: `add(table,rec)`, `get(table,id)`, `all(table)`, `where(table,fn)`, `remove(table,id)`, `find(id)` (cari di semua tabel, urutan tabel di atas), `tableOf(rec)` (pakai `rec.kind`), `nextId(prefix)` (counter global mulai 1001), `emit(event)` + `on(fn)` untuk log kejadian (maks 60, `unread` bertambah tiap emit).

State global tambahan yang menempel di Store: `Store.weather` (c_sim:733), `Store.clock` (c_sim:735).

Pola relasi:
- `relate(obj,key,table,idKey)` membuat getter/setter non-enumerable. Contoh: `truck.bay` ↔ `truck.dockId`. Yang ikut ke JSON hanya ID.
- `hidden(obj,key,val)` membuat properti non-enumerable (array internal seperti `site.trucks`, `site.slots`, state sementara seperti `t.crew`, `t.dest`, `t.restPlan`).

**`SCHEMA` (a_core.js:88-98) adalah kontrak data publik.** Inilah yang muncul di tombol "Data mentah (JSON)" di panel detail dan bentuk yang semestinya dikirim backend nanti. Ringkas:

| Tabel | Field publik |
|---|---|
| stores | id, name, type, address, dockId, dockTruckId, receivingSlots[{code,palletId}], receivedToday, returnsToday |
| sites | id, name, type, address, capacity, stockOnHand, stockDelta, outboundToday, putawayToday, arrivalsToday, ontimePct, inventory[{item,qty}] |
| docks | id, siteId, label, truckId, doorState, trucksToday |
| slots | id, siteId, code, palletId, reserved |
| pallets | id, siteId, item, qty, kg, lot, received, packing, hold, location |
| trucks | id, siteId, carrier, driver, plate, state, mode, dockId, shipmentId, palletsDone, palletsTotal, cargo[], position{x,z}, heading, speedMs, rearDoors |
| forklifts | id, siteId, label, task, charging, battery, carryingPalletId, forkHeight, position, heading, speedMs, movesToday |
| people | id, siteId, name, role, shift, activity, position, speedMs |
| shipments | id, siteId, truckId, direction, customer, origin, destination, status, palletsTotal, createdAt |

Catatan: `cars` dan `signals` tidak punya schema publik (data lalu lintas dekoratif).

### Format ID
| Entitas | Pola | Contoh |
|---|---|---|
| Site | dari config | `BGR-01` |
| Toko | dari config | `TK-01` |
| Dock | `{site}-B{n}` | `BGR-01-B2`, toko: `TK-01-B1` |
| Slot staging | `{site}-S{A|B}{1-5}` | `BGR-01-SA3` |
| Forklift | `{site}-FL{n}` | `DPK-01-FL4`, toko: `TK-02-FL1` |
| Orang | `{site}-P{n}` / `KOTA-P{n}`, `n` counter global (tidak mulai ulang per site) | `BGR-01-P1`, `BGR-02-P6` |
| Truk | `TRK-{2051+i*77+idx*131}`, parkir `TRK-{2290+i*7+idx*40}` | `TRK-2128` (50 ID, sudah dicek unik) |
| Palet | `PLT-{seq}` | `PLT-1042` |
| Shipment | `#SHP-{78000..86999 acak}` | `#SHP-86579` (**bisa bentrok**, lihat isu) |
| Mobil | `CAR-{lane}-{i}` | |
| Lampu lalu lintas | `SIG-{x}_{z}` | |

---

## 5. Dunia & koordinat

Konstanta (a_core.js:34): `PX=100` (lebar blok kota), `PZ=76` (dalam blok), `ROAD=9`, `SW=3` (trotoar), `PH=1.01` (tinggi platform dock), `RT=7` (radius belok truk), `GY=0.06` (tinggi tanah).

- Grid kota: `GRID={x0:-2,x1:2,z0:-1,z1:2}` → 5×4 = 20 blok. Pusat blok di `(gx*100, gz*76)`.
- Jalan Lingkar Utara di `ZHW = -158.5`. Gerbang tol di `x=330`, jalan tol sampai `x=620` (`HWY`, c_sim.js:10). Truk spawn di `(620, ZHW+2.2)`.
- Setiap site/toko punya **koordinat lokal** sendiri. Group 3D site ditaruh di `(ox, oz)` dengan `ox = cx+1.75`, `oz = cz + 38 - (fz+21.8)`. Semua posisi entitas di Store (truk, forklift, orang) disimpan **dalam koordinat lokal site**. Dunia = lokal + `(ox,oz)`. Ini penting saat memasukkan GPS nyata.
- Tata letak lokal site (D = kedalaman gedung, `fz = D/2`):
  - Gedung berpusat di (0,0), muka dock menghadap +z di `z=fz`.
  - `zE = fz+3.4` tepi platform, `zDock = fz+6.6` posisi truk saat docked, `yardZ = zDock+6.4` jalur halaman tempat truk berhenti dan sopir membuka pintu belakang (pintu tidak pernah dibuka di jalan raya), `zc = fz+1.5` koridor forklift, `Zr = fz+19.6` jalan depan.
  - Bay ke-i: `x = (i-(n-1)/2)*3.6`.
  - Slot staging di barat gedung: `x = -W/2-2.6-c*1.75`, baris A `z=fz-2.4` (5 kolom), baris B `z=fz+5.0` (10 kolom sejak v33.1). **15 slot per gudang** (toko 6 slot).
  - Stasiun charger forklift: `x = -W/2-11.6-i*2.6`.
  - Pos Sopir (lounge 9 kursi/titik): `LX = -W/2-25.2`, `LZ = fz+4.2`.
  - Palet QC hold 2 buah di timur gedung, pos satpam di gerbang.
- Penempatan saat ini:

| ID | Nama | Profil | gx,gz | W×D×H | Bay | Forklift | Atap | Kapasitas |
|---|---|---|---|---|---|---|---|---|
| BGR-01 | Hub Cibinong | general | 0,0 | 16×9×4,6 | 3 | 2 | gable + annex | 1.800 |
| BGR-02 | Cross-Dock Sentul | crossdock | 1,0 | 26×10×4,5 | 5 | 3 | saw | 1.200 |
| BKS-01 | DC Cikarang | dc | -1,0 | 24×12×5,4 | 4 | 3 | gable + annex | 4.200 |
| BGR-03 | Gudang Dingin Cileungsi | cold | 0,1 | 20×12×5,0 | 3 | 2 | flat | 1.400 |
| DPK-01 | Hub Robotik Depok | robotic | 1,1 | 28×12×5,6 | 5 | 4 | saw | 2.600 |
| TK-01 | Segar Mart (Supermarket) | toko | 2,0 | 14×10 | 1 | 1 | | |
| TK-02 | Nusantara Plaza (Mal) | toko | -1,1 | 22×12 | 1 | 1 | | |

Populasi saat jalan: 50 truk (per site `bays+4` aktif + 2 parkir), 16 forklift, 39 orang (25 staf gudang + 14 warga kota) + 50 rig sopir = 89 figur, 160 mobil (10 lajur × 16), 36 lampu lalu lintas (30 di perempatan grid + 6 di jalan lingkar).

### Batasan penempatan (hasil hitung, tidak tertulis di kode)
Router truk hanya mengenal node `RX=[-150,-50,50,150]` dan `RZ=[ZHW,-114,-38,38,114,190]` (c_sim.js:763).
- Gudang yang mengirim ke toko butuh `gx*100+50 ∈ RX` **dan** untuk retur `gx*100-50 ∈ RX` → **gudang baru hanya aman di gx = -1, 0, atau 1**. Di gx=2, `storeTripPath` mengembalikan `null` dan truk diam-diam berangkat lewat tol. Di gx=-2, antar ke toko jalan, tetapi `storeToHomePath` gagal sehingga truk pulang lewat tol sambil masih membawa palet retur.
- Toko butuh `gx*100-50 ∈ RX` → toko di gx = -1, 0, 1, atau 2.
- Syarat tambahan untuk pasangan gudang-toko: jalan timur-barat hanya ada di jalan lingkar, `route` tidak mengizinkan putar balik, dan `storeTripPath` selalu mulai menghadap utara. Jadi **toko tidak boleh berada di kolom gx_gudang+1 dengan gz lebih besar (lebih ke selatan) dari gudang** (contoh gagal: gudang (1,0) ke toko (2,1)). Ke-10 pasangan yang ada sekarang sudah dicek berhasil.
- `gz*76+38` harus ada di RZ → gz = -1, 0, 1, 2 semua aman.
- Mau memperluas kota? Ubah `GRID`, `RX`, `RZ`, `CAR_H`, `CAR_V`, `NAMES_H/V` (d_part1.js:580) sekaligus.

---

## 6. Simulator (c_sim.js)

### 6.1 Gerak dasar
- Jalur = polyline dengan panjang kumulatif (`finalize`, `polyPath` membulatkan sudut dengan kurva kuadratik, `arcPts`, `linePts`). `samplePath(P,s)` memakai cache indeks `P.ci` (selalu kembalikan `P.ci` setelah sampling tambahan, pola ini dipakai di mana-mana).
- `moveStep(e,dt,block)` (c_sim:65): akselerasi/deselerasi ke batas kecepatan, perlambat di tikungan (`vturn`), berhenti sebelum jarak `block`. Kecepatan dikali `WX.speed` (truk), `WX.fork*paceMul` (forklift).
- Tabrakan: tiap entitas punya "circ" (lingkaran sepanjang badan). `TRUCK_CIRC` 3 lingkaran r 1,06; forklift 3; orang 1 r 0,34. `lookAhead` / `lookAheadTruck` menyapu jalur ke depan per 0,35 m dan mengembalikan jarak bebas. Truk dicek lintas site dalam koordinat dunia (`cwW`). Jarak antre `FOLLOW_GAP=2,2` m kecuali saat manuver presisi.

### 6.2 Persimpangan (c_sim:93-138)
- `JUNC` berisi node di setiap perempatan grid + node `H{kx}` di jalan lingkar. Tiap node punya `occ` (kendaraan yang sedang di dalam + kode gerakannya) dan `q` (antrean).
- Kode gerakan: lurus `S{x|z}{arah}`, belok `T{in}{out}`. Boleh berbarengan hanya kalau gerakannya identik atau sama-sama lurus di sumbu yang sama.
- Truk baru masuk kalau `exitFree` (ada ruang seukuran badan di seberang). Mobil memakai sistem yang sama (`stepTraffic`).
- Lampu: siklus 28 detik (H hijau 0-9, kuning sampai 11,5; V hijau 14-23, kuning sampai 25,5). Jalan lingkar 30 detik dengan gelombang hijau. Pukul 22.00-05.00 semua kuning berkedip (`WX.flash`).

### 6.3 Mesin status truk (`truckStep`, c_sim:359-472)

```
away ─(wait habis, planMode ada, bay bebas, spawn kosong ≤22 m)─► dispatch() ─► inbound ─► toll_in ─► approach ─► prep
prep (sopir turun buka pintu belakang) ─► reverse ─► docked
docked ─(done>=total, sopir di kabin, region bebas)─► pull ─► close (sopir tutup pintu)
close ─┬─(t.dest = toko & rute ada)─► to_store ─► store_prep ─► store_reverse ─► store_docked
       └─► depart ─► toll_out ─► highway ─► goAway() ─► away
store_docked (bongkar, lalu muat retur bila ada) ─► store_pull ─► store_close
store_close ─┬─(ada retur & bay bongkar di gudang asal)─► approach (pulang bawa retur)
             └─► leave ─► toll_out ─► highway ─► away
parked: 2 truk statis per site (dekorasi + target cek QC)
```

Angka penting: kecepatan maks inbound 11, approach 9 (8 untuk truk yang pulang membawa retur), reverse 2,1, pull 1,6, depart 7,5, to_store/leave 8, highway 11 (m/s simulasi; UI menampilkan `v*5` km/j).

Aturan khusus:
- `planMode(site)` memilih muat/bongkar dari perkiraan isi slot (`expectedOcc`), 2-6 palet per truk (maks 5 saat ada `site.bias`, maks 4 untuk muatan ke toko), ikut `site.bias` dari aksi peringatan. Profil `dc` condong ke muat.
- `freeBayFor`: profil crossdock memaksa bay `i < ceil(n/2)` hanya bongkar, sisanya hanya muat.
- `dispatch`: 85% truk muat diberi tujuan toko bila ada toko kosong (`freeStore`). Toko hanya menerima 1 truk sekaligus (`store.bays[0].truckId`).
- Truk muat yang kehabisan stok (`starve`) berangkat dengan muatan parsial setelah 25 detik.
- Profil `cold`: setelah docked ada `coldCheck` 5,5-7,5 detik (pintu harus terbuka penuh) sebelum forklift boleh mulai. Suhu hasil cek -19,2 s/d -17,8 °C.
- Pengaman macet: truk diam > 300 detik di status jalan langsung di-`goAway` (teleport keluar). Uji headless 30 menit: maksimum macet 24 detik, jadi pengaman ini jarang terpakai.
- `close` untuk truk bongkar memanggil `applyRestock(site)` (restock yang dipesan lewat peringatan baru masuk di sini).

### 6.4 Sopir truk (`t.crew`, c_sim:226-358)
Sub-mesin di dalam truk. Tugas: `door` (turun → jalan ke belakang → dorong pintu → balik → naik), `rest` (ke Pos Sopir, duduk/ngobrol/ngopi/telepon, balik saat muatan ≥ 80%), `wait` (menunggu di samping truk saat di toko). Saat sopir di luar, truk lain menganggapnya penghalang. Ada logika anti-bolak-balik: setelah tertahan 2,5 detik sopir mencari jalan memutar lewat ujung truk (`crewDetour`), dan menyingkir bila terlalu dekat badan truk.

### 6.5 Forklift (c_sim:474-560)
Antrean aksi `f.q`: `travel` (dipecah `buildTravel` jadi: klaim koridor `span` → mundur ke koridor `zc` → `do onExit` → maju ke tujuan → `unspan`), `span`, `unspan`, `do`, `wait`, `lift`, `path`.
- `decide`: baterai < 25 atau `forceCharge` → ke charger; ada pekerjaan → `startJob`; selain itu pulang ke stasiun.
- `findJob`: truk docked dengan pintu terbuka, belum di-assign forklift lain, diurutkan progres terendah.
- Muat: ambil palet di slot → taruh di `trailerSpot` (2 kolom × 3 baris di trailer). Bongkar: kebalikannya. Tiap pindah: baterai -1,5, `site.stockDelta` ±1.
- Charging +2,2%/detik sampai 92%. Pemecah deadlock koridor setelah tertahan 4 detik.
- `paceMul`: cold 0,85, crossdock 1,1, robotic 1,12.

### 6.6 Pekerja & shift
`PLANS`: `supervisor` (patroli bay, pose clipboard/point), `patrol` (satpam keliling pagar), `loop` (warga kota), `qc` (inspeksi palet hold & truk parkir). Shift pagi 06-18, malam 18-06 (`shiftAt`). Saat pergantian: satpam jalan ke pos gerbang, pose `chat` 3,2 detik, lalu nama/seragam/kulit ditukar (`swapShift`). Forklift ikut ganti shift saat siaga.

### 6.7 Waktu & cuaca
- `TIME_MODES`: `live` (jam WIB asli), `pagi` 07.00, `siang` 12.30, `sore` 17.24, `malam` 22.00, `cycle` (24 jam dalam 8 menit). Mode jam tetap (pagi/siang/sore/malam) tidak beku: jamnya tetap maju sesuai waktu nyata sejak dipilih.
- Kepadatan lalu lintas per jam (`trafficDensity`) memengaruhi kecepatan truk, frekuensi kedatangan, dan on-time.
- `WEATHER` (c_sim:725): clear, cloudy, rain, storm, fog, sandstorm dengan pengali `speed`, `fork`, `arrive`, `ontime`. `applyWX()` menggabungkan cuaca + lalu lintas ke objek global `WX`.
- `ontimeNow(site) = ontimePct + efek cuaca + efek lalu lintas`, dibatasi 80-99,6. Angka ini **formula kosmetik**, bukan hasil hitung pengiriman.

### 6.8 Router kota & pengarahan truk (c_sim:762-884)
- `route(start, heading, goalFn)`: pencarian biaya terendah (Dijkstra sederhana, `open.sort` tiap langkah) di graf RX×RZ, tanpa putar balik, penalti belok 25.
- `storeTripPath`, `storeToHomePath`, `storeToTollPath`, `redirectPath` membangun jalur dunia lalu dikonversi ke lokal site asal truk (`toLocal`).
- `destOptions(t)`: truk muat di `docked/pull/close` boleh pilih toko atau "Luar kota"; truk `to_store` boleh dialihkan ke toko lain. `setTruckDest` mengunci dock toko. Pengalihan saat jalan ditunda (`pendingDest`) sampai truk tidak berada di area persimpangan.

### 6.9 Pusat peringatan (c_sim:783-827)
`alertsTick` jalan tiap 1,2 detik. Peringatan yang kondisinya hilang otomatis ditutup ke `ALERT_LOG` (maks 25).

| ID | Kondisi buka (histeresis) | Aksi | Efek aksi |
|---|---|---|---|
| `stuck:{truk}` | macet > 60 dtk (tetap terbuka selama > 5) | Lihat truk; "Alihkan ke toko lain" hanya muncul bila truk sedang `to_store` dan ada toko lain kosong | `setTruckDest` |
| `starve:{truk}` | docked muat, `starve` > 10 dtk | Berangkatkan (n palet) | `t.total = done+pending` |
| `full:{site}` | slot ≥ 90% (tutup < 70%) | Prioritaskan muat 10 mnt | `site.bias={mode:'load',t:600}` |
| `empty:{site}` | slot ≤ 10% (tutup > 30%) | Prioritaskan bongkar 10 mnt | `site.bias={mode:'unload',t:600}` |
| `stock:{site}:{item}` | `inv.qty < 300` | Pesan restock | `i.restock=600`, masuk saat truk bongkar berikutnya selesai |
| `bat:{forklift}` | baterai < 26 (tutup ≥ 30) | Isi daya sekarang | `f.forceCharge=true` |
| `wx` | storm / fog / sandstorm | Kembalikan cerah | `setWeather('clear')` |

Semua peringatan juga punya tombol ✓ (`ack`) yang menandai "sedang ditindaklanjuti". Peringatan kritis baru memunculkan toast (interval 1 detik di e_ui:473).

### 6.10 Simulasi toko (`simStore`, c_sim:886)
Forklift toko membongkar ke slot, palet non-retur "terjual" setelah 14 detik (dihapus), dan tiap 25 detik muncul palet retur baru bila retur < 2.

---

## 7. View 3D (d_part1.js, d_part2.js)

- Renderer: `WebGLRenderer` antialias, sRGB, `PCFShadowMap`. `LOWP`/`LOWPOWER` (pointer kasar, lebar < 820, atau CPU ≤ 4 core) menurunkan pixel ratio ke 1,5, shadow map 1024, tanpa bayangan palet/orang, dan mensimulasikan site yang tidak dilihat bergantian frame.
- Kamera perspektif FOV 26 mengorbit `cam.target` (`theta`, `phi`, `zoom` 0,4-3,4, jarak `82/zoom`). Matahari ikut target kamera supaya shadow map tetap tajam.
- **Strategi draw call** (target ponsel ≤ 150):
  - `Parts`: menggabungkan banyak kotak/silinder statis jadi **satu mesh** dengan vertex color. Seluruh gedung, platform, marka, pohon per site jadi segelintir mesh.
  - `InstPool`: `InstancedMesh` dengan alokasi/rilis slot. Palet (base 420, box 4.200, tape 3.600, blob 900, film 400), orang (14 pool bagian tubuh, kapasitas `2n+16`), mobil (body + detail, 160), motor, lampu lalu lintas, titik jalur AGV (160).
  - `Sprites`: billboard instanced untuk lampu malam, uap gudang dingin, debu, lampu kendaraan.
  - Cache geometri `gR` (rounded box) dan material `M`.
- Semua model dibuat dari kode (tidak ada file aset). Tekstur dibuat di `<canvas>`: logo trailer per carrier, papan nama gedung, rambu jalan (atlas 1024²), gantry tol, jendela, aspal.
- **Picking**: kotak tak terlihat di `layers 1` dengan `userData.ref = {table,id}` (`tagRef`). `recordAt(x,y)` raycast lalu kembalikan record Store. Klik slot berarti memilih palet di slot itu.
- **Palet sepenuhnya ditentukan `pallet.location`** (`palletTarget`, d_part2:220): `slot` / `hold` / `fork` (menempel ke garpu forklift) / `truck` (posisi `cargoPos(index)` di trailer). Pindah lokasi = re-parent mesh.
- `syncView` (d_part2:265) setiap frame: transform truk + pintu + roda + kemudi + opasitas (`presence` untuk fade in/out di tol), sopir, titik jalur AGV (profil robotic), forklift (siang/malam beda model), orang (`animPerson` dengan pose: sit, sitchat, chat, phone, drink, push, clipboard, point, look), pintu dock (gulung), kipas, uap, palang tol, pin hold, mobil/motor, warna lampu lalu lintas, palet.
- `updateWeather`: interpolasi palet waktu `DAYKEYS` + `WXLOOK`, kabut, kilat badai, hujan (LineSegments), debu & kabut tanah, lampu jalan dan dock saat gelap, lampu & sorot kendaraan.
- **Tampilan Bersih** (`applyClean`): menyembunyikan `View.clutter` (gedung kota, rambu, marka, mobil parkir) dan lalu lintas.

---

## 8. UI (e_ui.js)

State modul: `active` (indeks site), `sel` (record terpilih), `follow`, `showData`, `tableOpen`, `tableTab`, `tab`, `notifTab`, `CLEAN`, `UISCALE`, `cine`.

| Bagian | Fungsi render | Catatan |
|---|---|---|
| Panel detail kanan | `renderDetail` (e_ui:113) | Varian: site (default), store, truck (+ kartu "Arahkan pengiriman" `destBlock`), forklift, dock, pallet, person, shipment. Tombol `<>` menampilkan `publicRecord` JSON |
| Kartu pelacakan bawah | `renderTrack` | 5 langkah, waktu langkah adalah perkiraan `minsFrom` (kosmetik) |
| Tab Dock/Forklift/Truk | `renderOps` | Pada layar 821-1280 px atau tinggi ≤ 820 dilipat jadi tombol "Operasi" |
| KPI atas + sparkline | `renderKPIs`, `renderSparks` | Riwayat sparkline awal = random walk ber-seed, lalu ditambah sampel tiap 3 detik |
| Menu Waktu & Cuaca | `renderEnvMenu` | Termasuk saklar Tampilan Bersih dan Ukuran tampilan |
| Tabel data | `renderTable` | 6 tab: trucks, docks, forklifts, pallets, shipments, sites |
| Lonceng | `renderNotif` | Tab Peringatan / Aktivitas, lencana jumlah peringatan terbuka |
| Pencarian `/` | `searchIndex`, `renderResults` | Site, toko, truk, forklift, dock, palet, shipment, pekerja; maks 8 hasil |
| Sinematik | `cineCandidates`, `pickShot`, `stepCine` | Shot berbobot `score^1.6`, 8-12 detik per shot |
| Label & rute | `drawLabels`, `updateRoute` | Label HTML diproyeksikan dari 3D; rute truk terpilih = titik instanced + ring tujuan |

- `refreshUI()` dipanggil tiap 0,5 detik; panel yang sedang di-hover/fokus tidak dirender ulang (`paused`).
- Kelas `body`: `has-sel`, `ops-open`, `table-open`, `cine`, `lowp`, `ui-s`, `ui-l`.
- `localStorage`: `lumbung.uiScale` (`s`/`auto`/`l`), `lumbung.clean` (**default `'1'`**, jadi pengunjung pertama selalu masuk Tampilan Bersih dengan waktu dipaksa Siang dan cuaca Cerah, bukan jam WIB live).
- Pengguna yang tampil di bar atas ("Rina Hartono · Manajer Operasional") dan avatarnya statis.

### Breakpoint CSS utama (shell.html)
- `≤ 820px`: mode ponsel (detail jadi sheet bawah, ops lewat tombol, kartu pelacakan disembunyikan, toast pindah ke atas).
- `821-1280px`: laptop dengan scaling (panel 330 px, KPI tanpa sparkline).
- `max-height 820/700/620`: penyesuaian layar pendek, `#ui{zoom:.9}` di bawah 620.
- `≥ 1640×940`, `≥ 1820×1020`, `≥ 2300×1260`: UI di-zoom 1,06 / 1,12 / 1,28.
- Dark mode: token CSS ada, tetapi banyak warna hardcode (splash, shiftbar, toast, peringatan) sehingga dark mode belum konsisten.

---

## 9. Urutan startup & frame loop (e_ui.js:539-582)

1. `createSite` ×5, `createStore` ×2, `populateSite`, `seedDocks` (sebagian dock langsung terisi), `initTraffic`, `initCityWalkers`.
2. **Pemanasan**: 1.500 langkah × 1/12 detik (≈125 detik simulasi) untuk semua site & toko, lalu `stockDelta` dan `arrivals` dikembalikan. Lalu 300 langkah `simCity`. Ini memblok main thread sebelum dunia 3D dibangun.
3. Kosongkan log, catat stok menipis, `Store.unread=2`.
4. `buildCityView`, `buildSiteView` ×5, `buildStoreView` ×2, `bindEntities`, `initWeatherFX`.
5. Terapkan preferensi Tampilan Bersih, posisikan kamera, `syncView`, hapus layar loading, `refreshUI(true)`.
6. `frame(now)`: `dt` dibatasi 0,05 → `tickClock` → `simSite` (bergiliran di LOWPOWER) → `simStore` → `simCity` (termasuk `alertsTick`) → `syncView` → `updateWeather` → kamera (sinematik / flight / follow) → `updateRoute` → render (dilewati saat tabel terbuka) → `drawLabels` → `refreshUI` tiap 0,5 detik.

Hasil uji headless (Chromium + SwiftShader, CPU render jadi lebih lambat dari perangkat nyata): layar loading hilang ±21 detik di desktop 1440×900, ±7 detik di 390×844. Tidak ada error JavaScript. Satu-satunya peringatan konsol: Three.js dimuat ganda.

---

## 10. Resep pengembangan

### Menambah gudang
1. Tambah objek ke `SITE_CONFIG` (a_core.js:35) dengan `gx` ∈ {-1,0,1} dan `gz` yang belum dipakai site/toko, lalu cek syarat pasangan gudang-toko (bagian 5). Isi `bays`, `forks`, `roof` (`gable`/`saw`/`flat`), `annex`, `capacity`, `stock`, `ontimePct`, `ontimeDelta`, `inventory`.
2. Tambah ke `SITE_PROFILE` kalau perlu profil khusus.
3. Lebar gedung harus muat di blok: `W` + area staging di barat (±25 m untuk Pos Sopir) tidak boleh melewati `bounds`.
4. Cek pencarian, menu site, dan sinematik otomatis ikut karena membaca `SITES()`.
5. Jalankan `node tests/headless-sim.mjs 30` untuk memastikan truk tidak macet.

### Menambah toko
Tambah ke `STORE_CONFIG` (b_layout.js:113) dengan `gx` ∈ {-1,0,1,2}, dan jangan taruh di kolom gx_gudang+1 di sebelah selatan gudang mana pun (bagian 5). Warna `color` dipakai papan nama & aksen. `freeStore`, `destOptions`, dan kartu "Arahkan pengiriman" otomatis menampilkannya.

### Menambah profil gudang baru
Sentuhan wajib: `SITE_PROFILE`, `PROFILE_UNIFORM` (b_layout:95), `FORK_LOOK` (d_part1:272), `paceMul` (b_layout:82), `buildSiteView` (dekorasi per `prof`), `profileLine` (e_ui:256), opsional `planMode`/`freeBayFor`/`findJob` untuk aturan operasi.

### Menambah jenis peringatan
Di `alertsTick`: hitung kondisi, panggil `upAlert(id,{sev:'crit'|'warn'|'info', kind, title, detail, siteId, ref, actions:[{id,label,primary,run:()=>'pesan toast'}]})`. Kalau aksi sudah dijalankan dan kondisi masih ada, set `a.state='done'` dan `a.doneLabel`. Penutupan otomatis sudah ditangani.

### Menambah cuaca
`WEATHER` + `WX_ORDER` (c_sim), `WXLOOK` (d_part2:421), daftar `WXL` di `alertsTick` bila perlu peringatan, efek partikel di `updateWeather`.

### Menambah kolom tabel / field publik
Ubah `SCHEMA` (kontrak data) dan `TABLES` (e_ui:299) bersamaan.

### Uji simulator (wajib sebelum push perubahan perilaku)
```bash
node tests/headless-sim.mjs 13 7 siang    # menit, seed, jam (siang|pagi|sore|malam|cycle)
node tests/headless-sim.mjs 13 7 malam
node tests/headless-sim.mjs 13 7 cycle
node tests/headless-sim.mjs 30 11 siang   # ketahanan
```
Regresi lengkap: `npm run uji` (`tests/regresi.mjs`, daftar skenario ada di sana, sejak v45.1 22 skenario termasuk jam makan dan ganti shift `15 11 17.9`, `15 12 5.9`; juga jalan otomatis di GitHub Actions). Daftar asalnya (16 skenario sejak v33 + 4 jam makan sejak v39 `15 7 11.9`, `15 8 12.9`, `15 9 23.9`, `15 10 0.4`): `13 7` siang/malam/cycle/pagi/sore, `30 11 siang`, `30 12 malam`, `20 13 pagi`, `20 14 sore`, `20 21 cycle`, `15 3 siang`, `15 5 pagi`, `15 8 sore`, `15 9 malam`, `20 31 siang`, `20 42 cycle`. Semua harus LULUS sebelum push.

Atau di browser: `index.html?selftest&menit=13&jam=malam&seed=7`. Untuk menyelidiki kegagalan, ulangi seed yang sama: hasilnya identik. Menambah invariant baru: tambahkan label di `SAFETY_LABELS` dan pemeriksaannya di `check()` dalam `makeSafetyChecker`.

---

## 11. Temuan audit (urut prioritas)

| # | Prioritas | Temuan | Lokasi | Saran |
|---|---|---|---|---|
| 1 | ✅ Selesai v29 | Three.js dimuat dan dieksekusi dua kali (unduhan kedua biasanya dari cache, tetapi parse + eksekusi ±600 KB terjadi dua kali; konsol: "Multiple instances") | shell.html:554 & a_core.js:1 | Hapus baris 1 di a_core.js |
| 2 | ✅ Selesai v44.1 | Hampir semua render memakai `innerHTML` dengan string data tanpa escape (nama, ID, item, alamat, teks kejadian). Aman selama data dari config sendiri, berbahaya begitu data datang dari WMS/API | e_ui.js | `esc()` + `cssColor()` dipakai di semua template; uji `?ujixss`. Aturan: teks data baru di template WAJIB lewat `esc()` |
| 3 | ✅ Selesai v29 | ID shipment acak 9.000 kemungkinan. Saat bentrok, `Store.add` **menimpa** shipment lama dan dua truk berbagi satu record. Terbukti: 1 tabrakan dalam simulasi 150 menit | b_layout.js:17 | Pakai `Store.nextId('SHP')` atau counter khusus |
| 4 | ✅ Selesai v45 | Tiga konsep "stok" yang tidak saling terhubung: `site.stock+stockDelta` (angka KPI, kapasitas ribuan), `inv[].qty` (unit per barang, **tidak pernah berkurang**, hanya bertambah saat restock), dan 10 slot staging fisik yang menggerakkan simulasi | a_core:100, b_layout:43, c_sim:181 | Satukan model sebelum integrasi WMS. Akibat sekarang: 6 peringatan "stok menipis" selalu ada sejak awal |
| 5 | ✅ Selesai v30 | Simulasi memakai `Math.random` di banyak tempat (dispatch, planMode, shipment, sopir), jadi kasus langka tidak bisa diulang | c_sim (banyak), b_layout | Suntik RNG ber-seed lewat satu `RAND` global; sudah ada `rng(seed)` |
| 6 | ✅ Selesai v45 | Panel notifikasi dirender ulang tiap 0,5 detik saat terbuka; klik bisa hilang kalau DOM diganti di antara pointerdown dan click | e_ui.js:247 → `renderNotif` | Render ulang hanya bila daftar peringatan berubah (bandingkan hash) |
| 7 | ✅ Selesai v45 | Pemanasan 1.500 langkah memblok main thread sebelum render pertama | e_ui.js:542 | Pecah per chunk dengan `await` atau jalankan di Web Worker |
| 8 | Diputuskan v45: tetap | Default `lumbung.clean='1'` memaksa mode Siang + Cerah, jadi fitur Real-time WIB dan lalu lintas kota tidak terlihat di kunjungan pertama | e_ui.js:548 | Keputusan produk: pertimbangkan default live |
| 9 | ✅ Selesai v45 | Waktu toast peringatan kritis memakai jam nyata (`new Date()`), sedangkan log memakai jam simulasi | e_ui.js:473-476 | Kirim `a.t` ke `showToast` |
| 10 | ✅ Selesai v45 | Dua listener `pointermove` mengatur kursor dengan cara berbeda (class `hover` vs `style.cursor`) | e_ui.js:341, 466 | Satukan |
| 11 | ✅ Selesai v45 | Kode mati: `makeGlowPointsOld`, `bodyHit`, `offsetPoly`, `labelTex`, `ribMat`, `SEVL`, `_I`, `ACT_LABEL`, `DIRV`, blok `if(cine.on){}`; `LOWP` dan `LOWPOWER` duplikat | beberapa | Bersihkan saat refactor modul |
| 12 | ✅ Selesai v40 | Dark mode belum konsisten (warna hardcode di splash, shiftbar, toast, kartu peringatan) | shell.html | Pindahkan ke token CSS |
| 13 | ✅ Selesai v32.1 | Pencarian di ponsel hampir tak terpakai (placeholder terpotong jadi 1 huruf di 390 px) | shell.html @820 | Ikon kaca pembesar yang membuka overlay pencarian |
| 14 | ✅ Selesai v45 | README menyebut "~310 KB", hasil build sekarang 321 KB; README menyebut tabel hasil uji otomatis, tetapi skrip ujinya tidak ada di repo (sekarang ada `tests/headless-sim.mjs` sebagai awal) | README | Perbarui |
| 15 | ✅ Selesai v42.2 | Teks di trailer truk mencetak `lumbung.id/lacak`, sedangkan domain resmi `lumbung.fusionify.id` | d_part1.js:166 | Samakan, atau pastikan domain itu memang dimiliki |
| 16 | ✅ Selesai v30 (PT Fusionify Digital) | README (baris 7 & 289), `package.json`, dan KONTEKS-PROYEK.md menulis "PT Fusionify Digital Group", sedangkan nama badan hukum FUSIONIFY yang dipakai di materi lain adalah "PT Fusionify Digital Store" | README, package.json | Pastikan mana yang benar lalu samakan |
| 17 | ✅ Selesai (`.gitattributes` sudah ada) | Salinan kerja di zip punya `src/shell.html`, `CHANGELOG.md`, dan `index.html` ber-CRLF (Windows), sedangkan repo `jundy779/Lumbung` menyimpan LF. Isinya sama, tetapi `git status` menganggap 3 file berubah total dan `index.html` hasil build jadi campuran CRLF/LF | root | Tambah `.gitattributes` berisi `* text=auto eol=lf` |
| 18 | ✅ Selesai v30 | Tabel gudang di KONTEKS-PROYEK.md §7 mengosongkan kolom forklift untuk toko, padahal tiap toko punya 1 forklift `FL-T` (b_layout.js:135) yang membongkar dan memuat retur | KONTEKS-PROYEK.md | Koreksi tabelnya |
| 19 | ✅ Ditandai v45 | Angka on-time, ETA, langkah pelacakan, dan riwayat sparkline adalah formula/kosmetik, bukan dihitung dari data | c_sim:749, e_ui:99, 204, 227 | Tandai jelas sebagai demo atau hitung dari histori shipment |

Yang **sudah bagus** dan sebaiknya dipertahankan: pemisahan View yang hanya membaca Store, `SCHEMA` sebagai kontrak, `pallet.location` sebagai satu-satunya sumber posisi palet, instancing yang disiplin, histeresis di peringatan, dan aksesibilitas dasar (aria, `prefers-reduced-motion`, fokus keyboard, `/` untuk cari, Esc untuk tutup).

---

## 12. Jalan menuju data nyata (adapter)

Untuk mengganti simulator dengan WMS/GPS/WebSocket, adapter harus:
1. Mengisi tabel Store dengan record ber-`kind` yang benar dan memasang relasi (`relate`) seperti di `b_layout.js`. View membutuhkan field non-publik juga: `truck.presence`, `truck.doorsT`, `truck.cabDoor`, `truck.curv`, `truck.v`, `truck.rev`, `forklift.lift`, `person.pose`, `person.look`, dll.
2. Mengonversi posisi GPS ke **koordinat lokal site** (`x - site.ox`, `z - site.oz`) dalam meter, dengan orientasi peta kota fiktif. Butuh tabel kalibrasi per site.
3. Memakai nama status truk yang sama (`truckStatus`, `dockStatus`, cineCandidates, alertsTick, updateRoute bergantung pada string status).
4. Menyediakan pengganti fungsi yang dipanggil UI: `setTruckDest`, `destOptions`, `runAlert`/`openAlerts`, `truckEta`, `ontimeNow`, dan fungsi jalur untuk menggambar rute (`approachPath`, `reversePath`, `departPath`, `storeTripPath`, `highwayOutPath`, `storeReversePath`).
5. Memanggil `Store.emit({siteId, siteIdx, text, color, t, ref})` untuk log kejadian.

Saran desain: buat antarmuka `Source` dengan dua implementasi (`SimSource`, `LiveSource`), dan pindahkan semua pemanggilan simulator dari UI ke antarmuka itu.

---

## 13. Rekomendasi untuk pengembangan besar (urutan yang masuk akal)

1. **Rapikan fondasi**: hapus Three.js ganda, perbaiki ID shipment, tambah `esc()`. Kecil, aman, langsung terasa.
2. **Pindah ke ES module + Vite** (masih bisa menghasilkan satu file lewat plugin single-file). Ini prasyarat TypeScript dan pemecahan file 900 baris.
3. **RNG ber-seed + mode `?selftest`** di atas `tests/headless-sim.mjs`. Jadikan uji invarian bagian dari CI (tabrakan 0, macet < 60 dtk, cross-dock arah benar, cek suhu sebelum bongkar).
4. **Satukan model stok** (palet ↔ unit barang ↔ kapasitas) supaya KPI bermakna.
5. **Lapisan `Source`** (bagian 12) lalu integrasi data nyata atau "Toko Live" FUSIONIFY BOT seperti di peta jalan README.
6. ✅ Selesai v73. **Upgrade Three.js** dari r128. Perubahan yang pasti kena: `renderer.outputEncoding`/`sRGBEncoding` → `outputColorSpace`/`SRGBColorSpace`, `texture.encoding` → `colorSpace`, `convertSRGBToLinear` tetap ada, pemakaian global `THREE` harus jadi import. Uji ulang `InstancedMesh.instanceColor` dan PMREM.
7. Fitur di peta jalan README: KPI khas per profil, check-in gerbang & area tunggu, pengiriman antar-gudang (butuh router dari site ke site, sekarang hanya site ↔ toko ↔ tol).

---

## 14. Aturan integrasi AI (Claude API): WAJIB pakai prompt caching

Keputusan pemilik proyek: setiap fitur AI di Lumbung (misalnya asisten "Tanya Lumbung", ringkasan peringatan, rekomendasi dispatch) **harus memakai prompt caching** supaya biaya hemat. Sumber: https://platform.claude.com/docs/en/build-with-claude/prompt-caching (dicek 18 Okt 2026).

### Arsitektur
- **Jangan panggil API dari browser.** Lumbung adalah file statis; API key yang ditaruh di `index.html` bisa dibaca siapa pun. Buat fungsi serverless Vercel (misalnya `api/tanya.js`) yang menyimpan key di Environment Variable `ANTHROPIC_API_KEY`, lalu UI memanggil `/api/tanya`.
- UI cukup mengirim pertanyaan + potongan data yang relevan dari `publicRecord()` (kontrak `SCHEMA`), bukan seluruh Store.

### Urutan prompt (cache dihitung dari depan: tools → system → messages)
1. `tools`: definisi tool tetap (jangan diubah antar request; perubahan apa pun di sini membatalkan semua cache).
2. `system`: instruksi + pengetahuan statis Lumbung (peran asisten, daftar site & profil, arti status truk, aturan peringatan, ringkasan `SCHEMA`). **Pasang `cache_control` di blok terakhir yang statis ini.**
3. `messages`: riwayat percakapan, lalu **snapshot data live di pesan user terakhir**, setelah breakpoint. Snapshot berubah tiap detik, jadi jangan pernah diletakkan sebelum breakpoint.

### Aturan supaya cache benar-benar kena
- Bagian statis harus ≥ **512 token** untuk Claude Opus 5.5 / Sonnet 5.5 / Haiku 5.5 (model lama 1.024-4.096). Di bawah itu, request tetap jalan tanpa cache dan tanpa error.
- Jangan masukkan jam, tanggal, ID acak, atau angka live ke `system`. Satu karakter beda = cache baru.
- Jaga `tool_choice`, keberadaan gambar, setelan thinking, dan `effort` tetap sama antar panggilan.
- TTL default 5 menit (`{"type":"ephemeral"}`), gratis diperpanjang tiap terbaca. Kalau jeda antar pertanyaan bisa lebih dari 5 menit, pakai `{"type":"ephemeral","ttl":"1h"}`.
- Maksimal 4 breakpoint. Untuk percakapan multi-turn paling gampang pakai **caching otomatis** (field `cache_control` di level atas request), plus satu breakpoint eksplisit di akhir `system`.
- Request paralel: tunggu respons pertama mulai keluar dulu, baru kirim sisanya, supaya semuanya membaca cache yang sama.
- Opsional: pre-warm saat halaman dibuka dengan `max_tokens: 0` dan breakpoint di prefix bersama.

### Biaya (relatif ke harga input normal)
Tulis cache 5 menit 1,25×, tulis cache 1 jam 2×, baca cache 0,1× (0,05× untuk Opus 5.5 dan Sonnet 5.5). Breakpoint sendiri gratis.

### Pantau
Catat `usage.cache_read_input_tokens` dan `usage.cache_creation_input_tokens` di log fungsi serverless. Kalau keduanya 0 terus, prefix-nya terlalu pendek atau ada yang berubah antar request. Total input = `cache_read + cache_creation + input_tokens`.

### Kerangka `api/tanya.js`
```js
// Vercel serverless function. Key di env ANTHROPIC_API_KEY, tidak pernah dikirim ke browser.
import { LUMBUNG_SYSTEM } from './lumbung-system.js'; // teks statis ≥512 token, tanpa jam/angka live

export default async function handler(req, res) {
  const { question, snapshot, history = [] } = req.body;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-haiku-5-5',
      max_tokens: 800,
      cache_control: { type: 'ephemeral' },                       // caching otomatis untuk riwayat percakapan
      system: [{ type: 'text', text: LUMBUNG_SYSTEM, cache_control: { type: 'ephemeral', ttl: '1h' } }],
      messages: [...history, { role: 'user', content: `Data operasional saat ini (JSON):\n${JSON.stringify(snapshot)}\n\nPertanyaan: ${question}` }]
    })
  });
  const data = await r.json();
  console.log('cache', data.usage?.cache_read_input_tokens, data.usage?.cache_creation_input_tokens);
  res.status(r.status).json(data);
}
```
Catatan: `vercel.json` sekarang memakai `outputDirectory: public` untuk file statis; folder `api/` di root tetap dikenali Vercel sebagai serverless function. Batasi juga panjang pertanyaan dan pasang rate limit sederhana supaya kuota tidak dihabiskan orang lain.

---

## 15. Konvensi kode yang dipakai

- Gaya padat satu baris, nama pendek (`t` truk, `f` forklift, `s`/`site`, `st` toko, `P` path, `R` RNG). Pertahankan gaya ini saat menambal agar diff kecil, atau refactor sekaligus saat pindah modul.
- Teks UI, komentar, dan log dalam Bahasa Indonesia. Format angka `id-ID`.
- Warna merek: biru `#2E5BFF`; hijau OK `#178A55`; amber `#B76E00`; merah `#C93C3C`/`#DC2626`; ungu toko/retur `#7C3AED`.
- Kredit README: terinspirasi video konsep WareTrack, semua aset dibuat ulang dari nol. Jangan menyalin aset atau merek WareTrack.

---

## 16. Backlog dari sesi pengembangan sebelumnya (dicatat 18 Okt 2026)

### 16.1 Fitur yang sudah disepakati, belum dikerjakan
Urutan pengerjaan yang disarankan: **B → A → C → D**. Fondasi uji dulu, supaya fitur berikutnya tidak diam-diam merusak simulator.

**A. Tahap 3: KPI & grafik khas per gudang** ✅ selesai di v31 (lihat catatan v31 di atas)
- Sekarang: hanya satu baris `profileLine()` (e_ui.js:256), dan angkanya formula kosmetik (suhu = sinus + jumlah pintu terbuka, paket/jam = rumus dari stok).
- Butuh data riwayat: tambahkan ring buffer `site.metrics` yang diisi di `simSite()` tiap N detik simulasi, lalu grafik SVG di panel detail (pola `sparkPath` bisa dipakai ulang).
- Gudang Dingin: suhu ruang 24 jam, dihitung dari pintu dock yang terbuka (`doorState`) dan pemulihan pendingin.
- Cross-Dock: waktu transit butuh **cap waktu di palet** (`pallet.inT` saat dibongkar di bay inbound, dihitung saat dimuat di bay outbound). Palet sekarang tidak menyimpan riwayat.
- Hub Robotik: peta panas AGV = grid sel ±1 m yang mengakumulasi `f.pos` forklift, ditampilkan sebagai tekstur canvas di lantai atau mini-map di panel.
- DC: paket/jam dari laju `outToday` sungguhan, bukan rumus.

**B. Fondasi anti-bug: seed + `?selftest`** ✅ selesai di v30 (lihat catatan v30 di atas)
- Ada 28 pemanggilan `Math.random` di b_layout.js + c_sim.js. Ganti dengan satu RNG global `RAND = rng(seed)` dari `?seed=`. RNG lama tetap dipakai untuk hal kosmetik di View/UI (6 pemanggilan) supaya tidak mengganggu urutan angka simulasi.
- Mode uji harus memakai jam tetap (bukan `live`), karena `nowWIB()` ikut memengaruhi shift dan kepadatan lalu lintas.
- `?selftest`: jalankan simulasi dipercepat di browser dengan pemeriksa invarian yang ada di tabel README (tabrakan, zebra cross, pintu dibuka di jalan, arah cross-dock, cek suhu sebelum bongkar, tujuan pengarahan), lalu tampilkan hasil sebagai overlay. Logika pemeriksanya bisa dibagi dengan `tests/headless-sim.mjs`.

**C. Check-in gerbang & area tunggu truk** ✅ selesai di v32 (lihat catatan v32 di atas)
- Sekarang truk langsung `toll_in → approach` ke bay, dan truk yang tidak dapat bay menunggu di luar peta (status `away`). Pos satpam (`site.gate`) hanya dekorasi; palang yang bergerak hanya di gerbang tol.
- Perlu status baru, misalnya `gate_checkin` (berhenti di palang, satpam mendekat, palang naik) dan `yard_wait` (parkir di area tunggu bila belum ada bay), plus palang di pos satpam per site.
- Hati-hati dengan sistem reservasi `canAcquire`/`resBlock`, klaim persimpangan, dan rute pejalan kaki satpam. Validasi dengan selftest dari B.

**D. Pengiriman antar-gudang + mengarahkan truk yang sedang datang** ✅ selesai di v33 (lihat catatan v33 di atas)
- Router sekarang hanya site ↔ toko ↔ tol. Pintu masuk site di `(gx*100-50, gz*76+38)` sudah dipakai `storeToHomePath`, jadi rute site→site bisa disusun dari `route()` yang sama.
- **Hambatan terbesar**: posisi truk disimpan dalam koordinat lokal site asal, mesh-nya menempel di group site asal, dan forklift hanya melayani `site.trucks`. Kunjungan ke toko berhasil karena toko punya logika khusus (`st.trucks`, `simStore`). Untuk antar-gudang, pilihannya: (1) mekanisme "truk tamu" seperti toko, atau (2) refactor posisi truk ke koordinat dunia. Opsi 2 lebih bersih dan sekaligus membantu integrasi GPS (bagian 12).
- Mengarahkan truk yang sedang datang ke dock lain: perlu melepas reservasi bay lama (`bay.truck`, `t.res`, klaim persimpangan) dan menghitung ulang `approachPath`. Perhatikan batasan penempatan gx di bagian 5.

### 16.2 Ide yang pernah diusulkan, belum dipilih
- Bisnis: ~~garis waktu & putar ulang~~ (selesai v35), laporan & ekspor PDF/Excel, ~~analitik dock~~ (selesai v43).
- UX: tombol mode gelap manual (token CSS sudah ada, tapi warna hardcode perlu dibereskan dulu, lihat temuan #12), tur perkenalan, pintasan keyboard lengkap, versi bahasa Inggris (semua teks sekarang hardcode di template).
- Suasana: ~~lampu sein, rem, mundur~~ (selesai v34), ~~KRL, suara ambien, mode foto~~ (selesai v36), siluet Gunung Salak (tidak bisa terlihat dengan sudut kamera sekarang, lihat v41), KRL melintas, suara ambien, bloom lampu malam (butuh post-processing, berat untuk ponsel).
- Kehidupan: ~~pekerja datang naik motor~~ (v41), ~~istirahat siang~~ (v39), jas hujan saat hujan (`p.look` + `recolorPerson`), kejadian tak terduga seperti truk mogok (bisa memakai jalur peringatan `stuck`).
- Sinematik: shot bercerita mengikuti satu truk dari gerbang sampai dock, mode foto untuk materi promosi.

### 16.3 Batasan yang masih ada
- Data masih simulasi (bagian 12).
- Pengaman truk di zebra cross sudah ada, tapi belum bisa dibuktikan 100% tanpa seed (B).
