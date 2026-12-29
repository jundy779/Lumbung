// Merakit src/ menjadi satu file index.html (tanpa dependensi).
// Hasil ditulis ke index.html (root) dan public/index.html (output Vercel).
// Pemakaian: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs';

const parts = ['shell.html', 'a_core.js', 'a_i18n.js', 'a_i18n_en.js', 'b_layout.js', 'c_sim.js', 'd_part1.js', 'd_part2.js', 'e_report.js', 'e_ui.js'];
const out = parts.map((f) => readFileSync(new URL(`./src/${f}`, import.meta.url), 'utf8')).join('');

/* paket Three.js hanya berisi nama yang dipakai: hentikan build bila src/ memakai THREE.* yang belum ada di dalamnya */
const three = out.match(/src="(assets\/three-r\d+\.min\.js)"/)[1], paket = readFileSync(new URL(three, import.meta.url), 'utf8');
const kurang = [...new Set([...out.matchAll(/\bTHREE\.([A-Za-z_]\w*)/g)].map((m) => m[1]))].filter((n) => !new RegExp(`[{,]${n}:\\(\\)=>`).test(paket));
if (kurang.length) { console.error(`${three} belum memuat: ${kurang.join(', ')}. Jalankan ulang alat/rakit-three.mjs (petunjuk di file itu).`); process.exit(1); }

writeFileSync(new URL('./index.html', import.meta.url), out);
mkdirSync(new URL('./public/', import.meta.url), { recursive: true });
writeFileSync(new URL('./public/index.html', import.meta.url), out);
/* aset statis (logo untuk og:image & apple-touch-icon) ikut disalin ke public/assets */
mkdirSync(new URL('./public/assets/', import.meta.url), { recursive: true });
for (const f of readdirSync(new URL('./assets/', import.meta.url))) copyFileSync(new URL(`./assets/${f}`, import.meta.url), new URL(`./public/assets/${f}`, import.meta.url));
console.log(`index.html dirakit (${(out.length / 1024).toFixed(0)} KB) → ./index.html, ./public/index.html`);
