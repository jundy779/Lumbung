
/* ==========================================================================
   LAPISAN 4 · UI — panel, tabel, inspeksi data. Hanya MEMBACA Store.
   ========================================================================== */
const SITES=()=>Store.all('sites');

/* ---------- ikon isometrik mini (digambar di canvas, tanpa file gambar) ---------- */
const ICON3D=(()=>{ const cache={};
  const cv=(w,h,draw)=>{ const c=document.createElement('canvas'); c.width=w*2; c.height=h*2; const x=c.getContext('2d'); x.scale(2,2); draw(x); return c.toDataURL(); };
  const cube=(x,cx,cy,w,h,d,top,left,right)=>{ const a=w/2, b=w/4;
    x.fillStyle=left; x.beginPath(); x.moveTo(cx-a,cy); x.lineTo(cx,cy+b); x.lineTo(cx,cy+b+h); x.lineTo(cx-a,cy+h); x.closePath(); x.fill();
    x.fillStyle=right; x.beginPath(); x.moveTo(cx+a,cy); x.lineTo(cx,cy+b); x.lineTo(cx,cy+b+h); x.lineTo(cx+a,cy+h); x.closePath(); x.fill();
    x.fillStyle=top; x.beginPath(); x.moveTo(cx,cy-b); x.lineTo(cx+a,cy); x.lineTo(cx,cy+b); x.lineTo(cx-a,cy); x.closePath(); x.fill(); };
  const D={
    box:x=>{ cube(x,20,13,28,15,0,'#EBC48E','#C98F52','#DDA867'); x.fillStyle='#B07A44'; x.beginPath(); x.moveTo(13,9.5); x.lineTo(27,16.5); x.lineTo(27,18.5); x.lineTo(13,11.5); x.fill(); x.fillStyle='rgba(255,255,255,.35)'; x.fillRect(23,22,5,3); },
    crate:x=>{ cube(x,20,13,28,14,0,'#5C86FF','#2445C9','#3461F0'); x.strokeStyle='rgba(255,255,255,.35)'; x.lineWidth=1; for(let i=0;i<3;i++){ x.beginPath(); x.moveTo(9+i*4,15+i*2); x.lineTo(9+i*4,24+i*2); x.stroke(); x.beginPath(); x.moveTo(23+i*4,22-i*2); x.lineTo(23+i*4,13-i*2+0); x.stroke(); } },
    helmet:x=>{ const g=x.createRadialGradient(16,14,2,20,20,16); g.addColorStop(0,'#FFE27A'); g.addColorStop(1,'#E9A800'); x.fillStyle=g; x.beginPath(); x.ellipse(20,21,13,11,0,Math.PI,0); x.fill(); x.fillStyle='#D99A00'; x.beginPath(); x.ellipse(20,22,17,4.5,0,0,Math.PI*2); x.fill(); x.fillStyle='#FFD43B'; x.fillRect(18.5,10,3,11); },
    tape:x=>{ x.fillStyle='#A06A36'; x.beginPath(); x.ellipse(20,24,13,7,0,0,Math.PI*2); x.fill(); x.fillStyle='#C98F52'; x.fillRect(7,15,26,9); x.beginPath(); x.ellipse(20,15,13,7,0,0,Math.PI*2); x.fillStyle='#E3B172'; x.fill(); x.beginPath(); x.ellipse(20,15,6,3.2,0,0,Math.PI*2); x.fillStyle='#F4F6FB'; x.fill(); },
    gloves:x=>{ x.fillStyle='#4B6BFF'; x.beginPath(); x.roundRect?x.roundRect(11,10,15,20,6):x.rect(11,10,15,20); x.fill(); for(let i=0;i<4;i++){ x.fillRect(11+i*4,5+(i%2),3,9); } x.fillStyle='#3651D8'; x.fillRect(10,26,17,5); },
    panel:x=>{ cube(x,20,15,30,4,0,'#F4F6FB','#B8C2DD','#D3DAEE'); x.fillStyle='#FFF6D6'; x.beginPath(); x.moveTo(20,9); x.lineTo(31,14.5); x.lineTo(20,20); x.lineTo(9,14.5); x.fill(); },
    chair:x=>{ x.fillStyle='#2E3550'; x.fillRect(19,22,2,8); x.fillRect(12,30,16,2); x.fillStyle='#3B4462'; x.beginPath(); x.ellipse(20,21,10,4,0,0,Math.PI*2); x.fill(); x.fillStyle='#4E5A80'; x.beginPath(); x.roundRect?x.roundRect(13,6,14,13,4):x.rect(13,6,14,13); x.fill(); },
    frozen:x=>{ x.fillStyle='#8EC7FF'; x.beginPath(); x.roundRect?x.roundRect(9,8,22,24,5):x.rect(9,8,22,24); x.fill(); x.fillStyle='#4FA3F7'; x.fillRect(9,8,22,6); x.fillStyle='#fff'; x.font='700 11px system-ui'; x.textAlign='center'; x.fillText('❄',20,27); },
    bottle:x=>{ for(let i=0;i<3;i++){ x.fillStyle='#7FC4F0'; x.beginPath(); x.roundRect?x.roundRect(8+i*8,12,7,20,3):x.rect(8+i*8,12,7,20); x.fill(); x.fillStyle='#2E5BFF'; x.fillRect(9.5+i*8,9,4,4); } x.fillStyle='rgba(255,255,255,.5)'; x.fillRect(8,20,24,4); },
    sack:x=>{ x.fillStyle='#CFC6B2'; x.beginPath(); x.ellipse(20,27,15,6,0,0,Math.PI*2); x.fill(); x.fillStyle='#EDE6D3'; x.beginPath(); x.roundRect?x.roundRect(7,9,26,19,7):x.rect(7,9,26,19); x.fill();
      x.fillStyle='#B9B2A3'; x.fillRect(9,15,22,6); x.fillStyle='#9C4A2F'; x.font='800 6px system-ui'; x.textAlign='center'; x.fillText('50 KG',20,20); },
    retur:x=>{ cube(x,20,13,28,15,0,'#FFFFFF','#C7CFE6','#E3E8F5'); x.fillStyle='#2E5BFF'; x.font='800 9px system-ui'; x.fillText('↺',24,25); },
  };
  const depot=()=>cv(48,40,x=>{ cube(x,22,17,34,12,0,'#3F6EF7','#2449D8','#2E5BE6'); x.fillStyle='#F4F6FB'; x.beginPath(); x.moveTo(22,23.5); x.lineTo(39,15); x.lineTo(39,27); x.lineTo(22,35.5); x.fill(); x.fillStyle='#9DB4EE';
    for(let i=0;i<2;i++){ x.beginPath(); x.moveTo(25+i*6,25+-i*3); x.lineTo(29+i*6,23-i*3); x.lineTo(29+i*6,30-i*3); x.lineTo(25+i*6,32-i*3); x.fill(); } x.fillStyle='#5C86FF'; x.fillRect(5,21,6,9); });
  const truck=()=>cv(96,62,x=>{ x.fillStyle='rgba(46,60,120,.12)'; x.beginPath(); x.ellipse(50,52,40,7,-0.2,0,Math.PI*2); x.fill();
    x.fillStyle='#E3E8F5'; x.beginPath(); x.moveTo(14,22); x.lineTo(58,4); x.lineTo(58,30); x.lineTo(14,48); x.fill(); x.fillStyle='#FFFFFF'; x.beginPath(); x.moveTo(58,4); x.lineTo(70,9); x.lineTo(70,35); x.lineTo(58,30); x.fill();
    x.fillStyle='#F7F8FC'; x.beginPath(); x.moveTo(14,22); x.lineTo(58,4); x.lineTo(70,9); x.lineTo(26,27); x.fill();
    x.fillStyle='#2E5BFF'; x.beginPath(); x.moveTo(18,33); x.lineTo(54,18); x.lineTo(54,24); x.lineTo(18,39); x.fill();
    x.fillStyle='#2E5BFF'; x.beginPath(); x.moveTo(70,22); x.lineTo(84,28); x.lineTo(84,44); x.lineTo(70,38); x.fill(); x.fillStyle='#4A76FF'; x.beginPath(); x.moveTo(70,22); x.lineTo(76,18); x.lineTo(88,24); x.lineTo(84,28); x.fill();
    x.fillStyle='#1B2340'; x.beginPath(); x.moveTo(78,25); x.lineTo(86,29); x.lineTo(86,34); x.lineTo(78,30); x.fill();
    x.fillStyle='#23262F'; for(const [cx,cy] of [[24,48],[34,44],[62,36],[80,44]]){ x.beginPath(); x.ellipse(cx,cy,4.4,5,-0.4,0,Math.PI*2); x.fill(); } });
  return { item(name){ const n=(name||'').toLowerCase(); const k=/retur/.test(n)?'retur':/semen|beras|gula|karung|cement|rice|sack/.test(n)?'sack':/helm|helmet/.test(n)?'helmet':/lakban|tape|isolasi/.test(n)?'tape':/kontainer|plastik|crate|container/.test(n)?'crate':/sarung|glove/.test(n)?'gloves':/panel|led|lampu/.test(n)?'panel':/kursi|chair/.test(n)?'chair':/beku|frozen|es /.test(n)?'frozen':/air|water|minum|botol/.test(n)?'bottle':'box';
      return cache[k]||(cache[k]=cv(40,36,D[k])); }, depot(){ return cache.depot||(cache.depot=depot()); }, truck(){ return cache.truck||(cache.truck=truck()); } }; })();
const AVATAR=(()=>{ const c=document.createElement('canvas'); c.width=c.height=96; const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,96); g.addColorStop(0,'#DCE5FF'); g.addColorStop(1,'#B9C9FF'); x.fillStyle=g; x.beginPath(); x.arc(48,48,48,0,7); x.fill();
  x.save(); x.beginPath(); x.arc(48,48,48,0,7); x.clip();
  x.fillStyle='#2E5BFF'; x.beginPath(); x.ellipse(48,98,34,26,0,0,7); x.fill(); x.fillStyle='#F4F6FB'; x.beginPath(); x.moveTo(40,74); x.lineTo(48,84); x.lineTo(56,74); x.fill();
  x.fillStyle='#E9B48A'; x.fillRect(42,58,12,14); x.beginPath(); x.ellipse(48,46,17,19,0,0,7); x.fill();
  x.fillStyle='#2B2230'; x.beginPath(); x.ellipse(48,36,20,15,0,Math.PI,0); x.fill(); x.beginPath(); x.ellipse(31,52,6,17,0.15,0,7); x.fill(); x.beginPath(); x.ellipse(65,52,6,17,-0.15,0,7); x.fill();
  x.fillStyle='#2B2230'; x.beginPath(); x.arc(42,47,1.9,0,7); x.arc(54,47,1.9,0,7); x.fill(); x.strokeStyle='#B5654A'; x.lineWidth=1.8; x.beginPath(); x.arc(48,53,5,0.2,Math.PI-0.2); x.stroke();
  x.restore(); return c.toDataURL(); })();
const img3=(src,cls='ic3')=>`<img class="${esc(cls)}" src="${esc(src)}" alt="" aria-hidden="true">`;

let active=0, sel=null, follow=false, showData=false, tableOpen=false, tableTab='trucks';
const S_=()=>SITES()[active];
const IC={
  truck:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
  box:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
  depot:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10l9-6 9 6v10H3z"/><path d="M7 20v-6h10v6M7 17h10"/></svg>',
  fork:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 17V9h6l3 5v3"/><path d="M15 4v13h6"/><circle cx="5.5" cy="18" r="1.8"/><circle cx="11" cy="18" r="1.8"/></svg>',
  bay:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 21V7l8-4 8 4v14"/><path d="M8 21v-9h8v9M8 15h8M8 18h8"/></svg>',
  person:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/></svg>',
  close:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  focus:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>',
  open:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  code:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg>',
  foldUp:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 15 6-6 6 6"/></svg>',
  foldDn:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>',
  chev:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m9 6 6 6-6 6"/></svg>',
  check:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m5 12 5 5 9-10"/></svg>',
  doc:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg>',
  pickI:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8l9-5 9 5v8l-9 5-9-5z"/></svg>',
  load:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16v12H4zM9 7V4h6v3"/></svg>',
  road:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/></svg>',
  unl:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 21h16"/></svg>'
};
function truckStatus(t){
  if(t.broken&&t.state==='docked') return [t.broken.mech?'Diperbaiki':'Mogok','bad'];
  if(t.state==='docked'&&t.coldCheck>0) return ['Cek suhu','info'];
  switch(t.state){
    case 'away': return ['Dijadwalkan','mut'];
    case 'factory': return t.fp==='drive'?(t.kwWait?[t.kwT<KW_CHECK?'Pemeriksaan pos jaga kawasan':'Menunggu giliran masuk kawasan','warn']:['Menuju dock pabrik','info']):t.fp==='prep'?['Bersiap mundur ke dock','info']:t.fp==='rev'?['Mundur ke dock pabrik','info']:t.fp==='arrive'?['Merapat di dock pabrik','info']:t.fp==='seal'?['Segel & surat jalan','info']:t.fp==='ready'?['Antre keluar kawasan','mut']:t.facHold?['Menunggu produksi','warn']:[`Dimuat di pabrik ${t.facN||0}/${t.total}`,'info'];
    case 'inbound': return [t.fac?'Menuju pabrik':'Di jalan tol','info'];
    case 'to_store': return ['Menuju toko','info'];
    case 'transfer': return ['Antar-gudang','info'];
    case 'store_prep': case 'store_reverse': return ['Docking di toko','warn'];
    case 'store_docked': return [t.storePhase==='load'?'Muat retur':'Bongkar di toko','ok'];
    case 'store_pull': case 'store_close': return ['Selesai di toko','mut'];
    case 'leave': return ['Berangkat','mut'];
    case 'toll_in': case 'toll_out': return ['Gerbang tol','warn'];
    case 'highway': return ['Di jalan tol','mut'];
    case 'approach': return [t.fromFac&&!t.wbDone&&t.wbS!=null&&t.wbS-t.s<14?'Timbang keluar':t.fromFac&&t.s<40?'Keluar pabrik':t.bay&&t.pos.x>t.bay.x-14?'Docking':'Menuju','info'];
    case 'gate': return ['Check-in gerbang','warn'];
    case 'yard_wait': return ['Area tunggu','warn'];
    case 'prep': case 'reverse': return ['Docking','info'];
    case 'docked': return t.mode==='load'?['Memuat','ok']:isSack(t)?['Dibongkar kuli','ok']:['Membongkar','ok'];
    case 'pull': case 'close': return ['Selesai','mut'];
    case 'depart': return ['Berangkat','mut'];
    default: return ['Parkir','mut'];
  }
}
const forkStatus=f=>f.charging?['Mengisi daya','warn']:forkWorking(f)?['Bekerja','ok']:f.lunch?['Istirahat','info']:f.role==='reach'&&f.site&&f.site.rk&&f.site.rk.want?['Menunggu lorong','warn']:['Siaga','mut'];
/* v39: ringkasan istirahat makan per gudang */
/* v60: ringkasan kuli angkut per gudang */
function kuliInfo(s){ const K=s&&s.kl; if(!K) return null; const t=K.t, inB=t&&K.crew.some(p=>p.kl.at==='in'), go=t&&K.crew.some(p=>p.kl.at!=='home');
  const st=!t?'menunggu truk karung':inB?`membongkar ${t.id} di ${t.bay.label} · palet ${Math.min(t.total,t.done+1)}/${t.total} · ${K.n}/${KULI_N} karung`:go?`menuju ${t.id} di ${t.bay.label}`:`${t.id} selesai dibongkar`;
  return {text:`${K.crew.length} kuli · ${st} · ${K.sacks} karung hari ini`,busy:!!inB}; }
function lockerInfo(s){ const L=s&&s.lk; if(!L||!L.want.size) return null; const n=L.want.size, i=L.in.size; return {n,text:i?`${i} dari ${n} pekerja ganti seragam di ruang loker`:`${n} pekerja menuju ruang loker untuk serah terima shift`}; }   /* v61 */
function lunchInfo(s){ const ln=s&&s.kind!=='store'?lunchNow():null; if(!ln) return null; const eat=s.people.filter(p=>p.lunch&&p.lunch.phase==='eat').length, walk=s.people.filter(p=>p.lunch&&p.lunch.phase!=='eat').length, fk=s.forks.filter(f=>f.lunch).length;
  return {ln,eat,walk,fk,text:`${ln.L.label} · gelombang ${ln.wave+1}${eat?` · ${eat} makan di kantin`:''}${walk?` · ${walk} di jalan`:''}${fk?` · ${fk} forklift jeda`:''}${(staffMotoInfo(s)||{}).ojol?' · ojol mengantar makanan':''}`}; }
const dockStatus=b=>{const t=b.truck; if(!t) return ['Tersedia','mut']; if(t.state==='approach'||t.state==='gate') return ['Dijadwalkan','info']; if(t.state==='prep'||t.state==='reverse') return ['Truk tiba','warn']; if(t.state==='docked') return [t.mode==='load'?'Memuat':'Membongkar','ok']; return ['Berangkat','mut'];};
const chip=([t,c])=>`<span class="chip ${esc(c)}">${esc(t)}</span>`;
const bar=(p,cls='')=>`<div class="bar ${cls}"><i style="width:${clamp(p,0,100).toFixed(0)}%"></i></div>`;
const link=(id,txt)=>`<span class="linkbtn" data-sel="${esc(id)}">${esc(txt)}</span>`;
const dot=c=>`<i class="cdot" style="background:${cssColor(c)}"></i>`;
function crewLabel(t){ const d=t.crew; if(t.state==='away') return '—'; if(!d||!d.on) return 'di kabin';
  if(d.task==='door') return d.phase==='door'?(t.wantDoors?'membuka':'menutup')+' pintu belakang':d.phase==='toCab'||d.phase==='in'?'kembali ke kabin':'menuju pintu belakang';
  if(d.task==='rest'){ if(d.phase==='admin') return 'menyerahkan surat jalan di kantor admin'; if(d.phase==='out'||d.phase==='toLounge') return d.admDone===false?'menuju kantor admin':'menuju Pos Sopir'; if(d.phase==='lounge') return ({sit:'istirahat',sitchat:'ngobrol',chat:'ngobrol dengan sopir lain',phone:'menelepon',drink:'ngopi'}[d.pose]||'istirahat')+' di Pos Sopir'; return 'kembali ke truk'; }
  if(d.task==='wait') return d.phase==='waiting'?'menunggu di samping truk':d.phase==='back'||d.phase==='in'?'kembali ke kabin':'turun dari kabin';
  return 'di luar kabin'; }
/* v70: truk ke pabrik: sisa jalan ke dock (+ ±720 m dari tol bila belum lewat gardu) + muat + jalan pabrik → gudang */
const facPre=t=>t.facId&&t.fac&&(t.state==='inbound'||t.state==='toll_in'||(t.state==='factory'&&FAC_GO.includes(t.fp)));
const truckEta=t=>t.state==='factory'||facPre(t)?Math.max(2,Math.ceil((Math.max(0,(t.total-(t.facN||0)))*14/60+0.3+(340+(facPre(t)?(t.path?t.path.len-t.s:0)+(t.state==='factory'?0:720)+30:0))/(9*WX.speed)/60)*4)+1):t.state==='away'?Math.max(2,Math.ceil(t.wait/20/WX.arrive)+2):['inbound','toll_in','approach','transfer'].includes(t.state)&&t.path?Math.max(1,Math.ceil((t.path.len-t.s)/(9*WX.speed)/60*4)):0;
const tons=t=>(t.total*0.32).toLocaleString('id-ID',{maximumFractionDigits:1});
/* posisi truk di antrean gerbang/area tunggu (1 = berikutnya mendapat bay) */
function queuePos(t){ const s=t.site, q=s.trucks.filter(o=>o.queued&&o.state!=='away').sort((a,b)=>(a.gq??1e9)-(b.gq??1e9)||(b.s||0)-(a.s||0)); return q.indexOf(t)+1; }
const qText=t=>t.queued?`antrean ke-${queuePos(t)}`:'check-in gerbang';
function siteNumbers(s){
  const docked=s.trucks.filter(t=>t.state==='docked').length, arriving=s.trucks.filter(t=>['approach','prep','reverse'].includes(t.state)).length;
  const waiting=s.trucks.filter(t=>t.state==='gate'||t.state==='yard_wait').length;
  return {stock:siteStock(s),docked,arriving,waiting,staged:s.slots.filter(x=>x.occupied).length,busy:s.bays.filter(b=>b.truck).length,onsite:s.trucks.filter(t=>t.state!=='away').length,working:s.forks.filter(forkWorking).length};
}
function palletWhere(p){ const L=p.location||{}; if(L.type==='slot'){ const sl=Store.get('slots',L.id); if(sl&&sl.inner) return sl.code==='DM'?'Pintu masuk · menunggu putaway':sl.code==='DK'?'Pintu keluar · siap dimuat':sl.label; return `Staging · slot ${sl?sl.code:'?'}`; }
  if(L.type==='rack'){ const r=Store.get('racks',L.id); return r?`Rak ${r.code} · ${r.level?'cadangan':'lokasi picking'}`:'Rak'; }
  if(L.type==='hold') return 'Area karantina QC'; if(L.type==='fork'){ const f=Store.get('forklifts',L.id); return `Diangkut ${f?f.short:'forklift'}`; }
  if(L.type==='truck') return `Di dalam ${L.id}`;
  if(L.type==='pad'){ const d=Store.get('docks',L.id), st=d&&Store.get('sites',d.siteId), K=st&&st.kl; return p.packing==='sack'?`Ujung bak di ${d?d.label:'dock'} · siap diangkat forklift`:`Ujung bak di ${d?d.label:'dock'} · disusun kuli (${K?K.n:0}/${KULI_N} karung)`; }   /* v60 */
  return '—'; }
function header(icon,cls,small,title,sub,extra=''){
  return `<div class="dh"><div class="dic ${cls}">${icon}</div><div><small>${esc(small)}</small><h2>${esc(title)}</h2><p>${esc(sub)}</p></div>
  <div class="acts">${extra}<button data-act="data" aria-pressed="${showData}" aria-label="Lihat data mentah" title="Data mentah (JSON)" class="${showData?'on':''}">${IC.code}</button><button data-act="fold" class="foldbtn" aria-expanded="${!FOLD.detail}" aria-label="${FOLD.detail?'Buka panel':'Lipat panel'}" title="${FOLD.detail?'Buka panel':'Lipat panel'}">${FOLD.detail?IC.foldDn:IC.foldUp}</button><button data-act="focus" aria-label="Fokus" title="Fokus">${IC.focus}</button>${sel||document.body.classList.contains('site-sheet')?`<button data-act="close" aria-label="Tutup" title="Tutup">${IC.close}</button>`:''}</div></div>`;
}
const dataBlock=rec=>showData?`<div class="rawdata"><div class="rawh"><b>Store.${Store.tableOf(rec)}</b><small>record yang dibaca tampilan 3D &amp; panel ini</small></div><pre data-noi18n>${JSON.stringify(publicRecord(rec),null,2).replace(/</g,'&lt;')}</pre></div>`:'';
/* v72: panel dirender tiap 0,5 dtk. HTML yang sama tidak ditulis ulang: tidak ada parsing & layout ulang, dan elemen di bawah jari tidak diganti */
function setHTML(el,h){ if(!el||(el._h===h&&el.firstChild)) return false; el._h=h; el.innerHTML=h; return true; }
function renderDetail(){
  const e=sel, el=$('#detail'); let h='';
  const s=(e&&e.siteId&&Store.get('stores',e.siteId))||S_();
  if(!e){
    const n=siteNumbers(s);
    const shNow=s.shiftNow||'pagi'; h=header(img3(ICON3D.depot(),'hd3'),'',`${s.type} · ${s.id}`,s.name,s.address)+dataBlock(s)+`<div class="shiftbar ${shNow}"><i></i><b>${SHIFTS[shNow].label}</b><span>${SHIFTS[shNow].hours} · ${s.people.length+s.forks.length} petugas bertugas</span></div>`+profileLine(s)+
      `<div class="grid2">
        <div class="stat"><small>Stok tersedia</small><b>${fmt(n.stock)} <span>/ ${fmt(s.capacity)}</span></b>${bar(n.stock/s.capacity*100)}</div>
        <div class="stat"><small>Bay truk</small><b>${n.busy} <span>/ ${s.bays.length} sibuk</span></b>${bar(n.busy/s.bays.length*100,'g')}</div>
        <div class="stat"><small>Keluar hari ini</small><b>${s.outToday} <span>truk</span></b></div>
        <div class="stat"><small>Put-away hari ini</small><b>${s.putToday} <span>palet</span></b></div>
      </div>`+activityRows(s,n)+`
      ${lpBlock(s)}
      ${kpiBlock(s)}
      ${rackBlock(s)}
      ${dockBlock(s)}
      <div class="sec"><h3>Inventaris</h3><small>unit</small></div>
      <ul class="inv">${s.inv.map(i=>`<li>${img3(ICON3D.item(i.name))}<span class="n">${esc(i.name)}</span><span class="q">${fmt(i.qty)}</span>${chip(i.extra?[/retur/i.test(i.name)?'Retur':'Titipan','info']:i.qty<STOCK_LOW?['Stok menipis','warn']:['Tersedia','ok'])}</li>`).join('')}</ul>
      <div class="sec"><h3>Armada forklift</h3><small>${n.working}/${s.forks.length} bekerja</small></div>
      ${s.forks.map(f=>`<div class="flrow"><b>${link(f.id,f.short)}</b><span>${esc(f.task)}</span>${bar(f.battery,f.battery<30?'a':'g')}</div>`).join('')}`;
  } else if(e.kind==='store'){
    const d=e.bays[0], t=d.truck, ret=e.slots.filter(x=>x.data&&x.data.retur).length, recv=e.slots.filter(x=>x.data&&!x.data.retur).length;
    const st=t&&t.state==='store_docked'?[t.storePhase==='load'?'Memuat retur':'Menerima barang','info']:t?[t.state==='to_store'?'Truk dalam perjalanan':'Truk di dock','warn']:['Buka','ok'];
    h=header(img3(ICON3D.depot(),'hd3'),'',`${e.type} · ${e.id}`,e.name,e.address)+dataBlock(e)+
      `<div class="chips">${chip(st)}<span>${t?`${esc(t.id)} · ${truckStatus(t)[0].toLowerCase()}`:'Menunggu pengiriman berikutnya'}</span></div>
      <div class="grid2">
        <div class="stat"><small>Diterima hari ini</small><b>${e.receivedToday} <span>palet</span></b></div>
        <div class="stat"><small>Retur hari ini</small><b>${e.returnsToday} <span>palet</span></b></div>
        <div class="stat"><small>Di area terima</small><b>${recv} <span>palet</span></b></div>
        <div class="stat"><small>Retur siap diambil</small><b>${ret} <span>palet</span></b></div>
      </div>
      <dl class="kv"><dt>Dock</dt><dd>${link(d.id,d.label)}</dd><dt>Truk</dt><dd>${t?link(t.id,t.id+' · '+t.carrier.name):'—'}</dd><dt>Pemasok</dt><dd>${esc(t?t.site.name:'Gudang Lumbung')}</dd><dt>Forklift</dt><dd>${link(e.forks[0].id,e.forks[0].short)} · ${esc(e.forks[0].task)}</dd></dl>`;
  } else if(e.kind==='factory'){
    const here=e.docks.map(d=>d.truckId&&Store.get('trucks',d.truckId)).filter(Boolean), out=e.leaving&&Store.get('trucks',e.leaving), R=factorySummary(e)||{}, C=e.cfg||FACTORY_CONFIG;
    const cls=Object.entries(e.byClass).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`${esc(TRUCK_CLASS[k].short)} ${n}`).join(' · ');
    const LST={run:['Produksi berjalan','ok'],shift:['Serah terima shift','warn'],stop:['Lini berhenti','bad'],full:['Gudang barang jadi penuh','info']}[R.status]||['Produksi berjalan','ok'];
    const fgP=Math.round(100*(R.finishedGoods||0)/(R.finishedCap||1));
    const step=t=>!t?['Siaga','ok']:t.state==='inbound'||t.state==='toll_in'?['Dalam perjalanan','mut']:t.state!=='factory'?['Keluar kawasan','mut']:t.fp==='drive'?(t.kwWait?['Pos jaga kawasan','warn']:['Menuju dock','info']):t.fp==='prep'||t.fp==='rev'?['Mundur ke dock','info']:t.fp==='arrive'?['Merapat','info']:t.fp==='seal'?['Segel & surat jalan','info']:t.fp==='ready'?['Antre keluar','mut']:t.facHold?['Menunggu produksi','warn']:[`Dimuat ${t.facN||0}/${t.total}`,'info'];
    const fkTxt=f=>({in:'Di gudang barang jadi',fetch:'Mengambil palet barang jadi',out:'Membawa palet ke truk',drop:'Menaruh palet di bak truk',back:'Kembali ke gudang',home:'Kembali ke gudang'})[f.ph]||'Siaga';
    h=header(img3(ICON3D.depot(),'hd3'),'',`${e.type} · ${e.id}`,e.name,e.address)+dataBlock(e)+
      `<div class="chips">${chip(LST)}<span>${R.reason?esc(R.reason):`${esc(C.line)} · ${R.ratePerHour} palet/jam`}</span></div>
      <div class="grid2">
        <div class="stat"><small>Produksi hari ini</small><b>${R.producedToday||0} <span>palet</span></b></div>
        <div class="stat"><small>Gudang barang jadi</small><b>${R.finishedGoods||0} <span>/ ${R.finishedCap} palet</span></b></div>
        <div class="stat"><small>Truk berangkat hari ini</small><b>${e.shipped} <span>truk</span></b></div>
        <div class="stat"><small>Rata-rata waktu muat</small><b>${R.avgLoadMin!=null?String(R.avgLoadMin).replace('.',','):'—'} <span>menit</span></b></div>
      </div>
      <div class="bar"><i style="width:${Math.min(100,fgP)}%"></i></div>
      <div class="sec"><h3>Alur proses</h3><small>simulasi</small></div>
      <ol class="fsteps">${['Lini produksi menghasilkan palet barang jadi','Palet masuk gudang barang jadi','Truk merapat di dock muat','Forklift memuat palet satu per satu','Checker menghitung, menyegel, dan menyerahkan surat jalan','Truk ditimbang di Pos Timbang, lalu keluar kawasan'].map(x=>`<li>${x}</li>`).join('')}</ol>
      <div class="sec"><h3>Dock muat</h3><small>${here.length}/${e.docks.length} terisi</small></div>
      ${e.docks.map(d=>{ const t=d.truckId&&Store.get('trucks',d.truckId); return `<div class="flrow"><b>${esc(d.code)}</b><span>${t?`${link(t.id,t.id)} · ${esc(tClass(t).short)} · ke ${esc(t.site.name)}`:'Kosong'}</span>${chip(step(t))}</div>`; }).join('')}
      <div class="sec"><h3>Forklift muat</h3><small>${(e.pr?e.pr.forks.length:0)} unit</small></div>
      ${(e.pr?e.pr.forks:[]).map(f=>`<div class="flrow"><b>${esc(f.id.slice(-4))}</b><span>${fkTxt(f)}${f.tid?` · ${esc(f.tid)}`:''}</span>${chip([`${f.moves} palet`,'mut'])}</div>`).join('')}
      <dl class="kv"><dt>Lini</dt><dd>${esc(C.line)}</dd><dt>Kapasitas lini</dt><dd>${C.rate} palet/jam</dd><dt>Jadwal henti</dt><dd>${(C.stop||[]).map(([a,b,w])=>`<div><span data-noi18n>${hhmm(a).replace(':','.')}–${hhmm(b).replace(':','.')}</span> <span>${esc(w)}</span></div>`).join('')}<div><span data-noi18n>06.00 · 14.00 · 22.00</span> <span>Serah terima shift</span></div></dd><dt>Produk</dt><dd>${C.items?C.items.map(esc).join(', '):'Barang umum gudang'}</dd><dt>Armada</dt><dd>${cls||'—'}</dd><dt>Kawasan</dt><dd>${esc(KAWASAN.name)}</dd><dt>Keluar ke</dt><dd>Pos Timbang, Jl. Penghubung Pabrik, lalu Jl. Lingkar Utara (bukan tol)</dd><dt>Catatan</dt><dd>Data simulasi · demo</dd></dl>`;
  } else if(e.kind==='truck'){
    const st=truckStatus(e), bay=e.bay||e.lastBay, atStore=e.bay&&Store.get('stores',e.bay.siteId), dst=e.dest&&Store.get('stores',e.dest);
    const where=atStore?`${atStore.name} · ${e.done}/${e.total} palet`:e.state==='to_store'&&dst?`Menuju ${dst.name}`:e.state==='transfer'&&e.xfer?`Menuju ${Store.get('sites',e.xfer).name}`:e.fac&&e.facId&&factoryOf(e.facId)?`${factoryOf(e.facId).name} · dock ${e.fac} · ${e.facN||0}/${e.total} palet`:e.bay?`${s.id} · ${e.bay.label} · ${e.done}/${e.total} palet`:e.state==='parked'?`Area parkir · ${s.id}`:e.state==='gate'||e.state==='yard_wait'?`${s.id} · ${qText(e)}`:`Tiba ±${truckEta(e)} mnt`;
    const eta=e.broken&&e.state==='docked'?'Tertunda · truk mogok':e.state==='yard_wait'?'Menunggu bay kosong':e.state==='gate'?'Check-in ±15 dtk':e.state==='docked'?`Selesai dalam ±${Math.max(1,(e.total-e.done)*3)} mnt`:['away','approach','factory'].includes(e.state)||facPre(e)?'±'+minsFrom(truckEta(e)):e.state==='parked'?'—':'Sekarang';
    const sh=e.shipment;
    h=header(IC.truck,'',e.carrier.name,e.id,`${e.driver} · ${e.plate}`,e.bay?`<button data-act="bay" aria-label="Lihat bay" title="Lihat bay">${IC.open}</button>`:'')+dataBlock(e)+
      `<div class="chips">${chip(st)}<span>${esc(where)}</span></div>`+
      (e.broken&&e.state==='docked'?(()=>{ const B=e.broken, left=Math.max(0,B.need-B.t), m=Math.floor(left/60), sc=Math.round(left%60), wt=B.mech?(B.t-B.mechAt>25?'Mekanik sedang memperbaiki':'Mekanik dalam perjalanan'):'Sopir menelepon bengkel';
        return `<div class="brk"><div class="bh"><b>${esc(B.cause)}</b><span>${wt} · siap ±${m?m+' mnt ':''}${sc} dtk lagi</span></div><div class="bbar"><i style="width:${Math.min(100,B.t/B.need*100).toFixed(0)}%"></i></div>${B.mech?'':'<button class="dopt on" data-mech="1"><b>Kirim mekanik</b><small>Perbaikan ±1 menit, bay cepat kosong lagi</small></button>'}</div>`; })():'')+
      (isSack(e)&&e.state==='docked'&&e.site&&e.site.kl&&e.site.kl.t===e&&e.done<e.total?(()=>{ const K=e.site.kl; return `<div class="prog"><div class="h"><span>Kuli menyusun palet ${Math.min(e.total,e.done+1)}/${e.total}</span><b>${K.n}/${KULI_N} karung</b></div>${bar(K.n/KULI_N*100,K.n>=KULI_N?'g':'')}</div>`; })():'')+   /* v60 */
      destBlock(e)+(['approach','prep','reverse','store_prep','store_reverse','to_store'].includes(e.state)&&e.path?(()=>{ const rem=Math.max(0,e.path.len-e.s)+(['approach','prep'].includes(e.state)&&e.bay?reversePath(e.site,e.bay).len:0); const near=rem<60; return near?`<div class="prog"><div class="h"><span>${e.state.includes('reverse')?'Mundur ke dock':'Docking'}</span><b>${Math.round(rem)} m lagi</b></div>${bar(100-rem/60*100,'b')}</div>`:''; })():'')+(e.total?`<div class="prog"><div class="h"><span>${e.storePhase==='load'&&atStore?'Retur dimuat':e.mode==='load'?'Palet dimuat':'Palet dibongkar'}</span><b>${e.done}/${e.total}</b></div>${bar(e.done/e.total*100,'g')}</div>`:'')+
      `<dl class="kv"><dt>Pengiriman</dt><dd>${sh?link(sh.id,sh.id):'—'}</dd><dt>Pelanggan</dt><dd>${esc(e.customer)}</dd><dt>Asal</dt><dd>${esc(sh?sh.origin:'—')}</dd><dt>Tujuan</dt><dd>${esc(sh?sh.destination:'—')}</dd>
      ${e.coldCheck>0?`<dt>Suhu muatan</dt><dd>Sedang diperiksa…</dd>`:e.coldTemp?`<dt>Suhu muatan</dt><dd>${e.coldTemp.toLocaleString('id-ID',{maximumFractionDigits:1,minimumFractionDigits:1})}°C · lolos</dd>`:''}      <dt>Sopir</dt><dd>${esc(e.driver)} · ${crewLabel(e)}</dd><dt>Rute</dt><dd>${esc(e.state==='transfer'&&e.xfer?`${s.id} → ${Store.get('sites',e.xfer).name} (antar-gudang)`:e.xferFrom&&['approach','gate','yard_wait'].includes(e.state)?`${Store.get('sites',e.xferFrom).id} → ${s.id}${e.bay?' · '+e.bay.label:' · area tunggu'} (antar-gudang)`:['gate','yard_wait'].includes(e.state)?`${e.state==='gate'?'Gerbang check-in':'Area tunggu'} ${s.id} → ${e.bay?e.bay.label:'bay berikutnya yang kosong'}`:dst?`${s.id} → jalan kota → ${dst.name}`:atStore?`Di ${atStore.name}`:e.shipment&&e.shipment.origin&&Store.all('stores').some(x=>x.name===e.shipment.origin)&&e.mode==='unload'?`${e.shipment.origin} → ${s.id} (retur)`:e.mode==='load'||['depart','toll_out','highway','leave'].includes(e.state)?'Jl. Lingkar → Gerbang Tol Jagorawi':'Gerbang Tol Jagorawi → Jl. Lingkar → '+s.id)}</dd><dt>ETA</dt><dd>${esc(eta)}</dd><dt>Kecepatan</dt><dd>${Math.round((e.v||0)*5)} km/j</dd><dt>Bay</dt><dd>${e.bay?link(e.bay.id,e.bay.label+' · '+(atStore?atStore.name:s.id)):e.queued&&e.state!=='away'?`Menunggu bay · antrean ke-${queuePos(e)}`:'—'}</dd>
      <dt>Armada</dt><dd>${esc(tClass(e).label)} · maks ${truckCap(e)} palet</dd><dt>Muatan</dt><dd>${e.total?`${e.done}/${e.total} palet · ${tons(e)} t`:'Kosong'}</dd></dl>`;
  } else if(e.kind==='forklift'){
    const st=forkStatus(e), c=Store.get('pallets',e.carryingPalletId);
    h=header(IC.fork,'y',e.role==='reach'?`Forklift dalam · ${s.id}`:e.role==='jack'?`Pallet jack · ${s.id}`:e.role==='drive'?`Robot AGV · ${s.id}`:`Forklift · ${s.id}`,e.short,e.role==='reach'?'Reach truck listrik · angkat 3,4 m · kapasitas 1,4 t':e.role==='jack'?'Pallet jack listrik berdiri · kapasitas 2,0 t':e.role==='drive'?'Robot pengangkat rak · angkat 0,6 t':'Listrik · LX-18 · kapasitas 1,8 t')+dataBlock(e)+
      `<div class="chips">${chip(st)}<span>${esc(e.task)}</span></div>
      <div class="prog"><div class="h"><span>Baterai</span><b>${Math.round(e.battery)}%</b></div>${bar(e.battery,e.battery<30?'a':'g')}</div>
      <dl class="kv"><dt>Operator</dt><dd>${s.profile==='robotic'&&!e.role?'Otonom · AGV dengan lidar':e.role==='drive'?'Otonom · navigasi kode QR lantai':`${esc(e.drivers?e.drivers[e.shiftNow||'pagi']:'—')} · ${SHIFTS[e.shiftNow||'pagi'].label}`}</dd><dt>Membawa</dt><dd>${c?link(c.id,`${c.item} · ${c.qty} unit`):'Kosong'}</dd><dt>Pindah hari ini</dt><dd>${e.moves} palet</dd>
      <dt>Kecepatan</dt><dd>${(e.v*3.6).toFixed(1)} km/j</dd><dt>Pengisian</dt><dd>${e.role==='reach'?'Stasiun di ujung lorong A':e.role==='jack'?'Parkir di dinding utara':e.role==='drive'?'Stasiun pengisian di tepi grid':'Stasiun '+(e.restIdx+1)}</dd>${e.role==='reach'?`<dt>Tinggi garpu</dt><dd>${e.lift.toLocaleString('id-ID',{maximumFractionDigits:1})} m</dd>`:''}<dt>Site</dt><dd>${esc(s.name)}</dd></dl>`;
  } else if(e.kind==='dock'){
    const st=dockStatus(e), t=e.truck;
    const sub=!t?'Siap menerima truk':t.state==='approach'?`${t.id} sedang menuju dock`:t.state==='prep'||t.state==='reverse'?`${t.id} sedang mundur masuk`:t.state==='docked'?`${t.id} ${t.mode==='load'?'dimuat':'dibongkar'} ${t.done}/${t.total}`:`${t.id} sedang keluar`;
    h=header(IC.bay,'',`Dock bay · ${s.id}`,e.label,'Pintu dock dengan leveler')+dataBlock(e)+
      `<div class="chips">${chip(st)}<span>${esc(sub)}</span></div>
      <dl class="kv"><dt>Truk</dt><dd>${t?link(t.id,t.id+' · '+t.carrier.name):'—'}</dd><dt>Pintu belakang truk</dt><dd>${t?(t.doorsT>0.9?'Terbuka':t.doorsT>0.05?'Bergerak':'Tertutup'):'—'}</dd>
      <dt>Pintu dock</dt><dd>${e.doorState==='open'?'Terbuka':'Tertutup'}</dd><dt>Truk hari ini</dt><dd>${esc(e.today)}</dd><dt>Site</dt><dd>${esc(s.name)}</dd></dl>`+bayBlock(e);
  } else if(e.kind==='pallet'){
    const where=palletWhere(e), L=e.location||{};
    h=header(img3(ICON3D.item(e.retur?'retur':e.item),'hd3'),'t',`Palet · ${e.id}`,e.item,where)+dataBlock(e)+
      `<div class="chips">${chip(e.hold?['Tertahan QC','warn']:e.order?(e.ready?['Siap kirim','ok']:L.type==='slot'&&Store.get('slots',L.id)?.code?.startsWith('PK')?['Sedang di-picking','info']:['Pesanan','info']):L.type==='rack'?(Store.get('racks',L.id)?.level?['Di rak cadangan','ok']:['Lokasi picking','ok']):L.type==='slot'?(Store.get('slots',L.id)?.reserved?['Dijadwalkan muat','info']:['Disiapkan','ok']):L.type==='fork'?['Dipindahkan','info']:['Di truk','info'])}<span>${e.order?(e.packing==='white'?'Palet campuran · dibungkus stretch film':'Palet campuran · sedang disusun'):/^(sack|pad)/.test(e.packing)?'Karung 50 kg':e.packing==='crate'?'Krat plastik':e.packing==='white'?'Kardus putih':'Kardus'}</span></div>
      ${e.order?`<div class="prog"><div class="h"><span>Baris pesanan ${esc(e.order)}</span><b>${e.lines}/${e.need}</b></div>${bar(e.lines/e.need*100,e.ready?'g':'')}</div>`:''}
      <dl class="kv">${e.order?`<dt>Pesanan</dt><dd>${esc(e.order)}</dd><dt>Isi</dt><dd>${esc(e.items.length?e.items.join(', '):'Belum ada karton')}</dd>`:''}<dt>Jumlah</dt><dd>${esc(e.qty)} ${/^(sack|pad)/.test(e.packing)?'karung':'unit'}</dd><dt>Berat kotor</dt><dd>${esc(e.kg)} kg</dd><dt>Lokasi</dt><dd>${esc(where)}</dd><dt>Lot</dt><dd>${esc(e.lot)}</dd><dt>Diterima</dt><dd>${esc(e.recv)}</dd><dt>Site</dt><dd>${esc(s.name)}</dd></dl>`;
  } else if(e.kind==='person'&&e.kp){   /* v52: warga kampung (SPBU, masjid, warung) */
    const S=sholatNow(), place=e.role==='Petugas SPBU'||e.role==='Kasir SPBU'?'SPBU':e.role==='Marbot masjid'?'Masjid Al-Hikmah':e.role==='Pedagang'?KAMPUNG.wNames[e.kpW]:e.role==='Montir tambal ban'?'Tambal Ban':'Deretan warung';
    const job={'Petugas SPBU':'Mengisi BBM, mengarahkan kendaraan ke pompa, menyetor uang ke kasir','Kasir SPBU':'Melayani pembeli di kios, mencatat penjualan','Pedagang':'Memasak, menyiapkan pesanan, melayani pembeli','Montir tambal ban':'Menambal dan memompa ban motor','Marbot masjid':'Menjaga kebersihan masjid, merapikan sandal, ikut sholat berjamaah','Pembeli':'Makan, ngopi, mengobrol di warung'}[e.role]||'';
    h=header(IC.person,'',`Warga kampung · ${esc(place)}`,e.name,e.role)+dataBlock(e)+
      `<div class="chips">${chip(/^Sholat/.test(e.doing)?['Sholat','ok']:e.v>0.1?['Berjalan','ok']:['Beraktivitas','info'])}<span>${esc(e.doing)}</span></div>
      <dl class="kv"><dt>Peran</dt><dd>${esc(e.role)}</dd><dt>Tempat</dt><dd>${esc(place)}</dd><dt>Tugas</dt><dd>${esc(job)}</dd><dt>Ikut sholat berjamaah</dt><dd>${e.kpJamaah?'Ya':'Tidak tentu'}${S?` · sekarang waktu ${esc(S.n)}`:''}</dd><dt>Catatan</dt><dd>Data simulasi · demo</dd></dl>`;
  } else if(e.kind==='person'){
    h=header(IC.person,'',`Pekerja · ${s.id}`,e.name,e.role)+dataBlock(e)+
      `<div class="chips">${chip(e.lunch?(e.lunch.phase==='eat'?['Istirahat','ok']:['Ke/dari kantin','info']):e.lkI!=null&&e.shifting?['Ganti shift','info']:e.zw?['Menunggu lorong','warn']:e.v>0.1?['Berjalan','ok']:['Bertugas','info'])}<span>${esc(e.doing)}</span></div>
      ${e.plan==='orderpick'&&e.site&&e.site.rk?(()=>{ const o=e.site.rk.pk[e.pack].data; return o?`<div class="prog"><div class="h"><span>${esc(o.order)} di meja packing ${e.pack+1}</span><b>${o.lines}/${o.need} baris</b></div>${bar(o.lines/o.need*100,o.ready?'g':'')}</div>`:''; })():''}
      <dl class="kv"><dt>Peran</dt><dd>${esc(e.role)}</dd><dt>Shift</dt><dd>${esc(e.shift)}</dd><dt>APD</dt><dd>${e.plan==='kuli'?'Sarung tangan, sepatu safety, alas bahu karung':'Helm, rompi, sepatu safety'}</dd>${e.plan==='kuli'&&e.site&&e.site.kl?`<dt>Bongkar hari ini</dt><dd>${e.site.kl.sacks} karung · ${e.site.kl.pallets} palet</dd>`:''}<dt>Kecepatan</dt><dd>${(e.v*3.6).toFixed(1)} km/j</dd><dt>Site</dt><dd>${esc(s.name)}</dd></dl>`;
  } else if(e.kind==='pod'){
    const G=s.gtp, f=e.carriedBy&&Store.get('forklifts',e.carriedBy), st=f&&f.job&&f.job.st, pct=Math.round(e.qty/e.cap*100);
    h=header(IC.box,'t',`Rak robot · ${s.id}`,e.code,`Pod 4 tingkat · 16 bin · baris ${e.row}`)+dataBlock(e)+
      `<div class="chips">${chip(f?['Dibawa robot','info']:e.reserved?['Dipanggil ke stasiun','warn']:['Di grid','ok'])}<span>${f?`${esc(f.short)} → ${esc(st?st.label:'grid')}`:esc(e.item)}</span></div>
      <div class="prog"><div class="h"><span>Isi ${esc(e.item)}</span><b>${e.qty}/${e.cap} unit</b></div>${bar(pct,pct<30?'a':'g')}</div>
      <dl class="kv"><dt>Barang</dt><dd>${esc(e.item)}</dd><dt>Robot</dt><dd>${f?link(f.id,f.short):'—'}</dd><dt>Sel rumah</dt><dd>Baris ${esc(e.row)} · kolom ${e.col+1}</dd><dt>Site</dt><dd>${esc(s.name)}</dd></dl>`;
  } else if(e.kind==='machine'){
    h=machinePanel(e,s);
  } else if(e.kind==='rack'){
    const P=e.data, rt=s.rk&&s.rk.rt, busy=e.reserved&&rt&&rt.job&&(rt.job.from===e||rt.job.to===e);
    h=header(IC.box,'t',`Lokasi rak · ${s.id}`,e.code,e.level?`Rak cadangan · level ${e.level+1}`:'Lokasi picking · level lantai')+dataBlock(e)+
      `<div class="chips">${chip(busy?['Sedang dilayani forklift dalam','info']:P?['Terisi','ok']:['Kosong','mut'])}<span>${P?esc(P.item):e.level?'Siap menerima putaway':'Menunggu isi ulang dari rak cadangan'}</span></div>
      <dl class="kv"><dt>Palet</dt><dd>${P?link(P.id,P.id):'—'}</dd><dt>Isi</dt><dd>${P?esc(P.qty)+' unit':'—'}</dd><dt>Lorong</dt><dd>A · kolom ${e.col+1}</dd><dt>Tinggi balok</dt><dd>${e.y.toLocaleString('id-ID',{maximumFractionDigits:2})} m</dd><dt>Site</dt><dd>${esc(s.name)}</dd></dl>`;
  } else if(e.kind==='shipment'){
    const t=Store.get('trucks',e.truckId);
    h=header(IC.doc.replace(/14/g,'22'),'',`Pengiriman · ${e.direction==='outbound'?'keluar':'masuk'}`,e.id,`${e.origin} → ${e.destination}`)+dataBlock(e)+
      `<div class="chips">${chip([{scheduled:'Dijadwalkan',loading:'Dimuat',unloading:'Dibongkar',in_transit:'Dalam perjalanan',delivered:'Terkirim',completed:'Selesai'}[e.status]||e.status,'info'])}<span>${esc(e.customer)}</span></div>
      <dl class="kv"><dt>Truk</dt><dd>${t?link(t.id,t.id):'—'}</dd><dt>Asal</dt><dd>${esc(e.origin)}</dd><dt>Tujuan</dt><dd>${esc(e.destination)}</dd><dt>Palet</dt><dd>${esc(e.total)}</dd><dt>Dibuat</dt><dd>${esc(e.createdAt)}</dd></dl>`;
  }
  setHTML(el,h); if(!e) drawHeat(s);
}
/* tooltip grafik KPI: elemen ber-data-tip di panel detail memakai #hoverTip yang sama dengan kanvas 3D */
{ const tip=$('#hoverTip'), show=ev=>{ const t=ev.target.closest&&ev.target.closest('[data-tip]'); if(!t||!t.dataset.tip){ tip.classList.remove('show'); return; }
    const [a,b]=t.dataset.tip.split('|'); tip.firstChild.textContent=a; tip.lastChild.textContent=b||''; const fl=ev.clientX>innerWidth-280; tip.style.left=fl?'auto':ev.clientX+'px'; tip.style.right=fl?(innerWidth-ev.clientX)+'px':'auto'; tip.style.top=ev.clientY+'px'; tip.classList.toggle('flip',fl); tip.classList.add('show'); };
  $('#detail').addEventListener('pointermove',show); $('#detail').addEventListener('pointerdown',show); $('#detail').addEventListener('pointerleave',()=>tip.classList.remove('show','flip')); }
$('#detail').addEventListener('click',ev=>{
  const l=ev.target.closest('[data-sel]'); if(l){ select(Store.find(l.dataset.sel),true); return; }
  const b=ev.target.closest('[data-act]'); if(!b) return;
  if(b.dataset.act==='close') select(null);
  else if(b.dataset.act==='fold') setFold('detail',!FOLD.detail);
  else if(b.dataset.act==='data'){ showData=!showData; renderDetail(); }
  else if(b.dataset.act==='bay'&&sel&&sel.bay) select(sel.bay,true);
  else { const p=sel&&sel.kind!=='shipment'?worldPos(sel):siteHome(active); flyTo(p,Math.max(cam.zoomGoal,1.6)); if(sel&&['truck','forklift','person'].includes(sel.kind)) follow=true; }
});
function focusTruck(){ const s=S_(); if(sel&&sel.kind==='truck'&&sel.state!=='parked'&&sel.siteId===s.id) return sel;
  return s.trucks.find(t=>t.state==='docked')||s.trucks.find(t=>['approach','prep','reverse'].includes(t.state))||s.trucks.find(t=>t.state!=='parked'); }
/* v74: kartu Pelacakan & panel detail bisa dilipat (laptop). Di layar sempit/pendek kartu Pelacakan terlipat sejak awal */
const FOLD={track:matchMedia('(max-width:1280px),(max-height:820px)').matches,detail:false};
for(const k in FOLD) try{ const v=localStorage.getItem('lumbung.lipat.'+k); if(v) FOLD[k]=v==='1'; }catch(_){}
function setFold(k,on,quiet){ FOLD[k]=on; document.body.classList.toggle('fold-'+k,on); if(!quiet) try{ localStorage.setItem('lumbung.lipat.'+k,on?'1':'0'); }catch(_){} uiBoxT=0; if(k==='track') renderTrack(); else renderDetail(); }
for(const k in FOLD) document.body.classList.toggle('fold-'+k,FOLD[k]);
function renderTrack(){
  const s=S_(), t=focusTruck(); if(!t) return;
  const load=t.mode==='load';
  const names=['Dikonfirmasi','Diambil','Dimuat','Di jalan',load?'Terkirim':'Dibongkar'];
  const icons=[IC.doc,IC.pickI,IC.load,IC.road,load?IC.check:IC.unl];
  const pre=['away','approach','gate','yard_wait','prep','reverse'].includes(t.state);
  const cur = load ? (pre?1: t.state==='docked'?2:3) : (pre?3: t.state==='docked'?4:5);
  const lbl=i=>(i===cur&&((load&&i===2)||(!load&&i===4)))?`${names[i]} ${t.done}/${t.total}`:names[i];
  const meta=t.bay?`${s.id} · ${t.bay.label} · ${t.state==='docked'?Math.max(1,(t.total-t.done)*3)+' mnt lagi':'tiba ±'+Math.max(1,truckEta(t))+' mnt'}`:t.state==='away'?`Tiba ±${truckEta(t)} mnt`:t.state==='gate'||t.state==='yard_wait'?`${s.id} · ${qText(t)}`:s.id;
  if(FOLD.track){ setHTML($('#track'),`<button class="tk-open" data-fold aria-expanded="false" aria-label="Buka pelacakan" title="Buka pelacakan">${IC.road}<b>${esc(t.id)}</b>${chip(truckStatus(t))}<span class="tk-bar"><i style="width:${Math.round(Math.min(cur,4)/4*100)}%"></i></span>${IC.foldUp}</button>`); return; }
  setHTML($('#track'),`<div class="main"><div class="h"><b>${IC.road} Pelacakan pengiriman</b><small>${esc(t.id)} · ${esc(t.carrier.name)}</small><button class="foldbtn" data-fold aria-expanded="true" aria-label="Lipat pelacakan" title="Lipat pelacakan">${IC.foldDn}</button></div>
    <div class="steps">${names.map((n,i)=>`<div class="step ${i<cur?'done':i===cur?'now':''}"><span class="c">${i<cur?IC.check:icons[i]}</span><b>${lbl(i)}</b><small>${i<cur?'±'+minsFrom(-((cur-i)*26)):i===cur?'Sekarang':'ETA ±'+minsFrom((i-cur)*24)}</small></div>`).join('')}</div></div>
    <button class="ship" data-id="${esc(t.id)}">${img3(ICON3D.truck(),'tkimg')}<span style="flex:1;min-width:0"><b>${esc(t.ship)}</b><small>${load?'Ke':'Dari'}: ${esc(t.place)}</small>${chip(truckStatus(t))}<span class="meta" style="display:block">${esc(meta)}</span></span>${IC.chev}</button>`);
}
$('#track').addEventListener('click',ev=>{ if(ev.target.closest('[data-fold]')){ setFold('track',!FOLD.track); return; } const b=ev.target.closest('[data-id]'); if(b) select(Store.find(b.dataset.id),true);});
let tab='dock';
document.querySelectorAll('.tabs [role=tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;document.querySelectorAll('.tabs [role=tab]').forEach(x=>x.setAttribute('aria-selected',x===b));renderOps();});
function renderOps(){
  const s=S_(), n=siteNumbers(s);
  $('#tDock').textContent=`${n.busy}/${s.bays.length}`; $('#tFork').textContent=`${n.working}/${s.forks.length}`; $('#tTruck').textContent=n.onsite; $('#opsSite').textContent=s.name;
  let rows='';
  if(tab==='dock') rows=s.bays.map(b=>{const t=b.truck;
      if(!t) return `<button class="oprow" data-id="${esc(b.id)}"><b>${esc(b.label)}</b><span class="t"><small>Belum ada truk</small></span><span class="r">${chip(['Tersedia','mut'])}</span>${IC.chev}</button>`;
      return `<button class="oprow" data-id="${esc(b.id)}"><b>${esc(b.label)}</b><span class="t">${dot(t.carrier.cs)}${esc(t.id)}</span><span class="r">${chip(dockStatus(b))}${t.state==='docked'?bar(t.done/t.total*100,'g')+`<em>${t.done}/${t.total}</em>`:''}</span>${IC.chev}</button>`;}).join('');
  else if(tab==='fork') rows=s.forks.map(f=>`<button class="oprow" data-id="${esc(f.id)}"><b>${esc(f.short)}</b><span class="t">${esc(f.task)}</span><span class="r">${chip(forkStatus(f))}${bar(f.battery,f.battery<30?'a':'g')}<em>${Math.round(f.battery)}%</em></span>${IC.chev}</button>`).join('');
  else rows=s.trucks.slice().sort((a,b)=>(a.state==='away')-(b.state==='away')||(a.state==='parked')-(b.state==='parked')).map(t=>{
      const where=t.bay?`${s.id} · ${t.bay.label}`:t.state==='parked'?'Parkir':`Ke ${s.id}`;
      return `<button class="oprow" data-id="${esc(t.id)}"><b>${esc(t.id.replace('TRK-',''))}</b><span class="t">${dot(t.carrier.cs)}${esc(where)}</span><span class="r">${chip(truckStatus(t))}${t.state==='docked'?bar(t.done/t.total*100,'g')+`<em>${t.done}/${t.total}</em>`:t.state==='away'?`<em>${truckEta(t)} mnt</em>`:''}</span>${IC.chev}</button>`;}).join('');
  setHTML($('#opsList'),rows);
}
$('#opsList').addEventListener('click',ev=>{const b=ev.target.closest('[data-id]'); if(!b) return; document.body.classList.remove('ops-open'); select(Store.find(b.dataset.id),true);});
$('#opsToggle').onclick=()=>document.body.classList.add('ops-open');
$('#opsClose').onclick=()=>document.body.classList.remove('ops-open');
const SPARK=new Map(); let sparkT=0;
function sparkHist(s,n){ let H=SPARK.get(s.id); if(!H){ const r=rng(strHash(s.id)); const walk=(v,amp,len=18)=>{ const a=[]; let x=v; for(let i=0;i<len;i++){ a.unshift(x); x=x+(r()-0.5)*amp; } return a; };
    H={stock:walk(n.stock,n.stock*0.02),trucks:walk(n.onsite,1.6).map(v=>Math.max(0,Math.round(v))),on:walk(ontimeNow(s),0.6)}; SPARK.set(s.id,H); } return H; }
function sparkPath(el,arr,col){ if(!el) return; const W=72,Hh=30, mn=Math.min(...arr), mx=Math.max(...arr), sp=(mx-mn)||1;
  const pts=arr.map((v,i)=>[i/(arr.length-1)*W, Hh-3-(v-mn)/sp*(Hh-8)]); const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const last=pts[pts.length-1], id='g'+el.id;
  el.innerHTML=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".22"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W} ${Hh} L0 ${Hh} Z" fill="url(#${id})"/><path class="l" d="${d}" stroke="${col}"/><circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2.4" fill="${col}"/>`; }
function renderSparks(s,n){ const H=sparkHist(s,n), now=performance.now();
  if(now-sparkT>3000&&!RP.on){ sparkT=now; for(const site of SITES()){ const nn=siteNumbers(site), h=sparkHist(site,nn); h.stock.push(nn.stock); h.trucks.push(nn.onsite); h.on.push(ontimeNow(site)); for(const k of ['stock','trucks','on']) if(h[k].length>24) h[k].shift(); } }
  sparkPath($('#spStock'),H.stock,'#2E5BFF'); sparkPath($('#spTruck'),H.trucks,'#7C3AED'); sparkPath($('#spOn'),H.on,'#16A34A'); }
function renderKPIs(){
  const s=S_(), n=siteNumbers(s); renderSparks(s,n);
  $('#kStock').textContent=fmt(n.stock);
  const sd=s.stockDelta; $('#kStockD').textContent=(sd>=0?'↑ +':'↓ −')+fmt(Math.abs(sd)); $('#kStockD').className='d'+(sd<0?' neg':'');
  $('#kStockS').textContent=`palet · ${s.id}`;
  $('#kTruck').textContent=n.onsite; $('#kTruckD').textContent='↑ +'+s.arrivals; $('#kTruckS').textContent=`${n.arriving} tiba · ${s.id}`;
  $('#kOn').textContent=ontimeNow(s).toLocaleString('id-ID')+'%'; $('#kOnD').textContent=(s.ontimeDelta>=0?'↑ +':'↓ −')+Math.abs(s.ontimeDelta).toLocaleString('id-ID')+'%'; $('#kOnD').className='d'+(s.ontimeDelta<0?' neg':'');
  $('#siteId').textContent=s.id; $('#siteName').textContent=s.name;
  $('#siteSub').textContent=`${Math.round(n.stock/s.capacity*100)}% penuh · ${n.docked}/${s.bays.length} di dock`;
  $('#clock').textContent=RP.on?hms(Store.clock.hour):hhmm(Store.clock.hour);
  { const na=openAlerts().length, d=$('#bellDot'); d.textContent=na?String(na):''; d.classList.toggle('cnt',na>0); d.style.display=(na||Store.unread)?'':'none'; }
  if(!$('#notif').hidden) renderNotif();
  const w=Store.weather, bad=['rain','storm','fog','sandstorm'].includes(w.condition); $('#wxIcon').textContent=w.condition==='clear'&&(Store.clock.hour<5.6||Store.clock.hour>=18.2)?'🌙':w.icon; $('#wxText').textContent=`${w.label} · ${tempNow(w,Store.clock.hour)}°C`;
  $('#wxBtn').classList.toggle('storm',bad); $('#stormBtn').setAttribute('aria-pressed',bad);
  const live=Store.clock.mode==='live'&&!RP.on; $('#liveLbl').textContent=RP.on?'Putar ulang':live?'Live':TIME_MODES[Store.clock.mode].label; $('#livePill').classList.toggle('sim',!live); $('#livePill').classList.toggle('rp',RP.on);
  if(!$('#envMenu').hidden) renderEnvMenu();
  document.body.classList.toggle('zoomed-out',cam.zoom<0.95&&!CLEAN);
}
function destBlock(t){ const o=destOptions(t); if(!o) return '';
  const btn=x=>`<button class="dopt${x.cur?' on':''}" data-dest="${esc(x.id)}"${x.busy?' disabled':''}><b>${esc(x.name)}</b><small>${esc(x.busy?x.by:x.cur?(t.pendingDest===x.id?'Menunggu keluar persimpangan…':'Tujuan saat ini'):x.type)}</small></button>`;
  const sec=(title,items,extra='')=>items.length||extra?`<div class="dsec">${title}</div><div class="dgrid">${items.map(btn).join('')}${extra}</div>`:'';
  const toll=o.toll?`<button class="dopt${!t.dest&&!t.xfer?' on':''}" data-dest="toll"><b>Luar kota</b><small>${!t.dest&&!t.xfer?'Tujuan saat ini':'via Tol Jagorawi'}</small></button>`:'';
  const sub=o.enroute?'Ubah rute saat di perjalanan':o.incoming?'Truk masih di jalan tol, bisa dialihkan':o.before?'Pilih tujuan sebelum berangkat':'Pindah bay sebelum truk mendekat';
  return `<div class="dest"><div class="dh"><b>Arahkan pengiriman</b><span>${sub}</span></div>${sec('Toko',o.list,toll)}${sec(o.incoming?'Alihkan ke gudang lain':'Antar ke gudang lain',o.sites)}${sec('Pindah bay',o.bays)}</div>`; }
/* v71: suhu tampilan mengikuti jam (terhangat ±14.00, terdingin ±02.00). Hanya teks, simulasi tetap memakai cuaca yang sama */
const tempNow=(w,h)=>Math.round(w.tempC-(w.condition==='clear'?3.6:w.condition==='sandstorm'?3:1.6)*(1-Math.cos((h-14)/12*Math.PI)));
/* v71: kegiatan gudang jadi satu daftar rapi (titik status, nama, keterangan) di bawah angka utama, menggantikan tumpukan chip */
function activityRows(s,n){ const R=[['Beroperasi','ok',`${n.docked} di dock · ${n.arriving} tiba${n.waiting?` · ${n.waiting} di gerbang/area tunggu`:''} · ${n.staged} palet disiapkan`]];
  const li=lunchInfo(s); if(li) R.push(['Jam makan','ok',esc(li.text)]);
  const ki=kuliInfo(s); if(ki) R.push(['Kuli angkut',ki.busy?'ok':'mut',esc(ki.text)]);
  const lk=lockerInfo(s); if(lk) R.push(['Ruang loker','info',esc(lk.text)]);
  const mi=staffMotoInfo(s); if(mi&&mi.moving){ const a=mi.S.bikes.filter(b=>b.st==='arrive').length, l=mi.S.bikes.filter(b=>b.st==='leave').length; R.push(['Ganti shift','info',`${a?`${a} motor staf datang`:''}${a&&l?' · ':''}${l?`${l} motor staf pulang`:''} lewat pintu belakang`]); }
  return `<ul class="actv">${R.map(r=>`<li class="${r[1]}"><b>${r[0]}</b><span>${r[2]}</span></li>`).join('')}</ul>`; }
function profileLine(s){ const p=s.profile||'general', nb=s.bays.length, busy=s.bays.filter(b=>b.truck&&b.truck.state==='docked').length, k=kpiSummary(s)||{};
  let t=`Gudang umum · ${k.avgDockDwellMin!=null?`rata-rata ${n1(k.avgDockDwellMin)} mnt per truk di dock`:'penyimpanan rak'}`;
  if(p==='cold'){ t=`Suhu ruang ${n1(k.roomTempC)}°C · ${k.doorsOpen}/${nb} pintu terbuka`; }
  else if(p==='crossdock'){ const h=Math.ceil(nb/2), ib=s.bays.filter(b=>b.i<h&&b.truck&&b.truck.state==='docked').length, ob=busy-ib; t=`${k.medianTransitMin!=null?`Transit median ${n1(k.medianTransitMin)} mnt`:'Transit: menunggu palet pertama'} · Inbound ${ib}/${h} · Outbound ${ob}/${nb-h}`; }
  else if(p==='dc'){ t=`${fmt(k.packagesPerHour||0)} paket/jam · ${k.windowMin||0} menit terakhir`; }
  else if(p==='robotic'){ const AG=s.forks.filter(f=>!f.role), w=AG.filter(f=>forkWorking(f)).length; t=`Utilisasi AGV ${k.agvUtilPct??Math.round(w/Math.max(1,AG.length)*100)}% · ${w}/${AG.length} AGV bekerja`; }
  return `<div class="profline">${t}</div>`; }

/* ---------- Kinerja khas per gudang (v31): grafik SVG dari site.metrics ----------
   Satu seri per grafik, warna merek biru; riwayat perkiraan (sebelum aplikasi dibuka) memakai biru muda.
   Setiap batang/titik punya area hover lebar dengan data-tip "judul|keterangan". */
const n1=(v,d=1)=>v==null?'–':v.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
const hh=h=>String(h).padStart(2,'0')+'.00';
const kTip=(a,b)=>` data-tip="${esc(a)}|${esc(b)}"`;
function barD(x,y,w,h){ const r=Math.min(4,w/2,h); if(h<=0.5) return ''; return `M${x.toFixed(1)} ${(y+h).toFixed(1)}V${(y+r).toFixed(1)}A${r} ${r} 0 0 1 ${(x+r).toFixed(1)} ${y.toFixed(1)}H${(x+w-r).toFixed(1)}A${r} ${r} 0 0 1 ${(x+w).toFixed(1)} ${(y+r).toFixed(1)}V${(y+h).toFixed(1)}Z`; }
const KC={W:300,H:118,L:34,R:6,T:8,B:18};
function kAxisY(ticks,y,fmtv){ return ticks.map(v=>`<line class="kg" x1="${KC.L}" x2="${KC.W-KC.R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="kt" x="${KC.L-5}" y="${(y(v)+3.5).toFixed(1)}" text-anchor="end">${fmtv(v)}</text>`).join(''); }
/* grafik batang: items [{v, seed, tip:[a,b], lab}] */
function kBars(items,{max,ticks,fmtv,ref,cap}={}){ const n=Math.max(items.length,cap||1), pw=KC.W-KC.L-KC.R, ph=KC.H-KC.T-KC.B, slot=pw/n, bw=Math.min(24,slot*0.72);
  const mx=max||Math.max(1,...items.map(i=>i.v||0))*1.12, y=v=>KC.T+ph-(v/mx)*ph;
  const tk=ticks||[0,mx/2,mx].map(v=>Math.round(v)), out=[kAxisY(tk,y,fmtv||fmt)];
  if(ref!=null) out.push(`<line class="kref" x1="${KC.L}" x2="${KC.W-KC.R}" y1="${y(ref).toFixed(1)}" y2="${y(ref).toFixed(1)}"/>`);
  items.forEach((it,i)=>{ const x=KC.L+i*slot+(slot-bw)/2, v=Math.max(0,it.v||0), top=y(v);
    out.push(`<path class="kb${it.seed?' sd':''}${it.cur?' cur':''}" d="${barD(x,top,bw,KC.T+ph-top)}"/>`);
    if(it.lab) out.push(`<text class="kt" x="${(x+bw/2).toFixed(1)}" y="${KC.H-5}" text-anchor="middle">${it.lab}</text>`);
    out.push(`<rect class="khit" x="${(KC.L+i*slot).toFixed(1)}" y="${KC.T}" width="${slot.toFixed(1)}" height="${ph}"${kTip(...it.tip)}/>`); });
  return `<svg class="kchart" viewBox="0 0 ${KC.W} ${KC.H}" role="img">${out.join('')}</svg>`; }
function kCard(title,big,unit,note,body,legend){ return `<div class="kcard"><div class="kh"><small>${title}</small><b>${big}<span> ${unit}</span></b><em>${note}</em></div>${body}${legend||''}</div>`; }
const kLegend=(a,b)=>`<div class="klg"><span><i class="m"></i>${a}</span>${b?`<span><i class="s"></i>${b}</span>`:''}</div>`;
function kpiBlock(s){ const m=s.metrics; if(!m) return ''; const k=kpiSummary(s), p=s.profile, H=m.h<0?Math.floor(Store.clock.hour):m.h;
  const order=Array.from({length:24},(_,i)=>(H+1+i)%24); let card='';
  if(p==='cold'){ const lo=-20.5, hi=-15.5, pw=KC.W-KC.L-KC.R, ph=KC.H-KC.T-KC.B, x=i=>KC.L+i/23*pw, y=v=>KC.T+(hi-Math.max(lo,Math.min(hi,v)))/(hi-lo)*ph;
    const pts=order.map((h,i)=>{ const b=m.hours[h], v=kpiHourVal(s,b); return {h,i,v,seed:b&&b.seed}; });
    const seg=(f)=>{ let d='', on=false; pts.forEach(q=>{ if(q.v==null||!f(q)){ on=false; return; } d+=(on?'L':'M')+x(q.i).toFixed(1)+' '+y(q.v).toFixed(1); on=true; }); return d; };
    const firstLive=pts.findIndex(q=>!q.seed&&q.v!=null);
    const out=[`<rect class="kband" x="${KC.L}" y="${y(KPI_COLD.hi).toFixed(1)}" width="${pw}" height="${(y(KPI_COLD.lo)-y(KPI_COLD.hi)).toFixed(1)}"/>`, kAxisY([-20,-18,-16],y,v=>'−'+Math.abs(v)+'°'),
      `<path class="kl sd" d="${seg(q=>q.seed||q.i===firstLive)}"/>`, `<path class="kl" d="${seg(q=>!q.seed)}"/>`];
    pts.forEach(q=>{ if(q.i%6===5||q.i===23) out.push(`<text class="kt" x="${x(q.i).toFixed(1)}" y="${KC.H-5}" text-anchor="${q.i===23?'end':'middle'}">${q.i===23?'kini':hh(q.h)}</text>`);
      const w=pw/23; out.push(`<rect class="khit" x="${(x(q.i)-w/2).toFixed(1)}" y="${KC.T}" width="${w.toFixed(1)}" height="${ph}"${kTip(`${hh(q.h)}${q.i===23?' · jam berjalan':''}`,q.v==null?'belum ada data':`${n1(q.v)} °C rata-rata · ${q.seed?'perkiraan riwayat':'terukur'}`)}/>`); });
    const last=pts[23]; if(last.v!=null) out.push(`<circle class="kdot" cx="${x(23).toFixed(1)}" cy="${y(k.roomTempC).toFixed(1)}" r="4"/>`);
    const ok=k.roomTempC<=KPI_COLD.hi;
    card=kCard('Suhu ruang · 24 jam',`${n1(k.roomTempC)}°C`,'',`${ok?'dalam':'di atas'} batas aman ≤ ${KPI_COLD.hi} °C · ${k.doorsOpen}/${s.bays.length} pintu dock terbuka`,
      `<svg class="kchart" viewBox="0 0 ${KC.W} ${KC.H}" role="img" aria-label="Suhu ruang 24 jam terakhir">${out.join('')}</svg>`,kLegend('Terukur','Perkiraan sebelum dibuka')+`<div class="klg"><span><i class="b"></i>Batas aman −20 s/d −17 °C</span></div>`); }
  else if(p==='dc'){ const items=order.map((h,i)=>{ const b=m.hours[h], v=kpiHourVal(s,b); return {v:v||0,seed:b&&b.seed,cur:i===23,lab:i===23?'kini':i%6===5?hh(h):'',tip:[`${hh(h)}${i===23?' · jam berjalan':''}`,v==null?'belum cukup data':`${fmt(Math.round(v))} paket/jam · ${b.seed?'perkiraan riwayat':'terukur'}`]}; });
    card=kCard('Paket keluar per jam',fmt(k.packagesPerHour),'paket/jam',`laju ${k.windowMin} menit terakhir dari palet yang dimuat`,kBars(items,{fmtv:v=>v>=1000?n1(v/1000,1)+'rb':fmt(v)}),kLegend('Terukur','Perkiraan sebelum dibuka')); }
  else if(p==='crossdock'){ const T=m.transit;
    if(!T.length) card=kCard('Waktu transit palet','–','mnt','menunggu palet pertama yang masuk lalu keluar',`<div class="kempty">Belum ada palet yang selesai transit${(()=>{ const w=s.slots.map(x=>x.palletId&&Store.get('pallets',x.palletId)).filter(P=>P&&P.inT!=null); return w.length?`<br>${w.length} palet sedang menunggu outbound · tertua ${n1((s.t-Math.min(...w.map(P=>P.inT)))/60)} mnt`:''; })()}</div>`);
    else { const med=k.medianTransitMin, items=T.map((x,i)=>({v:x.min,lab:'',tip:[x.id,`${n1(x.min)} mnt dari bongkar (inbound) sampai dimuat (outbound)`]}));
      card=kCard('Waktu transit palet',n1(med),'mnt median',`${T.length} palet terakhir · garis putus = median`,kBars(items,{ref:med,fmtv:v=>n1(v,0),cap:16}),''); } }
  else if(p==='robotic'){ const u=k.agvUtilPct;
    card=kCard('Peta panas pergerakan AGV',u==null?'–':u+'%','utilisasi',`rata-rata 2 menit · ${s.forks.filter(f=>!f.role).length} AGV dock`,`<div class="kheatw"><canvas class="kheat" id="kHeat" aria-label="Peta panas pergerakan AGV"></canvas></div>`,
      `<div class="klg"><span>Gudang di atas, dock di bawah</span><span class="kramp"><i></i>jarang → padat</span></div>`); }
  else { const D=m.dwell;
    if(!D.length) card=kCard('Waktu truk di dock','–','mnt','menunggu truk pertama selesai',`<div class="kempty">Belum ada truk yang selesai di dock${(()=>{ const d=s.trucks.filter(t=>t.state==='docked'), w=d.filter(t=>t.dockT!=null); return d.length?`<br>${d.length} truk sedang di dock${w.length?` · terlama ${n1((s.t-Math.min(...w.map(t=>t.dockT)))/60)} mnt`:''}`:''; })()}</div>`);
    else { const items=D.map(x=>({v:x.min,tip:[x.id,`${n1(x.min)} mnt di dock · ${x.mode==='load'?'muat':'bongkar'} ${x.n} palet`]}));
      card=kCard('Waktu truk di dock',n1(k.avgDockDwellMin),'mnt rata-rata',`${D.length} truk terakhir · dari dock sampai keluar`,kBars(items,{fmtv:v=>n1(v,0),cap:12}),''); } }
  return `<div class="sec"><h3>Kinerja khas</h3><small>dihitung dari simulasi</small></div>${card}`; }
/* ---------- v43: Analitik dock (site.metrics.dk, lihat dockSummary di c_sim) ----------
   Peta okupansi bay × 24 jam (SVG, opasitas = persen terpakai), tiga angka ringkas, waktu tunggu gerbang → dock, dan tabel per bay. */
const niceMax=v=>{ const st=v<=4?1:v<=10?2:v<=25?5:10, mx=Math.max(st*2,Math.ceil(v*1.12/st/2)*st*2); return {max:mx,ticks:[0,mx/2,mx],fmtv:x=>fmt(x)}; };
const fpct=v=>v==null?'–':Math.round(v)+'%';
const bayTag=(s,i)=>s.profile==='crossdock'?(i<Math.ceil(s.bays.length/2)?'↓':'↑'):'';
const bayRole=(s,i)=>s.profile==='crossdock'?(i<Math.ceil(s.bays.length/2)?' · inbound (bongkar)':' · outbound (muat)'):'';
function dockGrid(s,only){ const dk=s.metrics.dk, H=dk.h<0?Math.floor(Store.clock.hour):dk.h, order=Array.from({length:24},(_,i)=>(H+1+i)%24);
  const rows=only==null?s.bays.map((b,i)=>i):[only], L=only==null?34:8, R=6, T=2, rh=only==null?15:20, gap=2, W=300, cw=(W-L-R)/24, Hs=T+rows.length*(rh+gap)+14, out=[];
  rows.forEach((i,r)=>{ const b=s.bays[i], y=T+r*(rh+gap);
    if(only==null) out.push(`<text class="kt dl" x="${L-6}" y="${(y+rh/2+3.3).toFixed(1)}" text-anchor="end">B${i+1}${bayTag(s,i)}</text>`);
    order.forEach((h,c)=>{ const hb=dk.hours[h], v=dockHourPct(hb,i), x=L+c*cw, cur=c===23;
      out.push(`<rect class="dcell0" x="${(x+0.5).toFixed(1)}" y="${y}" width="${(cw-1.5).toFixed(1)}" height="${rh}" rx="2"/>`);
      if(v!=null&&v>0.5) out.push(`<rect class="dcell${hb.seed?' sd':''}" x="${(x+0.5).toFixed(1)}" y="${y}" width="${(cw-1.5).toFixed(1)}" height="${rh}" rx="2" fill-opacity="${(0.12+0.88*v/100).toFixed(2)}"/>`);
      const used=hb&&!hb.seed?Math.round(hb.occ[i]/60):Math.round(v/100*60);
      out.push(`<rect class="khit" x="${x.toFixed(1)}" y="${y}" width="${cw.toFixed(1)}" height="${rh}" data-sel="${esc(b.id)}"${kTip(`${b.label}${bayRole(s,i)} · ${hh(h)}${cur?' · jam berjalan':''}`,v==null?'belum ada data':`terpakai ${fpct(v)}${hb.seed?' · perkiraan riwayat':` · ${used} mnt dari ${Math.max(1,Math.round(hb.w/60))} mnt terukur`}`)}/>`); }); });
  const cx=L+23*cw; out.push(`<rect class="dnow" x="${(cx-0.2).toFixed(1)}" y="${T-1.5}" width="${(cw+0.4).toFixed(1)}" height="${(rows.length*(rh+gap)+1).toFixed(1)}" rx="3"/>`);
  order.forEach((h,c)=>{ if(c%6===5||c===23) out.push(`<text class="kt" x="${(L+c*cw+cw/2).toFixed(1)}" y="${Hs-2}" text-anchor="${c===23?'end':'middle'}">${c===23?'kini':hh(h)}</text>`); });
  return `<svg class="kchart dgrid24" viewBox="0 0 ${W} ${Hs}" role="img" aria-label="Okupansi bay per jam, 24 jam terakhir">${out.join('')}</svg>`; }
/* v48: gudang & rak di panel gudang */
function rackMap(s){ const P=s.rp, nc=P.cols.length, nl=P.LV.length, cw=Math.min(40,Math.floor(300/nc)), ch=15, W=nc*cw, H=nl*ch;
  let h=`<svg class="kchart rkmap" viewBox="0 0 ${W} ${H+14}" role="img" aria-label="Peta isi rak">`;
  for(const r of s.racks){ const x=r.col*cw, y=(nl-1-r.level)*ch, P2=r.data, cls=r.reserved?'rkr':P2?(r.level?'rk1':'rkp'):'rk0';
    h+=`<rect class="${cls} khit" x="${x+1}" y="${y+1}" width="${cw-2}" height="${ch-2}" rx="2" data-sel="${esc(r.id)}" data-tip="${esc(r.code)}|${esc(P2?`${P2.item} · ${P2.qty} unit`:r.level?'Kosong · siap putaway':'Kosong · menunggu isi ulang')}"/>`; }
  for(let c=0;c<nc;c+=Math.max(1,Math.ceil(nc/7))) h+=`<text class="kt" x="${c*cw+cw/2}" y="${H+11}" text-anchor="middle">${String(c+1).padStart(2,'0')}</text>`;
  return h+'</svg>'; }
function rackBlock(s){
  if(s.profile==='crossdock') return xdBlock(s);
  if(s.profile==='robotic') return gtpBlock(s);
  const k=s.rk; if(!k) return inBtn(s); const R=rackSummary(s), rt=k.rt, dm=k.dm.data, dk=k.dk.data;
  const tiles=`<div class="dtiles"><div class="stat"><small>Isi rak</small><b>${R.occupied}<i> / ${R.rackLocations}</i></b><span>${R.pickFacesEmpty?`${R.pickFacesEmpty} lokasi picking kosong`:'semua lokasi picking terisi'}</span></div>
    <div class="stat"><small>Putaway</small><b>${R.putaways}<i> palet</i></b><span>${R.fullPalletPicks} palet utuh diambil</span></div>
    <div class="stat"><small>Picking</small><b>${R.linesPicked}<i> baris</i></b><span>${R.ordersPacked} pesanan dibungkus</span></div></div>`;
  const map=kCard('Peta isi rak · lorong A',`${R.occupancyPct}%`,'terisi',`${P_lv(s)} level × ${s.rp.cols.length} kolom · ketuk lokasi untuk membuka`,rackMap(s),
    `<div class="klg"><span><i class="rkp"></i>Lokasi picking</span><span><i class="rk1"></i>Cadangan</span><span><i class="rkr"></i>Dilayani forklift</span><span><i class="rk0"></i>Kosong</span></div>`);
  const flow=`<dl class="kv"><dt>Pintu masuk</dt><dd>${dm?link(dm.id,dm.id+' · menunggu putaway'):'Kosong'}</dd><dt>Pintu keluar</dt><dd>${dk?link(dk.id,(dk.order||dk.id)+' · siap dimuat'):'Kosong'}</dd>
    <dt>Forklift dalam</dt><dd>${link(rt.id,rt.short)} · ${esc(rt.task)}</dd>${k.pick.map(p=>`<dt>${esc(p.role)} ${p.pack+1}</dt><dd>${link(p.id,p.name)} · ${esc(p.doing)}</dd>`).join('')}</dl>`;
  return `<div class="sec"><h3>Gudang &amp; rak</h3><small>sejak aplikasi dibuka</small></div>${tiles}${map}${flow}${sortBlock(s)}${inBtn(s)}`; }
const P_lv=s=>s.rp.LV.length;
/* ---------- v50: mesin gudang (sorter paket DC, stretch wrapper meja packing) ---------- */
const destHex=i=>'#'+SORT_DEST[i].col.toString(16).padStart(6,'0');
function sortChutes(s){ const O=s.so; return `<div class="sochutes">${SORT_DEST.map((d,i)=>{ const k=O.sacks[i], f=Math.round(k.n/SACK_CAP*100);
  return `<div class="soch${k.full?' full':''}" data-tip="${esc(d.name)} · ${esc(d.code)}|${k.full?'Karung penuh · paket tujuan ini diteruskan ke bak no-read sampai karung diganti':`${k.n} dari ${SACK_CAP} paket`}"><i style="background:${esc(destHex(i))}"></i><span>${esc(d.name)}</span>${bar(f,k.full?'r':f>=80?'a':'g')}<b>${k.full?'Penuh':k.n}</b></div>`; }).join('')}</div>`; }
function sortCrewKv(s){ const O=s.so; return `<dl class="kv">${O.ops.map(p=>`<dt>${esc(p.role)}</dt><dd>${link(p.id,p.name)} · ${esc(p.doing)}</dd>`).join('')}</dl>`; }
function sortTiles(s){ const R=machineSummary(s.so.m), O=s.so;
  return `<div class="dtiles"><div class="stat"><small>Laju sortir</small><b>${R.parcelsPerHour.toLocaleString('id-ID')}<i> paket/jam</i></b><span>10 menit terakhir</span></div>
    <div class="stat"><small>Tersortir</small><b>${R.sorted.toLocaleString('id-ID')}<i> paket</i></b><span>${R.onBelt} di konveyor sekarang</span></div>
    <div class="stat"><small>No-read</small><b>${n1(R.noReadPct)}<i> %</i></b><span>${O.pend?`${O.pend} paket di bak, `:''}${O.retry?`${O.retry} diinduksi ulang`:'label tak terbaca'}</span></div></div>`; }
function sortBlock(s){ const O=s.so; if(!O) return ''; const m=O.m;
  return `<div class="sec"><h3>Sorter paket</h3><small>${link(m.id,m.code)} · sejak aplikasi dibuka</small></div>${sortTiles(s)}
    ${kCard('Isi karung per tujuan',`${O.sacksDone}`,'karung diikat',`rol kontainer ${O.cage[0]}/${CAGE_CAP} &amp; ${O.cage[1]}/${CAGE_CAP} karung · ${O.sent} karung sudah ikut truk`,sortChutes(s))}${sortCrewKv(s)}`; }
function machinePanel(e,s){
  if(e.type==='wrapper'){ const ph=typeof wrapPhase==='function'?wrapPhase(e,s):null, P=e.busy&&Store.get('pallets',e.busy), sl=Store.get('slots',e.slotId), pk=s.people.find(p=>p.plan==='orderpick'&&s.rk&&s.rk.pk[p.pack]===sl);
    return header(IC.box,'t',`Mesin · ${s.id}`,e.name,'Meja putar semi-otomatis · stretch film 23 mikron')+dataBlock(e)+
      `<div class="chips">${chip(e.busy?['Memutar','info']:['Siaga','mut'])}<span>${e.busy?`Membungkus ${esc(P&&P.order||e.busy)}`:'Menunggu palet pesanan selesai disusun'}</span></div>
      ${ph?`<div class="prog"><div class="h"><span>Siklus wrapping</span><b>${Math.round(ph.p*100)}%</b></div>${bar(ph.p*100,'g')}</div>`:''}
      <dl class="kv"><dt>Palet</dt><dd>${P?link(P.id,P.order?`${P.order} · ${P.id}`:P.id):'—'}</dd><dt>Dibungkus</dt><dd>${esc(e.count)} palet</dd><dt>Waktu siklus</dt><dd>${WRAP_T} dtk (dipadatkan dari ±60 dtk)</dd><dt>Meja</dt><dd>${esc(sl?sl.label:'—')}</dd>${pk?`<dt>Operator</dt><dd>${link(pk.id,pk.name)}</dd>`:''}<dt>Site</dt><dd>${esc(s.name)}</dd></dl>
      <p class="kempty rknote">Picker menempelkan ujung film ke palet lalu menekan tombol. Meja berputar sementara kereta film naik-turun di tiang, jadi palet campuran terikat rapat sebelum diberi label.</p>`; }
  const O=s.so, R=machineSummary(e), st=O.pend>=8?['No-read menumpuk','warn']:O.sacks.some(k=>k.full)?['Ada karung penuh','warn']:['Beroperasi','ok'];
  return header(IC.box,'t',`Mesin · ${s.id}`,e.name,`Sorter linear roda pembelok · ${SORT_DEST.length} tujuan · sabuk ${SORT_V.toLocaleString('id-ID')} m/dtk`)+dataBlock(e)+
    `<div class="chips">${chip(st)}<span>${R.parcelsPerHour.toLocaleString('id-ID')} paket/jam · ${R.onBelt} paket di konveyor</span></div>${sortTiles(s)}
    ${kCard('Isi karung per tujuan',`${O.sacksDone}`,'karung diikat','lampu jalur hijau, kuning ≥ 80%, merah berkedip saat penuh',sortChutes(s))}
    <dl class="kv"><dt>Diinduksi</dt><dd>${R.inducted.toLocaleString('id-ID')} paket</dd><dt>Rol kontainer barat</dt><dd>${O.cage[0]}/${CAGE_CAP} karung</dd><dt>Rol kontainer timur</dt><dd>${O.cage[1]}/${CAGE_CAP} karung</dd><dt>Ikut truk</dt><dd>${O.sent} karung</dd><dt>Site</dt><dd>${esc(s.name)}</dd></dl>
    ${sortCrewKv(s)}
    <p class="kempty rknote">Operator induksi meletakkan paket di sabuk dengan label menghadap atas. Gerbang pindai (DWS) membaca label, mengukur, dan menimbang. Roda pembelok di jalur tujuan naik dan mendorong paket ke chute, lalu paket meluncur ke karung. Petugas karung mengikat karung penuh, memasang karung baru, dan memasukkan karung ke rol kontainer yang ikut dimuat ke truk berikutnya. Label yang tidak terbaca atau karung yang penuh membuat paket lanjut ke bak no-read untuk dipindai manual.</p>`; }

const INV={site:null,phi:0.52,zMin:2.1,zMax:6.4};
/* v49: tombol masuk/keluar gudang di panel gudang (semua profil) */
const inBtn=s=>`<button class="dopt rkopen" data-inside="1"><b>${INV.site===s?'Keluar dari gudang':'Masuk ke dalam gudang'}</b><small>${INV.site===s?'Kembali ke tampilan kawasan':'Kamera masuk ke lantai gudang, atap & dinding dibuka. Bisa juga ketuk dua kali gedungnya'}</small></button>`;
function xdMap(s){ const P=s.xp, W=s.W, k=Math.min(12,300/W), z0=P.zNr-0.9, z1=s.fz+0.2, w=W*k, h=(z1-z0)*k, X=x=>(x+W/2)*k, Z=z=>(z-z0)*k;
  let o=`<svg class="kchart rkmap" viewBox="0 0 ${w.toFixed(0)} ${(h+12).toFixed(0)}" role="img" aria-label="Peta lantai cross-dock">`;
  o+=`<rect class="xdl" x="${X(P.xW-0.6).toFixed(1)}" y="${Z(P.zN-0.6).toFixed(1)}" width="${((P.xE-P.xW+1.2)*k).toFixed(1)}" height="${((P.zJ-P.zN+1.2)*k).toFixed(1)}" rx="4"/>`;
  for(const sl of s.islots){ const D=sl.data, cls=sl.reserved?'rkr':!D?'rk0':sl.role==='out'||sl.role==='lane'?'xdo':sl.role==='in'?'rkp':sl.role==='recv'?'xdt':'xdb';
    o+=`<rect class="${cls} khit" x="${(X(sl.x)-k*0.48).toFixed(1)}" y="${(Z(sl.z)-k*0.48).toFixed(1)}" width="${(k*0.96).toFixed(1)}" height="${(k*0.96).toFixed(1)}" rx="2" data-sel="${esc(D?D.id:sl.id)}" data-tip="${esc(sl.code)} · ${esc(sl.label)}|${esc(D?`${D.item} · ${D.qty} unit`:sl.reserved?'Sedang dilayani pallet jack':'Kosong')}"/>`; }
  for(const b of s.bays) o+=`<text class="kt" x="${X(b.x).toFixed(1)}" y="${(h+10).toFixed(1)}" text-anchor="middle">B${b.i+1}${bayTag(s,b.i)}</text>`;
  return o+'</svg>'; }
function xdBlock(s){ const X=s.xd; if(!X) return inBtn(s); const R=xdSummary(s);
  const tiles=`<div class="dtiles"><div class="stat"><small>Palet di lantai</small><b>${R.occupied}<i> / ${R.floorSlots}</i></b><span>${R.inboundDoorsFull?`${R.inboundDoorsFull} menunggu disortir`:'pintu masuk kosong'}</span></div>
    <div class="stat"><small>Dipindah jack</small><b>${R.palletMoves}<i> palet</i></b><span>${R.directMoves} langsung pintu ke pintu</span></div>
    <div class="stat"><small>Siap dimuat</small><b>${R.outboundDoorsReady}<i> / ${X.door.filter(d=>d.role==='out').length}</i></b><span>pintu bay muat terisi</span></div></div>`;
  const map=kCard('Peta lantai cross-dock',`${R.occupancyPct}%`,'terisi','Bay bongkar di kiri, bay muat di kanan · ketuk slot untuk membuka',xdMap(s),
    `<div class="klg"><span><i class="rkp"></i>Pintu masuk</span><span><i class="xdt"></i>Lajur terima</span><span><i class="xdo"></i>Lajur & pintu muat</span><span><i class="xdb"></i>Lajur tunda</span><span><i class="rkr"></i>Dilayani jack</span><span><i class="rk0"></i>Kosong</span></div>`);
  const chk=s.people.find(p=>p.plan==='xdcheck');
  const flow=`<dl class="kv">${X.jacks.map(f=>`<dt>Pallet jack</dt><dd>${link(f.id,f.short)} · ${esc(f.task)}</dd>`).join('')}${chk?`<dt>${esc(chk.role)}</dt><dd>${link(chk.id,chk.name)} · ${esc(chk.doing)}</dd>`:''}</dl>`;
  return `<div class="sec"><h3>Lantai cross-dock</h3><small>sejak aplikasi dibuka</small></div><p class="kempty rknote">Cross-dock tidak menyimpan barang di rak. Forklift dock menurunkan palet tepat di balik pintu bay bongkar, pallet jack menyortirnya ke lajur bay muat, lalu forklift dock memuatnya dari balik pintu bay muat.</p>${tiles}${map}${flow}${inBtn(s)}`; }
function gtpMap(s){ const P=s.gp, G=s.gtp, W=s.W, k=Math.min(11,300/W), z0=P.rows.P1.z-0.8, z1=G.st[0].cz+0.9, w=W*k, h=(z1-z0)*k, X=x=>(x+W/2)*k, Z=z=>(z-z0)*k;
  let o=`<svg class="kchart rkmap" viewBox="0 0 ${w.toFixed(0)} ${(h+4).toFixed(0)}" role="img" aria-label="Peta grid robot">`;
  for(const pd of G.pods){ const f=pd.qty/pd.cap, cls=pd.carriedBy||pd.reserved?'rkr':f<0.3?'xdo':f<0.6?'rk1':'rkp';
    o+=`<rect class="${cls} khit" x="${(X(pd.home.x)-k*0.45).toFixed(1)}" y="${(Z(pd.home.z)-k*0.45).toFixed(1)}" width="${(k*0.9).toFixed(1)}" height="${(k*0.9).toFixed(1)}" rx="2" data-sel="${esc(pd.id)}" data-tip="${esc(pd.code)} · ${esc(pd.item)}|${pd.qty}/${pd.cap} unit${pd.carriedBy?' · sedang dibawa robot':''}"/>`; }
  for(const c of G.chargers) o+=`<rect class="xdl" x="${(X(c.x)-k*0.45).toFixed(1)}" y="${(Z(c.z)-k*0.45).toFixed(1)}" width="${(k*0.9).toFixed(1)}" height="${(k*0.9).toFixed(1)}" rx="2"/>`;
  for(const st of G.st) o+=`<rect class="${st.cur?'xdt':'rk0'} khit" x="${(X(st.cx)-k*0.5).toFixed(1)}" y="${(Z(st.cz)-k*0.5).toFixed(1)}" width="${k.toFixed(1)}" height="${k.toFixed(1)}" rx="3" data-sel="${esc(st.op?st.op.id:'')}" data-tip="${esc(st.label)}|${st.cur?'Rak robot sedang dilayani':'Menunggu rak robot'}"/>`;
  for(const f of G.bots) o+=`<circle cx="${X(f.pos.x).toFixed(1)}" cy="${Z(f.pos.z).toFixed(1)}" r="${(k*0.28).toFixed(1)}" fill="#F97316" stroke="#fff" stroke-width="1"/>`;
  return o+'</svg>'; }
function gtpBlock(s){ const G=s.gtp; if(!G) return inBtn(s); const R=gtpSummary(s);
  const tiles=`<div class="dtiles"><div class="stat"><small>Rak robot</small><b>${R.pods}<i> pod</i></b><span>rata-rata terisi ${R.podFillPct}%</span></div>
    <div class="stat"><small>Baris dipetik</small><b>${R.linesPicked}<i> baris</i></b><span>${R.ordersCompleted} pesanan selesai</span></div>
    <div class="stat"><small>Robot bekerja</small><b>${R.driveUnitsBusy}<i> / ${R.driveUnits}</i></b><span>${R.podsMoving} pod sedang dibawa</span></div></div>`;
  const map=kCard('Peta grid robot',`${R.podFillPct}%`,'terisi','Pod di grid, stasiun di bawah, titik oranye = robot · ketuk pod untuk membuka',gtpMap(s),
    `<div class="klg"><span><i class="rkp"></i>Penuh</span><span><i class="rk1"></i>Sedang</span><span><i class="xdo"></i>Hampir habis</span><span><i class="rkr"></i>Dipanggil / dibawa</span><span><i class="xdt"></i>Stasiun aktif</span></div>`);
  const flow=`<dl class="kv">${G.st.map(st=>`<dt>${esc(st.label)}</dt><dd>${st.op?link(st.op.id,st.op.name):''} · ${st.cur?`${esc(st.cur.short)} · ${esc(st.last||'bekerja')}`:st.q.length?`${st.q.length} robot menuju`:'siaga'}${st.order?` · ${esc(st.order)} ${st.done}/${st.need}`:''}</dd>`).join('')}</dl>`;
  return `<div class="sec"><h3>Lantai robotik</h3><small>goods-to-person</small></div><p class="kempty rknote">Robot pengangkat membawa rak (pod) dari grid ke stasiun. Operator cukup berdiri di stasiun dan mengambil barang dari bin yang menyala, tanpa berjalan ke lorong.</p>${tiles}${map}${flow}${inBtn(s)}`; }
/* v48: lihat isi gudang. Otomatis terbuka saat kamera dekat ke gudang ber-rak atau saat memilih sesuatu di dalamnya; tombol peta memaksa buka/tutup */
const INSIDE={mode:'auto',
  inside(r){ if(!r) return null; if(r.kind==='rack') return r.siteId; if(r.kind==='forklift'&&(r.role==='reach'||r.role==='jack'||r.role==='drive')) return r.siteId; if(r.kind==='person'&&(r.plan==='orderpick'||r.plan==='xdcheck'||r.plan==='gtp'||r.plan==='sortind'||r.plan==='sortsack')) return r.siteId;
    if(r.kind==='machine') return r.siteId;
    if(r.kind==='pod') return r.siteId;
    if(r.kind==='pallet'){ const L=r.location||{}; if(L.type==='rack'||L.type==='pod') return r.siteId; if(L.type==='slot'){ const sl=Store.get('slots',L.id); if(sl&&sl.inner) return r.siteId; } if(L.type==='fork'){ const f=Store.get('forklifts',L.id); if(f&&f.role&&f.role!=='dock') return r.siteId; } } return null; },
  want(s){ if(INV.site) return INV.site===s; if(this.mode==='off') return false;
    if(sel&&this.inside(sel)===s.id) return true; const c=cam.target, d=Math.hypot(c.x-s.ox,c.z-(s.oz+s.fz*0.4)); return cam.zoom>=1.2&&d<Math.max(16,s.W*0.9); },
  open(s){ const v=View.shells&&View.shells.get(s.id); return !!(v&&v.t<0.5); }};
function dockBlock(s){ const dk=s.metrics&&s.metrics.dk; if(!dk) return ''; const d=dockSummary(s), bi=s.bays.findIndex(b=>b.id===d.busiestDockId);
  const tiles=`<div class="dtiles"><div class="stat"><small>Okupansi bay</small><b>${fpct(d.occupancyPct)}</b><span>${d.windowMin?`${d.windowMin} menit terakhir`:'mengukur…'}</span></div>
    <div class="stat"><small>Tunggu ke dock</small><b>${d.medianWaitMin==null?'–':n1(d.medianWaitMin)}<i> mnt</i></b><span>${d.p90WaitMin==null?'menunggu truk tiba':`median · 90% ≤ ${n1(d.p90WaitMin)} mnt`}</span></div>
    <div class="stat"><small>Bay tersibuk</small><b>${bi<0?'–':link(s.bays[bi].id,'B'+(bi+1)+bayTag(s,bi))}</b><span>${bi<0?'belum ada truk':`terpakai ${fpct(d.bays[bi].occupancyPct)}`}</span></div></div>`;
  let pk=-1, pv=-1; for(let h=0;h<24;h++){ const b=dk.hours[h]; if(!b||b.w<120) continue;   /* jam terukur kurang dari 2 menit terlalu berisik untuk jadi jam puncak */ let a=0; for(let i=0;i<dk.n;i++) a+=dockHourPct(b,i)||0; a/=dk.n; if(a>pv){ pv=a; pk=h; } }
  const grid=kCard('Okupansi bay per jam',pk<0?'–':hh(pk),'jam puncak',`rata-rata ${fpct(pv)} bay terpakai di jam itu · ${s.profile==='crossdock'?'↓ inbound, ↑ outbound · ':''}ketuk sel untuk membuka bay`,dockGrid(s),
    `<div class="klg"><span><i class="m"></i>Terukur</span><span><i class="s"></i>Perkiraan sebelum dibuka</span><span class="kramp dk"><i></i>0 → 100%</span></div>`);
  const W=dk.waits, med=d.medianWaitMin;
  const wait=!W.length?kCard('Waktu tunggu truk','–','mnt','dari berhenti di palang gerbang sampai menempel di dock',`<div class="kempty">Belum ada truk yang selesai menunggu${(()=>{ const q=s.trucks.filter(t=>t.gateT!=null); return q.length?`<br>${q.length} truk sedang menunggu · terlama ${n1((s.t-Math.min(...q.map(t=>t.gateT)))/60)} mnt`:''; })()}</div>`)
    :kCard('Waktu tunggu truk',n1(med),'mnt median',`${W.length} truk terakhir · gerbang → dock · garis putus = median`,kBars(W.map(x=>({v:x.min,tip:[x.id,`${n1(x.min)} mnt menunggu · ke ${s.bays[x.bay]?s.bays[x.bay].label:'bay'} · ${x.mode==='load'?'muat':'bongkar'}`]})),{ref:med,cap:16,...niceMax(Math.max(...W.map(x=>x.min)))}),'');
  const rows=s.bays.map((b,i)=>{ const x=d.bays[i], st=dockStatus(b); return `<tr><td>${link(b.id,'B'+(i+1)+bayTag(s,i))}</td><td>${chip(st)}</td><td class="n">${x.trucksToday}</td><td><div class="docc">${bar(x.occupancyPct||0,(x.occupancyPct||0)>=85?'a':'')}<span>${fpct(x.occupancyPct)}</span></div></td><td class="n">${x.avgDwellMin==null?'–':n1(x.avgDwellMin)+'m'}</td></tr>`; }).join('');
  const table=`<table class="dtab"><thead><tr><th>Bay</th><th>Status</th><th class="n" title="Truk yang menempel di bay ini hari ini">Truk</th><th title="Persen waktu bay ditempati truk, 60 menit terakhir">Okupansi</th><th class="n" title="Rata-rata lama truk di dock">Di dock</th></tr></thead><tbody>${rows}</tbody></table>`;
  return `<div class="sec"><h3>Analitik dock</h3><small>dihitung dari simulasi</small></div>${tiles}${grid}${wait}${table}`; }
function bayBlock(e){ const s=Store.get('sites',e.siteId), dk=s&&s.metrics&&s.metrics.dk; if(!dk) return ''; const i=s.bays.indexOf(e); if(i<0) return ''; const d=dockSummary(s), x=d.bays[i];
  const W=dk.waits.filter(w=>w.bay===i), med=median(W.map(w=>w.min));
  return `<div class="sec"><h3>Analitik bay</h3><small>${bayRole(s,i).replace(' · ','')||'24 jam terakhir'}</small></div>
    <div class="dtiles"><div class="stat"><small>Okupansi</small><b>${fpct(x.occupancyPct)}</b><span>${d.windowMin} menit terakhir</span></div><div class="stat"><small>Rata-rata di dock</small><b>${x.avgDwellMin==null?'–':n1(x.avgDwellMin)}<i> mnt</i></b><span>${dk.bay[i].n} truk selesai</span></div><div class="stat"><small>Tunggu</small><b>${med==null?'–':n1(med)}<i> mnt</i></b><span>${W.length?`median ${W.length} truk`:'belum ada data'}</span></div></div>
    <div class="kcard">${dockGrid(s,i)}<div class="klg"><span><i class="m"></i>Terukur</span><span><i class="s"></i>Perkiraan</span><span class="kramp dk"><i></i>0 → 100%</span></div></div>`; }
const HEAT_RAMP=['#cde2fb','#9ec5f4','#6da7ec','#3987e5','#256abf','#184f95','#0d366b'];
function drawHeat(s){ const cv=$('#kHeat'), m=s.metrics; if(!cv||!m||!m.heat) return; const g=m.heat, wrap=cv.parentElement, W=wrap.clientWidth||280, cs=W/g.cols, Hh=Math.round(cs*g.rows), dpr=Math.min(2,devicePixelRatio||1);
  cv.width=Math.round(W*dpr); cv.height=Math.round(Hh*dpr); cv.style.height=Hh+'px'; const c=cv.getContext('2d'); c.scale(dpr,dpr);
  let mx=0; for(const v of g.g) if(v>mx) mx=v; const dark=isDark();
  c.fillStyle=dark?'#222A52':'#F4F6FD'; c.fillRect(0,0,W,Hh);
  for(let r=0;r<g.rows;r++) for(let q=0;q<g.cols;q++){ const v=g.g[r*g.cols+q]; if(v<=mx*0.02||!mx) continue; const t=Math.sqrt(v/mx), k=Math.min(HEAT_RAMP.length-1,Math.floor(t*HEAT_RAMP.length)); c.fillStyle=dark?HEAT_RAMP[HEAT_RAMP.length-1-k]:HEAT_RAMP[k];   /* mode gelap: jarang = dekat latar, padat = terang */ c.fillRect(q*cs+0.5,r*cs+0.5,cs-1,cs-1); }
  const X=x=>(x-g.x0)*cs, Z=z=>(z-g.z0)*cs; c.strokeStyle=dark?'#AEB6DA':'#56608A'; c.lineWidth=1.2; c.setLineDash([]);
  c.strokeRect(X(-s.W/2),Z(g.z0)-1,s.W*cs,Z(s.fz)+1);   /* muka gedung (sisi dock) */
  c.setLineDash([3,3]); for(const b of s.bays) c.strokeRect(X(b.x-1.3),Z(s.zDock-1.6),2.6*cs,3.2*cs); c.setLineDash([]);
  c.fillStyle=dark?'#AEB6DA':'#56608A'; c.font='600 10px "Plus Jakarta Sans",system-ui,sans-serif'; c.textBaseline='top'; c.fillText(T('Gudang'),X(-s.W/2)+4,2); c.textBaseline='bottom'; c.fillText(T('Dock'),X(s.bays[0].x-1.3),Hh-2); c.fillText(T('Staging & charger'),3,Hh-2);
  cv.onpointermove=ev=>{ const rc=cv.getBoundingClientRect(), q=Math.floor((ev.clientX-rc.left)/cs), r=Math.floor((ev.clientY-rc.top)/cs); if(q<0||r<0||q>=g.cols||r>=g.rows) return;
    const v=g.g[r*g.cols+q]; cv.dataset.tip=`Sel ${q},${r} (1 × 1 m)|${mx?Math.round(v/mx*100):0}% dari sel terpadat`; }; }
const hms=h=>{ const S=Math.floor(((h%24)+24)%24*3600), p2=x=>String(x).padStart(2,'0'); return p2(Math.floor(S/3600))+':'+p2(Math.floor(S/60)%60)+':'+p2(S%60); };
const hhmm=h=>{ const H=Math.floor(h)%24, M=Math.floor((h-Math.floor(h))*60); return String(H).padStart(2,'0')+':'+String(M).padStart(2,'0'); };
const phaseOf=h=>h<5.5?'Malam':h<10.5?'Pagi':h<14.5?'Siang':h<18.3?'Sore':h<19.3?'Senja':'Malam';
function renderEnvMenu(){
  const w=Store.weather, c=Store.clock, pct=v=>Math.round(v*100)+'%', neg=v=>v<1?' class="neg"':'';
  $('#envMenu').innerHTML=`<button class="cleanrow" role="switch" aria-checked="${CLEAN}" data-clean="1"><span><b>Tampilan bersih</b><small>Sembunyikan lalu lintas, gedung & rambu kota</small></span><i></i></button>
    <h4>Ukuran tampilan</h4><div class="seg seg3">${[['s','Ringkas'],['auto','Otomatis'],['l','Besar']].map(([k,l])=>`<button data-uiscale="${k}" aria-pressed="${UISCALE===k}">${l}</button>`).join('')}</div>
    <h4>Tema</h4><div class="seg seg3">${[['auto','Ikuti sistem'],['light','Terang'],['dark','Gelap']].map(([k,l])=>`<button data-themepick="${k}" aria-pressed="${THEME.pref===k}">${l}</button>`).join('')}</div>
    <h4>Bahasa · Language</h4><div class="seg seg2" data-noi18n>${[['id','Indonesia'],['en','English']].map(([k,l])=>`<button data-lang="${k}" aria-pressed="${LANG===k}">${l}</button>`).join('')}</div><h4>Gaya peta</h4><div class="seg seg2">${[['real','Realistis'],['classic','Klasik']].map(([k,l])=>`<button data-look="${k}" aria-pressed="${(LOOK.real?'real':'classic')===k}" title="${k==='real'?'Tanah, aspal, pepohonan, sawah & kampung di pinggir kota, cahaya filmis':'Gaya isometrik bersih yang lama'}">${l}</button>`).join('')}</div><h4>Mode ringan</h4><div class="seg seg3">${[['auto','Otomatis'],['on','Nyala'],['off','Mati']].map(([k,l])=>`<button data-light="${k}" aria-pressed="${LIGHT.pref===k}" title="${k==='auto'?'Nyala sendiri di perangkat dengan RAM 4 GB atau kurang':k==='on'?'Model lebih sederhana, tanpa bayangan, tekstur setengah ukuran: untuk HP RAM 2–4 GB':'Kualitas penuh'}">${l}</button>`).join('')}</div><p class="lnote">${LIGHT.on?'Sedang nyala':'Sedang mati'}${navigator.deviceMemory?` · RAM perangkat ±${navigator.deviceMemory} GB`:''}</p><h4>Pendar lampu malam</h4><div class="seg seg3">${[['auto','Otomatis'],['on','Nyala'],['off','Mati']].map(([k,l])=>`<button data-bloom="${k}" aria-pressed="${BLOOM.pref===k}" title="${k==='auto'?'Nyala di laptop & desktop, mati di HP supaya ringan':k==='on'?'Lampu jalan, dock, dan kendaraan berpendar saat malam':'Tanpa efek pendar'}">${l}</button>`).join('')}</div><p class="lnote">${bloomWant()?'Sedang nyala, terlihat saat malam':'Sedang mati'}</p><div class="clk"><span>${phaseOf(c.hour)} · ${c.mode==='live'?'mengikuti jam WIB':'simulasi'}</span><b>${hhmm(c.hour)}</b></div>
    <button class="cleanrow seedrow" data-photo="1"><span><b>Mode foto</b><small>Sembunyikan panel, atur kamera, lalu simpan gambar PNG (P)</small></span></button>
    <button class="cleanrow seedrow" data-tour="1"><span><b>Tur perkenalan</b><small>Kenali bagian-bagian layar dalam 1 menit</small></span></button>
    <button class="cleanrow seedrow keysrow" data-keys="1"><span><b>Pintasan keyboard</b><small>Kendalikan peta tanpa mouse (?)</small></span></button>
    <button class="cleanrow seedrow" data-copyseed="1"><span><b>Seed simulasi ${SEED}</b><small>${SEEDED?'Dipakai dari tautan':'Acak'} · salin tautan untuk mengulang kondisi awal</small></span></button>
    <h4>Waktu</h4><div class="seg">${Object.entries(TIME_MODES).map(([k,m])=>`<button data-time="${k}" aria-pressed="${c.mode===k}">${k==='live'?'● ':''}${m.label.replace(' (WIB)','')}</button>`).join('')}</div>
    <h4>Cuaca</h4><div class="wxg">${WX_ORDER.map(k=>`<button data-wx="${k}" aria-pressed="${w.condition===k}"><b>${WEATHER[k].icon}</b>${WEATHER[k].label}</button>`).join('')}</div>
    <div class="imp"><p><b>Dampak operasi:</b> ${esc(w.impact)} · ${esc(trafficInfo().note)}${WX.flash?' · lampu lalu lintas berkedip kuning':''}${WX.night?' · shift malam':''}</p>
      <ul><li>Kecepatan truk<b${neg(WX.speed)}>${pct(WX.speed)}</b></li><li>Forklift<b${neg(WX.fork)}>${pct(WX.fork)}</b></li>
      <li>Kedatangan truk<b${neg(WX.arrive)}>${pct(WX.arrive)}</b></li><li>Jarak pandang<b${w.visibilityM<2000?' class="neg"':''}>${w.visibilityM>=1000?(w.visibilityM/1000).toLocaleString('id-ID')+' km':w.visibilityM+' m'}</b></li>
      <li>Lalu lintas<b${WX.density>=0.95?' class="neg"':''}>${trafficInfo().label.split(' · ')[0]}</b></li><li>Angin<b>${w.windKmh} km/j</b></li>
      <li style="grid-column:1/-1">Tepat waktu<b${(w.ontime+trafficOntime())<0?' class="neg"':''}>${(()=>{const v=Math.round((w.ontime+trafficOntime())*10)/10; return (v>0?'+':v<0?'−':'±')+Math.abs(v).toLocaleString('id-ID');})()}%</b></li></ul></div>`;
}
const cleanPrev={time:null,wx:null};
/* ukuran tampilan UI: Ringkas / Otomatis / Besar (disimpan di browser) */
let UISCALE='auto'; try{ UISCALE=localStorage.getItem('lumbung.uiScale')||'auto'; }catch(_){}
function setUiScale(k){ UISCALE=k; document.body.classList.toggle('ui-s',k==='s'); document.body.classList.toggle('ui-l',k==='l'); try{ localStorage.setItem('lumbung.uiScale',k); }catch(_){} }
setUiScale(UISCALE);
function setClean(on,init){
  if(on===CLEAN&&!init) return;
  if(on){ cleanPrev.time=Store.clock.mode; cleanPrev.wx=Store.weather.condition; setTimeMode('siang'); setWeather('clear',true); }
  else if(!init&&cleanPrev.time){ setTimeMode(cleanPrev.time); setWeather(cleanPrev.wx,true); }
  applyClean(on); $('#cleanBtn').setAttribute('aria-pressed',on);
  if(!init) try{ localStorage.setItem('lumbung.bersih',on?'1':'0'); }catch(_){}   /* v74: hanya pilihan pengguna yang disimpan */
  refreshUI(true);
}
$('#cleanBtn').onclick=e=>{ e.stopPropagation(); setClean(!CLEAN); };
function toggleEnv(e){ e&&e.stopPropagation(); const m=$('#envMenu'); m.hidden=!m.hidden; $('#wxBtn').setAttribute('aria-expanded',!m.hidden); if(!m.hidden) renderEnvMenu(); }
$('#moreBtn').onclick=e=>{ e.stopPropagation(); const o=$('.mapctl').classList.toggle('open'); $('#moreBtn').setAttribute('aria-expanded',o); uiBoxT=0; };
$('#wxBtn').onclick=toggleEnv; $('#stormBtn').onclick=toggleEnv;
$('#envMenu').addEventListener('click',e=>{ e.stopPropagation(); const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.clean){ setClean(!CLEAN); renderEnvMenu(); return; }
  if(b.dataset.uiscale){ setUiScale(b.dataset.uiscale); renderEnvMenu(); return; }
  if(b.dataset.photo){ $('#envMenu').hidden=true; startPhoto(); return; }
  if(b.dataset.themepick){ applyTheme(b.dataset.themepick); renderEnvMenu(); return; }
  if(b.dataset.lang){ if(b.dataset.lang!==LANG) setLang(b.dataset.lang); return; }
  if(b.dataset.bloom){ const k=b.dataset.bloom; BLOOM.pref=k; BLOOM.perfOff=false; try{ if(k==='auto') localStorage.removeItem('lumbung.bloom'); else localStorage.setItem('lumbung.bloom',k==='on'?'1':'0'); }catch(_){} renderEnvMenu(); return; }
  if(b.dataset.light){ const k=b.dataset.light; if(k===LIGHT.pref) return; try{ if(k==='auto') localStorage.removeItem('lumbung.light'); else localStorage.setItem('lumbung.light',k==='on'?'1':'0'); }catch(_){} showToast('Memuat ulang peta '+(k==='on'?'dengan Mode Ringan':k==='off'?'dengan kualitas penuh':'dengan pengaturan otomatis')+'…','#2E5BFF'); const u=new URL(location.href); u.searchParams.delete('ringan'); setTimeout(()=>location.replace(u.toString()),450); return; }   /* v58 */
  if(b.dataset.look){ const want=b.dataset.look==='real'; if(want===LOOK.real) return; try{ localStorage.setItem('lumbung.look',b.dataset.look); }catch(_){} showToast('Memuat ulang peta dengan gaya '+(want?'realistis':'klasik')+'…','#2E5BFF'); const u=new URL(location.href); u.searchParams.delete('look'); setTimeout(()=>location.replace(u.toString()),450); return; }
  if(b.dataset.tour){ $('#envMenu').hidden=true; startTour(); return; }
  if(b.dataset.keys){ $('#envMenu').hidden=true; openKeys(); return; }
  if(b.dataset.copyseed){ const u=new URL(location.href); u.searchParams.set('seed',String(SEED)); const done=()=>showToast(`Tautan seed ${SEED} disalin`,'#16A34A');
    try{ navigator.clipboard.writeText(u.toString()).then(done,()=>showToast(u.toString(),'#2E5BFF')); }catch(_){ showToast(u.toString(),'#2E5BFF'); } return; }
  if(b.dataset.time) setTimeMode(b.dataset.time); if(b.dataset.wx) setWeather(b.dataset.wx); renderEnvMenu(); refreshUI(true); });
document.addEventListener('click',e=>{ if(!e.target.closest('#envMenu,#wxBtn,#stormBtn')){ $('#envMenu').hidden=true; $('#wxBtn').setAttribute('aria-expanded','false'); } });
/* ---------- tampilan Tabel: antarmuka lain untuk data yang sama ---------- */
const TABLES={
  trucks:{label:'Truk',cols:['ID','Site','Armada','Status','Mode','Dock','Pengiriman','Palet','Kecepatan'],row:t=>[t.id,t.siteId,tClass(t).short,truckStatus(t)[0],t.mode==='load'?'Muat':'Bongkar',t.bay?t.bay.label:'—',t.shipmentId||'—',t.total?`${t.done}/${t.total}`:'—',`${Math.round(t.v*5)} km/j`]},
  docks:{label:'Dock',cols:['ID','Site','Bay','Status','Truk','Pintu','Truk hari ini','Okupansi 60 mnt','Rata-rata di dock'],row:d=>{ const st=Store.get('sites',d.siteId), ds=st&&dockSummary(st), x=ds&&ds.bays.find(b=>b.dockId===d.id); return [d.id,d.siteId,d.label,dockStatus(d)[0],d.truckId||'—',d.doorState==='open'?'Terbuka':'Tertutup',d.today,x?fpct(x.occupancyPct):'—',x&&x.avgDwellMin!=null?n1(x.avgDwellMin)+' mnt':'—']; }},
  forklifts:{label:'Forklift',cols:['ID','Site','Status','Tugas','Baterai','Membawa','Pindah'],row:f=>[f.id,f.siteId,forkStatus(f)[0],f.task,Math.round(f.battery)+'%',f.carryingPalletId||'—',f.moves]},
  racks:{label:'Rak',cols:['Lokasi','Site','Jenis','Level','Palet','Barang','Qty','Status'],row:r=>{ const P=r.data; return [r.code,r.siteId,r.level?'Cadangan':'Lokasi picking',r.level+1,P?P.id:'—',P?P.item:'—',P?P.qty:'—',r.reserved?'Dilayani forklift dalam':P?'Terisi':'Kosong']; }},
  pallets:{label:'Stok (palet)',cols:['ID','Site','Barang','Qty','Berat','Lot','Lokasi'],row:p=>[p.id,p.siteId,p.item,p.qty,p.kg+' kg',p.lot,palletWhere(p)]},
  shipments:{label:'Pengiriman',cols:['ID','Site','Arah','Pelanggan','Asal','Tujuan','Status','Palet'],row:s=>[s.id,s.siteId,s.direction==='outbound'?'Keluar':'Masuk',s.customer,s.origin,s.destination,s.status,s.total]},
  sites:{label:'Site',cols:['ID','Nama','Tipe','Stok','Kapasitas','Dock sibuk','Tepat waktu (perkiraan)'],row:s=>{const n=siteNumbers(s);return [s.id,s.name,s.type,fmt(n.stock),fmt(s.capacity),`${n.busy}/${s.bays.length}`,ontimeNow(s)+'%'];}}
};
function renderTable(){
  if(!tableOpen) return;
  const T=TABLES[tableTab], q=($('#tvq').value||'').toLowerCase();
  let rows=Store.all(tableTab); if(tableTab==='trucks') rows=rows.filter(t=>t.state!=='away'); if(tableTab==='shipments') rows=rows.slice(-80).reverse();
  const data=rows.map(r=>({id:r.id,cells:T.row(r)})).filter(r=>!q||r.cells.join(' ').toLowerCase().includes(q));
  $('#tvTabs').innerHTML=Object.entries(TABLES).map(([k,v])=>`<button role="tab" aria-selected="${k===tableTab}" data-tt="${k}">${v.label} <span>${Store.tables[k].size}</span></button>`).join('');
  $('#tvBody').innerHTML=`<table><thead><tr>${T.cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${data.map(r=>`<tr data-id="${esc(r.id)}">${r.cells.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  $('#tvCount').textContent=`${data.length} baris · Store.${tableTab}`;
}
$('#viewToggle').onclick=()=>{ tableOpen=!tableOpen; document.body.classList.toggle('table-open',tableOpen); $('#viewToggle').setAttribute('aria-pressed',tableOpen); $('#viewToggle span').textContent=tableOpen?'3D':'Tabel'; renderTable(); };
$('#tvTabs').addEventListener('click',e=>{const b=e.target.closest('[data-tt]'); if(b){ tableTab=b.dataset.tt; renderTable(); }});
$('#tvq').addEventListener('input',renderTable);
$('#tvBody').addEventListener('click',e=>{const r=e.target.closest('[data-id]'); if(!r) return; const rec=Store.find(r.dataset.id); if(!rec) return; tableOpen=false; document.body.classList.remove('table-open'); $('#viewToggle span').textContent='Tabel'; select(rec,true);});

/* ---------- seleksi, kamera, menu ---------- */
const HOME_ZOOM=()=>isMobile()?(CLEAN?0.82:0.58):CLEAN?1.5:0.96;   /* v74: saat kota tampil, jalan di depan gudang ikut terlihat */ /* tampilan awal lebih dekat: truk & forklift tampil besar */
function flyTo(p,zoom,dur=0.9){ cam.flight={from:cam.target.clone(),to:p.clone(),z0:cam.zoom,z1:zoom??cam.zoomGoal,t:0,dur:reduceMotion?0.001:dur,dip:p.distanceTo(cam.target)>40}; follow=false; }
function select(e,fly){
  if(e&&e.kind==='slot') e=e.palletId?Store.get('pallets',e.palletId):null;
  if(e&&e.kind==='rack'&&e.palletId) e=Store.get('pallets',e.palletId)||e;
  const sid=e&&(e.kind==='site'?e.id:e.siteId);
  if(sid){ const i=SITES().findIndex(s=>s.id===sid); if(i>=0) active=i; }
  sel=(e&&e.kind!=='site')?e:null;
  if(sel&&FOLD.detail) setFold('detail',false,true);   /* objek dipilih = panelnya dibuka */
  document.body.classList.toggle('has-sel',!!sel);
  document.body.classList.toggle('site-sheet',!!(e&&e.kind==='site'));   /* ponsel: ketuk gedung = buka ringkasan gudang + Kinerja khas */
  applySelVis(sel);
  follow=!!(sel&&fly&&((sel.kind==='truck'&&sel.state!=='parked')||sel.kind==='forklift'||sel.kind==='person'));
  if(fly&&e&&e.kind!=='shipment'&&!(e.kind==='truck'&&e.state==='away')) flyTo(e.kind==='site'?siteHome(e.idx):worldPos(e),Math.max(cam.zoomGoal,e.kind==='site'?1.12:e.kind==='store'?1.25:e.kind==='factory'?1.05:1.45));
  refreshUI(true);
}
function switchSite(i){ if(INV.site){ enterInside(SITES()[i]); return; } active=i; sel=null; clearSelVis(); document.body.classList.remove('has-sel','site-sheet'); flyTo(siteHome(i),HOME_ZOOM(),1.7); refreshUI(true); }
function home(){ if(INV.site){ exitInside(); return; } cam.thetaGoal=Math.round((cam.thetaGoal+Math.PI/4)/(Math.PI*2))*Math.PI*2-Math.PI/4; flyTo(siteHome(active),HOME_ZOOM()); }
const ptrs=new Map(); let drag=null, pinch=null;
canvas.addEventListener('pointerdown',e=>{ canvas.classList.add('grabbing'); canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); closeMenus();
  if(ptrs.size===1) drag={sx:e.clientX,sy:e.clientY,moved:0,start:groundAt(e.clientX,e.clientY)};
  else if(ptrs.size===2){ drag=null; const [a,b]=[...ptrs.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:cam.zoomGoal}; } });
canvas.addEventListener('pointermove',e=>{
  if(ptrs.has(e.pointerId)) ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&ptrs.size===2){ const [a,b]=[...ptrs.values()]; zoomTo(pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d); if(!cam.flight) cam.zoom=cam.zoomGoal; return; }
  if(drag){ drag.moved=Math.max(drag.moved,Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy));
    if(drag.moved>4&&drag.start){ cam.flight=null; follow=false; canvas.classList.add('dragging'); const p=groundAt(e.clientX,e.clientY); if(p){ cam.target.add(drag.start.clone().sub(p)); applyCam(); } } return; }
  /* temuan #10: kursor & tooltip diatur di satu listener (di bawah), jadi raycast hover cukup sekali */ });
function endPtr(e){ if(drag&&drag.moved<=4&&ptrs.size===1){ const r=recordAt(e.clientX,e.clientY); select(r,!!r); }
  ptrs.delete(e.pointerId); if(ptrs.size<2) pinch=null; drag=null; canvas.classList.remove('dragging'); }
canvas.addEventListener('pointerup',endPtr);
canvas.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);drag=null;pinch=null;canvas.classList.remove('dragging');});
canvas.addEventListener('wheel',e=>{e.preventDefault();zoomTo(cam.zoomGoal*Math.exp(-e.deltaY*0.0015));},{passive:false});
$('#zIn').onclick=()=>zoomTo(cam.zoomGoal*1.3);
$('#zOut').onclick=()=>zoomTo(cam.zoomGoal/1.3);
$('#rL').onclick=()=>cam.thetaGoal-=Math.PI/2;
$('#rR').onclick=()=>cam.thetaGoal+=Math.PI/2;
$('#home').onclick=()=>{select(null);home();};
function closeMenus(){ closeSearch(); $('#siteMenu').hidden=true; $('#siteBtn').setAttribute('aria-expanded','false'); $('#results').hidden=true; $('#notif').hidden=true; $('#bell').setAttribute('aria-expanded','false'); }
$('#siteBtn').onclick=e=>{ e.stopPropagation(); const m=$('#siteMenu'), open=m.hidden; closeMenus(); if(!open) return;
  const r=$('#siteBtn').getBoundingClientRect(); m.style.left=Math.min(r.left,innerWidth-300)+'px';
  m.innerHTML=SITES().map((s,i)=>{const n=siteNumbers(s); return `<button data-site="${i}" aria-current="${i===active}"><span class="sid">${esc(s.id)}</span><span class="sname"><b>${esc(s.name)}</b><small>${esc(s.type)} · ${Math.round(n.stock/s.capacity*100)}% penuh · ${n.docked}/${s.bays.length} di dock</small></span></button>`;}).join('');
  m.hidden=false; $('#siteBtn').setAttribute('aria-expanded','true'); };
$('#siteMenu').onclick=e=>{const b=e.target.closest('[data-site]'); if(!b) return; closeMenus(); switchSite(+b.dataset.site);};
$('#siteNext').onclick=e=>{ e.stopPropagation(); closeMenus(); switchSite((active+1)%SITES().length); };
let notifTab='alerts';
const SEVI={crit:'⛔',warn:'⚠️',info:'ℹ️'};
function renderNotif(){ const n=$('#notif'), open=openAlerts(), handling=[...ALERTS.values()].filter(a=>a.state==='done'), ev=Store.events;
  const card=a=>`<div class="al ${a.sev}"><div class="alh"><span class="ali">${SEVI[a.sev]}</span><div><b>${esc(a.title)}</b><small>${esc(a.detail)} · sejak ${hm(a.t)}</small></div></div>
    <div class="ala">${a.actions.map(x=>`<button class="ab${x.primary?' pri':''}" data-alert="${esc(a.id)}" data-act="${esc(x.id)}">${esc(x.label)}</button>`).join('')}<button class="ab ghost" data-alert="${esc(a.id)}" data-act="ack" title="Tandai sudah ditangani">✓</button></div></div>`;
  const tabs=`<div class="ntabs"><button data-tab="alerts" class="${notifTab==='alerts'?'on':''}">Peringatan${open.length?` <em>${open.length}</em>`:''}</button><button data-tab="events" class="${notifTab==='events'?'on':''}">Aktivitas</button></div>`;
  let body='';
  if(notifTab==='alerts'){
    body=open.length?open.map(card).join(''):'<div class="empty ok">✓ Semua aman, tidak ada peringatan aktif.</div>';
    if(handling.length) body+=`<h5>Sedang ditindaklanjuti</h5>`+handling.map(a=>`<div class="alx"><span>${SEVI[a.sev]}</span><div><b>${esc(a.title)}</b><small>${esc(a.doneLabel||'Ditindaklanjuti')}</small></div></div>`).join('');
    if(ALERT_LOG.length) body+=`<h5>Riwayat</h5>`+ALERT_LOG.slice(0,6).map(a=>`<div class="alx done"><span>✓</span><div><b>${esc(a.title)}</b><small>${esc(a.how==='auto'?'Selesai otomatis':'Selesai · '+(a.doneLabel||'ditangani'))} · ${hm(a.t)}</small></div></div>`).join('');
  } else body=ev.length?ev.slice(0,14).map((v,i)=>`<button data-ev="${i}"><i class="ni" style="background:${cssColor(v.color)}"></i><span><b>${esc(v.text)}</b><small>${esc(v.siteId)} · ${hm(v.t)}</small></span></button>`).join(''):'<div class="empty">Belum ada aktivitas.</div>';
  /* temuan #6: DOM hanya diganti bila isinya berubah dan tidak saat tombol sedang ditekan, supaya klik tidak hilang di antara pointerdown dan click */
  const html=tabs+body; if(html===notifHtml&&n.firstChild) return; if(notifPress&&n.firstChild){ notifDirty=true; return; }
  const st=n.scrollTop; n.innerHTML=html; notifHtml=html; notifDirty=false; n.scrollTop=st; }
let notifHtml='', notifPress=false, notifDirty=false;
$('#notif').addEventListener('pointerdown',()=>{ notifPress=true; });
addEventListener('pointerup',()=>{ if(!notifPress) return; notifPress=false; if(notifDirty) setTimeout(()=>{ if(!$('#notif').hidden) renderNotif(); },0); },true);
addEventListener('pointercancel',()=>{ notifPress=false; },true);
$('#bell').onclick=e=>{ e.stopPropagation(); const n=$('#notif'), open=n.hidden; closeMenus(); if(!open) return; Store.unread=0;
  notifTab=openAlerts().length?'alerts':notifTab; renderNotif();
  n.hidden=false; $('#bell').setAttribute('aria-expanded','true'); renderKPIs(); };
$('#notif').onclick=e=>{ e.stopPropagation(); const tb=e.target.closest('[data-tab]'); if(tb){ notifTab=tb.dataset.tab; renderNotif(); return; }
  const ab=e.target.closest('[data-alert]'); if(ab){ const r=runAlert(ab.dataset.alert,ab.dataset.act); if(r.focus){ const ent=Store.find(r.focus); closeMenus(); if(ent){ if(ent.kind==='site') switchSite(ent.idx); else select(ent,true); } return; } if(r.msg) showToast(r.msg,'#16A34A'); renderNotif(); renderKPIs(); return; }
  const b=e.target.closest('[data-ev]'); if(!b) return; const v=Store.events[+b.dataset.ev]; closeMenus(); const r=v.ref&&Store.find(v.ref); if(r) select(r,true); else switchSite(v.siteIdx);};
document.addEventListener('click',e=>{ if(!e.target.closest('.search,#siteBtn,#siteMenu,#siteNext,#bell,#notif')) closeMenus(); });
const q=$('#q'), res=$('#results'); let hits=[], hi=0;
function searchIndex(){
  const items=[];
  SITES().forEach((s,i)=>{ items.push({label:s.name,sub:`${s.type} · ${s.id}`,icon:IC.depot,go:()=>switchSite(i)}); });
  for(const st of Store.all('stores')) items.push({label:st.name,sub:`${st.type} · tujuan pengiriman · ${st.id}`,icon:IC.depot,go:()=>select(st,true)});
  for(const f of Store.all('factories')) items.push({label:f.name,sub:`${f.type} · asal truk bongkar · ${f.id}`,icon:IC.depot,go:()=>select(f,true)});
  for(const t of Store.tables.trucks.values()) items.push({label:t.id,sub:`Truk · ${tClass(t).short} · ${t.carrier.name} · ${truckStatus(t)[0]} · ${t.siteId}`,icon:IC.truck,go:()=>select(t,true)});
  for(const f of Store.tables.forklifts.values()) items.push({label:f.short+' · '+f.siteId,sub:`Forklift · ${f.task}`,icon:IC.fork,go:()=>select(f,true)});
  for(const d of Store.tables.docks.values()) items.push({label:d.label+' · '+d.siteId,sub:`Dock bay · ${dockStatus(d)[0]}`,icon:IC.bay,go:()=>select(d,true)});
  for(const p of Store.tables.pallets.values()) items.push({label:p.id,sub:`Palet · ${p.item} · ${palletWhere(p)}`,icon:IC.box,go:()=>select(p,true)});
  for(const r of Store.tables.racks.values()) items.push({label:r.code+' · '+r.siteId,sub:`Lokasi rak · ${r.level?'cadangan':'picking'} · ${r.data?r.data.item:'kosong'}`,icon:IC.box,go:()=>select(r,true)});
  for(const m of Store.tables.machines.values()) items.push({label:m.code+' · '+m.siteId,sub:`Mesin · ${m.name}${m.type==='sorter'?` · ${sortRate(Store.get('sites',m.siteId)).toLocaleString('id-ID')} paket/jam`:` · ${m.busy?'memutar':'siaga'}`}`,icon:IC.box,go:()=>select(m,true)});
  for(const s of Store.tables.shipments.values()) items.push({label:s.id,sub:`Pengiriman · ${s.origin} → ${s.destination}`,icon:IC.doc.replace(/14/g,'22'),go:()=>select(s,true)});
  for(const p of Store.tables.people.values()) if(p.siteId) items.push({label:p.name,sub:`Pekerja · ${p.role} · ${p.siteId}`,icon:IC.person,go:()=>select(p,true)});
  for(const p of Store.tables.people.values()) if(p.kp) items.push({label:p.name,sub:`Warga kampung · ${p.role}`,icon:IC.person,go:()=>select(p,true)});
  items.push({label:'SPBU',sub:'Kampung · bensin & solar 24 jam',icon:IC.depot,go:()=>flyTo(new THREE.Vector3(KAMPUNG.cx-23,0,KAMPUNG.cz-12),1.3)},{label:'Masjid Al-Hikmah',sub:'Kampung · masjid',icon:IC.depot,go:()=>flyTo(new THREE.Vector3(KAMPUNG.cx+24,0,KAMPUNG.cz-8),1.3)},{label:'Deretan warung',sub:'Kampung · warung makan, kopi, bakso, sembako',icon:IC.depot,go:()=>flyTo(new THREE.Vector3(KAMPUNG.cx-10,0,KAMPUNG.cz+27),1.4)});
  return EN?items.map(it=>({...it,label:T(it.label),sub:T(it.sub)})):items;   /* v46: mode EN mencari & menyorot teks Inggris */
}
/* v32.1 · pencarian ramah ponsel: layar penuh di ≤820 px, saran cepat saat kolom kosong, teks yang cocok disorot */
const phoneUI=()=>matchMedia('(max-width:820px)').matches;
const Q_SUGGEST=['Area tunggu','Check-in gerbang','Memuat','Membongkar','Forklift','Toko','Petugas gerbang'];
function hl(text,v){ const t=String(text), i=v?t.toLowerCase().indexOf(v):-1; return i<0?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+v.length))+'</mark>'+esc(t.slice(i+v.length)); }
const rowHTML=(h,i,v)=>`<button data-i="${i}" class="${i===hi?'on':''}"><span class="dic" style="width:30px;height:30px;border-radius:8px">${h.icon}</span><span class="rtx"><b>${hl(h.label,v)}</b><small>${hl(h.sub,v)}</small></span>${phoneUI()?`<span class="rgo">${IC.chev}</span>`:''}</button>`;
function renderResults(){ const v=q.value.trim().toLowerCase(); $('#qClear').hidden=!q.value;
  if(!v){ if(document.activeElement!==q&&!document.body.classList.contains('search-open')){ res.hidden=true; return; }
    hits=SITES().map((s,i)=>({label:T(s.name),sub:T(`${s.type} · ${s.id}`),icon:IC.depot,go:()=>switchSite(i)})); hi=-1;
    const idx=searchIndex().map(it=>(it.label+' '+it.sub).toLowerCase()), cnt=x=>{ const k=x.toLowerCase(); let n=0; for(const t of idx) if(t.includes(k)) n++; return n; };
    res.innerHTML=`<div class="rh">${T('Pencarian cepat')}</div><div class="chips2">${Q_SUGGEST.map(T).map(x=>{ const n=cnt(x); return `<button data-sug="${esc(x)}" class="${n?'':'nil'}">${esc(x)}<i>${n}</i></button>`; }).join('')}</div><div class="rh">${T('Gudang')}</div>`+hits.map((h,i)=>rowHTML(h,i,'')).join('');
    res.hidden=false; return; }
  const all=searchIndex().filter(it=>(it.label+' '+it.sub).toLowerCase().includes(v)), lim=phoneUI()?12:8; hits=all.slice(0,lim); hi=0;
  res.innerHTML=hits.length?`<div class="rh">${T('Hasil')}<span>${T(all.length>lim?`${lim} dari ${all.length} · ketik lebih spesifik`:`${all.length} ditemukan`)}</span></div>`+hits.map((h,i)=>rowHTML(h,i,v)).join('')
    :`<div class="empty">${esc(T('Tidak ada yang cocok dengan “{q}”. Coba ID truk (mis. TRK-3104), forklift, bay, palet, nomor pengiriman, atau status seperti “area tunggu”.')).replace('{q}',esc(q.value))}</div>`;
  res.hidden=false; }
const Q_PH=q.placeholder;
function openSearch(){ if(document.body.classList.contains('search-open')) return; q.placeholder='Cari truk, palet, gudang, status…'; document.body.classList.add('search-open'); q.focus({preventScroll:true}); renderResults(); }
function closeSearch(){ if(!document.body.classList.contains('search-open')) return; document.body.classList.remove('search-open'); q.placeholder=Q_PH; q.value=''; $('#qClear').hidden=true; res.hidden=true; q.blur(); }
$('.search').addEventListener('click',e=>{ if(phoneUI()&&!document.body.classList.contains('search-open')&&!e.target.closest('#results')){ e.stopPropagation(); openSearch(); } });
$('#qBack').addEventListener('click',e=>{ e.stopPropagation(); closeSearch(); });
$('#qClear').addEventListener('click',e=>{ e.stopPropagation(); q.value=''; q.focus(); renderResults(); });
q.addEventListener('input',renderResults); q.addEventListener('focus',()=>{ if(phoneUI()) openSearch(); else renderResults(); });
q.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); if(!hits.length) return; hi=(hi+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length; res.querySelectorAll('[data-i]').forEach((b,i)=>b.classList.toggle('on',i===hi)); }
  else if(e.key==='Enter'&&hits[Math.max(0,hi)]){ hits[Math.max(0,hi)].go(); q.value=''; closeMenus(); q.blur(); }
  else if(e.key==='Escape'){ q.value=''; closeMenus(); q.blur(); } });
res.addEventListener('click',e=>{ const sg=e.target.closest('[data-sug]'); if(sg){ e.stopPropagation(); q.value=sg.dataset.sug; renderResults(); if(!phoneUI()) q.focus(); return; }
  const b=e.target.closest('[data-i]'); if(!b) return; hits[+b.dataset.i].go(); q.value=''; closeMenus(); res.hidden=true; });
addEventListener('keydown',e=>{ if(e.key==='/'&&document.activeElement!==q&&document.activeElement!==$('#tvq')){ e.preventDefault(); q.focus(); } else if(e.key==='Escape'&&document.activeElement!==q){ select(null); document.body.classList.remove('ops-open'); } });
const busy={};
['detail','track','ops'].forEach(id=>{const el=document.getElementById(id);
  el.addEventListener('pointerenter',()=>busy[id]=true); el.addEventListener('pointerleave',()=>busy[id]=false);
  el.addEventListener('focusin',()=>busy[id+'f']=true); el.addEventListener('focusout',()=>busy[id+'f']=false);});
/* v72: selama panel digulir (dan 1,2 dtk sesudahnya) isinya tidak diganti, supaya guliran di HP tidak tersendat */
['detail','track','opsList'].forEach(id=>{ const el=document.getElementById(id); if(el) el.addEventListener('scroll',()=>{ busy[(id==='opsList'?'ops':id)+'s']=performance.now(); },{passive:true,capture:true}); });
const paused=id=>busy[id]||busy[id+'f']||performance.now()-(busy[id+'s']??-1e9)<1200;
function refreshUI(force){ renderKPIs(); if(force||!paused('detail')) renderDetail(); if(force||!paused('track')) renderTrack(); if(force||!paused('ops')) renderOps(); if(tableOpen&&!busy.tv) renderTable(); }
$('#tableView').addEventListener('pointerenter',()=>busy.tv=true); $('#tableView').addEventListener('pointerleave',()=>busy.tv=false);

/* ---------- mode sinematik: kamera meluncur ke area paling menarik ---------- */
const cine={on:false,shot:null,last:null};
function cineCandidates(){
  const c=[];
  for(const s of SITES()){
    for(const t of s.trucks){
      if(t.state==='reverse'&&t.bay) c.push({key:t.id,score:9,rec:t,zoom:1.95,phi:0.48,title:`${t.id} mundur ke ${t.bay.label}`,sub:s.name});
      else if(t.state==='docked'&&t.done<t.total&&t.bay) c.push({key:t.id,score:5,rec:t,zoom:1.6,phi:0.6,title:`${t.id} ${t.mode==='load'?'dimuat':'dibongkar'} ${t.done}/${t.total}`,sub:`${s.name} · ${t.bay.label}`});
      else if(t.state==='depart'&&t.presence>0.95) c.push({key:t.id,score:6,rec:t,zoom:1.45,phi:0.46,title:`${t.id} berangkat ke ${t.place}`,sub:'via Tol Jagorawi'});
      else if(t.broken&&t.state==='docked') c.push({key:t.id,score:8,rec:t,zoom:2.3,phi:0.42,title:`${t.id} mogok di ${t.bay?t.bay.label:'dock'}`,sub:`${s.name} · ${t.broken.mech?'mekanik memperbaiki':t.broken.cause.toLowerCase()}`});
      else if(t.state==='gate') c.push({key:t.id,score:7,rec:t,zoom:2.0,phi:0.5,title:`${t.id} check-in di gerbang`,sub:`${s.name} · ${t.gateChecked?'palang dibuka':'petugas mengecek surat jalan'}`});
      else if(t.state==='approach'&&t.presence>0.95) c.push({key:t.id,score:4,rec:t,zoom:1.4,phi:0.5,title:`${t.id} menuju ${s.name}`,sub:`dari ${t.place}`}); }
    for(const t of s.trucks){ if(t.state==='store_docked'||t.state==='store_reverse'){ const st=Store.get('stores',t.dest); if(st) c.push({key:t.id+'s',score:8,rec:t,zoom:1.8,phi:0.5,title:`${t.id} ${t.state==='store_reverse'?'mundur ke dock':t.storePhase==='load'?'memuat retur di':'bongkar di'} ${st.name}`,sub:st.type+' · '+st.address}); }
      else if(t.state==='transfer'&&t.presence>0.9){ const B=Store.get('sites',t.xfer); if(B) c.push({key:t.id+'x',score:6,rec:t,zoom:1.5,phi:0.48,title:`${t.id} antar-gudang ke ${B.name}`,sub:`dari ${s.name} · ${t.cargo.filter(Boolean).length} palet`}); }
      else if(t.state==='to_store'&&t.presence>0.9){ const st=Store.get('stores',t.dest); if(st) c.push({key:t.id+'t',score:5,rec:t,zoom:1.5,phi:0.48,title:`${t.id} mengantar ke ${st.name}`,sub:`dari ${s.name}`}); } }
    for(const f of s.forks) if(f.carryingPalletId) c.push({key:f.id,score:7,rec:f,zoom:2.5,phi:0.55,title:`${f.short} membawa palet`,sub:`${s.name} · ${f.task}`});
    /* v48: isi gudang: forklift dalam bekerja di rak, picker mengambil karton (atap otomatis terbuka karena kamera dekat) */
    if(s.rk){ const rt=s.rk.rt; if(rt.job) c.push({key:'rak'+s.id,score:6+(rt.lift>1.2?3:0),rec:rt,zoom:2.4,phi:0.62,title:`Forklift dalam · ${s.name}`,sub:rt.task});
      const pk=s.rk.pick.find(p=>p.act[0]&&/Ambil karton|Picking|wrapping|Cetak/.test(p.doing)); if(pk) c.push({key:'picking'+s.id,score:5,rec:pk,zoom:2.6,phi:0.6,title:`Picking pesanan · ${s.name}`,sub:pk.doing}); }
    if(s.so){ const O=s.so; if(O.belt.length) c.push({key:'paket'+s.id,score:5+(O.belt.some(q=>q.st==='slide')?2:0),rec:O.m,zoom:2.7,phi:0.58,title:`Sorter paket · ${s.name}`,sub:`${sortRate(s).toLocaleString('id-ID')} paket/jam · ${O.belt.length} paket di konveyor`}); }
    if(s.lk&&s.lk.want.size){ const L=s.lk, p=[...L.want].find(q=>!L.in.has(q))||[...L.want][0]; c.push({key:'loker'+s.id,score:5,rec:p,zoom:2.8,phi:0.6,title:`Ganti seragam di ruang loker · ${s.name}`,sub:`${L.in.size} dari ${L.want.size} pekerja di dalam`}); }   /* v61 */
    if(s.kl){ const K=s.kl, k=K.t&&K.crew.find(p=>p.kl.carry)||K.t&&K.crew.find(p=>p.kl.at==='in'); if(k) c.push({key:'kuli'+s.id,score:7,rec:k,zoom:3.0,phi:0.55,title:`Kuli bongkar karung · ${s.name}`,sub:`${K.t.id} · ${K.n}/${KULI_N} karung di palet`}); }   /* v60 */
    if(s.machines){ const w=s.machines.find(m=>m.type==='wrapper'&&m.busy); if(w) c.push({key:'wrap'+s.id,score:4,rec:w,zoom:3.0,phi:0.58,title:`Mesin wrapping · ${s.name}`,sub:w.name}); }
    if(s.xd){ const j=s.xd.jacks.find(f=>f.job&&f.carryingPalletId); if(j) c.push({key:'sortir'+s.id,score:5,rec:j,zoom:2.5,phi:0.6,title:`Sortir cross-dock · ${s.name}`,sub:j.task}); }
    if(s.gtp){ const st=s.gtp.st.find(x=>x.cur); if(st&&st.op) c.push({key:'robot'+s.id,score:6,rec:st.op,zoom:2.4,phi:0.6,title:`${st.label} · ${s.name}`,sub:st.cur.task});
      const b=s.gtp.bots.find(f=>f.job&&f.v>0.3); if(b) c.push({key:'grid'+s.id,score:4,rec:b,zoom:2.2,phi:0.62,title:`Robot pengangkat rak · ${s.name}`,sub:b.task}); }
    { const li=lunchInfo(s), ea=li&&s.people.filter(p=>p.lunch&&p.lunch.phase==='eat'); if(ea&&ea.length) c.push({key:'kantin'+s.id,score:4+ea.length,rec:ea[0],zoom:3.0,phi:0.5,title:`Kantin ${s.name}`,sub:`${ea.length} pekerja ${li.ln.L.meal.toLowerCase()} · ${li.fk?'forklift bergiliran istirahat':'operasi tetap jalan'}`}); }
    /* v41: motor staf datang/pulang dan ojol di kantin (objek tampilan, posisi dibaca langsung dari keadaan animasinya) */
    { const mi=staffMotoInfo(s); if(mi){ const mv=mi.S.bikes.find(b=>b.an&&b.an.k==='ride'), O=mi.S.ob;
      if(mv) c.push({key:'motor'+s.id,score:5,rec:{siteId:s.id,get pos(){ return {x:mv.x,z:mv.z}; }},zoom:2.4,phi:0.5,title:mv.st==='arrive'?'Pekerja shift datang':'Pekerja shift pulang',sub:`${s.name} · lewat pintu belakang staf`});
      if(mi.ojol) c.push({key:'ojol'+s.id,score:6,rec:{siteId:s.id,get pos(){ return {x:O.x,z:O.z}; }},zoom:2.6,phi:0.5,title:'Ojol antar makanan',sub:`ke kantin ${s.name}`}); } }
    const sup=s.people.find(p=>p.role==='Pengawas dock'); if(sup&&sup.pose) c.push({key:sup.id,score:3,rec:sup,zoom:3.1,phi:0.42,title:`${sup.name}`,sub:`${sup.doing} · ${s.name}`});
    c.push({key:s.id,score:2,rec:s,zoom:0.95,phi:0.72,title:s.name,sub:`${s.type} · ${siteNumbers(s).docked} truk di dock`});
  }
  c.push(...lifeShots(),...desaShots());   /* v77 */
  /* v52: kampung: SPBU, warung, sholat berjamaah */
  { const K=KAMPUNG, S=sholatNow(), kp=Store.all('people').filter(p=>p.kp);
    if(S&&kp.some(p=>/^Sholat/.test(p.doing))) c.push({key:'masjid',score:6,pos:new THREE.Vector3(K.cx+24,0,K.cz+6),zoom:1.9,phi:0.55,title:`Sholat ${S.n} berjamaah`,sub:'Masjid Al-Hikmah · warga, pedagang, dan petugas SPBU'});
    const sp=kp.find(p=>p.role==='Petugas SPBU'&&p.pose==='push'); if(sp) c.push({key:'spbu',score:3.5,rec:sp,zoom:2.4,phi:0.5,title:sp.doing,sub:`${sp.name} · petugas SPBU`});
    { const vc=[...SPBU.cars].find(v=>v.sp.ph==='fuel')||[...SPBU.cars][0]; if(vc) c.push({key:'isibbm',score:4,rec:{get pos(){ return {x:vc.x,z:vc.z}; }},zoom:2.6,phi:0.55,title:vc.sp.ph==='fuel'?'Mengisi BBM di SPBU':vc.sp.ph==='in'?'Mampir ke SPBU':'Keluar dari SPBU',sub:`${SPBU.cars.size} kendaraan di SPBU · ${SPBU.served} sudah mengisi`}); }   /* v62 */
    const bu=kp.filter(p=>p.role==='Pembeli'&&p.pose==='sitchat'); if(bu.length>=2) c.push({key:'warung',score:3.5,pos:new THREE.Vector3(K.cx-24,0,K.cz+32),zoom:2.2,phi:0.5,title:'Warung siang ramai',sub:`${bu.length} pembeli · makan, ngopi, mengobrol`}); }
  /* v51: pabrik pemasok: truk dimuat di dock pabrik atau keluar ke lajur tol */
  for(const F of Store.all('factories')){ const out=F.leaving&&Store.get('trucks',F.leaving), here=F.docks.map(d=>d.truckId&&Store.get('trucks',d.truckId)).filter(t=>t&&t.state==='factory'), key=F.id==='PBK-01'?'':'-'+F.id.slice(-2);
    if(out&&out.fromFac&&out.state==='approach'&&out.s<90) c.push({key:'pabrik-out'+key,score:6,rec:out,zoom:1.6,phi:0.55,title:`${out.id} keluar dari ${F.name}`,sub:`${tClass(out).label} · ${out.total} palet ke ${out.site.name}`});
    else if(here.length) c.push({key:'pabrik'+key,score:4,rec:F,zoom:1.25,phi:0.6,title:`Truk dimuat di ${F.name}`,sub:`${here.length} dari ${F.docks.length} dock terisi · tujuan ${[...new Set(here.map(t=>t.site.name))].join(', ')}`}); }
  /* v70: truk masuk kawasan: pemeriksaan di pos jaga & mundur ke dock pabrik */
  for(const t of Store.tables.trucks.values()){ if(t.state!=='factory'||!t.facId) continue; const F=factoryOf(t.facId); if(!F) continue;
    if(t.fp==='rev'||t.fp==='prep') c.push({key:'pabrik-in-'+F.id.slice(-2),score:6,rec:t,zoom:2.0,phi:0.55,title:`${t.id} mundur ke dock ${F.name}`,sub:`kosong · ${tClass(t).label} · dock ${t.fac} · ambil ${t.total} palet`});
    else if(t.kwWait) c.push({key:'poskawasan',score:3.5,rec:t,zoom:2.0,phi:0.55,title:`${t.id} diperiksa di pos jaga kawasan`,sub:`${KAWASAN.name} · menuju ${F.name}`}); }
  /* v68: asap corong pabrik semen */
  /* v69: forklift pabrik memuat truk & truk di jembatan timbang */
  for(const F of Store.all('factories')){ const f=F.pr&&F.pr.forks.find(o=>o.ph==='out'||o.ph==='drop'); if(f) c.push({key:'muat'+F.id,score:5,rec:{kind:'wpos',get pos(){ return {x:f.x,z:f.z+2}; }},zoom:2.4,phi:0.5,title:`Forklift memuat truk di ${F.name}`,sub:`${f.tid||''} · palet ke-${(Store.get('trucks',f.tid)||{}).facN+1||1}`}); }
  { const t=Store.all('trucks').find(o=>o.fromFac&&o.state==='approach'&&!o.wbDone&&o.wbS!=null&&o.wbS-o.s<20); if(t) c.push({key:'timbang',score:5,rec:{kind:'wpos',pos:{x:WB.x,z:WB.z+3}},zoom:2.0,phi:0.52,title:`${t.id} ditimbang keluar`,sub:`Pos Timbang ${KAWASAN.name}`}); }
  { const F=Store.get('factories','PBK-02'); if(F) c.push({key:'asap',score:1.2,rec:F,zoom:0.95,phi:0.5,title:`Corong asap ${F.name}`,sub:`${KAWASAN.name} · ${F.type}`}); }
  /* v36: KRL di Stasiun Cibinong (shot tetap di peron, kereta yang bergerak) */
  for(const tr of RAIL.trains||[]){ const st=tr.st; if(!st||!['melambat','berhenti','berangkat'].includes(st.ph)) continue;
    c.push({key:'krl',score:5,pos:new THREE.Vector3(RAIL.stX+tr.dir*14,0,RAIL.z),zoom:1.05,phi:0.42,title:krlTitle(tr,st.ph),sub:tr.name}); break; }
  /* v47: kehidupan stasiun: pintu KRL terbuka (penumpang naik turun), plaza dari arah utara, ojek mengantar penumpang */
  for(const tr of RAIL.trains||[]) if(tr.door>0.5){ const s=tr.dir>0?-1:1; const k=STN.PT/Math.tan(0.5), x0=stPick([-30,0,30]); c.push({key:'peron',score:5.5,pos:new THREE.Vector3(x0-Math.sin(cam.theta)*k,0,RAIL.z+s*3-Math.cos(cam.theta)*k),zoom:2.3,phi:0.5,title:`Penumpang naik turun KRL di ${RAIL.stName}`,sub:s<0?'Jalur 1 · Arah Jakarta Kota':'Jalur 2 · Arah Bogor'}); break; }
  if(STN.on){ const out=STN.ojek.find(o=>o.st==='out'&&o.z>-80);
    c.push({key:'plaza',score:2.4,pos:new THREE.Vector3(8,0,-53),zoom:1.7,phi:0.6,theta:-2.36,title:`Plaza ${RAIL.stName}`,sub:'Ojek pangkalan, gerobak jajanan & parkir motor'});
    if(out) c.push({key:'ojek',score:3.5,rec:{pos:{get x(){ return out.x; },get z(){ return out.z; }}},zoom:2.4,phi:0.5,theta:-2.36,title:'Ojek pangkalan mengantar penumpang',sub:`Plaza ${RAIL.stName}`}); }
  c.push({key:'jx',score:1.6,pos:new THREE.Vector3(250,0,-38),zoom:1.25,phi:0.55,title:'Persimpangan Jl. Raya',sub:'Lampu lalu lintas & antrean kendaraan'});
  c.push({key:'wide',score:1.3,pos:new THREE.Vector3(40,0,60),zoom:0.42,phi:0.88,title:'Kawasan Gudang Lumbung',sub:`5 site · ${[...Store.tables.trucks.values()].filter(t=>t.state!=='away').length} truk aktif`});
  return c.filter(x=>x.key!==cine.last);
}
function setCap(title,sub){ if(cine.capT===title&&cine.capS===sub) return; const fresh=cine.capT!==title; cine.capT=title; cine.capS=sub;
  const cap=$('#cineCap'); if(!fresh){ $('#cineSub').textContent=sub; return; }
  cap.classList.remove('show'); clearTimeout(cine.capTimer); cine.capTimer=setTimeout(()=>{ $('#cineTitle').textContent=title; $('#cineSub').textContent=sub; cap.classList.add('show'); },450); }
/* cerita: kamera mengikuti satu truk tanpa potong, dari gerbang tol sampai dock, lalu forklift yang melayaninya */
function storyCandidates(){ const c=[];
  for(const s of SITES()) for(const t of s.trucks){
    if(!(t.bay&&t.bay.siteId===s.id)&&!t.queued) continue;
    if(t.state==='inbound'&&t.path&&t.path.len-t.s<150) c.push({t,kind:'arrive',w:3});
    else if(t.state==='toll_in') c.push({t,kind:'arrive',w:3});
    else if(t.state==='approach'&&t.presence>0.95&&t.path&&t.path.len-t.s>60) c.push({t,kind:'arrive',w:2});
    else if(t.state==='to_store'&&t.path&&t.s<40) c.push({t,kind:'deliver',w:2});
    else if(t.state==='transfer'&&t.path&&t.s<40) c.push({t,kind:'deliver',w:2.5}); }
  return c.filter(x=>x.t.id!==cine.lastStory); }
function pickShot(){
  const sc=storyCandidates();
  if(sc.length&&Math.random()<0.8){ let tot=sc.reduce((a,x)=>a+x.w,0), r=Math.random()*tot, p=sc[0]; for(const x of sc){ r-=x.w; if(r<=0){ p=x; break; } }
    cine.shot={story:true,rec:p.t,kind:p.kind,t:0,dock:0,orbit:(Math.random()<.5?-1:1)*0.035}; cine.lastStory=p.t.id; cine.last=p.t.id; return; }
  const c=cineCandidates(); let tot=c.reduce((a,x)=>a+x.score**1.6,0), r=Math.random()*tot, pick=c[0];
  for(const x of c){ r-=x.score**1.6; if(r<=0){ pick=x; break; } }
  cine.shot={...pick,t:0,dur:8+Math.random()*4,orbit:(Math.random()<.5?-1:1)*(0.05+Math.random()*0.04)}; cine.last=pick.key;
  setCap(pick.title,pick.sub);
}
function shotTarget(sh){ if(sh.pos) return sh.pos; const r=sh.rec; return r.kind==='site'?siteHome(r.idx):worldPos(r); }
function shotValid(sh){ const r=sh.rec; if(!r) return true; if(r.kind==='truck') return r.state!=='away'&&(r.state==='parked'||r.presence>0.6); return true; }
/* bingkai per tahap cerita: subjek yang diikuti, zoom, sudut, dan teks */
function storyFrame(sh,dt){ const t=sh.rec, s=t.site; if(!s||t.state==='away') return null;
  const st=Store.get('stores',t.dest), car=t.carrier.name;
  if(sh.kind==='arrive'){
    switch(t.state){
      case 'inbound': case 'toll_in': { const F=t.fac&&factoryOf(t.facId); return {sub:t,zoom:1.15,phi:0.6,title:`${t.id} keluar Gerbang Tol Jagorawi`,cap:`${car} · menuju ${F?F.name:s.name}`}; }
      case 'factory': { const F=factoryOf(t.facId); if(!F) return null;   /* v70: cerita lanjut lewat pabrik */
        if(t.fp==='rev'||t.fp==='prep') return {sub:t,zoom:2.0,phi:0.5,title:`${t.id} mundur ke dock ${F.name}`,cap:`${car} · dock ${t.fac}`};
        if(t.fp==='drive') return {sub:t,zoom:1.4,phi:0.55,title:t.kwWait?`${t.id} diperiksa di pos jaga kawasan`:`${t.id} menuju ${F.name}`,cap:`${car} · ${KAWASAN.name}`};
        sh.fdock=(sh.fdock||0)+dt; if(sh.fdock>40) return null; return {sub:t,zoom:1.8,phi:0.55,title:`${t.id} dimuat di ${F.name}`,cap:`${t.facN||0}/${t.total} palet · ${F.name}`}; }
      case 'approach': return {sub:t,zoom:1.4,phi:0.55,title:`${t.id} menuju ${s.name}`,cap:`${car} · ${t.driver} · ${t.bay?t.bay.label:''}`};
      case 'gate': return {sub:t,zoom:2.0,phi:0.5,title:t.gateChecked?`Palang gerbang dibuka untuk ${t.id}`:`${t.id} check-in di gerbang ${s.name}`,cap:t.gateChecked?(t.bay?`menuju ${t.bay.label}`:'menuju area tunggu'):'petugas gerbang mengecek surat jalan'};
      case 'yard_wait': return {sub:t,zoom:1.7,phi:0.52,title:`${t.id} menunggu di area tunggu`,cap:`${s.name} · semua bay sedang terisi`};
      case 'prep': return {sub:t,zoom:1.9,phi:0.5,title:'Sopir membuka pintu belakang',cap:`${t.id} di halaman ${s.name}`};
      case 'reverse': return {sub:t,zoom:2.05,phi:0.48,title:`${t.id} mundur ke ${t.bay.label}`,cap:s.name};
      case 'docked': { sh.dock+=dt; if(sh.dock>36) return null;
        const f=s.forks.find(f=>f.carryingPalletId&&f.task.includes(t.id))||s.forks.find(f=>f.task.includes(t.id));
        const ttl=t.coldCheck>0?`Cek suhu muatan ${t.id}`:`${t.mode==='load'?'Memuat':'Membongkar'} ${t.id} · ${t.done}/${t.total} palet`;
        return {sub:f&&!(t.coldCheck>0)?f:t,zoom:f?2.35:1.9,phi:0.55,title:ttl,cap:f?`${f.short} · ${f.task}`:`${s.name} · ${t.bay.label}`}; }
      default: return null; } }
  switch(t.state){
    case 'transfer': { const B=Store.get('sites',t.xfer); return {sub:t,zoom:1.35,phi:0.55,title:`${t.id} antar-gudang ke ${B?B.name:'gudang lain'}`,cap:`dari ${s.name} · ${t.cargo.filter(Boolean).length} palet`}; }
    case 'approach': case 'gate': case 'yard_wait': if(!t.xferFrom) return null; return {sub:t,zoom:t.state==='approach'?1.4:1.9,phi:0.52,title:t.state==='gate'?`${t.id} check-in di ${s.name}`:t.state==='yard_wait'?`${t.id} menunggu bay di ${s.name}`:`${t.id} tiba di ${s.name}`,cap:`kiriman antar-gudang dari ${Store.get('sites',t.xferFrom).name}`};
    case 'prep': case 'reverse': if(!t.xferFrom) return null; return {sub:t,zoom:2.0,phi:0.5,title:`${t.id} merapat di ${s.name}`,cap:t.bay?t.bay.label:''};
    case 'docked': if(!t.xferFrom) return null; { sh.dock+=dt; if(sh.dock>26) return null; return {sub:t,zoom:1.9,phi:0.55,title:`Bongkar kiriman antar-gudang · ${t.done}/${t.total}`,cap:`${t.id} · ${s.name}`}; }
    case 'to_store': return {sub:t,zoom:1.35,phi:0.55,title:`${t.id} mengantar ke ${st?st.name:'toko'}`,cap:`dari ${s.name} · ${t.cargo.filter(Boolean).length} palet`};
    case 'store_prep': case 'store_reverse': return {sub:t,zoom:1.95,phi:0.5,title:`${t.id} merapat di ${st?st.name:'toko'}`,cap:st?st.address:''};
    case 'store_docked': { sh.dock+=dt; if(sh.dock>26) return null; return {sub:t,zoom:1.9,phi:0.55,title:`${t.storePhase==='load'?'Memuat retur':'Bongkar'} di ${st?st.name:'toko'} · ${t.done}/${t.total}`,cap:`${t.id} · ${car}`}; }
    default: return null; } }
const _look=new THREE.Vector3();
/* geser target kamera dengan batas kecepatan: perpindahan jauh jadi terbang mulus, bukan lompatan */
function glide(goal,rateFn,dt){ const d=cam.target.distanceTo(goal); if(d<1e-4) return 0; const step=Math.min(d*(1-Math.exp(-dt*rateFn(d))),(18+d*0.25)*dt); cam.target.lerp(goal,step/d); return d; }
function startCine(){ if(cine.on) return; cine.on=true; select(null); cam.flight=null; follow=false; document.body.classList.add('cine'); $('#cineBtn').setAttribute('aria-pressed','true'); cine.capT=null; pickShot(); }
function stopCine(){ if(!cine.on) return; cine.on=false; cine.shot=null; document.body.classList.remove('cine'); $('#cineCap').classList.remove('show'); $('#cineBtn').setAttribute('aria-pressed','false');
  cam.thetaGoal=cam.theta; cam.zoomGoal=cam.zoom; cine.phiBack=true; }
function stepCine(dt){
  const sh=cine.shot; if(!sh) return; sh.t+=dt;
  if(sh.story){
    const F=sh.t<170?storyFrame(sh,dt):null; if(!F){ pickShot(); return; }
    /* truk lama tertahan antrean/lampu merah → pindah ke cerita lain supaya shot tidak membosankan */
    const tr=sh.rec; sh.idle=(['inbound','approach','to_store','yard_wait','transfer'].includes(tr.state)&&tr.v<0.3)?(sh.idle||0)+dt:0; if(sh.idle>10){ pickShot(); return; }
    setCap(F.title,F.cap);
    const r=F.sub, p=worldPos(r), ahead=r.v?Math.min(7,r.v*0.75):0; _look.set(p.x+Math.sin(r.heading||0)*ahead,0,p.z+Math.cos(r.heading||0)*ahead);
    const dist=glide(_look,dist0=>dist0>40?1.1:1.9,dt), zg=dist>40?Math.min(F.zoom,clamp(0.95-dist/600,0.5,0.75)):F.zoom;
    cam.zoom+=(zg-cam.zoom)*(1-Math.exp(-dt*0.7)); cam.zoomGoal=cam.zoom;
    cam.phi+=(F.phi-cam.phi)*(1-Math.exp(-dt*0.6)); cam.theta+=sh.orbit*dt; cam.thetaGoal=cam.theta; return; }
  if(sh.t>sh.dur||!shotValid(sh)){ pickShot(); return; }
  const goal=shotTarget(sh), dist=glide(goal,()=>0.85,dt), zg=dist>60?Math.min(sh.zoom,clamp(0.95-dist/600,0.5,0.8)):sh.zoom;
  cam.zoom+=(zg-cam.zoom)*(1-Math.exp(-dt*0.55)); cam.zoomGoal=cam.zoom;
  cam.phi+=(sh.phi-cam.phi)*(1-Math.exp(-dt*0.6)); if(sh.theta!=null) cam.theta+=angDiff(cam.theta,sh.theta+sh.orbit*sh.t)*(1-Math.exp(-dt*0.5)); else cam.theta+=sh.orbit*dt; cam.thetaGoal=cam.theta;
}
['pointerup','pointercancel','pointerleave'].forEach(ev=>canvas.addEventListener(ev,()=>canvas.classList.remove('grabbing')));
const tipEl=$('#hoverTip'); let tipT=0;
function hoverInfo(r){ if(!r) return null; switch(r.kind){
  case 'truck': return [r.id,`${r.carrier.name} · ${truckStatus(r)[0]}`];
  case 'forklift': return [`Forklift ${r.short}`,`${forkStatus(r)[0]} · ${r.task}`];
  case 'person': return [r.name,`${r.role} · ${r.doing}`];
  case 'dock': return [r.label,dockStatus(r)[0]];
  case 'slot': { const p=r.data; return [`Slot ${r.code}`,p?`${p.item} · ${p.qty} unit`:'Kosong']; }
  case 'pallet': return [r.item,`${r.qty} unit · ${r.id}`];
  case 'site': return [r.name,`${r.type} · ${r.id}`];
  case 'store': return [r.name,`${r.type} · tujuan pengiriman`];
  default: return null; } }
/* v38: info jalan saat kursor di atas aspal (membedakan jalan tol, arteri, dan jalan kota) */
/* v57: jarak titik ke ramp simpang susun (polyline RAMPS) */
function rampDist(r,x,z){ const p=r.P.p; let m=Infinity; for(let i=0;i<p.length-1;i++){ const a=p[i], b=p[i+1], dx=b.x-a.x, dz=b.z-a.z, L2=dx*dx+dz*dz||1, t=clamp(((x-a.x)*dx+(z-a.z)*dz)/L2,0,1); m=Math.min(m,Math.hypot(a.x+dx*t-x,a.z+dz*t-z)); } return m; }
function roadInfo(x,z){ if(!isFinite(x)) return null; const half=ROAD/2+0.3, XT0=HWY.xToll-16;
  /* v65: Simpang Susun Citeureup arah Bogor (ramp selatan + jembatan layang + jalan lokal & gardu di utara) */
  if(RAMPS.length>3&&x>RAMPW.xM1-14&&x<RAMPW.xD+20&&z<RAMPW.zI+4){ const W=RAMPW;
    if(Math.abs(z-W.zB)<12){ if(Math.abs(x-W.xN2)<6) return ['Gerbang Tol Citeureup (arah Bogor)','Gardu keluar · tap kartu uang elektronik']; if(Math.abs(x-W.xN3)<6) return ['Gerbang Tol Citeureup (arah Bogor)','Gardu masuk · tap kartu uang elektronik']; }
    if(Math.abs(x-W.xN2)<3.2&&z<W.zB-12) return ['Jl. Raya Citeureup','Jalan lokal, bukan tol · dari pintu keluar arah Bogor'];
    if(Math.abs(x-W.xN3)<3.2&&z<W.zB-12) return ['Jl. Raya Citeureup','Jalan lokal, bukan tol · ke pintu masuk arah Bogor'];
    const k=[2,3].find(i=>rampDist(RAMPS[i],x,z)<2.6); if(k!=null) return k===2?['Pintu keluar Citeureup (arah Bogor)','Lajur perlambatan di kiri, lalu jembatan layang di atas tol ke gardu keluar']:['Pintu masuk Citeureup (arah Bogor)','Dari gardu masuk · jembatan layang di atas tol, lalu lajur percepatan di kiri'];
  }
  /* v57: Simpang Susun Citeureup */
  if(z<ZHW-7.95&&x>RAMP.xD-14&&x<RAMP.xM+20&&RAMPS.length){ if(Math.abs(x-RAMP.x)<8&&Math.abs(z-RAMP.zB)<12) return ['Gerbang Tol Citeureup','Gardu keluar & gardu masuk · tap kartu uang elektronik'];
    if(Math.abs(x-RAMP.x)<4.6&&z<RAMP.zA-RAMP.R) return ['Jl. Raya Citeureup','Jalan lokal, bukan tol · ke pintu keluar & pintu masuk Tol Jagorawi'];
    const k=[0,1].find(i=>rampDist(RAMPS[i],x,z)<2.6); if(k!=null) return k===0?['Pintu keluar Citeureup','Simpang susun tanpa persimpangan sebidang · lajur perlambatan di kiri, lalu belok ke gardu keluar']:['Pintu masuk Citeureup','Dari gardu masuk · lajur percepatan di kiri, bergabung bila lajur tol kosong'];
    if(Math.abs(x-RAMP.x)<24&&z>RAMP.zA-RAMP.R) return ['Simpang Susun Citeureup','Pintu keluar & pintu masuk Tol Jagorawi arah Jakarta · tidak memotong badan tol']; }
  if(Math.abs(z-ZHW)<13.4&&x>HWY.xToll-40){ if(x<HWY.xToll+28) return ['Gerbang Tol Jagorawi','Gardu tol otomatis · tap kartu uang elektronik · lajur dalam Gol I untuk mobil · lajur tengah Gol II–V untuk truk'];
    if(Math.abs(z-ZHW)<11.2) return ['Tol Jagorawi','Jalan tol berbayar · beton 2×2 lajur, median · tanpa persimpangan sebidang · truk di lajur kiri, 60–80 km/j']; }
  if((x>LINK.x-3.6&&x<KAWASAN.x0&&Math.abs(z-LINK.z)<3.6)||(Math.abs(x-LINK.x)<3.6&&z>ZHW+ROAD/2&&z<LINK.z)) return ['Jl. Penghubung Pabrik',`Jalan non-tol ke ${KAWASAN.name} · dua arah · simpang tiga di Jl. Lingkar Utara`];
  if(x>=KAWASAN.x0&&x<=KAWASAN.x1&&Math.abs(z-LINK.z)<3.6) return ['Jl. Kawasan Industri',`${KAWASAN.name} · dua arah, pos jaga di gerbang barat · ${Store.tables.factories.size} pabrik · jalan buntu di ujung timur`];   /* v68, v70 */
  if(Math.abs(z-ZHW)<half){ const vj=Object.keys(ROAD_NAMES_V).map(Number).find(v=>Math.abs(x-v)<half);   /* v56: persimpangan di Jl. Lingkar Utara */
    if(vj!=null) return [`Persimpangan Jl. Lingkar Utara × ${ROAD_NAMES_V[vj]}`,CAR_V.includes(vj)?'Lampu lalu lintas · boleh lurus, belok kiri/kanan · tanpa putar balik':'Lampu lalu lintas · jalan akses kawasan gudang'];
    return ['Jl. Lingkar Utara','Jalan arteri, bukan tol (gratis) · 2 lajur, maks 50 km/j · lampu merah & trotoar · garis ganda: dilarang menyalip']; }
  const vx=Object.keys(ROAD_NAMES_V).map(Number).find(v=>Math.abs(x-v)<half), hz=Object.keys(ROAD_NAMES_H).map(Number).find(v=>Math.abs(z-v)<half);
  if(vx!=null&&hz!=null){ const turn=CAR_V.includes(vx)&&CAR_H.includes(hz); return [`Persimpangan ${ROAD_NAMES_H[hz]} × ${ROAD_NAMES_V[vx]}`,turn?'Lampu lalu lintas & penyeberang · boleh lurus, belok kiri/kanan, putar balik':'Lampu lalu lintas & penyeberang · boleh lurus atau putar balik']; }
  if(hz!=null) return [ROAD_NAMES_H[hz],CAR_H.includes(hz)?'Jalan kota · 2 lajur · lalu lintas umum':'Jalan kota · akses kawasan gudang'];
  if(vx!=null){ if(z<(GRID.z0-0.5)*PZ-ROAD/2&&z>ZHW) return ['Jalan akses tol',`${ROAD_NAMES_V[vx]} · menuju Jl. Lingkar Utara`]; return [ROAD_NAMES_V[vx],CAR_V.includes(vx)?'Jalan kota · 2 lajur · lalu lintas umum':'Jalan kota · akses kawasan gudang']; }
  return null; }
/* v47: tooltip Stasiun Cibinong (peron layang dicek di bidang lantai peron, plaza & concourse di tanah) */
const stPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0), _stp=new THREE.Vector3();
function stationAt(cx,cy){ if(!STN.on) return null; setNDC(cx,cy); stPlane.constant=-STN.PT;
  if(ray.ray.intersectPlane(stPlane,_stp)&&Math.abs(_stp.x)<84&&Math.abs(_stp.z-RAIL.z)<8) return stationInfo(_stp.x,_stp.z);
  const g=groundAt(cx,cy); return g?stationInfo(g.x,g.z):null; }
canvas.addEventListener('pointermove',ev=>{ if(ptrs.size||cine.on||ev.pointerType==='touch'){ tipEl.classList.remove('show'); canvas.classList.remove('hover'); return; }
  const now=performance.now(); if(now-tipT<70) return; tipT=now;
  let info=null, road=false; try{ info=hoverInfo(recordAt(ev.clientX,ev.clientY)); if(!info&&cam.zoom<2.4){ info=stationAt(ev.clientX,ev.clientY); if(!info){ const gp=groundAt(ev.clientX,ev.clientY); if(gp) info=roadInfo(gp.x,gp.z); } road=!!info; } }catch(_){}
  if(info){ tipEl.classList.remove('flip'); tipEl.style.right='auto'; tipEl.firstChild.textContent=info[0]; tipEl.lastChild.textContent=info[1]; tipEl.style.left=ev.clientX+'px'; tipEl.style.top=ev.clientY+'px'; tipEl.classList.add('show'); canvas.classList.toggle('hover',!road); }
  else { tipEl.classList.remove('show'); canvas.classList.remove('hover'); } });
canvas.addEventListener('pointerleave',()=>{ tipEl.classList.remove('show'); canvas.classList.remove('hover'); });
/* ---- toast untuk peringatan kritis baru ---- */
setInterval(()=>{ for(const a of ALERTS.values()) if(a.fresh){ a.fresh=false; if(a.sev==='crit') showToast(`${a.title} · buka Peringatan untuk menindaklanjuti`,'#DC2626',a.ref,a.t); } },1000);
/* ---- toast untuk kejadian penting di site yang sedang dilihat ---- */
let toastT=0;
/* temuan #9: jam di toast = jam simulasi (sama dengan log & peringatan), bukan jam perangkat */
function showToast(text,color='#2E5BFF',ref=null,when=simNow()){ const box=$('#toasts'); while(box.children.length>=3) box.firstChild.remove();
  const el=document.createElement('div'); el.className='toast'; el.innerHTML=`<i style="background:${cssColor(color)}"></i><span></span><small>${esc(hm(when))}</small>`; el.querySelector('span').textContent=text;
  el.onclick=()=>{ const r=ref&&Store.find(ref); if(r) select(r,true); el.remove(); };
  box.appendChild(el); setTimeout(()=>{ el.classList.add('out'); setTimeout(()=>el.remove(),380); },4600); }
/* v49: masuk ke dalam gudang. Kamera turun rendah ke dalam gedung (cangkang terbuka), bisa digeser & diputar, dibatasi dinding gedung.
   Masuk: tombol peta, tombol panel gudang, ketuk dua kali gedung. Keluar: tombol bilah atas, Esc, atau zoom keluar melewati batas. */
const inZoom=()=>INV.site?[INV.zMin,INV.zMax]:[0.4,3.4];
function zoomTo(z){ const [a,b]=inZoom(); if(INV.site&&z<a-0.02){ exitInside(); return; } cam.zoomGoal=clamp(z,a,b); }
function inClamp(){ const s=INV.site; if(!s) return; const x0=s.ox-s.W/2+1.2, x1=s.ox+s.W/2-1.2, z0=s.oz-s.fz+1.0, z1=s.oz+s.fz+0.6;
  cam.target.x=clamp(cam.target.x,x0,x1); cam.target.z=clamp(cam.target.z,z0,z1); }
function enterInside(s){ if(!s||s.kind!=='site') return; if(cine.on) stopCine(); if(PHOTO.on) stopPhoto(); INV.site=s; active=s.idx; cine.phiBack=false;
  document.body.classList.add('inside'); const b=$('#insideBtn'); if(b){ b.setAttribute('aria-pressed','true'); b.title=b.ariaLabel='Keluar dari gudang'; }
  $('#inName').textContent=s.name; flyTo(new THREE.Vector3(s.ox,0,s.oz+s.fz*0.12),phoneUI()?2.7:3.3,1.1); refreshUI(true); }
function exitInside(){ const s=INV.site; if(!s) return; INV.site=null; cine.phiBack=true; document.body.classList.remove('inside');
  const b=$('#insideBtn'); if(b){ b.setAttribute('aria-pressed','false'); b.title=b.ariaLabel='Masuk ke dalam gudang'; }
  flyTo(new THREE.Vector3(s.ox,0,s.oz+s.fz*0.4),1.5,0.9); refreshUI(true); }
/* v63: unduh laporan gudang (PDF / Excel) dari panel gudang */
function lpRun(kind,b){ const s=S_(); if(!s||LP_BUSY) return; LP_BUSY=true; if(b){ b.disabled=true; b.classList.add('busy'); }
  setTimeout(()=>{ try{ const r=lpDownload(s,kind); showToast(kind==='pdf'?`Laporan PDF ${s.id} diunduh · ${r.pages} halaman`:`Laporan Excel ${s.id} diunduh · ${r.sheets} lembar`,'#178A55'); }
    catch(err){ console.error(err); showToast('Laporan gagal dibuat. Coba lagi.','#C93C3C'); } finally{ LP_BUSY=false; if(b){ b.disabled=false; b.classList.remove('busy'); } } },30); }
let LP_BUSY=false;
document.addEventListener('click',ev=>{ const b=ev.target.closest&&ev.target.closest('[data-rpt]'); if(!b||b.disabled) return; lpRun(b.dataset.rpt==='pdf'?'pdf':'xlsx',b); });
document.addEventListener('click',ev=>{ const b=ev.target.closest&&ev.target.closest('[data-inside]'); if(!b) return; const s=S_(); if(!s) return;
  if(INV.site===s) exitInside(); else enterInside(s); });
$('#insideBtn').onclick=e=>{ e.stopPropagation(); if(INV.site) exitInside(); else enterInside(S_()); };
$('#inExit').onclick=e=>{ e.stopPropagation(); exitInside(); };
$('#inPrev').onclick=e=>{ e.stopPropagation(); const L=SITES(), i=(INV.site?INV.site.idx:active); enterInside(L[(i-1+L.length)%L.length]); };
$('#inNext').onclick=e=>{ e.stopPropagation(); const L=SITES(), i=(INV.site?INV.site.idx:active); enterInside(L[(i+1)%L.length]); };
canvas.addEventListener('dblclick',e=>{ if(INV.site) return; const r=recordAt(e.clientX,e.clientY), sid=r&&(r.kind==='site'?r.id:INSIDE.inside(r)); const s=sid&&Store.get('sites',sid); if(s) enterInside(s); });
addEventListener('keydown',e=>{ if(e.key==='Escape'&&INV.site&&!sel&&document.activeElement!==q){ exitInside(); } });
document.addEventListener('click',ev=>{ const b=ev.target.closest&&ev.target.closest('[data-mech]'); if(!b||!sel||sel.kind!=='truck') return;
  if(RP.on){ showToast(RP_MSG,'#B76E00'); return; } showToast(sendMechanic(sel),'#2E5BFF',sel.id); refreshUI(true); });
document.addEventListener('click',ev=>{ const b=ev.target.closest&&ev.target.closest('[data-dest]'); if(!b||b.disabled||!sel||sel.kind!=='truck') return;
  const r=setTruckDest(sel,b.dataset.dest); if(r!=='ok') showToast(r,'#C2410C',sel.id); else { const id=b.dataset.dest, d=id.startsWith('bay:')?Store.get('docks',id.slice(4)):Store.get('stores',id)||Store.get('sites',id); showToast(`${sel.id} diarahkan ke ${d?(d.label||d.name):'luar kota via Tol Jagorawi'}`,'#2E5BFF',sel.id); }
  refreshUI(true); });
Store.on(ev=>{ const s=S_(); if(!s||ev.siteId!==s.id) return; if(!(ev.color==='#C2410C'||ev.color==='#7C3AED'||/retur|shift|tiba di/i.test(ev.text))) return;
  const now=performance.now(); if(now-toastT<4000) return; toastT=now;
  showToast(ev.text,ev.color,ev.ref,ev.t); });
$('#cineBtn').onclick=e=>{ e.stopPropagation(); cine.on?stopCine():startCine(); };
$('#cineExit').onclick=stopCine;
canvas.addEventListener('pointerdown',()=>stopCine(),true); canvas.addEventListener('wheel',()=>stopCine(),{capture:true,passive:true});
addEventListener('keydown',e=>{ if(cine.on&&(e.key==='Escape'||e.key===' ')){ e.preventDefault(); stopCine(); } });

/* ---------- rute & label (UI overlay yang dihitung dari data) ---------- */
let routeEnd=null;
function updateRoute(){
  dots.count=0; destRing.visible=false; routeEnd=null;
  if(!sel||sel.kind!=='truck') return;
  const t=sel, site=t.site, pts=[]; const push=(P,s0)=>{ let s=s0; while(s<P.len&&pts.length<600){ pts.push(samplePath(P,s)); s+=pts.length<90?0.9:2.2; } P.ci=0; };
  const xB=t.xfer&&Store.get('sites',t.xfer), gEnd=B=>{ const g=siteGate(B); return {x:B.ox+g.xc,z:B.oz+yardZ(B)}; };
  if(t.state==='transfer'&&xB){ if(t.path) push(t.path,t.s+2); routeEnd={...gEnd(xB),text:`Ke ${xB.name}`,sub:`antar-gudang · ${t.cargo.filter(Boolean).length} palet`}; drawRoute(pts,site); return; }
  if(xB&&['docked','pull','close'].includes(t.state)){ const P=siteTripPath(site,t,xB); if(P) push(P,0); routeEnd={...gEnd(xB),text:`Ke ${xB.name}`,sub:'antar-gudang · check-in di gerbang'}; drawRoute(pts,site); return; }
  const FD=facDock(t);
  /* v70: truk kosong menuju pabrik: rute sampai dock pabrik (lewat gerbang kawasan, mundur ke dock) */
  if(FD.d&&facPre(t)){ if(t.path) push(t.path,t.s+2); if(t.state!=='factory') push(facInPath(site,FD.F,FD.d),0); if(t.state!=='factory'||t.fp==='drive'||t.fp==='prep') push(facRevPath(site,FD.d),0);
    destRing.position.set(FD.d.x,0.15,FD.d.z); destRing.visible=true; routeEnd={x:FD.d.x,z:FD.d.z,text:`Ke ${FD.F.name}`,sub:`ambil ${t.total} palet di dock ${FD.d.code} · lalu ke ${site.name}`}; drawRoute(pts,site); return; }
  const facD=t.state==='factory'&&FD.d; if(facD) push(factoryRoutePath(site,facD,(!t.queued&&t.bay)||gatePseudo(site)),0);
  const fF=FD.F, fromTxt=fF&&(t.fromFac||facD)?{x:fF.docks[0].x,z:(fF.z0+fF.z1)/2,text:`Dari ${fF.name}`,sub:facD?'sedang dimuat · lalu lewat jalan penghubung':'via jalan penghubung'}:null;
  if(t.queued&&['factory','inbound','toll_in','approach','gate','yard_wait'].includes(t.state)){ if(t.path) push(t.path,t.s+2); if(t.state==='inbound'||t.state==='toll_in') push(approachPath(site,gatePseudo(site)),0);
    const g=siteGate(site); routeEnd={x:site.ox+g.headX,z:site.oz+yardZ(site),text:`Area tunggu ${site.name}`,sub:t.xferFrom?`dari ${Store.get('sites',t.xferFrom).name} · ${qText(t)}`:qText(t)}; drawRoute(pts,site); return; }
  if(['factory','inbound','toll_in','approach','gate','prep','reverse'].includes(t.state)&&t.bay){
    if(t.path) push(t.path,t.s+2);
    if(t.state==='inbound'||t.state==='toll_in') push(approachPath(site,t.bay),0);
    if(t.state!=='reverse') push(reversePath(site,t.bay),0);
    destRing.position.set(t.bay.x+site.ox,0.15,site.zDock+site.oz); destRing.visible=true;
    if(fromTxt&&(t.state==='factory'||t.state==='approach')) routeEnd=fromTxt; else if(t.state==='inbound') routeEnd={x:HWY.xToll,z:ZHW,text:`Dari ${t.place}`,sub:'keluar Gerbang Tol Jagorawi'};
  } else if(['to_store','store_prep','store_reverse'].includes(t.state)){
    const st=Store.get('stores',t.dest); if(t.path) push(t.path,t.s+2); if(t.state==='to_store') push(storeReversePath(site,st),0);
    routeEnd={x:st.ox+st.bays[0].x,z:st.oz+st.zDock,text:`Bongkar di ${st.name}`,sub:`${t.cargo.filter(Boolean).length} palet · lalu ambil retur`};
  } else if(['leave'].includes(t.state)){ if(t.path) push(t.path,t.s+2); push(highwayOutPath(site),0); routeEnd={x:HWY.xToll,z:ZHW,text:'Kembali ke pool',sub:'via Gerbang Tol Jagorawi'};
  } else if(['docked','pull','close','depart','toll_out','highway'].includes(t.state)){
    const bay=t.bay||t.lastBay;
    const dstS=t.dest&&Store.get('stores',t.dest);
    if(dstS&&['docked','pull','close'].includes(t.state)){ const P=storeTripPath(site,t,dstS); if(P) push(P,0); routeEnd={x:dstS.ox+dstS.bays[0].x,z:dstS.oz+dstS.zDock,text:`Ke ${dstS.name}`,sub:'antar barang · ambil retur'}; drawRoute(pts,site); return; }
    if(['docked','pull','close'].includes(t.state)&&bay) push(departPath(site,bay,t.state==='docked'?site.zDock:t.pos.z),0);
    else if(t.path) push(t.path,t.s+2);
    if(t.state!=='highway') push(highwayOutPath(site),0);
    routeEnd={x:HWY.xToll,z:ZHW,text:t.mode==='load'?`Ke ${t.place}`:'Kembali ke pool',sub:'via Gerbang Tol Jagorawi'};
  } else return;
  drawRoute(pts,site);
}
const labelLayer=$('#labels'); const tagPool=[];
function tag(i){ if(!tagPool[i]){ const el=document.createElement('div'); el.className='tag'; labelLayer.appendChild(el); tagPool[i]=el; } return tagPool[i]; }
const tmp=new THREE.Vector3();
/* performa: label hanya menulis ke DOM bila isi, kelas, tampil, atau posisinya (dibulatkan 0,5 px) berubah. Sebelumnya setiap label
   menulis innerHTML + className tiap frame, memicu parse HTML dan hitung ulang gaya walau tidak ada yang berubah */
const tagSet=(el,cls,html)=>{ if(el._c!==cls){ el._c=cls; el.className=cls; } if(el._h!==html){ el._h=html; el.innerHTML=html; } };
const tagShow=(el,on)=>{ if(el._d!==on){ el._d=on; el.style.display=on?'':'none'; } };
function place(el,wx,wy,wz){ tmp.set(wx,wy,wz).project(camera); if(tmp.z>1||tmp.x<-1.1||tmp.x>1.1||tmp.y<-1.1||tmp.y>1.1){ tagShow(el,false); return; } tagShow(el,true);
  const x=Math.round((tmp.x+1)/2*innerWidth*2)/2, y=Math.round((1-tmp.y)/2*innerHeight*2)/2; if(underUi(x,y)){ tagShow(el,false); return; } if(el._x!==x){ el._x=x; el.style.left=x+'px'; } if(el._y!==y){ el._y=y; el.style.top=y+'px'; } }
/* v71: label peta tidak digambar di balik kartu UI (dulu terpotong di bawah bilah kontrol). Kotak kartu dibaca ulang tiap 0,4 dtk */
let uiBox=[], uiBoxT=0;
function readUiBox(){ const t=performance.now(); if(t-uiBoxT<400) return; uiBoxT=t; uiBox=[];
  for(const el of document.querySelectorAll('.top,.kpis .kpi,.mapctl,#detail,#track,#ops,#opsToggle')){ const r=el.getBoundingClientRect(); if(r.width&&r.height) uiBox.push(r); } }
const underUi=(x,y)=>uiBox.some(r=>x>r.left-34&&x<r.right+34&&y>r.top&&y<r.bottom+22);
function drawLabels(){ readUiBox();
  let n=0; const s=S_();
  if(!tableOpen&&!cine.on){
    for(const t of s.trucks){ if(t.state==='away'||(t.state!=='parked'&&t.presence<0.5)) continue; const el=tag(n++);
      const isSel=sel===t; tagSet(el,'tag'+(isSel?' sel':'')+(t.state==='parked'&&!isSel?' dim':''),isSel?`${esc(t.id)}<span class="st">${esc(truckStatus(t)[0])}</span>`:esc(t.id));
      place(el,t.pos.x+s.ox,3.95,t.pos.z+s.oz); }
    if(sel&&sel.kind!=='truck'&&sel.kind!=='shipment'){ const el=tag(n++); const ss=Store.get('sites',sel.siteId)||Store.get('stores',sel.siteId);
      if(sel.kind==='dock'){ tagSet(el,'tag bay',`${esc(sel.label)}<span class="st">${esc(dockStatus(sel)[0])}</span>`); place(el,sel.x+ss.ox,PH+3.6,ss.fz+0.5+ss.oz); }
      else { const p=worldPos(sel), hgt={forklift:PH+2.6,person:(sel.y||0)+2.3,pallet:2.6}[sel.kind]||2; tagSet(el,'tag',sel.kind==='forklift'?`${esc(sel.short)}<span class="st">${esc(forkStatus(sel)[0])}</span>`:esc(sel.kind==='person'?sel.name:sel.kind==='machine'?sel.code:sel.id)); place(el,p.x,sel.kind==='machine'?PH+2.4:hgt,p.z); } }
    if(routeEnd){ const el=tag(n++); tagSet(el,'tag',`🛣 ${esc(routeEnd.text)}<span class="st">${esc(routeEnd.sub)}</span>`); place(el,routeEnd.x,7.5,routeEnd.z); }
  }
  for(let i=n;i<tagPool.length;i++) tagShow(tagPool[i],false);
}

/* ==========================================================================
   APLIKASI: data → simulator → tampilan
   ========================================================================== */
/* temuan #7: pemanasan & pembangunan dunia dipecah per potongan ±40 ms dan memberi napas ke browser di antaranya, supaya
   layar pemuatan tetap bergerak dan halaman tidak dianggap "tidak merespons". Urutan & jumlah langkah simulasi sama persis
   dengan sebelumnya (dan dengan tests/headless-sim.mjs), jadi sidik jari simulasi tidak berubah. Tombol keyboard ditahan selama memuat. */
const holdKeys=e=>{ e.stopImmediatePropagation(); }; addEventListener('keydown',holdKeys,true);
const loadMsg=$('#loading span'), loadBar=$('#loading .lbar em');
let yieldT=performance.now();
async function breathe(pct,msg,force){ if(!force&&performance.now()-yieldT<40) return; if(loadMsg&&msg) loadMsg.textContent=msg;
  if(loadBar){ loadBar.style.animation='none'; loadBar.style.width=Math.round(pct)+'%'; }
  await new Promise(r=>setTimeout(r,0)); yieldT=performance.now(); }
SITE_CONFIG.forEach((C,i)=>createSite(C,i)); STORE_CONFIG.forEach((C,i)=>createStore(C,i)); createFactory();
SITES().forEach(populateSite); SITES().forEach(seedDocks);
initTraffic(); initCityWalkers();
{ const keep=SITES().map(s=>[s.stockDelta,s.arrivals]); LUNCH_HOLD=true;
  for(let k=0;k<1500;k++){ for(const s of SITES()) simSite(s,1/12); for(const st of stores()) simStore(st,1/12); if(k%3===0) stepTraffic(1/4);
    if(k%25===24) await breathe(5+k/1500*55,'Menjalankan simulasi gudang & armada…'); }
  SITES().forEach((s,i)=>{ s.stockDelta=keep[i][0]; s.arrivals=keep[i][1]; }); LUNCH_HOLD=false; }
for(let k=0;k<300;k++) simCity(1/15);
Store.events.length=0;
SITES().forEach(s=>s.inv.forEach(i=>{ if(i.qty<STOCK_LOW) logEvent(s,`Stok ${i.name} menipis (${fmt(i.qty)} unit)`,'#B76E00'); }));
Store.unread=2;
document.body.classList.toggle('lowp',LOWPOWER); document.body.classList.toggle('look-real',LOOK.real); { const av=document.querySelector('.user .avatar'); if(av){ av.textContent=''; av.style.backgroundImage=`url(${AVATAR})`; av.classList.add('img'); } }
await breathe(62,'Membangun kota…',true); buildCityView(); await breathe(70,'Membangun kota…'); buildOutskirts();
for(const s of SITES()){ await breathe(72+s.idx*4,'Membangun gudang…'); buildSiteView(s); }
await breathe(92,'Menyiapkan toko, kereta & armada…'); stores().forEach(buildStoreView); buildFactoryView(); buildRailView(); buildPedSignals(); initClouds(); buildParked(); bindEntities(); initWeatherFX(); tileInit(); if(LOWP) scene.traverse(o=>{ const g=o.geometry; if(!o.isMesh||o.isInstancedMesh||!o.castShadow) return; const n=(g.index?g.index.count:g.attributes.position.count)/3; if(!g.boundingSphere) g.computeBoundingSphere(); if(n<=60&&(g.boundingSphere.radius<0.9||o.material.map)) o.castShadow=false; });   /* v82: benda mungil & papan bergambar tidak ikut digambar ke peta bayangan HP */
/* v82: Three.js mengurutkan benda padat menurut material, jadi tanah dan pelat jalan dulu digambar lebih dulu lalu tertutup semuanya. Permukaan paling bawah digambar terakhir supaya piksel yang tertutup tidak dihitung */
scene.updateMatrixWorld(); scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||o.renderOrder||o.material.transparent||!o.material.isMeshStandardMaterial) return; const g=o.geometry; if(!g.boundingBox) g.computeBoundingBox(); const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld), w=Math.max(b.max.x-b.min.x,b.max.z-b.min.z); if(w>150&&b.max.y<=0.13) o.renderOrder=b.max.y<=0.001?3:b.max.y<=0.045?2:1; });
removeEventListener('keydown',holdKeys,true);
if(QS.has("debug")) window.__L={TILE_M,renderFrame,roadInfo,RAMPS,POOLS,PAL:()=>PAL,PPL:()=>PPL,renderer,scene,camera,View,Store,cam,syncForkBreak,animPerson,updatePerson,RAIL,DESA,DS,dsSubj,desaShots,worldPos,setTimeMode,setWeather,syncView,CITY_TREES,CITY_BLDG,STN,LIFE,YARD,lfPath,syncLife,syncRail,syncStation,INSIDE,INV,enterInside,exitInside,select,
  ff(sec,dt=1/15){ for(let t=0;t<sec;t+=dt){ for(const s of SITES()) simSite(s,dt); for(const st of stores()) simStore(st,dt); simCity(dt); } syncView(0.016); }}; /* ?debug: buka objek inti untuk diagnosis & uji performa (Playwright) */
/* v74: laptop langsung menampilkan kota; HP & perangkat ringan mulai dari Tampilan Bersih. Kunci lama 'lumbung.clean' terisi '1' otomatis
   sejak kunjungan pertama, jadi hanya nilai '0' (pasti pilihan pengguna) yang masih dihormati. */
{ let pref=null; try{ pref=localStorage.getItem('lumbung.bersih')??(localStorage.getItem('lumbung.clean')==='0'?'0':null); }catch(_){}
  if(pref==='1') setClean(true,true); else if(pref===null){ setTimeMode('siang'); setWeather('clear',true); } }
cam.target.copy(siteHome(0)); cam.zoom=cam.zoomGoal=HOME_ZOOM(); applyCam();
syncView(0,performance.now());
{ const L=$('#loading'); L.classList.add('done'); setTimeout(()=>L.remove(),600); } refreshUI(true);
/* ---------- uji mandiri di browser: ?selftest[&menit=13][&jam=siang|malam|cycle][&seed=7] ----------
   Simulasi dipercepat dengan langkah tetap 1/15 dtk, diperiksa makeSafetyChecker (sama dengan tests/headless-sim.mjs).
   Hasil juga tersedia di window.__selftest untuk otomasi (Playwright). */
let SIM_PAUSED=QS.has('selftest'); /* mode uji: simulasi normal ditahan sejak awal supaya hasilnya sama persis dengan tests/headless-sim.mjs */
/* Semua teks data yang masuk ke innerHTML WAJIB lewat esc() (nama, ID, alamat, barang, teks kejadian, dll).
   Sekarang datanya dari config sendiri, tapi begitu data WMS/API masuk, teks tanpa escape = celah XSS. Uji: ?ujixss. */
function esc(v){ return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }   /* deklarasi fungsi: ter-hoist, aman dipakai render pertama */
/* warna dari data (carrier, kejadian) hanya boleh hex/nama/rgb/hsl; selain itu diganti abu supaya tidak bisa menyisipkan CSS */
function cssColor(c){ return /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl)a?\([\d.,%\s/]+\))$/i.test(String(c??''))?String(c):'#8A94B8'; }
async function runSelftest(){
  const menit=clamp(+(QS.get('menit')||13)||13,1,60), jq=String(QS.get('jam')||'').replace(',','.'), hh=parseFloat(jq), jam=['siang','pagi','sore','malam','cycle'].includes(jq)?jq:isFinite(hh)&&hh>=0&&hh<24?String(hh):'siang', jamL=TIME_MODES[jam]?TIME_MODES[jam].label:`Pukul ${hhmm(+jam)}`;
  SIM_PAUSED=true; stopCine(); select(null);
  const box=document.createElement('div'); box.id='selftest'; box.setAttribute('role','dialog'); box.setAttribute('aria-live','polite'); document.body.appendChild(box);
  box.innerHTML=`<div class="sth"><b>Uji mandiri</b><small>seed ${SEED} · ${menit} menit · ${esc(jamL)}</small></div><p id="stP">Menyiapkan simulasi…</p><div class="stbar"><i id="stBar"></i></div>`;
  const C=selftestInit({jam}), dt=1/15, total=Math.round(menit*60/dt), t0=performance.now(); let k=0;
  while(k<total){ const end=Math.min(total,k+120); for(;k<end;k++) selftestStep(dt,C);
    $('#stP').textContent=`Menjalankan simulasi ${Math.floor(k*dt/60)} dari ${menit} menit…`; $('#stBar').style.width=(k/total*100).toFixed(1)+'%';
    await new Promise(r=>setTimeout(r,0)); }
  const R=C.report(); R.rows.push({id:'pool',label:'Orang dengan bagian tubuh hilang',count:window.__poolWarned?1:0,ok:!window.__poolWarned,examples:[]});
  Object.assign(R,{pass:R.rows.every(r=>r.ok),seed:SEED,menit,jam,fingerprint:simFingerprint(),durasiMs:Math.round(performance.now()-t0)});
  window.__selftest=R; try{ console.table(R.rows.map(r=>({cek:r.label,jumlah:r.count,lulus:r.ok}))); }catch(_){}
  const m=R.metrics, fail=R.rows.filter(r=>!r.ok);
  box.innerHTML=`<div class="sth"><b>${R.pass?'✓ Lulus':'✗ Gagal'} · uji mandiri</b><small>seed ${SEED} · ${menit} menit · ${esc(jamL)} · ${(R.durasiMs/1000).toFixed(1)} dtk</small></div>
    <p class="${R.pass?'ok':'bad'}">${R.pass?`Semua ${R.rows.length} pemeriksaan keselamatan bernilai 0.`:`${fail.length} dari ${R.rows.length} pemeriksaan gagal.`}</p>
    <ul>${R.rows.map(r=>`<li class="${r.ok?'ok':'bad'}"><span>${r.ok?'✓':'✗'}</span><div><b>${esc(r.label)}</b>${r.ok?'':`<small>${r.count}× · ${r.examples.map(esc).join(' · ')}</small>`}</div></li>`).join('')}</ul>
    <p class="stm">Truk paling lama tertahan ${m.maxStuckSec} dtk · jarak antre minimum ${m.minQueueGapM??'–'} m · ${m.crossdockChecks.toLocaleString('id-ID')} cek cross-dock · ${m.coldChecks} cek suhu · ${m.gateCheckins} check-in gerbang (antre maks ${m.maxQueueWaitSec} dtk) · sidik jari <code>${R.fingerprint}</code></p>
    <div class="sta"><button data-st="again">Ulangi seed ini</button><button data-st="new">Seed baru</button><button data-st="close" class="pri">Tutup</button></div>`;
  box.onclick=e=>{ const b=e.target.closest('[data-st]'); if(!b) return; const u=new URL(location.href);
    if(b.dataset.st==='again'){ u.searchParams.set('seed',String(SEED)); location.href=u.toString(); } else if(b.dataset.st==='new'){ u.searchParams.set('seed',String(Math.floor(Math.random()*1e6))); location.href=u.toString(); } else box.remove(); };
  SIM_PAUSED=false; refreshUI(true);
}
if(QS.has('selftest')) setTimeout(runSelftest,300);
/* ---------- uji XSS: ?ujixss ----------
   Menyisipkan teks berbahaya ke semua field teks yang tampil (nama, alamat, barang, sopir, pelanggan, kejadian,
   peringatan), lalu merender semua panel detail, pelacakan, tab operasi, tabel, menu site, notifikasi, pencarian,
   label 3D, dan toast. Lulus bila tidak ada elemen sisipan yang hidup dan teksnya tampil apa adanya (tidak dobel
   escape). Halaman jadi kotor setelah uji, jadi muat ulang tanpa ?ujixss. Hasil juga di window.__ujixss (Playwright). */
async function runXssTest(){
  const X=`"'><img data-xss src=x onerror="window.__xssHit=(window.__xssHit||0)+1"><b data-xss>&amp;`;
  SIM_PAUSED=true; stopCine(); select(null); window.__xssHit=0;
  const seen=new Set(), poison=(o,keys)=>{ if(!o||seen.has(o)) return; seen.add(o); for(const k of keys) if(typeof o[k]==='string') try{ o[k]+=X; }catch(_){ /* getter turunan (mis. truck.customer dari shipment): sumbernya sudah dikotori */ } };
  for(const s of [...SITES(),...Store.all('stores'),...Store.all('factories')]){ poison(s,['name','address','type']); for(const i of s.inv||[]) poison(i,['name']); }
  for(const t of Store.all('trucks')){ poison(t,['driver','plate','customer','place','ship']); poison(t.carrier,['name']); }
  for(const f of Store.all('forklifts')){ poison(f,['task','short']); if(f.drivers) poison(f.drivers,['pagi','malam']); }
  for(const p of Store.all('pallets')) poison(p,['item','lot','recv']);
  for(const p of Store.all('people')) poison(p,['name','role','doing','shift']);
  for(const d of Store.all('docks')) poison(d,['label']);
  for(const sh of Store.all('shipments')) poison(sh,['customer','origin','destination','createdAt']);
  for(const ev of Store.events) poison(ev,['text']);
  Store.emit({siteId:S_().id,siteIdx:active,text:'Kejadian uji'+X,color:'red;background:url(x)',t:simNow()});
  for(const a of ALERTS.values()){ poison(a,['title','detail','doneLabel']); for(const x of a.actions||[]) poison(x,['label']); }
  for(const a of ALERT_LOG) poison(a,['title','doneLabel']);
  const views=[], step=async(name,fn)=>{ try{ fn(); views.push(name); }catch(e){ views.push(name+' (galat: '+e.message+')'); } await new Promise(r=>setTimeout(r,0)); };
  for(let i=0;i<SITES().length;i++) await step('gudang '+SITES()[i].id,()=>{ switchSite(i); renderDetail(); renderTrack(); for(const tb of ['dock','fork','truck']){ tab=tb; renderOps(); } drawLabels(); });
  const one=(tb,f=()=>true)=>Store.all(tb).find(f);
  for(const [nm,r] of [['toko',one('stores')],['truk',one('trucks',t=>t.state==='docked')||one('trucks',t=>t.state!=='away')],['forklift',one('forklifts',f=>f.carryingPalletId)||one('forklifts')],['dock',one('docks',d=>d.truck)],['palet',one('pallets')],['pekerja',one('people',p=>p.siteId)],['pengiriman',one('shipments')]])
    if(r) await step(nm,()=>{ select(r,false); renderDetail(); drawLabels(); });
  select(null);
  tableOpen=true; for(const k of Object.keys(TABLES)) await step('tabel '+k,()=>{ tableTab=k; renderTable(); }); tableOpen=false; $('#tvBody').innerHTML='';
  await step('menu site',()=>$('#siteBtn').click());
  for(const nt of ['alerts','events']) await step('notifikasi '+nt,()=>{ notifTab=nt; renderNotif(); });
  await step('pencarian',()=>{ q.value='img'; renderResults(); });
  await step('toast',()=>showToast('Toast uji'+X,'red;background:url(x)'));
  await step('menu waktu',()=>renderEnvMenu());
  await new Promise(r=>setTimeout(r,400));   /* onerror gambar rusak baru terpicu setelah browser mencoba memuatnya */
  const ui=$('#ui')||document.body, txt=document.body.innerText;
  const R={injected:document.querySelectorAll('[data-xss]').length, fired:window.__xssHit||0,
    doubleEscaped:(txt.match(/&lt;img|&amp;amp;|&quot;|&#39;/g)||[]).length, shown:(txt.split('<img data-xss').length-1), views};
  R.pass=R.injected===0&&R.fired===0&&R.doubleEscaped===0&&R.shown>0; window.__ujixss=R; try{ console.table(R); }catch(_){}
  closeMenus(); q.value=''; ui.querySelectorAll('.toast').forEach(t=>t.remove());
  const box=document.createElement('div'); box.id='selftest'; box.setAttribute('role','dialog'); box.setAttribute('aria-live','polite'); document.body.appendChild(box);
  box.innerHTML=`<div class="sth"><b>${R.pass?'✓ Lulus':'✗ Gagal'} · uji XSS</b><small>${views.length} tampilan dirender</small></div>
    <p class="${R.pass?'ok':'bad'}">${R.pass?'Tidak ada teks data yang berubah jadi elemen HTML.':'Ada teks data yang lolos tanpa escape atau ter-escape dua kali.'}</p>
    <ul><li class="${R.injected?'bad':'ok'}"><span>${R.injected?'✗':'✓'}</span><div><b>Elemen sisipan di halaman</b><small>${R.injected}</small></div></li>
    <li class="${R.fired?'bad':'ok'}"><span>${R.fired?'✗':'✓'}</span><div><b>Skrip sisipan yang jalan</b><small>${R.fired}</small></div></li>
    <li class="${R.doubleEscaped?'bad':'ok'}"><span>${R.doubleEscaped?'✗':'✓'}</span><div><b>Teks ter-escape dua kali</b><small>${R.doubleEscaped}</small></div></li>
    <li class="${R.shown?'ok':'bad'}"><span>${R.shown?'✓':'✗'}</span><div><b>Teks uji tampil apa adanya</b><small>${R.shown}×</small></div></li></ul>
    <p class="stm">Data di halaman ini sudah dikotori teks uji. Muat ulang tanpa <code>?ujixss</code> untuk kembali normal.</p>
    <div class="sta"><button data-st="close" class="pri">Tutup</button></div>`;
  box.onclick=e=>{ if(e.target.closest('[data-st]')) box.remove(); }; }
if(QS.has('ujixss')) setTimeout(runXssTest,600);
if(QS.has('ujilaporan')) setTimeout(runReportTest,600);   /* v63 */

/* ---------- v35: garis waktu & putar ulang ----------
   Perekam membaca Store setiap 0,5 dtk waktu simulasi (tidak menulis apa pun, jadi simulasi & sidik jari seed tidak berubah).
   Saat putar ulang: simulasi dijeda, field tampilan di Store diisi dari rekaman (diinterpolasi), lalu dikembalikan PERSIS
   ke nilai live saat keluar. Aksi yang mengubah operasi (arahkan truk, aksi peringatan, waktu & cuaca) diblokir selama putar ulang. */
const REC={dt:0.5,max:LOWPOWER?600:1200,t:0,acc:0,frames:[],pal:new Map(),ev:[],str:[''],smap:new Map([['',0]]),E:null};
const sid=v=>{ v=v==null?'':String(v); let i=REC.smap.get(v); if(i==null){ i=REC.str.length; REC.str.push(v); REC.smap.set(v,i); } return i; };
const TS=24, CS=7, FS=6, PS=6, KS=10, FKS=6;   /* v70: truk + 7 field pabrik, forklift pabrik FKS */
function recEnts(){ if(REC.E) return REC.E; const S=Store.all('sites'), D=[...Store.tables.docks.values()];
  REC.E={T:[...Store.tables.trucks.values()],F:[...Store.tables.forklifts.values()],P:[...Store.tables.people.values()],C:[...Store.tables.cars.values()],
    G:[...Store.tables.signals.values()],S,D,FA:Store.all('factories'),K:Store.all('factories').flatMap(F=>F.pr?F.pr.forks:[]),sIdx:new Map(S.map((x,i)=>[x.id,i])),dIdx:new Map(D.map((x,i)=>[x.id,i]))}; return REC.E; }
function capture(){ const E=recEnts(), n=E.T.length*(TS+CS)+E.F.length*FS+E.P.length*PS+E.C.length*KS+E.G.length*2+E.S.length+E.D.length+E.FA.length*2+E.K.length*FKS, d=new Float32Array(n); let k=0;
  for(const t of E.T){ const c=t.crew, L=LAMP_ST.get(t);
    d[k++]=t.pos.x; d[k++]=t.pos.z; d[k++]=t.heading; d[k++]=t.v; d[k++]=sid(t.state); d[k++]=t.doorsT||0; d[k++]=t.cabDoor||0; d[k++]=t.presence??1; d[k++]=t.rev?1:0;
    d[k++]=E.sIdx.get(t.siteId)??-1; d[k++]=t.dockId?E.dIdx.get(t.dockId)??-1:-1; d[k++]=sid(t.mode); d[k++]=t.done||0; d[k++]=t.total||0; d[k++]=t.path?t.curv||0:0; d[k++]=t.stuck||0; d[k++]=L?L.turn:0;
    d[k++]=t.facN||0; d[k++]=sid(t.fp); d[k++]=sid(t.facId); d[k++]=sid(t.fac); d[k++]=t.wbDone?1:0; d[k++]=t.kwWait?1:0; d[k++]=t.kwT||0;   /* v70: proses pabrik */
    if(c&&c.on){ d[k++]=1; d[k++]=c.x; d[k++]=c.z; d[k++]=c.h; d[k++]=c.v||0; d[k++]=sid(c.pose); d[k++]=c.y||0; } else { d[k++]=0; k+=6; } }
  for(const f of E.F){ d[k++]=f.pos.x; d[k++]=f.pos.z; d[k++]=f.heading; d[k++]=f.v||0; d[k++]=f.lift||0; d[k++]=f.rev?1:0; }
  for(const p of E.P){ d[k++]=p.pos.x; d[k++]=p.pos.z; d[k++]=p.heading; d[k++]=p.v||0; d[k++]=sid(p.pose); d[k++]=p.y||0; }
  for(const c of E.C){ d[k++]=c.p; d[k++]=c.v; d[k++]=c.active?1:0; d[k++]=c.presence??1; d[k++]=c.x; d[k++]=c.z; d[k++]=c.heading; d[k++]=c.lane; d[k++]=c.y||0; d[k++]=c.pitch||0; } /* v38: mobil bisa belok, jadi posisi & lajur direkam langsung. v65: + tinggi & kemiringan (jembatan layang) */
  for(const g of E.G){ d[k++]=sid(g.stateH); d[k++]=sid(g.stateV); }
  for(const s of E.S){ d[k++]=s.tgate?s.tgate.armT:0; }
  for(const b of E.D){ d[k++]=b.doorState==='open'?1:0; }
  for(const F of E.FA){ d[k++]=F.pr?F.pr.fg:0; d[k++]=sid(F.pr&&F.pr.state); }
  for(const f of E.K){ d[k++]=f.x; d[k++]=f.z; d[k++]=f.h; d[k++]=f.lift; d[k++]=f.carry?1:0; d[k++]=sid(f.ph); }
  return {t:REC.t,hour:Store.clock.hour,wx:Store.weather.condition,d}; }
const palKey=L=>!L?'':L.type+'|'+(L.id??'')+'|'+(L.index??'');
const palLoc=k=>{ const [type,id,idx]=k.split('|'), o={type}; if(id) o.id=id; if(idx!=='') o.index=+idx; return o; };
function recordTick(dt){ REC.t+=dt; REC.acc+=dt; if(REC.acc<REC.dt) return; REC.acc=0;
  REC.frames.push(capture()); if(REC.frames.length>REC.max) REC.frames.shift();
  for(const p of Store.tables.pallets.values()){ const k=palKey(p.location); let h=REC.pal.get(p.id); if(!h){ h=[]; REC.pal.set(p.id,h); } if(!h.length||h[h.length-1][1]!==k) h.push([REC.t,k]); }
  const t0=REC.frames[0].t; if(REC.frames.length%60===0){ for(const [id,h] of REC.pal){ while(h.length>1&&h[1][0]<=t0) h.shift(); if(!Store.tables.pallets.has(id)&&h[h.length-1][0]<t0) REC.pal.delete(id); } while(REC.ev.length&&REC.ev[0].rt<t0) REC.ev.shift(); } }
Store.on(ev=>{ if(!RP.on) REC.ev.push({rt:REC.t,ev}); });
/* tulis satu keadaan ke Store; A,B = frame, a = bobot interpolasi */
function applyRec(A,B,a){ const E=recEnts(), d=A.d, e=(B||A).d; let k=0; const L=(i)=>d[i]+(e[i]-d[i])*a, LH=(i)=>d[i]+angDiff(d[i],e[i])*a;
  RP.turn.clear();
  for(const t of E.T){ const same=d[k+9]===e[k+9]&&Math.hypot(e[k]-d[k],e[k+1]-d[k+1])<25, w=same?a:0, Li=i=>d[i]+(e[i]-d[i])*w;
    t.pos.x=Li(k); t.pos.z=Li(k+1); t.heading=same?d[k+2]+angDiff(d[k+2],e[k+2])*w:d[k+2]; t.v=Li(k+3); t.state=REC.str[d[k+4]]; t.doorsT=Li(k+5); t.cabDoor=Li(k+6); t.presence=Li(k+7); t.rev=!!d[k+8];
    const si=d[k+9]; if(si>=0) t.siteId=E.S[si].id; const di=d[k+10]; t.dockId=di>=0?E.D[di].id:null; t.mode=REC.str[d[k+11]]; t.done=d[k+12]; t.total=d[k+13]; t.curv=d[k+14]; t.stuck=d[k+15]; RP.turn.set(t,d[k+16]);
    t.facN=d[k+17]; t.fp=REC.str[d[k+18]]; t.facId=REC.str[d[k+19]]; t.fac=REC.str[d[k+20]]; t.wbDone=!!d[k+21]; t.kwWait=!!d[k+22]; t.kwT=d[k+23]; k+=TS;
    const c=t.crew; if(c){ c.on=!!d[k]; if(c.on){ c.x=Li(k+1); c.z=Li(k+2); c.h=same?d[k+3]+angDiff(d[k+3],e[k+3])*w:d[k+3]; c.v=d[k+4]; c.pose=REC.str[d[k+5]]||undefined; c.y=d[k+6]; } } k+=CS; }
  for(const f of E.F){ f.pos.x=L(k); f.pos.z=L(k+1); f.heading=LH(k+2); f.v=d[k+3]; f.lift=L(k+4); f.rev=!!d[k+5]; k+=FS; }
  for(const p of E.P){ const jump=Math.hypot(e[k]-d[k],e[k+1]-d[k+1])>6, w=jump?0:a; p.pos.x=d[k]+(e[k]-d[k])*w; p.pos.z=d[k+1]+(e[k+1]-d[k+1])*w; p.heading=d[k+2]+angDiff(d[k+2],e[k+2])*w; p.v=d[k+3]; p.pose=REC.str[d[k+4]]||undefined; p.y=d[k+5]; k+=PS; }
  for(const c of E.C){ const jump=Math.hypot(e[k+4]-d[k+4],e[k+5]-d[k+5])>8, w=jump?0:a; c.p=d[k]; c.v=d[k+1]; c.active=!!d[k+2]; c.presence=d[k+3];
    c.x=d[k+4]+(e[k+4]-d[k+4])*w; c.z=d[k+5]+(e[k+5]-d[k+5])*w; c.heading=d[k+6]+angDiff(d[k+6],e[k+6])*w; c.lane=d[k+7]; c.y=d[k+8]+(e[k+8]-d[k+8])*w; c.pitch=d[k+9]+(e[k+9]-d[k+9])*w; k+=KS; }
  for(const g of E.G){ g.stateH=REC.str[d[k]]; g.stateV=REC.str[d[k+1]]; k+=2; }
  for(const s of E.S){ if(s.tgate) s.tgate.armT=L(k); k++; }
  for(const b of E.D){ b.doorState=d[k]?'open':'closed'; k++; }
  for(const F of E.FA){ if(F.pr){ F.pr.fg=d[k]; F.pr.state=REC.str[d[k+1]]; } k+=2; }
  for(const f of E.K){ const jump=Math.hypot(e[k]-d[k],e[k+1]-d[k+1])>6, w=jump?0:a; f.x=d[k]+(e[k]-d[k])*w; f.z=d[k+1]+(e[k+1]-d[k+1])*w; f.h=d[k+2]+angDiff(d[k+2],e[k+2])*w; f.lift=d[k+3]+(e[k+3]-d[k+3])*w; f.carry=!!d[k+4]; f.ph=REC.str[d[k+5]]; k+=FKS; }
  Store.clock.hour=A.hour+(B&&Math.abs(B.hour-A.hour)<1?(B.hour-A.hour)*a:0); if(Store.weather.condition!==A.wx) Store.weather={condition:A.wx,...WEATHER[A.wx]}; }
function applyPallets(T){ RP.hide.clear();
  for(const p of Store.tables.pallets.values()){ const h=REC.pal.get(p.id); let k=null; if(h) for(let i=h.length-1;i>=0;i--) if(h[i][0]<=T+1e-6){ k=h[i][1]; break; }
    if(k==null){ RP.hide.add(p.id); continue; } if(palKey(p.location)!==k) p.location=palLoc(k); } }
/* cadangan nilai live yang PERSIS (bukan Float32 rekaman) untuk setiap field yang ditulis applyRec */
function rpBackup(){ const E=recEnts(), B=[], keep=(o,ks)=>{ if(o) for(const k of ks) B.push([o,k,o[k],Object.prototype.hasOwnProperty.call(o,k)]); };
  for(const t of E.T){ keep(t.pos,['x','z']); keep(t,['heading','v','state','doorsT','cabDoor','presence','rev','siteId','dockId','mode','done','total','curv','stuck','facN','fp','facId','fac','wbDone','kwWait','kwT']); keep(t.crew,['on','x','z','h','v','pose','y']); }
  for(const f of E.F){ keep(f.pos,['x','z']); keep(f,['heading','v','lift','rev']); }
  for(const p of E.P){ keep(p.pos,['x','z']); keep(p,['heading','v','pose','y']); }
  for(const c of E.C) keep(c,['p','v','active','presence','x','z','heading','lane','y','pitch']);
  for(const g of E.G) keep(g,['stateH','stateV']);
  for(const st of E.S) keep(st.tgate,['armT']);
  for(const b of E.D) keep(b,['doorState']);
  for(const F of E.FA) keep(F.pr,['fg','state']);
  for(const f of E.K) keep(f,['x','z','h','lift','carry','ph']);
  return B; }
function rpSpan(){ const F=REC.frames; return F.length?{t0:F[0].t,t1:F[F.length-1].t}:null; }
function rpSeek(T){ const F=REC.frames, sp=rpSpan(); if(!sp) return; T=clamp(T,sp.t0,sp.t1); RP.T=T;
  const i=clamp(Math.floor((T-sp.t0)/REC.dt),0,F.length-1), A=F[i], B=F[Math.min(i+1,F.length-1)], a=B.t>A.t?clamp((T-A.t)/(B.t-A.t),0,1):0;
  applyRec(A,B,a); applyPallets(T); }
function enterReplay(){ if(RP.on||SIM_PAUSED) return; const sp=rpSpan(); if(!sp||sp.t1-sp.t0<15){ showToast('Rekaman belum cukup. Tunggu beberapa detik lagi.','#B76E00'); return; }
  stopCine(); closeMenus&&closeMenus();
  RP.live={bak:rpBackup(),pal:new Map([...Store.tables.pallets.values()].map(p=>[p.id,p.location])),clock:{...Store.clock},wx:Store.weather};
  RP.on=true; RP.play=true; RP.speed=1; document.body.classList.add('replay'); $('#replayBar').hidden=false; $('#replayBtn').setAttribute('aria-pressed','true');
  rpBuildMarks(); rpSeek(Math.max(sp.t0,sp.t1-60)); rpUI(true); refreshUI(true); }
function exitReplay(){ if(!RP.on) return; const L=RP.live;
  for(const [o,key,v,had] of L.bak){ if(had) o[key]=v; else delete o[key]; } for(const p of Store.tables.pallets.values()){ const o=L.pal.get(p.id); if(o) p.location=o; }
  Object.assign(Store.clock,L.clock); Store.weather=L.wx; RP.hide.clear(); RP.turn.clear(); RP.on=false; RP.live=null;
  document.body.classList.remove('replay'); $('#replayBar').hidden=true; $('#replayBtn').setAttribute('aria-pressed','false'); refreshUI(true); }
function rpStep(rdt){ if(!RP.play) return; const sp=rpSpan(); let T=RP.T+rdt*RP.speed; if(T>=sp.t1){ T=sp.t1; RP.play=false; rpUI(true); } rpSeek(T); }
const rpAgo=s=>{ s=Math.max(0,Math.round(s)); const m=Math.floor(s/60), r=s%60; return s<1?'ujung rekaman':(m?m+' mnt ':'')+(r||!m?r+' dtk':'')+' lalu'; };
function rpUI(full){ const sp=rpSpan(); if(!sp||!RP.on) return; const r=$('#rpRange'); r.min=sp.t0; r.max=sp.t1; if(document.activeElement!==r||full) r.value=RP.T;
  $('#rpClock').textContent=hms(Store.clock.hour); $('#rpAgo').textContent=rpAgo(sp.t1-RP.T); $('#rpLen').textContent=`Rekaman ${Math.round((sp.t1-sp.t0)/60)} menit`;
  const pct=(sp.t1>sp.t0?(RP.T-sp.t0)/(sp.t1-sp.t0):1)*100; $('#rpFill').style.width=pct+'%';
  $('#rpPlay').innerHTML=RP.play?'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>':'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l11.6-7.2a1 1 0 0 0 0-1.72L8.5 3.94A1 1 0 0 0 7 4.8z"/></svg>';
  $('#rpPlay').setAttribute('aria-label',RP.play?'Jeda':'Putar');
  if(full) for(const b of document.querySelectorAll('#rpSpeed button')) b.setAttribute('aria-pressed',String(+b.dataset.sp===RP.speed));
  $('#replayBar').classList.toggle('atEnd',sp.t1-RP.T<0.6); if(RP.markSite!==active){ RP.markSite=active; rpBuildMarks(); } }
/* penanda kejadian di garis waktu: warna = warna kejadian, klik = lompat 3 dtk sebelum kejadian */
function rpBuildMarks(){ const sp=rpSpan(), box=$('#rpMarks'); if(!sp) return; const W=sp.t1-sp.t0||1, cur=S_();
  box.innerHTML=REC.ev.filter(x=>x.rt>=sp.t0&&x.rt<=sp.t1).slice(-160).map(x=>{ const mine=!cur||x.ev.siteId===cur.id;
    return `<button class="rpm${mine?'':' dim'}" style="left:${((x.rt-sp.t0)/W*100).toFixed(2)}%;--c:${cssColor(x.ev.color||'#2E5BFF')}" data-rt="${x.rt}" data-ref="${esc(x.ev.ref||'')}" data-tip="${esc(hm(x.ev.t))} · ${esc(x.ev.siteId||'')}|${esc(x.ev.text)}" aria-label="${esc(x.ev.text)}"></button>`; }).join(''); }
/* aksi yang mengubah operasi diblokir saat putar ulang supaya keadaan live tidak tercampur keadaan masa lalu */
const RP_MSG='Sedang putar ulang. Kembali ke live untuk mengubah operasi.';
{ const _sd=setTruckDest, _ra=runAlert, _sw=setWeather, _st=setTimeMode;
  setTruckDest=(...a)=>RP.on?RP_MSG:_sd(...a); runAlert=(...a)=>RP.on?{msg:RP_MSG}:_ra(...a);
  setWeather=(...a)=>RP.on?showToast(RP_MSG,'#B76E00'):_sw(...a); setTimeMode=(...a)=>RP.on?showToast(RP_MSG,'#B76E00'):_st(...a); }
$('#replayBtn').onclick=e=>{ e.stopPropagation(); RP.on?exitReplay():enterReplay(); };
$('#rpLive').onclick=exitReplay;
$('#rpPlay').onclick=()=>{ const sp=rpSpan(); if(!RP.play&&sp&&sp.t1-RP.T<0.6) rpSeek(Math.max(sp.t0,sp.t1-60)); RP.play=!RP.play; rpUI(true); };
$('#rpBack').onclick=()=>{ rpSeek(RP.T-10); rpUI(true); };
$('#rpFwd').onclick=()=>{ rpSeek(RP.T+10); rpUI(true); };
$('#rpRange').addEventListener('input',e=>{ RP.drag=true; rpSeek(+e.target.value); rpUI(); });
$('#rpRange').addEventListener('change',()=>{ RP.drag=false; });
$('#rpSpeed').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; RP.speed=+b.dataset.sp; rpUI(true); };
$('#rpMarks').onclick=e=>{ const b=e.target.closest('.rpm'); if(!b) return; rpSeek(+b.dataset.rt-3); RP.play=true; const r=b.dataset.ref&&Store.find(b.dataset.ref); if(r) select(r,true); rpUI(true); };
$('#rpMarks').addEventListener('pointerover',e=>{ const b=e.target.closest('.rpm'); if(!b) return; const [h,txt]=b.dataset.tip.split('|'), bb=b.getBoundingClientRect();
  tipEl.firstChild.textContent=h; tipEl.lastChild.textContent=txt||'';   /* data-tip sudah di-decode browser: jangan kembali ke innerHTML */ tipEl.style.left=Math.min(innerWidth-260,Math.max(8,bb.left-110))+'px'; tipEl.style.top=(bb.top-64)+'px'; tipEl.classList.add('show'); });
$('#rpMarks').addEventListener('pointerout',()=>tipEl.classList.remove('show'));
addEventListener('keydown',e=>{ if(!RP.on||document.activeElement===q) return;
  if(e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); exitReplay(); }
  else if(e.key===' '){ e.preventDefault(); $('#rpPlay').click(); }
  else if(e.key==='ArrowLeft'&&document.activeElement!==$('#rpRange')){ rpSeek(RP.T-5); rpUI(true); }
  else if(e.key==='ArrowRight'&&document.activeElement!==$('#rpRange')){ rpSeek(RP.T+5); rpUI(true); } },true);

/* ---------- v36: suara suasana (WebAudio sintetis, tanpa file audio) ----------
   Dengung kota, hujan, angin, guntur, bip mundur truk terdekat, gemuruh & klakson KRL, kicau burung pagi, jangkrik malam.
   Volume mengikuti jarak sumber ke titik pandang kamera dan tingkat zoom. Default mati; status disimpan di browser. */
const SND={on:false,ctx:null,n:{},lastFlash:0,trainPh:['',''],birdT:3};
try{ SND.want=localStorage.getItem('lumbung.sound')==='1'; }catch(_){}
function sndInit(){ if(SND.ctx) return SND.ctx; const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null; const c=new AC(); SND.ctx=c;
  const master=c.createGain(); master.gain.value=0; master.connect(c.destination); SND.master=master;
  const buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate), d=buf.getChannelData(0); let b=0; for(let i=0;i<d.length;i++){ d[i]=Math.random()*2-1; } SND.noise=buf;
  const bro=c.createBuffer(1,c.sampleRate*2,c.sampleRate), e=bro.getChannelData(0); for(let i=0;i<e.length;i++){ b=(b+0.02*(Math.random()*2-1))/1.02; e[i]=b*3.5; } SND.brown=bro;
  const loop=(bufr,filters,gain)=>{ const src=c.createBufferSource(); src.buffer=bufr; src.loop=true; let node=src; for(const f of filters){ node.connect(f); node=f; } const g=c.createGain(); g.gain.value=0; node.connect(g); g.connect(master); src.start(); return g; };
  const flt=(type,f,q=0.7)=>{ const x=c.createBiquadFilter(); x.type=type; x.frequency.value=f; x.Q.value=q; return x; };
  SND.n.city=loop(SND.brown,[flt('lowpass',380)]); SND.n.rain=loop(SND.noise,[flt('highpass',1400),flt('lowpass',7000)]);
  SND.n.wind=loop(SND.noise,[flt('bandpass',480,0.6)]); SND.n.train=loop(SND.brown,[flt('lowpass',140)]);
  SND.n.cricket=loop(SND.noise,[flt('bandpass',4600,18)]);
  { const o=c.createOscillator(); o.type='square'; o.frequency.value=1150; const f=flt('lowpass',2400), g=c.createGain(); g.gain.value=0; o.connect(f); f.connect(g); g.connect(master); o.start(); SND.n.beep=g; }
  return c; }
function sndSet(g,v,t=0.25){ if(g) g.gain.setTargetAtTime(v,SND.ctx.currentTime,t); }
function sndOneShot(kind,vol=1,delay=0){ const c=SND.ctx; if(!c||vol<0.01) return; const t0=c.currentTime+delay;
  if(kind==='thunder'){ const s=c.createBufferSource(); s.buffer=SND.brown; const f=c.createBiquadFilter(); f.type='lowpass'; f.frequency.value=220; const g=c.createGain();
    g.gain.setValueAtTime(0,t0); g.gain.linearRampToValueAtTime(0.9*vol,t0+0.08); g.gain.exponentialRampToValueAtTime(0.001,t0+3.2); s.connect(f); f.connect(g); g.connect(SND.master); s.start(t0); s.stop(t0+3.3); }
  else if(kind==='horn'){ for(const fr of [349,440]){ const o=c.createOscillator(); o.type='sawtooth'; o.frequency.value=fr; const f=c.createBiquadFilter(); f.type='lowpass'; f.frequency.value=1300; const g=c.createGain();
      g.gain.setValueAtTime(0,t0); g.gain.linearRampToValueAtTime(0.09*vol,t0+0.05); g.gain.setValueAtTime(0.09*vol,t0+0.9); g.gain.linearRampToValueAtTime(0,t0+1.15); o.connect(f); f.connect(g); g.connect(SND.master); o.start(t0); o.stop(t0+1.2); } }
  else if(kind==='chime'){ [659,523,587,392].forEach((fr,i)=>{ const o=c.createOscillator(); o.type='sine'; o.frequency.value=fr; const g=c.createGain(), t=t0+i*0.42;
      g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.12*vol,t+0.02); g.gain.exponentialRampToValueAtTime(0.001,t+1.1); o.connect(g); g.connect(SND.master); o.start(t); o.stop(t+1.2); }); }
  else if(kind==='flutter'){ /* v42: kepak sayap merpati yang kabur */ const sr=c.createBufferSource(); sr.buffer=SND.noise; const f=c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1100; f.Q.value=0.7; const g=c.createGain(); g.gain.setValueAtTime(0,t0);
    for(let i=0;i<9;i++){ const tt=t0+i*0.085, a=0.16*vol*(1-i/10); g.gain.linearRampToValueAtTime(a,tt+0.02); g.gain.linearRampToValueAtTime(a*0.15,tt+0.07); } g.gain.linearRampToValueAtTime(0,t0+0.85); sr.connect(f); f.connect(g); g.connect(SND.master); sr.start(t0); sr.stop(t0+0.9); }
  else if(kind==='bird'){ const o=c.createOscillator(); o.type='sine'; const g=c.createGain(), f0=2600+Math.random()*1400, n=2+Math.floor(Math.random()*3);
    for(let i=0;i<n;i++){ const t=t0+i*0.13; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f0*1.35,t+0.07); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.035*vol,t+0.015); g.gain.linearRampToValueAtTime(0,t+0.09); }
    o.connect(g); g.connect(SND.master); o.start(t0); o.stop(t0+n*0.13+0.1); } }
function setSound(on){ SND.want=on; try{ localStorage.setItem('lumbung.sound',on?'1':'0'); }catch(_){}
  $('#soundBtn').setAttribute('aria-pressed',String(on)); if(on){ const c=sndInit(); if(!c){ showToast('Browser ini tidak mendukung suara','#B76E00'); return; } c.resume&&c.resume(); }
  SND.on=on&&!!SND.ctx; if(SND.master) sndSet(SND.master,on?0.7:0,0.3); }
$('#soundBtn').onclick=e=>{ e.stopPropagation(); setSound(!SND.want); if(SND.want) showToast('Suara suasana menyala · M untuk matikan','#2E5BFF'); };
$('#soundBtn').setAttribute('aria-pressed',String(!!SND.want));
/* browser butuh interaksi pengguna sebelum audio boleh berbunyi */
addEventListener('pointerdown',()=>{ if(SND.want&&!SND.on) setSound(true); },{once:true,capture:true});
addEventListener('keydown',e=>{ if((e.key==='m'||e.key==='M')&&!e.ctrlKey&&!e.metaKey&&document.activeElement!==q&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))) setSound(!SND.want); });
function sndTick(dt){ if(!SND.on||!SND.ctx) return; const T=cam.target, H=82/cam.zoom, near=clamp((cam.zoom-0.4)/1.6,0,1);
  const dist=(x,z)=>Math.hypot(x-T.x,z-T.z,H*0.6), fall=(d,r)=>clamp(1-d/r,0,1);
  const w=Store.weather.condition, hour=Store.clock.hour, night=hour<5||hour>=19;
  sndSet(SND.n.city,(CLEAN?0.05:0.09)*(0.4+WX.density*0.8)*(0.6+0.4*near)*(RP.on?0.6:1),0.8);
  sndSet(SND.n.rain,(ENV.rain||0)*0.32,0.6);
  sndSet(SND.n.wind,(w==='sandstorm'?0.5:w==='storm'?0.28:(Store.weather.windKmh||8)>30?0.12:0.015),1.2);
  sndSet(SND.n.cricket,night&&w!=='rain'&&w!=='storm'?0.05*(0.5+0.5*Math.sin(performance.now()/180)):0,0.05);
  if(ENV.flash>0.9&&SND.lastFlash<0.5) sndOneShot('thunder',0.8,0.5+Math.random()*1.2); SND.lastFlash=ENV.flash;
  /* bip mundur: truk mundur terdekat */
  let best=0; for(const [t,L] of LAMP_ST){ if(!L.truck||!L.rev) continue; const s=t.site; if(!s) continue; best=Math.max(best,fall(dist(t.pos.x+s.ox,t.pos.z+s.oz),70)); }
  const on=(performance.now()%900)<450; sndSet(SND.n.beep,best*0.05*(on?1:0),0.012);
  /* KRL: gemuruh, klakson saat berangkat, bel stasiun saat tiba */
  let tr=0; RAIL.trains.forEach((t,i)=>{ if(!t.st) return; const ph=t.st.ph, d=dist(clamp(T.x,t.x-80,t.x+80),t.z);
    if(ph!=='luar'&&ph!=='berhenti') tr=Math.max(tr,fall(d,260)*(0.3+0.7*t.st.v/RAIL.v));
    if(ph!==SND.trainPh[i]){ if(ph==='berangkat') sndOneShot('horn',fall(d,320)); if(ph==='berhenti') sndOneShot('chime',fall(dist(RAIL.stX,RAIL.z),260)); SND.trainPh[i]=ph; } });
  sndSet(SND.n.train,tr*0.5,0.4);
  /* burung pagi saat cerah */
  SND.birdT-=dt; if(SND.birdT<=0){ SND.birdT=1.5+Math.random()*4; if(hour>=5.3&&hour<10&&(w==='clear'||w==='cloudy')) sndOneShot('bird',0.6+0.4*near); } }

/* ---------- v36: mode foto ---------- */
const PHOTO={on:false};
function startPhoto(){ if(PHOTO.on) return; stopCine(); if(RP.on) exitReplay(); closeMenus&&closeMenus(); $('#envMenu').hidden=true; select(null); PHOTO.on=true; document.body.classList.add('photo'); }
function stopPhoto(){ if(!PHOTO.on) return; PHOTO.on=false; document.body.classList.remove('photo','photo-labels'); $('#pbLabels').setAttribute('aria-pressed','false'); }
function takePhoto(){ renderFrame(); const src=renderer.domElement, W=src.width, H=src.height, cv=document.createElement('canvas'); cv.width=W; cv.height=H; const x=cv.getContext('2d');
  x.drawImage(src,0,0); const s=S_(), k=Math.max(1,W/1600), pad=28*k;
  const g=x.createLinearGradient(0,H-150*k,0,H); g.addColorStop(0,'rgba(10,15,40,0)'); g.addColorStop(1,'rgba(10,15,40,.55)'); x.fillStyle=g; x.fillRect(0,H-150*k,W,150*k);
  const L=64*k; drawLogo(x,pad+L/2,H-pad-L/2+4*k,L); const tx=pad+L+14*k; /* v42.2: logo di keterangan foto */
  x.fillStyle='#fff'; x.font=`800 ${30*k}px "Plus Jakarta Sans",system-ui,sans-serif`; x.textBaseline='alphabetic'; x.fillText('Lumbung',tx,H-pad-30*k);
  x.font=`600 ${17*k}px "Plus Jakarta Sans",system-ui,sans-serif`; x.fillStyle='rgba(255,255,255,.85)';
  x.fillText(T(`${s.name} · ${hhmm(Store.clock.hour)} · ${Store.weather.label}`),tx,H-pad);
  x.textAlign='right'; x.fillStyle='rgba(255,255,255,.7)'; x.fillText('lumbung.fusionify.id',W-pad,H-pad);
  const a=document.createElement('a'); a.download=`lumbung-${s.id}-${hhmm(Store.clock.hour).replace(':','')}.png`; a.href=cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
  const f=$('#photoFlash'); f.classList.add('on'); requestAnimationFrame(()=>requestAnimationFrame(()=>f.classList.remove('on'))); showToast('Foto disimpan ke folder unduhan','#16A34A'); }
{ const _select=select; select=(r,...a)=>PHOTO.on&&r?null:_select(r,...a); } /* mode foto: klik peta tidak memilih objek */
$('#pbShot').onclick=e=>{ e.stopPropagation(); takePhoto(); };
$('#pbExit').onclick=e=>{ e.stopPropagation(); stopPhoto(); };
$('#pbLabels').onclick=e=>{ e.stopPropagation(); const on=!document.body.classList.contains('photo-labels'); document.body.classList.toggle('photo-labels',on); e.currentTarget.setAttribute('aria-pressed',String(on)); };
addEventListener('keydown',e=>{ const ae=document.activeElement; if(ae===q||(ae&&/INPUT|TEXTAREA/.test(ae.tagName))||e.ctrlKey||e.metaKey) return;
  if(e.key==='p'||e.key==='P'){ PHOTO.on?stopPhoto():startPhoto(); }
  else if(PHOTO.on&&e.key==='Escape'){ e.preventDefault(); stopPhoto(); }
  else if(PHOTO.on&&e.key==='Enter'){ e.preventDefault(); takePhoto(); } });
let last=performance.now(), uiT=0, fno=0, tiltB=-1; const simAcc=new Map();
/* ---------- v67: bloom lampu malam (hanya tampilan; simulasi & sidik jari tidak berubah) ----------
   Adegan digambar langsung ke layar seperti biasa, lalu hasilnya disalin ke tekstur (v73, dulu lewat render target), jadi
   tanpa bloom hasilnya identik. Lalu: bright pass (bagian yang hampir putih: lampu jalan, dock, lampu kendaraan, jendela malam) ke ½
   resolusi, blur gauss terpisah di ½ (pendar dekat) dan ¼ (pendar lebar), lalu digabung dengan campuran "screen".
   Kekuatan ikut faktor malam ENV.cur.n; siang hari jalur ini dilewati sepenuhnya (render langsung, tanpa biaya).
   Pilihan: ?bloom=0|1 > localStorage 'lumbung.bloom' ('1'|'0') > otomatis (mati di ponsel/LOWP/Mode Ringan).
   Performa adaptif mematikan bloom otomatis lebih dulu sebelum menurunkan resolusi. */
const BLOOM={pref:'auto', perfOff:false, k:0, w:0, h:0, rt:null, A:null, B:null, C:null, D:null, M:null, q:null, sc:new THREE.Scene(), cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1), v:new THREE.Vector2()};
try{ const p=localStorage.getItem('lumbung.bloom'); BLOOM.pref=p==='1'?'on':p==='0'?'off':'auto'; }catch(_){}
function bloomWant(){ const q=QS.get('bloom'); if(q==='0') return false; if(q==='1') return true;
  return BLOOM.pref==='on'?true:BLOOM.pref==='off'?false:!LOWP&&!BLOOM.perfOff; }
function bloomInit(){
  const o={format:THREE.RGBAFormat,depthBuffer:false,stencilBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
  for(const k of ['A','B','C','D']) BLOOM[k]=new THREE.WebGLRenderTarget(1,1,o);
  const vs='varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }';
  const mk=(fs,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,depthTest:false,depthWrite:false,toneMapped:false});
  BLOOM.M={
    bright:mk(`uniform sampler2D t; uniform vec2 px; uniform float th; varying vec2 vUv;
      vec3 f(vec2 o){ vec3 c=texture2D(t,vUv+o*px).rgb; float l=max(c.r,max(c.g,c.b)); return c*smoothstep(th,th+0.22,l); }
      void main(){ gl_FragColor=vec4((f(vec2(-0.5,-0.5))+f(vec2(0.5,-0.5))+f(vec2(-0.5,0.5))+f(vec2(0.5,0.5)))*0.25,1.0); }`,
      {t:{value:null},px:{value:new THREE.Vector2()},th:{value:0.76}}),
    blur:mk(`uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
      void main(){ vec3 c=texture2D(t,vUv).rgb*0.2270270;
        c+=(texture2D(t,vUv+d*1.3846154).rgb+texture2D(t,vUv-d*1.3846154).rgb)*0.3162162;
        c+=(texture2D(t,vUv+d*3.2307692).rgb+texture2D(t,vUv-d*3.2307692).rgb)*0.0702703; gl_FragColor=vec4(c,1.0); }`,
      {t:{value:null},d:{value:new THREE.Vector2()}}),
    mix:mk(`uniform sampler2D tA,tB; uniform float s; varying vec2 vUv;
      void main(){ gl_FragColor=vec4(min((texture2D(tA,vUv).rgb*0.85+texture2D(tB,vUv).rgb*1.25)*s,vec3(1.0)),1.0); }`,
      {tA:{value:null},tB:{value:null},s:{value:0}})};
  /* campuran "screen" langsung di atas layar: hasil = bloom·(1−layar) + layar */
  Object.assign(BLOOM.M.mix,{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneMinusDstColorFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});
  BLOOM.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),BLOOM.M.mix); BLOOM.q.frustumCulled=false; BLOOM.sc.add(BLOOM.q); }
function bloomPass(mat,dst){ BLOOM.q.material=mat; renderer.setRenderTarget(dst); renderer.render(BLOOM.sc,BLOOM.cam); }
/* dipanggil sekali per frame sebelum renderFrame: menaikkan/menurunkan kekuatan dengan halus */
function bloomTick(dt){ const n=ENV.cur?ENV.cur.n:0, want=bloomWant()&&!SIM_PAUSED;
  const tgt=want?Math.max(0,Math.min(1,(n-0.22)/0.5)):0; BLOOM.k+=(tgt-BLOOM.k)*(1-Math.exp(-dt*3)); if(BLOOM.k<0.004&&tgt===0) BLOOM.k=0; }
let SH_N=1, SH_K=2;
function renderFrame(){ camera.updateMatrixWorld(); _fm4.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); _frus.setFromProjectionMatrix(_fm4);
  if(TILED.length&&!CLEAN) tileCull(_frus); poolCull(_frus); meshCull(_frus);   /* v72 & v74: hanya yang terlihat kamera yang dikirim ke GPU */
  if(LOWP&&renderer.shadowMap.enabled){ renderer.shadowMap.autoUpdate=false; if((SH_N=(SH_N+1)%SH_K)===0) renderer.shadowMap.needsUpdate=true; }   /* v82: di HP peta bayangan digambar tiap dua frame (tiga bila HP kewalahan) */
  const s=BLOOM.k; renderer.setRenderTarget(null); renderer.render(scene,camera); if(s<=0.004) return;
  if(!BLOOM.q) bloomInit(); renderer.getDrawingBufferSize(BLOOM.v); const W=BLOOM.v.x|0, H=BLOOM.v.y|0;
  if(W!==BLOOM.w||H!==BLOOM.h){ BLOOM.w=W; BLOOM.h=H; if(BLOOM.rt) BLOOM.rt.dispose(); BLOOM.rt=new THREE.FramebufferTexture(W,H); BLOOM.rt.minFilter=BLOOM.rt.magFilter=THREE.LinearFilter; const w2=Math.max(1,W>>1), h2=Math.max(1,H>>1), w4=Math.max(1,W>>2), h4=Math.max(1,H>>2);
    BLOOM.A.setSize(w2,h2); BLOOM.B.setSize(w2,h2); BLOOM.C.setSize(w4,h4); BLOOM.D.setSize(w4,h4); }
  const M=BLOOM.M, w2=BLOOM.A.width, h2=BLOOM.A.height, w4=BLOOM.C.width, h4=BLOOM.C.height;
  renderer.copyFramebufferToTexture(BLOOM.rt);
  M.bright.uniforms.t.value=BLOOM.rt; M.bright.uniforms.px.value.set(1/W,1/H); bloomPass(M.bright,BLOOM.A);
  const bl=M.blur.uniforms; bl.t.value=BLOOM.A.texture; bl.d.value.set(1/w2,0); bloomPass(M.blur,BLOOM.B);
  bl.t.value=BLOOM.B.texture; bl.d.value.set(0,1/h2); bloomPass(M.blur,BLOOM.A);
  bl.t.value=BLOOM.A.texture; bl.d.value.set(1.6/w4,0); bloomPass(M.blur,BLOOM.C);
  bl.t.value=BLOOM.C.texture; bl.d.value.set(0,1.6/h4); bloomPass(M.blur,BLOOM.D);
  const mu=M.mix.uniforms; mu.tA.value=BLOOM.A.texture; mu.tB.value=BLOOM.D.texture; mu.s.value=s*0.9;
  renderer.autoClear=false; bloomPass(M.mix,null); renderer.autoClear=true; }
/* ---------- performa adaptif ----------
   1) Batas 60 fps: layar 90/120 Hz tidak perlu menggambar dua kali lebih sering (hemat baterai & panas di ponsel/laptop).
   2) Resolusi dinamis: bila rata-rata frame > 26 ms (di bawah ±38 fps) selama 2 dtk, resolusi render turun 0,25 langkah
      (paling rendah 1× di desktop & Mode Ringan, 1,25× di ponsel; v82: dikembalikan bila tidak terbukti lebih cepat). Bila sudah di batas bawah dan masih berat, peta bayangan diperkecil.
      Saat ringan lagi (< 20 ms tiga kali berturut-turut), resolusi naik kembali sampai bawaan perangkat.
   ?hq mematikan penyesuaian otomatis (untuk foto/rekaman). Status terakhir di window.__perf. */
const PERF={off:QS.has('hq'), base:renderer.getPixelRatio(), min:Math.min(renderer.getPixelRatio(),LOWP&&!LIGHT.on?1.25:1), acc:0, n:0, t:0, fast:0, drawn:0};
PERF.pr=PERF.base;
function perfSetPR(pr){ PERF.pr=pr; renderer.setPixelRatio(pr); resize(); }
function perfTick(rdt){ if(PERF.off||SIM_PAUSED||document.hidden||rdt>0.25) return; PERF.acc+=rdt; PERF.n++; PERF.t+=rdt; if(PERF.t<2) return;
  const avg=PERF.acc/PERF.n; PERF.acc=PERF.n=PERF.t=0;
  /* v82: ketajaman hanya diturunkan kalau terbukti menambah kecepatan. Di HP yang mentok di prosesor, gambar buram tidak membuat lebih lancar, jadi dikembalikan */
  if(PERF.coba){ const c=PERF.coba; PERF.coba=null; if(avg>c.avg*0.92&&avg>0.02){ PERF.kunci=true; PERF.fast=0; perfSetPR(c.pr); return; } }
  if(avg>0.026){ PERF.fast=0;
    if(BLOOM.k>0.05&&BLOOM.pref==='auto'&&!QS.get('bloom')) BLOOM.perfOff=true;   /* v67: matikan bloom otomatis dulu */
    else if(LOWP&&renderer.shadowMap.enabled&&SH_K<3) SH_K=3;   /* bayangan lebih jarang digambar: nyaris tak terlihat, beban turun */
    else if(PERF.pr>PERF.min+0.01&&!PERF.kunci){ PERF.coba={avg,pr:PERF.pr}; perfSetPR(Math.max(PERF.min,PERF.pr-0.25)); }
    else if(sun.shadow.mapSize.x>1024){ const n=sun.shadow.mapSize.x/2; sun.shadow.mapSize.set(n,n); if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map=null; } } }
  else if(avg<0.02&&PERF.pr<PERF.base-0.01){ if(++PERF.fast>=3){ PERF.fast=0; perfSetPR(Math.min(PERF.base,PERF.pr+0.25)); } }
  else PERF.fast=0;
  window.__perf={avgMs:+(avg*1000).toFixed(1),pixelRatio:PERF.pr,shadowMap:sun.shadow.mapSize.x,bloom:+BLOOM.k.toFixed(2)}; }
if(window.__L) Object.assign(window.__L,{PERF,perfTick,BLOOM,renderFrame,SMOKE,SPBU,lpBuild,lpData,runReportTest,REC,RP,recordTick,enterReplay,exitReplay,rpSeek,simFingerprint});   /* v70: + uji putar ulang */
function frame(now){
  { const nx=PERF.drawn+1000/60; if(!SIM_PAUSED&&now<nx-2){ requestAnimationFrame(frame); return; } PERF.drawn=Math.max(nx,now-1000/60); } /* jadwal 60 fps: di layar 90/120 Hz sebagian frame dilewati dengan jarak rata */
  const rdt=Math.max(0,(now-last)/1000), dt=Math.min(0.05,rdt); last=Math.max(last,now); fno++; perfTick(rdt);
  if(RP.on){ rpStep(Math.min(rdt,0.1)); if(fno%6===0) rpUI(); }
  else if(!SIM_PAUSED){
  tickClock(dt);
  SITES().forEach((s,i)=>{ if(!LOWPOWER||i===active){ simSite(s,dt); return; } const a=(simAcc.get(s.id)||0)+dt; if(fno%2===i%2){ simSite(s,Math.min(a,0.1)); simAcc.set(s.id,0); } else simAcc.set(s.id,a); });
  for(const st of stores()) simStore(st,dt);
  simCity(dt);
  recordTick(dt);
  }
  syncView(dt,now); updateWeather(Math.min(rdt,0.25),now); sndTick(Math.min(rdt,0.25));
  const k=reduceMotion?1:Math.min(1,dt*6);
  if(cine.on) stepCine(Math.min(rdt,0.1));
  else if(INV.site){ cam.phi+=(INV.phi-cam.phi)*Math.min(1,Math.min(rdt,0.1)*2.2); }
  else if(cine.phiBack){ cam.phi+=(0.66-cam.phi)*Math.min(1,dt*2); if(Math.abs(cam.phi-0.66)<0.002){ cam.phi=0.66; cine.phiBack=false; } }
  /* saat sinematik, kamera sepenuhnya diatur stepCine */
  if(!cine.on&&cam.flight){ const F=cam.flight; F.t=Math.min(1,F.t+Math.min(rdt,0.25)/F.dur); const e=ease(F.t);
    cam.target.lerpVectors(F.from,F.to,e); cam.zoom=lerp(F.z0,F.z1,e)*(F.dip?1-Math.sin(Math.PI*F.t)*0.35:1); cam.zoomGoal=F.z1; if(F.t>=1) cam.flight=null; }
  else if(!cine.on){ cam.zoom+=(cam.zoomGoal-cam.zoom)*k; if(follow&&sel&&!(sel.kind==='truck'&&sel.state==='away')){ cam.target.lerp(worldPos(sel),Math.min(1,dt*2.5)); } }
  if(!cine.on) cam.theta+=(cam.thetaGoal-cam.theta)*k;
  if(INV.site&&!cam.flight) inClamp();
  applyCam();
  /* tilt-shift ikut zoom: makin dekat, makin terasa seperti maket */
  { const tb=Math.round(clamp((cam.zoom-0.6)/0.9,0.45,1.7)*10)/10; if(tb!==tiltB){ tiltB=tb; document.documentElement.style.setProperty('--tilt',tb); } }
  camera.getWorldDirection(tmp); const dx=tmp.x,dy=tmp.y,dz=tmp.z;
  for(const h of View.holds){ h.disc.quaternion.copy(camera.quaternion); h.disc.position.set(-dx*0.45,0.78-dy*0.45,-dz*0.45); }
  if(selVis&&!reduceMotion) selVis.children[1].material.opacity=0.75+Math.sin(now/1000*4)*0.25;
  if(sel&&sel.kind==='pallet'&&!Store.get('pallets',sel.id)){ sel=null; clearSelVis(); document.body.classList.remove('has-sel'); }
  if(selVis&&sel&&sel.kind==='pallet'){ const v=View.pallets.get(sel.id); if(v&&selVis.parent!==v.mesh) v.mesh.add(selVis); }
  updateRoute();
  if(!tableOpen&&(!SIM_PAUSED||fno%20===0)){ bloomTick(Math.min(rdt,0.25)); renderFrame(); } /* saat uji mandiri, render jarang supaya uji cepat */
  drawLabels();
  uiT+=dt; if(uiT>0.5){ uiT=0; refreshUI(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
/* ---------- v40: tema terang / gelap / ikuti sistem ---------- */
function applyTheme(pref,save=true){ THEME.pref=pref; const r=document.documentElement; if(pref==='auto') delete r.dataset.theme; else r.dataset.theme=pref;
  if(save) try{ localStorage.setItem('lumbung.theme',pref); }catch(_){}
  const dk=isDark(); THEME_U.want=dk&&!LOOK.real?1:0; for(const t of THEMED) t.m.color.copy(C(tokColor(t.v)));   /* v44: gaya realistis tidak menggelapkan peta, langit & kabut tetap dari palet waktu */
  if(!LOOK.real){ const bg=cssVar('--bg'); renderer.setClearColor(new THREE.Color(bg)); scene.fog.color=C(bg); }
  const mt=document.querySelector('meta[name="theme-color"]'); if(mt) mt.content=dk?'#10162E':'#2E5BFF';
  const tb=$('#themeBtn'); if(tb){ tb.setAttribute('aria-pressed',dk); tb.title=dk?'Tema gelap aktif · klik untuk terang':'Tema terang aktif · klik untuk gelap'; }
  refreshUI(true); }
MQ_DARK.addEventListener('change',()=>{ if(THEME.pref==='auto') applyTheme('auto',false); });
/* v46: tombol bahasa ID/EN (memuat ulang halaman, teks kanvas 3D dibuat sekali saat startup) */
{ const lb=$('#langBtn'); lb.setAttribute('data-noi18n',''); lb.querySelector('b').textContent=EN?'ID':'EN'; lb.setAttribute('aria-label',EN?'Language: switch to Bahasa Indonesia':'Bahasa: ganti ke English'); lb.onclick=()=>setLang(EN?'id':'en'); }
$('#themeBtn').onclick=()=>{ applyTheme(isDark()?'light':'dark'); if(!$('#envMenu').hidden) renderEnvMenu(); showToast(isDark()?'Tema gelap aktif':'Tema terang aktif','#2E5BFF'); };
THEME_U.uDark.value=THEME_U.want=isDark()&&!LOOK.real?1:0; applyTheme(THEME.pref,false);

/* ---------- v40: tur perkenalan ---------- */
const TOUR_STEPS=[
  {title:'Selamat datang di Lumbung',body:'Pusat kendali lima gudang dan dua toko dalam satu peta 3D. Truk datang lewat tol, forklift bongkar-muat, pekerja bergantian shift, semuanya bergerak sendiri. Tur ini kira-kira satu menit.'},
  {title:'Peta 3D',body:'Seret untuk menggeser, gulir atau cubit untuk zoom. Klik truk, forklift, palet, dock, atau pekerja untuk melihat detailnya.',hint:'map'},
  {t:['.sitewrap'],title:'Pilih gudang',body:'Pindah antar gudang dari sini. Tombol panah di sebelahnya langsung ke gudang berikutnya, dan kamera terbang ke lokasinya.'},
  {t:['.kpis'],title:'Angka utama',body:'Stok, truk di lokasi, dan ketepatan waktu untuk gudang yang sedang dipilih, lengkap dengan tren singkatnya.'},
  {t:['#detail'],title:'Panel detail',body:'Isinya mengikuti apa yang dipilih: gudang, truk, forklift, palet, atau pekerja. Truk yang sedang dimuat bisa diarahkan ke toko atau gudang lain dari sini.'},
  {t:['#ops','#opsToggle'],title:'Operasi',body:'Daftar dock, forklift, dan truk beserta statusnya. Klik satu baris untuk langsung fokus ke objeknya.'},
  {t:['.mapctl'],title:'Kontrol peta',body:'Zoom, putar kamera, tampilan bersih, mode sinematik, cuaca, suara, tema, dan putar ulang 10 menit terakhir.'},
  {t:['#bell'],title:'Peringatan',body:'Truk tertahan, stok menipis, baterai forklift lemah, atau truk mogok muncul di sini, lengkap dengan tombol tindakan.'},
  {t:['#wxBtn','#stormBtn'],title:'Waktu, cuaca & tema',body:'Ubah jam dan cuaca untuk melihat dampaknya ke operasi, pilih tema terang atau gelap, buka mode foto, atau ulangi tur ini.'},
  {t:['.search'],title:'Cari apa saja',body:'Tekan / lalu ketik nomor truk, palet, pengiriman, atau nama pekerja.',bodyM:'Ketuk kaca pembesar lalu ketik nomor truk, palet, pengiriman, atau nama pekerja.'},
  {title:'Siap memantau',body:'Tur bisa diulang kapan saja dari menu Waktu & cuaca. Tekan ? untuk melihat semua pintasan keyboard. Selamat bekerja, semoga truknya tidak ada yang mogok.',bodyM:'Tur bisa diulang kapan saja dari menu Waktu & cuaca. Selamat bekerja, semoga truknya tidak ada yang mogok.'}];
const TOUR={on:false,i:0,steps:[],el:null,raf:0};
const tourVis=sel=>{ const e=document.querySelector(sel); if(!e) return null; const r=e.getBoundingClientRect(), cs=getComputedStyle(e); return r.width>4&&r.height>4&&cs.display!=='none'&&cs.visibility!=='hidden'?e:null; };
function startTour(){ if(TOUR.on||RP.on||PHOTO.on) return; stopCine(); closeMenus(); $('#envMenu').hidden=true;
  TOUR.steps=TOUR_STEPS.filter(st=>!st.t||st.t.some(tourVis)); TOUR.on=true; TOUR.i=0; document.body.classList.add('touring');
  const el=document.createElement('div'); el.id='tour'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-labelledby','tourT');
  el.innerHTML='<div class="tspot none"></div><div class="tcard"><img class="tlogo" alt="" src="'+LOGO_SRC+'"><small id="tourN"></small><h3 id="tourT"></h3><p id="tourB"></p><div class="tmap" aria-hidden="true"><span>Seret</span><span>Gulir / cubit</span><span>Klik objek</span></div><div class="tnav"><button class="tskip">Lewati</button><span></span><button class="tprev">Kembali</button><button class="tnext pri">Lanjut</button></div></div>';
  document.body.appendChild(el); TOUR.el=el;
  el.querySelector('.tskip').onclick=()=>endTour(); el.querySelector('.tprev').onclick=()=>tourGo(TOUR.i-1); el.querySelector('.tnext').onclick=()=>tourGo(TOUR.i+1);
  tourGo(0); const loop=()=>{ if(!TOUR.on) return; tourPlace(); TOUR.raf=requestAnimationFrame(loop); }; loop(); }
function tourGo(i){ if(i>=TOUR.steps.length) return endTour(); TOUR.i=Math.max(0,i); const st=TOUR.steps[TOUR.i], el=TOUR.el, n=TOUR.steps.length;
  if(st.t&&st.t[0]==='#detail'&&!sel) refreshUI(true);
  el.querySelector('#tourN').textContent=`${TOUR.i+1} dari ${n}`; el.querySelector('#tourT').textContent=st.title; el.querySelector('#tourB').textContent=(phoneUI()&&st.bodyM)||st.body;
  el.querySelector('.tmap').hidden=st.hint!=='map'; el.querySelector('.tlogo').hidden=!(TOUR.i===0||TOUR.i===n-1); el.querySelector('.tprev').hidden=TOUR.i===0;
  const nx=el.querySelector('.tnext'); nx.textContent=TOUR.i===n-1?'Selesai':TOUR.i===0?'Mulai tur':'Lanjut'; el.querySelector('.tskip').hidden=TOUR.i===n-1;
  TOUR.target=st.t?st.t.map(tourVis).find(Boolean):null; el.classList.toggle('center',!TOUR.target); tourPlace(true); nx.focus({preventScroll:true}); }
function tourPlace(){ const el=TOUR.el; if(!el) return; const sp=el.querySelector('.tspot'), cd=el.querySelector('.tcard'), vw=innerWidth, vh=innerHeight, G=16, cw=cd.offsetWidth, ch=cd.offsetHeight;
  const t=TOUR.target; if(!t||!t.isConnected){ sp.classList.add('none'); cd.style.left=Math.round((vw-cw)/2)+'px'; cd.style.top=Math.round(Math.max(G,(vh-ch)/2))+'px'; return; }
  const r=t.getBoundingClientRect(), pad=6, x=r.left-pad, y=r.top-pad, w=r.width+pad*2, h=Math.min(r.height+pad*2,vh-y-G);
  sp.classList.remove('none'); Object.assign(sp.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  /* kartu: di bawah target bila cukup ruang, lalu di atas, lalu di samping (kiri/kanan), selalu di dalam layar */
  let L,T; if(y+h+12+ch<=vh-G){ T=y+h+12; L=x+w/2-cw/2; } else if(y-12-ch>=G){ T=y-12-ch; L=x+w/2-cw/2; }
  else if(x-12-cw>=G){ L=x-12-cw; T=y+h/2-ch/2; } else { L=x+w+12; T=y+h/2-ch/2; }
  cd.style.left=Math.round(clamp(L,G,vw-cw-G))+'px'; cd.style.top=Math.round(clamp(T,G,vh-ch-G))+'px'; }
function endTour(){ if(!TOUR.on) return; TOUR.on=false; cancelAnimationFrame(TOUR.raf); document.body.classList.remove('touring'); TOUR.el&&TOUR.el.remove(); TOUR.el=null;
  try{ localStorage.setItem('lumbung.tour','1'); }catch(_){} }
addEventListener('keydown',e=>{ const ae=document.activeElement;
  if(TOUR.on){ e.stopImmediatePropagation(); if(e.key==='Escape'){ e.preventDefault(); endTour(); } else if(e.key==='ArrowRight'){ e.preventDefault(); tourGo(TOUR.i+1); } else if(e.key==='ArrowLeft'){ e.preventDefault(); tourGo(TOUR.i-1); }
    else if(e.key==='Tab'){ const bs=[...TOUR.el.querySelectorAll('button')].filter(b=>!b.hidden); const k=bs.indexOf(ae); e.preventDefault(); bs[(k+(e.shiftKey?-1:1)+bs.length)%bs.length].focus(); } return; }
  if(e.key==='?'&&ae!==q&&!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName))){ e.preventDefault(); KEYS.on?closeKeys():openKeys(); } },true); /* capture: selama tur, pintasan lain (P, M, /) tidak ikut jalan */

/* ==========================================================================
   v64 · PINTASAN KEYBOARD
   Satu penangan untuk tombol huruf/angka/panah (selain / M P ? yang sudah ada), panel daftar pintasan (?),
   dan aria-keyshortcuts di tombol. Hanya UI: tidak menyentuh simulasi.
   ========================================================================== */
const KEYS={on:false,el:null,back:null};
const KEY_GROUPS=[
  ['Peta',[['← ↑ → ↓','Geser peta'],['+ / −','Perbesar / perkecil'],['Q / E','Putar kamera ke kiri / kanan'],['H','Kembali ke tampilan awal'],['1 – 5','Pindah ke gudang ke-1 sampai ke-5']]],
  ['Gudang',[['I','Masuk / keluar gudang'],['U','Unduh laporan PDF gudang ini'],['X','Unduh laporan Excel gudang ini']]],
  ['Tampilan',[['B','Tampilan bersih'],['C','Mode sinematik'],['R','Putar ulang beberapa menit terakhir'],['P','Mode foto'],['T','Peta 3D / tabel data'],['D','Tema gelap / terang'],['M','Suara suasana']]],
  ['Panel',[['/','Cari'],['N','Notifikasi'],['W','Waktu & cuaca'],['Esc','Tutup panel atau batalkan pilihan'],['?','Buka daftar ini']]],
  ['Saat putar ulang',[['Spasi','Jeda / lanjut'],['← / →','Mundur / maju 5 detik'],['Esc','Keluar dari putar ulang']]]];
const KEY_BTN={b:'#cleanBtn',c:'#cineBtn',r:'#replayBtn',t:'#viewToggle',d:'#themeBtn',n:'#bell',w:'#wxBtn',i:'#insideBtn',q:'#rL',e:'#rR',h:'#home'};
const kbdHtml=k=>k.split(/( \/ | – )/).map(x=>x===' / '||x===' – '?`<i>${x.trim()}</i>`:`<kbd>${esc(EN&&x==='Spasi'?'Space':x)}</kbd>`).join('');
function openKeys(){ if(KEYS.on||TOUR.on) return; closeMenus(); const em=$('#envMenu'); if(em) em.hidden=true; KEYS.back=document.activeElement;
  if(!KEYS.el){ const d=document.createElement('div'); d.id='keys'; d.hidden=true; document.body.appendChild(d); KEYS.el=d;
    d.addEventListener('click',ev=>{ if(ev.target===d||ev.target.closest('.kbclose')) closeKeys(); else if(ev.target.closest('.kbtour')){ closeKeys(); startTour(); } }); }
  KEYS.el.innerHTML=`<div class="kbcard" role="dialog" aria-modal="true" aria-labelledby="keysT"><div class="kbhead"><h3 id="keysT">Pintasan keyboard</h3>
    <button class="kbclose" aria-label="Tutup"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <div class="kbgrid">${KEY_GROUPS.map(([g,rows])=>`<section><h4>${g}</h4>${rows.map(([k,l])=>`<div class="kbrow"><span>${l}</span><span class="kbk" data-noi18n>${kbdHtml(k)}</span></div>`).join('')}</section>`).join('')}</div>
    <div class="kbfoot"><span>Pintasan tidak aktif saat mengetik di kolom isian.</span><button class="kbtour">Mulai tur perkenalan</button></div></div>`;
  KEYS.el.hidden=false; KEYS.on=true; document.body.classList.add('keys-open'); KEYS.el.querySelector('.kbclose').focus(); }
function closeKeys(){ if(!KEYS.on) return; KEYS.on=false; KEYS.el.hidden=true; document.body.classList.remove('keys-open'); const b=KEYS.back; KEYS.back=null; if(b&&b.focus&&document.contains(b)) b.focus(); }
/* panah: geser peta relatif arah kamera (maju = menjauhi kamera) */
function keyPan(dx,dz){ const st=8/cam.zoom, s=Math.sin(cam.theta), c=Math.cos(cam.theta); cam.flight=null; follow=false;
  cam.target.x+=(c*dx-s*dz)*st; cam.target.z+=(-s*dx-c*dz)*st; applyCam(); }
/* capture: selama panel terbuka, tombol lain (P, M, /, huruf) tidak ikut jalan; ? ditangani penangan tur di atas */
addEventListener('keydown',e=>{ if(!KEYS.on||e.key==='?') return; e.stopImmediatePropagation();
  if(e.key==='Escape'){ e.preventDefault(); closeKeys(); }
  else if(e.key==='Tab'){ const bs=[...KEYS.el.querySelectorAll('button')], k=bs.indexOf(document.activeElement); e.preventDefault(); bs[(k+(e.shiftKey?-1:1)+bs.length)%bs.length].focus(); } },true);
addEventListener('keydown',e=>{
  const ae=document.activeElement; if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||TOUR.on||RP.on||PHOTO.on||SIM_PAUSED) return;
  if(ae&&(/INPUT|TEXTAREA|SELECT/.test(ae.tagName)||ae.isContentEditable)) return;
  const k=e.key.length===1?e.key.toLowerCase():e.key;
  if(/^[1-9]$/.test(k)){ const i=+k-1; if(i<SITES().length){ e.preventDefault(); if(cine.on) stopCine(); switchSite(i); } return; }
  if(k==='0'){ e.preventDefault(); $('#home').click(); return; }
  if(k==='+'||k==='='){ e.preventDefault(); zoomTo(cam.zoomGoal*1.3); return; }
  if(k==='-'||k==='_'){ e.preventDefault(); zoomTo(cam.zoomGoal/1.3); return; }
  if(k.startsWith('Arrow')){ const onMap=!ae||ae===document.body||ae===canvas; if(!onMap||cine.on||tableOpen) return; e.preventDefault();
    keyPan(k==='ArrowLeft'?-1:k==='ArrowRight'?1:0,k==='ArrowUp'?1:k==='ArrowDown'?-1:0); return; }
  if(k==='c'&&cine.on){ e.preventDefault(); stopCine(); return; }
  if(k==='u'||k==='x'){ e.preventDefault(); lpRun(k==='u'?'pdf':'xlsx',null); return; }
  const sel_=KEY_BTN[k]; if(!sel_) return; const b=$(sel_); if(!b||b.disabled||!(b.offsetParent||(b.matches('.mapctl [data-x]')&&$('.mapctl').offsetHeight))) return;   e.preventDefault(); b.click(); });   /* v74: tombol yang tersimpan di balik ··· tetap punya pintasan */
for(const [k,s_] of Object.entries(KEY_BTN)){ const b=$(s_); if(b) b.setAttribute('aria-keyshortcuts',k.toUpperCase()); }
[['#zIn','+'],['#zOut','-'],['#photoBtn','P'],['#soundBtn','M'],['#q','/']].forEach(([s_,k])=>{ const b=$(s_); if(b) b.setAttribute('aria-keyshortcuts',k); });
/* pengunjung pertama: tur dibuka otomatis setelah dunia siap (tidak saat uji mandiri, putar ulang, atau mode foto) */
{ let seen=false; try{ seen=localStorage.getItem('lumbung.tour')==='1'; }catch(_){} if(!seen&&!QS.has('selftest')&&!QS.has('ujixss')&&!QS.has('ujilaporan')&&!QS.has('ujibahasa')&&!QS.has('notour')) setTimeout(()=>{ if(!TOUR.on&&!PHOTO.on&&!RP.on&&!cine.on) startTour(); },1400); }
/* ---------- v46: uji bahasa ?ujibahasa (mode EN) ----------
   Menjelajahi semua tampilan (semua gudang, semua entitas, tabel, menu, notifikasi, pencarian, tur, cuaca, mode jam,
   foto, sinematik) sambil simulasi berjalan 24 jam dalam mode Siklus cepat, lalu melaporkan teks yang belum punya
   terjemahan Inggris. Hasil di window.__ujibahasa (Playwright, tests/uji-browser.mjs). Halaman kotor setelah uji. */
async function runLangTest(){
  const views=[], step=async(name,fn)=>{ try{ fn(); views.push(name); }catch(e){ views.push(name+' (galat: '+e.message+')'); } await new Promise(r=>setTimeout(r,0)); };
  const menit=clamp(+(QS.get('menit')||8)||8,1,30);
  SIM_PAUSED=true; stopCine(); select(null);
  const all=tb=>Store.all(tb), every=async(tb,n=999)=>{ for(const r of all(tb).slice(0,n)) await step(tb+' '+r.id,()=>{ select(r,false); renderDetail(); renderTrack(); drawLabels(); }); };
  const tour=async()=>{ startTour(); for(let i=0;i<TOUR.steps.length;i++) await step('tur '+i,()=>tourGo(i)); endTour(); };
  const pass=async(tag)=>{
    for(let i=0;i<SITES().length;i++) await step(tag+' gudang '+i,()=>{ switchSite(i); renderDetail(); renderTrack(); for(const tb of ['dock','fork','truck']){ tab=tb; renderOps(); } drawLabels(); renderKPIs(); });
    for(const tb of ['trucks','forklifts','docks','people','stores','factories']) await every(tb);
    await every('pallets',25); await every('shipments',25); await every('racks',6); await every('pods',6); await every('machines'); select(null);
    for(let i=0;i<SITES().length;i++) await step(tag+' masuk gudang '+i,()=>{ enterInside(SITES()[i]); renderDetail(); drawLabels(); }); await step(tag+' keluar gudang',()=>exitInside());
    showData=true; await step(tag+' data mentah',()=>{ select(all('trucks')[0],false); renderDetail(); }); showData=false; select(null);
    tableOpen=true; for(const k of Object.keys(TABLES)) await step(tag+' tabel '+k,()=>{ tableTab=k; renderTable(); }); tableOpen=false; $('#tvBody').innerHTML='';
    await step(tag+' menu site',()=>$('#siteBtn').click()); closeMenus();
    for(const nt of ['alerts','events']) await step(tag+' notif '+nt,()=>{ notifTab=nt; renderNotif(); });
    for(const qq of ['','trk','gudang','forklift','palet','krm','pabrik','spbu','warung']) await step(tag+' cari '+qq,()=>{ q.value=qq; renderResults(); });
    q.value=''; await step(tag+' menu waktu',()=>{ $('#envMenu').hidden=false; renderEnvMenu(); }); $('#envMenu').hidden=true;
    for(const a of openAlerts()) await step(tag+' peringatan '+a.id,()=>{ renderNotif(); });
    for(const st of SITES()) await step(tag+' laporan '+st.id,()=>{ lpBuild(st,'pdf'); lpBuild(st,'xlsx'); });
    await step(tag+' pintasan keyboard',()=>openKeys()); await step(tag+' tutup pintasan',()=>closeKeys()); };
  await pass('awal'); await tour();
  await step('foto',()=>{ startPhoto(); stopPhoto(); }); await step('jalan',()=>{ const P=[[0,ZHW],[250,ZHW],[-250,ZHW],[HWY.xToll,ZHW],[HWY.xToll+120,ZHW],[LINK.x,LINK.z],[400,LINK.z],[760,LINK.z],[250,-114],[-250,-38],[150,-114],[50,0],[250,0],[50,ZHW+20],[0,-114],[RAMP.x,RAMP.zB],[RAMP.x-2.2,-300],[480,RAMP.zA],[570,RAMP.zA],[RAMP.x,RAMP.zA-8]]; if(RAMPS.length>3){ P.push([RAMPW.xN2,RAMPW.zB],[RAMPW.xN3,RAMPW.zB],[RAMPW.xN2,-360],[RAMPW.xN3,-360]); for(const k of [2,3]){ const r=RAMPS[k], q=r.P.p[Math.floor(r.P.p.length/2)]; P.push([q.x,q.z]); } } for(const [x,z] of P){ const r=roadInfo(x,z); if(r) for(const t of r) T(t); } }); await step('stasiun',()=>{ for(const t of stationTexts()) T(t); for(const t of lifeTexts()) T(t); for(const c of cineCandidates()){ T(c.title); if(c.sub) T(c.sub); } }); await step('sinematik',()=>{ startCine(); for(let i=0;i<6;i++) stepCine(0.5); stopCine(); });
  for(const w of WX_ORDER) await step('cuaca '+w,()=>{ setWeather(w,true); alertsTick(5); renderKPIs(); renderNotif(); renderEnvMenu(); });
  setWeather('clear',true);
  for(const m of Object.keys(TIME_MODES)) await step('jam '+m,()=>{ setTimeMode(m); renderEnvMenu(); renderKPIs(); });
  setTimeMode('cycle'); const dt=1/15, total=Math.round(menit*60/dt);
  for(let k=0;k<total;k++){ tickClock(dt); for(const st of SITES()) simSite(st,dt); for(const st of stores()) simStore(st,dt); simCity(dt);
    if(k%300===0){ syncView(dt,performance.now()); for(const tb of ['trucks','forklifts','people']) for(const r of all(tb)){ select(r,false); renderDetail(); renderTrack(); } select(null);
      for(let i=0;i<SITES().length;i++){ switchSite(i); renderDetail(); for(const tb of ['dock','fork','truck']){ tab=tb; renderOps(); } } notifTab='events'; renderNotif(); notifTab='alerts'; renderNotif();
      /* teks sinematik: shot biasa + bingkai cerita tiap truk aktif (dulu hanya teruji bila kebetulan terpilih) */
      for(const c of cineCandidates()){ T(c.title); if(c.sub) T(c.sub); } for(const t of all('trucks')) if(t.state!=='away') for(const kind of ['arrive','x']) try{ const F=storyFrame({story:true,rec:t,kind,t:0,dock:0,orbit:0},0); if(F){ T(F.title); if(F.cap) T(F.cap); } }catch(_){}
      if(k%900===0) for(const st of SITES()){ lpBuild(st,'pdf'); lpBuild(st,'xlsx'); }
      for(const a of openAlerts()) for(const x of a.actions) if(x.id!=='ack'&&!/focus|look/.test(x.id)) try{ const r=runAlert(a.id,x.id); if(r&&r.msg) showToast(r.msg); }catch(_){}
      await new Promise(r=>setTimeout(r,0)); } }
  await pass('akhir');
  await new Promise(r=>setTimeout(r,300));
  const miss=[...I18N.miss].map(([k,v])=>({kunci:k,contoh:v})), R={pass:EN&&miss.length===0, lang:LANG, miss, views:views.length, galat:views.filter(v=>/galat/.test(v))};
  window.__ujibahasa=R; try{ console.log('ujibahasa',R.miss.length,'teks belum diterjemahkan'); }catch(_){} }
if(QS.has('ujibahasa')) setTimeout(runLangTest,500);
})();
</script>
</body>
</html>
