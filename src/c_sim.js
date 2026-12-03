
/* ==========================================================================
   LAPISAN 2 · SUMBER DATA (Simulator)
   Satu-satunya bagian yang MENULIS ke Store. Ganti dengan adapter WMS/GPS
   yang memanggil fungsi yang sama (upsert truck, setPalletLocation, emit)
   dan tampilan 3D maupun UI tidak perlu diubah.
   ========================================================================== */
const GRID={x0:-2,x1:2,z0:-1,z1:2};
/* jalan lingkar utara + Gerbang Tol Jagorawi (koordinat dunia) */
const ZHW=(GRID.z0-0.5)*PZ-ROAD/2-40, HWY={zE:ZHW-2.2,zW:ZHW+2.2,xToll:330,xEnd:620,rTurn:4.4,
  /* v54: di ruas tol truk memakai lajur kiri (lajur lambat, aturan kendaraan berat), lalu pindah ke lajur gardu
     Gol II–V (z ±2,2, segaris dengan Jl. Lingkar Utara) di antara xShB dan xShA. Batas kecepatan truk di tol 70 km/j. */
  zWs:ZHW+6.1, zEs:ZHW-6.1, xShA:400, xShB:368, vToll:14,
  /* v55: gardu Gol II–V truk dipindah ke lajur tengah (z ±6,5, segaris lajur kiri tol); lajur dalam (±2,2, segaris Jl. Lingkar Utara)
     untuk mobil Gol I. Truk pindah lajur di sisi arteri antara xMg0 dan xMg1, jadi di arah keluar kota truk & mobil hanya berpisah
     (tidak saling potong), dan di arah masuk kota satu-satunya titik gabung ada tepat setelah gardu (node eksklusif MW). */
  zWg:ZHW+6.5, zEg:ZHW-6.5, xMg0:298, xMg1:318};
/* v55: jalan penghubung pabrik pemasok (bukan jalan tol): dari halaman pabrik ke barat di z LINK.z, lalu ke utara masuk
   Jl. Lingkar Utara (simpang tiga di arteri, node eksklusif MF). Jalan tol tidak boleh punya akses langsung/persimpangan sebidang (PP 23/2024). */
const LINK={x:280,z:-138};
/* v57: Simpang Susun Citeureup (setengah, sisi utara tol, tanpa persimpangan sebidang): pintu keluar dari tol arah timur lewat lajur perlambatan
   di kiri (zA), belok kiri ke jalan lokal x≈RAMP.x ke utara, dan pintu masuk dari jalan lokal ke selatan lalu lajur percepatan, menyatu ke tol arah timur.
   Gardu keluar & gardu masuk berdampingan di jalan lokal (zB). xD = titik mulai menyimpang dari lajur mobil, xM = titik bergabung kembali ke lajur mobil. */
const RAMP={x:525,zA:ZHW-9.75,R:24,zB:-216,zN:-440,xD:450,xS:590,xM:630,dec:4};
/* v65: Simpang Susun Citeureup arah Bogor (tol arah barat, dari Jakarta). Sisi selatan tol hanya 6,7 m sampai Jl. Penghubung Pabrik (z −138),
   jadi lengkung ramp tidak muat di darat: pintu keluar & pintu masuk ada di sisi selatan (lajur kiri arah barat), lalu naik jembatan layang
   (H m) yang menyeberangi tol ke dua jalan lokal baru di utara (x xN2 ke utara, x xN3 ke selatan). k2 = keluar, k3 = masuk.
   zO = lajur perlambatan (segaris lajur perlambatan utara), zI = lajur percepatan (lebih ke selatan, di samping lajur perlambatan). */
const RAMPW={zO:ZHW+9.75,zI:ZHW+14.35,R:24,H:6,xD:650,xG:586,xU:506,xN2:482,xN3:610,zB:-275,zN:-440,xM0:496,xM1:466,climb:80};
/* pindah lajur halus (kurva S) dari (xa,za) ke (xb,zb), tanpa titik awal */
function laneShift(xa,za,xb,zb,n=14){ const o=[]; for(let i=1;i<=n;i++){ const u=i/n, k=u*u*(3-2*u); o.push({x:lerp(xa,xb,u),z:lerp(za,zb,k)}); } return o; }
/* ---------- paths ---------- */
function finalize(pts){ const L=[0]; for(let i=1;i<pts.length;i++) L.push(L[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z)); return {p:pts,L,len:L[L.length-1],ci:0}; }
function polyPath(pts,r=1.2){
  const out=[]; const add=(x,z)=>{const l=out[out.length-1]; if(!l||Math.hypot(l.x-x,l.z-z)>1e-4) out.push({x,z});};
  add(pts[0].x,pts[0].z);
  for(let i=1;i<pts.length-1;i++){
    const p0=pts[i-1],p1=pts[i],p2=pts[i+1];
    const l1=Math.hypot(p1.x-p0.x,p1.z-p0.z), l2=Math.hypot(p2.x-p1.x,p2.z-p1.z);
    if(l1<1e-6||l2<1e-6) continue;
    const ux=(p1.x-p0.x)/l1,uz=(p1.z-p0.z)/l1,wx=(p2.x-p1.x)/l2,wz=(p2.z-p1.z)/l2;
    const th=Math.acos(clamp(ux*wx+uz*wz,-1,1));
    if(th<1e-3){ add(p1.x,p1.z); continue; }
    const t=Math.min(r*Math.tan(th/2), l1*0.5, l2*0.5);
    const ax=p1.x-ux*t, az=p1.z-uz*t, bx=p1.x+wx*t, bz=p1.z+wz*t;
    add(ax,az); const n=Math.max(6,Math.ceil(th*14));
    for(let k=1;k<n;k++){const s=k/n,a=(1-s)*(1-s),b=2*(1-s)*s,c=s*s; add(a*ax+b*p1.x+c*bx,a*az+b*p1.z+c*bz);}
    add(bx,bz);
  }
  add(pts[pts.length-1].x,pts[pts.length-1].z);
  return finalize(out);
}
function arcPts(cx,cz,r,a0,a1,n=28){const o=[];for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);o.push({x:cx+Math.cos(a)*r,z:cz+Math.sin(a)*r});}return o;}
function linePts(x0,z0,x1,z1,step=1){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,z1-z0)/step)),o=[];for(let i=0;i<=n;i++)o.push({x:lerp(x0,x1,i/n),z:lerp(z0,z1,i/n)});return o;}
function samplePath(P,s){
  s=clamp(s,0,P.len); let i=P.ci; const L=P.L;
  while(i>0&&L[i]>s) i--; while(i<L.length-2&&L[i+1]<s) i++; P.ci=i;
  const a=P.p[i], b=P.p[Math.min(i+1,P.p.length-1)], seg=(L[i+1]-L[i])||1, t=clamp((s-L[i])/seg,0,1);
  let tx=b.x-a.x, tz=b.z-a.z; const tl=Math.hypot(tx,tz)||1;
  return {x:lerp(a.x,b.x,t), z:lerp(a.z,b.z,t), tx:tx/tl, tz:tz/tl};
}
function headingAt(P,s,rev){const p=samplePath(P,s); return rev?Math.atan2(-p.tx,-p.tz):Math.atan2(p.tx,p.tz);}

/* ---------- movement ---------- */
function setPath(e,P,rev,vmax,vturn){ e.path=P; e.s=0; e.rev=!!rev; e.vmax=vmax; e.vturn=vturn||vmax*0.5; P.ci=0; }
const WX={speed:1,fork:1,arrive:1,night:false,density:0.7,traffic:1,flash:false};
function circlesAt(e,x,z,h,out){ const sh=Math.sin(h), ch=Math.cos(h); for(let i=0;i<e.circ.length;i++){ const c=e.circ[i]; out[i]={x:x+sh*c.z,z:z+ch*c.z,r:c.r}; } out.length=e.circ.length; return out; }
function refreshCircles(list){ for(const e of list){ e.cw=e.cw||[]; circlesAt(e,e.pos.x,e.pos.z,e.heading,e.cw);
  if(e.xc) e.cw.push({x:e.xc.x,z:e.xc.z,r:e.circ[0].r});   /* v49: robot yang sedang masuk kembali ke lajur sudah menempati titik masuknya */
  if(e.xh!=null){ const n=e.circ.length, sh=Math.sin(e.xh), ch=Math.cos(e.xh); for(let i=0;i<n;i++){ const c=e.circ[i]; e.cw.push({x:e.pos.x+sh*c.z,z:e.pos.z+ch*c.z,r:c.r}); } } } }   /* v49: pallet jack yang berhenti & berputar di slot juga memakai bentuk arah lajurnya, supaya pengikut tidak mendekat ke area putarnya */
const _own=[];
function overlapC(a,b,m=0){ for(const p of a) for(const q of b){ const r=p.r+q.r+m; if((p.x-q.x)**2+(p.z-q.z)**2<r*r) return true; } return false; }
function lookAhead(e,others){
  if(!e.path) return Infinity;
  const D=Math.min(e.path.len-e.s, Math.max(2.4, e.v*e.v/(2*e.dec)+2.2));
  if(D<=0) return Infinity;
  const near=[];
  for(const o of others){ if(o===e||!o.solid) continue; const dd=Math.hypot(o.pos.x-e.pos.x,o.pos.z-e.pos.z); if(dd>D+9) continue; if(overlapC(e.cw,o.cw,0)) continue; near.push(o); }
  if(!near.length) return Infinity;
  const ci=e.path.ci;
  for(let d=0.35; d<=D+1e-6; d+=0.35){
    const p=samplePath(e.path,e.s+d), h=e.rev?Math.atan2(-p.tx,-p.tz):Math.atan2(p.tx,p.tz);
    circlesAt(e,p.x,p.z,h,_own);
    for(const o of near) if(overlapC(_own,o.cw,0.05)){ e.path.ci=ci; return d-0.35; }
  }
  e.path.ci=ci; return Infinity;
}
function moveStep(e,dt,block){
  if(!e.path) return true;
  const P=e.path, rem=P.len-e.s;
  let allow=Math.min(e.vmax*(e.kind==='person'?1:e.kind==='forklift'?WX.fork*(e.paceMul||1):WX.speed),Math.sqrt(2*e.dec*Math.max(0,rem)));
  const ci=P.ci, h0=headingAt(P,e.s,false), h1=headingAt(P,Math.min(P.len,e.s+2.4),false); P.ci=ci;
  allow=Math.min(allow, lerp(e.vmax,e.vturn,clamp(Math.abs(angDiff(h0,h1))/1.1,0,1)));
  if(block<Infinity) allow=Math.min(allow,Math.sqrt(2*e.dec*Math.max(0,block-0.05)));
  if(block<0.06) allow=0;
  if(allow<e.v) e.v=Math.max(allow,e.v-e.dec*1.6*dt); else e.v=Math.min(allow,e.v+e.acc*dt);
  const ds=Math.min(rem,e.v*dt); e.s+=ds; e.dist=(e.dist||0)+ds;
  const p=samplePath(P,e.s);
  const k=headingAt(P,Math.min(P.len,e.s+0.5),false)-0, kb=headingAt(P,Math.max(0,e.s-0.5),false); P.ci=Math.max(0,P.ci);
  e.curv=angDiff(kb,k)/1.0*(e.rev?-1:1);
  e.pos.x=p.x; e.pos.z=p.z;
  const hd=e.rev?Math.atan2(-p.tx,-p.tz):Math.atan2(p.tx,p.tz);
  e.heading=lerpAngle(e.heading,hd,Math.min(1,dt*14));
  e.spinV=e.v*(e.rev?-1:1);
  if(P.len-e.s<0.003){ e.v=0; e.path=null; e.heading=hd; return true; }
  return false;
}


/* waktu kejadian mengikuti jam simulasi (sama dengan jam asli di mode Real-time) */
function simNow(){ const d=nowWIB(), h=(Store.clock&&Store.clock.hour!=null)?Store.clock.hour:d.getHours()+d.getMinutes()/60; d.setHours(Math.floor(h),Math.floor((h%1)*60),0,0); return d; }
function logEvent(site,text,color='#2E5BFF',ent){ Store.emit({siteId:site.id,siteIdx:site.idx,text,color,t:simNow(),ref:ent&&ent.id}); }


/* ---------- persimpangan: klaim zona + antrean (give-way) ---------- */
const JUNC=new Map(), JH=ROAD/2+0.6;
function initJunctions(){ for(let kx=GRID.x0;kx<=GRID.x1+1;kx++){ for(let kz=GRID.z0;kz<=GRID.z1+1;kz++){ const x=(kx-0.5)*PX, z=(kz-0.5)*PZ; JUNC.set(kx+'_'+kz,{id:kx+'_'+kz,x,z,h:JH,pre:ROAD/2+3.4-JH,occ:new Map(),q:[]}); }
  const x=(kx-0.5)*PX; JUNC.set('H'+kx,{id:'H'+kx,x,z:ZHW,h:7.6,pre:0.6,occ:new Map(),q:[]}); } 
  /* v55: titik gabung eksklusif (satu jenis gerak pada satu waktu) di lajur arah barat Jl. Lingkar Utara: MW = setelah gardu tol
     (truk dari gardu Gol II–V pindah ke lajur mobil), MF = mulut jalan penghubung pabrik. dir −1 = hanya lajur mobil arah barat. */
  MJ.length=0;
  for(const [id,x0,x1,z1] of [['MW',HWY.xMg0-2,HWY.xToll+1.5,ZHW+9.5],['MF',LINK.x-8,LINK.x+8,ZHW+16]]){
    const j={id,x:(x0+x1)/2,z:ZHW,h:(x1-x0)/2,pre:0.6,occ:new Map(),q:[],ex:true,dir:-1,rect:{x0,x1,z0:ZHW+0.2,z1}}; JUNC.set(id,j); MJ.push(j); } }
const MJ=[];
function juncAt(x,z){ for(const j of MJ){ const R=j.rect; if(x>=R.x0&&x<=R.x1&&z>=R.z0&&z<=R.z1) return j; } const kx=Math.round(x/PX+0.5);
  if(Math.abs(z-ZHW)<=7.6){ const j=JUNC.get('H'+kx); return j&&Math.abs(x-j.x)<=j.h?j:null; }
  const kz=Math.round(z/PZ+0.5), j=JUNC.get(kx+'_'+kz); return j&&Math.abs(x-j.x)<=j.h&&Math.abs(z-j.z)<=j.h?j:null; }
function pathJunctions(P,ox,oz){ if(P.junc) return P.junc; const out=[]; let cur=null; const ci=P.ci;
  for(let s=0;s<=P.len+1e-6;s+=0.5){ const p=samplePath(P,s), j=juncAt(p.x+ox,p.z+oz);
    if(j){ if(!cur||cur.j!==j){ const hIn=Math.round(Math.atan2(p.tx,p.tz)/(Math.PI/2))&3; cur={j,sIn:s,sOut:s,hIn,hOut:hIn}; out.push(cur); } else { cur.sOut=s; cur.hOut=Math.round(Math.atan2(p.tx,p.tz)/(Math.PI/2))&3; } } else cur=null; }
  P.ci=ci; P.junc=out; return out; }
function jHeld(v){ return v._jheld||(hidden(v,'_jheld',new Set()),v._jheld); }
const jCompat=(a,b)=>a===b||(a[0]==='S'&&b[0]==='S'&&a[1]===b[1]);
function jRequest(j,v,mov,exitClear){
  if(j.occ.has(v)) return true;
  if(!j.q.includes(v)) j.q.push(v); hidden(v,'_jmov',mov);
  const ok=j.ex?(a,b)=>a===b:jCompat;   /* v55: node eksklusif: gerak lurus truk (Sx3) & mobil (Sx-) tidak boleh berbarengan */
  for(const [o,m] of j.occ) if(!ok(m,mov)) return false;
  for(const o of j.q){ if(o===v) break; if(!ok(o._jmov,mov)) return false; }
  if(!exitClear) return false;
  j.occ.set(v,mov); j.q.splice(j.q.indexOf(v),1); jHeld(v).add(j); return true; }
function jRelease(j,v){ j.occ.delete(v); const i=j.q.indexOf(v); if(i>=0) j.q.splice(i,1); jHeld(v).delete(j); }
function jDequeue(v){ for(const j of JUNC.values()){ const i=j.q.indexOf(v); if(i>=0) j.q.splice(i,1); } }
function jReleaseAll(v){ for(const j of [...jHeld(v)]) jRelease(j,v); jDequeue(v); }
/* truk: hitung jarak henti di depan persimpangan berikutnya */
const allTrucks=()=>Store.tables.trucks.values();
const _exC=[];
function exitFree(site,t,P,sOut){ const ci=P.ci;
  const offs=t._xpre>1?[1.5,3.5,5.5,7.5,9.5,11.5]:[1.5,3.5,5.5];
  for(const off of offs){ const e=samplePath(P,Math.min(P.len,sOut+off)); circlesAt(t,e.x+site.ox,e.z+site.oz,Math.atan2(e.tx,e.tz),_exC);
    for(const o of allTrucks()){ if(o===t||!o.solid||!o.cwW) continue; if(overlapC(_exC,o.cwW,0.2)){ P.ci=ci; return false; } } }
  P.ci=ci; return true; }
function truckJunctionBlock(site,t){
  const P=t.path; if(!P||t.rev) return Infinity; if(!('_commit' in t)) hidden(t,'_commit',null); const J=pathJunctions(P,site.ox,site.oz); let block=Infinity, la;
  for(const c of J){
    if(t.s-3.6>c.sOut){ if(c.j.occ.has(t)) jRelease(c.j,t); if(t._commit===c.j) t._commit=null; continue; }
    const d=c.sIn-c.j.pre-(t.s+3.5)-0.2;
    /* kuning: berhenti hanya bila sempat mengerem; bila tidak, truk "berkomitmen" lewat dan tidak mengerem mendadak di atas zebra saat lampu jadi merah (sama dengan aturan mobil v30) */
    if(c.j.sig&&d>-0.2){ const st=(c.hIn&1)?c.j.sig.stateH:c.j.sig.stateV, canStop=d>t.v*t.v/(2*t.dec);
      if(st==='A'&&!canStop&&t.v>0.5) t._commit=c.j;
      /* lampu bisa langsung merah tanpa kuning (akhir kuning berkedip pukul 05.00): truk yang sudah memegang persimpangan dan tidak sempat berhenti tetap lewat */
      if(st==='R'&&!canStop&&t.v>0.5&&c.j.occ.has(t)) t._commit=c.j;
      if((st==='R'&&t._commit!==c.j)||(st==='A'&&canStop)){ if(c.j.occ.has(t)) jRelease(c.j,t); jDequeue(t); block=Math.min(block,d); break; } }
    if(c.j.occ.has(t)){
      /* v55: node gabung eksklusif: truk yang masih terhalang kendaraan lain sebelum masuk node melepas klaimnya, supaya kendaraan di depannya bisa lewat
         (seed `20 14 sore` v55 awal: truk memegang MF di belakang mobil yang menunggu MF → saling kunci) */
      if(c.j.ex&&t.s+3.5<c.sIn){ if(la===undefined) la=lookAheadTruck(t,site); if(la<d+0.6){ jRelease(c.j,t); block=Math.min(block,d); break; } }
      continue; }
    if(d>t.v*t.v/(2*t.dec)+9) break;
    if(la===undefined) la=lookAheadTruck(t,site);
    if(la<d+0.6){ jDequeue(t); block=Math.min(block,d); break; }
    const mv=c.hIn===c.hOut?'S'+((c.hIn&1)?'x':'z')+c.hIn:'T'+c.hIn+c.hOut;
    t._xpre=c.j.pre; const ci=P.ci, ok=jRequest(c.j,t,mv,exitFree(site,t,P,c.sOut)); P.ci=ci;
    if(!ok){ block=Math.min(block,d); break; }
  }
  return block;
}

/* ---------- truk: deteksi tabrakan di koordinat dunia (lintas site) ---------- */
const _ownW=[];
function refreshTruckWorld(site){ for(const t of site.trucks){ if(!t.solid) continue; t.cwW=t.cwW||[]; circlesAt(t,t.pos.x+site.ox,t.pos.z+site.oz,t.heading,t.cwW); } }
/* v65: mobil di jembatan layang (y > 2,2 m) tidak punya badan di permukaan jalan, jadi tidak menghalangi kendaraan di bawahnya */
const carCircW=c=>(c.y||0)>2.2?[]:[-1.3,0,1.3].map(o=>({x:c.x+Math.sin(c.heading)*o,z:c.z+Math.cos(c.heading)*o,r:0.95}));
const FOLLOW_GAP=2.2, TIGHT_STATES=['reverse','pull','store_reverse','store_pull'];
function lookAheadTruck(t,site){
  if(!t.path) return Infinity;
  /* jarak aman antre: truk berhenti ±2,2 m di belakang kendaraan lain (kecuali manuver presisi di dock) */
  const G=(t.rev||TIGHT_STATES.includes(t.state))?0:FOLLOW_GAP;
  const D=Math.min(t.path.len-t.s,Math.max(2.4,t.v*t.v/(2*t.dec)+2.2)+G); if(D<=0) return Infinity;
  const wx=t.pos.x+site.ox, wz=t.pos.z+site.oz, own0=t.cwW||[], near=[];
  for(const o of Store.tables.trucks.values()){ if(o===t||!o.solid||!o.cwW) continue; const os=o.site;
    if(Math.hypot(o.pos.x+os.ox-wx,o.pos.z+os.oz-wz)>D+9) continue; if(own0.length&&overlapC(own0,o.cwW,0)) continue; near.push(o); }
  for(const o of site.trucks){ const c=o.crew; if(o===t||!c||!c.on) continue; const px=c.x+site.ox, pz=c.z+site.oz; if(Math.hypot(px-wx,pz-wz)>D+6) continue; near.push({cwW:[{x:px,z:pz,r:0.45}],walker:true}); }
  /* v55: mobil di Jl. Lingkar Utara & tol memakai lajur yang sama dengan truk */
  if(Math.abs(wz-ZHW)<20) for(const c of Store.tables.cars.values()){ if(!c.active||c.wait>0||!(c.ramp||(LANES[c.lane]&&LANES[c.lane].hw))) continue; if(Math.abs(c.x-wx)>D+9||Math.abs(c.z-wz)>D+9) continue; near.push({cwW:carCircW(c)}); }
  /* v62: mobil yang mampir SPBU (jalan z 38 depan Segar Mart) */
  if(SPBU.li>=0&&Math.abs(wz-SPBU.zr)<30&&wx>SPBU.xOut-40&&wx<SPBU.xJ+20) for(const c of Store.tables.cars.values()){ if(!c.active||c.wait>0||!(c.sp||(LANES[c.lane]&&LANES[c.lane].sp))) continue; if(Math.abs(c.x-wx)>D+16||Math.abs(c.z-wz)>D+16) continue; const cw=carCircW(c);
    /* v70: mobil yang sedang melaju di lajur ini "memakai" jalan di depannya: truk yang keluar dari Segar Mart tidak memotong tepat di depannya
       (seed `20 13 pagi` v70 awal: truk `leave` dari dock toko menyeberang lajur keluar SPBU saat mobil 4 m darinya, mobil tidak sempat mengerem) */
    if(c.v>0.5&&!c.turn&&cw.length){ const ex=Math.min(7,1.2*c.v+1.5), sx=Math.sin(c.heading), sz=Math.cos(c.heading); for(let o=1.6;o<=ex+1e-6;o+=1.6) cw.push({x:c.x+sx*(1.3+o),z:c.z+sz*(1.3+o),r:0.95}); }
    near.push({cwW:cw}); }
  if(!near.length) return Infinity;
  const ci=t.path.ci;
  for(let d=0.35;d<=D+1e-6;d+=0.35){ const p=samplePath(t.path,t.s+d), h=t.rev?Math.atan2(-p.tx,-p.tz):Math.atan2(p.tx,p.tz);
    circlesAt(t,p.x+site.ox,p.z+site.oz,h,_ownW); for(const o of near) if(overlapC(_ownW,o.cwW,0.05)){ t.path.ci=ci; return Math.max(0,d-0.35-(o.walker?0:G)); } }
  t.path.ci=ci; return Infinity;
}
/* ---------- trucks ---------- */
function regionOf(site,bay){ return {x0:bay.x-2.4, x1:bay.x+RT+4.8}; }
const HOME_LANE=['approach','prep','reverse','pull','close','depart','to_store','transfer'];
function onLane(site,o){ return o.solid && HOME_LANE.includes(o.state) && o.pos.z>site.zDock+4.2 && o.pos.z<yardZ(site)+2.5 && o.pos.x>site.xL && o.pos.x<site.xR; }
function canAcquire(site,t,r,arriving){
  for(const q of site.res) if(q.owner!==t && q.x0<r.x1 && r.x0<q.x1) return false;
  for(const o of site.trucks){ if(o===t||!onLane(site,o)) continue;
    if(o.pos.x+3.6>r.x0-(arriving?0:12) && o.pos.x-3.6<r.x1) return false;
    if(arriving && o.pos.x>t.pos.x && o.pos.x-3.6<r.x1) return false; }
  return true;
}
function acquire(site,t,r){ t.res={owner:t,x0:r.x0,x1:r.x1}; site.res.push(t.res); }
function release(site,t){ if(!t.res) return; site.res.splice(site.res.indexOf(t.res),1); t.res=null; }
/* v51: truk yang turun dari halaman ke jalan depan (depart/transfer/to_store) menunggu sebelum busur bila ada truk yang sudah melaju
   ke timur di jalan depan dari arah barat titik masuknya. Dulu truk dari bay timur bisa masuk tepat di samping truk dari bay barat
   (seed `20 31 siang` v51 awal: TRK-3437 transfer × TRK-3201 depart di BGR-02). */
function zrYield(site,t){ const b=t.lastBay||t.bay; if(!b||t.rev||!t.path) return Infinity;
  const stopZ=site.Zr-RT-0.6; if(t.pos.z>stopZ+0.05||Math.cos(t.heading)<0.7||Math.abs(t.pos.x-b.x)>0.6) return Infinity;
  const mx=b.x+RT;
  for(const o of site.trucks){ if(o===t||!o.solid||o.state==='away'||o.state==='parked') continue;
    if(Math.abs(o.pos.z-site.Zr)>1.6||Math.sin(o.heading)<0.7) continue;
    if(o.pos.x<mx-32||o.pos.x-3.6>mx+1) continue;
    return Math.max(0,stopZ-t.pos.z); }
  return Infinity; }
function resBlock(site,t){
  if(!(t.state==='approach'||t.state==='depart'||t.state==='to_store'||t.state==='transfer')||Math.sin(t.heading)<0.7 || t.rev || Math.abs(t.pos.z-yardZ(site))>2.5) return Infinity;
  const fx=t.pos.x+3.4; let b=Infinity;
  for(const q of site.res){ if(q.owner===t) continue; if(q.x0>fx-0.2) b=Math.min(b,q.x0-fx-0.6); }
  return b;
}
function clearCargo(t){ for(let k=0;k<6;k++){ if(t.cargo[k]) deletePallet(t.cargo[k]); t.cargo[k]=null; } }
function fillCargo(site,t,n){ clearCargo(t); const r=RAND;
  if(isSack(t)){ const it=site.inv.find(i=>i.sack); for(let k=0;k<n;k++){ const p=newPallet(site,r,'sackL',2,{type:'truck',id:t.id,index:k},it?{item:it.name,col:it.col,qty:KULI_N,kg:KULI_N*50}:null); t.cargo[k]=p.id; } return; }   /* v60: karung lepas di bak, belum berpalet */
  for(let k=0;k<n;k++){ const p=newPallet(site,r,r()<.25?'crate':r()<.2?'white':'box',1+Math.floor(r()*2),{type:'truck',id:t.id,index:k}); t.cargo[k]=p.id; } }
function expectedOcc(site){ let e=site.slots.filter(s=>s.occupied).length;
  for(const o of site.trucks){ if(o.queued&&o.state.startsWith('store')){ e+=o.cargo.filter(Boolean).length+(o.storePhase==='load'?o.total-o.done:0); continue; }
    if(o.queued&&o.state!=='away'){ if(o.mode==='unload') e+=o.total-o.done; continue; }   /* antrean: bongkar dihitung penuh, muat belum dihitung karena belum pasti dapat bay (mencegah staging penuh terkunci) */
    if(!o.bay||o.bay.siteId!==site.id||o.state==='away'||o.state==='parked') continue; const left=o.total-o.done; e+=o.mode==='unload'?left:-left; }
  if(site.tgate) for(const o of site.tgate.incoming.values()) e+=o.cargo.filter(Boolean).length;   /* truk antar-gudang yang sedang menuju gudang ini */
  return e; }
function planMode(site){ const rf=site.rk?Math.min(3,rkFreeLocs(site).length):0, rr=site.rk?Math.min(3,site.racks.filter(r=>r.level>0&&r.palletId).length):0;
  const cap=site.slots.length+rf+rr+xdCap(site), e=expectedOcc(site)+rr+xdStock(site), want=3+Math.floor(RAND()*4);   /* v49: lantai cross-dock ikut kapasitas */   /* v48: rak menambah kelonggaran ±3 palet ke dua arah; selebihnya staging tetap penyangga utama */
  const canU=Math.min(want,cap-e), canL=Math.min(want,e);
  if(canU<2&&canL<2) return null;
  if(site.bias&&site.bias.t>0){ if(site.bias.mode==='load'&&canL>=2) return {mode:'load',total:Math.min(canL,5)}; if(site.bias.mode==='unload'&&canU>=2) return {mode:'unload',total:Math.min(canU,5)}; }
  if(canL>=2&&e>cap*0.45&&typeof freeStore==='function'&&freeStore()&&RAND()<0.6) return {mode:'load',total:Math.min(canL,4)};
  const pref = site.profile==='dc' ? (e>cap*0.3?'load':'unload') : (e<=cap/2 ? 'unload':'load');
  if(pref==='unload'&&canU>=2) return {mode:'unload',total:canU};
  if(pref==='load'&&canL>=2) return {mode:'load',total:canL};
  return canU>=canL?{mode:'unload',total:canU}:{mode:'load',total:canL}; }
const xdHalf=site=>Math.ceil(site.bays.length/2);
function freeBayFor(site,mode){ if(site.profile!=='crossdock') return site.bays.find(b=>!b.truck); const h=xdHalf(site); return site.bays.find(b=>!b.truck&&(mode==='unload'?b.i<h:b.i>=h)); }
function dispatch(site,t,bay,m0){
  const m=m0||planMode(site); t.mode=m.mode;
  t.bay=bay; if(bay) bay.truck=t; t.total=Math.min(m.total,truckCap(t)); t.done=0; t.pending=0; t.assigned=null;
  t.queued=!bay; t.gq=null; t.gated=false; t.gateChecked=false; if(t.xferFrom) t.xferFrom=null; if(t.xfer) t.xfer=null;   /* tanpa bay = masuk antrean, bay diberikan urut kedatangan di gerbang */
  const sh=newShipment(site,t,t.mode); sh.total=t.total; sh.status=t.mode==='load'?'scheduled':'in_transit'; t.shipmentId=sh.id; t.dest=null;
  if(t.mode==='load'&&RAND()<0.85&&(truckCap(t)<=4||tClass(t).reefer)){ const st=freeStore(); if(st){   /* v51: toko dilayani CDD/CDE (dan reefer untuk barang dingin), tronton kering langsung ke luar kota */ t.dest=st.id; st.bays[0].truckId=t.id; sh.destination=st.name; sh.customer=st.name; sh.storeId=st.id; } }
  t.driver=pick(DRIVERS); t.plate=plate(RAND);
  fillCargo(site,t,t.mode==='unload'?t.total:0);
  t.state='inbound'; t.pos.set(HWY.xEnd-site.ox,0,HWY.zWs-site.oz); t.heading=-Math.PI/2; t.v=12; t.solid=true; t.doorsT=0; t.wantDoors=0; t.stuck=0; t.presence=0;
  setPath(t,inboundPath(site),false,HWY.vToll,4);
  if(t.mode==='unload'&&truckCap(t)>=4&&!isSack(t)&&facIncoming()<FAC_IN_MAX){ const C=factoryChoices(site); if(C.length&&RAND()<0.6){ const F=C[Math.floor(RAND()*C.length)]; factoryStart(site,t,F,F.docks.find(o=>!o.truckId),sh); } }   /* CDE tidak mengambil dari pabrik */
}
/* ---------- v51: pabrik pemasok ----------
   Truk bongkar yang dipilih muncul di dock pabrik dengan pintu belakang terbuka (sedang dimuat), lalu menutup pintu.
   v55: keluar lewat jalan penghubung non-tol (LINK) ke Jl. Lingkar Utara, langsung state 'approach' (`t.fromFac`), tidak lewat gardu tol.
   Dulu lewat celah guardrail langsung ke badan tol, padahal jalan tol tidak boleh punya akses langsung. */
const factoryOf=id=>Store.get('factories',id||FACTORY_CONFIG.id);
/* v68: pabrik yang boleh mengirim ke gudang ini (punya dock kosong & memproduksi barang yang disimpan gudang itu) */
const facItems=(F,site)=>F.cfg&&F.cfg.items?site.inv.filter(i=>!i.extra&&F.cfg.items.includes(i.name)):null;
function factoryChoices(site){ return Store.all('factories').filter(F=>F.docks.some(o=>!o.truckId)&&(!F.cfg||!F.cfg.items||facItems(F,site).length)); }
/* truk pabrik: {F, d} dari t.facId + t.fac (kode dock P1.. hanya unik per pabrik) */
function facDock(t){ const F=t.facId&&factoryOf(t.facId); return {F,d:F&&t.fac?F.docks.find(o=>o.code===t.fac):null}; }
/* satu truk bermanuver di seluruh kawasan pada satu waktu (keluar sampai x 640, masuk dari gerbang sampai merapat di dock) */
const facLeaving=t=>Store.all('factories').some(F=>(F.leaving&&F.leaving!==t.id)||(F.arriving&&F.arriving!==t.id));   /* v70: satu giliran untuk truk keluar & truk masuk */
function factoryStart(site,t,F,d,sh){ d.truckId=t.id; t.fac=d.code; t.facId=F.id;   /* v70: truk tetap 'inbound' dari tol; setelah gardu tol belok ke kawasan (lihat 'toll_in') */
  t.facT=0; t.fp='go'; t.facN=0; t.facW=0; t.facS=0; t.facHold=false; t.wbS=null; t.wbT=0; t.wbDone=false; t.kwS=null; t.kwT=0; t.kwWait=false; if(sh){ sh.origin=F.name; sh.factoryId=F.id; }
  const its=facItems(F,site); if(its&&its.length) t.cargo.forEach((pid,k)=>{ const p=pid&&Store.get('pallets',pid), it=its[k%its.length]; if(!p) return;   /* muatan = produk pabrik itu */
    p.item=it.name; p.col=it.col; if(it.sack){ p.packing='sack'; p.layers=2; p.qty=KULI_N; p.kg=KULI_N*50; } }); }
/* ---------- v70: truk kosong datang ke pabrik ----------
   Dari gardu tol Gol II–V truk masuk Jl. Lingkar Utara, belok kiri ke Jl. Penghubung Pabrik (lajur timur x LINK_IN), belok kiri ke
   lajur utara Jl. Kawasan Industri (z KAW_IN, arah timur), berhenti di pos jaga gerbang kawasan (KW_CHECK dtk), lalu masuk hanya bila
   tidak ada truk lain yang sedang bermanuver di kawasan (giliran yang sama dengan truk keluar: F.arriving / F.leaving). Di halaman pabrik
   truk lewat lajur timur halaman (exitX+KAW_LN) melewati dock tujuan, pintu belakang dibuka, lalu mundur melengkung (jari-jari FAC_R) masuk
   dock. Truk keluar memakai lajur kiri arah sebaliknya: lajur barat halaman (exitX−KAW_LN), lajur selatan jalan kawasan (z KAW_OUT),
   lajur barat jalan penghubung (x LINK_OUT). Tikungan di ujung jalan penghubung sepusat, jadi truk masuk & keluar tidak berpotongan.
   Antrean masuk dibatasi FAC_IN_MAX truk (gerbang tol sampai merapat), jadi antrean di gerbang kawasan tidak sampai ke Jl. Lingkar Utara. */
const KAW_LN=1.6, KAW_IN=LINK.z-KAW_LN, KAW_OUT=LINK.z+KAW_LN, LINK_IN=LINK.x+KAW_LN, LINK_OUT=LINK.x-KAW_LN, KAW_HOLD=KAWASAN.x0+0.1-3.7, KW_CHECK=3.5, FAC_R=7.8, FAC_IN_MAX=2;
const FAC_GO=['go','drive','prep','rev'];
const facIncoming=()=>{ let n=0; for(const t of Store.tables.trucks.values()) if(t.facId&&t.fac&&((t.state==='inbound'||t.state==='toll_in')||(t.state==='factory'&&FAC_GO.includes(t.fp)))) n++; return n; };
/* palet di bak truk yang belum dimuat di pabrik (truk datang kosong) */
const facHidden=(t,idx)=>!!(t.facId&&(t.state==='factory'||t.state==='inbound'||t.state==='toll_in')&&idx>=(t.facN||0));
function facInPath(site,F,d){ const ox=site.ox, oz=site.oz, xi=F.exitX+KAW_LN, H=gateHead(site), e=H[H.length-1];
  const P=polyPath([{x:e.x,z:e.z},{x:LINK_IN-ox,z:HWY.zW-oz},{x:LINK_IN-ox,z:KAW_IN-oz},{x:xi-ox,z:KAW_IN-oz},{x:xi-ox,z:d.z+FAC_R-oz}],5);
  return finalize(H.concat(P.p.slice(1))); }
/* mundur: seperempat lingkaran dari lajur halaman ke 1,2 m di depan dock, lalu lurus masuk dock (arah gerak; heading = arah gerak + π) */
function facRevPath(site,d){ const ox=site.ox, oz=site.oz, cx=d.x-1.2;
  return finalize(arcPts(cx-ox,d.z+FAC_R-oz,FAC_R,Math.PI,Math.PI*1.5,30).concat(linePts(cx-ox,d.z-oz,d.x-ox,d.z-oz,0.4).slice(1))); }
function factoryRoutePath(site,d,bay){ const F=factoryOf(d.fid), ox=site.ox, oz=site.oz;
  const xo=F.exitX-KAW_LN, P=polyPath([{x:d.x-ox,z:d.z-oz},{x:xo-ox,z:d.z-oz},{x:xo-ox,z:KAW_OUT-oz},{x:LINK_OUT-ox,z:KAW_OUT-oz},{x:LINK_OUT-ox,z:HWY.zW-oz},{x:LINK_OUT-14-ox,z:HWY.zW-oz}],5);   /* v70: lajur kiri */
  return approachPath(site,bay,P.p); }
function factoryRelease(t){ for(const F of Store.all('factories')){ for(const d of F.docks) if(d.truckId===t.id) d.truckId=null; if(F.leaving===t.id) F.leaving=null; if(F.arriving===t.id) F.arriving=null; } }
/* dock dilepas setelah 14 m, giliran keluar kawasan dilepas setelah truk melewati x 640 (barat gerbang PBK-01) */
function factoryLeft(site,t){ if(t.s>14) for(const F of Store.all('factories')) for(const d of F.docks) if(d.truckId===t.id) d.truckId=null;
  if(t.pos.x+site.ox<640) for(const F of Store.all('factories')) if(F.leaving===t.id) F.leaving=null; }
function factoryStep(site,t,dt){ const {F,d}=facDock(t);
  if(!F||!d){ factoryRelease(t); t.fac=null; t.facId=null; t.kwWait=false; t.state='approach'; t.presence=1; setPath(t,approachPath(site,t.bay||gatePseudo(site)),false,9,3); return; }
  /* v70: jalan dari gerbang tol ke pabrik, berhenti di pos jaga gerbang kawasan, menunggu giliran masuk */
  if(t.fp==='drive'){ t.presence=1; const mine=F.arriving===t.id, dh=!mine&&t.kwS!=null?t.kwS-t.s:Infinity;
    if(!mine&&dh<0.6&&t.v<0.05){ t.kwT+=dt; t.kwWait=true; if(t.kwT>=KW_CHECK&&!facLeaving(t)){ F.arriving=t.id; t.kwWait=false; logEvent(site,`${t.id} masuk ${KAWASAN.name} · menuju ${F.name} dock ${d.code}`,'#0E7C4A',t); } }
    if(moveStep(t,dt,Math.min(lookAheadTruck(t,site),truckJunctionBlock(site,t),mine?Infinity:Math.max(0,dh)))&&mine){ t.fp='prep'; t.v=0; t.wantDoors=1; }
    return; }
  /* berhenti di lajur halaman melewati dock, pintu belakang dibuka, lalu mundur melengkung masuk dock */
  if(t.fp==='prep'){ t.v=0; if(t.doorsT<0.98) return; t.fp='rev'; setPath(t,facRevPath(site,d),true,2.1,1.6); return; }
  if(t.fp==='rev'){ if(moveStep(t,dt,lookAheadTruck(t,site))){ t.fp='arrive'; t.path=null; t.v=0; t.rev=false; t.facT=0; F.arriving=null; t.pos.set(d.x-site.ox,0,d.z-site.oz); t.heading=-Math.PI/2;
      logEvent(site,`${t.id} merapat di ${F.name} dock ${d.code} · siap dimuat`,'#0E7C4A',t); } return; }
  t.presence=Math.min(1,t.presence+dt*0.45); t.v=0; t.facT=(t.facT||0)+dt;
  /* v69: merapat → dimuat forklift pabrik palet demi palet → periksa, segel, surat jalan → keluar lewat jembatan timbang */
  if(t.fp==='arrive'){ if(t.presence>=1&&t.facT>=2){ t.fp='load'; t.facW=0; } return; }
  if(t.fp==='load'){ t.facW+=dt; if(t.facN>=t.total&&!(F.pr&&F.pr.forks.some(f=>f.d===d&&f.ph!=='in'&&f.ph!=='fetch'))){ t.fp='seal'; t.facS=0; t.wantDoors=0;
      logEvent(site,`${t.id} selesai dimuat di ${F.name} (${t.total} palet) · periksa & segel`,'#0E7C4A',t); } return; }
  if(t.fp==='seal'){ t.facS+=dt; if(t.facS<FAC_SEAL||t.doorsT>0.02) return; t.fp='ready'; }
  if(facLeaving(t)) return;
  F.leaving=t.id; t.state='approach'; t.fromFac=true; t.presence=1; t.fac=null; setPath(t,factoryRoutePath(site,d,t.bay||gatePseudo(site)),false,8,3);
  { const P=t.path, ci=P.ci; t.wbS=null; for(let s=0;s<P.len;s+=0.5){ if(samplePath(P,s).x+site.ox<=WB.x){ t.wbS=s; break; } } P.ci=ci; t.wbT=0; t.wbDone=t.wbS==null; }
  F.shipped++; F.pallets+=t.total; const c=tClass(t).key; F.byClass[c]=(F.byClass[c]||0)+1;
  if(F.pr){ F.pr.trucks++; F.pr.lt.push(t.facT); if(F.pr.lt.length>12) F.pr.lt.shift(); }
  logEvent(site,`${t.id} berangkat dari ${F.name} · ${t.total} palet ke ${site.name}`,'#0E7C4A',t); }
/* ---------- v69: proses produksi & muat pabrik ----------
   Tiap pabrik: lini produksi menghasilkan palet barang jadi (FG) ke gudang barang jadi di dalam gedung dengan laju
   `rate` palet/jam, berhenti saat serah terima shift (06/14/22, ±7 mnt), saat jendela perawatan/sanitasi `stop`, dan
   saat gudang FG penuh. Forklift muat (sim, koordinat dunia) mengambil palet FG di dalam gedung, keluar lewat pintu
   dock, masuk bak truk sampai titik taruh palet ke-k (paling dalam dulu), menaruh, lalu mundur masuk lagi. Forklift
   hanya bergerak di lajur dock miliknya (platform + bak truk yang diam), jadi tidak berpapasan dengan apa pun.
   Bila FG habis truk menunggu (`t.facHold`). Waktu ambil di dalam gudang memakai RNG pabrik sendiri, bukan RAND.
   Truk keluar berhenti di jembatan timbang WB (x 622, Jl. Penghubung Pabrik) 5,5 dtk sebelum lanjut. */
const FAC_SHIFT=[6,14,22], FAC_CHG=0.12, FAC_SEAL=8, FAC_V=1.6, WB={x:622,z:LINK.z+1.6,stop:5.5};   /* v70: pelat di lajur arah barat (keluar) */
function facInit(F){ const C=F.cfg||FACTORY_CONFIG, n=C.forks||1;
  hidden(F,'pr',{fg:Math.round((C.fgCap||40)*0.6),acc:0,made:0,loaded:0,trucks:0,lt:[],state:'run',why:'',rate:0,rng:rng((SEED^strHash(F.id+'#proses'))>>>0),forks:[]});
  for(let i=0;i<n;i++){ const docks=F.docks.filter((_,j)=>Math.floor(j*n/F.docks.length)===i), d=docks[0];
    F.pr.forks.push({i,id:`${F.id}-FL${i+1}`,docks,ph:'in',t:i*2,tid:null,d,k:0,x:F.x0+1.4,z:d.z,h:-Math.PI/2,lift:0.05,carry:false,v:0,pts:null,moves:0}); } }
function facLine(F,h){ const C=F.cfg||FACTORY_CONFIG;
  for(const [a,b,why] of C.stop||[]) if(h>=a&&h<b) return {run:0,state:'stop',why};
  for(const s of FAC_SHIFT) if(((h-s)%24+24)%24<FAC_CHG) return {run:0,state:'shift',why:'Serah terima shift'};
  if(F.pr.fg>=(C.fgCap||40)) return {run:0,state:'full',why:'Gudang barang jadi penuh'};
  return {run:1,state:'run',why:''}; }
/* titik forklift saat menaruh palet ke-k di bak truk (dunia); palet 1,18 m di depan pusat forklift */
function facSpot(t,k){ const site=t.site; k+=cargoOff(t); const p=tLocal(t,(k%2)?0.44:-0.44,1.19-Math.floor(k/2)*1.1-1.18); return {x:p.x+site.ox,z:p.z+site.oz}; }
function facForkGo(f,dt){ const q=f.pts[0], dx=q.x-f.x, dz=q.z-f.z, L=Math.hypot(dx,dz), st=FAC_V*WX.fork*dt;
  f.v=FAC_V; if(L<=st){ f.x=q.x; f.z=q.z; f.pts.shift(); if(!f.pts.length){ f.v=0; return true; } return false; } f.x+=dx/L*st; f.z+=dz/L*st; return false; }
function facForkStep(F,f,dt){ const P=F.pr;
  if(f.ph==='in'){ f.v=0; f.t-=dt; if(f.t>0) return; let best=null;
    for(const d of f.docks){ const t=d.truckId&&Store.get('trucks',d.truckId); if(!t||t.state!=='factory'||t.fp!=='load'||t.facN>=t.total) continue; if(!best||t.facW>best.t.facW) best={t,d}; }
    if(!best) return; if(P.fg<1){ best.t.facHold=true; return; } best.t.facHold=false;
    P.fg--; f.tid=best.t.id; f.d=best.d; f.k=best.t.facN; f.carry=true; f.lift=0.06; f.ph='fetch'; f.t=3.2+P.rng()*2.8; f.x=F.x0+1.4; f.z=best.d.z; f.h=-Math.PI/2; return; }
  const t=f.tid&&Store.get('trucks',f.tid), ok=t&&t.state==='factory'&&t.fp==='load'&&f.d.truckId===t.id;
  if(f.ph==='fetch'){ f.t-=dt; f.lift=Math.min(0.3,f.lift+dt*0.3); if(f.t>0) return;
    if(!ok){ f.ph='home'; f.pts=[{x:F.x0+1.4,z:f.d.z}]; return; }
    const S=facSpot(t,f.k); f.pts=[{x:F.x0-0.9,z:f.d.z},{x:S.x+0.9,z:S.z},{x:S.x,z:S.z}]; f.ph='out'; return; }
  if(f.ph==='out'){ if(!ok){ f.ph='back'; f.pts=[{x:F.x0-0.9,z:f.d.z},{x:F.x0+1.4,z:f.d.z}]; return; } if(facForkGo(f,dt)){ f.ph='drop'; f.t=1.6; } return; }
  if(f.ph==='drop'){ f.t-=dt; f.lift=Math.max(0.05,f.lift-dt*0.2); if(f.t>0) return;
    if(ok){ t.facN=Math.min(t.total,t.facN+1); P.loaded++; f.moves++; } else P.fg++;
    f.carry=false; f.ph='back'; f.pts=[{x:F.x0-0.9,z:f.d.z},{x:F.x0+1.4,z:f.d.z}]; return; }
  if(f.ph==='back'||f.ph==='home'){ if(facForkGo(f,dt)){ f.ph='in'; f.t=0.8; f.tid=null; if(f.carry){ P.fg++; f.carry=false; } } } }
function factoryTick(dt){ for(const F of Store.all('factories')){ if(!F.pr) facInit(F); const P=F.pr, C=F.cfg||FACTORY_CONFIG, L=facLine(F,Store.clock.hour);
  P.state=L.state; P.why=L.why; P.rate=L.run?C.rate:0; P.acc+=P.rate/3600*dt; while(P.acc>=1){ P.acc-=1; if(P.fg<C.fgCap){ P.fg++; P.made++; } }
  for(const f of P.forks) facForkStep(F,f,dt); } }
/* jembatan timbang: jarak bebas sampai titik berhenti di atas pelat, timer timbang */
function wbBlock(t,dt){ if(!t.fromFac||t.wbDone||t.wbS==null) return Infinity; const d=t.wbS-t.s;
  if(d<0.6&&t.v<0.06){ t.wbT+=dt; if(t.wbT>=WB.stop){ t.wbDone=true; logEvent(t.site,`${t.id} ditimbang keluar di Pos Timbang Kawasan`,'#0E7C4A',t); return Infinity; } } return Math.max(0,d); }
/* ringkasan untuk panel & SCHEMA */
function factorySummary(F){ const P=F.pr; if(!P) return null; const C=F.cfg||FACTORY_CONFIG;
  return {line:C.line,status:P.state,reason:P.why,ratePerHour:P.rate,producedToday:P.made,finishedGoods:P.fg,finishedCap:C.fgCap,palletsLoaded:P.loaded,trucksOut:P.trucks,
    avgLoadMin:P.lt.length?+(P.lt.reduce((a,b)=>a+b,0)/P.lt.length/60).toFixed(1):null,forklifts:P.forks.map(f=>({id:f.id,task:f.ph,moves:f.moves}))}; }
/* halaman gudang: truk berhenti & membuka pintu di dalam area gudang, bukan di jalan raya */
const RY=6;
const yardZ=s=>s.zDock+RY+0.4;
function yardTail(s,bay,x0){ const zA=yardZ(s), pts=linePts(x0,s.Zr,x0+2,s.Zr,1);
  for(let i=1;i<=14;i++){ const u=i/14, k=u*u*(3-2*u); pts.push({x:x0+2+u*14,z:s.Zr+(zA-s.Zr)*k}); }
  return pts.concat(linePts(x0+16,zA,bay.x+RY,zA,2).slice(1)); }
function reversePath(site,bay){ const zA=yardZ(site), pts=arcPts(bay.x+RY,zA-RY,RY,Math.PI/2,Math.PI,30).concat(linePts(bay.x,zA-RY,bay.x,site.zDock,0.5).slice(1)); return finalize(pts); }
function inboundPath(site,x0w){ const zg=HWY.zWg-site.oz, zs=HWY.zWs-site.oz, x0=(x0w??HWY.xEnd)-site.ox, xt=HWY.xToll+7-site.ox, a=HWY.xToll+60-site.ox, b=HWY.xToll+40-site.ox;
  return finalize(linePts(x0,zs,a,zs,3).concat(laneShift(a,zs,b,zg,8)).concat(linePts(b,zg,xt,zg,3).slice(1))); }
/* v55: dari gardu Gol II–V (lajur tengah) truk lurus melewati pulau gardu, lalu pindah ke lajur Jl. Lingkar Utara di depan corong */
function gateHead(site){ const ox=site.ox, oz=site.oz, zg=HWY.zWg-oz, zW=HWY.zW-oz, a=HWY.xMg1-ox, b=HWY.xMg0-ox;
  return linePts(HWY.xToll+7-ox,zg,a,zg,3).concat(laneShift(a,zg,b,zW,12)); }
function approachPath(site,bay,head){ const R=HWY.rTurn, b=site.xL+2.2, zW=HWY.zW-site.oz, H=head||gateHead(site), e=H[H.length-1];
  return finalize(H.concat(linePts(e.x,zW,b+R,zW,3).slice(1)).concat(arcPts(b+R,zW+R,R,-Math.PI/2,-Math.PI,16).slice(1)).concat(linePts(b,zW+R,b,site.Zr-5,2).slice(1))
    .concat(arcPts(site.xL+7.2,site.Zr-5,5,Math.PI,Math.PI/2,20).slice(1)).concat(yardTail(site,bay,site.xL+7.2).slice(1))); }
function departPath(site,bay,fromZ){ const R=HWY.rTurn, a=site.xR-2.2, zE=HWY.zE-site.oz, zg=HWY.zEg-site.oz, xt=HWY.xToll-7-site.ox, m0=HWY.xMg0-site.ox, m1=HWY.xMg1-site.ox;
  const pts=linePts(bay.x,fromZ,bay.x,site.Zr-RT,0.5).concat(arcPts(bay.x+RT,site.Zr-RT,RT,Math.PI,Math.PI/2,30).slice(1))
  .concat(linePts(bay.x+RT,site.Zr,site.xR-7.2,site.Zr,2).slice(1)).concat(arcPts(site.xR-7.2,site.Zr-5,5,Math.PI/2,0,20).slice(1))
  .concat(linePts(a,site.Zr-5,a,zE+R,2).slice(1)).concat(arcPts(a+R,zE+R,R,Math.PI,Math.PI*1.5,16).slice(1)).concat(linePts(a+R,zE,m0,zE,3).slice(1))
  .concat(laneShift(m0,zE,m1,zg,12)).concat(linePts(m1,zg,xt,zg,2).slice(1)); return finalize(pts); }
function highwayOutPath(site){ const zg=HWY.zEg-site.oz, zs=HWY.zEs-site.oz, a=HWY.xToll+40-site.ox, b=HWY.xToll+60-site.ox;
  return finalize(linePts(HWY.xToll-7-site.ox,zg,a,zg,3).concat(laneShift(a,zg,b,zs,8)).concat(linePts(b,zs,HWY.xEnd-site.ox,zs,3).slice(1))); }
const TRUCK_SPAWN={x:HWY.xEnd,z:HWY.zWs};
/* ---------- gerbang check-in truk & area tunggu (v32) ----------
   Semua truk berhenti di palang ujung jalan masuk halaman (akhir kurva masuk dari jalan depan), petugas gerbang
   mengecek surat jalan, lalu palang naik. Truk yang belum dapat bay menunggu di lajur halaman antara palang dan bay
   pertama (area tunggu), bay dibagikan urut kedatangan di gerbang (FIFO), jadi tidak ada truk ber-bay yang terjebak
   di belakang truk antrean. Kapasitas antrean dihitung dari panjang lajur, sehingga antrean tidak meluber ke jalan raya. */
function siteGate(s){ if(s.tgate) return s.tgate; const yZ=yardZ(s);
  const g={xc:s.xL+21.0,armX:s.xL+25.2,zArm0:yZ-1.8,zArm1:yZ+2.1,booth:{x:s.xL+27.6,z:yZ+3.25},home:{x:s.xL+26.5,z:yZ+2.65},headX:s.bays[0].x-6.4,armT:0,want:0,armFor:null,truck:null,seq:0,tk:0,checked:0,incoming:new Map()};
  g.cap=Math.max(1,1+Math.floor((g.headX+3.3-(g.armX+0.8+6.5))/9)); hidden(s,'tgate',g); return g; }
const gatePseudo=s=>({x:siteGate(s).headX-RY});   /* "bay" semu: ujung area tunggu, dipakai jalur truk yang belum dapat bay */
function gateS(site,P){ if(P.gateS!==undefined) return P.gateS; const g=siteGate(site), yZ=yardZ(site); let s=Infinity;
  for(let i=1;i<P.p.length;i++){ const a=P.p[i-1], b=P.p[i]; if(a.x<g.xc&&b.x>=g.xc&&Math.max(a.z,b.z)<site.Zr+0.8&&Math.min(a.z,b.z)>yZ-1.5){ s=P.L[i-1]+(P.L[i]-P.L[i-1])*(g.xc-a.x)/(b.x-a.x); break; } }
  P.gateS=s; return s; }
/* v50: giliran masuk gerbang. Truk yang lebih dulu berada < 40 m dari gerbang (nomor `gtk`) masuk lebih dulu; truk lain (< 70 m)
   berhenti di garis persimpangan terakhir sebelum halaman sampai truk bernomor lebih kecil lewat palang. Dulu truk dari jalan depan
   bisa menyalip truk yang sudah menunggu di jalan samping (seed 61). Truk di belakang pada lajur yang sama tidak ditunggu (tidak bisa
   lewat), dan setelah 30 dtk menunggu giliran truk boleh jalan (pengaman). */
function gateTurn(site,t,dg,dt){
  if(dg>70) return Infinity; const g=siteGate(site);
  if(dg<40&&t.gtkS!==site.id){ hidden(t,'gtk',++g.tk); hidden(t,'gtkS',site.id); hidden(t,'gtkW',0); }
  const mine=t.gtkS===site.id?t.gtk:Infinity;
  const P=t.path, J=pathJunctions(P,site.ox,site.oz), gs=gateS(site,P); let c=null;
  for(const k of J) if(k.sIn<gs) c=k;
  if(!c) return Infinity;
  const d=c.sIn-c.j.pre-(t.s+3.5)-0.2; if(d<0) return Infinity;
  if(c.j.occ.has(t)&&d<t.v*t.v/(2*t.dec*1.5)) return Infinity;   /* sudah memegang persimpangan dan tidak sempat berhenti */
  const fx=Math.sin(t.heading), fz=Math.cos(t.heading);
  for(const o of site.trucks){ if(o===t||o.state!=='approach'||o.gated||o.gtkS!==site.id||!(o.gtk<mine)) continue;
    const rx=o.pos.x-t.pos.x, rz=o.pos.z-t.pos.z;
    if(Math.cos(o.heading-t.heading)>0.85&&rx*fx+rz*fz<0&&Math.abs(rx*fz-rz*fx)<2.5) continue;   /* di belakang, lajur sama */
    if(t.v<0.05&&d<1.5) hidden(t,'gtkW',(t.gtkW||0)+dt); if(t.gtkW>30) return Infinity;
    if(c.j.occ.has(t)) jRelease(c.j,t); else { const i=c.j.q.indexOf(t); if(i>=0) c.j.q.splice(i,1); }
    return d; }
  return Infinity; }
const queuedCount=site=>site.trucks.reduce((n,o)=>n+(o.queued&&o.state!=='away'?1:0),0)+siteGate(site).incoming.size;
/* beban gerbang: truk yang masih harus check-in (belum lewat palang) + yang antre, termasuk kiriman antar-gudang yang sedang menuju.
   Dipakai untuk menolak tambahan truk antre/alihan supaya antrean check-in tidak sampai menunggu di jalan raya */
/* v51: jadwal kedatangan. Truk dari pool yang sedang menuju gerbang dan belum check-in (termasuk yang dimuat di pabrik) dibatasi
   sebanyak kapasitas area tunggu (maks 2), supaya truk berikutnya tidak menunggu dua kali proses check-in di jalan depan gudang. */
const enRoute=site=>site.trucks.reduce((n,o)=>n+(!o.gated&&['factory','inbound','toll_in','approach','gate'].includes(o.state)?1:0),0);
const gateLoad=site=>site.trucks.reduce((n,o)=>n+((o.queued||(!o.gated&&['factory','inbound','toll_in','approach','gate'].includes(o.state)))&&o.state!=='away'?1:0),0)+siteGate(site).incoming.size;
/* ruang di area tunggu: truk berikutnya harus bisa lewat palang sepenuhnya (ekor > palang + 0,8 m) */
function laneRoom(site,t){ const g=siteGate(site), yZ=yardZ(site); let minRear=Infinity;
  for(const o of site.trucks){ if(o===t||!o.solid||o.state==='parked') continue; if(Math.abs(o.pos.z-yZ)>2.2||o.pos.x<g.armX-1) continue;
    const r=o.pos.x-3.4*Math.abs(Math.sin(o.heading)); if(r<minRear) minRear=r; }
  return minRear>=g.armX+0.8+6.6+2.6; }
function assignFromQueue(site){ let h=null;
  for(const o of site.trucks) if(o.queued&&o.gq!=null&&(o.state==='gate'||o.state==='yard_wait')&&(!h||o.gq<h.gq)) h=o;
  if(!h) return; const bay=freeBayFor(site,h.mode); if(!bay) return;
  h.queued=false; h.bay=bay; bay.truck=h;
  const P=h.path;
  if(P){ const e=P.p[P.p.length-1], ext=linePts(e.x,e.z,bay.x+RY,e.z,2).slice(1); if(ext.length){ const N=finalize(P.p.concat(ext)); N.ci=P.ci; N.gateS=P.gateS; h.path=N; } }
  else setPath(h,finalize(linePts(h.pos.x,h.pos.z,bay.x+RY,yardZ(site),2)),false,9,3);   /* sudah berhenti di ujung area tunggu: jalur baru ke bay */
  if(h.state==='yard_wait'){ h.state='approach'; logEvent(site,`${h.id} keluar dari area tunggu menuju ${bay.label}`,'#2E5BFF',h); }
  else logEvent(site,`${h.id} mendapat ${bay.label} saat check-in`,'#2E5BFF',h); }
/* ---------- antar-gudang (v33) ----------
   Truk menyimpan posisi dalam koordinat lokal gudang pemiliknya. Saat berpindah gudang, posisi & jalurnya digeser
   ke koordinat gudang baru (rehome) di titik yang tidak terikat aturan halaman mana pun: di jalan depan setelah keluar
   halaman asal (antar-gudang), atau di jalan tol (truk datang yang dialihkan). Setelah tugas selesai dan truk keluar
   lewat tol, truk kembali ke pool gudang asal (homeId). */
const siteEntry=B=>({x:B.gx*PX-PX/2,z:B.gz*PZ+PZ/2});
function siteTripPath(A,t,B){ const bay=t.bay||t.lastBay; if(!bay||A===B) return null;
  const xRn=A.gx*PX+PX/2, zS=A.gz*PZ+PZ/2, en=siteEntry(B);
  const pre=toWorld(linePts(bay.x,A.zDock+4,bay.x,A.Zr-RT,0.5).concat(arcPts(bay.x+RT,A.Zr-RT,RT,Math.PI,Math.PI/2,30).slice(1)),A);
  let mid; if(Math.abs(xRn-en.x)<1&&Math.abs(zS-en.z)<1) mid=[];
  else { const p=route({x:xRn,z:zS},'E',(n,h)=>n.x===en.x&&n.z===en.z&&(h==='S'||h==='N')); if(!p) return null; mid=routeCorners([{n:{x:xRn,z:zS},h:'E'},...p.slice(1)],'E'); }
  const tail=toWorld(yardTail(B,gatePseudo(B),B.xL+7.2),B);
  return polyPath(toLocal(pre.concat(mid,tail),A),4.6); }
/* alasan gudang B tidak bisa menerima truk t (null = bisa) */
function xferCheck(t,B){ const A=t.site; if(!B||B===A) return 'gudang yang sama';
  if(isSack(t)&&!B.kl) return 'tidak ada kuli bongkar karung';   /* v60 */
  if(queuedCount(B)>=siteGate(B).cap+1||gateLoad(B)>=siteGate(B).cap+1) return 'area tunggu penuh';   /* +1: truk boleh menunggu di palang gerbang (sudah di dalam halaman) */
  const e=expectedOcc(B), room=B.slots.length-e;
  if(DEST_BEFORE.includes(t.state)){ if(room<Math.max(t.total,t.done)) return 'staging penuh'; if(!siteTripPath(A,t,B)) return 'tidak ada rute'; return null; }
  if(t.mode==='unload'&&room<t.total) return 'staging penuh';
  if(t.mode==='load'&&e<2) return 'stok kosong';
  return null; }
function rehome(t,A,B){ const dx=A.ox-B.ox, dz=A.oz-B.oz;
  t.pos.x+=dx; t.pos.z+=dz; if(t.crew&&t.crew.on){ t.crew.x+=dx; t.crew.z+=dz; }
  if(t.path){ const N=finalize(t.path.p.map(p=>({x:p.x+dx,z:p.z+dz}))); N.ci=t.path.ci; t.path=N; }
  const i=A.trucks.indexOf(t); if(i>=0) A.trucks.splice(i,1); B.trucks.push(t); t.siteId=B.id;
  for(const pid of t.cargo){ const P=pid&&Store.get('pallets',pid); if(P) P.siteId=B.id; } }
function flushMoves(site){ for(const t of [...site.trucks]){ const to=t.moveTo; if(!to) continue; t.moveTo=null; const B=Store.get('sites',to); if(!B||B===site) continue;
    if(t.state==='transfer'){ rehome(t,site,B); B.tgate&&B.tgate.incoming.delete(t.id); t.state='approach'; t.mode='unload'; t.total=t.cargo.filter(Boolean).length; t.done=0; t.pending=0; t.assigned=null;
      t.queued=true; t.gq=null; t.gated=false; t.gateChecked=false; hidden(t,'xferFrom',site.id); t.dockId=null; hidden(t,'lastBay',null); }
    else rehome(t,site,B); } }
/* truk yang masih di jalan tol dialihkan ke gudang lain: langsung pindah pool, bay di gudang tujuan dibagikan lewat antrean gerbang */
function redirectIncoming(t,B){ const A=t.site; if(t.bay&&t.bay.truck===t) t.bay.truck=null; t.dockId=null; release(A,t);
  if(!t.homeId) hidden(t,'homeId',A.id); rehome(t,A,B); t.queued=true; t.gq=null; t.gated=false; t.gateChecked=false; hidden(t,'xferFrom',A.id);
  if(t.shipment){ if(t.mode==='unload'){ t.shipment.destination=B.name; } else { t.shipment.origin=B.name; } } }
/* pindah ke bay lain di gudang yang sama sebelum truk mengunci area manuver */
function bayChangeOk(t,nb){ const s=t.site; if(!nb||nb.siteId!==s.id||nb===t.bay) return false; if(nb.truck) return false;
  if(s.profile==='crossdock'&&((t.mode==='unload')!==(nb.i<xdHalf(s)))) return false;
  if(t.state==='factory'||t.state==='inbound'||t.state==='toll_in'||t.state==='gate') return true;
  if(t.state!=='approach'||t.res) return false;
  const onLane=Math.abs(t.pos.z-yardZ(s))<1.6&&Math.sin(t.heading)>0.7; return !onLane||t.pos.x+3.4<nb.x-2.4-8; }
/* ganti ujung jalur di lajur halaman (setelah kurva masuk) supaya berakhir di x tertentu, tanpa mengubah bagian yang sudah dilalui */
function retargetLane(t,xEnd){ const s=t.site, yZ=yardZ(s), P=t.path; if(!P) return; const pts=[];
  for(let i=0;i<P.p.length;i++){ const p=P.p[i]; if(Math.abs(p.z-yZ)<0.05&&p.x>s.xL+23.3&&P.L[i]>t.s+1) break; pts.push(p); }
  const last=pts[pts.length-1]; if(xEnd<=last.x+0.5) return; const N=finalize(pts.concat(linePts(last.x,yZ,xEnd,yZ,2).slice(1))); N.ci=Math.min(P.ci,N.p.length-2); N.gateS=P.gateS; t.path=N; }
function changeBay(t,nb){ if(!bayChangeOk(t,nb)) return false; const old=t.bay; if(old&&old.truck===t) old.truck=null; t.bay=nb; nb.truck=t;
  if(t.state==='approach'||t.state==='gate') retargetLane(t,nb.x+RY);
  return true; }
function gateTick(site,dt){ const g=siteGate(site);
  g.armT=clamp(g.armT+(g.want?1:-1)*dt/1.3,0,1);
  if(g.armFor){ const o=Store.get('trucks',g.armFor); if(!o||o.state==='away'||(o.gated&&o.pos.x-3.4>g.armX+0.8)){ g.armFor=null; g.want=0; } }
  /* truk ber-bay di palang tidak bisa melewati truk antrean di depannya (lajur tunggal): bay-nya diserahkan ke truk antrean
     paling depan, dan truk di palang ganti mengantre. Urutan fisik di lajur selalu sama dengan urutan dapat bay. */
  /* v39: berlaku juga saat lajur masih longgar. Truk yang lolos palang dengan bay sendiri akan tertahan di belakang truk area tunggu (dulu sampai > 2 menit) */
  const t=g.truck; if(t&&t.state==='gate'&&t.bay){ let h=null; for(const o of site.trucks) if(o.queued&&o.state==='yard_wait'&&o.gq!=null&&(!h||o.gq<h.gq)) h=o;
    const b=t.bay; if(h&&!(site.profile==='crossdock'&&((h.mode==='unload')!==(b.i<xdHalf(site))))){
      h.queued=false; h.bay=b; b.truck=h; if(h.path) retargetLane(h,b.x+RY); else setPath(h,finalize(linePts(h.pos.x,h.pos.z,b.x+RY,yardZ(site),2)),false,9,3); h.state='approach';
      t.dockId=null; t.queued=true; retargetLane(t,g.headX); /* jalur truk di palang dipotong lagi ke ujung area tunggu */ cutLaneTo(t,g.headX);
      logEvent(site,`${b.label} dialihkan ke ${h.id} yang sudah menunggu di area tunggu · ${t.id} ganti mengantre`,'#B76E00',h); } }
  assignFromQueue(site); }
/* potong jalur di lajur halaman supaya berhenti di xEnd (dipakai saat truk ber-bay berubah jadi truk antrean) */
function cutLaneTo(t,xEnd){ const s=t.site, yZ=yardZ(s), P=t.path; if(!P) return; const pts=[];
  for(let i=0;i<P.p.length;i++){ const p=P.p[i]; if(Math.abs(p.z-yZ)<0.05&&p.x>xEnd&&P.L[i]>t.s+1) break; pts.push(p); }
  const last=pts[pts.length-1]; if(last.x<xEnd-0.5) pts.push({x:xEnd,z:yZ}); const N=finalize(pts); N.ci=Math.min(P.ci,N.p.length-2); N.gateS=P.gateS; t.path=N; }
function goAway(site,t,wait){ if(t.fac||t.fromFac){ factoryRelease(t); t.fac=null; t.facId=null; t.fromFac=false; } if(t.crew){ const L=site.lounge, sp=L&&t.crew.spot!=null?L.spots[t.crew.spot]:null; if(sp&&sp.who===t.id) sp.who=null; crewIn(t); } release(site,t); jReleaseAll(t); if(t.dest){ const st=Store.get('stores',t.dest); if(st&&st.bays[0].truckId===t.id) st.bays[0].truckId=null; t.dest=null; } if(t.mode==='unload') clearCargo(t); else clearCargo(t);
  if(t.shipment) t.shipment.status=t.mode==='load'?'delivered':'completed';
  t.queued=false; t.gq=null; t.gated=false; if(t._commit) t._commit=null; if(t.gtkS) t.gtkS=null; if(t.xfer){ const B=Store.get('sites',t.xfer); if(B&&B.tgate) B.tgate.incoming.delete(t.id); t.xfer=null; }
  if(t.homeId&&t.homeId!==site.id) hidden(t,'moveTo',t.homeId);   /* truk antar-gudang kembali ke pool gudang asalnya (dipindah setelah loop simSite) */
  { const g=site.tgate; if(g){ if(g.truck===t) g.truck=null; if(g.armFor===t.id){ g.armFor=null; g.want=0; } } }
  t.state='away'; t.solid=false; t.dockId=null; t.wait=wait; t.pos.set(-500,0,-500); t.path=null; t.v=0; t.presence=0; }
/* ---------- sopir: naik-turun kabin, buka/tutup pintu, istirahat di Pos Sopir, kembali ke truk ---------- */
const CREW_SPEED=1.45, CAB_DOOR={x:-1.6,z:1.95}, CAB_STEP={x:-1.22,z:2.5}, STEP_Y=0.55;
/* v51: titik di sekitar kabin bergeser bersama kabin pada truk pendek (CDD/CDE) */
const cabL=(t,x,z)=>tLocal(t,x,z+truckDz(t));
const tLocal=(t,lx,lz)=>{ const c=Math.cos(t.heading), sn=Math.sin(t.heading); return {x:t.pos.x+lx*c+lz*sn,z:t.pos.z-lx*sn+lz*c}; };
function crewOf(t){ if(!t.crew) hidden(t,'crew',{on:false,inCab:true,x:0,z:0,h:0,v:0,pose:null,task:null,phase:null,route:null,spot:null,timer:0,doorOK:false,act:null}); return t.crew; }
function crewOut(t){ const d=crewOf(t), p=cabL(t,CAB_STEP.x,CAB_STEP.z); Object.assign(d,{on:false,inCab:false,x:p.x,z:p.z,y:STEP_Y,h:t.heading-Math.PI/2,v:0,pose:null,route:null,timer:0,ex:'open',en:null}); t.cabWant=1; return d; }
/* turun dari kabin: pintu terbuka → muncul di tangga kabin → melangkah turun → pintu ditutup */
function crewExit(t,d,dt){
  if(d.ex==='open'){ if((t.cabDoor||0)>0.95){ d.ex='climb'; d.timer=0.55; d.on=true; } return false; }
  if(d.ex==='climb'){ d.timer-=dt; const k=clamp(1-d.timer/0.55,0,1), a=cabL(t,CAB_STEP.x,CAB_STEP.z), b=cabL(t,CAB_DOOR.x,CAB_DOOR.z);
    d.x=lerp(a.x,b.x,k); d.z=lerp(a.z,b.z,k); d.y=STEP_Y*(1-k)*(1-k); d.h=t.heading-Math.PI/2; d.v=0.9;
    if(d.timer<=0){ d.y=0; d.v=0; t.cabWant=0; d.ex=null; return true; } return false; }
  return true; }
/* naik ke kabin: pintu dibuka → melangkah naik ke tangga → masuk (hilang) → pintu ditutup */
function crewEnter(t,d,dt){
  if(!d.en){ d.en='open'; t.cabWant=1; d.h=t.heading+Math.PI/2; d.v=0; d.pose=null; }
  if(d.en==='open'){ d.h+=angDiff(d.h,t.heading+Math.PI/2)*Math.min(1,dt*8); if((t.cabDoor||0)>0.95){ d.en='climb'; d.timer=0.55; } return false; }
  if(d.en==='climb'){ d.timer-=dt; const k=clamp(1-d.timer/0.55,0,1), a=cabL(t,CAB_DOOR.x,CAB_DOOR.z), b=cabL(t,CAB_STEP.x,CAB_STEP.z);
    d.x=lerp(a.x,b.x,k); d.z=lerp(a.z,b.z,k); d.y=STEP_Y*Math.sqrt(k); d.h=t.heading+Math.PI/2; d.v=0.9;
    if(d.timer<=0){ d.en='shut'; t.cabWant=0; d.on=false; d.v=0; } return false; }
  if(d.en==='shut'){ if((t.cabDoor||0)<0.05){ d.en=null; crewIn(t); return true; } return false; }
  return false; }
function crewIn(t){ const d=crewOf(t); d.on=false; d.inCab=true; d.y=0; d.en=null; d.ex=null; t.cabWant=0; d.task=null; d.phase=null; d.pose=null; d.act=null; d.route=null; t.circ=truckCirc(t); }
/* zona bahaya: kolom bay tempat truk lain sedang mundur/maju/berangkat */
function crewZones(site,t,x,z){ let ids=null; const add=o=>(ids||(ids=[])).push(o);
  for(const o of site.trucks){ if(o===t||!o.solid) continue; const st=o.state;
    const bay=o.bay&&o.bay.siteId===site.id?o.bay:o.lastBay, bx=bay?bay.x:o.pos.x;
    if(st==='reverse'){ if(x>bx-1.8&&x<bx+1.8&&z>site.zE&&z<o.pos.z+3.8) add(o); continue; }
    if(st==='pull'||st==='close'){ if(x>bx-1.8&&x<bx+1.8&&z>site.zE&&z<site.zDock+8.2) add(o); continue; }
    if((st==='depart'||st==='to_store')&&o.pos.z<site.Zr-1){
      const sn=Math.sin(o.heading), cs=Math.cos(o.heading), lx=(x-o.pos.x)*cs-(z-o.pos.z)*sn, lz=(x-o.pos.x)*sn+(z-o.pos.z)*cs;
      if(Math.abs(lx)<1.8&&lz>-3.8&&lz<7) add(o); } }
  return ids; }
const bodyGap=(o,x,z)=>{ let m=Infinity; for(const c of (o.cw||[])) m=Math.min(m,Math.hypot(c.x-x,c.z-z)-c.r); return m; };
/* truk benar-benar diam (tidak akan bergerak selama ada orang di jalurnya) */
const truckStill=o=>o.v<0.05&&((o.stuck||0)>1.0||(!o.path&&o.state==='docked'));   /* v51: truk docked tidak punya jalur (stuck tetap 0) tetapi jelas diam */
function crewDanger(site,t,x0,z0,x1,z1,patient){
  for(const o of site.trucks){ if(o===t||!o.solid||o.state==='parked') continue; const d1=bodyGap(o,x1,z1);
    const clear=o.v>0.05?0.95:(patient&&truckStill(o)?0.25:0.6); if(d1>=clear) continue; if(d1<bodyGap(o,x0,z0)-1e-4) return true; }
  const nxt=crewZones(site,t,x1,z1); if(!nxt) return false; const cur=crewZones(site,t,x0,z0)||[];
  return nxt.some(o=>!cur.includes(o)&&!(patient&&truckStill(o))); }
/* badan truk menghalangi langsung → buat jalan memutar lewat ujung depan/belakang truk */
function crewDetour(site,t,d,gx,gz){
  let best=null, bg=0.45;
  for(const o of site.trucks){ if(o===t||!o.solid||o.state==='parked'||o.v>0.05) continue;
    /* sampel rapat (tiap 0,5 m, sampai 8 m ke depan): pada ruas panjang, truk di depan sopir tetap terdeteksi */
    const SL=Math.hypot(gx-d.x,gz-d.z)||1, n=Math.max(1,Math.ceil(Math.min(SL,8)/0.5));
    for(let k=1;k<=n;k++){ const u=Math.min(1,k*0.5/SL), px=d.x+(gx-d.x)*u, pz=d.z+(gz-d.z)*u, g=bodyGap(o,px,pz); if(g<bg){ bg=g; best=o; } } }
  if(!best) return null;
  const o=best, fx=Math.sin(o.heading), fz=Math.cos(o.heading), rx=Math.cos(o.heading), rz=-Math.sin(o.heading);
  const loc=(x,z)=>({lx:(x-o.pos.x)*rx+(z-o.pos.z)*rz, lz:(x-o.pos.x)*fx+(z-o.pos.z)*fz}), W=loc(d.x,d.z), G=loc(gx,gz);
  const sW=W.lx>=0?1:-1, sG=G.lx>=0?1:-1, SIDE=2.0, END=4.7;
  const toW=(lx,lz)=>({x:o.pos.x+rx*lx+fx*lz, z:o.pos.z+rz*lx+fz*lz});
  const plan=e=>sW===sG?[toW(sW*SIDE,e)]:[toW(sW*SIDE,e),toW(sG*SIDE,e)];
  const len=pts=>{ let L=0, px=d.x, pz=d.z; for(const p of pts){ L+=Math.hypot(p.x-px,p.z-pz); px=p.x; pz=p.z; } return L+Math.hypot(gx-px,gz-pz); };
  /* titik memutar tidak boleh masuk platform dock atau badan jalan */
  const okPt=p=>!(p.z<site.zE+0.4&&p.x>site.xs0-0.5&&p.x<site.xs1+0.5)&&!(site.Zr!=null&&p.z>site.Zr-2.4);
  const opts=[plan(END),plan(-END)].filter(pts=>pts.every(okPt));
  if(!opts.length) return null;
  const r=opts.sort((a,b)=>len(a)-len(b))[0]; r.of=o; return r; }
function crewWalk(site,t,d,dt){
  if(!d.route||!d.route.length){ d.v=0; return true; }
  const g=d.route[0], dx=g.x-d.x, dz=g.z-d.z, L=Math.hypot(dx,dz);
  if(L<0.05){ d.route.shift(); if(d.detN) d.detN--; if(!d.route.length){ d.v=0; return true; } return false; }
  const step=Math.min(L,CREW_SPEED*dt), nx=d.x+dx/L*step, nz=d.z+dz/L*step;
  if(d.detourCd>0) d.detourCd-=dt;
  if(d.safe&&crewDanger(site,t,d.x,d.z,nx,nz,(d.blockT||0)>1.5)){ d.v=0; d.blockT=(d.blockT||0)+dt;
    /* v48: truk yang diputari ternyata mulai berjalan → batalkan jalan memutar dan tunggu di tempat (dulu sopir bisa "mengejar" truk yang berangkat > 20 dtk) */
    if(d.detN&&d.detOf&&d.detOf.v>0.05){ d.route.splice(0,d.detN); d.detN=0; d.detOf=null; d.detourCd=4; }
    if(d.blockT>2.5&&!(d.detourCd>0)){ const pts=crewDetour(site,t,d,g.x,g.z); d.detourCd=5; if(pts){ d.route.unshift(...pts); d.detN=pts.length; d.detOf=pts.of; d.blockT=1.6; return false; } }
    /* tertahan dekat badan truk → menyingkir menjauh sampai jarak aman */
    { let near=null, gap=0.95; for(const o of site.trucks){ if(o===t||!o.solid||o.state==='parked') continue; const gg=bodyGap(o,d.x,d.z); if(gg<gap&&(o.v>0.05||d.blockT>0.8)){ gap=gg; near=o; } }
      if(near){ let cx=0,cz=0,best=Infinity; for(const c of near.cw){ const q=Math.hypot(c.x-d.x,c.z-d.z)-c.r; if(q<best){ best=q; cx=c.x; cz=c.z; } }
        let ax=d.x-cx, az=d.z-cz; const al=Math.hypot(ax,az)||1; ax/=al; az/=al;
        if(near.v>0.05){ const rx=Math.cos(near.heading), rz=-Math.sin(near.heading), sd=((d.x-near.pos.x)*rx+(d.z-near.pos.z)*rz)>=0?1:-1; ax=rx*sd; az=rz*sd; }   /* v48: truk berjalan → menyingkir ke samping, bukan lari di depannya */ const st=Math.min(CREW_SPEED*0.8*dt,0.95-gap+0.02), rx=d.x+ax*st, rz=d.z+az*st;
        if(!site.trucks.some(o=>o!==t&&o!==near&&o.solid&&bodyGap(o,rx,rz)<0.5)){ d.x=rx; d.z=rz; d.v=CREW_SPEED*0.8; d.h+=angDiff(d.h,Math.atan2(ax,az))*Math.min(1,dt*8); } }
      else d.h+=angDiff(d.h,Math.atan2(dx,dz))*Math.min(1,dt*6); }
    return false; }
  d.blockT=Math.max(0,(d.blockT||0)-dt*0.6); /* menyusut perlahan: bolak-balik tetap terhitung tertahan */
  d.x=nx; d.z=nz; d.v=CREW_SPEED; d.h+=angDiff(d.h,Math.atan2(dx,dz))*Math.min(1,dt*10); return false; }
/* buka/tutup pintu belakang */
function driverStep(t,dt,goal){
  const d=crewOf(t);
  if(d.task!=='door'){ if(!d.inCab) return false; crewOut(t); d.task='door'; d.phase='out'; d.safe=false; t.circ=truckCircDrv(t); }
  switch(d.phase){
    case 'out': if(crewExit(t,d,dt)){ d.phase='toRear'; d.route=[cabL(t,-1.62,1.7),tLocal(t,-1.62,-3.95),tLocal(t,0,-4.35)]; } break;
    case 'toRear': if(crewWalk(t.site,t,d,dt)){ d.phase='door'; d.timer=0.35; d.h=t.heading; } break;
    case 'door': d.pose='push'; d.doorOK=true; t.wantDoors=goal;
      if((goal&&t.doorsT>0.995)||(!goal&&t.doorsT<0.005)){ d.timer-=dt; if(d.timer<=0){ d.pose=null; d.doorOK=false; d.phase='toCab'; d.route=[tLocal(t,-1.62,-3.95),cabL(t,-1.62,1.7),cabL(t,CAB_DOOR.x,CAB_DOOR.z)]; } } break;
    case 'toCab': if(crewWalk(t.site,t,d,dt)){ d.phase='in'; } break;
    case 'in': if(crewEnter(t,d,dt)) return true; break;
  }
  return false;
}
/* istirahat di Pos Sopir selama truk dibongkar/dimuat */
function crewStartRest(site,t){
  const L=site.lounge; if(!L) return false; const free=L.spots.map((sp,i)=>i).filter(i=>!L.spots[i].who); if(!free.length) return false;
  const pairWanted=free.filter(i=>{ const sp=L.spots[i]; return sp.pair!=null&&L.spots[sp.pair].who; });
  const pickI=pairWanted.length&&RAND()<0.75?pick(pairWanted):pick(free), sp=L.spots[pickI]; sp.who=t.id;
  const d=crewOut(t); d.task='rest'; d.phase='out'; d.spot=pickI; d.safe=true; t.circ=truckCirc(t);
  const front=cabL(t,-1.62,3.95), A=L.adm, ai=A?A.who.findIndex(w=>!w):-1; if(ai>=0) A.who[ai]=t.id; d.adm=ai; d.admDone=ai<0;
  /* v59: lewat loket kantor admin dulu (serahkan surat jalan), lalu ke Pos Sopir. Dua loket penuh = langsung istirahat */
  d.route=[front,{x:front.x,z:site.walkZ},{x:site.walkX,z:site.walkZ},...(ai>=0?[{x:A.x,z:A.z[ai]}]:[L.entry,{x:sp.x,z:sp.z}])];
  return true; }
const admFree=(L,t,d)=>{ const A=L&&L.adm; if(A&&d.adm>=0&&A.who[d.adm]===t.id) A.who[d.adm]=null; d.adm=-1; };
function crewStartReturn(site,t){ const d=crewOf(t), L=site.lounge, sp=L.spots[d.spot]; if(sp&&sp.who===t.id) sp.who=null; admFree(L,t,d);
  const front=cabL(t,-1.62,3.95); d.phase='toTruck'; d.pose=null; d.act=null;
  d.route=[L.entry,{x:site.walkX,z:site.walkZ},{x:front.x,z:site.walkZ},front,cabL(t,CAB_DOOR.x,CAB_DOOR.z)]; }
function crewStartWait(t){ const d=crewOut(t); d.task='wait'; d.phase='out'; d.safe=false; d.route=[tLocal(t,-2.4,2.9)]; }
/* ---------- v37: truk mogok di dock ----------
   Saat truk siap berangkat (muatan selesai, sopir di kabin), sekali per kunjungan dock ada peluang BK_CHANCE mesin tidak mau menyala.
   Bay tetap terisi, sopir turun ke depan kabin dan menelepon bengkel. Tanpa tindakan, perbaikan butuh 3–5 menit; aksi peringatan
   "Kirim mekanik" mempercepatnya (mekanik datang ±25 dtk, memperbaiki ±40 dtk). Truk mogok tidak memblokir jalur truk lain. */
const BK_CHANCE=0.04, BK_SPOT={x:-1.05,z:4.35};   /* v49: lebih ke tengah depan kabin (dulu x −1,62), supaya tidak tersenggol truk yang mundur ke bay sebelah */
function startBreakdown(site,t){ hidden(t,'broken',{t:0,need:180+RAND()*120,mech:false,mechAt:null,cause:pick(['Aki soak','Mesin tidak mau menyala','Selang radiator bocor','Kabel starter putus'])});
  const d=crewOut(t); d.task='wait'; d.phase='out'; d.safe=false; d.route=[cabL(t,BK_SPOT.x,BK_SPOT.z)]; d.brk=true;
  logEvent(site,`${t.id} mogok di ${t.bay.label} · ${t.broken.cause.toLowerCase()}`,'#C2410C',t); }
function sendMechanic(t){ const B=t.broken; if(!B) return 'Truk ini tidak sedang mogok'; if(B.mech) return 'Mekanik sudah dalam perjalanan';
  B.mech=true; B.mechAt=B.t; B.need=Math.min(B.need,B.t+65); logEvent(t.site,`Mekanik dikirim ke ${t.id} (${t.bay?t.bay.label:'dock'})`,'#2E5BFF',t); return `Mekanik menuju ${t.id}`; }
/* sopir truk mogok: berdiri di depan kabin sambil menelepon, kembali ke kabin setelah mesin hidup */
function crewBreakLife(t){ const d=crewOf(t), B=t.broken;
  if(d.task==='wait'&&d.phase==='waiting'){ d.h=t.heading+Math.atan2(1.05,-0.6); d.pose=B.mech&&B.t-B.mechAt>25?'look':'phone'; d.act='wait';
    if(B.t>=B.need){ d.phase='back'; d.pose=null; d.brk=false; d.route=[cabL(t,CAB_DOOR.x,CAB_DOOR.z)]; } }
  return d.inCab; }
function crewTick(site,t,dt){
  const d=t.crew; if(!d||(!d.on&&d.en!=='shut'&&d.ex!=='open')||d.task==='door') return;
  if(d.task==='rest'){ const L=site.lounge;
    switch(d.phase){
      case 'out': if(crewExit(t,d,dt)) d.phase='toLounge'; break;
      case 'toLounge': if(crewWalk(site,t,d,dt)){ if(!d.admDone){ d.phase='admin'; d.timer=7+(strHash(t.id)%50)/10; d.h=L.adm.face; } else { d.phase='lounge'; const sp=L.spots[d.spot]; d.h=sp.face; d.act=sp.kind; } } break;
      case 'admin': { const A=L.adm; d.x=A.x; d.z=A.z[d.adm]; d.h=A.face; d.act='admin'; d.timer-=dt; d.pose=d.timer>2.5?'clipboard':'point';   /* serahkan surat jalan, tunggu cap & tanda tangan */
        if(d.timer<=0){ admFree(L,t,d); d.admDone=true; d.pose=null; d.act=null; const sp=L.spots[d.spot]; d.route=[L.entry,{x:sp.x,z:sp.z}]; d.phase='toLounge'; } break; }
      case 'lounge': { const sp=L.spots[d.spot]; d.x=sp.x; d.z=sp.z; d.h=sp.face; const mate=sp.pair!=null&&L.spots[sp.pair].who&&site.trucks.some(o=>o.id===L.spots[sp.pair].who&&o.crew&&o.crew.phase==='lounge');
        d.pose=sp.kind==='bench'?'sit':sp.kind==='stool'?(mate?'sitchat':'sit'):sp.kind==='counter'?'drink':(mate?'chat':'phone'); d.act=sp.kind==='stand'&&!mate?'phone':sp.kind; break; }
      case 'toTruck': if(crewWalk(site,t,d,dt)){ d.phase='in'; } break;
      case 'in': crewEnter(t,d,dt); break; }
  } else if(d.task==='wait'){
    switch(d.phase){
      case 'out': if(crewExit(t,d,dt)) d.phase='toSpot'; break;
      case 'toSpot': if(crewWalk(site,t,d,dt)){ d.phase='waiting'; d.h=t.heading+Math.PI; d.pose='phone'; d.act='wait'; } break;
      case 'back': if(crewWalk(site,t,d,dt)){ d.phase='in'; } break;
      case 'in': crewEnter(t,d,dt); break; }
  }
}
function crewDockLife(site,t){ /* dipanggil selama truk docked di gudang */
  const d=crewOf(t), left=t.total-t.done;
  if(t.restPlan&&d.inCab&&left>=2&&t.done/Math.max(1,t.total)<0.6){ if(crewStartRest(site,t)) t.restPlan=false; }
  if(d.task==='rest'&&d.phase==='lounge'&&(left<=1||t.done/Math.max(1,t.total)>=0.8)) crewStartReturn(site,t);
  if(d.task==='rest'&&(d.phase==='toLounge'||d.phase==='out'||d.phase==='admin')&&left<=0){ const L=site.lounge, sp=L.spots[d.spot]; if(sp&&sp.who===t.id) sp.who=null; admFree(L,t,d); d.pose=null; d.act=null; d.phase='toTruck'; d.route=[cabL(t,-1.62,3.95),cabL(t,CAB_DOOR.x,CAB_DOOR.z)]; }
  return d.inCab;
}
function crewStoreLife(t){ const d=crewOf(t), fin=t.done>=t.total&&t.pending===0&&!t.assigned;
  if(t.waitPlan&&d.inCab){ crewStartWait(t); t.waitPlan=false; }
  if(d.task==='wait'&&d.phase==='waiting'&&((t.storePhase==='load'&&t.done>=t.total-1)||(fin&&t.wait>0.5))){ d.phase='back'; d.pose=null; d.route=[cabL(t,CAB_DOOR.x,CAB_DOOR.z)]; }
  return d.inCab; }
function truckStep(site,t,dt){
  const others=site.trucks;
  crewTick(site,t,dt);
  t.cabDoor=clamp((t.cabDoor||0)+((t.cabWant?1:-1))*dt*2.6,0,1);
  if(!t.crew||!t.crew.on||t.crew.task!=='door'||t.crew.doorOK) t.doorsT=clamp(t.doorsT+(t.wantDoors?1:-1)*dt*0.55,0,1);
  switch(t.state){
    case 'away':
      t.wait-=dt*WX.arrive;
      if(t.wait<=0&&enRoute(site)>=Math.min(2,siteGate(site).cap)) t.wait=2;   /* gudang dengan area tunggu 1 truk (BGR-02, DPK-01): satu truk menuju gerbang pada satu waktu */
      else if(t.wait<=0){ const pm=isSack(t)?sackPlan(site,t):planMode(site), q=queuedCount(site), bay=pm&&q===0?freeBayFor(site,pm.mode):null;
        let clear=true; for(const o of Store.tables.trucks.values()){ if(o!==t&&o.solid&&Math.hypot(o.pos.x+o.site.ox-TRUCK_SPAWN.x,o.pos.z+o.site.oz-TRUCK_SPAWN.z)<22){ clear=false; break; } }
        /* bay kosong & antrean kosong: truk langsung dijadwalkan ke bay. Bay penuh: truk boleh datang dan menunggu di area tunggu bila masih muat */
        if(bay&&clear&&pm) dispatch(site,t,bay,pm);
        /* v39: selama operator forklift bergiliran istirahat, layanan dock berkurang, jadi truk tanpa bay tidak dikirim ke area tunggu dulu */
        else if(pm&&clear&&!bay&&q<siteGate(site).cap&&!site.forks.some(f=>f.lunch)){ if(RAND()<0.5) dispatch(site,t,null,pm); else t.wait=3+RAND()*6; }
        else t.wait=1.5; }
      return;
    case 'factory': factoryStep(site,t,dt); break;
    case 'inbound': {
      const block=Math.min(lookAheadTruck(t,site),truckJunctionBlock(site,t)); t.presence=t.fromFac?1:clamp(t.s/40,0,1);
      if(t.fromFac) factoryLeft(site,t);
      if(moveStep(t,dt,block)){ t.state='toll_in'; t.wait=1.6; if(t.fromFac){ factoryRelease(t); t.fromFac=false; } }
      break; }
    case 'toll_in':
      t.wait-=dt; if(t.wait<=0){ const FD=t.fac&&facDock(t);
        if(FD&&FD.d){ t.state='factory'; t.fp='drive'; t.presence=1; t.kwT=0; t.kwWait=false; setPath(t,facInPath(site,FD.F,FD.d),false,9,3);   /* v70: truk kosong ke pabrik */
          { const P=t.path, ci=P.ci; t.kwS=null; for(let s=P.len*0.5;s<P.len;s+=0.25){ if(samplePath(P,s).x+site.ox>=KAW_HOLD){ t.kwS=s; break; } } P.ci=ci; } }
        else { t.state='approach'; t.presence=1; setPath(t,approachPath(site,t.bay||gatePseudo(site)),false,9,3); } }
      break;
    case 'approach': {
      if(t.fromFac){ factoryLeft(site,t); if(t.gated){ factoryRelease(t); t.fromFac=false; } }   /* v55, v68 */
      if(!t.gated){ const g=siteGate(site), d=gateS(site,t.path)-t.s;
        if(d<-1.5){ t.gated=true; if(t.gtkS) t.gtkS=null; }   /* pengaman: jalur tanpa gerbang */
        else { t.presence=1; moveStep(t,dt,Math.min(lookAheadTruck(t,site),truckJunctionBlock(site,t),Math.max(0,d),gateTurn(site,t,d,dt),wbBlock(t,dt)));   /* v69: jembatan timbang */
          if(d<0.6&&t.v<0.05&&!g.truck){ t.state='gate'; t.v=0; g.truck=t; t.gateT=0; t.gateChecked=false; if(t.gq==null) t.gq=++g.seq;
            logEvent(site,`${t.id} tiba di gerbang ${site.name} · check-in`,'#1E2A55',t); }
          break; } }
      if(!t.bay){ t.state='yard_wait'; break; }
      const r=regionOf(site,t.bay), fx=t.pos.x+3.4, onFront=Math.abs(t.pos.z-yardZ(site))<1.6&&Math.sin(t.heading)>0.7;
      let block=Math.min(lookAheadTruck(t,site),resBlock(site,t),truckJunctionBlock(site,t));
      if(!t.res&&onFront){ if(fx>r.x0-26 && canAcquire(site,t,r,true)) acquire(site,t,r); else block=Math.min(block,r.x0-fx-0.6); }
      t.presence=1;
      if(moveStep(t,dt,block)){ t.state='prep'; t.wait=0.6; t.wantDoors=0; }
      break; }
    case 'gate': { const g=siteGate(site); t.presence=1; t.v=0; t.gateT+=dt;
      if(!t.gateChecked&&t.gateT>45) t.gateChecked=true;   /* pengaman bila petugas gerbang berhalangan */
      if(t.gateChecked&&g.armFor!==t.id&&t.gateT>46&&!g.armFor&&laneRoom(site,t)){ g.armFor=t.id; g.want=1; }
      if(g.armFor===t.id&&g.armT>0.97){ t.gated=true; if(t.gtkS) t.gtkS=null; g.truck=null; g.checked++; t.state=t.bay?'approach':'yard_wait';
        logEvent(site,t.bay?`${t.id} lolos check-in · menuju ${t.bay.label}`:`${t.id} lolos check-in · menunggu bay di area tunggu`,t.bay?'#178A55':'#B76E00',t); }
      break; }
    case 'yard_wait':
      t.presence=1; moveStep(t,dt,lookAheadTruck(t,site));
      break;
    case 'prep':
      t.wait-=dt; if(t.wait<=0&&driverStep(t,dt,1)){ t.state='reverse'; setPath(t,reversePath(site,t.bay),true,2.1,1.6); }
      break;
    case 'reverse':
      if(moveStep(t,dt,lookAheadTruck(t,site))){ t.state='docked'; t.wait=0; release(site,t); kpiOnDock(site,t); t.bay.today++; site.arrivals++; if(site.profile==='cold'){ hidden(t,'coldCheck',5.5+RAND()*2); logEvent(site,`${t.id} · cek suhu muatan di ${t.bay.label}`,'#0EA5E9',t); } hidden(t,'restPlan',RAND()<0.85);
        if(t.shipment) t.shipment.status=t.mode==='load'?'loading':'unloading';
        logEvent(site,`${t.id} tiba di ${t.bay.label} · ${t.mode==='load'?'muat':'bongkar'} ${t.total} palet`,'#2E5BFF',t); }
      break;
    case 'docked':
      if(t.coldCheck>0&&t.doorsT>0.99){ t.coldCheck-=dt; if(t.coldCheck<=0){ t.coldCheck=0; t.coldTemp=(-19.2+RAND()*1.4); } } {
      const inCab=crewDockLife(site,t);
      if(t.mode==='load'&&t.done+t.pending<t.total&&!t.assigned&&!site.slots.some(x=>x.occupied&&!x.reserved)&&!rkCanFeed(site)&&!xdCanFeed(site)){ t.starve=(t.starve||0)+dt;
        if(t.starve>25){ t.total=t.done+t.pending; t.starve=0; if(t.shipment) t.shipment.total=t.total; logEvent(site,`${t.id} berangkat dengan muatan parsial (${t.total} palet) · stok habis`,'#C2410C',t); } } else t.starve=0;
      if(t.broken){ const B=t.broken; B.t+=dt; const back=crewBreakLife(t);
        if(B.t>=B.need&&back){ logEvent(site,`${t.id} sudah diperbaiki${B.mech?' mekanik':''} · siap berangkat`,'#178A55',t); t.broken=null; t.wait=0; } }
      else if(t.done>=t.total&&t.pending===0&&!t.assigned&&inCab&&!kuliOn(site,t)){ t.wait+=dt;
        if(!t.bkRoll&&t.wait>1){ hidden(t,'bkRoll',true); if(RAND()<BK_CHANCE){ startBreakdown(site,t); break; } }
        if(t.wait>2 && canAcquire(site,t,regionOf(site,t.bay),false)){ acquire(site,t,regionOf(site,t.bay)); kpiOnPull(site,t); t.state='pull'; t.bkRoll=false; setPath(t,finalize(linePts(t.bay.x,site.zDock,t.bay.x,site.zDock+4,0.5)),false,1.6,1.6); } }
      else t.wait=0;
      break; }
    case 'pull':
      if(moveStep(t,dt,lookAheadTruck(t,site))){ t.state='close'; }
      break;
    case 'close':
      if(driverStep(t,dt,0)){ const bay=t.bay; bay.truck=null; if(t.mode==='load'){ site.outToday++; sortShip(site,t); } else applyRestock(site);
        if(t.shipment) t.shipment.status=t.mode==='load'?'in_transit':'completed';
        hidden(t,'lastBay',bay);
        if(t.mode==='load'&&!t.dest&&!t.xfer&&t.done>0&&RAND()<0.18){ const opts=Store.all('sites').filter(B=>B!==site&&!xferCheck(t,B)); if(opts.length) hidden(t,'xfer',pick(opts).id); }   /* sebagian muatan dikirim ke gudang lain (stok antar-gudang) */
        if(t.xfer){ const B=Store.get('sites',t.xfer), why=B&&xferCheck(t,B), XP=B&&!why?siteTripPath(site,t,B):null;
          if(XP){ t.state='transfer'; setPath(t,XP,false,8,3); siteGate(B).incoming.set(t.id,t); if(!t.homeId) hidden(t,'homeId',site.id);
            if(t.shipment){ t.shipment.destination=B.name; t.shipment.customer=B.name; }
            logEvent(site,`${t.id} berangkat dari ${bay.label} ke ${B.name} · antar-gudang ${t.cargo.filter(Boolean).length} palet`,'#178A55',t); logEvent(B,`${t.id} dalam perjalanan dari ${site.name} · ${t.cargo.filter(Boolean).length} palet antar-gudang`,'#2E5BFF',t); break; }
          logEvent(site,`${t.id} batal ke ${B?B.name:'gudang tujuan'} (${why||'tidak ada rute'}) · berangkat via tol`,'#C2410C',t); t.xfer=null; }
        const st=t.dest?Store.get('stores',t.dest):null, P=st?storeTripPath(site,t,st):null;
        if(P){ t.state='to_store'; setPath(t,P,false,8,3); logEvent(site,`${t.id} berangkat dari ${bay.label} ke ${st.name}`,'#178A55',t); }
        else { if(st){ st.bays[0].truckId=null; t.dest=null; } t.state='depart'; logEvent(site,`${t.id} berangkat dari ${bay.label} ${t.mode==='load'?'ke '+t.place:'(kosong)'}`,'#178A55',t); setPath(t,departPath(site,bay,site.zDock+4),false,7.5,2.6); } }
      break;
    case 'transfer': {   /* gudang → gudang lain: setelah keluar halaman, truk diserahkan ke gudang tujuan (flushMoves) */
      const block=Math.min(lookAheadTruck(t,site),truckJunctionBlock(site,t),zrYield(site,t)); t.presence=1;
      if(t.res && (t.pos.z<site.zDock-6 || (t.pos.z>site.Zr-0.5 && t.pos.x-3.6>t.res.x1))) release(site,t);
      moveStep(t,dt,block);
      if(!t.res&&t.pos.z>site.Zr-0.8&&!t.moveTo) hidden(t,'moveTo',t.xfer);
      break; }
    case 'to_store': {
      if(t.pendingDest) applyRedirect(site,t);
      const block=Math.min(lookAheadTruck(t,site),truckJunctionBlock(site,t),zrYield(site,t)); t.presence=1;
      if(t.res && (t.pos.z<site.zDock-6 || (t.pos.z>site.Zr-0.5 && t.pos.x-3.6>t.res.x1))) release(site,t);
      if(moveStep(t,dt,block)){ t.state='store_prep'; t.wait=0.6; t.wantDoors=0; }
      break; }
    case 'store_prep':
      t.wait-=dt; if(t.wait<=0&&driverStep(t,dt,1)){ const st=Store.get('stores',t.dest); t.state='store_reverse'; setPath(t,storeReversePath(site,st),true,2.1,1.6); }
      break;
    case 'store_reverse':
      if(moveStep(t,dt,lookAheadTruck(t,site))){ const st=Store.get('stores',t.dest); t.state='store_docked'; t.dockId=st.bays[0].id; st.bays[0].truckId=t.id; st.trucks.push(t);
        t.mode='unload'; t.total=t.cargo.filter(Boolean).length; t.done=0; t.pending=0; t.wait=0; hidden(t,'storePhase','unload'); hidden(t,'waitPlan',true); st.bays[0].today++;
        if(t.shipment) t.shipment.status='unloading'; logEvent(site,`${t.id} tiba di ${st.name} · bongkar ${t.total} palet`,'#7C3AED',t); }
      break;
    case 'store_docked': {
      const st=Store.get('stores',t.dest), inCab=crewStoreLife(t);
      if(t.done>=t.total&&t.pending===0&&!t.assigned){
        if(t.storePhase==='unload'){ st.receivedToday+=t.total; if(t.shipment) t.shipment.status='delivered';
          const ret=st.slots.filter(s=>s.data&&s.data.retur&&!s.reserved).length;
          if(ret>0){ t.storePhase='load'; t.mode='load'; t.total=Math.min(2,ret); t.done=0; logEvent(site,`${st.name} memuat ${t.total} palet retur ke ${t.id}`,'#7C3AED',t); break; } }
        t.wait+=dt; if(t.wait>1.5&&inCab){ t.state='store_pull'; setPath(t,storePullPath(site,st),false,1.6,1.6); } }
      else t.wait=0;
      break; }
    case 'store_pull':
      if(moveStep(t,dt,lookAheadTruck(t,site))){ t.state='store_close'; t.wait=0; hidden(t,'closed',false); }
      break;
    case 'store_close':
      if(t.closed||(t.closed=driverStep(t,dt,0))){ const st=Store.get('stores',t.dest), ret=t.cargo.filter(Boolean).length;
        /* pulang membawa retur = ikut antrean gerbang seperti truk lain (bay dibagikan saat check-in) */
        if(ret&&!t.queued&&queuedCount(site)<siteGate(site).cap){ t.queued=true; t.gq=null; }
        if(ret&&!t.queued&&(t.wait=(t.wait||0)+dt)<60) break;
        st.bays[0].truckId=null; st.trucks.splice(st.trucks.indexOf(t),1);
        const P=ret&&t.queued?storeToHomePath(site,t,st,gatePseudo(site)):null;
        if(P){ t.dockId=null; t.gated=false; t.gateChecked=false; t.mode='unload'; t.total=ret; t.done=0; t.pending=0; st.returnsToday+=ret;
          const sh=newShipment(site,t,'unload'); sh.origin=st.name; sh.customer=st.name; sh.total=ret; sh.status='in_transit'; t.shipmentId=sh.id;
          t.state='approach'; t.dest=null; setPath(t,P,false,8,3); logEvent(site,`${t.id} kembali ke ${site.name} membawa ${ret} palet retur`,'#2E5BFF',t); }
        else { t.queued=false; const Q=storeToTollPath(site,t,st); t.dockId=null; t.dest=null; t.state='leave'; setPath(t,Q,false,8,3); } }
      break;
    case 'leave': {
      const block=Math.min(lookAheadTruck(t,site),truckJunctionBlock(site,t)); t.presence=1;
      if(moveStep(t,dt,block)){ t.state='toll_out'; t.wait=1.6; }
      break; }
    case 'depart': {
      const block=Math.min(lookAheadTruck(t,site),resBlock(site,t),truckJunctionBlock(site,t),zrYield(site,t));
      if(t.res && t.pos.z>site.Zr-0.5 && t.pos.x-3.6>t.res.x1) release(site,t);
      t.presence=1;
      if(moveStep(t,dt,block)){ release(site,t); t.state='toll_out'; t.wait=1.6; }
      break; }
    case 'toll_out':
      t.wait-=dt; if(t.wait<=0){ t.state='highway'; setPath(t,highwayOutPath(site),false,HWY.vToll,4); }
      break;
    case 'highway': {
      const block=Math.min(lookAheadTruck(t,site),truckJunctionBlock(site,t));
      t.presence=t.path?clamp((t.path.len-t.s)/60,0,1):0;
      if(moveStep(t,dt,block)) goAway(site,t,3+RAND()*6);
      break; }
  }
  t.stuck = (t.path && t.v<0.02 && t.state!=='gate' && t.state!=='yard_wait' && !(t.state==='factory'&&(t.kwWait||t.fp==='prep'||t.fp==='arrive'))) ? t.stuck+dt : 0;   /* antre resmi di gerbang/area tunggu bukan macet */
  if(t.stuck>300 && (['inbound','approach','depart','highway','to_store','leave','transfer'].includes(t.state)||(t.state==='factory'&&(t.fp==='drive'||t.fp==='rev')))){ if(t.bay&&t.bay.truck===t) t.bay.truck=null; goAway(site,t,5); }
}

/* ---------- forklifts ---------- */
function spanFree(site,f,a){ const ok=new Set();
  for(const sp of site.spans){ if(sp.owner===f||!(sp.x0<a.x1&&a.x0<sp.x1)) continue;
    /* v51: pemilik span yang masih mundur keluar dari trailer/slot (belum di koridor) bergerak berlawanan arah span sesaat, jadi jarak ikut diperbesar.
       Dulu forklift pengikut menabrak ekor forklift yang mundur ke koridor (seed `30 12 malam` v51 awal, BGR-02 FL1 × FL3) */
    const o=sp.owner, gm=Math.abs(o.pos.z-site.zc)<0.35&&!o.rev?4.4:8.0, follows = !sp.keep && sp.dir===a.dir && (a.dir>0 ? a.xs < Math.min(o.pos.x, sp.xs-1.3)-gm : a.xs > Math.max(o.pos.x, sp.xs+1.3)+gm);
    if(!follows) return false; ok.add(o); }
  for(const o of site.forks){ if(o===f||ok.has(o)||o.role==='jack') continue; if(Math.abs(o.pos.z-site.zc)<1.25 && o.pos.x+1.2>a.x0 && o.pos.x-1.2<a.x1) return false;
    if(site.xd&&o.pos.z>site.fz-1.0&&o.pos.z<site.zc&&Math.abs(o.pos.x)<site.W/2&&Math.abs(o.pos.x-a.xs)<1.3) return false; } return true; }   /* v49: forklift di ambang pintu cross-dock menghalangi forklift yang mundur dari trailer di x yang sama (ekornya masuk ke ambang); masuk trailer di x itu tetap aman */
function travel(f,dest,onExit){ f.q.push({t:'travel',dest,onExit}); }
function buildTravel(f,dest,onExit,keep){
  const site=f.site, zc=site.zc, cur={x:f.pos.x,z:f.pos.z}, acts=[];
  const dir=Math.sign(dest.x-cur.x)||1, ex=cur.x-dir*1.3;
  const x0=Math.min(ex,dest.x,cur.x)-1.7, x1=Math.max(ex,dest.x,cur.x)+1.7;
  const back=polyPath([cur,{x:cur.x,z:zc},{x:ex,z:zc}],1.05);
  const fwd=polyPath([{x:ex,z:zc},{x:dest.x,z:zc},{x:dest.x,z:dest.z}],1.0);
  acts.push({t:'span',x0,x1,dir,xs:cur.x,xd:dest.x,zd:dest.z,keep:!!keep},{t:'path',P:back,rev:true,v:1.35});
  if(onExit) acts.push({t:'do',fn:onExit});
  /* v50: slot pintu cross-dock: tunggu di koridor bila pallet jack sedang menghadap slot di lajur selatan pada x yang sama (ekornya masuk ke ruang pintu) */
  if(site.xd&&dest.z<site.fz) acts.push({t:'wait4',fn:()=>xdJackClear(site,dest.x)});
  acts.push({t:'path',P:fwd,rev:false,v:2.8}); if(!keep) acts.push({t:'unspan'}); acts.push({t:'do',fn:()=>{f.spot=dest;}});   /* v60: keep = koridor tetap dipegang (palet karung: ekor forklift masih di pita koridor) */
  return acts;
}
const trailerSpot=(site,t,k)=>{k+=cargoOff(t); const row=Math.floor(k/2),col=k%2; return {x:t.bay.x+(col?0.44:-0.44), z:site.zDock+1.19-row*1.1-1.18, face:0};};
function findJob(site,f){
  const want=site.kind==='store'?'store_docked':'docked';
  const cands=site.trucks.filter(t=>t.state===want&&t.doorsT>0.99&&!(t.coldCheck>0)&&(!t.assigned||t.assigned.f===f)&&t.done+t.pending<t.total&&(!isSack(t)||kuliReady(site,t)))   /* v60: truk karung: forklift hanya mengambil palet yang sudah disusun kuli */
    .sort((a,b)=>(a.done+a.pending)/a.total-(b.done+b.pending)/b.total);
  for(const t of cands){
    const free=s=>!s.reserved&&!site.forks.some(o=>o!==f&&(o.spot===s.spot||Math.hypot(o.pos.x-s.spot.x,o.pos.z-s.spot.z)<1.6));
    const rk=site.rk, door=rk&&(t.mode==='load'?(rk.dk.occupied&&!rk.dk.reserved&&free(rk.dk)?rk.dk:null):(!rk.dm.occupied&&!rk.dm.reserved&&free(rk.dm)&&rkFreeLocs(site).length>0&&rkStageFull(site)?rk.dm:null));   /* v48: pintu keluar didahulukan saat muat; saat bongkar langsung ke pintu masuk (putaway) bila staging sudah setengah penuh */
    let xd=null; if(site.xd&&t.bay){ const d=site.xd.door[t.bay.i]; if(d){ if(t.mode==='load'){ if(d.occupied&&!d.reserved&&free(d)) xd=d; else if(d.reserved) continue; }   /* v49: pallet jack sedang mengantar ke pintu keluar → tunggu, jangan ke staging */
        else if(!d.occupied&&!d.reserved&&free(d)) xd=d; } }
    const slot=door||xd||(t.mode==='load'?site.slots.find(s=>s.occupied&&free(s)&&(site.kind!=='store'||(s.data&&s.data.retur))):site.slots.find(s=>!s.occupied&&free(s)));
    if(slot) return {t,slot};
  }
  return null;
}
function decide(site,f,onExit){
  if(f.role==='reach'){ rtDecide(site,f); return; }
  if(f.role==='jack'){ xdDecide(site,f); return; }
  if(f.role==='drive'){ gtpDecide(site,f); return; }
  if(f.battery<25||f.forceCharge){ f.task='Menuju stasiun pengisian'; travel(f,site.rest[f.restIdx],onExit); f.q.push({t:'do',fn:()=>{f.charging=true;f.forceCharge=false;f.task='Mengisi daya';logEvent(site,`${f.short} baterai rendah, mulai mengisi daya`,'#B76E00',f);}}); return; }
  /* v39: giliran operator istirahat makan → parkir di stasiun sendiri, forklift lain tetap melayani dock */
  { const ln=forkLunch(site,f); if(ln){ const r=site.rest[f.restIdx], lab=`Operator ${ln.L.meal.toLowerCase()} di kantin`;
      if(Math.hypot(f.pos.x-r.x,f.pos.z-r.z)>0.1){ f.task='Ke stasiun · giliran istirahat'; travel(f,r,onExit); f.q.push({t:'do',fn:()=>{ if(forkLunch(site,f)){ f.lunch=true; f.task=lab; } else f.task='Siaga di stasiun'; }}); }
      else { if(onExit) onExit(); f.lunch=true; f.task=lab; } return; } }
  f.lunch=false;
  const job=findJob(site,f);
  if(job){ startJob(site,f,job,onExit); return; }
  if(site.rk){ const xj=xferJob(site,f); if(xj){ startXfer(site,f,xj,onExit); return; } }
  const r=site.rest[f.restIdx];
  if(Math.hypot(f.pos.x-r.x,f.pos.z-r.z)>0.1){ f.task='Kembali ke stasiun'; travel(f,r,onExit); f.q.push({t:'do',fn:()=>{f.task='Siaga di stasiun';}}); }
  else { if(onExit) onExit(); f.task='Siaga di stasiun'; }
}
function startJob(site,f,job,onExit){
  const {t,slot}=job; const tok={f}; t.assigned=tok; t.pending++; slot.reserved=true;
  const rel=()=>{ if(t.assigned===tok) t.assigned=null; };
  if(t.mode==='load'){
    const k=t.done+t.pending-1;
    f.task=`Ambil palet ${slot.code} untuk ${t.id}`;
    travel(f,slot.spot,onExit);
    f.q.push({t:'lift',h:0},{t:'wait',d:0.25},{t:'do',fn:()=>{ const pid=slot.palletId; slot.palletId=null; f.carryingPalletId=pid; setPalletLocation(pid,{type:'fork',id:f.id}); f.task=`Muat ${t.id} di ${t.bay.label}`; }},{t:'lift',h:0.2});
    travel(f,trailerSpot(site,t,k));
    f.q.push({t:'lift',h:0},{t:'wait',d:0.2},{t:'do',fn:()=>{ const pid=f.carryingPalletId; f.carryingPalletId=null; if(pid){ t.cargo[k]=pid; setPalletLocation(pid,{type:'truck',id:t.id,index:k}); kpiOnLoad(site,pid); }
        t.done++; t.pending--; slot.reserved=false; site.stockDelta-=1; invMove(site,pid,-1); f.moves++; f.battery-=1.5; decide(site,f,()=>rel()); }},{t:'lift',h:0.03});
  } else if(isSack(t)){   /* v60: palet karung yang sudah disusun kuli di ujung belakang bak */
    const K=site.kl, b=t.bay; f.task=`Ambil palet karung di ${b.label}`;
    f.q.push({t:'travel',dest:{x:b.x,z:site.kg.padZ-1.18,face:0},onExit,keep:true});   /* ekor forklift di posisi ini masih menjorok ke koridor: koridor dipegang sampai mundur */
    f.q.push({t:'lift',h:0},{t:'wait',d:0.3},{t:'do',fn:()=>{ const pid=K.pad; K.pad=null; K.n=0; K.k=-1; f.carryingPalletId=pid; if(pid) setPalletLocation(pid,{type:'fork',id:f.id});
        t.done++; t.pending--; f.task=`Simpan karung ke slot ${slot.code}`; }},{t:'lift',h:0.2});
    travel(f,slot.spot,rel);
    f.q.push({t:'lift',h:0},{t:'wait',d:0.2},{t:'do',fn:()=>{ const pid=f.carryingPalletId; f.carryingPalletId=null; if(pid){ slot.palletId=pid; setPalletLocation(pid,{type:'slot',id:slot.id}); kpiOnUnload(site,pid); }
        slot.reserved=false; site.stockDelta+=1; invMove(site,pid,1); if(!site.rk) site.putToday++; f.moves++; f.battery-=1.5; decide(site,f,null); }},{t:'lift',h:0.03});
  } else {
    const k=t.total-t.done-t.pending;
    f.task=`Bongkar ${t.id} di ${t.bay.label}`;
    travel(f,trailerSpot(site,t,k),onExit);
    f.q.push({t:'lift',h:0},{t:'wait',d:0.25},{t:'do',fn:()=>{ const pid=t.cargo[k]; t.cargo[k]=null; f.carryingPalletId=pid; if(pid) setPalletLocation(pid,{type:'fork',id:f.id});
        t.done++; t.pending--; f.task=`Simpan ke slot ${slot.code}`; }},{t:'lift',h:0.2});
    travel(f,slot.spot,rel);
    f.q.push({t:'lift',h:0},{t:'wait',d:0.2},{t:'do',fn:()=>{ const pid=f.carryingPalletId; f.carryingPalletId=null; if(pid){ slot.palletId=pid; setPalletLocation(pid,{type:'slot',id:slot.id}); kpiOnUnload(site,pid); }
        slot.reserved=false; site.stockDelta+=1; invMove(site,pid,1); if(!site.rk) site.putToday++; f.moves++; f.battery-=1.5; decide(site,f,null); }},{t:'lift',h:0.03});
  }
}
function forkStep(site,f,dt){
  if(f.lunch&&!forkLunch(site,f)){ f.lunch=false; if(!f.q.length&&!f.charging) f.task='Siaga di stasiun'; }
  if(f.charging){ f.battery=Math.min(100,f.battery+dt*2.2); if(f.battery>=92){ f.charging=false; f.task='Siaga di stasiun'; } }
  let guard=0;
  while(f.q.length && guard++<12){
    const a=f.q[0];
    if(a.t==='travel'){ f.q.shift(); f.q.unshift(...buildTravel(f,a.dest,a.onExit,a.keep)); continue; }
    if(a.t==='span'){ if(spanFree(site,f,a)){ if(f.span){ const i=site.spans.indexOf(f.span); if(i>=0) site.spans.splice(i,1); }   /* v60: span lama (keep) diganti span perjalanan berikutnya */
        f.span={owner:f,x0:a.x0,x1:a.x1,dir:a.dir,xs:a.xs,xd:a.xd,zd:a.zd,keep:a.keep}; site.spans.push(f.span); f.q.shift(); continue; } break; }
    if(a.t==='unspan'){ if(f.span){ site.spans.splice(site.spans.indexOf(f.span),1); f.span=null; } f.q.shift(); continue; }
    if(a.t==='do'){ f.q.shift(); a.fn(); continue; }
    if(a.t==='wait'){ a.e=(a.e||0)+dt; if(a.e>=a.d){ f.q.shift(); continue; } break; }
    if(a.t==='wait4'){ if(a.fn()){ f.q.shift(); continue; } f.v=0; break; }
    if(a.t==='lift'){ f.liftGoal=a.h; if(Math.abs(f.lift-a.h)<0.004){ f.q.shift(); continue; } break; }
    if(a.t==='rot'){ const d=angDiff(f.heading,a.h), st=Math.sign(d)*Math.min(Math.abs(d),1.8*dt*WX.fork*(f.paceMul||1)); f.heading+=st; f.v=0; f.curv=Math.sign(d)*1.6; f.rotating=true;   /* v48: forklift dalam berputar di tempat di lorong */
      if(Math.abs(d)<0.02){ f.heading=a.h; f.curv=0; f.rotating=false; f.q.shift(); continue; } break; }
    if(a.t==='path'){ if(!a.started){ a.started=true; setPath(f,a.P,a.rev,a.v,0.9); }
      let la=lookAhead(f,f.role==='reach'?site.forks.concat(site.rk.pick,site.so?(site.so.crew||(hidden(site.so,'crew',site.people.filter(q=>q.plan==='sortsack'||q.plan==='sortind')),site.so.crew)):[]):site.xd&&!f.role?site.forks.concat(site.xd.sup||(site.xd.sup=site.people.filter(q=>q.plan==='supervisor'))):site.forks);
      if(f.role==='jack'&&!f.rev) la=Math.min(la,xdGap(site,f));
      if(moveStep(f,dt,la)){ f.q.shift(); f.blockT=0; continue; }
      /* pemecah deadlock: tertahan forklift lain yang sedang menunggu giliran koridor → lepas koridor lebih awal */
      if(f.v<0.05&&la<1){ f.blockT=(f.blockT||0)+dt;
        if(f.blockT>4&&f.span&&!f.span.keep&&f.path&&f.path.len-f.s<6){ const waiter=site.forks.some(g=>g!==f&&!g.span&&g.q[0]&&g.q[0].t==='span'&&Math.hypot(g.pos.x-f.pos.x,g.pos.z-f.pos.z)<4);
          if(waiter){ site.spans.splice(site.spans.indexOf(f.span),1); f.span=null; const i=f.q.findIndex(x=>x.t==='unspan'); if(i>0) f.q.splice(i,1); f.blockT=0; } } }
      else f.blockT=0;
      break; }
    break;
  }
  const lr=f.role==='reach'?0.7:0.5; f.lift+=clamp(f.liftGoal-f.lift,-dt*lr,dt*lr);
  if(!f.q.length && (!f.charging||(f.role==='drive'&&f.battery>40))){ f.idleT+=dt; if(f.idleT>0.6){ f.idleT=0; decide(site,f,null); } }
  if(f.path) f.battery=Math.max(3,f.battery-dt*0.03);
}
const forkWorking=f=>!!(f.q.length||f.path);

/* ---------- people ---------- */

function laneTarget(a,b,c,d=0.45){ const l1=Math.hypot(b.x-a.x,b.z-a.z)||1, n1x=(b.z-a.z)/l1, n1z=-(b.x-a.x)/l1;
  if(!c) return {x:b.x+n1x*d,z:b.z+n1z*d};
  const l2=Math.hypot(c.x-b.x,c.z-b.z)||1, n2x=(c.z-b.z)/l2, n2z=-(c.x-b.x)/l2, den=1+n1x*n2x+n1z*n2z;
  if(den<0.6) return {x:b.x+n1x*d,z:b.z+n1z*d};   /* putar balik: tanpa miter (sebelumnya offset meledak sampai ±4 m dan satpam bisa berjalan di lajur truk) */
  const k=d/den;
  return {x:b.x+(n1x+n2x)*k,z:b.z+(n1z+n2z)*k}; }
function faceTo(p,h){ p.act.push({t:'face',h}); }
function walkTo(p,pts,label,v){ p.act.push({t:'walk',pts,label,v}); }

/* ---------- v39: istirahat makan (kantin di belakang-timur gedung) ----------
   Shift pagi makan 12.00–13.00, shift malam 00.00–01.00, dibagi dua gelombang 30 menit supaya area kerja tidak pernah kosong.
   Yang ke kantin: operator gudang (picker) dan petugas QC. Satpam, petugas gerbang, dan pengawas dock tetap berjaga.
   Operator forklift bergiliran: satu forklift per gudang parkir di stasiunnya, sisanya tetap bekerja. AGV hub robotik tidak ikut makan. */
const LUNCH={pagi:{h0:12,label:'Istirahat siang',meal:'Makan siang'},malam:{h0:0,label:'Istirahat malam',meal:'Makan malam'}};
let LUNCH_HOLD=false; /* pemanasan saat startup tidak menjalankan jadwal makan (jam belum diset) */
function lunchNow(h){ if(LUNCH_HOLD) return null; h=h==null?Store.clock.hour:h; for(const k in LUNCH){ const L=LUNCH[k], d=((h-L.h0)%24+24)%24; if(d<1) return {key:k,L,d,wave:d<0.5?0:1}; } return null; }
function canteen(s){ if(s.cant) return s.cant; const X=s.W/2, CX=X+15.6, CZ=-s.fz-9.5;
  const seats=[]; for(const sx of [0,1.4]) for(const [dz,h] of [[-1.9,0],[-0.5,Math.PI],[0.5,0],[1.9,Math.PI]]) seats.push({x:CX+sx,z:CZ+dz,h,aisle:sx?CX+2.55:CX-1.0});
  hidden(s,'cant',{x:CX,z:CZ,lane:X+13.6,entry:{x:CX-1.0,z:CZ+3.3},counter:{x:CX-1.85,z:CZ+0.1},staff:[{x:CX-3.3,z:CZ-0.6},{x:CX-3.3,z:CZ+0.7}],seats}); return s.cant; }
/* jalur dari area kerja ke pintu kantin (dibalik untuk kembali). Lajur x=X+14,6 bebas rak, krat, dan truk parkir */
function lunchVia(s,p){ const X=s.W/2, fz=s.fz, C=canteen(s), v=[];
  if(p.plan==='qc'){ v.push({x:X+7.0,z:p.pos.z},{x:X+7.0,z:fz-7.3},{x:C.lane,z:fz-7.3}); }
  else { if(Math.abs(p.pos.z-(fz-7.6))>0.1) v.push({x:p.pos.x,z:fz-7.6}); v.push({x:C.lane,z:fz-7.6}); }
  v.push({x:C.lane,z:C.entry.z+0.9},C.entry); return v; }
function lunchWant(s,p){ if(p.lunchSeat==null||p.shifting) return null; const ln=lunchNow();
  if(!ln){ p.lunchDone=null; return null; } return ln.wave===p.lunchWave&&p.lunchDone!==ln.key&&p.shiftNow===ln.key?ln:null; }
function lunchPlan(s,p,ln){ const C=canteen(s), S=C.seats[p.lunchSeat], via=lunchVia(s,p);
  p.lunch={key:ln.key,phase:'go',t0:0,via};
  walkTo(p,via,'Ke kantin'); walkTo(p,[C.counter],'Ke kantin'); faceTo(p,-Math.PI/2); idle(p,2.2,'point','Ambil makanan');
  walkTo(p,[{x:S.aisle,z:C.counter.z},{x:S.aisle,z:S.z},{x:S.x,z:S.z}],'Ke meja makan'); faceTo(p,S.h);
  p.act.push({t:'do',fn:()=>{ p.lunch.phase='eat'; p.lunch.t0=s.t||0; }});
  p.act.push({t:'until',pose:'sitchat',label:`${ln.L.meal} di kantin`,fn:()=>{ const n=lunchNow(); return !(n&&n.key===p.lunch.key&&n.wave===p.lunchWave)&&(s.t||0)-p.lunch.t0>=15; }});
  lunchBack(s,p,false); }
function lunchBack(s,p,fromHere){ const C=canteen(s), S=C.seats[p.lunchSeat]; let back=[...p.lunch.via].reverse();
  /* v48: urutan terpotong (mis. serah terima shift) bisa terjadi di mana saja di rute; lanjutkan dari titik rute terdekat,
     jangan berjalan lurus dari posisi sekarang ke pintu kantin (dulu petugas QC memotong halaman menyerempet truk parkir) */
  if(fromHere){ let bi=0, bd=Infinity; back.forEach((q,i)=>{ const d=Math.hypot(q.x-p.pos.x,q.z-p.pos.z); if(d<bd){ bd=d; bi=i; } }); back=back.slice(bi); }
  p.act.push({t:'do',fn:()=>{ p.lunch.phase='back'; }});
  walkTo(p,fromHere?back:[{x:S.aisle,z:S.z},{x:S.aisle,z:C.entry.z},...back],'Kembali bekerja');
  p.act.push({t:'do',fn:()=>{ p.lunchDone=p.lunch.key; p.lunch=null; }}); }
/* forklift: satu operator per gudang istirahat bergantian dalam jendela makan (slot = 60 menit / jumlah forklift) */
function forkLunch(site,f){ if(site.kind==='store'||site.profile==='robotic'||(f.role&&f.role!=='dock')) return null; const ln=lunchNow(); if(!ln) return null;   /* v48: operator forklift dalam digantikan petugas cadangan saat jam makan */
  const n=site.forks.filter(o=>!o.role||o.role==='dock').length; return Math.min(n-1,Math.floor(ln.d*n))===f.restIdx?ln:null; }
function lunchTick(site){ const ln=lunchNow(), key=ln?ln.key+ln.wave:null; if(site.lunchLog===key) return; const first=site.lunchLog===undefined; hidden(site,'lunchLog',key); if(first||!site.people) return;
  if(ln&&ln.wave===0) logEvent(site,`${ln.L.label} dimulai · gelombang 1 ke kantin, operator forklift bergiliran`,'#178A55');
  else if(ln) logEvent(site,`${ln.L.label} gelombang 2 · gelombang 1 kembali bekerja`,'#178A55');
  else logEvent(site,'Istirahat makan selesai · semua kembali ke pos','#2E5BFF'); }
function idle(p,d,pose,label){ p.act.push({t:'idle',d,pose,label}); }
const PLANS={
  supervisor(ctx,p){
    const n=ctx.bays.length; let i=Math.floor(RAND()*n); if(i===p.lastBay) i=(i+1)%n; p.lastBay=i;
    const b=ctx.bays[i], z=ctx.fz+0.34;
    /* v49: di cross-dock forklift dock masuk-keluar lewat semua pintu bay, jadi pengawas berjaga di titik tengah (batas bay bongkar & muat) dan tidak menyeberangi depan pintu */
    const tx=b.x+(RAND()-.5)*0.8;
    if(!ctx.xd&&Math.abs(tx-p.pos.x)>0.3){ faceTo(p,tx>p.pos.x?Math.PI/2:-Math.PI/2); walkTo(p,[{x:tx,z}]); }
    faceTo(p,0);
    const t=b.truck&&b.truck.state==='docked'?b.truck:null;
    idle(p,2.5+RAND()*2.5,'clipboard',`Mencatat ${b.label}`);
    if(t&&RAND()<0.7) idle(p,1.6,'point',`Mengarahkan ${t.id}`);
    idle(p,1+RAND()*1.5,'look','Memantau dock');
  },
  patrol(ctx,p){
    const R=p.route; let nx=p.ri+p.rd; if(nx<0||nx>=R.length){ p.rd=-p.rd; nx=p.ri+p.rd; }
    const nn=nx+p.rd, c=(nn>=0&&nn<R.length)?R[nn]:null, tgt=laneTarget(R[p.ri],R[nx],c), h=Math.atan2(tgt.x-p.pos.x,tgt.z-p.pos.z);
    if(Math.abs(angDiff(p.heading,h))>0.6) faceTo(p,h);
    walkTo(p,[tgt]); p.ri=nx;
    if(RAND()<0.35) idle(p,1.5+RAND()*2,'look','Patroli');
  },
  /* v38: penyeberang jalan di persimpangan: berputar searah jarum jam lewat keempat zebra, menyeberang hanya saat lampu penyeberang hijau */
  cross(ctx,p){ const j=JUNC.get(p.jid), side=['N','E','S','W'][p.ri], P=xingPts(j,side);
    walkTo(p,[P[0]]); faceTo(p,Math.atan2(P[1].x-P[0].x,P[1].z-P[0].z));
    /* penanda menyeberang dipasang pada langkah yang sama dengan keputusan, supaya mobil tidak sempat masuk di antaranya */
    p.act.push({t:'until',fn:()=>{ if(!pedCanStart(j,side)||!xingFree(p,P[0],P[1])) return false; p.xing=j.id+side; return true; },pose:null,label:'Menunggu lampu penyeberang'});
    p.act.push({t:'do',fn:()=>{ p.doing='Menyeberang jalan'; }});
    walkTo(p,[P[1]],null,Math.max(p.vmax,1.45)); p.act.push({t:'do',fn:()=>{ p.xing=null; }}); walkTo(p,[P[2]]);   /* v49: menyeberang dengan langkah cepat (≥1,45 m/s) supaya selesai sebelum arah kendaraan hijau, juga untuk pejalan yang lambat */
    p.ri=(p.ri+1)%4; if(RAND()<0.25) idle(p,1.5+RAND()*3,RAND()<0.5?'phone':'look','Menunggu di trotoar'); },
  kampung(ctx,p){ kampungPlan(ctx,p); },   /* v52 */
  clean(ctx,p){ const C=canteen(ctx), r=RAND(), eat=ctx.people.some(q=>q.lunch&&q.lunch.phase==='eat');   /* v52: petugas kebersihan */
    const pts=[[C.x-1.0,C.z-1.2],[C.x+2.55,C.z+1.2],[C.x+2.55,C.z-1.8],[C.x-1.0,C.z+2.2],[C.x+0.7,C.z+3.0]];
    if(r<0.22){ walkTo(p,[{x:C.x+2.6,z:C.z+3.0}],'Ke tempat sampah'); faceTo(p,0); idle(p,4+RAND()*2,'push',RAND()<0.5?'Memilah sampah organik & anorganik':'Mengganti kantong sampah'); }
    else { const q=pts[Math.floor(RAND()*pts.length)]; walkTo(p,[{x:q[0],z:q[1]}],eat?'Membersihkan meja kantin':'Menyapu area kantin'); idle(p,5+RAND()*5,r<0.85?'push':'look',eat?'Membersihkan meja kantin':r<0.85?'Menyapu area kantin':'Mengecek kebersihan kantin'); } },
  loop(ctx,p){
    const R=p.route, nx=(p.ri+1)%R.length, c=R[(nx+1)%R.length], tgt=laneTarget(R[p.ri],R[nx],c), h=Math.atan2(tgt.x-p.pos.x,tgt.z-p.pos.z);
    if(Math.abs(angDiff(p.heading,h))>0.6) faceTo(p,h);
    walkTo(p,[tgt]); p.ri=nx; if(RAND()<0.15) idle(p,2+RAND()*2,'look','Jalan-jalan');
  },
  /* operator gudang: berkeliling area timur (rak, deretan palet, tumpukan krat), jauh dari jalur forklift & truk */
  picker(ctx,p){
    const W=ctx.W, fz=ctx.fz, X=W/2;
    const seq=[{x:X+10.4,z:fz-7.6,h:Math.PI,label:'Cek stok rak',d:3.2,pose:'clipboard'},{x:X+11.9,z:fz-7.6},{x:X+11.9,z:fz-6.25,h:-Math.PI/2,label:'Memeriksa palet masuk',d:2.6,pose:'look'},
      {x:X+11.9,z:fz-7.6},{x:X+15.2,z:fz-7.6},{x:X+15.2,z:fz-4.2,h:-Math.PI/2,label:'Menghitung krat',d:3.4,pose:'clipboard'},{x:X+15.2,z:fz-7.6}];
    /* lewati titik yang sudah ditempati (mis. sesudah serah terima shift) supaya selalu ada aksi berikutnya */
    for(let tries=0;tries<seq.length&&!p.act.length;tries++){
      const nx=(p.ri+1)%seq.length, o=seq[nx], h=Math.atan2(o.x-p.pos.x,o.z-p.pos.z);
      if(Math.hypot(o.x-p.pos.x,o.z-p.pos.z)>0.05){ if(Math.abs(angDiff(p.heading,h))>0.6) faceTo(p,h); walkTo(p,[{x:o.x,z:o.z}]); }
      p.ri=nx;
      if(o.label){ faceTo(p,o.h); idle(p,o.d+RAND()*1.5,o.pose,o.label); if(RAND()<0.3) idle(p,1.2,'point',o.label); } }
  },
  /* petugas gerbang (v32): cek surat jalan truk di palang, kembali ke pos, lalu membuka palang bila area tunggu masih muat */
  gatekeeper(ctx,p){ const g=siteGate(ctx), t=g.truck&&g.truck.state==='gate'?g.truck:null, H=g.home;
    if(t&&!t.gateChecked){ const w=tLocal(t,-2.35,1.5);
      if(Math.hypot(w.x-p.pos.x,w.z-p.pos.z)>0.3){ faceTo(p,Math.atan2(w.x-p.pos.x,w.z-p.pos.z)); walkTo(p,[{x:w.x,z:w.z}]); }
      faceTo(p,t.heading+Math.PI/2); idle(p,2.4+RAND()*1.2,'clipboard',`Cek surat jalan ${t.id}`);
      p.act.push({t:'do',fn:()=>{ if(g.truck===t&&t.state==='gate') t.gateChecked=true; }}); return; }
    if(Math.hypot(H.x-p.pos.x,H.z-p.pos.z)>0.3){ faceTo(p,Math.atan2(H.x-p.pos.x,H.z-p.pos.z)); walkTo(p,[{x:H.x,z:H.z}]); faceTo(p,Math.PI); return; }
    if(t&&t.gateChecked&&g.armFor!==t.id){
      if(!g.armFor&&laneRoom(ctx,t)){ idle(p,0.6,'point',`Membuka palang untuk ${t.id}`); p.act.push({t:'do',fn:()=>{ if(g.truck===t&&t.state==='gate'&&!g.armFor&&laneRoom(ctx,t)){ g.armFor=t.id; g.want=1; } }}); return; }
      idle(p,1.0,'look',`${t.id} menunggu area tunggu lega`); return; }
    idle(p,1.0+RAND()*0.8,RAND()<0.12?'phone':'look','Menjaga gerbang truk'); },
  qc(ctx,p){
    const W=ctx.W, fz=ctx.fz, opts=[...ctx.holds.map(h=>({x:h.holdPos.x,z:h.holdPos.z-1.35,h:0,label:`Inspeksi ${h.id}`})),
      {x:W/2+7.0,z:fz+2.4,h:Math.PI/2,label:'Cek truk parkir'},{x:W/2+7.0,z:fz+0.6,h:Math.PI/2,label:'Cek truk parkir'}];
    let o=pick(opts); if(Math.hypot(o.x-p.pos.x,o.z-p.pos.z)<0.4) o=opts[(opts.indexOf(o)+1)%opts.length];
    const h=Math.atan2(o.x-p.pos.x,o.z-p.pos.z); faceTo(p,h); walkTo(p,[{x:o.x,z:o.z}]); faceTo(p,o.h);
    idle(p,3+RAND()*2,'clipboard',o.label); if(RAND()<0.4) idle(p,1.4,'point',o.label);
  },
  /* v39: petugas kantin di balik meja saji */
  canteen(ctx,p){ const C=canteen(ctx), sp=C.staff[p.ri%2], busy=ctx.people.some(q=>q.lunch); p.ri++;
    if(Math.hypot(sp.x-p.pos.x,sp.z-p.pos.z)>0.05){ faceTo(p,Math.atan2(sp.x-p.pos.x,sp.z-p.pos.z)); walkTo(p,[{x:sp.x,z:sp.z}]); }
    faceTo(p,Math.PI/2);
    if(busy) idle(p,2.4+RAND()*1.6,RAND()<0.5?'point':'chat','Melayani pekerja');
    else { const r=RAND(); idle(p,3+RAND()*3,r<0.45?'push':r<0.75?'look':'phone',r<0.45?'Menyiapkan makanan':r<0.75?'Menunggu jam makan':'Mencatat pesanan'); } }
};
function personStep(ctx,p,dt){
  if(!p.act.length){
    if(p.lunch) lunchBack(ctx,p,true);   /* urutan makan terpotong (mis. serah terima shift saat jam diubah): kembali dulu ke area kerja */
    else { const ln=lunchWant(ctx,p); if(ln) lunchPlan(ctx,p,ln); else PLANS[p.plan](ctx,p); }
    if(!p.act.length) idle(p,0.5,null,'Berdiri'); } /* pengaman: rencana kosong tidak boleh menghentikan simulasi */
  const a=p.act[0];
  if(a.t==='face'){ const d=angDiff(p.heading,a.h), st=Math.sign(d)*Math.min(Math.abs(d),2.4*dt); p.heading+=st; p.v=Math.max(0,p.v-dt*3); if(Math.abs(d)<0.03){ p.heading=a.h; p.act.shift(); } }
  else if(a.t==='walk'){
    if(!a.P){ a.st={x:p.pos.x,z:p.pos.z}; a.P=polyPath([a.st,...a.pts],0.8); if(a.P.len<0.05){ p.act.shift(); return; } setPath(p,a.P,false,a.v||p.vmax,0.55); p.doing=a.label||'Berjalan'; p.pose=null; }
    const h0=p.heading;
    /* v39: pekerja yang sedang ke/dari kantin hanya antre di belakang orang yang berjalan searah; orang yang diam (sedang bekerja/makan) dilewati */
    const oth=ctx.people.filter(q=>q!==p&&(p.lunch?q.v>=0.05&&Math.cos(q.heading-p.heading)>0.3:(q.v<0.05||Math.cos(q.heading-p.heading)>-0.3)));
    if(p.xing){ for(let k=oth.length-1;k>=0;k--) if(!oth[k].xing) oth.splice(k,1); }
    if(SPBU.prox.length&&(p.plan==='loop'||p.kp)) for(const q of SPBU.prox) if(q.walk||p.kp) oth.push(q);   /* v62: warga di trotoar memberi jalan pada mobil yang sedang melintas keluar/masuk SPBU; petugas SPBU memberi jalan pada semua mobil di halaman SPBU */
    if(p.plan==='kuli'&&p.kl.at==='in'){ for(let k=oth.length-1;k>=0;k--) if(oth[k].plan==='kuli') oth.splice(k,1); }   /* v60: dua kuli di bak bekerja berdampingan */
    if(p.plan==='sortsack'){ for(let k=oth.length-1;k>=0;k--){ const q=oth[k]; if(q.v<0.05&&(q.plan==='sortsack'||q.plan==='sortind')) oth.splice(k,1); } }   /* v54: petugas karung boleh melewati rekan sorter yang sedang diam di posnya (lajur sorter sempit, dulu saling tunggu di seed 20 21 cycle) */   /* v49: penyeberang yang sedang di zebra hanya antre di belakang penyeberang lain; orang yang menunggu lampu atau berjalan di sudut trotoar tidak menahannya di tengah jalan */
    const done=moveStep(p,dt,lookAhead(p,p.plan==='orderpick'||(ctx.xd&&p.plan==='supervisor')?oth.concat(ctx.forks):oth));
    p.heading=lerpAngle(h0,p.heading,0.45);
    if(done){ p.act.shift(); return; }
    /* v39: dua orang berpapasan lalu saling tunggu (dulu bisa selamanya, mis. dua operator gudang di lorong rak).
       Setelah 1,5 dtk tertahan, yang ID-nya lebih besar menyingkir 0,9 m ke kanan, menunggu sebentar, lalu lanjut */
    if(p.v<0.05){ a.bt=(a.bt||0)+dt;
      if(a.bt>1.5){ const fx=Math.sin(p.heading), fz=Math.cos(p.heading);
        const q=ctx.people.find(q=>q!==p&&Math.hypot(q.pos.x-p.pos.x,q.pos.z-p.pos.z)<1.8&&((q.pos.x-p.pos.x)*fx+(q.pos.z-p.pos.z)*fz)>0.2);
        const headOn=q&&q.v<0.05&&q.act[0]&&q.act[0].t==='walk';
        if((headOn&&p.id>q.id)||a.bt>6){ /* saling tunggu → yang ID-nya lebih besar mengalah; tertahan lama oleh apa pun → menyingkir */
          /* v48: titik yang sudah dilewati dibuang dulu; dulu jalur dihitung ulang dari titik pertama, sehingga orang yang baru memberi jalan
             berbalik ke awal rute dan memotong halaman (satpam menabrak forklift di stasiun, petugas QC menyerempet truk parkir) */
          { let acc=0, prev=a.st||{x:p.pos.x,z:p.pos.z}, k=0; for(;k<a.pts.length-1;k++){ acc+=Math.hypot(a.pts[k].x-prev.x,a.pts[k].z-prev.z); if(acc>p.s+0.3) break; prev=a.pts[k]; } a.pts=a.pts.slice(k); }
          a.bt=0; a.P=null; const k=a.yd=(a.yd||0)+1; let sd=k%2?1:-1;
          { const clr=c=>{ let m=9; for(const o of [...(ctx.trucks||[]),...(ctx.forks||[])]){ if(!o.solid||!o.cw||o.state==='away'||(o.kind==='truck'&&o.site!==ctx)) continue; for(const q of o.cw) m=Math.min(m,Math.hypot(q.x-c.x,q.z-c.z)-q.r); } return m; };
            const cA=clr({x:p.pos.x+fz*0.9*sd,z:p.pos.z-fx*0.9*sd}), cB=clr({x:p.pos.x-fz*0.9*sd,z:p.pos.z+fx*0.9*sd}); if(cA<0.8&&cB>cA) sd=-sd; }   /* v48: menyingkir ke sisi yang jauh dari truk/forklift */
          p.act.unshift({t:'walk',pts:[{x:p.pos.x+fz*0.9*sd,z:p.pos.z-fx*0.9*sd}],label:'Memberi jalan'},{t:'idle',d:1.6,pose:'look',label:'Memberi jalan'}); } } }
    else a.bt=0;
  }
  else if(a.t==='do'){ p.act.shift(); a.fn(); }
  else if(a.t==='until'){ p.v=Math.max(0,p.v-dt*3); p.pose=a.pose||null; p.doing=a.label||'Menunggu'; if(a.fn()){ p.act.shift(); p.pose=null; } }
  else if(a.t==='idle'){ a.e=(a.e||0)+dt; p.pose=a.pose; p.doing=a.label||'Berdiri'; p.v=Math.max(0,p.v-dt*3); if(a.e>=a.d){ p.act.shift(); p.pose=null; } }
}

/* ---------- v48: siklus gudang ber-rak ----------
   Terima → putaway ke rak → (picking pesanan karton / ambil palet utuh) → pintu keluar → staging → muat.
   Forklift dalam (reach truck) dan picker berbagi satu lorong. Aturan keselamatan: forklift dalam hanya bergerak saat zona kerja
   (lorong + pita depan) kosong dari picker; picker menunggu di meja packing-nya selama forklift dalam memegang zona, dan forklift
   dalam memberi giliran (6 dtk) bila ada picker yang menunggu. Keputusan acak memakai WRAND (turunan SEED) supaya tetap bisa diulang. */
const WRAND=rng((SEED^0x5A17C0DE)>>>0);
let ORD_SEQ=51200;
const rkCap=s=>s.rk?s.racks.length+2:0;
function rkStock(s){ if(!s.rk) return 0; let n=0; for(const r of s.racks) if(r.palletId) n++; if(s.rk.dm.palletId) n++; if(s.rk.dk.palletId) n++; return n; }
const rkFreeLocs=(s,p)=>s.racks.filter(r=>!r.palletId&&!r.reserved&&rkFits(s,r,p));
const rkStageFull=s=>s.slots.filter(x=>x.palletId).length>=s.slots.length*0.5;   /* staging dijaga ±separuh: sisanya masuk rak, kekurangan diambil dari rak */
function rkCanFeed(s){ const k=s.rk; if(!k) return false; return !!(k.dk.palletId||s.racks.some(r=>r.level>0&&r.palletId&&!r.reserved)||k.pk.some(x=>x.data&&x.data.ready)||(k.rt.job&&k.rt.job.to===k.dk)); }
const RK_LOADST=new Set(['inbound','toll_in','approach','gate','yard_wait','prep','reverse','docked']);
function rkOutNeed(s){ const k=s.rk; let need=0;
  for(const t of s.trucks){ if(t.mode!=='load'||!RK_LOADST.has(t.state)) continue; if(!(t.bay&&t.bay.siteId===s.id)&&!t.queued) continue; need+=t.total-t.done-t.pending; }
  const have=s.slots.filter(x=>x.palletId&&!x.reserved).length+(k.dk.palletId?1:0)+k.pk.filter(x=>x.data&&x.data.ready).length+(k.rt.job&&k.rt.job.to===k.dk?1:0);
  return need-have; }
const rkDoorClear=(s,sl)=>!sl.spot||!s.forks.some(o=>o.role!=='reach'&&Math.hypot(o.pos.x-sl.spot.x,o.pos.z-sl.spot.z)<2.1);
function rtJob(s){ const k=s.rk, dk=k.dk, dm=k.dm, dkFree=!dk.palletId&&!dk.reserved&&rkDoorClear(s,dk);
  const res=s.racks.filter(r=>r.level>0&&r.palletId&&!r.reserved);
  /* 0. palet di pintu masuk sudah menunggu > 45 dtk → putaway didahulukan supaya bongkar tidak tertahan */
  if(k.dmT>45&&dm.palletId&&!dm.reserved&&rkDoorClear(s,dm)){ const fr=rkFreeLocs(s,dm.data); if(fr.length){ const to=fr.find(r=>r.level===0)||fr[Math.floor(WRAND()*fr.length)]; return {kind:'put',from:dm,to,label:`Putaway ${dm.palletId} ke ${to.code}`}; } }
  /* 1. palet pesanan yang sudah dibungkus → pintu keluar */
  if(dkFree){ const pk=k.pk.find(x=>x.data&&x.data.ready&&!x.reserved); if(pk) return {kind:'order',from:pk,to:dk,label:`Bawa ${pk.data.order} ke pintu keluar`}; }
  /* 2. ambil palet utuh dari rak cadangan untuk truk muat yang sedang/akan dilayani */
  if(dkFree&&res.length&&rkOutNeed(s)>0){ const r=res[Math.floor(WRAND()*res.length)]; return {kind:'pick',from:r,to:dk,label:`Ambil palet ${r.code} untuk muat`}; }
  /* 3. putaway: palet di pintu masuk → lokasi kosong (lokasi picking kosong didahulukan) */
  if(dm.palletId&&!dm.reserved&&rkDoorClear(s,dm)){ const fr=rkFreeLocs(s,dm.data); if(fr.length){ const to=fr.find(r=>r.level===0)||fr[Math.floor(WRAND()*fr.length)];
      return {kind:'put',from:dm,to,label:`Putaway ${dm.palletId} ke ${to.code}`}; } }
  /* 4. isi ulang lokasi picking yang kosong dari rak cadangan (kolom yang sama didahulukan) */
  const empty=s.racks.find(r=>r.level===0&&!r.palletId&&!r.reserved);
  if(empty&&res.length){ const from=res.find(r=>r.col===empty.col)||res[Math.floor(WRAND()*res.length)]; return {kind:'repl',from,to:empty,label:`Isi ulang ${empty.code} dari ${from.code}`}; }
  return null; }
function rtDecide(s,f){ const k=s.rk; if(f.q.length||f.job) return;
  if(f.battery<25||f.forceCharge){ f.charging=true; f.forceCharge=false; k.want=false; f.task='Mengisi daya'; logEvent(s,`${f.short} baterai rendah, mulai mengisi daya di stasiun dalam`,'#B76E00',f); return; }
  { const ln=forkLunch(s,f); if(ln){ f.lunch=true; k.want=false; f.task=`Operator ${ln.L.meal.toLowerCase()} di kantin`; return; } } f.lunch=false;
  const job=rtJob(s); if(!job){ k.want=false; f.task='Siaga di stasiun'; return; }
  if(k.pick.some(q=>q.zw)&&s.t-k.since<6){ k.want=false; f.task='Siaga · memberi giliran picker'; return; }
  k.want=true; if(k.inZone.size){ f.task='Menunggu lorong kosong dari picker'; return; }
  rtStart(s,f,job); }
function locAcc(L){ return L.kind==='rack'?{x:L.x,pre:L.pre.z,spot:L.spot.z,face:Math.PI,y:L.y+(L.level?0.06:0)}:{x:L.x,pre:L.pre.z,spot:L.ispot.z,face:0,y:0}; }
function rtGo(s,f,A,h,x0){ const zA=s.rp.zA, q=f.q, cur={x:x0,z:zA}, dx=A.x-x0;
  if(Math.abs(dx)>0.3) q.push({t:'rot',h:dx>0?Math.PI/2:-Math.PI/2},{t:'path',P:polyPath([cur,{x:A.x,z:zA},{x:A.x,z:A.pre}],0.9),rev:false,v:2.0});
  else q.push({t:'rot',h:A.face},{t:'path',P:polyPath([cur,{x:A.x,z:A.pre}],0.9),rev:false,v:1.2});
  q.push({t:'lift',h},{t:'path',P:polyPath([{x:A.x,z:A.pre},{x:A.x,z:A.spot}],0.5),rev:false,v:0.8}); }
function rtOut(s,f,A,h){ f.q.push({t:'path',P:polyPath([{x:A.x,z:A.spot},{x:A.x,z:A.pre}],0.5),rev:true,v:0.8},{t:'lift',h},{t:'path',P:polyPath([{x:A.x,z:A.pre},{x:A.x,z:s.rp.zA}],0.5),rev:true,v:1.1}); }
function rtHome(s,f,x){ const H=s.rp.home, zA=s.rp.zA, dx=H.x-x; if(Math.abs(dx)>0.05) f.q.push({t:'rot',h:dx>0?Math.PI/2:-Math.PI/2},{t:'path',P:polyPath([{x,z:zA},{x:H.x,z:zA}],0.5),rev:false,v:2.0}); }
function rtStart(s,f,job){ const k=s.rk, A=locAcc(job.from), B=locAcc(job.to), q=f.q;
  k.hold=f.id; k.want=false; job.from.reserved=true; job.to.reserved=true; hidden(f,'job',job); f.task=job.label;
  rtGo(s,f,A,A.y,f.pos.x);
  q.push({t:'lift',h:A.y+0.14},{t:'wait',d:0.3},{t:'do',fn:()=>{ const pid=job.from.palletId; job.from.palletId=null; f.carryingPalletId=pid; if(pid) setPalletLocation(pid,{type:'fork',id:f.id}); }});
  rtOut(s,f,A,0.2); q.push({t:'do',fn:()=>{ job.from.reserved=false; }});
  rtGo(s,f,B,B.y+0.14,A.x);
  q.push({t:'lift',h:B.y},{t:'wait',d:0.3},{t:'do',fn:()=>{ const pid=f.carryingPalletId; f.carryingPalletId=null; if(pid){ job.to.palletId=pid; setPalletLocation(pid,{type:job.to.kind==='rack'?'rack':'slot',id:job.to.id}); } rtDone(s,f,job,pid); }});
  rtOut(s,f,B,0.03); q.push({t:'do',fn:()=>{ job.to.reserved=false; }});
  rtHome(s,f,B.x);
  q.push({t:'do',fn:()=>{ k.hold=null; k.since=s.t; f.job=null; f.task='Siaga di stasiun'; f.moves++; f.battery-=1.2; }}); }
function rtDone(s,f,job,pid){ const k=s.rk, P=pid&&Store.get('pallets',pid);
  if(job.kind==='put'){ k.putaway++; s.putToday++; }
  else if(job.kind==='pick'){ k.retrieve++; if(P) P.out=true; }
  else if(job.kind==='repl'){ k.replen++; }
  else if(job.kind==='order'&&P){ P.out=true; logEvent(s,`${P.order} di pintu keluar · siap dimuat`,'#2E5BFF',P); } }
/* forklift dock saat senggang: (b) kosongkan pintu keluar ke staging bila belum ada truk muat di dock, (a) umpan putaway dari staging */
function xferJob(s,f){ const k=s.rk, free=sl=>!sl.reserved&&!s.forks.some(o=>o!==f&&(o.spot===sl.spot||(sl.spot&&Math.hypot(o.pos.x-sl.spot.x,o.pos.z-sl.spot.z)<1.6)));
  if(k.dk.palletId&&free(k.dk)&&!s.trucks.some(t=>t.state==='docked'&&t.mode==='load'&&t.done+t.pending<t.total)){ const to=s.slots.find(x=>!x.palletId&&free(x));
    if(to) return {from:k.dk,to,label:`Pindah palet pintu keluar ke staging ${to.code}`}; }
  if(!k.dm.palletId&&free(k.dm)&&rkFreeLocs(s).length>=2){ const c=s.slots.filter(x=>x.palletId&&free(x)&&x.data&&!x.data.order&&!x.data.out&&!x.data.retur&&!x.data.hold);
    if(c.length>=3&&rkStageFull(s)) return {from:c[0],to:k.dm,label:`Antar palet ${c[0].code} ke pintu masuk (putaway)`}; }
  return null; }
function startXfer(s,f,j,onExit){ const {from,to}=j; from.reserved=true; to.reserved=true; f.task=j.label;
  travel(f,from.spot,onExit);
  f.q.push({t:'lift',h:0},{t:'wait',d:0.25},{t:'do',fn:()=>{ const pid=from.palletId; from.palletId=null; f.carryingPalletId=pid; if(pid) setPalletLocation(pid,{type:'fork',id:f.id}); }},{t:'lift',h:0.2});
  travel(f,to.spot);
  f.q.push({t:'lift',h:0},{t:'wait',d:0.2},{t:'do',fn:()=>{ const pid=f.carryingPalletId; f.carryingPalletId=null; if(pid){ to.palletId=pid; setPalletLocation(pid,{type:'slot',id:to.id}); }
      from.reserved=false; to.reserved=false; f.moves++; f.battery-=1.0; decide(s,f,null); }},{t:'lift',h:0.03}); }
/* picker pesanan */
function zoneIn(s,p,label){ p.act.push({t:'until',pose:'look',label:label||'Menunggu lorong aman',fn:()=>{ const k=s.rk; if(k.hold||k.want){ p.zw=true; return false; } p.zw=false; k.inZone.add(p.id); return true; }}); }
function zoneOut(s,p){ p.act.push({t:'do',fn:()=>{ s.rk.inZone.delete(p.id); }}); }
function rkOrderWant(s){ const k=s.rk; let n=0; for(const sl of s.slots) if(sl.data&&sl.data.order) n++; if(k.dk.data&&k.dk.data.order) n++;
  for(const x of k.pk) if(x.data&&x.data.ready) n++; for(const f of s.forks){ const c=f.carryingPalletId&&Store.get('pallets',f.carryingPalletId); if(c&&c.order) n++; } return n<3; }
function rkNewOrder(s,sl){ const p=newPallet(s,WRAND,'box',1,{type:'slot',id:sl.id},{order:'ORD-'+(++ORD_SEQ),item:'Pesanan campuran',col:'#E8D3B0',qty:0,kg:22,lines:0,need:4+Math.floor(WRAND()*5),items:[],ready:false}); sl.palletId=p.id; return p; }
function rkTake(s,r){ const P=r.data; if(!P||r.reserved) return null; const n=Math.min(P.qty,4+Math.floor(WRAND()*9)); P.qty-=n; P.layers=Math.max(1,Math.min(3,Math.ceil(P.qty/30)));
  const i=s.inv.find(x=>x.name===P.item); if(i) i.qty=Math.max(0,i.qty-n);   /* unit keluar dari stok saat diambil untuk pesanan */
  s.rk.lines++; const got={item:P.item,n,code:r.code};
  if(P.qty<=0){ r.palletId=null; deletePallet(P.id); logEvent(s,`Lokasi picking ${r.code} habis · diisi ulang dari rak cadangan`,'#B76E00'); }
  return got; }
function rkPut(s,o,got){ if(!got||!Store.get('pallets',o.id)) return; o.qty+=got.n; o.lines++; o.layers=Math.min(3,1+Math.floor(o.lines/3)); o.kg+=Math.round(got.n*(2+WRAND()*4)); if(!o.items.includes(got.item)) o.items.push(got.item); }
function rkWalkBack(s,p,st,fromX){ const P=s.rp; walkTo(p,[...(fromX!=null?[{x:st.x,z:P.lane}]:[]),{x:st.x,z:P.front},{x:st.x,z:st.z}],'Kembali ke meja packing'); faceTo(p,st.h); zoneOut(s,p); }
PLANS.orderpick=function(ctx,p){ const s=ctx, k=s.rk, P=s.rp, sl=k.pk[p.pack], st=P.pack[p.pack].stand, F=P.front;
  if(p.box) p.box=null;   /* rangkaian terpotong (mis. serah terima shift): kardus dianggap sudah ditaruh */
  const want=shiftAt(Store.clock.hour);
  if(p.shiftNow!==want){ idle(p,3.2,'chat','Serah terima shift'); p.act.push({t:'do',fn:()=>swapShift(p,want)}); idle(p,1.2,null,`Mulai ${SHIFTS[want].label.toLowerCase()}`); return; }
  const ln=lunchNow(); if(ln&&ln.key===p.shiftNow&&ln.wave===p.pack%2){ idle(p,5,'drink',`${ln.L.label} · istirahat di meja packing`); return; }
  const o=sl.data;
  if(o&&o.ready){ idle(p,2.5,'look',`Menunggu forklift dalam mengambil ${o.order}`); return; }
  if(!o){
    if(!rkOrderWant(s)){ if(WRAND()<0.45){ const fs=s.racks.filter(r=>r.level===0&&r.palletId); if(fs.length){ const r=fs[Math.floor(WRAND()*fs.length)];
          zoneIn(s,p); walkTo(p,[{x:st.x,z:F},{x:st.x,z:P.lane},{x:r.x,z:P.lane}],`Cycle count ${r.code}`); faceTo(p,Math.PI); idle(p,3.5+WRAND()*2,'clipboard',`Hitung stok ${r.code}`);
          p.act.push({t:'do',fn:()=>{ k.counts=(k.counts||0)+1; }}); rkWalkBack(s,p,st,r.x); return; } }
      idle(p,3+WRAND()*3,WRAND()<0.5?'look':'clipboard','Siaga di meja packing · antrean pesanan kosong'); return; }
    zoneIn(s,p); walkTo(p,[{x:st.x,z:F},{x:P.stack.x,z:F}],'Ambil palet kosong'); faceTo(p,0); idle(p,1.8,'push','Ambil palet kosong');
    walkTo(p,[{x:st.x,z:F},{x:st.x,z:st.z}],'Bawa palet kosong ke meja packing'); faceTo(p,st.h); zoneOut(s,p);
    p.act.push({t:'do',fn:()=>{ if(!sl.palletId&&!sl.reserved) rkNewOrder(s,sl); }}); idle(p,1.2,'push','Pasang palet di meja packing'); return; }
  if(o.lines<o.need){ const fs=s.racks.filter(r=>r.level===0&&r.palletId&&!r.reserved&&(r.data.qty||0)>=3);
    if(!fs.length){ idle(p,3,'look','Menunggu isi ulang lokasi picking'); return; }
    const r=fs[Math.floor(WRAND()*fs.length)]; let got=null;
    zoneIn(s,p); walkTo(p,[{x:st.x,z:F},{x:st.x,z:P.lane},{x:r.x,z:P.lane}],`Picking ${o.order} · ke ${r.code}`); faceTo(p,Math.PI);
    /* v53: pose 'pick' + rk/pal hanya dibaca tampilan (membungkuk sesuai tinggi palet), p.box = kardus yang dibawa ke meja packing */
    p.act.push({t:'idle',d:3+WRAND()*3,pose:'pick',label:`Ambil karton di ${r.code} · ${o.order}`,rk:r.id}); p.act.push({t:'do',fn:()=>{ got=rkTake(s,r); p.box=got?got.item:null; }});
    rkWalkBack(s,p,st,r.x); p.act.push({t:'idle',d:2.2,pose:'pick',label:`Susun karton ke ${o.order}`,pal:o.id}); p.act.push({t:'do',fn:()=>{ rkPut(s,o,got); p.box=null; }}); return; }
  { const w=sl.wrap; idle(p,1.4,'push',`Pasang ujung film ke ${o.order}`);
    p.act.push({t:'do',fn:()=>{ w.busy=o.id; w.t0=s.t||0; }});
    p.act.push({t:'until',pose:'look',label:`Mesin wrapping memutar ${o.order}`,fn:()=>(s.t||0)-w.t0>=WRAP_T});
    p.act.push({t:'do',fn:()=>{ w.busy=null; w.count++; o.packing='white'; }}); idle(p,1.0,'push',`Potong film ${o.order}`); }
  zoneIn(s,p); walkTo(p,[{x:st.x,z:F},{x:P.label.x,z:F},{x:P.label.x,z:P.zF-0.5}],'Ke meja label'); faceTo(p,0); idle(p,2.4,'clipboard',`Cetak & tempel label ${o.order}`);
  walkTo(p,[{x:P.label.x,z:F},{x:st.x,z:F},{x:st.x,z:st.z}],'Kembali ke meja packing'); faceTo(p,st.h); zoneOut(s,p);
  p.act.push({t:'do',fn:()=>{ if(!Store.get('pallets',o.id)) return; o.ready=true; k.orders++; logEvent(s,`Pesanan ${o.order} siap kirim · ${o.lines} baris, ${o.qty} unit`,'#178A55',o); }}); };
/* ringkasan publik (ikut SCHEMA.sites → warehouse) */
function rackSummary(s){ const k=s.rk; if(!k) return null; const occ=s.racks.filter(r=>r.palletId).length, faces=s.racks.filter(r=>r.level===0);
  return {rackLocations:s.racks.length,occupied:occ,occupancyPct:Math.round(occ/s.racks.length*100),pickFaces:faces.length,pickFacesEmpty:faces.filter(r=>!r.palletId).length,
    inboundDoorPalletId:k.dm.palletId,outboundDoorPalletId:k.dk.palletId,putaways:k.putaway,fullPalletPicks:k.retrieve,replenishments:k.replen,ordersPacked:k.orders,linesPicked:k.lines,reachTruckId:k.rt.id}; }

/* ---------- v50: mesin sortir paket & stretch wrapper (lihat buildSorter, machineRecord di b_layout) ----------
   Semua keputusan acak lewat WRAND (seperti isi gudang lainnya), jadi tetap bisa diulang dengan seed yang sama. */
const WRAP_T=12;   /* detik meja putar wrapper berputar (aslinya ±60 dtk; seluruh siklus gudang dipadatkan) */
const sortAct=h=>h<5?0.45:h<7?0.7:h<17?1:h<21?0.85:0.6;   /* kesibukan paket per jam: e-commerce ramai siang & sore */
function sortPickDest(){ let r=WRAND(), i=0; for(;i<SORT_DEST.length-1;i++){ r-=SORT_DEST[i].w; if(r<0) break; } return i; }
function sortGap(s,x){ for(const q of s.so.belt) if(q.st==='belt'&&Math.abs(q.x-x)<0.72) return false; return true; }
function sortInduct(s,x,re){ const O=s.so; O.seq++;
  O.belt.push({id:O.seq,x,dest:sortPickDest(),nr:!re&&WRAND()<0.015,sz:Math.floor(WRAND()*3),c:WRAND(),st:'belt',t:0,scan:false});
  O.inducted++; if(re) O.retry=Math.max(0,O.retry-1); }
function sortTick(s,dt){ const O=s.so; if(!O) return; const P=s.sp, ch=P.ch; let keep=0;
  for(const q of O.belt){
    if(q.st==='belt'){ const nx=q.x+SORT_V*dt;
      if(!q.scan&&nx>=P.scan){ q.scan=true; if(q.nr){ q.dest=-1; O.noread++; } }
      if(q.scan&&q.dest>=0&&q.x<ch[q.dest].x&&nx>=ch[q.dest].x){ const k=O.sacks[q.dest]; if(!k.full&&k.n+(k.inb||0)<SACK_CAP){ q.st='slide'; q.x=ch[q.dest].x; q.t=0; k.inb=(k.inb||0)+1; } }
      if(q.st==='belt'){ q.x=nx; if(q.x>=P.x1){ O.pend++; O.rejects++; continue; } } }
    else { q.t+=dt/0.8; if(q.t>=1){ const k=O.sacks[q.dest]; k.n++; k.inb=Math.max(0,(k.inb||0)-1); O.sorted++; sortRec(s);
        if(k.n>=SACK_CAP&&!k.full){ k.full=true; logEvent(s,`Karung ${SORT_DEST[q.dest].name} penuh (${SACK_CAP} paket) · menunggu petugas karung`,'#B76E00'); }
        continue; } }
    O.belt[keep++]=q; }
  O.belt.length=keep;
  O.m.running=true; }
function sortRec(s){ const O=s.so, b=Math.floor((s.t||0)/30), L=O.rec[O.rec.length-1]; if(L&&L.b===b) L.n++; else { O.rec.push({b,n:1}); if(O.rec.length>24) O.rec.shift(); } }
function sortRate(s){ const O=s.so; if(!O||!O.rec.length) return 0; const b=Math.floor((s.t||0)/30), r=O.rec.filter(x=>x.b>b-20&&x.b<b), span=Math.min(20,Math.max(1,b-O.rec[0].b))*30;
  return Math.round(r.reduce((a,x)=>a+x.n,0)/span*3600); }
/* truk muat DC berangkat: karung di rol kontainer ikut dimuat */
function sortShip(site,t){ const O=site.so; if(!O) return; const n=O.cage[0]+O.cage[1]; if(!n) return; O.sent+=n; O.cage=[0,0];
  logEvent(site,`${n} karung paket ikut dimuat ke ${t.id}`,'#7C3AED',t); }
function sortLunch(p,i){ const ln=lunchNow(); return ln&&ln.key===p.shiftNow&&ln.wave===i%2?ln:null; }
PLANS.sortind=function(s,p){ const O=s.so, P=s.sp, me=P.ind[p.ind];
  const want=shiftAt(Store.clock.hour);
  if(p.shiftNow!==want){ idle(p,3.2,'chat','Serah terima shift'); p.act.push({t:'do',fn:()=>swapShift(p,want)}); idle(p,1.2,null,`Mulai ${SHIFTS[want].label.toLowerCase()}`); return; }
  const ln=sortLunch(p,p.ind); if(ln){ faceTo(p,Math.PI); idle(p,5,'drink',`${ln.L.label} · line jalan dengan satu operator`); return; }
  const re=O.retry>0;
  if(Math.abs(angDiff(p.heading,0))>0.2) faceTo(p,0);
  if(!re&&WRAND()>sortAct(Store.clock.hour)){ idle(p,1.5+WRAND()*2,'look','Menunggu paket dari area packing'); return; }
  idle(p,1.5+WRAND()*0.7,'push',re?'Ambil paket hasil pindai manual':'Ambil paket dari meja umpan');
  p.act.push({t:'until',pose:'push',label:'Menunggu celah di konveyor',fn:()=>sortGap(s,me.x)});
  p.act.push({t:'do',fn:()=>sortInduct(s,me.x,re&&O.retry>0)}); idle(p,0.45,'push','Letakkan paket di konveyor, label menghadap atas'); };
PLANS.sortsack=function(s,p){ const O=s.so, P=s.sp, W=P.walk, i=p.sk;
  const want=shiftAt(Store.clock.hour);
  if(p.shiftNow!==want){ idle(p,3.2,'chat','Serah terima shift'); p.act.push({t:'do',fn:()=>swapShift(p,want)}); idle(p,1.2,null,`Mulai ${SHIFTS[want].label.toLowerCase()}`); return; }
  const ln=sortLunch(p,i), mate=O.ops.find(q=>q.plan==='sortsack'&&q!==p), mateOff=mate&&sortLunch(mate,mate.sk);
  if(ln){ const R=P.rest[i]; if(Math.hypot(p.pos.x-R.x,p.pos.z-R.z)>0.3){ const pts=[]; if(p.pos.x>2.2){ if(Math.abs(p.pos.z-W)>0.15) pts.push({x:p.pos.x,z:W}); pts.push({x:2.3,z:W}); }
      pts.push({x:Math.min(p.pos.x,2.3),z:R.z},{x:R.x,z:R.z}); walkTo(p,pts,`${ln.L.label} · ke tempat istirahat`); faceTo(p,R.h); }
    idle(p,5,'drink',`${ln.L.label} · rekan menangani semua karung`); return; }
  const mine=k=>mateOff||(k<3)===(i===0);   /* petugas 1 jalur 1–3 + rol kontainer barat, petugas 2 jalur 4–6 + bak no-read + rol kontainer timur */
  const cageOf=k=>{ const a=k<3?0:1; return O.cage[a]<CAGE_CAP?a:O.cage[1-a]<CAGE_CAP&&mateOff?1-a:-1; };
  const go=(x,z,label)=>{ const pts=[]; if(Math.abs(p.pos.z-W)>0.15) pts.push({x:p.pos.x,z:W}); pts.push({x,z:W}); if(Math.abs(z-W)>0.05) pts.push({x,z}); walkTo(p,pts,label,0.95); };
  let best=-1; O.sacks.forEach((k,j)=>{ if(k.full&&!k.claim&&mine(j)&&cageOf(j)>=0&&(best<0||Math.abs(P.ch[j].x-p.pos.x)<Math.abs(P.ch[best].x-p.pos.x))) best=j; });
  if(best>=0){ const k=O.sacks[best], c=P.ch[best], D=SORT_DEST[best]; k.claim=p.id;
    go(c.x,W,`Ke karung ${D.name}`); faceTo(p,0); idle(p,3.2,'push',`Ikat & label karung ${D.name}`);
    p.act.push({t:'do',fn:()=>{ k.n=0; k.full=false; k.claim=null; p.carry=best; }}); idle(p,1.2,'push','Pasang karung kosong baru');
    p.act.push({t:'do',fn:()=>{ const a=cageOf(best); hidden(p,'cageTo',a<0?(best<3?0:1):a); const st=P.cage[p.cageTo].stand; go(st.x,st.z,'Bawa karung ke rol kontainer'); faceTo(p,st.h); idle(p,1.4,'push','Masukkan karung ke rol kontainer');
      p.act.push({t:'do',fn:()=>{ O.cage[p.cageTo]=Math.min(CAGE_CAP,O.cage[p.cageTo]+1); O.sacksDone++; p.carry=null; }}); }});
    return; }
  if(O.pend>=5&&(i===1||mateOff)){ const r=P.rejStand; go(r.x,r.z,'Ke bak no-read'); faceTo(p,r.h); const n=O.pend;
    idle(p,1.5+n*0.35,'clipboard',`Pindai manual ${n} paket no-read`); p.act.push({t:'do',fn:()=>{ const m=Math.min(n,O.pend); O.pend-=m; O.retry+=m; }}); return; }
  let near=-1; O.sacks.forEach((k,j)=>{ if(!k.full&&mine(j)&&k.n>=SACK_CAP*0.8&&(near<0||k.n>O.sacks[near].n)) near=j; });
  if(near>=0){ const c=P.ch[near]; if(Math.abs(p.pos.x-c.x)>0.3) go(c.x,W,`Pantau karung ${SORT_DEST[near].name}`); faceTo(p,0); idle(p,2+WRAND()*1.5,'look',`Karung ${SORT_DEST[near].name} hampir penuh`); return; }
  const js=[0,1,2].map(j=>i===0?j:j+3), j=js[Math.floor(WRAND()*3)], c=P.ch[j];
  go(c.x,W,'Cek jalur sortir'); faceTo(p,0); idle(p,2.5+WRAND()*2.5,WRAND()<0.5?'clipboard':'look',`Cek label karung ${SORT_DEST[j].name}`); };
/* ringkasan publik mesin (ikut SCHEMA.machines) */
function machineSummary(m){ const s=Store.get('sites',m.siteId), base={id:m.id,siteId:m.siteId,type:m.type,code:m.code,name:m.name};
  if(m.type==='wrapper') return {...base,status:m.busy?'wrapping':'idle',palletId:m.busy||null,palletsWrapped:m.count,cycleSec:WRAP_T};
  if(m.type==='sorter'&&s&&s.so){ const O=s.so;
    return {...base,status:m.running?'running':'stopped',beltSpeedMs:SORT_V,parcelsPerHour:sortRate(s),inducted:O.inducted,sorted:O.sorted,onBelt:O.belt.length,
      noReadPct:O.inducted?Math.round(O.noread/O.inducted*1000)/10:0,rejectBin:O.pend,waitingReinduction:O.retry,
      chutes:SORT_DEST.map((d,i)=>({destination:d.name,code:d.code,parcels:O.sacks[i].n,capacity:SACK_CAP,full:O.sacks[i].full})),
      rollCages:O.cage.map(n=>({sacks:n,capacity:CAGE_CAP})),sacksClosed:O.sacksDone,sacksShipped:O.sent}; }
  return base; }

/* ---------- v49: lantai cross-dock (lihat buildXd di b_layout) ----------
   Pallet jack bergerak di lajur satu arah: lorong selatan ke timur, lorong utara ke barat, dihubungkan di kedua ujung.
   Tiap tugas: jalan di lajur ke slot asal → berputar menghadap slot → angkat → kembali ke arah lajur → slot tujuan → turunkan.
   Karena semua jack bergerak searah dan antre lewat lookAhead, tidak ada saling tunggu berhadapan. */
const xdIn=s=>s.islots.filter(x=>x.xd);
const xdAisleH=ln=>ln==='S'?Math.PI/2:-Math.PI/2;
/* jarak aman ke pallet jack di depan pada lajur yang sama (pusat ke pusat ≥ 2,6 m), supaya jack yang berhenti & berputar di slot tidak tersenggol */
function xdGap(s,f){ const P=s.xp; for(const [ln,z,dir] of [['S',P.zJ,1],['N',P.zN,-1]]){ if(Math.abs(f.pos.z-z)>0.5) continue; let g=Infinity;
    for(const o of s.xd.jacks){ if(o===f||Math.abs(o.pos.z-z)>0.6) continue; const d=(o.pos.x-f.pos.x)*dir; if(d>0.05) g=Math.min(g,d-2.6); } return Math.max(0,g); } return Infinity; }
function xdStock(s){ if(!s.xd) return 0; let n=0; for(const x of s.islots) if(x.palletId) n++; return n; }
const xdCap=s=>s.xd?s.islots.filter(x=>!x.spot).length:0;
function xdCanFeed(s){ const X=s.xd; if(!X) return false; return s.islots.some(x=>x.palletId&&(x.role!=='out'||!x.reserved)); }
const xdLoading=(s,i)=>{ const b=s.bays[i], t=b&&b.truck; return !!(t&&t.mode==='load'&&['prep','reverse','docked'].includes(t.state)&&t.done+t.pending<t.total); };
/* jarak tempuh di lajur dari posisi jack ke slot (untuk memilih tugas terdekat) */
function xdDist(s,f,sl){ const P=s.xp, L=2*(P.xE-P.xW)+2*(P.zJ-P.zN), u=(x,ln)=>ln==='S'?x-P.xW:(P.xE-P.xW)+(P.zJ-P.zN)+(P.xE-x);
  const ln=Math.abs(f.pos.z-P.zJ)<0.4?'S':'N', a=u(f.pos.x,ln), b=u(sl.x,sl.ln); return ((b-a)%L+L)%L; }
function xdJob(s,f){ const X=s.xd, ok=x=>x.occupied&&!x.reserved, fr=x=>!x.occupied&&!x.reserved, near=a=>a.filter(Boolean).sort((p,q)=>xdDist(s,f,p)-xdDist(s,f,q))[0];
  const outs=X.door.filter(d=>d.role==='out'), ins=X.door.filter(d=>d.role==='in'), lanes=Object.values(X.lane).flat(), recv=Object.values(X.recv).flat();
  /* 1) isi pintu keluar: truk muat yang sedang di dock didahulukan */
  for(const pri of [true,false]) for(const d of outs){ if(!fr(d)||(pri&&!xdLoading(s,d.bay))) continue;
    const src=X.lane[d.bay].find(ok)||near(ins.filter(ok))||near(recv.filter(ok))||near(X.buf.filter(ok))||near(lanes.filter(ok)); if(src) return {from:src,to:d,label:`Antar ${src.code} ke ${d.code}`}; }
  /* 2) kosongkan pintu masuk: ke lajur muat yang paling lowong (truk muat di dock didahulukan), lalu lajur terima, lalu tunda */
  for(const d of ins){ if(!ok(d)) continue;
    const ls=Object.keys(X.lane).map(Number).sort((a,b)=>(xdLoading(s,b)-xdLoading(s,a))||(X.lane[b].filter(fr).length-X.lane[a].filter(fr).length));
    let to=null; for(const i of ls){ to=X.lane[i].find(fr); if(to) break; } to=to||X.recv[d.bay].find(fr)||near(recv.filter(fr))||near(X.buf.filter(fr));
    if(to) return {from:d,to,label:`Sortir ${d.code} ke ${to.code}`}; }
  /* 3) siapkan lajur muat dari lajur terima / tunda */
  for(const i of Object.keys(X.lane).map(Number)){ const to=X.lane[i].find(fr); if(!to) continue; const src=near(recv.filter(ok))||near(X.buf.filter(ok)); if(src) return {from:src,to,label:`Siapkan ${src.code} ke ${to.code}`}; }
  return null; }
/* rute di lajur dari posisi sekarang ke titik henti (x di lorong ln). home: berakhir masuk ke parkir */
function xdRoute(s,f,x,ln,home){ const P=s.xp, cur={x:f.pos.x,z:f.pos.z}, pts=[cur]; let seg=Math.abs(cur.z-P.zJ)<0.4?'S':'N', cx=cur.x;
  for(let k=0;k<5;k++){ if(seg===ln&&(seg==='S'?x>=cx-0.05:x<=cx+0.05)){ pts.push({x,z:ln==='S'?P.zJ:P.zN}); break; }
    if(seg==='S'){ pts.push({x:P.xE,z:P.zJ},{x:P.xE,z:P.zN}); seg='N'; cx=P.xE; } else { pts.push({x:P.xW,z:P.zN},{x:P.xW,z:P.zJ}); seg='S'; cx=P.xW; } }
  if(home) pts.push({x,z:P.zP});
  const q=pts.filter((p,i)=>!i||Math.hypot(p.x-pts[i-1].x,p.z-pts[i-1].z)>0.05); return q.length>1?polyPath(q,0.95):null; }
function xdGo(s,f,x,ln,home){ f.q.push({t:'do',fn:()=>{ const P=s.xp, A=[], route=()=>{ const R=xdRoute(s,f,x,ln,home); return R?{t:'path',P:R,rev:false,v:f.vmax}:null; };
  if(f.pos.z<P.zN-0.4){ const hx=f.pos.x, clear=()=>!s.xd.jacks.some(o=>o!==f&&Math.abs(o.pos.z-P.zN)<1.3&&o.pos.x>hx-3.6&&o.pos.x<hx+7);   /* keluar parkir hanya bila lorong utara di sisi timur kosong; v63: juga 3,6 m ke barat, karena jack berputar menghadap barat di mulut parkir dan moncong + badan jack lain masing-masing menjangkau ±1,65 m (dulu 1,6 m: PJ2 menyerempet PJ1 yang berhenti di slot lajur tunda, seed 20 42 cycle versi awal v62) */
    A.push({t:'wait4',fn:clear},{t:'path',P:polyPath([{x:hx,z:f.pos.z},{x:hx,z:P.zN}],0.9),rev:true,v:1.1},{t:'rot',h:-Math.PI/2},{t:'do',fn:()=>{ const r=route(); if(r) f.q.unshift(r); }}); }
  else { const r=route(); if(r) A.push(r); }
  f.q.unshift(...A); }}); }
function xdDecide(s,f){ const P=s.xp;
  if(f.battery<25||f.forceCharge){ f.task='Ke parkir · isi daya'; xdHome(s,f,()=>{ f.charging=true; f.forceCharge=false; f.task='Mengisi daya'; }); return; }
  const j=xdJob(s,f); if(j){ xdStart(s,f,j); return; }
  if(Math.hypot(f.pos.x-f.home.x,f.pos.z-f.home.z)>0.2){ f.task='Kembali ke parkir'; xdHome(s,f,()=>{ f.task='Siaga di parkir'; }); }
  else f.task='Siaga di parkir'; }
/* v50: forklift dock boleh masuk ke slot pintu di x bila tidak ada pallet jack di lajur selatan x itu yang sedang melayani slot (sudah lolos tunggu pintu, berputar, atau menghadap slot) */
function xdJackClear(s,x){ const X=s.xd; if(!X) return true; const zJ=s.xp.zJ, hS=xdAisleH('S');
  return !X.jacks.some(o=>Math.abs(o.pos.x-x)<1.4&&Math.abs(o.pos.z-zJ)<0.5&&(o.xh!=null&&!(o.q[0]&&o.q[0].t==='wait4')||Math.abs(angDiff(o.heading,hS))>0.3&&Math.abs(angDiff(o.heading,hS+Math.PI))>0.3)); }
function xdHome(s,f,done){ const P=s.xp, h=f.home; if(Math.hypot(f.pos.x-h.x,f.pos.z-h.z)<0.2){ done(); return; } xdGo(s,f,h.x,'N',true); f.q.push({t:'do',fn:done}); }
function xdStart(s,f,j){ const {from,to}=j, X=s.xd; from.reserved=true; to.reserved=true; f.task=j.label; f.job=j;
  xdGo(s,f,from.x,from.ln,false);
  const doorFree=sl=>()=>!s.forks.some(o=>!o.role&&((Math.abs(o.pos.x-sl.x)<1.5&&o.pos.z<s.fz+1.0&&Math.abs(o.pos.x)<s.W/2)
    ||(o.span&&o.span.zd!=null&&o.span.zd<s.fz&&Math.abs(o.span.xd-sl.x)<1.5)));   /* jangan berputar ke pintu saat forklift dock masih di ambangnya atau sedang menuju slot pintu di x itu (v50) */
  f.q.push({t:'do',fn:()=>{ f.xh=xdAisleH(from.ln); }},{t:'wait4',fn:doorFree(from)},{t:'rot',h:from.jspot.face},{t:'lift',h:0},{t:'wait',d:0.35},
    {t:'do',fn:()=>{ const pid=from.palletId; from.palletId=null; from.reserved=false; f.carryingPalletId=pid; if(pid) setPalletLocation(pid,{type:'fork',id:f.id}); }},
    {t:'lift',h:0.12},{t:'rot',h:xdAisleH(from.ln)},{t:'do',fn:()=>{ f.xh=null; }});
  xdGo(s,f,to.x,to.ln,false);
  f.q.push({t:'do',fn:()=>{ f.xh=xdAisleH(to.ln); }},{t:'wait4',fn:doorFree(to)},{t:'rot',h:to.jspot.face},{t:'lift',h:0},{t:'wait',d:0.3},
    {t:'do',fn:()=>{ const pid=f.carryingPalletId; f.carryingPalletId=null; if(pid){ to.palletId=pid; setPalletLocation(pid,{type:'slot',id:to.id}); } to.reserved=false; f.job=null;
      X.moved++; if(from.role==='in'&&to.role==='out') X.direct++; f.moves++; f.battery-=0.8;
      if(to.role==='out'){ const P0=Store.get('pallets',pid); X.log.unshift({t:s.t||0,pid,code:to.code}); X.log.length=Math.min(X.log.length,8); if(P0) logEvent(s,`${f.short} menyiapkan ${pid} di ${to.code} · siap dimuat ke ${s.bays[to.bay].label}`,'#178A55',P0); } }},
    {t:'lift',h:0.03},{t:'rot',h:xdAisleH(to.ln)},{t:'do',fn:()=>{ f.xh=null; xdDecide(s,f); }}); }
function xdSummary(s){ const X=s.xd; if(!X) return null; const all=s.islots, occ=all.filter(x=>x.palletId).length;
  return {floorSlots:all.length,occupied:occ,occupancyPct:Math.round(occ/all.length*100),inboundDoorsFull:X.door.filter(d=>d.role==='in'&&d.palletId).length,outboundDoorsReady:X.door.filter(d=>d.role==='out'&&d.palletId).length,
    palletMoves:X.moved,directMoves:X.direct,palletJackIds:X.jacks.map(f=>f.id)}; }
PLANS.xdcheck=function(ctx,p){ const d=ctx.xp.desk, k=(p.ck=(p.ck||0)+1)%3;
  p.act.push(k===0?{t:'idle',d:5+RAND()*4,pose:'clipboard',label:'Mencocokkan surat jalan'}:k===1?{t:'idle',d:4+RAND()*3,pose:'look',label:'Memantau lajur sortir'}:{t:'idle',d:3+RAND()*3,pose:'phone',label:'Koordinasi dengan pengawas dock'}); };

/* ---------- v49: hub robotik goods-to-person (lihat buildGtp di b_layout) ----------
   Robot hanya bergerak di lajur cincin satu arah (F ke timur, B ke barat) dan masuk-keluar sel pod/pengisian/stasiun tegak lurus lajur.
   Masuk kembali ke lajur hanya bila lajur di belakangnya kosong. Stasiun punya titik masuk & keluar terpisah, jadi robot yang antre tidak menghalangi robot yang selesai. */
const gtpH=ln=>ln==='F'?Math.PI/2:-Math.PI/2;
function gtpLane(s,f){ const P=s.gp; return Math.abs(f.pos.z-P.zF)<0.4?'F':Math.abs(f.pos.z-P.zB)<0.4?'B':null; }
function gtpRoute(s,f,x,ln){ const P=s.gp, cur={x:f.pos.x,z:f.pos.z}, pts=[cur]; let seg=gtpLane(s,f)||'F', cx=cur.x;
  for(let k=0;k<5;k++){ if(seg===ln&&(seg==='F'?x>=cx-0.05:x<=cx+0.05)){ pts.push({x,z:ln==='F'?P.zF:P.zB}); break; }
    if(seg==='F'){ pts.push({x:P.xE,z:P.zF},{x:P.xE,z:P.zB}); seg='B'; cx=P.xE; } else { pts.push({x:P.xW,z:P.zB},{x:P.xW,z:P.zF}); seg='F'; cx=P.xW; } }
  const q=pts.filter((p,i)=>!i||Math.hypot(p.x-pts[i-1].x,p.z-pts[i-1].z)>0.05); return q.length>1?polyPath(q,0.9):null; }
function gtpDist(s,f,x,ln){ const P=s.gp, L=2*(P.xE-P.xW)+2*(P.zF-P.zB), u=(x,ln)=>ln==='F'?x-P.xW:(P.xE-P.xW)+(P.zF-P.zB)+(P.xE-x);
  const a=u(f.pos.x,gtpLane(s,f)||'F'); return ((u(x,ln)-a)%L+L)%L; }
/* lajur aman untuk masuk kembali di x: tidak ada robot lain yang mendekat dari belakang (hulu) atau berdiri di titik masuk */
function gtpClear(s,f,x,ln,ignore){ const P=s.gp, z=ln==='F'?P.zF:P.zB, dir=ln==='F'?1:-1;
  return !s.gtp.bots.some(o=>{ if(o===f||(ignore&&ignore(o))) return false; const ox=o.xc?o.xc.x:o.pos.x, oz=o.xc?o.xc.z:o.pos.z;
    if(Math.abs(oz-z)>0.6){ /* di tikungan ujung lajur menuju lajur ini */
      const endX=ln==='F'?P.xW:P.xE; return Math.abs(ox-endX)<0.7&&Math.abs(x-endX)<3.2; }
    const d=(x-ox)*dir; return d>-1.3&&d<3.2; }); }
/* keluar dari sel (pod/pengisian/stasiun) ke lajur: tunggu lajur kosong, mundur, lalu berputar ke arah lajur */
function gtpExitCell(s,f,x,ln,ignore){ const P=s.gp, z=ln==='F'?P.zF:P.zB;
  f.q.push({t:'wait4',fn:()=>{ if(!gtpClear(s,f,x,ln,ignore)) return false; f.xc={x,z}; return true; }},{t:'do',fn:()=>{ f.q.unshift({t:'path',P:polyPath([{x:f.pos.x,z:f.pos.z},{x,z}],0.9),rev:true,v:0.9},{t:'rot',h:gtpH(ln)},{t:'do',fn:()=>{ f.xc=null; }}); }}); }
function gtpGo(s,f,x,ln){ f.q.push({t:'do',fn:()=>{ const R=gtpRoute(s,f,x,ln); if(R) f.q.unshift({t:'path',P:R,rev:false,v:f.vmax}); }}); }
function gtpEnter(s,f,cell){ f.q.push({t:'rot',h:cell.face},{t:'do',fn:()=>{ f.q.unshift({t:'path',P:polyPath([{x:f.pos.x,z:f.pos.z},{x:cell.x,z:cell.z}],0.9),rev:false,v:0.9}); }}); }
function gtpDecide(s,f){ const G=s.gtp, P=s.gp, inCell=!gtpLane(s,f), h=f.home;
  if(inCell&&f.job) return;
  const job=f.battery>22&&!f.forceCharge?gtpJob(s,f):null;
  if(job){ if(inCell) gtpExitCell(s,f,f.pos.x,Math.abs(f.pos.z-P.zF)<Math.abs(f.pos.z-P.zB)?'F':'B'); f.charging=false; gtpStart(s,f,job); return; }
  if(Math.hypot(f.pos.x-h.x,f.pos.z-h.z)<0.15){ f.task=f.battery<92?'Mengisi daya':'Siaga di pengisian'; f.charging=f.battery<92; return; }
  if(inCell) gtpExitCell(s,f,f.pos.x,Math.abs(f.pos.z-P.zF)<Math.abs(f.pos.z-P.zB)?'F':'B');
  f.task='Kembali ke pengisian'; gtpGo(s,f,h.x,h.ln); gtpEnter(s,f,h); f.q.push({t:'do',fn:()=>{ f.task='Mengisi daya'; f.charging=true; }}); }
function gtpJob(s,f){ const G=s.gtp; let best=null;
  for(const st of G.st){ if(st.q.length>=(st.kind==='pick'?2:1)) continue; if(st.op&&st.op.shifting) continue;
    const cand=G.pods.filter(p=>!p.reserved&&!p.carriedBy&&(st.kind==='pick'?p.qty>=3:p.qty<p.cap*0.45)).sort((a,b)=>st.kind==='decant'?a.qty-b.qty:gtpDist(s,f,a.home.x,a.home.ln)-gtpDist(s,f,b.home.x,b.home.ln));
    const pd=st.kind==='pick'?cand[Math.min(cand.length-1,Math.floor(WRAND()*Math.min(4,cand.length)))]:cand[0]; if(!pd) continue;
    const d=gtpDist(s,f,pd.home.x,pd.home.ln)+st.q.length*20; if(!best||d<best.d) best={st,pd,d}; }
  return best; }
function gtpStart(s,f,{st,pd}){ const G=s.gtp, P=s.gp; pd.reserved=true; st.q.push(f); f.job={st,pd}; f.task=`Ambil ${pd.code} untuk ${st.label.toLowerCase()}`;
  const cell={x:pd.home.x,z:pd.home.z,face:pd.home.face};
  gtpGo(s,f,pd.home.x,pd.home.ln); gtpEnter(s,f,cell);
  f.q.push({t:'lift',h:0.07},{t:'do',fn:()=>{ pd.carriedBy=f.id; f.task=`Bawa ${pd.code} ke ${st.label.toLowerCase()}`; }});
  gtpExitCell(s,f,pd.home.x,pd.home.ln);
  gtpGo(s,f,st.xin,'F');
  /* antre di titik masuk stasiun sampai sel stasiun kosong dan giliran kita */
  f.q.push({t:'do',fn:()=>{ st.arr=st.arr||[]; if(!st.arr.includes(f)) st.arr.push(f); }},{t:'wait4',fn:()=>!st.cur&&st.arr[0]===f},{t:'do',fn:()=>{ st.arr.shift(); st.cur=f; f.task=`Di ${st.label.toLowerCase()}`; f.q.unshift({t:'path',P:polyPath([{x:f.pos.x,z:f.pos.z},{x:st.cx,z:st.cz}],0.6),rev:false,v:0.9},{t:'rot',h:0}); }},
    {t:'do',fn:()=>{ st.t0=s.t||0; st.dur=st.kind==='pick'?3.5+WRAND()*3:6+WRAND()*4; }},
    {t:'wait4',fn:()=>(s.t||0)-st.t0>=st.dur&&!(st.op&&st.op.shifting)},{t:'do',fn:()=>gtpWork(s,st,pd,f)});
  /* keluar ke titik keluar stasiun (di hilir titik masuk) */
  /* yang antre di titik masuk stasiun ini menunggu kita, dan robot di belakangnya terhalang olehnya: keduanya diabaikan */
  const waiter=()=>(st.arr||[]).find(o=>Math.abs(o.pos.x-st.xin)<0.3&&Math.abs(o.pos.z-P.zF)<0.3);
  f.q.push({t:'wait4',fn:()=>{ const w=waiter(); if(!gtpClear(s,f,st.xout,'F',o=>w&&(o===w||(Math.abs(o.pos.z-P.zF)<0.6&&o.pos.x<w.pos.x)))) return false; f.xc={x:st.xout,z:P.zF}; return true; }},
    {t:'do',fn:()=>{ f.q.unshift({t:'path',P:polyPath([{x:f.pos.x,z:f.pos.z},{x:st.xout,z:s.gp.zF}],0.6),rev:false,v:0.9},{t:'rot',h:gtpH('F')},{t:'do',fn:()=>{ f.xc=null; st.cur=null; st.q.splice(st.q.indexOf(f),1); f.task=`Kembalikan ${pd.code}`; }}); }});
  gtpGo(s,f,pd.home.x,pd.home.ln); gtpEnter(s,f,cell);
  f.q.push({t:'lift',h:0},{t:'do',fn:()=>{ pd.carriedBy=null; pd.x=pd.home.x; pd.z=pd.home.z; f.job=null; f.moves++; f.battery-=0.6; f.task=`Keluar dari sel ${pd.code}`; }});
  gtpExitCell(s,f,pd.home.x,pd.home.ln);
  f.q.push({t:'do',fn:()=>{ pd.reserved=false; gtpDecide(s,f); }}); }   /* pod baru boleh dipanggil lagi setelah robotnya keluar dari sel */
function gtpWork(s,st,pd,f){ const G=s.gtp, inv=s.inv.find(i=>i.name===pd.item);
  if(st.kind==='pick'){ if(!st.order){ st.order='ORD-'+(62000+(++G.ordSeq)+s.idx*1000); st.need=3+Math.floor(WRAND()*4); st.done=0; }
    const u=Math.min(pd.qty,1+Math.floor(WRAND()*4)); pd.qty-=u; if(inv) inv.qty=Math.max(0,inv.qty-u); G.lines++; G.units+=u; st.done++; st.last=`${u} unit ${pd.item}`;
    if(st.done>=st.need){ G.orders++; G.log.unshift({t:s.t||0,order:st.order,st:st.i}); G.log.length=Math.min(G.log.length,8); logEvent(s,`Pesanan ${st.order} selesai di ${st.label} · ${st.need} baris dari rak robot`,'#178A55',st.op); st.order=null; } }
  else { const u=Math.min(pd.cap-pd.qty,8+Math.floor(WRAND()*8)); pd.qty+=u; if(inv) inv.qty+=u; G.decants++; st.last=`${u} unit ${pd.item}`; } }
function gtpSummary(s){ const G=s.gtp; if(!G) return null; const fill=G.pods.reduce((a,p)=>a+p.qty/p.cap,0)/G.pods.length;
  return {pods:G.pods.length,podFillPct:Math.round(fill*100),podsMoving:G.pods.filter(p=>p.carriedBy).length,driveUnits:G.bots.length,driveUnitsBusy:G.bots.filter(f=>f.job).length,linesPicked:G.lines,unitsPicked:G.units,ordersCompleted:G.orders,decants:G.decants}; }
/* posisi pod mengikuti robot pembawanya (pod tidak ikut berputar) */
function gtpTick(s){ const G=s.gtp; if(!G) return; for(const p of G.pods){ if(!p.carriedBy) continue; const f=Store.get('forklifts',p.carriedBy); if(f){ p.x=f.pos.x; p.z=f.pos.z; } } }
PLANS.gtp=function(ctx,p){ const st=ctx.gtp.st[p.station], f=st.cur, here=f&&Math.hypot(f.pos.x-st.cx,f.pos.z-st.cz)<0.2;
  if(here){ const pd=f.job&&f.job.pd; p.act.push({t:'idle',d:1.4,pose:st.kind==='pick'?'push':'clipboard',label:pd?(st.kind==='pick'?`Mengambil ${pd.item} dari ${pd.code}`:`Mengisi ${pd.code} dengan ${pd.item}`):'Bekerja'}); return; }
  p.act.push({t:'idle',d:1.2,pose:st.q.length?'look':null,label:st.q.length?'Menunggu rak robot tiba':'Siaga di stasiun'}); };

/* ---------- v60: kuli angkut bongkar karung ----------
   Satu truk karung dilayani dua kuli. Urutan: kuli naik ke bak (lewat tangga platform timur & pita tepi dock, memegang "span" koridor seperti forklift),
   tumpukan karung paling dekat ujung bak diaktifkan (record palet pindah ke palet kosong di ujung belakang bak, `packing:'pad'`), tiap kuli mengklaim
   satu karung, memanggulnya ke palet, 10 karung → `packing:'sack'` → forklift dock boleh mengambil (findJob + kuliReady). Selama forklift mengangkat,
   kuli berdiri di samping/belakang palet (z ≥ zSafe), lalu mengaktifkan tumpukan berikutnya. Setelah tumpukan terakhir, kuli turun lewat rute yang sama. */
const isSack=t=>!!tClass(t).bak;
function sackPlan(site,t){ if(!site.kl) return null;
  if(site.trucks.some(o=>o!==t&&isSack(o)&&o.state!=='away'&&o.state!=='parked')) return null;   /* satu truk karung per gudang pada satu waktu */
  const rf=site.rk?Math.min(3,rkFreeLocs(site).length):0, rr=site.rk?Math.min(3,site.racks.filter(r=>r.level>0&&r.palletId).length):0;
  const canU=site.slots.length+rf+rr+xdCap(site)-(expectedOcc(site)+rr+xdStock(site));
  return canU>=2?{mode:'unload',total:Math.min(canU,truckCap(t))}:null; }
const kuliNext=t=>{ for(let k=5;k>=0;k--) if(t.cargo[k]) return k; return -1; };
const kuliOn=(site,t)=>!!site.kl&&site.kl.crew.some(p=>p.kl.at==='in'&&p.kl.tid===t.id);
const kuliWork=(s,t)=>{ const K=s.kl; return K.t===t&&(K.left>0||K.hand>0||(!!K.pad&&K.n<KULI_N)||kuliNext(t)>=0); };
/* aman untuk forklift mendekati palet: tidak ada kuli di pita tepi/koridor (memegang span) dan kuli di bak berdiri ≥ zSafe (garpu menjangkau zE+1,16) */
function kuliSafe(s){ const K=s.kl, G=s.kg; if(K.span) return false; for(const p of K.crew) if(p.kl.at==='in'&&p.pos.z<G.zSafe) return false; return true; }
const kuliReady=(s,t)=>{ const K=s.kl; return !!K&&K.t===t&&!!K.pad&&K.n>=KULI_N&&K.hand===0&&kuliSafe(s); };
/* ujung bak bebas dari forklift (yang baru mengangkat palet sebelumnya sudah mundur ke koridor) */
const padClear=(s,b)=>!s.forks.some(f=>!f.role&&Math.abs(f.pos.x-b.x)<1.9&&f.pos.z>s.zc+0.12);
function kuliSpanTry(s,p,x0,x1){ const K=s.kl;
  if(K.span){ if(K.span.x0<=x0+0.01&&K.span.x1>=x1-0.01){ K.hold.add(p); return true; } return false; }
  for(const sp of s.spans) if(sp.x0<x1+0.3&&x0-0.3<sp.x1) return false;
  for(const f of s.forks){ if(f.role) continue; if(f.pos.x>x0-2.2&&f.pos.x<x1+2.2&&Math.abs(f.pos.z-s.zc)<1.35) return false; }
  K.span={owner:p,x0,x1,dir:0,xs:(x0+x1)/2,kuli:true}; s.spans.push(K.span); K.hold.add(p); return true; }
function kuliSpanFree(s,p){ const K=s.kl; K.hold.delete(p); if(!K.hold.size&&K.span){ const i=s.spans.indexOf(K.span); if(i>=0) s.spans.splice(i,1); K.span=null; } }
function kuliActivate(s,t,k){ const K=s.kl, pid=t.cargo[k], pal=Store.get('pallets',pid); t.cargo[k]=null; K.k=k; K.left=KULI_N; K.n=0; K.pad=pid;
  if(pal){ pal.location={type:'pad',id:t.bay.id}; pal.packing='pad'; } }
function kuliCarry(s,p,t){ const K=s.kl, G=s.kg, me=p.kl, b=t.bay, kk=K.k+cargoOff(t), row=Math.floor(kk/2), px=b.x+(kk%2?0.44:-0.44), pz=s.zDock+1.19-row*1.1, sd=me.i?1:-1;
  K.left--; K.hand++; me.claim=true;
  walkTo(p,[{x:me.i?Math.min(px+0.3,b.x+0.55):Math.max(px-0.3,b.x-0.55),z:pz-0.67}],'Ke tumpukan karung'); faceTo(p,0);
  idle(p,1.3,'pick','Mengangkat karung');
  p.act.push({t:'do',fn:()=>{ me.claim=false; me.carry=true; }});
  walkTo(p,[{x:b.x+sd*0.25,z:G.zDrop}],'Memanggul karung ke palet',0.85);
  p.act.push({t:'until',fn:()=>padClear(s,b),pose:null,label:'Menunggu forklift menjauh'});
  faceTo(p,Math.PI); idle(p,0.9,'pick','Menaruh karung di palet');
  p.act.push({t:'do',fn:()=>{ me.carry=false; K.hand--; K.n++; K.sacks++;
    if(K.n>=KULI_N){ const pal=Store.get('pallets',K.pad); if(pal) pal.packing='sack'; K.pallets++; } }}); }
function kuliLeave(s,p,t){ const G=s.kg, me=p.kl, b=t.bay, lx=b.x+0.8, x0=lx-0.75, x1=s.xs1+0.25;
  walkTo(p,[{x:b.x+(me.i?0.62:-0.62),z:G.zWait}],'Selesai, bersiap turun');   /* tempat tunggu masing-masing di samping palet, aman dari garpu forklift */
  p.act.push({t:'until',fn:()=>kuliSpanTry(s,p,x0,x1),pose:'look',label:'Menunggu forklift lewat'});
  walkTo(p,[...(me.i?[]:[{x:b.x+0.67,z:G.zWait}]),{x:b.x+0.67,z:G.zIn},{x:lx,z:G.zBand}],'Turun ke dock'); p.act.push({t:'do',fn:()=>{ me.at='out'; }});
  walkTo(p,[{x:G.xe,z:G.zBand},{x:G.sx,z:G.zTop},{x:G.sx,z:G.zBot+0.05}],'Kembali ke pos kuli');
  p.act.push({t:'do',fn:()=>{ kuliSpanFree(s,p); me.at='home'; me.tid=null; }}); }
PLANS.kuli=function(s,p){ const K=s.kl, G=s.kg, me=p.kl, t=K.t, b=t&&t.bay;
  if(me.at==='home'){
    if(t&&b&&kuliWork(s,t)){ const lx=b.x+0.8, x0=lx-0.75, x1=s.xs1+0.25, w=me.i?{x:G.sx+0.85,z:G.zBot-0.15}:{x:G.sx+0.05,z:G.zBot-0.55};
      if(Math.hypot(p.pos.x-w.x,p.pos.z-w.z)>0.1) walkTo(p,[w],'Menuju dock');   /* menunggu giliran koridor di kaki tangga (tanah lapang) */
      p.act.push({t:'until',fn:()=>kuliSpanTry(s,p,x0,x1),pose:'look',label:'Menunggu forklift lewat'});
      walkTo(p,[{x:G.sx,z:G.zBot+0.05},{x:G.sx,z:G.zTop},{x:G.xe,z:G.zBand},{x:lx,z:G.zBand},{x:b.x+0.67,z:G.zIn}],`Naik ke bak ${t.id}`);
      p.act.push({t:'do',fn:()=>{ me.at='in'; me.tid=t.id; kuliSpanFree(s,p); }});
      return; }
    const st=G.seats[me.i]; if(Math.hypot(p.pos.x-st.x,p.pos.z-st.z)>0.08){ walkTo(p,[{x:st.x,z:st.z}],'Ke pos kuli'); faceTo(p,st.h); }
    const r=WRAND(); idle(p,3+WRAND()*4,r<0.6?'sit':'sitchat',t?'Istirahat sejenak':'Menunggu truk karung'); return; }
  if(me.at!=='in'){ idle(p,0.5,null,'Berjalan'); return; }
  const T=t&&t.id===me.tid?t:Store.get('trucks',me.tid);
  if(!T||!T.bay||!kuliWork(s,T)){ if(T&&T.bay) kuliLeave(s,p,T); else { me.at='home'; me.tid=null; } return; }
  const B=T.bay, sd=me.i?1:-1;
  if(K.left>0&&K.n+K.hand<KULI_N){ kuliCarry(s,p,T); return; }
  if(!K.pad&&K.hand===0&&K.left===0){ const k=kuliNext(T);
    if(k>=0){ if(padClear(s,B)){ kuliActivate(s,T,k); kuliCarry(s,p,T); return; }
      p.act.push({t:'until',fn:()=>padClear(s,B),pose:'look',label:'Menunggu forklift menjauh'}); return; } }
  const w={x:B.x+sd*0.62,z:G.zWait}; if(Math.hypot(p.pos.x-w.x,p.pos.z-w.z)>0.1){ walkTo(p,[w],'Menunggu di bak'); faceTo(p,Math.PI); }
  idle(p,1.2+WRAND()*1.2,WRAND()<0.3?'drink':'look',K.pad&&K.n>=KULI_N?'Menunggu forklift mengangkat palet':'Menunggu karung berikutnya'); };
function kuliTick(s,dt){ const K=s.kl; if(!K) return; const G=s.kg;
  if(K.t&&(K.t.state!=='docked'||K.t.siteId!==s.id)){ K.t=null; K.k=-1; K.left=0; K.hand=0; K.n=0; K.pad=null; }
  if(!K.t){ const t=s.trucks.find(o=>isSack(o)&&o.state==='docked'&&o.bay&&o.mode==='unload'&&o.doorsT>0.99&&o.done+o.pending<o.total);
    if(t){ K.t=t; K.k=-1; K.left=0; K.hand=0; K.n=0; K.pad=null; K.trucks++; logEvent(s,`Kuli mulai membongkar karung ${t.id} di ${t.bay.label}`,'#9C4A2F',t); } }
  /* tinggi badan: tanah / tangga platform (landai 1,26 m) / platform & bak (PH) */
  for(const p of K.crew){ const x=p.pos.x, z=p.pos.z;
    if(x>s.xs1+0.05&&Math.abs(x-G.sx)<0.8&&z>G.zBot-0.1&&z<G.zTop+0.3){ const f=clamp((z-(s.zE-1.72))/1.26,0,1); p.y=GY+(PH-GY)*f; p.kl.st=f>0.02&&f<0.98&&p.v>0.05?(Math.cos(p.heading)>0?1:-1):0; }
    else { p.y=(x<=s.xs1+0.1&&z>s.fz-0.6)?PH:GY; p.kl.st=0; } } }
/* ---------- v61: ruang loker ----------
   Bangunan kecil di halaman belakang timur (antara gedung dan kantin, di sisi barat jalur pejalan kaki walkX). Pekerja darat yang punya kursi
   kantin (operator gudang ×2, QC) berganti seragam di sini saat serah terima shift: jalan lewat lajur kantin, masuk, menunggu sampai semua
   yang berganti sudah di dalam, lalu keluar bergiliran 3 dtk (tidak berpapasan di pintu), dan kembali ke pos lewat rute yang sama. */
function lockerGeo(s){ if(s.lk) return s.lk; const X=s.W/2, fz=s.fz;
  hidden(s,'lk',{x0:X+5.2,x1:X+8.8,z0:-fz-6.4,z1:-fz-2.8,door:{x:X+7.0,z:-fz-2.25},front:{x:X+7.0,z:-fz-1.4},
    spots:[{x:X+6.1,z:-fz-4.3},{x:X+7.9,z:-fz-4.3},{x:X+7.0,z:-fz-5.5}],want:new Set(),in:new Set(),t0:null,tAll:null,swaps:0}); return s.lk; }
function lockerVia(s,p){ const v=lunchVia(s,p).slice(0,-2), C=canteen(s), L=lockerGeo(s); v.push({x:C.lane,z:L.front.z},L.front,L.door); return v; }
function lockerPlan(s,p,want){ const L=lockerGeo(s), via=lockerVia(s,p), k=L.want.size; L.want.add(p); hidden(p,'lkI',k); const sp=L.spots[k%L.spots.length];
  p.act=[]; walkTo(p,via,'Ke ruang loker'); walkTo(p,[sp],'Masuk ruang loker');
  p.act.push({t:'do',fn:()=>{ L.in.add(p); if(L.t0==null) L.t0=s.t||0; if(L.in.size>=L.want.size) L.tAll=s.t||0; }});
  p.act.push({t:'until',pose:null,label:'Ganti seragam di loker',fn:()=>{ const t=s.t||0; return (L.tAll!=null&&t-L.tAll>=10+3*p.lkI)||t-L.t0>90+3*p.lkI; }});
  p.act.push({t:'do',fn:()=>{ swapShift(p,want); L.swaps++; }});
  walkTo(p,[L.door,L.front],'Keluar ruang loker');
  p.act.push({t:'do',fn:()=>{ L.in.delete(p); L.want.delete(p); if(!L.want.size){ L.t0=null; L.tAll=null; } }});
  walkTo(p,via.slice(0,-2).reverse(),'Kembali ke pos');
  p.act.push({t:'do',fn:()=>{ p.shifting=false; }}); }
/* ---------- shift kerja: pagi 06.00–18.00, malam 18.00–06.00 ---------- */
const shiftAt=h=>(h>=6&&h<18)?'pagi':'malam';
function swapShift(p,sh){ p.shiftNow=sh; p.name=p.names[sh]; p.shift=SHIFTS[sh].label.replace('Shift ','')+' '+SHIFTS[sh].hours; Object.assign(p.look,p.uniform[sh]); p.look.skin=p.skins[sh]; p.look.ver=(p.look.ver||0)+1; }
function shiftTick(site,dt){
  const want=shiftAt(Store.clock.hour);
  if(site.shiftNow!==want){ const first=site.shiftNow==null; site.shiftNow=want;
    if(first){ for(const p of site.people) swapShift(p,want); for(const f of site.forks){ f.shiftNow=want; } return; }
    logEvent(site,`Pergantian shift · ${SHIFTS[want].label} (${SHIFTS[want].hours}) mulai bertugas`,'#7C3AED'); }
  for(const p of site.people){ if(p.shiftNow===want||p.shifting||p.plan==='orderpick'||p.plan==='sortind'||p.plan==='sortsack'||p.plan==='kuli') continue; p.shifting=true;
    if(p.lunchSeat!=null&&site.kind==='site'){ lockerPlan(site,p,want); continue; }   /* v61 */
    const gi=site.people.filter(q=>q.plan==='patrol').indexOf(p), spot={x:site.gate.x+0.2*gi,z:site.gate.z-gi*1.4};
    let via=[]; if(p.plan==='patrol'){ const R=p.route, from=p.rd>0?p.ri-1:p.ri, C=[]; for(let i=Math.min(from,R.length-1);i>=0;i--) C.push(R[i]);
      let prev={x:p.pos.x,z:p.pos.z}; for(let k=0;k<C.length;k++){ via.push(laneTarget(prev,C[k],C[k+1]||spot)); prev=C[k]; } }
    p.act=[...(p.plan==='patrol'?[{t:'walk',pts:[...via,spot]},{t:'face',h:-Math.PI/2}]:[]),{t:'idle',d:3.2,pose:'chat',label:'Serah terima shift'},
      {t:'do',fn:()=>{ swapShift(p,want); p.shifting=false; if(p.plan==='patrol'){ p.ri=0; p.rd=1; } }},{t:'idle',d:1.2,label:`Mulai ${SHIFTS[want].label.toLowerCase()}`}]; }
  for(const f of site.forks){ if(f.shiftNow===want) continue; f.shiftWait=(f.shiftWait||0)+dt;
    if(f.task.startsWith('Siaga')||f.charging||f.shiftWait>120){ f.shiftNow=want; f.shiftWait=0; } }
}
/* ---------- site tick ---------- */
/* ---------- KPI khas per gudang (v31): diukur dari simulasi, bukan rumus kosmetik ----------
   Hanya membaca keadaan simulasi dan tidak memakai RAND, jadi sidik jari simulasi tidak berubah.
   Riwayat jam sebelum aplikasi dibuka adalah perkiraan ber-seed (ditandai seed:true), jam setelahnya terukur. */
const KPI_COLD={set:-19,tau:150,door:0.0036,lo:-20,hi:-17};   /* tiap pintu dock terbuka menaikkan suhu setimbang ±0,54 °C */
const kpiAct=h=>h<5?0.35:h<7?0.6:h<17?1:h<21?0.8:0.5;   /* profil kesibukan gudang per jam untuk riwayat perkiraan */
function initMetrics(site){
  const r=rng((SEED^strHash(site.id))>>>0), m={h:-1,hours:null}; hidden(site,'metrics',m); if(site.t==null) hidden(site,'t',0);
  const p=site.profile;
  if(p==='cold'){ m.temp=-18.4; m.open=0; m.hours=Array.from({length:24},(_,h)=>({s:-19+1.3*kpiAct(h)+(r()-0.5)*0.3,w:1,seed:true})); }
  else if(p==='dc'){ m.recent=[]; m.hours=Array.from({length:24},(_,h)=>({s:Math.round(2800*kpiAct(h)*(0.9+r()*0.2)),w:3600,seed:true})); }
  else if(p==='crossdock'){ m.transit=[]; }
  else if(p==='robotic'){ const x0=site.xs0-0.5, x1=site.xs1+0.5, z0=site.fz-3.5, z1=site.fz+8;
    m.heat={x0,z0,cols:Math.ceil(x1-x0),rows:Math.ceil(z1-z0),acc:0}; m.heat.g=new Float32Array(m.heat.cols*m.heat.rows); m.util=null; }
  m.dwell=[]; if(m.hours) hidden(m,'seedH',m.hours.map(b=>({...b})));
  return m; }
/* jam yang hanya berisi data pemanasan startup (LUNCH_HOLD aktif) dikembalikan ke perkiraan riwayat saat jam berganti,
   supaya pemanasan di jam bawaan tidak tampil sebagai jam "terukur" yang palsu */
function kpiUnwarm(hours,h,seed){ if(!hours||!seed||h<0) return; const b=hours[h]; if(b&&!b.seed&&!b.pw) hours[h]=Array.isArray(seed[h].occ)?{...seed[h],occ:[...seed[h].occ]}:{...seed[h]}; }
function metricsTick(site,dt){
  const m=site.metrics||initMetrics(site); site.t+=dt;
  const H=Math.floor(Store.clock.hour)%24; if(H!==m.h){ kpiUnwarm(m.hours,m.h,m.seedH); m.h=H; if(m.hours) m.hours[H]={s:0,w:0,seed:false}; }
  const b=m.hours&&m.hours[H]; if(b&&!LUNCH_HOLD) b.pw=1;
  if(site.profile==='cold'){ const open=site.bays.filter(x=>x.doorState==='open').length; m.open=open;
    m.temp+=(-(m.temp-KPI_COLD.set)/KPI_COLD.tau+KPI_COLD.door*open)*dt; b.s+=m.temp*dt; b.w+=dt; }
  else if(site.profile==='dc'){ b.w+=dt; while(m.recent.length&&site.t-m.recent[0].t>600) m.recent.shift(); }
  else if(site.profile==='robotic'){ const g=m.heat; g.acc+=dt;
    if(g.acc>=0.5){ g.acc-=0.5; const k=0.9995; for(let i=0;i<g.g.length;i++) g.g[i]*=k;
      let w=0; const AG=site.forks.filter(f=>!f.role); for(const f of AG){ if(forkWorking(f)) w++; const cx=Math.floor(f.pos.x-g.x0), cz=Math.floor(f.pos.z-g.z0);
        for(let dz=-1;dz<=1;dz++) for(let dx=-1;dx<=1;dx++){ const X=cx+dx, Z=cz+dz; if(X>=0&&Z>=0&&X<g.cols&&Z<g.rows) g.g[Z*g.cols+X]+=(dx?0.5:1)*(dz?0.5:1); } }   /* kernel 3×3 supaya jejak terbaca sebagai area, bukan titik */
      const u=w/Math.max(1,AG.length); m.util=m.util==null?u:m.util+(u-m.util)*(1-Math.exp(-0.5/120)); } }
  dockTick(site,m,dt);
}
function kpiOnUnload(site,pid){ const P=pid&&Store.get('pallets',pid); if(P) P.inT=site.t||0; }
function kpiOnLoad(site,pid){ const m=site.metrics; if(!m) return; const P=pid&&Store.get('pallets',pid); if(!P) return;
  if(site.profile==='crossdock'&&P.inT!=null){ m.transit.push({id:P.id,min:(site.t-P.inT)/60}); if(m.transit.length>16) m.transit.shift(); }
  if(site.profile==='dc'){ m.recent.push({t:site.t,q:P.qty}); if(m.hours&&m.hours[m.h]) m.hours[m.h].s+=P.qty; } }
function kpiOnDock(site,t){ hidden(t,'dockT',site.t||0); const dk=site.metrics&&site.metrics.dk;
  if(dk&&t.gateT!=null&&t.bay){ dk.waits.push({id:t.id,mode:t.mode,bay:t.bay.i,min:Math.max(0,site.t-t.gateT)/60}); if(dk.waits.length>16) dk.waits.shift(); }
  if(t.gateT!=null) t.gateT=null; }
function kpiOnPull(site,t){ const m=site.metrics; if(!m||t.dockT==null) return; const min=(site.t-t.dockT)/60; m.dwell.push({id:t.id,mode:t.mode,n:t.done,min,bay:t.bay?t.bay.i:null}); if(m.dwell.length>12) m.dwell.shift();
  if(m.dk&&t.bay&&m.dk.bay[t.bay.i]){ m.dk.bay[t.bay.i].n++; m.dk.bay[t.bay.i].sum+=min; } t.dockT=null; }
/* ---------- v43: analitik dock ----------
   Hanya membaca keadaan simulasi, tanpa RAND, jadi sidik jari simulasi tidak berubah.
   Bay dihitung terpakai saat truknya mundur masuk, menempel di dock, atau menarik keluar (jalur dock tertutup bagi truk lain).
   Per jam jam dinding (24 bucket, riwayat sebelum aplikasi dibuka = perkiraan ber-seed) + 60 irisan 1 menit waktu simulasi untuk okupansi 60 menit terakhir.
   Waktu tunggu = dari truk berhenti di palang gerbang sampai menempel di dock (termasuk antre di area tunggu dan manuver mundur). */
const DOCK_BUSY=new Set(['reverse','docked','pull']);
function initDockStats(site,m){ const r=rng((SEED^strHash(site.id+'#dock'))>>>0), n=site.bays.length;
  const dk={h:-1,n,hours:Array.from({length:24},(_,h)=>({w:3600,occ:Array.from({length:n},()=>3600*Math.max(0.03,Math.min(0.92,kpiAct(h)*(0.48+r()*0.38)))),seed:true})),
    mins:Array.from({length:60},()=>({k:-1,w:0,occ:new Array(n).fill(0)})), waits:[], bay:Array.from({length:n},()=>({n:0,sum:0}))};
  dk.seedH=dk.hours.map(b=>({...b,occ:[...b.occ]})); m.dk=dk; return dk; }
function dockTick(site,m,dt){ const dk=m.dk||initDockStats(site,m), n=dk.n;
  if(dk.h!==m.h){ kpiUnwarm(dk.hours,dk.h,dk.seedH); dk.h=m.h; dk.hours[m.h]={w:0,occ:new Array(n).fill(0),seed:false}; }
  const k=Math.floor(site.t/60), sl=dk.mins[k%60]; if(sl.k!==k){ sl.k=k; sl.w=0; sl.occ.fill(0); }
  const hb=dk.hours[dk.h]; hb.w+=dt; sl.w+=dt; if(!LUNCH_HOLD) hb.pw=1;
  for(let i=0;i<n;i++){ const b=site.bays[i], t=b.truck; if(t&&t.bay===b&&DOCK_BUSY.has(t.state)){ hb.occ[i]+=dt; sl.occ[i]+=dt; } }
  for(const t of site.trucks){ if(t.state==='gate'){ if(t.gateT==null) hidden(t,'gateT',site.t); } else if(t.gateT!=null&&(t.state==='away'||t.state==='transfer'||t.state==='depart')) t.gateT=null; } }
const dockHourPct=(b,i)=>b&&b.w>0?Math.min(100,b.occ[i]/b.w*100):null;
const quant=(a,p)=>{ if(!a.length) return null; const s=[...a].sort((x,y)=>x-y), k=(s.length-1)*p, lo=Math.floor(k); return s[lo]+(s[Math.min(s.length-1,lo+1)]-s[lo])*(k-lo); };
/* ringkasan publik (ikut SCHEMA.sites → dockStats) */
function dockSummary(site){ const dk=site.metrics&&site.metrics.dk; if(!dk) return null; const r1=v=>v==null?null:Math.round(v*10)/10;
  const now=Math.floor(site.t/60); let W=0; const occ=new Array(dk.n).fill(0);
  for(const sl of dk.mins) if(sl.k>=0&&sl.k>now-60){ W+=sl.w; for(let i=0;i<dk.n;i++) occ[i]+=sl.occ[i]; }
  const per=occ.map(v=>W>0?Math.round(Math.min(1,v/W)*100):null), ws=dk.waits.map(x=>x.min);
  let bi=-1; per.forEach((v,i)=>{ if(v!=null&&(bi<0||v>per[bi])) bi=i; });
  return {windowMin:Math.round(W/60),occupancyPct:W>0?Math.round(Math.min(1,occ.reduce((a,v)=>a+v,0)/(W*dk.n))*100):null,
    medianWaitMin:r1(median(ws)),p90WaitMin:r1(quant(ws,0.9)),waitSamples:ws.length,busiestDockId:bi>=0&&per[bi]>0?site.bays[bi].id:null,
    bays:site.bays.map((b,i)=>({dockId:b.id,label:b.label,occupancyPct:per[i],trucksToday:b.today,avgDwellMin:dk.bay[i].n?r1(dk.bay[i].sum/dk.bay[i].n):null}))}; }
const kpiHourVal=(site,b)=>!b?null:site.profile==='dc'?(b.w>=(Store.clock.mode==='cycle'?8:30)?b.s/b.w*3600:null):(b.w>0?b.s/b.w:null);
const median=a=>{ if(!a.length) return null; const s=[...a].sort((x,y)=>x-y), k=s.length>>1; return s.length%2?s[k]:(s[k-1]+s[k])/2; };
/* ringkasan publik (ikut SCHEMA.sites → kpi) */
function kpiSummary(site){ const m=site.metrics; if(!m) return null; const r1=v=>v==null?null:Math.round(v*10)/10;
  switch(site.profile){
    case 'cold': return {roomTempC:r1(m.temp),doorsOpen:m.open,targetMaxC:KPI_COLD.hi};
    case 'crossdock': return {medianTransitMin:r1(median(m.transit.map(x=>x.min))),samples:m.transit.length};
    case 'dc': { const q=m.recent.reduce((a,x)=>a+x.q,0), span=Math.min(600,Math.max(60,site.t)); return {packagesPerHour:Math.round(q/span*3600),windowMin:Math.round(span/60)}; }
    case 'robotic': return {agvUtilPct:m.util==null?null:Math.round(m.util*100)};
    default: return {avgDockDwellMin:r1(m.dwell.length?m.dwell.reduce((a,x)=>a+x.min,0)/m.dwell.length:null),samples:m.dwell.length}; } }
function simSite(site,dt){
  if(site.bias){ site.bias.t-=dt; if(site.bias.t<=0) site.bias=null; }
  refreshCircles(site.trucks); refreshTruckWorld(site); refreshCircles(site.forks); refreshCircles(site.people);
  gateTick(site,dt);
  for(const t of site.trucks) if(t.state!=='parked') truckStep(site,t,dt);
  flushMoves(site);
  for(const f of site.forks) forkStep(site,f,dt);
  gtpTick(site); sortTick(site,dt); kuliTick(site,dt);
  shiftTick(site,dt); lunchTick(site);
  for(const p of site.people) personStep(site,p,dt);
  if(site.rk) site.rk.dmT=site.rk.dm.palletId?(site.rk.dmT||0)+dt:0;
  for(const b of site.bays){ const t=b.truck; b.doorState=t&&t.state==='docked'?'open':'closed'; }
  metricsTick(site,dt);
}

/* ---------- lalu lintas kota (data) ---------- */

const siteAt=(gx,gz)=>SITE_CONFIG.findIndex(s=>s.gx===gx&&s.gz===gz);
const CAR_H=[-114,-38,190], CAR_V=[-250,250];
const LANES=[];
/* v57: jalur ramp simpang susun (koordinat dunia). RAMPS[0] = pintu keluar, RAMPS[1] = pintu masuk. HWL = indeks lajur mobil tol arah timur. */
const RAMPS=[]; let HWL=-1, HWW=-1; const TOLL_LAST_X=Math.max(...CAR_V);
/* v65: data per ramp: dir = arah tol yang dilayani (+1 timur/arah Jakarta, −1 barat/arah Bogor), lane = lajur tol, exit = ramp keluar,
   el = titik ketinggian [[s,y],...] (dihaluskan smoothstep antar-titik), band = pita z ruas bersama dengan tol (untuk sapuan). */
const RAMP_SIDE=k=>k<2?1:-1;
function initRamps(){ RAMPS.length=0; HWL=LANES.findIndex(L=>L.hw&&L.dir>0); HWW=LANES.findIndex(L=>L.hw&&L.dir<0);
  const {x,zA,R,zB,zN,xD,xS,xM}=RAMP, xo=x-2.2, xi=x+2.2, zc=zA-R, zL=ZHW-2.2;
  const arc=(f)=>{ const o=[]; for(let i=1;i<=20;i++) o.push(f(i/20*Math.PI/2)); return o; };
  /* keluar: lajur mobil → menyeberang lajur kiri → lajur perlambatan → belok kiri (R 24 m) → jalan lokal ke utara */
  const out=[{x:xD,z:zL},...laneShift(xD,zL,xo-R-4,zA,22),{x:xo-R,z:zA},...arc(a=>({x:xo-R+Math.sin(a)*R,z:zc+Math.cos(a)*R})),{x:xo,z:zN}];
  /* masuk: jalan lokal ke selatan → belok kiri → lajur percepatan → menyeberang lajur kiri → lajur mobil */
  const inn=[{x:xi,z:zN},{x:xi,z:zc},...arc(a=>({x:xi+R-Math.cos(a)*R,z:zc+Math.sin(a)*R})),{x:xS,z:zA},...laneShift(xS,zA,xM,zL,18)];
  for(const [k,pts] of [[0,out],[1,inn]]){ const P=finalize(pts), r={k,P,len:P.len,dir:1,lane:HWL,exit:k===0,el:null,band:[ZHW-13,ZHW-0.4]};
    /* gardu di ruas lurus jalan lokal (zB): s dihitung dari ujung ruas lurus */
    r.booth=k===0?P.len-(zB-zN):(zB-zN); if(k===1) r.sM=P.L[pts.findIndex(q=>q.x===xS&&q.z===zA)]; RAMPS.push(r); }
  /* v65: arah Bogor. k2 keluar: lajur mobil arah barat → lajur perlambatan (selatan) → naik → belok kanan di atas tol → turun ke jalan lokal x xN2 (utara).
     k3 masuk: jalan lokal x xN3 ke selatan → naik → belok kanan di atas tol → turun di lajur percepatan zI → bergabung ke lajur mobil arah barat. */
  { const W=RAMPW, zW=ZHW+2.2, H=W.H, c2z=W.zO-W.R, c3z=W.zI-W.R, zL2=c2z-W.climb, zL3=c3z-W.climb;
    const m=(pts,q)=>pts.findIndex(o=>o===q);
    const a2={x:W.xG,z:W.zO}, b2={x:W.xU,z:W.zO}, e2={x:W.xN2,z:c2z}, l2={x:W.xN2,z:zL2}, g2={x:W.xN2,z:W.zB};
    const k2=[{x:W.xD,z:zW},...laneShift(W.xD,zW,W.xD-24,W.zO,22),a2,b2,...arc(a=>({x:W.xU-Math.sin(a)*W.R,z:c2z+Math.cos(a)*W.R})).slice(0,-1),e2,l2,g2,{x:W.xN2,z:W.zN}];
    const g3={x:W.xN3,z:W.zB}, l3={x:W.xN3,z:zL3}, b3={x:W.xN3,z:c3z}, e3={x:W.xN3-W.R,z:W.zI}, a3={x:W.xU,z:W.zI}, m3={x:W.xM0,z:W.zI};
    const k3=[{x:W.xN3,z:W.zN},g3,l3,b3,...arc(a=>({x:W.xN3-W.R+Math.cos(a)*W.R,z:c3z+Math.sin(a)*W.R})).slice(0,-1),e3,a3,m3,...laneShift(W.xM0,W.zI,W.xM1,zW,18)];
    for(const [k,pts,el,booth] of [[2,k2,[[a2,0],[b2,H],[e2,H],[l2,0]],g2],[3,k3,[[l3,0],[b3,H],[e3,H],[a3,0]],g3]]){
      const P=finalize(pts), r={k,P,len:P.len,dir:-1,lane:HWW,exit:k===2,band:[ZHW+0.4,ZHW+16]};
      r.el=el.map(([q,y])=>[P.L[m(pts,q)],y]); r.booth=P.L[m(pts,booth)];
      if(k===3) r.sM=P.L[m(pts,m3)]; RAMPS.push(r); } }
  /* 4 mobil warga Citeureup: mulai dari jalan lokal (menunggu masuk tol), setelah itu ikut lajur tol arah timur seperti mobil lain */
  const Rr=rng(5757); for(let i=0;i<4;i++) Store.add('cars',{kind:'car',rank:Rr(),id:'CAR-CT-'+i,lane:-1,home:HWL,p:0,v:0,vmax:7+Rr()*3,wait:3+i*11+Rr()*6,x:xi,z:zN,heading:Math.PI,presence:0,active:false,
    color:pick([0xF3F5FB,0x9AA4C2,0x1B2340,0xE0573B,0x2E5BFF],Rr)});
  /* v65: 3 mobil warga yang masuk tol arah Bogor dari jalan lokal baru (rw = siklus ramp arah barat) */
  const Rw=rng(6565); for(let i=0;i<3;i++) Store.add('cars',{kind:'car',rank:Rw(),id:'CAR-CW-'+i,lane:-1,home:HWW,rw:true,p:0,v:0,vmax:7+Rw()*3,wait:5+i*13+Rw()*6,x:RAMPW.xN3,z:RAMPW.zN,heading:0,presence:0,active:false,
    color:pick([0xF3F5FB,0x9AA4C2,0x1B2340,0xE0573B,0x2E5BFF],Rw)}); }
/* ketinggian ramp di s (smoothstep antar-titik) + kemiringan dy/ds */
function rampY(r,s){ const E=r.el; if(!E) return [0,0]; if(s<=E[0][0]) return [E[0][1],0]; for(let i=1;i<E.length;i++){ const [s0,y0]=E[i-1], [s1,y1]=E[i]; if(s<=s1){ if(s1-s0<1e-6||y0===y1) return [y1,0];
      const u=(s-s0)/(s1-s0), k=u*u*(3-2*u), dk=6*u*(1-u)/(s1-s0); return [y0+(y1-y0)*k,(y1-y0)*dk]; } } return [E[E.length-1][1],0]; }
const rampCars=k=>Store.all('cars').filter(c=>c.ramp&&c.ramp.k===k);
const inBand=(r,z)=>z>r.band[0]&&z<r.band[1];
/* v57: aturan siapa mengalah di ruas bersama: kendaraan hanya memperhatikan lawan yang pusatnya ada di depannya (searah r.dir),
   jadi mobil ramp & mobil/truk di lajur tol tidak bisa saling menunggu. Ambang 0,5 m sama di kedua arah. v65: berlaku untuk dua arah. */
function rampSweep(r,c,HWT,D){ const obs=[], d0=r.dir, ahead=q=>{ const d=(q.x-c.x)*d0; return d>=0.5&&d<D+6; };
  for(const t of HWT) for(const q of t.cwW) if(ahead(q)&&inBand(r,q.z)) obs.push(q);
  for(const o of Store.tables.cars.values()){ if(o===c||!o.active||o.wait>0||o.lane!==r.lane||!ahead(o)||!inBand(r,o.z)) continue; for(const q of carCircW(o)) obs.push(q); }
  if(!obs.length) return Infinity; const ci=r.P.ci;
  for(let d=0.5;d<=D;d+=0.5){ const p=samplePath(r.P,c.ramp.s+d), h=Math.atan2(p.tx,p.tz), sx=Math.sin(h), sz=Math.cos(h);
    for(const o of [-1.3,0,1.3]){ const cx=p.x+sx*o, cz=p.z+sz*o; for(const q of obs) if(Math.hypot(q.x-cx,q.z-cz)<q.r+1.05){ r.P.ci=ci; return d-1.6; } } }
  r.P.ci=ci; return Infinity; }
/* boleh mulai menyimpang ke pintu keluar: lajur kiri (truk) kosong di sekitar, dan antrean ramp tidak sampai ke mulut.
   truk di belakang dihitung dengan kecepatannya (truk tol 14 m/s jauh lebih cepat dari mobil yang sedang pindah lajur ±5 dtk). sd = +1 sisi utara, −1 sisi selatan. */
function rampDivertOk(c,HWT,k=0){ const r=RAMPS[k], d0=r.dir, xD=k===0?RAMP.xD:RAMPW.xD;
  for(const t of HWT) for(const q of t.cwW){ const dz=(q.z-ZHW)*-d0, b=(c.x-q.x)*d0; if(dz>3.4&&dz<8.8&&b<10+t.v*3.2&&b>-30) return false; }
  return !rampCars(k).some(o=>o.ramp.s<(c.x-xD)*d0+9); }
/* boleh bergabung dari lajur percepatan: lajur kiri & lajur mobil punya celah */
function rampMergeOk(c,HWT,k=1){ const d0=RAMPS[k].dir, lane=RAMPS[k].lane;
  for(const t of HWT) for(const q of t.cwW){ const dz=(q.z-ZHW)*-d0, b=(c.x-q.x)*d0; if(dz>0.4&&dz<8.8&&b<12+t.v*4&&b>-34) return false; }
  for(const o of Store.tables.cars.values()){ if(o.lane!==lane||!o.active||o.wait>0) continue; const b=(c.x-o.x)*d0; if(b<8+o.v*2&&b>-26) return false; }
  return true; }
/* v57: mobil di lajur tol memperhatikan mobil ramp (searah) yang ada di depannya dan masih di pita lajurnya (sedang menyimpang/bergabung) */
function rampBlock(L,c){ let b=Infinity;
  for(const o of Store.tables.cars.values()){ if(!o.ramp||!o.active||o.wait>0||RAMP_SIDE(o.ramp.k)!==L.dir||(o.x-c.x)*L.dir<-0.5) continue;
    const bw=o.ramp.k===1||o.ramp.k===3?3.1:1.0;   /* v68: mobil ramp masuk yang sedang menyeberang lajur truk sudah dihitung (seed 13 7 pagi: lajur HWW menyusul mobil k3 di laneShift) */
    for(const q of carCircW(o)){ if(Math.abs(q.z-L.c)>q.r+bw) continue; b=Math.min(b,(q.x-c.x)*L.dir-q.r-2.1-1.6); } }
  return b; }
function stepRamps(dt,HWT){
  for(const c of Store.tables.cars.values()){ if(c.lane!==-1||c.ramp||c.sp) continue;
    /* sudah keluar tol di ujung jalan lokal: tunggu, lalu muncul lagi di pintu masuk (jumlah mobil tetap). v65: siklus arah Bogor (rw) masuk lewat k3 */
    c.active=false; c.wait-=dt; if(c.wait>0) continue; const k=c.rw?3:1;
    if(rampCars(k).some(o=>o.ramp.s<12)){ c.wait=0.8; continue; }
    c.ramp={k,s:0,go:false}; c.wait=0; c.v=5; c.paidB=false; c.bT=0; c.xr=0; c.tt=traffic.t; }
  for(const r of RAMPS){ const rc=rampCars(r.k).sort((a,b)=>b.ramp.s-a.ramp.s), L=LANES[r.lane];
    rc.forEach((c,i)=>{ if(c.tt===traffic.t) return; c.tt=traffic.t; const R=c.ramp; let block=Infinity;
      const lead=rc[i-1]; if(lead&&lead.ramp&&lead.ramp.k===r.k) block=lead.ramp.s-R.s-6.2;
      /* gardu keluar / masuk: berhenti di garis, tap kartu ±2,2 dtk */
      if(!c.paidB){ const d=r.booth-(R.s+2.1); if(d>-0.5){ block=Math.min(block,d); if(d<0.8&&c.v<0.3){ c.bT=(c.bT||0)+dt; if(c.bT>2.2){ c.paidB=true; c.bT=0; } } } else c.paidB=true; }
      /* ujung lajur percepatan: bergabung hanya bila ada celah, kalau tidak tunggu di ujungnya */
      if(!r.exit&&!R.go){ const d=r.sM-(R.s+2.1); if(d<c.v*c.v/(2*5)+1.5){ if(rampMergeOk(c,HWT,r.k)) R.go=true; else block=Math.min(block,Math.max(0,d)); } }
      if(r.dir>0?c.z>ZHW-14:(c.z>ZHW-2&&c.z<ZHW+16&&(c.y||0)<2.2)){ const D=Math.min(32,c.v*c.v/(2*5)+9); block=Math.min(block,rampSweep(r,c,HWT,D)); }
      const vm=Math.min(c.vmax,8.5)*WX.speed, allow=Math.min(vm,Math.sqrt(2*5*Math.max(0,block-0.3)));
      if(allow<c.v) c.v=Math.max(allow,c.v-8*dt); else c.v=Math.min(allow,c.v+2.6*dt);
      R.s+=c.v*dt;
      if(R.s>=r.len){ c.y=0; c.pitch=0;
        if(r.exit){ c.ramp=null; c.lane=-1; c.rw=r.k===2; c.wait=6+RAND()*14; c.active=false; return; }
        /* selesai bergabung: kembali jadi mobil lajur tol */
        c.ramp=null; c.lane=r.lane; c.p=(r.P.p[r.P.p.length-1].x-L.a)*L.dir; c.plan=null; c.plans={}; c.paidB=true; c.xr=0; c.tw=0; c.commit=null; return; }
      const q=samplePath(r.P,R.s), [y,dy]=rampY(r,R.s); c.x=q.x; c.z=q.z; c.heading=Math.atan2(q.tx,q.tz); c.active=true; c.y=y; c.pitch=-Math.atan(dy);
      /* muncul/memudar di ujung jalan lokal; k2 meneruskan kemunculan mobil tol arah barat yang baru masuk peta (x 700) */
      c.presence=clamp(r.exit?Math.min((r.len-R.s)/60,r.k===2?(700-RAMPW.xD+R.s)/90:1):R.s/60,0,1); }); } }
function sigState(sig,ax,t){
  if(WX.flash) return 'F';
  if(sig.z===ZHW){ const u=((t+sig.off)%30+30)%30; /* jalan lingkar = jalan utama: hijau panjang + gelombang hijau */
    if(ax==='H') return u<17?'G':u<19.5?'A':'R'; return (u>=21&&u<28)?'G':(u>=28&&u<29.5)?'A':'R'; } /* hijau jalan masuk 7 dtk: antrean ke jalan lingkar tidak meluber ke persimpangan sebelumnya */
  const u=((t+sig.off)%28+28)%28;
  if(ax==='H') return u<9?'G':u<11.5?'A':'R';
  return (u>=14&&u<23)?'G':(u>=23&&u<25.5)?'A':'R'; }
const traffic={t:0};
/* posisi awal mobil tidak boleh di dalam persimpangan atau di atas zebra */
function clearOfJunctions(L,p){ for(const jc of L.juncs) if(p+2.1>jc.pIn-3.2&&p-2.1<jc.pOut+3.2) return jc.pOut+3.2+2.2; return p; }
function initTraffic(){
  const R=rng(99); initJunctions();
  for(let kx=GRID.x0;kx<=GRID.x1+1;kx++){ const x=(kx-0.5)*PX;
    for(const z of [ZHW,...Array.from({length:GRID.z1-GRID.z0+2},(_,i)=>(GRID.z0+i-0.5)*PZ)]) Store.add('signals',{kind:'signal',id:'SIG-'+x+'_'+z,x,z,off:z===ZHW?(30-((250-x)/10)%30)%30:R()*28,stateH:'G',stateV:'R'}); }
  for(const sg of Store.tables.signals.values()) for(const j of JUNC.values()) if(Math.abs(j.x-sg.x)<1&&Math.abs(j.z-sg.z)<1) j.sig=sg;
  const sigs=Store.all('signals');
  const X0=-640, X1=640, Z0=-640, Z1=640;
  for(const z of CAR_H){ LANES.push({ax:'x',st:z,c:z-2.2,dir:1,a:X0,b:X1}); LANES.push({ax:'x',st:z,c:z+2.2,dir:-1,a:X1,b:X0}); }
  for(const x of CAR_V){ LANES.push({ax:'z',st:x,c:x+2.2,dir:1,a:Z0,b:Z1}); LANES.push({ax:'z',st:x,c:x-2.2,dir:-1,a:Z1,b:Z0}); }
  /* v55: mobil di Jl. Lingkar Utara (arteri, lampu merah di tiap persimpangan) yang menyambung ke Tol Jagorawi lewat lajur gardu Gol I (z ±2,2).
     Lajur ini dipakai bersama truk, jadi mobil & truk saling melihat (hwTruckBlock / lookAheadTruck). booth = garis henti tap kartu. */
  { const ZA=(GRID.x0-0.5)*PX-ROAD/2-38, ZB=700;
    LANES.push({ax:'x',st:ZHW,c:ZHW-2.2,dir:1,a:ZA,b:ZB,hw:true,boothX:HWY.xToll-2.1});
    LANES.push({ax:'x',st:ZHW,c:ZHW+2.2,dir:-1,a:ZB,b:ZA,hw:true,boothX:HWY.xToll+2.4}); }
  LANES.forEach((L,li)=>{ L.len=Math.abs(L.b-L.a); if(L.boothX!=null) L.booth=(L.boothX-L.a)*L.dir;
    L.juncs=[...JUNC.values()].filter(j=>(L.ax==='x'?j.z===L.st:j.x===L.st)&&(!j.dir||j.dir===L.dir)).map(j=>{ const p=((L.ax==='x'?j.x:j.z)-L.a)*L.dir; return {j,pIn:p-j.h,pOut:p+j.h}; }).sort((a,b)=>a.pIn-b.pIn); L.stops=sigs.filter(s=>L.ax==='x'?s.z===L.st:s.x===L.st).map(s=>{ const j=[...JUNC.values()].find(j=>Math.abs(j.x-s.x)<1&&Math.abs(j.z-s.z)<1); return {sig:s,p:((L.ax==='x'?s.x:s.z)-L.a)*L.dir,off:j?j.h+j.pre:ROAD/2+3.4}; });
    const n=Math.round(L.len/80);
    for(let i=0;i<n;i++) Store.add('cars',{kind:'car',rank:R(),id:'CAR-'+li+'-'+i,lane:li,home:li,p:clearOfJunctions(L,(i+R()*0.5)/n*L.len),v:6,vmax:7+R()*3,wait:0,x:0,z:0,heading:0,presence:1,active:true,
      color:pick([0xF3F5FB,0x2E5BFF,0x9AA4C2,0x3B4A7A,0xE0573B,0x17A090,0x1B2340,0xF3F5FB],R)}); });
  /* v57: kendaraan roda dua (kurir & motor warga; sama dengan pilihan tampilan di bindEntities) dilarang masuk tol: mobil yang lajur asalnya tol tidak pernah motor */
  for(const c of Store.tables.cars.values()) hidden(c,'two',(strHash(c.id)%5===0||strHash(c.id+'#jenis')%100<16)&&!LANES[c.home].hw);
  initTurns(); initRamps(); initSpbu();   /* v62 */
}
function exitRoom(L,cs,i,jc){
  let stopAt=Infinity;
  for(let k=i-1;k>=0;k--){ const o=cs[k]; if(o.wait>0||o.p<=jc.pOut-2) continue; if(o.v<3){ stopAt=o.p; break; } } /* mobil depan yang melambat dianggap akan berhenti */
  const c=cs[i], ax=L.ax==='x'?'H':'V';
  for(const s of L.stops){ const sp=s.p-s.off-2.1; if(sp<=jc.pOut+1||sp+6.2>=stopAt) continue; const st=ax==='H'?s.sig.stateH:s.sig.stateV;
    /* lampu di depan dinilai saat mobil diperkirakan tiba, bukan hanya sekarang */
    const stF=sigState(s.sig,ax,traffic.t+(sp-c.p)/Math.max(c.v,4));
    if(st==='R'||st==='A'||stF==='R'||stF==='A') stopAt=sp+6.2; }
  /* lampu kuning berkedip (malam): persimpangan berikutnya yang sedang terpakai dianggap titik berhenti */
  if(WX.flash) for(const jn of L.juncs){ const sp=jn.pIn-jn.j.pre-2.1; if(sp<=jc.pOut+1||sp>jc.pOut+70||sp+6.2>=stopAt) continue; if(jn.j.occ.size||jn.j.q.length) stopAt=sp+6.2; break; }
  if(stopAt===Infinity) return true;
  /* semua mobil di depan (termasuk yang masih di dalam persimpangan) akan ikut antre di depan mobil ini; jarak antre nyata 6,5 m (6,2 + sisa rem 0,3) */
  let m=0; for(let k=i-1;k>=0;k--){ const o=cs[k]; if(o.wait<=0&&o.p<stopAt-0.5) m++; }
  return stopAt-6.5*(m+1)-2.1>jc.pOut+2.6; }
/* ---------- v38: mobil belok kiri/kanan & putar balik, lampu & penyeberang jalan ----------
   Arah hadap kuadran h: 0=+z (selatan), 1=+x (timur), 2=−z (utara), 3=−x (barat). Lalu lintas lajur kiri: belok kiri = h+1, belok kanan = h+3.
   Mobil hanya berpindah lajur di persimpangan tempat dua lajur mobil bertemu (x=±250); putar balik boleh di persimpangan grid mana pun.
   Gerakan memakai kode persimpangan yang sama dengan truk (S…, T{masuk}{keluar}, U{masuk}) sehingga sistem klaim persimpangan tetap satu. */
const laneH=L=>L.ax==='x'?(L.dir>0?1:3):(L.dir>0?0:2);
const laneOf=h=>(h&1)?{ax:'x',dir:h===1?1:-1}:{ax:'z',dir:h===0?1:-1};
const ENTER_SIDE=['N','W','S','E'], EXIT_SIDE=['S','E','N','W'];
function laneWorld(L,p){ const k=L.a+L.dir*p; return L.ax==='x'?{x:k,z:L.c}:{x:L.c,z:k}; }
function findLane(ax,st,dir){ return LANES.findIndex(L=>L.ax===ax&&L.st===st&&L.dir===dir); }
function initTurns(){ LANES.forEach((L,li)=>{ L.idx=li; const h=laneH(L);
  /* v56: di Jl. Lingkar Utara mobil boleh belok kiri/kanan di persimpangan yang punya lajur mobil utara–selatan (x ±250), tanpa putar balik (garis ganda) */
  for(const jc of L.juncs){ const HJ=String(jc.j.id)[0]==='H'; if(jc.j.ex||(HJ&&!CAR_V.includes(jc.j.x))) continue; const o={};
    const tgt=hO=>{ const t=laneOf(hO), st=t.ax==='x'?jc.j.z:jc.j.x; return findLane(t.ax,st,t.dir); };
    const l=tgt((h+1)&3), r=tgt((h+3)&3), u=HJ?-1:findLane(L.ax,L.st,-L.dir);
    if(l>=0) o.L=l; if(r>=0) o.R=r; if(u>=0) o.U=u; jc.opts=o; } }); }
/* rencana gerak di persimpangan: diundi sekali saat mobil mendekat (RAND supaya bisa diulang dengan seed) */
/* rencana disimpan per persimpangan (bukan satu slot), supaya rencana persimpangan yang sedang dilalui tidak tertimpa rencana persimpangan berikutnya */
function carPlan(c,jc){ if(!c.plans) hidden(c,'plans',{}); if(!('plan' in c)) hidden(c,'plan',null); const id=jc.j.id; let k=c.plans[id];
  if(k==null){ const o=jc.opts||{}, r=RAND(), HJ=String(id)[0]==='H'; k='S'; if(o.L!=null&&o.R!=null){ k=HJ?(r<0.16?'L':r<0.32?'R':'S'):r<0.24?'L':r<0.46?'R':r<0.52&&o.U!=null?'U':'S'; } else if(o.U!=null&&r<0.035) k='U';
    /* v57: motor tidak boleh masuk tol: di persimpangan arteri terakhir sebelum gerbang tol, motor di lajur arah timur wajib belok dan motor dari jalan kota tidak belok ke arah tol */
    if(c.two&&HJ&&jc.j.x===TOLL_LAST_X&&o.L!=null){ if(c.lane===HWL) k=r<0.5?'L':'R'; else if(o[k]===HWL) k='S'; }
    /* v62: persimpangan (250,38): mobil arah utara ±22% mampir SPBU bila masih ada pompa kosong; mobil dari SPBU selalu belok kiri kembali ke utara */
    if(id===SPBU.jid){ const Ln=LANES[c.lane]; if(Ln&&Ln.sp==='out') k='L'; else if(c.lane===SPBU.n9){ k=r<0.035&&o.U!=null?'U':'S'; if(k==='S'&&r<0.255&&SPBU.go.size+SPBU.cars.size<SPBU.pumps.length){ k='L'; SPBU.go.add(c); } } }
    c.plans[id]=k; }
  c.plan={jid:id,k}; return c.plan; }
const TURN_V={L:4.4,R:5.2,U:3.2};
function planMove(L,c,jc,k){ const h=laneH(L); if(k==='S') return {mov:'S'+L.ax+(L.dir>0?'+':'-'),hOut:h,li:L.idx,vT2:0};
  const li=jc.opts[k], hOut=k==='L'?(h+1)&3:k==='R'?(h+3)&3:(h+2)&3; return {mov:k==='U'?'U'+h:'T'+h+hOut,hOut,li,vT2:TURN_V[k]*TURN_V[k]/10}; }
/* ruang di lajur tujuan setelah persimpangan (pakai aturan "jangan menutup persimpangan" milik lajur tujuan) */
function laneRoomAfter(li,j,c){ const L2=LANES[li], jc2=L2.juncs.find(x=>x.j===j); if(!jc2) return false;
  const cs2=Store.all('cars').filter(o=>o.lane===li&&o.wait<=0&&!o.turn&&o!==c).sort((a,b)=>b.p-a.p), pS=jc2.pIn-2.2;
  if(cs2.some(o=>o.p<jc2.pOut+2.6&&o.p>jc2.pIn-1)) return false; /* ada mobil di dalam/di mulut persimpangan lajur tujuan */
  /* v56: lajur tujuan Jl. Lingkar Utara dipakai bersama truk: jangan belok masuk bila badan truk ada di mulut persimpangan sampai 14 m sesudahnya */
  if(L2.hw) for(const t of Store.tables.trucks.values()){ if(!t.solid||!t.cwW||t.state==='away') continue; for(const q of t.cwW){ if(Math.abs(q.z-L2.c)>q.r+1.0) continue; const pq=(q.x-L2.a)*L2.dir; if(pq>jc2.pIn-2-q.r&&pq<jc2.pOut+14+q.r) return false; } }
  /* belok lebih hati-hati daripada lurus: sisakan satu panjang mobil ekstra, karena belokan butuh waktu dan antrean di lajur tujuan bisa bertambah */
  const i2=cs2.filter(o=>o.p>pS).length, arr=cs2.slice(0,i2).concat([{p:pS,v:Math.max(c.v,4),wait:0}]); return exitRoom(L2,arr,i2,{pOut:jc2.pOut+6.5}); }
function startTurn(c,L,jc,mv){ const L2=LANES[mv.li], jc2=L2.juncs.find(x=>x.j===jc.j), S=laneWorld(L,c.p), X=laneWorld(L2,jc2.pOut-1.0);
  const d0=laneWorld(L,1), o0=laneWorld(L,0), dx0=d0.x-o0.x, dz0=d0.z-o0.z, d1a=laneWorld(L2,1), o1=laneWorld(L2,0), dx1=d1a.x-o1.x, dz1=d1a.z-o1.z;
  let P1,P2; if(c.plan.k==='U'){ const D=jc.pIn+jc.j.h-c.p+0.8; P1={x:S.x+dx0*D,z:S.z+dz0*D}; P2={x:X.x-dx1*D,z:X.z-dz1*D}; }
  else { const C=L.ax==='x'?{x:L2.c,z:L.c}:{x:L.c,z:L2.c}, a=Math.hypot(C.x-S.x,C.z-S.z)*0.56, b=Math.hypot(X.x-C.x,X.z-C.z)*0.56; P1={x:S.x+dx0*a,z:S.z+dz0*a}; P2={x:X.x-dx1*b,z:X.z-dz1*b}; }
  const pts=[], cum=[0]; for(let i=0;i<=24;i++){ const u=i/24, v=1-u; pts.push({x:v*v*v*S.x+3*v*v*u*P1.x+3*v*u*u*P2.x+u*u*u*X.x,z:v*v*v*S.z+3*v*v*u*P1.z+3*v*u*u*P2.z+u*u*u*X.z}); if(i) cum.push(cum[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z)); }
  if(!('turn' in c)) hidden(c,'turn',null); c.turn=({pts,cum,len:cum[24],s:0,li:mv.li,p2:jc2.pOut-1.0,vT:TURN_V[c.plan.k],j:jc.j}); }
function stepTurn(c,dt){ const T=c.turn; const vT=T.vT*Math.min(1,WX.speed+0.2); c.v=c.v>vT?Math.max(vT,c.v-6*dt):Math.min(vT,c.v+2.2*dt); T.s=Math.min(T.len,T.s+c.v*dt);
  let i=1; while(i<24&&T.cum[i]<T.s) i++; const a=T.pts[i-1], b=T.pts[i], f=(T.s-T.cum[i-1])/Math.max(1e-6,T.cum[i]-T.cum[i-1]);
  c.x=a.x+(b.x-a.x)*f; c.z=a.z+(b.z-a.z)*f; c.heading=Math.atan2(b.x-a.x,b.z-a.z); c.active=true; c.presence=1;
  if(T.s>=T.len-1e-6){ c.lane=T.li; c.p=T.p2; c.turn=null; c.plans[T.j.id]='S'; c.plan={jid:T.j.id,k:'S'}; if(LANES[T.li].hw){ c.paidB=false; c.bT=0; } } }   /* v56: masuk lajur arteri/tol = belum bayar tol */
/* lampu penyeberang: menyeberangi jalan sumbu V (jalan utara–selatan) berjalan saat lampu kendaraan H hijau, dan sebaliknya.
   start = boleh mulai menyeberang (detik awal hijau), walk = hijau (berkedip setelah jendela mulai habis) */
function pedPhase(sig,ax,t=traffic.t){ if(!sig||WX.flash) return {walk:false,start:false,flash:false,off:true};
  if(sig.z===ZHW) return {walk:false,start:false,flash:false,off:true};
  const u=((t+sig.off)%28+28)%28, [g0,g1]=ax==='H'?[0,9]:[14,23], walk=u>=g0&&u<g1; return {walk,start:walk&&u<g0+4.5,flash:walk&&u>=g0+4.5}; }
/* zebra di sisi N/S menyeberangi jalan V → mengikuti lampu H; sisi E/W menyeberangi jalan H → mengikuti lampu V */
const ZEB_AX={N:'H',S:'H',E:'V',W:'V'};
/* titik penyeberang per sisi: [tunggu di tepi trotoar, tepi seberang, sudut luar] (searah jarum jam N→E→S→W) */
function xingPts(j,side){ const x=j.x, z=j.z, a=ROAD/2+1.1, o=ROAD/2+1.6, c1=7.2, c2=7.4;
  return {N:[{x:x-a,z:z-o},{x:x+a,z:z-o},{x:x+c1,z:z-c2}],E:[{x:x+o,z:z-a},{x:x+o,z:z+a},{x:x+c2,z:z+c1}],S:[{x:x+a,z:z+o},{x:x-a,z:z+o},{x:x-c1,z:z+c2}],W:[{x:x-o,z:z+a},{x:x-o,z:z-a},{x:x-c2,z:z-c1}]}[side]; }
function zebraRect(j,side){ const o=ROAD/2+1.6, w=ROAD/2+0.9; return side==='N'?{x0:j.x-w,x1:j.x+w,z0:j.z-o-1.4,z1:j.z-o+1.4}:side==='S'?{x0:j.x-w,x1:j.x+w,z0:j.z+o-1.4,z1:j.z+o+1.4}:side==='W'?{x0:j.x-o-1.4,x1:j.x-o+1.4,z0:j.z-w,z1:j.z+w}:{x0:j.x+o-1.4,x1:j.x+o+1.4,z0:j.z-w,z1:j.z+w}; }
const zebraBusy=(j,side)=>city.people.some(q=>q.xing===j.id+side);
/* v39: 2,6 m pertama zebra harus kosong dari pejalan kaki lain (yang lewat di trotoar atau penyeberang di depannya) sebelum mulai menyeberang.
   Dulu penyeberang bisa mulai lalu tertahan beberapa detik oleh pejalan kaki yang lewat, sehingga masih di zebra saat kendaraan hijau */
function xingFree(p,a,b){ const L=Math.hypot(b.x-a.x,b.z-a.z)||1, ux=(b.x-a.x)/L, uz=(b.z-a.z)/L;
  for(const q of city.people){ if(q===p||(q.act[0]&&q.act[0].t==='until')) continue; const dx=q.pos.x-a.x, dz=q.pos.z-a.z, t=dx*ux+dz*uz; if(t<-0.6||t>2.6) continue; if(Math.abs(dx*uz-dz*ux)<1.05) return false; }
  return true; }
function movSides(m){ /* sisi zebra yang dilalui kendaraan dengan kode gerak m */
  if(m[0]==='U') return [ENTER_SIDE[+m[1]]]; /* putar balik keluar lewat zebra sisi masuknya sendiri */ let hIn, hOut;
  if(m[0]==='T'){ hIn=+m[1]; hOut=+m[2]; } else if(/\d/.test(m[2])){ hIn=hOut=+m[2]; } else { hIn=hOut=m[1]==='x'?(m[2]==='+'?1:3):(m[2]==='+'?0:2); }
  return [ENTER_SIDE[hIn],EXIT_SIDE[hOut]]; }
function pedCanStart(j,side){ const ph=pedPhase(j.sig,ZEB_AX[side]); if(!ph.start) return false;
  for(const [o,m] of j.occ) if(movSides(m).includes(side)) return false;
  const R=zebraRect(j,side); for(const c of Store.tables.cars.values()){ if(!c.active||c.wait>0) continue; if(c.x>R.x0-3&&c.x<R.x1+3&&c.z>R.z0-3&&c.z<R.z1+3) return false;
    /* mobil yang sudah melaju dekat persimpangan dan akan melewati zebra ini didahulukan (tidak sempat mengerem); mobil yang berhenti/lambat yang mengalah */
    if(c.turn||c.v<=2||!LANES[c.lane]) continue; const L=LANES[c.lane], jc=L.juncs.find(x=>x.j===j); if(!jc) continue; const d=jc.pIn-(c.p+2.1); if(d<-1||d>16) continue;
    const k=(c.plans&&c.plans[j.id])||'S'; if(movSides(planMove(L,c,jc,k).mov).includes(side)) return false; }
  return true; }
/* v55: jarak bebas mobil di lajur hw terhadap truk di depannya pada lajur yang sama (lingkaran badan truk, dunia) */
/* v62: mobil di lajur SPBU memperhatikan mobil yang sedang masuk/keluar SPBU di pita lajurnya */
function spBlock(L,c){ let b=Infinity; for(const o of SPBU.cars){ for(const q of spCirc(o.x,o.z,o.heading)){ if(Math.abs(q.z-L.c)>q.r+1.0) continue; const along=(q.x-c.x)*L.dir; if(along<=-q.r-1.2) continue; b=Math.min(b,along-q.r-2.1-1.6); } } return b; }
function hwTruckBlock(L,c,HWT){ let b=Infinity;
  for(const t of HWT){ for(const q of t.cwW){ const lat=Math.abs(q.z-L.c); if(lat>q.r+1.0) continue; const along=(q.x-c.x)*L.dir; if(along<=-q.r-1.2) continue;
      b=Math.min(b,along-q.r-2.1-2.0); } }
  return b; }
function stepTraffic(dt){
  traffic.t+=dt;
  for(const s of Store.tables.signals.values()){ s.stateH=sigState(s,'H',traffic.t); s.stateV=sigState(s,'V',traffic.t); }
  const cars=Store.all('cars');
  /* v55: truk di koridor Jl. Lingkar Utara / tol (koordinat dunia) untuk mobil di lajur hw */
  const HWT=[]; for(const t of Store.tables.trucks.values()) if(t.solid&&t.cwW&&t.state!=='away'&&t.state!=='parked'&&Math.abs(t.pos.z+t.site.oz-ZHW)<12) HWT.push(t);
  const SPT=[]; if(SPBU.li>=0) for(const t of Store.tables.trucks.values()) if(t.solid&&t.cwW&&t.state!=='away'&&t.state!=='parked'&&Math.abs(t.pos.z+t.site.oz-SPBU.zr)<14&&t.pos.x+t.site.ox>SPBU.xOut-30) SPT.push(t);   /* v62 */
  LANES.forEach((L,li)=>{
    const cs=cars.filter(c=>c.lane===li).sort((a,b)=>b.p-a.p);
    cs.forEach((c,i)=>{
      if(c.tt===traffic.t) return; c.tt=traffic.t; /* mobil yang baru pindah lajur tidak dijalankan dua kali dalam satu langkah */
      if(c.wait>0){ if(c._jheld&&c._jheld.size) jReleaseAll(c); c.wait-=dt; c.active=false; if(c.wait<=0){ const hl=c.home??li, busy=cars.some(o=>o!==c&&o.lane===hl&&o.wait<=0&&o.p<16); if(busy) c.wait=0.8; else if((c.rank??0)>WX.density) c.wait=2+RAND()*4; else { c.lane=hl; c.p=0; c.v=5; c.plan=null; if(c.plans) c.plans={}; c.paidB=false; c.bT=0; c.xr=undefined; } } return; }
      if(c.turn){ stepTurn(c,dt); return; }
      let block=Infinity, sigStop=false; const redSigs=new Set(); /* lampu yang mengharuskan mobil ini berhenti (per persimpangan, bukan global) */
      const lead=cs.slice(0,i).reverse().find(o=>o.wait<=0);
      /* badan masih di persimpangan / zebra seberang → boleh merapat lebih dekat ke mobil depan supaya persimpangan & zebra cepat bersih */
      if(lead){ const inBox=L.juncs.some(jc=>c.p+2.1>jc.pIn&&c.p-2.1<jc.pOut+2.6); block=Math.min(block,lead.p-c.p-(inBox?4.4:6.2)); }
      let tbk=Infinity;   /* v70: jarak ke truk (atau mobil ramp yang bergabung) di depan pada lajur ini */
      if(L.hw){ tbk=Math.min(hwTruckBlock(L,c,HWT),li===HWL||li===HWW?rampBlock(L,c):Infinity); block=Math.min(block,tbk);   /* v68: rampBlock dulu hanya HWL, lajur arah Bogor tidak melihat mobil k3 yang bergabung */
        /* gardu tol: berhenti di garis, tap kartu ±2,2 dtk, palang naik, lalu jalan (mobil yang muncul setelah garis dianggap sudah bayar) */
        if(L.booth!=null&&!c.paidB){ const d=L.booth-(c.p+2.1); if(d>-0.5){ block=Math.min(block,d); if(d<0.8&&c.v<0.3){ c.bT=(c.bT||0)+dt; if(c.bT>2.2){ c.paidB=true; c.bT=0; } } } else c.paidB=true; } }
      if(L.sp){ tbk=hwTruckBlock(L,c,SPT); block=Math.min(block,tbk,spBlock(L,c)); if(L.sp==='in') block=Math.min(block,L.len-c.p+1.6); }   /* v62: lajur SPBU dipakai bersama truk Segar Mart */
      for(const s of L.stops){ const line=s.p-s.off, d=line-(c.p+2.1); if(d<-0.5||d>45){ if(c.commit===s&&d<-0.5) c.commit=null; continue; } const st=L.ax==='x'?s.sig.stateH:s.sig.stateV;
        /* sudah terlanjur lewat batas aman saat kuning/merah → lanjutkan sampai lewat, jangan mengerem mendadak di atas zebra */
        if(st==='G'||st==='F'){ if(c.commit===s) c.commit=null; continue; }
        if(c.commit===s){ if(c.v<0.5&&d>-0.2) c.commit=null; else continue; }   /* v55: sudah berhenti sebelum garis = ternyata sempat berhenti, ikuti lampu lagi */
        /* kuning: berhenti bila masih nyaman (6 m/s²); merah: berhenti bila masih sempat rem keras (8 m/s²); selain itu terus */
        const need=c.v*c.v/(2*(st==='A'?6:8))+0.3;
        if(d>need||c.v<2){ block=Math.min(block,d); sigStop=true; redSigs.add(s.sig); } else hidden(c,'commit',s); }
      for(const jc of L.juncs){
        if(c.p-2.2>jc.pOut){ if(jc.j.occ.has(c)) jRelease(jc.j,c); if(c.plans) delete c.plans[jc.j.id]; continue; }
        const red=!!(jc.j.sig&&redSigs.has(jc.j.sig));
        const pl=carPlan(c,jc), mv=planMove(L,c,jc,pl.k);
        if(jc.j.ex&&c.p+2.1<jc.pIn&&block<jc.pIn-(c.p+2.1)-0.5){ if(jc.j.occ.has(c)) jRelease(jc.j,c); jDequeue(c); break; }   /* v55: terhalang sebelum node eksklusif (gardu, truk di depan) = jangan pegang klaim */
        /* v70: truk di depan mobil sebelum persimpangan = mobil belum boleh antre/klaim. Dulu mobil yang antre lebih dulu tetapi berada di belakang truk
           (truk bergabung ke lajur mobil setelah gardu/jalan penghubung) memblok antrean persimpangan H3 saat kuning berkedip (seed `30 12 malam` v70 awal) */
        if(c.p+2.1<jc.pIn&&tbk<jc.pIn-(c.p+2.1)-0.5){ if(jc.j.occ.has(c)) jRelease(jc.j,c); jDequeue(c); break; }
        if(jc.j.occ.has(c)){ if(red&&c.p+2.1<jc.pIn) jRelease(jc.j,c);
          else { if(pl.k!=='S'){ if(c.p>=jc.pIn-2.2){ startTurn(c,L,jc,mv); stepTurn(c,dt); return; } block=Math.min(block,(jc.pIn-2.2-c.p)+mv.vT2); } continue; } }
        const d=jc.pIn-jc.j.pre-(c.p+2.1)-0.2; if(pl.k!=='S') block=Math.min(block,(jc.pIn-2.2-c.p)+mv.vT2); if(d>c.v*c.v/(2*5)+7) break;
        if(red&&d>=-0.1){ jDequeue(c); break; }
        /* v39: hanya mobil terdepan yang boleh mengklaim persimpangan. Sebelumnya mobil di belakang bisa merebut klaim saat mobil depannya keluar antrean (mengalah ke penyeberang), lalu keduanya saling kunci */
        if(lead&&lead.p-2.2<=jc.pOut&&!jc.j.occ.has(lead)){ jDequeue(c); block=Math.min(block,d); break; }
        /* penyeberang di zebra yang akan dilalui: berhenti di garis (mobil yang sudah tidak sempat berhenti tetap lewat) */
        if(String(jc.j.id)[0]!=='H'&&!jc.j.ex&&movSides(mv.mov).some(sd=>zebraBusy(jc.j,sd))&&(d>c.v*c.v/16||c.v<2)){ jDequeue(c); block=Math.min(block,d); break; }
        /* "jangan menutup persimpangan": masuk hanya bila antrean di seberang menyisakan ruang sampai bemper belakang lewat zebra */
        let exitOk=pl.k==='S'?exitRoom(L,cs,i,jc):laneRoomAfter(mv.li,jc.j,c); if(!exitOk&&pl.k==='S'&&c.v>4&&d<c.v*c.v/16) exitOk=true; /* sudah tidak sempat berhenti sebelum garis: ikut masuk, jangan berhenti di zebra */
        /* v55: menunggu ruang di seberang = keluar dari antrean, supaya tidak menahan arah lain yang sedang hijau (dulu mobil dari utara di x=250 menahan mobil Jl. Lingkar Utara satu fase penuh) */
        /* v56: menunggu belok > 5 dtk karena jalan tujuan penuh → batal belok, lurus saja (dulu menahan seluruh lajur Jl. Lingkar Utara, termasuk truk, > 2 mnt) */
        if(!exitOk&&pl.k!=='S'&&c.v<0.5&&d<1.5&&!L.sp){ c.tw=(c.tw||0)+dt; if(c.tw>5){ c.plans[jc.j.id]=c.two&&li===HWL&&String(jc.j.id)[0]==='H'?(pl.k==='L'?'R':'L'):'S'; c.tw=0; if(jc.j.id===SPBU.jid) SPBU.go.delete(c); } } else if(exitOk) c.tw=0;
        if(!exitOk&&!jc.j.occ.has(c)){ jDequeue(c); block=Math.min(block,d); }
        else if(!jRequest(jc.j,c,mv.mov,exitOk)){ block=Math.min(block,d); }
        break;
      }
      const allow=Math.min(c.vmax*WX.speed,Math.sqrt(2*5*Math.max(0,block-0.3)));
      if(allow<c.v) c.v=Math.max(allow,c.v-8*dt); else c.v=Math.min(allow,c.v+2.6*dt);
      c.p+=c.v*dt;
      if(L.sp==='in'&&c.p>=L.len-0.3){ if(spEnter(c)){ c.x=L.a+L.dir*c.p; c.z=L.c; return; } c.p=L.len-0.3; c.v=0; }   /* v62: ujung lajur = mulut jalan masuk SPBU */
      if(c.p>=L.len){ c.wait=2+RAND()*6; c.active=false; return; }
      const coord=L.a+L.dir*c.p; c.x=L.ax==='x'?coord:L.c; c.z=L.ax==='x'?L.c:coord;
      c.heading=L.ax==='x'?(L.dir>0?Math.PI/2:-Math.PI/2):(L.dir>0?0:Math.PI);
      c.active=true; c.presence=L.sp?1:clamp(Math.min(c.p,L.len-c.p)/90,0,1);
      /* v57: ±35% mobil tol arah timur keluar di Simpang Susun Citeureup (diundi sekali sebelum pintu keluar); batal bila lajur kiri tidak kosong */
      if(li===HWL&&RAMPS.length){ if(c.xr===undefined&&c.x>RAMP.xD-50&&c.x<RAMP.xD-10) c.xr=RAND()<0.35?1:0;
        if(c.xr===1&&c.x>=RAMP.xD){ c.xr=0; if(rampDivertOk(c,HWT,0)){ if(c._jheld&&c._jheld.size) jReleaseAll(c); c.lane=-1; c.ramp={k:0,s:c.x-RAMP.xD}; c.paidB=false; c.bT=0; } } }
      /* v65: ±30% mobil tol arah barat (dari Jakarta) keluar di Citeureup arah Bogor, lewat jembatan layang ke jalan lokal utara */
      if(li===HWW&&RAMPS.length>2){ if(c.xr===undefined&&c.x<RAMPW.xD+50&&c.x>RAMPW.xD+10) c.xr=RAND()<0.3?1:0;
        if(c.xr===1&&c.x<=RAMPW.xD){ c.xr=0; if(rampDivertOk(c,HWT,2)){ if(c._jheld&&c._jheld.size) jReleaseAll(c); c.lane=-1; c.ramp={k:2,s:RAMPW.xD-c.x}; c.paidB=false; c.bT=0; } } }
    });
  });
  stepRamps(dt,HWT); stepSpbu(dt,cars);   /* v62 */
}
const city={people:[],bays:[],holds:[]};
/* v42.1: tangga Stasiun Cibinong (KRL layang, lihat buildRailView: tangga x 62..82 di kedua ujung, kolom 2,6 m di ujung atas) turun ke trotoar.
   Rute warga yang lewat di bawahnya memutar ±2,3 m ke dalam blok supaya tidak menembus kaki tangga dan kolom. Koordinat dunia. */
const STATION_STAIRS=[{xa:59.2,xb:82.8,z:-31.9},{xa:-82.8,xb:-59.2,z:-44.1}];
function stairDetour(pts,cz){ const out=[];
  for(let i=0;i<pts.length;i++){ const a=pts[i], b=pts[(i+1)%pts.length]; out.push(a); if(Math.abs(a.z-b.z)>1e-6) continue;
    const dir=Math.sign(b.x-a.x), zin=a.z+Math.sign(cz-a.z)*2.3;
    for(const S of STATION_STAIRS){ if(Math.abs(S.z-a.z)>2) continue; const lo=S.xa-1.6, hi=S.xb+1.6;
      if(Math.max(a.x,b.x)<lo||Math.min(a.x,b.x)>hi) continue;
      const en=dir<0?Math.min(a.x,hi):Math.max(a.x,lo), ex=dir<0?Math.max(b.x,lo):Math.min(b.x,hi);
      if(Math.abs(en-a.x)>0.3) out.push({x:en,z:a.z}); out.push({x:en+dir*1.2,z:zin},{x:ex-dir*1.2,z:zin}); if(Math.abs(ex-b.x)>0.3) out.push({x:ex,z:a.z}); } }
  return out; }
function initCityWalkers(){
  const R=rng(777);
  /* v38: dua penyeberang di tiap persimpangan yang dilewati lajur mobil (x = ±250) */
  for(const j of JUNC.values()){ if(String(j.id)[0]==='H'||!LANES.some(L=>L.ax==='z'&&L.st===j.x)||!LANES.some(L=>L.ax==='x'&&L.st===j.z&&!L.sp)) continue;
    for(let k=0;k<2;k++){ const ri=(k*2+(strHash(j.id)%2))%4, st=xingPts(j,['N','E','S','W'][ri])[0];
      const p=personRecord(null,R,'Pejalan kaki',{plan:'cross',route:null,ri,y:0.08,start:{x:st.x,z:st.z,h:0},look:{vest:pick([0xFFFFFF,0x2E5BFF,0xE0573B,0x17A090,0xF2B53A,0x7C3AED],R),hat:pick([0x2A2622,0x3B2A20,0x1B1B1B],R),civ:true}});
      p.jid=j.id; p.vmax=1.45; hidden(p,'xing',null); city.people.push(p); } }
  const blocks=[[-1,1],[2,0],[-2,0],[0,-1],[1,-1],[-1,-1],[0,2],[1,2],[2,1]].filter(([gx,gz])=>siteAt(gx,gz)<0&&!STORE_CONFIG.some(S=>S.gx===gx&&S.gz===gz));
  for(const [gx,gz] of blocks){ const cx=gx*PX, cz=gz*PZ, hx=(PX-ROAD)/2-1.9, hzz=(PZ-ROAD)/2-1.9;
    const corners=[{x:cx-hx,z:cz-hzz},{x:cx+hx,z:cz-hzz},{x:cx+hx,z:cz+hzz},{x:cx-hx,z:cz+hzz}], route=stairDetour(corners,cz);
    for(let i=0;i<2;i++){ const ri=route.indexOf(corners[i*2]), a=route[ri], b=route[(ri+1)%route.length], t=0.2+R()*0.6, dx=b.x-a.x, dz=b.z-a.z, l=Math.hypot(dx,dz);
      city.people.push(personRecord(null,R,'Warga',{plan:'loop',route,ri,y:0.08,start:{x:a.x+dx*t+dz/l*0.45,z:a.z+dz*t-dx/l*0.45,h:Math.atan2(dx,dz)},
        look:{vest:pick([0xFFFFFF,0x2E5BFF,0x9AA4C2,0xE0573B,0x17A090,0xF2B53A],R),hat:pick([0x2A2622,0x3B2A20,0x1B1B1B],R),civ:true}})); } }
  initKampung();   /* v52 */
}
/* ---------- v52: kampung di blok (2,1): SPBU, masjid, deretan warung ----------
   Koordinat lokal blok (x ke timur, z ke selatan) relatif pusat blok. Warga di sini tidak pernah keluar blok,
   jadi tidak berpapasan dengan kendaraan. Waktu sholat perkiraan untuk Bogor (bisa bergeser beberapa menit sepanjang tahun). */
const KAMPUNG={gx:2,gz:1,cx:2*PX,cz:1*PZ,
  isl:[-31,-23.5,-16], islZ:-15, canopy:{x:-23.5,z:-15,w:25,d:13,h:5.4}, kiosk:{x:-23.5,z:0,w:26,d:6,h:4},
  hall:{x:24,z:-13,w:18,d:16,h:6.5}, serambi:{z0:-5,z1:-0.6}, gate:{x:13,z:3.5},
  warung:[-34,-24,-14,-4,6,16], wZ:24, wNames:['Warung Makan','Kopi dan Gorengan','Bakso','Sembako','Pulsa dan Token','Tambal Ban'],
  gaps:[-29,-19,-9,1,11], sholat:[['Subuh',4.58],['Dzuhur',11.92],['Ashar',15.25],['Maghrib',17.92],['Isya',19.08]]};
const kw=(x,z)=>({x:KAMPUNG.cx+x,z:KAMPUNG.cz+z});
function sholatNow(h){ h=h??Store.clock.hour; for(const [n,t] of KAMPUNG.sholat) if(h>=t-0.03&&h<t+0.2) return {n,t,end:t+0.2}; return null; }
/* rute di dalam blok dari mana saja ke titik tujuan: lewat lorong di antara warung dan sisi timur kios SPBU */
const kpZone=(x,z)=>z>20?'W':z<4&&x<-5?'S':z<4&&x>11?'M':'C';
function kpRoute(p,to){ const K=KAMPUNG, x=p.pos.x-K.cx, z=p.pos.z-K.cz, out=[];
  const near=a=>a.reduce((b,v)=>Math.abs(v-x)<Math.abs(b-x)?v:b);
  if(kpZone(x,z)===kpZone(to.x,to.z)){ if(kpZone(x,z)==='W'&&Math.abs(x-to.x)>1.5) out.push({x,z:29.6},{x:to.x,z:29.6});
    /* v62: pulau pompa ↔ kios lewat garis pulau lalu muka kios, supaya memotong jalur mobil SPBU tegak lurus (dulu diagonal di antara mobil) */
    if(kpZone(x,z)==='S'&&(z>-6)!==(to.z>-6)) out.push({x:z<-6?x:to.x,z:-3.6}); }
  else {
  if(z>20){ const gx=near(K.gaps); out.push({x,z:29.6},{x:gx,z:29.6},{x:gx,z:20.5},{x:1,z:20.5}); }
  else if(z<4&&x<-5){ out.push({x,z:-10.6},{x:-4,z:-10.6},{x:-4,z:5}); }
  else if(z<4&&x>11){ out.push({x:13,z:Math.min(z,0)},{x:13,z:3.5}); }
  if(to.z>20){ const gx=K.gaps.reduce((b,v)=>Math.abs(v-to.x)<Math.abs(b-to.x)?v:b); out.push({x:1,z:20.5},{x:gx,z:20.5},{x:gx,z:29.6},{x:to.x,z:29.6}); }
  else if(to.z<4&&to.x<-5){ out.push({x:-4,z:5},{x:-4,z:-10.6},{x:to.x,z:-10.6}); }
  else if(to.z<4&&to.x>11){ out.push({x:1,z:5},{x:13,z:3.5},{x:13,z:0}); } }
  out.push({x:to.x,z:to.z});
  /* jangan menembus ruang utama masjid: ruas yang memotongnya diputar lewat sudut halaman */
  { const H=KAMPUNG.hall, x0=H.x-H.w/2-1.4, x1=H.x+H.w/2+1.4, z0=H.z-H.d/2-1.4, z1=-5, Cn=[{x:x0,z:z0},{x:x1,z:z0},{x:x1,z:z1},{x:x0,z:z1}];
    const hit=(a,b)=>{ for(let k=1;k<12;k++){ const u=k/12, px=a.x+(b.x-a.x)*u, pz=a.z+(b.z-a.z)*u; if(px>x0+0.2&&px<x1-0.2&&pz>z0+0.2&&pz<z1-0.2) return true; } return false; };
    const res=[]; let a={x,z}; for(const b of out){ if(hit(a,b)){ const ia=Cn.reduce((bi,c,i)=>Math.hypot(c.x-a.x,c.z-a.z)<Math.hypot(Cn[bi].x-a.x,Cn[bi].z-a.z)?i:bi,0), ib=Cn.reduce((bi,c,i)=>Math.hypot(c.x-b.x,c.z-b.z)<Math.hypot(Cn[bi].x-b.x,Cn[bi].z-b.z)?i:bi,0);
        const cw=[], ccw=[]; for(let i=ia;;i=(i+1)%4){ cw.push(Cn[i]); if(i===ib) break; } for(let i=ia;;i=(i+3)%4){ ccw.push(Cn[i]); if(i===ib) break; }
        const L=r=>{ let l=0, q=a; for(const c of r){ l+=Math.hypot(c.x-q.x,c.z-q.z); q=c; } return l+Math.hypot(b.x-q.x,b.z-q.z); }; res.push(...(L(cw)<=L(ccw)?cw:ccw)); }
      res.push(b); a=b; } out.length=0; out.push(...res); }
  const w=[]; for(const q of out){ const g=kw(q.x,q.z), l=w[w.length-1]||{x:p.pos.x,z:p.pos.z}; if(Math.hypot(g.x-l.x,g.z-l.z)>0.3) w.push(g); } return w; }
function kpGo(p,to,label){ const pts=kpRoute(p,to); if(pts.length) walkTo(p,pts,label); }
const KP_SEATS=[]; { for(let w=0;w<3;w++) for(const dx of [-1.1,1.1]) KP_SEATS.push({x:KAMPUNG.warung[w]+dx,z:28.7,h:Math.PI,w,who:null}); }
const KP_SAJADAH=[]; { for(let r=0;r<2;r++) for(let i=0;i<9;i++) KP_SAJADAH.push({x:30.6-i*1.55,z:-3.9+r*1.6,who:null}); }
const KP_SWEEP=[[16,-25],[30,-26],[38,-14],[36,-1],[16,-27],[14,-17],[14,-3],[37,-24]];
function kpSholat(ctx,p,S){ const sp=KP_SAJADAH.find(q=>q.who===p.id)||KP_SAJADAH.find(q=>!q.who); if(!sp) return false; sp.who=p.id;
  kpGo(p,{x:sp.x,z:sp.z},`Ke masjid · ${S.n}`); faceTo(p,-Math.PI/2);
  p.act.push({t:'until',pose:'sit',label:`Sholat ${S.n} berjamaah`,fn:()=>{ const n=sholatNow(); if(n&&n.n===S.n) return false; sp.who=null; return true; }});
  p.kpLast=S.n+Math.floor(S.t); return true; }
function kampungPlan(ctx,p){ const K=KAMPUNG, r=RAND(), h=Store.clock.hour, S=sholatNow(h), home=p.kpHome;
  if(S&&p.kpJamaah&&p.kpLast!==S.n+Math.floor(S.t)&&kpSholat(ctx,p,S)) return;
  const back=(lbl)=>{ if(Math.hypot(p.pos.x-K.cx-home.x,p.pos.z-K.cz-home.z)>0.3){ kpGo(p,home,lbl); } faceTo(p,home.h); };
  switch(p.role){
    case 'Petugas SPBU': back('Kembali ke pulau pompa');
      if(r<0.55) idle(p,7+RAND()*7,'push',RAND()<0.5?'Mengisi BBM motor':'Mengisi BBM mobil');
      else if(r<0.8) idle(p,4+RAND()*4,'point','Mengarahkan kendaraan ke pompa');
      else if(r<0.92) idle(p,4+RAND()*3,'look','Menunggu kendaraan');
      else { kpGo(p,{x:-20.5,z:-3.6},'Setor uang ke kasir'); faceTo(p,Math.PI); idle(p,4,'chat','Setor uang ke kasir'); } break;
    case 'Kasir SPBU': back('Kembali ke kios'); idle(p,5+RAND()*6,r<0.6?'look':'phone',r<0.6?'Melayani pembeli di kios':'Mencatat penjualan'); break;
    case 'Pedagang': { back('Kembali ke warung'); const w=K.wNames[p.kpW];
      const busy=KP_SEATS.some(q=>q.w===p.kpW&&q.who); if(busy&&r<0.6) idle(p,4+RAND()*4,r<0.3?'push':'chat',p.kpW===1?'Membuat kopi':p.kpW===2?'Menyiapkan bakso':'Melayani pembeli');
      else idle(p,4+RAND()*5,r<0.5?'push':'look',p.kpW===0?'Menyiapkan lauk':p.kpW===3?'Menata dagangan':`Menunggu pembeli di ${w}`); break; }
    case 'Montir tambal ban': back('Kembali ke motor'); idle(p,6+RAND()*6,r<0.7?'push':'look',r<0.7?'Menambal ban motor':'Memompa ban'); break;
    case 'Marbot masjid': { const q=KP_SWEEP[Math.floor(RAND()*KP_SWEEP.length)]; kpGo(p,{x:q[0],z:q[1]},'Menyapu halaman masjid'); idle(p,5+RAND()*5,r<0.75?'push':'look',r<0.75?'Menyapu halaman masjid':'Merapikan sandal jamaah'); break; }
    default: { /* pembeli: duduk di warung, sesekali pindah warung */
      let seat=KP_SEATS.find(q=>q.who===p.id);
      if(!seat||r<0.18){ const free=KP_SEATS.filter(q=>!q.who); const nx=free.length?free[Math.floor(RAND()*free.length)]:null;
        if(nx){ if(seat) seat.who=null; nx.who=p.id; seat=nx; kpGo(p,{x:seat.x,z:seat.z},'Pindah ke '+K.wNames[seat.w]); faceTo(p,seat.h); } }
      if(!seat){ idle(p,6,'phone','Menunggu tempat duduk'); break; }
      const meal=(h>=11&&h<14)||(h>=18&&h<20.5);
      idle(p,14+RAND()*20,'sitchat',seat.w===1?'Ngopi & mengobrol':meal?'Makan di '+K.wNames[seat.w]:'Mengobrol di '+K.wNames[seat.w]); } } }
function initKampung(){ const R=rng(52521), K=KAMPUNG;
  const mk=(role,x,z,h,o)=>{ const g=kw(x,z); const p=personRecord(null,R,role,{plan:'kampung',route:null,y:0.08,start:{x:g.x,z:g.z,h},look:{vest:o.vest,hat:o.hat??pick([0x2A2622,0x3B2A20,0x1B1B1B],R),civ:true,clip:false}});
    hidden(p,'kpHome',{x,z,h}); hidden(p,'kpJamaah',!!o.jam); hidden(p,'kpLast',null); hidden(p,'kp',true); if(o.w!=null) hidden(p,'kpW',o.w); p.vmax=0.95+R()*0.25; city.people.push(p); return p; };
  mk('Petugas SPBU',K.isl[0],-11.9,Math.PI,{vest:0xD7262E,hat:0x1F4FB5});
  mk('Petugas SPBU',K.isl[2],-11.9,Math.PI,{vest:0xD7262E,hat:0x1F4FB5,jam:true});
  mk('Kasir SPBU',-20.5,-2.6,Math.PI,{vest:0xD7262E,hat:0x2A2622});
  [0,1,2,3].forEach(w=>mk('Pedagang',K.warung[w]+0.4,25.4,0,{vest:pick([0xF2B53A,0x17A090,0xE0573B,0xFFFFFF],R),w,jam:w===3}));
  mk('Montir tambal ban',K.warung[5]+1.6,28.9,-Math.PI/2,{vest:0x3B4462});
  mk('Marbot masjid',16,-25,0,{vest:0xF4F6FB,hat:0xF4F6FB,jam:true});
  for(let i=0;i<4;i++){ const st=KP_SEATS[i*1+(i>1?1:0)]; const p=mk('Pembeli',st.x,st.z,st.h,{vest:pick([0x2E5BFF,0x9AA4C2,0xE0573B,0x17A090,0x7C3AED],R),jam:i%2===0}); st.who=p.id; } }
/* ---------- v62: kendaraan mampir ke SPBU kampung ----------
   Jalan z = 38 di depan SPBU tidak punya lajur mobil umum (hanya halaman Segar Mart). Dua lajur pendek (sp 'in'/'out') menyambungnya ke lajur mobil x = 250:
   mobil arah utara belok kiri di persimpangan (250,38) → lajur barat → belok masuk SPBU (tanpa memotong arus) → antre di pompa → isi BBM →
   keluar lewat sisi barat kios → menunggu celah → lajur timur → belok kiri kembali ke x = 250 arah utara. Koordinat dunia. */
const SPBU=(()=>{ const K=KAMPUNG, x=v=>K.cx+v, z=v=>K.cz+v, zr=K.cz-PZ/2;
  return {zr, xIn:x(-7.5), xOut:x(-38.5), zE:z(-25.5), zP:z(K.islZ), zS:z(-5.5), zW:z(-28.2), xJ:K.cx+PX/2,
    pumps:K.isl.flatMap((i,k)=>k===0?[i+1.95]:[i-1.95,i+1.95]).map(v=>({x:x(v),who:null})), exitBy:null, go:new Set(), cars:new Set(), prox:[], jid:null, li:-1, lo:-1, n9:-1, served:0, liters:0}; })();
const spWalkClear=(x0,list)=>!list.some(q=>q.plan==='loop'&&Math.abs(q.pos.z-(SPBU.zr+6.4))<1.9&&Math.abs(q.pos.x-x0)<5.5);
function initSpbu(){ const S=SPBU, sigs=Store.all('signals'), z=S.zr, a=S.xJ+12;
  const mk=(o)=>{ const L=Object.assign({ax:'x',st:z},o); L.len=Math.abs(L.b-L.a); L.idx=LANES.length;
    L.juncs=[...JUNC.values()].filter(j=>j.z===z&&!j.dir).map(j=>{ const p=(j.x-L.a)*L.dir; return {j,pIn:p-j.h,pOut:p+j.h,opts:{}}; }).filter(q=>q.pOut>-12&&q.pIn<L.len+12).sort((a,b)=>a.pIn-b.pIn);
    L.stops=sigs.filter(s=>s.z===z).map(s=>{ const j=[...JUNC.values()].find(j=>Math.abs(j.x-s.x)<1&&Math.abs(j.z-s.z)<1); return {sig:s,p:(s.x-L.a)*L.dir,off:j?j.h+j.pre:ROAD/2+3.4}; }).filter(q=>q.p>-12&&q.p<L.len+12);
    LANES.push(L); return L.idx; };
  S.li=mk({c:z+2.2,dir:-1,a,b:S.xIn+4,sp:'in'}); S.lo=mk({c:z-2.2,dir:1,a:S.xOut+4.5,b:a,sp:'out'});
  const J=[...JUNC.values()].find(j=>j.x===S.xJ&&j.z===z); S.jid=J.id; S.n9=findLane('z',S.xJ,-1);
  const jc9=LANES[S.n9].juncs.find(q=>q.j===J); jc9.opts=Object.assign({},jc9.opts,{L:S.li});
  LANES[S.lo].juncs.find(q=>q.j===J).opts={L:S.n9}; }
/* jalur di dalam SPBU (dunia) */
function spPath(c,k){ const S=SPBU, xp=S.pumps[c.sp.pump].x, zl=S.zr+2.2, zo=S.zr-2.2;
  if(k==='in') return polyPath([{x:S.xIn+4,z:zl},{x:S.xIn,z:zl},{x:S.xIn,z:S.zE},{x:xp,z:S.zE},{x:xp,z:S.zP}],3);
  if(k==='out') return polyPath([{x:xp,z:S.zP},{x:xp,z:S.zS},{x:S.xOut,z:S.zS},{x:S.xOut,z:S.zW}],3.5);
  return polyPath([{x:S.xOut,z:S.zW},{x:S.xOut,z:zo},{x:S.xOut+4.5,z:zo}],4.4); }
const spCirc=(x,z,h)=>[-1.3,0,1.3].map(o=>({x:x+Math.sin(h)*o,z:z+Math.cos(h)*o,r:0.95}));
function spEnter(c){ const S=SPBU; S.go.delete(c); const fr=S.pumps.map((q,i)=>q.who?-1:i).filter(i=>i>=0); if(!fr.length) return false; const k=fr[Math.floor(RAND()*fr.length)];
  S.pumps[k].who=c.id; if(c._jheld&&c._jheld.size) jReleaseAll(c); c.lane=-1; hidden(c,'sp',{ph:'in',pump:k,s:0,t:0,P:null,walk:false}); c.sp.P=spPath(c,'in'); if(c.plans) delete c.plans[S.jid]; S.cars.add(c); return true; }
/* boleh keluar dari SPBU ke lajur timur: trotoar, truk Segar Mart / persimpangan (150,38), dan mobil yang baru bergabung */
function spGateOk(c,cars){ const S=SPBU; if(!spWalkClear(S.xOut,city.people)) return false;
  for(const t of Store.tables.trucks.values()){ if(!t.solid||!t.cwW||t.state==='away'||t.state==='parked') continue; const tx=t.pos.x+t.site.ox, tz=t.pos.z+t.site.oz;
    if(Math.hypot(tx-(S.xOut-11.5),tz-S.zr)<30) return false; for(const q of t.cwW) if(q.x>S.xOut-30&&q.x<S.xIn+22&&q.z>S.zr-7&&q.z<S.zr+7) return false; }
  return !cars.some(o=>o!==c&&o.lane===S.lo&&o.wait<=0&&o.p<12); }
function stepSpbu(dt,cars){ const S=SPBU; if(S.li<0) return; S.prox.length=0;
  const people=city.people.filter(q=>q.pos.x>S.xOut-14&&q.pos.x<S.xIn+14&&q.pos.z>S.zr-6&&q.pos.z<S.zS+8);
  const lanecars=cars.filter(o=>o.active&&o.wait<=0&&!o.sp&&Math.abs(o.z-S.zr)<8&&o.x>S.xOut-14&&o.x<S.xIn+14);
  const trucks=[]; for(const t of Store.tables.trucks.values()) if(t.solid&&t.cwW&&t.state!=='away'&&t.state!=='parked'){ const q=t.cwW[0]; if(q&&q.x>S.xOut-24&&q.x<S.xIn+24&&q.z>S.zr-14&&q.z<S.zS) trucks.push(t); }
  for(const c of [...S.cars]){ const pr={solid:true,pos:{x:c.x,z:c.z},cw:spCirc(c.x,c.z,c.heading),walk:false}; S.prox.push(pr); if(c.tt===traffic.t) continue; c.tt=traffic.t; const R=c.sp; c.active=true; c.presence=1; c.wait=0;
    if(R.ph==='fuel'){ c.v=0; R.t-=dt; if(R.t<=0&&!S.exitBy){ S.exitBy=c.id; S.pumps[R.pump].who=null; R.ph='out'; R.P=spPath(c,'out'); R.s=0; } continue; }
    if(R.ph==='gate'){ c.v=0; R.w=(R.w||0)+dt; if(spGateOk(c,cars)){ R.w=0; R.ph='merge'; R.P=spPath(c,'merge'); R.s=0; R.walk=true; } continue; }
    const P=R.P, vmax=(c.two?3.6:4.2)*Math.min(1,WX.speed+0.15); let block=P.len-R.s;
    if(R.ph==='in'&&!R.walk){ /* trotoar: masuk hanya bila tidak ada pejalan kaki dekat mulut jalan masuk; sesudah itu pejalan kaki yang memberi jalan */
      let sw=0; while(sw<P.len&&samplePath(P,sw).z<S.zr+4.6) sw+=0.4; P.ci=0;
      if(R.s+2.1>=sw-0.6) R.walk=true; else if(!spWalkClear(S.xIn,city.people)) block=Math.min(block,sw-0.6-(R.s+2.1)); }
    const own=spCirc(c.x,c.z,c.heading), obs=[];
    const add=(cs)=>{ if(!overlapC(own,cs,0)) obs.push(cs); };
    for(const q of people){ if(R.walk&&q.plan==='loop') continue; const cs=[{x:q.pos.x,z:q.pos.z,r:0.34}]; if(overlapC(own,cs,0.05)) block=0; else obs.push(cs); }   /* orang yang sudah menempel badan mobil: berhenti, jangan diabaikan */
    for(const o of S.cars) if(o!==c) add(spCirc(o.x,o.z,o.heading));
    for(const o of lanecars) add(carCircW(o));
    for(const t of trucks) add(t.cwW);
    const D=Math.min(P.len-R.s,Math.max(2.4,c.v*c.v/10+2.4)), ci=P.ci;
    if(obs.length) for(let d=0.4;d<=D+1e-6;d+=0.4){ const p=samplePath(P,R.s+d), cc=spCirc(p.x,p.z,Math.atan2(p.tx,p.tz)); if(obs.some(o=>overlapC(cc,o,0.1))){ block=Math.min(block,d-0.4); break; } }
    P.ci=ci;
    const allow=Math.min(vmax,Math.sqrt(2*4.5*Math.max(0,block-0.05)));
    c.v=allow<c.v?Math.max(allow,c.v-7*dt):Math.min(allow,c.v+2.2*dt); R.s=Math.min(P.len,R.s+c.v*dt);
    const p=samplePath(P,R.s); c.x=p.x; c.z=p.z; c.heading=Math.atan2(p.tx,p.tz);
    pr.pos={x:c.x,z:c.z}; pr.cw=spCirc(c.x,c.z,c.heading); pr.walk=R.walk&&(R.ph==='merge'||(R.ph==='in'&&c.z<S.zr+9));
    /* v65: proksi mobil yang melaju diperpanjang ke depan sepanjang jalurnya (±jarak henti), supaya petugas/warga tidak melangkah ke jalur mobil yang sedang mendekat.
       Dulu proksi hanya badan mobil saat itu, jadi petugas SPBU yang berbelok memotong koridor keluar tertabrak mobil 4 m/s (seed 20 42 cycle v65) */
    { const Rp=c.sp; if(Rp&&Rp.P&&c.v>0.3){ const ci=Rp.P.ci, A=Math.min(7,c.v*1.2+1.5); for(let o=1.0;o<=A+1e-6;o+=0.9){ if(Rp.s+1.3+o>Rp.P.len) break; const q=samplePath(Rp.P,Rp.s+1.3+o); pr.cw.push({x:q.x,z:q.z,r:0.95}); } Rp.P.ci=ci; } }
    R.w=c.v<0.05?(R.w||0)+dt:0;
    if(R.s>=P.len-0.2&&c.v<0.4){
      if(R.ph==='in'){ R.ph='fuel'; c.v=0; R.t=c.two?10+RAND()*10:18+RAND()*22; S.served++; S.liters+=c.two?3+Math.round(RAND()*3):20+Math.round(RAND()*25); }
      else if(R.ph==='out'){ R.ph='gate'; c.v=0; }
      else { c.sp=null; S.cars.delete(c); S.exitBy=null; c.lane=S.lo; c.p=0; c.v=Math.max(c.v,2.5); if(c.plans) delete c.plans[S.jid]; } } } }
function simCity(dt){
  alertsTick(dt); stepTraffic(dt); refreshCircles(city.people); for(const p of city.people) personStep(city,p,dt); }

/* ---------- cuaca (data, seperti feed stasiun cuaca) ---------- */
const WEATHER={
  clear:{label:'Cerah',icon:'☀️',visibilityM:10000,windKmh:8,tempC:31,speed:1,fork:1,arrive:1,ontime:0,impact:'Operasi normal'},
  cloudy:{label:'Berawan',icon:'⛅',visibilityM:8000,windKmh:14,tempC:28,speed:1,fork:1,arrive:1,ontime:-0.3,impact:'Operasi normal · sinar matahari redup'},
  rain:{label:'Hujan',icon:'🌧️',visibilityM:1500,windKmh:22,tempC:25,speed:0.75,fork:0.85,arrive:0.85,ontime:-1.8,impact:'Jalan licin · batas kecepatan diturunkan · lantai dock basah'},
  storm:{label:'Badai petir',icon:'⛈️',visibilityM:600,windKmh:48,tempC:24,speed:0.55,fork:0.6,arrive:0.6,ontime:-4.6,impact:'Petir: kerja di area terbuka dibatasi · kedatangan truk ditunda'},
  fog:{label:'Kabut',icon:'🌫️',visibilityM:200,windKmh:4,tempC:23,speed:0.6,fork:0.9,arrive:0.8,ontime:-3.1,impact:'Jarak pandang rendah · kendaraan melambat'},
  sandstorm:{label:'Badai pasir',icon:'🌪️',visibilityM:120,windKmh:62,tempC:36,speed:0.55,fork:0.75,arrive:0.65,ontime:-5.2,impact:'Jarak pandang 120 m · debu di area dock · kendaraan dibatasi'}};
const WX_ORDER=['clear','cloudy','rain','storm','fog','sandstorm'];
Store.weather={condition:'clear',...WEATHER.clear};
const TIME_MODES={live:{label:'Real-time (WIB)'},pagi:{label:'Pagi',h:7},siang:{label:'Siang',h:12.5},sore:{label:'Sore',h:17.4},malam:{label:'Malam',h:22},cycle:{label:'Siklus cepat'}};
Store.clock={mode:'live',hour:12,base:12,t0:0};
const wibHour=()=>{ const d=nowWIB(); return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600; };
function setTimeMode(mode){ const c=Store.clock; c.mode=mode; c.el=0; c.base=mode==='live'?wibHour():mode==='cycle'?c.hour:TIME_MODES[mode].h; c.hour=c.base; applyWX(); }
const isNight=h=>h<5.6||h>=18.9;
function tickClock(dt){ const c=Store.clock; if(c.mode==='live') c.hour=wibHour(); else if(c.mode==='cycle') c.hour=(c.hour+dt*24/480)%24; else { c.el=(c.el||0)+dt; c.hour=(c.base+c.el/3600)%24; } applyWX(); } /* jam mode tetap maju dengan waktu simulasi (deterministik), bukan jam dinding */
function trafficDensity(h){ if(h>=21||h<5) return 0.22; if(h<6.5) return lerp(0.22,0.85,(h-5)/1.5); if(h<9) return 1; if(h<16) return 0.7; if(h<19) return 1; return lerp(1,0.3,(h-19)/2); }
function trafficInfo(){ const d=WX.density, h=Store.clock.hour; return d<0.35?{label:'Sepi',note:'jalan lengang, pengiriman lebih cepat'}:d>=0.95?{label:h<12?'Padat · jam sibuk pagi':'Padat · jam sibuk sore',note:'lalu lintas padat, truk melambat'}:d>=0.6?{label:'Ramai lancar',note:'lalu lintas normal'}:{label:'Lengang',note:'lalu lintas mulai sepi'}; }
function applyWX(){ const w=Store.weather, h=Store.clock.hour, n=isNight(h), d=trafficDensity(h);
  const tf=d<0.35?1.18:d>=0.95?0.85:1.02-(d-0.35)*0.16;
  WX.density=d; WX.traffic=tf; WX.speed=w.speed*tf; WX.fork=w.fork; WX.arrive=w.arrive*(d<0.35?1.25:d>=0.95?0.85:1); WX.night=n; WX.flash=h>=22||h<5;
  const lab=trafficInfo().label; if(WX._lab&&WX._lab!==lab&&Store.tables.sites.size){ for(const s of Store.all('sites')) logEvent(s,`Lalu lintas ${lab.toLowerCase()} · ${trafficInfo().note}`,d<0.35?'#178A55':d>=0.95?'#C2410C':'#2E5BFF'); } WX._lab=lab; }
function setWeather(cond,quiet){ const w=WEATHER[cond]; Store.weather={condition:cond,...w}; applyWX(); if(quiet) return;
  for(const s of Store.all('sites')) logEvent(s,cond==='clear'?'Cuaca cerah · operasi kembali normal':`${w.label}: ${w.impact.toLowerCase()}`,cond==='clear'||cond==='cloudy'?'#178A55':'#C2410C'); }
const trafficOntime=()=>WX.density<0.35?0.8:WX.density>=0.95?-0.6:0;
const ontimeNow=s=>Math.min(99.6,Math.max(80,Math.round((s.ontimePct+Store.weather.ontime+trafficOntime())*10)/10));
/* kondisi awal: sebagian dock sudah terisi supaya operasi langsung terlihat berjalan */
function seedDocks(site){
  const n=Math.max(1,site.bays.length-1);
  for(let i=0;i<n;i++){ const t=site.trucks[i], bay=site.bays[i]; let m=planMode(site); if(!m) break;
    if(site.profile==='crossdock') m={mode:bay.i<xdHalf(site)?'unload':'load',total:3+Math.floor(RAND()*3)};
    t.mode=m.mode; t.total=Math.min(m.total,truckCap(t)); t.bay=bay; bay.truck=t; t.pending=0; t.assigned=null;
    const sh=newShipment(site,t,t.mode); sh.total=t.total; sh.status=t.mode==='load'?'loading':'unloading'; t.shipmentId=sh.id;
    t.done=Math.floor(RAND()*Math.max(1,t.total-1));
    if(t.mode==='unload') fillCargo(site,t,t.total-t.done); else { clearCargo(t); for(let k=0;k<t.done;k++){ const p=newPallet(site,RAND,'box',2,{type:'truck',id:t.id,index:k}); t.cargo[k]=p.id; } }
    t.state='docked'; t.pos.set(bay.x,0,site.zDock); t.heading=0; t.v=0; t.solid=true; t.doorsT=1; t.wantDoors=1; t.presence=1; t.wait=0; t.path=null; bay.doorState='open'; hidden(t,'restPlan',RAND()<0.85); }
}

/* ---------- router jalan kota untuk truk (hanya jalan yang aman untuk truk) ---------- */
const RX=[-150,-50,50,150], RZ=[ZHW,-114,-38,38,114,190];
const OPP={E:'W',W:'E',S:'N',N:'S'};
const LOFF={E:{x:0,z:-2.2},W:{x:0,z:2.2},S:{x:2.2,z:0},N:{x:-2.2,z:0}};
function rNeighbors(n){ const out=[];
  if(RX.includes(n.x)){ const i=RZ.indexOf(n.z); if(i>0) out.push({x:n.x,z:RZ[i-1],d:'N'}); if(i>=0&&i<RZ.length-1) out.push({x:n.x,z:RZ[i+1],d:'S'}); }
  if(n.z===ZHW){ const i=RX.indexOf(n.x); if(i>0) out.push({x:RX[i-1],z:ZHW,d:'W'}); if(i>=0&&i<RX.length-1) out.push({x:RX[i+1],z:ZHW,d:'E'}); }
  return out; }
function route(start,h0,goalFn){ const key=(n,h)=>n.x+','+n.z+','+h, best=new Map(), open=[{n:start,h:h0,c:0,path:[{n:start,h:h0}]}];
  while(open.length){ open.sort((a,b)=>a.c-b.c); const cur=open.shift(); const k=key(cur.n,cur.h); if(best.has(k)) continue; best.set(k,1);
    if(goalFn(cur.n,cur.h)&&cur.path.length>0) return cur.path;
    for(const nb of rNeighbors(cur.n)){ if(nb.d===OPP[cur.h]) continue; const c=cur.c+Math.hypot(nb.x-cur.n.x,nb.z-cur.n.z)+(nb.d===cur.h?0:25);
      open.push({n:{x:nb.x,z:nb.z},h:nb.d,c,path:cur.path.concat([{n:{x:nb.x,z:nb.z},h:nb.d}])}); } }
  return null; }
function corner(n,a,b){ if(a===b) return null; const A=LOFF[a],B=LOFF[b]; return (a==='E'||a==='W')?{x:n.x+B.x,z:n.z+A.z}:{x:n.x+A.x,z:n.z+B.z}; }
function routeCorners(path,finalDir){ const pts=[]; for(let i=0;i<path.length;i++){ const inH=path[i].h, outH=i<path.length-1?path[i+1].h:finalDir; if(i===0&&!outH) continue; const c=corner(path[i].n,inH,outH||inH); if(c) pts.push(c); } return pts; }
const toLocal=(pts,s)=>pts.map(p=>({x:p.x-s.ox,z:p.z-s.oz}));
const toWorld=(pts,s)=>pts.map(p=>({x:p.x+s.ox,z:p.z+s.oz}));
function stores(){ return Store.all('stores'); }
function storeEntry(st){ return {x:st.gx*PX-PX/2,z:st.gz*PZ+PZ/2}; }
function freeStore(){ const c=stores().filter(st=>!st.bays[0].truckId); return c.length?pick(c):null; }
/* ---------- pusat peringatan: kondisi operasional + aksi yang bisa dijalankan ---------- */
const ALERTS=new Map(), ALERT_LOG=[]; let alertAcc=0, alertSeq=0;
/* temuan #4: satu model stok. Angka palet (KPI "Stok tersedia") dan unit per barang (daftar inventori) kini bergerak bersama:
   setiap palet yang dimuat ke truk mengurangi palet −1 DAN unit barangnya sebanyak isi palet itu; setiap palet yang dibongkar ke gudang
   menambah keduanya. Barang dari gudang lain (antar-gudang) masuk sebagai baris inventori baru (maks 8 jenis per gudang).
   Restock = satu truk bongkar membawa unit pesanan dalam palet berisi ±50 unit, jadi palet ikut bertambah. Tidak memakai RAND. */
const UNIT_PER_PALLET=50, INV_MAX=8;
function invMove(site,pid,sign){ const p=pid&&Store.get('pallets',pid); if(!p||!site.inv) return; let i=site.inv.find(x=>x.name===p.item);
  if(!i){ if(sign<0||site.inv.length>=INV_MAX) return; i={name:p.item,qty:0,col:p.col,extra:true}; site.inv.push(i); }
  i.qty=Math.max(0,i.qty+sign*(p.qty||0));
  if(i.extra&&i.qty===0) site.inv.splice(site.inv.indexOf(i),1); } /* barang titipan yang sudah habis keluar dari daftar */
function applyRestock(site){ for(const i of site.inv) if(i.restock){ const pal=Math.ceil(i.restock/UNIT_PER_PALLET); i.qty+=i.restock; site.stockDelta+=pal;
  logEvent(site,`Restock ${i.name} tiba (+${i.restock.toLocaleString('id-ID')} unit · ${pal} palet)`,'#178A55'); i.restock=0; } }
function upAlert(id,o){ let a=ALERTS.get(id); if(!a){ a={id,seq:++alertSeq,t:simNow(),state:'open',fresh:true}; ALERTS.set(id,a); } Object.assign(a,o); a.live=true; return a; }
function closeAlert(a,how){ ALERTS.delete(a.id); ALERT_LOG.unshift({id:a.id,sev:a.sev,title:a.title,siteId:a.siteId,how,doneLabel:a.doneLabel,t:simNow()}); if(ALERT_LOG.length>25) ALERT_LOG.pop(); }
const lookAct=(id,label)=>({id:'look',label,focus:id});
function alertsTick(dt){ alertAcc+=dt; if(alertAcc<1.2) return; alertAcc=0;
  for(const a of ALERTS.values()) a.live=false;
  const prev=id=>ALERTS.get(id);
  for(const t of Store.tables.trucks.values()){ const site=t.site; if(!site||!t.solid) continue;
    const sid='stuck:'+t.id, stuck=!['docked','parked','away','store_docked'].includes(t.state)&&(t.stuck>60||(prev(sid)&&t.stuck>5));
    if(stuck){ const acts=[lookAct(t.id,'Lihat truk')]; const o=destOptions(t); if(o&&o.enroute){ const alt=o.list.find(x=>!x.busy&&!x.cur); if(alt) acts.unshift({id:'reroute',label:`Alihkan ke ${alt.name}`,primary:true,run:()=>setTruckDest(t,alt.id)==='ok'?`${t.id} dialihkan ke ${alt.name}`:'Gagal mengalihkan'}); }
      upAlert(sid,{sev:'crit',kind:'truck',title:`${t.id} tertahan ${Math.round(t.stuck)} detik`,detail:`${site.name} · menunggu jalur kosong`,siteId:site.id,ref:t.id,actions:acts}); }
    if(t.broken&&t.state==='docked'){ const B=t.broken, left=Math.max(0,Math.ceil((B.need-B.t)/60*10)/10);
      const a=upAlert('brk:'+t.id,{sev:'crit',kind:'truck',title:`${t.id} mogok di ${t.bay?t.bay.label:'dock'}`,detail:`${B.cause} · ${site.name} · bay tertahan, perkiraan ${left.toLocaleString('id-ID')} mnt lagi`,siteId:site.id,ref:t.id,
        actions:[{id:'mech',label:'Kirim mekanik',primary:true,run:()=>sendMechanic(t)},lookAct(t.id,'Lihat truk')]});
      if(B.mech&&a.state==='open'){ a.state='done'; a.doneLabel=B.t-B.mechAt>25?'Mekanik sedang memperbaiki':'Mekanik dalam perjalanan'; } }
    const vid='starve:'+t.id;
    if(t.state==='docked'&&t.mode==='load'&&(t.starve>10||(prev(vid)&&t.starve>0))){ const acts=[lookAct(t.id,'Lihat truk')];
      if(t.done+t.pending>=1) acts.unshift({id:'go',label:`Berangkatkan (${t.done+t.pending} palet)`,primary:true,run:()=>{ t.total=t.done+t.pending; t.starve=0; if(t.shipment) t.shipment.total=t.total; logEvent(site,`${t.id} diberangkatkan dengan muatan parsial (${t.total} palet)`,'#2E5BFF',t); return `${t.id} diberangkatkan dengan ${t.total} palet`; }});
      upAlert(vid,{sev:'warn',kind:'truck',title:`${t.id} menunggu stok untuk dimuat`,detail:`${t.done}/${t.total} palet · ${t.bay?t.bay.label+' · ':''}${site.name}`,siteId:site.id,ref:t.id,actions:acts}); } }
  for(const s of SITES_SIM()){ const occ=s.slots.filter(x=>x.occupied).length/Math.max(1,s.slots.length);
    const fid='full:'+s.id, eid='empty:'+s.id;
    if(occ>=0.9||(prev(fid)&&occ>0.7)){ const a=upAlert(fid,{sev:'warn',kind:'site',title:`${s.name} hampir penuh`,detail:`Area staging ${Math.round(occ*100)}% terisi`,siteId:s.id,ref:s.id,
        actions:[{id:'bias',label:'Prioritaskan muat 10 mnt',primary:true,run:()=>{ s.bias={mode:'load',t:600}; logEvent(s,`Prioritas truk muat diaktifkan 10 menit`,'#2E5BFF'); return 'Truk muat diprioritaskan 10 menit'; }},lookAct(s.id,'Lihat gudang')]});
      if(s.bias&&s.bias.mode==='load'&&a.state==='open'){ a.state='done'; a.doneLabel='Prioritas muat aktif'; } }
    if(occ<=0.1||(prev(eid)&&occ<0.3)){ const a=upAlert(eid,{sev:'warn',kind:'site',title:`${s.name} hampir kosong`,detail:`Area staging ${Math.round(occ*100)}% terisi`,siteId:s.id,ref:s.id,
        actions:[{id:'bias',label:'Prioritaskan bongkar 10 mnt',primary:true,run:()=>{ s.bias={mode:'unload',t:600}; logEvent(s,`Prioritas truk bongkar diaktifkan 10 menit`,'#2E5BFF'); return 'Truk bongkar diprioritaskan 10 menit'; }},lookAct(s.id,'Lihat gudang')]});
      if(s.bias&&s.bias.mode==='unload'&&a.state==='open'){ a.state='done'; a.doneLabel='Prioritas bongkar aktif'; } }
    for(const i of s.inv){ const iid='stock:'+s.id+':'+i.name; if(i.extra||i.qty>=STOCK_LOW) continue; /* barang titipan antar-gudang tidak diperingatkan */
      const a=upAlert(iid,{sev:'warn',kind:'stock',title:`Stok ${i.name} menipis`,detail:`${i.qty.toLocaleString('id-ID')} unit tersisa · ${s.name}`,siteId:s.id,ref:s.id,
        actions:[{id:'po',label:'Pesan restock',primary:true,run:()=>{ i.restock=600; logEvent(s,`Restock ${i.name} dipesan (600 unit) · tiba bersama truk bongkar berikutnya`,'#2E5BFF'); return `Restock ${i.name} dipesan`; }},lookAct(s.id,'Lihat gudang')]});
      if(i.restock&&a.state==='open'){ a.state='done'; a.doneLabel='Restock dipesan · menunggu truk bongkar'; } }
    for(const f of s.forks){ const bid='bat:'+f.id; const low=!f.charging&&(f.battery<26||(prev(bid)&&f.battery<30))&&!f.task.startsWith('Menuju stasiun');
      if(low){ const a=upAlert(bid,{sev:'warn',kind:'fork',title:`Baterai ${f.short} ${Math.round(f.battery)}%`,detail:`${f.task} · ${s.name}`,siteId:s.id,ref:f.id,
          actions:[{id:'charge',label:'Isi daya sekarang',primary:true,run:()=>{ f.forceCharge=true; return `${f.short} akan ke stasiun setelah tugas ini`; }},lookAct(f.id,'Lihat forklift')]});
        if(f.forceCharge&&a.state==='open'){ a.state='done'; a.doneLabel='Menuju pengisian setelah tugas ini'; } } } }
  const c=Store.weather&&Store.weather.condition, WXL={storm:'Badai petir',fog:'Kabut tebal',sandstorm:'Badai pasir'};
  if(WXL[c]) upAlert('wx',{sev:'info',kind:'wx',title:`Cuaca: ${WXL[c]}`,detail:`Kecepatan truk ${Math.round(WX.speed*100)}% · forklift ${Math.round(WX.fork*100)}%`,siteId:null,ref:null,
      actions:[{id:'clear',label:'Kembalikan cerah',primary:true,run:()=>{ setWeather('clear'); return 'Cuaca dikembalikan cerah'; }}]});
  for(const a of [...ALERTS.values()]) if(!a.live) closeAlert(a,a.state==='done'?'resolved':'auto');
}
function runAlert(id,actId){ const a=ALERTS.get(id); if(!a) return {msg:'Peringatan sudah selesai'};
  if(actId==='ack'){ a.state='done'; a.doneLabel='Ditandai sudah ditangani'; return {msg:'Ditandai sudah ditangani'}; }
  const act=a.actions.find(x=>x.id===actId); if(!act) return {msg:'Aksi tidak tersedia'};
  if(act.focus) return {focus:act.focus};
  const msg=act.run(); a.state='done'; a.doneLabel=a.doneLabel||act.label; a.doneLabel=act.label; return {msg}; }
const openAlerts=()=>[...ALERTS.values()].filter(a=>a.state==='open').sort((a,b)=>(a.sev==='crit'?0:a.sev==='warn'?1:2)-(b.sev==='crit'?0:b.sev==='warn'?1:2)||b.seq-a.seq);
const SITES_SIM=()=>Store.all('sites');
/* ---------- pengarahan manual: pengguna memilih tujuan truk ---------- */
const DEST_BEFORE=['docked','pull','close'];
function destOptions(t){ const site=t.site; if(!site) return null;
  const before=DEST_BEFORE.includes(t.state)&&t.mode==='load', enroute=t.state==='to_store', incoming=['factory','inbound','toll_in'].includes(t.state);
  const bayable=!!t.bay&&(incoming||t.state==='approach'||t.state==='gate');
  if(!before&&!enroute&&!incoming&&!bayable) return null;
  const list=before||enroute?stores().map(st=>{ const by=st.bays[0].truckId; return {id:st.id,name:st.name,type:st.type,cur:t.dest===st.id||t.pendingDest===st.id,busy:!!(by&&by!==t.id),by:by?'Dipakai '+by:''}; }):[];
  const sites=before||incoming?Store.all('sites').filter(B=>B!==site).map(B=>{ const why=t.xfer===B.id?null:xferCheck(t,B); return {id:B.id,name:B.name,type:B.type,cur:t.xfer===B.id,busy:!!why,by:why?why[0].toUpperCase()+why.slice(1):''}; }):[];
  const bays=bayable?site.bays.filter(b=>b===t.bay||bayChangeOk(t,b)).map(b=>({id:'bay:'+b.id,name:b.label,type:b===t.bay?'':'Kosong',cur:b===t.bay,busy:false,by:''})):[];
  return {enroute,incoming,before,list,sites,bays:bays.length>1?bays:[],toll:before}; }
function cardinal(h){ const sx=Math.sin(h), cz=Math.cos(h); if(sx>0.8) return 'E'; if(sx<-0.8) return 'W'; if(cz>0.8) return 'S'; if(cz<-0.8) return 'N'; return null; }
function redirectPath(site,t,st){ const p={x:t.pos.x+site.ox,z:t.pos.z+site.oz}, D=cardinal(t.heading); if(!D) return null;
  for(const j of JUNC.values()) if(Math.abs(p.x-j.x)<j.h+j.pre+3&&Math.abs(p.z-j.z)<j.h+j.pre+3) return null;
  let node=null;
  if(D==='E'||D==='W'){ const zS=RZ.reduce((a,b)=>Math.abs(b-p.z)<Math.abs(a-p.z)?b:a); const xs=RX.filter(x=>D==='E'?x>p.x+9:x<p.x-9); if(xs.length) node={x:D==='E'?Math.min(...xs):Math.max(...xs),z:zS}; }
  else { const xS=RX.reduce((a,b)=>Math.abs(b-p.x)<Math.abs(a-p.x)?b:a); const zs=RZ.filter(z=>D==='S'?z>p.z+9:z<p.z-9); if(zs.length) node={x:xS,z:D==='S'?Math.min(...zs):Math.max(...zs)}; }
  if(!node) return null;
  const en=storeEntry(st), pr=route(node,D,(n,h)=>n.x===en.x&&n.z===en.z&&(h==='S'||h==='N')); if(!pr) return null;
  const mid=routeCorners([{n:node,h:D},...pr.slice(1)],'E'), ahead={x:p.x+Math.sin(t.heading)*3,z:p.z+Math.cos(t.heading)*3};
  const tail=toWorld(yardTail(st,st.bays[0],en.x-st.ox+7.2),st);
  return polyPath(toLocal([p,ahead,...mid,...tail],site),4.6); }
function applyRedirect(site,t){ const st=Store.get('stores',t.pendingDest); if(!st){ t.pendingDest=null; return; }
  const P=redirectPath(site,t,st); if(!P) return;
  jReleaseAll(t); t.dest=st.id; t.pendingDest=null; setPath(t,P,false,8,3); }
function setTruckDest(t,destId){ const site=t.site, o=destOptions(t); if(!o) return 'Truk ini tidak bisa diarahkan sekarang';
  const sh=t.shipment, curId=t.pendingDest||t.dest, cur=curId?Store.get('stores',curId):null;
  const dropStore=()=>{ if(cur&&cur.bays[0].truckId===t.id) cur.bays[0].truckId=null; t.dest=null; if(sh) sh.storeId=null; };
  if(destId.startsWith('bay:')){ const nb=Store.get('docks',destId.slice(4)); if(nb===t.bay) return 'ok'; if(!changeBay(t,nb)) return 'Bay itu tidak bisa dipakai sekarang';
    logEvent(site,`${t.id} dipindah ke ${nb.label}`,'#2E5BFF',t); return 'ok'; }
  if(destId==='toll'){ if(!o.before) return 'Truk sudah di perjalanan';
    dropStore(); if(t.xfer) t.xfer=null;
    if(sh){ sh.destination='Pelanggan luar kota'; sh.customer=sh.customer||'Pelanggan luar kota'; }
    logEvent(site,`${t.id} diarahkan keluar kota via Tol Jagorawi`,'#2E5BFF',t); return 'ok'; }
  const B=Store.get('sites',destId);
  if(B){ if(!o.before&&!o.incoming) return 'Truk ini tidak bisa dialihkan ke gudang lain sekarang'; if(t.xfer===B.id) return 'ok';
    const why=xferCheck(t,B); if(why) return `${B.name}: ${why}`;
    if(o.before){ dropStore(); hidden(t,'xfer',B.id); if(sh){ sh.destination=B.name; sh.customer=B.name; } logEvent(site,`${t.id} diarahkan ke ${B.name} (antar-gudang)`,'#2E5BFF',t); return 'ok'; }
    redirectIncoming(t,B); logEvent(site,`${t.id} dialihkan ke ${B.name} sebelum tiba`,'#2E5BFF',t); logEvent(B,`${t.id} dialihkan dari ${site.name} · masuk antrean gerbang`,'#2E5BFF',t); return 'ok'; }
  const st=Store.get('stores',destId); if(!st) return 'Tujuan tidak ditemukan'; if(st===cur&&!t.xfer) return 'ok';
  const by=st.bays[0].truckId; if(by&&by!==t.id) return `${st.name} sedang dipakai ${by}`;
  if(cur&&cur.bays[0].truckId===t.id) cur.bays[0].truckId=null; st.bays[0].truckId=t.id; if(t.xfer) t.xfer=null;
  if(o.enroute){ hidden(t,'pendingDest',st.id); applyRedirect(site,t); } else t.dest=st.id;
  if(sh){ sh.destination=st.name; sh.customer=st.name; sh.storeId=st.id; }
  logEvent(site,`${t.id} diarahkan ke ${st.name}`,'#2E5BFF',t); return 'ok'; }
/* gudang → toko */
function storeTripPath(site,t,st){
  const bay=t.bay, home=site, xRn=(home.gx*PX+PX/2), zS=home.gz*PZ+PZ/2, en=storeEntry(st);
  const pre=toWorld(linePts(bay.x,home.zDock+4,bay.x,home.Zr-RT,0.5).concat(arcPts(bay.x+RT,home.Zr-RT,RT,Math.PI,Math.PI/2,30).slice(1)),home);
  let mid;
  if(Math.abs(xRn-en.x)<1&&Math.abs(zS-en.z)<1) mid=[];
  else { const p=route({x:xRn,z:zS},'N',(n,h)=>n.x===en.x&&n.z===en.z&&(h==='S'||h==='N')); if(!p) return null; mid=routeCorners([{n:{x:xRn,z:zS},h:'E'},...p.slice(1)],'E'); }
  const tail=toWorld(yardTail(st,st.bays[0],en.x-st.ox+7.2),st);
  return polyPath(toLocal(pre.concat(mid,tail),home),4.6);
}
function storeReversePath(home,st){ const b=st.bays[0], zA=yardZ(st); return finalize(toLocal(toWorld(arcPts(b.x+RY,zA-RY,RY,Math.PI/2,Math.PI,30).concat(linePts(b.x,zA-RY,b.x,st.zDock,0.5).slice(1)),st),home)); }
function storePullPath(home,st){ const b=st.bays[0]; return finalize(toLocal(toWorld(linePts(b.x,st.zDock,b.x,st.zDock+4,0.5),st),home)); }
/* toko → gudang (bongkar retur) atau → tol */
function storeExitPts(st){ const b=st.bays[0], zW=st.Zr+4.4, R=7; return toWorld(linePts(b.x,st.zDock+4,b.x,zW-R,0.5).concat(arcPts(b.x-R,zW-R,R,0,Math.PI/2,20).slice(1)),st); }
function storeToHomePath(home,t,st,bay){
  const en=storeEntry(st), hl={x:home.gx*PX-PX/2,z:home.gz*PZ+PZ/2};
  const p=route({x:en.x,z:en.z},'W',(n,h)=>n.x===hl.x&&n.z===hl.z&&(h==='S'||h==='N')); if(!p) return null;
  const mid=routeCorners(p,'E'), tail=toWorld(yardTail(home,bay,home.xL+7.2),home);
  return polyPath(toLocal(storeExitPts(st).concat(mid,tail),home),4.6);
}
function storeToTollPath(home,t,st){
  const en=storeEntry(st), p=route({x:en.x,z:en.z},'W',(n,h)=>n.z===ZHW&&n.x===RX[RX.length-1]&&h!=='W'); if(!p) return null;
  const mid=routeCorners(p,'E'), end=[{x:HWY.xMg0,z:HWY.zE},{x:HWY.xMg1,z:HWY.zEg},{x:HWY.xToll-7,z:HWY.zEg}];   /* v55: pindah ke lajur gardu Gol II–V */
  return polyPath(toLocal(storeExitPts(st).concat(mid,end),home),4.6);
}
/* simulasi toko: forklift toko + konsumsi barang + retur baru */
function simStore(st,dt){ if(st===stores()[0]) factoryTick(dt);   /* v69: proses pabrik ikut tiap langkah simStore pertama (berjalan di semua jalur: aplikasi, pemanasan, uji) */

  refreshCircles(st.forks);
  for(const t of st.trucks){ const h=t.site; t.cw=t.cw||[]; circlesAt(t,t.pos.x+h.ox-st.ox,t.pos.z+h.oz-st.oz,t.heading,t.cw); }
  for(const f of st.forks) forkStep(st,f,dt);
  const d=st.bays[0], t=d.truck; d.doorState=t&&t.state==='store_docked'?'open':'closed';
  for(const sl of st.slots){ const p=sl.data; if(!p||sl.reserved) continue; p.createdT=(p.createdT||0)+dt; if(!p.retur&&p.createdT>14){ deletePallet(p.id); sl.palletId=null; } }
  st._rt=(st._rt||0)+dt; if(st._rt>25){ st._rt=0; const nret=st.slots.filter(s=>s.data&&s.data.retur).length, empty=st.slots.find(s=>!s.occupied&&!s.reserved);
    if(nret<2&&empty){ const p=newPallet(st,RAND,'white',1,{type:'slot',id:empty.id},{retur:true,item:'Retur kardus & palet kosong'}); empty.palletId=p.id; } }
}

/* ==========================================================================
   UJI MANDIRI · pemeriksa invariant keselamatan (KONTEKS-PROYEK.md §11)
   Hanya membaca Store. Dipakai mode ?selftest di browser dan tests/headless-sim.mjs.
   ========================================================================== */
const SAFETY_LABELS={
  truckTruck:'Tabrakan truk–truk', truckCar:'Tabrakan truk–mobil', carCar:'Tabrakan mobil–mobil', forkFork:'Tabrakan forklift–forklift',
  personHit:'Orang tertabrak truk/forklift', crewTouch:'Sopir menyentuh badan truk lain', zebra:'Kendaraan berhenti di atas zebra cross',
  doorsRoad:'Pintu truk dibuka di jalan raya', crossdock:'Cross-dock: truk di dock arah yang salah', cold:'Gudang dingin: palet dipindah sebelum cek suhu',
  redirect:'Truk tiba di tujuan yang salah', crewStall:'Sopir tidak mendekat ke tujuannya > 20 dtk', stuck:'Truk tertahan > 120 dtk',
  teleport:'Truk "diteleport" pengaman macet (> 300 dtk)', gap:'Jarak antre truk < 1,5 m', kpi:'KPI gudang tidak valid (NaN / di luar batas)',
  gateSkip:'Truk sampai di dock tanpa check-in gerbang', gateArm:'Palang gerbang menutup di atas truk', roadQueue:'Truk antre di jalan raya depan gerbang gudang > 45 dtk',
  queueLong:'Truk menunggu di area tunggu > 10 menit',pedHit:'Mobil menyerempet penyeberang jalan',spbu:'SPBU: mobil yang mampir menyerempet orang atau tertahan > 3 menit',pedRed:'Penyeberang di zebra saat kendaraan arahnya hijau', lunch:'Istirahat: >1 forklift istirahat bersamaan atau pekerja tertahan > 30 dtk ke/dari kantin', personStall:'Pejalan kaki tertahan di tempat > 30 dtk (saling tunggu)', wrongSite:'Truk merapat di bay milik gudang lain', jump:'Posisi truk melompat (perpindahan gudang salah hitung)',
  aisleShare:'Forklift dalam bergerak saat picker berada di lorong', rackLoc:'Isi lokasi rak tidak cocok dengan posisi palet', whStall:'Siklus gudang tertahan > 2,5–6 menit (pintu dalam, lorong, picker, atau pallet jack)', sorter:'Mesin gudang: paket sorter hilang/bertumpuk, karung melebihi kapasitas, atau wrapper macet',
  pabrik:'Pabrik: forklift di bak truk yang tidak siap, truk keluar belum penuh/tanpa timbang, truk masuk kawasan tanpa giliran, atau stok barang jadi tidak valid'};
function makeSafetyChecker(){
  const V={}; for(const k in SAFETY_LABELS) V[k]={n:0,ex:[]};
  const bad=(k,msg)=>{ const v=V[k]; v.n++; if(v.ex.length<3&&!v.ex.includes(msg)) v.ex.push(msg); };
  const M={simSec:0,checks:0,maxStuck:0,maxStuckId:'',minGap:Infinity,crossdock:0,cold:0,redirect:0,zebraStops:0,maxQueue:0,maxWait:0,queued:0};
  const prevSt=new Map(), roadT=new Map(), waitT=new Map(), gate0=new Map(), prevW=new Map(), xferDone=new Set(); M.transfers=0; for(const s of Store.all('sites')) gate0.set(s.id,siteGate(s).checked);
  const VX=[],HZ=[]; for(let k=GRID.x0;k<=GRID.x1+1;k++) VX.push((k-0.5)*PX); for(let k=GRID.z0;k<=GRID.z1+1;k++) HZ.push((k-0.5)*PZ);
  const Z0=ROAD/2+0.4, Z1=ROAD/2+2.8, ZW=3.85;
  const onZebra=(x,z)=>{ for(const X of VX){ const dx=Math.abs(x-X); if(dx>Z1+0.1) continue; for(const Z of HZ){ const dz=Math.abs(z-Z); if(dx<=ZW&&dz>=Z0&&dz<=Z1) return true; if(dz<=ZW&&dx>=Z0&&dx<=Z1) return true; } } return false; };
  const onRoad=(x,z)=>VX.some(X=>Math.abs(x-X)<ROAD/2)||HZ.some(Z=>Math.abs(z-Z)<ROAD/2)||Math.abs(z-ZHW)<9;
  const body=(x,z,h,offs)=>offs.map(o=>({x:x+Math.sin(h)*o,z:z+Math.cos(h)*o}));
  const T_OFF=[3.3,2.25,0,-2.15,-3.2], C_OFF=[1.95,0,-1.95];
  const carCirc=c=>[-1.3,0,1.3].map(o=>({x:c.x+Math.sin(c.heading)*o,z:c.z+Math.cos(c.heading)*o,r:0.95}));
  const stopT=new Map(), crewP=new Map(), arrived=new Set(), stuckHit=new Set();
  const MOVING=['inbound','approach','depart','highway','to_store','leave'], ROADST=['inbound','approach','depart','highway','to_store','leave','toll_in','toll_out'];
  let acc=0;
  function check(dt){
    M.checks++;
    const trucks=[...Store.tables.trucks.values()], solid=trucks.filter(t=>t.solid&&t.cwW&&t.state!=='away');
    /* truk–truk (koordinat dunia) */
    for(let i=0;i<solid.length;i++) for(let j=i+1;j<solid.length;j++){ const a=solid[i], b=solid[j]; const ax=a.pos.x+a.site.ox, az=a.pos.z+a.site.oz, bx=b.pos.x+b.site.ox, bz=b.pos.z+b.site.oz;
      if(Math.hypot(ax-bx,az-bz)>9) continue; if(overlapC(a.cwW,b.cwW,-0.25)) bad('truckTruck',`${a.id} × ${b.id} (${a.state}/${b.state})`); }
    /* mobil */
    const cars=[...Store.tables.cars.values()].filter(c=>c.active&&c.wait<=0), cc=cars.map(carCirc);
    for(let i=0;i<cars.length;i++){ for(let j=i+1;j<cars.length;j++){ if(Math.abs(cars[i].x-cars[j].x)>5||Math.abs(cars[i].z-cars[j].z)>5||Math.abs((cars[i].y||0)-(cars[j].y||0))>2.2) continue; if(overlapC(cc[i],cc[j],-0.25)) bad('carCar',`${cars[i].id} × ${cars[j].id}`); }
      if((cars[i].y||0)>2.2) continue;   /* v65: mobil di jembatan layang tidak bisa bertabrakan dengan truk di bawahnya */
      for(const t of solid){ const tx=t.pos.x+t.site.ox, tz=t.pos.z+t.site.oz; if(Math.abs(tx-cars[i].x)>7||Math.abs(tz-cars[i].z)>7) continue; if(overlapC(t.cwW,cc[i],-0.25)) bad('truckCar',`${t.id} × ${cars[i].id}`); } }
    /* v62: SPBU kampung: mobil yang mampir tidak boleh menyerempet orang, dan tidak tertahan > 3 menit (kecuali saat mengisi BBM) */
    for(const c of SPBU.cars){ if(c.sp.w>180) bad('spbu',`${c.id} tertahan di SPBU (${c.sp.ph})`); const k=spCirc(c.x,c.z,c.heading);
      for(const q of city.people){ if(Math.abs(q.pos.x-c.x)>4||Math.abs(q.pos.z-c.z)>4) continue; if(overlapC(k,[{x:q.pos.x,z:q.pos.z,r:0.3}],-0.05)) bad('spbu',`${c.id} × ${q.id}`); } }
    /* per site: forklift, orang, sopir (koordinat lokal site) */
    for(const s of Store.all('sites')){
      const F=s.forks, RC=F.map(f=>circlesAt(f,f.pos.x,f.pos.z,f.heading,[]));   /* badan nyata saja (tanpa lingkaran klaim xh/xc) */
      for(let i=0;i<F.length;i++) for(let j=i+1;j<F.length;j++) if(overlapC(RC[i],RC[j],-0.15)) bad('forkFork',`${F[i].id} × ${F[j].id}`);
      /* catatan: t.cw truk yang sedang di toko ditulis ulang dalam koordinat toko oleh simStore, jadi truk dicek memakai koordinat dunia (cwW) */
      const gapW=(o,x,z)=>{ let m=Infinity; for(const c of o.cwW) m=Math.min(m,Math.hypot(c.x-x,c.z-z)-c.r); return m; };
      for(const p of s.people){ if(!p.cw) continue; const px=p.pos.x+s.ox, pz=p.pos.z+s.oz;
        for(const o of solid){ if(p.plan==='kuli'&&s.kl&&o===s.kl.t&&o.state==='docked'&&p.pos.z>s.zE-0.5) continue;   /* v60: kuli di dalam bak truk karung yang sedang dibongkar */
          if(gapW(o,px,pz)<0.34-0.1) bad('personHit',`${p.name} (${p.role}) × ${o.id}`); }
        F.forEach((o,i)=>{ if(overlapC(p.cw,RC[i],-0.1)) bad('personHit',`${p.name} (${p.role}) × ${o.id}`); }); }
      /* v39: istirahat makan */
      { const nl=F.filter(f=>f.lunch).length, k='L'+s.id, lt=nl>1?(stopT.get(k)||0)+dt:0; stopT.set(k,lt); if(lt>2&&lt-dt<=2) bad('lunch',`${nl} forklift ${s.id} istirahat bersamaan`); if(nl) M.forkLunch=(M.forkLunch||0)+dt;
        for(const p of s.people){ const L=p.lunch, k2='P'+p.id; if(L&&L.phase==='eat'&&!L.seen){ L.seen=1; M.meals=(M.meals||0)+1; }
          const go=L&&L.phase!=='eat'&&p.act[0]&&p.act[0].t==='walk'&&p.v<0.05, w=go?(stopT.get(k2)||0)+dt:0; stopT.set(k2,w); if(w>30&&w-dt<=30) bad('lunch',`${p.name} (${p.role}) tertahan ${L.phase==='go'?'menuju':'dari'} kantin ${s.id}`); } }
      for(const p of s.people){ const k3='W'+p.id, st=p.act[0]&&p.act[0].t==='walk'&&p.v<0.05, w=st?(stopT.get(k3)||0)+dt:0; stopT.set(k3,w); if(w>30&&w-dt<=30) bad('personStall',`${p.name} (${p.role}) ${s.id} · ${p.doing||''}`); }
      for(const t of s.trucks){ const d=t.crew; if(!d||!d.on) continue; const cx=d.x+s.ox, cz=d.z+s.oz;
        for(const o of solid){ if(o===t) continue; if(gapW(o,cx,cz)<-0.05) bad('crewTouch',`sopir ${t.id} (${d.task}/${d.phase}) × ${o.id} (${o.state})`); }
        if(d.route&&d.route.length&&d.v>0.01||(d.route&&d.route.length&&(d.blockT||0)>0)){ const g=d.route[0], key=t.id+':'+g.x.toFixed(1)+','+g.z.toFixed(1), dist=Math.hypot(g.x-d.x,g.z-d.z);
          let r=crewP.get(t.id); if(!r||r.key!==key){ r={key,best:dist,t:0}; crewP.set(t.id,r); }
          if(dist<r.best-0.3){ r.best=dist; r.t=0; } else { r.t+=dt; if(r.t>20){ bad('crewStall',`sopir ${t.id} (${d.task}/${d.phase})`); r.t=0; } } } else crewP.delete(t.id); }
    }
    /* status truk */
    for(const t of trucks){ const s=t.site; if(!s||t.state==='away') { stopT.delete(t.id); continue; }
      const mvF=MOVING.includes(t.state)||(t.state==='factory'&&(t.fp==='drive'||t.fp==='rev'));   /* v70: truk menuju dock pabrik juga dihitung */
      if(mvF&&t.stuck>M.maxStuck){ M.maxStuck=t.stuck; M.maxStuckId=`${t.id} (${t.state})`; }
      if(mvF&&t.stuck>120&&!stuckHit.has(t.id)){ stuckHit.add(t.id); bad('stuck',`${t.id} ${Math.round(t.stuck)} dtk (${t.state})`); }
      if(t.stuck<1) stuckHit.delete(t.id);
      if(t.stuck>299.9&&t.stuck<300.4) bad('teleport',`${t.id} (${t.state})`);
      const wx=t.pos.x+s.ox, wz=t.pos.z+s.oz;
      /* zebra: kendaraan berhenti ≥1 dtk dengan badan di atas zebra */
      if(ROADST.includes(t.state)&&t.v<0.05){ const st=(stopT.get(t.id)||0)+dt; stopT.set(t.id,st); if(st>=1){ M.zebraStops++; if(body(wx,wz,t.heading,T_OFF).some(p=>onZebra(p.x,p.z))) bad('zebra',`${t.id} (${t.state})`); } } else stopT.delete(t.id);
      if(t.doorsT>0.05&&ROADST.includes(t.state)&&body(wx,wz,t.heading,[0,-3.2]).some(p=>onRoad(p.x,p.z))) bad('doorsRoad',`${t.id} (${t.state})`);
      if(t.state==='docked'&&s.profile==='crossdock'&&t.bay){ M.crossdock++; const inb=t.bay.i<xdHalf(s); if((t.mode==='unload')!==inb) bad('crossdock',`${t.id} ${t.mode} di ${t.bay.label}`); }
      if(t.state==='docked'&&s.profile==='cold'&&t.coldCheck>0){ M.cold++; if(t.pending>0||s.forks.some(f=>f.task.includes(t.id))) bad('cold',`${t.id} di ${t.bay.label}`); }
      if(t.state==='store_docked'){ const k=t.id+':'+t.shipmentId; if(!arrived.has(k)){ arrived.add(k); M.redirect++; const sh=t.shipment;
        if(t.dockId!==(Store.get('stores',t.dest)||{bays:[{}]}).bays[0].id||(sh&&sh.storeId&&sh.storeId!==t.dest)) bad('redirect',`${t.id} tiba di ${t.dockId}, seharusnya ${sh&&sh.storeId}`); } }
    }
    for(const c of cars) if(c.v<0.05){ const k='c'+c.id, st=(stopT.get(k)||0)+dt; stopT.set(k,st); if(st>=1&&body(c.x,c.z,c.heading,C_OFF).some(p=>onZebra(p.x,p.z))) bad('zebra',`${c.id}`); } else stopT.delete('c'+c.id);
    /* v38: penyeberang jalan */
    for(const q of city.people){ if(q.plan!=='cross') continue;
      for(const c of cars){ if(Math.abs(c.x-q.pos.x)>3||Math.abs(c.z-q.pos.z)>3) continue; if(carCirc(c).some(k=>Math.hypot(k.x-q.pos.x,k.z-q.pos.z)<k.r+0.3)) bad('pedHit',`${c.id} × ${q.id}`); }
      if(q.xing&&q.v>0.05){ const j=JUNC.get(q.jid), side=q.xing.slice(-1), R=zebraRect(j,side), on=q.pos.x>R.x0+1.2&&q.pos.x<R.x1-1.2&&q.pos.z>R.z0&&q.pos.z<R.z1;
        if(on&&j.sig&&!WX.flash){ const st=ZEB_AX[side]==='H'?j.sig.stateV:j.sig.stateH; if(st==='G') bad('pedRed',`${q.id} di ${q.xing}`); } } }
    /* gerbang & area tunggu */
    for(const s of Store.all('sites')){ const g=siteGate(s), q=queuedCount(s); if(q>M.maxQueue) M.maxQueue=q;
      if(g.armT<0.9){ const ax=g.armX+s.ox, z0=g.zArm0+s.oz, z1=g.zArm1+s.oz;
        for(const t of solid){ if(t.cwW.some(c=>Math.abs(c.x-ax)<c.r&&c.z>z0-c.r&&c.z<z1+c.r)) bad('gateArm',`${t.id} (${t.state}) di ${s.id}`); } } }
    for(const t of trucks){ const s=t.site; if(!s) continue; const ps=prevSt.get(t.id); prevSt.set(t.id,t.state);
      { const wx=t.pos.x+s.ox, wz=t.pos.z+s.oz, pw=prevW.get(t.id); if(pw&&ps&&ps!=='away'&&t.state!=='away'&&Math.hypot(wx-pw.x,wz-pw.z)>6) bad('jump',`${t.id} ${Math.hypot(wx-pw.x,wz-pw.z).toFixed(1)} m (${ps}→${t.state})`); prevW.set(t.id,{x:wx,z:wz}); }
      if((t.state==='docked'||t.state==='reverse'||t.state==='prep')&&t.bay&&t.bay.siteId!==t.siteId) bad('wrongSite',`${t.id} (${t.siteId}) di ${t.bay.id}`);
      if(t.state==='docked'&&t.xferFrom&&!xferDone.has(t.id+t.shipmentId)){ xferDone.add(t.id+t.shipmentId); M.transfers++; }
      if(t.state==='docked'&&ps&&ps!=='docked'&&!t.gateChecked) bad('gateSkip',`${t.id} di ${t.bay&&t.bay.label} (${s.id})`);
      if(t.state==='yard_wait'&&ps!=='yard_wait') M.queued++;
      if(t.state==='approach'&&!t.gated&&t.v<0.05){ const wx=t.pos.x+s.ox, wz=t.pos.z+s.oz, r=(roadT.get(t.id)||0)+dt; roadT.set(t.id,r);
        const g=siteGate(s); if(r>45&&Math.hypot(wx-(g.xc+s.ox),wz-(yardZ(s)+s.oz))<45&&body(wx,wz,t.heading,T_OFF).some(p=>onRoad(p.x,p.z))){ bad('roadQueue',`${t.id} di depan ${s.id}`); roadT.set(t.id,-1e9); } } else if(!(roadT.get(t.id)<0)) roadT.delete(t.id);
      if(t.state==='yard_wait'||t.state==='gate'){ const w=(waitT.get(t.id)||0)+dt; waitT.set(t.id,w); if(w>M.maxWait) M.maxWait=w; if(w>600&&w-dt<=600) bad('queueLong',`${t.id} di ${s.id}`); }
      else if(t.state!=='approach') waitT.delete(t.id); }
    /* v48: siklus gudang ber-rak */
    for(const s of Store.all('sites')){ const k=s.rk; if(!k) continue; const rt=k.rt;
      if(rt.v>0.05||rt.rotating) for(const p of k.pick){ const st=s.rp.pack[p.pack].stand; if(Math.hypot(p.pos.x-st.x,p.pos.z-st.z)>0.35) bad('aisleShare',`${rt.id} × ${p.name} (${p.doing})`); }
      for(const r of s.racks){ if(!r.palletId) continue; const P=Store.get('pallets',r.palletId); if(!P||!P.location||P.location.type!=='rack'||P.location.id!==r.id) bad('rackLoc',`${r.id} → ${r.palletId}`); }
      const tk=(key,cond,lim,msg)=>{ const w=cond?(stopT.get(key)||0)+dt:0; stopT.set(key,w); if(w>lim&&w-dt<=lim) bad('whStall',msg); };
      tk('DM'+s.id,!!k.dm.palletId&&rkFreeLocs(s,k.dm.data).length>0,360,`${s.id} palet menunggu putaway di pintu masuk > 6 mnt`);
      tk('HD'+s.id,!!k.hold,240,`${s.id} forklift dalam memegang lorong > 4 mnt (${rt.task})`);
      for(const p of k.pick) tk('ZW'+p.id,!!p.zw,240,`${p.name} (${s.id}) menunggu lorong > 4 mnt`); }
    for(const P of Store.tables.pallets.values()){ const L=P.location; if(!L||L.type!=='rack') continue; const r=Store.get('racks',L.id); if(!r||r.palletId!==P.id) bad('rackLoc',`${P.id} → ${L.id}`); }
    /* v49: lantai cross-dock: isi slot cocok dengan posisi palet, pintu masuk tidak tertahan, pallet jack tidak macet */
    for(const s of Store.all('sites')){ const X=s.xd; if(!X) continue;
      for(const sl of s.islots){ if(!sl.palletId) continue; const P=Store.get('pallets',sl.palletId); if(!P||!P.location||P.location.type!=='slot'||P.location.id!==sl.id) bad('rackLoc',`${sl.id} → ${sl.palletId}`); }
      const tk=(key,cond,lim,msg)=>{ const w=cond?(stopT.get(key)||0)+dt:0; stopT.set(key,w); if(w>lim&&w-dt<=lim) bad('whStall',msg); }, room=s.islots.some(x=>!x.spot&&!x.palletId);
      for(const d of X.door) if(d.role==='in') tk('XI'+d.id,!!d.palletId&&room,360,`${d.id} palet menunggu disortir > 6 mnt`);
      for(const f of X.jacks) tk('XJ'+f.id,(f.path&&f.v<0.05&&!f.rotating)||(f.q[0]&&f.q[0].t==='wait4'),150,`${f.id} pallet jack tertahan > 2,5 mnt (${f.task})`); }
    for(const P of Store.tables.pallets.values()){ const L=P.location; if(!L||L.type!=='slot') continue; const sl=Store.get('slots',L.id); if(sl&&sl.xd&&sl.palletId!==P.id) bad('rackLoc',`${P.id} → ${L.id}`); }
    /* v49: hub robotik: robot tidak macet, stasiun tidak tertahan, pod yang dibawa punya robot dengan tugasnya */
    for(const s of Store.all('sites')){ const G=s.gtp; if(!G) continue; const tk=(key,cond,lim,msg)=>{ const w=cond?(stopT.get(key)||0)+dt:0; stopT.set(key,w); if(w>lim&&w-dt<=lim) bad('whStall',msg); };
      for(const f of G.bots) tk('GB'+f.id,(f.path&&f.v<0.05&&!f.rotating)||(f.q[0]&&f.q[0].t==='wait4'),150,`${f.id} robot tertahan > 2,5 mnt (${f.task})`);
      for(const st of G.st) tk('GS'+s.id+st.i,!!st.cur,120,`${s.id} ${st.label} dipakai satu robot > 2 mnt`);
      for(const pd of G.pods){ if(!pd.carriedBy) continue; const f=Store.get('forklifts',pd.carriedBy); if(!f||!f.job||f.job.pd!==pd) bad('rackLoc',`${pd.id} dibawa ${pd.carriedBy} tanpa tugas`); } }
    /* v50: sorter paket: tidak ada paket hilang, karung & rol kontainer tidak melebihi kapasitas, wrapper tidak macet */
    /* v69: proses pabrik */
    for(const F of Store.all('factories')){ const P=F.pr; if(!P) continue; const C=F.cfg||FACTORY_CONFIG;
      if(!(P.fg>=0&&P.fg<=C.fgCap)) bad('pabrik',`${F.id} stok barang jadi ${P.fg}`);
      for(const f of P.forks){ if(f.x>=F.x0-3.3) continue; const t=f.tid&&Store.get('trucks',f.tid);
        if(!t||t.state!=='factory'||f.d.truckId!==t.id||t.presence<0.99||t.doorsT<0.9) bad('pabrik',`${f.id} di bak truk yang tidak siap (${t?t.id+' '+t.state+'/'+t.fp:'tanpa truk'})`); } }
    /* v70: satu truk bermanuver di kawasan; truk masuk melewati gerbang kawasan hanya dengan giliran; tidak menunggu di gerbang > 4 mnt */
    { let hold=0; for(const F of Store.all('factories')){ if(F.leaving) hold++; if(F.arriving) hold++; } if(hold>1) bad('pabrik',`${hold} truk memegang giliran kawasan`); }
    for(const t of Store.all('trucks')){ if(t.state!=='factory'||!FAC_GO.includes(t.fp)) continue; const {F}=facDock(t), wx=t.pos.x+t.site.ox;
      if(t.fp!=='drive'||wx>KAWASAN.x0+0.5){ if(!F||F.arriving!==t.id) bad('pabrik',`${t.id} masuk kawasan tanpa giliran (${t.fp})`); }
      const w=t.kwWait?(stopT.get('KW'+t.id)||0)+dt:0; stopT.set('KW'+t.id,w); if(w>240&&w-dt<=240) bad('pabrik',`${t.id} menunggu di gerbang kawasan > 4 mnt`); }
    for(const t of Store.all('trucks')){ if(!t.fromFac||t.state!=='approach') continue;
      if(t.facN!=null&&t.facN<t.total) bad('pabrik',`${t.id} keluar pabrik ${t.facN}/${t.total} palet`);
      if(!t.wbDone&&t.pos.x+t.site.ox<WB.x-6) bad('pabrik',`${t.id} melewati jembatan timbang tanpa ditimbang`); }
    for(const s of Store.all('sites')){ const O=s.so; if(O){ if(O.inducted!==O.sorted+O.rejects+O.belt.length) bad('sorter',`${s.id} paket tidak cocok: ${O.inducted} masuk, ${O.sorted} tersortir, ${O.rejects} no-read, ${O.belt.length} di konveyor`);
        O.sacks.forEach((k,i)=>{ if(k.n>SACK_CAP) bad('sorter',`${s.id} karung ${SORT_DEST[i].name} ${k.n}/${SACK_CAP}`); }); O.cage.forEach((n,i)=>{ if(n>CAGE_CAP) bad('sorter',`${s.id} rol kontainer ${i+1} ${n}/${CAGE_CAP}`); });
        { const B=O.belt.filter(q=>q.st==='belt').sort((a,b)=>a.x-b.x); for(let i=1;i<B.length;i++){ const a=B[i-1], b=B[i]; if(b.x-a.x<0.5) bad('sorter',`${s.id} paket ${a.id} & ${b.id} bertumpuk di konveyor`); } } }
      for(const m of s.machines||[]){ if(m.type!=='wrapper') continue; const w=m.busy?(stopT.get('WR'+m.id)||0)+dt:0; stopT.set('WR'+m.id,w); if(w>60&&w-dt<=60) bad('sorter',`${m.id} wrapper berputar > 60 dtk`); } }
    /* KPI khas gudang: angka harus terhingga dan masuk akal */
    for(const s of Store.all('sites')){ const m=s.metrics; if(!m) continue; const fin=v=>typeof v==='number'&&isFinite(v);
      if(m.hours) for(let h=0;h<24;h++){ const v=kpiHourVal(s,m.hours[h]); if(v!=null&&(!fin(v)||v<(s.profile==='cold'?-25:0)||(s.profile==='cold'&&v>-10))) bad('kpi',`${s.id} jam ${h}: ${v}`); }
      if(s.profile==='cold'&&(!fin(m.temp)||m.temp<-25||m.temp>-10)) bad('kpi',`${s.id} suhu ${m.temp}`);
      if(m.transit) for(const x of m.transit) if(!fin(x.min)||x.min<0) bad('kpi',`${s.id} transit ${x.id} ${x.min}`);
      for(const x of m.dwell) if(!fin(x.min)||x.min<=0) bad('kpi',`${s.id} dwell ${x.id} ${x.min}`);
      if(m.heat){ for(const v of m.heat.g) if(!fin(v)||v<0){ bad('kpi',`${s.id} peta panas`); break; } if(m.util!=null&&!(m.util>=0&&m.util<=1)) bad('kpi',`${s.id} utilisasi ${m.util}`); }
      const k=kpiSummary(s); for(const key in k) if(k[key]!=null&&!fin(k[key])) bad('kpi',`${s.id} ${key}`);
      if(m.dk){ for(let h=0;h<24;h++) for(let i=0;i<m.dk.n;i++){ const v=dockHourPct(m.dk.hours[h],i); if(v!=null&&!(v>=0&&v<=100)) bad('kpi',`${s.id} okupansi bay ${i+1} jam ${h}: ${v}`); }
        for(const x of m.dk.waits) if(!fin(x.min)||x.min<0) bad('kpi',`${s.id} tunggu ${x.id} ${x.min}`);
        const d=dockSummary(s); if(d.occupancyPct!=null&&!(d.occupancyPct>=0&&d.occupancyPct<=100)) bad('kpi',`${s.id} okupansi ${d.occupancyPct}`); } }
    /* jarak antre: truk diam beruntun di jalan */
    const q=solid.filter(t=>t.v<0.05&&ROADST.includes(t.state)&&!TIGHT_STATES.includes(t.state));
    for(let i=0;i<q.length;i++) for(let j=0;j<q.length;j++){ if(i===j) continue; const a=q[i], b=q[j]; if(Math.abs(angDiff(a.heading,b.heading))>0.35) continue;
      const ax=a.pos.x+a.site.ox, az=a.pos.z+a.site.oz, bx=b.pos.x+b.site.ox, bz=b.pos.z+b.site.oz, f=(bx-ax)*Math.sin(a.heading)+(bz-az)*Math.cos(a.heading);
      if(f<=0||f>12) continue; const lat=Math.abs((bx-ax)*Math.cos(a.heading)-(bz-az)*Math.sin(a.heading)); if(lat>1.2) continue;
      const gap=f-(3.42+truckDz(a))-3.24; if(gap<M.minGap) M.minGap=gap; if(gap<1.5) bad('gap',`${a.id} → ${b.id} ${gap.toFixed(2)} m`); }
  }
  return {
    tick(dt){ M.simSec+=dt; acc+=dt; if(acc>=0.25){ check(acc); acc=0; } },
    report(){ const rows=Object.keys(SAFETY_LABELS).map(k=>({id:k,label:SAFETY_LABELS[k],count:V[k].n,ok:V[k].n===0,examples:V[k].ex}));
      return {pass:rows.every(r=>r.ok),rows,metrics:{simMinutes:Math.round(M.simSec/6)/10,checks:M.checks,maxStuckSec:Math.round(M.maxStuck),maxStuckTruck:M.maxStuckId,
        minQueueGapM:M.minGap===Infinity?null:Math.round(M.minGap*100)/100,crossdockChecks:M.crossdock,coldChecks:M.cold,storeArrivals:M.redirect,stoppedChecks:M.zebraStops,
        gateCheckins:Store.all('sites').reduce((n,s)=>n+siteGate(s).checked-gate0.get(s.id),0),queuedTrucks:M.queued,maxQueue:M.maxQueue,maxQueueWaitSec:Math.round(M.maxWait),transfers:M.transfers,meals:M.meals||0,spbu:{served:SPBU.served,liters:SPBU.liters},forkLunchSec:Math.round(M.forkLunch||0),
        warehouse:Store.all('sites').filter(s=>s.rk).map(s=>({site:s.id,putaway:s.rk.putaway,fullPallet:s.rk.retrieve,replen:s.rk.replen,orders:s.rk.orders,lines:s.rk.lines,counts:s.rk.counts||0,wrapped:(s.machines||[]).reduce((n,m)=>n+(m.count||0),0)})).concat(Store.all('sites').filter(s=>s.xd).map(s=>({site:s.id,moves:s.xd.moved,direct:s.xd.direct,floor:xdStock(s)}))).concat(Store.all('sites').filter(s=>s.so).map(s=>({site:s.id,sorter:{inducted:s.so.inducted,sorted:s.so.sorted,noread:s.so.noread,sacksClosed:s.so.sacksDone,sacksShipped:s.so.sent}}))),operatorActions:this.op?{...this.op.n}:null}}; }
  };
}
function selftestInit(opt={}){ setTimeMode(opt.jam&&TIME_MODES[opt.jam]&&opt.jam!=='live'?opt.jam:'siang');
  { const hh=parseFloat(String(opt.jam).replace(',','.')); if(isFinite(hh)&&hh>=0&&hh<24){ Store.clock.base=Store.clock.hour=hh; applyWX(); } } /* jam bebas (mis. 11.8 = 11.48) untuk menguji jendela waktu tertentu */ setWeather(opt.cuaca&&WEATHER[opt.cuaca]?opt.cuaca:'clear',true);
  const C=makeSafetyChecker(); C.op={R:rng((SEED*2654435761+97)>>>0),acc:0,n:{bay:0,incoming:0,xfer:0,store:0,toll:0,fail:0}}; return C; }
/* operator uji: tiap ±12 dtk menjalankan perintah pengguna secara acak (pindah bay, alihkan truk datang ke gudang lain,
   kirim antar-gudang/toko/tol), supaya fitur pengarahan ikut teruji oleh pemeriksa keselamatan */
function selftestOperator(C,dt){ const O=C.op; if(!O) return; O.acc+=dt; if(O.acc<12) return; O.acc=0; const R=O.R;
  { const br=[...Store.tables.trucks.values()].filter(t=>t.broken&&!t.broken.mech); if(br.length&&R()<0.5){ sendMechanic(br[0]); O.n.mech=(O.n.mech||0)+1; return; } }
  const trucks=[...Store.tables.trucks.values()].filter(t=>t.state!=='away'&&t.state!=='parked'), cand=trucks.filter(t=>destOptions(t)); if(!cand.length) return;
  const t=cand[Math.floor(R()*cand.length)], o=destOptions(t), pool=[];
  for(const x of o.bays) if(!x.cur) pool.push(['bay',x.id]); for(const x of o.sites) if(!x.busy&&!x.cur) pool.push([o.before?'xfer':'incoming',x.id]);
  for(const x of o.list) if(!x.busy&&!x.cur&&!o.enroute) pool.push(['store',x.id]); if(o.toll&&(t.dest||t.xfer)) pool.push(['toll','toll']);
  if(!pool.length) return; const [k,id]=pool[Math.floor(R()*pool.length)]; if(setTruckDest(t,id)==='ok') O.n[k]++; else O.n.fail++; }
function selftestStep(dt,C){ tickClock(dt); selftestOperator(C,dt); for(const s of Store.all('sites')) simSite(s,dt); for(const st of stores()) simStore(st,dt); simCity(dt); C.tick(dt); }
/* sidik jari keadaan: sama persis bila seed, durasi & langkah sama (untuk membuktikan simulasi bisa diulang) */
function simFingerprint(){ let h=''; for(const t of Store.tables.trucks.values()) h+=t.id+t.state+t.pos.x.toFixed(2)+t.pos.z.toFixed(2)+t.done; for(const f of Store.tables.forklifts.values()) h+=f.pos.x.toFixed(2)+f.pos.z.toFixed(2); return strHash(h).toString(16); }
