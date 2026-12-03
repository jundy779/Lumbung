/* ==========================================================================
   v46 · BAHASA ID / EN
   Teks sumber tetap bahasa Indonesia di seluruh kode. Mode EN menerjemahkan di lapis tampilan:
   - setiap simpul teks dan atribut (title, aria-label, placeholder, alt, data-tip) yang masuk ke halaman
     diterjemahkan oleh MutationObserver, jadi template di e_ui.js tidak perlu diubah satu per satu;
   - angka, jam, ID (TRK-3104, BGR-01-B2, SA3…), pelat, dan nama data (gudang, barang, sopir, jalan, kota…)
     diganti {0},{1}… sebelum dicari di kamus, lalu diisi kembali (angka & jam ikut format Inggris, nama
     yang punya terjemahan ikut diterjemahkan);
   - teks di kanvas 3D memakai T() saat dibuat.
   Bahasa: ?lang=en|id (sementara) atau pilihan di menu Waktu & Cuaca (disimpan di localStorage['lumbung.lang']).
   Mengganti bahasa memuat ulang halaman, karena teks kanvas 3D dibuat sekali saat startup.
   ?ujibahasa (mode EN) menjelajahi semua tampilan dan melaporkan teks yang belum punya terjemahan.
   Simulator (c_sim.js) tidak memakai file ini, jadi harness Node & sidik jari tidak terpengaruh.
   ========================================================================== */
const LANG=(()=>{ let l='id'; try{ const q=QS.get('lang'), s=localStorage.getItem('lumbung.lang'); l=q==='en'||q==='id'?q:s==='en'?'en':'id'; }catch(_){} return l; })();
const EN=LANG==='en';
const I18N={names:[], nameRe:null, nameKey:'', miss:new Map(), made:new Set(), obs:null};
const I18N_ATTR=['title','aria-label','placeholder','alt','data-tip'];
/* nama data yang diperlakukan sebagai token (bukan kalimat): diambil dari Store & konfigurasi saat dibutuhkan */
function i18nNames(){
  const S=typeof Store!=='undefined'&&Store.tables?Store.tables:null, cnt=S?[...Object.values(S)].reduce((a,m)=>a+m.size,0):0, key=String(cnt);
  if(I18N.nameRe&&I18N.nameKey===key) return I18N.nameRe;
  const set=new Set(), add=v=>{ if(typeof v==='string'&&v.trim().length>1) set.add(v.trim()); };
  try{ CITIES.forEach(add); CUSTOMERS.forEach(add); DRIVERS.forEach(add); WORKERS.forEach(add); CARRIERS.forEach(c=>add(c.name)); }catch(_){}
  try{ SITE_CONFIG.forEach(c=>{ add(c.name); add(c.address); add(c.type); (c.inventory||[]).forEach(i=>add(i[0])); }); }catch(_){}
  try{ STORE_CONFIG.forEach(c=>{ add(c.name); add(c.address); add(c.type); }); }catch(_){}
  try{ for(const c of FACTORIES){ add(c.name); add(c.address); add(c.type); } add(KAWASAN.name); }catch(_){}
  try{ KAMPUNG.wNames.forEach(add); add('Masjid Al-Hikmah'); }catch(_){}
  try{ SORT_DEST.forEach(d=>add(d.name)); }catch(_){}
  try{ Object.values(ROAD_NAMES_H).forEach(add); Object.values(ROAD_NAMES_V).forEach(add); }catch(_){}
  if(S){ for(const s of S.sites.values()){ add(s.name); add(s.address); add(s.type); (s.inv||[]).forEach(i=>add(i.name)); }
    for(const s of S.stores.values()){ add(s.name); add(s.address); add(s.type); }
    for(const p of S.people.values()) add(p.name);
    for(const t of S.trucks.values()){ add(t.driver); add(t.plate); if(t.carrier) add(t.carrier.name); }
    for(const f of S.forklifts.values()) if(f.drivers){ add(f.drivers.pagi); add(f.drivers.malam); }
    for(const p of S.pallets.values()) add(p.item);
    for(const sh of S.shipments.values()){ add(sh.customer); add(sh.origin); add(sh.destination); } }
  for(const k of Object.keys(I18N_NAMES)) add(k);
  const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  I18N.names=[...set].sort((a,b)=>b.length-a.length);
  I18N.nameRe=I18N.names.length?new RegExp(`(?<![\\p{L}\\p{N}])(?:${I18N.names.map(esc).join('|')})(?![\\p{L}\\p{N}])`,'u'):null;
  I18N.nameKey=key; return I18N.nameRe; }
/* token selain nama: ID kode, pelat, jam, angka */
const I18N_TOK=/\b[A-Z]{1,5}(?:-[A-Z0-9]+)+\b|\bL\d{3,4}-[A-Z]\b|\b[A-Z]{1,2}\d{1,3}\b|(?<=\d )(?:Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Sep|Okt|Nov|Des)\b|\b[A-Z]{1,2} \d{1,4} [A-Z]{1,3}\b|\b\d{1,2}[.:]\d{2}(?::\d{2})?\b(?![.,]?\d)|\d+(?:[.,]\d+)*/gu;
const I18N_MONTH={Mei:'May',Agu:'Aug',Okt:'Oct',Des:'Dec'};
function i18nTokOut(tok,kind){
  if(kind==='name') return I18N_NAMES[tok]??I18N_EN[tok]??tok;
  if(I18N_MONTH[tok]) return I18N_MONTH[tok];
  if(/^\d{1,2}[.:]\d{2}(?::\d{2})?$/.test(tok)) return tok.replace('.',':');
  if(/^\d+(?:[.,]\d+)*$/.test(tok)) return tok.replace(/[.,]/g,c=>c==='.'?',':'.');
  return tok; }
/* "Stok Kardus Lipat (M) menipis (182 unit)" → kunci "Stok {0} menipis ({1} unit)" + token */
function i18nTemplate(s){
  const toks=[], kinds=[]; let out=''; const re=i18nNames();
  /* nama dulu (bisa mengandung angka/spasi), lalu token lain di sisa teks */
  const parts=[]; let rest=s;
  if(re){ let m; while(rest&&(m=rest.match(re))){ parts.push([rest.slice(0,m.index),null]); parts.push([m[0],'name']); rest=rest.slice(m.index+m[0].length); } }
  parts.push([rest,null]);
  for(const [txt,kind] of parts){ if(kind){ out+='{'+toks.length+'}'; toks.push(txt); kinds.push(kind); continue; }
    out+=txt.replace(I18N_TOK,m=>{ const i=toks.length; toks.push(m); kinds.push('tok'); return '{'+i+'}'; }); }
  return {key:out,toks,kinds}; }
/* terjemahkan satu teks; mengembalikan teks asli bila tidak ada padanan.
   Urutan: cocok persis → cocok pola (token) → dipecah per bagian " · " / " → " lalu tiap bagian dicari lagi. */
/* v47: keluaran Inggris yang sudah jadi (teks maupun pola {n}) tidak diterjemahkan ulang. Dulu setelah cache I18N.made dikosongkan,
   teks Inggris yang diproses ulang tercatat sebagai "belum diterjemahkan" */
let I18N_OUT=null; const i18nOut=()=>I18N_OUT||(I18N_OUT=new Set([...Object.values(I18N_EN),...Object.values(I18N_NAMES)]));
function trCore(core,miss){
  let out=I18N_EN[core]??I18N_NAMES[core]; if(out!=null) return out; if(i18nOut().has(core)) return core;
  const {key,toks,kinds}=i18nTemplate(core), fill=t=>t.replace(/\{(\d+)\}/g,(_,i)=>i18nTokOut(toks[+i],kinds[+i]));
  if(I18N_EN[key]==null&&i18nOut().has(key)) return core;
  if(!/\p{L}/u.test(key.replace(/\{\d+\}/g,''))) return fill(key);
  if(I18N_EN[key]!=null) return fill(I18N_EN[key]);
  const parts=core.split(/( · | → |, |: )/);
  if(parts.length>1){ const o=parts.map((x,i)=>i%2?x:(x?trCore(x,miss):'')); if(o.every(x=>x!=null)) return o.join(''); return null; }
  if(miss&&!I18N.miss.has(key)) I18N.miss.set(key,core); return null; }
const I18N_ONE={trucks:'truck',pallets:'pallet',units:'unit',minutes:'minute',hours:'hour',rows:'row',AGVs:'AGV',seconds:'second',parcels:'parcel',doors:'door'};
const i18nOne=t=>t.replace(/(^|[^\d.,])1 (trucks|pallets|units|minutes|hours|rows|AGVs|seconds|parcels|doors)\b/g,(_,a,w)=>a+'1 '+I18N_ONE[w]);
function trText(s){
  if(!EN||typeof s!=='string'||I18N.made.has(s)) return s;
  if(!/\p{L}/u.test(s)){ if(!/\d[.,]\d/.test(s)) return s;   /* angka saja: 1.303 → 1,303 · 97,1% → 97.1% */
    const {key,toks,kinds}=i18nTemplate(s), r=key.replace(/\{(\d+)\}/g,(_,i)=>i18nTokOut(toks[+i],kinds[+i])); I18N.made.add(r); return r; }
  const m=s.match(/^([\s·→]*)([\s\S]*?)([\s·→]*)$/), core=m[2];
  let out=trCore(core,true); if(out==null) return s; out=i18nOne(out);
  const r=m[1]+out+m[3]; if(I18N.made.size>20000) I18N.made.clear(); I18N.made.add(r); return r; }
const T=trText;   /* untuk teks kanvas, judul dokumen, dan string yang tidak lewat DOM */
function trNode(n){
  if(n.nodeType===3){ const p=n.parentNode; if(!p||p.nodeName==='SCRIPT'||p.nodeName==='STYLE'||(p.closest&&p.closest('[data-noi18n]'))) return; const t=trText(n.data); if(t!==n.data) n.data=t; return; }
  if(n.nodeType!==1||n.nodeName==='SCRIPT'||n.nodeName==='STYLE'||n.hasAttribute('data-noi18n')) return;
  for(const a of I18N_ATTR) trAttr(n,a);
  for(let c=n.firstChild;c;c=c.nextSibling) trNode(c); }
function trAttr(el,a){ const v=el.getAttribute&&el.getAttribute(a); if(!v) return; const t=a==='data-tip'?v.split('|').map(trText).join('|'):trText(v); if(t!==v) el.setAttribute(a,t); }
function i18nStart(){ if(!EN) return; document.documentElement.lang='en'; document.title=T(document.title); trNode(document.body);
  I18N.obs=new MutationObserver(ms=>{ for(const m of ms){ if(m.type==='characterData') trNode(m.target); else if(m.type==='attributes') trAttr(m.target,m.attributeName); else for(const n of m.addedNodes) trNode(n); } });
  I18N.obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:I18N_ATTR}); }
function setLang(l){ try{ localStorage.setItem('lumbung.lang',l); }catch(_){} const u=new URL(location.href); u.searchParams.delete('lang'); location.href=u.toString(); }
/* nama data yang punya padanan Inggris (barang, jenis gudang, nama fasilitas). Nama orang, jalan, kota, pelanggan tetap */
const I18N_NAMES={};   /* diisi a_i18n_en.js */
/* kamus kalimat & template. Kunci = teks Indonesia persis (spasi di tepi diabaikan), {n} = token. */
const I18N_EN={};      /* diisi a_i18n_en.js */
