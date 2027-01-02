
/* ==========================================================================
   LAPISAN 3 · TAMPILAN 3D (View3D) — hanya MEMBACA Store
   ========================================================================== */
/* v40: material yang warnanya dari token CSS (tanah, jalan) diperbarui saat tema berganti; noTheme = tidak ikut digelapkan shader tema (marka jalan) */
const THEMED=[];
/* v44: di gaya realistis, warna tanah & jalan tidak ikut token tema UI: aspal, rumput, dan beton tetap sama di tema terang maupun gelap */
const REAL_TOK={'--ground':'#7E9A57','--road':'#7C8089','--road-art':'#5A5E66','--road-toll':'#A9ACAE','--apron':'#C9C3B6'};   /* v54: tol = beton terang, arteri = aspal gelap */
const tokColor=v=>LOOK.real&&REAL_TOK[v]?REAL_TOK[v]:cssVar(v);
function themedMat(v,o={}){ const m=new THREE.MeshStandardMaterial({color:C(tokColor(v)),...o}); m.userData.noTheme=true; THEMED.push({m,v}); return m; }
const noTheme=mesh=>{ mesh.material.userData.noTheme=true; return mesh; };
const View={spinners:[],vapor:[],clutter:[],lampPts:[],nightMats:[],barriers:[],trucks:new Map(),forks:new Map(),people:new Map(),docks:new Map(),slots:new Map(),pallets:new Map(),cars:new Map(),signals:new Map(),sites:new Map(),pickables:[],holds:[]};
/* ---------- renderer ---------- */
await Promise.race([document.fonts.ready, new Promise(r=>setTimeout(r,1500))]);
if(!window.THREE){ $('#loading').textContent=T('Gagal memuat mesin 3D. Muat ulang halaman.'); return; }
const canvas = $('#scene');
/* v58: Mode Ringan = tanpa bayangan, geometri & tekstur lebih kecil (lihat LIGHT di a_core).
   v82: penghalus tepi (MSAA) menyala lagi dan resolusi 1,25×; tanpa itu garis tampak pecah di layar HD+ */
/* v73: Three.js r188 (dulu r128). Semua warna di kode ini sudah diubah ke linear secara eksplisit lewat C()/convertSRGBToLinear,
   jadi konversi otomatis dimatikan. Satuan cahaya baru: intensitas lampu dikali π (LPI) supaya terang adegan sama. */
THREE.ColorManagement.enabled=false; const LPI=Math.PI;
let renderer; try{ renderer=new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:LIGHT.on?'low-power':'default'}); }
catch(_){ $('#loading').textContent=T('Peta 3D butuh browser dengan WebGL 2. Perbarui browser atau nyalakan akselerasi perangkat keras, lalu muat ulang.'); return; }   /* r163+ tidak lagi mendukung WebGL 1 */
const LOWP=LIGHT.on||matchMedia('(pointer: coarse)').matches||innerWidth<820||(navigator.hardwareConcurrency||8)<=4;
renderer.setPixelRatio(Math.min(devicePixelRatio,LIGHT.on?1.25:LOWP?1.5:2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
/* v44: tone mapping filmis di gaya realistis: sorotan matahari tidak "terbakar" putih dan bayangan punya kedalaman */
if(LOOK.real){ renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=0.9; }
renderer.shadowMap.enabled = !LIGHT.on;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(26,1,1,1200);
const isMobile = () => innerWidth <= 820;
function resize(){ const w=innerWidth,h=innerHeight; renderer.setSize(w,h,false); canvas.style.width=w+'px'; canvas.style.height=h+'px'; camera.aspect=w/h; camera.updateProjectionMatrix(); }
resize(); addEventListener('resize',resize);
const C = h => new THREE.Color(h).convertSRGBToLinear();
const hemi = new THREE.HemisphereLight(0xffffff,0xffffff,0.56*LPI); hemi.groundColor=C(0xBFC8EA); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff,0.86*LPI);
sun.castShadow=true; sun.shadow.mapSize.set(LOWP?1024:4096,LOWP?1024:4096); /* desktop: bayangan lebih tajam saat kamera dekat */
Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:200});
sun.shadow.bias=-0.0005; sun.shadow.normalBias=0.03; sun.shadow.radius=LOWP?2:3.5;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight(0xffffff,0.2*LPI); fill.position.set(30,18,-14); scene.add(fill);

let SUN_OFF=[-26,50,20];
const cam = {theta:-Math.PI/4, thetaGoal:-Math.PI/4, phi:0.66, zoom:1, zoomGoal:1, target:new THREE.Vector3(), goal:new THREE.Vector3(), fly:false, flight:null};
let shadowHalf=40;
function applyCam(){
  const dist=82/cam.zoom, c=Math.cos(cam.phi);
  camera.position.set(cam.target.x+Math.sin(cam.theta)*c*dist, Math.sin(cam.phi)*dist, cam.target.z+Math.cos(cam.theta)*c*dist);
  camera.lookAt(cam.target.x,0,cam.target.z);
  sun.position.set(cam.target.x+SUN_OFF[0],SUN_OFF[1],cam.target.z+SUN_OFF[2]); sun.target.position.set(cam.target.x,0,cam.target.z);
  const want=clamp(dist*0.5,18,80);
  if(Math.abs(want-shadowHalf)>3){ shadowHalf=want; Object.assign(sun.shadow.camera,{left:-want,right:want,top:want,bottom:-want}); sun.shadow.camera.updateProjectionMatrix(); }
}

/* ---------- geometry ---------- */
const geoC={};
function gR(w,h,d,r,forceS){
  r=Math.min(r,w/2-0.001,h/2-0.001,d/2-0.001); if(!(r>0.006)||(LIGHT.on&&r<0.12)) r=0;   /* v58: Mode Ringan: sudut membulat kecil jadi tajam (12 vs 108 segitiga) */
  const k=[w,h,d,r,forceS||0].map(n=>(+n).toFixed(3)).join('|'); if(geoC[k]) return geoC[k];
  if(!r) return geoC[k]=new THREE.BoxGeometry(w,h,d);
  const S=forceS||(r>=0.12&&!LOWP?5:3), g=new THREE.BoxGeometry(w,h,d,S,S,S) /* ponsel: sudut besar cukup 3 segmen (108 vs 300 segitiga per kotak) */, p=g.attributes.position, n=g.attributes.normal, uv=g.attributes.uv;
  const tbl=sz=>{const q=sz/2; return S===5?[-q,-q+.586*r,-q+r,q-r,q-.586*r,q]:[-q,-q+r,q-r,q];};
  const tx=tbl(w),ty=tbl(h),tz=tbl(d), hw=w/2-r,hh=h/2-r,hd=d/2-r;
  const ix=(c,sz)=>clamp(Math.round((c/sz+0.5)*S),0,S);
  const v=new THREE.Vector3(), inn=new THREE.Vector3();
  for(let i=0;i<p.count;i++){
    const ax=Math.abs(n.getX(i))>.5?0:Math.abs(n.getY(i))>.5?1:2;
    const su=ax===0?d:w, sv=ax===1?d:h, tu=ax===0?tz:tx, tv=ax===1?tz:ty;
    uv.setXY(i,(tu[clamp(Math.round(uv.getX(i)*S),0,S)]+su/2)/su,(tv[clamp(Math.round(uv.getY(i)*S),0,S)]+sv/2)/sv);
    v.set(tx[ix(p.getX(i),w)],ty[ix(p.getY(i),h)],tz[ix(p.getZ(i),d)]);
    inn.set(clamp(v.x,-hw,hw),clamp(v.y,-hh,hh),clamp(v.z,-hd,hd));
    v.sub(inn); v.divideScalar(v.length()||1);
    n.setXYZ(i,v.x,v.y,v.z); p.setXYZ(i,inn.x+v.x*r,inn.y+v.y*r,inn.z+v.z*r);
  }
  return geoC[k]=g;
}
const gCache={};
const memo=(k,f)=>gCache[k]||(gCache[k]=f());
/* v54.1: jumlah segmen lingkaran dihitung dari jari-jari, bukan angka tetap. Tepi poligon bersisi n menyimpang r·(1−cos(π/n)) dari lingkaran;
   batas RTOL (4 mm desktop, 8 mm LOWP) ≈ di bawah 1 px pada zoom terdekat. s hanya batas bawah. Bola dibatasi lebih rendah karena dipakai
   berskala (kanopi pohon gaya klasik) dan jumlah segitiganya kuadrat. */
const RTOL=LIGHT.on?0.02:LOWP?0.008:0.004, RCAP=LIGHT.on?16:LOWP?28:48, RCAP_S=LIGHT.on?10:LOWP?16:24;
/* v58: Mode Ringan: batas bawah segmen dilonggarkan ke 5, jumlah segmen ditentukan toleransi saja */
const rseg=(r,s=8,cap=RCAP)=>{ if(LIGHT.on) s=Math.min(s,5); r=Math.abs(r); if(!(r>RTOL)) return s; return Math.max(s,Math.min(cap,Math.ceil(Math.PI/Math.acos(1-RTOL/r)))); };
const gCyl=(r,h,s=14)=>{ s=rseg(r,s); return memo('c'+r+'|'+h+'|'+s,()=>new THREE.CylinderGeometry(r,r,h,s)); };
const gCone=(r,h,s=20)=>{ s=rseg(r,s); return memo('k'+r+'|'+h+'|'+s,()=>new THREE.ConeGeometry(r,h,s)); };
const gSph=(r,s=14)=>{ s=rseg(r,s,RCAP_S); return memo('s'+r+'|'+s,()=>new THREE.SphereGeometry(r,s,Math.round(s*0.75))); };
const gIco=(d=1)=>memo('ico'+d,()=>new THREE.IcosahedronGeometry(1,d));
const gPlane=(w,h)=>memo('pl'+w+'|'+h,()=>new THREE.PlaneGeometry(w,h));
const gCylT=(r0,r1,h,s=7)=>{ s=rseg(Math.max(r0,r1),s); return memo('ct'+r0+'|'+r1+'|'+h+'|'+s,()=>new THREE.CylinderGeometry(r0,r1,h,s)); };
/* v44: pohon realistis. Kanopi = beberapa gumpal daun dengan warna sedikit beda (bagian atas lebih terang kena matahari),
   palem untuk deretan tepi jalan. Variasi dari hash posisi, bukan RNG, supaya tidak menggeser urutan acak tata letak */
const TREE_G=[0x4E7E34,0x5A8A3B,0x46702F,0x628E40,0x55813A];
const hsh=(x,z,k=0)=>{ const v=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453; return v-Math.floor(v); };
/* v66: ragam pohon. Sembilan jenis yang umum di Bogor & sekitarnya, dibangun dari beberapa geometri satuan supaya bisa
   dipakai di Parts (kota, gudang, toko) maupun InstancedMesh (pinggiran kota):
     mg mangga/rambutan (kanopi bulat rimbun, pekarangan)   tb trembesi (payung lebar, peneduh jalan & sawah)
     kt ketapang (kanopi bertingkat datar)                   kl kelapa (batang melengkung, pelepah terkulai)
     ps pisang (rumpun batang semu + daun lebar)             bb bambu (rumpun batang ramping, pucuk berbulu)
     cm cemara (kerucut bertingkat)                          fb flamboyan (payung dengan bunga jingga)
     pd perdu/puring (semak rendah, kadang merah-kuning)
   Semua variasi (ukuran, condong, warna, jumlah daun) dari hash posisi, tidak memanggil RNG, jadi tata letak & simulasi tidak bergeser.
   E(geo,warna,x,y,z,ry,rx,sx,sy,sz): rotasi YXZ (arah lalu condong; rx positif = ujung +z turun). */
const HI=!LOWP&&!LIGHT.on;
const TG={ trunk:()=>memo('tgT',()=>new THREE.CylinderGeometry(0.7,1,1,7,1).translate(0,0.5,0)), pole:()=>memo('tgP',()=>new THREE.CylinderGeometry(1,1,1,5,1,true).translate(0,0.5,0)),
  leaf:()=>memo('tgL',()=>new THREE.BoxGeometry(1,1,1).translate(0,0,0.5)), cone:()=>memo('tgC',()=>new THREE.ConeGeometry(1,1,9,1).translate(0,0.5,0)),
  lump:q=>gIco(q?1:0) };
/* v75: kanopi berdaun. Tiap gumpal = inti gelap + kepingan bertekstur daun (alphaTest) yang tersebar di permukaan bola dengan normal
   keluar, jadi cahaya tetap lembut tetapi tepinya bergerigi seperti daun. Geometri bertanda userData.leaf masuk `Parts.leaf` (dirakit jadi
   anak mesh) atau InstancedMesh bermaterial daun. Mode Ringan tetap memakai gumpal polos. Sel atlas: broad daun lebar, fine daun halus
   (bambu/cemara), frond pelepah kelapa, blade daun pisang. */
const LEAFY=LOOK.real&&!LIGHT.on, LEAF_CELL={broad:[0,0],fine:[1,0],frond:[0,1],blade:[1,1]};
const LEAF_TEX=(()=>{ let t=null; return ()=>t||(t=canvasTex(512,512,(x)=>{ const r=rng(7505); x.clearRect(0,0,512,512);
  const leaf=(cx,cy,a,L,w,g)=>{ x.save(); x.translate(cx,cy); x.rotate(a); x.fillStyle=`rgb(${g},${g},${Math.round(g*0.94)})`; x.beginPath(); x.moveTo(0,0); x.quadraticCurveTo(w,-L*0.45,0,-L); x.quadraticCurveTo(-w,-L*0.45,0,0); x.fill(); x.restore(); };
  for(let i=0;i<150;i++){ const a=r()*6.283, d=Math.sqrt(r())*92; leaf(128+Math.cos(a)*d,128+Math.sin(a)*d,a+1.57+(r()-0.5)*1.6,24+r()*16,9+r()*4,Math.round(150+i*0.55+r()*22)); }
  for(let i=0;i<210;i++){ const a=r()*6.283, d=Math.sqrt(r())*84; leaf(384+Math.cos(a)*d,128+Math.sin(a)*d,a+1.57+(r()-0.5)*1.1,30+r()*18,3.2+r()*2,Math.round(150+i*0.4+r()*20)); }
  for(const s of [-1,1]) for(let i=0;i<44;i++){ const v=i/43, y=506-v*236, L=(v<0.12?0.35+v*5.4:1)*(1-Math.pow(v,3)*0.72)*104; leaf(128,y,s*(1.32-v*0.62),L,6.2,Math.round(178+r()*56)); }
  x.fillStyle='rgb(236,232,170)'; x.beginPath(); x.moveTo(124,510); x.lineTo(127,266); x.lineTo(129,266); x.lineTo(132,510); x.fill();
  x.fillStyle='rgb(222,226,206)'; x.beginPath(); x.moveTo(384,508); x.bezierCurveTo(500,470,470,300,384,264); x.bezierCurveTo(298,300,268,470,384,508); x.fill();
  x.strokeStyle='rgba(120,130,90,.35)'; x.lineWidth=2; for(let i=0;i<22;i++) for(const s of [-1,1]){ x.beginPath(); x.moveTo(384,500-i*10.5); x.lineTo(384+s*96,482-i*10.5); x.stroke(); }
  x.globalCompositeOperation='destination-out'; for(let i=0;i<9;i++){ const s=i%2?1:-1, y=300+i*20+r()*8; x.beginPath(); x.moveTo(384+s*100,y); x.lineTo(384+s*(26+r()*20),y+9); x.lineTo(384+s*100,y+6+r()*5); x.fill(); } x.globalCompositeOperation='source-over';
  x.fillStyle='rgb(246,246,206)'; x.fillRect(381,268,6,240); })); })();
const LEAF_U={uT:{value:0},uWd:{value:0}};
const leafMat=inst=>gCache['leafM'+(inst?1:0)]||(gCache['leafM'+(inst?1:0)]=(()=>{ const m=new THREE.MeshStandardMaterial({vertexColors:!inst,map:LEAF_TEX(),alphaTest:0.4,side:THREE.DoubleSide,roughness:.95,metalness:0});
  m.onBeforeCompile=function(sh){ cloudShader.call(this,sh); sh.uniforms.uT=LEAF_U.uT; sh.uniforms.uWd=LEAF_U.uWd;   /* normal selalu menghadap keluar (dua sisi sama terang) + goyangan angin */
    sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);');
    sh.vertexShader='uniform float uT;\nuniform float uWd;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 wp=instanceMatrix[3].xyz; float wh=1.0;\n#else\nvec3 wp=position; float wh=clamp(position.y*0.28,0.0,1.6);\n#endif\ntransformed.xz+=vec2(sin(uT*1.7+wp.x*0.9+wp.z*0.6),cos(uT*1.3+wp.z*0.8-wp.x*0.4))*uWd*wh;'); };
  return m; })());
/* rakit lembar daun: quad [pusat, sumbu u, sumbu v] dengan normal bola/kerucut */
function leafGeo(quads,cell){ const pos=[],nor=[],uv=[],ind=[], [cu,cv]=LEAF_CELL[cell], U=u=>(cu+0.01+u*0.98)/2, V=v=>1-(cv+1-0.01-v*0.98)/2;
  quads.forEach(([c,a,b,nf],i)=>{ for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){ const p=[0,1,2].map(k=>c[k]+a[k]*(u-0.5)+b[k]*(v-0.5)), n=nf(p), l=Math.hypot(...n)||1; pos.push(...p); nor.push(n[0]/l,n[1]/l,n[2]/l); uv.push(U(u),V(v)); } const o=i*4; ind.push(o,o+1,o+2,o,o+2,o+3); });
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ind); g.userData.leaf=true; return g; }
const _lf=(d,r,tilt,sz)=>{ /* quad menghadap arah d (dicondongkan acak), diputar acak */ const n=new THREE.Vector3(d[0]+(r()-0.5)*tilt,d[1]+(r()-0.5)*tilt,d[2]+(r()-0.5)*tilt).normalize(), a=new THREE.Vector3(r()-0.5,r()-0.5,r()-0.5).cross(n).normalize(), b=n.clone().cross(a); return [a.multiplyScalar(sz).toArray(),b.multiplyScalar(sz).toArray()]; };
const gLeafBall=(cell,n)=>memo('lfb'+cell+n,()=>{ const r=rng(75+n), q=[], sz=2.9/Math.sqrt(n)+0.42; for(let i=0;i<n;i++){ const y=1-(i+0.5)/n*1.72, a=i*2.39996, k=Math.sqrt(Math.max(0,1-y*y)), d=[Math.cos(a)*k,y,Math.sin(a)*k], [u,v]=_lf(d,r,1.1,sz*(0.88+r()*0.24)); q.push([d.map(c=>c*0.86),u,v,p=>[p[0],p[1]+0.18,p[2]]]); } return leafGeo(q,cell); });
const gLeafCone=n=>memo('lfc'+n,()=>{ const r=rng(175+n), q=[]; for(let i=0;i<n;i++){ const t=1-Math.sqrt(1-(i+0.5)/n*0.96), a=i*2.39996, R=1-t, d=[Math.cos(a)*0.82,0.5,Math.sin(a)*0.82], [u,v]=_lf(d,r,0.8,(0.5+0.62*R)*(HI?1:1.3)); q.push([[Math.cos(a)*R*0.9,t*0.94+0.02,Math.sin(a)*R*0.9],u,v,p=>[p[0],0.35,p[2]]]); } return leafGeo(q,'fine'); });
/* pelepah/daun panjang: pangkal di 0, ujung di z≈1, naik lalu terkulai; penampang V dangkal */
const gFrond=cell=>memo('lff'+cell,()=>{ const n=HI?6:3, pos=[],nor=[],uv=[],ind=[], [cu,cv]=LEAF_CELL[cell], bl=cell==='blade', Y=t=>(bl?0.42*t-0.62*t*t:0.30*t-0.78*t*t), Zz=t=>t-(bl?0.16:0.24)*t*t*t;
  for(let i=0;i<=n;i++){ const t=i/n, e=1e-3, dy=(Y(t+e)-Y(t))/e, dz=(Zz(t+e)-Zz(t))/e, l=Math.hypot(dy,dz); for(const u of [0,0.5,1]){ pos.push(u-0.5,Y(t)-Math.abs(u-0.5)*(bl?-0.10:0.16),Zz(t)); const nx=(u-0.5)*0.9; nor.push(nx,dz/l,-dy/l); uv.push((cu+0.01+u*0.98)/2,1-(cv+0.99-t*0.98)/2); } }
  for(let i=0;i<n;i++) for(const k of [0,1]){ const o=i*3+k; ind.push(o,o+3,o+4,o,o+4,o+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ind); g.normalizeNormals(); g.userData.leaf=true; return g; });
/* inti gumpal bernormal halus (20 segitiga) & batang dengan pangkal melebar */
const gCore=(d=0)=>memo('lcore'+d,()=>{ const P=new THREE.IcosahedronGeometry(1,d).attributes.position, at=new Map(), pos=[], ind=[]; for(let i=0;i<P.count;i++){ const v=[P.getX(i),P.getY(i),P.getZ(i)], k=v.map(q=>Math.round(q*1e3)).join(); let o=at.get(k); if(o==null){ at.set(k,o=pos.length/3); pos.push(...v); } ind.push(o); }   /* titik dipakai bersama: 42 titik, bukan 240 */
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2)); g.setIndex(ind); return g; });
const gTrunk=q=>gRings('trk',q?[[0,1.75,1.6],[0.05,1.25,1.2],[0.18,1.0,1.0],[0.6,0.86,0.86],[1,0.7,0.7]]:[[0,1.5,1.4],[0.1,1.05,1.05],[1,0.7,0.7]],q?9:6);
const TREE_R={mg:1.7,tb:2.3,kt:1.9,kl:2.5,ps:1.4,bb:1.6,cm:1.2,fb:2.2,pd:0.75};   /* jari-jari tajuk pada skala 1 (untuk cek tabrakan) */
const tShade=(c,f,hu=0)=>{ const k=_tc.set(c); k.offsetHSL(hu,0,f); return k.getHex(); }, _tc=new THREE.Color();
function treeEmit(E,x,z,s,sp,hs,q){ const h=hs(x,z,0), H=k=>hs(x,z,k), L=TG.lump(q), T=LEAFY?gTrunk(q&&HI):TG.trunk(), BR=LEAFY?0x6A5140:0x5A4230, NB=q?(HI?26:12):(HI?14:7);
  const lump=(c,px,py,pz,a,sx,sy,sz,cell='broad',rx=0)=>{ if(!LEAFY||!cell){ E(L,c,px,py,pz,a,rx,sx,sy,sz); return; }
    E(gCore(q&&HI?1:0),tShade(c,-0.055),px,py,pz,a,rx,sx*0.82,sy*0.8,sz*0.82); E(gLeafBall(cell,NB),tShade(c,0.05),px,py,pz,a,rx,sx*1.04,sy*1.08,sz*1.04); };
  const crown=(G,cx,cy,cz,R,n,flat,flower)=>{ /* kanopi: gumpal tengah + n gumpal keliling, atas lebih terang */
    lump(tShade(G,-0.03),cx,cy,cz,h*6,R*0.95,R*0.72*flat,R*0.95);
    for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+h*5, r=R*(0.55+H(i+3)*0.2), k=R*(0.55+H(i+9)*0.18), up=H(i+15);
      lump(flower&&i%2?flower:tShade(G,(up-0.4)*0.09,(H(i+21)-0.5)*0.02),cx+Math.sin(a)*r,cy+(up-0.35)*R*0.45*flat,cz+Math.cos(a)*r,a,k,k*0.8*flat,k); }
    lump(flower?flower:tShade(G,0.06),cx+(H(30)-0.5)*R*0.3,cy+R*0.5*flat,cz+(H(31)-0.5)*R*0.3,h*4,R*0.62,R*0.48*flat,R*0.62); };
  if(sp==='mg'){ const th=1.25*s, G=[0x3C6A2A,0x467530,0x355F27,0x4A7A2E][Math.floor(H(1)*4)];
    E(T,BR,x,0,z,h*6,0,0.16*s,th+0.5*s,0.16*s); if(LEAFY&&q) for(const k of [0,1,2]){ const a=h*6+k*2.1; E(T,BR,x,th*0.72,z,a,0.62+H(k+40)*0.2,0.075*s,1.1*s,0.075*s); } crown(G,x,th+1.05*s,z,1.45*s,5,1,0); return; }
  if(sp==='tb'||sp==='fb'){ const th=2.0*s, G=sp==='fb'?0x4E8236:[0x55873A,0x5D8F3F,0x4C7E35][Math.floor(H(1)*3)], FL=sp==='fb'?[0xE2522B,0xF07A2E][Math.floor(H(2)*2)]:0;
    E(T,BR,x,0,z,0,0,0.2*s,th,0.2*s);
    for(const k of [0,1,2]){ const a=h*6+k*2.1, t=0.55+H(k+40)*0.2; E(T,BR,x,th*0.92,z,a,t,0.1*s,1.35*s,0.1*s); }
    crown(G,x,th+1.15*s,z,1.85*s,7,0.55,FL); return; }
  if(sp==='kt'){ const th=3.0*s, G=[0x4B8A33,0x548F38][Math.floor(H(1)*2)];
    E(T,0x6B5240,x,0,z,0,0,0.13*s,th+0.4*s,0.13*s);
    for(const [k,yy,R] of [[0,th-1.1*s,1.75*s],[1,th-0.25*s,1.35*s],[2,th+0.45*s,0.9*s]]){ const n=k===2?3:4;
      for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+h*7+k, r=R*0.55; lump(H(50+k*5+i)<0.08?0xB5532A:tShade(G,0.025*k),x+Math.sin(a)*r,yy,z+Math.cos(a)*r,a,R*0.62,0.26*s,R*0.62); }
      lump(tShade(G,0.02*k),x,yy+0.05*s,z,h,R*0.55,0.24*s,R*0.55); } return; }
  if(sp==='kl'){ const dir=h*6.283, n=3, segL=(2.0+H(1)*0.8)*s, lean=0.08+H(2)*0.18; let px=x,py=0,pz=z;
    for(let i=0;i<n;i++){ const a=lean*(i+1)*0.55, rr=(0.17-i*0.025)*s; E(T,0x8A7258,px,py,pz,dir,a,rr,segL*1.02,rr); px+=Math.sin(dir)*Math.sin(a)*segL; py+=Math.cos(a)*segL; pz+=Math.cos(dir)*Math.sin(a)*segL; }
    const LF=TG.leaf(), nf=9+Math.floor(H(3)*3);
    if(LEAFY){ const F=gFrond('frond'), n1=q?(HI?17:10):(HI?12:8); for(let i=0;i<n1;i++){ const a=i*2.39996+h*6, lo=i/n1, L=(2.75+H(i+60)*0.5)*s; E(F,tShade(lo>0.86?0x9A8A48:i%2?0x7C9C40:0x8AA848,(H(i+70)-0.5)*0.06),px,py-0.02,pz,a,-0.62+lo*1.15+(H(i+80)-0.5)*0.16,1.25*s,L,L); } }
    else for(let i=0;i<nf;i++){ const a=i/nf*Math.PI*2+h*4, up=-0.25-H(i+60)*0.35, L1=1.45*s, L2=1.55*s, c=tShade(i%2?0x6E8F35:0x7C9C3C,(H(i+70)-0.5)*0.06);
      E(LF,c,px,py,pz,a,up,0.42*s,0.05,L1); const ex=px+Math.sin(a)*Math.cos(up)*L1, ey=py-Math.sin(up)*L1, ez=pz+Math.cos(a)*Math.cos(up)*L1;
      E(LF,tShade(c,-0.02),ex,ey,ez,a,0.55+H(i+80)*0.35,0.36*s,0.05,L2); }
    for(let i=0;i<3;i++){ const a=i*2.1+h; lump(0x7A7A2E,px+Math.sin(a)*0.22*s,py-0.3*s,pz+Math.cos(a)*0.22*s,a,0.17*s,0.19*s,0.17*s,''); } return; }
  if(sp==='ps'){ const LF=TG.leaf(), ns=2+Math.floor(H(1)*2);
    for(let k=0;k<ns;k++){ const a0=h*6+k*2.4, d=k?0.45*s:0, sx=x+Math.sin(a0)*d, sz=z+Math.cos(a0)*d, th=(1.3+H(k+2)*0.6)*s*(k?0.8:1);
      E(T,0x8E9A4C,sx,0,sz,0,0,0.11*s,th,0.11*s);
      if(LEAFY){ for(let i=0;i<7;i++){ const dead=i===6&&H(k+90)<0.6, L=(1.55+H(k*7+i+95)*0.45)*s; E(gFrond('blade'),dead?0xA08A4C:tShade(i%2?0x84B53E:0x95C24C,(H(k*7+i+99)-0.5)*0.06),sx,th-0.05,sz,i*2.39996+a0,dead?1.15:-0.95+i*0.17,0.78*s,L,L); } continue; }
      for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+a0, dead=H(k*7+i+90)<0.14, c=dead?0x9C8A4A:tShade(i%2?0x7DAA3A:0x8DB548,(H(k*7+i+95)-0.5)*0.06);
        if(dead){ E(LF,c,sx,th-0.25*s,sz,a,1.3,0.45*s,0.03,1.1*s); continue; }
        const up=-0.95+H(k*7+i+99)*0.35, L1=0.8*s, L2=1.0*s; E(LF,c,sx,th-0.05,sz,a,up,0.5*s,0.03,L1);
        E(LF,tShade(c,-0.015),sx+Math.sin(a)*Math.cos(up)*L1,th-0.05-Math.sin(up)*L1,sz+Math.cos(a)*Math.cos(up)*L1,a,0.35+H(k*7+i+105)*0.4,0.55*s,0.03,L2); } } return; }
  if(sp==='bb'){ const P=TG.pole(), n=8+Math.floor(H(1)*5);
    lump(0x4C6E2A,x,0.3*s,z,h,0.85*s,0.45*s,0.85*s);
    for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+h*3, r=0.35*s*H(i+5), bx=x+Math.sin(a)*r, bz=z+Math.cos(a)*r, Lp=(5.5+H(i+20)*2.5)*s, t=0.08+H(i+30)*0.2;
      const L1=Lp*0.6, L2=Lp*0.5, t2=t+0.45+H(i+33)*0.3, mx=bx+Math.sin(a)*Math.sin(t)*L1, my=Math.cos(t)*L1, mz=bz+Math.cos(a)*Math.sin(t)*L1;   /* batang bambu melengkung: dua ruas */
      E(P,i%3?0x8FA548:0x7E9440,bx,0,bz,a,t,0.045*s,L1*1.02,0.045*s); E(P,i%3?0x8FA548:0x7E9440,mx,my,mz,a,t2,0.035*s,L2,0.035*s);
      for(const f of [0.35,0.75]){ const fx=mx+Math.sin(a)*Math.sin(t2)*L2*f, fy=my+Math.cos(t2)*L2*f, fz=mz+Math.cos(a)*Math.sin(t2)*L2*f;
        lump(tShade(0x6F9235,(H(i+40)-0.5)*0.08+f*0.03),fx,fy,fz,a,0.42*s,0.75*s,0.42*s,'fine',t2); } } return; }
  if(sp==='cm'){ const C=TG.cone(), G=[0x2F5A34,0x37663A][Math.floor(H(1)*2)];
    E(T,BR,x,0,z,0,0,0.12*s,1.0*s,0.12*s);
    for(const [k,y0,R,Hh] of [[0,0.7*s,1.25*s,2.1*s],[1,1.9*s,0.95*s,1.9*s],[2,3.0*s,0.62*s,1.7*s]]){ E(C,tShade(G,0.03*k-(LEAFY?0.05:0)),x,y0,z,h*5+k,0,R*(LEAFY?0.8:1),Hh,R*(LEAFY?0.8:1)); if(LEAFY) E(gLeafCone(q?(HI?34:16):(HI?20:10)),tShade(G,0.05+0.03*k),x,y0,z,h*5+k,0,R,Hh,R); } return; }
  /* pd: semak / puring */
  const red=H(1)<0.3, G=red?[0xB8452A,0xD9A232,0x9C3B2A][Math.floor(H(2)*3)]:[0x4C7A30,0x557F33][Math.floor(H(2)*2)];
  for(let i=0;i<3;i++){ const a=i*2.1+h*5, r=0.35*s; lump(tShade(G,(H(i+5)-0.5)*0.08),x+Math.sin(a)*r,0.32*s,z+Math.cos(a)*r,a,0.55*s,0.45*s,0.55*s); }
  lump(tShade(G,0.04),x,0.55*s,z,h,0.5*s,0.4*s,0.5*s); }
/* pilih jenis dari konteks + hash. kind lama: 0 = pohon berdaun lebar, 1 = palem/kelapa; boleh juga kode jenis langsung */
const TREE_MIX={broad:[['mg',.3],['tb',.22],['kt',.22],['fb',.08],['cm',.08],['kl',.1]]};
function treePick(mix,h){ let a=0; for(const [k,w] of mix){ a+=w; if(h<a) return k; } return mix[mix.length-1][0]; }
function realTree(P,x,z,s,kind,ox=0,oz=0){ const hs=(a,b,k)=>hsh(a+ox,b+oz,k);
  const sp=typeof kind==='string'?kind:kind===1?'kl':treePick(TREE_MIX.broad,hs(x,z,11));
  /* skala realTree dulu = tajuk ±1,6·s; jenis besar diperkecil sedikit supaya tetap muat di trotoar & halaman */
  const k=sp==='tb'||sp==='fb'?0.82:sp==='kl'?0.95:sp==='cm'?1.05:1;
  treeEmit(leafInto(P),x,z,s*k*1.12,sp,hs,true); }
const leafInto=P=>(g,c,px,py,pz,ry,rx,sx,sy,sz)=>(g.userData.leaf?P.leaf||(P.leaf=new Parts()):P).addR(g,c,px,py,pz,ry,rx,sx,sy,sz);
const gHemi=(r,s=14)=>{ s=rseg(r,s,RCAP_S); return memo('h'+r+'|'+s,()=>new THREE.SphereGeometry(r,s,Math.round(s/2),0,Math.PI*2,0,Math.PI/2)); };
function gCap(r,len,seg=8,rad=12){ rad=rseg(r,rad,RCAP_S); return memo('cap'+r+'|'+len+'|'+seg+'|'+rad,()=>{const pts=[];
  for(let i=0;i<=seg;i++){const a=-Math.PI/2+i/seg*Math.PI/2; pts.push(new THREE.Vector2(Math.max(1e-4,Math.cos(a)*r),-len/2+Math.sin(a)*r));}
  for(let i=0;i<=seg;i++){const a=i/seg*Math.PI/2; pts.push(new THREE.Vector2(Math.max(1e-4,Math.cos(a)*r),len/2+Math.sin(a)*r));}
  return new THREE.LatheGeometry(pts,rad);}); }
function gTire(R,ri,w,c=0.09){ const n=rseg(R,18), K=LIGHT.on?2:6; return memo('tire'+R+'|'+w+'|'+n,()=>{const pts=[], h=w/2;
  pts.push(new THREE.Vector2(ri,-h));
  for(let i=0;i<=K;i++){const a=-Math.PI/2+i/K*Math.PI/2; pts.push(new THREE.Vector2(R-c+Math.cos(a)*c,-h+c+Math.sin(a)*c));}
  for(let i=0;i<=K;i++){const a=i/K*Math.PI/2; pts.push(new THREE.Vector2(R-c+Math.cos(a)*c,h-c+Math.sin(a)*c));}
  pts.push(new THREE.Vector2(ri,h));
  const g=new THREE.LatheGeometry(pts,n); g.rotateZ(Math.PI/2); return g;}); }
const gWheelLo=()=>memo('wlo',()=>{const g=new THREE.CylinderGeometry(0.32,0.32,0.24,rseg(0.32,10)); g.rotateZ(Math.PI/2); return g;});
const gRim=(r,w)=>memo('rim'+r+'|'+w,()=>{const g=new THREE.CylinderGeometry(r,r,w,rseg(r,16)); g.rotateZ(Math.PI/2); return g;});
/* v72: badan kendaraan & tubuh dari profil, bukan tumpukan kotak.
   smoothGeo: segitiga lepas → geometri berindeks dengan normal halus, kecuali di lipatan lebih tajam dari `deg`. */
function smoothGeo(t,deg=36){ const n=t.length/9, fn=new Float32Array(n*3), at=new Map(), cs=Math.cos(deg*Math.PI/180), K=(x,y,z)=>Math.round(x*5e3)+','+Math.round(y*5e3)+','+Math.round(z*5e3);
  for(let i=0;i<n;i++){ const o=i*9, ax=t[o+3]-t[o],ay=t[o+4]-t[o+1],az=t[o+5]-t[o+2],bx=t[o+6]-t[o],by=t[o+7]-t[o+1],bz=t[o+8]-t[o+2];
    fn[i*3]=ay*bz-az*by; fn[i*3+1]=az*bx-ax*bz; fn[i*3+2]=ax*by-ay*bx; for(let k=0;k<3;k++){ const q=K(t[o+k*3],t[o+k*3+1],t[o+k*3+2]); at.has(q)?at.get(q).push(i):at.set(q,[i]); } }
  const pos=[],nor=[],ind=[],seen=new Map(), L=i=>Math.hypot(fn[i*3],fn[i*3+1],fn[i*3+2]);
  for(let i=0;i<n;i++){ const li=L(i); if(li<1e-9) continue; for(let k=0;k<3;k++){ const o=i*9+k*3, q=K(t[o],t[o+1],t[o+2]); let x=0,y=0,z=0;
      for(const f of at.get(q)){ const lf=L(f); if(lf<1e-9) continue; if((fn[f*3]*fn[i*3]+fn[f*3+1]*fn[i*3+1]+fn[f*3+2]*fn[i*3+2])/(lf*li)>=cs){ x+=fn[f*3]; y+=fn[f*3+1]; z+=fn[f*3+2]; } }
      const l=Math.hypot(x,y,z)||1; x/=l; y/=l; z/=l; const w=q+'|'+K(x/50,y/50,z/50); let id=seen.get(w); if(id==null){ id=pos.length/3; seen.set(w,id); pos.push(t[o],t[o+1],t[o+2]); nor.push(x,y,z); } ind.push(id); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2)); g.setIndex(ind); return g; }
/* profil samping [z,y] ditarik sepanjang sumbu x. rows = [{x:y=>x, ins}] urut dari x terkecil; kedua ujung ditutup */
function loftX(pts,rows){ const N=pts.length; let ar=0; for(let i=0;i<N;i++){ const a=pts[i],b=pts[(i+1)%N]; ar+=a[0]*b[1]-b[0]*a[1]; } if(ar<0) pts=pts.slice().reverse();
  const nrm=pts.map((p,i)=>{ const a=pts[(i+N-1)%N],b=pts[(i+1)%N]; const e=(u,v)=>{ const l=Math.hypot(v[0]-u[0],v[1]-u[1])||1; return [-(v[1]-u[1])/l,(v[0]-u[0])/l]; }, m=e(a,p),n=e(p,b); let x=m[0]+n[0],y=m[1]+n[1]; const l=Math.hypot(x,y)||1, c=Math.max(0.5,l/2); return [x/l/c,y/l/c]; });
  const R=rows.map(r=>pts.map((p,i)=>{ const z=p[0]+nrm[i][0]*r.ins, y=p[1]+nrm[i][1]*r.ins; return [r.x(p[1]),y,z]; })), t=[], tri=(a,b,c)=>t.push(...a,...b,...c);
  for(let k=0;k+1<R.length;k++) for(let i=0;i<N;i++){ const j=(i+1)%N, A=R[k][i],B=R[k][j],Cc=R[k+1][j],D=R[k+1][i]; tri(A,D,Cc); tri(A,Cc,B); }
  const cap=THREE.ShapeUtils.triangulateShape(pts.map(p=>new THREE.Vector2(p[0],p[1])),[]), a0=R[0], a1=R[R.length-1];
  for(let [a,b,c] of cap){ const A=pts[a],B=pts[b],Cc=pts[c]; if((B[0]-A[0])*(Cc[1]-A[1])-(B[1]-A[1])*(Cc[0]-A[0])<0) [b,c]=[c,b]; tri(a0[a],a0[b],a0[c]); tri(a1[a],a1[c],a1[b]); }
  return smoothGeo(t); }
/* badan simetris selebar ±hw(y) dengan tepi membulat `bev` */
const gBody=(key,pts,hw,bev=0.05)=>memo('body'+key,()=>{ const f=typeof hw==='function'?hw:()=>hw, st=HI?[0,Math.PI/4,Math.PI/2]:[0,Math.PI/2], e=st.map(a=>({dx:bev*(1-Math.sin(a)),ins:bev*(1-Math.cos(a))}));
  return loftX(pts,bev?[...e.slice().reverse().map(q=>({x:y=>-f(y)+q.dx,ins:q.ins})),...e.map(q=>({x:y=>f(y)-q.dx,ins:q.ins}))]:[{x:y=>-f(y),ins:0},{x:y=>f(y),ins:0}]); });
/* lembar tipis yang menempel di sisi badan (jendela, pilar, garis pintu); s = sisi */
const gSide=(key,pts,hw,s,t=0.02)=>memo('side'+key+s,()=>{ const f=typeof hw==='function'?hw:()=>hw; return loftX(pts,s>0?[{x:y=>f(y)-t,ins:0},{x:f,ins:0}]:[{x:y=>-f(y),ins:0},{x:y=>t-f(y),ins:0}]); });
/* tabung lonjong: rings [y,rx,rz,cz] dari bawah ke atas */
const gRings=(key,rings,n)=>memo('ring'+key+n,()=>{ const t=[], V=(r,k)=>{ const a=k/n*Math.PI*2; return [Math.sin(a)*r[1],r[0],Math.cos(a)*r[2]+(r[3]||0)]; }, tri=(a,b,c)=>t.push(...a,...b,...c);
  for(let i=0;i+1<rings.length;i++) for(let k=0;k<n;k++){ const a=V(rings[i],k),b=V(rings[i],k+1),c=V(rings[i+1],k+1),d=V(rings[i+1],k); tri(a,b,c); tri(a,c,d); }
  const lo=rings[0],hi=rings[rings.length-1], L=[0,lo[0],lo[3]||0],H=[0,hi[0],hi[3]||0]; for(let k=0;k<n;k++){ tri(L,V(lo,k+1),V(lo,k)); tri(H,V(hi,k),V(hi,k+1)); }
  return smoothGeo(t,65); });
/* garis bawah badan dengan lengkung roda: titik dari z0 ke z1 */
function archLine(z0,z1,y,ws,R,wy){ const o=[[z0,y]], n=HI?8:5; for(const w of ws){ const a=Math.asin(clamp((y-wy)/R,-1,1)); for(let k=0;k<=n;k++){ const q=Math.PI-a-(Math.PI-2*a)*k/n; o.push([w+Math.cos(q)*R,wy+Math.sin(q)*R]); } } o.push([z1,y]); return o; }
const lin=(...k)=>y=>{ for(let i=0;i+1<k.length;i++) if(y<=k[i+1][0]) return lerp(k[i][1],k[i+1][1],clamp((y-k[i][0])/(k[i+1][0]-k[i][0]),0,1)); return k[k.length-1][1]; };
function wheelSet(D,xs,zs,r=0.32,w=0.21){ for(const sx of xs) for(const lz of zs){ D(gRim(r,w),0x1D2028,sx,r,lz); D(gRim(r*0.66,w+0.012),0xB9C1D2,sx,r,lz); D(gRim(r*0.2,w+0.03),0x6B7388,sx,r,lz);
    if(HI) for(let k=0;k<5;k++){ const a=k/5*Math.PI*2+0.3; D(gR(0.012,r*0.3,r*0.17,0),0x2A2E3A,sx+Math.sign(sx)*(w/2+0.004),r+Math.cos(a)*r*0.42,lz+Math.sin(a)*r*0.42,a); } } }
/* v72: model kendaraan. B = bagian berwarna badan, D = detail (kaca, lampu, roda). Keduanya (geo,warna,x,y,z,rx) */
const quad=(z0,z1,z2,z3,y0,y1,n=1)=>{ const o=[]; for(let i=0;i<=n;i++) o.push([lerp(z1,z2,i/n),lerp(y0,y1,i/n)]); for(let i=n;i>=0;i--) o.push([lerp(z0,z3,i/n),lerp(y0,y1,i/n)]); return o; };   /* n = titik tengah supaya lembar ikut cembungnya badan */   /* bawah z0..z1, atas z3..z2 */
/* kotak kecil & bola model kendaraan: HP memakai sudut lebih sederhana (selisihnya tidak terlihat pada ukuran layar HP) */
const vR=(w,h,d,r=0)=>HI?gR(w,h,d,r,3):gR(w,h,d,r>=0.14?r:0,3), vS=(r,n)=>HI?gSph(r,n):memo('vs'+r,()=>new THREE.SphereGeometry(r,n,Math.max(4,n-3)));
function modelCar(ty,B,D){ const GL=0x141B30, TRM=0x23262F, W=0xFFFFFF;
  const M=ty==='mpv'?{f:2.12,r:-2.12,w:[1.35,-1.3],hw:lin([0.3,0.84],[0.55,0.87],[0.8,0.87],[1.08,0.82]),R:0.34,hood:[[2.1,0.4],[2.12,0.62],[2.09,0.82],[1.96,0.92],[1.55,1.0],[1.18,1.05]],tail:[[-1.95,1.06],[-2.08,0.98],[-2.12,0.78],[-2.12,0.42],[-2.05,0.27]],
      gl:[[1.24,1.02],[0.5,1.58],[0.32,1.63],[-1.72,1.63],[-1.88,1.56],[-2.06,1.02]],rf:[[0.52,1.6],[0.3,1.69],[-1.72,1.69],[-1.96,1.58],[-1.9,1.55],[-1.7,1.6],[0.34,1.6]],gw:lin([1.02,0.81],[1.63,0.67]),y0:1.02,y1:1.6,pil:[[1.14,1.26,0.5,0.36],[0.14,0.22,0.2,0.12],[-0.84,-0.76,-0.76,-0.84],[-2.08,-1.86,-1.72,-1.9]],dr:[0.86,0.17,-0.8]}
    :{f:1.95,r:-1.95,w:[1.25,-1.25],hw:lin([0.3,0.82],[0.5,0.86],[0.74,0.86],[1.0,0.8]),R:0.32,hood:[[1.93,0.38],[1.95,0.56],[1.92,0.72],[1.8,0.82],[1.42,0.9],[0.95,0.96]],tail:[[-1.6,1.0],[-1.86,0.95],[-1.95,0.82],[-1.95,0.46],[-1.88,0.27]],
      gl:[[1.02,0.93],[0.3,1.4],[0.12,1.45],[-1.2,1.45],[-1.4,1.39],[-1.76,0.96]],rf:[[0.32,1.42],[0.1,1.5],[-1.2,1.5],[-1.5,1.41],[-1.44,1.375],[-1.18,1.42],[0.14,1.42]],gw:lin([0.93,0.79],[1.45,0.62]),y0:0.94,y1:1.42,pil:[[0.92,1.04,0.32,0.18],[-0.3,-0.22,-0.24,-0.32],[-1.78,-1.34,-1.2,-1.42]],dr:[0.7,-0.26,-1.0]};
  const wb=(y)=>M.hw(y);
  B(gBody(ty+'b',[...archLine(M.r+0.09,M.f-0.09,0.26,M.w.slice().reverse(),M.R+0.055,M.R),...M.hood,...M.tail],M.hw,0.06),W,0,0,0);
  D(vR(1.36,0.22,(M.f-M.r)-0.3,0),0x14161D,0,0.36,0);
  D(gBody(ty+'g',M.gl,M.gw,0.05),GL,0,0,0); B(gBody(ty+'r',M.rf,y=>M.gw(y)+0.012,0.03),W,0,0,0);
  for(const s of [-1,1]){ M.pil.forEach((q,i)=>B(gSide(ty+'p'+i,quad(q[0],q[1],q[2],q[3],M.y0,M.y1),y=>M.gw(y)+0.008,s,0.03),W,0,0,0));
    if(HI) M.dr.forEach((z,i)=>D(gSide(ty+'d'+i,quad(z-0.008,z+0.008,z+0.008,z-0.008,0.36,M.y0-0.02,4),y=>wb(y)+0.003,s),0x2A2E3A,0,0,0));
    D(gSide(ty+'s',quad(-(M.w[0]-0.42),M.w[0]-0.42,M.w[0]-0.42,-(M.w[0]-0.42),0.26,0.34),y=>wb(y)+0.012,s,0.05),TRM,0,0,0);
    if(HI) for(const z of [M.dr[1]+0.12,M.dr[2]+0.1]) D(vR(0.025,0.03,0.14,0),0xC9D0DF,s*(wb(0.8)+0.006),M.y0-0.16,z);
    B(vR(0.17,0.12,0.09,0.03),W,s*(M.gw(M.y0)+0.12),M.y0+0.08,M.pil[0][0]-0.16);
    D(vR(0.36,0.13,0.1,0.04),0xF7F9FF,s*0.6,M.y0-0.3,M.f-0.035); D(vR(0.3,0.16,0.08,0.03),0xC9252C,s*0.63,M.y0-0.22,M.r+0.03); }
  D(vR(0.78,0.13,0.05,0.02),TRM,0,M.y0-0.31,M.f-0.005); D(vR(1.3,0.14,0.05,0.03),TRM,0,0.4,M.f-0.02); D(vR(1.36,0.14,0.05,0.03),TRM,0,0.4,M.r+0.02);
  D(vR(0.44,0.12,0.03,0),0xF2F4F8,0,0.53,M.f+0.015); D(vR(0.44,0.12,0.03,0),0xF2F4F8,0,0.62,M.r-0.015);
  wheelSet(D,[-0.75,0.75],M.w,M.R); }
function modelAngkot(B,D){ const W=0xFFFFFF, hw=lin([0.3,0.79],[0.9,0.81],[1.62,0.74]), sd=y=>hw(y)+0.006, GL=0x141B30;
  B(gBody('akb',[...archLine(-1.86,1.82,0.28,[-1.2,1.25],0.36,0.3),[1.92,0.42],[1.93,0.92],[1.86,1.06],[1.6,1.62],[1.42,1.72],[-1.78,1.72],[-1.9,1.6],[-1.93,0.5]],hw,0.07),W,0,0,0);
  D(vR(1.3,0.24,3.4,0),0x14161D,0,0.38,0); D(gBody('akw',[[1.9,1.04],[1.92,1.04],[1.67,1.58],[1.65,1.58]],0.66,0),GL,0,0,0); D(vR(1.24,0.42,0.03,0.05),GL,0,1.32,-1.925);
  for(const s of [-1,1]){ D(gSide('aks0',quad(1.02,1.66,1.44,1.02,1.08,1.54),sd,s),GL,0,0,0); for(const [a,b,i] of [[-0.62,0.02,1],[-1.32,-0.7,2],[-1.78,-1.4,3]]) D(gSide('aks'+i,quad(a,b,b,a,1.08,1.54),sd,s),GL,0,0,0);
    if(s<0) D(gSide('aks4',quad(0.1,0.94,0.94,0.1,1.08,1.54),sd,s),GL,0,0,0);
    D(gSide('akl',quad(-1.86,1.86,1.88,-1.88,0.8,0.92),y=>hw(y)+0.004,s),0xF4F6FB,0,0,0); D(vR(0.14,0.16,0.05,0.02),0x23262F,s*0.9,1.12,1.6);
    D(vR(0.3,0.17,0.06,0.05),0xF7F9FF,s*0.54,0.74,1.93); D(vR(0.14,0.3,0.05,0.02),0xC9252C,s*0.66,0.8,-1.93); }
  for(const [a,b] of [[0.42,0.9],[0.9,1.56]]) D(gSide('akd'+a,quad(0.1,0.94,0.94,0.1,a,b),y=>hw(y)+0.014,1),0x0E1220,0,0,0);   /* dua lembar: sisi badan menekuk di y 0,9 */
  D(vR(0.7,0.12,0.04,0.02),0x23262F,0,0.72,1.94); D(vR(1.5,0.14,0.08,0.04),0x23262F,0,0.44,1.92); D(vR(1.5,0.14,0.08,0.04),0x23262F,0,0.44,-1.92); D(vR(0.42,0.12,0.03,0),0xF2F4F8,0,0.56,1.95);
  D(vR(1.1,0.26,0.07,0.03),0xF4F6FB,0,1.88,1.3); D(vR(0.9,0.11,0.08,0.02),0x1B2340,0,1.88,1.31);
  wheelSet(D,[-0.7,0.7],[1.25,-1.2],0.3); }
function modelPickup(B,D){ const W=0xFFFFFF, hw=lin([0.4,0.83],[0.7,0.85],[1.0,0.82]), gw=lin([1.0,0.79],[1.56,0.64]), GL=0x141B30;
  B(gBody('pkb',[...archLine(0.32,2.48,0.34,[1.6],0.41,0.34),[2.55,0.5],[2.55,0.78],[2.46,0.92],[2.0,1.0],[1.7,1.04],[0.32,1.04]],hw,0.06),W,0,0,0);
  D(gBody('pkg',[[1.78,1.0],[1.12,1.52],[0.98,1.56],[0.44,1.56],[0.36,1.5],[0.34,1.0]],gw,0.04),GL,0,0,0); B(gBody('pkr',[[1.16,1.54],[0.98,1.62],[0.42,1.62],[0.3,1.52],[0.34,1.5],[1.02,1.53]],y=>gw(y)+0.012,0.03),W,0,0,0);
  for(const s of [-1,1]){ B(gSide('pkp0',quad(1.68,1.8,1.12,1.0,1.02,1.54),y=>gw(y)+0.008,s,0.03),W,0,0,0); B(gSide('pkp1',quad(0.33,0.5,0.5,0.37,1.02,1.54),y=>gw(y)+0.008,s,0.03),W,0,0,0);
    D(gSide('pkd',quad(1.18,1.196,1.196,1.18,0.42,1.0,4),y=>hw(y)+0.003,s),0x2A2E3A,0,0,0); D(vR(0.025,0.03,0.14,0),0xC9D0DF,s*0.86,0.88,0.6); B(vR(0.18,0.14,0.09,0.03),W,s*0.9,1.1,1.5);
    B(vR(0.06,0.42,2.4,0.02),W,s*0.83,0.92,-1.0); for(const z of [-0.2,-1.0,-1.8]) B(vR(0.03,0.36,0.05,0),W,s*0.87,0.92,z); D(vR(0.36,0.15,0.08,0.03),0xF7F9FF,s*0.6,0.76,2.53); D(vR(0.12,0.24,0.05,0.02),0xC9252C,s*0.76,0.86,-2.24); }
  B(vR(1.72,0.08,2.45,0.02),W,0,0.7,-1.0); B(vR(1.72,0.42,0.06,0.02),W,0,0.92,-2.2); B(vR(1.72,0.5,0.06,0.02),W,0,0.96,0.2); D(vR(1.2,0.22,4.4,0),0x1B1E27,0,0.45,0.05);
  D(vR(0.8,0.15,0.05,0.02),0x23262F,0,0.74,2.55); D(vR(1.6,0.16,0.08,0.04),0x23262F,0,0.5,2.54); D(vR(0.44,0.12,0.03,0),0xF2F4F8,0,0.5,2.595); D(vR(1.5,0.1,0.08,0.02),0x23262F,0,0.5,-2.24);
  for(let i=0;i<4;i++) D(vR(0.62,0.34,0.75,0.16),0xD9C8A0,-0.38+(i%2)*0.76,0.92,-0.45-Math.floor(i/2)*0.85); for(let i=0;i<2;i++) D(vR(0.62,0.3,0.72,0.14),0xCDB98C,0,1.2,-0.5-i*0.82); D(vR(0.5,0.42,0.42,0.02),0x2F8F4E,0.42,1.0,-1.86);
  wheelSet(D,[-0.74,0.74],[1.6,-1.3],0.34); }
/* motor bebek/matik + pengendara. J = jaket & helm (berwarna), D = sisanya. col = warna bodi motor */
function modelMoto(J,D,col,jc=0xFFFFFF,hc=0xFFFFFF){ const n=HI?10:7;
  D(gBody('mtb',[[0.5,0.95],[0.6,0.62],[0.5,0.4],[0.2,0.3],[-0.12,0.3],[-0.42,0.42],[-0.78,0.7],[-0.8,0.8],[-0.55,0.82],[-0.12,0.76],[0.02,0.42],[0.3,0.4],[0.4,0.62],[0.4,0.95]],0.13,0.045),col,0,0,0);
  D(vR(0.24,0.09,0.72,0.04),0x1B1E27,0,0.85,-0.36); D(vR(0.06,0.5,0.07,0.02),0x9AA3BA,0,0.55,0.62,-0.3); D(vR(0.56,0.045,0.045,0.02),0x23262F,0,1.04,0.4); D(vR(0.2,0.12,0.1,0.04),0xF7F9FF,0,0.92,0.55); D(vR(0.16,0.08,0.05,0.02),0xC9252C,0,0.74,-0.82); D(vR(0.07,0.1,0.5,0.03),0x9AA3BA,0.17,0.34,-0.5);
  for(const lz of [0.68,-0.58]){ D(gRim(0.28,0.1),0x1B1E27,0,0.28,lz); D(gRim(0.19,0.108),0xAEB6C8,0,0.28,lz); D(gRim(0.05,0.13),0x6B7388,0,0.28,lz); }
  J(gRings('mtj',[[0,0.15,0.13],[0.14,0.155,0.13],[0.34,0.19,0.13,0.03],[0.44,0.17,0.11,0.05],[0.5,0.07,0.07,0.06]],n),jc,0,0.88,-0.2,0.12); D(gCyl(0.05,0.1,6),0xC68B5E,0,1.4,-0.06);
  J(vS(0.145,n+2),hc,0,1.52,-0.03); D(vR(0.2,0.09,0.06,0.03),0x141B30,0,1.53,0.095);
  for(const s of [-1,1]){ J(gCap(0.05,0.2,HI?4:2,HI?9:6),jc,s*0.215,1.19,0.0,-0.75); J(gCap(0.044,0.2,HI?4:2,HI?9:6),jc,s*0.225,1.07,0.2,-1.35); D(vS(0.045,5),0xC68B5E,s*0.225,1.05,0.36);
    D(gCap(0.075,0.3,HI?4:2,HI?9:6),0x2B3247,s*0.13,0.87,0.02,1.42); D(gCap(0.06,0.28,HI?4:2,HI?9:6),0x2B3247,s*0.15,0.6,0.2,-0.12); D(vR(0.09,0.07,0.24,0.03),0x1B1E27,s*0.15,0.38,0.24); } }

/* ---------- materials ---------- */
const matC={};
function M(c,rough=.7,em){const k=c+'|'+rough+'|'+em; if(matC[k]) return matC[k];
  const m=new THREE.MeshStandardMaterial({roughness:rough,metalness:0}); m.color=C(c); if(em!=null) m.emissive=C(em); return matC[k]=m;}
const LAMP=[M(0x22C55E,.4,0x16A34A),M(0xF59E0B,.4,0xD97706)];
function RB(p,w,h,d,r,mat,x,y,z,o){o=o||{};const m=new THREE.Mesh(gR(w,h,d,r),typeof mat==='number'?M(mat):mat);m.position.set(x,y,z);
  if(o.rx)m.rotation.x=o.rx; if(o.ry)m.rotation.y=o.ry; if(o.rz)m.rotation.z=o.rz; m.castShadow=o.cast!==false; m.receiveShadow=true; p.add(m); return m;}
const vcC={}; const vcMat=(r,map)=>{const k=r+'|'+(map?map.uuid:'');return vcC[k]||(vcC[k]=new THREE.MeshStandardMaterial({vertexColors:true,roughness:r,metalness:0,map:map||null}));};
const _e=new THREE.Euler(), _q=new THREE.Quaternion(), _v=new THREE.Vector3(), _s=new THREE.Vector3();
/* v44: palet realistis untuk warna "alam & permukaan" yang dipakai di banyak tempat (hanya warna khas tanah/tanaman, bukan putih umum) */
const REAL_PAL=new Map([[0xE9EDF8,0xD4D0C7],[0xE3E8F6,0xC9C5BC],[0xDCF2E5,0x86A85C],[0xF4F6FB,0xE4E1DA],[0xE6EBF6,0xCFCBC3],[0xEEF1F8,0xE2DFD8],
  [0x6BC48C,0x5E8F3E],[0x5AB47C,0x4F8236],[0x4FA872,0x3F7434],[0x5DB57E,0x4A7E37],[0x5FB880,0x557F37],[0x7CCB97,0x6C9447],[0xB58B63,0x7A5B40],[0xA97E58,0x6E5139],
  [0xCDD4E8,0xBDB9B0],[0xC9D1EA,0xB9B5AC],[0xA9C8F5,0x6E9BB0]]);
class Parts{
  constructor(){this.l=[];}
  add(geo,color,x,y,z,ry=0,sx=1,sy=1,sz=1,rx=0,rz=0,su=1,sv=1,uvc=null){
    _e.set(rx,ry,rz); _q.setFromEuler(_e);
    const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),_q.clone(),new THREE.Vector3(sx,sy,sz));
    this.l.push({geo,c:C(LOOK.real?(REAL_PAL.get(color)??color):color),m,su,sv,uvc}); return this;}
  /* rotasi urutan YXZ: putar ke arah ry lalu miring rx (daun palem yang terkulai ke luar) */
  addR(geo,color,x,y,z,ry,rx,sx=1,sy=1,sz=1){ _e.set(rx,ry,0,'YXZ'); _q.setFromEuler(_e); _e.order='XYZ';
    const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),_q.clone(),new THREE.Vector3(sx,sy,sz)); this.l.push({geo,c:C(color),m,su:1,sv:1,uvc:null}); return this; }
  boxc(w,h,d,r,color,x,y,z,uvc,ry=0){return this.add(gR(w,h,d,r),color,x,y,z,ry,1,1,1,0,0,1,1,uvc);}
  geometry(){ this.keep=true; return this.build().geometry; }   /* v58: geometri yang dipakai ulang (InstPool, memo) tidak dibuang salinan CPU-nya */
  box(w,h,d,r,color,x,y,z,ry=0){return this.add(gR(w,h,d,r),color,x,y,z,ry);}
  get empty(){return !this.l.length;}
  build(rough=.75,cast=true,map=null){
    let nv=0,ni=0; for(const p of this.l){nv+=p.geo.attributes.position.count; ni+=p.geo.index?p.geo.index.count:p.geo.attributes.position.count;}
    const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),uvs=new Float32Array(nv*2),ind=new Uint32Array(ni);
    let vo=0,io=0; const v=new THREE.Vector3(), nm=new THREE.Matrix3(), tp=ni>=4500?{o:new Uint32Array(this.l.length+1),b:new Float32Array(this.l.length*6)}:null; let pi=0;   /* v74: batas tiap bagian, dipakai tileInit */
    for(const p of this.l){ const v0=vo; if(tp) tp.o[pi]=io;
      const P=p.geo.attributes.position,N=p.geo.attributes.normal,U=p.geo.attributes.uv; nm.getNormalMatrix(p.m);
      for(let i=0;i<P.count;i++){const o=(vo+i)*3;
        v.fromBufferAttribute(P,i).applyMatrix4(p.m); pos[o]=v.x;pos[o+1]=v.y;pos[o+2]=v.z;
        v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize(); nor[o]=v.x;nor[o+1]=v.y;nor[o+2]=v.z;
        col[o]=p.c.r;col[o+1]=p.c.g;col[o+2]=p.c.b;
        if(p.uvc){uvs[(vo+i)*2]=p.uvc[0]; uvs[(vo+i)*2+1]=p.uvc[1];} else if(U){uvs[(vo+i)*2]=U.getX(i)*p.su; uvs[(vo+i)*2+1]=U.getY(i)*p.sv;}}
      if(p.geo.index){const I=p.geo.index;for(let i=0;i<I.count;i++)ind[io+i]=I.getX(i)+vo;io+=I.count;}
      else{for(let i=0;i<P.count;i++)ind[io+i]=vo+i;io+=P.count;}
      vo+=P.count;
      if(tp){ const B=tp.b, k=pi*6; B[k]=B[k+1]=B[k+2]=1e9; B[k+3]=B[k+4]=B[k+5]=-1e9; for(let i=v0*3;i<vo*3;i+=3) for(let a=0;a<3;a++){ const q=pos[i+a]; if(q<B[k+a]) B[k+a]=q; if(q>B[k+3+a]) B[k+3+a]=q; } }
      pi++;
    }
    if(tp) tp.o[pi]=io;
    const g=new THREE.BufferGeometry(); if(tp) g.userData.tp=tp;
    /* v82: di HP normal 8 bit, warna 16 bit, dan index 16 bit bila cukup (44 → 32 byte per titik); geometri yang dipakai ulang tetap utuh */
    const pk=LOWP&&!this.keep, q4=(T,s,mx)=>{ const o=new T(nv*4); for(let i=0;i<nv;i++){ for(let a=0;a<3;a++) o[i*4+a]=Math.round(clamp(s[i*3+a],-1,1)*mx); o[i*4+3]=mx; } return new THREE.BufferAttribute(o,4,true); };
    g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('normal',pk?q4(Int8Array,nor,127):new THREE.BufferAttribute(nor,3));
    g.setAttribute('color',pk?q4(Uint16Array,col,65535):new THREE.BufferAttribute(col,3)); g.setAttribute('uv',new THREE.BufferAttribute(uvs,2)); g.setIndex(new THREE.BufferAttribute(pk&&nv<65535?new Uint16Array(ind):ind,1));
    g.computeBoundingSphere();
    /* v58: Mode Ringan: gabungan statis tidak pernah dibaca lagi di CPU, jadi salinan JS-nya dibuang setelah dikirim ke GPU */
    if(LIGHT.on&&!this.keep) for(const a of [...Object.values(g.attributes),g.index]) a.onUpload(function(){ if(!g.userData.cpu) this.array=new this.array.constructor(0); });   /* userData.cpu = masih dipakai raycast (tagRef) */
    const m=new THREE.Mesh(g,vcMat(rough,map)); m.castShadow=cast; m.receiveShadow=true;
    if(this.leaf&&!this.keep){ const lm=this.leaf.build(.8,cast); lm.material=leafMat(); lm.receiveShadow=!LOWP; m.add(lm); }   /* v75: daun ikut sebagai anak, jadi sembunyi/tampil & lipat petaknya sama */
    return m;
  }
}
/* ---------- instancing: satu draw call untuk banyak objek sejenis ---------- */
const _hide=new THREE.Matrix4().makeScale(0,0,0), _mA=new THREE.Matrix4(), _cA=new THREE.Color();
const POOLS=[]; let SIGPOOL=null;
/* v74: yang dikirim ke GPU hanya instance yang terlihat. `src`/`srcC` = data asli per slot, `sph` = bola batas (radius 0 = slot kosong/tersembunyi).
   poolCull() (dipanggil renderFrame) menyalin slot yang kena kamera, termasuk yang bayangannya bisa jatuh ke layar, rapat ke depan buffer. */
class InstPool{
  constructor(geo,mat,max,opts={}){ const m=new THREE.InstancedMesh(geo,mat,max); this.src=new Float32Array(max*16); this.sph=new Float32Array(max*4); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if(opts.color){ this.srcC=new Float32Array(max*3).fill(1); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(max*3).fill(1),3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    if(!geo.boundingSphere) geo.computeBoundingSphere(); this.c=geo.boundingSphere.center; this.r=geo.boundingSphere.radius;
    m.castShadow=opts.cast!==false; m.receiveShadow=opts.receive!==false; m.frustumCulled=false; if(opts.order) m.renderOrder=opts.order;
    m.count=0; this.mesh=m; this.max=max; this.n=0; this.free=[]; this.dirty=true; scene.add(m); POOLS.push(this); }
  alloc(){ if(this.free.length) return this.free.pop(); if(this.n>=this.max) return -1; return this.n++; }
  release(i){ if(i<0) return; this.set(i,_hide); this.free.push(i); }
  set(i,m){ if(i<0||i>=this.max) return; const e=m.elements, c=this.c, k=i*4, S=this.sph; this.src.set(e,i*16); this.dirty=true;
    const s=Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10]);
    S[k]=e[0]*c.x+e[4]*c.y+e[8]*c.z+e[12]; S[k+1]=e[1]*c.x+e[5]*c.y+e[9]*c.z+e[13]; S[k+2]=e[2]*c.x+e[6]*c.y+e[10]*c.z+e[14]; S[k+3]=s<1e-10?0:this.r*Math.sqrt(s); }
  color(i,c){ if(i<0||!this.srcC) return; _cA.set(c).convertSRGBToLinear().toArray(this.srcC,i*3); this.dirty=true; }
  flush(){}
  cull(pl,sh){ const m=this.mesh, S=this.sph, M=this.src, C_=this.srcC, A=m.instanceMatrix.array, B=C_&&m.instanceColor.array, k=m.castShadow?sh:0; let n=0;
    for(let i=0;i<this.n;i++){ const r0=S[i*4+3]; if(r0===0) continue; const x=S[i*4],y=S[i*4+1],z=S[i*4+2], r=r0+Math.max(0,y+r0)*k; let ok=true;
      for(let p=0;p<20;p+=4) if(pl[p]*x+pl[p+1]*y+pl[p+2]*z+pl[p+3]<-r){ ok=false; break; }
      if(!ok) continue; for(let a=n*16,b=i*16,e=b+16;b<e;) A[a++]=M[b++]; if(B){ B[n*3]=C_[i*3]; B[n*3+1]=C_[i*3+1]; B[n*3+2]=C_[i*3+2]; } n++; }
    m.count=n; this.dirty=false; if(n){ m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0,n*16); m.instanceMatrix.needsUpdate=true; if(B){ m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(0,n*3); m.instanceColor.needsUpdate=true; } } }
}
const _pl=new Float32Array(20), _plOld=new Float32Array(21);
/* panjang bayangan per meter tinggi benda (0 bila bayangan mati) */
const shadowReach=()=>renderer.shadowMap.enabled&&sun.castShadow?Math.min(6,Math.hypot(SUN_OFF[0],SUN_OFF[2])/Math.max(1,SUN_OFF[1])):0;
function poolCull(fr){ const sh=shadowReach(); let moved=_plOld[20]!==sh; for(let p=0,q=0;p<6;p++){ if(p===4) continue;   /* bidang jauh (ke-4) dilewati */ const P=fr.planes[p]; for(const v of [P.normal.x,P.normal.y,P.normal.z,P.constant]){ if(Math.abs(_plOld[q]-v)>1e-6) moved=true; _pl[q++]=v; } }
  if(moved){ _plOld.set(_pl); _plOld[20]=sh; } for(const p of POOLS) if(p.mesh.visible&&(moved||p.dirty)) p.cull(_pl,sh); else if(moved) p.dirty=true; }
/* v74: gabungan statis yang lebar (jalan, tol, kota, halaman gudang) dipotong per petak: index segitiga di petak yang tidak terlihat tidak dikirim.
   Urutan bagian dipertahankan, jadi marka yang sebidang dengan aspal tetap menang. Tetap satu draw call per mesh. */
const TILE_M=[], TILE_P=40, _tb=new THREE.Box3(), _tm=new THREE.Vector3();
function tileInit(){ const uses=new Map(), L=[]; scene.traverse(o=>{ if(o.isMesh&&o.geometry.userData.tp){ uses.set(o.geometry,(uses.get(o.geometry)||0)+1); L.push(o); } });
  for(const m of L){ const g=m.geometry, tp=g.userData.tp; delete g.userData.tp; if(!tp||uses.get(g)>1||m.isInstancedMesh||g.boundingSphere.radius<30) continue; const np=tp.o.length-1, by=new Map(), key=new Uint16Array(np), box=[];
    for(let i=0;i<np;i++){ const b=tp.b, k=i*6, big=Math.max(b[k+3]-b[k],b[k+5]-b[k+2])>TILE_P*2, id=big?'b'+i:Math.floor((b[k]+b[k+3])/2/TILE_P)+','+Math.floor((b[k+2]+b[k+5])/2/TILE_P);
      let t=by.get(id); if(t==null){ t=box.length; by.set(id,t); box.push(new THREE.Box3()); } key[i]=t; box[t].min.min(_tm.set(b[k],b[k+1],b[k+2])); box[t].max.max(_tm.set(b[k+3],b[k+4],b[k+5])); }
    if(box.length<2) continue; const I=g.index.array, ix=new THREE.BufferAttribute(I.slice(),1); ix.setUsage(THREE.DynamicDrawUsage); g.setIndex(ix); TILE_M.push({m,g,ix,I,o:tp.o,key,box,world:false,vis:new Uint8Array(box.length).fill(1)}); } }
function meshCull(fr){ const sh=shadowReach();
  for(const T of TILE_M){ let o=T.m; while(o&&o.visible) o=o.parent; if(o) continue;   /* tersembunyi */
    if(!T.world){ T.m.updateWorldMatrix(true,false); for(const b of T.box) b.applyMatrix4(T.m.matrixWorld); T.world=true; }
    const k=T.m.castShadow?sh:0; let ch=false; T.box.forEach((b,i)=>{ _tb.copy(b); if(k){ const d=Math.max(0,b.max.y)*k; _tb.min.x-=d; _tb.min.z-=d; _tb.max.x+=d; _tb.max.z+=d; } const v=fr.intersectsBox(_tb)?1:0; if(v!==T.vis[i]){ T.vis[i]=v; ch=true; } });
    if(!ch) continue; const A=T.ix.array, np=T.key.length; let n=0; for(let i=0;i<np;){ if(!T.vis[T.key[i]]){ i++; continue; } const a=T.o[i]; while(i<np&&T.vis[T.key[i]]) i++; const e=T.o[i]; A.set(T.I.subarray(a,e),n); n+=e-a; }
    T.g.setDrawRange(0,n); if(n){ T.ix.clearUpdateRanges(); T.ix.addUpdateRange(0,n); T.ix.needsUpdate=true; } } }
const flushPools=()=>{ for(const p of POOLS) p.flush(); };
const stdMat=(rough=.7,vc=false)=>new THREE.MeshStandardMaterial({roughness:rough,metalness:0,vertexColors:vc});
/* v42.2: logo resmi Lumbung (lencana biru bergelombang + lumbung putih). Tekstur yang memakainya digambar ulang begitu gambar selesai didekode */
const LOGO_SRC='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAMAAABrrFhUAAAAkFBMVEUfaegApO4AP38/f78A/wAMa9b+/v4AAAAUcdrV5fc2hd1up+YAfv5SluLF3PUme9qoyvCMuesAAP+40/MLatUMa9abwu4Ma9YMatUIaNMLatUMatbi7foAVasA//8Af39EjeBBi94NcOBgnuQHdNR9sOkDWdQAAH8AVf8QaeMAP78AW9IAbbYAf78AM5kNcNoMLqeUAAAAMHRSTlMPAwQEAf7/AP7///8C//////8B/y3Q/7BvEk+P/wMBAv////8P/wkCAxAE/wcEBS5drM/CAAAXSElEQVR42uWdCZfjqBGAtUlsISFZp3Xast3tPmZ3k/z/fxckt1schQQIH9PhvSSb2R6366OoiwIc946j25P/qvOmqaqqyev+TwL3wcO54+8iwp6bqlx9jW3b5I9HcD8Ah158Ij26Ali9EAYEQRr8XwAI3KDZUtJfR4/gI/jxAMgs5y0gfq8QPYJun/5oAGSGmy0k/ojADYL0xwII3PdqNTnapn4QgzsAIFLl5bT8RAu2VX4mP/yxvzOEmwNI94P1mx1kgZTVEBu4h2C/D4IuvY5D0P/BIeg68l+flgE5t1/9xPopjz42qGc/M/htAJBvWldS6ydRhG3Zkjgxr8+/3v8M/nyv6zrPm6pt25L85yuCtOc0bgggJcr6dyOu/sgP8SvGR18CBr1clKH8GtvLAnrpR/9XyEr5c2D73AD6uP8/ovgoTLzdehi7TXKcVg7UD+hflM27+5E+MYA0IIHvnoiPePGzNTMyrLM+qIVSNkNw/ZQA0n2vnnUliL86cuL3Y2OKoK2tLAO7ANIu2He99E0rej6UrMGRhUYIVmXu7p8HQEpkD7rhH0Hpie2L17KxeY1MCGxzCzrgLFzrezKCb3v0nzqvSjjqCb31xPCSk8EysEHAWSI99dvPxFlXbS/8C/hdk/XcyLD/CALGAIZKTp331S0SpFy8NZIt5nCzVhlZEvpa9gCVddo9BkAwrPXy211PfU0/WauPTYLDU3T9yP5//VOIhxH6oqmolqqAGYBDenFzKtMVYXH1e/3YTZiEjedtiiSJ+5+j/zwWPEazMBxwzKY/VUnwhikUxc9wGPXDJ0HhWntsMKsGSxeBYyR/rZjgRVgIfRJ6lUdhrI/AwzYXgQGAvZurTf9JnP1Y8HYmCDLGXyzzBI6R/Apr38eiZDsMugh9BN6R9gTnJYvA0df/fH7h+zgDTNxG5ugNEITsIkjvBuBjRv9RFCYx7PWTiXjXf8s0dcBnPMHnvQB0aV0iQOqT7/fOmsguc25eOKM1pyQzJbAkIHR0F0AlLvYim3dnhUKcS1ZOAnzUrh+AJUR0QGhMwNGU/7zll+9OxWyHytFtdCSKVHyNBONXfxin14RfWLRFbd9NDaEuADYAOMZqjtss4RcXCaMeO1qp2qBLbw+gc2taAdCbWuhmRfyLeiSSRdC7AjMCjrkFiGIl5bcnvpBXYjYiTNMbA0jdd6rKG82nuNnbya74HHbGF66qg4kldExjIDTjtLwssS/9MBLJIiCW0ICAo2UCWvBriMluTBK+1c1GQQVX7B7zWb9M6hgqQAhMeZaRFL4vZ9xQeH7xvfKFYt2o2DEzgZHH5/g30nc4cN7BSQGJCRvdliN1AEFKZQGYTXLDO0rP/XovYvdLqkBv59TRsAASBfBe7yw+a4E3kbBfomMLlQEc6DTwldb+aHX/QS8CnsC2IZlBZx9ASrmAWOaJHrEIBAKDEuwPdgF80i7g+OD57xdBPEGAWIIzWQcHiwC69EzVAZJHz79ghoRsc1vVam24igD2dBZA/W5/9bBxYhzR6wpEMB8WOPoxEKUAyeqBg3XFCQI6rvp+ohmn6Kh5gF8lpABe9EgAXDSe+WAvTT3jFJUABPv2+RSAM4Rw3QUNK2EqT3Z0DQDlgnf+6qkIwEowtBMFSwDs2Z2A8ZfGq0cPVHD1U6j0jvos8WAOIGB3AkJJQcbUm0U2LaGs/ljK6+bO/PwzdUDKBW4sxAChtwvtEhC2j2daSZx5+ZmdkMSmAlw0OI4WMhQqE2+CLXgpa/fDBMCByL+CF8ByH/j91ZehBIqzOyFBR+073FrqzHUCMPL7nj0FoL93tsyfAD0o4l5MBauAM5MBlbJa1FILgHfSbR6D7Biq0MccVdgMTABI/+B3guO1rBS1XG03y5QgzGb3Y1tNAIf+oBPzCfRGUGLXdC//SAStA8ypQKcBgCx/biOYln+RBfSz+b4PIwSbaQJgN5EjbYM8txOztmQBTOwoJssMCxL3qikCfVelKoBAUH9W/gXaepzcUfMWhkUrn2u9Y/IVyAxCAA6dMP3stJnXgeZ7houl8SW7g8wkLI0agL14zJP93p6xwQ4VOiMXKwH3W0IqGHJTBQBAGySbdhrbKqTYMxwvjTEZKxtTRmCvYAMCsQ2Mtdq74w2nf6qf0HDjhNLXMhBVwBH0XzjlbCdmi7R6ARfGxkzNePzC23oWAJGf/yi25mCavb7u1npjoRKE0BogALppAAdBfk5vDeWPNNsgLShBDGQt23wGgNAGyk2/qf3Da6PxtsgQQqFALpbGHGb7j2sD5c2W2aT42dpwbI5WVOA0FQkxALg2UKzR7GsU+c6PBSEnBiKBZhLAgesDT2wEKMfNetEwD4tGR4AVAXRBi+TyFybqj5L14mGcIMUigGoKAHcQAFuYCIXQB4e7WylBIgB4aaeMINsGeloenPIuRFK1UvmxZcYnGWvDn/JQOGXrn9liUzQ//deIV/0nzWKheCoUdOAVsDj7V4h8x3lVMBWxvgn67mPJVhOBgAMGwWizUH6subJVrIWxBlD1u0ZoJaU0gPIB4TL5FUIfvu6hcrraNwSwiyg3MAXgBap/G5Q/sZF39zeWlWAMBPzRCsptgPtZvkDJZHiD6Ze49nlwWpsHoxThhBUcAbxvXwAfmBl7X4MI35zdNICEtoJ7OQAETIWmAhwX6rGC8VRPkGKgMCrEgqAGjAA8vfsMllsyBfeprASJaMdQ6UhtwN+jDSjMXIAdXzb/KaqxMZQPChnxGAl+jACyif5D+fTbCmmtxcYhxL2SAaDdYGzQCWo4cX54OyUY+9nY0ngqAyAmAspBgMLSLSJYS6ElrRIbz381Kp6lJvK/rAo4UDNgrOsEsVlOe4l9wH81704UEqQEWAOoZQujYC6A9QAYuu9xmkHlsBAbh9AOIYmFDnPZoB4AbBb60Asd1o9sqVOB29pZMwgCCDUAqEy/gs+IIyO0M0oQAyV2tGXunXGohritEArPGkEFawXG74CdxzeIjTHY08XkxFRFaLwa4Ft15tqhT2aRL+wzwNmcN69TmwfU2SpqkTFXD9Elsa3oP8KF0x9rCYXNHOyEEhRgUwddHQdrgshTsTKGpbwptZ61lrphUQimddtfowrMAHi1HvniJf5Su7GGahSgVYByBBSAYCsCeDPP+w3jG88sNk7mfXTIxALBpA34/n2FwupSnxO1jSKjvyn7oqMojAq0BwFAZxWA8jxmsR3dKRTCNNoifdtBB9oaXQwAWslglktmJVa1HokRACq3Z+5eugbEYCS4EAAY+rx6sPwrkIC2/yhUmmVoQ9GmlzOVNwAAfnfQm3+FZxphkQEAuscvXAnxIJgNLgGg8cW/rVK8EOTkF6XDQTq0/zpG5ECbw/7aFICO6lJWOVZfSpIwslBLV+nG2XLoGQO3xo4K+WahHPpIemRiBKZt88Y01gVALwK6e7z9s0vp/oCxKPqqUBQtFrqvWJa4mrnTQrEuwJmB4BvAB3088M1IA6C6jjSAieWpu9GnFoqlIdoMoL5x0oHaA6AOszkAeiFsPFW8MPngQrlqRf8kyQmcyUuCJgoihelqlcgvJwBaFl4JCtVtsvX6yIRDVwBpOm4L+Cpbo8VsGiuvZRRWQouNDgBfdoTCEVMhygYmagASzbDtBL06hrjGLL3oYg4AHUj79DaJA5iARKXqWpjGbNJKm7/TLa1RkGcBUJ+O6TXwrQEtlEH6CgDm1VONgD9T/ducpjjPAqCsAFMdc76rIUj0GVPHYwt1A6VEwJ8/UDBlaOcB4DW4SeBMrYCpzfFCGvkqHY3hCfgqBypAj3ixtfMA4Apx6whXJVJbiscZAOD0F2ulwRLwFQ+UFDIlmAdAhYPUtF0aJhgfEKr1BxWm1TtIESPlvyX7pfMAqMqIACCgmyRjtZ23ItYKfSZ1INJ5aAFUu1gBQCwFkHZ/jydFxi8zvS0UGW3jgAQivYcmQMMTLQHAKABWd636G3ngKoi0H9owO7oDAhiMYPdvSAHWmk8fmZyM6nUgMnhoxOhQHQigd4N2FMDgpYyBgJH8Jpc4UfFdyARCaepYUABkJsfaM/172gdpRk9L57i5w/bJvxlbgIWHo3THRlsDoH4ZVL47aUfdFekbW4DnBwCbANdhFCAxVoCnBwBXeXLXSSkXANuJnwHgDcpwWvfgwBeG61+T9OQAZAoQOPRhuUIpD/wtASSwBQhc5xP0geEPA+BDuj1cJ+BQeaC/VksDfkMAEgU4uK4DmgCDk1JPDWDUbVYBegAVFAYbXBT01ABGF/DGd0rRAJIFkfZTAxjdO3WE8Lo93kJO4IcBCIH4Dn2dJHfAd1M2P2sJFGAe+NUh0kI24GcZQQQFQdcjlLQNCNcqOyK/H4AQiu+uzaJOA24g4p8EAFwB+ddrNHQcQOVC8Q8CMG500Cvgeq2YQz8gWCwIBZ8XgA9N6/fNeo7k2oDk5wDA0MKmWmXhiyO0VeB5ASSACdh+37TtuDV1fR7W6Dj4bQDEognoHym9douzt+dQexvhDwEwqnVGh4HXe7adjlEBqktF8+bQpwUA3qMwHhxzuAuUqLZOvZTwaQH4UCaYUydG2DeU6LbS5EcAAA7RI+oqEafvDsjhPgKd2wOeF8Cr2O/xMtpA1xFuEQvXRr5w+sLoV3bnPOvf6eYGez/8Dr9mNwTgssfmghR+R0gnIp4EEP/FNcGEf/F//6+Q2zb+K7EMgPKCLXdsrr9LcwWaAWwHQLZCHAHM9koidnedyI9W1gEgIRX8PjDB3qZMH7FAdjRAbITCE90Fl6V3UwB77uAk0yMgO2q2EMAUAUD+WwJoBABp8NmCnkC5NqQAgC44sASw2DhzZwDcIjBIC1UA0E9V0gRY+Y8rqwCwGgDOF8baKqAEgHuvOZz4Q2sAQkUA/2I8wVHbCqgBgISVyG8LwLflge9VlN0qG+uWyBUBiOLK5LcFALpVDwTgftB2MNTNi1UB8AJL5bcFYEzxjzMAWBXINM2gMgDg3XaYtS0AsZjawADcbg/ukqitAXUAcgLh6hYA3sR0uIIBMCrga3ZLaACQEQhXNwGARXMOXaExNE2/l1CNHNsGALfV4tWNARTSZGhUgQaaptg6AIgAXt0IQCLUBF/KFH5hgjk4ofm8sB4AkQBe3QpAJgBA27PkjRH66IzSAVpjADwBvLoVAKgqTN0o57jSNYC1jIAuADYxgrajbUWCaxEAUxRl18B5rJH7WpGAJgCf/xH/VgAw9C1kACQHKGPrAHzxZ/wbAYiheZQC2IPHp1TqQloAfOiH/JsAgJseGhkA+jol6GJiOwAi8HDVLroFgAQMtKQa4KbUHev4RgBkp2S4X2MFgA9/vBzAHrpMxi4A+Skh9vdYARBDXwJBl6kBjhC4oN8CAFZ+jKUEbABIwFTjZVtLn9s7ULVBxYsl9QCw8iecnDQBCwDorItKaumnJwUbQFvB2D4AQX45geUAmKyT3uiUpMMXAP8Y94rtAwDklxJYDOBVaoZyOYA+HRABJJYAsPIXYuZNE1gIQP5QLCrPk2+OAneMx3YAMK/30B/KHDu9LtZlAMKNvNgC3ioLuQGsURVTAIAyqU4yBL5aU5YA4B4fZtM55uVNNQAKfnAewIT8IIEFAPhrHNh0tnK76Wd3jRLiGQCIk1/owis4Agu2x/lLXNgLB1AZHNIJAAcQwHzD1JwGTM4/qAOmAPhrLPj7d3L4dvnRC+RGuyNzDRJz8osEDAH4nPrzD4Vyz40BAMZIKPLUVWBGAzaz8vO+wBDAkZU/42/CqbqDqwyA/kpvizQAsvLi2mW1xAgAZ/7e+F9VBWk6DYCJhfFaeRGot8nJlQmp30KyUQh+gTt3qi5N516fd/8ooW6hudbZzXL5dQjAAE7M/AsX7mwbd+K1Oaos+AImJN7JBoBpY6JMYDNv/4T4vczdj9nX57lWEX9ao/QBzBlTVQKb2b/LtbmiVVWLj+7CABppVWLi7emNFfmVCQAAUDyx09pPPyQ/uATo/nk2f1l7GC0BoNKArkZgM7PXxMtfnd0gdZUAkFiQfoGav+dygyPjr63WaYA2RijDCfn76d+7riIAZm8A2Mb0Esgf+ApDse0UqXzWJDZO/rZ296mrDMBN6TYBcCvb6CHy2w4st38VvPrlAFgzCN8RmETPJT8dsSS88z+krhaALq1LRluhS+09/FQAqGyauegQbXO5+ssAMBnhV30RUIL49Dzyh7LdFSL/p+vqAiCOoOKTbAwgwOhZAEhekbheE6ENoAv+3fLCRaHo6eLo6RQg4eTfuyYA+qS4FKYXhYXg2f0nswBMfKAgvwwAIRCUkLHlEexen8EFeLLy96z8UgD9iwstWHHJZtu7HhgDJKz//3TNAfSJc7OFrBz2nozAGAQy5/zaIEiXAHDTzj230EX4/DrAT2MCE7r6zbysaQJgCCDzVqHy9mACGbh/M+sAFQC4/ZtsebUV1YC7Qxg/nwWo1OSfAUCUgKhRXZUCAm735YFBIXwVdll/pFYAEAQHgqApp+sP3uMiohjcblNcACoA+oMUrntutpMViOxRUTHcBlcpRADqAIhD6BFU/DoIJ2uwd5efviowSAOrAPqjpcQcllPbUOEDxGcsEYY7ICwBGBD8za+D02PNAOOLqN9fBkohgCaAS1hQylfBvRdBlHjrxQqgBaA3BedKTuCeiyAKWfEpC4C27+oKoAdgUAJuGeA7LgIURaeQDJzE3sSRM3UXoA/ATVPmmPmKuXgnvuGM+zgpNvLL+Kn1R52HuQEAl6SYdSkrR93IDPg4nnmGgC6EtjryGwAgy+BXK9uTTdAtpJ/fcopMgkBTAOTzz63MEGaWa2THROEJCqY0SdLg9MYACAG2WsR0EWCLpjBUermEVbtGSwHMAJBFFrRgQmYVgZr4bBsUKs9aCmAIwO3cX6UsKyAICnyMUO+2/PA1xMUwMPlHXwONUH+FxeeDj0bHB5oD6C0hXTcXO7q8LI4zjzsdtfPi5FVtkxjPrv3dJsa8xUHt/uDeBQB37YzOa0G7TRLOMZA+WrbzsqwY7h47QSC3/9WzAAsAcG0Evt57QZvkOMUAfrNuk2A/ml5EjaupAAsAcBfvnPQeWpO2mkg6EohZUVg6lRuk9wOQBvRNjHyPqsKQuAtR/b0iVLKebd117v0ADGYASSvFagjEVhch8tmoutUqcFP3ngD4biKE9R8O85ITYnbhN4KfU4yuoTbQWwNIu4DdN/ETg7fTsoTEB/044swzFB/1jWCBgfzLADDHLK9TSCdunreJhygo8yafldt5HvQDnloHBiLiN4Gu/7MCQOinuhRr8Fs/MJlYhL6/ZHQCCxlTMb7C2kcvRPnbvHa1/Z8dAGnwz1YrA45CVQjyzmT01cy9JaNsq156w+lfDoBwP291awBRWHh6KS6t7ate6KrJ+1HX74MeGq1+OwAGM6BfBYnmqhwYtHRE25u83rPbVguktwGASwo0sr1kp6P+iMx8lb9fFt4hCILDoeu6NF369ZcDINFAvn2xiiD2ATdX5RdtDw6pa3FYANATKA3rfVDckInTT+z8e29xA6uyWwPQl8iqrRkCIfQDQp9tVX9t099gWAHgDl0U25VRSRidrgHgzouBlG8Q/xZzbxPAsHl8rvqF8PKCiKN+eQG8N5rY9ggxhgpmaHgbex+4NxuOrQ/qyJfc501bbi/xSfvlqi+jaSryby5+XGcMJ3061/0NAFwQkFHX52APdijWeVMNFFTF31Z793Bw3d8EwGCmr2v1EOz3+8Fb9z6b/J/gMEzkH3XTbnWm33V/IwDX/dNUxmc/BHHvuZLPaN+njzo8LYC5hdLr9KweoL6+Edzh+9wdwGWluJcGzEn1D1L3hwK4MjjLEKBV9a65wfO7AXAvbbhg9ER8f34f9X8sgIvf7NtwaQYkgGrz1D2k7v8BgAuCIB+Cg2vWMyR9wf2+wmMBXNpw3c8+RKr6Mk89BlR3Gv8D9S+tLHazTokAAAAASUVORK5CYII=';
const LOGO_IMG=new Image(); LOGO_IMG.src=LOGO_SRC;
const logoReady=()=>LOGO_IMG.complete&&LOGO_IMG.naturalWidth>0;
function drawLogo(x,cx,cy,size){ if(logoReady()) x.drawImage(LOGO_IMG,cx-size/2,cy-size/2,size,size); }
function logoTex(w,h,draw){ const t=canvasTex(w,h,draw); if(!logoReady()) LOGO_IMG.addEventListener('load',()=>{ const c=t.image, x=c.getContext('2d'); x.clearRect(0,0,c.width,c.height); draw(x,c.width,c.height); t.needsUpdate=true; },{once:true}); return t; }
/* v58: Mode Ringan menggambar tekstur besar (> 256 px) di kanvas setengah ukuran; fungsi gambar tetap memakai koordinat penuh lewat scale() */
function canvasTex(w,h,draw){const cv=document.createElement('canvas'), k=LIGHT.on&&Math.max(w,h)>256?0.5:1; cv.width=Math.round(w*k);cv.height=Math.round(h*k); const cx=cv.getContext('2d'); if(k<1) cx.scale(k,k); draw(cx,w,h);
  const t=new THREE.CanvasTexture(cv);t.anisotropy=LOWP?2:8;t.colorSpace=THREE.SRGBColorSpace;return t;}
function rr(x,X,Y,W,H,R){x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath();}
const doorMat=new THREE.MeshStandardMaterial({roughness:.6,map:canvasTex(64,128,(x,w,h)=>{x.fillStyle='#E9EDF8';x.fillRect(0,0,w,h);x.fillStyle='#CCD4EC';for(let y=6;y<h;y+=11)x.fillRect(0,y,w,2);})});
const trailerDoorTex=canvasTex(64,128,(x,w,h)=>{x.fillStyle='#E9EDF7';x.fillRect(0,0,w,h);x.fillStyle='#B9C2DC';x.fillRect(18,6,5,h-12);x.fillRect(42,6,5,h-12);x.fillStyle='#D3DAEC';x.fillRect(0,0,w,4);x.fillRect(0,h-4,w,4);});
const trailC={};
/* peta pantulan lingkungan (gradien langit→tanah) untuk cat kendaraan yang mengilap */
let VEH_ENV=null;
function vehEnv(){ if(VEH_ENV) return VEH_ENV;
  const t=canvasTex(256,128,(x,w,h)=>{ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'#FFFFFF'); g.addColorStop(0.42,'#EEF1FF'); g.addColorStop(0.5,'#C9D2F2'); g.addColorStop(0.62,'#A9B4E0'); g.addColorStop(1,'#8E9AD0'); x.fillStyle=g; x.fillRect(0,0,w,h);
    x.fillStyle='rgba(255,255,255,.95)'; x.fillRect(w*0.18,h*0.12,w*0.16,h*0.16); x.fillRect(w*0.62,h*0.18,w*0.1,h*0.1); });
  t.mapping=THREE.EquirectangularReflectionMapping; const pm=new THREE.PMREMGenerator(renderer); VEH_ENV=pm.fromEquirectangular(t).texture; pm.dispose(); return VEH_ENV; }
const gloss=(m,r=0.3,i=0.75)=>{ m.envMap=vehEnv(); m.envMapIntensity=i; m.roughness=r; m.metalness=0.05; return m; };
function trailerTex(car){if(trailC[car.name])return trailC[car.name];
  return trailC[car.name]=(car.name==='Lumbung'?logoTex:canvasTex)(640,256,(x,w,h)=>{x.fillStyle='#F8F9FD';x.fillRect(0,0,w,h);
    { const gr=x.createLinearGradient(0,0,w,0); gr.addColorStop(0,car.cs); gr.addColorStop(1,car.cs); x.fillStyle=gr;
      x.beginPath(); x.moveTo(0,256); x.lineTo(0,200); x.bezierCurveTo(w*0.3,206,w*0.62,176,w,138); x.lineTo(w,256); x.closePath(); x.fill();
      x.globalAlpha=.28; x.beginPath(); x.moveTo(0,192); x.bezierCurveTo(w*0.3,198,w*0.62,166,w,126); x.lineTo(w,136); x.bezierCurveTo(w*0.62,174,w*0.3,204,0,198); x.closePath(); x.fill(); x.globalAlpha=1; }
    if(car.name==='Lumbung') drawLogo(x,72,82,84); /* armada sendiri memakai logo resmi; armada mitra tetap ikon generik */
    else { rr(x,40,50,64,64,14);x.fill();x.strokeStyle='#fff';x.lineWidth=7;x.lineCap='round';x.lineJoin='round';
    x.beginPath();x.moveTo(54,86);x.lineTo(72,71);x.lineTo(90,86);x.stroke();x.beginPath();x.moveTo(59,99);x.lineTo(85,99);x.stroke(); }
    x.fillStyle=car.cs;x.font='800 54px "Plus Jakarta Sans", system-ui, sans-serif';x.textBaseline='middle';x.fillText(car.name,122,78);
    x.fillStyle='#8B93B4';x.font='600 22px "Plus Jakarta Sans", system-ui, sans-serif';x.fillText(T('Kirim cepat, sampai tepat'),124,120);
    x.fillStyle='rgba(255,255,255,.85)';x.font='700 20px "Plus Jakarta Sans", system-ui, sans-serif';x.fillText('lumbung.fusionify.id',40,222);});}
const windowTex=(()=>{const t=canvasTex(64,64,(x,w,h)=>{x.fillStyle='#F4F6FC';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,10,0,48);g.addColorStop(0,'#A9BCEB');g.addColorStop(1,'#8FA6E0');x.fillStyle=g;rr(x,10,12,44,34,4);x.fill();x.fillStyle='rgba(255,255,255,.35)';x.fillRect(12,14,14,30);});
  t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
const blobTex=canvasTex(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(38,50,110,.5)');g.addColorStop(.5,'rgba(38,50,110,.24)');g.addColorStop(1,'rgba(38,50,110,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
const rectTex=canvasTex(256,256,(x)=>{x.shadowColor='rgba(38,50,110,.55)';x.shadowBlur=34;x.shadowOffsetX=1000;x.fillStyle='#000';x.fillRect(46-1000,46,164,164);});
const glowTex=canvasTex(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(46,91,255,.55)');g.addColorStop(.6,'rgba(46,91,255,.2)');g.addColorStop(1,'rgba(46,91,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
const blobC={};
const blobMat=(op,rect)=>{const k=op+'|'+!!rect;return blobC[k]||(blobC[k]=new THREE.MeshBasicMaterial({map:rect?rectTex:blobTex,transparent:true,depthWrite:false,opacity:op,polygonOffset:true,polygonOffsetFactor:-2}));};
const planeG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function blob(p,w,d,x,z,op=1,rect,y=GY+0.02){const m=new THREE.Mesh(planeG,blobMat(op,rect));m.scale.set(w,1,d);m.position.set(x,y,z);m.renderOrder=1;p.add(m);return m;}
class BlobBatch{ constructor(){this.l=[];} add(w,d,x,z,y=GY+0.02,rect){this.l.push([w,d,x,z,y,rect]);}
  build(p){ for(const rect of [false,true]){ const items=this.l.filter(b=>!!b[5]===rect); if(!items.length) continue;
    const pos=[],uv=[],ind=[]; items.forEach((b,i)=>{const [w,d,x,z,y]=b;pos.push(x-w/2,y,z-d/2, x+w/2,y,z-d/2, x+w/2,y,z+d/2, x-w/2,y,z+d/2);uv.push(0,0,1,0,1,1,0,1);const o=i*4;ind.push(o,o+2,o+1,o,o+3,o+2);});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ind);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,blobMat(rect?1:.5,rect));m.renderOrder=1;p.add(m);} } }
function plateTex(text,bg='#16224D'){ return canvasTex(96,80,(x,w,h)=>{ x.fillStyle=bg; rr(x,3,3,w-6,h-6,10); x.fill(); x.strokeStyle='rgba(255,255,255,.35)'; x.lineWidth=3; rr(x,9,9,w-18,h-18,6); x.stroke(); x.fillStyle='#fff'; x.font='800 40px "Plus Jakarta Sans", system-ui, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(T(text),w/2,h/2+2); }); }
function decal(p,tex,w,h,x,y,z,ry=0,rx=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);p.add(m);return m;}
function roofDecal(id){return logoTex(256,320,(x)=>{x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.arc(128,118,104,0,Math.PI*2);x.fill();
  drawLogo(x,128,118,192);
  x.fillStyle='#fff';x.font='800 50px "Plus Jakarta Sans", system-ui, sans-serif';x.textAlign='center';x.fillText(id,128,290);});}
function signTex(id,name){return logoTex(512,160,(x,w,h)=>{x.fillStyle='#FFFFFF';rr(x,4,4,w-8,h-8,18);x.fill();drawLogo(x,74,80,112);
  x.fillStyle='#17204A';x.font='800 46px "Plus Jakarta Sans", system-ui, sans-serif';x.textBaseline='middle';x.fillText('Lumbung',146,64);
  x.fillStyle='#56608A';x.font='600 26px "Plus Jakarta Sans", system-ui, sans-serif';x.fillText(id+' · '+name,148,112);});}

/* ---------- models (hemat draw call) ---------- */
function axleGeo(xo,R=0.42,w=0.32){ return memo('axle'+xo+'|'+R+'|'+w,()=>{ const P=new Parts();
  for(const s of [-1,1]){ P.add(gTire(R,R*0.6,w),0x23262F,s*xo,0,0); P.add(gRim(R*0.6,w*0.86),0xCDD3E3,s*xo,0,0); P.add(gRim(R*0.22,w*0.96),0x7D869E,s*xo,0,0);
    for(let k=0;k<5;k++){ const a=k/5*Math.PI*2; P.add(gR(0.04,R*0.36,0.06,0),0x9AA3BA,s*(xo+w*0.44),Math.cos(a)*R*0.38,Math.sin(a)*R*0.38,0,1,1,1,-a,0); } }
  return P.geometry(); }); }
function makeAxle(xo,R,w,mat){ const ax=new THREE.Group(), spin=new THREE.Mesh(axleGeo(xo,R,w),mat); spin.castShadow=true; ax.add(spin); ax.userData.spin=spin; return ax; }
function cloneMats(root,skip){
  const map=new Map(), list=[];
  const cl=m=>{ if(!map.has(m)){ const c=m.clone(); map.set(m,c); list.push(c);} return map.get(m); };
  root.traverse(o=>{ if(!o.isMesh||(skip&&skip(o))) return; o.material=Array.isArray(o.material)?o.material.map(cl):cl(o.material); });
  return list;
}
const WHITE_UV=[0.03,0.97];
/* v51: bodi truk per kelas. `dz` menggeser kabin & semua elemen depan (truk pendek = bak dipendekkan dari depan), pintu belakang tetap di z −3,2.
   Tronton wingbox: balok engsel di tengah atap + sambungan sayap di tepi atas dinding samping. */
function truckBodyGeo(car,cls='tronton'){ return memo('truckbody'+car.name+'|'+cls,()=>{
  const C=TRUCK_CLASS[cls]||TRUCK_CLASS.tronton, dz=C.dz, P=new Parts(), cab=car.cab, dk=0x2A2E3A, gl=0x1B2340, W=WHITE_UV, b=(w,h,d,r,c,x,y,z,ry=0)=>P.boxc(w,h,d,r,c,x,y,z,W,ry);
  const bf=1.7+dz, BL=bf+3.2, bc=(bf-3.2)/2, chL=6.0+dz;
  b(1.22,0.28,chL,0.08,dk,0,0.62,dz/2);
  /* v72: kabin cab-over dari profil samping: kaca depan miring, lengkung roda, visor, tangga, spion bertangkai, bemper berlapis */
  const c=(g,cl,x=0,y=0,z=0,rx=0)=>P.add(g,cl,x,y,z,0,1,1,1,rx,0,1,1,W), Z=dz, TW=C.tire||0.42, hw=lin([0.6,0.98],[1.0,1.0],[1.5,1.0],[2.44,0.93]);
  c(gBody('tcab'+TW,[...archLine(1.86,3.36,0.62,[2.72],TW+0.1,TW),[3.4,0.8],[3.41,1.4],[3.27,2.2],[3.17,2.38],[3.0,2.45],[1.96,2.45],[1.86,2.36]],hw,0.07),cab,0,0,Z);
  c(gBody('tws',[[3.4,1.44],[3.425,1.44],[3.29,2.2],[3.265,2.2]],0.87,0),gl,0,0,Z); c(gBody('tvis',[[3.2,2.27],[3.44,2.2],[3.45,2.23],[3.22,2.36]],0.88,0.01),0x2A2E3A,0,0,Z);
  for(const wx of [-0.42,0.3]) b(0.022,0.022,0.02,0,dk,wx,1.47,3.44+dz), c(gR(0.018,0.44,0.014,0),0x0C0F18,wx+0.12,1.63,3.415+dz,-0.175);
  for(const s of [-1,1]){ c(gSide('tsw',quad(2.24,3.32,3.21,2.24,1.5,2.18),y=>hw(y)+0.006,s,0.03),gl,0,0,Z); c(gSide('tsl',quad(2.2,2.216,2.216,2.2,0.72,2.3,6),y=>hw(y)+0.006,s,0.03),0x2A2E3A,0,0,Z);
    b(0.4,0.2,0.07,0.05,0xF5F7FF,s*0.7,1.0,3.41+dz); b(0.14,0.16,0.06,0.03,0xFFB21A,s*0.92,1.0,3.41+dz); b(0.6,0.03,0.05,0,0x2A2E3A,s*0.72,1.13,3.41+dz);
    b(0.1,0.42,0.17,0.04,dk,s*1.17,1.86,3.2+dz); b(0.1,0.18,0.15,0.04,dk,s*1.17,1.5,3.2+dz); for(const y of [1.42,2.08]) b(0.2,0.03,0.03,0,dk,s*1.06,y,3.2+dz);
    b(0.24,0.05,0.42,0.02,0x3A3F4E,s*0.95,0.5,2.12+dz); if(C.rear.length>1) b(0.4,0.07,1.95,0.03,dk,s*0.81,0.92,-1.96); else b(0.4,0.06,1.0,0.03,dk,s*0.81,0.9,C.rear[0]);
    b(0.3,0.34,0.03,0,0x14161D,s*0.81,0.46,-2.98);
    if(bf-0.4>1.35-0.38) c(gRim(0.19,0.36),0xC3CADC,s*0.78,0.66,Math.min(1.35,bf-0.9)), c(gR(0.36,0.3,0.6,0.1),0xC3CADC,s*0.78,0.66,Math.min(1.35,bf-0.9));
    const g0=C.rear[0]+TW+0.18, g1=Math.min(1.35,bf-0.9)-0.4; if(g1-g0>0.4) for(const y of [0.5,0.72]) b(0.035,0.07,g1-g0,0.01,0xC3CADC,s*0.96,y,(g0+g1)/2);
    for(let z=-2.95;z<bf-0.2;z+=0.62) b(0.012,0.05,0.3,0,Math.round((z+3)/0.62)%2?0xF4F6FB:0xD8343B,s*0.995,0.9,z);
    b(0.2,0.12,0.05,0.03,0xE5484D,s*0.82,0.82,-3.24); }
  b(1.06,0.46,0.06,0.05,0x1B1E27,0,1.12,3.4+dz); for(const y of [0.96,1.06,1.16,1.26]) b(0.96,0.035,0.03,0,0x6B7388,0,y,3.435+dz); b(0.34,0.08,0.03,0.02,0xF5F7FF,0,1.4,3.425+dz);
  c(gBody('tbmp',[[3.3,0.4],[3.46,0.42],[3.53,0.52],[3.53,0.78],[3.46,0.86],[3.3,0.86]],1.0,0.05),0xDCE1EE,0,0,Z); b(1.3,0.16,0.03,0.02,0x23262F,0,0.56,3.525+dz); b(0.5,0.13,0.02,0,0xF2F4F8,0,0.74,3.54+dz); for(const s of [-1,1]) b(0.2,0.1,0.03,0.02,0xF5F7FF,s*0.8,0.58,3.525+dz);
  if(!C.bak&&!C.reefer) c(gBody('tdef',[[1.98,2.42],[3.0,2.42],[2.9,2.56],[2.5,2.94],[2.14,3.16],[1.98,3.18]],lin([2.42,0.86],[3.18,0.78]),0.06),cab,0,0,Z);
  b(1.96,0.14,0.16,0.05,0x3A3F4E,0,0.7,-3.18); b(0.46,0.13,0.02,0,0xF2F4F8,0,0.62,-3.27); b(1.98,0.18,BL+0.05,0.05,0xCBD2E5,0,0.86,bc);
  if(C.bak){   /* v60: bak kayu terbuka khas truk karung (dinding papan hijau, lis kuning, lantai papan, terpal tergulung di dinding depan) */
    const PT=0x2F7D57, PD=0x23593E, TR=0xF2C230, WD=0x9B6B3D, BH=0.78, yb=0.95;
    b(1.96,0.04,BL,0,WD,0,yb+0.02,bc); for(let x=-0.75;x<0.8;x+=0.5) b(0.02,0.012,BL,0,0x7A5230,x,yb+0.045,bc);
    for(const sx of [-1,1]){ b(0.07,BH,BL,0.02,PT,sx*0.955,yb+BH/2,bc); for(let k=1;k<4;k++) b(0.076,0.025,BL,0,PD,sx*0.956,yb+k*BH/4,bc);
      b(0.09,0.06,BL+0.02,0.02,TR,sx*0.955,yb+BH+0.03,bc); for(const zz of [bc-BL/2+0.05,bc,bc+BL/2-0.05]) b(0.1,BH+0.07,0.08,0.02,PD,sx*0.965,yb+(BH+0.07)/2,zz); }
    b(1.98,BH+0.55,0.08,0.02,PT,0,yb+(BH+0.55)/2,bf); b(2.0,0.07,0.1,0.02,TR,0,yb+BH+0.6,bf); for(let k=1;k<5;k++) b(1.99,0.025,0.085,0,PD,0,yb+k*(BH+0.55)/5,bf);
    P.add(gCyl(0.17,1.86,12),0x2D5BA8,0,yb+BH+0.8,bf-0.16,0,1,1,1,0,Math.PI/2);
    for(const sx of [-1,1]) b(0.1,0.14,0.36,0.03,0x1E2A55,sx*0.8,yb+BH+0.8,bf-0.16);
    return P.geometry(); }
  /* bak berongga: dinding putih + panel grafis di sisi luar */
  b(0.06,2.45,BL+0.05,0,0xF7F8FC,0.96,2.175,bc); b(0.06,2.45,BL+0.05,0,0xF7F8FC,-0.96,2.175,bc);
  b(0.05,2.43,BL,0,0xD3D9E9,0.92,2.175,bc); b(0.05,2.43,BL,0,0xD3D9E9,-0.92,2.175,bc);
  b(1.98,0.09,BL+0.05,0.04,0xF7F8FC,0,3.44,bc); b(1.98,2.45,0.07,0.03,0xF7F8FC,0,2.175,bf);
  for(const s of [-1,1]) b(0.09,2.55,0.1,0.03,0xB9C1D8,s*0.96,2.195,-3.17); b(1.98,0.12,0.1,0.03,0xB9C1D8,0,3.45,-3.17);
  if(C.wing){ b(0.16,0.1,BL+0.05,0.03,0x9AA3BA,0,3.52,bc); for(const s of [-1,1]){ b(0.03,0.05,BL,0,0x9AA3BA,s*0.995,3.36,bc); b(0.04,2.2,0.04,0,0xB9C1D8,s*0.995,2.15,bf-0.06); } }
  /* panel grafis: UV dipotong sesuai panjang bak supaya logo tidak gepeng di truk pendek */
  const pl=new THREE.PlaneGeometry(BL-0.05,2.41), u1=Math.min(1,(BL-0.05)/4.9), uv=pl.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,uv.getX(i)*u1);
  P.add(pl,0xFFFFFF,0.992,2.175,bc,Math.PI/2); P.add(pl,0xFFFFFF,-0.992,2.175,bc,-Math.PI/2);
  return P.geometry(); }); }
function makeTruck(car,opts={}){
  const g=new THREE.Group(), C=TRUCK_CLASS[opts.cls]||TRUCK_CLASS.tronton, dz=C.dz;
  const bodyMat=gloss(new THREE.MeshStandardMaterial({map:trailerTex(car),vertexColors:true}),0.32,0.8);
  const body=new THREE.Mesh(truckBodyGeo(car,C.key),bodyMat); body.castShadow=true; body.receiveShadow=true; g.add(body);
  const doorMatT=gloss(new THREE.MeshStandardMaterial({map:trailerDoorTex}),0.36,0.7);
  const doors=[];
  if(C.bak){ /* v60: papan belakang (engsel di bawah) menggantikan pintu ayun: dibuka = jatuh menggantung */
    const piv=new THREE.Group(); piv.position.set(0,0.95,-3.2); g.add(piv); const TP=new Parts(); TP.box(1.96,0.78,0.06,0.02,0x2F7D57,0,0.39,-0.03);
    for(let k=1;k<4;k++) TP.box(1.97,0.025,0.065,0,0x23593E,0,k*0.195,-0.03); TP.box(1.98,0.06,0.08,0.02,0xF2C230,0,0.79,-0.03);
    const d=TP.build(.5); gloss(d.material,0.3,0.6); d.castShadow=true; piv.add(d); piv.userData.s=0; piv.userData.tail=true; doors.push(piv); }
  else for(const s of [1,-1]){ const piv=new THREE.Group(); piv.position.set(s*1.0,2.175,-3.2); g.add(piv);
    const d=new THREE.Mesh(gR(0.97,2.45,0.05,0),doorMatT); d.position.set(-s*0.485,0,-0.03); d.castShadow=true; piv.add(d); piv.userData.s=s; doors.push(piv); }
  const cabPiv=new THREE.Group(); cabPiv.position.set(-1.045,0,3.2+dz); g.add(cabPiv);
  { const DP=new Parts(); DP.box(0.05,0.82,0.98,0.03,car.cab,0,1.12,-0.5); DP.box(0.055,0.62,0.86,0.04,0x1B2340,0,1.86,-0.46); DP.box(0.06,0.06,0.2,0.02,0x2A2E3A,-0.02,1.32,-0.82);
    const dm=DP.build(.4); gloss(dm.material,0.3,0.8); dm.castShadow=true; cabPiv.add(dm); }
  const wm=gloss(new THREE.MeshStandardMaterial({vertexColors:true}),0.45,0.5);
  const TR=C.tire||0.42, front=makeAxle(0.82,TR,0.32,wm), steer=new THREE.Group(); steer.position.set(0,TR,2.72+dz); steer.add(front); g.add(steer);
  const axles=[front];
  for(const z of C.rear){ const a=makeAxle(0.82,TR,0.32,wm); a.position.set(0,TR,z); g.add(a); axles.push(a); }
  if(C.reefer||opts.reefer){ const RP=new Parts(); RP.box(1.66,0.72,0.5,0.1,0xDDE3F0,0,3.0,1.95+dz); RP.box(1.4,0.56,0.04,0.03,0x2B3247,0,3.0,2.21+dz);
    for(const fx of [-0.36,0.36]){ RP.add(gCyl(0.22,0.03,16),0x5A6178,fx,3.0,2.24+dz,0,1,1,1,Math.PI/2,0); RP.add(gCyl(0.07,0.04,8),0xC7CFE6,fx,3.0,2.25+dz,0,1,1,1,Math.PI/2,0); }
    RP.box(1.66,0.1,0.5,0.03,0x2E5BFF,0,3.38,1.95+dz); const rm=RP.build(.4); rm.castShadow=true; g.add(rm); }
  blob(g,3.0,7.8+dz,0,dz/2,1);
  const mats=cloneMats(g);
  return {g,mats,doors,steer,axles,cabPiv};
}
/* v75: dudukan garpu (dua palang), sandaran beban berjeruji, dan garpu L yang menipis ke ujung */
function forkCarriage(A,tall){ const K=0x2B2F3A, F=0x565E70; for(const y of [0.14,0.4]) A(gR(0.7,0.075,0.05,0.015),K,0,y,0.745); for(const x of [-0.2,0.2]) A(gBody('fktn',[[0.7,0.46],[0.7,0.022],[0.735,0.02],[1.655,0.03],[1.655,0.038],[1.2,0.056],[0.79,0.066],[0.765,0.09],[0.755,0.46]].map(q=>[q[0]+0.02,q[1]]),0.052,0.006),F,x,0,0);
  if(tall){ for(const x of (HI?[-0.33,-0.165,0,0.165,0.33]:[-0.33,0,0.33])) A(gR(0.026,0.56,0.026,0),K,x,0.7,0.735); A(gR(0.69,0.04,0.035,0.01),K,0,0.98,0.735); } else A(gR(0.7,0.05,0.05,0.02),K,0,0.47,0.74); }
/* bodi forklift (dipakai forklift aktif & forklift parkir): pemberat kuning besar, rangka biru, atap pelindung berkisi, sopir */
function forkParts(P,x0,z0,ry,decor,o={}){
  const cs=Math.cos(ry), sn=Math.sin(ry), Y=o.body??0xF6B90A, Y2=o.body2??0xFFC93A, BL=o.chassis??0x2E5BE6, K=0x23262F, V=o.vest??0xF26B1D, HT=o.hat??0xF6C40A, SK=o.skin??0xF0C29C, drv=o.driver!==false;
  const put=(geo,col,lx,ly,lz,rx=0)=>P.add(geo,col,x0+lx*cs+lz*sn,ly,z0-lx*sn+lz*cs,ry,1,1,1,rx,0);
  const box=(w,h,d,r,col,lx,ly,lz,rx=0)=>put(gR(w,h,d,r),col,lx,ly,lz,rx);
  if(o.drive){ /* v49: robot pengangkat rak (goods-to-person): badan rendah, piringan angkat di car */
    put(gBody('dvbd',[[0.4,0.08],[0.41,0.16],[0.33,0.25],[0.24,0.285],[-0.24,0.285],[-0.33,0.25],[-0.41,0.16],[-0.4,0.08]],lin([0.08,0.4],[0.16,0.41],[0.285,0.34]),0.06),Y,0,0,0); box(0.84,0.07,0.84,0.03,BL,0,0.07,0); for(const sx of [-1,1]) for(const sz of [-1,1]) box(0.09,0.06,0.09,0.02,0x141B30,sx*0.36,0.13,sz*0.36); box(0.5,0.05,0.04,0.01,0x60A5FA,0,0.2,0.41); box(0.5,0.05,0.04,0.01,0xEF4444,0,0.2,-0.41);
    for(const sx of [-1,1]) box(0.04,0.08,0.3,0.01,K,sx*0.41,0.16,0); return; }
  if(o.jack){ /* v49: pallet jack listrik (operator berdiri di platform belakang), garpu & sandaran memakai rangka car yang sama */
    box(0.8,0.16,0.62,0.05,BL,0,0.14,0.42); put(gBody('jkbd',[[0.2,0.2],[0.68,0.2],[0.69,0.5],[0.66,0.86],[0.58,1.0],[0.3,1.05],[0.21,1.0]],0.385,0.07),Y,0,0,0); put(gBody('jktp',[[0.3,1.045],[0.57,1.0],[0.57,1.025],[0.3,1.07]],0.3,0.01),K,0,0,0); for(let k=0;k<3;k++) box(0.34,0.025,0.012,0,K,-0.12,0.42+k*0.07,0.688); box(0.3,0.08,0.02,0.01,0x60A5FA,0.18,0.86,0.69);
    box(0.7,0.08,0.52,0.03,K,0,0.12,-0.18); for(const sx of [-1,1]) box(0.05,0.62,0.46,0.02,Y2,sx*0.36,0.5,-0.18);
    put(gCyl(0.03,0.42,8),K,0,1.18,0.24,-0.5); box(0.44,0.05,0.07,0.02,K,0,1.36,0.1);
    if(drv){ for(const sx of [-1,1]){ put(gCap(0.07,0.5),o.pants??0x2E3550,sx*0.1,0.5,-0.2); box(0.1,0.08,0.24,0.03,0x1B1E27,sx*0.1,0.19,-0.16); } put(gRings('jktr',[[0,0.15,0.12],[0.12,0.16,0.125],[0.36,0.2,0.13,0.02],[0.48,0.185,0.115,0.02],[0.55,0.08,0.075,0.02]],HI?10:7),V,0,0.8,-0.21); put(gRings('fkvs',[[0,0.176,0.138,0.01],[0.05,0.186,0.14,0.012]],HI?10:7),0xE8EDF8,0,0.97,-0.21); put(gCyl(0.055,0.1,8),SK,0,1.34,-0.19);
      put(gSph(0.12,12),SK,0,1.43,-0.18); put(gHemi(0.14),HT,0,1.47,-0.18); put(gCyl(0.17,0.02,12),HT,0,1.47,-0.15);
      for(const sx of [-1,1]) put(gCap(0.05,0.3),V,sx*0.19,1.15,-0.04,-1.1); }
    return; }
  /* v75: badan dari profil (gBody), bukan tumpukan kotak: sasis berlengkung roda, dasbor, lantai operator, dudukan kursi, dan pemberat belakang membulat.
     Batas luar & posisi tiang, sandaran, lampu putar sama dengan model lama, jadi titik pasang tidak berubah */
  const agv=!!o.agv, G=0x3A3F4E, hw=lin([0.2,0.49],[0.7,0.5],[1.12,0.46]);
  put(gBody('fkch',[...archLine(-0.3,0.63,0.17,[0.36],0.285,0.22),[0.65,0.3],[0.65,0.46],[-0.3,0.46]],0.485,0.03),BL,0,0,0);
  put(gBody('fkcw',[...archLine(-0.885,-0.24,0.2,[-0.56],0.26,0.2),[-0.24,1.0],[-0.36,1.1],[-0.66,1.1],[-0.8,1.03],[-0.885,0.88],[-0.9,0.6]],hw,0.09),Y,0,0,0);
  put(gBody('fkbd',agv?[[0.64,0.46],[0.64,0.72],[0.5,0.8],[-0.3,0.8],[-0.3,0.46]]:[[0.64,0.46],[0.64,0.72],[0.56,0.94],[0.46,0.97],[0.4,0.52],[0.14,0.5],[0.08,0.84],[0.0,0.89],[-0.3,0.92],[-0.3,0.46]],0.47,0.05),Y,0,0,0);
  box(0.7,0.035,0.4,0.015,Y2,0,1.11,-0.52); for(let k=0;k<(HI?4:2);k++) box(0.5,0.035,0.012,0,K,0,0.62+k*0.075,-0.9); for(const x of [-1,1]){ box(0.12,0.075,0.03,0.01,0xD9262E,x*0.34,0.9,-0.875); box(0.12,0.05,0.03,0.01,0xF4F6FB,x*0.34,0.83,-0.885); }
  for(const x of [-1,1]) box(0.04,0.05,0.34,0.01,K,x*0.495,0.36,-0.08);   /* pijakan naik */
  if(!agv){ /* kursi, dasbor, setir, tuas hidrolik */
    put(gBody('fkst',[[0.12,0.9],[0.14,0.97],[0.08,1.0],[-0.22,0.98],[-0.3,1.44],[-0.38,1.46],[-0.36,0.98],[-0.3,0.9]],0.225,0.04),K,0,0,0);
    for(const x of [-1,1]) box(0.05,0.05,0.26,0.02,K,x*0.27,1.14,-0.12);
    put(gCyl(0.022,0.34,8),K,0,1.05,0.4,-0.5); put(gBody('fkda',[[0.6,0.93],[0.5,1.08],[0.42,1.05],[0.44,0.95]],0.24,0.02),G,0,0,0);
    if(HI) put(memo('fkwh',()=>new THREE.LatheGeometry([0,1,2,3,4,5,6].map(i=>new THREE.Vector2(0.135+Math.cos(i/3*Math.PI)*0.016,Math.sin(i/3*Math.PI)*0.016)),20)),K,0,1.2,0.32,-0.62); else put(gCyl(0.13,0.03,12),K,0,1.2,0.32,0.62);
    for(let k=0;k<3;k++){ put(gCyl(0.008,0.16,5),0xC3CADC,0.2+k*0.045,1.08,0.4,0.2); if(HI) put(gSph(0.018,6),K,0.2+k*0.045,1.165,0.42); } }
  if(drv&&!agv){ const PN=o.pants??0x2E3550, n=HI?10:7, cp=(r,l)=>gCap(r,l,HI?5:2,HI?9:6);   /* operator duduk: kaki di lantai, tangan di setir */
    put(gRings('fktr',[[0,0.15,0.12],[0.1,0.16,0.125],[0.28,0.2,0.13,0.02],[0.4,0.185,0.115,0.02],[0.47,0.08,0.075,0.02]],n),V,0,1.0,-0.13); put(gRings('fkvs',[[0,0.176,0.138,0.01],[0.05,0.186,0.14,0.012]],n),0xE8EDF8,0,1.13,-0.13);
    for(const x of [-1,1]){ box(0.045,0.3,0.012,0,0xE8EDF8,x*0.09,1.28,0.012,-0.05); put(cp(0.075,0.27),PN,x*0.11,1.03,0.05,1.5); put(cp(0.062,0.3),PN,x*0.12,0.78,0.24,-0.1); box(0.1,0.08,0.23,0.03,0x1B1E27,x*0.12,0.57,0.29);
      put(cp(0.052,0.2),V,x*0.215,1.27,-0.03,-0.75); put(cp(0.044,0.2),V,x*0.17,1.18,0.17,-1.45); put(gSph(0.045,HI?8:5),SK,x*0.125,1.2,0.31); }
    put(gCyl(0.055,0.1,8),SK,0,1.5,-0.1); put(gSph(0.12,12),SK,0,1.64,-0.08,0); put(gHemi(0.148),HT,0,1.67,-0.085); put(gBody('fkbr',[[0.2,-0.012],[0.2,0.004],[0.06,0.014],[-0.15,0.006],[-0.15,-0.01]],0.125,0.01),HT,0,1.68,-0.06); }
  if(agv){ put(gBody('fkag',[[0.02,0.8],[0.0,1.32],[-0.08,1.44],[-0.62,1.46],[-0.7,1.4],[-0.72,1.05]],0.42,0.07),Y,0,0,0); box(0.86,0.05,0.62,0.02,0x2E5BFF,0,1.2,-0.36); put(gCyl(0.12,0.14,14),K,0,1.53,-0.38); put(gCyl(0.13,0.03,14),0x5C86FF,0,1.61,-0.38);
    put(gBody('fksc',[[0.03,1.0],[0.02,1.3],[-0.02,1.3],[-0.02,1.0]],0.3,0.01),0x141B30,0,0,0); box(0.6,0.05,0.04,0.01,0x60A5FA,0,0.7,0.645); for(const x of [-1,1]) box(0.12,0.12,0.12,0.03,0xF6B90A,x*0.44,0.28,0.63); }
  else { /* pelindung atas: tiang depan miring, rangka melengkung, bilah searah pandangan operator */
    for(const x of [-1,1]) put(gSide('fkoh',[[0.6,0.78],[0.34,2.04],[0.28,2.1],[-0.56,2.13],[-0.64,2.08],[-0.7,1.04],[-0.635,1.04],[-0.585,2.05],[-0.53,2.07],[0.26,2.04],[0.3,2.0],[0.535,0.78]],0.45,x,0.055),K,0,0,0);
    for(const [z,y] of [[0.31,2.06],[-0.59,2.09]]) box(0.86,0.05,0.06,0.02,K,0,y,z); for(let i=0;i<(HI?7:5);i++) box(0.026,0.05,0.88,0,G,-0.33+i*(HI?0.11:0.165),2.085,-0.14,-0.03);
    for(const x of [-1,1]){ put(gCyl(0.055,0.06,10),K,x*0.36,1.93,0.39,Math.PI/2); put(gCyl(0.045,0.02,10),0xFFF6DA,x*0.36,1.93,0.43,Math.PI/2); }
    box(0.12,0.1,0.12,0.04,0xFF9F1A,0.3,2.17,-0.6); }
  /* tiang angkat: rel luar berbentuk kanal, rel dalam, dua silinder hidrolik, rantai, dan silinder kemiringan */
  for(const x of [-1,1]){ box(0.03,2.0,0.11,0.01,K,x*0.335,1.06,0.7); box(0.07,2.0,0.022,0,K,x*0.3,1.06,0.65); box(0.07,2.0,0.022,0,K,x*0.3,1.06,0.745); if(o.reach!==true) box(0.045,1.94,0.075,0.01,0x5C6478,x*0.262,1.05,0.7);
    put(gCyl(0.028,1.2,8),0x4A5064,x*0.19,0.78,0.66); put(gCyl(0.017,0.6,7),0xD7DCEA,x*0.19,1.68,0.66); if(HI) box(0.022,1.8,0.01,0,0x14161D,x*0.1,1.06,0.69); if(!agv) put(gCyl(0.024,0.32,7),0xB9C1D2,x*0.4,0.72,0.58,1.35); }
  for(const y of [0.26,1.98]) box(0.7,0.09,0.06,0.02,K,0,y,0.69); box(0.62,0.05,0.04,0.01,G,0,1.32,0.665);
  if(decor){ forkCarriage((geo,col,x,y,z)=>put(geo,col,x,y+0.02,z+0.04),true);
    for(const [x,z,r] of [[0.44,0.36,0.24],[-0.44,0.36,0.24],[0.44,-0.56,0.21],[-0.44,-0.56,0.21]]) put(gTire(r,r*0.55,0.2),K,x,r,z); }
}
const FORK_LOOK={general:[{vest:0xF26B1D,hat:0xF6C40A},{vest:0x8BD12A,hat:0xFFFFFF}],crossdock:[{vest:0xF26B1D,hat:0xF6C40A},{vest:0x8BD12A,hat:0xFFFFFF}],
  dc:[{vest:0x7C3AED,hat:0xFFFFFF},{vest:0x5B21B6,hat:0x8BD12A}],cold:[{vest:0x1E40AF,hat:0xFFFFFF},{vest:0x13296B,hat:0x8BD12A}],
  drive:[{drive:true,driver:false,body:0xF97316,chassis:0x1E2A55},{drive:true,driver:false,body:0xF97316,chassis:0x1E2A55}],
  jack:[{jack:true,vest:0x8BD12A,hat:0xFFFFFF,body:0xF6B90A,body2:0xF4F6FB,chassis:0x2E5BE6},{jack:true,vest:0x22C55E,hat:0xF6C40A,body:0xF6B90A,body2:0xF4F6FB,chassis:0x2E5BE6}],
  reach:[{reach:true,vest:0xF26B1D,hat:0xF6C40A,body:0xF4F6FB,body2:0xE2E8F0,chassis:0x2E5BE6},{reach:true,vest:0x8BD12A,hat:0xFFFFFF,body:0xF4F6FB,body2:0xE2E8F0,chassis:0x2E5BE6}],
  robotic:[{agv:true,body:0xF4F6FB,body2:0xE2E8F0,chassis:0x2E5BFF},{agv:true,body:0xF4F6FB,body2:0xE2E8F0,chassis:0x2E5BFF}]};
function makeForklift(profile='general'){
  const g=new THREE.Group(), P=new Parts(), K=0x2B2F3A, L=FORK_LOOK[profile]||FORK_LOOK.general;
  forkParts(P,0,0,0,false,L[0]);
  const day=P.build(.5); gloss(day.material,0.34,0.7); g.add(day);
  const PN=new Parts(); forkParts(PN,0,0,0,false,{...L[1],skin:0xD9A57B}); const night=PN.build(.5); night.material=day.material; night.visible=false; g.add(night);
  /* v39: kabin kosong saat operator istirahat makan (AGV tidak punya operator) */
  let empty=null; if(profile!=='robotic'){ const PE=new Parts(); forkParts(PE,0,0,0,false,{...L[0],driver:false}); empty=PE.build(.5); empty.material=day.material; empty.visible=false; g.add(empty); }
  const beacon=new THREE.Mesh(gSph(0.075,10),new THREE.MeshStandardMaterial({color:C(0xFF9F1A),emissive:C(0xFF8A00),emissiveIntensity:0.4,roughness:.3})); beacon.position.set(0.3,2.27,-0.6); if(profile==='robotic') beacon.position.set(0,1.72,-0.38); if(profile==='jack') beacon.position.set(0.28,1.14,0.6); if(profile==='drive'){ beacon.position.set(0.3,0.3,0.3); beacon.scale.setScalar(0.5); } g.add(beacon);
  const car=new THREE.Group(); g.add(car);
  /* v48: forklift dalam (reach truck) punya tiang teleskopik: tahap dalam ikut naik saat garpu di atas 1,55 m */
  let stage=null; if(profile==='reach'){ stage=new THREE.Group(); g.add(stage); const SP=new Parts(); for(const x of [0.24,-0.24]) SP.box(0.08,2.0,0.08,0.02,0x5C6478,x,1.08,0.77); SP.box(0.56,0.07,0.09,0.02,0x5C6478,0,2.06,0.77); SP.box(0.3,0.04,0.06,0,0xF6C40A,0,2.12,0.77); stage.add(SP.build(.5)); }
  const CP=new Parts(); if(profile==='drive'){ CP.add(gCyl(0.3,0.04,18),0x5A6178,0,0.3,0); CP.add(gCyl(0.22,0.012,18),0xD7DCEA,0,0.325,0); }
  else forkCarriage((geo,col,x,y,z)=>CP.add(geo,col,x,y,z),profile!=='jack');
  car.add(CP.build(.5));
  const wm=vcMat(.6);
  const jk=profile==='jack', a1=jk?makeAxle(0.3,0.13,0.12,wm):makeAxle(0.42,0.22,0.2,wm); a1.position.set(0,jk?0.13:0.22,0.36); g.add(a1);
  const rs=new THREE.Group(); rs.position.set(0,jk?0.1:0.22,jk?-0.3:-0.56); g.add(rs); const a2=jk?makeAxle(0.27,0.1,0.1,wm):makeAxle(0.42,0.2,0.18,wm); rs.add(a2);
  if(profile==='drive'){ a1.visible=false; a2.visible=false; blob(g,1.1,1.1,0,0,0.7); } else
  blob(g,1.7,2.5,0,0.1,0.85);
  return {g,car,axles:[a1,a2],rsteer:rs,beacon,day,night,empty,stage};
}
/* ---------- palet ber-instancing: semua palet di kota = 5 draw call ---------- */
let PAL=null;
function palletPools(){ if(PAL) return PAL; const base=new Parts();
  base.box(1.16,0.06,1.16,0.02,0xCB975F,0,0.13,0); for(const z of [-0.48,0,0.48]) base.box(1.16,0.1,0.17,0.02,0xA9794A,0,0.05,z);
  PAL={ base:new InstPool(base.geometry(),stdMat(.85,true),620,{cast:!LOWP}),
    box:new InstPool(gR(0.54,0.5,0.54,LOWP?0:0.05),stdMat(.85),5800,{color:true,cast:!LOWP}), /* ponsel: kardus tanpa sudut membulat (12 vs 108 segitiga) */
    tape:new InstPool(new THREE.BoxGeometry(0.11,0.012,0.548),stdMat(.9),5000,{color:true,cast:false}),
    blob:new InstPool(planeG,blobMat(0.85,false),1250,{cast:false,receive:false,order:1}),
    sack:new InstPool(SACK_G(),stdMat(.92),1600,{color:true,cast:!LOWP}),   /* v60: karung (semen/beras) */
    film:new InstPool(gR(1.15,1,1.15,LOWP?0:0.05),new THREE.MeshStandardMaterial({color:0xEEF4FF,transparent:true,opacity:0.42,roughness:0.12,metalness:0.05,depthWrite:false}),600,{cast:false,order:3}) };
  return PAL; }
const _pm=new THREE.Matrix4(), _pq=new THREE.Quaternion(), _pe=new THREE.Euler(), _pv=new THREE.Vector3(), _ps=new THREE.Vector3();
const pmat=(x,y,z,ry=0,sx=1,sy=1,sz=1)=>{ _pe.set(0,ry,0); _pq.setFromEuler(_pe); return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),_pq.clone(),new THREE.Vector3(sx,sy,sz)); };
/* v60: karung 50 kg (ruang lokal palet, sebelum skala 0,74): 5 lapis × 2 karung, arah lapis bergantian; sackL = karung lepas di bak tanpa palet */
const SACK_G=()=>memo('sackG',()=>gR(0.52,0.2,1.0,LOWP?0.03:0.07));
const SACK_LAY=i=>{ const l=Math.floor(i/2), d=(i%2-0.5)*0.54, a=l%2, jt=((i*37)%7-3)*0.012; return {x:a?jt:d,y:0.1+l*0.19,z:a?d:jt,ry:(a?Math.PI/2:0)+((i*53)%5-2)*0.025}; };
function makePallet(kind,r,forceL,noBlob,col){
  const P=palletPools(), anchor=new THREE.Object3D(), parts=[];
  const add=(pool,m,col)=>{ const i=pool.alloc(); if(i<0) return; parts.push({pool,i,m}); if(col!=null) pool.color(i,col); };
  if(kind==='sack'||kind==='sackL'||kind==='pad'){ if(kind!=='sackL') add(P.base,pmat(0,0,0)); const yb=kind==='sackL'?0:0.16;
    if(kind!=='pad') for(let i=0;i<KULI_N;i++){ const q=SACK_LAY(i); add(P.sack,pmat(q.x,yb+q.y,q.z,q.ry),col||'#E9E3D2'); }
    if(!noBlob) add(P.blob,pmat(0,0.02,0,0,1.7,1,1.7)); anchor.userData.pallet={parts,dirty:true}; return anchor; }
  add(P.base,pmat(0,0,0));
  const L=forceL||1+Math.floor(r()*3);
  if(kind==='crate'){ const n=Math.min(L,2);
    for(let l=0;l<n;l++)for(let i=0;i<2;i++)for(let j=0;j<2;j++) add(P.box,pmat((i-.5)*.56,0.41+l*0.51,(j-.5)*.56,0,1.02,1,1.02),'#2F5BEA');
    add(P.tape,pmat(0,0.16+n*0.51+0.005,0,Math.PI/2,0.8,3,2.06),'#5C82FF');
  } else { const cols=kind==='white'?['#F5F7FC','#EBEFF8']:['#DDA96D','#D49E61','#E4B67F'];
    for(let l=0;l<L;l++)for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      if(l===L-1&&L>1&&r()<0.12) continue;
      const x=(i-.5)*.56+(r()-.5)*.03, z=(j-.5)*.56+(r()-.5)*.03, ry=(r()-.5)*.08, y=0.41+l*0.505;
      add(P.box,pmat(x,y,z,ry),cols[Math.floor(r()*cols.length)]);
      if(kind!=='white'&&l===L-1) add(P.tape,pmat(x,y+0.251,z,ry),'#B7834F'); }
    if(kind==='white') add(P.film,pmat(0,0.16+L*0.505/2,0,0,1,L*0.505+0.02,1)); }
  if(!noBlob) add(P.blob,pmat(0,0.02,0,0,1.7,1,1.7));
  anchor.userData.pallet={parts,dirty:true};
  return anchor;
}
function updatePallet(anchor,force){ const pd=anchor.userData.pallet; if(!pd) return; if(!force&&!pd.dirty) return;
  anchor.updateWorldMatrix(true,false); const show=anchor.visible&&(!anchor.parent||anchor.parent.visible);
  for(const p of pd.parts){ if(!show){ p.pool.set(p.i,_hide); continue; } _pm.multiplyMatrices(anchor.matrixWorld,p.m); p.pool.set(p.i,_pm); }
  pd.dirty=false; }
function freePallet(anchor){ const pd=anchor.userData.pallet; if(!pd) return; for(const p of pd.parts) p.pool.release(p.i); pd.parts=[]; }
/* ---------- pekerja ber-instancing: semua orang = ~14 draw call ---------- */
let PPL=null;
/* performa: figur orang tampil kecil di peta, jadi kapsul & bola tubuhnya memakai segmen lebih sedikit
   (desktop ±45% segitiga lebih sedikit, ponsel ±65%). Ada ±150 figur × 14 bagian tubuh, ini penyumbang segitiga terbesar */
const PSEG=LIGHT.on?2:LOWP?4:5, PRAD=LIGHT.on?5:LOWP?8:10, PSPH=LIGHT.on?6:LOWP?10:12, pCap=(r,l)=>gCap(r,l,PSEG,PRAD);
function peoplePools(n){ if(PPL) return PPL; const G=(f)=>{const P=new Parts(); f(P); return P.geometry();};
  const cap=n*2+16; /* anggota tubuh berpasangan (lengan, paha, betis, kaki) butuh 2 slot per orang */
  const mk=(geo,color=true,cast=true)=>new InstPool(geo,color?stdMat(.7):stdMat(.7,true),cap,{color,cast:cast&&!LOWP});
  const rg=(k,r,n=PRAD)=>gRings(k,r,Math.max(5,n));   /* v72: tubuh dari cincin lonjong (bahu lebar, pinggang, betis), bukan kapsul */
  PPL={ vest:mk(G(P=>P.add(rg('vest',[[0.08,0.14,0.108],[0.2,0.142,0.108],[0.34,0.165,0.12],[0.46,0.188,0.12],[0.535,0.172,0.1],[0.575,0.11,0.078],[0.6,0.06,0.058]]),0xFFFFFF,0,0,0))),
    pelvis:mk(G(P=>P.add(rg('pelv',[[-0.13,0.09,0.085],[-0.06,0.15,0.115],[0.04,0.155,0.12],[0.12,0.142,0.11]]),0xFFFFFF,0,0,0))), neck:mk(G(P=>P.add(gCyl(0.05,0.1,8),0xFFFFFF,0,0.61,0)),true,false),
    bands:mk(G(P=>{ const bd=(y,rx,rz)=>P.add(rg('bd'+y,[[-0.022,rx,rz],[0.022,rx,rz]]),0xF4F7D8,0,y,0); bd(0.22,0.152,0.116); bd(0.37,0.176,0.127); for(const s of [-1,1]) for(const f of [-1,1]) P.box(0.036,0.16,0.01,0,0xF4F7D8,s*0.085,0.45,f*0.114); }),false,false),
    head:mk(G(P=>{ P.add(rg('head',[[0,0.035,0.035,0.035],[0.02,0.062,0.07,0.025],[0.07,0.084,0.1,0.01],[0.13,0.096,0.116],[0.19,0.096,0.114],[0.24,0.074,0.09],[0.262,0.03,0.035]],PSPH),0xFFFFFF,0,0,0); P.add(gR(0.024,0.04,0.03,0),0xFFFFFF,0,0.1,0.118); for(const s of [-1,1]) P.add(gR(0.018,0.05,0.03,0),0xFFFFFF,s*0.099,0.12,-0.005); })),
    eyes:mk(G(P=>{ for(const s of [-1,1]){ P.add(gSph(0.013,6),0x1B2340,s*0.038,0.135,0.107); P.box(0.034,0.007,0.01,0,0x2A1E18,s*0.038,0.158,0.11); } }),false,false),
    hat:mk(G(P=>P.add(gHemi(0.136,PSPH),0xFFFFFF,0,0.16,0,0,0.92,1,1.02))), brim:mk(G(P=>{ P.add(gCyl(0.152,0.016,PRAD),0xFFFFFF,0,0.165,0.02,0,0.92,1,1.12); P.box(0.03,0.02,0.12,0,0xFFFFFF,0,0.292,-0.01); }),true,false),
    upper:mk(G(P=>P.add(rg('uarm',[[-0.3,0.044,0.044],[-0.2,0.05,0.05],[-0.07,0.06,0.062],[0.0,0.064,0.066],[0.045,0.035,0.038]],8),0xFFFFFF,0,0,0))),
    fore:mk(G(P=>{ P.add(rg('farm',[[-0.235,0.028,0.032],[-0.18,0.033,0.036],[-0.07,0.044,0.045],[0.01,0.042,0.042]],8),0xFFFFFF,0,0,0); P.box(0.042,0.1,0.075,0.018,0xFFFFFF,0,-0.275,0.008); P.box(0.024,0.055,0.024,0,0xFFFFFF,0,-0.252,0.05); })),
    clip:mk(G(P=>{P.box(0.2,0.012,0.27,0,0xF5F7FC,0.02,-0.27,0.1);P.box(0.21,0.008,0.28,0,0x8B5E34,0.02,-0.278,0.1);P.box(0.07,0.02,0.03,0,0x2E5BFF,0.02,-0.262,-0.02);}),false,false),
    thigh:mk(G(P=>P.add(rg('thi',[[-0.47,0.056,0.06],[-0.3,0.068,0.072],[-0.1,0.084,0.09],[0,0.086,0.094],[0.06,0.05,0.06]]),0xFFFFFF,0,0,0))), shin:mk(G(P=>P.add(rg('shn',[[-0.43,0.05,0.056],[-0.3,0.048,0.053],[-0.12,0.058,0.066,-0.008],[0.03,0.056,0.06]]),0xFFFFFF,0,0,0))),
    foot:mk(G(P=>P.add(gBody('shoe',[[-0.075,-0.068],[0.17,-0.068],[0.185,-0.045],[0.165,-0.015],[0.08,0.012],[0.04,0.045],[-0.07,0.045],[-0.085,-0.02]],0.05,HI?0.015:0),0xFFFFFF,0,0,0))) };
  return PPL; }
function makePerson(look){
  const P=peoplePools(150), {vest,hat,clip,civ,skin,pants}=look, shoe=0x22252E;
  const g=new THREE.Group(), hips=new THREE.Group(); hips.position.y=0.95; g.add(hips); g.updateMatrixWorld=rigUMW;
  const parts=[]; const put=(joint,pool,col,show=true)=>{ const i=pool.alloc(); if(i<0&&!window.__poolWarned){ window.__poolWarned=1; console.warn('[Lumbung] people pool full — body parts dropped'); } if(col!=null) pool.color(i,'#'+new THREE.Color(col).getHexString()); const key=col==null?null:col===vest?'vest':col===hat?'hat':col===skin?'skin':col===pants?'pants':null; parts.push({joint,pool,i,show,key}); };
  const torso=new THREE.Group(); hips.add(torso);
  put(torso,P.vest,vest); put(torso,P.pelvis,pants); put(torso,P.neck,skin); put(torso,P.bands,null,!civ);
  const head=new THREE.Group(); head.position.y=0.63; torso.add(head);
  put(head,P.head,skin); put(head,P.eyes,null); put(head,P.hat,hat); put(head,P.brim,hat,!civ);
  const sh=[],el=[],th=[],kn=[],an=[];
  for(const s of [-1,1]){
    const a=new THREE.Group(); a.position.set(s*0.215,0.52,0); torso.add(a); put(a,P.upper,vest);
    const e=new THREE.Group(); e.position.y=-0.29; a.add(e); put(e,P.fore,skin); if(s===1) put(e,P.clip,null,!!clip);
    const t=new THREE.Group(); t.position.x=s*0.095; hips.add(t); put(t,P.thigh,pants);
    const k=new THREE.Group(); k.position.y=-0.45; t.add(k); put(k,P.shin,pants);
    const f=new THREE.Group(); f.position.y=-0.43; k.add(f); put(f,P.foot,shoe);
    sh.push(a); el.push(e); th.push(t); kn.push(k); an.push(f);
  }
  const pk=new THREE.Mesh(gR(0.7,1.9,0.7,0),pickMatL); pk.position.y=0.95; pk.layers.set(1); g.add(pk);
  const bi=palletPools().blob.alloc(), bi2=palletPools().blob.alloc();
  return {g,hips,torso,head,sh,el,th,kn,an,parts,blobI:bi,blobI2:bi2};
}
function recolorPerson(rig,look){ for(const p of rig.parts){ if(!p.key) continue; p.pool.color(p.i,'#'+new THREE.Color(look[p.key]).getHexString()); if(p.pool===PPL.clip) continue; } }
/* performa: rig orang hanya kerangka untuk menghitung matriks instance (tidak menggambar apa pun), jadi dilewati saat
   renderer memperbarui seluruh scene tiap frame. Matriksnya dihitung sekali di updatePerson. Rig yang tersembunyi tidak dihitung ulang. */
let RIG_OWN=false; const UMW=THREE.Object3D.prototype.updateMatrixWorld;
function rigUMW(force){ if(RIG_OWN) UMW.call(this,force); }
function updatePerson(rig,visible){
  if(!visible&&rig.shown===false) return; rig.shown=visible; rig.g.visible=visible; /* figur tersembunyi juga tidak bisa diklik */
  if(visible){ RIG_OWN=true; rig.g.updateMatrixWorld(true); RIG_OWN=false; }
  for(const p of rig.parts){ if(!visible||!p.show) p.pool.set(p.i,_hide); else p.pool.set(p.i,p.joint.matrixWorld); }
  const b=palletPools().blob; if(!visible){ b.set(rig.blobI,_hide); b.set(rig.blobI2,_hide); } else { _pv.setFromMatrixPosition(rig.g.matrixWorld); _pm.makeScale(1.05,1,1.05).setPosition(_pv.x,_pv.y+0.02,_pv.z); b.set(rig.blobI,_pm); _pm.makeScale(0.5,1,0.5).setPosition(_pv.x,_pv.y+0.025,_pv.z); b.set(rig.blobI2,_pm); }
}
const pickMatL=new THREE.MeshBasicMaterial({visible:true});
function makePallet_static(kind,r,L,x,y,z,s,parent){ const a=makePallet(kind,r,L,true); a.position.set(x,y,z); a.scale.setScalar(s); parent.add(a); a.userData.pallet.dirty=true; STATIC_PALLETS.push(a); return a; }
const STATIC_PALLETS=[];
function addCar(P,color,x,z,ry){ const c=Math.cos(ry), sn=Math.sin(ry), put=(g,cl,lx,y,lz,rx=0)=>P.addR(g,cl,x+lx*c+lz*sn,y,z-lx*sn+lz*c,ry,rx); modelCar(hsh(x,z,72)>0.62?'mpv':'sedan',(g,_,lx,y,lz,rx)=>put(g,color,lx,y,lz,rx),put); }
function addVan(P,col,stripe,x,z,ry){ const c=Math.cos(ry), s=Math.sin(ry), put=(g,cl,lx,y,lz)=>P.add(g,cl,x+lx*c+lz*s,y,z-lx*s+lz*c,ry);
  put(gR(1.86,1.7,4.6,0.22,3),col,0,1.25,0); put(gR(1.7,0.6,0.08,0.06),0x1B2340,0,1.7,2.28); put(gR(1.88,0.32,3.2,0),stripe,0,0.95,-0.5);
  for(const sx of [-0.8,0.8]) for(const lz of [1.5,-1.5]) put(gWheelLo(),0x23262F,sx,0.34,lz); }
function addMotor(P,col,x,z,ry){ const c=Math.cos(ry), s=Math.sin(ry), put=(g,cl,lx,y,lz,sx=1,sy=1,sz=1)=>P.add(g,cl,x+lx*c+lz*s,y,z-lx*s+lz*c,ry,sx,sy,sz);
  put(gR(0.36,0.42,1.2,0.12),col,0,0.62,0); put(gR(0.46,0.4,0.5,0.08),0xF97316,0,0.98,-0.42); put(gR(0.3,0.08,0.5,0.03),0x23262F,0,0.88,0.1);
  for(const lz of [0.6,-0.58]) put(gWheelLo(),0x23262F,0,0.3,lz,0.5,0.9,0.9); }
function addCage(P,x,z){ P.box(1.0,1.5,0.8,0.02,0x9AA3BA,x,0.8,z); P.box(0.9,1.2,0.7,0.04,0xDDA96D,x,0.72,z); P.box(0.96,0.04,0.76,0,0x5A6178,x,1.55,z); }
/* mobil lalu lintas: badan (warna per mobil) + detail = 2 draw call untuk semua mobil */
let CARS=null, MOTO=null;
const vehParts=f=>{ const B=new Parts(), D=new Parts(), w=P=>(g,cl,x,y,z,rx=0)=>P.addR(g,cl,x,y,z,0,rx); f(w(B),w(D)); return [B,D]; };
function carPools(n){ if(CARS) return CARS; const [B,Dt]=vehParts((b,d)=>modelCar('sedan',b,d));
  CARS={body:new InstPool(B.geometry(),gloss(stdMat(.3),0.26,0.85),n,{color:true}),detail:new InstPool(Dt.geometry(),gloss(stdMat(.4,true),0.3,0.7),n)};
  { const M=new Parts(), w=(g,cl,x,y,z,rx=0)=>M.addR(g,cl,x,y,z,0,rx); modelMoto(w,w,0x2E5BFF,0x7C3AED,0xF4F6FB);
    M.box(0.56,0.52,0.5,0.06,0x7C3AED,0,1.16,-0.7); M.box(0.58,0.07,0.52,0.02,0xF4F6FB,0,1.28,-0.7);
    MOTO=new InstPool(M.geometry(),gloss(stdMat(.45,true),0.3,0.7),Math.ceil(n/3)+4); }
  return CARS; }
/* v52: ragam kendaraan kota (hanya tampilan). Tiap mobil di lalu lintas digambar sebagai satu jenis menurut hash ID-nya:
   sedan (pool CARS), MPV keluarga, angkot (mikrolet berwarna per trayek), pikap bak terbuka berisi muatan, atau motor warga.
   Simulasi tidak berubah: panjang & jarak ikut tetap milik record `cars`. */
let CITYV=null;
const ANGKOT_COL=['#4FB3E8','#2FA866','#C0392B','#E9B526','#1F6FD1','#E07B39'];
const MOTOR_COL=['#1B2340','#C0392B','#2E5BFF','#178A55','#E5E7EB','#6B21A8','#F59E0B','#0F766E'];
function vehType(id){ const h=strHash(id+'#jenis')%100; return h<16?'motor':h<30?'angkot':h<52?'mpv':h<62?'pickup':'sedan'; }
function cityVehPools(n){ if(CITYV) return CITYV; const mk=(B,D,cnt)=>({body:new InstPool(B.geometry(),gloss(stdMat(.3),0.28,0.85),cnt,{color:true}),detail:new InstPool(D.geometry(),gloss(stdMat(.45,true),0.3,0.7),cnt)});
  const vp=(f,k)=>{ const [B,D]=vehParts(f); return mk(B,D,k); };
  CITYV={mpv:vp((b,d)=>modelCar('mpv',b,d),n),angkot:vp(modelAngkot,n),pickup:vp(modelPickup,n),motor:vp((b,d)=>modelMoto(b,d,0x3A4358),Math.ceil(n*0.3)+4)};
  return CITYV; }
/* v52: blok kampung (2,1): SPBU, masjid, deretan warung, rumah warga. Tanpa R() (lihat buildCityView). */
function kSign(g,text,sub,x,y,z,ry,w,h,bg,fg='#FFFFFF'){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:canvasTex(512,Math.round(512*h/w),(c,W,H)=>{ c.fillStyle=bg; c.fillRect(0,0,W,H); c.fillStyle=fg; c.textAlign='center'; c.textBaseline='middle';
    const t=T(text); let fs=Math.round(H*(sub?0.42:0.56)); c.font=`800 ${fs}px "Plus Jakarta Sans", system-ui, sans-serif`; while(c.measureText(t).width>W-24&&fs>10){ fs-=2; c.font=`800 ${fs}px "Plus Jakarta Sans", system-ui, sans-serif`; }
    c.fillText(t,W/2,sub?H*0.38:H/2+2); if(sub){ let f2=Math.round(H*0.24); c.font=`600 ${f2}px "Plus Jakarta Sans", system-ui, sans-serif`; c.fillText(T(sub),W/2,H*0.76); } }),side:THREE.DoubleSide}));
  m.position.set(x,y,z); m.rotation.y=ry; g.add(m); return m; }
/* v54: rambu satu muka + papan belakang abu-abu (tulisan tidak terbaca terbalik dari belakang) */
const SIGN_BACK=new THREE.MeshStandardMaterial({color:0x9AA0AC,roughness:.7});
function kBack(m,w,h){ m.material.side=THREE.FrontSide; const b=new THREE.Mesh(new THREE.PlaneGeometry(w,h),SIGN_BACK); b.rotation.y=Math.PI; b.position.z=-0.02; m.add(b); return m; }
function kMotor(P,x,z,ry,col){ const c=Math.cos(ry), s=Math.sin(ry), at=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];
  const put=(geo,cl,lx,y,lz,sx=1,sy=1,sz=1)=>{ const [wx,wz]=at(lx,lz); P.add(geo,cl,wx,y,wz,ry,sx,sy,sz); };
  put(gR(0.3,0.34,1.3,0.12),col,0,0.6,0); put(gR(0.28,0.12,0.6,0.04),0x2B2F3A,0,0.84,-0.15); for(const lz of [0.62,-0.6]) put(gWheelLo(),0x1B1E27,0,0.3,lz,0.45,0.9,0.9); put(gR(0.5,0.05,0.05,0.02),0x9AA3BA,0,1.05,0.5); }
/* ---------- v80: alat bangunan bertekstur + masjid, SPBU, warung (gaya realistis) ----------
   sheet(P,w,h,warna,x,y,z,ry,rx) = bidang (normal +z, rx dulu lalu ry) dengan uv dalam meter, dipakai bersama tekstur berulang 1 satuan:
   SEAM_TEX (atap baja, 1 ulangan = 1 m), CLAD_TEX (dinding baja, 1 m), GRID_TEX (jendela pabrik {map,glow}, 1 ulangan = 4 × 1 petak), DOME_TEX (ubin kubah), BAND_TEX (pita hias).
   Bagian bertekstur wajib masuk Parts tersendiri per tekstur, karena satu mesh = satu material. */
const TX80={}, tx80=(k,w,h,draw)=>TX80[k]||(TX80[k]=(()=>{ const t=canvasTex(w,h,draw); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=LOWP?2:8; return t; })());
const SEAM_TEX=()=>tx80('seam',64,64,(x)=>{ x.fillStyle='#F4F4F4'; x.fillRect(0,0,64,64); for(let i=0;i<2;i++){ const u=i*32; x.fillStyle='rgba(0,0,0,.30)'; x.fillRect(u+5,0,3,64); x.fillStyle='#FFFFFF'; x.fillRect(u,0,5,64); x.fillStyle='rgba(0,0,0,.05)'; x.fillRect(u+18,0,2,64); } });
const CLAD_TEX=()=>tx80('clad',64,64,(x)=>{ for(let i=0;i<4;i++){ const g=x.createLinearGradient(i*16,0,i*16+16,0); g.addColorStop(0,'#FFFFFF'); g.addColorStop(.42,'#F2F2F2'); g.addColorStop(.55,'#CFCFCF'); g.addColorStop(.92,'#D9D9D9'); g.addColorStop(1,'#FFFFFF'); x.fillStyle=g; x.fillRect(i*16,0,16,64); } });
const GRID_TEX=(()=>{ let c=null; return ()=>c||(c=(()=>{ const d=n=>(x)=>{ const r=rng(8011); x.fillStyle=n?'#000':'#59636E'; x.fillRect(0,0,256,64); for(let i=0;i<4;i++){ const on=r(); x.fillStyle=n?(on<0.6?'#FFD69A':'#1a140c'):['#8FAFC2','#9DBBCB','#7F9FB5','#A9C3CF'][i]; x.fillRect(i*64+4,4,56,56); if(!n){ x.fillStyle='rgba(255,255,255,.28)'; x.beginPath(); x.moveTo(i*64+8,60); x.lineTo(i*64+30,4); x.lineTo(i*64+44,4); x.lineTo(i*64+22,60); x.fill(); x.fillStyle='#59636E'; x.fillRect(i*64+4,31,56,3); } else { x.fillStyle='#000'; x.fillRect(i*64+4,31,56,3); } } }; return {map:tx80('grid',256,64,d(false)),glow:tx80('gridn',256,64,d(true))}; })()); })();
const DOME_TEX=()=>tx80('dome',128,128,(x)=>{ x.fillStyle='#1E7F68'; x.fillRect(0,0,128,128); const dia=(cx,cy,a,b,c)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(cx,cy-b); x.lineTo(cx+a,cy); x.lineTo(cx,cy+b); x.lineTo(cx-a,cy); x.fill(); }; for(const [cx,cy] of [[64,64],[0,0],[128,0],[0,128],[128,128]]){ dia(cx,cy,58,58,'#E9DDB8'); dia(cx,cy,52,52,'#2A9A7F'); dia(cx,cy,34,34,'#176653'); dia(cx,cy,17,17,'#D8A93C'); dia(cx,cy,9,9,'#F4EBCB'); } });
const BAND_TEX=()=>tx80('band',128,128,(x)=>{ x.fillStyle='#1B7460'; x.fillRect(0,0,128,128); x.fillStyle='#D8A93C'; x.fillRect(0,4,128,5); x.fillRect(0,119,128,5); const st=(cx,cy,r,c)=>{ x.fillStyle=c; for(const a of [0,Math.PI/4]){ x.save(); x.translate(cx,cy); x.rotate(a); x.fillRect(-r,-r,r*2,r*2); x.restore(); } }; for(const cx of [0,128]) st(cx,64,17,'#2FA287'); st(64,64,32,'#F1E8CE'); st(64,64,25,'#1B7460'); st(64,64,14,'#D8A93C'); st(64,64,7,'#F1E8CE'); });
const LAT_TEX=(()=>{ let c=null; return ()=>c||(c=(()=>{ const d=n=>(x)=>{ x.fillStyle=n?'#FFC97A':'#3E6E7C'; x.fillRect(0,0,64,64); x.strokeStyle=n?'#000':'#EFE7D2'; x.lineWidth=7; x.beginPath(); x.moveTo(0,0); x.lineTo(64,64); x.moveTo(64,0); x.lineTo(0,64); x.stroke(); x.lineWidth=5; x.beginPath(); x.arc(32,32,15,0,7); x.stroke(); }; return {map:tx80('lat',64,64,d(false)),glow:tx80('latn',64,64,d(true))}; })()); })();
function sheet(P,w,h,c,x,y,z,ry=0,rx=0,su=null,sv=null){ P.addR(gPlane(w,h),c,x,y,z,ry,rx); const l=P.l[P.l.length-1]; l.su=su??w; l.sv=sv??h; return P; }
const SPH80=()=>memo('sph80',()=>new THREE.SphereGeometry(1,LOWP?7:10,LOWP?5:7));   /* bola kecil: gSph(1) dihaluskan menurut jari-jari 1 m (±1.800 segitiga), terlalu mahal untuk sambungan pipa */
/* pipa melewati titik [x,y,z] dengan bola di tiap belokan */
function pipe80(P,pts,r,c,s=8){ for(let i=0;i<pts.length-1;i++){ const a=pts[i], b=pts[i+1], dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2], L=Math.hypot(dx,dy,dz); if(L<1e-4) continue; P.addR(memo('pp'+s,()=>new THREE.CylinderGeometry(1,1,1,s,1,true)),c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.atan2(dx,dz),Math.acos(clamp(dy/L,-1,1)),r,L,r); if(i&&HI&&r>0.05) P.add(SPH80(),c,a[0],a[1],a[2],0,r*1.12,r*1.12,r*1.12); } }
/* pagar pengaman di sepanjang titik */
function rail80(P,pts,h,c,step=1.6){ for(const y of (HI?[h,h*0.55]:[h])) pipe80(P,pts.map(p=>[p[0],p[1]+y,p[2]]),0.03,c,4); for(let i=0;i<pts.length-1;i++){ const a=pts[i], b=pts[i+1], L=Math.hypot(b[0]-a[0],b[2]-a[2]), n=Math.max(1,Math.round(L/(HI?step:step*2))); for(let k=0;k<n;k++){ const u=k/n; P.box(0.05,h,0.05,0,c,lerp(a[0],b[0],u),lerp(a[1],b[1],u)+h/2,lerp(a[2],b[2],u)); } } }
/* tangga monyet bersangkar; ry = arah orang membelakangi bangunan */
function ladder80(P,x,z,y0,y1,ry,c=0xE0A92E){ const cs=Math.cos(ry), sn=Math.sin(ry), at=(a,b)=>[x+cs*a+sn*b,z-sn*a+cs*b], H=y1-y0; for(const k of [-0.24,0.24]){ const p=at(k,0); P.box(0.05,H,0.05,0,c,p[0],(y0+y1)/2,p[1],ry); } const n=Math.floor(H/(HI?0.36:1.2)); for(let i=1;i<=n;i++) P.box(0.46,0.035,0.035,0,c,x,y0+i*H/(n+1),z,ry);
  if(HI) for(let y=y0+2.4;y<y1;y+=1.1) for(const [a,b,w,d] of [[-0.34,0.3,0.03,0.62],[0.34,0.3,0.03,0.62],[0,0.62,0.7,0.03]]){ const p=at(a,b); P.box(w,0.05,d,0,c,p[0],y,p[1],ry); } }
/* lengkung lancip: bentuk, bingkai berlubang, dan bidang isi */
const archPts=(w,hs,y0=0)=>{ const o=[[-w/2,y0],[w/2,y0]], K=HI?6:3; for(let i=0;i<=K;i++){ const t=i/K*Math.PI/3; o.push([-w/2+w*Math.cos(t),hs+w*Math.sin(t)]); } for(let i=K-1;i>=0;i--){ const t=i/K*Math.PI/3; o.push([w/2-w*Math.cos(t),hs+w*Math.sin(t)]); } return o; };
const shp=p=>{ const s=new THREE.Shape(); p.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1])); s.closePath(); return s; };
/* bentuk datar ditebalkan (pengganti ExtrudeGeometry, yang tidak ada di bundel Three): muka depan z = d, belakang z = 0, tepi luar & lubang berdinding */
function gExt(o,h,d){ const s=shp(o); if(h) s.holes.push(shp(h)); const f=new THREE.ShapeGeometry(s), P=f.attributes.position, I=f.index, n=P.count, pos=[], nor=[], uv=[], ind=[]; for(const [z,k] of [[d,1],[0,-1]]){ const b=pos.length/3; for(let i=0;i<n;i++){ pos.push(P.getX(i),P.getY(i),z); nor.push(0,0,k); uv.push(P.getX(i),P.getY(i)); } for(let i=0;i<I.count;i+=3) k>0?ind.push(b+I.getX(i),b+I.getX(i+1),b+I.getX(i+2)):ind.push(b+I.getX(i),b+I.getX(i+2),b+I.getX(i+1)); }
  const area=q=>q.reduce((a,p,i)=>{ const r=q[(i+1)%q.length]; return a+p[0]*r[1]-r[0]*p[1]; },0); for(const [q,sg] of (h?[[o,1],[h,-1]]:[[o,1]])){ const cc=(area(q)>0?1:-1)*sg; for(let i=0;i<q.length;i++){ const a=q[i], e=q[(i+1)%q.length], dx=e[0]-a[0], dy=e[1]-a[1], l=Math.hypot(dx,dy); if(l<1e-6) continue; const nx=dy/l*cc, ny=-dx/l*cc, b=pos.length/3; pos.push(a[0],a[1],0,e[0],e[1],0,e[0],e[1],d,a[0],a[1],d); for(let k=0;k<4;k++){ nor.push(nx,ny,0); uv.push(0,0); } cc>0?ind.push(b,b+1,b+2,b,b+2,b+3):ind.push(b,b+2,b+1,b,b+3,b+2); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ind); return g; }
const gArchFill=(w,hs)=>memo(`af${w}|${hs}`,()=>new THREE.ShapeGeometry(shp(archPts(w,hs))));
const gArchFrame=(w,hs,t,d)=>memo(`ar${w}|${hs}|${t}|${d}`,()=>gExt(archPts(w+t*2,hs,-t),archPts(w,hs),d));
/* balok dengan lengkung lancip di bawahnya (di antara dua tiang): lebar W, tinggi H, bukaan w */
const gSpandrel=(W,H,w,d)=>memo(`sp${W}|${H}|${w}|${d}`,()=>{ const q=archPts(w,0).slice(2), top=w*0.866, k=(H-0.18)/top; return gExt([[-W/2,0],[-W/2,H],[W/2,H],[W/2,0],...q.map(p=>[p[0],p[1]*k])],null,d); });
const gLathe=(key,prof,n)=>memo('la'+key+n,()=>new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),n));
const DOME_PROF=[[0.955,0],[0.985,0.07],[1,0.16],[0.99,0.28],[0.95,0.42],[0.87,0.57],[0.75,0.71],[0.6,0.84],[0.43,0.95],[0.27,1.04],[0.14,1.12],[0.06,1.2],[0,1.27]];
const gDome80=()=>gLathe('dome',DOME_PROF,HI?40:LIGHT.on?14:24);
const dome80=(DO,x,y,z,sx,sy,big)=>{ DO.add(gDome80(),0xFFFFFF,x,y,z,0,sx,sy,sx); const l=DO.l[DO.l.length-1]; l.su=big?18:9; l.sv=big?6:3; };
function finial80(P,x,y,z,k){ const G=0xD9A93F; P.add(gCyl(0.05,1.5,6),G,x,y+0.7*k,z,0,k,k,k); for(const [a,r] of [[0.05,0.22],[0.45,0.15],[0.78,0.1]]) P.add(SPH80(),G,x,y+a*k,z,0,r*k,r*k,r*k);
  P.add(memo('sabit',()=>{ const o=[], n=HI?14:8; for(let i=0;i<=n;i++){ const t=0.95+i/n*(Math.PI*2-1.9)+Math.PI/2; o.push([Math.cos(t)*0.34,Math.sin(t)*0.34]); } for(let i=n;i>=0;i--){ const t=1.1+i/n*(Math.PI*2-2.2)+Math.PI/2; o.push([Math.cos(t)*0.25,Math.sin(t)*0.25+0.07]); } return gExt(o,null,0.07); }),G,x,y+1.72*k,z,0,k,k,k); }
const G80=(g,P,rough,map,o={})=>{ if(P.empty) return null; const m=P.build(rough,o.cast!==false,map); if(o.mat) o.mat(m); g.add(m); if(o.clutter) View.clutter.push(m); return m; };
const glow80=(m,glow,max)=>{ m.material=m.material.clone(); m.material.emissive=C(0xFFFFFF); m.material.emissiveMap=glow; m.material.emissiveIntensity=0; View.nightMats.push({m:m.material,max}); };

function masjid80(g,P,TR,BB){ const K=KAMPUNG, X=x=>K.cx+x, Z=z=>K.cz+z, H=K.hall, hy=H.h, x0=H.x-H.w/2, x1=H.x+H.w/2, z0=H.z-H.d/2, z1=H.z+H.d/2, CR=0xF1E9D8, ST=0xD9CDB4, TL=0x1F8A70, GO=0xD9A93F, WD=0x7A4A26, DO=new Parts(), BN=new Parts(), LT=new Parts(), kit=yardKit(P,TR,BB,null);
  const box=(w,h,d,c,x,y,z,r=0,ry=0)=>P.box(w,h,d,r,c,X(x),y,Z(z),ry), add=(q,c,x,y,z,ry=0,sx=1,sy=1,sz=1,rx=0,rz=0)=>P.add(q,c,X(x),y,Z(z),ry,sx,sy,sz,rx,rz);
  /* jendela/pintu lengkung di dinding: (x,z) di muka dinding, ry = arah hadap */
  const win=(x,y,z,ry,w,hs,kind)=>{ const sn=Math.sin(ry), cs=Math.cos(ry); add(gArchFrame(w,hs,0.16,0.14),ST,x,y,z,ry); const q=kind==='pintu'?P:LT; q.add(gArchFill(w,hs),kind==='pintu'?WD:0xFFFFFF,X(x)+sn*0.05,y,Z(z)+cs*0.05,ry); if(kind!=='pintu'){ const l=LT.l[LT.l.length-1]; l.su=l.sv=2.6; }
    else { const p=(a,b,c2,sx,sy)=>P.box(sx,sy,0.05,0,c2,X(x)+cs*a+sn*0.08,b,Z(z)-sn*a+cs*0.08,ry); p(0,y+hs*0.62,0x4E2D16,0.05,hs*1.22); for(const e of [-1,1]){ for(const v of [0.28,0.72]) p(e*w*0.25,y+hs*v,0x935B31,w*0.34,hs*0.34); p(e*0.12,y+hs*0.5,GO,0.05,0.3); } } };
  /* ---- bangunan utama ---- */
  box(H.w+0.5,0.5,H.d+0.2,0xB9AE9A,H.x,0.33,H.z-0.15); box(H.w,hy,H.d,CR,H.x,hy/2+0.1,H.z); for(const [dy,o,c] of [[0.02,0.36,ST],[0.24,0.56,CR],[0.44,0.4,TL]]) box(H.w+o,0.2,H.d+o,c,H.x,hy+dy,H.z);
  box(H.w-0.7,0.06,H.d-0.7,0xBDB7AB,H.x,hy+0.58,H.z); for(const k of [-1,1]){ box(H.w+0.3,0.7,0.3,CR,H.x,hy+0.85,H.z+k*H.d/2); box(0.3,0.7,H.d,CR,H.x+k*H.w/2,hy+0.85,H.z); }
  { const me=memo('mercu',()=>gExt(archPts(0.5,0.3),null,0.2)), st=HI?0.95:1.9; for(let x=x0+0.45;x<x1;x+=st) for(const z of [z0,z1]) add(me,CR,x,hy+1.18,z-0.1); for(let z=z0+0.95;z<z1-0.3;z+=st) for(const x of [x0,x1]) add(me,CR,x-0.1,hy+1.18,z,Math.PI/2); }
  for(let i=0;i<=5;i++) for(const z of [z0-0.06,z1+0.06]) box(0.42,hy-0.6,0.16,ST,x0+0.2+i*(H.w-0.4)/5,hy/2+0.2,z); for(let i=0;i<=5;i++) for(const x of [x0-0.06,x1+0.06]) box(0.16,hy-0.6,0.42,ST,x,hy/2+0.2,z0+0.2+i*(H.d-0.4)/5);
  for(const [w,x,z,ry] of [[H.w,H.x,z1+0.15,0],[H.w,H.x,z0-0.15,Math.PI],[H.d,x1+0.15,H.z,Math.PI/2],[H.d,x0-0.15,H.z,-Math.PI/2]]) sheet(BN,w+0.3,0.62,0xFFFFFF,X(x),hy-0.62,Z(z),ry,0,Math.round(w/0.62),1);
  for(let i=0;i<5;i++){ const z=z0+(i+0.5)*(H.d-0.4)/5+0.2; win(x1,1.6,z,Math.PI/2,1.5,2.0); if(i!==2) win(x0,1.6,z,-Math.PI/2,1.5,2.0); }
  for(let i=0;i<5;i++){ const x=x0+(i+0.5)*(H.w-0.4)/5+0.2; if(i!==2) win(x,1.6,z0,Math.PI,1.5,2.0); if(i%2) win(x,1.2,z1,0,1.5,1.3); else win(x,0.3,z1,0,1.8,1.9,'pintu'); }
  /* mihrab menonjol di dinding barat (arah kiblat) */
  add(gCyl(1.6,5.0,18),CR,x0-0.1,2.6,H.z); add(gCyl(1.72,0.24,18),ST,x0-0.1,5.1,H.z); dome80(DO,X(x0-0.1),5.2,Z(H.z),1.55,1.3,0);
  /* gerbang muka utara: portal tinggi + pintu kayu + anak tangga */
  box(5.6,hy+1.6,1.3,CR,H.x,(hy+1.6)/2+0.1,z0-0.55); box(5.9,0.26,1.6,ST,H.x,hy+1.75,z0-0.55); add(gArchFrame(3.3,3.0,0.3,0.24),ST,H.x,0.45,z0-1.2,Math.PI); P.add(gArchFill(3.3,3.0),0x1B5C4C,X(H.x),0.45,Z(z0-1.22),Math.PI); win(H.x,0.45,z0-1.24,Math.PI,2.2,2.1,'pintu'); sheet(BN,5.2,0.62,0xFFFFFF,X(H.x),hy+0.95,Z(z0-1.215),Math.PI,0,8,1);
  for(let i=0;i<3;i++) box(6.2-i*0.5,0.14,1.0-i*0.3,ST,H.x,0.17+i*0.14,z0-1.7+i*0.15);
  /* ---- kubah utama ---- */
  const dy=hy+0.6, N=HI?16:10; add(gCyl(6.15,0.5,32),ST,H.x,dy+0.25,H.z); add(gCyl(5.55,1.9,32),CR,H.x,dy+1.4,H.z); add(gCyl(5.85,0.22,32),TL,H.x,dy+0.6,H.z); add(gCyl(5.9,0.26,32),ST,H.x,dy+2.42,H.z); add(gCyl(5.7,0.16,32),GO,H.x,dy+2.62,H.z);
  for(let i=0;i<N;i++){ const a=(i+0.5)/N*Math.PI*2, sn=Math.sin(a), cs=Math.cos(a); add(gArchFrame(0.8,0.62,0.1,0.12),ST,H.x+sn*5.5,dy+0.85,H.z+cs*5.5,a); LT.add(gArchFill(0.8,0.62),0xFFFFFF,X(H.x+sn*5.57),dy+0.85,Z(H.z+cs*5.57),a); const l=LT.l[LT.l.length-1]; l.su=l.sv=2.6; }
  dome80(DO,X(H.x),dy+2.68,Z(H.z),5.6,5.0,1); finial80(P,X(H.x),dy+2.68+6.2,Z(H.z),1.15);
  for(const a of [-1,1]) for(const b of [-1,1]){ const x=H.x+a*(H.w/2-1.15), z=H.z+b*(H.d/2-1.15); add(gCyl(0.95,0.24,12),ST,x,dy+0.12,z); add(gCyl(0.72,1.0,12),CR,x,dy+0.7,z); for(let i=0;i<4;i++){ const t=i*Math.PI/2; P.add(gArchFill(0.42,0.36),0x24505A,X(x)+Math.sin(t)*0.735,dy+0.38,Z(z)+Math.cos(t)*0.735,t); } add(gCyl(0.92,0.14,12),ST,x,dy+1.26,z); dome80(DO,X(x),dy+1.32,Z(z),0.88,0.9,0); finial80(P,X(x),dy+2.4,Z(z),0.4); }
  /* ---- serambi selatan: tiang bulat, lengkung, atap miring ---- */
  const S=K.serambi, sm=(S.z0+S.z1)/2, n=6, bw=(H.w-0.8)/n; box(H.w,0.12,S.z1-S.z0,0xEDE6D6,H.x,0.18,sm); box(H.w+0.3,0.1,0.5,ST,H.x,0.15,S.z1+0.1);
  for(let i=0;i<=n;i++){ const x=x0+0.4+i*bw; box(0.5,0.3,0.5,ST,x,0.36,S.z1); add(gCyl(0.17,2.5,12),CR,x,1.7,S.z1); add(gCylT(0.27,0.17,0.24,12),ST,x,2.72,S.z1); if(i<n) add(gSpandrel(bw,1.25,bw-0.42,0.26),CR,x+bw/2,2.82,S.z1-0.13); }
  for(const k of [-1,1]) add(gSpandrel(S.z1-S.z0,1.25,S.z1-S.z0-0.8,0.26),CR,H.x+k*(H.w/2-0.27)-0.13,2.82,sm,Math.PI/2);
  box(H.w+0.1,0.1,S.z1-S.z0+0.3,0xE4DAC4,H.x,4.08,sm); { const L=Math.hypot(5.3,1.1); P.addR(gR(H.w+0.9,0.14,L,0.02),0x2C8A74,X(H.x),4.72,Z(sm+0.1),0,Math.atan2(1.1,5.3)); for(let i=0;i<(HI?37:19);i++) P.addR(gR(0.07,0.07,L,0),0x1C6E5B,X(x0-0.4+i*(H.w+0.8)/(HI?36:18)),4.82,Z(sm+0.1),0,Math.atan2(1.1,5.3)); } box(H.w+1.0,0.16,0.18,ST,H.x,4.18,S.z1+0.55);
  box(8.8,1.15,0.24,CR,H.x,4.5,S.z1+0.62); box(9.1,0.16,0.34,ST,H.x,5.1,S.z1+0.62); kSign(g,'Masjid Al-Hikmah','',X(H.x),4.5,Z(S.z1+0.76),0,8.2,0.8,'#1F8A70');
  for(const sp of KP_SAJADAH){ const c=(sp.x*7|0)%2?0x8B1E1E:0x1F6F4A; box(0.75,0.02,1.15,c,sp.x,0.25,sp.z); if(HI){ box(0.6,0.022,0.98,0xD9B45A,sp.x,0.252,sp.z); box(0.54,0.024,0.92,c,sp.x,0.254,sp.z); } }
  { const bx=32.1, bz=-2.6; P.addR(gCyl(0.52,1.2,14),WD,X(bx),1.12,Z(bz),Math.PI/2,Math.PI/2); for(const k of [-1,1]){ P.addR(gCyl(0.47,0.03,14),0xEADFC4,X(bx+k*0.61),1.12,Z(bz),Math.PI/2,Math.PI/2); box(0.1,1.1,0.9,0x5A3418,bx+k*0.42,0.55,bz); } }   /* beduk */
  box(2.4,0.9,0.4,0x8A5A3B,x1-1.8,0.6,S.z1+0.95); for(let r=0;r<2;r++) for(let i=0;i<(HI?8:4);i++) box(0.2,0.07,0.28,[0x1B1E27,0x9C3B2E,0x2E5BFF,0xD9CDB4][(i+r)%4],x1-2.8+i*(HI?0.28:0.6),0.42+r*0.42,S.z1+1.0);
  /* ---- menara ---- */
  { const mx=37.5, mz=-25.5; box(3.1,0.5,3.1,0xB9AE9A,mx,0.33,mz); box(2.6,4.2,2.6,CR,mx,2.2,mz); box(2.9,0.24,2.9,ST,mx,4.4,mz); for(let i=0;i<4;i++){ const t=i*Math.PI/2; win(mx+Math.sin(t)*1.3,1.0,mz+Math.cos(t)*1.3,t,1.1,1.6,i===3?'pintu':''); } add(gCylT(1.0,1.25,0.7,16),ST,mx,4.86,mz);
    add(gCylT(0.86,1.0,9.0,16),CR,mx,9.7,mz); for(const y of [7.4,10.2,12.9]) add(gCyl(1.0,0.16,16),TL,mx,y,mz); for(let i=0;i<(HI?8:4);i++){ const t=i/(HI?8:4)*Math.PI*2; P.addR(gR(0.12,8.6,0.1,0),ST,X(mx)+Math.sin(t)*0.94,9.7,Z(mz)+Math.cos(t)*0.94,t,-0.016); }
    add(gCylT(1.55,0.9,0.6,16),ST,mx,14.4,mz); add(gCyl(1.6,0.14,16),CR,mx,14.76,mz); const rg=[]; for(let i=0;i<=12;i++){ const t=i/12*Math.PI*2; rg.push([X(mx)+Math.sin(t)*1.48,14.8,Z(mz)+Math.cos(t)*1.48]); } rail80(P,rg,0.7,GO,0.8);
    add(gCyl(0.78,2.4,14),CR,mx,16.0,mz); for(let i=0;i<4;i++){ const t=i*Math.PI/2+Math.PI/4; LT.add(gArchFill(0.6,0.9),0xFFFFFF,X(mx)+Math.sin(t)*0.8,15.05,Z(mz)+Math.cos(t)*0.8,t); const l=LT.l[LT.l.length-1]; l.su=l.sv=2.6; P.addR(gCylT(0.26,0.09,0.4,10),0x8E97A3,X(mx)+Math.sin(t+0.785)*1.05,16.6,Z(mz)+Math.cos(t+0.785)*1.05,t+0.785,Math.PI/2); }
    add(gCyl(1.05,0.2,14),ST,mx,17.25,mz); dome80(DO,X(mx),17.35,Z(mz),0.98,1.35,0); finial80(P,X(mx),19.0,Z(mz),0.6); }
  /* ---- tempat wudu ---- */
  { const wx=37.5, wz=-6.5; box(7,0.08,4,0x9DB9BE,wx,0.15,wz); box(6.4,2.9,0.2,CR,wx,1.55,wz-1.75); box(6.3,1.3,0.06,0x2C8A8F,wx,0.85,wz-1.62); if(HI) for(let i=0;i<13;i++) box(0.03,1.3,0.07,0xBFE0DF,wx-3.1+i*0.52,0.85,wz-1.615); for(const y of [0.5,0.95]) box(6.3,0.03,0.07,0xBFE0DF,wx,y,wz-1.615); box(6.2,0.35,0.7,0xC9C4B8,wx,0.3,wz-1.25); box(5.9,0.06,0.42,0x5F7F88,wx,0.46,wz-1.22); for(let i=0;i<7;i++){ box(0.06,0.06,0.26,0xC8CED6,wx-2.6+i*0.86,1.18,wz-1.5); box(0.42,0.36,0.42,0x9DB9BE,wx-2.6+i*0.86,0.33,wz-0.45,0.03); }
    for(const k of [-1,1]){ add(gCyl(0.1,2.7,10),CR,wx+k*3.1,1.5,wz+1.45); box(0.2,2.9,3.4,CR,wx+k*3.2,1.55,wz-0.1-1.0*0,0); } P.addR(gR(7.2,0.14,4.3,0.02),0x2C8A74,X(wx),3.2,Z(wz),0,0.1); if(HI) for(let i=0;i<15;i++) P.addR(gR(0.07,0.07,4.3,0),0x1C6E5B,X(wx-3.5+i*0.5),3.3,Z(wz),0,0.1); kSign(g,'Tempat Wudu','',X(wx),2.72,Z(wz+2.16),0,2.6,0.46,'#1F8A70'); }
  /* ---- halaman: pagar, gapura, pelat batu, pohon ---- */
  { const fx0=11.6, fx1=41.6, fz0=-30.2, fz1=2.6, seg=(ax,az,bx,bz)=>{ const L=Math.hypot(bx-ax,bz-az), n=Math.max(1,Math.round(L/2.6)), v=Math.abs(bz-az)>Math.abs(bx-ax); box(v?0.24:L,0.5,v?L:0.24,CR,(ax+bx)/2,0.36,(az+bz)/2); box(v?0.32:L,0.07,v?L:0.32,ST,(ax+bx)/2,0.64,(az+bz)/2); for(const y of [0.86,1.22]) box(v?0.045:L,0.045,v?L:0.045,TL,(ax+bx)/2,y,(az+bz)/2); const m=Math.round(L/(HI?0.32:0.9)); for(let k=1;k<m;k++) box(0.035,0.62,0.035,TL,lerp(ax,bx,k/m),0.98,lerp(az,bz,k/m)); for(let k=0;k<=n;k++){ const x=lerp(ax,bx,k/n), z=lerp(az,bz,k/n); box(0.36,1.4,0.36,CR,x,0.8,z); box(0.46,0.1,0.46,ST,x,1.52,z); if(HI) add(gSph(0.13,8),GO,x,1.66,z); } };
    seg(fx0,fz0,20,fz0); seg(28,fz0,fx1,fz0); seg(fx1,fz0,fx1,fz1); seg(fx0,fz0,fx0,fz1); seg(14.4,fz1,fx1,fz1);
    for(const x of [20.2,27.8]){ box(1.1,4.3,1.1,CR,x,2.25,fz0); box(1.35,0.2,1.35,ST,x,4.4,fz0); box(1.25,0.5,1.25,0xB9AE9A,x,0.35,fz0); dome80(DO,X(x),4.5,Z(fz0),0.62,0.7,0); finial80(P,X(x),5.35,Z(fz0),0.3); } add(gSpandrel(6.5,1.5,5.6,0.7),CR,24,3.1,fz0-0.35); box(6.6,0.18,0.95,ST,24,4.66,fz0); for(const ry of [0,Math.PI]) sheet(BN,6.2,0.42,0xFFFFFF,X(24),4.3,Z(fz0+(ry?-0.365:0.365)),ry,0,15,1); }
  { const pv=(x0,z0,x1,z1,c,y=0.142)=>P.box(x1-x0,0.02,z1-z0,0,c,X((x0+x1)/2),y,Z((z0+z1)/2)); pv(21.4,-30,26.6,-22.9,0xC9A98A); pv(21.8,-30,26.2,-22.9,0xE3D3B8,0.146); for(let i=0;i<4;i++) P.box(1.5,0.02,1.5,0,0xC9A98A,X(24),0.15,Z(-29+i*1.7),Math.PI/4); pv(11.9,-21.4,14.6,2.3,0xD8C7AB); pv(33.4,-22,41.3,-9,0xD8C7AB); if(HI) for(let i=0;i<6;i++) for(let j=0;j<5;j++) if((i+j)%2) pv(33.5+i*1.3,-21.9+j*2.6,34.7+i*1.3,-19.4+j*2.6,0xE3D3B8,0.146);
    for(const [x,z] of [[13.2,-28.4],[18.4,-28.4],[29.6,-28.4],[34.6,-28.8]]) kit.tree(X(x),Z(z),0.62,'ps'); for(const [a,b] of [[12.9,18.9],[29.1,35.1]]) kit.flowers(X((a+b)/2),Z(-23.4),5.4,0.8);
    for(const z of [-19.4,-11]){ box(1.7,0.5,1.7,ST,40.2,0.36,z); box(1.4,0.06,1.4,0x5B4431,40.2,0.62,z); realTree(TR,X(40.2),Z(z),0.72,1); BB.add(1.8,1.8,X(40.2),Z(z),0.17); } kit.bench(X(40.6),Z(-15.2),-Math.PI/2); kit.post(X(19.6),Z(-22.6)); kit.post(X(28.4),Z(-22.6)); kit.post(X(34.2),Z(-8.4)); }
  G80(g,DO,.38,DOME_TEX(),{clutter:true,mat:m=>{ m.material=m.material.clone(); HI&&gloss(m.material,.34,.5); }}); G80(g,BN,.6,BAND_TEX(),{cast:false,clutter:true}); G80(g,LT,.35,LAT_TEX().map,{cast:false,clutter:true,mat:m=>glow80(m,LAT_TEX().glow,0.85)});
}

const NEON80=()=>C(0xFFF6DC);
function spbu80(g,P,TR,BB){ const K=KAMPUNG, X=x=>K.cx+x, Z=z=>K.cz+z, C=K.canopy, GRN=0x178A55, WH=0xF1F2F0, DK=0x2B2F3A, RF=new Parts(), GW=new Parts(), NE=new Parts(), kit=yardKit(P,TR,BB,null);
  const box=(w,h,d,c,x,y,z,r=0,ry=0)=>P.box(w,h,d,r,c,X(x),y,Z(z),ry);
  /* ---- kanopi ---- */
  for(const dx of [-11,0,11]) for(const dz of [-5,5]){ const x=C.x+dx, z=C.z+dz; box(0.5,C.h,0.5,0xE4E6E8,x,C.h/2,z,0.05); box(0.62,0.5,0.62,GRN,x,C.h-0.3,z,0.03); for(let i=0;i<4;i++) box(0.64,0.24,0.64,i%2?0x23262D:0xF2C230,x,0.25+i*0.24,z,0.03); }
  box(C.w,0.3,C.d,WH,C.x,C.h+0.15,C.z); const fy=C.h+0.55; for(const k of [-1,1]){ box(C.w+0.5,1.05,0.22,GRN,C.x,fy,C.z+k*(C.d/2+0.14)); box(0.22,1.05,C.d+0.5,GRN,C.x+k*(C.w/2+0.14),fy,C.z); box(C.w+0.56,0.12,0.3,WH,C.x,fy+0.56,C.z+k*(C.d/2+0.14)); box(0.3,0.12,C.d+0.56,WH,C.x+k*(C.w/2+0.14),fy+0.56,C.z);
    NE.box(C.w+0.54,0.12,0.26,0,0xFFFFFF,X(C.x),fy-0.44,Z(C.z+k*(C.d/2+0.14))); NE.box(0.26,0.12,C.d+0.54,0,0xFFFFFF,X(C.x+k*(C.w/2+0.14)),fy-0.44,Z(C.z)); sheet(RF,C.w-0.1,C.d/2+0.02,0xC8CCCE,X(C.x),C.h+0.5,Z(C.z+k*C.d/4),k>0?0:Math.PI,-Math.PI/2+0.05); }
  box(C.w-0.1,0.1,0.5,0xA9AEB3,C.x,C.h+0.68,C.z);
  { const nx=HI?9:5, w=(C.w-3)/nx; for(let i=0;i<nx;i++) for(let j=0;j<2;j++){ const x=C.x-C.w/2+1.5+(i+0.5)*w, z=C.z+1.5+j*2.3; P.addR(gR(w-0.14,0.06,2.05,0),0xB9C1CC,X(x),C.h+0.86-j*0.02,Z(z),0,0.12); P.addR(gR(w-0.24,0.065,1.95,0),0x1D3566,X(x),C.h+0.865-j*0.02,Z(z),0,0.12); if(HI) for(const e of [-0.33,0,0.33]) P.addR(gR(0.02,0.07,1.95,0),0x5A76AE,X(x+e*w),C.h+0.867-j*0.02,Z(z),0,0.12); } }
  for(const dx of [-8,-3,3,8]) for(const dz of [-3.5,3.5]){ NE.box(1.6,0.06,0.5,0,0xFFFDF2,X(C.x+dx),C.h-0.02,Z(C.z+dz)); View.lampPts.push([X(C.x+dx),C.h-0.3,Z(C.z+dz)]); }
  for(const [x,z,ry,w] of [[C.x,C.z+C.d/2+0.27,0,9],[C.x,C.z-C.d/2-0.27,Math.PI,9],[C.x-C.w/2-0.27,C.z,-Math.PI/2,6],[C.x+C.w/2+0.27,C.z,Math.PI/2,6]]) kSign(g,'SPBU','Bensin · Solar · 24 jam',X(x),fy+0.06,Z(z),ry,w,0.8,'#178A55');
  /* ---- pulau pompa ---- */
  const NZ=[0xF2C230,0x2E6FD8,0x23262D], pump=(x,z)=>{ box(0.86,0.14,0.66,DK,x,0.3,z); box(0.78,1.5,0.58,WH,x,1.1,z,0.05); box(0.8,0.5,0.6,GRN,x,0.62,z,0.03); box(0.9,0.34,0.66,GRN,x,2.0,z,0.05); NE.box(0.92,0.06,0.68,0,0xFFFFFF,X(x),1.8,Z(z)); for(const k of [-1,1]){ box(0.56,0.36,0.03,0x10202A,x,1.52,z+k*0.3); box(0.42,0.1,0.034,0x7BE0A6,x,1.6,z+k*0.3); box(0.2,0.14,0.034,0xC8CED6,x+0.12,1.22,z+k*0.3); }
      for(const s of [-1,1]) for(let i=0;i<3;i++){ const hz=z-0.19+i*0.19; box(0.06,0.34,0.13,NZ[i],x+s*0.42,1.12,hz,0.02); box(0.05,0.2,0.06,DK,x+s*0.47,1.24,hz); if(HI) pipe80(P,[[X(x+s*0.47),1.12,Z(hz)],[X(x+s*0.56),0.72,Z(hz)],[X(x+s*0.52),0.5,Z(hz)],[X(x+s*0.41),0.72,Z(hz)]],0.022,0x1B1E27,5); } };
  for(const ix of K.isl){ box(1.3,0.25,5.6,0xD5D0C5,ix,0.2,K.islZ,0.1); for(let i=0;i<8;i++) box(1.34,0.12,0.7,i%2?0x23262D:0xF2C230,ix,0.17,K.islZ-2.45+i*0.7); for(const e of [-1,1]){ P.add(gCyl(0.1,0.95,10),0xF2C230,X(ix-0.35),0.78,Z(K.islZ+e*2.55)); P.add(gCyl(0.1,0.95,10),0xF2C230,X(ix+0.35),0.78,Z(K.islZ+e*2.55)); P.add(gCyl(0.105,0.14,10),0x23262D,X(ix-0.35),0.95,Z(K.islZ+e*2.55)); P.add(gCyl(0.105,0.14,10),0x23262D,X(ix+0.35),0.95,Z(K.islZ+e*2.55)); pump(ix,K.islZ+e*1.3); }
    P.add(gCyl(0.1,0.5,10),0xD7262E,X(ix+0.3),0.6,Z(K.islZ)); box(0.36,0.5,0.36,0x2E6FD8,ix-0.2,0.6,K.islZ,0.03); box(0.1,1.6,0.1,0xC8CED6,ix,2.8,K.islZ); box(0.9,0.55,0.1,GRN,ix,3.6,K.islZ,0.03); NE.box(0.7,0.35,0.12,0,0xFFFFFF,X(ix),3.6,Z(K.islZ)); }
  /* lantai: parit minyak di sekeliling kanopi, tutup tangki pendam, panah lajur */
  for(const k of [-1,1]){ box(C.w+1,0.012,0.22,0x6E737B,C.x,0.138,C.z+k*(C.d/2+0.5)); box(0.22,0.012,C.d+1.2,0x6E737B,C.x+k*(C.w/2+0.5),0.138,C.z); } for(let i=0;i<4;i++){ P.add(gCyl(0.55,0.03,18),0x8D939B,X(-38.4),0.14,Z(-20+i*2.6)); P.add(gCyl(0.4,0.035,16),[0xF2C230,0x2E6FD8,0x23262D,0x178A55][i],X(-38.4),0.142,Z(-20+i*2.6)); }
  /* ---- kios: minimarket, toilet, musala ---- */
  const S=K.kiosk, sx0=S.x-S.w/2, zf=S.z-S.d/2, zb=S.z+S.d/2; box(S.w,S.h,S.d,0xEDEAE2,S.x,S.h/2+0.1,S.z); box(S.w+0.1,0.4,S.d+0.1,0x8D9097,S.x,0.3,S.z); box(S.w-0.5,0.05,S.d-0.5,0xB9BCBE,S.x,S.h+0.14,S.z); for(const k of [-1,1]){ box(S.w+0.3,0.85,0.25,GRN,S.x,S.h+0.25,S.z+k*S.d/2); box(0.25,0.85,S.d+0.3,GRN,S.x+k*S.w/2,S.h+0.25,S.z); box(S.w+0.4,0.1,0.35,WH,S.x,S.h+0.7,S.z+k*S.d/2); box(0.35,0.1,S.d+0.4,WH,S.x+k*S.w/2,S.h+0.7,S.z); }
  sheet(GW,16,2.4,0xFFFFFF,X(S.x+3.4),1.5,Z(zf-0.03),Math.PI,0,2,1); for(let i=0;i<=8;i++) box(0.1,2.5,0.1,0x4A505B,S.x-4.6+i*2,1.5,zf-0.05); box(16.2,0.14,0.12,0x4A505B,S.x+3.4,2.72,zf-0.05); box(1.9,2.3,0.05,0xCFE3EA,S.x+3.4,1.4,zf-0.1); box(0.05,2.3,0.07,0x4A505B,S.x+3.4,1.4,zf-0.12); box(2.2,0.02,0.9,0x4A505B,S.x+3.4,0.15,zf-0.6);
  P.addR(gR(17,0.09,1.5,0.02),GRN,X(S.x+3.4),3.0,Z(zf-0.75),0,-0.1); for(let i=0;i<3;i++){ box(1.05,2.1,0.08,[0x8FA2B4,0x8FA2B4,0x1F8A70][i],S.x-11.6+i*1.7,1.2,zf-0.03); box(0.36,0.36,0.03,WH,S.x-11.6+i*1.7,1.7,zf-0.09); }
  { const mx=S.x-9.4; box(3.2,0.5,3.2,0xEDEAE2,mx,S.h+0.4,S.z); P.add(gDome80(),0x1F8A70,X(mx),S.h+0.64,Z(S.z),0,1.35,1.25,1.35); finial80(P,X(mx),S.h+2.2,Z(S.z),0.42); }
  kSign(g,'Minimarket · Toilet · Musholla','',X(S.x),S.h+0.26,Z(zf-0.15),Math.PI,12,0.66,'#178A55');
  for(let i=0;i<4;i++){ const x=S.x-3.4+i*3.2; box(1.5,0.8,1.0,0xD5D9DC,x,S.h+0.56,S.z+0.8,0.03); P.add(gCyl(0.36,0.05,14),0x33383F,X(x-0.32),S.h+0.98,Z(S.z+0.8)); } P.add(gCyl(0.75,1.5,14),0xE07B2C,X(S.x+11),S.h+0.95,Z(S.z+0.6)); P.add(gCone(0.75,0.3,14),0xE07B2C,X(S.x+11),S.h+1.85,Z(S.z+0.6)); P.add(gCyl(0.04,3,6),0x9AA3BA,X(S.x+8.4),S.h+1.6,Z(S.z-1.4));
  /* sisi belakang kios: jendela atas, pintu servis, pipa, AC, tabung gas */
  for(let i=0;i<6;i++) if(i!==3) sheet(GW,2.0,0.7,0xFFFFFF,X(S.x-10+i*4),2.9,Z(zb+0.03),0,0,0.5,1); box(1.2,2.2,0.08,0x7E8C99,S.x+2,1.2,zb+0.03); box(1.6,0.1,0.9,GRN,S.x+2,2.5,zb+0.45); for(let i=0;i<4;i++) P.add(gCyl(0.06,3.8,8),0xC9CDD1,X(S.x-12+i*8),2.0,Z(zb+0.1)); for(let i=0;i<3;i++){ box(0.95,0.7,0.36,0xE6E8EA,S.x-7.6+i*1.5,2.0,zb+0.24,0.03); P.add(gCyl(0.25,0.02,12),0x4A505B,X(S.x-7.75+i*1.5),2.0,Z(zb+0.43),0,1,1,1,Math.PI/2,0); }
  for(let i=0;i<4;i++) box(1.0,0.9,0.5,0xDCE3E6,S.x+9+i*0.05,0.55,zb+0.5,0.05); box(2.6,1.7,0.1,0x9AA3BA,S.x+7.2,0.95,zb+0.55); for(let i=0;i<5;i++) for(let j=0;j<2;j++){ P.add(gCyl(0.17,0.36,10),0x4FB05A,X(S.x+6.2+i*0.48),0.42+j*0.62,Z(zb+0.3)); P.add(gCyl(0.08,0.12,8),0x3C8C47,X(S.x+6.2+i*0.48),0.66+j*0.62,Z(zb+0.3)); }
  /* ---- totem harga ---- */
  { const tx=-42.6, tz=-29.2; box(2.6,0.5,1.4,0xB9A98F,tx,0.35,tz); box(1.7,7.6,0.5,GRN,tx,3.8,tz,0.06); box(1.9,0.4,0.6,WH,tx,7.8,tz); NE.box(1.74,0.1,0.54,0,0xFFFFFF,X(tx),7.4,Z(tz)); for(const ry of [0,Math.PI]) kSign(g,'SPBU','Bensin 90 · 92 · Solar',X(tx),5.6,Z(tz+(ry?-0.27:0.27)),ry,1.56,3.0,'#178A55'); for(const e of [-1,1]) box(0.12,7.6,0.56,WH,tx+e*0.86,3.8,tz); for(const e of [-1,1]) for(let i=0;i<5;i++) P.add(gIco(0),i%2?0xD9343F:0x4F7A35,X(tx-1+i*0.5),0.7,Z(tz+e*0.5),i,0.22,0.18,0.22); }
  G80(g,RF,.5,SEAM_TEX(),{clutter:true}); G80(g,GW,.2,GRID_TEX().map,{cast:false,clutter:true,mat:m=>{ glow80(m,GRID_TEX().glow,0.95); HI&&gloss(m.material,.18,.8); }});
  G80(g,NE,.5,null,{cast:false,clutter:true,mat:m=>{ m.material=m.material.clone(); m.material.emissive=NEON80(); m.material.emissiveIntensity=0; View.nightMats.push({m:m.material,max:0.9}); }}); }

/* deretan warung: atap seng miring, etalase, tenda bergaris, barang dagangan. Kursi KP_SEATS (z 28,7) & jalur z 29,6 tetap bebas */
function warung80(g,P,RF,GW){ const K=KAMPUNG, X=x=>K.cx+x, Z=z=>K.cz+z, box=(w,h,d,c,x,y,z,r=0,ry=0)=>P.box(w,h,d,r,c,X(x),y,Z(z),ry), WL=[0xE8D3A6,0xBFD6CF,0xE6B99B,0xCFDDB4,0xBFD0E2,0xCFCAC0], RC80=[0x8E979E,0xA4553A,0x6F8797,0x9A6A4C,0x7F9A8A,0x8A8D92], TARP=[0xD7262E,0x2E5BFF,0xF2B53A,0x178A55,0xE07B39,0x5A6178];
  K.warung.forEach((wx,i)=>{ const z=K.wZ, a=0.1, h=i%2?3.15:2.95; box(8,2.6,5,WL[i],wx,1.4,z); box(8.05,0.5,5.05,0x9B9488,wx,0.35,z); box(8,h-2.6,0.14,WL[i],wx,(h+2.7)/2,z+2.43); for(const e of [-1,1]) P.add(memo('gvl'+h,()=>gExt([[-2.5,2.6],[2.5,2.6],[2.5,h+0.18],[-2.5,h-0.32]],null,0.14)),WL[i],X(wx+e*3.93+0.07),0,Z(z),-Math.PI/2);
    const L=5.9/Math.cos(a); P.addR(gR(8.5,0.05,L,0),RC80[i],X(wx),h-0.05,Z(z),0,-a); sheet(RF,8.5,L,RC80[i],X(wx),h+0.0,Z(z),0,-Math.PI/2-a,8.5,L); box(8.6,0.16,0.08,0x6E5A48,wx,h+0.26,z+2.94);
    for(let k=0;k<8;k++) P.addR(gR(1.05,0.05,3.3,0),k%2?0xF4F1EA:TARP[i],X(wx-3.68+k*1.05),2.52,Z(z+4.1),0,0.16); for(let k=0;k<8;k++) box(1.05,0.22,0.03,k%2?0xF4F1EA:TARP[i],wx-3.68+k*1.05,2.17,z+5.72); for(const e of [-1,1]) box(0.08,2.2,0.08,0x9AA3BA,wx+e*4.0,1.2,z+5.6);
    /* bagian dalam gelap + etalase */
    box(7.2,1.5,0.06,0x2B241E,wx,1.75,z+2.5); box(7.4,1.0,0.6,0x9A6B42,wx,0.6,z+2.75); if(HI) for(let k=0;k<12;k++) box(0.03,0.96,0.62,0x7A5030,wx-3.4+k*0.62,0.6,z+2.75); box(7.6,0.06,0.8,0xEFE9DA,wx,1.12,z+2.75); if(i<4){ box(2.2,0.62,0.56,0xB9D3DA,wx-2.3,1.46,z+2.72); box(2.26,0.05,0.62,0xC8CED6,wx-2.3,1.79,z+2.72); for(let k=0;k<(HI?10:4);k++) box(0.16,0.16,0.3,[0xC9793A,0xE9C46A,0x8A4A24,0xD9A57B][k%4],wx-3.2+k*(HI?0.2:0.5),1.24+(k%2)*0.24,z+3.02); }
    for(let k=0;k<(HI?14:6);k++) box(0.13,0.24+((k*7)%3)*0.05,0.04,[0xD7262E,0xF2B53A,0x2E6FD8,0x178A55,0xE86FA6][k%5],wx-3.1+k*(HI?0.48:1.1),2.24,z+2.62); box(0.9,1.1,0.05,0x23324A,wx+3.0,1.75,z+2.56); for(let k=0;k<4;k++) box(0.6,0.06,0.06,0xF4F1EA,wx+3.0,2.1-k*0.22,z+2.57);
    for(const e of [-1.6,1.6]) P.add(gSph(0.09,8),0xFFF1C4,X(wx+e),2.32,Z(z+4.4)); for(const e of [-2.4,2.4]) box(0.08,0.8,0.08,0x6E5A48,wx+e,h+0.5,z+2.86); kBack(kSign(g,K.wNames[i],'',X(wx),h+0.72,Z(z+2.98),0,6.2,0.72,['#B91C1C','#1D4ED8','#B45309','#15803D','#C2410C','#374151'][i]),6.2,0.72);
    if(i<3){ box(4.2,0.06,1.0,0xE9EDF4,wx,0.78,z+4.0,0.03); for(const sx of [-1.6,1.6]) box(0.08,0.74,0.9,0x9AA3BA,wx+sx,0.4,z+4.0); for(const sx of [-1.1,1.1]){ box(1.1,0.08,0.45,0x2E5BFF,wx+sx,0.48,z+4.7,0.03); for(const ex of [-0.45,0.45]) box(0.06,0.42,0.06,0x9AA3BA,wx+sx+ex,0.25,z+4.7); } for(let k=0;k<4;k++) box(0.16,0.24,0.16,[0xF4F6FB,0xE9C46A,0x8B5A2B,0xD7262E][k],wx-1.2+k*0.8,0.93,z+4.0); }
    if(i===2){ box(1.7,0.75,0.85,0x2E7FB8,wx+5.4,0.85,z+4.2); box(1.7,0.75,0.7,0xBCD6DE,wx+5.4,1.6,z+4.2); box(1.9,0.1,1.1,0xD7262E,wx+5.4,2.3,z+4.2); for(const e of [-0.85,0.85]) box(0.05,0.7,0.05,0xC8CED6,wx+5.4+e,1.95,z+4.6); P.add(gCyl(0.3,0.4,12),0xC8CED6,X(wx+5.0),1.42,Z(z+4.2)); for(const sx of [-0.5,0.5]) P.add(gWheelLo(),0x23262F,X(wx+5.4+sx),0.32,Z(z+4.65),0,0.6,0.6,0.6); }
    if(i===3){ for(let k=0;k<5;k++) box(0.85,0.32,0.6,[0x9A6B42,0xD7262E,0x9A6B42,0x178A55,0x2E6FD8][k],wx-3+k*1.5,0.28,z+3.6); for(let k=0;k<5;k++) for(let q=0;q<(HI?5:2);q++) P.add(gIco(0),[0xE9C46A,0xD9A57B,0x6FAE4F,0xC0392B,0xF2B53A][k],X(wx-3.25+k*1.5+q*0.13),0.5,Z(z+3.5+(q%2)*0.2),q,0.12,0.12,0.12); }
    if(i===5){ kMotor(P,X(wx),Z(z+5.0),Math.PI/2,0x2B2F3A); for(let k=0;k<5;k++) P.add(gCyl(0.32,0.12,14),0x1B1E27,X(wx-2.4+(k%3)*0.7),0.16+(k>2?0.13:0),Z(z+4.2)); P.addR(gCyl(0.24,0.9,12),0xD7262E,X(wx+2.6),0.6,Z(z+4.3),0,Math.PI/2); box(0.4,0.3,0.4,0x3A3F48,wx+2.6,0.98,z+4.3); }
    /* belakang: tandon, jemuran, AC, tabung gas */
    if(i%2===0){ box(0.9,1.6,0.9,0xBDB8AE,wx+2.8,0.9,z-3.05); P.add(gCyl(0.5,1.0,12),[0xE07B2C,0x3B7DBE,0xE07B2C][i/2],X(wx+2.8),2.2,Z(z-3.05)); P.add(gCone(0.5,0.2,12),[0xE07B2C,0x3B7DBE,0xE07B2C][i/2],X(wx+2.8),2.8,Z(z-3.05)); } box(0.9,1.9,0.06,0x7A5030,wx-1.6,1.1,z-2.53); box(1.3,0.7,0.06,0x3E5266,wx+0.6,1.8,z-2.53); box(0.8,0.55,0.3,0xE6E8EA,wx-3.0,2.0,z-2.68,0.03); });
  for(const wx of K.warung) View.lampPts.push([X(wx),2.3,Z(K.wZ+4.6)]); }
function buildKampung(g,P,TR,BB,lamp){ const c80=g.children.length; const K=KAMPUNG, X=x=>K.cx+x, Z=z=>K.cz+z, GRN=0x169B62, WHT=0xF4F6FB;
  const box=(w,h,d,col,x,y,z,r=0.04)=>P.box(w,h,d,r,col,X(x),y,Z(z));
  const kTree=(x,z,sc=0.8)=>{ if(LOOK.real) realTree(TR,X(x),Z(z),sc,0); else { TR.add(gCyl(0.11,1.0,6),0xB58B63,X(x),0.58,Z(z)); TR.add(gSph(1,10),0x5FB880,X(x),1.03+sc*1.05,Z(z),0,sc,sc*1.25,sc); } BB.add(sc*2.4,sc*2.4,X(x),Z(z),0.1); };
  /* ---- lantai ---- */
  box(37.5,0.06,40,0xC9CED8,-23.75,0.1,-13.5,0); box(31,0.06,33,0xE8E2D4,26.2,0.1,-13.6,0); box(85,0.06,10.4,0xD8D2C6,0,0.1,25.4,0);
  for(const z0 of [-30,-27]) box(8,0.012,0.18,0xFFFFFF,-23.5,0.14,z0,0);
  if(LOOK.real) spbu80(g,P,TR,BB); else {
  /* ---- SPBU ---- */
  const C=K.canopy; for(const dx of [-11,0,11]) for(const dz of [-5,5]) box(0.5,C.h,0.5,0xE9EDF4,C.x+dx,C.h/2,C.z+dz);
  box(C.w,0.7,C.d,WHT,C.x,C.h+0.35,C.z); box(C.w+0.25,0.55,C.d+0.25,GRN,C.x,C.h+0.5,C.z); box(C.w+0.3,0.1,C.d+0.3,WHT,C.x,C.h+0.82,C.z);
  for(const dx of [-8,-3,3,8]) for(const dz of [-3.5,3.5]){ box(1.6,0.06,0.5,0xFFFDF2,C.x+dx,C.h-0.02,C.z+dz,0); View.lampPts.push([X(C.x+dx),C.h-0.3,Z(C.z+dz)]); }
  for(const ix of K.isl){ box(1.2,0.25,5.4,0xE6E1D6,ix,0.13,K.islZ); for(const dz of [-2.75,2.75]) P.add(gCyl(0.12,0.9,8),0xF0B43C,X(ix),0.45,Z(K.islZ+dz));
    for(const dz of [-1.3,1.3]){ box(0.75,1.75,0.6,WHT,ix,1.12,K.islZ+dz,0.06); box(0.6,0.45,0.04,0x1B2340,ix,1.6,K.islZ+dz-0.32,0); box(0.6,0.45,0.04,0x1B2340,ix,1.6,K.islZ+dz+0.32,0); box(0.8,0.16,0.64,GRN,ix,2.06,K.islZ+dz,0.03);
      for(const sx of [-1,1]) box(0.08,0.4,0.12,0x2B2F3A,ix+sx*0.42,1.0,K.islZ+dz,0.02); } }
  const Kk=K.kiosk; box(Kk.w,Kk.h,Kk.d,WHT,Kk.x,Kk.h/2+0.1,Kk.z,0.1); box(Kk.w+0.3,0.5,Kk.d+0.3,GRN,Kk.x,Kk.h+0.2,Kk.z); box(Kk.w*0.62,2.3,0.06,0x6F8FB8,Kk.x+2,1.45,Kk.z-Kk.d/2-0.02,0);
  box(1.6,2.3,0.07,0x2B2F3A,Kk.x+3,1.3,Kk.z-Kk.d/2-0.04,0); for(let i=0;i<3;i++) box(1.0,2.0,0.07,i===2?0x2E5BFF:0x9AA3BA,Kk.x-11+i*1.4,1.15,Kk.z-Kk.d/2-0.04,0);
  for(let i=0;i<4;i++) box(1.0,0.9,0.5,0xDCE3E6,Kk.x+9+i*0.05,0.55+i*0.0,Kk.z+Kk.d/2+0.5,0.05);
  kSign(g,'Minimarket · Toilet · Musholla','',X(Kk.x),Kk.h-0.55,Z(Kk.z-Kk.d/2-0.08),Math.PI,10,0.7,'#169B62');
  for(const [x,z,ry,w] of [[C.x,C.z+C.d/2+0.18,0,9],[C.x-C.w/2-0.18,C.z,-Math.PI/2,6]]) kSign(g,'SPBU','Bensin · Solar · 24 jam',X(x),C.h+0.5,Z(z),ry,w,0.55,'#169B62');
  box(1.7,7.6,0.5,GRN,-42.6,3.8,-29.2,0.06); box(1.9,0.4,0.6,WHT,-42.6,7.8,-29.2); for(const ry of [0,Math.PI]) kSign(g,'SPBU','Bensin 90 · 92 · Solar',X(-42.6),5.6,Z(-29.2+(ry?-0.27:0.27)),ry,1.6,3.0,'#169B62');   /* v62: digeser ke barat, jalur keluar di x −38,5 */
  }
  /* v62: papan masuk/keluar di mulut jalan SPBU (jalur di c_sim SPBU) */
  for(const [lx,t,col] of [[-4.6,'Masuk','#169B62'],[-36.2,'Keluar','#C93C3C']]){ box(0.1,1.5,0.1,0x8C93A3,lx,0.75,-29.6,0.02); kSign(g,t,'',X(lx),1.55,Z(-29.6),0,1.3,0.42,col); }
  box(0.5,1.3,0.5,0x2E5BFF,-7,0.75,-2.5,0.08); kSign(g,'Angin','',X(-7),1.62,Z(-2.24),0,0.55,0.25,'#2E5BFF');
  /* tangki BBM sedang membongkar ke tangki pendam */
  { const tx=-39.4, tz=11.5;   /* v62: dipindah ke belakang kios supaya jalur keluar SPBU bebas */ box(2.3,2.3,2.0,0xF4F6FB,tx,1.55,tz-3.4,0.25); box(2.2,0.6,1.95,0x1B2340,tx,2.15,tz-4.0,0.15); box(2.2,0.3,8.4,0x2B2F3A,tx,0.62,tz,0.05);
    P.add(gCyl(1.15,6.0,18),0xE9EDF4,X(tx),2.0,Z(tz+1.0),0,1,1,1,Math.PI/2,0); P.add(gCyl(1.18,0.25,18),GRN,X(tx),2.0,Z(tz+1.0),0,1,1,1,Math.PI/2,0);
    for(const lz of [-3.4,0.6,2.2,3.6]) for(const sx of [-1,1]) P.add(gWheelLo(),0x23262F,X(tx+sx*1.0),0.34,Z(tz+lz)); box(0.12,0.12,3.2,0x2B2F3A,tx+1.3,0.15,tz+3.2,0.04); P.add(gCyl(0.35,0.06,12),0x2B2F3A,X(tx+1.3),0.13,Z(tz+4.8)); }
  /* v62: kendaraan yang mengisi BBM kini mobil/motor sungguhan dari lalu lintas (c_sim SPBU); hanya satu motor petugas parkir di samping kios */
  kMotor(P,X(-12.6),Z(-4.2),Math.PI/2,0x1B2340);
  if(LOOK.real) masjid80(g,P,TR,BB); else {
  /* ---- masjid ---- */
  const H=K.hall, hx0=H.x-H.w/2, hz1=H.z+H.d/2;
  box(H.w,H.h,H.d,WHT,H.x,H.h/2+0.1,H.z,0.08); box(H.w+0.4,0.45,H.d+0.4,0x1F8A70,H.x,H.h+0.22,H.z,0.05);
  for(let i=0;i<5;i++){ const z=H.z-H.d/2+2+i*3; box(0.06,2.6,1.2,0x1F8A70,hx0-0.02,2.6,z,0.02); box(0.07,2.0,0.9,0xBFD8E6,hx0-0.05,2.5,z,0.02); }
  for(let i=0;i<5;i++){ const x=H.x-H.w/2+2.2+i*3.4; box(1.2,2.4,0.06,0x1F8A70,x,2.6,hz1+0.02,0.02); }
  box(1.6,5.2,3.0,WHT,hx0-0.8,2.7,H.z,0.1); P.add(gHemi(1.5,12),0x1F8A70,X(hx0-0.8),5.3,Z(H.z),0,0.55,0.7,1); /* mihrab menonjol di dinding barat (arah kiblat) */
  P.add(gCyl(5.6,1.4,24),WHT,X(H.x),H.h+1.1,Z(H.z)); P.add(gHemi(5.7,24),0x1F8A70,X(H.x),H.h+1.8,Z(H.z),0,1,0.95,1); P.add(gCyl(0.1,1.6,6),0xE9C46A,X(H.x),H.h+8.0,Z(H.z)); P.add(gSph(0.3,10),0xE9C46A,X(H.x),H.h+7.4,Z(H.z));
  for(const dx of [-1,1]) for(const dz of [-1,1]){ P.add(gCyl(0.9,1.2,12),WHT,X(H.x+dx*(H.w/2-1)),H.h+0.9,Z(H.z+dz*(H.d/2-1))); P.add(gHemi(0.9,12),0x1F8A70,X(H.x+dx*(H.w/2-1)),H.h+1.5,Z(H.z+dz*(H.d/2-1))); }
  /* serambi di sisi selatan: atap rendah bertiang */
  box(H.w,0.35,K.serambi.z1-K.serambi.z0+0.6,0x1F8A70,H.x,3.9,(K.serambi.z0+K.serambi.z1)/2); box(H.w,0.12,K.serambi.z1-K.serambi.z0,0xEFE9DA,H.x,0.18,(K.serambi.z0+K.serambi.z1)/2);
  for(let i=0;i<7;i++) box(0.3,3.7,0.3,WHT,H.x-H.w/2+0.4+i*(H.w-0.8)/6,1.95,K.serambi.z1);
  for(const sp of KP_SAJADAH) box(0.75,0.02,1.15,(sp.x*7|0)%2?0x8B1E1E:0x1F6F4A,sp.x,0.25,sp.z,0);
  box(2.4,0.7,0.35,0x8A5A3B,H.x+H.w/2-1.8,0.55,K.serambi.z1+0.5); /* rak sandal */
  kSign(g,'Masjid Al-Hikmah','',X(H.x),3.55,Z(K.serambi.z1+0.16),0,8,0.6,'#1F8A70');
  /* menara */
  { const mx=37.5, mz=-25.5; box(2.4,3,2.4,WHT,mx,1.6,mz,0.1); P.add(gCyl(0.95,15,12),WHT,X(mx),10,Z(mz)); P.add(gCyl(1.4,0.35,14),0x1F8A70,X(mx),14.2,Z(mz)); P.add(gCyl(1.0,1.6,12),WHT,X(mx),15.3,Z(mz));
    P.add(gHemi(1.05,12),0x1F8A70,X(mx),16.1,Z(mz),0,1,1.4,1); P.add(gCyl(0.06,1.2,6),0xE9C46A,X(mx),17.9,Z(mz)); for(const sx of [-1,1]) box(0.35,0.5,0.3,0x5A6178,mx+sx*0.9,14.9,mz,0.05); }
  /* tempat wudhu */
  { const wx=37.5, wz=-6.5; box(6.5,0.25,3.2,0x1F8A70,wx,2.9,wz); for(const sx of [-1,1]) for(const sz of [-1,1]) box(0.2,2.8,0.2,WHT,wx+sx*3,1.5,wz+sz*1.4); box(6.0,0.9,0.5,0xDCE3E6,wx,0.55,wz-1.2,0.05);
    for(let i=0;i<7;i++) box(0.06,0.25,0.06,0x9AA3BA,wx-2.6+i*0.86,1.25,wz-1.4,0.01); }
  /* pagar halaman masjid */
  { const F=new Parts(); const fx0=11.6, fx1=41.6, fz0=-30.2, fz1=2.6; const seg=(ax,az,bx,bz)=>{ const L=Math.hypot(bx-ax,bz-az); F.add(gR(Math.abs(bx-ax)+0.12,0.9,Math.abs(bz-az)+0.12,0.03),0xF4F6FB,X((ax+bx)/2),0.55,Z((az+bz)/2)); for(let k=0;k<=Math.floor(L/2.5);k++){ const u=k/Math.max(1,Math.floor(L/2.5)); F.add(gR(0.3,1.1,0.3,0.04),0x1F8A70,X(ax+(bx-ax)*u),0.65,Z(az+(bz-az)*u)); } };
    seg(fx0,fz0,20,fz0); seg(28,fz0,fx1,fz0); seg(fx1,fz0,fx1,fz1); seg(fx0,fz0,fx0,fz1); seg(fx0,fz1,11.8,fz1); seg(14.4,fz1,fx1,fz1);
    for(const gx of [20,28]){ F.add(gR(0.5,3.4,0.5,0.05),0x1F8A70,X(gx),1.8,Z(fz0)); } F.add(gR(8.6,0.5,0.5,0.06),0x1F8A70,X(24),3.6,Z(fz0)); P.l.push(...F.l); }
  }
  for(let i=0;i<6;i++) kMotor(P,X(3+i*0.95),Z(6.5),Math.PI/2,[0x1B2340,0xC0392B,0x2E5BFF,0xF4F6FB,0x178A55,0x1B2340][i]);
  { const H=K.hall; View.lampPts.push([X(H.x),H.h+0.6,Z(H.z+H.d/2+1)],[X(37.5),14.6,Z(-25.5)]); }
  /* ---- deretan warung (menghadap jalan selatan) ---- */
  const TARP=[0xD7262E,0x2E5BFF,0xF2B53A,0x178A55,0xE07B39,0x5A6178], SB=['#B91C1C','#1D4ED8','#B45309','#15803D','#C2410C','#374151'];
  const RT80=new Parts(); if(LOOK.real){ const RF=new Parts(); warung80(g,P,RF); G80(g,RF,.6,SEAM_TEX(),{clutter:true}); } else {
  K.warung.forEach((wx,i)=>{ const z=K.wZ; box(8,2.6,5,i===5?0xD9D5CC:0xEFE9DA,wx,1.4,z,0.06); box(8.3,0.18,5.3,0x8A93A8,wx,2.8,z,0.03); if(LOOK.real) for(let k=0;k<(HI?17:8);k++) box(0.1,0.05,5.34,0x9CA4B4,wx-4.05+k*(HI?0.506:1.16),2.91,z,0);
    P.add(gR(8.4,0.08,3.4,0.02),TARP[i],X(wx),2.55,Z(z+4.1),0,1,1,1,-0.16,0); for(const sx of [-1,1]) box(0.08,2.3,0.08,0x9AA3BA,wx+sx*4.0,1.25,z+5.6,0.02);
    box(7.4,1.0,0.6,0x8A5A3B,wx,0.6,z+2.75,0.04); box(7.6,0.06,0.8,0xEFE9DA,wx,1.12,z+2.75,0.02);
    kSign(g,K.wNames[i],'',X(wx),2.25,Z(z+2.52),0,6,0.5,SB[i]);
    if(i<3){ box(4.2,0.06,1.0,0xE9EDF4,wx,0.78,z+4.0,0.03); for(const sx of [-1.6,1.6]) box(0.08,0.74,0.9,0x9AA3BA,wx+sx,0.4,z+4.0,0.02);
      for(const sx of [-1.1,1.1]){ box(1.1,0.08,0.45,0x2E5BFF,wx+sx,0.48,z+4.7,0.03); for(const ex of [-0.45,0.45]) box(0.06,0.42,0.06,0x9AA3BA,wx+sx+ex,0.25,z+4.7,0.01); }
      for(let k=0;k<4;k++) box(0.18,0.22,0.18,[0xF4F6FB,0xE9C46A,0x8B5A2B,0xD7262E][k],wx-1.2+k*0.8,0.93,z+4.0,0.04); }
    if(i===2){ box(1.6,1.2,0.8,0xD7262E,wx+5.4,0.75,z+4.2,0.06); P.add(gCyl(0.3,0.5,10),0x9AA3BA,X(wx+5.0),1.6,Z(z+4.2)); for(const sx of [-0.5,0.5]) P.add(gWheelLo(),0x23262F,X(wx+5.4+sx),0.32,Z(z+4.65),0,0.6,0.6,0.6); }   /* gerobak bakso */
    if(i===3){ for(let k=0;k<5;k++) box(0.9,0.5,0.6,[0xE9C46A,0xF4F6FB,0xD9A57B,0x178A55,0xD7262E][k],wx-3+k*1.5,1.45,z+2.6,0.05); }
    if(i===5){ kMotor(P,X(wx),Z(z+5.0),Math.PI/2,0x2B2F3A); for(let k=0;k<3;k++) P.add(gCyl(0.32,0.12,14),0x1B1E27,X(wx-2.4+k*0.5),0.1+k*0.13,Z(z+4.4)); box(0.4,0.8,0.4,0x2E5BFF,wx+2.6,0.5,z+4.6,0.06); } });
  for(const wx of K.warung) View.lampPts.push([X(wx),2.3,Z(K.wZ+4.6)]); }
  /* rumah warga di antara masjid dan warung */
  [[10,13,0xF0E4CC],[19,13,0xE6ECFB],[28,13,0xF7E1D7],[37,13,0xE2EFE3]].forEach(([x,z,c])=>{ box(7,3.2,6.5,c,x,1.7,z,0.06); if(LOOK.real) RT80.add(houseRoof(),[0xB4664A,0x8C6A55,0xA85540,0x7C8288][(x*3|0)%4],X(x),3.36,Z(z),(x*7|0)%2?Math.PI/2:0,8.3,5.2,8.3); else P.add(new THREE.ConeGeometry(5.4,2.2,4),0xB5532E,X(x),4.4,Z(z),Math.PI/4,1,1,0.9); box(1.0,2.0,0.06,0x8A5A3B,x,1.1,z+3.27,0.02); for(const sx of [-2.2,2.2]) box(1.2,1.0,0.06,0x9DB4EE,x+sx,1.9,z+3.27,0.02);
    /* v75: teras bertiang, kusen, talang, tandon air, unit AC */
    if(LOOK.real){ for(const sx of [-2.2,2.2]){ box(1.4,0.09,0.12,0x8A5A3B,x+sx,2.44,z+3.29,0); box(1.4,0.09,0.2,0xE9E4D8,x+sx,1.36,z+3.32,0); box(0.06,1.0,0.09,0x8A5A3B,x+sx,1.9,z+3.29,0); for(const e of [-0.64,0.64]) box(0.09,1.0,0.1,0x8A5A3B,x+sx+e,1.9,z+3.29,0); }
      box(7.5,0.14,7.0,0xE9E4D8,x,3.32,z,0.02); box(4.2,0.16,1.5,0xD9D2C4,x,0.2,z+3.95,0.02); P.add(gR(4.6,0.1,1.8,0.02),0xB5532E,X(x),2.86,Z(z+4.05),0,1,1,1,0.2,0); for(const e of [-1.9,1.9]) box(0.16,2.5,0.16,0xF4F1EA,x+e,1.4,z+4.6,0.03);
      const tk=(x*7|0)%2?0xE07B2C:0x3B7DBE; box(1.1,2.9,1.1,0xCFCAC0,x+2.6,1.5,z-4.0,0.03); P.add(gCyl(0.55,1.1,12),tk,X(x+2.6),3.5,Z(z-4.0)); P.add(gCone(0.55,0.22,12),tk,X(x+2.6),4.16,Z(z-4.0)); box(0.3,0.55,0.8,0xE6E8EA,x-3.66,2.2,z+0.8,0.03); } });
  if(LOOK.real){ /* v76: rumput pekarangan, taman masjid, gang paving (tipis, karena warga berjalan di atasnya) */ const fl=(x0,z0,x1,z1,c)=>P.box(x1-x0,0.03,z1-z0,0,c,X((x0+x1)/2),0.11,Z((z0+z1)/2)), GR=G_LAWN;
    fl(5,9,42,18.6,GR); for(const hx of [10,19,28,37]) fl(hx-0.9,18.6,hx+0.9,19.4,G_PATH); fl(-14,8,3.4,18.6,GR); fl(-42,19.2,42,21.3,0xCDBFA6); fl(3.6,4,4.8,19.3,0xCDBFA6); const K=yardKit(P,TR,BB,null);
    for(const [a,b] of [[12.4,19.4],[28.6,35.6]]) P.box(b-a,0.03,6.6,0,GR,X((a+b)/2),0.145,Z(-25.8)); for(const hx of [14.5,23.5,32.5]) K.hedge(X(hx),Z(10),X(hx),Z(17.6),1.4,0.5); for(const [x,z] of [[-8,12],[-11,16.5],[0.5,10]]) K.tree(X(x),Z(z),0.62,'ps'); }
  if(!RT80.empty) g.add(RT80.build(.8,true,TILE_TEX()));
  /* pangkalan ojek & parkir motor di belakang kios SPBU */
  for(let i=0;i<5;i++) kMotor(P,X(-36+i*1.1),Z(11.5),-Math.PI/2,[0x178A55,0x178A55,0x1B2340,0x178A55,0xC0392B][i]); box(3.2,0.06,2.2,0x9AA3BA,-28,2.4,11.5); for(const sx of [-1,1]) box(0.08,2.3,0.08,0x5A6178,-28+sx*1.4,1.2,11.5);
  kSign(g,'Pangkalan Ojek','',X(-28),2.75,Z(10.35),0,3,0.42,'#178A55');
  for(const [x,z] of [[-12,9],[-2,14],[-41,18],[42,-33],[8,-28],[-6,-30],[42,4]]) kTree(x,z,0.8);
  for(const [x,z] of [[-41,-2],[-41,-22],[41.5,-28],[0,30.5],[30,30.5]]) lamp(X(x),Z(z),0);
  for(const o of g.children.slice(c80)) if(!View.clutter.includes(o)) View.clutter.push(o);   /* v80: papan nama kampung ikut hilang di Tampilan Bersih (dulu melayang di lahan kosong) */
}
function makePin(){
  const g=new THREE.Group(), P=new Parts(); P.add(gSph(0.44,18),0x2E5BFF,0,0.78,0); P.add(gCone(0.31,0.66,18),0x2E5BFF,0,0.32,0,0,1,1,1,Math.PI,0);
  const m=P.build(.35); g.add(m);
  const disc=new THREE.Mesh(new THREE.CircleGeometry(0.2,24),new THREE.MeshBasicMaterial({color:0xffffff})); disc.position.y=0.78; g.add(disc);
  g.userData.disc=disc; return g;
}
const bracketCache={};
function makeBracket(w,h,l){
  const k=[w,h,l].join('|');
  if(!bracketCache[k]){ const P=new Parts(), t=0.07, a=Math.min(w,l)*0.28;
    for(const sx of [-1,1])for(const sy of [0,1])for(const sz of [-1,1]){
      const x=sx*w/2,y=sy*h,z=sz*l/2;
      P.box(a,t,t,0,0x2E5BFF,x-sx*a/2,y,z); P.box(t,t,a,0,0x2E5BFF,x,y,z-sz*a/2); P.box(t,Math.min(a,h*0.35),t,0,0x2E5BFF,x,y+(sy?-1:1)*Math.min(a,h*0.35)/2,z);
    }
    P.keep=true; bracketCache[k]=P.build(1,false).geometry; }
  const m=new THREE.Mesh(bracketCache[k],new THREE.MeshBasicMaterial({color:0x2E5BFF,vertexColors:false}));
  const gl=new THREE.Mesh(planeG,new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false}));
  gl.scale.set(w*1.9,1,l*1.5); gl.position.y=0.05; gl.renderOrder=2;
  const bx=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),new THREE.MeshBasicMaterial({color:0x2E5BFF,transparent:true,opacity:0.035,depthWrite:false})); bx.position.y=h/2; bx.renderOrder=4;
  const ed=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w,h,l)),new THREE.LineBasicMaterial({color:0x4D7BFF,transparent:true,opacity:0.7})); ed.position.y=h/2; ed.renderOrder=5;
  const g=new THREE.Group(); g.add(m); g.add(gl); g.add(bx); g.add(ed); return g;
}
/* ---------- city ---------- */
const paveTex=(()=>{const t=canvasTex(64,64,(x,w,h)=>{x.fillStyle=LK('#EEF1FA','#FFFFFF');x.fillRect(0,0,w,h);x.fillStyle=LK('#E1E6F3','#D2CEC6');x.fillRect(0,0,w,2);x.fillRect(0,0,2,h);x.fillRect(0,31,w,1);x.fillRect(31,0,1,h);});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
const glassTex=(()=>{const t=canvasTex(64,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#9FB8F2');g.addColorStop(1,'#6E8FE6');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(0,0,w,3);x.fillRect(0,0,2,h);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(6,6,18,52);});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
function gantryTex(lines){return canvasTex(512,200,(x,w,h)=>{x.fillStyle='#1E7A4E';rr(x,4,4,w-8,h-8,16);x.fill();x.strokeStyle='#FFFFFF';x.lineWidth=5;rr(x,14,14,w-28,h-28,10);x.stroke();
  x.fillStyle='#fff';x.font='800 40px "Plus Jakarta Sans", system-ui, sans-serif';x.textBaseline='middle';
  lines.forEach((l,i)=>x.fillText(T(l),36,58+i*54));});}
const ROAD_NAMES_H={'-114':'Jl. Raya Jakarta–Bogor','-38':'Jl. Mayor Oking','38':'Jl. Industri Cibinong','114':'Jl. Tegar Beriman','190':'Jl. Pajajaran'};
const ROAD_NAMES_V={'-250':'Jl. Sukahati','-150':'Jl. Cikaret','-50':'Jl. Pemda','50':'Jl. Karadenan','150':'Jl. Pakansari','250':'Jl. Raya Citeureup'};
/* v44: warna fasad gedung kota di gaya realistis, dipilih dari posisi (bukan RAND/R) supaya tata letak kota sama di kedua gaya */
const FACADES=[0xE8E3D9,0xD9CEBC,0xCBC8C2,0xE3D7C7,0xC4CACF,0xEDE9E1,0xD3C2AE];
const FACADE=(x,z)=>FACADES[Math.abs(Math.floor(x*7.13+z*3.71))%FACADES.length];
/* v47: posisi pohon & gedung kota dicatat supaya plaza stasiun (d_part2) tidak menabraknya. Hanya mencatat, urutan R() tidak berubah */
const CITY_TREES=[], CITY_BLDG=[];
/* v75: gedung kota dengan detail (gaya realistis). Tekstur jendela 4 × 4 sel supaya tirai & lampu tiap jendela berbeda; peta nyala malam terpisah,
   jadi hanya jendela yang menyala, bukan dindingnya. Semua ragam dari hash posisi, tidak memanggil R(). */
const WIN4=(()=>{ let c=null; return ()=>c||(c=(()=>{ const draw=night=>{ const t=canvasTex(512,512,(x)=>{ const r=rng(7511); x.fillStyle=night?'#000':'#FFFFFF'; x.fillRect(0,0,512,512);
      for(let i=0;i<4;i++) for(let j=0;j<4;j++){ const X=i*128, Y=j*128, a=r(), b=r(), lit=r()<0.42; if(!night){ x.fillStyle='rgba(60,56,50,.10)'; x.fillRect(X,Y,128,3); x.fillStyle='#D9D6CF'; x.fillRect(X+18,Y+20,92,78); x.fillStyle='rgba(40,38,34,.35)'; x.fillRect(X+14,Y+98,100,5); x.fillStyle='#F6F4EF'; x.fillRect(X+12,Y+94,104,6);
          const g=x.createLinearGradient(X,Y+24,X+40,Y+94); g.addColorStop(0,'#5E7690'); g.addColorStop(0.5,'#33465C'); g.addColorStop(1,'#26364A'); x.fillStyle=g; x.fillRect(X+22,Y+24,84,68);
          x.fillStyle=b<0.5?'rgba(236,228,208,.62)':'rgba(210,220,230,.5)'; if(a<0.35) x.fillRect(X+22,Y+24,84,12+b*36); else if(a<0.7){ x.fillRect(X+22,Y+24,14+b*10,68); x.fillRect(X+92-b*10,Y+24,14+b*10,68); }
          x.fillStyle='rgba(20,24,30,.35)'; x.fillRect(X+22,Y+24,84,5); x.fillStyle='#E9E7E1'; x.fillRect(X+62,Y+24,4,68); x.fillStyle='rgba(255,255,255,.16)'; x.beginPath(); x.moveTo(X+30,Y+92); x.lineTo(X+52,Y+24); x.lineTo(X+60,Y+24); x.lineTo(X+40,Y+92); x.fill(); }
        else if(lit){ x.fillStyle=a<0.5?'#FFD79A':'#FFE9C8'; x.fillRect(X+22,Y+24,40,68); x.fillRect(X+66,Y+24,40,68); x.fillStyle='rgba(120,80,30,.45)'; if(b<0.5) x.fillRect(X+22,Y+24,84,18+b*40); } } }); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; }; return {map:draw(false),glow:draw(true)}; })()); })();
const PANE4=(()=>{ let c=null; return ()=>c||(c=(()=>{ const draw=night=>{ const t=canvasTex(256,256,(x)=>{ const r=rng(7512); x.fillStyle=night?'#000':'#AEBBC6'; x.fillRect(0,0,256,256);
      for(let i=0;i<4;i++) for(let j=0;j<4;j++){ const X=i*64, Y=j*64, k=r(), lit=r()<0.4; if(night){ if(lit){ x.fillStyle=k<0.5?'#FFDCA6':'#E9F0FF'; x.fillRect(X+3,Y+3,58,44); } continue; }
        const g=x.createLinearGradient(X,Y,X+50,Y+64), d=Math.round((k-0.5)*26); g.addColorStop(0,`rgb(${120+d},${150+d},${176+d})`); g.addColorStop(1,`rgb(${70+d},${98+d},${128+d})`); x.fillStyle=g; x.fillRect(X+3,Y+3,58,44); x.fillStyle=`rgb(${88+d},${104+d},${120+d})`; x.fillRect(X+3,Y+49,58,13); } }); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; }; return {map:draw(false),glow:draw(true)}; })()); })();
/* kotak dinding ber-UV per sisi: nx kolom di sisi ±z, nz kolom di sisi ±x, ny lantai (4 sel per ulangan). Atap memakai satu titik polos */
const gBldg=(w,h,d,nx,ny,nz)=>memo('bldg'+[w,h,d,nx,ny,nz].map(v=>(+v).toFixed(2)).join('|'),()=>{ const g=new THREE.BoxGeometry(w,h,d), U=g.attributes.uv; for(let i=0;i<24;i++){ const f=i>>2; if(f===2||f===3) U.setXY(i,0.004,0.004); else U.setXY(i,U.getX(i)*(f<2?nz:nx)/4,U.getY(i)*ny/4); } return g; });
function cityBldg(P,W,G,x,z,w,h,d,type){ const k=q=>hsh(x,z,q), ny=Math.max(2,Math.round(h/3.2)), fh=h/ny, nx=Math.max(2,Math.round(w/3)), nz=Math.max(2,Math.round(d/3)), y0=0.08, glass=type==='kaca', wall=[0xF3F0E8,0xE9DFCF,0xDDE3E6,0xF0E6DA,0xD6DCE0,0xF5F3EE,0xE6D3BC,0xD9E0D6][Math.floor(hsh(x,z,12)*8)], CN=0xC9C6BE, DK=0x4A4F58, MT=0x9AA0A8, HQ=HI, top=h+y0;
  const b=(sx,sy,sz,c,px,py,pz,r=0)=>P.box(sx,sy,sz,r,c,x+px,py,z+pz);
  const fx=[], fz=[]; for(let i=0;i<=nx;i++) fx.push(-w/2+i*w/nx); for(let i=0;i<=nz;i++) fz.push(-d/2+i*d/nz);
  if(glass) G.add(gBldg(w,h-fh,d,nx*2,(ny-1)*2,nz*2),0xFFFFFF,x,y0+fh+(h-fh)/2,z); else W.add(gBldg(w,h-fh,d,nx,ny-1,nz),wall,x,y0+fh+(h-fh)/2,z);
  /* lantai dasar: etalase kaca mundur sedikit, kolom, dan kanopi keliling */
  G.add(gBldg(w-0.5,fh-0.35,d-0.5,nx*2,2,nz*2),0xFFFFFF,x,y0+0.3+(fh-0.35)/2,z); b(w+0.1,0.34,d+0.1,CN,0,y0+0.17,0);
  for(let i=0;i<=nx;i+=2) for(const s of [-1,1]) b(0.42,fh,0.42,wall,clamp(fx[i],-w/2+0.21,w/2-0.21),y0+fh/2,s*(d/2-0.21)); for(let i=2;i<nz;i+=2) for(const s of [-1,1]) b(0.42,fh,0.42,wall,s*(w/2-0.21),y0+fh/2,fz[i]);
  b(w+0.9,0.2,d+0.9,glass?DK:CN,0,y0+fh,0,0.05); b(4.2,0.16,1.7,DK,0,y0+fh-0.32,d/2+1.0,0.04); for(const s of [-1,1]) b(0.1,fh-0.35,0.1,MT,s*1.9,y0+(fh-0.35)/2,d/2+1.7); b(1.9,2.2,0.06,0x20262E,0,y0+1.4,d/2-0.2); b(3.4,0.12,1.6,CN,0,y0+0.07,d/2+0.9);
  /* tepi lantai */
  for(let i=2;i<ny;i++) b(w+0.14,glass?0.1:0.16,d+0.14,glass?MT:CN,0,y0+i*fh,0);
  if(type==='apt'){ /* balkon berselang + unit AC di sisi pendek */
    for(let f=1;f<ny;f++) for(const s of [-1,1]) for(let i=(f+(s>0?1:0))%2?0:1;i<nz;i+=2){ const zc=(fz[i]+fz[i+1])/2, L=d/nz-0.35, X=s*(w/2+0.5), Y=y0+f*fh; b(1.0,0.12,L,CN,X,Y+0.06,zc); if(HQ){ b(0.05,0.07,L,DK,s*(w/2+0.97),Y+1.02,zc); for(const e of [-1,1]) b(0.95,0.07,0.05,DK,X,Y+1.02,zc+e*(L/2-0.03)); } b(0.035,0.82,L-0.06,hsh(x+f,z+i,3)<0.5?0xB7C6CF:wall,s*(w/2+0.96),Y+0.56,zc);
        if(HQ&&hsh(x+i,z+f,7)<0.4) b(0.34,0.62,0.7,hsh(x-i,z+f,8)<0.5?0x4F7A35:0xC98B4A,s*(w/2+0.55),Y+0.42,zc+0.6,0.06); }
    if(HQ) for(let f=1;f<ny;f++) for(const s of [-1,1]) for(let i=0;i<nx;i++) if(hsh(x+i*3,z+f+s,5)<0.55){ b(0.8,0.5,0.3,0xE6E8EA,(fx[i]+fx[i+1])/2+0.7,y0+f*fh+0.42,s*(d/2+0.18),0.03); b(0.34,0.34,0.02,0x5A6068,(fx[i]+fx[i+1])/2+0.6,y0+f*fh+0.42,s*(d/2+0.335)); } }
  else if(type==='sirip'){ /* sirip tegak peneduh */ const H=h-fh-0.1, Y=y0+fh+H/2; for(const f of fx) for(const s of [-1,1]) b(0.2,H,0.5,wall,f,Y,s*(d/2+0.2)); for(const f of fz) for(const s of [-1,1]) b(0.5,H,0.2,wall,s*(w/2+0.2),Y,f); }
  else if(type==='kisi'){ for(let f=1;f<ny;f++) for(let q=0;q<(HQ?2:1);q++){ const Y=y0+(f+1)*fh-0.3-q*0.34; for(const s of [-1,1]){ b(w+0.5,0.06,0.5,CN,0,Y,s*(d/2+0.28)); b(0.5,0.06,d+0.5,CN,s*(w/2+0.28),Y,0); } } for(const sx of [-1,1]) for(const sz of [-1,1]) b(0.7,h-fh,0.7,wall,sx*(w/2-0.2),y0+fh+(h-fh)/2,sz*(d/2-0.2),0.05); }
  else { /* gedung kaca: mullion tegak + inti beton */ if(HQ) for(const f of fx) for(const s of [-1,1]) b(0.07,h-fh,0.12,0xC9D0D6,f,y0+fh+(h-fh)/2,s*(d/2+0.03)); const cw=Math.min(4.2,w*0.3); b(cw,h+1.6,0.9,wall,-w/2+cw/2+0.4,y0+(h+1.6)/2,-d/2-0.2,0.05); }
  /* atap: dek, parapet, rumah tangga, AC sentral, saluran, tandon air */
  b(w-0.3,0.1,d-0.3,0xB4B4B0,0,top+0.02,0); for(const s of [-1,1]){ b(w+0.3,0.85,0.28,wall,0,top+0.36,s*(d/2+0.01)); b(0.28,0.85,d+0.3,wall,s*(w/2+0.01),top+0.36,0); b(w+0.42,0.09,0.42,CN,0,top+0.81,s*(d/2+0.01)); b(0.42,0.09,d+0.42,CN,s*(w/2+0.01),top+0.81,0); }
  const sx=w*0.24, sz=-d*0.26; b(3.2,2.5,3.0,wall,sx,top+1.25,sz,0.04); b(3.6,0.18,3.4,CN,sx,top+2.55,sz); b(0.9,1.9,0.05,DK,sx,top+1.0,sz+1.52); for(let i=0;i<2;i++){ P.add(gCyl(0.7,1.5,12),k(4)<0.5?0xE07B2C:0x3B7DBE,x+sx-0.8+i*1.6,top+3.4,z+sz); P.add(gCone(0.7,0.3,12),k(4)<0.5?0xE07B2C:0x3B7DBE,x+sx-0.8+i*1.6,top+4.3,z+sz); }
  const na=Math.min(4,1+Math.floor(d/6)); for(let i=0;i<na;i++){ const az=-d*0.02+i*2.5-(na-3)*0.6, ax=-w*0.2; if(Math.abs(az)>d/2-1.4) continue; b(2.0,1.1,1.5,0xDADDE0,ax,top+0.75,az,0.05); for(const e of [-0.45,0.45]) P.add(gCyl(0.38,0.06,12),0x3E444C,x+ax+e,top+1.33,z+az); if(HQ) b(0.05,0.7,1.2,0x7C828A,ax+1.01,top+0.72,az); }
  b(w*0.32,0.42,0.5,0xC3C7CB,w*0.02,top+0.45,d*0.02,0.03); b(0.5,0.42,d*0.3,0xC3C7CB,w*0.17,top+0.45,d*0.15,0.03); if(k(6)<0.6){ P.add(gCyl(0.04,3.4,6),MT,x-w*0.36,top+1.7,z-d*0.36); for(let i=0;i<3;i++) b(0.9-i*0.2,0.03,0.03,MT,-w*0.36,top+2.3+i*0.4,-d*0.36); } }
/* ventilator turbin atap (khas gudang & pabrik di sini): leher + bola bersirip */
function turbine(P,x,y,z,k=1){ P.add(gCyl(0.2,0.3,10),0x9AA3AD,x,y+0.15*k,z,0,k,k,k); P.add(gRings('turb',[[0,0.2,0.2],[0.08,0.34,0.34],[0.24,0.4,0.4],[0.4,0.32,0.32],[0.5,0.12,0.12]],HI?12:8),0xD5DAE0,x,y+0.28*k,z,0,k,k,k); if(HI) for(let i=0;i<6;i++) P.add(gR(0.03,0.36,0.82,0),0xA9B1BA,x,y+0.52*k,z,i*Math.PI/6,k,k,k); }
/* taman kecil keliling gedung: rumput, tepi beton, dan pagar semak dengan jalan masuk di tengah sisi depan */
function cityLawn(P,T,x,z,w,d,m){ P.box(w+m*2+0.4,0.07,d+m*2+0.4,0.02,0xC4BFB5,x,0.1,z); P.box(w+m*2,0.08,d+m*2,0.02,0x86A85C,x,0.115,z); P.box(3.6,0.09,m+1.0,0,0xCFCAC0,x,0.12,z+d/2+m/2);
  if(!LEAFY||!HI) return; const E=leafInto(T), hs=(a,b,k)=>hsh(a,b,k), q=(a,b)=>treeEmit(E,a,b,0.62+hsh(a,b,9)*0.18,'pd',hs,false); for(let a=-w/2-m+0.8;a<=w/2+m-0.7;a+=1.5){ if(Math.abs(a)>2.6) q(x+a,z+d/2+m-0.5); q(x+a,z-d/2-m+0.5); } }
/* rumah kampung: badan ber-UV depan/samping, teras bertiang, atap genteng beralur dengan tebal & bubungan */
const HOUSE4=(()=>{ const draw=night=>canvasTex(512,128,(x)=>{ x.fillStyle=night?'#000':'#FFFFFF'; x.fillRect(0,0,512,128); const win=(X,Y,w,h)=>{ if(night){ x.fillStyle='#FFC872'; x.fillRect(X+3,Y+3,w-6,h-6); return; } x.fillStyle='#8A6A48'; x.fillRect(X-3,Y-3,w+6,h+6); x.fillStyle='#46586A'; x.fillRect(X+2,Y+2,w-4,h-4); x.fillStyle='rgba(235,228,205,.55)'; x.fillRect(X+2,Y+2,9,h-4); x.fillRect(X+w-11,Y+2,9,h-4); x.fillStyle='#8A6A48'; x.fillRect(X+w/2-2,Y,4,h); x.fillStyle='rgba(0,0,0,.18)'; x.fillRect(X-4,Y+h+3,w+8,3); };
    win(28,38,52,42); win(176,38,52,42); win(300,40,44,40); win(420,40,44,40); if(!night){ x.fillStyle='#5E3F28'; x.fillRect(106,34,44,94); x.fillStyle='#7A5436'; x.fillRect(110,38,36,40); x.fillRect(110,84,36,40); x.fillStyle='#D8B24A'; x.fillRect(141,78,4,6); x.fillStyle='rgba(120,112,100,.5)'; x.fillRect(0,116,106,12); x.fillRect(150,116,362,12); } }); let c=null; return ()=>c||(c={map:draw(false),glow:draw(true)}); })();
const TILE_TEX=(()=>{ let t=null; return ()=>t||(t=(()=>{ const q=canvasTex(64,64,(x)=>{ x.fillStyle='#FFFFFF'; x.fillRect(0,0,64,64); for(let i=0;i<4;i++){ const g=x.createLinearGradient(i*16,0,i*16+16,0); g.addColorStop(0,'rgba(40,16,8,.34)'); g.addColorStop(0.35,'rgba(255,240,220,.14)'); g.addColorStop(1,'rgba(40,16,8,.16)'); x.fillStyle=g; x.fillRect(i*16,0,16,64); } x.fillStyle='rgba(30,12,6,.30)'; for(let j=0;j<4;j++) x.fillRect(0,j*16+13,64,3); }); q.wrapS=q.wrapT=THREE.RepeatWrapping; return q; })()); })();
const houseBody=()=>{ const g=new THREE.BoxGeometry(1,1,1).translate(0,0.5,0), U=g.attributes.uv; for(let i=0;i<24;i++){ const f=i>>2; if(f===2||f===3) U.setXY(i,0.26*2,0.95); else U.setXY(i,f===4?U.getX(i)*0.5:0.5+U.getX(i)*0.5,U.getY(i)); } return g; };
const houseRoof=()=>{ const t=[], T=(...p)=>t.push(...p), H=0.42, th=0.05, A=[-0.5,0], B=[0.5,0], M=[0,H], uv=[]; const quadZ=(a,b,u)=>{ const p=[[a[0],a[1],0.5],[b[0],b[1],0.5],[b[0],b[1],-0.5],[a[0],a[1],-0.5]]; T(...p[0],...p[2],...p[1],...p[0],...p[3],...p[2]); const q=u?(u===1?[[0,0],[6,3],[0,3],[0,0],[6,0],[6,3]]:[[0,3],[6,0],[0,0],[0,3],[6,3],[6,0]]):[[0,0],[0,0],[0,0],[0,0],[0,0],[0,0]]; for(const c of q) uv.push(c[0]+0.12,c[1]+0.4); };
  const up=p=>[p[0],p[1]+th]; quadZ(up(B),up(M),1); quadZ(up(M),up(A),2); quadZ(B,up(B),0); quadZ(up(A),A,0); for(const s of [1,-1]){ const z=s*0.5, tri=(a,b,c)=>{ T(...(s>0?[a[0],a[1],z,b[0],b[1],z,c[0],c[1],z]:[a[0],a[1],z,c[0],c[1],z,b[0],b[1],z])); for(let i=0;i<3;i++) uv.push(0.12,0.4); }; tri(A,B,up(B)); tri(A,up(B),up(M)); tri(A,up(M),up(A)); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(t,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.computeVertexNormals(); return g; };
/* ---------- v76: halaman blok kota (gaya realistis) ----------
   yardKit = alat menata halaman: aspal parkir + marka, jalan setapak, rumput, kolam, bangku, lapangan, taman bermain. Semua koordinat = koordinat
   Parts yang diberikan; ox/oz = geseran ke koordinat dunia (halaman toko memakai koordinat lokal). Tidak memanggil R(), ragam dari hsh.
   Mobil & motor parkir dikumpulkan di PARKED, lalu buildParked() menggambarnya lewat InstPool (ikut pemangkasan layar & Tampilan Bersih).
   Tinggi permukaan: pelat blok 0,08 < aspal 0,125 < marka 0,137 < paving 0,15 < rumput 0,16 < setapak di atas rumput 0,175. */
const parkMirror=(gx,gz)=>gx===1?[-1,-1]:gz===1?[1,-1]:[1,1];
const PARKED=[], CAR_PAINT=[0xF4F5F7,0xF4F5F7,0xE3E6EA,0xB9BFC8,0x8D949F,0x4A505B,0x23262D,0x23262D,0xA92B2B,0x274E8C,0x6B4A36,0x2F5D50], G_ASP=0x676A70, G_KERB=0xD0CCC2, G_LAWN=0x86A85C, G_PATH=0xDCCFB6;
/* v77: catatan halaman untuk warga (d_part2 blok "v77"): obs = penghalang jalan kaki [x,z,setengah lebar,setengah panjang,lonjong?], way = permukaan enak dijalani,
   seat = tempat duduk/berdiri {x,z,y,h,t,g}, play = taman bermain, court = lapangan, pts = titik di setapak. Semua koordinat dunia. */
const YARD={obs:[],way:[],seat:[],play:[],court:[],pts:[],ng:0};
function yardKit(P,T,BB,WT,ox=0,oz=0){ const hs=(x,z,k=0)=>hsh(x+ox,z+oz,k), HQ=HI;
  const solid=(x,z,hx,hz,e=0)=>YARD.obs.push([x+ox,z+oz,hx,hz,e]), seat=(t,g,x,z,h,y)=>YARD.seat.push({t,g,x:x+ox,z:z+oz,h,y});
  const rect=(x0,z0,x1,z1,top,c,h=0.05)=>{ if(c===G_PATH||c===0xE2D6C0) YARD.way.push([x0+ox,z0+oz,x1+ox,z1+oz,0]); P.box(x1-x0,h,z1-z0,0,c,(x0+x1)/2,top-h/2,(z0+z1)/2); }, box=(w,h,d,c,x,y,z,r=0,ry=0)=>P.box(w,h,d,r,c,x,y,z,ry);
  const tree=(x,z,s=0.6,k=0)=>{ solid(x,z,0.4,0.4,1); realTree(T,x,z,s,k,ox,oz); BB.add(s*2.4,s*2.4,x,z,0.17); }, bush=(x,z,s=0.6)=>{ solid(x,z,0.6,0.6,1); treeEmit(leafInto(T),x,z,s,'pd',hs,false); };
  const hedge=(x0,z0,x1,z1,step=1.3,s=0.55)=>{ const L=Math.hypot(x1-x0,z1-z0), n=Math.max(1,Math.round(L/(HQ?step:step*(LIGHT.on?3:1.8)))); for(let i=0;i<=n;i++) bush(lerp(x0,x1,i/n),lerp(z0,z1,i/n),s*(0.9+hs(x0+i,z0,4)*0.25)); };
  const lawn=(x0,z0,x1,z1)=>{ rect(x0-0.16,z0-0.16,x1+0.16,z1+0.16,0.145,G_KERB,0.07); rect(x0,z0,x1,z1,0.16,G_LAWN,0.06); };
  const path=(x0,z0,x1,z1,w=1.8,c=G_PATH)=>{ YARD.way.push([x0+ox,z0+oz,x1+ox,z1+oz,w]); YARD.pts.push([x0+ox,z0+oz],[x1+ox,z1+oz]); const L=Math.hypot(x1-x0,z1-z0); P.box(w,0.05,L,0,c,(x0+x1)/2,0.15,(z0+z1)/2,Math.atan2(x1-x0,z1-z0)); };
  /* setapak melengkung: ruas lurus pendek + lingkaran di sambungannya */
  const curve=(pts,w=1.7,c=G_PATH)=>{ const n=HQ?7:4, o=[]; for(let i=0;i+1<pts.length;i++){ const a=pts[Math.max(0,i-1)],b=pts[i],d=pts[i+1],e=pts[Math.min(pts.length-1,i+2)]; for(let k=0;k<n;k++){ const t=k/n,q=t*t,r=q*t, f=j=>0.5*(2*b[j]+(d[j]-a[j])*t+(2*a[j]-5*b[j]+4*d[j]-e[j])*q+(3*b[j]-a[j]-3*d[j]+e[j])*r); o.push([f(0),f(1)]); } } o.push(pts[pts.length-1]);
    for(let i=0;i<o.length;i++){ P.add(gCyl(w/2,0.05,HQ?14:8),c,o[i][0],0.15,o[i][1]); if(i) path(o[i-1][0],o[i-1][1],o[i][0],o[i][1],w,c); } };
  const bench=(x,z,ry)=>{ const cs=Math.cos(ry), sn=Math.sin(ry), sg=++YARD.ng; solid(x,z,Math.abs(cs)*0.75+Math.abs(sn)*0.25,Math.abs(sn)*0.75+Math.abs(cs)*0.25); for(const k of [-0.38,0.38]) seat('bangku',sg,x+cs*k-sn*0.03,z-sn*k-cs*0.03,ry,0.2); box(1.5,0.07,0.45,0x9A6B42,x,0.56,z,0.02,ry); box(1.5,0.36,0.06,0x9A6B42,x-sn*0.22,0.84,z-cs*0.22,0.02,ry); for(const k of [-0.6,0.6]) box(0.07,0.42,0.42,0x4A505B,x+cs*k,0.34,z-sn*k,0,ry); };
  const post=(x,z,ry)=>{ solid(x,z,0.12,0.12); P.add(gCyl(0.05,3.2,6),0x4A505B,x,1.7,z); P.add(gCylT(0.12,0.26,0.24,8),0x4A505B,x,3.4,z); P.add(gSph(0.15,8),0xFFF4D6,x,3.22,z); View.lampPts.push([x+ox,3.2,z+oz,0,0.22]); };
  const bin=(x,z)=>{ solid(x,z,0.25,0.25); P.add(gCyl(0.22,0.75,8),0x2F7D57,x,0.52,z); P.add(gCyl(0.24,0.06,8),0x23262D,x,0.92,z); };
  const kerb=(x0,z0,x1,z1)=>rect(Math.min(x0,x1)-0.08,Math.min(z0,z1)-0.08,Math.max(x0,x1)+0.08,Math.max(z0,z1)+0.08,0.2,G_KERB,0.14);
  const park=(ty,x,z,ry,c)=>{ solid(x,z,ty==='motor'?0.4:0.95,ty==='motor'?0.9:2.2); PARKED.push([ty,x+ox,z+oz,ry,c??CAR_PAINT[Math.floor(hs(x,z,31)*CAR_PAINT.length)]]); if(ty!=='motor') BB.add(2.5,5,x,z,0.14); };
  /* deret petak parkir tegak lurus sumbu x; head = +1 moncong ke +z. skip(x) = petak dikosongkan (mulut jalan); pulau hijau tiap 8 petak */
  const stalls=(x0,x1,z,head,fill=0.72,skip)=>{ const W=2.6, n=Math.floor((x1-x0)/W), m=x0+((x1-x0)-n*W)/2; let line=-1;
    for(let i=0;i<n;i++){ const x=m+(i+0.5)*W; if(skip&&skip(x)) { line=-1; continue; }
      if(i%9===8){ rect(x-0.95,z-2.3,x+0.95,z+2.3,0.2,G_KERB,0.14); rect(x-0.8,z-2.15,x+0.8,z+2.15,0.215,G_LAWN,0.05); tree(x,z,0.5,['mg','kt'][Math.floor(hs(x,z,8)*2)]); line=-1; continue; }
      if(line!==i) rect(x-W/2-0.05,z-2.5,x-W/2+0.05,z+2.5,0.137,0xFFFFFF,0.012); rect(x+W/2-0.05,z-2.5,x+W/2+0.05,z+2.5,0.137,0xFFFFFF,0.012); line=i+1;
      if(HQ) box(1.7,0.12,0.16,0xE4C24A,x,0.18,z+head*2.15); const h=hs(x,z,30); if(h<fill){ const q=hs(x,z,33); park(q<0.48?'sedan':q<0.93?'mpv':'pickup',x+(hs(x,z,34)-0.5)*0.24,z-head*0.05+(hs(x,z,35)-0.5)*0.3,(head>0?0:Math.PI)+(hs(x,z,36)-0.5)*0.05+(hs(x,z,37)<0.3?Math.PI:0)); } } };
  const arrow=(x,z,ry)=>{ box(0.16,0.012,1.5,0xFFFFFF,x,0.132,z,0,ry); const sn=Math.sin(ry), cs=Math.cos(ry); for(const k of [-1,1]) box(0.16,0.012,0.8,0xFFFFFF,x+sn*0.55+cs*k*0.25,0.132,z+cs*0.55-sn*k*0.25,0,ry-k*0.7); };
  /* mulut jalan ke jalan raya lewat trotoar: aspal, garis henti, pos & palang parkir */
  const mouth=(x,z0,z1,dir,booth=true)=>{ rect(x-3,Math.min(z0,z1),x+3,Math.max(z0,z1),0.125,G_ASP); const zi=z0+dir*0.4; for(let i=0;i<5;i++) rect(x-2.6+i*1.1,Math.min(zi,zi+dir*1.6),x-2.05+i*1.1,Math.max(zi,zi+dir*1.6),0.137,0xFFFFFF,0.012); arrow(x-1.5,z0-dir*3.2,dir>0?0:Math.PI); arrow(x+1.5,z0-dir*3.2,dir>0?Math.PI:0);
    if(booth){ const zb=z0-dir*1.2; rect(x-0.45,zb-0.9,x+0.45,zb+0.9,0.24,G_KERB,0.16); box(0.6,1.15,0.5,0xE9EDF4,x,0.8,zb,0.04); box(0.5,0.3,0.04,0x23324A,x,1.05,zb-dir*0.27); for(const k of [-1,1]){ box(0.18,0.95,0.18,0xE0A92E,x+k*0.36,0.7,zb+dir*0.6); for(let i=0;i<4;i++) box(0.56,0.08,0.06,i%2?0xF4F5F7:0xD23B3B,x+k*(0.72+i*0.56),1.1,zb+dir*0.6); } } };
  const water=(w,d,x,y,z)=>WT.box(w,0.04,d,0,0x4FA9C4,x,y,z);
  const umbrella=(x,z,c)=>{ P.add(gCyl(0.035,2.3,6),0xD7DCEA,x,1.3,z); P.add(gCone(1.35,0.5,8),c,x,2.5,z); };
  const cafe=(x,z,c)=>{ const sg=++YARD.ng; solid(x,z,1.15,1.15,1); for(let i=0;i<4;i++){ const a=i*1.571+0.5; seat('kafe',sg,x+Math.sin(a)*0.97,z+Math.cos(a)*0.97,a+Math.PI,0.21); } umbrella(x,z,c); P.add(gCyl(0.5,0.05,12),0xF1EEE6,x,0.86,z); P.add(gCyl(0.05,0.7,6),0x4A505B,x,0.5,z); for(let i=0;i<4;i++){ const a=i*1.571+0.5; box(0.4,0.05,0.4,0xB07B4A,x+Math.sin(a)*0.95,0.58,z+Math.cos(a)*0.95,0.02,a); box(0.4,0.4,0.05,0xB07B4A,x+Math.sin(a)*1.14,0.8,z+Math.cos(a)*1.14,0.02,a); box(0.06,0.42,0.06,0x4A505B,x+Math.sin(a)*0.95,0.36,z+Math.cos(a)*0.95); } };
  const fountain=(x,z,r=2.6)=>{ solid(x,z,r+0.1,r+0.1,1); for(let i=0;i<3;i++){ const a=0.8+i*2.3+hs(x,z,i)*0.8; seat('berdiri',++YARD.ng,x+Math.sin(a)*(r+0.75),z+Math.cos(a)*(r+0.75),a+Math.PI,0.18); } P.add(gCyl(r+1.9,0.05,24),0xE6DCC8,x,0.155,z); P.add(gCyl(r,0.5,24),0xCFC9BD,x,0.4,z); WT.add(gCyl(r-0.22,0.04,24),0x4FA9C4,x,0.64,z); P.add(gCylT(0.3,0.45,1.0,10),0xCFC9BD,x,1.0,z); P.add(gCylT(1.05,0.35,0.28,14),0xCFC9BD,x,1.55,z); WT.add(gCyl(0.95,0.03,14),0x7CC6DA,x,1.7,z); P.add(gCylT(0.12,0.2,0.6,8),0xCFC9BD,x,1.95,z); WT.add(gCone(0.32,1.1,8),0xD6EEF5,x,2.6,z); };
  /* lapangan serbaguna 15 × 26 m: garis, ring basket / gawang futsal, pagar jaring */
  const court=(x,z,futsal)=>{ YARD.court.push({x:x+ox,z:z+oz,futsal:!!futsal}); for(const k of [-1,1]) solid(x+k*9.1,z,0.1,14.6); solid(x,z-14.6,9.1,0.1); solid(x-2.28,z+14.6,6.8,0.1); solid(x+7.85,z+14.6,1.3,0.1); const a=7.5, b=13, L=0xFFFFFF, ln=(x0,z0,x1,z1)=>rect(x+Math.min(x0,x1)-0.05,z+Math.min(z0,z1)-0.05,x+Math.max(x0,x1)+0.05,z+Math.max(z0,z1)+0.05,0.187,L,0.012);
    rect(x-a-1.6,z-b-1.6,x+a+1.6,z+b+1.6,0.165,futsal?0x4F7F58:0x8F4B3C,0.09); rect(x-a,z-b,x+a,z+b,0.177,futsal?0x3F8F63:0x3C6E8F,0.09);
    ln(-a,-b,a,-b); ln(-a,b,a,b); ln(-a,-b,-a,b); ln(a,-b,a,b); ln(-a,0,a,0); const ring=(r,cz)=>{ const n=HQ?20:10; for(let i=0;i<n;i++){ const t=(i+0.5)/n*6.283; box(r*6.4/n,0.012,0.1,L,x+Math.sin(t)*r,0.182,z+cz+Math.cos(t)*r,0,t); } }; ring(1.8,0);
    for(const k of [-1,1]){ if(futsal){ ln(-3,k*b,-3,k*(b-4)); ln(3,k*b,3,k*(b-4)); ln(-3,k*(b-4),3,k*(b-4)); for(const e of [-1.5,1.5]) box(0.09,2.0,0.09,L,x+e,1.15,z+k*b); box(3.09,0.09,0.09,L,x,2.13,z+k*b); for(let i=0;i<=6;i++) P.add(gR(0.025,2.2,0.025,0),0xD5DAE0,x-1.5+i*0.5,1.15,z+k*(b+0.45),0,1,1,1,-k*0.42,0); }
      else { ln(-2.45,k*b,-2.45,k*(b-5.8)); ln(2.45,k*b,2.45,k*(b-5.8)); ln(-2.45,k*(b-5.8),2.45,k*(b-5.8)); P.add(gCyl(0.09,3.3,8),0x4A505B,x,1.8,z+k*(b+0.7)); box(0.1,0.1,1.2,0x4A505B,x,3.3,z+k*(b+0.2)); box(1.8,1.05,0.05,0xF4F5F7,x,3.5,z+k*(b-0.42)); box(0.6,0.45,0.06,0xD23B3B,x,3.35,z+k*(b-0.42)); box(0.5,0.03,0.5,0xE8762C,x,3.1,z+k*(b-0.72),0.01); } }
    const fx=a+1.6, fz=b+1.6; for(const k of [-1,1]){ for(let i=0;i<=6;i++) box(0.07,3.0,0.07,0x2F5D50,x+k*fx,1.65,z-fz+i*fz/3); for(let i=0;i<=4;i++) box(0.07,3.0,0.07,0x2F5D50,x-fx+i*fx/2,1.65,z+k*fz); if(k>0) box(0.07,3.0,0.07,0x2F5D50,x+6.55,1.65,z+fz); for(const y of (HQ?[0.7,1.3,1.9,2.5,3.1]:[1.2,3.1])){ box(0.03,0.03,fz*2,0x3F7466,x+k*fx,y,z); if(k<0||y>2.4) box(fx*2,0.03,0.03,0x3F7466,x,y,z+k*fz); else { box(fx+4.55,0.03,0.03,0x3F7466,x+(4.55-fx)/2,y,z+fz); box(fx-6.55,0.03,0.03,0x3F7466,x+(fx+6.55)/2,y,z+fz); } } } };
  /* taman bermain: pasir, perosotan, ayunan, jungkat-jungkit, panjatan */
  const playground=(x,z)=>{ YARD.play.push({x:x+ox,z:z+oz,q:hs(x,z,9)}); solid(x-3.4,z-1.6,0.7,0.7); solid(x-3.4,z+0.6,0.35,1.2); solid(x+2.2,z-2.6,2.1,1.2); solid(x+2.4,z+2.4,1.55,0.8); solid(x-1.5,z+3.1,1.1,1.1,1); for(const k of [-1.7,1.5]) seat('orangtua',++YARD.ng,x+k,z-5.75,k*0.12,0.16); rect(x-6,z-5,x+6,z+5,0.18,0xE3C98F,0.09); for(const k of [-1,1]){ box(12.3,0.2,0.18,0xC96A3A,x,0.2,z+k*5.05); box(0.18,0.2,10.2,0xC96A3A,x+k*6.05,0.2,z); }
    { const sx=x-3.4, sz=z-1.6; for(const a of [-0.6,0.6]) for(const b of [-0.6,0.6]) box(0.12,2.9,0.12,0x2E6FD8,sx+a,1.6,sz+b); box(1.4,0.1,1.4,0xF2B53A,sx,1.65,sz); P.add(new THREE.ConeGeometry(1.25,0.8,4),0xD23B3B,sx,3.4,sz,Math.PI/4); P.add(gR(0.7,0.07,3.1,0),0xE8762C,sx,0.95,sz+2.0,0,1,1,1,0.52,0); for(const a of [-0.36,0.36]) P.add(gR(0.06,0.3,3.1,0),0xF2B53A,sx+a,1.06,sz+2.0,0,1,1,1,0.52,0); for(let i=0;i<5;i++) box(0.7,0.06,0.09,0xF4F5F7,sx,0.35+i*0.3,sz-0.95+i*0.05); }
    { const sx=x+2.2, sz=z-2.6; for(const a of [-1.9,1.9]) for(const b of [-1,1]) P.add(gCyl(0.06,2.6,6),0x178A55,sx+a,1.4,sz+b*0.45,0,1,1,1,-b*0.34,0); box(3.9,0.1,0.1,0x178A55,sx,2.62,sz); }
    { const sx=x+2.4, sz=z+2.4; box(0.2,0.5,0.4,0x4A505B,sx,0.42,sz); } P.add(gHemi(1.1,HQ?14:8),0x2E9FD8,x-1.5,0.18,z+3.1); };
  const gazebo=(x,z)=>{ P.add(gCyl(2.7,0.22,8),0xD8D2C4,x,0.24,z); for(let i=0;i<6;i++){ const a=i*1.0472; P.add(gCyl(0.09,2.6,8),0xF4F1EA,x+Math.sin(a)*2.2,1.6,z+Math.cos(a)*2.2); if(i!==0){ const b=a+0.5236; box(2.0,0.06,0.4,0x9A6B42,x+Math.sin(b)*1.75,0.72,z+Math.cos(b)*1.75,0,b); if(i%2) seat('gazebo',YARD.ng+1,x+Math.sin(b)*1.72,z+Math.cos(b)*1.72,b+Math.PI,0.36); } } YARD.ng++; P.add(new THREE.CylinderGeometry(0.15,3.1,1.3,6),0xA4472A,x,3.5,z); P.add(gSph(0.16,8),0xE0A92E,x,4.25,z); };
  /* kolam renang apartemen: dek, bak, kursi santai, payung, pagar tanaman */
  const pool=(x0,z0,x1,z1)=>{ const x=(x0+x1)/2, z=(z0+z1)/2; solid(x,z,(x1-x0)/2,(z1-z0)/2); rect(x0,z0,x1,z1,0.165,0xD9C7AC,0.09); if(HQ) for(let q=x0+0.6;q<x1;q+=0.6) rect(q-0.015,z0,q+0.015,z1,0.169,0xBFA986,0.012); const w=5.4, d=Math.min(16,z1-z0-6); box(w+0.7,0.16,d+0.7,0xF4F1EA,x-0.8,0.18,z,0); water(w,d,x-0.8,0.275,z); for(const k of [-1,0,1]) WT.box(0.14,0.045,d-1.2,0,0x2F7FA0,x-0.8+k*1.7,0.276,z); P.add(gCyl(1.5,0.16,16),0xF4F1EA,x+3.6,0.18,z1-2.4); WT.add(gCyl(1.25,0.04,16),0x7CC6DA,x+3.6,0.275,z1-2.4);
    for(let i=0;i<5;i++){ const q=z0+2.4+i*(z1-z0-8.5)/4; box(0.62,0.1,1.25,0xF7F5EE,x1-1.5,0.42,q+0.0,0.03,Math.PI/2); P.add(gR(0.62,0.08,0.7,0),0xF7F5EE,x1-0.75,0.62,q,Math.PI/2,1,1,1,-0.75,0); if(i%2===0) umbrella(x1-1.3,q+1.0,[0x2E6FD8,0xE8762C,0x178A55][i/2]); }
    hedge(x0+0.3,z0+0.3,x1-0.3,z0+0.3); hedge(x0+0.3,z1-0.3,x1-0.3,z1-0.3); };
  const flowers=(x,z,w,d)=>{ solid(x,z,w/2+0.1,d/2+0.1); rect(x-w/2-0.12,z-d/2-0.12,x+w/2+0.12,z+d/2+0.12,0.26,0xB9A98F,0.16); rect(x-w/2,z-d/2,x+w/2,z+d/2,0.28,0x5B4431,0.06); const nx=Math.max(1,Math.round(w/(HQ?0.42:LIGHT.on?1.3:0.7))), nz=Math.max(1,Math.round(d/(HQ?0.42:LIGHT.on?1.3:0.7))), FL=[0xD9343F,0xF2B53A,0xE86FA6,0xF4F5F7,0x8E5BD0]; const base=Math.floor(hs(x,z,3)*5), fk=HQ?1:LIGHT.on?2.4:1.6; for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){ const a=x-w/2+(i+0.5)*w/nx+(hs(i+x,j+z,1)-0.5)*0.15, b=z-d/2+(j+0.5)*d/nz+(hs(i+x,j+z,2)-0.5)*0.15; P.add(gIco(0),0x4F7A35,a,0.34,b,i,0.2*fk,0.13*fk,0.2*fk); P.add(gIco(0),FL[(base+(j%2))%5],a,0.47,b,j,0.12*fk,0.09*fk,0.12*fk); } };
  return {solid,rect,box,tree,bush,hedge,lawn,path,curve,bench,post,bin,kerb,park,stalls,arrow,mouth,water,umbrella,cafe,fountain,court,playground,gazebo,pool,flowers,hs}; }
/* motor tanpa pengendara: B = badan berwarna, D = rincian (juga dipakai parkiran & ojek stasiun) */
function motoParts(B,D){ const M=(P,c)=>{ P.add(gBody('mtb',[[0.5,0.95],[0.6,0.62],[0.5,0.4],[0.2,0.3],[-0.12,0.3],[-0.42,0.42],[-0.78,0.7],[-0.8,0.8],[-0.55,0.82],[-0.12,0.76],[0.02,0.42],[0.3,0.4],[0.4,0.62],[0.4,0.95]],0.13,0.045),c,0,0,0); }; M(B,0xFFFFFF);
      D.box(0.24,0.09,0.72,0.04,0x1B1E27,0,0.85,-0.36); D.box(0.56,0.045,0.045,0,0x23262F,0,1.04,0.4); D.box(0.2,0.12,0.1,0.04,0xF7F9FF,0,0.92,0.55); for(const lz of [0.68,-0.58]){ D.add(gRim(0.28,0.1),0x1B1E27,0,0.28,lz); D.add(gRim(0.17,0.108),0xAEB6C8,0,0.28,lz); } }
/* mobil & motor parkir: satu pasang InstPool per jenis */
function buildParked(list=PARKED,clutter=true){ if(!list.length) return; const m=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), v=new THREE.Vector3(), one=new THREE.Vector3(1,1,1), F={sedan:(b,d)=>modelCar('sedan',b,d),mpv:(b,d)=>modelCar('mpv',b,d),pickup:modelPickup,motor:null};
  for(const ty in F){ const l=list.filter(p=>p[0]===ty); if(!l.length) continue; let B,D; if(F[ty]) [B,D]=vehParts(F[ty]); else { B=new Parts(); D=new Parts(); motoParts(B,D); }
    const body=new InstPool(B.geometry(),gloss(stdMat(.3),0.28,0.85),l.length,{color:true,cast:!LOWP}), det=new InstPool(D.geometry(),gloss(stdMat(.45,true),0.3,0.7),l.length,{cast:!LOWP});
    for(const [,x,z,ry,c] of l){ e.set(0,ry,0); m.compose(v.set(x,0.11,z),q.setFromEuler(e),one); const i=body.alloc(), j=det.alloc(); body.set(i,m); det.set(j,m); body.color(i,'#'+c.toString(16).padStart(6,'0')); } if(clutter) View.clutter.push(body.mesh,det.mesh); } }
/* ---------- v79: jalan yang rapi: jalur menyapu, sudut simpang membulat, trotoar, bahu ----------
   sweep(pts,sec,o): menyapu penampang `sec` [[geser,tinggi],…] sepanjang titik [x,y,z] jadi satu geometri tanpa celah di tikungan.
   Geser > 0 = kiri arah jalur. Penampang ditulis dari geser kecil ke besar supaya permukaannya menghadap atas/luar; `sec` boleh fungsi (titik) → penampang.
   uv = [jarak, lebar] dalam meter. rpath(pts,r) membulatkan sudut (r ke-3 per titik mengganti r) dan mencatat tiap sudut di `cor`. */
const RC=3.4, RC2=5.5, ARM=(x,z,side)=>side==='W'||side==='E'?CAR_H.includes(z)||(side==='E'?x<CAR_V[1]-1:x>CAR_V[0]+1):side==='N'?true:z<CAR_H[2]-1||CAR_V.includes(x);   /* ARM: lengan persimpangan yang benar-benar ada jalannya */
function sweep(pts,sec,o={}){ pts=pts.filter((p,i)=>!i||Math.hypot(p[0]-pts[i-1][0],p[2]-pts[i-1][2])>1e-4); if(pts.length<2) return sweep([pts[0],[pts[0][0]+1e-3,pts[0][1],pts[0][2]]],sec); const n=pts.length, cl=!!o.closed, S=typeof sec==='function'?sec:()=>sec, pos=[], nor=[], uv=[], ind=[], lat=[]; let d=0; const D=[0];
  for(let i=0;i<n;i++){ const a=pts[i?i-1:cl?n-1:0], b=pts[i], c=pts[i<n-1?i+1:cl?0:n-1]; let ux=b[0]-a[0], uz=b[2]-a[2], vx=c[0]-b[0], vz=c[2]-b[2]; const lu=Math.hypot(ux,uz), lv=Math.hypot(vx,vz); if(lu<1e-6){ ux=vx/lv; uz=vz/lv; } else { ux/=lu; uz/=lu; } if(lv<1e-6){ vx=ux; vz=uz; } else { vx/=lv; vz/=lv; }
    let tx=ux+vx, tz=uz+vz; const l=Math.hypot(tx,tz)||1; tx/=l; tz/=l; const k=1/Math.max(0.5,tx*ux+tz*uz); lat.push([tz,-tx,k]); if(i) D.push(D[i-1]+lu); }
  const m=S(pts[0]).length, N=cl?n+1:n; if(cl) D.push(D[n-1]+Math.hypot(pts[0][0]-pts[n-1][0],pts[0][2]-pts[n-1][2]));
  for(let j=0;j<m-1;j++){ const b0=pos.length/3; for(let i=0;i<N;i++){ const q=i%n, p=pts[q], L=lat[q], s=S(p), A=s[j], B=s[j+1], ex=B[0]-A[0], ey=B[1]-A[1], el=Math.hypot(ex,ey)||1; let v=0; for(let h=0;h<j;h++) v+=Math.hypot(s[h+1][0]-s[h][0],s[h+1][1]-s[h][1]);
      for(const [Q,w] of [[A,v],[B,v+el]]){ pos.push(p[0]+L[0]*L[2]*Q[0],p[1]+Q[1],p[2]+L[1]*L[2]*Q[0]); nor.push(-ey/el*L[0],ex/el,-ey/el*L[1]); uv.push(D[i],w); } }
    for(let i=0;i<N-1;i++){ const a=b0+i*2; ind.push(a,a+2,a+1,a+1,a+2,a+3); } }
  if(o.caps) for(const [i,sg] of [[0,-1],[n-1,1]]){ const p=pts[i], L=lat[i], s=S(p), b0=pos.length/3, fx=-L[1]*sg, fz=L[0]*sg; for(const Q of s){ pos.push(p[0]+L[0]*Q[0],p[1]+Q[1],p[2]+L[1]*Q[0]); nor.push(fx,0,fz); uv.push(Q[0],Q[1]); } for(let k=1;k<s.length-1;k++) sg>0?ind.push(b0,b0+k+1,b0+k):ind.push(b0,b0+k,b0+k+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ind); return g; }
function rpath(P,r=RC,closed=false,y=0){ const n=P.length, out=[], cor=[], K=HI?8:LIGHT.on?4:6; for(let i=0;i<n;i++){ const p=P[i]; if(!closed&&(i===0||i===n-1)){ out.push([p[0],y,p[1]]); continue; }
    const a=P[(i+n-1)%n], b=P[(i+1)%n], q=p[2]||r, la=Math.hypot(a[0]-p[0],a[1]-p[1]), lb=Math.hypot(b[0]-p[0],b[1]-p[1]), ax=(a[0]-p[0])/la, az=(a[1]-p[1])/la, bx=(b[0]-p[0])/lb, bz=(b[1]-p[1])/lb, cx=p[0]+(ax+bx)*q, cz=p[1]+(az+bz)*q, arc=[];
    for(let k=0;k<=K;k++){ const t=k/K*Math.PI/2; arc.push([cx-bx*q*Math.cos(t)-ax*q*Math.sin(t),y,cz-bz*q*Math.cos(t)-az*q*Math.sin(t)]); } out.push(...arc); cor.push({x:p[0],z:p[1],arc,a:[ax,az],b:[bx,bz]}); }
  out.cor=cor; return out; }
/* juring aspal di antara titik sudut lama dan lengkung kerb (sudut simpang yang tadinya rumput) */
function gFillet(c){ const pos=[c.x,0,c.z], ind=[], n=c.arc.length; for(const p of c.arc) pos.push(p[0],0,p[2]); const u=[c.arc[0][0]-c.x,c.arc[0][2]-c.z], v=[c.arc[n-1][0]-c.x,c.arc[n-1][2]-c.z], up=u[1]*v[0]-u[0]*v[1]>0; for(let i=1;i<n;i++) up?ind.push(0,i,i+1):ind.push(0,i+1,i);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(pos.filter((_,i)=>i%3!==1),2)); g.setIndex(ind); return g; }
/* potong jalur menurut jarak: bagian [d0,d1] */
function cutPath(pts,d0,d1){ const o=[]; let d=0; for(let i=0;i<pts.length-1;i++){ const a=pts[i], b=pts[i+1], l=Math.hypot(b[0]-a[0],b[2]-a[2]); if(l<1e-6) continue; const s=Math.max(d0,d), e=Math.min(d1,d+l), at=u=>[0,1,2].map(k=>a[k]+(b[k]-a[k])*(u-d)/l); if(e>s){ if(!o.length) o.push(at(s)); o.push(at(e)); } d+=l; } return o; }
/* penampang siap pakai. Jalur trotoar selalu ditulis dengan lahan di KIRI arah jalur (jalan di kanan) */
const SW_W=2.6, S_KERB=[[-0.02,0],[0.02,0.115],[0.2,0.115],[0.21,0.07]], S_WALK=[[0.18,0.08],[SW_W,0.08],[SW_W+0.02,0]], S_LINE=(o,w=0.13)=>[[o-w/2,0],[o+w/2,0]],
  S_RAIL=[[-0.03,0.45],[-0.1,0.52],[-0.05,0.6],[-0.1,0.68],[-0.03,0.75],[0.02,0.75],[0.02,0.45],[-0.03,0.45]], S_NJ=[[-0.3,0],[-0.24,0.22],[-0.1,0.42],[-0.08,0.82],[0.08,0.82],[0.1,0.42],[0.24,0.22],[0.3,0]];
const kerbBW=(P,path,d0,d1)=>{ if(LIGHT.on) return; const n=Math.max(2,Math.round((d1-d0)/0.62)); for(let i=0;i<n;i++) P.add(sweep(cutPath(path,d0+(d1-d0)*i/n,d0+(d1-d0)*(i+1)/n),[[-0.03,0],[0.012,0.121],[0.205,0.121],[0.205,0.08]]),i%2?0x2B2E35:0xF1F1EC,0,0,0); };   /* kerb hitam putih khas simpang di Indonesia */
const pathLen=p=>p.reduce((d,q,i)=>i?d+Math.hypot(q[0]-p[i-1][0],q[2]-p[i-1][2]):0,0);
/* panah lajur bercabang (lurus + kiri + kanan) sebagai satu marka, dulu tiga panah lepas yang bertumpuk */
function gTurnArrow(){ const A=[]; const quad=(p,w)=>{ const g=sweep(p.map(q=>[q[0],0,q[1]]),[[-w/2,0],[w/2,0]]); A.push(g); }, tri=(a,b,c)=>{ const cr=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1]), g=new THREE.BufferGeometry(); if(cr<0)[b,c]=[c,b]; g.setAttribute('position',new THREE.Float32BufferAttribute([a[0],0,a[1],b[0],0,b[1],c[0],0,c[1]],3)); g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3)); g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,0,0,0,0],2)); g.setIndex([0,1,2]); A.push(g); };
  quad([[-1.7,0],[1.0,0]],0.2); tri([1.0,-0.4],[1.9,0],[1.0,0.4]);
  for(const s of [-1,1]){ const c=[]; for(let i=0;i<=6;i++){ const t=i/6*Math.PI/2; c.push([-1.05+Math.sin(t)*0.75,s*(0.75-Math.cos(t)*0.75)]); } c.push([-0.3,s*0.8]); quad(c,0.17); tri([-0.66,s*0.78],[-0.3,s*1.42],[0.06,s*0.78]); }
  const P=new Parts(); for(const g of A) P.add(g,0xFFFFFF,0,0,0); return P.geometry(); }
/* bahu kerikil bertepi compang-camping, dan bekas roda di tiap lajur */
const shoulderTex=()=>{ const t=canvasTex(512,64,(x,w,h)=>{ const r=rng(791); x.clearRect(0,0,w,h); x.fillStyle=LK('#C9CFE0','#A99C82'); x.beginPath(); x.moveTo(0,h); for(let i=0;i<=256;i++){ const u=i/256*Math.PI*2; x.lineTo(i*w/256,h*(0.26+0.09*Math.sin(u*3+1)+0.06*Math.sin(u*7+2)+0.045*Math.sin(u*17)+0.03*Math.sin(u*31+0.6))); } x.lineTo(w,h); x.fill(); x.globalCompositeOperation='source-atop';
    for(let i=0;i<1500;i++){ const v=r(); x.fillStyle=v<0.34?LK('#AEB6CC','#857A64'):v<0.7?LK('#DDE2EE','#C4B89E'):LK('#BCC4D8','#97906F'); x.fillRect(r()*w,r()*h,1+r()*3,1+r()*2.4); } }); t.wrapS=THREE.RepeatWrapping; return t; };
const trackTex79=()=>{ const t=canvasTex(128,512,(x,w,h)=>{ const im=x.createImageData(w,h), r=rng(792), nz=[]; for(let i=0;i<=32;i++) nz.push(r()); const g=(u,m,s)=>Math.exp(-((u-m)*(u-m))/(2*s*s)); for(let j=0;j<h;j++){ const f=j/h*32, k=Math.floor(f), n=lerp(nz[k],nz[(k+1)%32],f-k); for(let i=0;i<w;i++){ const u=(i/w-0.5)*3.6, a=(g(u,-0.8,0.26)+g(u,0.8,0.26))*(0.075+0.045*n)+g(u,0,0.3)*0.035*n+(r()-0.5)*0.01, o=(j*w+i)*4; im.data[o]=im.data[o+1]=im.data[o+2]=22; im.data[o+3]=clamp(a,0,1)*255*g(u,0,1.1)**0.3*(Math.abs(u)>1.7?0:1); } } x.putImageData(im,0,0); }); t.wrapT=THREE.RepeatWrapping; return t; };
function buildCityView(){
  const g=new THREE.Group(); scene.add(g);
  const R=rng(4242);
  const bg=cssVar('--bg'); renderer.setClearColor(new THREE.Color(bg)); scene.fog=new THREE.Fog(C(bg),230,560);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),themedMat('--ground',{roughness:1}));
  ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; g.add(ground);
  const X0=(GRID.x0-0.5)*PX-ROAD/2, X1=(GRID.x1+0.5)*PX+ROAD/2, Z0=(GRID.z0-0.5)*PZ-ROAD/2, Z1=(GRID.z1+0.5)*PZ+ROAD/2;
  RB(g,X1-X0,0.04,Z1-Z0,0,themedMat('--road',{roughness:.95}),(X0+X1)/2,0.02,(Z0+Z1)/2,{cast:false});
  const L=new Parts(), W=0xFFFFFF;
  const vx=[],hz=[]; for(let k=GRID.x0;k<=GRID.x1+1;k++) vx.push((k-0.5)*PX); for(let k=GRID.z0;k<=GRID.z1+1;k++) hz.push((k-0.5)*PZ);
  const e=ROAD/2-0.45;
  for(const x of vx) for(let i=0;i<hz.length-1;i++){ const za=hz[i]+ROAD/2+3.2, zb=hz[i+1]-ROAD/2-3.2;
    for(let z=za+1;z<zb-2;z+=5) L.box(0.14,0.01,2.4,0,W,x,0.045,z+1.2);
    for(const s of [-1,1]) L.box(0.12,0.01,zb-za,0,W,x+s*e,0.045,(za+zb)/2);
  }
  for(const z of hz) for(let i=0;i<vx.length-1;i++){ const xa=vx[i]+ROAD/2+3.2, xb=vx[i+1]-ROAD/2-3.2;
    for(let x=xa+1;x<xb-2;x+=5) L.box(2.4,0.01,0.14,0,W,x+1.2,0.045,z);
    for(const s of [-1,1]) L.box(xb-xa,0.01,0.12,0,W,(xa+xb)/2,0.045,z+s*e);
  }
  /* v79: zebra hanya di lengan yang ada jalannya (dulu juga tergambar di atas rumput), ditambah satu garis di tiap ujung yang terpotong lengkung kerb */
  for(const x of vx) for(const z of hz) for(const s of [-1,1]) for(let k=-4.5;k<=4.55;k+=0.9){ if(ARM(x,z,s<0?'N':'S')) L.box(0.5,0.01,2.4,0,W,x+k,0.046,z+s*(ROAD/2+1.6)); if(ARM(x,z,s<0?'W':'E')) L.box(2.4,0.01,0.5,0,W,x+s*(ROAD/2+1.6),0.046,z+k); }
  const plates=new Parts(), KB79=new Parts(); let city=new Parts(), bldg=new Parts(), glass=new Parts(), trees=new Parts(), BB=new BlobBatch(), MUTE=false;
  /* v47: jejak tangga samping Stasiun Cibinong (STATION_STAIRS + ruang bebas) dulu tertembus pohon & tiang lampu trotoar.
     Pohon di sana tidak digambar, tetapi R() tetap dipanggil sama banyak supaya tata letak kota lainnya tidak bergeser */
  const inStation=(x,z)=>(z>-45.9&&z<-42.3&&x>-84.8&&x<-57.2)||(z>-33.7&&z<-30.1&&x>57.2&&x<84.8);
  const tree=(x,z,s,kind)=>{ kind=kind??(R()<0.7?0:1); if(inStation(x,z)||(KEEP&&KEEP(x,z))){ if(kind===0) R(); return; } if(!MUTE) CITY_TREES.push([x,z,s]);
    if(LOOK.real){ if(kind===0) R(); realTree(trees,x,z,s,kind); BB.add(s*2.4,s*2.4,x,z,0.1); return; }
    if(kind===0){ trees.add(gCyl(0.11,1.0,6),0xB58B63,x,0.58,z); trees.add(gSph(1,10),R()<.5?0x6BC48C:0x5AB47C,x,1.03+s*1.05,z,0,s,s*1.25,s); }
    else { trees.add(gCyl(0.1,0.8,6),0xA97E58,x,0.5,z); for(let k=0;k<3;k++) trees.add(gCone(s*(1.0-k*0.24),s*1.1,9),k%2?0x4FA872:0x5DB57E,x,0.9+s*(0.5+k*0.62),z); }
    BB.add(s*2.4,s*2.4,x,z,0.1); };
  const lamp=(x,z,ry)=>{ if(inStation(x,z)) return; View.lampPts.push([x+Math.sin(ry)*1.0,4.5,z+Math.cos(ry)*1.0]); city.add(gCyl(0.07,4.6,6),0x9AA3BA,x,2.38,z); city.add(gR(0.08,0.08,1.1,0),0x9AA3BA,x+Math.sin(ry)*0.5,4.62,z+Math.cos(ry)*0.5,ry); city.add(gR(0.32,0.12,0.5,0),0xEEF1F8,x+Math.sin(ry)*1.0,4.58,z+Math.cos(ry)*1.0,ry); };
  const bench=(x,z,ry)=>{ city.add(gR(1.5,0.08,0.45,0.03),0xB58B63,x,0.55,z,ry); city.add(gR(1.5,0.4,0.07,0.03),0xB58B63,x-Math.sin(ry)*0.2,0.8,z-Math.cos(ry)*0.2,ry); for(const s of [-0.6,0.6]) city.add(gR(0.07,0.45,0.4,0.02),0x5B6378,x+Math.cos(ry)*s,0.32,z-Math.sin(ry)*s,ry); };
  const busStop=(x,z,ry)=>{ city.add(gR(3.2,0.08,1.4,0.04),0x2E5BFF,x,2.6,z,ry); for(const s of [-1.4,1.4]) city.add(gR(0.08,2.5,0.08,0.03),0x9AA3BA,x+Math.cos(ry)*s,1.35,z-Math.sin(ry)*s,ry); city.add(gR(3.0,1.6,0.05,0.02),0xCFE0FF,x-Math.sin(ry)*0.6,1.5,z-Math.cos(ry)*0.6,ry); bench(x,z-0,ry); };
  const roofStuff=(x,z,top,w,d)=>{ if(R()<0.6){ city.add(gCyl(0.9,1.4,16),0xF4F6FB,x-w*0.25,top+1.2,z-d*0.2); for(const a of [-0.5,0.5]) for(const b of [-0.5,0.5]) city.add(gR(0.08,0.6,0.08,0.02),0x9AA3BA,x-w*0.25+a,top+0.3,z-d*0.2+b); }
    for(let i=0;i<2+Math.floor(R()*3);i++) city.add(gR(1.0,0.6,0.8,0.1),0xE9EDF6,x+w*0.1+i*1.3-1,top+0.35,z+d*0.2);
    if(R()<0.5) city.add(gCyl(0.05,3,6),0x9AA3BA,x+w*0.3,top+1.5,z-d*0.3); };
  const sites=new Map(); SITE_CONFIG.forEach((S,i)=>sites.set(S.gx+','+S.gz,S)); STORE_CONFIG.forEach(S=>sites.set(S.gx+','+S.gz,S));
  /* v76: isi halaman blok kota menurut jenisnya (u,v = koordinat relatif pusat blok). Jalur warga di trotoar (3 m tepi blok) dan plaza stasiun tidak disentuh */
  const WT=new Parts(), blockYard=(gx,gz,cx,cz,kind,bl)=>{ const K=yardKit(city,trees,BB,WT,0,0), X=u=>cx+u, Z=v=>cz+v, ix=(PX-ROAD)/2-SW, iz=(PZ-ROAD)/2-SW, U=ix-1, V=iz-0.6, edge=(PZ-ROAD)/2+0.1, sv=(gx+gz*3+20)%3;
    if(kind===0){ const rt=Math.max(...bl.map(b=>b[0]+b[2]/2))-cx+2.7, top=Math.min(...bl.map(b=>b[1]-b[3]/2))-cz-3.2, uds=[0,33];
      /* parkir dua deret di selatan gedung */
      K.rect(X(-U),Z(14.6),X(U),Z(V),0.125,0x676A70); K.kerb(X(-U),Z(14.5),X(U),Z(14.5)); K.kerb(X(-U),Z(14.5),X(-U),Z(V)); K.kerb(X(U),Z(14.5),X(U),Z(V)); K.kerb(X(-U),Z(V),X(uds[0]-3.1),Z(V)); K.kerb(X(uds[0]+3.1),Z(V),X(uds[1]-3.1),Z(V)); K.kerb(X(uds[1]+3.1),Z(V),X(U),Z(V));
      const sk=x=>uds.some(u=>Math.abs(x-X(u))<4.4); K.stalls(X(-U+0.4),X(U-0.4),Z(V-2.7),1,0.7,sk); K.stalls(X(-U+0.4),X(U-0.4),Z(17.2),-1,0.78); for(const [i,u] of uds.entries()) K.mouth(X(u),Z(V),Z(edge),1,i===0);
      for(const u of [-30,-14,18]) K.arrow(X(u),Z(21.0),Math.PI/2); for(const u of [-24,10,26]) K.arrow(X(u),Z(24.0),-Math.PI/2);
      K.rect(X(-U),Z(12.5),X(U),Z(14.4),0.15,0xDCCFB6); for(const b of bl) K.rect(b[0]-1.8,b[1]+b[3]/2+2.4,b[0]+1.8,Z(12.6),0.15,0xDCCFB6);
      for(let u=-34;u<=36;u+=14) K.post(X(u),Z(12.2));
      /* taman belakang gedung */
      if(top>-24){ K.lawn(X(-U),Z(-V),X(rt-0.6),Z(top)); const vm=(top-V)/2; K.curve([[X(-U+1),Z(vm+1.6)],[X(-U+12),Z(vm-1.2)],[X(-12),Z(vm+1.4)],[X(rt-4),Z(vm-0.6)]]); for(let u=-U+5,i=0;u<rt-3;u+=8.5,i++){ K.tree(X(u),Z(i%2?-V+2.6:top-2.2),0.72,['mg','kt','fb','tb'][(i+sv)%4]); } for(let u=-U+9;u<rt-5;u+=17){ K.bench(X(u),Z(vm-1.6),0); K.bin(X(u+1.4),Z(vm-1.5)); K.post(X(u+4),Z(vm+2.4)); } }
      /* sisi timur: lapangan, alun-alun kafe, atau taman saku */
      if(rt<16){ const u0=rt+0.4, um=(u0+U)/2; if(sv===1){ K.rect(X(u0),Z(-V),X(U),Z(12.4),0.15,0xE2D6C0); K.fountain(X(um),Z(-9)); for(const [a,b,c] of [[-9.5,-19,0xD23B3B],[-3.5,-22,0xF2B53A],[4,-21,0x2E6FD8],[9.5,-16,0x178A55],[-10.5,2,0xE8762C],[9.5,1,0xD23B3B],[3,5,0xF2B53A],[-4,6.5,0x178A55]]) K.cafe(X(um+a),Z(b),c); for(const a of [-1,1]){ K.flowers(X(um+a*8),Z(-9),2.4,5); K.bench(X(um+a*5.9),Z(-9),-a*Math.PI/2); K.tree(X(um+a*12.4),Z(-26),0.75,'tb'); K.tree(X(um+a*12.6),Z(-5),0.7,'kt'); K.tree(X(um+a*12.4),Z(9),0.7,'fb'); K.post(X(um+a*5),Z(-3)); K.post(X(um+a*5),Z(-15)); }
            K.solid(X(um),Z(-27.4),3.8,2); K.box(7,2.9,3,0xF1EDE3,X(um),1.6,Z(-27.6),0.05); K.box(7.6,0.2,3.8,0xA4472A,X(um),3.15,Z(-27.4),0.04); K.box(6,1.1,0.1,0x23324A,X(um),1.9,Z(-26.08)); K.box(6.4,0.08,1.4,0xE8762C,X(um),2.75,Z(-25.5)); }
        else { K.lawn(X(u0),Z(-V),X(U),Z(12.2)); K.court(X(um),Z(-13.6),sv===2); K.curve([[X(u0+0.6),Z(10)],[X(um-7),Z(6)],[X(um),Z(8.2)],[X(um+7),Z(6)],[X(U-0.8),Z(10)]]); K.path(X(um),Z(8),X(um),Z(1),1.6); for(const a of [-1,1]){ K.bench(X(um+a*4),Z(4.2),Math.PI); K.tree(X(um+a*11),Z(3.2),0.7,a<0?'mg':'kt'); K.tree(X(um+a*12.2),Z(-24),0.62,'cm'); K.tree(X(um+a*12.2),Z(-8),0.62,'cm'); K.flowers(X(um+a*8),Z(9.8),3,1.1); } K.post(X(um-2),Z(5.4)); K.post(X(um+2),Z(5.4)); } }
      else if(rt<U-4){ K.lawn(X(rt+0.4),Z(-V),X(U),Z(12.2)); for(let v=-25;v<10;v+=8) K.tree(X((rt+U)/2),Z(v),0.6,'kt'); }
      return; }
    if(kind===1){ const N=gz===-1&&gx===0, sg=N?-1:1, vEnd=N?13.6:V;   /* blok stasiun: parkir di utara, plaza KRL di selatan dibiarkan */
      const zA=sg*19.4, zB=sg*V, lo=Math.min(zA,zB), hi=Math.max(zA,zB), uE=19.6, ud=0; K.rect(X(-U),Z(lo),X(uE),Z(hi),0.125,0x676A70); K.kerb(X(-U),Z(zA),X(uE),Z(zA)); K.kerb(X(-U),Z(lo),X(-U),Z(hi)); K.kerb(X(uE),Z(lo),X(uE),Z(hi)); K.kerb(X(-U),Z(zB),X(ud-3.1),Z(zB)); K.kerb(X(ud+3.1),Z(zB),X(uE),Z(zB));
      K.stalls(X(-U+0.4),X(uE-0.4),Z(sg*(V-2.7)),sg,0.82,x=>Math.abs(x-X(ud))<4.4); K.mouth(X(ud),Z(zB),Z(sg*edge),sg); for(const u of [-30,-12,10]) K.arrow(X(u),Z(sg*22.4),u<0?Math.PI/2:-Math.PI/2);
      /* parkir motor beratap di ujung lahan */
      { const mz=sg*17.2; K.rect(X(5.4),Z(Math.min(mz-1.4,mz+1.4)),X(uE),Z(Math.max(mz-1.4,mz+1.4)),0.15,0xC9C5BB); for(const a of [6,12.6,19]) K.box(0.1,2.3,0.1,0x4A505B,X(a),1.25,Z(mz-sg*1.1)); K.box(14,0.08,2.7,0x5F87B0,X(12.5),2.45,Z(mz),0.02); for(let i=0;i<13;i++) if(K.hs(i,cz,5)<0.85) K.park('motor',X(6.3+i*1.0),Z(mz),sg>0?0:Math.PI,[0x23262D,0xC0392B,0x274E8C,0x178A55,0xE3E6EA][Math.floor(K.hs(i,cx,6)*5)]); }
      K.pool(X(6),Z(N?-14.8:-13.4),X(19.4),Z(N?12.6:14.2)); if(!N){ K.lawn(X(-U),Z(-V),X(19.6),Z(-19.4)); K.curve([[X(-U+1),Z(-24)],[X(-26),Z(-26)],[X(-10),Z(-23.4)],[X(6),Z(-25.6)],[X(18.6),Z(-24)]]); for(let u=-36,i=0;u<19;u+=9,i++) K.tree(X(u),Z(i%2?-28.2:-21.4),0.66,['kt','mg','fb'][(i+sv)%3]); for(const u of [-31,-14,3]) K.bench(X(u),Z(-27.4),0); for(const u of [-22,-4,12]) K.post(X(u),Z(-26.6)); }
      /* taman warga di timur (pohon acak lama tetap di sini) */
      K.lawn(X(21),Z(-V),X(U),Z(vEnd)); K.path(X(38.6),Z(-V+0.4),X(38.6),Z(vEnd-0.4)); K.playground(X(29.5),Z(1)); K.path(X(38.6),Z(1),X(35.6),Z(1)); K.path(X(21),Z(10),X(38.6),Z(10)); K.path(X(21),Z(-12),X(38.6),Z(-12)); K.gazebo(X(29.5),Z(-19)); K.path(X(29.5),Z(-16.3),X(29.5),Z(-12)); for(const v of [-24,-6,6]){ K.bench(X(40.2),Z(v),-Math.PI/2); K.post(X(37.2),Z(v+2)); } K.flowers(X(24.6),Z(8.2),4,1.2); K.flowers(X(34.6),Z(8.2),4,1.2); if(!N){ K.flowers(X(29.5),Z(19),5,2.4); K.path(X(29.5),Z(10),X(29.5),Z(17)); K.bench(X(25.8),Z(19),Math.PI/2); K.bench(X(33.2),Z(19),-Math.PI/2); } K.hedge(X(21.5),Z(-V+0.6),X(37),Z(-V+0.6),1.5);
      return; }
    if(kind===2){ /* taman kota: air mancur di tengah, kolam, taman bermain, gazebo, bunga. mu/ml = cermin separuh utara/selatan supaya tiap taman beda */
      const [mu,ml]=parkMirror(gx,gz), X=u=>cx+u;
      YARD.way.push([cx-ix+2,cz-1.2,cx+ix-2,cz+1.2,0],[cx-1.2,cz-iz+2,cx+1.2,cz+iz-2,0]); YARD.pts.push([cx-ix+3,cz],[cx+ix-3,cz],[cx,cz-iz+3],[cx,cz+iz-3]); K.fountain(cx,cz,3); for(const a of [-1,1]) for(const b of [-1,1]){ K.flowers(X(a*6.2),Z(b*3.6),4,1.5); K.bench(X(a*3.9),Z(b*5.4),b>0?Math.PI:0); } for(const a of [-1,1]) for(const d of [12,22,33]){ K.post(X(a*d),Z(1.7)); if(d<30) K.post(X(1.7),Z(a*d)); }
      const px=mu*ix*0.45, pz=-iz*0.5; K.solid(X(px),Z(pz),7,5,1); for(let i=0;i<(HI?26:12);i++){ const t=i/(HI?26:12)*6.283; city.add(gIco(0),i%3?0xA9A59C:0x8F8B83,X(px+Math.sin(t)*6.6),0.2,Z(pz+Math.cos(t)*4.6),t*3,0.5+K.hs(i,cx,2)*0.25,0.26,0.42); } WT.add(gCyl(1,0.05,28),0x3F8FA8,X(px),0.165,Z(pz),0,6.3,1,4.3); for(let i=0;i<7;i++){ const t=K.hs(i,cz,5)*6.283, r=0.35+K.hs(i,cz,6)*0.45; city.add(gCyl(0.34,0.02,9),0x4E8A3E,X(px+Math.sin(t)*6*r),0.2,Z(pz+Math.cos(t)*4*r)); if(i%2) city.add(gIco(0),0xE86FA6,X(px+Math.sin(t)*6*r),0.27,Z(pz+Math.cos(t)*4*r),0,0.14,0.1,0.14); }
      K.curve([[X(mu),Z(-24)],[X(mu*8),Z(-25)],[X(mu*12),Z(pz-7.0)],[X(px),Z(pz-7.4)],[X(mu*29),Z(-18)],[X(mu*28.4),Z(-9)],[X(mu*27),Z(-1)]]); K.bench(X(px-2),Z(pz+6.4),Math.PI); K.bench(X(px+3),Z(pz+6.4),Math.PI);
      K.playground(X(-22*ml),Z(15)); K.path(X(-22*ml),Z(1),X(-22*ml),Z(10)); K.gazebo(X(21*ml),Z(15)); K.path(X(21*ml),Z(1),X(21*ml),Z(12.4)); K.curve([[X(21*ml),Z(17)],[X(14*ml),Z(23)],[X(6*ml),Z(21)],[X(ml),Z(23.5)]]); K.curve([-1,-10,-18,-28,-32,-30].map((u,i)=>[X(u*mu),Z([-20,-18,-24,-17,-8,-1][i])]));
      K.solid(X(-6.5*ml),Z(26),1.7,1.6); K.box(3,2.5,2.4,0xF1EDE3,X(-6.5*ml),1.4,Z(26),0.04); K.box(3.6,0.18,3.2,0x178A55,X(-6.5*ml),2.75,Z(25.8),0.03); K.box(2.4,0.9,0.08,0x23324A,X(-6.5*ml),1.75,Z(24.76)); K.box(2.6,0.08,0.6,0x9A6B42,X(-6.5*ml),1.2,Z(24.5)); K.rect(X(Math.min(-9*ml,-ml)),Z(21.4),X(Math.max(-9*ml,-ml)),Z(24.6),0.175,0xE2D6C0); K.cafe(X(-4*ml),Z(22.8),0xE8762C); K.cafe(X(-7.6*ml),Z(22.6),0xF2B53A); for(let i=0;i<5;i++) K.bush(X(ml*(-U+4+i*3.2)),Z(28.6),0.7);
      return; }
    /* depo kota: halaman truk, peti kemas, landasan silo, kebun surya, pagar */
    K.rect(X(4),Z(12.4),X(U),Z(V),0.125,0x676A70); K.kerb(X(4),Z(12.4),X(4),Z(V)); K.kerb(X(4),Z(V),X(29.9),Z(V)); K.kerb(X(36.1),Z(V),X(U),Z(V)); K.kerb(X(U),Z(12.4),X(U),Z(V)); K.mouth(X(33),Z(V),Z(edge),1); K.stalls(X(6),X(28.6),Z(V-2.7),1,0.75); for(let i=0;i<4;i++){ const px=23.5-15+4.2+i*7.2; for(const e of [-1.7,1.7]) K.rect(X(px+e)-0.06,Z(12.9),X(px+e)+0.06,Z(18.6),0.137,0xF0B43C,0.012); if(i%2) K.park('pickup',X(px),Z(16.2),0,0xF4F5F7); } K.arrow(X(12),Z(21.4),Math.PI/2); K.arrow(X(22),Z(21.4),Math.PI/2);
    forkParts(city,X(23.6),Z(15.4),2.6,true,{driver:false}); K.rect(X(-40),Z(-14),X(-12),Z(-2.6),0.15,0xBDB9B0); for(let u=-39;u<=-13;u+=5.2) for(const v of [-13.4,-3.2]) city.add(gCyl(0.1,0.95,8),0xF0B43C,X(u),0.6,Z(v)); K.path(X(-26),Z(-2.6),X(-26),Z(2),3.2,0xBDB9B0);
    const CT=[0xC0562B,0x1F6E8C,0x2F7D57,0xB23A3A,0x8D949F]; for(let i=0;i<5;i++) for(let l=0;l<(i%2?1:2);l++){ const x=X(-4),z=Z(-24+i*2.9), c=CT[(i*2+l)%5]; K.box(6.1,2.5,2.4,c,x,1.4+l*2.55,z,0.04); if(HI) for(let k=0;k<11;k++) for(const e of [-1.21,1.21]) K.box(0.12,2.2,0.05,0x2A2E3A,x-2.7+k*0.54,1.4+l*2.55,z+e); }
    K.rect(X(-8),Z(-26),X(0.6),Z(-10.6),0.15,0xBDB9B0); K.lawn(X(-U),Z(3.4),X(1.6),Z(V)); for(let r=0;r<4;r++) for(let i=0;i<8;i++){ const x=X(-38+i*4.7), z=Z(8+r*6); city.add(gR(4.4,0.07,2.6,0),0xC3CBDA,x,1.35,z,0,1,1,1,0.42,0); for(let a=0;a<4;a++) for(let b=0;b<2;b++) city.add(gR(1.02,0.03,1.2,0),0x1D3566,x-1.62+a*1.08,1.4-(b-0.5)*0.53,z+(b-0.5)*1.17,0,1,1,1,0.42,0); for(const e of [-1.6,1.6]) K.box(0.1,1.1,0.1,0x8D949F,x+e,0.7,z); }
    K.lawn(X(3),Z(-V),X(U),Z(-6)); for(let u=7,i=0;u<40;u+=8,i++) K.tree(X(u),Z(i%2?-24:-15),0.75,['tb','mg','kt'][i%3]); K.lawn(X(-U),Z(-V),X(-10),Z(-16)); for(let u=-37;u<-12;u+=8) K.tree(X(u),Z(-23),0.7,'kt');
    { const f=(x0,z0,x1,z1)=>{ const L=Math.hypot(x1-x0,z1-z0), n=Math.max(1,Math.round(L/3)); for(let i=0;i<=n;i++) K.box(0.07,1.7,0.07,0x5F6B66,X(lerp(x0,x1,i/n)),0.95,Z(lerp(z0,z1,i/n))); for(const y of (HI?[0.4,0.85,1.3,1.75]:[0.7,1.7])) K.box(Math.abs(x1-x0)+0.04,0.035,Math.abs(z1-z0)+0.04,0x7F8C86,X((x0+x1)/2),y,Z((z0+z1)/2)); }; const a=ix-0.35, b=iz-0.2; f(-a,-b,a,-b); f(-a,-b,-a,b); f(a,-b,a,b); f(-a,b,29.6,b); f(36.4,b,a,b); } };
  let KEEP=null;   /* v76: area yang harus bebas pohon acak (dipakai air mancur, taman bermain, dst.) */
  for(let gx=GRID.x0;gx<=GRID.x1;gx++) for(let gz=GRID.z0;gz<=GRID.z1;gz++){
    const cx=gx*PX, cz=gz*PZ, bw=PX-ROAD, bd=PZ-ROAD;
    const S=sites.get(gx+','+gz);
    /* v79: pelat blok bersudut lengkung RC (truk belok tidak lagi menginjak trotoar) + kerb. Sisi yang dilewati truk keluar masuk = kerb rata */
    { const x0=cx-bw/2, x1=cx+bw/2, z0=cz-bd/2, z1=cz+bd/2, Q=rpath([[x0,z1],[x1,z1],[x1,z0],[x0,z0]],RC,true), sh=new THREE.Shape(); Q.forEach((p,i)=>i?sh.lineTo(p[0],-p[2]):sh.moveTo(p[0],-p[2])); sh.closePath();
      const ge=new THREE.ShapeGeometry(sh); ge.rotateX(-Math.PI/2); plates.add(ge,LK(0xFFFFFF,0xD9D5CC),0,0.08,0,0,1,1,1,0,0,0.5,0.5);
      const SP79=gx===KAMPUNG.gx&&gz===KAMPUNG.gz, flat=[!!S,false,!!S||SP79,!!S];   /* urut sudut: selatan, timur, utara, barat */
      Q.cor.forEach((c,i)=>{ const nx=Q.cor[(i+1)%4], a=c.arc[c.arc.length-1], b=nx.arc[0], f=flat[i]; KB79.add(sweep([a,b],f?[[-0.02,0],[0.0,0.086],[0.2,0.086],[0.21,0.07]]:S_KERB),LK(0xEEF1F6,0xCFCBC2),0,0,0); KB79.add(sweep(c.arc,S_KERB),LK(0xEEF1F6,0xCFCBC2),0,0,0); kerbBW(KB79,c.arc,0,pathLen(c.arc)); }); }
    for(let t=-bw/2+6;t<=bw/2-6;t+=16){ lamp(cx+t,cz-bd/2+0.5,0); if(!S) lamp(cx+t,cz+bd/2-0.5,Math.PI); }
    for(let t=-bd/2+8;t<=bd/2-8;t+=16){ if(LOOK.real&&S&&S.color&&t===-bd/2+24) continue;   /* v76: mulut parkiran toko */ lamp(cx-bw/2+0.5,cz+t,Math.PI/2); lamp(cx+bw/2-0.5,cz+t,-Math.PI/2); }
    if(S){ for(const t of [-bw/2+6,bw/2-6]) lamp(cx+t,cz+bd/2-0.5,Math.PI); continue; }
    /* v52: blok kampung (SPBU, masjid, warung) dibangun tersendiri. Isi blok aslinya tetap dibuat ke Parts buangan supaya
       pemanggilan R() sama banyak dan tata letak blok lain tidak bergeser */
    const KB=gx===KAMPUNG.gx&&gz===KAMPUNG.gz, keep=KB?[city,bldg,glass,trees,BB]:null; if(KB){ city=new Parts(); bldg=new Parts(); glass=new Parts(); trees=new Parts(); BB=new BlobBatch(); MUTE=true; }
    const ix=bw/2-SW, iz=bd/2-SW, kind=Math.floor(R()*4), nb=CITY_BLDG.length;
    for(let t=-ix+4;t<=ix-4;t+=11){ tree(cx+t,cz-bd/2+0.9,0.6+R()*0.25); tree(cx+t,cz+bd/2-0.9,0.6+R()*0.25); }
    for(let t=-iz+6;t<=iz-6;t+=11){ tree(cx-bw/2+0.9,cz+t,0.6+R()*0.25); tree(cx+bw/2-0.9,cz+t,0.6+R()*0.25); }
    if(LOOK.real){ const inR=(u0,v0,u1,v1)=>(x,z)=>x-cx>u0&&x-cx<u1&&z-cz>v0&&z-cz<v1, [mu,ml]=parkMirror(gx,gz), inM=(m,u0,v0,u1,v1)=>m>0?inR(u0,v0,u1,v1):inR(-u1,v0,-u0,v1), Q=kind===2?[inR(-9.5,-8,9.5,8),inM(ml,-30,7.5,-14,22),inM(ml,16,9.5,26,20),inM(mu,10,-25.5,30,-7),inM(ml,-11,20,0.5,28.5),inM(ml,-24,0,-20,9),inM(ml,19,0,23,12)]:kind===1?[inR(21.8,-6,37.4,11.8),inR(25,-23.5,34,-10.2),inR(24,8,35,22)]:[]; KEEP=(x,z)=>Q.some(f=>f(x,z)); }
    if(kind===0){
      const n=2+Math.floor(R()*2);
      for(let i=0;i<n;i++){ const w=14+R()*8, d=12+R()*6, h=8+Math.floor(R()*4)*3.2, x=cx-ix+8+w/2+i*(w+8), z=cz-6+R()*6; if(x+w/2>cx+ix-2) break;
        if(!MUTE) CITY_BLDG.push([x,z,w,d]); const P=R()<0.5?glass:bldg, wc=P===glass?0:R();   /* panggilan R() sama banyak di kedua gaya */ if(LOOK.real){ const q=hsh(x,z,2); cityLawn(city,trees,x,z,w,d,2.4); cityBldg(city,bldg,glass,x,z,w,h,d,P===glass?'kaca':q<0.5?'sirip':'kisi'); { const c0=city; city=new Parts(); roofStuff(x,z,0,w,d); city=c0; } BB.add(w+5,d+5,x,z,0.1,true); continue; }
        P.add(gR(w,h,d,0.15),P===glass?0xFFFFFF:wc<.5?0xFFFFFF:0xE6ECFB,x,h/2+0.08,z,0,1,1,1,0,0,w/3.2,h/3.2);
        city.box(w+0.3,0.3,d+0.3,0.08,LK(0xF2F4FA,0x8D9097),x,h+0.23,z); city.box(w*0.5,0.5,0.6,0.1,LK(0x3463F2,0x41546E),x,1.8,z+d/2+0.3); roofStuff(x,z,h+0.38,w,d);
        BB.add(w+5,d+5,x,z,0.1,true); }
      for(let i=0;i<8;i++){ const c=pick([0xF3F5FB,0x2E5BFF,0x9AA4C2,0x3B4A7A,0xE0573B],R); if(!LOOK.real) addCar(city,c,cx-ix+6+i*3.1,cz+iz-5,0); }
      if(!LOOK.real) for(let i=0;i<=8;i++) city.box(0.08,0.01,4.8,0,0xFFFFFF,cx-ix+4.45+i*3.1,0.1,cz+iz-5);
    } else if(kind===1){
      for(let i=0;i<3;i++){ const w=10, d=26+R()*6, h=12+Math.floor(R()*4)*3.2, x=cx-ix+8+i*16, z=cz;
        if(!MUTE) CITY_BLDG.push([x,z,w,d]); const wc=R(); if(LOOK.real){ cityLawn(city,trees,x,z,w,d,2.2); cityBldg(city,bldg,glass,x,z,w,h,d,'apt'); { const c0=city; city=new Parts(); roofStuff(x,z,0,w,d); city=c0; } BB.add(w+6,d+6,x,z,0.1,true); continue; }
        bldg.add(gR(w,h,d,0.2),wc<.6?0xFFFFFF:0xDCE6FF,x,h/2+0.08,z,0,1,1,1,0,0,d/3.2,h/3.2);
        city.box(w+0.4,0.35,d+0.4,0.1,LK(0x3463F2,0x7E8189),x,h+0.25,z); roofStuff(x,z,h+0.42,w,d); BB.add(w+6,d+6,x,z,0.1,true); }
      for(let i=0;i<6;i++) tree(cx+ix-8-R()*12,cz-iz+6+R()*(iz*2-12),0.8+R()*0.4);
    } else if(kind===2){
      city.box(ix*2,0.06,iz*2,1.5,0xDCF2E5,cx,0.1,cz);
      city.box(ix*2-4,0.05,2.4,1,0xF4F6FB,cx,0.12,cz); city.box(2.4,0.05,iz*2-4,1,0xF4F6FB,cx,0.12,cz);
      if(!LOOK.real){ city.box(12,0.05,8,3.5,0xA9C8F5,cx+ix*0.45,0.13,cz-iz*0.5); city.box(12.6,0.1,8.6,3.7,0xE6EBF6,cx+ix*0.45,0.11,cz-iz*0.5); }
      if(!LOOK.real) for(let i=0;i<4;i++) bench(cx-6+i*4,cz+2.2,Math.PI);
      for(let i=0;i<22;i++){ const x=cx-ix+3+R()*(ix*2-6), z=cz-iz+3+R()*(iz*2-6); if(Math.abs(x-cx)<2.5||Math.abs(z-cz)<2.5) continue; if(Math.abs(x-cx-ix*0.45)<8&&Math.abs(z-cz+iz*0.5)<6) continue; tree(x,z,0.75+R()*0.5); }
    } else {
      for(let i=0;i<4;i++){ const x=cx-ix+8+i*5.5, z=cz-8; city.add(gCyl(2.4,10,16),0xF1F4FA,x,5.1,z); city.add(gHemi(2.4,12),0xE6EBF6,x,10.1,z); city.box(0.3,10,0.3,0.05,0x9AA3BA,x+2.5,5,z); BB.add(7,7,x,z,0.1);
        if(LOOK.real){ for(let k=0;k<4;k++) city.add(gCyl(2.45,0.12,16),0xB9B6AE,x,1.6+k*2.4,z); for(let k=0;k<(HI?14:0);k++) city.box(0.5,0.05,0.05,0,0x7C828A,x,0.8+k*0.7,z+2.62); for(const e of [-0.25,0.25]) city.box(0.05,10.2,0.05,0,0x7C828A,x+e,5.2,z+2.62); if(i<3){ city.box(5.5,0.1,0.9,0,0x8A9098,x+2.75,11.2,z); for(const e of [-0.42,0.42]) city.box(5.5,0.05,0.05,0,0xE0A92E,x+2.75,12.1,z+e); } city.add(gCyl(0.28,1.2,8),0x7C828A,x,12.6,z); } }
      const w=30,d=16,x=cx+ix-w/2-4,z=cz+4;
      city.box(w,5,d,0.12,LK(0xEFF2F9,0xD6D2C9),x,2.58,z); city.box(w+0.6,0.4,d+0.6,0.1,LK(0x3463F2,0x8A8D93),x,5.2,z); BB.add(w+5,d+5,x,z,0.1,true);
      if(LOOK.real){ /* v75: gudang kota: pintu gulung, jendela atas, talang, ventilator turbin */ const c=(sx,sy,sz,cl,px,py,pz,r=0)=>city.box(sx,sy,sz,r,cl,x+px,py,z+pz);
        c(w+0.12,0.9,d+0.12,0x9A978F,0,0.5,0); for(let i=0;i<4;i++){ const px=-w/2+4.2+i*7.2; c(3.4,3.2,0.1,0x7E8C99,px,1.7,d/2+0.04); for(let k=0;k<(HI?7:3);k++) c(3.3,0.04,0.03,0x67747F,px,0.5+k*(HI?0.42:0.9),d/2+0.1); c(3.8,0.14,1.1,0x3F5A7A,px,3.6,d/2+0.55); for(const e of [-1.9,1.9]) c(0.14,3.4,0.16,0xE0A92E,px+e,1.75,d/2+0.08); c(1.8,0.6,0.06,0x3E5266,px+3.6>w/2-1?px-3.2:px+3.6,4.2,d/2+0.02); }
        for(let i=0;i<=6;i++) for(const e of [-1,1]) c(0.22,5,0.16,0xBDB8AD,-w/2+0.2+i*(w-0.4)/6,2.55,e*(d/2+0.05)); for(let i=0;i<5;i++) for(const e of [-1,1]) c(0.06,0.7,1.6,0x3E5266,e*(w/2+0.02),4.0,-d/2+1.8+i*3.1);
        c(w+0.2,0.7,d*0.16,0x9DA2A8,0,5.75,0,0.05); c(w+0.4,0.12,d*0.2,0x7F858C,0,6.15,0); for(let i=0;i<6;i++) for(const e of [-1,1]) turbine(city,x-w/2+3+i*4.8,5.4,z+e*d*0.3); for(let i=0;i<4;i++) c(1.1,0.05,d*0.3,0xBFD0DA,-w/2+5.4+i*6.4,5.43,d*0.3); } 
      for(let i=0;i<5;i++){ const c=pick([0xF3F5FB,0x9AA4C2,0x3B4A7A],R); if(!LOOK.real) addCar(city,c,x-w/2+3+i*3,z+d/2+4,0); }
    }
    KEEP=null; if(LOOK.real&&!MUTE) blockYard(gx,gz,cx,cz,kind,CITY_BLDG.slice(nb));
    if(KB){ [city,bldg,glass,trees,BB]=keep; MUTE=false; buildKampung(g,city,trees,BB,lamp); }
  }
  /* signals at car intersections */
  const SP=new Parts();
  SIGPOOL=new InstPool(gSph(0.1,10),new THREE.MeshBasicMaterial({color:0xffffff}),Store.tables.signals.size*12,{color:true,cast:false});
  for(const sd of Store.all('signals')){ const x=sd.x, z=sd.z;
    const sig={idx:{H:[],V:[]},last:{H:'',V:''}}; View.signals.set(sd.id,sig);
    const corners=[[1,1,'H',Math.PI/2],[-1,-1,'H',-Math.PI/2],[1,-1,'V',Math.PI],[-1,1,'V',0]];
    for(const [sx,sz,ax,ry] of corners){ const px=x+sx*(ROAD/2+2.1), pz=z+sz*(ROAD/2+2.1);   /* v79: mundur dari sudut yang kini melengkung */
      SP.add(gCyl(0.08,3.4,6),0x3B4466,px,1.75,pz); SP.add(gR(0.34,0.95,0.3,0.08),0x2B2F3A,px,3.2,pz,ry);
      [0,1,2].forEach(k=>{ const i=SIGPOOL.alloc(); SIGPOOL.set(i,new THREE.Matrix4().makeTranslation(px+Math.sin(ry)*0.16,3.5-k*0.3,pz+Math.cos(ry)*0.16)); sig.idx[ax].push([i,k]); }); } }
  { const m=SP.build(.5); g.add(m); View.clutter.push(m); }
  /* gantry signs at site intersections */
  for(const S of SITE_CONFIG){ const cx=S.gx*PX, cz=S.gz*PZ, zs=cz+PZ/2, xr=cx+PX/2, xl=cx-PX/2;
    const sgn=(x,z,lines)=>{ city.box(0.22,6.2,0.22,0.06,0x9AA3BA,x-3.8,3.15,z); city.box(0.22,6.2,0.22,0.06,0x9AA3BA,x+3.8,3.15,z); city.box(8.0,0.2,0.2,0.05,0x9AA3BA,x,6.2,z);
      const b=new THREE.Mesh(new THREE.PlaneGeometry(5.4,2.1),new THREE.MeshBasicMaterial({map:gantryTex(lines),side:THREE.DoubleSide})); b.position.set(x,5.0,z+0.12); g.add(b); View.clutter.push(b); };
    sgn(xr,zs-ROAD/2-10,['↑ Tol Jagorawi','Jakarta · Bandung · Bekasi']);
    sgn(xl,zs-ROAD/2-22,['↓ Kawasan Gudang','Lumbung '+S.id]);
  }
  /* jalan lingkar utara, penghubung, perpanjangan jalan ke kabut, Gerbang Tol Jagorawi */
  { const RM=themedMat('--road',{roughness:.95}), RW=ROAD, W=0xFFFFFF, Y=0xF0B43C;
    const strip=(x0,x1,z0,z1)=>{ const m=new THREE.Mesh(gR(Math.abs(x1-x0),0.04,Math.abs(z1-z0),0),RM); m.position.set((x0+x1)/2,0.02,(z0+z1)/2); m.receiveShadow=true; g.add(m); };
    const X0g=(GRID.x0-0.5)*PX-RW/2, X1g=(GRID.x1+0.5)*PX+RW/2, Z0g=(GRID.z0-0.5)*PZ-RW/2, Z1g=(GRID.z1+0.5)*PZ+RW/2;
    /* v65.2: jalan diteruskan sampai tepi dunia (tanah 2400 m, ±1200), dulu berhenti di ±660 dan terlihat buntu di tengah sawah saat zoom keluar.
       Pengecualian: z −114 arah timur berakhir di pagar barat pabrik pemasok (halaman pabrik mulai x 645), diberi palang jalan buntu. */
    const WE=1200, endE=z=>z===-114?FACTORY_CONFIG.exitX-11:WE;
    for(const z of CAR_H){ strip(-WE,X0g,z-RW/2,z+RW/2); strip(X1g,endE(z),z-RW/2,z+RW/2); for(const [a,b] of [[-WE,X0g],[X1g,endE(z)]]) { for(let x=a+2;x<b-2;x+=5) L.box(2.4,0.01,0.14,0,W,x,0.045,z); const a1=a<0?a:a+RC, b1=a<0?b-RC:b; for(const s of [-1,1]) L.box(b1-a1,0.01,0.12,0,W,(a1+b1)/2,0.045,z+s*(RW/2-0.45)); }
      if(endE(z)<WE){ const xe=endE(z); for(let i=0;i<8;i++) L.box(0.25,0.9,RW/8-0.02,0.02,i%2?0xE5484D:0xF4F6FB,xe-0.3,0.55,z-RW/2+RW/16+i*RW/8); for(const k of [-1,1]) L.box(0.12,1.2,0.12,0.03,0x8E97AC,xe-0.3,0.6,z+k*(RW/2-0.1)); } }
    for(const x of CAR_V){ strip(x-RW/2,x+RW/2,-WE,Z0g); strip(x-RW/2,x+RW/2,Z1g,WE);
      for(const [a,b] of [[-WE,ZHW-RW/2-4],[ZHW+RW/2+4,Z0g],[Z1g,WE]]) { for(let z=a+2;z<b-2;z+=5) L.box(0.14,0.01,2.4,0,W,x,0.045,z); const a1=a===-WE?a:a+(a===Z1g?RC:RC-4), b1=b===WE?b:b-(b===Z0g?RC:RC-4); for(const s of [-1,1]) L.box(0.12,0.01,b1-a1,0,W,x+s*(RW/2-0.45),0.045,(a1+b1)/2); } }
    const XT0=HWY.xToll-16, XT1=HWY.xToll+16, XA=HWY.xToll-40, XB=HWY.xToll+28, TH=10.6, PL=13;
    /* v54: lebar badan jalan di sekitar gerbang tol: arteri (±RW/2) → corong melebar → plaza 3 gardu per arah (±13) → tol (±10,6) */
    const apron=x=>x<XA?RW/2:x<XT0?lerp(RW/2,PL,(x-XA)/(XT0-XA)):x<=XT1?PL:x<XB?lerp(PL,TH,(x-XT1)/(XB-XT1)):TH;
    /* v38: Jalan Lingkar Utara = jalan arteri: aspal lebih gelap dari jalan kota, garis tengah ganda kuning (dilarang menyalip/putar balik di luar persimpangan) */
    { const RA=themedMat('--road-art',{roughness:.92}), x0=-WE, m=new THREE.Mesh(gR(XA-x0,0.04,RW,0),RA);   /* v65.2: dulu x0 = −294,5, aspal berhenti di tengah sawah */ m.position.set((x0+XA)/2,0.021,ZHW); m.receiveShadow=true; g.add(m); }
    /* v79: aspal arteri masuk ke mulut simpang sampai garis henti, garis tepi terputus di mulut simpang, sudut membulat */
    const ART=themedMat('--road-art',{roughness:.92}), FA=new Parts(), FR=new Parts(), VX=[]; for(let k=GRID.x0;k<=GRID.x1+1;k++) VX.push((k-0.5)*PX);
    for(let x=-WE;x<XA-2;x+=2){ if(VX.some(q=>Math.abs(x+1-q)<8)||Math.abs(x+1-LINK.x)<9) continue; for(const s of [-0.16,0.16]) L.box(2.0,0.01,0.12,0,Y,x+1,0.047,ZHW+s); }
    for(const s of [-1,1]){ const cut=VX.filter(x=>s>0||CAR_V.includes(x)).map(x=>[x-RW/2-RC,x+RW/2+RC]).concat(s>0?[[LINK.x-3.2-RC2,LINK.x+3.2+RC2]]:[]); let x=-WE; for(const [a,b] of cut.concat([[XA,XA]])){ if(a>x+0.2) L.box(a-x,0.01,0.12,0,W,(x+a)/2,0.045,ZHW+s*(RW/2-0.45)); x=b; } }
    for(const x of VX) for(const s of (CAR_V.includes(x)?[-1,1]:[1])) FA.box(RW,0.004,RC+0.3,0,0xFFFFFF,x,0.0405,ZHW+s*(RW/2+(RC+0.3)/2-0.02));
    FA.box(6.4,0.004,RC2,0,0xFFFFFF,LINK.x,0.0405,ZHW+RW/2+RC2/2-0.02);
    for(let k=GRID.x0+1;k<=GRID.x1;k++){ const x=(k-0.5)*PX; strip(x-RW/2,x+RW/2,ZHW+RW/2,Z0g);
      for(let z=ZHW+RW/2+4;z<Z0g-4;z+=5) L.box(0.14,0.01,2.4,0,W,x,0.045,z+1.2); for(const s of [-1,1]) L.box(0.12,0.01,Z0g-RC-(ZHW+RW/2+RC),0,W,x+s*(RW/2-0.45),0.045,(Z0g+ZHW+RW/2)/2); }
    const SH=new Parts(), runs=(P,step,ok,map=q=>[q.x,0,q.z])=>{ const o=[]; let c=null; const n=Math.ceil(P.len/step); for(let i=0;i<=n;i++){ const s=Math.min(P.len,i*step), p=samplePath(P,s), q={x:p.x,z:p.z,s}; if(ok(q)){ if(!c) o.push(c=[]); c.push(map(q)); } else c=null; } P.ci=0; return o.filter(c=>c.length>1); };   /* v79: ruas jalur yang memenuhi syarat, sebagai titik untuk sweep */
    /* v55: Jl. Lingkar Utara = jalan kota (arteri), bukan tol: trotoar berkerb + lampu jalan di kedua sisi, dulu pagar besi seperti jalan bebas hambatan.
       Trotoar terputus di mulut persimpangan (selatan: semua jalan grid, utara: hanya x ±250) dan di mulut jalan penghubung pabrik. */
    { const XW=(GRID.x0-0.5)*PX-RW/2-38, JX=VX;
      const cuts=s=>JX.filter(x=>s>0||CAR_V.includes(x)).map(x=>[x-RW/2-0.4,x+RW/2+0.4]).concat(s>0?[[LINK.x-5.8,LINK.x+5.8]]:[]).sort((a,b)=>a[0]-b[0]);
      const SW0=RW/2, SWW=2.6;
      /* v79: trotoar menerus yang membelok di tiap sudut simpang, termasuk tepi luar kota (dulu lampu merah & ujung zebra di sana berdiri di rumput).
         Tiap jalur ditulis dengan lahan di kiri arah jalur; sudut memakai jari-jari RC, mulut Jl. Penghubung RC2 */
      { const H=RW/2, T=14, zS=ZHW+H, zN=ZHW-H, w=CAR_V[0]-H, e=CAR_V[1]+H, wi=CAR_V[0]+H, ei=CAR_V[1]-H, [h0,h1,h2]=CAR_H, lx=LINK.x, P=[];
        for(let i=0;i<VX.length-1;i++){ const xa=VX[i]+H, xb=VX[i+1]-H; P.push([[[xa,h0-H],[xb,h0-H],[xb,zS],[xa,zS]],true]); }
        P.push([[[lx-3.2,-146.5],[lx-3.2,zS,RC2],[e,zS],[e,h0-H],[e+T,h0-H]]],[[[XA-1,zS],[lx+3.2,zS,RC2],[lx+3.2,-146.5]]],[[[w-T,h0-H],[w,h0-H],[w,zS],[XW,zS]]],
          [[[e+T,h0+H],[e,h0+H],[e,h1-H],[e+T,h1-H]]],[[[e+T,h1+H],[e,h1+H],[e,h2-H],[e+T,h2-H]]],[[[e+T,h2+H],[e,h2+H],[e,h2+H+T]]],
          [[[w-T,h1-H],[w,h1-H],[w,h0+H],[w-T,h0+H]]],[[[w-T,h2-H],[w,h2-H],[w,h1+H],[w-T,h1+H]]],[[[w,h2+H+T],[w,h2+H],[w-T,h2+H]]],[[[ei,h2+H+T],[ei,h2+H],[wi,h2+H],[wi,h2+H+T]]],
          [[[XW,zN],[w,zN],[w,zN-T]]],[[[wi,zN-T],[wi,zN],[ei,zN],[ei,zN-T]]],[[[e,zN-T],[e,zN],[XA-1,zN]]]);
        const KC=LK(0xEEF1F6,0xCFCBC2), DR=[]; for(const [q,cl] of P){ const p=rpath(q,RC,!!cl); KB79.add(sweep(p,S_KERB,{closed:cl}),KC,0,0,0); plates.add(sweep(p,S_WALK,{closed:cl,caps:!cl&&false}),LK(0xFFFFFF,0xD9D5CC),0,0,0,0,1,1,1,0,0,0.5,0.5);
          for(const c of p.cor){ (Math.abs(c.z-ZHW)<RW?FA:FR).add(gFillet(c),0xFFFFFF,0,Math.abs(c.z-ZHW)<RW?0.0425:0.04,0); kerbBW(KB79,c.arc,0,pathLen(c.arc)); }
          /* saluran air bertutup beton di belakang trotoar */
          if(HI) plates.add(sweep(p,[[SW_W,0.0],[SW_W+0.01,0.05],[SW_W+0.5,0.05],[SW_W+0.51,0]],{closed:cl}),LK(0xD8DEEA,0xA8A49A),0,0,0,0,1,1,1,0,0,0.5,0.5); }
        for(const [q,m] of [[FA,ART],[FR,RM]]){ const M=new THREE.Mesh(q.geometry(),m); M.receiveShadow=true; g.add(M); } }
      const nearCut=(x,s)=>cuts(s).some(([a,b])=>x>a-3&&x<b+3);
      for(const s of [-1,1]) for(let x=XW+10;x<XA-4;x+=30){ if(nearCut(x,s)) continue; const z=ZHW+s*(SW0+SWW-0.4);
        SH.add(gCyl(0.07,6.2,8),0x8E97AC,x,3.1,z); SH.add(gR(0.08,0.08,1.5,0.02),0x8E97AC,x,6.1,z-s*0.7); SH.add(gR(0.5,0.14,0.28,0.05),0x5A6178,x,6.02,z-s*1.4); View.lampPts.push([x,5.9,z-s*1.4]); } }
    for(let x=-240;x<640;x+=18+((x*7)%5)){ for(const s of [-1,1]){ const j=((x*13)%3), z=ZHW+s*(x>=XB?TH+2.1+j:Math.max(RW/2+4+j,apron(x)+2.6+j)); if(s>0&&Math.abs(x-LINK.x)<11) continue; if(x<XA&&VX.some(q=>Math.abs(x-q)<11&&(s>0||CAR_V.includes(q)))) continue; if(s<0&&x>RAMP.xD-14&&x<RAMP.xM+18) continue; if(s>0&&x>RAMPW.xM1-12&&x<RAMPW.xD+14) continue;   /* v57/v65: simpang susun */
      if(LOOK.real){ realTree(SH,x,z,0.85,['tb','kt','mg','kl','tb'][Math.floor(hsh(Math.floor(x/150),z>ZHW?1:2,3)*5)]); continue; }   /* v66: satu jenis per ruas ±150 m, seperti pohon peneduh jalan sungguhan */ SH.add(gCyl(0.11,1.0,6),0xB58B63,x,0.55,z); SH.add(gSph(1,10),0x5FB880,x,1.9,z,0,0.95,1.2,0.95); } }
    const RMT=themedMat('--road-toll',{roughness:.88}), JC=LK(0x5D6890,0x83878C);
    /* v54: Jalan tol = perkerasan beton (rigid), 2×2 lajur 3,6 m + bahu luar 2,65 m, median beton, guardrail, lampu median.
       Sambungan melintang tiap 5 m memberi tekstur pelat beton yang membedakannya dari aspal jalan biasa. */
    { const x0=XB, x1=WE, len=x1-x0, cx=(x0+x1)/2;   /* v65.2: dulu x1 = 660, padahal lajur mobil tol sampai x 700 (mobil setengah transparan melaju di atas rumput) */
      const tm=new THREE.Mesh(gR(len,0.04,TH*2,0),RMT); tm.position.set(cx,0.021,ZHW); tm.receiveShadow=true; g.add(tm);
      for(const s of [-1,1]){ /* v57: garis tepi utara terputus (putus-putus tebal) di mulut pintu keluar & pintu masuk */
        if(s<0){ const gap=[[RAMP.xD-2,RAMP.x-RAMP.R-6],[RAMP.xS-2,RAMP.xM+2]]; let xa=x0; for(const [a,b] of gap){ L.box(a-xa,0.01,0.16,0,W,(xa+a)/2,0.046,ZHW-7.95); for(let x=a+1;x<b-1;x+=4) L.box(2.0,0.01,0.3,0,W,x+1,0.046,ZHW-7.95); xa=b; } L.box(x1-xa,0.01,0.16,0,W,(xa+x1)/2,0.046,ZHW-7.95); }
        else { const gap=[[RAMPW.xM1-2,RAMPW.xM0+4],[RAMPW.xG,RAMPW.xD+2]]; let xa=x0; for(const [a,b] of gap){ L.box(a-xa,0.01,0.16,0,W,(xa+a)/2,0.046,ZHW+7.95); for(let x=a+1;x<b-1;x+=4) L.box(2.0,0.01,0.3,0,W,x+1,0.046,ZHW+7.95); xa=b; } L.box(x1-xa,0.01,0.16,0,W,(xa+x1)/2,0.046,ZHW+7.95); }   /* v65: mulut ramp arah Bogor */
        L.box(len,0.01,0.12,0,Y,cx,0.046,ZHW+s*0.75);
        for(let x=x0+4;x<x1-4;x+=9) L.box(4.0,0.01,0.15,0,W,x+2,0.046,ZHW+s*4.35);
        for(let x=x0+2.5;x<x1;x+=5) L.box(0.05,0.008,TH-0.75,0,JC,x,0.043,ZHW+s*(0.75+TH)/2); }
      SH.add(gR(len+14,0.7,0.5,0.08),0xE4E8F2,cx-7,0.37,ZHW); SH.add(gR(len+14,0.08,0.22,0.03),0xA8B1C9,cx-7,0.74,ZHW);
      /* v55: guardrail utuh di kedua sisi (celah pabrik v51 dihapus: jalan tol tidak boleh punya akses langsung, pabrik lewat jalan penghubung) */
      const GA=0, GB=0, inGap=(x,s)=>(s<0&&x>RAMP.xD-12&&x<RAMP.xM+16)||(s>0&&x>RAMPW.xM1-6&&x<RAMPW.xD+6), GR=TH+0.5;   /* v57: sisi utara di simpang susun memakai guardrail sendiri (lihat blok simpang susun) */
      for(let x=x0+3;x<x1;x+=4) for(const s of [-1,1]) if(!inGap(x,s)) SH.add(gR(0.12,0.75,0.12,0.03),0x9AA3BA,x,0.38,ZHW+s*GR);
      for(const s of [-1,1]) for(const [a,b] of (s<0?[[x0,RAMP.xD-12],[RAMP.xM+16,x1]]:[[x0,RAMPW.xM1-6],[RAMPW.xD+6,x1]])){ const l=b-a, c=(a+b)/2; const z=ZHW+s*(GR-0.07); SH.add(sweep(s<0?[[a,0,z],[b,0,z]]:[[b,0,z],[a,0,z]],S_RAIL,{caps:true}),0xC7CFE6,0,0,0); }   /* v79: profil W */
      /* patok pengarah putih bermata merah di bahu jalan */
      for(let x=x0+10;x<x1;x+=20) for(const s of [-1,1]) if(!inGap(x,s)){ SH.add(gR(0.1,0.85,0.1,0.02),0xF4F6FB,x,0.45,ZHW+s*(TH-0.25)); SH.add(gR(0.11,0.12,0.11,0.01),0xE5484D,x,0.78,ZHW+s*(TH-0.25)); }
      for(let x=x0+14;x<x1-6;x+=32){ SH.add(gCyl(0.12,7.2,8),0x9AA3BA,x,3.6,ZHW); for(const s of [-1,1]){ SH.add(gR(0.1,0.1,2.4,0),0x9AA3BA,x,7.05,ZHW+s*1.2); SH.add(gR(0.42,0.14,0.7,0.05),0x5A6178,x,6.98,ZHW+s*2.4); View.lampPts.push([x,6.8,ZHW+s*2.4]); } }
      const gx=HWY.xToll+92; for(const s of [-1,1]) SH.add(gR(0.4,7.0,0.4,0.08),0x9AA3BA,gx,3.5,ZHW+s*(TH+1.2)); SH.add(gR(0.5,0.5,TH*2+2.4,0.1),0x9AA3BA,gx,6.9,ZHW);
      const gboard=(txt,sub,ry,zc)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(7.6,2.0),new THREE.MeshBasicMaterial({map:canvasTex(760,200,(x,w,h)=>{ x.fillStyle='#0E7C4A'; x.fillRect(0,0,w,h); x.strokeStyle='#fff'; x.lineWidth=6; x.strokeRect(10,10,w-20,h-20);
          x.fillStyle='#fff'; x.textAlign='center'; x.font='800 66px "Plus Jakarta Sans", system-ui, sans-serif'; x.fillText(T(txt),w/2,95); x.font='600 38px "Plus Jakarta Sans", system-ui, sans-serif'; x.fillText(T(sub),w/2,158); })}));
        m.position.set(gx+(ry>0?0.28:-0.28),5.9,zc); m.rotation.y=ry; g.add(m);
        const bk=new THREE.Mesh(new THREE.PlaneGeometry(7.6,2.0),new THREE.MeshStandardMaterial({color:C(0x8A93A8),roughness:.7})); bk.position.set(gx+(ry>0?0.24:-0.24),5.9,zc); bk.rotation.y=ry+Math.PI; g.add(bk); };
      /* papan di atas lajurnya masing-masing: arah timur (ke Jakarta) di lajur utara, arah barat di lajur selatan */
      gboard('Jakarta ↑','Tol Jagorawi · 42 km',-Math.PI/2,ZHW-4.35); gboard('Bogor · Cibinong','Gerbang Tol 100 m',Math.PI/2,ZHW+4.35); }
    /* Gerbang Tol Jagorawi (v54, v55): gardu tol otomatis 3 lajur per arah. Lajur dalam (z ±2,2, segaris Jl. Lingkar Utara) = Gol I mobil,
       lajur tengah (±6,5, segaris lajur kiri tol) = Gol II–V truk, lajur luar tutup. Pembaca kartu di sisi pengemudi (kanan), palang tepat di depan kabin. */
    const xt=HWY.xToll, cz=ZHW;
    { const sh=new THREE.Shape(), pts=[[XA,-RW/2],[XT0,-PL],[XT1,-PL],[XB,-TH],[XB,TH],[XT1,PL],[XT0,PL],[XA,RW/2]];
      sh.moveTo(pts[0][0],pts[0][1]); for(const q of pts.slice(1)) sh.lineTo(q[0],q[1]); sh.closePath();
      const ge=new THREE.ShapeGeometry(sh); ge.rotateX(-Math.PI/2); const m=new THREE.Mesh(ge,RMT); m.position.set(0,0.042,cz); m.receiveShadow=true; g.add(m);
      for(let x=XA+2.5;x<XB;x+=5) for(const s of [-1,1]) L.box(0.05,0.008,apron(x)-0.9,0,JC,x,0.044,cz+s*(apron(x)+0.6)/2); }
    const ISL=[0,4.35,8.65], LANE=[2.2,6.5,10.8];
    for(const z of [0,-4.35,4.35,-8.65,8.65]){ const hw=z?0.55:0.6;
      SH.add(gR(24,0.22,hw*2,0.1),0xE4E8F2,xt,0.11,cz+z);
      for(const e of [-1,1]) for(let i=0;i<4;i++) SH.add(gR(0.42,0.24,hw*2+0.02,0.02),i%2?0x23262E:0xF2C230,xt+e*(12.2-i*0.42),0.12,cz+z); }
    for(const s of [-1,1]) SH.add(gR(28,0.2,0.5,0.06),0xD5DAE6,xt,0.1,cz+s*(PL-0.2));
    /* jalur kanal di depan pulau gardu */
    for(const z of [4.35,8.65]) for(const s of [-1,1]){ const xs=s<0?xt-17:xt+17; L.box(10,0.01,0.14,0,W,xs,0.046,cz+s*z); }
    /* kios pembaca kartu: arah timur (z<0) di x xt−4, arah barat di x xt+4; tiap lajur membaca dari pulau di sisi kanannya */
    for(const s of [-1,1]) for(let i=0;i<3;i++){ const zi=cz+s*ISL[i], kx=xt+s*4;
      SH.add(gR(1.0,2.2,0.9,0.12),0xF4F6FB,kx,1.32,zi); SH.add(gR(1.02,0.5,0.92,0.06),0x2E5BFF,kx,2.2,zi); SH.add(gR(0.34,0.42,0.12,0.04),0x23262E,kx+s*0.18,1.35,zi+s*0.5); SH.add(gR(0.26,0.12,0.13,0.02),0x46C08A,kx+s*0.18,1.62,zi+s*0.5); }
    /* atap gardu + kolom di pulau */
    SH.add(gR(9.6,0.6,PL*2+0.8,0.2),0x2E5BFF,xt,6.5,cz); SH.add(gR(9.2,0.16,PL*2+0.4,0.06),0xF4F6FB,xt,6.14,cz);   /* atap ramping (±4,8 m) supaya truk yang berhenti di gardu tetap terlihat */
    for(const z of [0,-4.35,4.35,-8.65,8.65]) for(const e of [-1,1]) SH.add(gR(0.42,6.0,0.42,0.1),0xE6EBF6,xt+e*4.45,3.1,cz+z);
    g.add(SH.build(.6));
    for(const s of [-1,1]){ kBack(kSign(g,'GERBANG TOL JAGORAWI',null,xt+s*4.83,6.5,cz,s>0?Math.PI/2:-Math.PI/2,18,0.58,'#2E5BFF'),18,0.58); }
    /* label & lampu lajur di muka atap, menghadap kendaraan yang datang */
    { const light=(ok)=>canvasTex(64,64,(c,w,h)=>{ c.fillStyle='#15171C'; c.fillRect(0,0,w,h); c.strokeStyle=ok?'#46D483':'#F0484D'; c.lineWidth=9; c.lineCap='round'; c.beginPath();
          if(ok){ c.moveTo(32,12); c.lineTo(32,50); c.moveTo(16,36); c.lineTo(32,52); c.lineTo(48,36); } else { c.moveTo(16,16); c.lineTo(48,48); c.moveTo(48,16); c.lineTo(16,48); } c.stroke(); });
      const OK=new THREE.MeshBasicMaterial({map:light(true)}), NO=new THREE.MeshBasicMaterial({map:light(false)}), LG=new THREE.PlaneGeometry(0.6,0.6);
      for(const s of [-1,1]) for(let i=0;i<3;i++){ const ry=s>0?Math.PI/2:-Math.PI/2, x=xt+s*4.84, z=cz+s*LANE[i];   /* arah timur (s=−1): datang dari barat (x<xt), lajur di z<0 */
        kBack(kSign(g,i===1?'Gol II–V · Truk':'Gol I · Mobil',null,x,5.75,z,ry,2.9,0.5,i===1?'#B45309':'#1D4ED8'),2.9,0.5);
        const m=new THREE.Mesh(LG,i===2?NO:OK); m.position.set(x+s*0.01,5.2,z); m.rotation.y=ry; g.add(m); } }
    /* palang: lajur truk (tengah) & lajur mobil dalam bergerak (View.barriers, `car` = dibuka mobil yang sudah tap kartu), lajur luar tertutup diam */
    const armMat=new THREE.MeshStandardMaterial({color:C(0xFFFFFF),roughness:.5});
    const BP=new Parts();
    for(const s of [-1,1]) for(let i=0;i<3;i++){ const dir=s, bx=xt+s*1.8, bz=cz+s*(ISL[i]+(i?0.55:0.6));   /* arah timur (s=−1): pulau di sisi +z lajur, palang membentang ke −z */
      BP.add(gR(0.3,1.0,0.3,0.06),0xF2C230,bx,0.6,bz);
      const piv=new THREE.Group(); piv.position.set(bx,1.0,bz); g.add(piv);
      const P=new Parts(); for(let k=0;k<4;k++) P.add(gR(0.1,0.1,0.8,0),k%2?0xE5484D:0xFFFFFF,0,0,dir*(0.4+k*0.8)); /* v79: potongan memanjang searah lengan (dulu melintang, palang tampak terputus-putus) */ P.add(gR(0.13,0.13,0.05,0),0xF2C230,0,0,dir*3.2); piv.add(P.build(.5));
      if(i<2) View.barriers.push({piv,x:bx,z:bz+dir*1.6,open:0,dir,car:i===0}); }
    g.add(BP.build(.6));
    /* v55: jalan penghubung pabrik pemasok (non-tol): dari halaman pabrik ke barat, lalu simpang tiga di Jl. Lingkar Utara. Tidak menyentuh badan tol. */
    { const LW=3.2, xe=KAWASAN.x1, zl=LINK.z, zn=ZHW+RW/2;   /* v68: diteruskan sebagai Jl. Kawasan Industri sampai ujung timur kawasan */
      /* v79: tikungan ke Jl. Kawasan Industri jadi lengkung sepusat dengan jalur truk (pusat LINK ± 7,6), dulu sudut 90 derajat tanpa garis tepi */
      const BR=7.6, bx=LINK.x+BR, bz=zl-BR, bend=[]; for(let i=0;i<=(HI?16:8);i++){ const t=i/(HI?16:8)*Math.PI/2; bend.push([bx-Math.cos(t)*BR,0,bz+Math.sin(t)*BR]); }
      strip(bx-0.02,xe,zl-LW,zl+LW); strip(LINK.x-LW,LINK.x+LW,zn,bz+0.02); { const m=new THREE.Mesh(sweep([[LINK.x,0,bz-0.4],...bend,[bx+0.4,0,zl]],[[-LW,0.04],[LW,0.04]]),RM); m.receiveShadow=true; g.add(m); }
      for(let x=bx+2;x<xe-2;x+=6) L.box(2.4,0.01,0.12,0,W,x+1.2,0.045,zl);
      for(const s of [-1,1]){ const o=s*(LW-0.25); L.add(sweep([[LINK.x,0,zn+RC2],...bend,[xe,0,zl]],S_LINE(o,0.12)),W,0,0.05,0); }
      for(const d of [0.6,5.4,9.6]) L.add(sweep(cutPath(bend,d,d+2.2),S_LINE(0,0.12)),W,0,0.05,0);
      L.box(LW-0.5,0.01,0.4,0,W,LINK.x-LW/2,0.046,zn+RC2+0.1);   /* garis henti hanya di lajur keluar (kiri) */
      const P=new Parts(); P.add(gCyl(0.06,2.4,8),0x9AA3BA,LINK.x+LW+1.2,1.2,zn+5.5); g.add(P.build(.6));
      kBack(kSign(g,'Jl. Penghubung Pabrik','Bukan jalan tol',LINK.x+LW+1.2,2.75,zn+5.5,0,3.4,1.1,'#0E7C4A'),3.4,1.1);
      /* v68: ujung timur Jl. Kawasan Industri = palang jalan buntu, papan nama kawasan di gerbang barat */
      for(let i=0;i<6;i++) L.box(0.25,0.9,LW*2/6-0.02,0.02,i%2?0xE5484D:0xF4F6FB,xe-0.3,0.55,zl-LW+LW/6+i*LW*2/6); for(const k of [-1,1]) L.box(0.12,1.2,0.12,0.03,0x8E97AC,xe-0.3,0.6,zl+k*(LW-0.1));
      { const sx=KAWASAN.x0-3, sz=zl-LW-1.4, Q=new Parts(); for(const k of [-1,1]) Q.add(gCyl(0.07,2.6,8),0x9AA3BA,sx+k*1.9,1.3,sz); g.add(Q.build(.6));
        kBack(kSign(g,KAWASAN.name,'Pabrik semen · pangan · pemasok',sx,2.95,sz,0,4.4,1.1,'#0E7C4A'),4.4,1.1); } }
    /* v57: Simpang Susun Citeureup. Ramp beton digambar mengikuti jalur RAMPS (c_sim) supaya mobil selalu tepat di atas perkerasannya.
       Bagian ramp yang masih di badan tol tertutup permukaan tol (sedikit lebih rendah), di luar itu ramp punya marka tepi & guardrail sendiri. */
    { const RX=RAMP.x, zc=RAMP.zA-RAMP.R, zB=RAMP.zB, PV=new Parts(), PA=new Parts(), RP=new Parts(), U=gR(1,0.04,1,0);
      const along=(r,s0,s1,step,fn)=>{ const P=r.P; for(let s=s0;s<s1;s+=step){ const a=samplePath(P,s), b=samplePath(P,Math.min(s+step,P.len)); const h=Math.atan2(b.x-a.x,b.z-a.z), l=Math.hypot(b.x-a.x,b.z-a.z); if(l>0.01) fn((a.x+b.x)/2,(a.z+b.z)/2,h,l,s); } P.ci=0; };
      const off=(x,z,h,o)=>[x+Math.cos(h)*o,z-Math.sin(h)*o];   /* o>0 = sisi kiri arah jalan */
      for(const r of RAMPS.slice(0,2)){
        /* v79: badan ramp & garis tepi satu pita menerus (dulu potongan 1,5 m yang menyisakan celah rumput di pertemuan dengan jalan lokal) */
        for(const p of runs(r.P,1.5,q=>q.z>zc-4)) for(const [m,q] of [[PA,p.filter(k=>k[2]<ZHW-TH+1.1)],[PV,p.filter(k=>k[2]>ZHW-TH-1.1)]]) if(q.length>1) m.add(sweep(q,[[-2.4,0],[2.4,0]]),0xFFFFFF,0,m===PA?0.0375:0.034,0);
        for(const p of runs(r.P,1.5,q=>q.z<=ZHW-8.4&&q.z>=zc-0.5)) for(const o of [-1.8,1.8]) L.add(sweep(p,S_LINE(o)),W,0,0.05,0);
        /* guardrail di sisi luar (kiri arah jalan = sisi lahan): lajur perlambatan/percepatan + lengkung */
        along(r,0,r.P.len,4,(x,z,h,l)=>{ const zz=z; if(zz>ZHW-8.6||zz<zc+0.5) return; const [px,pz]=off(x,z,h,2.82); RP.add(gR(0.12,0.75,0.12,0.03),0x9AA3BA,px,0.38,pz); });
        for(const p of runs(r.P,1.5,q=>q.z<=ZHW-8.6&&q.z>=zc+0.5)) RP.add(sweep(p,S_RAIL.map(q=>[q[0]+2.75,q[1]]),{caps:true}),0xC7CFE6,0,0,0); }
      { const m=new THREE.Mesh(PV.geometry(),RMT); m.receiveShadow=true; g.add(m); }
      { const m=new THREE.Mesh(PA.geometry(),RM); m.receiveShadow=true; g.add(m); }   /* v65.1: lengkung di luar badan tol beraspal, sama dengan jalan lokal */
      /* guardrail tepi tol: sebelum lajur perlambatan, di antara dua ramp (pulau rumput simpang susun), dan setelah lajur percepatan */
      for(const [a,b] of [[RAMP.xD-12,482],[RX-12,RX+12],[600,RAMP.xM+16]]){ for(let x=a;x<=b;x+=4) RP.add(gR(0.12,0.75,0.12,0.03),0x9AA3BA,x,0.38,ZHW-TH-0.5); RP.add(sweep([[a-0.3,0,ZHW-TH-0.43],[b+0.3,0,ZHW-TH-0.43]],S_RAIL,{caps:true}),0xC7CFE6,0,0,0); }
      /* jalan lokal ke Citeureup (aspal, dua arah) + pelataran gardu beton */
      const zP0=zB+12, zP1=zB-12; strip(RX-4.4,RX+4.4,-1200,zc-0.2);
      { const m=new THREE.Mesh(gR(16,0.04,24,0),RMT); m.position.set(RX,0.024,zB); m.receiveShadow=true; g.add(m); }
      for(let z=zP1-3;z>-1200;z-=6) L.box(0.13,0.01,2.6,0,W,RX,0.045,z-1.3);
      for(const sx of [-1,1]){ L.box(0.13,0.01,(zc-0.2)-(-1200),0,W,RX+sx*4.05,0.045,(zc-0.2-1200)/2); }
      L.box(3.6,0.01,0.4,0,W,RX-2.2,0.046,zB-0.3); L.box(3.6,0.01,0.4,0,W,RX+2.2,0.046,zB+0.3);   /* garis henti gardu */
      /* pulau gardu, kios pembaca kartu (sisi kanan pengemudi = pulau tengah), atap, palang */
      RP.add(gR(1.4,0.22,22,0.1),0xE4E8F2,RX,0.11,zB); for(const e of [-1,1]) for(let i=0;i<4;i++) RP.add(gR(1.42,0.24,0.42,0.02),i%2?0x23262E:0xF2C230,RX,0.12,zB+e*(10.8-i*0.42));
      for(const [kz,sd] of [[zB+0.8,-1],[zB-0.8,1]]){ RP.add(gR(0.9,2.2,1.0,0.12),0xF4F6FB,RX,1.32,kz); RP.add(gR(0.92,0.5,1.02,0.06),0x2E5BFF,RX,2.2,kz); RP.add(gR(0.12,0.42,0.34,0.04),0x23262E,RX+sd*0.5,1.35,kz); RP.add(gR(0.13,0.12,0.26,0.02),0x46C08A,RX+sd*0.5,1.62,kz); }
      RP.add(gR(14,0.6,8.4,0.2),0x2E5BFF,RX,6.5,zB); RP.add(gR(13.6,0.16,8.0,0.06),0xF4F6FB,RX,6.14,zB);
      for(const e of [-1,1]) for(const x of [RX,RX-6.6,RX+6.6]) RP.add(gR(0.42,6.0,0.42,0.1),0xE6EBF6,x,3.1,zB+e*3.6);
      for(const [lx,bz,dir] of [[RX-2.2,zB-0.6,-1],[RX+2.2,zB+0.6,1]]){ const bx=RX+dir*0.8;
        RP.add(gR(0.3,1.0,0.3,0.06),0xF2C230,bx,0.6,bz); const piv=new THREE.Group(); piv.position.set(bx,1.0,bz); g.add(piv);
        const P=new Parts(); for(let k=0;k<4;k++) P.add(gR(0.8,0.1,0.1,0),k%2?0xE5484D:0xFFFFFF,dir*(0.4+k*0.8),0,0); piv.add(P.build(.5));
        View.barriers.push({piv,x:lx,z:bz,open:0,dir,car:true,ax:'z'}); }
      /* lampu jalan di jalan lokal */
      for(let z=zP1-14;z>-600;z-=30) for(const sx of [-1,1]){ const x=RX+sx*5.4; RP.add(gCyl(0.07,6.2,8),0x8E97AC,x,3.1,z); RP.add(gR(1.5,0.08,0.08,0.02),0x8E97AC,x-sx*0.7,6.1,z); RP.add(gR(0.28,0.14,0.5,0.05),0x5A6178,x-sx*1.4,6.02,z); View.lampPts.push([x-sx*1.4,5.9,z]); }
      if(LOOK.real) realTree(RP,RX,ZHW-TH-5.5,0.8,0); else { RP.add(gCyl(0.11,1.0,6),0xB58B63,RX,0.55,ZHW-TH-5.5); RP.add(gSph(1,10),0x5FB880,RX,1.9,ZHW-TH-5.5,0,0.95,1.2,0.95); }
      g.add(RP.build(.6));
      for(const [ry,fz] of [[0,zB+4.25],[Math.PI,zB-4.25]]) kBack(kSign(g,'GERBANG TOL CITEUREUP',null,RX,6.5,fz,ry,13.4,0.58,'#2E5BFF'),13.4,0.58);
      kBack(kSign(g,'Gardu keluar',null,RX-2.2,5.75,zB+4.27,0,2.9,0.5,'#1D4ED8'),2.9,0.5); kBack(kSign(g,'Gardu masuk',null,RX+2.2,5.75,zB-4.27,Math.PI,2.9,0.5,'#1D4ED8'),2.9,0.5);
      const P2=new Parts(), sgn=(t,sub,x,z,ry,bg,w=3.6,h=1.5)=>{ P2.add(gCyl(0.06,2.0,6),0x9AA3BA,x,1.0,z); kBack(kSign(g,t,sub,x,2.7,z,ry,w,h,bg),w,h); };
      sgn('Pintu keluar Citeureup','Lajur kiri · 50 m',RAMP.xD-45,ZHW-TH-0.9,-Math.PI/2,'#0E7C4A',4.2);
      sgn('KELUAR','Citeureup',RAMP.xD+14,ZHW-TH-2.6,-Math.PI/2,'#0E7C4A',2.8,1.3);
      sgn('Masuk Tol Jagorawi','Arah Jakarta',RX+6.4,zB-30,Math.PI,'#0E7C4A');
      sgn('Jl. Raya Citeureup','Keluar tol',RX-6.4,zB-28,0,'#0E7C4A');
      sgn('Lajur percepatan','Beri jalan',RAMP.xS-10,ZHW-TH-2.6,-Math.PI/2,'#1D4ED8',3.2,1.3);
      g.add(P2.build(.6)); }
    /* v65: Simpang Susun Citeureup arah Bogor. Ramp selatan + dua jembatan layang beton di atas tol + dua jalan lokal & gardu di utara.
       Bentuk mengikuti RAMPS[2..3] (jalur) dan rampY (tinggi) dari c_sim, jadi mobil selalu tepat di atas lantai jembatan. */
    if(RAMPS.length>3){ const WR=RAMPW, PA=new Parts(), PV=new Parts(), DT=new Parts(), DK=new Parts(), B1=gR(1,1,1,0), U=gR(1,0.04,1,0), CON=0xCDD1D8, CON2=0xB3B9C4, CAP=0xA4ABB8;
      const off=(x,z,h,o)=>[x+Math.cos(h)*o,z-Math.sin(h)*o];
      /* titik yang tidak boleh diberi tiang: badan tol, jalan penghubung pabrik, lajur ramp lain di permukaan tanah */
      const near=(r,x,z,d,gnd)=>{ for(let s=0;s<r.len;s+=2){ const p=samplePath(r.P,s); if(gnd&&rampY(r,s)[0]>0.4) continue; if(Math.hypot(p.x-x,p.z-z)<d){ r.P.ci=0; return true; } } r.P.ci=0; return false; };
      const blocked=(x,z,k)=>Math.abs(z-ZHW)<12.4||Math.abs(z-LINK.z)<4.4||RAMPS.some(r=>r.k!==k&&near(r,x,z,3.4,true));
      for(const r of RAMPS.slice(2)){ const st=1.2; let lastP=-99;
        for(let s=0;s<r.len-1e-6;s+=st){ const s1=Math.min(s+st,r.len), a=samplePath(r.P,s), b=samplePath(r.P,s1), ya=rampY(r,s)[0], yb=rampY(r,s1)[0], ym=(ya+yb)/2;
          const h=Math.atan2(b.x-a.x,b.z-a.z), l=Math.hypot(b.x-a.x,b.z-a.z); if(l<0.01) continue; const x=(a.x+b.x)/2, z=(a.z+b.z)/2, pit=-Math.atan2(yb-ya,l);
          if(ym<2.6) continue;
          if(s-lastP>13&&!blocked(x,z,r.k)){ lastP=s; const hh=ym-0.73; DK.add(gR(1.1,hh,1.5,0.12),CAP,x,hh/2,z,h); DK.addR(B1,CAP,x,hh-0.2,z,h,pit,3.6,0.45,1.3); } }
        /* v79: lantai, pelat, tembok pembatas, dan timbunan disapu menerus mengikuti lengkung (dulu potongan 1,2 m yang bergerigi di tikungan) */
        const Yq=q=>rampY(r,q.s)[0], pt=(q,y=0)=>[q.x,Yq(q)+y,q.z];
        for(const p of runs(r.P,1.2,q=>Yq(q)<0.05&&q.z>ZHW+7)) for(const [m,q] of [[PA,p.filter(k=>k[2]>ZHW+TH-1.1)],[PV,p.filter(k=>k[2]<ZHW+TH+1.1)]]) if(q.length>1) m.add(sweep(q,[[-2,0],[2,0]]),0xFFFFFF,0,m===PA?0.0375:0.034,0);
        for(const p of runs(r.P,1.2,q=>Yq(q)>=0.03,pt)){ DT.add(sweep(p,[[-1.65,0.05],[1.65,0.05]]),0xFFFFFF,0,0,0); DK.add(sweep(p,[[1.8,-0.73],[-1.8,-0.73],[-1.8,0.01],[1.8,0.01],[1.8,-0.73]]),CON,0,0,0); }
        for(const p of runs(r.P,1.2,q=>Yq(q)>0.12,pt)) for(const o of [-1.65,1.65]) DK.add(sweep(p,[[o-0.15,-0.03],[o-0.15,0.83],[o+0.15,0.83],[o+0.15,-0.03]],{caps:true}),CON2,0,0,0);
        for(const p of runs(r.P,1.2,q=>Yq(q)>0.78&&Yq(q)<2.6,pt)) DK.add(sweep(p,k=>[[-1.7,-k[1]],[-1.7,-0.7],[1.7,-0.7],[1.7,-k[1]]],{caps:true}),CON2,0,0,0); }
      { const m=new THREE.Mesh(PV.geometry(),RMT); m.receiveShadow=true; g.add(m); }
      { const m=new THREE.Mesh(DT.geometry(),RM); m.receiveShadow=true; m.castShadow=false; g.add(m); }   /* v65.1: lantai jembatan beraspal, menyambung dengan jalan lokal */
      { const m=new THREE.Mesh(PA.geometry(),RM); m.receiveShadow=true; g.add(m); }
      { const m=DK.build(.75); g.add(m); }
      /* marka tepi ramp selatan di permukaan tanah + garis tepi di lantai jembatan */
      const along=(r,step,fn)=>{ const P=r.P; for(let s=0;s<r.len-1e-6;s+=step){ const s1=Math.min(s+step,r.len), a=samplePath(P,s), b=samplePath(P,s1), ya=rampY(r,s)[0], yb=rampY(r,s1)[0];
          const h=Math.atan2(b.x-a.x,b.z-a.z), l=Math.hypot(b.x-a.x,b.z-a.z); if(l>0.01) fn((a.x+b.x)/2,(a.z+b.z)/2,(ya+yb)/2,h,l,-Math.atan2(yb-ya,l)); } P.ci=0; };
      const LM=new Parts();
      for(const r of RAMPS.slice(2)) for(const p of runs(r.P,1.5,q=>!((q.z<ZHW+8.4||q.z<ZHW-12)&&rampY(r,q.s)[0]<0.03),q=>[q.x,rampY(r,q.s)[0]+0.058,q.z])) for(const o of [-1.35,1.35]) LM.add(sweep(p,S_LINE(o)),0xFFFFFF,0,0,0);
      { const m=LM.build(.5); noTheme(m); g.add(m); }
      /* pagar pengaman di sisi lahan (selatan lajur percepatan, berbatasan dengan Jl. Penghubung Pabrik) */
      const RP=new Parts(), zg=WR.zI+2.15;
      for(let x=WR.xM1-6;x<=WR.xD+6;x+=4) RP.add(gR(0.12,0.75,0.12,0.03),0x9AA3BA,x,0.38,zg); RP.add(sweep([[WR.xD+6.3,0,zg-0.07],[WR.xM1-6.3,0,zg-0.07]],S_RAIL,{caps:true}),0xC7CFE6,0,0,0);
      /* jalan lokal utara: x xN2 (dari pintu keluar, ke utara) dan x xN3 (ke pintu masuk, ke selatan) */
      const c2z=WR.zO-WR.R-WR.climb, c3z=WR.zI-WR.R-WR.climb;
      for(const [rx,z0] of [[WR.xN2,c2z],[WR.xN3,c3z]]){ strip(rx-2.9,rx+2.9,-1200,z0+7.5);   /* v65.1: aspal diteruskan ke bawah kaki jembatan (y < 0,3 m), dulu ada celah rumput ±3 m sebelum lantai jembatan */
        for(const sx of [-1,1]) L.box(0.13,0.01,(z0+0.6)-(-1200),0,W,rx+sx*2.55,0.045,(z0+0.6-1200)/2);
        for(let z=z0-40;z>-600;z-=30){ const x=rx+3.9; RP.add(gCyl(0.07,6.2,8),0x8E97AC,x,3.1,z); RP.add(gR(1.5,0.08,0.08,0.02),0x8E97AC,x-0.7,6.1,z); RP.add(gR(0.28,0.14,0.5,0.05),0x5A6178,x-1.4,6.02,z); View.lampPts.push([x-1.4,5.9,z]); } }
      /* gardu satu lajur: pulau + kios di sisi kanan pengemudi (k2 ke utara: kanan = +x, k3 ke selatan: kanan = −x), atap, palang */
      for(const [lx,dir,bz,kz] of [[WR.xN2,-1,WR.zB-0.6,WR.zB+0.8],[WR.xN3,1,WR.zB+0.6,WR.zB-0.8]]){ const ix=lx-dir*2.4, zB=WR.zB;
        { const m=new THREE.Mesh(gR(9,0.04,24,0),RMT); m.position.set(lx-dir*1.4,0.024,zB); m.receiveShadow=true; g.add(m); }
        RP.add(gR(1.4,0.22,22,0.1),0xE4E8F2,ix,0.11,zB); for(const e of [-1,1]) for(let i=0;i<4;i++) RP.add(gR(1.42,0.24,0.42,0.02),i%2?0x23262E:0xF2C230,ix,0.12,zB+e*(10.8-i*0.42));
        RP.add(gR(0.9,2.2,1.0,0.12),0xF4F6FB,ix,1.32,kz); RP.add(gR(0.92,0.5,1.02,0.06),0x2E5BFF,ix,2.2,kz); RP.add(gR(0.12,0.42,0.34,0.04),0x23262E,ix+dir*0.5,1.35,kz); RP.add(gR(0.13,0.12,0.26,0.02),0x46C08A,ix+dir*0.5,1.62,kz);
        RP.add(gR(9,0.6,8.4,0.2),0x2E5BFF,lx-dir*1.2,6.5,zB); RP.add(gR(8.6,0.16,8.0,0.06),0xF4F6FB,lx-dir*1.2,6.14,zB);
        for(const e of [-1,1]) for(const x of [lx+dir*3.0,ix]) RP.add(gR(0.42,6.0,0.42,0.1),0xE6EBF6,x,3.1,zB+e*3.6);
        L.box(3.6,0.01,0.4,0,W,lx,0.046,zB-dir*0.3);
        const bx=ix+dir*0.8; RP.add(gR(0.3,1.0,0.3,0.06),0xF2C230,bx,0.6,bz); const piv=new THREE.Group(); piv.position.set(bx,1.0,bz); g.add(piv);
        const P=new Parts(); for(let k=0;k<4;k++) P.add(gR(0.8,0.1,0.1,0),k%2?0xE5484D:0xFFFFFF,dir*(0.4+k*0.8),0,0); piv.add(P.build(.5));
        View.barriers.push({piv,x:lx,z:bz,open:0,dir,car:true,ax:'z'});
        kBack(kSign(g,dir<0?'Gardu keluar':'Gardu masuk','Arah Bogor',lx-dir*1.2,6.5,zB+(dir<0?4.25:-4.25),dir<0?0:Math.PI,6.6,0.9,'#2E5BFF'),6.6,0.9); }
      g.add(RP.build(.6));
      const P2=new Parts(), sgn=(t,sub,x,z,ry,bg,w=3.6,h=1.5)=>{ P2.add(gCyl(0.06,2.0,6),0x9AA3BA,x,1.0,z); kBack(kSign(g,t,sub,x,2.7,z,ry,w,h,bg),w,h); };
      sgn('Pintu keluar Citeureup','Lajur kiri · 50 m',WR.xD+45,ZHW+TH+0.9,Math.PI/2,'#0E7C4A',4.2);
      sgn('KELUAR','Citeureup',WR.xD-14,ZHW+TH+3.0,Math.PI/2,'#0E7C4A',2.8,1.3);
      sgn('Masuk Tol Jagorawi','Arah Bogor',WR.xN3-4.4,WR.zB-30,Math.PI,'#0E7C4A');
      sgn('Jl. Raya Citeureup','Keluar tol',WR.xN2+4.4,WR.zB-28,0,'#0E7C4A');
      sgn('Lajur percepatan','Beri jalan',WR.xM0+12,WR.zI+2.4,Math.PI/2,'#1D4ED8',3.2,1.3);
      g.add(P2.build(.6)); }
    /* rambu (v54) */
    { const post=(x,z,h)=>{ const P=new Parts(); P.add(gCyl(0.06,h,6),0x9AA3BA,x,h/2,z); g.add(P.build(.6)); };
      const speed=(lines)=>canvasTex(256,320,(c,w,h)=>{ c.fillStyle='#FFFFFF'; c.fillRect(0,0,w,h); c.strokeStyle='#23262E'; c.lineWidth=6; c.strokeRect(3,3,w-6,h-6); c.textAlign='center'; c.textBaseline='middle';
          lines.forEach(([n,lab,col],i)=>{ const y=lines.length===1?h*0.46:72+i*118, r=lines.length===1?92:50; c.beginPath(); c.arc(w/2-(lines.length===1?0:38),y,r,0,Math.PI*2);
            if(col==='min'){ c.fillStyle='#1D4ED8'; c.fill(); c.fillStyle='#fff'; } else { c.fillStyle='#fff'; c.fill(); c.lineWidth=r*0.2; c.strokeStyle='#E11D2A'; c.stroke(); c.fillStyle='#111'; }
            c.font=`800 ${Math.round(r*0.9)}px "Plus Jakarta Sans", system-ui, sans-serif`; c.fillText(n,w/2-(lines.length===1?0:38),y+3);
            if(lab){ c.fillStyle='#111'; c.font='700 30px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillText(T(lab),w/2+68,y+2); } }); });
      const board=(tex,x,z,ry,w,h,y)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex})); m.position.set(x,y,z); m.rotation.y=ry; g.add(m); kBack(m,w,h); post(x,z,y-h/2+0.05); };
      const TOLL_SP=speed([['100','Maks'],['60','Min','min']]), TRUCK_SP=speed([['80','Truk']]), ART_SP=speed([['50','']]);
      const E=-Math.PI/2, Wd=Math.PI/2, zn=cz-TH-0.9, zs=cz+TH+0.9;   /* E = dibaca kendaraan arah timur (sisi utara), Wd = arah barat (sisi selatan) */
      board(TOLL_SP,xt+64,zn,E,1.2,1.5,2.6); board(TRUCK_SP,xt+66,zn,E,0.9,1.1,1.2);
      board(TOLL_SP,668,zs,Wd,1.2,1.5,2.6); board(TRUCK_SP,670,zs,Wd,0.9,1.1,1.2);   /* v65: digeser keluar dari mulut ramp arah Bogor */
      board(ART_SP,xt-56,cz+RW/2+1.6,Wd,1.0,1.25,2.3);
      const sg=(t,sub,x,z,ry,bg,w=3.6,h=1.5)=>{ kBack(kSign(g,t,sub,x,2.7,z,ry,w,h,bg),w,h); post(x,z,2.0); };
      sg('Awal Jalan Tol','Tol Jagorawi',xt+38,zn,E,'#0E7C4A');
      sg('Akhir Jalan Tol','Jl. Lingkar Utara',xt+132,zs,Wd,'#0E7C4A');
      sg('Truk & bus','Gunakan lajur kiri',xt+100,zn,E,'#1D4ED8'); sg('Truk & bus','Gunakan lajur kiri',560,zs,Wd,'#1D4ED8');
      sg('Siapkan kartu uang elektronik','Gerbang tol 50 m',xt+56,zs,Wd,'#1D4ED8',4.2); sg('Siapkan kartu uang elektronik','Masuk Tol Jagorawi',xt-50,cz-RW/2-1.6,E,'#1D4ED8',4.2); }
  }
  /* ---------- v79: bahu jalan, tepi plaza tol, dan permukaan jalan yang terpakai ---------- */
  { const WE=1200, RW=ROAD/2, XA=HWY.xToll-40, XT0=HWY.xToll-16, XT1=HWY.xToll+16, XB=HWY.xToll+28, TH=10.6, PL=13, Y=0xF0B43C, D79=new Parts();
    /* bahu kerikil di luar kota: jalur ditulis dengan lahan di kiri */
    { const B=new Parts(), sh=(x0,z0,x1,z1,w=0.95)=>{ const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,z1-z0)/120)); for(let i=0;i<n;i++){ const a=[lerp(x0,x1,i/n),0,lerp(z0,z1,i/n)], b=[lerp(x0,x1,(i+1)/n),0,lerp(z0,z1,(i+1)/n)]; B.add(sweep([a,b],[[-0.12,0.026],[w,0.026]]),0xFFFFFF,0,0,0,0,1,1,1,0,0,1/9,1/(w+0.12)); } };
      const w=CAR_V[0]-RW-14, e=CAR_V[1]+RW+14, xf=FACTORY_CONFIG.exitX-11, zN=ZHW-RW, zS=ZHW+RW, x0=(GRID.x0-0.5)*PX-RW-38;
      for(const z of CAR_H){ const E=z===-114?xf:WE; sh(-WE,z-RW,w,z-RW); sh(w,z+RW,-WE,z+RW); sh(e,z-RW,E,z-RW); sh(E,z+RW,e,z+RW); }
      for(const x of CAR_V){ sh(x-RW,WE,x-RW,CAR_H[2]+RW+14); sh(x+RW,CAR_H[2]+RW+14,x+RW,WE); sh(x-RW,zN-14,x-RW,-WE); sh(x+RW,-WE,x+RW,zN-14); }
      sh(-WE,zN,x0,zN); sh(x0,zS,-WE,zS);
      const lx=LINK.x, bx=lx+7.6, bz=LINK.z-7.6, xk=KAWASAN.x0-2; sh(bx,LINK.z-3.2,xk,LINK.z-3.2,0.6); sh(xk,LINK.z+3.2,bx,LINK.z+3.2);
      { const o=[], q=[]; for(let i=0;i<=10;i++){ const t=i/10*Math.PI/2; o.push([bx-Math.cos(t)*10.8,0,bz+Math.sin(t)*10.8]); q.push([bx-Math.cos(t)*4.4,0,bz+Math.sin(t)*4.4]); } for(const [p,w] of [[o.reverse(),0.95],[q,0.6]]) B.add(sweep(p,[[-0.12,0.026],[w,0.026]]),0xFFFFFF,0,0,0,0,1,1,1,0,0,1/9,1/(w+0.12)); }
      for(const [x,h,zt] of [[RAMP.x,4.4,RAMP.zB-12],[RAMPW.xN2,2.9,RAMPW.zB-12],[RAMPW.xN3,2.9,RAMPW.zB-12]]){ sh(x-h,zt,x-h,-WE); sh(x+h,-WE,x+h,zt); }
      const m=B.build(.95,false), t=shoulderTex(); m.material=new THREE.MeshStandardMaterial({map:t,alphaTest:.5,roughness:1}); m.castShadow=false; g.add(noTheme(m)); }
    /* plaza Gerbang Tol: garis tepi, pembatas beton (New Jersey) sepanjang corong, garis tengah sampai pulau gardu, bantalan benturan di ujung median */
    { const ap=[[XA,RW],[XT0,PL],[XT1,PL],[XB,TH]], NJ=new Parts(), at=(s,o)=>ap.map(([x,h])=>[x,0,ZHW+s*(h+o)]);
      for(const s of [-1,1]){ const e=at(s,-0.5); L.add(sweep(s<0?e:e.reverse(),S_LINE(0,0.14)),W,0,0.05,0); let p=at(s,0.42); p[0]=[XA+3,0,p[0][2]+s*1.06]; if(s>0) p.reverse(); NJ.add(sweep(p,S_NJ,{caps:true}),0xDADDE3,0,0,0); if(HI) for(let i=0;i<10;i++){ const t=(i+0.5)/10, x=lerp(XT0-2,XT1+2,t); NJ.box(0.12,0.12,0.03,0,0xF29A2E,x,0.62,ZHW+s*(PL+0.32)); } }
      for(let x=XA-1;x<XT0-1;x+=2) for(const s of [-0.16,0.16]) L.box(2.0,0.01,0.12,0,Y,x+1,0.048,ZHW+s);
      for(let i=0;i<4;i++) NJ.add(gCyl(0.42,0.24,12),i%2?0x23262E:0xF2C230,XB-14.6,0.16+i*0.24,ZHW);
      for(let i=0;i<5;i++) L.box(0.35,0.012,3.4,0,W,XB+30+i*1.1,0.046,ZHW+2.6);   /* pita penggaduh sebelum gerbang (arah barat) */
      g.add(NJ.build(.8)); }
    /* permukaan: tambalan aspal, tutup got, tali air di kerb. Letak dari hsh, jadi R() tidak tersentuh */
    const vx=[],hz=[]; for(let k=GRID.x0;k<=GRID.x1+1;k++) vx.push((k-0.5)*PX); for(let k=GRID.z0;k<=GRID.z1+1;k++) hz.push((k-0.5)*PZ);
    const PC=LK([0xB9C2E0,0xC1C9E4],[0x6C7079,0x74787F]), patch=(x,z,w,d,q)=>{ D79.box(w+0.2,0.004,d+0.2,0,LK(0xAEB7D6,0x5C6068),x,0.0415,z); D79.box(w,0.004,d,0,PC[q>0.5?1:0],x,0.0455,z); };
    const hole=(x,z)=>{ D79.add(gCyl(0.46,0.006,18),LK(0xAEB7D6,0x8A8D92),x,0.0425,z); D79.add(gCyl(0.37,0.006,16),LK(0x8E98BC,0x44474D),x,0.0445,z); if(HI) for(const a of [-0.18,0,0.18]) D79.box(0.5-Math.abs(a),0.004,0.05,0,LK(0xA5AECB,0x63666C),x,0.0475,z+a); };
    const inlet=(x,z,v)=>{ D79.box(v?0.34:0.9,0.006,v?0.9:0.34,0,LK(0x8E98BC,0x3B3E44),x,0.0425,z); if(HI) for(let i=-2;i<=2;i++) D79.box(v?0.34:0.05,0.004,v?0.05:0.34,0,LK(0xA5AECB,0x777A80),x+(v?0:i*0.18),0.047,z+(v?i*0.18:0)); };
    if(LOOK.real){ for(const x of vx) for(let i=0;i<hz.length-1;i++){ const a=hz[i]+12, l=hz[i+1]-hz[i]-24, q=hsh(x,i,41); if(q<0.75) patch(x+(q<0.4?-2.1:2.2),a+l*hsh(x,i,42),1.3+hsh(x,i,43)*1.3,2+hsh(x,i,44)*4,hsh(x,i,45)); hole(x+(q<0.5?1.1:-1.1),a+l*hsh(x,i,46)); for(const s of [-1,1]) for(const u of [0.12,0.88]) inlet(x+s*(RW-0.21),a+l*u,1); }
      for(const z of hz) for(let i=0;i<vx.length-1;i++){ const a=vx[i]+12, l=vx[i+1]-vx[i]-24, q=hsh(i,z,47); if(q<0.75) patch(a+l*hsh(i,z,48),z+(q<0.4?-2.1:2.2),2.4+hsh(i,z,49)*4.4,1.3+hsh(i,z,50)*1.2,hsh(i,z,51)); hole(a+l*hsh(i,z,52),z+(q<0.5?1.1:-1.1)); for(const s of [-1,1]) for(const u of [0.12,0.88]) inlet(a+l*u,z+s*(RW-0.21),0); }
      { const m=noTheme(D79.build(.9,false)); g.add(m); View.clutter.push(m); }
      /* bekas roda & oli per lajur: satu mesh tembus pandang tipis. Tidak dipakai di HP (lapisan tembus pandang mahal di sana) */
      if(HI){ const T=new Parts(), tr=(x0,z0,x1,z1)=>{ const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/60); for(let i=0;i<n;i++) T.add(sweep([[lerp(x0,x1,i/n),0,lerp(z0,z1,i/n)],[lerp(x0,x1,(i+1)/n),0,lerp(z0,z1,(i+1)/n)]],[[-1.8,0],[1.8,0]]),0xFFFFFF,0,0.0495,0,0,1,1,1,0,0,1,1/3.6); };
        const Zn=ZHW+RW, X0=vx[0]-RW, X1=vx[vx.length-1]+RW, Z1=hz[hz.length-1]+RW;
        for(const s of [-2.2,2.2]){ for(const x of vx){ const J=[...hz,...(CAR_V.includes(x)?[ZHW]:[])].sort((a,b)=>a-b); let z=CAR_V.includes(x)?-620:Zn+RC+0.5; for(const q of J){ const m=q===ZHW?8.4:4.6; if(q-m>z) tr(x+s,z,x+s,q-m); z=q+m; } if(CAR_V.includes(x)) tr(x+s,z,x+s,640); }   /* di dalam simpang hanya bekas roda arah timur-barat, supaya tidak jadi kotak-kotak */  for(const z of hz) CAR_H.includes(z)?tr(-640,z+s,z===-114?FACTORY_CONFIG.exitX-12:700,z+s):tr(X0,z+s,X1,z+s); tr(-640,ZHW+s,1000,ZHW+s); }
        for(const s of [-6.1,6.1]) tr(XB,ZHW+s,1000,ZHW+s);
        const m=T.build(1,false), uv=m.geometry.attributes.uv; for(let i=0;i<uv.count;i++){ const u=uv.getX(i); uv.setXY(i,uv.getY(i),u/17); } m.material=new THREE.MeshBasicMaterial({map:trackTex79(),transparent:true,depthWrite:false}); m.renderOrder=1; m.receiveShadow=false; g.add(m); View.clutter.push(m); } } }
  /* marka & rambu: garis stop, panah lajur, papan nama jalan, batas kecepatan, jalur truk */
  { const XG0=(GRID.x0-0.5)*PX, XG1=(GRID.x1+0.5)*PX, ZG0=(GRID.z0-0.5)*PZ, ZG1=(GRID.z1+0.5)*PZ, gridZ=z=>z>=ZG0-1&&z<=ZG1+1&&z!==ZHW;
    const has=(x,z,d)=>{ if(d==='W') return (gridZ(z)&&x>XG0+1)||CAR_H.includes(z)||(z===ZHW&&x>XG0+1);
      if(d==='E') return (gridZ(z)&&x<XG1-1)||CAR_H.includes(z)||z===ZHW;
      if(d==='N') return z===ZHW?CAR_V.includes(x):true;
      return z===ZHW?true:(z<ZG1-1||CAR_V.includes(x)); };
    const ash=new THREE.Shape(); ash.moveTo(-1.1,-0.13); ash.lineTo(0.35,-0.13); ash.lineTo(0.35,-0.42); ash.lineTo(1.1,0); ash.lineTo(0.35,0.42); ash.lineTo(0.35,0.13); ash.lineTo(-1.1,0.13); ash.closePath();
    const arrow=new THREE.ShapeGeometry(ash); arrow.rotateX(-Math.PI/2);
    const MK=new Parts(), arrow3=gTurnArrow();
    for(const sd of Store.all('signals')){ const off=sd.z===ZHW?8.2:ROAD/2+3.25;
      const A={W:{dx:-1,dz:0,lz:-2.2,ry:0},E:{dx:1,dz:0,lz:2.2,ry:Math.PI},N:{dx:0,dz:-1,lx:2.2,ry:-Math.PI/2},S:{dx:0,dz:1,lx:-2.2,ry:Math.PI/2}};
      for(const d of ['W','E','N','S']){ if(!has(sd.x,sd.z,d)) continue; const a=A[d];
        /* v38: di persimpangan tempat mobil boleh belok, panah lajur menunjukkan lurus + belok kiri + belok kanan */
        const turn=CAR_V.includes(sd.x)&&(CAR_H.includes(sd.z)||sd.z===ZHW);   /* v57: juga persimpangan Jl. Lingkar Utara × x ±250 (belok sejak v56) */
        if(a.dx){ const x=sd.x+a.dx*off, z=sd.z+a.lz; MK.box(0.4,0.012,4.0,0,0xFFFFFF,x,0.047,z); for(const k of [5,14]) MK.add(turn?arrow3:arrow,0xFFFFFF,x+a.dx*k,0.052,z,a.ry);
 }
        else { const z=sd.z+a.dz*off, x=sd.x+a.lx; MK.box(4.0,0.012,0.4,0,0xFFFFFF,x,0.047,z); for(const k of [5,14]) MK.add(turn?arrow3:arrow,0xFFFFFF,x,0.052,z+a.dz*k,a.ry);
 } } }
    { const mm=noTheme(MK.build(.9,false)); g.add(mm); View.clutter.push(mm); }
    /* atlas rambu */
    const NAMES_H=ROAD_NAMES_H;
    const NAMES_V=ROAD_NAMES_V;
    const names=[...Object.values(NAMES_H),...Object.values(NAMES_V),'Jl. Lingkar Utara'];
    const AW=1024, AH=1024, cells={};
    const atlas=canvasTex(AW,AH,(x)=>{ x.fillStyle='#1E6E43'; x.fillRect(0,0,AW,AH);
      names.forEach((n,i)=>{ const cx=(i%3)*340, cy=Math.floor(i/3)*64; x.fillStyle='#17804A'; x.fillRect(cx+2,cy+2,336,60); x.strokeStyle='#fff'; x.lineWidth=3; x.strokeRect(cx+6,cy+6,328,52);
        x.fillStyle='#fff'; x.font='700 28px "Plus Jakarta Sans", system-ui, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(n,cx+170,cy+33); cells[n]=[cx+2,cy+2,336,60]; });
      const icon=(key,cx,cy,draw)=>{ cells[key]=[cx,cy,124,124]; x.save(); x.translate(cx,cy); draw(); x.restore(); };
      const truck=(col,s=1)=>{ x.fillStyle=col; x.fillRect(30*s,52*s,46*s,26*s); x.fillRect(76*s,60*s,18*s,18*s); x.beginPath(); x.arc(42*s,82*s,6*s,0,7); x.arc(84*s,82*s,6*s,0,7); x.fill(); };
      const by=448;
      icon('speed40',0,by,()=>{ x.fillStyle='#fff'; x.beginPath(); x.arc(62,62,60,0,7); x.fill(); x.lineWidth=14; x.strokeStyle='#D7262E'; x.beginPath(); x.arc(62,62,52,0,7); x.stroke(); x.fillStyle='#111'; x.font='800 50px system-ui, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('40',62,66); });
      icon('speed30',128,by,()=>{ x.fillStyle='#fff'; x.beginPath(); x.arc(62,62,60,0,7); x.fill(); x.lineWidth=14; x.strokeStyle='#D7262E'; x.beginPath(); x.arc(62,62,52,0,7); x.stroke(); x.fillStyle='#111'; x.font='800 50px system-ui, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('30',62,66); });
      icon('truckok',256,by,()=>{ x.fillStyle='#1F4FD8'; x.fillRect(2,2,120,120); x.strokeStyle='#fff'; x.lineWidth=5; x.strokeRect(8,8,108,108); truck('#fff'); x.fillStyle='#fff'; x.font='700 15px system-ui'; x.textAlign='center'; x.fillText(T('JALUR TRUK'),62,34); });
      icon('notruck',384,by,()=>{ x.fillStyle='#fff'; x.beginPath(); x.arc(62,62,60,0,7); x.fill(); truck('#111'); x.lineWidth=12; x.strokeStyle='#D7262E'; x.beginPath(); x.arc(62,62,52,0,7); x.stroke(); x.beginPath(); x.moveTo(25,25); x.lineTo(99,99); x.stroke(); });
      icon('ped',512,by,()=>{ x.fillStyle='#1F4FD8'; x.fillRect(2,2,120,120); x.fillStyle='#fff'; x.beginPath(); x.moveTo(62,12); x.lineTo(112,104); x.lineTo(12,104); x.closePath(); x.fill(); x.fillStyle='#111'; x.beginPath(); x.arc(62,46,7,0,7); x.fill(); x.fillRect(58,54,8,24); x.fillRect(50,76,6,20); x.fillRect(68,76,6,20); for(let i=0;i<4;i++) x.fillRect(20+i*22,98,14,4); });
      icon('toll',640,by,()=>{ x.fillStyle='#17804A'; x.fillRect(2,2,120,120); x.fillStyle='#fff'; x.font='800 30px system-ui'; x.textAlign='center'; x.fillText(T('TOL'),62,48); x.font='700 16px system-ui'; x.fillText('Jagorawi',62,74); x.font='800 26px system-ui'; x.fillText('→',62,104); });
      cells.back=[900,900,40,40]; x.fillStyle='#8A93A8'; x.fillRect(900,900,40,40); });
    atlas.anisotropy=4;
    const uvGeo=(key,w,h)=>{ const g=new THREE.PlaneGeometry(w,h), r=cells[key], uv=g.attributes.uv; const u0=r[0]/AW,u1=(r[0]+r[2])/AW,v1=1-r[1]/AH,v0=1-(r[1]+r[3])/AH;
      for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)?u1:u0,uv.getY(i)?v1:v0); return g; };
    const SG=new Parts(), POLE=0x8A93A8;
    const board=(key,w,h,x,y,z,ry)=>{ SG.add(uvGeo(key,w,h),0xFFFFFF,x+Math.sin(ry)*0.03,y,z+Math.cos(ry)*0.03,ry); SG.add(uvGeo('back',w,h),0xFFFFFF,x-Math.sin(ry)*0.01,y,z-Math.cos(ry)*0.01,ry+Math.PI); };
    const post=(x,z,h=2.9)=>city.add(gCyl(0.05,h,6),POLE,x,h/2,z);
    for(const sd of Store.all('signals')){ if(sd.z===ZHW) continue; const nh=NAMES_H[String(sd.z)], nv=NAMES_V[String(sd.x)]; if(!nh||!nv) continue;
      const px=sd.x+ROAD/2+2.35, pz=sd.z-ROAD/2-2.35; post(px,pz,3.6);
      board(nh,2.6,0.46,px+1.1,3.35,pz,0); board(nv,2.6,0.46,px,2.85,pz-1.1,-Math.PI/2); }
    for(const x of RX){ const px=x-ROAD/2-2.3, pz=ZHW+ROAD/2+2.3; post(px,pz,3.4); board('Jl. Lingkar Utara',2.6,0.46,px-1.1,3.2,pz,0); board('truckok',0.8,0.8,px,2.2,pz+0.02,Math.PI);
      post(px,pz+12); board('truckok',0.8,0.8,px,2.4,pz+12,0); }
    for(let gx=GRID.x0;gx<=GRID.x1;gx++) for(let gz=GRID.z0;gz<=GRID.z1;gz++){ const cx=gx*PX, cz=gz*PZ, bw=PX-ROAD, bd=PZ-ROAD;
      const sx=cx-bw/2+9, sz=cz+bd/2-0.7, car=CAR_H.includes(cz+PZ/2); post(sx,sz); board(car?'speed40':'speed30',0.75,0.75,sx,2.55,sz,0);
      const vx=cx-bw/2+0.7, vz=cz-bd/2+10; post(vx,vz); board(CAR_V.includes(cx-PX/2)?'speed40':'speed30',0.75,0.75,vx,2.55,vz,-Math.PI/2);
      if(CAR_H.includes(cz+PZ/2)&&RX.includes(cx+PX/2)){ const nx=cx+bw/2-3, nz=cz+bd/2-0.7; post(nx,nz); board('notruck',0.75,0.75,nx,2.55,nz,0); } }
    for(const x of [-60,90,240]){ post(x,ZHW+ROAD/2+1.2,3.0); board('toll',0.95,0.95,x,2.6,ZHW+ROAD/2+1.2,0); }
    const sm=SG.build(.55,false,atlas); sm.material.side=THREE.FrontSide; g.add(sm); View.clutter.push(sm);
  }
  g.add(noTheme(L.build(.9,false))); g.add(plates.build(.9,false,paveTex)); g.add(noTheme(KB79.build(.85,false))); const c0=g.children.length; g.add(city.build(.75)); { const bm=bldg.build(.6,true,LOOK.real?WIN4().map:windowTex); bm.material.emissive=C(LOOK.real?0xFFFFFF:0xFFD49A); bm.material.emissiveMap=LOOK.real?WIN4().glow:windowTex; bm.material.emissiveIntensity=0; View.nightMats.push({m:bm.material,max:LOOK.real?0.8:0.95}); g.add(bm); }
  { const gl=glass.build(.25,true,LOOK.real?PANE4().map:glassTex); if(LOOK.real){ gl.material.emissive=C(0xFFFFFF); gl.material.emissiveMap=PANE4().glow; gl.material.emissiveIntensity=0; View.nightMats.push({m:gl.material,max:0.75}); } g.add(gl); } g.add(trees.build(.8)); if(!WT.empty){ const wm=WT.build(.12,false); wm.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:.1}); g.add(wm); } BB.build(g); View.clutter.push(...g.children.slice(c0));
  return g;
}

/* ---------- v44: pinggiran kota (hanya gaya realistis) ----------
   Petak 48 × 40 m di luar kota diisi sawah (petak padi dengan pematang, sebagian tergenang air), kampung (rumah genteng),
   atau kebun/hutan kecil. Jalan, rel layang, Jalan Lingkar, dan gerbang tol dihindari. Rumah & pohon = InstancedMesh
   (beberapa draw call saja), sawah = satu mesh gabungan. Rumah, pohon, dan lampu jendela ikut Tampilan Bersih (View.clutter) */
const RICE_TEX=(()=>{ const t=canvasTex(64,64,(x,w,h)=>{ x.fillStyle='#FFFFFF'; x.fillRect(0,0,w,h); for(let i=0;i<w;i+=8){ x.fillStyle='rgba(40,60,10,.16)'; x.fillRect(i,0,3,h); x.fillStyle='rgba(255,255,220,.10)'; x.fillRect(i+4,0,2,h); } }); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; })();
function outskirtsBlocked(x,z,m=0){
  if(x>-266-m&&x<266+m&&z>-126-m&&z<202+m) return true;                        /* kota */
  if(Math.abs(z-ZHW)<15+m) return true;   /* v65.2: jalan lingkar & tol sampai tepi dunia */                                 /* Jalan Lingkar Utara & tol */
  if(x>296-m&&x<370+m&&Math.abs(z-ZHW)<30+m) return true;                       /* gerbang tol */
  if(x>636-m&&x<KAWASAN.x1+8+m&&z>-156-m&&z<-92+m) return true;               /* v51/v68: Kawasan Industri Citeureup */
  if(x>RAMP.xD-16-m&&x<RAMP.xM+20+m&&z<ZHW-6&&z>RAMP.zA-RAMP.R-6-m) return true;   /* v57: simpang susun Citeureup */
  if(Math.abs(x-RAMP.x)<10+m&&z<ZHW) return true;                                /* v57: jalan lokal Citeureup */
  if(x>RAMPW.xM1-14-m&&x<RAMPW.xD+16+m&&z>ZHW&&z<RAMPW.zI+6+m) return true;          /* v65: ramp arah Bogor (selatan) */
  if((Math.abs(x-RAMPW.xN2)<10+m||Math.abs(x-RAMPW.xN3)<10+m)&&z<ZHW) return true;   /* v65: jalan lokal & jembatan layang arah Bogor */
  if(x>RAMPW.xN2-8-m&&x<RAMPW.xN3+8+m&&z<ZHW&&z>ZHW-40-m) return true;
  if(x>LINK.x-6-m&&x<650+m&&Math.abs(z-LINK.z)<6+m) return true;               /* v55: jalan penghubung pabrik */
  if(Math.abs(x-LINK.x)<6+m&&z>ZHW&&z<LINK.z+6+m) return true;
  if(x>-266&&x<266&&z>ZHW&&z<-120) return Math.abs(((x+50)%100+100)%100-50)>38-m?true:false; /* penghubung ke Jalan Lingkar */
  for(const zr of CAR_H) if(Math.abs(z-zr)<11+m) return true;
  for(const xr of CAR_V) if(Math.abs(x-xr)<11+m) return true;
  if(Math.abs(z-RAIL.z)<12+m) return true;                                      /* rel KRL layang */
  return false; }
/* v72: InstancedMesh statis yang hanya mengirim isi petak yang terlihat kamera. Instance diurutkan per petak TILE m; saat daftar petak
   terlihat berubah, matriks & warna petak itu disalin rapat ke depan buffer lalu `count` disesuaikan. Jumlah draw call tetap. */
const TILE=60, TILED=[], TILE_BOX=new Map();
function tiledMesh(geo,mat,items){ /* items: [Matrix4, warna, x, z] */ const m=new THREE.InstancedMesh(geo,mat,items.length), by=new Map(); m.frustumCulled=false;
  items.forEach(it=>{ const i=Math.floor(it[2]/TILE), j=Math.floor(it[3]/TILE), k=i+','+j; if(!by.has(k)) by.set(k,[]); by.get(k).push(it);
    if(!TILE_BOX.has(k)) TILE_BOX.set(k,new THREE.Box3(new THREE.Vector3(i*TILE,0,j*TILE),new THREE.Vector3((i+1)*TILE,15,(j+1)*TILE)).expandByScalar(LOWP?7:32)); });   /* pinggiran: tajuk melebar + bayangan yang jatuh ke dalam layar */
  const M=new Float32Array(items.length*16), Cc=new Float32Array(items.length*3), rg=[]; let n=0;
  for(const [k,l] of by){ rg.push([k,n,l.length]); for(const it of l){ it[0].toArray(M,n*16); _cA.set(it[1]).convertSRGBToLinear().toArray(Cc,n*3); n++; } }
  m.instanceMatrix.array.set(M); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(Cc),3); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage); TILED.push({m,M,C:Cc,rg}); return m; }
let tileKey=null;
function tileCull(fr){ let key=''; const vis=new Set(); for(const [k,b] of TILE_BOX) if(fr.intersectsBox(b)){ vis.add(k); key+=k+';'; } if(key===tileKey) return; tileKey=key;
  for(const T of TILED){ let n=0; const A=T.m.instanceMatrix, B=T.m.instanceColor; for(const [k,o,c] of T.rg) if(vis.has(k)){ if(!(T.full&&n===o)){ A.array.set(T.M.subarray(o*16,(o+c)*16),n*16); B.array.set(T.C.subarray(o*3,(o+c)*3),n*3); } n+=c; }
    T.m.count=n; T.full=n===T.M.length/16; if(n){ A.clearUpdateRanges(); A.addUpdateRange(0,n*16); B.clearUpdateRanges(); B.addUpdateRange(0,n*3); A.needsUpdate=true; B.needsUpdate=true; } } }
/* ---------- v81: desa & sawah hidup (hanya gaya realistis) ----------
   Bagian diam: petak padi bertinggi, bibit di petak berair, pematang, saluran air, saung, orang-orangan sawah, tumpukan jerami;
   jalan kampung, pagar hidup, tiang listrik, pos ronda, mushola, kolam ikan, kebun sayur, kandang, jemuran gabah.
   Semua ragam dari hsh (bukan R()), jadi letak rumah & petak lama tidak bergeser. Tempat kegiatan dicatat di DESA.sc,
   digambar bergerak oleh syncDesa (d_part2). Rumput padi 'bulu' (PADI_A) & bibit = lembar alphaTest, satu lapis saja. */
const DESA={sc:[],saung:[],ronda:[],lanes:[],blk:new Map(),shot:{}};
/* rumpun padi dilihat dari atas: helai tipis meruncing dari tengah rumpun; di tepi kanvas digambar ulang supaya sambungannya mulus */
const rumpun=(x,w,n,r,hel,tb,col)=>{ const s=w/n; for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const cx=(i+0.5+(hsh(i,j,1)-0.5)*0.55)*s, cy=(j+0.5+(hsh(i,j,2)-0.5)*0.55)*s; for(let k=0;k<hel;k++){ const a=k/hel*6.283+hsh(i,j,k)*1.1, L=s*r*(0.45+hsh(j+k,i,k)*0.75), c=Math.cos(a), d=Math.sin(a), b=s*tb; x.fillStyle=col[Math.floor(hsh(i+k,j,7)*col.length)];
    for(const ox of [0,-w,w]) for(const oy of [0,-w,w]){ const X=cx+ox, Y=cy+oy; if(X<-L||Y<-L||X>w+L||Y>w+L) continue; x.beginPath(); x.moveTo(X-d*b*0.5,Y+c*b*0.5); x.quadraticCurveTo(X+c*L*0.5-d*b,Y+d*L*0.5+c*b,X+c*L,Y+d*L); x.quadraticCurveTo(X+c*L*0.5+d*b*0.4,Y+d*L*0.5-c*b*0.4,X+d*b*0.5,Y-c*b*0.5); x.fill(); } } } };
const ulang=t=>{ t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; };
const PADI_TEX=()=>memo('padiT',()=>ulang(canvasTex(512,512,(x,w,h)=>{ x.fillStyle='#7F8C62'; x.fillRect(0,0,w,h); rumpun(x,w,13,0.95,13,0.09,['#FFFFFF','#E4ECC2','#C3D097','#A9B87C']); })));
const PADI_A=()=>memo('padiA',()=>ulang(canvasTex(512,512,(x,w,h)=>{ x.clearRect(0,0,w,h); rumpun(x,w,13,0.72,10,0.1,['#FFFFFF','#EEF3CF','#D3DFA8']); })));
const BIBIT_A=()=>memo('bibitA',()=>ulang(canvasTex(256,256,(x,w,h)=>{ x.clearRect(0,0,w,h); rumpun(x,w,9,0.42,7,0.11,['#FFFFFF','#DDE8B0','#BFD48A']); })));
const alphaMat=(map)=>new THREE.MeshStandardMaterial({vertexColors:true,map,alphaTest:0.35,side:THREE.DoubleSide,roughness:.95});
function dBlk(x,z,hw,hd){ const o=[x,z,hw,hd]; for(let i=Math.floor((x-hw-5)/16);i<=Math.floor((x+hw+5)/16);i++) for(let j=Math.floor((z-hd-5)/16);j<=Math.floor((z+hd+5)/16);j++){ const k=i+','+j; if(!DESA.blk.has(k)) DESA.blk.set(k,[]); DESA.blk.get(k).push(o); } return o; }
const dHit=(x,z,hw,hd=hw)=>{ for(const o of DESA.blk.get(Math.floor(x/16)+','+Math.floor(z/16))||[]) if(Math.abs(x-o[0])<hw+o[2]&&Math.abs(z-o[1])<hd+o[3]) return true; return false; };
/* rumah panggung kecil terbuka: saung sawah (atap rumbia) atau pos ronda (atap genteng) */
function saung81(P,x,z,ry,ronda){ const c=Math.cos(ry), s=Math.sin(ry), at=(a,b)=>[x+a*c+b*s,z-a*s+b*c], bx=(w,h,d,col,a,y,b,rx=0)=>{ const [px,pz]=at(a,b); P.addR(gR(w,h,d,0),col,px,y,pz,ry,rx); };
  const K=ronda?0x8C6A44:0x9A7B4C, f=0.62; for(const a of [-1.2,1.2]) for(const b of [-0.95,0.95]) bx(0.1,2.35,0.1,K,a,1.17,b);
  bx(2.6,0.09,2.1,ronda?0xA98454:0xB99A62,0,f-0.045,0); for(const b of [-1.04,1.04]) bx(2.6,0.1,0.06,K,0,f-0.1,b); bx(2.5,0.55,0.05,ronda?0xE8E1D2:0xA98A55,0,f+0.28,-0.97);
  const R=ronda?0xA4502E:0xA08A58; for(const e of [-1,1]) bx(3.3,ronda?0.09:0.16,1.62,R,0,2.62,e*0.68,e*0.56); bx(3.36,0.12,0.24,ronda?0x8E3F27:0x8A754A,0,3.03,0);
  if(ronda){ bx(0.14,0.62,0.14,0x6B4A2C,1.42,1.6,1.0); bx(1.5,0.34,0.05,0x1E5FA8,0,2.2,1.1); }
  dBlk(x,z,2.1,2.1); (ronda?DESA.ronda:DESA.saung).push({x,z,ry,f}); return at; }
function sawah81(g,PL,TT,RT){ /* PL: petak [x,z,w,d,jenis,warna,putar], TT: ubin sawah [tx,tz,nx,nz,TW,TD] */
  const D=new Parts(), A=new Parts(), B=new Parts(), G=new Parts(), V=new Parts(), W=new Parts(), pal=[0x7DA43C,0x8FB047,0x6E9A35,0x9CB54E,0xA8B45A], tg=[0.3,0.34,0.24,0.4,0.44];
  const set=new Set(TT.map(t=>t[0]+','+t[1]));
  /* rumah tani di tengah sawah: petaknya jadi halaman rumput, bukan rumah terendam padi */
  for(const p of PL) if(RT.some(h=>Math.abs(h[0]-p[0])<h[2]/2+0.8+p[2]/2&&Math.abs(h[1]+0.5-p[1])<h[3]/2+1.2+p[3]/2)){ p[4]='halaman'; G.box(p[2]+0.1,0.14,p[3]+0.1,0,0x93AC5F,p[0],0.075,p[1]); }
  for(const p of PL){ if(p[4]==='halaman') continue; const [x,z,w,d,t,c,rot]=p, u=hsh(x,z,41), uv=[rot?d/4:w/4,rot?w/4:d/4];
    if(t==='padi'){ const i=Math.max(0,pal.indexOf(c)), emas=u<0.16; p.emas=emas; const h=emas?0.46:tg[i], col=emas?0xC9A852:c; p.h=h; D.add(gR(w,h,d,0),col,x,0.05+h/2,z,0,1,1,1,0,0,uv[0],uv[1]);
      if(HI) sheet(A,w+0.12,d+0.12,emas?0xDDBF6C:c,x,0.05+h+0.1,z,0,-Math.PI/2,w/4,d/4); }
    else if(t==='air'){ p.bibit=u<0.62; if(p.bibit&&!LIGHT.on) sheet(B,w-0.4,d-0.4,0x9CC24A,x,0.2,z,0,-Math.PI/2,w/4,d/4); }
    else { const n=u<0.6&&hsh(z,x,43)>=0.42?2+Math.floor(hsh(x,z,42)*3):0; p.jer=n; for(let i=0;i<n;i++){ const a=x+w*(0.02+0.4*hsh(x,z,50+i)), b=z+d*(-0.16+0.58*hsh(z,x,50+i)), s=0.8+hsh(a,b,3)*0.5; V.add(gCone(0.95,1.25,9),0xD8BC6C,a,0.1+0.62*s,b,hsh(a,b,1)*3,s,s,s); V.add(gCylT(0.1,0.16,0.34,6),0xB89A52,a,0.1+1.28*s,b); } } }
  /* pematang: jalur tanah berumput di antara petak; saluran air berbibir semen di tiap tiga ubin */
  for(const [tx,tz,nx,nz,TW,TD] of TT){ const pw=(TW-1.2)/nx, pd=(TD-1.2)/nz, col=(a,b)=>hsh(a,b,44)<0.62?0x84974B:0x927A52;
    for(let i=1;i<nx;i++){ const x=tx+0.6+pw*i; G.box(0.62,0.2,TD-1.2,0,col(x,tz),x,0.12,tz+TD/2); } for(let j=1;j<nz;j++){ const z=tz+0.6+pd*j; G.box(TW-1.2,0.22,0.62,0,col(tx,z),tx+TW/2,0.12,z); }
    const kn=((Math.round(tx/TW)%3)+3)%3===0&&set.has((tx-TW)+','+tz); if(kn){ for(const e of [-0.68,0.68]) G.box(0.16,0.3,TD,0,0xB9B4A8,tx+e,0.17,tz+TD/2); W.box(1.2,0.06,TD,0,0x6A8C86,tx,0.13,tz+TD/2); dBlk(tx,tz+TD/2,0.9,TD/2); if(hsh(tx,tz,45)<0.7) G.box(2.2,0.12,1.1,0,0xA88455,tx,0.36,tz+0.7); }
    else G.box(1.5,0.2,TD-0.4,0,col(tx,tz+3),tx,0.12,tz+TD/2); G.box(TW-(kn?1.6:0.4),0.2,1.5,0,col(tx+5,tz),tx+TW/2+(kn?0.6:0),0.119,tz); }
  /* saung, orang-orangan sawah, tali berbendera pengusir burung */
  for(const [tx,tz,nx,nz,TW,TD] of TT){ const u=hsh(tx,tz,46), pw=(TW-1.2)/nx, pd=(TD-1.2)/nz, own=PL.filter(p=>p[0]>tx&&p[0]<tx+TW&&p[1]>tz&&p[1]<tz+TD);
    if(u<0.34){ const x=tx+0.6+pw+1.9, z=tz+0.6+pd+(u<0.17?1.8:-1.8), ry=u<0.17?0:Math.PI; G.box(3.6,0.24,3.2,0,0x8C7550,x,0.14,z); if(!dHit(x,z,2)) saung81(V,x,z,ry,false); }
    for(const p of own){ const v=hsh(p[0],p[1],47); if(p[4]==='padi'&&(p.emas||p.h>0.38)&&v<0.55){ const x=p[0]+(v-0.27)*p[2]*0.9, z=p[1]+(hsh(p[1],p[0],48)-0.5)*p[3]*0.5, c=[0xC0392B,0x2B6CB0,0xE0A526,0x5B7F3A][Math.floor(v*7)%4], ry=v*9; V.box(0.07,2.0,0.07,0,0x8C6A44,x,1.0,z,ry); V.box(1.5,0.07,0.07,0,0x8C6A44,x,1.5,z,ry); V.box(0.52,0.62,0.2,0.04,c,x,1.3,z,ry); for(const e of [-0.48,0.48]) V.box(0.46,0.2,0.16,0.03,c,x+Math.cos(ry)*e,1.5,z-Math.sin(ry)*e,ry); V.add(gSph(0.16,8),0xE3C48A,x,1.8,z); V.add(gCone(0.36,0.2,12),0xCDAA62,x,1.98,z); }
      if(HI&&p[4]==='padi'&&p.emas){ const z0=p[1]-p[3]/2, z1=p[1]+p[3]/2, x0=p[0]-p[2]/2; for(let k=0;k<3;k++){ const x=x0+p[2]*(k+0.5)/3; for(const z of [z0,z1]) V.box(0.05,1.5,0.05,0,0x9A7B4C,x,0.75,z); V.box(0.015,0.015,p[3],0,0xDADADA,x,1.42,p[1]); for(let q=1;q<8;q++) V.box(0.02,0.24,0.2,0,[0xE5484D,0xF4F5F7,0x2E9FD8][(q+k)%3],x,1.3,z0+p[3]*q/8); } } } }
  const put=(P,r,map,cast)=>{ if(P.empty) return null; const m=P.build(r,cast,map); m.receiveShadow=true; g.add(m); return m; };
  put(D,.95,PADI_TEX(),false); put(G,.95,null,false); { const m=put(W,.1,null,false); if(m&&HI){ m.material=gloss(m.material.clone(),0.1,0.7); } }
  for(const [P,t] of [[A,PADI_A],[B,BIBIT_A]]) if(!P.empty){ const m=P.build(.95,false,t()); m.material=alphaMat(t()); m.receiveShadow=!LOWP; g.add(m); }
  { const m=put(V,.9,null,!LOWP); if(m) View.clutter.push(m); }
  /* kegiatan: tanam, membajak, bebek, kuntul di petak berair; panen & layang-layang di petak kering; panen di padi menguning */
  let nb=0; for(const p of PL){ const [x,z,w,d,t]=p, u=hsh(z,x,43), S=(k,o={})=>DESA.sc.push({k,x,z,w,d,r:Math.hypot(w,d)/2+3,u:hsh(x,z,49),...o});
    if(t==='air'){ if(p.bibit){ if(u<0.6) S('tanam'); else if(u<0.85) S('kuntul'); } else if(u<0.45) S('bajak'); else if(u<0.75) S('bebek'); else S('kuntul'); }
    else if(t==='bera'){ if(u<0.42) S('layang',{r:24}); else if(p.jer) S('jerami'); } else if(p.emas&&u<0.75) S('panen'); }
  return nb; }
/* K: ubin kampung [tx,tz,TW,TD], H: rumah [x,z,w,d,ry,dua lantai] */
function kampung81(g,K,H){ const L=new Parts(), V=new Parts(), HG=new Parts(), W=new Parts(), set=new Set(K.map(k=>k[0]+','+k[1]));
  const rot=h=>Math.abs(Math.sin(h[4]))>0.7;
  for(const h of H){ const [x,z,w,d]=h, r=rot(h); h.r=r; if(r) dBlk(x+d*0.1,z,d*0.6+0.3,w/2+0.35); else dBlk(x,z+d*0.1,w/2+0.35,d*0.6+0.3); }
  for(const [tx,tz,TW,TD] of K){ const own=H.filter(h=>h[0]>tx&&h[0]<tx+TW&&h[1]>tz&&h[1]<tz+TD), Z=[tz+12.5,tz+27.5], cx=tx+24;
    /* jalan kampung: beton rabat, dua jalur mendatar + satu gang tegak (putus bila kena rumah) */
    const run=(a,b,f)=>{ let s=null; for(let q=a;q<=b+0.01;q+=1){ const ok=q<b&&!f(q+0.5); if(ok&&s==null) s=q; if(!ok&&s!=null){ if(q-s>2.5) yield_(s,q); s=null; } } }; let yield_;
    for(const z of Z){ yield_=(a,b)=>{ L.box(b-a,0.08,2.3,0,0xBDB7AA,(a+b)/2,0.045,z); DESA.lanes.push([a,b,z]); }; run(tx,tx+TW,q=>dHit(q,z,0.5,1.05)); }
    yield_=(a,b)=>L.box(1.7,0.075,b-a,0,0xB3AC9D,cx,0.044,(a+b)/2); run(tz,tz+TD,q=>dHit(cx,q,0.8,0.5));
    for(const h of own){ const [x,z,w,d]=h, u=hsh(x,z,61); if(h.r) continue; const zl=Z.find(v=>v>z), f=z+d*0.68; if(!zl||zl-f<1.4) continue; L.box(1.3,0.07,zl-1.1-f,0,0xC9C0AE,x+w*0.05,0.04,(f+zl-1.1)/2);
      if(u<0.62&&!LIGHT.on) for(const e of [-1,1]){ const a=x+w*0.05+e*1.0, b=x+e*(w/2+0.4), m=(a+b)/2, l=Math.abs(b-a), zz=zl-1.55; if(l<0.8) continue; if(u<0.4||!HI) HG.box(l,0.72,0.5,HI?0.12:0,[0x5E8A3A,0x6B9440,0x4F7D38][Math.floor(u*20)%3],m,0.4,zz); else { for(const y of [0.35,0.75]) HG.box(l,0.06,0.05,0,0xC2A262,m,y,zz); for(let k=0;k<=Math.floor(l/0.5);k++) HG.box(0.06,0.95,0.06,0,0xB08F52,Math.min(a,b)+k*0.5,0.5,zz); } }
      if(u>0.55&&u<0.86) PARKED.push([u<0.82?'motor':'mpv',x+w/2+(u<0.82?1.0:1.8),z+d*0.2,u<0.82?0.3:0,CAR_PAINT[Math.floor(u*97)%CAR_PAINT.length]]); }
    /* tiang listrik + kabel di jalur selatan, lampu kampung */
    { const z=Z[1]+1.55; for(const x of [tx+11.4,tx+36.4]){ if(dHit(x,z,0.2)) continue; V.add(gCyl(0.08,6.4,6),0x9A968C,x,3.2,z); V.box(1.1,0.08,0.08,0,0x6B6860,x,6.1,z,Math.PI/2); V.box(0.5,0.1,0.22,0,0xE9E4D0,x,4.4,z-0.3,Math.PI/2); View.lampPts.push([x,4.3,z-0.6]); dBlk(x,z,0.3,0.3); } if(HI) for(const e of [-0.45,0.45]) V.box(set.has((tx+TW)+','+tz)?TW:25,0.025,0.025,0,0x2A2D34,set.has((tx+TW)+','+tz)?tx+11.4+TW/2:tx+23.9,6.16,z+e); }
    /* lahan kosong di antara rumah */
    const kos=[]; for(let i=0;i<4;i++) for(let j=0;j<3;j++){ const x=tx+5+i*(TW-10)/3, z=tz+5+j*(TD-10)/2; if(!own.some(h=>Math.hypot(h[0]-x,h[1]-z)<4)&&!dHit(x,z,3.4)) kos.push([x,z,j]); }
    kos.forEach(([x,z,j],n)=>{ const u=hsh(x,z,63), k=n===0&&hsh(tx,tz,64)<0.45?'mushola':u<0.24?'kolam':u<0.5?'sayur':u<0.74?'kandang':'gabah', S=(k,o={})=>DESA.sc.push({k,x,z,w:7,d:7,r:7,u:hsh(z,x,65),...o});
      if(k==='mushola'){ V.box(6,0.3,6.6,0,0xD8D2C4,x,0.15,z+0.2); V.box(5.2,2.9,4.6,0.04,0xF3EFE4,x,1.75,z-0.6); V.box(5.6,0.16,6.2,0.03,0x2F7D5B,x,3.25,z+0.1); V.addR(memo('lms',()=>{ const q=new THREE.ConeGeometry(1,1,4,1); q.rotateY(Math.PI/4); return q.toNonIndexed(); }),0x3B8F69,x,4.0,z-0.4,0,0,3.7,1.4,3.5); V.add(gCyl(0.55,0.4,14),0xF3EFE4,x,4.65,z-0.4); V.add(gHemi(0.72,14),0x2F9E6E,x,4.82,z-0.4); V.add(gCone(0.07,0.6,6),0xE0B94A,x,5.75,z-0.4);
        for(const e of [-2.4,-0.8,0.8,2.4]) V.box(0.18,2.9,0.18,0,0xF3EFE4,x+e,1.7,z+2.9); V.box(1.2,2.1,0.06,0,0x6B4527,x,1.35,z+1.72); for(const e of [-1.7,1.7]) V.box(0.8,1.1,0.06,0,0x8FC7B0,x+e,1.8,z+1.72); for(const e of [-1.3,0,1.3]) V.box(0.06,1.1,0.8,0,0x8FC7B0,x+2.62,1.8,z-0.6+e); dBlk(x,z,3.3,3.6); S('ngobrol',{px:x+1.6,pz:z+4.1,py:0.02}); DESA.shot.mushola=[x,z]; }
      else if(k==='kolam'){ W.box(6,0.06,4.6,0,0x5F8076,x,0.1,z); for(const e of [-1,1]){ L.box(6.8,0.26,0.4,0,0xA59D8C,x,0.13,z+e*2.5); L.box(0.4,0.26,5.4,0,0xA59D8C,x+e*3.2,0.13,z); } V.box(1.1,0.08,1.8,0,0xA88455,x-1.6,0.42,z+1.7); V.box(1.0,1.2,0.9,0.02,0xB99A62,x+2.2,0.9,z-2.1); dBlk(x,z,3.5,2.9); S('mancing',{px:x-1.6,pz:z+2.35}); }
      else if(k==='sayur'){ for(let i=0;i<4;i++){ const c=[0x6FA23C,0x4E8A3A,0x93B548,0x5C9A4A][(i+Math.floor(u*9))%4], zz=z-2.7+i*1.8; L.box(6.4,0.2,1.1,0,0x7A5C3C,x,0.1,zz); for(let q=0;q<(LOWP?6:10);q++) HG.add(gIco(0),c,x-2.9+q*(LOWP?1.15:0.64),0.34,zz+(hsh(q,i,2)-0.5)*0.2,q,0.26,0.24,0.3); } dBlk(x,z,3.4,3.3); S('kebun'); }
      else if(k==='kandang'){ for(const e of [-1,1]){ for(const y of [0.45,0.85]){ HG.box(6,0.07,0.06,0,0xB08F52,x,y,z+e*2.6); HG.box(0.06,0.07,5.2,0,0xB08F52,x+e*3,y,z); } for(let q=-3;q<=3;q+=1.5){ HG.box(0.1,1.1,0.1,0,0x9A7B4C,x+q,0.55,z+e*2.6); if(Math.abs(q)<2.6) HG.box(0.1,1.1,0.1,0,0x9A7B4C,x+e*3,0.55,z+q); } } L.box(6,0.05,5.2,0,0xA5895A,x,0.03,z);
        V.box(3.4,1.5,1.7,0.02,0xA98A55,x-1.1,0.95,z-1.6); V.addR(gR(3.9,0.1,2.4,0),0xA08A58,x-1.1,1.95,z-1.5,0,0.2); V.box(1.6,0.3,0.4,0,0x8C6A44,x+1.6,0.3,z-1.9); V.box(1.5,0.16,0.3,0,0x7DA43C,x+1.6,0.48,z-1.9); dBlk(x,z,3.4,3.0); S('kambing'); }
      else { L.box(6,0.05,5,0,0x2F6FB3,x,0.03,z); L.add(gR(5.3,0.09,4.3,0),0xE0BC5C,x,0.07,z,0,1,1,1); dBlk(x,z,3.2,2.7); for(let q=0;q<3;q++) V.box(0.8,0.36,0.5,0.1,0xE9DFC6,x-2.2+q*0.9,0.2,z-3.1,0.1*q); S('gabah'); } });
    /* pos ronda di tepi jalur utara */
    if(hsh(tx,tz,66)<0.5) for(const e of [2.6,45.4,16,33]){ const x=tx+e, z=Z[0]-2.9; if(dHit(x,z,1.7,1.6)) continue; saung81(V,x,z,0,true); View.lampPts.push([x,2.3,z+1.2]); DESA.sc.push({k:'ronda',x,z,w:3,d:3,r:5,u:hsh(x,z,67),S:DESA.ronda[DESA.ronda.length-1]}); break; }
    /* jemuran baju */
    for(const h of own){ const [x,z,w,d]=h, u=hsh(z,x,68); if(u>0.4||LIGHT.on) continue; const a=x-(h.r?0:w/2+1.3), b=h.r?z-w/2-1.3:z; if(dHit(a,b,h.r?1.3:0.4,h.r?0.4:1.3)) continue; const ry=h.r?0:Math.PI/2; for(const e of [-1.2,1.2]) V.box(0.06,1.7,0.06,0,0x9A7B4C,a+(h.r?e:0),0.85,b+(h.r?0:e)); V.box(2.4,0.02,0.02,0,0xDADADA,a,1.62,b,ry); for(let q=0;q<4;q++) V.box(0.42,0.55+hsh(q,x,1)*0.25,0.03,0,[0xE5484D,0xF4F5F7,0x2E9FD8,0xF2B53A,0x7C3AED,0x34B36A][Math.floor(hsh(q,z,2)*6)],a+(h.r?-0.85+q*0.56:0),1.3,b+(h.r?0:-0.85+q*0.56),ry); dBlk(a,b,h.r?1.3:0.4,h.r?0.4:1.3); }
    for(const z of Z){ const l=DESA.lanes.filter(q=>q[2]===z&&q[0]>=tx-0.1&&q[1]<=tx+TW+0.1).sort((p,q)=>q[1]-q[0]-p[1]+p[0])[0]; if(l&&l[1]-l[0]>12) DESA.sc.push({k:'jalan',x:(l[0]+l[1])/2,z,a:l[0]+1,b:l[1]-1,w:l[1]-l[0],d:3,r:(l[1]-l[0])/2+2,u:hsh(tx,z,69)}); }
    { const h=own.find(h=>!h.r&&hsh(h[0],h[1],70)<0.5); if(h) DESA.sc.push({k:'ayam',x:h[0],z:h[1]+h[3]*0.68+1.6,w:h[2],d:3,r:6,u:hsh(h[0],h[1],71)}); } }
  for(const [P,r,cast,map] of [[L,.92,false,paveTex],[V,.85,!LOWP,null],[HG,.95,!LOWP,null],[W,.1,false,null]]){ if(P.empty) continue; const m=P.build(r,cast,map); m.receiveShadow=true; if(P===W&&HI) m.material=gloss(m.material.clone(),0.1,0.7); g.add(m); View.clutter.push(m); } }
function buildOutskirts(){ if(!LOOK.real) return;
  const PL81=[], TT81=[], K81=[], H81=[];
  const R=rng(9137), TW=48, TD=40, X0=-708, X1=708, Z0=-540, Z1=560, dens=LIGHT.on?0.2:LOWP?0.45:1;
  const F=new Parts(), W=new Parts(), houses=[], trees=[];
  const free=(x,z,w,d,m=1.5)=>!outskirtsBlocked(x,z,m)&&!outskirtsBlocked(x-w/2,z-d/2,m)&&!outskirtsBlocked(x+w/2,z-d/2,m)&&!outskirtsBlocked(x-w/2,z+d/2,m)&&!outskirtsBlocked(x+w/2,z+d/2,m);
  /* v66: kandidat pohon {x,z,s,sp,pri}; disaring setelah semua rumah diketahui (tidak menembus rumah, jalan, atau pohon lain) */
  const tree=(x,z,s,sp='mg',pri=1)=>trees.push([x,z,s*1.35,sp,pri])   /* ×1,35: pohon desa lebih besar dari pohon trotoar kota (mangga ±4,5 m tajuknya) */, pickR=mix=>treePick(mix,R());
  const YARD=[['mg',.34],['ps',.26],['kl',.2],['pd',.12],['bb',.08]], EDGE=[['kl',.55],['bb',.2],['mg',.15],['tb',.1]], WILD=[['mg',.3],['tb',.2],['kt',.15],['bb',.15],['kl',.15],['cm',.05]];
  const RICE=[0x7DA43C,0x8FB047,0x6E9A35,0x9CB54E,0xA8B45A], DRY=[0xB49B66,0xA48D5C], WATER=[0x5F7F78,0x6C8A80];
  for(let tx=X0;tx<X1;tx+=TW) for(let tz=Z0;tz<Z1;tz+=TD){ const cx=tx+TW/2, cz=tz+TD/2;
    if(!free(cx,cz,TW-2,TD-2,0.5)){ /* petak terpotong jalan/kota: cukup beberapa pohon di bagian yang bebas */
      for(let i=0;i<5;i++) if(R()<0.55*dens) tree(tx+R()*TW,tz+R()*TD,0.8+R()*0.45,pickR(WILD));
      continue; }
    const n=hsh(cx*0.013,cz*0.017,3), dCity=Math.max(Math.abs(cx)-266,Math.abs(cz-38)-170,0), kind=n<0.2+Math.max(0,0.25-dCity/600)?'kampung':n<0.34?'kebun':'sawah';
    if(kind==='sawah'){ const nx=2+Math.floor(R()*2), nz=2+Math.floor(R()*2), pw=(TW-1.2)/nx, pd=(TD-1.2)/nz, rot=R()<0.5;
      TT81.push([tx,tz,nx,nz,TW,TD]); F.add(gR(TW,0.06,TD,0),0x8B7552,cx,0.03,cz);                                  /* pematang */
      for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){ const x=tx+0.6+pw*(i+0.5), z=tz+0.6+pd*(j+0.5), r=R(), w=pw-0.7, d=pd-0.7;
        if(r<0.18){ W.add(gR(w,0.04,d,0),WATER[Math.floor(R()*2)],x,0.07,z); PL81.push([x,z,w,d,'air',0,rot]); }
        else { const c=r<0.28?DRY[Math.floor(R()*2)]:RICE[Math.floor(R()*RICE.length)]; PL81.push([x,z,w,d,r<0.28?'bera':'padi',c,rot]); if(r<0.28) F.add(gR(w,0.08,d,0),c,x,0.07,z,0,1,1,1,0,0,rot?d/4:w/4,rot?w/4:d/4,null); } }
      if(R()<0.7){ /* deretan di satu pematang: biasanya kelapa berjarak teratur, kadang rumpun bambu */ const e=R()<0.5, sp=pickR(EDGE), gap=sp==='bb'?9:sp==='kl'?6.5:7.5;
        for(let t=2+R()*3;t<(e?TD:TW)-1;t+=gap*(0.85+R()*0.3)) if(R()<0.85*dens) tree(e?tx+0.6:tx+t,e?tz+t:tz+0.6,0.9+R()*0.3,R()<0.85?sp:pickR(EDGE),1.5); }
      if(R()<0.16) tree(tx+(R()<0.5?2:TW-2),tz+(R()<0.5?2:TD-2),1.15+R()*0.25,R()<0.8?'tb':'mg',1.6);   /* pohon peneduh di sudut petak, tempat petani berteduh */
      if(R()<0.12) houses.push([cx+(R()-0.5)*TW*0.6,tz+2.5,6,5,R()*0.1,0]); }                                    /* gubuk/rumah tani (pohon pekarangannya diisi di bawah) */
    else if(kind==='kampung'){ const rows=3, cols=4; K81.push([tx,tz,TW,TD]);
      for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){ if(R()<0.22) continue; const w=6+R()*4, d=6+R()*3.5, x=tx+5+i*(TW-10)/(cols-1)+(R()-0.5)*2, z=tz+5+j*(TD-10)/(rows-1)+(R()-0.5)*2;
        houses.push([x,z,Math.min(w,8.6),Math.min(d,7.6),(R()<0.5?0:Math.PI/2)+(R()-0.5)*0.08,R()<0.12?1:0]); H81.push(houses[houses.length-1]); }
      for(let i=0;i<5*dens;i++) tree(tx+R()*TW,tz+R()*TD,0.9+R()*0.35,pickR(WILD)); }
    else { /* kebun: satu jenis per petak, ditanam berbaris (mangga, kelapa, pisang, atau campuran pekarangan luas) */
      const sp=treePick([['mg',.35],['kl',.25],['ps',.2],['mix',.2]],R()), gap=sp==='ps'?4:sp==='kl'?7:sp==='mg'?7.5:8, jit=sp==='mix'?2.2:0.5, sk=0.9+R()*0.3;
      for(let gx=tx+3;gx<tx+TW-2;gx+=gap) for(let gz=tz+3;gz<tz+TD-2;gz+=gap) if(R()<0.92*dens) tree(gx+(R()-0.5)*jit,gz+(R()-0.5)*jit,sk*(0.88+R()*0.24),sp==='mix'?pickR(WILD):sp,1.2); } }
  /* pekarangan: tiap rumah 1–3 pohon di belakang/samping (di luar tapak + tajuk), semak di depan */
  for(const [hx,hz,w,d,ry] of houses){ const cs=Math.cos(ry), sn=Math.sin(ry), at=(lx,lz)=>[hx+lx*cs+lz*sn,hz-lx*sn+lz*cs], n=1+Math.floor(R()*3);
    for(let i=0;i<n;i++){ const sp=pickR(YARD), sc=0.95+R()*0.25, r=TREE_R[sp]*sc*1.35*1.05, side=R(); let lx,lz;
      if(side<0.5){ lx=(R()-0.5)*w; lz=-(d/2+r+0.7); } else { lx=(side<0.75?-1:1)*(w/2+r+0.6); lz=(R()-0.5)*d; }
      const [px,pz]=at(lx,lz); tree(px,pz,sc,sp,2); }
    if(R()<0.6){ const [px,pz]=at((R()-0.5)*w*0.8,d/2+1.2); tree(px,pz,0.9+R()*0.3,'pd',2.2); } }
  const g=new THREE.Group(); scene.add(g); houses.forEach(h=>{ if(!H81.includes(h)) dBlk(h[0],h[1]+0.5,h[2]/2+0.4,h[3]*0.62+0.4); }); sawah81(g,PL81,TT81,houses.filter(h=>!H81.includes(h))); kampung81(g,K81,H81);   /* v81 */
  { const m=F.build(.95,false,RICE_TEX); m.receiveShadow=true; g.add(m); }
  if(!W.empty){ const m=W.build(.12,false); m.receiveShadow=true; m.material.metalness=0.1; g.add(m); }
  /* rumah: badan + atap pelana, warna dinding & genteng per instance */
  const WALL=[0xEDE6D8,0xE4D9C2,0xF2EEE6,0xD9D2C4,0xE8D3B9,0xCFE0D6,0xE9D5D0], ROOF=[0xB0532E,0xA4472A,0x9C5A3A,0x8E3F27,0x6F6A66,0xB86A3C];
  const N=houses.length, Q=new THREE.Quaternion(), E=new THREE.Euler(), V=new THREE.Vector3(), S=new THREE.Vector3(), bI=[], rI=[];
  const pI=[], cI=[]; houses.forEach(([x,z,w,d,ry,two])=>{ const h=two?5.6:2.9, wc=WALL[Math.floor(hsh(x,z,1)*WALL.length)], rc=ROOF[Math.floor(hsh(x,z,2)*ROOF.length)]; E.set(0,ry,0); Q.setFromEuler(E);
    bI.push([new THREE.Matrix4().compose(V.set(x,0,z),Q,S.set(w,2.9,d)),wc,x,z]);
    pI.push([new THREE.Matrix4().compose(V.set(x,0,z),Q,S.set(w,1,d)),0xE9E4D8,x,z]); cI.push([new THREE.Matrix4().compose(V.set(x,0,z),Q,S.set(w,1,d)),rc,x,z]);
    if(two){ E.set(0,ry+Math.PI,0); Q.setFromEuler(E); bI.push([new THREE.Matrix4().compose(V.set(x,2.9,z),Q,S.set(w*0.985,2.7,d*0.985)),wc,x,z]); }   /* lantai atas: sisi berjendela menghadap depan */
    rI.push([new THREE.Matrix4().compose(V.set(x,h,z),Q,S.set(w+0.9,Math.min(w,d)*0.9+0.6,d+0.9)),rc,x,z]); });
  /* teras: lantai + dua tiang (satuan: x = lebar rumah, y meter, z = kedalaman rumah) dan atap teras miring */
  const porch=(()=>{ const P=new Parts(); P.box(0.62,0.16,0.17,0,0xFFFFFF,0.05,0.08,0.585); for(const e of [-0.24,0.34]) P.box(0.02,2.3,0.02,0,0xFFFFFF,e,1.15,0.655); P.box(0.6,0.12,0.02,0,0xFFFFFF,0.05,2.28,0.655); return P.geometry(); })(), awn=(()=>{ const g=gBody('awn',[[0.49,2.72],[0.69,2.34],[0.69,2.4],[0.49,2.8]],0.33,0).clone(); g.translate(0.05,0,0); return g; })();
  const body=tiledMesh(houseBody(),new THREE.MeshStandardMaterial({roughness:.9,map:HOUSE4().map,emissive:C(0xFFFFFF),emissiveMap:HOUSE4().glow,emissiveIntensity:0}),bI), roof=tiledMesh(houseRoof(),new THREE.MeshStandardMaterial({roughness:.8,map:TILE_TEX()}),rI);
  const PM=new THREE.MeshStandardMaterial({roughness:.85}); for(const m of [body,roof,tiledMesh(porch,PM,pI),tiledMesh(awn,PM,cI)]){ m.castShadow=!LOWP; m.receiveShadow=true; g.add(m); View.clutter.push(m); }
  View.nightMats.push({m:body.material,max:1.1});
  /* v66: saring kandidat. Prioritas dulu (pekarangan > baris kebun/pematang > acak), lalu tolak yang tajuknya mengenai jalan,
     rumah (tapak diputar + jari-jari tajuk), atau pohon lain. Grid 8 m untuk rumah & pohon yang sudah diterima. */
  const HG=new Map(), TGd=new Map(), key=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8);
  houses.forEach((hh,i)=>{ const [x,z,w,d]=hh, e=Math.hypot(w,d)/2+4; for(let gx=Math.floor((x-e)/8);gx<=Math.floor((x+e)/8);gx++) for(let gz=Math.floor((z-e)/8);gz<=Math.floor((z+e)/8);gz++){ const k=gx+','+gz; if(!HG.has(k)) HG.set(k,[]); HG.get(k).push(i); } });
  const hitHouse=(x,z,r)=>{ for(const i of HG.get(key(x,z))||[]){ const [hx,hz,w,d,ry]=houses[i], dx=x-hx, dz=z-hz, cs=Math.cos(ry), sn=Math.sin(ry), lx=dx*cs-dz*sn, lz=dx*sn+dz*cs;
      if(Math.abs(lx)<w/2+r+0.3&&Math.abs(lz)<d/2+r+0.3) return true; } return false; };
  const hitTree=(x,z,r)=>{ const gx=Math.floor(x/8), gz=Math.floor(z/8); for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) for(const t of TGd.get((gx+i)+','+(gz+j))||[]){ if(Math.hypot(t[0]-x,t[1]-z)<(t[2]+r)*0.62) return true; } return false; };
  const ok=[]; trees.sort((a,b)=>b[4]-a[4]);
  for(const t of trees){ const [x,z,sc,sp]=t, r=TREE_R[sp]*sc; if(outskirtsBlocked(x,z,r*0.85)||hitHouse(x,z,r)||hitTree(x,z,r)||dHit(x,z,sp==='pd'?r*0.9:Math.min(r*0.45,1.4))||DESA.lanes.some(l=>Math.abs(z-l[2])<1.2+(sp==='pd'?r:0.5)&&x>l[0]-0.5&&x<l[1]+0.5)) continue;
    ok.push(t); const k=key(x,z); if(!TGd.has(k)) TGd.set(k,[]); TGd.get(k).push([x,z,r]); }
  /* satu InstancedMesh per bentuk (batang, tiang bambu, daun pipih, kerucut, gumpal): tiap pohon menyumbang beberapa instance */
  const GRP=new Map(), Q2=new THREE.Quaternion(), E2=new THREE.Euler(0,0,0,'YXZ');
  const emit=(geo,c,x,y,z,ry,rx,sx,sy,sz)=>{ let G=GRP.get(geo); if(!G) GRP.set(geo,G=[]); E2.set(rx,ry,0,'YXZ'); Q2.setFromEuler(E2); G.push([new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),Q2,new THREE.Vector3(sx,sy,sz)),c,x,z]); };
  for(const [x,z,sc,sp] of ok) treeEmit(emit,x,z,sc,sp,hsh,false);
  const TM=new THREE.MeshStandardMaterial({roughness:.86});
  for(const [geo,G] of GRP){ const m=tiledMesh(geo,geo.userData.leaf?leafMat(true):TM,G);
    m.castShadow=!LOWP; m.receiveShadow=true; g.add(m); View.clutter.push(m); }
  const T=ok.length;
  return {houses:N,trees:T}; }
