// Membuat ulang assets/three-r<versi>.min.js: Three.js yang hanya berisi bagian yang dipakai src/, sebagai window.THREE.
// Tidak ikut `npm run build`; jalankan hanya saat menaikkan versi Three.js atau memakai kelas THREE.* baru di src/:
//   npm i --no-save --no-package-lock three@0.188.0 esbuild && node alat/rakit-three.mjs
import { build } from 'esbuild';
import { readFileSync, readdirSync } from 'node:fs';
const src = readdirSync('src').filter((f) => f.endsWith('.js')).map((f) => readFileSync('src/' + f, 'utf8')).join('\n');
const names = [...new Set([...src.matchAll(/\bTHREE\.([A-Za-z_]\w*)/g)].map((m) => m[1]).concat('REVISION'))].sort();
const { version } = JSON.parse(readFileSync('node_modules/three/package.json', 'utf8'));
const out = `assets/three-r${version.split('.')[1]}.min.js`;
await build({ stdin: { contents: `export { ${names.join(', ')} } from 'three';`, resolveDir: '.' }, bundle: true, minify: true, format: 'iife', globalName: 'THREE', target: 'es2019', outfile: out,
  banner: { js: `/* three.js r${version.split('.')[1]} · MIT · https://threejs.org/license · hanya bagian yang dipakai Lumbung (alat/rakit-three.mjs) */` } });
console.log(out, names.length, 'nama', (readFileSync(out).length / 1024).toFixed(0), 'KB');
