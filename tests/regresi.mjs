// Regresi lengkap simulator Lumbung: semua skenario wajib sebelum push, dijalankan paralel.
// Dipakai lokal dan di GitHub Actions (.github/workflows/uji.yml).
//
// Pemakaian:
//   node tests/regresi.mjs                 jalankan semua skenario, bandingkan sidik jari dengan tests/sidik-jari.json
//   node tests/regresi.mjs --perbarui      jalankan semua, lalu tulis ulang tests/sidik-jari.json
//                                          (hanya bila perubahan perilaku simulasi memang disengaja)
//   node tests/regresi.mjs --bagian 2/4    jalankan seperempat skenario (untuk dibagi ke beberapa mesin CI)
//   node tests/regresi.mjs --tanpa-sidik   hanya pemeriksa keselamatan, sidik jari tidak dibandingkan
//   node tests/regresi.mjs --paralel 2     jumlah proses sekaligus (bawaan: jumlah inti CPU)
//
// Gagal (kode keluar 1) bila ada pemeriksa keselamatan yang gagal, atau sidik jari berbeda dari yang tercatat.
// Sidik jari beda tapi semua pemeriksa lulus = perilaku simulasi berubah. Kalau memang disengaja, jalankan --perbarui
// lalu sebutkan di CHANGELOG. Kalau tidak disengaja (mis. perubahan yang seharusnya hanya tampilan), cari penyebabnya.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import os from 'node:os';

/* menit, seed, jam. Jam boleh nama mode (siang|pagi|sore|malam|cycle) atau angka (11.9 = 11.54).
   Catatan: pagi (07.00) dan sore (17.24) sama-sama jam sibuk lalu lintas dan sama-sama shift pagi, jadi untuk seed yang sama
   hasilnya identik. Pergantian shift baru teruji di 5.9 dan 17.9 (melewati 06.00 dan 18.00). */
export const SKENARIO = [
  '13 7 siang', '13 7 malam', '13 7 cycle', '13 7 pagi', '13 7 sore',
  '30 11 siang', '30 12 malam', '20 13 pagi', '20 14 sore', '20 21 cycle',
  '15 3 siang', '15 5 pagi', '15 8 sore', '15 9 malam', '20 31 siang', '20 42 cycle',
  '15 7 11.9', '15 8 12.9', '15 9 23.9', '15 10 0.4',   // jam makan (v39)
  '15 11 17.9', '15 12 5.9',                             // ganti shift sore & subuh (v45.1)
];

const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i < 0 ? null : (args[i + 1] || ''); };
const PERBARUI = args.includes('--perbarui'), TANPA = args.includes('--tanpa-sidik');
const FILE = new URL('./sidik-jari.json', import.meta.url);
const N = Math.max(1, +(opt('--paralel') || os.availableParallelism?.() || os.cpus().length));
let daftar = SKENARIO;
if (opt('--bagian')) { const [k, n] = opt('--bagian').split('/').map(Number); daftar = SKENARIO.filter((_, i) => i % n === k - 1); }
const catatan = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};

const jalan = sc => new Promise(res => {
  const t0 = Date.now(), p = spawn(process.execPath, [new URL('./headless-sim.mjs', import.meta.url).pathname, ...sc.split(' ')]);
  let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  p.on('close', code => { let rep = null; try { rep = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1)); } catch (_) {}
    res({ sc, ok: code === 0 && !!rep?.pass, fp: rep?.fingerprint || '?', gagal: rep?.failed || [], detik: Math.round((Date.now() - t0) / 1000), log: rep ? '' : out.slice(-600) }); });
});

console.log(`Regresi Lumbung · ${daftar.length} skenario · ${N} proses paralel`);
const hasil = []; let i = 0;
await Promise.all(Array.from({ length: Math.min(N, daftar.length) }, async () => {
  while (i < daftar.length) { const sc = daftar[i++]; const r = await jalan(sc); hasil.push(r);
    const lama = catatan[sc], beda = !TANPA && !PERBARUI && lama && lama !== r.fp;
    r.beda = beda; r.baru = !TANPA && !PERBARUI && !lama;
    console.log(`${r.ok ? 'LULUS' : 'GAGAL'}  ${sc.padEnd(12)} sidik ${r.fp}${beda ? ` (tercatat ${lama})` : r.baru ? ' (belum tercatat)' : ''} · ${r.detik} dtk`);
    for (const g of r.gagal) console.log(`       ✗ ${g.cek}: ${g.jumlah} · ${JSON.stringify(g.contoh).slice(0, 200)}`);
    if (r.log) console.log(r.log); } }));

if (PERBARUI) {
  const baru = { ...catatan }; for (const r of hasil) if (r.ok) baru[r.sc] = r.fp;
  const urut = Object.fromEntries(SKENARIO.filter(s => baru[s]).map(s => [s, baru[s]]));
  writeFileSync(FILE, JSON.stringify(urut, null, 1) + '\n'); console.log(`\nsidik-jari.json diperbarui (${Object.keys(urut).length} skenario)`);
}
const gagal = hasil.filter(r => !r.ok), beda = hasil.filter(r => r.beda), baru = hasil.filter(r => r.baru);
console.log(`\n${hasil.length - gagal.length}/${hasil.length} lulus pemeriksa keselamatan` + (TANPA || PERBARUI ? '' : ` · ${beda.length} sidik jari berubah · ${baru.length} belum tercatat`));
if (beda.length) console.log('Perilaku simulasi berubah. Kalau disengaja: node tests/regresi.mjs --perbarui, lalu catat di CHANGELOG.');
process.exit(gagal.length || beda.length || baru.length ? 1 : 0);
