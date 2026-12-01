// Uji Lumbung di browser sungguhan (Chromium headless lewat Playwright):
//   1. halaman termuat tanpa error JavaScript, layar pemuatan selesai, peta tergambar
//   2. ?selftest  : simulasi dipercepat + pemeriksa keselamatan (sama dengan tests/headless-sim.mjs)
//      sidik jarinya harus sama dengan tests/headless-sim.mjs untuk menit/seed/jam yang sama (harness = startup aplikasi)
//   3. ?ujixss    : semua panel dirender dengan teks data berbahaya, tidak boleh ada HTML/skrip yang hidup
//   4. ?lang=en&ujibahasa : semua tampilan dijelajahi dalam bahasa Inggris, tidak boleh ada teks yang belum diterjemahkan
//   5. ?lang=en&ujilaporan : laporan PDF & Excel tiap gudang (struktur PDF/xref, CRC zip, semua XML valid, teks data berbahaya, terjemahan)
//
// Pemakaian (Playwright tidak masuk package.json supaya aplikasi tetap tanpa dependensi):
//   npm i --no-save playwright && npx playwright install chromium
//   npm run build && node tests/uji-browser.mjs
//   CHROME_PATH=/usr/bin/google-chrome node tests/uji-browser.mjs   (pakai Chrome yang sudah terpasang)
//   MENIT=2 SEED=7 JAM=siang node tests/uji-browser.mjs
//   THREE_LOKAL=node_modules/three/build/three.min.js node tests/uji-browser.mjs   (tanpa internet: Three.js r128 dari file lokal)
// Three.js & font dimuat dari CDN seperti di produksi, jadi butuh internet.
// Kode keluar 1 bila ada yang gagal.
import http from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch (_) { console.error('Playwright belum terpasang: npm i --no-save playwright && npx playwright install chromium'); process.exit(1); }
const { MENIT = '2', SEED = '7', JAM = 'siang', CHROME_PATH, THREE_LOKAL } = process.env;

const TYPES = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.js': 'text/javascript', '.json': 'application/json' };
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); let f = path.join(ROOT, 'public', decodeURIComponent(u.pathname));
  if (u.pathname === '/' ) f = path.join(ROOT, 'public', 'index.html');
  if (!f.startsWith(path.join(ROOT, 'public')) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f));
}).listen(0);
const base = `http://localhost:${srv.address().port}`;
if (!existsSync(path.join(ROOT, 'public', 'index.html'))) { console.error('public/index.html belum ada. Jalankan npm run build dulu.'); process.exit(1); }

const browser = await pw.chromium.launch({ executablePath: CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const hasil = [];
async function uji(nama, url, tunggu, nilai, batas = 900_000) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const err = []; page.on('pageerror', e => err.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') err.push(m.text().slice(0, 300)); });
  await page.addInitScript(() => { try { localStorage.setItem('lumbung.tour', '1'); } catch (_) {} });
  if (THREE_LOKAL) { await page.route(/three(\.min)?\.js/, r => r.fulfill({ body: readFileSync(path.resolve(THREE_LOKAL)), contentType: 'text/javascript' }));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' })); }
  const t0 = Date.now(); let ok = false, info = null;
  try { await page.goto(base + url, { timeout: 120_000 }); await page.waitForFunction(tunggu, null, { timeout: batas, polling: 1000 }); info = await page.evaluate(nilai); ok = !!info.pass && err.length === 0; }
  catch (e) { info = { galat: String(e).slice(0, 300) }; }
  hasil.push({ nama, ok, detik: Math.round((Date.now() - t0) / 1000), info, err: err.slice(0, 5) });
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${nama} · ${Math.round((Date.now() - t0) / 1000)} dtk · ${JSON.stringify(info).slice(0, 300)}${err.length ? '\n       error: ' + err.join(' | ').slice(0, 500) : ''}`);
  await page.close();
}

await uji('halaman termuat', '/?notour&debug',
  () => window.__L && (!document.getElementById('loading') || document.getElementById('loading').classList.contains('done')),
  () => { const { renderer } = window.__L; return { pass: renderer.info.render.calls > 0, drawCall: renderer.info.render.calls, segitiga: renderer.info.render.triangles, label: document.querySelectorAll('#labels .tag').length }; });
await uji('uji mandiri simulasi', `/?selftest&menit=${MENIT}&jam=${JAM}&seed=${SEED}`,
  () => window.__selftest,
  () => ({ pass: window.__selftest.pass, sidik: window.__selftest.fingerprint, gagal: window.__selftest.rows.filter(r => !r.ok).map(r => r.label) }));
{ let out = ''; try { out = execFileSync(process.execPath, [path.join(ROOT, 'tests', 'headless-sim.mjs'), MENIT, SEED, JAM]).toString(); } catch (e) { out = String(e.stdout || ''); }
  let node = {}; try { node = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1)); } catch (_) {}
  const b = hasil[hasil.length - 1], sama = b.info && b.info.sidik === node.fingerprint;
  hasil.push({ nama: 'sidik jari browser = Node', ok: sama }); console.log(`${sama ? 'LULUS' : 'GAGAL'}  sidik jari browser = Node · browser ${b.info && b.info.sidik} · Node ${node.fingerprint}`); }
await uji('uji XSS', '/?ujixss&notour',
  () => window.__ujixss,
  () => { const r = window.__ujixss; return { pass: r.pass, disisipkan: r.injected, dijalankan: r.fired, escapeGanda: r.doubleEscaped, tampil: r.shown }; });

await uji('bahasa Inggris lengkap', `/?lang=en&ujibahasa&menit=${process.env.MENIT_BAHASA || 3}`,
  () => window.__ujibahasa,
  () => { const r = window.__ujibahasa; return { pass: r.pass, tampilan: r.views, belumDiterjemahkan: r.miss.length, contoh: r.miss.slice(0, 8).map(m => m.contoh), galat: r.galat }; }, 1_500_000);

await uji('laporan PDF & Excel', '/?lang=en&ujilaporan&notour',
  () => window.__ujilaporan,
  () => { const r = window.__ujilaporan; return { pass: r.pass, gudang: r.sites.map(x => `${x.id} ${x.pages} hlm ${x.pdfKB}/${x.xlsxKB} KB${x.pdfOk && x.xlsxOk ? '' : ' ' + [...x.pdfErr, ...x.xlsxErr].join(',')}`), dataBerbahaya: r.hostile && r.hostile.pdf.ok && r.hostile.xlsx.ok, belumDiterjemahkan: r.miss.map(m => m.contoh).slice(0, 8), galat: r.galat }; });

await browser.close(); srv.close();
const gagal = hasil.filter(h => !h.ok);
console.log(`\n${hasil.length - gagal.length}/${hasil.length} uji browser lulus`);
process.exit(gagal.length ? 1 : 0);
