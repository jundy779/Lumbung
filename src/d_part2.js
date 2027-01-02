
/* ---------- site view: dibangun dari record site (angka tata letak) ---------- */
const pickMat=new THREE.MeshBasicMaterial({visible:true});
function pickBox(w,h,d){ const m=new THREE.Mesh(gR(w,h,d,0),pickMat); m.layers.set(1); return m; }
function rectLine(P,cx,cz,lw,ld,y,c=0xF0B43C){P.box(lw,0.012,0.07,0,c,cx,y,cz-ld/2);P.box(lw,0.012,0.07,0,c,cx,y,cz+ld/2);P.box(0.07,0.012,ld,0,c,cx-lw/2,y,cz);P.box(0.07,0.012,ld,0,c,cx+lw/2,y,cz);}
const tagRef=(obj,table,id)=>{ obj.traverse(o=>{ o.userData.ref={table,id}; if(o.geometry) o.geometry.userData.cpu=true; }); View.pickables.push(obj); };   /* v58: geometri yang bisa diklik tetap punya salinan CPU di Mode Ringan */
const RIB=(()=>{const t=canvasTex(64,8,(x,w,h)=>{x.fillStyle='#F4F6FB';x.fillRect(0,0,w,h);x.fillStyle='#D7DDEC';x.fillRect(0,0,14,h);x.globalAlpha=.5;x.fillRect(14,0,4,h);x.globalAlpha=1;x.fillStyle='#FFFFFF';x.fillRect(40,0,6,h);});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
const FLAT=[0.45,0.5];
/* v41: tata letak lapis tampilan untuk motor staf & ojol (koordinat lokal site). Pintu belakang di pagar belakang sisi timur,
   parkir motor di belakang kantin, pintu staf di ujung timur dinding belakang gedung. Tidak memakai Store/RAND */
const LOTS=new Map();
function staffLot(s){ let L=LOTS.get(s.id); if(L) return L; const X=s.W/2, fz=s.fz, zi0=s.bounds.zi0, CZ=-fz-9.5, GX=X+17.8, rows=[CZ-4.8,CZ-7.0], slots=[];
  for(const rz of rows) for(let i=0;i<4;i++) slots.push({x:X+12.2+i*1.2,z:rz,h:-Math.PI/2});
  L={X,fz,CZ,GX,zg:zi0+0.3,rows,slots,out:{x:GX,z:zi0-2.6},door:{x:X-2.0,z:-fz-0.35},walkX:X+9.6,walkZ:-fz-1.4,ojol:{x:X+20.6,z:CZ+0.4},lk:s.lk?s.lk.door:null};   /* v61: pengendara masuk ruang loker */ LOTS.set(s.id,L); return L; }
/* v44: bekas ban & noda oli di halaman gudang (gaya realistis). v71: hanya di dalam kotak bay dan jauh lebih tipis. Jejak panjang di lajur
   halaman + noda besar dulu terbaca sebagai bayangan tiang yang tidak ada bendanya. Satu mesh per jenis per gudang, tekstur gelap transparan di atas apron (polygonOffset, tanpa z-fight) */
const TIRE_TEX=(()=>{ const t=canvasTex(32,256,(x,w,h)=>{ x.clearRect(0,0,w,h); const r=rng(77); for(let i=0;i<900;i++){ const px=4+r()*24, py=r()*h, a=0.015+r()*0.04; x.fillStyle=`rgba(20,18,16,${a})`; x.fillRect(px,py,1+r()*2,2+r()*7); } }); t.wrapT=THREE.RepeatWrapping; return t; })();
const OIL_TEX=canvasTex(128,128,(x,w,h)=>{ x.clearRect(0,0,w,h); const r=rng(31); for(let i=0;i<7;i++){ const cx=40+r()*48, cy=40+r()*48, rad=14+r()*26, g=x.createRadialGradient(cx,cy,0,cx,cy,rad); g.addColorStop(0,'rgba(24,20,16,.045)'); g.addColorStop(0.7,'rgba(24,20,16,.018)'); g.addColorStop(1,'rgba(18,16,14,0)'); x.fillStyle=g; x.fillRect(0,0,w,h); } });
function groundDecals(g,s){ const tire=[], oil=[], y=0.099;
  const strip=(x0,z0,x1,z1,w)=>{ const dx=x1-x0, dz=z1-z0, L=Math.hypot(dx,dz), nx=-dz/L*w/2, nz=dx/L*w/2; tire.push([x0+nx,z0+nz,x1+nx,z1+nz,x1-nx,z1-nz,x0-nx,z0-nz,L/6]); };
  const yard=s.zDock+6.4, xs=s.bays.map(b=>b.x);
  for(const b of s.bays){ for(const k of [-0.86,0.86]) strip(b.x+k,s.zDock-2.4,b.x+k*1.03,s.zDock+3.6,0.26); oil.push([b.x+(hsh(b.x,s.idx)-0.5)*0.6,s.zDock+0.6,0.8]); }
  const mk=(quads,tex)=>{ const pos=[],uv=[],ind=[]; quads.forEach((q,i)=>{ for(let j=0;j<4;j++) pos.push(q[j*2],y,q[j*2+1]); const v=q[8]||1; uv.push(0,0,1,0,1,v,0,v); const o=i*4; ind.push(o,o+2,o+1,o,o+3,o+2); });
    const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); ge.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); ge.setIndex(ind); ge.computeBoundingSphere();
    const m=new THREE.Mesh(ge,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,side:THREE.DoubleSide})); m.renderOrder=1; g.add(m); };
  mk(tire,TIRE_TEX); mk(oil.map(([x,z,r])=>[x-r,z-r,x+r,z-r,x+r,z+r,x-r,z+r,1]),OIL_TEX); }
function buildSiteView(s){
  const R=rng(s.idx*977+513), W=s.W, D=s.D, H=s.H, fz=s.fz;
  const g=new THREE.Group(); g.position.set(s.ox,0,s.oz); scene.add(g);
  View.sites.set(s.id,{g});
  const {xi0,xi1,zi0,zi1}=s.bounds;
  const BB=new BlobBatch(), ST=new Parts(), LN=new Parts(), TR=new Parts(), WP=new Parts(), TP=new Parts(), INT=new Parts(), PK=new Parts(), GLS=new Parts();
  const prof=s.profile||'general', xdH=Math.ceil(s.bays.length/2);
  const fanPts=[];

  const wall=(geo,col,x,y,z,ry,su,sv=1,uvc=null)=>WP.add(geo,col,x,y,z,ry,1,1,1,0,0,su,sv,uvc);
  /* v48: cangkang gedung (dinding tinggi, atap, fasad dock) dipisah supaya bisa dibuka untuk melihat isi gudang */
  const SHW=new Parts(), SHT=new Parts(), SHG=new Parts(), SOL=new Parts(), shell=new THREE.Group(); g.add(shell);
  const swall=(geo,col,x,y,z,ry,su,sv=1,uvc=null)=>SHW.add(geo,col,x,y,z,ry,1,1,1,0,0,su,sv,uvc);
  ST.box(xi1-xi0,0.02,zi1-zi0,0.2,0xE9EDF8,(xi0+xi1)/2,0.085,(zi0+zi1)/2);
  const bxs=s.bays.map(b=>b.x), dw0=bxs[0]-4, dw1=bxs[bxs.length-1]+RT+6;
  ST.box(dw1-dw0,0.02,SW+0.2,0.1,0xE3E8F6,(dw0+dw1)/2,0.088,zi1+SW/2);
  for(let x=dw0;x<dw1;x+=1.1) LN.box(0.55,0.01,0.09,0,0xF0B43C,x,0.1,s.zDock+4.4);
  for(const bx of bxs){ rectLine(LN,bx,s.zDock,2.7,7.2,0.1); for(const k of [-1,1]) LN.box(0.08,0.01,1.0,0,0xFFFFFF,bx+k*0.7,0.1,s.zE+0.8); }
  /* gedung: semua dinding & atap bergelombang = 1 mesh */
  const BLUE=0x3463F2, DW=2.3, DH=2.7, DEPTH=1.2, cold=s.roof==='flat', WC=0xFFFFFF;
  const bodyD=D-DEPTH, bz=-DEPTH/2;
  const SIDE=cold?0xF2F4FA:0x3B69F2, FAC=cold?0xFFFFFF:0xEEF1F8;
  swall(new THREE.PlaneGeometry(W,H),SIDE,0,H/2,-fz,Math.PI,W/0.36);
  swall(new THREE.PlaneGeometry(bodyD,H),SIDE,W/2,H/2,bz,Math.PI/2,bodyD/0.36);
  swall(new THREE.PlaneGeometry(bodyD,H),SIDE,-W/2,H/2,bz,-Math.PI/2,bodyD/0.36);
  swall(new THREE.PlaneGeometry(W,H),0x9AA4C8,0,H/2,fz-DEPTH,0,1,1,FLAT);
  wall(gR(W,PH,DEPTH,0),0xC9D1EA,0,PH/2,fz-DEPTH/2,0,W/0.36);
  const RKD=s.rk?[-s.rp.xd,s.rp.xd]:[], IDH=2.35, edges=[-W/2]; [...bxs,...RKD].sort((a,b)=>a-b).forEach(b=>edges.push(b-DW/2,b+DW/2)); edges.push(W/2);   /* v48: pintu dalam masuk/keluar di ujung fasad */
  for(const x of RKD) swall(gR(DW,DH-IDH,DEPTH,0),FAC,x,PH+IDH+(DH-IDH)/2,fz-DEPTH/2,0,DW/0.36);
  for(let k=0;k<edges.length;k+=2){const a=edges[k],b=edges[k+1],pw=b-a; if(pw<0.02) continue; swall(gR(pw,DH,DEPTH,0),FAC,(a+b)/2,PH+DH/2,fz-DEPTH/2,0,pw/0.36);}
  swall(gR(W,H-PH-DH,DEPTH,0),FAC,0,PH+DH+(H-PH-DH)/2,fz-DEPTH/2,0,W/0.36);
  TP.box(W-0.1,0.04,DEPTH,0,0xCDD4E8,0,PH-0.01,fz-DEPTH/2);
  const trim=cold?0x1F3A93:BLUE;
  for(const [x,z] of [[-W/2,fz],[W/2,fz],[-W/2,-fz],[W/2,-fz]]) SHT.box(0.36,H+0.04,0.36,0.08,trim,x,H/2,z);
  if(!cold){ for(let i=0;i<bxs.length-1;i++){ const px=(bxs[i]+bxs[i+1])/2; SHT.box(0.3,H-PH+0.02,0.22,0.06,trim,px,PH+(H-PH)/2,fz+0.04); }
    SHT.box(W+0.1,0.24,0.18,0.05,trim,0,PH+0.12,fz+0.04);
    for(const x of [-W/2+0.42,W/2-0.42]){ SHT.add(gCyl(0.07,H-0.3,8),0xF4F6FB,x,H/2-0.1,fz+0.26); SHT.box(0.2,0.12,0.36,0.04,0xF4F6FB,x,H-0.2,fz+0.12); }
    SHT.box(0.7,0.5,0.14,0.06,0xF4F6FB,-W/2+2.0,H-0.7,fz+0.07); for(let k=0;k<3;k++) SHT.box(0.56,0.04,0.02,0,0x9AA3BA,-W/2+2.0,H-0.85+k*0.14,fz+0.15); }
  if(cold){ SHT.box(W+0.34,0.32,0.08,0.03,trim,0,H-0.2,fz+0.04); SHT.box(0.08,0.32,D+0.34,0.03,trim,-W/2-0.04,H-0.2,0); SHT.box(0.08,0.32,D+0.34,0.03,trim,W/2+0.04,H-0.2,0); }
  const bg=new THREE.Group(); shell.add(bg);
  if(s.rk) decal(bg,signTex(s.id,s.name),2.4,0.75,W/2-2.4,H-0.45,fz+0.03); else decal(bg,signTex(s.id,s.name),3.2,1.0,W/2-2.4,H-1.0,fz+0.03);
  const RC=0x3F6EF7, slab=(w,l,x,y,z,rx)=>{ SHW.add(gR(w,0.16,l,0.04),RC,x,y,z,0,1,1,1,rx,0,w/0.34,1); };
  const decalAt=(x,y,z,rx)=>{ const host=new THREE.Object3D(); host.position.set(x,y,z); host.rotation.x=rx; bg.add(host);
    const dec=new THREE.Mesh(new THREE.PlaneGeometry(1.9,2.375),new THREE.MeshBasicMaterial({map:roofDecal(s.id),transparent:true})); dec.rotation.x=-Math.PI/2; dec.position.set(-W*0.12,0.09,0); host.add(dec); };
  const gable=(pts,x,left,yb)=>{ const sh=new THREE.Shape(); sh.moveTo(pts[0][0]*(left?-1:1),pts[0][1]); for(let i=1;i<pts.length;i++) sh.lineTo(pts[i][0]*(left?-1:1),pts[i][1]); sh.closePath();
    SHW.add(new THREE.ShapeGeometry(sh),cold?0xE7EBF6:0x3463F2,x,yb??H,0,left?-Math.PI/2:Math.PI/2,1,1,1,0,0,1/0.36,1/0.36); };
  if(s.roof==='gable'){
    const dk=D+0.7, rh=dk*0.19, a=Math.atan(rh/(dk/2)), L=(dk/2)/Math.cos(a)+0.06;
    /* gedung multi-bagian: bagian kiri lebih tinggi, masing-masing beratap pelana */
    const split=W>=14?-W/2+Math.round(W*0.4):null;
    const secs=split!==null?[{x0:-W/2,x1:split,h:H+1.4,main:false},{x0:split,x1:W/2,h:H,main:true}]:[{x0:-W/2,x1:W/2,h:H,main:true}];
    for(const sc of secs){ const sw=sc.x1-sc.x0, cx=(sc.x0+sc.x1)/2, hh=sc.h, ov=sc.main?0.35:0.3;
      if(hh>H){ const eh=hh-H;
        swall(new THREE.PlaneGeometry(sw,eh),FAC,cx,H+eh/2,fz+0.001,0,sw/0.36);
        swall(new THREE.PlaneGeometry(sw,eh),SIDE,cx,H+eh/2,-fz,Math.PI,sw/0.36);
        swall(new THREE.PlaneGeometry(D,eh),SIDE,sc.x0,H+eh/2,0,-Math.PI/2,D/0.36);
        swall(new THREE.PlaneGeometry(D,eh),SIDE,sc.x1,H+eh/2,0,Math.PI/2,D/0.36);
        SHT.box(sw+0.1,0.18,0.22,0.05,trim,cx,H+0.02,fz+0.05);
        for(const x of [sc.x0,sc.x1]) SHT.box(0.36,eh+0.04,0.36,0.08,trim,x,H+eh/2,fz); }
      for(const k of [1,-1]) slab(sw+ov*2,L,cx,hh+rh/2+0.06,k*dk/4,k*a);
      if(prof==='dc') for(const k of [1,-1]) for(let xx=sc.x0+1.4;xx<sc.x1-0.9;xx+=2.6) SHG.add(gR(0.95,0.05,L*0.72,0),0xFFFFFF,xx,hh+rh/2+0.06+0.1*Math.cos(k*a),k*dk/4+0.1*Math.sin(k*a),0,1,1,1,k*a,0);
      if(sc.main) decalAt(cx+W*0.12,hh+rh/2+0.06,dk/4,a);
      const tri=[[-dk/2+0.35,0],[dk/2-0.35,0],[0,rh]];
      if(!(split!==null&&sc.main)) gable(tri,sc.x0-0.002,true,hh); gable(tri,sc.x1+0.002,false,hh);
      SHT.box(sw+ov*2+0.1,0.16,0.42,0.06,0x7C9DFF,cx,hh+rh+0.1,0);
      for(const k of [1,-1]) SHT.box(sw+ov*2,0.18,0.2,0.06,0xF4F6FB,cx,hh+0.03,k*(dk/2-0.04));
      const nv=Math.max(1,Math.floor(sw/6));
      for(let i=0;i<nv;i++){ const vx=sc.x0+(i+0.5)*sw/nv, vz=-dk/4, vy=hh+rh*0.5+0.2;
        SHW.add(gR(0.8,0.34,0.8,0.08),0xF4F6FB,vx,vy+0.12,vz,0,1,1,1,-a,0,1,1,[0.5,0.5]); }
    }
  } else if(s.roof==='saw'){
    const n=Math.max(3,Math.round(D/3)), dk=D/n, th=1.3, a=Math.atan(th/dk), L=dk/Math.cos(a)+0.04;
    for(let i=0;i<n;i++){ const z0=-fz+i*dk;
      slab(W+0.4,L,0,H+th/2+0.05,z0+dk/2,a); if(i===n-1) decalAt(0,H+th/2+0.05,z0+dk/2,a);
      if(prof==='robotic') for(let xx=-W/2+1.1;xx<W/2-0.6;xx+=1.75){ const yy=H+th/2+0.05+0.11*Math.cos(a), zz=z0+dk/2+0.11*Math.sin(a);   /* v49: panel surya bertekstur sel + bingkai aluminium (dulu satu kotak biru tua yang tampak hitam) */
        SHT.add(gR(1.66,0.05,L*0.8+0.06,0),0xC3CBDA,xx,yy,zz,0,1,1,1,a,0); SOL.add(gPlane(1.58,L*0.8-0.02),0xFFFFFF,xx,yy+0.028*Math.cos(a),zz+0.028*Math.sin(a),0,1,1,1,a-Math.PI/2,0); }
      SHT.box(W+0.2,th,0.08,0,0x9DB4EE,0,H+th/2,z0+0.04);
      const tri=[[-z0,0],[-(z0+dk),0],[-z0,th]]; gable(tri,W/2+0.002,false); gable(tri,-W/2-0.002,true); }
    SHT.box(W+0.4,0.14,0.16,0.06,0xFFFFFF,0,H+0.02,fz+0.05);
  } else {
    SHT.box(W+0.3,0.3,D+0.3,0.08,0xF2F4FA,0,H+0.15,0); SHT.box(W+0.36,0.12,D+0.36,0.05,trim,0,H+0.3,0); SHT.box(W-0.2,0.08,D-0.2,0.05,0xE8ECF6,0,H+0.34,0);
    for(let i=0;i<Math.floor(W/4.2);i++) for(const zz of [-fz*0.5,fz*0.45]){ const x=-W/2+2.6+i*4.2; SHT.box(1.7,0.55,1.0,0.12,0xF6F8FC,x,H+0.66,zz); for(const dx of [-0.42,0.42]){ SHT.add(gCyl(0.33,0.05,16),0x3B4466,x+dx,H+0.95,zz); SHT.add(gCyl(0.08,0.07,8),0x9AA3BA,x+dx,H+0.97,zz); fanPts.push([x+dx,H+1.01,zz]); } }
    decal(bg,roofDecal(s.id),2.4,3.0,-W*0.12,H+0.4,0,0,-Math.PI/2);
  }
  BB.add(W+5,D+5,0,0,0.1,true);
  if(s.annex){ const AW=5.6, AD=Math.min(4.5,D-4.4), AH=H+1.1, ax=-W/2-AW/2, az=-fz+AD/2;
    const AHw=H-0.6; wall(gR(AW,AHw,AD,0),0x3B69F2,ax,AHw/2,az,0,AW/0.36);
    const adk=AD+0.5, arh=adk*0.22, aa=Math.atan(arh/(adk/2)), aL=(adk/2)/Math.cos(aa)+0.05;
    for(const k of [1,-1]) WP.add(gR(AW+0.5,0.14,aL,0.04),0x3F6EF7,ax,AHw+arh/2+0.05,az+k*adk/4,0,1,1,1,k*aa,0,(AW+0.5)/0.34,1);
    { const tri=new THREE.Shape(); tri.moveTo(-adk/2+0.25,0); tri.lineTo(adk/2-0.25,0); tri.lineTo(0,arh); tri.closePath();
      WP.add(new THREE.ShapeGeometry(tri),0x3463F2,ax-AW/2-0.002,AHw,az,-Math.PI/2,1,1,1,0,0,1/0.36,1/0.36); }
    TP.box(AW+0.6,0.14,0.34,0.05,0x7C9DFF,ax,AHw+arh+0.08,az);
    for(const x of [ax-AW/2,ax+AW/2]) for(const z of [az-AD/2,az+AD/2]) TP.box(0.3,AHw+0.04,0.3,0.07,0x2449D8,x,AHw/2,z);
    TP.box(1.1,2.1,0.08,0.04,0xF4F6FB,ax+0.6,1.05,az+AD/2+0.04); TP.box(0.5,0.5,0.06,0.03,0x9DB4EE,ax-1.4,AHw*0.6,az+AD/2+0.04);
    BB.add(AW+3,AD+3,ax,az,0.1,true); const pk=pickBox(AW,AHw,AD); pk.position.set(ax,AHw/2,az); g.add(pk); tagRef(pk,'sites',s.id); }
  if(cold){ for(let i=0;i<3;i++){ const x=W/2-3-i*3.4, z=-fz-4.6; ST.add(gCyl(1.5,8,20),0xF4F6FB,x,4.1,z); ST.add(gHemi(1.5),0xE6EBF6,x,8.1,z); BB.add(4.4,4.4,x,z,0.1); } }
  wall(gR(2.5,2.6,6.2,0.08),0x17A090,-W/2-24,1.36,fz-8,0,16); BB.add(4,8.4,-W/2-24,fz-8,0.1,true);
  const bpk=pickBox(W,H,D); bpk.position.set(0,H/2,0); shell.add(bpk); tagRef(bpk,'sites',s.id);
  if(prof==='robotic'){ SHT.box(0.06,1.0,D-1.6,0.02,0x22305F,-W/2-0.04,H-0.85,0); SHT.box(0.07,0.06,D-1.4,0,0x60A5FA,-W/2-0.05,H-0.3,0); }
  /* v75: detail bangunan (gaya realistis): alas beton, lis tengah, ventilator turbin & lembar atap bening, lampu dinding, tangga atap, AC kantor */
  if(LOOK.real){ const c=(sx,sy,sz,cl,px,py,pz,r=0,ry=0)=>SHT.box(sx,sy,sz,r,cl,px,py,pz,ry), CB=0xB4B2AC;
    for(const k of [-1,1]) c(0.1,0.85,bodyD+0.02,CB,k*(W/2+0.03),0.43,bz); c(W+0.1,0.85,0.1,CB,0,0.43,-fz-0.03); for(const k of [-1,1]) c(0.07,0.12,bodyD,trim,k*(W/2+0.03),H*0.44,bz); c(W,0.12,0.07,trim,0,H*0.44,-fz-0.03);
    for(let x=-W/2+3.2;x<W/2-1;x+=3.2) c(0.14,H,0.12,cold?0xD5DAE6:0x2E57DE,x,H/2,-fz-0.04); for(let x=-W/2+2;x<W/2-1;x+=4.6){ c(1.5,0.6,0.06,0xF4F6FB,x,H*0.74,-fz-0.04); c(1.34,0.46,0.07,0x24344C,x,H*0.74,-fz-0.055); c(0.05,0.46,0.09,0xF4F6FB,x,H*0.74,-fz-0.06); }
    for(let i=0;i<=bxs.length;i++){ const px=i===0?bxs[0]-DW/2-0.42:i===bxs.length?bxs[i-1]+DW/2+0.75:(bxs[i-1]+bxs[i])/2, y=PH+DH+0.62; if(Math.abs(px)>W/2-0.3) continue; c(0.09,0.09,0.42,0x5A6178,px,y+0.12,fz+0.3); SHT.add(gCylT(0.09,0.2,0.18,10),0x3B4252,px,y+0.02,fz+0.5); SHT.add(gCyl(0.13,0.02,10),0xFFF2CC,px,y-0.075,fz+0.5); }
    { const lx=W/2+0.22, lz=-fz+1.4; for(const e of [-0.24,0.24]) c(0.05,H+0.5,0.05,0xE0A92E,lx,(H+0.5)/2+0.3,lz+e); for(let y=0.5;y<H+0.6;y+=HI?0.34:0.7) c(0.04,0.04,0.46,0xE0A92E,lx,y,lz); if(HI) for(let y=2.6;y<H+0.4;y+=0.9) for(const [dx,dz,w2,d2] of [[0.55,0,0.04,0.66],[0.27,0.32,0.58,0.04],[0.27,-0.32,0.58,0.04]]) c(w2,0.05,d2,0xE0A92E,lx+dx,y,lz+dz); }
    if(s.roof==='gable'){ const dk=D+0.7, rh=dk*0.19, a=Math.atan(rh/(dk/2)), L=(dk/2)/Math.cos(a), split=W>=14?-W/2+Math.round(W*0.4):null; for(const [a0,a1,hh] of split!==null?[[-W/2,split,H+1.4],[split,W/2,H]]:[[-W/2,W/2,H]]){ for(let x=a0+1.6;x<a1-0.8;x+=3.1) turbine(SHT,x,hh+rh*0.72+0.12,-dk*0.14,0.85);
        if(prof!=='dc') for(let x=a0+1.5;x<a1-0.9;x+=3.4) if(Math.abs(x+0)>0) SHG.add(gR(0.8,0.05,L*0.6,0),0xFFFFFF,x,hh+rh*0.5+0.06+0.1*Math.cos(a),-dk/4-0.1*Math.sin(a),0,1,1,1,-a,0);
        for(const k of [1,-1]) c(a1-a0+0.7,0.14,0.2,0xDDE2EC,(a0+a1)/2,hh-0.06,k*(dk/2+0.1),0.03); } }
    else if(s.roof==='saw'){ const n=Math.max(3,Math.round(D/3)), dk=D/n, th=1.3; for(let i=0;i<n;i++){ const z0=-fz+i*dk; for(let x=-W/2+0.9;x<W/2-0.5;x+=1.8){ c(1.6,0.78,0.05,0x9FC0DC,x,H+th*0.52,z0-0.015); if(HI) c(0.05,0.78,0.07,0xF4F6FB,x,H+th*0.52,z0-0.02); } if(prof!=='robotic') for(let x=-W/2+2.4;x<W/2-1;x+=5.2) if(!(i===n-1&&Math.abs(x+W*0.12)<2.2)) turbine(SHT,x,H+th*0.36,z0+dk*0.7,0.85); } }
    else { for(const k of [-1,1]){ c(W+0.36,0.5,0.16,0xF4F6FB,0,H+0.55,k*(D/2+0.1)); c(0.16,0.5,D+0.36,0xF4F6FB,k*(W/2+0.1),H+0.55,0); c(W+0.44,0.07,0.26,trim,0,H+0.83,k*(D/2+0.1)); c(0.26,0.07,D+0.44,trim,k*(W/2+0.1),H+0.83,0); }
      c(W*0.42,0.26,0.3,0xC9D0DC,W*0.23,H+0.55,-D*0.06,0.03); for(let i=0;i<3;i++){ const x=W/2-3-i*3.4; c(0.18,0.18,fz+4.6-D*0.06,0xC9D0DC,x,H+0.72,-(fz+4.6+D*0.06)/2,0.05); } for(let i=0;i<8;i++) c(0.14,0.2,0.14,0x8A93A3,W*0.04+i*W*0.055,H+0.42,-D*0.06); } }
  /* jendela kecil di dinding samping + ventilasi ujung pelana */
  if(!cold){ const zmin=s.annex?-fz+Math.min(4.5,D-4.4)+0.9:-fz+1.2;
    for(const z of [fz-2.6,fz-5.8,fz-9.0]){ if(z<zmin) continue; SHT.box(0.06,0.62,0.9,0.03,0xF4F6FB,-W/2-0.02,H*0.62,z); SHT.box(0.07,0.48,0.76,0.02,0x1B2A5C,-W/2-0.04,H*0.62,z); }
    SHT.box(0.06,0.5,0.5,0.03,0xF4F6FB,-W/2-0.02,H+0.55,0); for(let k=0;k<3;k++) SHT.box(0.07,0.05,0.4,0,0x5A6178,-W/2-0.05,H+0.4+k*0.14,0); }
  /* platform */
  const PL=new Parts(), xs0=s.xs0, xs1=s.xs1, conc=0xE4E8F4, yE=PH+0.012;
  PL.box(xs1-xs0,PH,3.4,0.05,conc,(xs0+xs1)/2,PH/2,fz+1.7); PL.box(-W/2-0.4-xs0,PH,10.2,0.05,conc,(xs0-W/2-0.4)/2,PH/2,fz+1.5);
  PL.box(xs1-(-W/2-0.4),0.03,0.16,0,0xF0B43C,(xs1-W/2-0.4)/2,yE,s.zE-0.1); PL.box(-W/2-0.4-xs0,0.03,0.16,0,0xF0B43C,(xs0-W/2-0.4)/2,yE,fz+6.5);
  PL.box(0.16,0.03,10.2,0,0xF0B43C,xs0+0.1,yE,fz+1.5); PL.box(-W/2-0.4-xs0,0.03,0.16,0,0xF0B43C,(xs0-W/2-0.4)/2,yE,fz-3.5); PL.box(0.16,0.03,3.2,0,0xF0B43C,-W/2-0.5,yE,fz+5.0);
  for(let x=-W/2+0.4;x<W/2;x+=1.0) PL.box(0.5,0.012,0.07,0,0xF0B43C,x,yE,fz+0.72);
  for(let x=xs0+0.5;x<xs1;x+=1.0){ PL.box(0.5,0.012,0.05,0,0xFFFFFF,x,yE,s.zc+0.72); PL.box(0.5,0.012,0.05,0,0xFFFFFF,x,yE,s.zc-0.72); }
  for(let k=0;k<4;k++) PL.box(1.2,PH*(4-k)/4,0.42,0.03,0xD9DEEC,xs1+0.6,PH*(4-k)/8,s.zE-0.25-k*0.42);
  for(const k of [-1,1]) PL.box(0.05,1.0,0.05,0.02,0x9AA3BA,xs1+0.6+k*0.6,PH+0.5,s.zE-0.9);
  PL.box(0.05,0.05,1.7,0.02,0x9AA3BA,xs1+1.2,PH+1.0,s.zE-0.9);
  BB.add(xs1-xs0+3,5,(xs0+xs1)/2,fz+2,0.1,true); BB.add(-W/2-xs0+3,12,(xs0-W/2)/2,fz+1.5,0.1,true);
  /* docks */
  for(const d of s.bays){ const bx=d.x;
    const inb=prof==='crossdock'&&d.i<xdH, fc=prof==='crossdock'?(inb?0x16A34A:0xF97316):BLUE;
    for(const k of [-1,1]) SHT.box(0.16,DH+0.14,0.24,0.05,fc,bx+k*(DW/2+0.06),PH+(DH+0.14)/2-0.04,fz+0.06);
    SHT.box(DW+0.44,0.16,0.24,0.05,fc,bx,PH+DH+0.06,fz+0.06);
    decal(shell,plateTex(String(d.i+1).padStart(2,'0'),prof==='crossdock'?(inb?'#15803D':'#C2410C'):'#16224D'),0.46,0.38,bx,PH+DH+0.5,fz+0.06);
    if(prof==='cold'){ for(const k of [-1,1]) SHT.box(0.3,DH+0.3,0.55,0.08,0x23262F,bx+k*(DW/2+0.2),PH+(DH+0.3)/2-0.05,fz+0.3); SHT.box(DW+0.7,0.34,0.55,0.08,0x23262F,bx,PH+DH+0.16,fz+0.3); }
    const door=new THREE.Mesh(gR(DW-0.02,DH,0.06,0),doorMat); door.position.set(bx,PH+DH/2,fz-0.06); door.castShadow=true; shell.add(door);
    for(const k of [-1,1]) makePallet_static(R()<.25?'crate':R()<.15?'white':'box',R,2+Math.floor(R()*2),bx+k*0.52,PH,fz-0.62,0.8,g);
    if(s.so) for(let k=0;k<2;k++){ const a=STATIC_PALLETS.pop(); freePallet(a); g.remove(a); }   /* v50: DC punya sorter di balik pintu bay; palet hiasan tetap dibuat (urutan R sama) lalu dilepas */
    INT.add(new THREE.PlaneGeometry(DW,DH),0xEEF1FA,bx,PH+DH/2,fz-DEPTH+0.02,0); INT.add(new THREE.PlaneGeometry(DW,DEPTH),0xE2E6F4,bx,PH+0.005,fz-DEPTH/2,0,1,1,1,-Math.PI/2,0);
    for(const k of [-1,1]) INT.add(new THREE.PlaneGeometry(DEPTH,DH),0xD9DEEE,bx+k*DW/2*0.99,PH+DH/2,fz-DEPTH/2,-k*Math.PI/2);
    ST.box(2.2,0.03,1.4,0.02,0xB5BEDC,bx,PH+0.015,s.zE-0.72); for(const k of [-1,1]) ST.box(0.26,0.42,0.16,0.07,0x2B2F3A,bx+k*1.0,PH-0.3,s.zE+0.06);
    const lamp=RB(shell,0.16,0.16,0.06,0.04,LAMP[0],bx+DW/2+0.36,PH+2.4,fz+0.03,{cast:false});
    const pk=pickBox(2.6,3.2,1.0); pk.position.set(bx,PH+1.5,fz+0.4); g.add(pk); tagRef(pk,'docks',d.id);
    View.docks.set(d.id,{door,lamp,open:0}); }
  if(prof==='crossdock'){ const ib=s.bays.filter(b=>b.i<xdH), ob=s.bays.filter(b=>b.i>=xdH), mid=a=>(a[0].x+a[a.length-1].x)/2, wid=a=>a[a.length-1].x-a[0].x+3.4;
    decal(g,storeSign('Inbound · Bongkar','#15803D'),Math.min(wid(ib),6.5),0.42,mid(ib),PH*0.5,s.zE+0.02); decal(g,storeSign('Outbound · Muat','#C2410C'),Math.min(wid(ob),6.5),0.42,mid(ob),PH*0.5,s.zE+0.02); }
  for(const sl of s.slots){ rectLine(LN,sl.x,sl.z,1.2,1.2,PH+0.014); const pb=pickBox(1.0,1.0,1.0); pb.position.set(sl.x,PH+0.5,sl.z); g.add(pb); tagRef(pb,'slots',sl.id); View.slots.set(sl.id,pb); }
  for(const r of s.rest){ ST.box(0.62,1.0,0.38,0.12,0xF4F6FB,r.x,PH+0.5,fz-2.75); ST.box(0.3,0.08,0.04,0.02,0x22C55E,r.x,PH+0.82,fz-2.55); }
  for(const p of s.holds){ rectLine(LN,p.holdPos.x,p.holdPos.z,1.5,1.5,0.1); const pin=makePin(); pin.scale.setScalar(1.25); pin.position.set(p.holdPos.x,1.7,p.holdPos.z); g.add(pin); tagRef(pin,'pallets',p.id); View.holds.push({pin,disc:pin.userData.disc,base:1.7,ph:View.holds.length*1.3}); }
  /* dekorasi (bukan data inventaris) */
  const rx0=W/2+10.4, rz0=fz-9; if(prof!=='crossdock'){
  for(const dx of [-1.85,0,1.85]) for(const dz of [-0.55,0.55]) TP.box(0.11,3.3,0.11,0.03,0x2E5BFF,rx0+dx,1.7,rz0+dz);
  for(const y of [0.18,1.2,2.22,3.25]){ TP.box(3.8,0.12,0.09,0.03,0xF28C28,rx0,y,rz0+0.55); TP.box(3.8,0.12,0.09,0.03,0xF28C28,rx0,y,rz0-0.55); }
  BB.add(5,2.6,rx0,rz0,0.1,true);
  for(const y of [0.24,1.26,2.28]) for(let q=0;q<3;q++){ if(R()<0.15) continue; makePallet_static(R()<0.25?'crate':R()<.2?'white':'box',R,1,rx0-1.25+q*1.25,y,rz0,0.88,g); }
  }
  for(let q=0;q<3;q++){ const a=makePallet(q===2?'white':'crate',R,R()<.5?1:2); a.position.set(W/2+8.2+q*1.35,GY,fz-6.2); g.add(a); STATIC_PALLETS.push(a); }
  if(s.gate){ const gp=s.gate.post; TP.box(1.7,2.3,1.7,0.12,0xF4F6FB,gp.x,1.15,gp.z); TP.box(1.72,0.7,1.72,0.06,0x9DB4EE,gp.x,1.6,gp.z); TP.box(2.1,0.16,2.1,0.06,0x2E5BE6,gp.x,2.38,gp.z);
    TP.box(0.7,1.5,0.06,0.03,0xD7DCEA,gp.x+0.5,0.8,gp.z+0.86); decal(g,storeSign('Pos Satpam','#1E2A55'),1.5,0.26,gp.x,2.1,gp.z+0.88); BB.add(2.6,2.6,gp.x,gp.z,0.1); }
  /* gerbang check-in truk (v32): pos jaga, palang bergerak, garis stop, marka area tunggu */
  { const G=siteGate(s), yZ=yardZ(s), bx=G.booth.x, bz=G.booth.z;
    TP.box(1.6,2.4,1.5,0.12,0xF4F6FB,bx,1.2,bz); TP.box(1.62,0.75,1.52,0.05,0x9DB4EE,bx,1.6,bz); TP.box(2.0,0.16,1.9,0.06,0x2E5BE6,bx,2.46,bz);
    TP.box(0.62,1.5,0.06,0.03,0xD7DCEA,bx+0.4,0.8,bz+0.76); decal(g,storeSign('Check-in','#1E2A55'),1.3,0.24,bx,2.18,bz+0.77); BB.add(2.2,2.1,bx,bz,0.1);
    TP.box(0.34,1.05,0.34,0.06,0xE9EDF8,G.armX,0.55,G.zArm1+0.12); TP.box(0.36,0.16,0.36,0.04,0xE5484D,G.armX,1.0,G.zArm1+0.12);
    const piv=new THREE.Group(); piv.position.set(G.armX,1.0,G.zArm1); g.add(piv);
    const AP=new Parts(), n=5, seg=(G.zArm1-G.zArm0)/n; for(let i=0;i<n;i++) AP.add(gR(0.1,0.1,seg,0),i%2?0xE5484D:0xFFFFFF,0,0,-(seg/2+i*seg)); piv.add(AP.build(.5));
    (View.gates||(View.gates=[])).push({piv,site:s});
    LN.box(0.14,0.012,2.9,0,0xFFFFFF,G.armX-0.55,0.1,yZ);
    const ax0=G.armX+1.2, ax1=s.bays[0].x-3.0; if(ax1>ax0+4){ rectLine(LN,(ax0+ax1)/2,yZ,ax1-ax0,3.1,0.1,0xF0B43C);
      for(let x=ax0+0.6;x<ax1-0.4;x+=1.6) LN.box(0.7,0.012,0.12,0,0xF0B43C,x+0.35,0.1,yZ-1.95);
      const tex=canvasTex(512,80,(x,w,h)=>{ x.fillStyle='rgba(183,110,0,.92)'; x.font='800 46px "Plus Jakarta Sans", system-ui, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(T('AREA TUNGGU'),w/2,h/2+2); });
      decal(g,tex,Math.min(5.2,ax1-ax0-1),0.8,(ax0+ax1)/2,0.11,yZ+0.95,0,-Math.PI/2); } }
  /* Pos Sopir + jalur pejalan kaki */
  if(s.lounge){ const L=s.lounge, LX=L.x, LZ=L.z, WD=0x9C6B3E;
    ST.box(6.8,0.04,6.0,0.2,0xE7EBF7,LX,0.1,LZ+0.7);
    for(const [px,pz] of [[LX-3.1,LZ-1.9],[LX+3.1,LZ-1.9],[LX-3.1,LZ+1.7],[LX+3.1,LZ+1.7]]) TP.box(0.12,2.7,0.12,0.04,0x9AA3BA,px,1.35,pz);
    for(const z of [LZ-1.9,LZ+1.7]) TP.box(6.8,0.16,0.14,0.04,0x2E5BE6,LX,2.68,z); for(const x of [LX-3.1,LX+3.1]) TP.box(0.14,0.16,3.8,0.04,0x2E5BE6,x,2.68,LZ-0.1);
    for(let i=0;i<9;i++) TP.box(0.14,0.1,4.1,0.03,0xF4F6FB,LX-3.0+i*0.75,2.82,LZ-0.1); TP.box(6.9,0.22,0.08,0.03,0xF4F6FB,LX,2.5,LZ+1.78);
    TP.box(3.5,0.08,0.52,0.03,WD,LX-0.5,0.47,LZ-1.22); TP.box(3.5,0.42,0.07,0.03,WD,LX-0.5,0.78,LZ-1.5); for(const x of [-2.1,-0.5,1.1]) TP.box(0.08,0.44,0.44,0.02,0x5A6178,LX+x,0.22,LZ-1.24);
    TP.add(gCyl(0.48,0.05,16),0xF4F6FB,LX,0.76,LZ+0.55); TP.add(gCyl(0.06,0.72,8),0x5A6178,LX,0.38,LZ+0.55);
    for(const x of [-0.75,0.75]){ TP.add(gCyl(0.2,0.06,12),WD,LX+x,0.47,LZ+0.55); TP.add(gCyl(0.04,0.44,6),0x5A6178,LX+x,0.22,LZ+0.55); }
    TP.box(0.62,1.0,2.2,0.06,0xF4F6FB,LX-2.6,0.5,LZ+1.15); TP.box(0.74,0.06,2.3,0.02,WD,LX-2.6,1.03,LZ+1.15); TP.box(0.3,0.36,0.28,0.05,0xE5484D,LX-2.62,1.24,LZ+1.85);
    for(let k=0;k<3;k++) TP.add(gCyl(0.05,0.1,8),0xFFFFFF,LX-2.5,1.11,LZ+0.5+k*0.18);
    TP.add(gCyl(0.16,0.42,12),0x7FC4F0,LX-2.62,1.27,LZ+0.25); TP.add(gCyl(0.24,0.12,12),0x5A6178,LX+2.7,0.06,LZ-1.4); TP.add(gSph(0.42,10),0x5FB880,LX+2.7,0.55,LZ-1.4);
    decal(g,storeSign('Pos Sopir','#2E5BFF'),2.0,0.32,LX,2.5,LZ+1.84);
    /* v59: kantor admin (dua loket surat jalan menghadap jalur pejalan kaki, petugas di balik kaca) */
    if(L.adm){ const A=L.adm, xe=A.wall, xw=xe-3.0, z0=A.z[0]-0.6, z1=A.z[1]+0.6, zc=(z0+z1)/2, H=2.75;
      ST.box(3.5,0.04,z1-z0+0.5,0.1,0xE7EBF7,(xe+xw)/2+0.25,0.1,zc);
      TP.box(3.0,H,z1-z0,0.06,0xF4F6FB,(xe+xw)/2,H/2+0.1,zc); TP.box(3.3,0.22,z1-z0+0.35,0.05,0x2E5BFF,(xe+xw)/2,H+0.2,zc);
      for(const zw of A.z){ TP.box(0.05,0.9,0.78,0,0x9DBBFF,xe+0.01,1.45,zw); TP.box(0.3,0.05,0.86,0.02,0x9C6B3E,xe+0.14,0.98,zw); TP.box(0.07,0.06,0.9,0.02,0x5A6178,xe+0.03,1.92,zw);
        TP.box(0.26,0.42,0.36,0.05,0x2E5BFF,xe-0.55,1.06,zw); TP.add(gSph(0.12,10),0xC98F65,xe-0.55,1.42,zw); TP.box(0.5,0.05,0.7,0.02,0xD9DEEE,xe-0.32,0.88,zw); }
      TP.box(0.06,2.0,0.8,0.02,0x5A6178,xe+0.01,1.05,z0+0.05); kBack(kSign(g,'Kantor Admin','Surat jalan · Dokumen',xe+0.03,H-0.35,zc,Math.PI/2,1.9,0.55,'#2E5BFF'),1.9,0.55);
      BB.add(3.5,z1-z0+0.6,(xe+xw)/2,zc,0.07,true); }
    BB.add(7.4,5.2,LX,LZ,0.07,true);
    const wz=s.walkZ, x0=s.walkX, x1=Math.max(...bxs)+3; for(let x=x0;x<x1;x+=1.4){ LN.box(0.8,0.01,0.1,0,0xFFFFFF,x+0.4,0.1,wz-0.75); LN.box(0.8,0.01,0.1,0,0xFFFFFF,x+0.4,0.1,wz+0.75); }
    for(let z=L.entry.z;z<wz;z+=1.4){ LN.box(0.1,0.01,0.8,0,0xFFFFFF,x0-0.75,0.1,z+0.4); LN.box(0.1,0.01,0.8,0,0xFFFFFF,x0+0.75,0.1,z+0.4); } }
  /* v39: kantin pekerja (belakang-timur gedung). Titik duduk, meja saji, dan lajur jalan berasal dari canteen(s) di c_sim */
  { const C=canteen(s), CX=C.x, CZ=C.z, WD=0x9C6B3E, MT=0x5A6178, x0=CX-4.5, x1=CX+3.2, z0=CZ-2.8, z1=CZ+2.75;
    ST.box(x1-x0,0.04,z1-z0,0.2,0xF1E9DA,(x0+x1)/2,0.1,(z0+z1)/2);
    for(const [px,pz] of [[x0+0.15,z0+0.15],[x1-0.15,z0+0.15],[x0+0.15,z1-0.15],[x1-0.15,z1-0.15],[(x0+x1)/2,z0+0.15],[(x0+x1)/2,z1-0.15]]) TP.box(0.14,2.9,0.14,0.04,0x9AA3BA,px,1.45,pz);
    for(const z of [z0+0.15,z1-0.15]) TP.box(x1-x0,0.16,0.16,0.04,0xE5484D,(x0+x1)/2,2.88,z); for(const x of [x0+0.15,x1-0.15]) TP.box(0.16,0.16,z1-z0,0.04,0xE5484D,x,2.88,(z0+z1)/2);
    for(let i=0;i<11;i++) TP.box(0.14,0.1,z1-z0+0.3,0.03,i%2?0xF4F6FB:0xF8D9D9,x0+0.35+i*(x1-x0-0.7)/10,3.02,(z0+z1)/2);
    TP.box(x1-x0+0.1,0.24,0.08,0.03,0xF4F6FB,(x0+x1)/2,2.66,z1-0.1);
    /* meja saji + dapur kecil di belakangnya */
    TP.box(0.62,0.98,3.1,0.06,0xF4F6FB,CX-2.55,0.49,CZ+0.1); TP.box(0.74,0.06,3.2,0.02,0xC9D2E8,CX-2.55,1.0,CZ+0.1);
    const food=[0xF0B43C,0x5FB880,0xE0573B,0xF6E7C1,0x9C6B3E,0x5FB880];
    for(let k=0;k<6;k++){ const fz2=CZ-1.15+k*0.5; TP.box(0.36,0.06,0.36,0.02,0xD7DCEA,CX-2.55,1.06,fz2); TP.box(0.28,0.05,0.28,0.04,food[k],CX-2.55,1.1,fz2); }
    TP.box(0.5,0.32,3.0,0.03,0x9DB4EE,CX-2.55,1.3,CZ+0.1);
    TP.box(0.55,0.95,2.9,0.05,0xE9EDF8,CX-4.05,0.48,CZ+0.05); TP.box(0.5,0.06,0.5,0.02,0x23262F,CX-4.05,0.98,CZ-0.75); TP.box(0.5,0.06,0.5,0.02,0x23262F,CX-4.05,0.98,CZ+0.05);
    TP.add(gCyl(0.2,0.28,12),0xC9D2E8,CX-4.05,1.15,CZ-0.75); TP.add(gCyl(0.16,0.34,12),0xC9D2E8,CX-4.05,1.18,CZ+0.05);
    TP.box(0.55,1.7,0.6,0.06,0xF4F6FB,CX-4.05,0.85,CZ+1.6); TP.box(0.04,0.5,0.03,0.01,MT,CX-3.77,1.1,CZ+1.6);
    /* papan menu + nama */
    TP.box(0.08,0.9,1.5,0.03,0x1E2A55,CX-4.33,2.0,CZ+0.1);
    decal(g,storeSign('Kantin','#E5484D'),1.6,0.3,(x0+x1)/2,2.66,z1-0.04);
    /* dua meja panjang + bangku (titik duduk = C.seats) */
    for(const tz of [CZ-1.2,CZ+1.2]){ TP.box(2.45,0.06,0.74,0.03,WD,CX+0.7,0.76,tz); for(const lx of [-0.45,1.85]) TP.box(0.08,0.72,0.6,0.02,MT,CX+lx,0.38,tz);
      TP.add(gCyl(0.05,0.16,8),0xFFFFFF,CX+0.7,0.87,tz); TP.add(gCyl(0.04,0.12,8),0xE5484D,CX+0.55,0.86,tz+0.05); }
    for(const bz of [CZ-1.97,CZ-0.43,CZ+0.43,CZ+1.97]){ TP.box(2.4,0.07,0.34,0.02,WD,CX+0.7,0.47,bz); for(const lx of [-0.35,1.75]) TP.box(0.07,0.44,0.28,0.02,MT,CX+lx,0.22,bz); }
    /* galon, wastafel, tempat sampah, pot tanaman */
    TP.box(0.36,0.85,0.36,0.04,0xF4F6FB,x1-0.45,0.43,z0+0.45); TP.add(gCyl(0.15,0.42,12),0x7FC4F0,x1-0.45,1.07,z0+0.45);
    TP.box(0.7,0.85,0.42,0.04,0xE9EDF8,x0+1.4,0.43,z0+0.4); TP.box(0.5,0.05,0.3,0.02,0x9DB4EE,x0+1.4,0.87,z0+0.4);
    TP.add(gCyl(0.2,0.55,10),0x178A55,x1-0.45,0.28,z1-0.5); TP.add(gCyl(0.24,0.12,12),MT,x0+0.4,0.06,z1-0.45); TP.add(gSph(0.42,10),0x5FB880,x0+0.4,0.55,z1-0.45);
    BB.add(x1-x0+0.6,z1-z0+0.6,(x0+x1)/2,(z0+z1)/2,0.07,true);
    View.lampPts.push([CX-0.6+s.ox,2.6,CZ+s.oz,1]);
    /* jalur pejalan kaki dari area kerja ke kantin */
    const lx=C.lane, za=C.entry.z+0.9, zb=fz-7.6; for(let z=za;z<zb;z+=1.4){ LN.box(0.1,0.01,0.8,0,0xFFFFFF,lx-0.7,0.1,z+0.4); LN.box(0.1,0.01,0.8,0,0xFFFFFF,lx+0.7,0.1,z+0.4); } }
  /* v41: pintu belakang staf, parkir motor beratap, dan pintu staf di dinding belakang gedung (tata letak dari staffLot) */
  { const SL=staffLot(s), GX=SL.GX, zg=SL.zg, MT=0x9AA3BA;
    for(const sx of [-1.7,1.7]){ TP.box(0.3,1.9,0.3,0.05,0xE9EDF8,GX+sx,0.95,zg); TP.box(0.34,0.14,0.34,0.04,0x2E5BE6,GX+sx,1.95,zg); }
    decal(g,storeSign('Pintu belakang · staf','#1E2A55'),2.6,0.3,GX,2.25,zg+0.17);
    ST.box(2.6,0.04,(SL.rows[0]+0.6)-zg,0.2,0xDCE1EE,GX,0.1,(zg+SL.rows[0]+0.6)/2);
    const x0=SL.slots[0].x-0.9, x1=SL.slots[3].x+0.7, za=SL.rows[1]-1.3, zb=SL.rows[0]+1.3;
    ST.box(x1-x0,0.04,zb-za,0.2,0xE2E6F1,(x0+x1)/2,0.1,(za+zb)/2);
    for(const sl of SL.slots) LN.box(0.06,0.012,1.9,0,0xFFFFFF,sl.x+0.6,0.1,sl.z);
    for(const [px,pz] of [[x0+0.1,za+0.1],[x1-0.1,za+0.1],[x0+0.1,zb-0.1],[x1-0.1,zb-0.1]]) TP.box(0.1,2.3,0.1,0.03,MT,px,1.15,pz);
    GLS.box(x1-x0+0.3,0.05,zb-za+0.3,0.02,0xFFFFFF,(x0+x1)/2,2.34,(za+zb)/2); for(const z of [za+0.1,(za+zb)/2,zb-0.1]) TP.box(x1-x0+0.3,0.1,0.1,0.02,MT,(x0+x1)/2,2.28,z); /* atap polikarbonat tembus pandang: motor di bawahnya tetap terlihat dari kamera */ TP.box(x1-x0+0.36,0.14,0.08,0.03,0x2E5BE6,(x0+x1)/2,2.28,zb+0.1);
    decal(g,storeSign('Parkir motor','#2E5BFF'),1.5,0.26,(x0+x1)/2,2.05,zb+0.16);
    const D=SL.door; TP.box(1.1,2.15,0.08,0.03,0xC9D2E8,D.x,1.08+GY,-fz-0.03); TP.box(1.3,0.12,0.12,0.03,0x2E5BE6,D.x,2.25,-fz-0.06); TP.box(0.06,0.06,0.1,0.01,0x5A6178,D.x+0.38,1.05,-fz-0.1);
    decal(g,storeSign('Pintu staf','#1E2A55'),1.0,0.2,D.x,2.5,-fz-0.08,Math.PI);
    for(let z=zg+1.4;z<SL.rows[0];z+=1.6) LN.box(0.1,0.012,0.8,0,0xFFFFFF,GX,0.105,z);
    for(let x=SL.walkX;x>D.x+0.6;x-=1.4) LN.box(0.8,0.012,0.08,0,0xFFFFFF,x-0.4,0.1,SL.walkZ); }
  for(let i=0;i<2;i++) for(let j=0;j<2;j++) for(let l=0;l<(i+j===1?2:1);l++) makePallet_static('crate',R,2,W/2+12.6+i*1.3,GY+l*1.18,fz-3.6-j*1.3,0.9,g);
  /* barisan forklift parkir di stasiun pengisian (dekorasi, seperti referensi) */
  const nPark=s.forks.length>=3?4:3;
  if(prof==='crossdock'){ for(let i=0;i<6;i++){ const hx=W/2+1.6+i*0.95, hz=fz-2.3; TP.box(0.56,0.07,1.1,0.02,0xE5484D,hx,0.1,hz+0.15); TP.box(0.62,0.2,0.22,0.05,0xE5484D,hx,0.22,hz-0.45); TP.add(gCyl(0.03,1.1,6),0x23262F,hx,0.7,hz-0.62,0,1,1,1,0.35,0); TP.box(0.3,0.05,0.05,0.01,0x23262F,hx,1.22,hz-0.82); BB.add(0.9,1.5,hx,hz,0.08); }
    for(let i=0;i<4;i++) addCage(TP,W/2+2+i*1.15,fz-4.9); }
  else if(prof==='robotic'){ for(let i=0;i<nPark+1;i++){ const fx=W/2+1.7+i*1.3, fzp=fz-2.3; forkParts(TP,fx,fzp,0,true,{agv:true,driver:false,body:0xF4F6FB,body2:0xE2E8F0,chassis:0x2E5BFF}); TP.box(0.7,0.03,0.7,0.02,0x22C55E,fx,0.09,fzp-1.0); BB.add(1.4,2.3,fx,fzp+0.1,0.1); }
    for(let i=0;i<2;i++){ const ex=W/2+9+i*2.8; TP.box(0.42,1.3,0.3,0.1,0xF4F6FB,ex+1.4,0.7,fz-2.4); TP.box(0.3,0.36,0.04,0.02,0x22C55E,ex+1.4,1.05,fz-2.24); TP.box(0.1,0.1,0.1,0.02,0x2E5BFF,ex+1.4,1.42,fz-2.4); } }
  else { for(let i=0;i<nPark;i++){ const fx=W/2+1.7+i*1.45, fzp=fz-2.3; forkParts(TP,fx,fzp,0,true,{driver:false,...(prof==='dc'?{}:{})}); TP.box(0.5,0.9,0.3,0.1,0xF4F6FB,fx,0.55,fzp-1.15); TP.box(0.26,0.06,0.03,0.01,0x22C55E,fx,0.82,fzp-0.99); BB.add(1.5,2.4,fx,fzp+0.1,0.1); }
    if(prof==='dc') for(let i=0;i<3;i++) addCage(TP,W/2+2+i*1.15,fz-5.0); }
  ST.box(nPark*1.45+0.6,0.03,3.2,0.1,0xDCEFE5,W/2+1.7+(nPark-1)*1.45/2,0.1,fz-2.5);
  const pkb=[]; for(let row=0;row<2;row++) for(let x=-W/2+1.5;x<W/2-1;x+=2.9){ const z=-fz-6.5-row*6.4;
    LN.box(0.08,0.01,4.8,0,0xFFFFFF,x-1.45,0.1,z);
    if(prof==='dc'){ if(row===0){ if(R()<0.85){ addVan(TP,0xF4F6FB,0x7C3AED,x,z,Math.PI); pkb.push([x,z]); } } else for(let m=0;m<3;m++) if(R()<0.8) addMotor(TP,pick([0x2E5BFF,0xE5484D,0x16A34A,0x23262F],R),x-0.9+m*0.9,z,0); }
    else if(R()<0.72){ addCar(PK,pick([0xF3F5FB,0x2E5BFF,0x9AA4C2,0x3B4A7A,0xE0573B,0x17A090],R),x,z,row?0:Math.PI); pkb.push([x,z]); } }
  /* bayangan lembut parkiran ikut disembunyikan Tampilan Bersih bersama mobil parkir (sebelumnya tertinggal sebagai noda gelap di belakang gedung) */
  { const PB=new BlobBatch(), pg=new THREE.Group(); if(LOOK.real) for(const [x,z] of pkb) PB.add(2.7,5.4,x,z,0.1); else PB.add(W,15,0,-fz-9.7,0.1,true);   /* v82: bayangan per mobil, bukan satu noda biru selebar parkiran */ PB.build(pg); g.add(pg); if(prof!=='dc') View.clutter.push(pg); }
  for(let i=0;i<2;i++) rectLine(LN,W/2+9+i*2.8,fz+2,2.5,7.4,0.1);
  const GL=new Parts(), FC=0xC7CFE6, GRASS=LK(0xE4E9F8,G_LAWN);
  const fence=(x0,z0,x1,z1)=>{const len=Math.hypot(x1-x0,z1-z0), n=Math.ceil(len/2.4), ry=Math.atan2(x1-x0,z1-z0);
    for(let i=0;i<=n;i++){const t=i/n; TP.box(0.08,1.3,0.08,0.02,FC,lerp(x0,x1,t),0.75,lerp(z0,z1,t));}
    TP.add(gR(0.22,0.22,len,0.06),0xE9EDF8,(x0+x1)/2,0.2,(z0+z1)/2,ry); GL.add(gR(0.04,1.0,len,0),0xFFFFFF,(x0+x1)/2,0.82,(z0+z1)/2,ry);};
  { const GX=staffLot(s).GX; fence(xi0+0.3,zi0+0.3,GX-1.7,zi0+0.3); fence(GX+1.7,zi0+0.3,xi1-0.3,zi0+0.3); } fence(xi0+0.3,zi0+0.3,xi0+0.3,zi1-0.3); fence(xi1-0.3,zi0+0.3,xi1-0.3,zi1-0.3);
  if(LOOK.real){ const GX=staffLot(s).GX; for(const [a,b] of [[xi0+0.5,GX-1.7],[GX+1.7,xi1-0.5]]) ST.box(b-a,0.05,2.2,0.3,GRASS,(a+b)/2,0.11,zi0+1.6); } else ST.box(xi1-xi0-1,0.05,2.2,0.6,0xE4E9F8,(xi0+xi1)/2,0.11,zi0+1.6); ST.box(2.2,0.05,zi1-zi0-4,0.6,GRASS,xi0+1.6,0.11,(zi0+zi1)/2); ST.box(2.2,0.05,zi1-zi0-4,0.6,GRASS,xi1-1.6,0.11,(zi0+zi1)/2);
  const tree=(x,z,k)=>{ if(LOOK.real){ R(); realTree(TR,x,z,k,0,s.ox,s.oz); BB.add(k*2.4,k*2.4,x,z,0.1); return; } TR.add(gCyl(0.11,1.0,6),0xB58B63,x,0.6,z);TR.add(gSph(1,10),R()<.5?0x6BC48C:0x5AB47C,x,1.05+k*1.05,z,0,k,k*1.25,k);BB.add(k*2.4,k*2.4,x,z,0.1);};
  const bush=(x,z,k)=>{ if(LOOK.real){ const g=TREE_G[Math.floor(hsh(x+s.ox,z+s.oz)*TREE_G.length)]; if(LEAFY){ treeEmit(leafInto(TR),x,z,k*1.5,'pd',(a,b,q)=>hsh(a+s.ox,b+s.oz,q),true); return; } TR.add(gIco(1),g,x,0.1+k*0.45,z,0,k,k*0.62,k); TR.add(gIco(1),g,x+k*0.45,0.1+k*0.32,z+k*0.2,1,k*0.65,k*0.5,k*0.65); return; } TR.add(gSph(1,8),0x7CCB97,x,0.1+k*0.5,z,0,k,k*0.7,k);};
  for(let x=xi0+3;x<xi1-2;x+=6.5+R()*1.5){ const k=0.7+R()*0.3; if(Math.abs(x-staffLot(s).GX)>3.2) tree(x,zi0+1.6,k); } /* v41: celah untuk pintu belakang */
  for(let z=zi0+6;z<zi1-4;z+=7+R()*2){ tree(xi0+1.6,z,0.7+R()*0.3); tree(xi1-1.6,z,0.7+R()*0.3); }
  for(let x=xi0+6;x<xi1-4;x+=3.3){ const bx=x+R(), bz=zi0+1.6+(R()-.5), bk=0.45+R()*0.2; if(Math.abs(bx-staffLot(s).GX)>3) bush(bx,bz,bk); }
  const gz0=zi0+2.8, gz1=-fz-16.5; if(gz1>gz0){ if(LOOK.real){ /* v76: taman belakang gudang: rumput bertepi beton, setapak, bangku, bunga */ const a=xi0+3.4, b=W/2+5, K=yardKit(ST,TR,BB,null,s.ox,s.oz), zm=(gz0+gz1)/2; ST.box(b-a+0.3,0.05,gz1-gz0+0.3,0,0xD0CCC2,(a+b)/2,0.105,(gz0+gz1)/2); ST.box(b-a,0.06,gz1-gz0,0,GRASS,(a+b)/2,0.115,(gz0+gz1)/2);
      if(gz1-gz0>4){ K.curve([[a+1,zm+0.8],[a+(b-a)*0.25,zm-0.9],[a+(b-a)*0.5,zm+0.9],[a+(b-a)*0.75,zm-0.7],[b-1,zm+0.6]],1.5); for(const t of [0.16,0.42,0.68]){ const x=a+(b-a)*t; K.bench(x,gz1-0.9,Math.PI); K.flowers(x+3,gz1-0.9,2.6,0.9); } for(const t of [0.08,0.2]) K.tree(a+(b-a)*t,zm+(t<0.1?-3:3),0.75,t<0.1?'tb':'mg'); } }
    else ST.box(W+10,0.05,gz1-gz0,1.2,0xE2E7F8,0,0.11,(gz0+gz1)/2); }
  for(let i=0;i<6;i++) tree(-W/2-4+R()*(W+8),zi0+4+R()*Math.max(1,(-fz-17)-(zi0+4)),0.8+R()*0.4);
  /* properti halaman (desain Lumbung): lampu halaman, kontainer bertumpuk, hand pallet di dekat rak */
  { const pole=(x,z,ry)=>{ TP.add(gCyl(0.09,6.4,8),0x9AA3BA,x,3.2,z); TP.box(0.12,0.12,1.3,0.03,0x9AA3BA,x+Math.sin(ry)*0.6,6.35,z+Math.cos(ry)*0.6,ry);
      TP.box(0.5,0.16,0.7,0.05,0xEEF1F8,x+Math.sin(ry)*1.2,6.25,z+Math.cos(ry)*1.2,ry); BB.add(0.7,0.7,x,z,0.1);
      View.lampPts.push([x+Math.sin(ry)*1.2+s.ox,6.1,z+Math.cos(ry)*1.2+s.oz,1]); };
    for(let x=xi0+9;x<xi1-6;x+=19) pole(x,zi0+0.9,0);
    for(let z=zi0+14;z<-fz-2;z+=16) pole(xi1-0.9,z,-Math.PI/2);
    wall(gR(2.5,2.6,6.2,0.08),0xE0702B,-W/2-24,1.36+2.62,fz-8,0,16);
    if(prof!=='crossdock'){ const jx=W/2+7.3, jz=fz-8.4; TP.box(0.56,0.07,1.1,0.02,0xE5484D,jx,0.1,jz); TP.box(0.62,0.2,0.22,0.05,0xE5484D,jx,0.22,jz-0.6); TP.add(gCyl(0.03,1.1,6),0x23262F,jx,0.7,jz-0.77,0,1,1,1,0.35,0); TP.box(0.3,0.05,0.05,0.01,0x23262F,jx,1.22,jz-0.97); BB.add(0.9,1.5,jx,jz,0.08); } }
  { const im=INT.build(1,false); im.material=new THREE.MeshBasicMaterial({vertexColors:true}); im.receiveShadow=false; shell.add(im); }
  { const pm=PK.build(.5); g.add(pm); View.clutter.push(pm); }
  if(GLS.l.length){ const gm2=GLS.build(.15,false); gm2.material=new THREE.MeshStandardMaterial({color:C(0x9DBBFF),roughness:.08,metalness:.25,transparent:true,opacity:.62,emissive:C(0xFFE3B0),emissiveIntensity:0}); g.add(gm2); View.nightMats.push({m:gm2.material,max:0.7}); }
  if(fanPts.length){ const bl=new Parts(); bl.box(0.58,0.02,0.09,0.01,0xD7DCEA,0,0,0); bl.box(0.09,0.02,0.58,0.01,0xD7DCEA,0,0,0);
    const im=new THREE.InstancedMesh(bl.geometry(),stdMat(.5,true),fanPts.length); im.frustumCulled=false; g.add(im); View.spinners.push({mesh:im,pts:fanPts}); }
  if(prof==='cold') View.vapor.push({s,spr:new Sprites(s.bays.length*6,1.0,0xFFFFFF,{additive:false,map:dustTex,order:6})});
  g.add(WP.build(.62,true,RIB)); g.add(TP.build(.6)); shell.add(SHW.build(.62,true,RIB)); shell.add(SHT.build(.6));
  if(SOL.l.length){ const sm=SOL.build(.3,false); sm.material=new THREE.MeshStandardMaterial({map:solarTex(),roughness:.32,metalness:.35}); noTheme(sm); shell.add(sm); }
  if(SHG.l.length){ const sm=SHG.build(.15,false); sm.material=new THREE.MeshStandardMaterial({color:C(0x9DBBFF),roughness:.08,metalness:.25,transparent:true,opacity:.62}); shell.add(sm); }
  if(s.rk) buildRackView(s,g,shell); else buildInterior(s,g,shell); g.add(PL.build(.85)); g.add(ST.build(.85)); g.add(noTheme(LN.build(.9,false))); g.add(TR.build(.8));
  const gm=GL.build(.2,false); gm.material=new THREE.MeshStandardMaterial({color:C(0xFFFFFF),roughness:.2,transparent:true,opacity:.42}); g.add(gm);
  BB.build(g); if(LOOK.real) groundDecals(g,s);
  siteSafety(s,g,shell);   /* v52 */
  if(s.kl) kuliPost(s,g);   /* v60 */
  if(s.lk) lockerRoom(s,g);   /* v61 */
}

/* ---------- binding: record → objek 3D ---------- */
function bindEntities(){
  peoplePools(Store.tables.people.size+Store.tables.trucks.size+48+ST_RIGS()+LIFE_RIGS());   /* v69: +4 checker pabrik & operator timbang */ /* +5 mekanik (v37) +25 motor staf & ojol (v41) +5 operator forklift istirahat (v53) + cadangan + warga stasiun (v47) */
  for(const t of Store.all('trucks')){ const m=makeTruck(t.carrier,{cls:t.cls}); View.sites.get(t.siteId).g.add(m.g); m.g.visible=false; tagRef(m.g,'trucks',t.id);
    const seed=strHash(t.id)%997/97, look={vest:new THREE.Color(t.carrier.cs).getHex(),hat:0x1F2A44,clip:false,civ:true,skin:[0xF0C29C,0xD9A57B,0xB9825A][strHash(t.id)%3],pants:0x2E3550,seed};
    const rig=makePerson(look); View.sites.get(t.siteId).g.add(rig.g);
    View.trucks.set(t.id,{...m,spin:0,steerA:0,o:-1,drv:{rig,phase:seed,ww:0,poseT:0,lx:0,lz:0,lh:0,look}}); }
  for(const f of Store.all('forklifts')){ const fs=Store.get('sites',f.siteId), m=makeForklift(f.role==='reach'||f.role==='jack'||f.role==='drive'?f.role:fs?fs.profile:'general'); View.sites.get(f.siteId).g.add(m.g); tagRef(m.g,'forklifts',f.id); View.forks.set(f.id,{...m,spin:0,steerA:0}); }
  peoplePools(Store.tables.people.size+Store.tables.trucks.size+42); /* +5 mekanik (v37) +25 motor staf & ojol (v41) + cadangan */
  /* v37: satu mekanik per gudang (hanya tampilan), muncul saat aksi "Kirim mekanik" */
  View.mech=new Map(); for(const s of Store.all('sites')){ const look={vest:0x24305E,hat:0xE0393E,clip:false,civ:false,skin:[0xF0C29C,0xD9A57B,0xB9825A][strHash(s.id)%3],pants:0x24305E,seed:strHash(s.id+'m')%997/97};
    const rig=makePerson(look); View.sites.get(s.id).g.add(rig.g); updatePerson(rig,false); View.mech.set(s.id,{rig,look,phase:look.seed,ww:0,poseT:0,lx:0,lz:0,lh:0,on:false,x:0,z:0,h:0,v:0,pose:null,route:null,truck:null}); }
  initForkBreak(); /* v53 */ initFactoryCrew(); /* v69 */
  initStaffMotos(); /* v41 */ initBirds(); /* v42 */ initStation(); /* v47 */ initLife(); /* v77 */ initDesa(); /* v81 */
  for(const p of Store.all('people')){ const m=makePerson(p.look); (p.siteId?View.sites.get(p.siteId).g:scene).add(m.g); if(p.siteId||p.kp) tagRef(m.g,'people',p.id);
    View.people.set(p.id,{rig:m,phase:p.look.seed,ww:0,poseT:0,lx:p.pos.x,lz:p.pos.z,lh:p.heading}); }
  const CP=carPools(Store.tables.cars.size), CV=cityVehPools(Store.tables.cars.size); View.motos=new Map(); View.cveh=new Map();
  for(const c of Store.all('cars')){ if(c.two&&strHash(c.id)%5===0&&View.motos.size<MOTO.max){ View.motos.set(c.id,MOTO.alloc()); continue; }
    const ty0=vehType(c.id), ty=ty0==='motor'&&!c.two?'mpv':ty0, hx='#'+new THREE.Color(c.color).getHexString();   /* v57: mobil yang lajur asalnya tol tidak pernah motor */
    if(ty==='sedan'){ const i=CP.body.alloc(); CP.detail.alloc(); CP.body.color(i,hx); View.cars.set(c.id,i); continue; }   /* v52: ragam kendaraan kota */
    const P=CV[ty], i=P.body.alloc(); P.detail.alloc(); const h=strHash(c.id+'#warna');
    P.body.color(i,ty==='angkot'?ANGKOT_COL[h%ANGKOT_COL.length]:ty==='motor'?MOTOR_COL[h%MOTOR_COL.length]:ty==='pickup'?['#E9EDF4','#1B2340','#8B1E1E','#4B5563'][h%4]:hx); View.cveh.set(c.id,{P,i,ty}); }
  for(const a of STATIC_PALLETS) updatePallet(a,true);
}
const cargoPos=k=>({x:(k%2)?0.44:-0.44,y:0.95,z:1.19-Math.floor(k/2)*1.1});
const DOCK_XRAY=new Set(['prep','reverse','docked','pull','close']);
function palletTarget(p){
  const L=p.location; if(!L) return null;
  if(L.type==='slot'){ const sl=Store.get('slots',L.id); return {parent:View.sites.get(sl.siteId).g,x:sl.x,y:PH+(sl.wrap?0.07:0),z:sl.z,s:0.74,key:'slot:'+L.id}; }
  if(L.type==='hold') return {parent:View.sites.get(p.siteId).g,x:p.holdPos.x,y:GY,z:p.holdPos.z,s:1,key:'hold:'+p.id};
  if(L.type==='rack'){ const r=Store.get('racks',L.id); return {parent:View.sites.get(r.siteId).g,x:r.x,y:PH+r.y+(r.level?0.06:0),z:r.z,s:0.74,key:'rack:'+L.id}; }
  if(L.type==='fork'){ const v=View.forks.get(L.id); return {parent:v.car,x:0,y:0,z:1.18,s:0.74,key:'fork:'+L.id}; }
  if(L.type==='pad'){ const d=Store.get('docks',L.id), st=d&&Store.get('sites',d.siteId); if(!st) return null; return {parent:View.sites.get(st.id).g,x:d.x,y:PH,z:st.kg.padZ,s:0.74,key:'pad:'+L.id}; }   /* v60: palet karung di ujung bak */
  if(L.type==='truck'){ const v=View.trucks.get(L.id), tr=Store.get('trucks',L.id), c=cargoPos(L.index+(tr?cargoOff(tr):0)); return {parent:v.g,x:c.x,y:c.y,z:c.z,s:0.74,key:'truck:'+L.id+':'+L.index}; }
  return null;
}
/* ---------- v42: animasi manusia yang mengalir ----------
   1) Posisi & arah tampilan dihaluskan (langkah simulasi yang jarang di perangkat hemat daya dan belokan tajam tidak lagi patah).
   2) Sendi memakai pegas teredam kritis (solusi tertutup, stabil untuk dt berapa pun): lengan/kepala bergerak dengan percepatan & perlambatan alami.
   3) Jalan: pinggul berayun & miring, badan berputar berlawanan, kepala tetap menatap ke depan, ayunan ikut kecepatan.
   4) Diam: memindah tumpuan berat badan, bernapas, sesekali menoleh. 5) Gerakan khas per aktivitas (menulis, menunjuk, menelepon, mengobrol, memasak, makan). */
function spr(o,k,target,w,dt){ const S=o.userData.sv||(o.userData.sv={}), v0=S[k]||0, e=o.rotation[k]-target, ex=Math.exp(-w*dt), tmp=(v0+w*e)*dt;
  o.rotation[k]=target+(e+tmp)*ex; S[k]=(v0-w*tmp)*ex; }
const sstep=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const nz=(t,a)=>Math.sin(t*0.71+a)*0.5+Math.sin(t*1.37+a*2.3)*0.3+Math.sin(t*0.23+a*4.1)*0.2; /* derau halus per orang */
function animPerson(p,v,dt){
  const m=v.rig; dt=Math.min(dt,0.1);
  if(v.rx==null||Math.hypot(p.pos.x-v.rx,p.pos.z-v.rz)>2.5){ v.rx=p.pos.x; v.rz=p.pos.z; v.rh=p.heading; v.lx=v.rx; v.lz=v.rz; v.lh=v.rh; v.ww=clamp((p.v||0)/0.85,0,1); }
  const kp=1-Math.exp(-dt*16); v.rx+=(p.pos.x-v.rx)*kp; v.rz+=(p.pos.z-v.rz)*kp;
  const dH=angDiff(v.rh,p.heading), maxT=((p.v||0)>0.25?6.5:4.2)*dt; v.rh+=clamp(dH*(1-Math.exp(-dt*10)),-maxT,maxT);
  const dx=v.rx-v.lx, dz=v.rz-v.lz, ds=Math.hypot(dx,dz), turnV=angDiff(v.lh,v.rh)/Math.max(dt,1e-4);
  v.lx=v.rx; v.lz=v.rz; v.lh=v.rh;
  v.phase+=ds/(p.stride||1.3)*Math.PI*2+Math.min(Math.abs(turnV),3)*dt*1.4;
  /* v53: kanal gerak khusus (hanya tampilan), masing-masing dicampur pegas supaya masuk & keluarnya halus:
     stair = naik (+1) / turun (−1) anak tangga, climb = naik/turun tangga kabin (0..1 = posisi dari bawah ke atas),
     pick = membungkuk mengambil/menaruh karton (kedalaman 0..1), carry = membawa kardus di depan dada */
  const kb=1-Math.exp(-dt*7);
  v.stT=lerp(v.stT||0,p.stair?1:0,kb); if(p.stair) v.stD=p.stair;
  v.clT=lerp(v.clT||0,p.climb!=null?1:0,1-Math.exp(-dt*11)); if(p.climb!=null) v.clK=p.climb;
  v.pkT=lerp(v.pkT||0,p.pick!=null?1:0,1-Math.exp(-dt*4)); if(p.pick!=null) v.pkD=p.pick;
  v.caT=lerp(v.caT||0,p.carry?1:0,kb); v.shT=lerp(v.shT||0,p.shoulder?1:0,kb);   /* v60: memanggul karung di bahu kiri (lengan i=1) */
  const moving=clamp((p.v||0)/0.85,0,1), stepTurn=clamp(Math.abs(turnV)/2.2,0,1)*0.45;
  v.ww=lerp(v.ww,Math.max(moving,stepTurn),1-Math.exp(-dt*6));
  const w=v.ww, ph=v.phase, sd=p.look.seed||0, t=performance.now()/1000+sd*7, amp=clamp((p.v||0)/1.15,0.55,1.2)*w;
  const pose=p.pose; v.poseT=lerp(v.poseT,pose&&w<0.3?1:0,1-Math.exp(-dt*3.5)); const q=sstep(v.poseT), P=v.poseT>0.02?(pose||v.lastPose):null; if(pose) v.lastPose=pose;
  const eat=P==='sitchat'&&p.lunch&&p.lunch.phase==='eat';
  m.g.position.set(v.rx,p.y,v.rz); m.g.rotation.y=v.rh;
  const sitQ=(P==='sit'||P==='sitchat')?q:0, idle=(1-w)*(1-sitQ), free=idle*(1-q);
  const ws=nz(t*0.35,sd)*idle, gl=nz(t*0.42,sd+3), breath=Math.sin(t*1.9);
  const Wt=lerp(7,14,w), Wa=lerp(7.5,17,w), Wl=lerp(9,26,w), Wh=6;
  const st=v.stT*w, sUp=(v.stD||1)>0, cl=v.clT, ck=sstep(clamp(v.clK||0,0,1)), pk=v.pkT, pD=v.pkD||0.6, ca=v.caT*(1-pk*0.5), sh=v.shT*(1-pk*0.6);
  /* siklus membungkuk: turun menjangkau (0–0,35) → memegang (–0,5) → mengangkat ke dada (–0,8) → jeda */
  let dn=0; if(pk>0.01){ const e=((t*0.42+sd)%1+1)%1; dn=e<0.35?sstep(e/0.35):e<0.5?1:e<0.8?1-sstep((e-0.5)/0.3):0; dn*=pk; }
  v.hY=lerp(1.0,0.97-0.45*pD,dn); v.hZ=lerp(0.36,0.5,dn);   /* posisi tangan untuk kardus yang dibawa (syncCartons) */
  /* pinggul & badan */
  m.hips.position.y=lerp(0.95+(-0.03+0.04*Math.abs(Math.sin(ph)))*w-0.012*Math.abs(ws),0.5,sitQ)-0.24*pD*dn-0.05*cl*(1-ck); m.hips.position.x=ws*0.035;
  let hipY=0.1*Math.sin(ph)*amp, hipZ=0.05*Math.sin(ph)*w+ws*0.06;
  let toY=-0.16*Math.sin(ph)*amp, toX=0.04*w+0.05*amp+0.012*breath*(1-w), toZ=-hipZ*0.6;
  if(P==='clipboard') toX+=0.07*q; if(P==='push') toX+=0.2*q; if(P==='point') toY+=0.16*q;
  if(P==='look'){ const sc=Math.sin(t*0.55+sd)*q; toY+=0.2*sc; }
  if(P==='chat') toY+=0.1*Math.sin(t*0.5+sd)*q; if(eat) toX+=0.12*q;
  toX+=st*(sUp?0.13:0.04)+cl*0.22+(0.12+0.62*pD*dn)*pk-0.04*ca+0.12*sh; toZ+=0.08*sh; toY*=1-0.6*cl; hipY*=1-0.7*cl;
  spr(m.hips,'y',hipY,Wt,dt); spr(m.hips,'z',hipZ,Wt,dt); spr(m.torso,'y',toY,Wt,dt); spr(m.torso,'x',toX,Wt,dt); spr(m.torso,'z',toZ,Wt,dt);
  m.torso.scale.y=1+0.013*breath*(1-w);
  /* kepala: menahan pandangan ke depan saat berjalan, menoleh santai saat diam */
  let hy=-(toY+hipY)*0.75+gl*0.5*free, hx=0.03*Math.sin(ph*2)*w+0.05*nz(t*0.6,sd+7)*free, hz=0.04*nz(t*0.3,sd+5)*idle;
  let wr=0; /* menulis di clipboard bergantian dengan melihat sekitar */
  if(P==='clipboard'){ wr=sstep((Math.sin(t*0.8+sd)+0.3)*1.6); hx+=lerp(0.12,0.42,wr)*q; hy+=(1-wr)*0.3*Math.sin(t*0.5)*q; }
  if(P==='look') hy+=Math.sin(t*0.55+sd)*0.6*q;
  if(P==='point') hx+=-0.06*q;
  if(P==='chat'||(P==='sitchat'&&!eat)){ hy+=Math.sin(t*0.7+sd)*0.22*q; hx+=Math.max(0,Math.sin(t*2.6))*0.1*q; }
  if(P==='phone'){ hy+=0.22*q; hx+=0.12*q; hz+=0.16*q; }
  if(P==='drink') hx+=-0.22*Math.max(0,Math.sin(t*0.9))*q;
  if(P==='push') hx+=0.32*q;
  let bite=0; if(eat){ const e=((t*0.38+sd)%1+1)%1; bite=e<0.32?sstep(e/0.32):e<0.5?1:e<0.8?1-sstep((e-0.5)/0.3):0; hx+=(0.24-0.12*bite)*q+0.04*Math.sin(t*13)*bite*q; hy*=1-0.6*q; }
  if(P==='sit') hx+=0.1*q;
  hx+=st*(sUp?-0.06:0.16)-0.18*cl+0.28*dn-0.1*pk*(1-dn)+0.1*ca+0.06*sh; hz+=0.2*sh; hy*=1-0.5*cl-0.5*pk;   /* naik melihat ke atas, turun & membungkuk melihat ke bawah */
  spr(m.head,'y',hy,Wh,dt); spr(m.head,'x',hx,Wh,dt); spr(m.head,'z',hz,Wh,dt);
  /* kaki & lengan */
  for(let i=0;i<2;i++){
    const pi=ph+i*Math.PI, side=i?1:-1, rest=Math.max(0,ws*(i?1:-1))*idle;
    let thigh=-0.5*Math.sin(pi)*amp-0.08*rest, knee=(0.06+0.85*Math.max(0,Math.cos(pi))*Math.max(0,Math.sin(pi+1.2)))*amp+0.03+0.22*rest;
    /* anak tangga: kaki yang diayun diangkat tinggi; saat turun, lutut kaki tumpu menekuk menurunkan badan */
    if(st>0.01){ const lift=Math.pow(Math.max(0,Math.cos(pi)),1.4);
      if(sUp){ thigh+=(-0.62*lift-0.12*Math.max(0,Math.sin(pi)))*st; knee+=(1.0*lift+0.3*Math.max(0,Math.sin(pi)))*st; }
      else { thigh+=-0.28*lift*st; knee+=(0.55*lift+0.42*Math.max(0,-Math.sin(pi)))*st; } }
    /* tangga kabin: satu kaki di anak tangga (lurus saat badan naik), kaki lain menyusul */
    if(cl>0.01){ const a=i?[lerp(0.15,-1.05,ck),lerp(0.1,1.45,ck)]:[lerp(-1.2,-0.12,ck),lerp(1.65,0.2,ck)]; thigh=lerp(thigh,a[0],cl); knee=lerp(knee,a[1],cl); }
    /* jongkok-membungkuk mengambil karton: lutut menekuk sesuai kedalaman */
    if(pk>0.01){ thigh+=-0.72*pD*dn; knee+=1.25*pD*dn; }
    spr(m.th[i],'x',lerp(thigh,-1.48,sitQ),Wl,dt); spr(m.kn[i],'x',lerp(knee,1.5,sitQ),Wl,dt); spr(m.an[i],'x',lerp(-(thigh+knee)*0.8,0,sitQ),Wl,dt);
    let shx=0.42*Math.sin(pi)*amp*(1-0.45*st)+0.05*free, elx=-(0.15+0.4*Math.max(0,-Math.sin(pi)))*amp-0.2*(1-w), shz=side*(0.06+0.03*free);
    const L=(x,e,z)=>{ shx=lerp(shx,x,q); elx=lerp(elx,e,q); shz=lerp(shz,side*z,q); };
    if(P==='clipboard'){ if(i===0) L(-0.55,-1.3,-0.12); else L(-0.7,-1.45+0.09*Math.sin(t*9)*wr,-0.2); }
    if(P==='point'){ if(i===1) L(-1.4+0.07*Math.sin(t*2.4),-0.12,0.15); else L(0.08,-0.3,0.06); }
    if(P==='look') L(0.42,-0.95,-0.04); /* tangan di belakang punggung */
    if(P==='sit') L(-0.35,-0.75,0.04);
    if(P==='sitchat'){ if(eat){ if(i===1) L(lerp(-0.55,-1.0,bite),lerp(-0.9,-2.35,bite),-0.14*bite-0.02); else L(-0.55,-0.95,-0.06); }
      else if(i===1){ const g=Math.max(0,Math.sin(t*1.7)); L(-0.6-0.35*g,-1.2,-0.25*g); } else L(-0.4,-0.8,0.04); }
    if(P==='chat'){ const g=Math.max(0,Math.sin(t*1.9+i*2.1)), k=i?1:0.6; L(-0.25-0.5*g*k,-0.8-0.45*g*k,-0.18*g*k); }
    if(P==='phone'){ if(i===1) L(-0.45,-2.55,-0.35); else L(0.12,-1.45,0.36); /* tangan di pinggang */ }
    if(P==='drink'&&i===1){ const g=Math.max(0,Math.sin(t*0.9)); L(-0.55-0.6*g,-1.5-0.85*g,-0.3); }
    if(P==='push'){ const c=i?0.22*Math.sin(t*7.5):0.05*Math.sin(t*3.1); L(-0.95+c*0.3,-0.85+c,-0.08); } /* bekerja dengan tangan: memotong, mengaduk, mendorong */
    /* kanal v53 menimpa ayunan lengan tanpa syarat diam (berlaku juga saat berjalan) */
    const O=(k,x,e,z)=>{ if(k<=0.01) return; shx=lerp(shx,x,k); elx=lerp(elx,e,k); shz=lerp(shz,side*z,k); };
    O(ca,-0.62,-1.25,-0.13);   /* kedua tangan menyangga kardus di depan dada */
    if(i===1) O(sh,-2.35,-1.75,0.32); else O(sh*0.45,0.1,-0.35,0.08);   /* v60: tangan kiri memegang karung di atas bahu, tangan kanan berayun pendek */
    O(pk,lerp(-0.45,-1.1,dn),lerp(-1.35,-0.22,dn),-0.1);   /* menjangkau ke bawah lalu mengangkat ke dada */
    O(cl,i?lerp(-1.75,-1.35,ck):lerp(-2.25,-1.6,ck),i?-0.8:-0.45,-0.08);   /* tiga titik tumpu: kedua tangan memegang pegangan */
    spr(m.sh[i],'x',shx,Wa,dt); spr(m.sh[i],'z',shz,Wa,dt); spr(m.el[i],'x',elx,Wa*1.1,dt);
  }
}
/* ---------- sinkron tiap frame: baca Store → ubah objek 3D ---------- */
/* v37: jas hujan saat hujan/badai. Staf gudang memakai jas hujan kuning keselamatan, sopir biru tua, warga warna acak; topi & kulit tetap */
function coatLook(look,id){ id=id||''; const h=strHash(id), drv=id.startsWith('TRK-'), c=drv?0x2C4A8C:look.civ?[0x2E5BFF,0xE0573B,0x17A090,0xF2C230,0x7C3AED][h%5]:0xF2C230;
  return {...look,vest:c,pants:c===0xF2C230?0xD9AE24:c}; }
/* performa: gudang/toko yang bola pembatasnya (radius 75 m) bersinggungan dengan pandangan kamera */
const _frus=new THREE.Frustum(), _fm4=new THREE.Matrix4(), _fsph=new THREE.Sphere(), _onScr=new Set();
function sitesOnScreen(){ _onScr.clear(); camera.updateMatrixWorld(); _fm4.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); _frus.setFromProjectionMatrix(_fm4);
  for(const s of [...Store.tables.sites.values(),...Store.tables.stores.values()]){ _fsph.center.set(s.ox,0,s.oz); _fsph.radius=75; if(_frus.intersectsSphere(_fsph)) _onScr.add(s.id); }
  return _onScr; }
/* v82: benda bergerak yang (termasuk bayangannya) di luar layar tidak dihitung matriks & posenya. (x,z) dunia, r jari-jari, h tinggi. */
const CAR_OFF=new Set(); let _shR=0; const onView=(x,z,r,h)=>{ _fsph.center.set(x,h/2,z); _fsph.radius=r+h*(0.6+_shR); return View.noCull||_frus.intersectsSphere(_fsph); };
const visUMW=function(f){ if(this.visible) UMW.call(this,f); };
function syncView(dt,now){ const onScreen=sitesOnScreen(); _shR=shadowReach(); View.fr=(View.fr||0)+1;
  for(const t of Store.tables.trucks.values()){ const v=View.trucks.get(t.id), m=v; if(!v.umw){ v.umw=true; m.g.updateMatrixWorld=visUMW; }
    const vis=t.state!=='away'; if(!vis){ m.g.visible=false; if(v.drv.wasOn){ updatePerson(v.drv.rig,false); v.drv.wasOn=false; } continue; }
    { const hg=View.sites.get(t.siteId).g; if(m.g.parent!==hg){ hg.add(m.g); hg.add(v.drv.rig.g); } }   /* v33: truk antar-gudang pindah ke grup gudang barunya */
    m.g.position.set(t.pos.x,GY,t.pos.z); m.g.rotation.y=t.heading;
    const a=ease(t.doorsT)*Math.PI*1.47; for(const d of m.doors){ if(d.userData.tail) d.rotation.x=-ease(t.doorsT)*Math.PI*0.97; else d.rotation.y=-d.userData.s*a; }   /* v60: papan belakang bak jatuh menggantung */
    v.spin+=t.v*(t.rev?-1:1)*dt/0.42; for(const ax of m.axles) ax.userData.spin.rotation.x=v.spin;
    const want=clamp(Math.atan(4.6*(t.path?t.curv:0)),-0.55,0.55); v.steerA=lerp(v.steerA,want,Math.min(1,dt*5)); m.steer.rotation.y=v.steerA;
    /* v50: saat kamera di dalam gudang, truk di dock gudang itu dibuat tembus pandang supaya sorter & area depan tidak tertutup trailer */
    const xr=INV.site&&INV.site===t.site&&DOCK_XRAY.has(t.state)?0.3:1, o=(t.state==='parked'?1:t.presence)*xr;
    if(Math.abs(o-v.o)>0.004){ v.o=o; for(const mt of m.mats){ if(mt.userData.base==null){ mt.userData.base=mt.opacity; mt.userData.bt=mt.transparent; } mt.transparent=mt.userData.bt||o<0.999; mt.opacity=mt.userData.base*o; mt.needsUpdate=true; } }
    { const s=t.site; v.far=!onView(t.pos.x+s.ox,t.pos.z+s.oz,7,4); } m.g.visible=o>0.01&&!v.far;
    m.cabPiv.rotation.y=ease(t.cabDoor||0)*1.2;
    const dv=t.crew, D=v.drv, on=!!(dv&&dv.on); { const w=(ENV.rain||0)>0.35; if(D.wet!==w){ D.wet=w; recolorPerson(D.rig,w?coatLook(D.look,t.id):D.look); } }
    if(on){ if(!D.wasOn){ D.lx=dv.x; D.lz=dv.z; D.lh=dv.h; D.rx=null; }
      /* v53: tangga kabin dengan tiga titik tumpu. Turun juga menghadap kabin (mundur), seperti aturan K3 sopir */
      const ex=dv.ex==='climb', en=dv.en==='climb', ck=(ex||en)?clamp(1-(dv.timer||0)/0.55,0,1):null;
      animPerson({pos:{x:dv.x,z:dv.z},y:0.05+(dv.y||0),heading:ex?t.heading+Math.PI/2:dv.h,v:dv.v,pose:dv.pose,look:D.look,climb:ck==null?null:ex?1-ck:ck},D,dt); }
    if(on||D.wasOn) updatePerson(D.rig,on); D.wasOn=on;
  }
  if(!View.agvDots){ const dg=new THREE.CircleGeometry(0.13,14); dg.rotateX(-Math.PI/2); View.agvDots=new InstPool(dg,new THREE.MeshBasicMaterial({color:C(0x4D8BFF),transparent:true,opacity:0.85,depthWrite:false}),160,{cast:false,receive:false,order:2}); for(let i=0;i<156;i++) View.agvDots.alloc(); }
  { const AD=View.agvDots; let k=0;
    for(const s of SITES()){ if(s.profile!=='robotic') continue; for(const f of s.forks){ const P=f.path; if(!P||k>150) continue; const ci=P.ci, y=(f.pos.y||0)+0.06;
        for(let d=0.9;d<=4.5&&f.s+d<P.len&&k<156;d+=0.6){ const p=samplePath(P,f.s+d); _pm.compose(_pv.set(p.x+s.ox,y+(p.y||0),p.z+s.oz),_pq.identity(),_ps.setScalar(1-d/7)); AD.set(k++,_pm); }
        P.ci=ci; } }
    for(let i=k;i<AD.used;i++) AD.set(i,_hide); AD.used=Math.max(AD.used||0,k); }
  for(const f of Store.tables.forklifts.values()){ const v=View.forks.get(f.id), m=v; if(!v.umw){ v.umw=true; v.st=Store.get('sites',f.siteId)||Store.get('stores',f.siteId); m.g.updateMatrixWorld=visUMW; } v.far=!onView(f.pos.x+v.st.ox,f.pos.z+v.st.oz,3,4); m.g.visible=!v.far;
    m.g.position.set(f.pos.x,PH,f.pos.z); m.g.rotation.y=f.heading; m.car.position.y=f.lift; if(m.stage) m.stage.position.y=Math.max(0,f.lift-1.55); m.car.rotation.x=-0.06*clamp(f.lift/0.2,0,1);
    v.spin+=(f.path?f.v*(f.rev?-1:1):0)*dt/0.22; for(const a of m.axles) a.userData.spin.rotation.x=v.spin;
    const want=f.path?clamp(-Math.atan(1.0*f.curv),-0.7,0.7):v.steerA*0.98; v.steerA=lerp(v.steerA,want,Math.min(1,dt*6)); m.rsteer.rotation.y=v.steerA;
    const ni=f.shiftNow==='malam', em=!!(m.empty&&forkSeatEmpty(f)); if(m.night.visible!==(ni&&!em)||m.day.visible!==(!ni&&!em)){ m.night.visible=ni&&!em; m.day.visible=!ni&&!em; if(m.empty) m.empty.visible=em; }
    m.beacon.material.emissiveIntensity=forkWorking(f)?0.35+0.65*Math.max(0,Math.sin(now/180+f.restIdx)):0.15;
  }
  const wet=(ENV.rain||0)>0.35; let pn=0;
  for(const p of Store.tables.people.values()){ const v=View.people.get(p.id), key=p.look.ver+'|'+wet; if(v.ver!==key){ v.ver=key; recolorPerson(v.rig,wet?coatLook(p.look,p.id):p.look); }
    if(p.siteId&&!onScreen.has(p.siteId)&&v.seen){ v.off=true; continue; } /* performa: staf gudang yang jauh di luar layar tidak dianimasikan; saat terlihat lagi, posisi langsung disamakan */
    /* v82: orang di luar layar disembunyikan (yang membawa barang tetap dihitung karena barangnya menempel di rig); di HP pose dihitung selang-seling */
    if(v.st===undefined) v.st=p.siteId?Store.get('sites',p.siteId)||Store.get('stores',p.siteId)||null:null;
    if(v.seen&&!p.box&&!p.carry&&!p.kl&&!onView(p.pos.x+(v.st?v.st.ox:0),p.pos.z+(v.st?v.st.oz:0),1.2,2)){ if(!v.off2){ v.off2=true; updatePerson(v.rig,false); } continue; }
    if(v.off||v.off2){ v.off=v.off2=false; v.rx=null; v.dt=0; } else if(LOWP&&!INV.site&&v.seen&&((++pn+View.fr)&1)){ v.dt=(v.dt||0)+dt; continue; }
    v.seen=true; const dP=dt+(v.dt||0); v.dt=0;
    if(p.plan==='orderpick'){ const a=p.act&&p.act[0], pal=a&&a.t==='idle'&&a.pose==='pick'?(a.rk?(Store.get('racks',a.rk)||{}).data:Store.get('pallets',a.pal)):undefined;
      /* v53: tinggi palet menentukan seberapa dalam picker membungkuk (1 lapis = jongkok dalam, 3 lapis = hampir tegak) */
      const pk=pal===undefined?null:[1,1,0.55,0.22][Math.min(3,(pal&&pal.layers)||1)];
      animPerson({pos:p.pos,y:p.y,heading:p.heading,v:p.v,pose:p.pose,look:p.look,lunch:p.lunch,pick:pk,carry:!!p.box&&pk==null},v,dP); }
    else if(p.plan==='kuli'){ const a=p.act&&p.act[0], pk=a&&a.t==='idle'&&a.pose==='pick'?0.55:null;   /* v60 */
      animPerson({pos:p.pos,y:p.y,heading:p.heading,v:p.v,pose:pk!=null?null:p.pose,look:p.look,pick:pk,shoulder:p.kl.carry,stair:p.kl.st,stride:0.84},v,dP); }
    else animPerson(p,v,dP);
    updatePerson(v.rig,p.siteId?true:(!CLEAN&&(p.look.seed%1)<WX.density+0.15)); }
  syncCartons(); syncKuli();
  for(const d of Store.tables.docks.values()){ const v=View.docks.get(d.id); const busy=d.doorState==='open', store=!!Store.get('stores',d.siteId), want=busy||(!store&&!WX.night)?1:0; v.open+=(want-v.open)*Math.min(1,dt*2.2);
    const k=1-0.92*v.open; v.door.scale.y=k; v.door.position.y=PH+2.7-1.35*k; v.lamp.material=LAMP[busy?1:0]; }
  for(const sl of Store.tables.slots.values()) View.slots.get(sl.id).visible=!!sl.palletId;
  if(View.spinners.length){ const ang=now*0.012; for(const sp of View.spinners){ sp.pts.forEach((p,i)=>{ _ve.set(0,ang+i*0.7,0); _vq.setFromEuler(_ve); _vm.compose(_vv.set(p[0],p[1],p[2]),_vq,_vs.set(1,1,1)); sp.mesh.setMatrixAt(i,_vm); }); sp.mesh.instanceMatrix.needsUpdate=true; } }
  for(const V of View.vapor){ const s=V.s, S=V.spr; let n=0, any=0;
    for(const b of s.bays){ const dv=View.docks.get(b.id); if(!dv||dv.open<0.3) continue; any=Math.max(any,dv.open);
      for(let k=0;k<6;k++){ const life=((now*0.00045)+k/6+b.i*0.13)%1; S.set(n++,b.x+s.ox+Math.sin(k*2.3+b.i)*0.7,PH+2.2+life*1.4,s.fz+s.oz+0.4+life*1.8,0.5+life*1.4); } }
    S.m.visible=n>0; if(n){ S.m.material.opacity=0.28*any; S.update(n); } }
  if(View.gates) for(const G of View.gates){ const tg=G.site.tgate; if(tg) G.piv.rotation.x=tg.armT*1.35; }
  for(const b of View.barriers){ let want=0;
    if(b.car){ const zx=b.ax==='z'; for(const c of Store.tables.cars.values()){ if(!c.active||c.wait>0||Math.abs((zx?c.x:c.z)-(zx?b.x:b.z))>1.4||Math.abs((zx?c.z:c.x)-(zx?b.z:b.x))>6.5) continue; if(c.paidB||c.v>0.5){ want=1; break; } } }   /* v55: palang lajur mobil terbuka setelah tap kartu */
    else for(const t of Store.tables.trucks.values()){ if(!t.solid) continue; const s=t.site; if(Math.hypot(t.pos.x+s.ox-b.x,t.pos.z+s.oz-b.z)<9&&(t.state==='toll_in'||t.state==='toll_out'||t.v>0.5)){ want=1; break; } }
    b.open+=(want-b.open)*Math.min(1,dt*3); if(b.ax==='z') b.piv.rotation.z=b.dir*b.open*1.35; else b.piv.rotation.x=-b.dir*b.open*1.35; }   /* v57: palang lajur sumbu z (gardu Citeureup) berputar di sumbu z */
  for(const h of View.holds) h.pin.position.y=h.base+(reduceMotion?0:Math.sin(now/1000*2.2+h.ph)*0.16);
  const CP=CARS; for(const c of Store.tables.cars.values()){ const off=CLEAN||!c.active||c.presence<0.3, mi=View.motos.get(c.id), cv=View.cveh.get(c.id), i=View.cars.get(c.id);
    { const hid=off||!onView(c.x,c.z,3,2+(c.y||0)); if(hid){ if(!CAR_OFF.has(c.id)){ CAR_OFF.add(c.id); if(mi!=null) MOTO.set(mi,_hide); else if(cv){ cv.P.body.set(cv.i,_hide); cv.P.detail.set(cv.i,_hide); } else if(i!=null){ CP.body.set(i,_hide); CP.detail.set(i,_hide); } } continue; } CAR_OFF.delete(c.id); }
    if(!off){ _pe.set(c.pitch||0,c.heading,0,'YXZ'); _pq.setFromEuler(_pe); _pe.order='XYZ'; _pm.compose(_pv.set(c.x,0.04+(c.y||0),c.z),_pq,_ps.set(1,1,1)); }   /* v65: tinggi & kemiringan di jembatan layang */
    const M=off?_hide:_pm;
    if(mi!=null) MOTO.set(mi,M); else if(cv){ cv.P.body.set(cv.i,M); cv.P.detail.set(cv.i,M); } else if(i!=null){ CP.body.set(i,M); CP.detail.set(i,M); } }
  for(const s of Store.tables.signals.values()){ const v=View.signals.get(s.id); if(!v) continue;
    const blink=Math.floor(now/550)%2;
    for(const [ax,st] of [['H',s.stateH],['V',s.stateV]]){ const k=st+ax+(st==='F'?blink:''); if(v.last[ax]===k) continue; v.last[ax]=k;
      v.idx[ax].forEach(([i,c])=>SIGPOOL.color(i,(c===0&&st==='R')||(c===1&&(st==='A'||(st==='F'&&blink)))||(c===2&&st==='G')?['#FF4040','#FFB21A','#2BE070'][c]:['#3A1C20','#3A2E18','#16301F'][c])); } }
  /* v82: matriks seluruh adegan cukup dihitung sekali per frame oleh renderer; updatePallet & updatePerson menghitung matriks induknya sendiri */
  /* palet: posisinya ditentukan sepenuhnya oleh field location di data */
  const seen=new Set();
  for(const p of Store.tables.pallets.values()){ seen.add(p.id);
    let v=View.pallets.get(p.id); const T=palletTarget(p); if(!T) continue; const shp=p.packing+'|'+p.layers;
    if(v&&v.shape!==shp){ freePallet(v.mesh); v.mesh.parent&&v.mesh.parent.remove(v.mesh); View.pallets.delete(p.id); v=null; if(sel===p) View.reselect=true; }   /* v48: palet pesanan bertambah, lokasi picking berkurang */
    if(!v){ const mesh=makePallet(p.packing,rng(strHash(p.id)),p.layers,false,p.col); T.parent.add(mesh); mesh.position.set(T.x,T.y,T.z); mesh.scale.setScalar(T.s);
      v={mesh,key:T.key,shape:shp}; View.pallets.set(p.id,v); updatePallet(mesh,true); }
    else if(v.key!==T.key){ T.parent.attach(v.mesh); v.mesh.position.set(T.x,T.y,T.z); v.mesh.scale.setScalar(T.s); v.key=T.key; v.mesh.userData.pallet.dirty=true; }
    let vis=!RP.hide.has(p.id); if(vis&&p.location.type==='truck'){ const t=Store.get('trucks',p.location.id); vis=!!t&&(t.state==='parked'||t.presence>0.98)&&!facHidden(t,p.location.index)&&!View.trucks.get(t.id).far; }
    else if(vis&&p.location.type==='fork'){ const fv=View.forks.get(p.location.id); if(fv&&fv.far) vis=false; }   /* v69: palet muncul di bak satu per satu saat dimuat forklift pabrik; v70: truk datang ke pabrik kosong */
    if(vis!==v.mesh.visible){ v.mesh.visible=vis; v.mesh.userData.pallet.dirty=true; }
    if(p.location.type==='fork'||p.location.type==='truck') v.mesh.userData.pallet.dirty=true;
    { const a=palletSpin(p); if(a!==(v.spin||0)){ v.spin=a; v.mesh.rotation.y=a; v.mesh.userData.pallet.dirty=true; } }
    updatePallet(v.mesh,false);
  }
  for(const [id,v] of View.pallets){ if(!seen.has(id)){ freePallet(v.mesh); v.mesh.parent&&v.mesh.parent.remove(v.mesh); View.pallets.delete(id); } }
  if(View.reselect){ View.reselect=false; applySelVis(sel); }
  syncShells(dt); syncGtp(); syncWraps(dt); syncSorters(dt); syncFactory(dt); syncChocks(); syncRail(dt); syncStation(dt); syncLife(dt); syncBreakdowns(dt,now); syncForkBreak(dt); syncPedSignals(now); syncStaffMotos(dt); syncBirds(dt);
  flushPools();
}
/* ---------- posisi dunia & picking ---------- */
const _wp=new THREE.Vector3();
function worldPos(rec){
  if(!rec) return new THREE.Vector3();
  if(rec.kind==='pallet'){ const v=View.pallets.get(rec.id); if(v){ v.mesh.getWorldPosition(_wp); return new THREE.Vector3(_wp.x,0,_wp.z); } }
  if(rec.kind==='site') return siteHome(rec.idx);
  if(rec.kind==='store') return new THREE.Vector3(rec.ox,0,rec.oz+rec.fz+3);
  if(rec.kind==='factory') return new THREE.Vector3(rec.x0-4,0,(rec.z0+rec.z1)/2+4);
  if(rec.kind==='wpos') return new THREE.Vector3(rec.pos.x,0,rec.pos.z);   /* v69: titik dunia langsung (shot sinematik pabrik)*/
  if(rec.kind==='rack'){ const st=Store.get('sites',rec.siteId); return new THREE.Vector3(rec.x+st.ox,0,rec.z+st.oz+2.2); }
  if(rec.kind==='pod'){ const st=Store.get('sites',rec.siteId); return new THREE.Vector3(rec.x+st.ox,0,rec.z+st.oz+1.2); }
  if(rec.kind==='machine'){ const st=Store.get('sites',rec.siteId); return new THREE.Vector3(rec.x+st.ox,0,rec.z+st.oz+(rec.type==='sorter'?0.6:1.2)); }
  const s=rec.siteId?(Store.get('sites',rec.siteId)||Store.get('stores',rec.siteId)):null, ox=s?s.ox:0, oz=s?s.oz:0;
  return new THREE.Vector3(rec.pos.x+ox,0,rec.pos.z+oz);
}
function siteHome(i){ const s=Store.all('sites')[i]; return new THREE.Vector3(s.ox+1,0,s.oz+s.fz+4.2); }
const ray=new THREE.Raycaster(), ndc=new THREE.Vector2(), groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function setNDC(x,y){ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);}
function groundAt(x,y){setNDC(x,y);const p=new THREE.Vector3();return ray.ray.intersectPlane(groundPlane,p)?p:null;}
ray.layers.enableAll();
function recordAt(x,y){ setNDC(x,y); const hits=ray.intersectObjects(View.pickables,true);
  for(const h of hits){ let o=h.object,vis=true; while(o){ if(!o.visible){vis=false;break;} o=o.parent; } const ref=h.object.userData.ref; if(!vis||!ref) continue;
    if(ref.table==='slots'){ const sl=Store.get('slots',ref.id); if(sl&&sl.palletId) return Store.get('pallets',sl.palletId); continue; }
    const r=Store.get(ref.table,ref.id); if(r) return r; }
  return null; }
/* ---------- visual seleksi ---------- */
const dotsMax=620, dotGeo=new THREE.CircleGeometry(0.17,14).rotateX(-Math.PI/2);
const dots=new THREE.InstancedMesh(dotGeo,new THREE.MeshBasicMaterial({color:0x2E5BFF,transparent:true,opacity:.9,depthWrite:false}),dotsMax);
dots.count=0; dots.renderOrder=3; dots.frustumCulled=false; scene.add(dots);
const destRing=new THREE.Mesh(new THREE.RingGeometry(0.9,1.15,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x2E5BFF,transparent:true,opacity:.9,depthWrite:false})); destRing.visible=false; scene.add(destRing);
let selVis=null, bayVis=null;
function clearSelVis(){ if(selVis&&selVis.parent) selVis.parent.remove(selVis); selVis=null; if(bayVis&&bayVis.parent) bayVis.parent.remove(bayVis); bayVis=null; dots.count=0; destRing.visible=false; }
function makeBayVis(s,d){
  const g=new THREE.Group(); const gl=new THREE.Mesh(planeG,new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false})); gl.scale.set(5.5,1,9); gl.position.set(d.x,0.12,s.zDock); gl.renderOrder=2; g.add(gl);
  const P=new Parts();
  for(const z of [s.zDock-3.4,s.zDock-1.2,s.zDock+1.2,s.zDock+3.6]) for(const k of [-1,1]) P.add(gR(0.9,0.04,0.1,0),0x2E5BFF,d.x+k*0.38,0.14,z,k*0.6);
  const m=P.build(1,false); m.material=new THREE.MeshBasicMaterial({color:0x2E5BFF}); g.add(m);
  const fr=new Parts(); rectLine(fr,d.x,s.zDock,2.9,7.4,0.13,0x2E5BFF); const fm=fr.build(1,false); fm.material=new THREE.MeshBasicMaterial({color:0x2E5BFF}); g.add(fm);
  View.sites.get(s.id).g.add(g); return g;
}
function applySelVis(sel){
  clearSelVis(); if(!sel) return;
  if(sel.kind==='dock'){ bayVis=makeBayVis(sel.site,sel); return; }
  if(sel.kind==='rack'){ selVis=makeBracket(1.5,1.3,1.3); selVis.position.set(sel.x,PH+sel.y,sel.z); View.sites.get(sel.siteId).g.add(selVis); return; }
  if(sel.kind==='machine'){ const st=Store.get('sites',sel.siteId), P=st.sp; selVis=sel.type==='sorter'?makeBracket(P.x1-P.x0+0.9,2.0,1.4):makeBracket(1.7,2.5,2.0);
    selVis.position.set(sel.x,PH,sel.type==='sorter'?sel.z-0.1:sel.z+0.3); View.sites.get(sel.siteId).g.add(selVis); return; }
  if(sel.kind==='pod'){ const v=View.gtp&&View.gtp.get(sel.siteId), r=v&&v.recs.find(q=>q.pd===sel); if(!r) return; selVis=makeBracket(1.25,2.0,1.25); selVis.position.y=-0.93; r.pb.add(selVis); return; }
  const host=sel.kind==='truck'?View.trucks.get(sel.id).g:sel.kind==='forklift'?View.forks.get(sel.id).g:sel.kind==='person'?View.people.get(sel.id).rig.g:sel.kind==='pallet'&&View.pallets.get(sel.id)?View.pallets.get(sel.id).mesh:null;
  if(!host) return;
  const dims={truck:[2.4,3.85,7.3],forklift:[1.25,2.4,2.8],pallet:[1.5,1.5,1.5],person:[0.9,1.95,0.9]}[sel.kind];
  selVis=makeBracket(...dims); if(sel.kind==='forklift') selVis.position.z=0.25; host.add(selVis);
}
const _m4=new THREE.Matrix4();
function drawRoute(pts,site){ let n=0; for(const p of pts){ if(n>=dotsMax) break; _m4.makeTranslation(p.x+site.ox,0.16,p.z+site.oz); dots.setMatrixAt(n++,_m4); } dots.count=n; dots.instanceMatrix.needsUpdate=true; }

/* ---------- lingkungan: waktu (pagi–malam) + cuaca, dibaca dari Store.clock & Store.weather ---------- */
const ENV={mix:0,cur:null,flash:0,nextFlash:4}; let RIPPLE=null, DUST=null, HAZE=null, RAIN=null, LAMPG=null, POOLS_L=null, VLIGHT=null, BEAMS=null;
const LOWPOWER = LOWP; /* temuan #11: satu sumber untuk deteksi perangkat lemah (rumusnya di d_part1) */
const dustTex=canvasTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
const lightTex=canvasTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.2,'rgba(255,255,255,.8)');g.addColorStop(.5,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
/* v47.1: sorot lampu dekat (low beam) dilihat dari atas. Baris atas kanvas = bemper, bawah = ujung jauh (BEAM_L m);
   kanan kanvas = sisi kiri kendaraan (+x lokal, sisi bahu jalan karena lajur kiri). Dua lampu, masing-masing kerucut lembut
   yang lebih lebar dan lebih jauh ke kiri (pola asimetris lalu lintas kiri), gelap tepat di depan bemper, puncak 4–9 m, memudar ±30 m. */
const BEAM_W=12, BEAM_L=34;
const beamTex=canvasTex(128,512,(x,w,h)=>{ const im=x.createImageData(w,h), d=im.data, sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v);}; let mx=0; const I=new Float32Array(w*h);
  for(let py=0;py<h;py++){ const z=(py+0.5)/h*BEAM_L; for(let px=0;px<w;px++){ const X=(px+0.5)/w*BEAM_W-BEAM_W/2; let v=0;
    for(const xl of [0.72,-0.72]){ const dx=X-xl, a=Math.atan2(dx,Math.max(0.05,z)), kerb=a>0, sg=kerb?0.36:0.24, r=Math.hypot(dx,z), reach=kerb?BEAM_L*0.97:BEAM_L*0.72;
      v+=Math.exp(-0.5*(a/sg)*(a/sg))*sm(0.2,2.8,r)*Math.exp(-r/(reach*0.4))*(1-sm(reach*0.55,reach,r)); }
    I[py*w+px]=v; if(v>mx) mx=v; } }
  for(let i=0;i<w*h;i++){ const v=I[i]/mx; d[i*4]=d[i*4+1]=d[i*4+2]=255; d[i*4+3]=Math.round(255*Math.pow(v,0.85)); }
  x.putImageData(im,0,0); });
function makeDust(n,size,ymax,color){
  const S=new Sprites(n,size,color,{additive:false,map:dustTex,order:5}), ph=new Float32Array(n);
  for(let i=0;i<n;i++){ S.set(i,(Math.random()-.5)*110,Math.random()*ymax,(Math.random()-.5)*110,0.6+Math.random()*0.8); ph[i]=Math.random()*6.28; }
  return {S,pts:S.m,pos:S.pos,ph,n,ymax,base:0}; }
function makeRain(n){ const pos=new Float32Array(n*6); for(let i=0;i<n;i++){ const x=(Math.random()-.5)*110, y=Math.random()*30, z=(Math.random()-.5)*110; pos.set([x,y,z,x,y-0.9,z],i*6); }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:C(0xB8C6E2),transparent:true,opacity:0,depthWrite:false})); m.frustumCulled=false; m.visible=false; m.renderOrder=5; scene.add(m); return {m,pos,n}; }
class Sprites{
  constructor(n,size,color,{additive=true,map=lightTex,order=6,colors=false}={}){ this.n=n; this.size=size; this.count=0;
    const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map,color:C(color),transparent:true,opacity:0,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending}),n);
    if(colors) m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);
    m.frustumCulled=false; m.visible=false; m.renderOrder=order; m.count=0; scene.add(m); this.m=m; this.pos=new Float32Array(n*3); this.sc=new Float32Array(n).fill(1); }
  set(i,x,y,z,s=1){ this.pos[i*3]=x; this.pos[i*3+1]=y; this.pos[i*3+2]=z; this.sc[i]=s; }
  color(i,r,g,b){ this.m.instanceColor.setXYZ(i,r,g,b); }
  update(count){ this.count=count; this.m.count=count; const q=camera.quaternion; for(let i=0;i<count;i++){ const s=this.size*this.sc[i]; _vm.compose(_vv.set(this.pos[i*3],this.pos[i*3+1],this.pos[i*3+2]),q,_vs.set(s,s,s)); this.m.setMatrixAt(i,_vm); }
    this.m.instanceMatrix.needsUpdate=true; if(this.m.instanceColor) this.m.instanceColor.needsUpdate=true; }
}
function makeGlowPoints(pts,size,color){ const S=new Sprites(pts.length,size,color); pts.forEach((p,i)=>S.set(i,p[0],p[1],p[2])); S.static=true; return S; }
function initWeatherFX(){
  DUST=makeDust(LOWPOWER?700:1600,0.6,22,0xE8AE68); DUST.base=0.9; HAZE=makeDust(LOWPOWER?40:80,16,9,0xD9944E); HAZE.base=0.2;
  RAIN=makeRain(LOWPOWER?1600:3800);
  { /* v44: riak tetes hujan di tanah sekitar kamera (cincin melebar lalu pudar, warna instance = kecerahan karena blending aditif) */
    const n=LOWPOWER?70:170, pg=new THREE.PlaneGeometry(1,1); pg.rotateX(-Math.PI/2);
    const tex=canvasTex(64,64,(x,w,h)=>{ x.clearRect(0,0,w,h); x.strokeStyle='rgba(255,255,255,.9)'; x.lineWidth=3; x.beginPath(); x.arc(32,32,26,0,7); x.stroke(); x.strokeStyle='rgba(255,255,255,.35)'; x.lineWidth=2; x.beginPath(); x.arc(32,32,17,0,7); x.stroke(); });
    const m=new THREE.InstancedMesh(pg,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xffffff}),n);
    m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3); m.frustumCulled=false; m.visible=false; m.renderOrder=2; scene.add(m);
    RIPPLE={m,n,p:Array.from({length:n},()=>({x:0,z:0,t:Math.random(),life:0.5+Math.random()*0.35}))}; }
  /* v71: lampu milik gudang (elemen ke-4 = 1) ditaruh di depan, supaya di Tampilan Bersih cukup menggambar NLAMP pertama */
  View.lampPts.sort((a,b)=>(b[3]||0)-(a[3]||0)); View.nSiteLamp=View.lampPts.filter(p=>p[3]).length;
  LAMPG=makeGlowPoints(View.lampPts,2.4,0xFFD08A);
  const dockPts=[]; for(const s of [...Store.all('sites'),...Store.all('stores')]) for(const b of s.bays) dockPts.push([b.x+s.ox,PH+3.2,s.fz+0.4+s.oz]);
  View.dockGlow=makeGlowPoints(dockPts,3.2,0xFFE2B0);
  const pg=new THREE.CircleGeometry(4.2,20); pg.rotateX(-Math.PI/2);
  POOLS_L=new THREE.InstancedMesh(pg,new THREE.MeshBasicMaterial({map:lightTex,color:C(0xFFC46B),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}),View.lampPts.length);
  View.lampPts.forEach((p,i)=>POOLS_L.setMatrixAt(i,new THREE.Matrix4().makeTranslation(p[0],p[4]??0.12,p[2]))); POOLS_L.frustumCulled=false; Object.assign(POOLS_L.material,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-16});   /* v73: sedikit di atas trotoar, dulu berebut kedalaman (bergaris/hilang) */ POOLS_L.visible=false; POOLS_L.renderOrder=2; scene.add(POOLS_L);
  VLIGHT=new Sprites(Store.tables.trucks.size*9+(Store.tables.cars.size+Store.tables.forklifts.size)*4,1.0,0xFFFFFF,{colors:true,order:7});
  initSignalLamps();
  const bg=new THREE.PlaneGeometry(BEAM_W,BEAM_L); bg.rotateX(-Math.PI/2); bg.translate(0,0,BEAM_L/2);
  BEAMS=new THREE.InstancedMesh(bg,new THREE.MeshBasicMaterial({map:beamTex,color:C(0xFFF0C8),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}),Store.tables.trucks.size+Store.tables.cars.size);
  BEAMS.frustumCulled=false; BEAMS.visible=false; BEAMS.renderOrder=3; scene.add(BEAMS);
}
/* palet waktu: [jam, warna langit, warna matahari, intensitas, langit hemi, tanah hemi, intensitas hemi, malam] */
const DAYKEYS=[[0,'#0C1226',0x8FA8FF,0.11,0x3A4782,0x141A33,0.17,1],[5.2,'#0F1530',0x8FA8FF,0.11,0x3A4782,0x141A33,0.17,1],[6.2,'#E7D2CF',0xFFAE74,0.42,0xFFD8BC,0x9AA2CC,0.62,0.3],
  [8,'BG',0xFFF2E2,0.48,0xF4F5FF,0xCDD2F2,1.0,0],[12,'BG',0xFFFFFF,0.52,0xF6F7FF,0xCDD2F2,1.04,0],[16,'BG',0xFFE8CA,0.48,0xFFF8F0,0xCDD2F2,1.0,0],
  [18,'#E6C1B6',0xFF9050,0.38,0xFFC2A2,0x949AC6,0.62,0.3],[19.2,'#323A68',0x6F7FD0,0.14,0x5763A6,0x252A4C,0.26,0.9],[24,'#0C1226',0x8FA8FF,0.11,0x3A4782,0x141A33,0.17,1]];
/* v44: palet waktu gaya realistis. Matahari lebih kuat dan cahaya langit lebih lemah (bayangan lebih dalam), cahaya pantul tanah
   kecokelatan, langit/kabut biru keabuan, dan senja jingga yang lebih panjang. Format sama dengan DAYKEYS */
const DAYKEYS_R=[[0,'#0B1126',0xA9BCFF,0.22,0x34437A,0x1A1D2B,0.23,1],[5.2,'#0C132A',0xA9BCFF,0.22,0x34437A,0x1A1D2B,0.23,1],[6.1,'#E6C3A6',0xFFA35E,0.6,0xFFCDA6,0x6E6252,0.46,0.3],
  [7.5,'#D2DCE8',0xFFDDAE,1.3,0xC6D5F0,0x7A6E58,0.42,0],[12,'#C6D8EE',0xFFF1DC,1.55,0xC2D4F2,0x80745C,0.42,0],[16,'#D2D9E5',0xFFDCB0,1.4,0xC8D5F0,0x7E705A,0.41,0],
  [17.6,'#E3BC9C',0xFFA055,0.95,0xE8C8AE,0x6A5846,0.42,0.12],[18.4,'#A97C86',0xF0745C,0.36,0x8E7BA8,0x3A3245,0.36,0.55],[19.3,'#20264A',0x9AA8EE,0.22,0x3E4984,0x1D1F2B,0.25,0.9],[24,'#0B1126',0xA9BCFF,0.22,0x34437A,0x1A1D2B,0.23,1]];
const WXLOOK={clear:{tint:null,amt:0,sun:1,hemi:1,near:230,far:560,dark:0},cloudy:{tint:'#C3C9D6',amt:0.45,sun:0.5,hemi:0.97,near:200,far:480,dark:0.1},
  rain:{tint:'#9DA6B8',amt:0.62,sun:0.3,hemi:0.85,near:80,far:290,dark:0.5},storm:{tint:'#6E778E',amt:0.78,sun:0.18,hemi:0.72,near:55,far:210,dark:0.8},
  fog:{tint:'#DADEE6',amt:0.85,sun:0.42,hemi:1,near:12,far:100,dark:0.5},sandstorm:{tint:'#D7A266',amt:0.86,sun:0.36,hemi:1.05,near:16,far:105,dark:0.4,sky:0xFFD19A,ground:0xC98E55,sunC:0xFFAE63}};
const _ca=new THREE.Color(), _cb=new THREE.Color(), _rm2=new THREE.Matrix4();
function dayAt(h){ const DK=LOOK.real?DAYKEYS_R:DAYKEYS; let i=0; while(i<DK.length-2&&DK[i+1][0]<=h) i++; const A=DK[i], B=DK[i+1], t=clamp((h-A[0])/(B[0]-A[0]),0,1), bg=cssVar('--bg');
  const col=(a,b)=>new THREE.Color(a==='BG'?bg:a).lerp(new THREE.Color(b==='BG'?bg:b),t);
  return {bg:col(A[1],B[1]),sun:new THREE.Color(A[2]).lerp(new THREE.Color(B[2]),t),si:lerp(A[3],B[3],t),hs:new THREE.Color(A[4]).lerp(new THREE.Color(B[4]),t),hg:new THREE.Color(A[5]).lerp(new THREE.Color(B[5]),t),hi:lerp(A[6],B[6],t),n:lerp(A[7],B[7],t)}; }
function envTarget(){ const h=Store.clock.hour, D=dayAt(h), W=WXLOOK[Store.weather.condition]||WXLOOK.clear;
  const bg=D.bg.clone(); if(W.tint){ const tc=new THREE.Color(W.tint).lerp(D.bg,D.n*0.75); bg.lerp(tc,W.amt); }
  const hs=D.hs.clone(), hg=D.hg.clone(), sun=D.sun.clone(); if(W.sky){ hs.lerp(new THREE.Color(W.sky),W.amt*(1-D.n)); hg.lerp(new THREE.Color(W.ground),W.amt*(1-D.n)); sun.lerp(new THREE.Color(W.sunC),W.amt); }
  else if(W.tint){ hs.lerp(new THREE.Color(0xC9CFDA),W.amt*0.5*(1-D.n)); }
  const fr=LOOK.real&&W.near>=200?1.35:1;   /* gaya realistis: kabut cerah lebih jauh supaya sawah & kampung di pinggir kota terlihat */
  return {bg,hs,hg,sun,si:D.si*W.sun,hi:D.hi*W.hemi,fi:(LOOK.real?0.06:0.12)*(1-D.n)*W.sun,near:W.near*fr,far:W.far*fr,n:D.n,lights:Math.max(D.n,W.dark),hour:h}; }
function sunOffset(h){ if(h<5.4||h>19.2) return [-20,52,14]; const t=(h-6)/12, az=lerp(-0.9,0.9,clamp(t,0,1)), el=Math.sin(clamp(t,0,1)*Math.PI); return [Math.sin(az)*-40-6,18+el*36,20+Math.cos(az)*8]; }
function updateWeather(dt,now){
  const T=envTarget(); if(!ENV.cur) ENV.cur={bg:T.bg.clone(),hs:T.hs.clone(),hg:T.hg.clone(),sun:T.sun.clone(),si:T.si,hi:T.hi,fi:T.fi,near:T.near,far:T.far,n:T.n,lights:T.lights};
  const E=ENV.cur, k=1-Math.exp(-dt*1.4);
  E.bg.lerp(T.bg,k); E.hs.lerp(T.hs,k); E.hg.lerp(T.hg,k); E.sun.lerp(T.sun,k); for(const f of ['si','hi','fi','near','far','n','lights']) E[f]+=(T[f]-E[f])*k;
  /* kilat saat badai petir */
  const storm=Store.weather.condition==='storm'; ENV.nextFlash-=dt; if(storm&&ENV.nextFlash<=0){ ENV.flash=1; ENV.nextFlash=5+Math.random()*9; ENV.flash2=0.32; }
  if(ENV.flash2!=null){ ENV.flash2-=dt; if(ENV.flash2<=0){ ENV.flash=Math.max(ENV.flash,0.8); ENV.flash2=null; } }
  ENV.flash=Math.max(0,ENV.flash-dt*5); const fl=ENV.flash*(reduceMotion?0.3:1);
  renderer.setClearColor(_ca.copy(E.bg).lerp(_cb.set(0xEEF2FF),fl*0.6));
  scene.fog.color.copy(E.bg); scene.fog.near=E.near; scene.fog.far=E.far;
  hemi.color.copy(E.hs); hemi.groundColor.copy(E.hg); hemi.intensity=(E.hi+fl*1.2)*LPI; sun.color.copy(E.sun); sun.intensity=E.si*LPI; fill.intensity=E.fi*LPI;
  const so=sunOffset(Store.clock.hour); for(let i=0;i<3;i++) SUN_OFF[i]+=(so[i]-SUN_OFF[i])*k;
  const L=E.lights;
  GFX_U.uEnvK.value=LOOK.real?lerp(1,0.3,E.n):1;   /* v71: badan truk & forklift tidak lagi memantulkan langit siang saat malam */
  for(const nm of View.nightMats) nm.m.emissiveIntensity=nm.max*E.n;
  const lon=L>0.05; LAMPG.m.visible=POOLS_L.visible=lon; const nl=CLEAN?View.nSiteLamp:View.lampPts.length; POOLS_L.count=nl; View.dockGlow.m.visible=lon; LAMPG.m.material.opacity=0.9*L; POOLS_L.material.opacity=0.55*L; View.dockGlow.m.material.opacity=0.75*L;
  if(lon){ LAMPG.update(nl); View.dockGlow.update(View.dockGlow.n); }
  updateSignalLamps(dt,now); updateVehicleLights(L); updateClouds(dt,E);
  { const U=THEME_U.uDark; if(Math.abs(U.value-THEME_U.want)>0.001) U.value+=(THEME_U.want-U.value)*Math.min(1,dt*(reduceMotion?60:3.2)); else U.value=THEME_U.want; }
  /* v44: tanah basah naik ±15 dtk setelah hujan mulai, kering ±2 menit setelah reda; warna langit untuk pantulan genangan */
  { const wt=Store.weather.condition==='rain'||storm?1:0; ENV.wet=ENV.wet||0; ENV.wet+=(wt-ENV.wet)*Math.min(1,dt/(wt>ENV.wet?15:110)); GFX_U.uWet.value=LOOK.real?ENV.wet:0; GFX_U.uSky.value.copy(E.hs).multiplyScalar(0.35+E.hi*0.9); }
  /* hujan */
  const rainAmt=Store.weather.condition==='rain'?1:storm?1.6:0; ENV.rain=(ENV.rain||0)+(rainAmt-(ENV.rain||0))*k;
  const R=RAIN; R.m.visible=ENV.rain>0.02;
  if(R.m.visible){ R.m.material.opacity=Math.min(0.75,0.45*ENV.rain); R.m.material.color.set(E.n>0.5?0x8EA0C8:0xB8C6E2); R.m.position.set(cam.target.x,0,cam.target.z);
    const vy=(storm?30:22)*dt, wx=(storm?7:2)*dt, p=R.pos, act=Math.floor(R.n*Math.min(1,ENV.rain/1.6));
    for(let i=0;i<R.n;i++){ const o=i*6; if(i>=act){ p[o+1]=-50; p[o+4]=-50; continue; } p[o]+=wx; p[o+3]+=wx; p[o+1]-=vy; p[o+4]-=vy;
      if(p[o+4]<0||p[o+1]<-40){ const x=(Math.random()-.5)*110, y=24+Math.random()*8, z=(Math.random()-.5)*110, len=storm?1.3:0.9; p[o]=x; p[o+1]=y; p[o+2]=z; p[o+3]=x-(storm?0.3:0.08); p[o+4]=y-len; p[o+5]=z; }
      if(p[o]>55){ p[o]-=110; p[o+3]-=110; } }
    R.m.geometry.attributes.position.needsUpdate=true; }
  if(RIPPLE){ const P=RIPPLE, on=ENV.rain>0.05&&cam.zoom>0.8&&!reduceMotion; P.m.visible=on;
    if(on){ const span=Math.min(70,120/cam.zoom), act=Math.floor(P.n*Math.min(1,ENV.rain)), br=(ENV.cur.n>0.5?0.35:0.55)*Math.min(1,ENV.rain);
      for(let i=0;i<P.n;i++){ const q=P.p[i]; if(i>=act){ P.m.setMatrixAt(i,_hide); continue; } q.t+=dt/q.life;
        if(q.t>=1){ q.t=0; q.x=cam.target.x+(Math.random()-0.5)*span; q.z=cam.target.z+(Math.random()-0.5)*span; }
        const sc=0.12+q.t*0.75, a=(1-q.t)*(1-q.t)*br; _rm2.makeScale(sc,1,sc); _rm2.setPosition(q.x,0.115,q.z); P.m.setMatrixAt(i,_rm2); P.m.setColorAt(i,_cA.setRGB(a,a,a)); }
      P.m.instanceMatrix.needsUpdate=true; P.m.instanceColor.needsUpdate=true; } }
  /* debu (badai pasir) + kabut tanah */
  const sand=Store.weather.condition==='sandstorm', fog=Store.weather.condition==='fog';
  ENV.mix+=((sand||fog?1:0)-ENV.mix)*k; HAZE.pts.material.color.set(fog?0xE4E8EE:0xD9944E); DUST.pts.material.color.set(0xE8AE68);
  DUST.base=sand?0.9:0; HAZE.base=sand?0.2:fog?0.28:0;
  animDust(dt,now,ENV.mix);
}
const _vm=new THREE.Matrix4(), _vv=new THREE.Vector3(), _vq=new THREE.Quaternion(), _vs=new THREE.Vector3(1,1,1), _ve=new THREE.Euler();
/* v72: letak cahaya lampu per jenis [y depan, z depan, x depan, y belakang, z belakang, x belakang]; motor satu titik di tengah */
const VL_POS={sedan:[0.66,1.98,0.6,0.72,-1.98,0.63],mpv:[0.72,2.15,0.6,0.8,-2.15,0.63],angkot:[0.74,1.98,0.54,0.8,-1.97,0.66],pickup:[0.76,2.6,0.6,0.86,-2.28,0.76],motor:[0.92,0.64,0.03,0.74,-0.86,0.03]};
function updateVehicleLights(L){
  const on=L>0.05; VLIGHT.m.visible=BEAMS.visible=on; if(!on) return;
  let n=0, b=0;
  const put=(x,y,z,r,g,bl)=>{ VLIGHT.set(n,x,y,z); VLIGHT.color(n,r,g,bl); n++; };
  /* lampu belakang: redup saat jalan biasa, terang saat mengerem (v34) */
  const veh=(x,z,h,fy,fz,fx,ry,rz,rx,beam,ls,oy=0)=>{ const s=Math.sin(h), c=Math.cos(h), at=(lx,lz,y,r,g,bl)=>put(x+lx*c+lz*s,y+oy,z-lx*s+lz*c,r,g,bl), tb=ls&&ls.brake?1:0.5;
    at(fx,fz,fy,1,0.95,0.8); at(-fx,fz,fy,1,0.95,0.8); at(rx,rz,ry,tb,0.15*tb,0.12*tb); at(-rx,rz,ry,tb,0.15*tb,0.12*tb);
    if(beam){ _ve.set(0,h,0); _vq.setFromEuler(_ve); _vs.set(beam,1,beam); _vm.compose(_vv.set(x+fz*s,0.06+oy,z+fz*c),_vq,_vs); BEAMS.setMatrixAt(b++,_vm); }
    if(!ls||!ls.truck) return;
    /* sein / hazard (oranye berkedip) dan lampu mundur (putih) */
    if(ls.blinkOn){ for(const sd of [1,-1]) if(ls.turn===sd||ls.hazard){ at(sd*0.92,fz+0.05,1.0,1,0.62,0.08); at(sd*0.965,-3.28,0.82,1,0.62,0.08); } }
    if(ls.rev){ at(0.6,-3.3,0.82,0.95,0.97,1); at(-0.6,-3.3,0.82,0.95,0.97,1); } };
  for(const t of Store.tables.trucks.values()){ if(t.state==='away'||t.presence<0.5) continue; const s=t.site; veh(t.pos.x+s.ox,t.pos.z+s.oz,t.heading,1.0,3.4+truckDz(t),0.68,0.82,-3.26,0.82,(t.state!=='docked'&&t.state!=='store_docked'&&t.state!=='parked')?1:0,LAMP_ST.get(t)); }
  if(!CLEAN) for(const c of Store.tables.cars.values()){ if(!c.active||c.presence<0.3) continue; const q=VL_POS[View.motos.has(c.id)?'motor':(View.cveh.get(c.id)||{}).ty]||VL_POS.sedan; veh(c.x,c.z,c.heading,q[0],q[1],q[2],q[3],q[4],q[5],0.72,LAMP_ST.get(c),c.y||0); }
  for(const f of Store.tables.forklifts.values()){ const s=Store.get('sites',f.siteId)||Store.get('stores',f.siteId); if(!s) continue; const x=f.pos.x+s.ox, z=f.pos.z+s.oz, h=f.heading, sn=Math.sin(h), cs=Math.cos(h);
    put(x+0.3*cs+0.6*sn,0.75,z-0.3*sn+0.6*cs,1,0.95,0.8); put(x-0.3*cs+0.6*sn,0.75,z+0.3*sn+0.6*cs,1,0.95,0.8); }
  VLIGHT.update(n); VLIGHT.m.material.opacity=Math.min(1,0.45+L);
  for(let i=b;i<BEAMS.count;i++) BEAMS.setMatrixAt(i,_hide); BEAMS.instanceMatrix.needsUpdate=true; BEAMS.material.opacity=0.28*L;
}


/* ---------- v38: lampu penyeberang jalan di setiap zebra persimpangan grid ----------
   Dua kepala lampu per zebra (satu di tiap ujung, menghadap ujung seberang). Merah = orang berdiri, hijau = orang berjalan,
   hijau berkedip = jangan mulai menyeberang. Fasenya dari pedPhase() di c_sim.js, jadi sama dengan yang dipatuhi penyeberang. */
let PEDV=null;
function pedIconTex(walk){ return canvasTex(64,64,(x,w,h)=>{ x.fillStyle='#0E1120'; x.fillRect(0,0,w,h); x.fillStyle=walk?'#3BE38A':'#FF4545'; x.strokeStyle=x.fillStyle; x.lineCap='round'; x.lineWidth=6;
  x.beginPath(); x.arc(32,13,6,0,7); x.fill();
  if(walk){ x.beginPath(); x.moveTo(31,22); x.lineTo(28,38); x.lineTo(20,54); x.moveTo(28,38); x.lineTo(38,52); x.moveTo(30,26); x.lineTo(20,34); x.moveTo(30,26); x.lineTo(41,31); x.stroke(); }
  else { x.beginPath(); x.moveTo(32,22); x.lineTo(32,40); x.moveTo(27,40); x.lineTo(27,56); x.moveTo(37,40); x.lineTo(37,56); x.moveTo(25,25); x.lineTo(22,39); x.moveTo(39,25); x.lineTo(42,39); x.stroke(); x.fillRect(24,22,16,18); } }); }
function buildPedSignals(){ const P=new Parts(), heads=[]; const o=ROAD/2+1.6, a=ROAD/2+0.9, out=1.5;
  for(const sg of Store.all('signals')){ if(sg.z===ZHW) continue; const j=[...JUNC.values()].find(q=>Math.abs(q.x-sg.x)<1&&Math.abs(q.z-sg.z)<1); if(!j) continue;
    for(const side of ['N','E','S','W']){ if(!ARM(sg.x,sg.z,side)) continue; /* v79: lengan tanpa jalan tidak punya zebra */ const ax=ZEB_AX[side];
      for(const e of [-1,1]){ let px,pz,ry;
        if(side==='N'||side==='S'){ const zz=sg.z+(side==='N'?-(o+out):(o+out)); px=sg.x+e*a; pz=zz; ry=e>0?-Math.PI/2:Math.PI/2; }
        else { const xx=sg.x+(side==='W'?-(o+out):(o+out)); px=xx; pz=sg.z+e*a; ry=e>0?Math.PI:0; }
        P.add(gCyl(0.05,2.7,6),0x3B4466,px,1.35,pz); P.add(gR(0.36,0.7,0.2,0.05),0x1E2230,px,2.42,pz,ry);
        heads.push({sg,ax,x:px+Math.sin(ry)*0.105,z:pz+Math.cos(ry)*0.105,ry}); } } }
  const pm=P.build(.6); pm.castShadow=true; scene.add(pm); View.clutter.push(pm);
  const mk=walk=>{ const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.32,0.32),new THREE.MeshBasicMaterial({map:pedIconTex(walk)}),heads.length); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(heads.length*3).fill(0.2),3); m.frustumCulled=false; scene.add(m); View.clutter.push(m); return m; };
  const R=mk(false), G=mk(true), M4=new THREE.Matrix4(), Q=new THREE.Quaternion(), E=new THREE.Euler(), V=new THREE.Vector3(), S=new THREE.Vector3(1,1,1);
  heads.forEach((h,i)=>{ E.set(0,h.ry,0); Q.setFromEuler(E); M4.compose(V.set(h.x,2.58,h.z),Q,S); R.setMatrixAt(i,M4); M4.compose(V.set(h.x,2.26,h.z),Q,S); G.setMatrixAt(i,M4); });
  PEDV={heads,R,G,last:new Map()}; }
function syncPedSignals(now){ if(!PEDV||CLEAN) return; const blink=Math.floor(now/400)%2; let dirty=false;
  PEDV.heads.forEach((h,i)=>{ const ph=pedPhase(h.sg,h.ax), key=ph.off?'o':ph.flash?(blink?'f1':'f0'):ph.walk?'w':'r'; if(PEDV.last.get(i)===key) return; PEDV.last.set(i,key); dirty=true;
    const r=key==='r'?1:0.16, g=key==='w'||key==='f1'?1:0.16; PEDV.R.setColorAt(i,_cA.setRGB(r,r,r)); PEDV.G.setColorAt(i,_cA.setRGB(g,g,g)); });
  if(dirty){ PEDV.R.instanceColor.needsUpdate=PEDV.G.instanceColor.needsUpdate=true; } }
/* ---------- v37: tampilan truk mogok: mekanik berjalan, asap dari gril, segitiga pengaman ---------- */
let BKFX=null;
function syncBreakdowns(dt,now){ if(!View.mech) return;
  if(!BKFX){ BKFX={smoke:new Sprites(60,1.0,0x8E93A3,{additive:false,map:dustTex,order:6}),tri:new Map()}; }
  let ns=0; const tk=now/1000;
  for(const s of Store.all('sites')){ const M=View.mech.get(s.id), t=s.trucks.find(x=>x.broken&&x.state==='docked'), B=t&&t.broken;
    /* segitiga pengaman di depan-kiri kabin */
    let tri=BKFX.tri.get(s.id); if(t&&!tri){ tri=new THREE.Mesh(new THREE.ConeGeometry(0.32,0.5,3),new THREE.MeshStandardMaterial({color:0xE5484D,emissive:C(0x4A0A0A)})); View.sites.get(s.id).g.add(tri); BKFX.tri.set(s.id,tri); }
    if(tri){ tri.visible=!!t; if(t){ const p=tLocal(t,1.55,4.5+truckDz(t)); tri.position.set(p.x,0.3,p.z); tri.rotation.y=t.heading; } }
    /* asap tipis dari gril sampai mekanik mulai bekerja */
    if(t&&!(B.mech&&B.t-B.mechAt>30)) for(let k=0;k<6&&ns<60;k++){ const life=((tk*0.35)+k/6)%1, g=tLocal(t,0.2*Math.sin(k*2.1),3.55+truckDz(t)+life*0.6);
      BKFX.smoke.set(ns++,g.x+s.ox+Math.sin(tk+k)*0.25*life,1.25+life*2.6,g.z+s.oz,0.5+life*1.6); }
    /* mekanik: berjalan dari ujung barat trotoar halaman ke depan kabin, memeriksa mesin, lalu pulang */
    const want=!!(t&&B.mech);
    if(want&&(!M.on||M.truck!==t)){ const st={x:s.walkX,z:s.walkZ}, f=tLocal(t,0.35,4.25+truckDz(t)); Object.assign(M,{on:true,truck:t,x:st.x,z:st.z,lx:st.x,lz:st.z,route:[{x:f.x,z:s.walkZ},f],pose:null,leaving:false}); }
    if(!want&&M.on&&!M.leaving){ M.leaving=true; M.pose=null; M.route=[{x:M.x,z:s.walkZ},{x:s.walkX,z:s.walkZ}]; }
    if(!M.on) continue;
    if(M.route&&M.route.length){ const g=M.route[0], dx=g.x-M.x, dz=g.z-M.z, d=Math.hypot(dx,dz), sp=1.5*dt;
      if(d<=sp){ M.x=g.x; M.z=g.z; M.route.shift(); } else { M.x+=dx/d*sp; M.z+=dz/d*sp; M.h=Math.atan2(dx,dz); } M.v=1.5; M.pose=null; }
    else { M.v=0; if(M.leaving){ M.on=false; updatePerson(M.rig,false); continue; } M.h=t.heading+Math.PI; M.pose=B.t-B.mechAt>25?'look':'clipboard'; }
    animPerson({pos:{x:M.x,z:M.z},y:0.05,heading:M.h,v:M.v,pose:M.pose,look:M.look},M,dt); updatePerson(M.rig,true); }
  BKFX.smoke.m.visible=ns>0; if(ns){ BKFX.smoke.m.material.opacity=0.32; BKFX.smoke.update(ns); } }
/* ---------- v41: pekerja datang & pulang naik motor, ojol antar makanan ke kantin (hanya tampilan) ----------
   Jadwal dihitung dari Store.clock.hour (tanpa RAND), jadi sidik jari simulasi tidak berubah dan putar ulang ikut benar.
   Per gudang 8 motor staf (4 shift pagi, 4 shift malam) parkir di belakang kantin. Pagi datang ±05.42–05.57 dan pulang ±18.04,
   malam datang ±17.42 dan pulang ±06.04. Saat jam melompat (ganti mode waktu, putar ulang) keadaan langsung disamakan tanpa animasi. */
const SM={on:false,lastH:null,sites:[]};
const SM_IN={pagi:5.70,malam:17.70}, SM_OUT={pagi:18.06,malam:6.06};
const SM_JACKET=[0x1E2A55,0x6B7280,0x9A3412,0x14532D,0x312E81,0x7C2D12,0x334155,0x0F766E], SM_HELM=[0xF4F6FB,0x111827,0xE5484D,0x2E5BFF,0xF2C230], SM_BIKE=[0x111827,0xE5484D,0xF4F6FB,0x2E5BFF,0x9AA3BA,0x16A34A];
const smWin=(h,a,b)=>a<b?(h>=a&&h<b):(h>=a||h<b);
function smPools(){ if(SM.pool) return; const B=new Parts();
  B.box(0.3,0.34,1.22,0.12,0xFFFFFF,0,0.58,0); B.box(0.27,0.12,0.6,0.05,0x23262F,0,0.84,-0.14); B.box(0.34,0.2,0.24,0.05,0xFFFFFF,0,0.98,0.5);
  B.box(0.64,0.05,0.05,0.02,0x23262F,0,1.12,0.42); B.box(0.14,0.08,0.05,0.02,0xFFF6D8,0,0.98,0.63); B.box(0.16,0.06,0.04,0.01,0xE5484D,0,0.8,-0.64);
  for(const lz of [0.6,-0.56]) B.add(gWheelLo(),0x1B1E27,0,0.3,lz,0,0.45,0.9,0.9);
  const n=Store.tables.sites.size; SM.pool=new InstPool(B.geometry(),gloss(stdMat(.45,true),0.3,0.7),n*8,{color:true});
  const O=new Parts(); O.box(0.3,0.34,1.22,0.12,0x16A34A,0,0.58,0); O.box(0.27,0.12,0.6,0.05,0x23262F,0,0.84,-0.14); O.box(0.34,0.2,0.24,0.05,0x16A34A,0,0.98,0.5);
  O.box(0.64,0.05,0.05,0.02,0x23262F,0,1.12,0.42); O.box(0.14,0.08,0.05,0.02,0xFFF6D8,0,0.98,0.63); for(const lz of [0.6,-0.56]) O.add(gWheelLo(),0x1B1E27,0,0.3,lz,0,0.45,0.9,0.9);
  O.box(0.52,0.46,0.5,0.06,0x16A34A,0,1.16,-0.6); O.box(0.54,0.08,0.52,0.02,0xF4F6FB,0,1.42,-0.6); O.box(0.53,0.1,0.06,0.01,0xF4F6FB,0,1.16,-0.34);
  SM.opool=new InstPool(O.geometry(),gloss(stdMat(.45,true),0.3,0.7),n); }
function smRig(look){ const rig=makePerson(look); return {rig,look,phase:look.seed,ww:0,poseT:0,lx:0,lz:0,lh:0,busy:false}; }
function initStaffMotos(){ smPools(); SM.sites=[]; let si=0;
  for(const s of Store.all('sites')){ const L=staffLot(s), g=View.sites.get(s.id).g, h=strHash(s.id), bikes=[];
    for(let k=0;k<8;k++){ const sh=k<4?'pagi':'malam', kk=k%4, i=SM.pool.alloc(); SM.pool.color(i,'#'+new THREE.Color(SM_BIKE[(h+k*3)%SM_BIKE.length]).getHexString());
      bikes.push({i,slot:L.slots[k],ta:(SM_IN[sh]+kk*0.06+si*0.013)%24,td:(SM_OUT[sh]+kk*0.05+si*0.011)%24,st:'away',an:null,x:0,z:0,h:0,
        look:{vest:SM_JACKET[(h+k)%SM_JACKET.length],hat:SM_HELM[(h+k*2)%SM_HELM.length],pants:0x2A2F3D,skin:[0xF0C29C,0xD9A57B,0xB9825A,0xE7B48D][(h+k)%4],clip:false,civ:true,seed:(h%97+k*13)/9}}); }
    const rigs=[]; for(let r=0;r<4;r++){ const R=smRig(bikes[r].look); g.add(R.rig.g); updatePerson(R.rig,false); rigs.push(R); }
    const oj=smRig({vest:0x16A34A,hat:0x16A34A,pants:0x23262F,skin:0xD9A57B,clip:false,civ:true,seed:h%53/7}); g.add(oj.rig.g); updatePerson(oj.rig,false);
    SM.sites.push({s,L,g,bikes,rigs,oj,ob:{i:SM.opool.alloc(),an:null},si}); si++; }
  SM.on=true; }
/* rute: daftar titik; kecepatan v, melambat di 2,5 m terakhir. Mengembalikan true bila sudah sampai */
function smMove(o,route,v,dt){ const g=route[0]; if(!g) return true; const dx=g.x-o.x, dz=g.z-o.z, d=Math.hypot(dx,dz);
  let left=d; for(let i=1;i<route.length;i++) left+=Math.hypot(route[i].x-route[i-1].x,route[i].z-route[i-1].z);
  const sp=Math.max(0.9,Math.min(v,left*1.6))*dt; if(d<=sp){ o.x=g.x; o.z=g.z; route.shift(); } else { o.x+=dx/d*sp; o.z+=dz/d*sp; o.hw=Math.atan2(dx,dz); }
  o.h=lerpAngle(o.h,o.hw??o.h,Math.min(1,dt*7)); o.v=sp/Math.max(dt,1e-4); return !route.length; }
function smArrivePath(L,b){ return [{x:L.GX,z:L.zg+0.4},{x:L.GX,z:b.slot.z},{x:b.slot.x,z:b.slot.z}]; }
function smWalkPath(L,b){ const D=L.lk||L.door; return [{x:b.slot.x+0.15,z:b.slot.z+0.75},{x:L.walkX,z:b.slot.z+0.75},{x:L.walkX,z:L.walkZ},{x:D.x,z:L.walkZ},{x:D.x,z:D.z}]; }
function smFreeRig(S){ return S.rigs.find(r=>!r.busy); }
function smDrawPerson(R,o,y,pose,dt,seated){ animPerson({pos:{x:o.x,z:o.z},y,heading:o.h,v:seated?0:o.v,pose,look:R.look},R,dt); updatePerson(R.rig,true);
  if(seated){ const b=palletPools().blob; b.set(R.rig.blobI,_hide); b.set(R.rig.blobI2,_hide); } }
function syncStaffMotos(dt){ if(!SM.on) return; const h=Store.clock.hour; let dh=SM.lastH==null?99:h-SM.lastH; if(dh<-12) dh+=24; if(dh>12) dh-=24;
  const jump=SM.lastH==null||dh<-1e-5||dh>0.2; SM.lastH=h;
  for(const S of SM.sites){ const L=S.L, ox=S.s.ox, oz=S.s.oz;
    for(const b of S.bikes){ const want=smWin(h,b.ta,b.td);
      if(jump&&b.an){ if(b.R){ b.R.busy=false; updatePerson(b.R.rig,false); b.R=null; } b.an=null; }
      if(jump) b.st=want?'parked':'away';
      else if(!b.an&&want&&b.st==='away'){ const R=smFreeRig(S); if(R){ R.busy=true; b.R=R; recolorPerson(R.rig,b.look); R.look=b.look; b.an={k:'ride',route:smArrivePath(L,b),t:0}; b.st='arrive'; b.x=L.out.x; b.z=L.out.z; b.h=0; b.hw=0; } } /* tidak ada rig bebas: tunggu giliran (frame berikutnya), jangan muncul tiba-tiba */
      else if(!b.an&&!want&&b.st==='parked'){ const R=smFreeRig(S); if(R){ R.busy=true; b.R=R; recolorPerson(R.rig,b.look); R.look=b.look; const w=smWalkPath(L,b).reverse(); b.p={x:w[0].x,z:w[0].z,h:Math.PI,v:0}; w.shift(); b.an={k:'walk',route:w,t:0}; b.st='leave'; } }
      const A=b.an;
      if(A){ A.t+=dt;
        if(b.st==='arrive'){
          if(A.k==='ride'){ if(smMove(b,A.route,4.6,dt)){ b.h=b.slot.h; A.k='off'; A.t=0; } smDrawPerson(b.R,{x:b.x-Math.sin(b.h)*0.12,z:b.z-Math.cos(b.h)*0.12,h:b.h,v:0},0.36,'sit',dt,true); }
          else if(A.k==='off'){ const P={x:b.slot.x+0.15,z:b.slot.z+0.75,h:Math.PI/2,v:0}; if(!b.p) b.p=P; smDrawPerson(b.R,b.p,GY,null,dt,false); if(A.t>0.8){ A.k='walk'; A.route=smWalkPath(L,b); A.route.shift(); } }
          else if(A.k==='walk'){ if(smMove(b.p,A.route,1.35,dt)){ b.R.busy=false; updatePerson(b.R.rig,false); b.R=null; b.an=null; b.p=null; b.st='parked'; } else smDrawPerson(b.R,b.p,GY,null,dt,false); } }
        else if(b.st==='leave'){
          if(A.k==='walk'){ if(smMove(b.p,A.route,1.35,dt)){ A.k='on'; A.t=0; } smDrawPerson(b.R,b.p,GY,null,dt,false); }
          else if(A.k==='on'){ smDrawPerson(b.R,{x:b.x-Math.sin(b.h)*0.12,z:b.z-Math.cos(b.h)*0.12,h:b.h,v:0},0.36,'sit',dt,true); if(A.t>0.9){ A.k='ride'; A.route=[{x:L.GX,z:b.slot.z},{x:L.GX,z:L.zg+0.4},{x:L.out.x,z:L.out.z}]; } }
          else if(A.k==='ride'){ if(smMove(b,A.route,4.6,dt)){ b.R.busy=false; updatePerson(b.R.rig,false); b.R=null; b.an=null; b.p=null; b.st='away'; } else smDrawPerson(b.R,{x:b.x-Math.sin(b.h)*0.12,z:b.z-Math.cos(b.h)*0.12,h:b.h,v:0},0.36,'sit',dt,true); } } }
      if(b.st==='parked'&&!b.an){ b.x=b.slot.x; b.z=b.slot.z; b.h=b.slot.h; }
      if(b.st==='away'&&!b.an) SM.pool.set(b.i,_hide);
      else { _pe.set(0,b.h,0); _pq.setFromEuler(_pe); _pm.compose(_pv.set(b.x+ox,GY,b.z+oz),_pq,_ps.set(1,1,1)); SM.pool.set(b.i,_pm); } }
    /* ojol: muncul tiap awal gelombang makan (12.00, 12.30, 00.00, 00.30), antar ke sisi timur kantin, serah terima, lalu pergi */
    const O=S.ob; if(!jump&&!O.an&&dh>0) for(const t0 of [12,12.5,0,0.5]){ const t=(t0+0.01+S.si*0.004)%24, prev=(h-dh+24)%24; if(smWin(t,prev,h)||(prev<=t&&t<h)){
        O.an={k:'ride',route:[{x:L.GX,z:L.zg+0.4},{x:L.GX,z:L.CZ-3.7},{x:L.ojol.x,z:L.CZ-3.0},{x:L.ojol.x,z:L.ojol.z}],t:0}; O.x=L.out.x; O.z=L.out.z; O.h=0; O.hw=0; break; } }
    if(jump&&O.an){ O.an=null; updatePerson(S.oj.rig,false); }
    if(O.an){ const A=O.an; A.t+=dt;
      if(A.k==='ride'){ if(smMove(O,A.route,4.2,dt)){ A.k='give'; A.t=0; } smDrawPerson(S.oj,{x:O.x-Math.sin(O.h)*0.12,z:O.z-Math.cos(O.h)*0.12,h:O.h,v:0},0.36,'sit',dt,true); }
      else if(A.k==='give'){ smDrawPerson(S.oj,{x:O.x-0.55,z:O.z+0.2,h:-Math.PI/2,v:0},GY,A.t<6?'point':null,dt,false); if(A.t>7.5){ A.k='back'; A.route=[{x:L.ojol.x,z:L.CZ-3.0},{x:L.GX,z:L.CZ-3.7},{x:L.GX,z:L.zg+0.4},{x:L.out.x,z:L.out.z}]; } }
      else if(A.k==='back'){ if(smMove(O,A.route,4.2,dt)){ O.an=null; updatePerson(S.oj.rig,false); } else smDrawPerson(S.oj,{x:O.x-Math.sin(O.h)*0.12,z:O.z-Math.cos(O.h)*0.12,h:O.h,v:0},0.36,'sit',dt,true); } }
    if(O.an){ _pe.set(0,O.h,0); _pq.setFromEuler(_pe); _pm.compose(_pv.set(O.x+ox,GY,O.z+oz),_pq,_ps.set(1,1,1)); SM.opool.set(O.i,_pm); } else SM.opool.set(O.i,_hide); } }
/* status untuk UI & sinematik */
function staffMotoInfo(s){ const S=SM.sites.find(x=>x.s===s); if(!S) return null; return {parked:S.bikes.filter(b=>b.st==='parked').length,moving:S.bikes.filter(b=>b.an).length,ojol:!!S.ob.an,ojolGive:S.ob.an&&S.ob.an.k==='give',S}; }
/* ---------- v42: burung (hanya tampilan) ----------
   Kawanan burung terbang berputar di atas kota (lintasan angka delapan, kepak & melayang bergantian, miring saat berbelok)
   dan merpati di halaman tiap gudang: berjalan sambil mematuk dekat kantin dan Pos Sopir, bertengger di balok kanopi kantin,
   lalu kabur beterbangan bila orang, sopir, forklift, truk, atau motor mendekat. Malam & hujan: kawanan kota pulang, merpati bertengger. */
const BIRD={on:false,t:0,pool:null,wing:null,flocks:[],groups:[],n:0};
const PIGEON=[0x8E96A8,0x9AA0AE,0x7A8193,0xD9DCE4,0x8B7563,0x6E7486], SWIFT=[0x3A3F4F,0x4A4038,0x2E3242];
const _bm=new THREE.Matrix4(), _wm=new THREE.Matrix4(), _wq=new THREE.Quaternion(), _we=new THREE.Euler(0,0,0,'YXZ'), _wv=new THREE.Vector3(), _wo=new THREE.Vector3(), _w1=new THREE.Vector3(1,1,1);
function birdPools(N){ if(BIRD.pool) return; const B=new Parts();
  B.add(gSph(1,10),0xFFFFFF,0,0,0,0,0.11,0.1,0.2); B.add(gSph(0.07,8),0xFFFFFF,0,0.085,0.15); B.add(gSph(0.05,6),0x6E9C8C,0,0.05,0.12);
  B.add(gCone(0.022,0.07,6),0x5B5550,0,0.075,0.23,0,1,1,1,Math.PI/2,0); B.box(0.1,0.02,0.13,0.01,0xFFFFFF,0,0.02,-0.22);
  for(const x of [-0.035,0.035]){ B.add(gSph(0.012,5),0x1B1E27,x+Math.sign(x)*0.025,0.1,0.18); B.box(0.015,0.07,0.015,0,0xC86A6A,x,-0.11,0.02); }
  const W=new Parts(); W.box(0.27,0.018,0.15,0.008,0xFFFFFF,0.135,0,0); W.box(0.12,0.012,0.11,0.006,0xFFFFFF,0.3,0,-0.03); W.box(0.2,0.02,0.03,0,0x3A3F4F,0.16,0.005,-0.055);
  BIRD.pool=new InstPool(B.geometry(),gloss(stdMat(.75,true),0.2,0.85),N,{color:true,cast:false});
  const wm=gloss(stdMat(.8,true),0.2,0.85); wm.side=THREE.DoubleSide; BIRD.wing=new InstPool(W.geometry(),wm,N*2,{color:true,cast:false}); }
function mkBird(col,scale){ const i=BIRD.pool.alloc(), w0=BIRD.wing.alloc(), w1=BIRD.wing.alloc(), hex='#'+new THREE.Color(col).getHexString(); BIRD.pool.color(i,hex); BIRD.wing.color(w0,hex); BIRD.wing.color(w1,hex);
  return {i,w0,w1,sc:scale,x:0,y:0,z:0,h:0,pitch:0,roll:0,flap:0,fp:Math.random()*6,glide:Math.random()*9,peck:0,vis:false}; }
function drawBird(b,wingA){ if(!b.vis){ BIRD.pool.set(b.i,_hide); BIRD.wing.set(b.w0,_hide); BIRD.wing.set(b.w1,_hide); return; }
  _we.set(b.pitch,b.h,b.roll); _wq.setFromEuler(_we); _bm.compose(_wv.set(b.x,b.y,b.z),_wq,_wo.set(b.sc,b.sc,b.sc)); BIRD.pool.set(b.i,_bm);
  const fo=1-clamp(b.open??1,0,1); for(const k of [0,1]){ const sd=k?1:-1; _we.set(0,sd*fo*1.35,sd*wingA*(1-fo*0.85),'YZX'); _wq.setFromEuler(_we); /* sayap terlipat ke belakang saat tidak terbang */ _wm.compose(_wv.set(sd*0.07,0.06,0.03),_wq,_wo.set(sd,1,1)); _wm.premultiply(_bm); BIRD.wing.set(k?b.w1:b.w0,_wm); } _we.order='YXZ'; }
/* sudut sayap: kepak cepat saat terbang naik/turun, sesekali melayang dengan sayap sedikit terangkat */
function wingOf(b,dt,flapping,hz){ b.open=lerp(b.open??1,1,1-Math.exp(-dt*10)); b.fp+=dt*hz*Math.PI*2; b.flap=lerp(b.flap,flapping?1:0,1-Math.exp(-dt*6)); return b.flap*(0.25+0.85*Math.sin(b.fp))+(1-b.flap)*0.18; }
function birdSpots(s){ const C=canteen(s), L=s.lounge, X=s.W/2, cz1=C.z+2.75, perch=[]; for(let k=0;k<6;k++) perch.push({x:C.x-3.4+k*1.1,y:3.14,z:cz1-0.15,h:0}); /* di atas balok depan kanopi kantin */
  const g=[{x:X+18.2,y:GY,z:C.z+5.6,r:1.8}]; if(L) g.push({x:L.x-0.8,y:GY,z:L.z+3.9,r:1.6}); return {ground:g,perch}; }
function initBirds(){ const sites=Store.all('sites'); birdPools(sites.length*7+4*9+4);
  BIRD.groups=sites.map((s,si)=>{ const sp=birdSpots(s), h=strHash(s.id), birds=[]; for(let k=0;k<6;k++) birds.push({...mkBird(PIGEON[(h+k*5)%PIGEON.length],1.25),open:0,ox:0,oz:0,tx:0,tz:0,wt:Math.random()*2,from:null,to:null,ft:0,fd:1,delay:0});
    const G={s,sp,birds,st:'ground',spot:sp.ground[0],timer:20+(h%30),cool:2}; for(const b of birds) birdPlace(G,b,true); return G; });
  /* kawanan kota: merpati abu-abu dan burung walet gelap */
  const F=[[ -60,-60,120,60,0.050,15,0],[160,40,100,70,0.060,19,1],[-160,120,90,55,0.045,22,0],[330,-150,110,45,0.055,17,1]];
  BIRD.flocks=F.map(([cx,cz,ax,az,w,alt,sw],fi)=>{ const n=sw?9:7, birds=[]; for(let k=0;k<n;k++){ const b=mkBird((sw?SWIFT:PIGEON)[(fi*3+k)%(sw?3:6)],sw?1.3:1.55); b.ofx=(Math.random()-0.5)*9; b.ofz=(Math.random()-0.5)*9; b.ofy=(Math.random()-0.5)*3; b.ph=Math.random()*6; b.lx=null; birds.push(b); }
    return {cx,cz,ax,az,w,alt,sw,ph:fi*1.7,birds,show:1}; });
  BIRD.on=true; }
function birdPlace(G,b,init){ const S=G.st==='perch'?null:G.spot; if(G.st==='perch'){ const k=G.birds.indexOf(b), P=G.sp.perch[k%G.sp.perch.length]; Object.assign(b,{x:P.x,y:P.y,z:P.z,h:P.h+(Math.random()-0.5)*0.6,pitch:0,roll:0}); }
  else { const a=Math.random()*6.28, r=Math.sqrt(Math.random())*S.r; Object.assign(b,{x:S.x+Math.cos(a)*r,y:S.y+0.12*b.sc,z:S.z+Math.sin(a)*r,h:Math.random()*6.28,pitch:0,roll:0}); b.tx=b.x; b.tz=b.z; } }
/* ancaman di dekat kawanan merpati (koordinat lokal gudang) */
function birdThreat(s,x,z,R){ const R2=R*R, near=(px,pz)=>(px-x)*(px-x)+(pz-z)*(pz-z)<R2;
  for(const p of s.people) if(near(p.pos.x,p.pos.z)) return true;
  for(const f of s.forks) if(near(f.pos.x,f.pos.z)) return true;
  for(const t of s.trucks){ if(t.state==='away') continue; if(near(t.pos.x,t.pos.z)) return true; const d=t.crew; if(d&&d.on&&near(d.x,d.z)) return true; }
  const S=SM.sites&&SM.sites.find(q=>q.s===s); if(S){ for(const b of S.bikes) if(b.an&&near(b.p?b.p.x:b.x,b.p?b.p.z:b.z)) return true; if(S.ob.an&&near(S.ob.x,S.ob.z)) return true; }
  return false; }
function birdTakeoff(G,target,perch){ const sp=G.sp; G.st='fly'; G.next=perch?'perch':'ground'; G.spot=target; let k=0; G.timer=perch?10+Math.random()*15:35+Math.random()*45;
  for(const b of G.birds){ const P=perch?sp.perch[k%sp.perch.length]:null; const a=Math.random()*6.28, r=Math.sqrt(Math.random())*(target.r||0.5);
    b.from={x:b.x,y:b.y,z:b.z}; b.to=P?{x:P.x,y:P.y,z:P.z,h:P.h}:{x:target.x+Math.cos(a)*r,y:target.y+0.12*b.sc,z:target.z+Math.sin(a)*r,h:Math.random()*6.28};
    const d=Math.hypot(b.to.x-b.from.x,b.to.z-b.from.z); b.fd=Math.max(1.6,d/6.5); b.ft=0; b.delay=Math.random()*0.45; b.arc=3.5+d*0.22; k++; }
  if(typeof sndOneShot==='function'&&SND.ctx&&SND.want){ const sx=G.s.ox+G.birds[0].x, sz=G.s.oz+G.birds[0].z, dd=Math.hypot(sx-cam_x(),sz-cam_z()); if(dd<70) sndOneShot('flutter',Math.max(0.15,1-dd/70)); } }
const cam_x=()=>cam.target.x, cam_z=()=>cam.target.z;
function syncBirds(dt){ if(!BIRD.on) return; BIRD.t+=dt; const t=BIRD.t, E=ENV.cur, night=E?E.n:0, wx=Store.weather.condition, wet=wx==='rain'||wx==='storm', dust=wx==='sandstorm';
  /* kawanan kota */
  const fShow=(night>0.55||wet||dust)?0:1;
  for(const F of BIRD.flocks){ F.show=lerp(F.show,fShow,1-Math.exp(-dt*0.8)); const vis=F.show>0.05;
    const u=t*F.w+F.ph, Lx=F.cx+F.ax*Math.sin(u), Lz=F.cz+F.az*Math.sin(2*u), Ly=F.alt+3*Math.sin(u*0.7)+ (1-F.show)*25;
    for(const b of F.birds){ const wob=t*0.6+b.ph; const x=Lx+b.ofx+2.2*Math.sin(wob*1.3), z=Lz+b.ofz+2.2*Math.cos(wob), y=Ly+b.ofy+0.8*Math.sin(wob*2.1);
      if(b.lx!=null){ const vx=x-b.lx, vz=z-b.lz, vy=y-b.ly, sp=Math.hypot(vx,vz); if(sp>1e-4){ const h=Math.atan2(vx,vz), dh=angDiff(b.h,h); b.h=h; b.roll=lerp(b.roll,clamp(-dh/Math.max(dt,1e-3)*0.35,-0.7,0.7),1-Math.exp(-dt*4)); b.pitch=lerp(b.pitch,clamp(-vy/Math.max(sp,1e-3),-0.5,0.5),1-Math.exp(-dt*4)); } }
      b.lx=x; b.ly=y; b.lz=z; b.x=x; b.y=y; b.z=z; b.vis=vis;
      b.glide+=dt; const cyc=(b.glide%(F.sw?2.4:3.6))/(F.sw?2.4:3.6); const wa=wingOf(b,dt,cyc<(F.sw?0.45:0.6)||b.pitch<-0.15,F.sw?9:6.5);
      drawBird(b,wa); } }
  /* merpati di halaman gudang */
  for(const G of BIRD.groups){ const s=G.s, ox=s.ox, oz=s.oz; G.timer-=dt; G.cool-=dt;
    const wantPerch=night>0.5||wet;
    if(G.st==='ground'){
      if(G.cool<=0&&birdThreat(s,G.spot.x,G.spot.z,3.4)){ const alt=G.sp.ground.filter(q=>q!==G.spot); const pr=Math.random()<0.45||!alt.length; birdTakeoff(G,pr?G.sp.perch[0]:alt[Math.floor(Math.random()*alt.length)],pr); G.cool=4; }
      else if(wantPerch||G.timer<=0){ birdTakeoff(G,G.sp.perch[0],true); } }
    else if(G.st==='perch'){ if(!wantPerch&&G.timer<=0){ const g=G.sp.ground; let tgt=g[Math.floor(Math.random()*g.length)]; if(birdThreat(s,tgt.x,tgt.z,4)) tgt=g.find(q=>!birdThreat(s,q.x,q.z,4)); if(tgt) birdTakeoff(G,tgt,false); else G.timer=5; } }
    let landed=0;
    for(const b of G.birds){ let wa=0.05;
      if(G.st==='fly'){ if(b.delay>0){ b.delay-=dt; wa=wingOf(b,dt,true,9)*0.4; }
        else { b.ft+=dt; const k=clamp(b.ft/b.fd,0,1), e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2, A=b.from, B=b.to;
          const nx=lerp(A.x,B.x,e), nz=lerp(A.z,B.z,e), ny=lerp(A.y,B.y,e)+Math.sin(k*Math.PI)*b.arc, vx=nx-b.x, vz=nz-b.z, vy=ny-b.y, sp=Math.hypot(vx,vz);
          if(sp>1e-4){ const h=Math.atan2(vx,vz); b.roll=lerp(b.roll,clamp(-angDiff(b.h,h)*4,-0.6,0.6),1-Math.exp(-dt*5)); b.h=h; } b.pitch=lerp(b.pitch,clamp(-vy/Math.max(sp,1e-3),-0.6,0.6),1-Math.exp(-dt*5));
          b.x=nx; b.y=ny; b.z=nz; wa=wingOf(b,dt,k<0.35||k>0.8,k>0.8?11:8);
          if(k>=1){ b.y=B.y; b.h=B.h??b.h; b.pitch=0; b.roll=0; b.tx=b.x; b.tz=b.z; landed++; wa=0.05; } } }
      else if(G.st==='ground'){ /* berjalan pelan, berhenti, mematuk; kepala mengangguk saat berjalan */
        b.wt-=dt; if(b.wt<=0){ const S=G.spot, a=Math.random()*6.28, r=Math.sqrt(Math.random())*S.r; b.tx=S.x+Math.cos(a)*r; b.tz=S.z+Math.sin(a)*r; b.wt=1.5+Math.random()*3.5; b.peck=Math.random()<0.55?1.2+Math.random()*1.4:0; }
        const dx=b.tx-b.x, dz=b.tz-b.z, d=Math.hypot(dx,dz);
        if(d>0.06&&b.peck<=0){ const h=Math.atan2(dx,dz); b.h+=clamp(angDiff(b.h,h),-dt*5,dt*5); const st=Math.min(d,dt*0.35); b.x+=Math.sin(b.h)*st; b.z+=Math.cos(b.h)*st; b.pitch=0.12*Math.max(0,Math.sin(t*14+b.fp)); }
        else if(b.peck>0){ b.peck-=dt; b.pitch=0.55*Math.max(0,Math.sin(t*9+b.fp))**2; } else b.pitch=lerp(b.pitch,0,1-Math.exp(-dt*6));
        b.y=G.spot.y+0.12*b.sc; b.roll=0; b.flap=0; }
      else { b.pitch=0.06*Math.sin(t*0.7+b.fp)*Math.max(0,Math.sin(t*0.13+b.fp*3)); }  /* bertengger: sesekali merapikan bulu */
      if(!(G.st==='fly'&&b.delay<=0&&b.ft<b.fd)) b.open=lerp(b.open??0,0,1-Math.exp(-dt*7)); /* hinggap / menunggu: sayap dilipat */
      b.vis=true; const lx=b.x, lz=b.z; b.x+=ox; b.z+=oz; drawBird(b,wa); b.x=lx; b.z=lz; }
    if(G.st==='fly'&&landed===G.birds.length){ G.st=G.next; if(G.st==='ground') for(const b of G.birds){ b.wt=Math.random()*1.5; b.peck=0; } } }
}
/* status untuk sinematik */
function birdInfo(){ return BIRD.groups.filter(G=>G.st==='fly').map(G=>G.s.id); }
/* ---------- v34: lampu sinyal kendaraan ----------
   Rem (merah terang), mundur (putih), sein & hazard (oranye berkedip) untuk truk, plus lampu rem mobil.
   Semua dihitung di View dari keadaan Store (kecepatan, status, jalur di depan), jadi simulasi dan sidik jarinya tidak berubah.
   Siang: kotak lampu tanpa pencahayaan (MeshBasic) menutup lensa di model. Malam: sprite cahaya di updateVehicleLights. */
const LAMP_ST=new Map(), LAMP_HOLD=['inbound','toll_in','approach','depart','toll_out','highway','to_store','leave','transfer','gate','yard_wait'];
const LAMP_REV=['reverse','store_reverse'];
const LAMP_COL={brake:'#FF2B2B',rev:'#FFFFFF',turn:'#FFA412'};
/* posisi lensa lokal truk: [lx, y, lz, lebar, tinggi, tebal, jenis]; lampu sein samping di kabin supaya kedipan terlihat dari kamera isometrik */
const TRUCK_LAMPS=[[0.8,0.83,-3.27,0.3,0.2,0.04,'brake'],[-0.8,0.83,-3.27,0.3,0.2,0.04,'brake'],[0.56,0.83,-3.27,0.18,0.2,0.04,'rev'],[-0.56,0.83,-3.27,0.18,0.2,0.04,'rev'],
  [0.97,0.83,-3.27,0.06,0.2,0.04,'turnL'],[-0.97,0.83,-3.27,0.06,0.2,0.04,'turnR'],[0.92,1.0,3.44,0.2,0.2,0.04,'turnL'],[-0.92,1.0,3.44,0.2,0.2,0.04,'turnR'],
  [1.02,1.25,2.2,0.04,0.12,0.3,'turnL'],[-1.02,1.25,2.2,0.04,0.12,0.3,'turnR']];
/* v51: lensa depan (z > 1) ikut bergeser bersama kabin truk pendek */
const TL_DZ={}, truckLamps=dz=>TL_DZ[dz]||(TL_DZ[dz]=TRUCK_LAMPS.map(sp=>sp[2]>1?[sp[0],sp[1],sp[2]+dz,...sp.slice(3)]:sp));
/* v72: posisi lampu rem per jenis kendaraan (dulu satu ukuran, jadi terpendam di badan MPV & pikap) */
const CLP=(x,y,z,w,h)=>[[x,y,z,w,h,0.04,'brake'],[-x,y,z,w,h,0.04,'brake']], CAR_LAMPS=CLP(0.63,0.72,-1.975,0.3,0.15), CAR_LAMPS_V={mpv:CLP(0.63,0.8,-2.145,0.3,0.15),angkot:CLP(0.66,0.8,-1.965,0.14,0.28),pickup:CLP(0.76,0.86,-2.275,0.12,0.22)};
let LAMPS=null, HALO=null;
/* status putar ulang (v35, diisi e_ui.js): saat aktif, arah sein diambil dari rekaman, bukan dari jalur hidup */
const RP={on:false,turn:new Map(),hide:new Set(),T:0,play:false,speed:1};
function initSignalLamps(){
  const n=Store.tables.trucks.size*TRUCK_LAMPS.length+Store.tables.cars.size*CAR_LAMPS.length;
  LAMPS=new InstPool(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xFFFFFF}),n,{color:true,cast:false,receive:false});
  /* pendar kecil di sekitar lampu yang menyala (siang & malam), hanya untuk truk */
  HALO=new Sprites(Store.tables.trucks.size*6,1.0,0xFFFFFF,{additive:false,colors:true,order:8}); }
const _lm=new THREE.Matrix4(), _lq=new THREE.Quaternion(), _le=new THREE.Euler(), _lv=new THREE.Vector3(), _ls=new THREE.Vector3();
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* arah belok dari jalur di depan: 1 = kiri (+x lokal), -1 = kanan, 0 = lurus. Indeks cache jalur (P.ci) dikembalikan supaya simulasi tidak terganggu */
function turnAhead(t){ const P=t.path; if(!P||t.rev||P.len-t.s<2) return 0; const ci=P.ci;
  const p0=samplePath(P,t.s), h0=Math.atan2(p0.tx,p0.tz), look=clamp(8+t.v*2,10,22); let best=0;
  for(let d=2;d<=look;d+=1.5){ if(t.s+d>P.len) break; const p=samplePath(P,t.s+d), dh=wrapA(Math.atan2(p.tx,p.tz)-h0); if(Math.abs(dh)>Math.abs(best)) best=dh; }
  P.ci=ci; return Math.abs(best)>0.38?Math.sign(best):0; }
function lampState(k,v,dt,now,id){ let L=LAMP_ST.get(k); if(!L){ L={pv:v,bT:0,ph:(strHash(id)%1000)/1000*0.75,turn:0,turnT:0}; LAMP_ST.set(k,L); }
  const dec=(L.pv-v)/Math.max(dt,1e-3); L.pv=v; if(dec>0.9) L.bT=0.35; else L.bT=Math.max(0,L.bT-dt); return L; }
function updateSignalLamps(dt,now){ if(!LAMPS) return; let n=0, nh=0, halo=0; const tsec=now/1000;
  const put=(x,z,h,y0,spec,col)=>{ const s=Math.sin(h), c=Math.cos(h), [lx,ly,lz,w,hh,dd]=spec;
    _le.set(0,h,0); _lq.setFromEuler(_le); _lm.compose(_lv.set(x+lx*c+lz*s,y0+ly,z-lx*s+lz*c),_lq,_ls.set(w,hh,dd)); LAMPS.set(n,_lm); LAMPS.color(n,col); n++;
    if(halo&&nh<HALO.n){ HALO.set(nh,_lv.x,_lv.y,_lv.z,halo); const k=col===LAMP_COL.brake?[1,0.2,0.16]:col===LAMP_COL.rev?[1,1,1]:[1,0.62,0.1]; HALO.color(nh,k[0],k[1],k[2]); nh++; } };
  for(const t of Store.tables.trucks.values()){
    if(t.state==='away'||t.state==='parked'||t.presence<0.5){ LAMP_ST.delete(t); continue; }
    const L=lampState(t,t.v,dt,now,t.id); L.truck=true;
    const hold=LAMP_HOLD.includes(t.state)&&t.v<0.25;
    L.rev=!!t.rev||LAMP_REV.includes(t.state);
    L.brake=L.bT>0||hold||(L.rev&&t.v<0.2);
    /* sein ditahan 0,6 dtk setelah belokan selesai supaya tidak berkedip putus-putus di tikungan halus */
    const tr=RP.on?(RP.turn.get(t)||0):turnAhead(t); if(tr){ L.turn=tr; L.turnT=0.6; } else { L.turnT=Math.max(0,L.turnT-dt); if(!L.turnT) L.turn=0; }
    L.hazard=(t.stuck||0)>25||!!(t.broken&&t.state==='docked');
    L.blinkOn=((tsec+L.ph)%0.75)<0.42;
    const s=t.site, x=t.pos.x+s.ox, z=t.pos.z+s.oz;
    for(const sp of truckLamps(truckDz(t))){ const k=sp[6];
      const on=k==='brake'?L.brake:k==='rev'?L.rev:L.blinkOn&&(L.hazard||(k==='turnL'?L.turn===1:L.turn===-1));
      halo=k==='brake'?0.75:k==='rev'?0.7:sp[5]>0.1?0:0.95; if(on) put(x,z,t.heading,GY,sp,k==='brake'?LAMP_COL.brake:k==='rev'?LAMP_COL.rev:LAMP_COL.turn); } }
  for(const c of Store.tables.cars.values()){
    if(CLEAN||!c.active||c.presence<0.3||View.motos.has(c.id)||(View.cveh.get(c.id)||{}).ty==='motor'){ LAMP_ST.delete(c); continue; }
    const L=lampState(c,c.v,dt,now,c.id); L.brake=L.bT>0||c.v<0.3;
    halo=0; if(L.brake) for(const sp of CAR_LAMPS_V[(View.cveh.get(c.id)||{}).ty]||CAR_LAMPS) put(c.x,c.z,c.heading,0.04+(c.y||0),sp,LAMP_COL.brake); }
  HALO.update(nh); HALO.m.visible=nh>0; HALO.m.material.opacity=0.5;
  for(let i=n;i<LAMPS.n;i++) LAMPS.set(i,_hide); LAMPS.n=Math.max(LAMPS.n,n); }
function animDust(dt,now,m){
  for(const D of [DUST,HAZE]){ if(!D) continue; const on=m>0.01&&D.base>0; D.pts.visible=on; if(!on) continue;
    D.pts.material.opacity=D.base*m; D.pts.position.set(cam.target.x,0,cam.target.z);
    const t=now/1000, gust=1+0.45*Math.sin(t*0.7)+0.25*Math.sin(t*2.3), wx=(D===HAZE?(Store.weather.condition==='fog'?1.2:7):15)*gust, wz=3.5*Math.sin(t*0.31), p=D.pos;
    for(let i=0;i<D.n;i++){ const k=i*3; p[k]+=wx*dt; p[k+2]+=(wz+Math.sin(t*1.7+D.ph[i])*1.2)*dt; p[k+1]+=Math.sin(t*2.1+D.ph[i])*0.6*dt;
      if(p[k]>55) p[k]-=110; if(p[k]<-55) p[k]+=110; if(p[k+2]>55) p[k+2]-=110; if(p[k+2]<-55) p[k+2]+=110; if(p[k+1]<0) p[k+1]+=D.ymax; if(p[k+1]>D.ymax) p[k+1]-=D.ymax; }
    D.S.update(D.n); }
}
/* ---------- toko & mal (dibangun dari record store) ---------- */
/* v49: tekstur panel surya: sel monokristal biru dengan celah perak dan busbar tipis, sedikit gradasi supaya tidak terbaca sebagai blok hitam */
let SOLAR_TEX=null;
function solarTex(){ return SOLAR_TEX||(SOLAR_TEX=canvasTex(192,320,(x,w,h)=>{ const cols=6, rows=10, gx=4, gy=4, cw=(w-gx*(cols+1))/cols, ch=(h-gy*(rows+1))/rows;
  x.fillStyle='#C9D2E3'; x.fillRect(0,0,w,h);
  for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){ const X=gx+c*(cw+gx), Y=gy+r*(ch+gy), G=x.createLinearGradient(X,Y,X+cw,Y+ch);
    G.addColorStop(0,'#2C4E9C'); G.addColorStop(0.55,'#1E3C82'); G.addColorStop(1,'#284A94'); x.fillStyle=G; x.fillRect(X,Y,cw,ch);
    x.fillStyle='rgba(205,215,235,.35)'; for(const k of [0.33,0.66]) x.fillRect(X+cw*k-0.5,Y,1,ch);
    x.fillStyle='#C9D2E3'; for(const [cx,cy] of [[X,Y],[X+cw,Y],[X,Y+ch],[X+cw,Y+ch]]){ x.beginPath(); x.arc(cx,cy,2.2,0,Math.PI*2); x.fill(); } } })); }
/* ---------- v48: isi gudang (rak, lantai, area packing) + cangkang yang bisa dibuka ---------- */
function rackLabelTex(codes,bg,fg){ return canvasTex(Math.max(96,codes.length*96),24,(x,w,h)=>{ x.fillStyle=bg; x.fillRect(0,0,w,h); x.font='800 15px "Plus Jakarta Sans", system-ui, sans-serif'; x.textAlign='center'; x.textBaseline='middle';
  codes.forEach((c,i)=>{ x.fillStyle='#FFFFFF'; x.fillRect(i*96+9,3,78,18); x.fillStyle=fg; x.fillText(c,i*96+48,13); }); }); }
function buildRackView(s,g,shell){ const P=s.rp, W=s.W, fz=s.fz, cold=s.profile==='cold', RK=new Parts(), IN=new Parts(), SX=new Parts();
  const DW=2.3, IDH=2.35;
  /* rak selektif: tiang biru (dingin: galvanis), balok oranye, dek kawat */
  const UP=cold?0xB7C3D8:0x2E5BE6, BM=0xF28C28, top=P.LV[P.LV.length-1]+0.95, xs=[...P.cols.map(c=>c-0.71),P.cols[P.cols.length-1]+0.71];
  for(const x of xs){ for(const dz of [-0.5,0.5]){ RK.box(0.08,top,0.08,0,UP,x,PH+top/2,P.zB+dz); RK.box(0.16,0.02,0.16,0,0x5A6178,x,PH+0.01,P.zB+dz); }
    for(let y=0.35;y<top-0.2;y+=0.85) RK.box(0.04,0.04,1.0,0,UP,x,PH+y,P.zB); }
  for(const l of P.LV) if(l>0) for(const c of P.cols){ for(const dz of [-0.5,0.5]) RK.box(1.36,0.1,0.06,0,BM,c,PH+l+0.01,P.zB+dz); RK.box(1.3,0.02,0.96,0,0xA7AFC2,c,PH+l+0.05,P.zB); }
  for(const x of [xs[0]-0.12,xs[xs.length-1]+0.12]) RK.box(0.22,0.42,1.2,0.05,0xF6C40A,x,PH+0.21,P.zB);   /* pelindung ujung rak */
  P.LV.forEach((l,li)=>{ const codes=P.cols.map((c,ci)=>'A-'+String(ci+1).padStart(2,'0')+'-'+(li+1)), w=P.cols.length*1.42, cx=(P.cols[0]+P.cols[P.cols.length-1])/2;
    if(li) decal(g,rackLabelTex(codes,'#1E2A55','#1E2A55'),w,0.1,cx,PH+l+0.01,P.zB+0.54);
    else decal(g,rackLabelTex(codes,'#178A55','#14532D'),w,0.25,cx,PH+0.017,P.zB+0.8,0,-Math.PI/2); });
  for(const r of s.racks){ const pk=pickBox(1.3,1.15,1.05); pk.position.set(r.x,PH+r.y+0.62,r.z); g.add(pk); tagRef(pk,'racks',r.id); }
  /* marka lantai: batas lorong forklift (kuning), garis tengah lorong, lajur picker (hijau), parkir & pengisian forklift dalam */
  const x0=-W/2+0.35, x1=W/2-0.35, mk=(z,c,dash)=>{ if(!dash){ IN.box(x1-x0,0.012,0.09,0,c,(x0+x1)/2,PH+0.012,z); return; } for(let x=x0;x<x1-0.4;x+=0.9) IN.box(0.5,0.012,0.07,0,c,x+0.25,PH+0.012,z); };
  mk(P.zB+0.62,0xF0B43C); mk(P.zF-0.62,0xF0B43C); mk(P.zA,0xFFFFFF,true); mk(P.lane+0.42,0x22C55E,true);
  rectLine(IN,P.home.x,P.zA,2.9,1.5,PH+0.012,0xF0B43C); IN.box(0.36,0.9,0.5,0.06,0xF4F6FB,W/2-0.28,PH+0.45,P.zA); IN.box(0.04,0.18,0.3,0.02,0x22C55E,W/2-0.48,PH+0.72,P.zA);
  /* pintu dalam, meja packing, tumpukan palet kosong, meja label */
  for(const sl of s.islots){ const door=sl.code[0]==='D';
    if(door){ rectLine(IN,sl.x,sl.z,1.3,1.3,PH+0.013,sl.code==='DM'?0x22C55E:0xF97316); for(let k=0;k<5;k++) IN.box(0.12,0.012,0.5,0,k%2?0x1E2A55:0xF6C40A,sl.x-0.6+k*0.3,PH+0.012,fz-0.45); }
    else { rectLine(IN,sl.x,sl.z,1.3,1.3,PH+0.013,0x2E5BFF); if(sl.wrap) wrapperView(s,g,RK,sl.wrap); }
    const pb=pickBox(1.0,1.0,1.0); pb.position.set(sl.x,PH+0.5,sl.z); g.add(pb); tagRef(pb,'slots',sl.id); View.slots.set(sl.id,pb); }
  for(const k of P.pack) rectLine(IN,k.stand.x,k.stand.z,0.62,0.62,PH+0.013,0xF6C40A);
  for(let i=0;i<7;i++){ const y=PH+0.06+i*0.11; RK.box(0.86,0.035,0.86,0.01,0xCB975F,P.stack.x,y+0.04,P.stack.z); for(const dz of [-0.36,0,0.36]) RK.box(0.86,0.06,0.12,0.01,0xA9794A,P.stack.x,y,P.stack.z+dz); }
  { const L=P.label; RK.box(1.1,0.05,0.62,0.02,0xF4F6FB,L.x,PH+0.9,L.z); for(const dx of [-0.5,0.5]) for(const dz of [-0.26,0.26]) RK.box(0.04,0.88,0.04,0.01,0x5A6178,L.x+dx,PH+0.45,L.z+dz);
    RK.box(0.32,0.2,0.3,0.04,0x2B2F3A,L.x-0.28,PH+1.03,L.z+0.05); RK.box(0.26,0.02,0.16,0,0xFFFFFF,L.x-0.28,PH+1.14,L.z-0.02); RK.box(0.34,0.24,0.04,0.02,0x1E2A55,L.x+0.25,PH+1.08,L.z+0.2); RK.box(0.08,0.05,0.16,0.02,0xF6C40A,L.x+0.15,PH+0.95,L.z-0.15); }
  decal(g,storeSign('Lorong A','#1E2A55'),1.9,0.3,-W/2+1.6,PH+0.016,P.zA+0.6,0,-Math.PI/2);
  decal(g,storeSign('Area packing','#2E5BFF'),2.6,0.4,(P.pack[0].x+P.pack[1].x)/2+0.5,PH+0.016,P.front-0.35,0,-Math.PI/2);
  /* kusen pintu dalam di fasad (ikut cangkang) */
  for(const sl of [s.rk.dm,s.rk.dk]){ const col=sl.code==='DM'?0x16A34A:0xF97316;
    for(const k of [-1,1]){ SX.box(0.16,IDH+0.12,0.24,0.04,col,sl.x+k*(DW/2+0.06),PH+(IDH+0.12)/2-0.04,fz+0.06); for(let y=0.2;y<1.0;y+=0.3) SX.box(0.18,0.12,0.25,0,0x1E2A55,sl.x+k*(DW/2+0.06),PH+y,fz+0.07); }
    SX.add(gCyl(0.16,DW,10),0xD7DCEA,sl.x,PH+IDH-0.1,fz-0.25,0,1,1,1,0,Math.PI/2);
    decal(shell,storeSign(sl.code==='DM'?'Masuk · putaway':'Keluar · siap muat',sl.code==='DM'?'#15803D':'#C2410C'),1.9,0.3,sl.x,PH+IDH+0.17,fz+0.03); }
  g.add(noTheme(IN.build(.9,false))); g.add(RK.build(.55)); shell.add(SX.build(.6));
  if(s.so) buildSorterView(s,g);
  shellBase(s,g,shell,[-P.xd,P.xd]);
}
/* ---------- v50: mesin stretch wrapping semi-otomatis di meja packing ----------
   Meja putar di bawah palet pesanan + tiang dengan kereta film yang naik-turun. Palet ikut berputar (lihat sinkron palet di syncView). */
function wrapperView(s,g,RK,m){ const x=m.x, z=m.z, mz=z+1.02;
  RK.box(1.56,0.05,1.56,0.02,0x5A6178,x,PH+0.025,z); RK.box(0.5,0.2,0.42,0.04,0x2E5BE6,x,PH+0.1,mz);
  RK.box(0.16,2.35,0.16,0.03,0x2E5BE6,x,PH+1.2,mz); RK.box(0.22,0.06,0.22,0.02,0x1E2A55,x,PH+2.4,mz);
  RK.box(0.34,0.42,0.16,0.04,0xF4F6FB,x+0.34,PH+1.05,mz+0.05); RK.box(0.22,0.14,0.02,0.01,0x1E2A55,x+0.34,PH+1.14,mz-0.035); RK.add(gCyl(0.03,0.03,10),0xE5484D,x+0.42,PH+0.95,mz-0.04,0,1,1,1,Math.PI/2,0);
  const disc=new THREE.Group(), D=new Parts(); D.add(gCyl(0.74,0.07,28),0x3B4252,0,0,0); D.box(1.3,0.006,0.08,0,0xF6C40A,0,0.04,0); D.box(0.08,0.006,0.5,0,0xF6C40A,0,0.04,0.4);
  disc.add(D.build(.6)); disc.position.set(x,PH+0.035,z); g.add(disc);
  const car=new THREE.Group(), C=new Parts(); C.box(0.3,0.38,0.2,0.04,0x9AA3BA,0,0,0.06); C.box(0.06,0.5,0.06,0.02,0x5A6178,0,0,-0.08);
  car.add(C.build(.6)); const roll=new THREE.Mesh(gCyl(0.075,0.5,14),stdMat(.35)); roll.material.color.setHex(0xEEF4FF); roll.material.transparent=true; roll.material.opacity=0.92; roll.position.set(0,0,-0.17); car.add(roll);
  car.position.set(x,PH+0.4,mz-0.02); g.add(car);
  const pb=pickBox(0.6,2.4,0.5); pb.position.set(x,PH+1.2,mz); g.add(pb); tagRef(pb,'machines',m.id);
  if(!View.wraps) hidden(View,'wraps',[]); View.wraps.push({m,s,disc,car,roll,a:0}); }
/* sudut meja putar & tinggi kereta film dari waktu simulasi (WRAP_T, lihat c_sim) */
function wrapPhase(m,s){ if(!m.busy) return null; const p=clamp(((s.t||0)-m.t0)/WRAP_T,0,1), e=p*p*(3-2*p); return {p,a:e*Math.PI*2*4,h:p<0.5?p*2:(1-p)*2}; }
function syncWraps(dt){ if(!View.wraps) return; for(const w of View.wraps){ const ph=wrapPhase(w.m,w.s);
  if(!ph){ if(w.a!==0||w.car.position.y!==PH+0.4){ w.a=0; w.disc.rotation.y=0; w.car.position.y=PH+0.4; } continue; }
  w.a=ph.a; w.disc.rotation.y=ph.a; w.car.position.y=PH+0.4+ph.h*1.45; w.roll.rotation.y+=dt*9; } }
const palletSpin=p=>{ const L=p.location; if(!L||L.type!=='slot') return 0; const sl=Store.get('slots',L.id), m=sl&&sl.wrap; if(!m||m.busy!==p.id) return 0; const ph=wrapPhase(m,Store.get('sites',m.siteId)); return ph?ph.a:0; };

/* ---------- v50: sorter paket (pop-up wheel) di DC ----------
   Statis: rangka konveyor, gerbang pindai (DWS), modul roda pembelok, chute rol, rak karung + papan tujuan, rol kontainer, panel HMI & lampu menara.
   Dinamis (syncSorters): paket di konveyor/chute (instanced, posisi dunia), isi karung, lampu chute, isi rol kontainer, karung yang dibawa petugas,
   tekstur sabuk yang bergerak, kedip sinar pemindai. */
const BELT_TEX=(()=>{ const t=canvasTex(64,64,(x,w,h)=>{ x.fillStyle='#2B2F3A'; x.fillRect(0,0,w,h); x.fillStyle='#3B4252'; for(let i=0;i<w;i+=16) x.fillRect(i,0,6,h); x.fillStyle='rgba(255,255,255,.06)'; x.fillRect(0,4,w,2); x.fillRect(0,h-6,w,2); });
  t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; })();
const PARCEL_SZ=[[0.32,0.22,0.26],[0.42,0.3,0.34],[0.36,0.07,0.28]];
const parcelCol=q=>q.sz===2?(q.c<0.45?0x2B2F3A:q.c<0.75?0xE5E7EB:0x9AA3BA):[0xC8925A,0xB9834F,0xD6A46B][Math.floor(q.c*3)%3];
function buildSorterView(s,g){ const P=s.sp, O=s.so, B=new Parts(), IN=new Parts(), y=PH+0.012, top=PH+P.top, zB=P.zB, x0=P.x0, x1=P.x1, L=x1-x0, cx=(x0+x1)/2;
  /* rangka & sabuk */
  for(let x=x0+0.3;x<x1;x+=1.2) for(const sd of [-1,1]){ B.box(0.06,P.top-0.06,0.06,0.01,0x5A6178,x,PH+(P.top-0.06)/2,zB+sd*0.3); B.box(0.16,0.02,0.16,0,0x5A6178,x,PH+0.01,zB+sd*0.3); }
  for(const sd of [-1,1]){ B.box(L,0.1,0.05,0.01,0x9AA3BA,cx,top-0.06,zB+sd*0.32); B.box(L,0.07,0.03,0.01,0xF6C40A,cx,top+0.05,zB+sd*0.33); }
  for(const ex of [x0,x1]) B.add(gCyl(0.07,0.6,12),0x9AA3BA,ex,top-0.04,zB,0,1,1,1,Math.PI/2,0);
  const belt=new THREE.Mesh(new THREE.BoxGeometry(L,0.03,0.58),new THREE.MeshStandardMaterial({roughness:.8,map:BELT_TEX.clone()})); belt.material.map.needsUpdate=true; belt.material.map.repeat.set(L/0.25,1);
  belt.position.set(cx,top-0.015,zB); belt.receiveShadow=true; noTheme(belt); g.add(belt);
  /* modul roda pembelok di tiap jalur + lapisan nyala saat membelokkan */
  const glow=[]; for(const c of P.ch){ for(let i=0;i<4;i++) for(let k=0;k<3;k++) B.add(gCyl(0.035,0.025,8),0x22C55E,c.x-0.18+i*0.12,top+0.004,zB-0.14+k*0.14,0.6,1,1,1,Math.PI/2,0);
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x22C55E,transparent:true,opacity:0.45,depthWrite:false})); gl.position.set(c.x,top+0.02,zB); gl.visible=false; g.add(gl); glow.push(gl); }
  /* chute rol miring ke karung */
  const cz0=zB-0.3, cz1=P.sackZ+0.22, run=cz0-cz1, drop=0.16, tilt=Math.atan2(drop,run), cl=Math.hypot(run,drop), cmz=(cz0+cz1)/2, cmy=top-0.04-drop/2;
  for(const c of P.ch){ B.add(gR(0.52,0.02,cl,0),0xC3CBDA,c.x,cmy,cmz,0,1,1,1,-tilt,0); for(const sd of [-1,1]) B.add(gR(0.02,0.12,cl,0),0xC3CBDA,c.x+sd*0.26,cmy+0.06,cmz,0,1,1,1,-tilt,0);
    for(let k=0;k<4;k++) B.add(gCyl(0.02,0.48,6),0x9AA3BA,c.x,cmy+0.015+(k-1.5)*cl/5*Math.sin(tilt),cmz+(k-1.5)*cl/5,0,1,1,1,0,Math.PI/2); }
  /* rak karung: kaki + bingkai mulut karung, papan tujuan, lampu jalur */
  const sacks=[], lamps=[];
  P.ch.forEach((c,i)=>{ const D=SORT_DEST[i], sz=P.sackZ;
    for(const [dx,dz] of [[-0.3,-0.3],[0.3,-0.3],[-0.3,0.3],[0.3,0.3]]) B.box(0.035,0.82,0.035,0.01,0x5A6178,c.x+dx,PH+0.41,sz+dz);
    for(const sd of [-1,1]){ B.box(0.64,0.035,0.035,0.01,0x5A6178,c.x,PH+0.8,sz+sd*0.3); B.box(0.035,0.035,0.64,0.01,0x5A6178,c.x+sd*0.3,PH+0.8,sz); }
    B.box(0.64,0.05,0.03,0.01,D.col,c.x,PH+0.86,sz+0.31);
    B.box(0.04,1.7,0.04,0.01,0x5A6178,c.x+0.34,PH+0.85,sz-0.32);
    decal(g,storeSign(D.name,'#'+D.col.toString(16).padStart(6,'0')),0.94,0.15,c.x,PH+1.62,sz-0.3);
    decal(g,storeSign(D.code,'#1E2A55'),0.5,0.08,c.x,PH+1.47,sz-0.3);
    const sk=new THREE.Mesh(gCylT(0.27,0.3,0.7,12),stdMat(.9)); sk.material.color.setHex(0xEDE7D6); sk.position.set(c.x,PH+0.44,sz); sk.castShadow=!LOWP; g.add(sk);
    const heap=new THREE.Mesh(gR(0.42,0.12,0.42,0.04),stdMat(.8)); heap.material.color.setHex(0xC8925A); heap.position.set(c.x,PH+0.7,sz); g.add(heap);
    const lm=new THREE.Mesh(gR(0.1,0.1,0.1,0.02),new THREE.MeshBasicMaterial({color:0x22C55E})); lm.position.set(c.x+0.34,PH+1.74,sz-0.32); g.add(lm);
    sacks.push({sk,heap,f:-1}); lamps.push({lm,k:''}); });
  /* gerbang pindai DWS (dimensi, berat, label) di atas sabuk */
  { const sx=P.scan; for(const sd of [-1,1]){ B.box(0.08,1.0,0.08,0.02,0x2E5BE6,sx,top+0.5,zB+sd*0.42); B.box(0.12,0.3,0.06,0.02,0x1E2A55,sx,top+0.55,zB+sd*0.38); }
    B.box(0.32,0.2,0.96,0.04,0x2E5BE6,sx,top+1.02,zB); B.box(0.2,0.12,0.02,0.01,0x0B1020,sx,top+1.02,zB+0.49); B.box(0.5,0.03,0.6,0.01,0x1E2A55,sx,top+0.008,zB); }
  const beam=new THREE.Mesh(new THREE.PlaneGeometry(0.03,0.56).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xFF3B3B,transparent:true,opacity:0.9,depthWrite:false})); beam.position.set(P.scan,top+0.03,zB); g.add(beam);
  /* meja umpan rol (induksi) di antara dua operator, troli paket, panel HMI & lampu menara */
  { const fx=(P.ind[0].x+P.ind[1].x)/2, z0=P.binZ+0.1, z1=zB-0.32, fl=z1-z0;
    B.box(0.42,0.04,fl,0.01,0x9AA3BA,fx,top+0.02,(z0+z1)/2); for(let k=0;k<fl/0.15;k++) B.add(gCyl(0.02,0.36,6),0xC3CBDA,fx,top+0.05,z0+0.08+k*0.15,0,1,1,1,0,Math.PI/2);
    for(const dz of [z0+0.1,z1-0.1]) for(const sd of [-1,1]) B.box(0.035,P.top,0.035,0.01,0x5A6178,fx+sd*0.18,PH+P.top/2,dz);
    for(let k=0;k<4;k++) B.box(0.3,0.2+(k%2)*0.08,0.26,0.03,[0xC8925A,0xB9834F,0xD6A46B,0x2B2F3A][k],fx,top+0.16+(k%2)*0.04,z0+0.2+k*0.24);
    const tx=x0+0.05, tz=P.binZ-0.25; B.box(0.9,0.05,0.6,0.02,0x5A6178,tx,PH+0.2,tz); for(const sd of [-1,1]) B.box(0.04,0.75,0.6,0.01,0x9AA3BA,tx+sd*0.44,PH+0.55,tz);
    for(let k=0;k<6;k++) B.box(0.32,0.22,0.26,0.03,[0xC8925A,0xD6A46B,0x2B2F3A,0xB9834F,0xE5E7EB,0xC8925A][k],tx-0.2+(k%3)*0.2,PH+0.36+Math.floor(k/3)*0.23,tz-0.1+(k%2)*0.18);
    const h=P.hmi; B.box(0.36,1.05,0.28,0.04,0xD7DCEA,h.x,PH+0.53,h.z); B.box(0.34,0.24,0.05,0.02,0x1E2A55,h.x,PH+1.12,h.z+0.1); B.box(0.28,0.18,0.01,0,0x60A5FA,h.x,PH+1.12,h.z+0.13);
    B.add(gCyl(0.045,0.04,12),0xE5484D,h.x+0.11,PH+0.92,h.z+0.15,0,1,1,1,Math.PI/2,0); B.box(0.11,0.03,0.11,0.01,0xF6C40A,h.x+0.11,PH+0.92,h.z+0.135);
    B.box(0.04,0.9,0.04,0.01,0x5A6178,x0-0.1,top+0.45,zB-0.36); }
  const bcn=[0x22C55E,0xF6C40A,0xE5484D].map((c,k)=>{ const m=new THREE.Mesh(gCyl(0.055,0.09,12),new THREE.MeshBasicMaterial({color:c})); m.position.set(P.x0-0.1,top+0.95+k*0.1,zB-0.36); g.add(m); return {m,c}; });
  /* rol kontainer: kaki roda, tiang sudut, kawat di tiga sisi (sisi terbuka menghadap petugas) */
  P.cage.forEach((c,i)=>{ const open=i===0?1:-1, w=0.8, d=0.7; B.box(w,0.05,d,0.01,0x9AA3BA,c.x,PH+0.12,c.z); for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ B.add(gCyl(0.05,0.04,8),0x2B2F3A,c.x+dx*0.33,PH+0.05,c.z+dz*0.28,0,1,1,1,Math.PI/2,0); B.box(0.03,1.55,0.03,0.01,0x9AA3BA,c.x+dx*w/2,PH+0.88,c.z+dz*d/2); }
    for(let yy=0.35;yy<1.65;yy+=0.25){ for(const sd of [-1,1]) B.box(w,0.015,0.015,0,0x9AA3BA,c.x,PH+yy,c.z+sd*d/2); B.box(0.015,0.015,d,0,0x9AA3BA,c.x-open*w/2,PH+yy,c.z); }
    for(let xx=-w/2+0.13;xx<w/2;xx+=0.13) for(const sd of [-1,1]) B.box(0.012,1.4,0.012,0,0x9AA3BA,c.x+xx,PH+0.9,c.z+sd*d/2); });
  /* marka lantai: batas area mesin, jalur petugas, label */
  rectLine(IN,cx-0.2,zB-0.15,L+1.5,1.15,y,0xF0B43C);
  IN.box(x1-1.9,0.012,0.07,0,0xF0B43C,(1.9+x1)/2+0.15,y,P.walk-0.42); IN.box(x1-1.9,0.012,0.07,0,0xF0B43C,(1.9+x1)/2+0.15,y,P.walk+0.4);
  decal(g,storeSign('Area sortir paket','#7C3AED'),2.4,0.32,3.8,PH+0.016,P.walk-0.05,0,-Math.PI/2);
  for(const d of P.ind) rectLine(IN,d.x,P.indZ,0.6,0.5,y+0.001,0xF6C40A);
  g.add(noTheme(IN.build(.9,false))); g.add(B.build(.6));
  /* kotak pilih: seluruh line (sabuk), gerbang pindai, HMI */
  const m=O.m; for(const [w,h,d,x,yy,z] of [[L,0.35,0.7,cx,top,zB],[0.6,1.2,1.1,P.scan,top+0.55,zB],[0.45,1.2,0.4,P.hmi.x,PH+0.6,P.hmi.z]]){ const pb=pickBox(w,h,d); pb.position.set(x,yy,z); g.add(pb); tagRef(pb,'machines',m.id); }
  /* instanced: paket (+ label putih), karung di rol kontainer & yang dibawa */
  const N=LOWP?28:40, pc=new InstPool(gR(1,1,1,0.06),stdMat(.8),N,{color:true,cast:!LOWP}), lb=new InstPool(gR(1,1,1,0),stdMat(.6),N,{cast:false}), ks=new InstPool(gR(0.36,0.44,0.3,0.1),stdMat(.9),2*CAGE_CAP+4,{color:true,cast:!LOWP});
  if(!View.sorters) hidden(View,'sorters',new Map());
  View.sorters.set(s.id,{s,belt,beam,glow,sacks,lamps,bcn,pc,lb,ks,ids:new Array(N).fill(-1),n:0,kn:0,ox:-1}); }
function syncSorters(dt){ if(!View.sorters) return; const now=performance.now()/1000;
  for(const v of View.sorters.values()){ const s=v.s, O=s.so, P=s.sp, ox=s.ox, oz=s.oz, top=PH+P.top;
    v.belt.material.map.offset.x-=SORT_V*dt/0.25;
    v.beam.material.opacity=0.55+0.4*Math.abs(Math.sin(now*23));
    /* paket */
    let n=0; for(const q of O.belt){ if(n>=v.ids.length) break; const S=PARCEL_SZ[q.sz]; let x=q.x, z=P.zB, yy=top+S[1]/2+0.002, ry=(q.c-0.5)*0.5, rx=0;
      if(q.st==='slide'){ const t=Math.min(1,q.t), cz1=P.sackZ, e=t*t; z=P.zB+(cz1-P.zB)*Math.min(1,t*1.25); yy=top+S[1]/2-0.2*Math.min(1,t*1.25)-Math.max(0,t-0.8)*1.4; rx=-0.25*Math.min(1,t*1.4); ry+=e*0.6; }
      _pe.set(rx,ry,0); _pq.setFromEuler(_pe); _pm.compose(_pv.set(x+ox,yy,z+oz),_pq,_ps.set(S[0],S[1],S[2])); v.pc.set(n,_pm);
      _pm.compose(_pv.set(x+ox,yy+S[1]/2+0.003,z+oz),_pq,_ps.set(0.13,0.006,0.1)); v.lb.set(n,_pm);
      if(v.ids[n]!==q.id){ v.ids[n]=q.id; v.pc.color(n,parcelCol(q)); } n++; }
    if(n>v.pc.n){ while(v.pc.n<n){ v.pc.alloc(); v.lb.alloc(); } }
    for(let i=n;i<v.n;i++){ v.pc.set(i,_hide); v.lb.set(i,_hide); v.ids[i]=-1; } v.n=n;
    /* jalur: nyala roda pembelok, isi karung, lampu (hijau / kuning ≥80% / merah berkedip saat penuh) */
    P.ch.forEach((c,i)=>{ const k=O.sacks[i], on=O.belt.some(q=>q.st==='slide'&&q.dest===i&&q.t<0.35); if(v.glow[i].visible!==on) v.glow[i].visible=on;
      const f=Math.min(1,k.n/SACK_CAP), S=v.sacks[i]; if(Math.abs(S.f-f)>0.004){ S.f=f; S.sk.scale.set(0.72+0.3*f,0.62+0.38*f,0.72+0.3*f); S.sk.position.y=PH+0.8-0.35*(0.62+0.38*f); S.heap.visible=f>0.55; S.heap.position.y=PH+0.62+0.14*f; }
      const st=k.full?(Math.floor(now*2.5)%2?'r':'o'):f>=0.8?'a':'g', L=v.lamps[i]; if(L.k!==st){ L.k=st; L.lm.material.color.setHex({r:0xE5484D,o:0x3A1C20,a:0xF6C40A,g:0x22C55E}[st]); } });
    /* lampu menara: hijau berjalan; kuning bila ada karung penuh; merah bila bak no-read menumpuk */
    const bs=O.pend>=8?2:O.sacks.some(k=>k.full)?1:0; if(v.bs!==bs){ v.bs=bs; v.bcn.forEach((b,k)=>b.m.material.color.setHex(k===bs?b.c:0x2A2F3D)); }
    /* karung di rol kontainer + karung yang dibawa petugas */
    let kn=0; const put=(x,yy,z,h)=>{ if(kn>=v.ks.max) return; if(kn>=v.ks.n) v.ks.alloc(); _pe.set(0,h,0); _pq.setFromEuler(_pe); _pm.compose(_pv.set(x+ox,yy,z+oz),_pq,_ps.set(1,1,1)); v.ks.set(kn,_pm); v.ks.color(kn,0xEDE7D6); kn++; };
    P.cage.forEach((c,i)=>{ for(let j=0;j<O.cage[i];j++){ const col=j%2, row=Math.floor(j/2)%2, lay=Math.floor(j/4); put(c.x-0.18+col*0.36,PH+0.37+lay*0.44,c.z-0.15+row*0.3,0); } });
    for(const p of O.ops){ if(p.carry==null) continue; const pv=View.people.get(p.id), px=pv&&pv.rx!=null?pv.rx:p.pos.x, pz=pv&&pv.rz!=null?pv.rz:p.pos.z, ph=pv&&pv.rh!=null?pv.rh:p.heading;
      put(px+Math.sin(ph)*0.38,PH+0.72,pz+Math.cos(ph)*0.38,ph); }
    for(let i=kn;i<v.kn;i++) v.ks.set(i,_hide); v.kn=kn; } }

/* v49: lantai cross-dock: lajur satu arah pallet jack, slot pintu, lajur terima/muat/tunda, parkir & pengisian jack, meja petugas sortir */
function buildXdView(s,g,shell){ const P=s.xp, W=s.W, fz=s.fz, IN=new Parts(), RK=new Parts(), y=PH+0.012;
  const ROLE={in:0x22C55E,out:0xF97316,recv:0x14B8A6,lane:0x2E5BFF,buf:0x94A3B8};
  /* batas lajur jack (kuning) + panah arah satu jalur */
  const edge=(x0,x1,z)=>IN.box(x1-x0,0.012,0.08,0,0xF0B43C,(x0+x1)/2,y,z);
  edge(P.xW-0.6,P.xE+0.6,P.zJ+0.62); edge(P.xW+0.6,P.xE-0.6,P.zJ-0.62); edge(P.xW+0.6,P.xE-0.6,P.zN+0.62); edge(P.xW-0.6,P.xE+0.6,P.zN-0.62);
  for(const [x,k] of [[P.xW-0.62,1],[P.xE+0.62,1]]) IN.box(0.08,0.012,P.zJ-P.zN+1.24,0,0xF0B43C,x,y,(P.zJ+P.zN)/2);
  const chev=(x,z,dir)=>{ for(const sd of [-1,1]) IN.add(gR(0.42,0.012,0.08,0),0xFFFFFF,x-dir*0.12,y+0.001,z+sd*0.13,dir*sd*0.75); };
  for(let x=P.xW+1.4;x<P.xE-1.0;x+=3.2){ chev(x,P.zJ,1); chev(x+1.6,P.zN,-1); }
  /* slot: garis warna per peran + kotak pilih */
  for(const sl of s.islots){ rectLine(IN,sl.x,sl.z,1.08,1.08,y+0.001,ROLE[sl.role]);
    if(sl.spot) for(let k=0;k<5;k++) IN.box(0.12,0.012,0.4,0,k%2?0x1E2A55:0xF6C40A,sl.x-0.6+k*0.3,y,fz-0.25);
    const pb=pickBox(1.0,1.0,1.0); pb.position.set(sl.x,PH+0.5,sl.z); g.add(pb); tagRef(pb,'slots',sl.id); View.slots.set(sl.id,pb); }
  /* label lajur di lantai */
  const gapZ=(P.zL-0.5+P.zNr+0.5)/2;
  for(const b of s.bays){ const inb=b.i<Math.ceil(s.bays.length/2);
    decal(g,storeSign(inb?`Terima ${b.label}`:`Muat ${b.label}`,inb?'#0F766E':'#2E5BFF'),2.6,0.3,b.x,PH+0.016,gapZ,0,-Math.PI/2); }
  decal(g,storeSign('Lajur tunda','#475569'),2.4,0.32,0,PH+0.016,P.zN-0.98,0,-Math.PI/2);
  /* parkir & pengisian pallet jack (ujung lajur parkir di dinding utara) */
  for(const hx of P.homes){ rectLine(IN,hx,P.zP-0.2,1.1,2.4,y,0xF0B43C); RK.box(0.5,0.9,0.3,0.06,0xF4F6FB,hx,PH+0.45,-fz+0.28); RK.box(0.06,0.16,0.18,0.02,0x22C55E,hx+0.12,PH+0.72,-fz+0.44); }
  /* meja petugas sortir: monitor, pemindai, tumpukan surat jalan */
  { const d=P.desk; RK.box(1.3,0.05,0.62,0.02,0xF4F6FB,d.x,PH+0.9,d.z); for(const dx of [-0.6,0.6]) for(const dz of [-0.26,0.26]) RK.box(0.04,0.88,0.04,0.01,0x5A6178,d.x+dx,PH+0.45,d.z+dz);
    RK.box(0.5,0.32,0.04,0.02,0x1E2A55,d.x-0.2,PH+1.12,d.z-0.2); RK.box(0.06,0.14,0.06,0.01,0x5A6178,d.x-0.2,PH+0.98,d.z-0.2); RK.box(0.26,0.06,0.18,0.02,0xF6C40A,d.x+0.32,PH+0.95,d.z+0.05);
    for(let i=0;i<4;i++) RK.box(0.22,0.012,0.3,0,i%2?0xFFFFFF:0xE8EDF8,d.x+0.05,PH+0.935+i*0.012,d.z+0.08); }
  g.add(noTheme(IN.build(.9,false))); g.add(RK.build(.55)); }
/* v49: lantai robotik goods-to-person: kode QR lantai, lajur cincin, pengisian, stasiun petik & isi ulang, konveyor ke kandang paket keluar */
function buildGtpView(s,g,shell){ const P=s.gp, G=s.gtp, W=s.W, fz=s.fz, IN=new Parts(), RK=new Parts(), y=PH+0.012;
  /* kode QR di tiap sel grid (titik navigasi robot) + garis lajur */
  const zs=[P.rows.P1.z,P.zB,P.rows.P2.z,P.rows.P3.z,P.zF]; for(const z of zs) for(const x of [P.xW,...P.cols,P.xE]) IN.box(0.16,0.012,0.16,0,0x1E2A55,x,y,z);
  for(const z of [P.zF,P.zB]) for(const sd of [-0.62,0.62]) IN.box(P.xE-P.xW+1.3,0.012,0.05,0,0x60A5FA,0,y,z+sd);
  for(const x of [P.xW,P.xE]) for(const sd of [-0.62,0.62]) IN.box(0.05,0.012,P.zF-P.zB+1.3,0,0x60A5FA,x+sd,y,(P.zF+P.zB)/2);
  const chev=(x,z,dir)=>{ for(const sd of [-1,1]) IN.add(gR(0.34,0.012,0.06,0),0x60A5FA,x-dir*0.1,y+0.001,z+sd*0.1,dir*sd*0.75); };
  for(let x=P.xW+1.9;x<P.xE-1.2;x+=3.75){ chev(x,P.zF,1); chev(x,P.zB,-1); }
  rectLine(IN,0,(P.rows.P1.z+P.zF)/2,P.xE-P.xW+2.0,P.zF-P.rows.P1.z+1.5,y,0xF0B43C);   /* batas grid: orang tidak boleh masuk */
  /* pengisian di sel ujung baris belakang */
  for(const c of G.chargers){ RK.box(0.62,0.5,0.22,0.05,0xF4F6FB,c.x,PH+0.25,-fz+0.22); RK.box(0.3,0.06,0.04,0.01,0x22C55E,c.x,PH+0.4,-fz+0.34); IN.box(0.7,0.012,0.7,0,0x22C55E,c.x,y-0.001,c.z); }
  /* stasiun: pintu bertirai cahaya, layar, rak taruh (put wall) / palet karton untuk isi ulang */
  for(const st of G.st){ const cx=st.cx, cz=st.cz, pick=st.kind==='pick';
    for(const sx of [-1,1]){ RK.box(0.1,1.9,0.1,0.03,0xF6C40A,cx+sx*0.72,PH+0.95,cz+0.62); RK.box(0.04,1.6,0.04,0,0xEF4444,cx+sx*0.72,PH+0.95,cz+0.56); }
    RK.box(1.54,0.12,0.12,0.03,0xF6C40A,cx,PH+1.9,cz+0.62); RK.box(0.5,0.08,0.12,0.02,pick?0x22C55E:0x2E5BFF,cx,PH+2.02,cz+0.62);
    RK.box(0.62,0.42,0.05,0.02,0x1E2A55,cx-1.15,PH+1.35,cz+1.0); RK.box(0.06,0.5,0.06,0.02,0x5A6178,cx-1.15,PH+0.95,cz+1.0); RK.box(0.7,0.05,0.5,0.02,0xF4F6FB,cx-1.15,PH+0.72,cz+1.05);
    if(pick){ for(let r=0;r<3;r++) for(let k=0;k<3;k++){ RK.box(0.34,0.24,0.42,0.03,[0x2E5BFF,0xF97316,0x22C55E][(r+k)%3],cx+0.85+k*0.36,PH+0.2+r*0.34,cz+1.2); } RK.box(1.16,1.06,0.05,0.02,0x9AA3BA,cx+1.21,PH+0.53,cz+1.43); }
    else { RK.box(1.0,0.13,1.0,0.02,0xCB975F,cx+1.25,PH+0.07,cz+1.3); for(let r=0;r<2;r++) for(let k=0;k<4;k++) RK.box(0.44,0.4,0.44,0.03,0xC8925A,cx+1.03+(k%2)*0.46,PH+0.34+r*0.42,cz+1.08+Math.floor(k/2)*0.46); }
    rectLine(IN,cx,cz+1.25,0.7,0.7,y,0xF6C40A);
    decal(g,storeSign(pick?`Stasiun petik ${st.i+1}`:'Stasiun isi ulang',pick?'#2E5BFF':'#0F766E'),2.2,0.32,cx,PH+0.016,cz+2.05,0,-Math.PI/2); }
  /* konveyor paket ke kandang "paket keluar" */
  const cz3=G.st[0].cz+2.6, x0=G.st[0].cx-0.6, x1=W/2-2.4;
  for(const sx of [-1,1]) RK.box(x1-x0,0.08,0.06,0.01,0x5A6178,(x0+x1)/2,PH+0.72,cz3+sx*0.32);
  for(let x=x0;x<x1;x+=0.18) RK.add(gCyl(0.035,0.62,6),0xC3CBDA,x,PH+0.7,cz3,0,1,1,1,Math.PI/2,0);
  for(let x=x0+0.4;x<x1;x+=2.4) for(const sx of [-1,1]) RK.box(0.05,0.66,0.05,0.01,0x5A6178,x,PH+0.36,cz3+sx*0.3);
  for(let x=x0+1.1;x<x1-1;x+=2.9) RK.box(0.42,0.24,0.32,0.03,0xC8925A,x,PH+0.88,cz3);
  { const kx=W/2-1.4, kz=cz3; RK.box(1.6,1.5,0.04,0,0x9AA3BA,kx,PH+0.75,kz-0.8); RK.box(0.04,1.5,1.6,0,0x9AA3BA,kx+0.8,PH+0.75,kz); RK.box(1.6,1.5,0.04,0,0x9AA3BA,kx,PH+0.75,kz+0.8);
    for(let k=0;k<5;k++) RK.box(0.42,0.3,0.34,0.03,0xC8925A,kx-0.4+(k%3)*0.4,PH+0.15+Math.floor(k/3)*0.3,kz-0.3+(k%2)*0.5); decal(g,storeSign('Paket keluar','#178A55'),1.6,0.25,kx,PH+0.016,kz+1.15,0,-Math.PI/2); }
  decal(g,storeSign('Grid robot · dilarang masuk','#B76E00'),3.4,0.4,0,PH+0.016,P.zF+0.95,0,-Math.PI/2);
  g.add(noTheme(IN.build(.9,false))); g.add(RK.build(.55));
  /* pod: rangka + bin berwarna per barang (instanced), kotak pilih ikut posisi pod */
  if(!View.gtp) hidden(View,'gtp',new Map()); const v=View.gtp, FR=new Parts(), BN=new Parts(), ph=1.85;
  for(const [dx,dz] of [[-0.44,-0.44],[0.44,-0.44],[-0.44,0.44],[0.44,0.44]]) FR.box(0.05,ph,0.05,0,0xFFFFFF,dx,ph/2,dz);
  for(let k=0;k<5;k++) FR.box(0.94,0.03,0.94,0,0xFFFFFF,0,0.38+k*0.36,0);
  for(let k=0;k<4;k++) for(const [dx,dz] of [[-0.22,-0.22],[0.22,-0.22],[-0.22,0.22],[0.22,0.22]]) BN.box(0.38,0.24,0.38,0.03,0xFFFFFF,dx,0.53+k*0.36,dz);
  const fr=new InstPool(FR.geometry(),stdMat(.6,true),G.pods.length,{color:true,cast:!LOWP}), bn=new InstPool(BN.geometry(),stdMat(.75,true),G.pods.length,{color:true,cast:!LOWP});
  const recs=G.pods.map(pd=>{ const i=fr.alloc(); bn.alloc(); fr.color(i,0x3B4A6B); bn.color(i,pd.col2||0x2E5BFF); const pb=pickBox(0.96,ph,0.96); g.add(pb); tagRef(pb,'pods',pd.id); return {pd,i,pb,x:null,z:null,y:null}; });
  v.set(s.id,{s,g,fr,bn,recs}); }
function syncGtp(){ if(!View.gtp) return; for(const v of View.gtp.values()){ const s=v.s, ox=s.ox, oz=s.oz;
  for(const r of v.recs){ const pd=r.pd, f=pd.carriedBy&&Store.get('forklifts',pd.carriedBy), y=PH+(f?f.lift:0);
    if(r.x===pd.x&&r.z===pd.z&&r.y===y) continue; r.x=pd.x; r.z=pd.z; r.y=y;
    _pm.compose(_pv.set(pd.x+ox,y,pd.z+oz),_pq.identity(),_ps.setScalar(1)); v.fr.set(r.i,_pm); v.bn.set(r.i,_pm); r.pb.position.set(pd.x,y+0.93,pd.z); } } }
/* v49: isi gedung yang bukan gudang ber-rak (cross-dock, robotik) */
function buildInterior(s,g,shell){ if(s.xd&&typeof buildXdView==='function') buildXdView(s,g,shell); if(s.gtp&&typeof buildGtpView==='function') buildGtpView(s,g,shell); shellBase(s,g,shell,[]); }
/* v49: lantai dalam + dinding pendek + daftar cangkang, untuk SEMUA gudang (dulu hanya gudang ber-rak). extra = bukaan pintu dalam selain bay */
function shellBase(s,g,shell,extra){ const W=s.W, fz=s.fz, cold=s.profile==='cold', SIDE=cold?0xF2F4FA:0x3B69F2, DW=2.3, FL=new Parts(), STB=new Parts(), zi0=-fz, zi1=fz-1.2;
  /* lantai beton dalam gudang (di ketinggian dock) */
  FL.box(W-0.3,0.04,zi1-zi0-0.15,0.01,cold?0xE6ECF6:0xDDE1EA,0,PH-0.015,(zi0+zi1)/2); g.add(FL.build(.9,false));
  /* dinding pendek yang tampil saat cangkang dibuka */
  const hs=1.05, stub=new THREE.Group(); stub.visible=false; g.add(stub);
  STB.box(W+0.3,PH+hs,0.24,0.05,SIDE,0,(PH+hs)/2,-fz+0.1); for(const k of [-1,1]) STB.box(0.24,PH+hs,fz*2-1.2,0.05,SIDE,k*(W/2-0.1),(PH+hs)/2,-0.6);
  STB.box(W+0.36,0.1,0.3,0.03,0xF4F6FB,0,PH+hs+0.05,-fz+0.1); for(const k of [-1,1]) STB.box(0.3,0.1,fz*2-1.2,0.03,0xF4F6FB,k*(W/2-0.1),PH+hs+0.05,-0.6);
  { const ops=[...s.bays.map(b=>b.x),...(extra||[])].sort((a,b)=>a-b), e=[-W/2]; ops.forEach(x=>e.push(x-DW/2,x+DW/2)); e.push(W/2);
    for(let i=0;i<e.length;i+=2){ const a=e[i], b=e[i+1]; if(b-a>0.05) STB.box(b-a,0.3,0.3,0.04,0xEEF1F8,(a+b)/2,PH+0.15,fz-0.2); } }
  for(const [x,z] of [[-W/2,fz],[W/2,fz],[-W/2,-fz],[W/2,-fz]]) STB.box(0.36,PH+hs+0.15,0.36,0.08,cold?0x1F3A93:0x3463F2,x,(PH+hs+0.15)/2,z);
  stub.add(STB.build(.7));
  hidden(View,'shells',View.shells||new Map()); View.shells.set(s.id,{s,shell,stub,t:1,want:1}); }
/* buka/tutup cangkang: t=1 tertutup, 0 terbuka. Cangkang "turun" ke dinding pendek supaya isi gudang terlihat */
function syncShells(dt){ if(!View.shells) return; for(const v of View.shells.values()){ const w=INSIDE.want(v.s)?0:1; if(Math.abs(v.t-w)<1e-3&&v.done) continue; v.done=false;
  v.t+=clamp(w-v.t,-dt*3.2,dt*3.2); if(Math.abs(v.t-w)<1e-3){ v.t=w; v.done=true; }
  const k=v.t; v.shell.visible=k>0.02; v.shell.scale.y=Math.max(0.02,k*k*(3-2*k)); v.stub.visible=k<0.98; } }
function storeSign(text,bg){ return canvasTex(1024,160,(x,w,h)=>{ x.fillStyle=bg; x.fillRect(0,0,w,h); x.fillStyle='#fff'; x.font='800 96px "Plus Jakarta Sans", system-ui, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(T(text).toUpperCase(),w/2,h/2+4); }); }
/* v76: halaman toko & mal: parkiran pelanggan dua deret dengan mulut jalan di kedua sisi, taman utara, taman barat & timur. Jalur truk (z > fz+8) dibiarkan kosong */
function storeYard(s,B,BB,W,D,fz,mall){ const {xi0,xi1,zi0}=s.bounds, WT=new Parts(), K=yardKit(B,B,BB,WT,s.ox,s.oz), xa=xi0+1, xb=xi1-1, zS=-fz-4.1, zN=-fz-21, za=-fz-12.6, edge=SW+0.2;
  K.rect(xi0-edge,za-3,xa,za+3,0.125,G_ASP); K.rect(xb,za-3,xi1+edge,za+3,0.125,G_ASP); K.rect(xa,zN,xb,zS,0.125,G_ASP); K.kerb(xa,zS,xb,zS); K.kerb(xa,zN,xb,zN); for(const x of [xa,xb]){ K.kerb(x,zN,x,za-3.1); K.kerb(x,za+3.1,x,zS); }
  for(const x of [xi0-0.4,xi1+0.4]) for(let i=0;i<5;i++) K.rect(x-0.8,za-2.6+i*1.1,x+0.8,za-2.05+i*1.1,0.137,0xFFFFFF,0.012);
  for(let x=xi0+3;x<xi1-0.2;x+=2.9) if(x-1.45>xa) K.rect(x-1.5,-fz-9.4,x-1.4,-fz-4.6,0.137,0xFFFFFF,0.012);   /* petak deret depan (mobilnya dari buildStoreView) */
  K.stalls(xa+0.5,xb-0.5,-fz-18.3,-1,0.62); for(let x=xa+8;x<xb-6;x+=17){ K.arrow(x,za+1.4,-Math.PI/2); K.arrow(x+6,za-1.6,Math.PI/2); }
  K.rect(-W/2-4.2,zS+0.1,-W/2,fz-4.4,0.15,G_PATH); K.rect(-W/2,zS+0.1,W/2+2.4,-fz-0.2,0.15,G_PATH);
  { const y0=zi0+0.5, y1=zN-0.5; if(y1-y0>3){ K.lawn(xa,y0,xb,y1); const m=(y0+y1)/2+0.8; K.curve([[xa+1,m+0.6],[xa+18,m-0.6],[xa+40,m+0.8],[xa+62,m-0.5],[xb-1,m+0.6]],1.5); for(let x=xa+9;x<xb-5;x+=16){ K.bench(x,y1-0.8,Math.PI); K.post(x+3,y1-0.7); K.flowers(x+7,y1-0.9,2.8,0.9); } } }
  const wx0=xa, wx1=-W/2-5, wz0=zS+0.8, wz1=fz-4.8, ex0=W/2+3, ex1=xb, ez1=fz+6.5;
  /* barat: taman + kafe (mal) atau kios buah (supermarket) */
  K.lawn(wx0,wz0,wx1,wz1); if(s.xs0-1.2>wx0+4) K.lawn(wx0,wz1+0.3,s.xs0-1.2,fz+7.5); const wm=(wz0+wz1)/2; K.path(wx1,wm,wx0+4,wm,1.8); K.fountain(wx0+(wx1-wx0)*0.38,wm,Math.min(2.4,(wz1-wz0)/2-2.4)); for(const t of [0.12,0.62,0.86]){ const x=lerp(wx0,wx1,t); K.tree(x,wz0+1.8,0.62,['kt','mg','fb'][Math.floor(t*3)]); K.bench(x+2.4,wz0+1.1,0); K.flowers(x,wz1-1.0,2.6,0.9); K.post(x+2.2,wm+1.6); }
  for(const [t,z] of [[0.15,fz-1.5],[0.7,fz-0.5],[0.4,fz+4.2]]){ const x=lerp(wx0+2,s.xs0-3,t); if(s.xs0-1.2>wx0+6) K.tree(x,z,0.72,['tb','mg','kl'][Math.floor(t*4)%3]); }
  /* timur: alun-alun kafe + rumput */
  const px1=Math.min(ex1,ex0+14); K.rect(ex0-0.6,wz0,px1,ez1,0.15,0xE2D6C0); const PC=[0xD23B3B,0xF2B53A,0x2E6FD8,0x178A55,0xE8762C]; let n=0; for(let x=ex0+2.4;x<px1-1.4;x+=4.6) for(let z=wz0+2.6;z<ez1-1.6;z+=5) K.cafe(x+(n%2)*0.6,z,mall?PC[n++%5]:(n++,0x178A55));
  if(ex1-px1>4){ K.lawn(px1+0.4,wz0,ex1,ez1); const gm=(px1+ex1)/2, zm=(wz0+ez1)/2; if(ex1-px1>13.5) K.playground(gm,zm-1); else K.gazebo(gm,zm); for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1]]) K.tree(gm+dx*((ex1-px1)/2-2),dz<0?wz0+1.8:ez1-1.8,0.62,dx*dz>0?'mg':'kt'); K.bench(gm,ez1-0.9,Math.PI); }
  if(!WT.empty){ const m=WT.build(.12,false); m.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:.1}); View.sites.get(s.id).g.add(m); } }
function buildStoreView(s){
  const g=new THREE.Group(); g.position.set(s.ox,0,s.oz); scene.add(g); View.sites.set(s.id,{g});
  const W=s.W,D=s.D,H=s.H,fz=s.fz, mall=s.type==='Mal', acc=new THREE.Color(s.color).getHex() /* v75: dulu dikonversi dua kali, ungu mal jadi biru tua */, R=rng(strHash(s.id));
  const B=new Parts(), GLs=new Parts(), LN=new Parts(), BB=new BlobBatch();
  /* gedung */
  B.box(W,H,D,0.12,mall?0xF1EEF8:0xF7F5EE,0,H/2,0);
  B.box(W+0.3,0.9,D+0.3,0.12,acc,0,H-0.45,0);
  B.box(W+0.5,0.25,D+0.5,0.08,0xFFFFFF,0,H+0.12,0);
  if(mall){ B.box(W*0.45,2.2,D*0.5,0.15,0xE6E1F2,-W*0.15,H+1.3,-D*0.1); B.box(W*0.45+0.2,0.3,D*0.5+0.2,0.08,acc,-W*0.15,H+2.45,-D*0.1);
    if(!LOOK.real) for(let i=0;i<3;i++) B.add(gCyl(0.7,0.4,14),0xF4F6FB,W*0.25,H+0.45,-D*0.3+i*1.8); }
  else for(let i=0;i<3;i++) B.box(1.4,0.7,1.0,0.12,0xF4F6FB,-W/2+2+i*2.2,H+0.6,-D*0.2);
  /* fasad kaca di sisi barat (menghadap kamera) */
  GLs.add(gR(0.08,H*0.62,D*0.8,0),0xFFFFFF,-W/2-0.05,H*0.42,0);
  if(mall) GLs.add(gR(0.08,H*0.3,D*0.8,0),0xFFFFFF,-W/2-0.05,H*0.85-0.6,0);
  for(let k=-2;k<=2;k++) B.box(0.12,H*0.65,0.14,0.03,0xD7DCEA,-W/2-0.1,H*0.42,k*D*0.18);
  B.box(0.4,0.22,3.4,0.08,acc,-W/2-0.3,H*0.78,0);
  if(LOOK.real){ /* v75: detail toko & mal: pilaster, panel dinding, jendela atas, kanopi masuk, parapet, AC atap; mal dapat kubah kaca & layar vertikal */
    const c=(sx,sy,sz,cl,px,py,pz,r=0)=>B.box(sx,sy,sz,r,cl,px,py,pz), PN=mall?0xDAD5E4:0xE4E0D4, DK=0x2B303A, db=s.bays[0].x, np=Math.round(W/3.6), ty=H-1.25;
    c(W+0.16,0.7,D+0.16,0x9A978F,0,0.35,0); for(let i=0;i<=np;i++){ const x=-W/2+0.2+i*(W-0.4)/np; if(Math.abs(x-db)>1.7) c(0.32,H-0.9,0.22,PN,x,(H-0.9)/2,fz+0.08); c(0.32,H-0.9,0.22,PN,x,(H-0.9)/2,-fz-0.08); }
    for(let i=0;i<np;i++){ const x=-W/2+0.2+(i+0.5)*(W-0.4)/np, w=(W-0.4)/np-0.7; for(const k of [1,-1]){ if(mall||k<0||Math.abs(x-db)>2){ GLs.add(gR(w,mall?1.5:0.9,0.08,0),0xFFFFFF,x,mall?H*0.62:H-1.75,k*(fz+0.03)); c(w+0.16,0.1,0.2,0xF4F6FB,x,(mall?H*0.62-0.8:H-2.25),k*(fz+0.08)); c(0.06,mall?1.5:0.9,0.12,0xF4F6FB,x,mall?H*0.62:H-1.75,k*(fz+0.05)); }
        if(k<0||Math.abs(x-db)>2.4){ GLs.add(gR(w,1.5,0.08,0),0xFFFFFF,x,PH+1.25,k*(fz+0.03)); c(w+0.2,0.1,0.75,acc,x,PH+2.2,k*(fz+0.36)); c(w+0.1,0.08,0.18,0xF4F6FB,x,PH+0.46,k*(fz+0.08)); } } }
    if(mall) for(const y of [H*0.49]) c(W+0.24,0.22,D+0.24,0xFFFFFF,0,y,0,0.03);
    /* pintu masuk pelanggan di sisi barat */
    c(2.2,0.18,5.0,DK,-W/2-1.1,3.05,0,0.05); c(2.3,0.1,5.1,acc,-W/2-1.1,3.18,0); for(const e of [-2.2,2.2]) B.add(gCyl(0.1,2.95,10),0xD7DCEA,-W/2-2.0,1.5,e); c(1.9,0.08,4.6,0xCFCAC0,-W/2-1.05,0.12,0); for(const e of [-0.62,0.62]){ c(0.06,2.3,1.16,0x39465A,-W/2-0.12,1.25,e); c(0.08,0.5,0.05,0xE9EDF4,-W/2-0.17,1.2,e*0.25); }
    for(const e of [-3.4,3.4]){ c(0.9,0.55,1.5,0xB9B4AA,-W/2-1.0,0.33,e,0.06); if(LEAFY) treeEmit(leafInto(B),-W/2-1.0,e,0.8,'pd',(a,b,q)=>hsh(a+s.ox,b+s.oz,q),true); }
    /* parapet + atap */
    for(const k of [-1,1]){ c(W+0.5,0.55,0.2,0xF7F5EE,0,H+0.5,k*(D/2+0.15)); c(0.2,0.55,D+0.5,0xF7F5EE,k*(W/2+0.15),H+0.5,0); }
    for(let i=0;i<(mall?4:3);i++){ const x=W*0.12+i*2.5, z=D*0.22; if(x>W/2-1.4) break; c(1.9,0.95,1.4,0xE3E6EA,x,H+0.75,z,0.05); for(const e of [-0.42,0.42]) B.add(gCyl(0.36,0.06,12),0x3E444C,x+e,H+1.26,z); } c(W*0.3,0.35,0.4,0xC3C7CB,W*0.2,H+0.45,D*0.02,0.03);
    if(mall){ const qx=W*0.2, qz=-D*0.28; c(5.4,0.5,2.7,0xF4F6FB,qx,H+0.4,qz,0.04); GLs.add(gBody('mlsk',[[-1.2,0],[1.2,0],[0.95,0.6],[0.4,0.95],[-0.4,0.95],[-0.95,0.6]],2.5,0),0xFFFFFF,qx,H+0.62,qz); for(let i=0;i<=5;i++) B.add(gBody('mlrb',[[-1.24,0],[1.24,0],[0.98,0.63],[0.42,0.99],[-0.42,0.99],[-0.98,0.63]],0.04,0),0xF4F6FB,qx-2.5+i,H+0.62,qz);
      const tw=W*0.45, td=D*0.5, tx=-W*0.15, tz=-D*0.1; for(const k of [-1,1]) for(let i=0;i<5;i++) GLs.add(gR(tw/5-0.35,1.2,0.06,0),0xFFFFFF,tx-tw/2+(i+0.5)*tw/5,H+1.35,tz+k*(td/2+0.02)); }
    else for(const x of [-W*0.36,-W*0.1]) c(1.6,0.06,D*0.34,0xC6D8E2,x,H+0.28,D*0.2); }
  /* dock */
  const bx=s.bays[0].x, DW=2.3, DH=2.7;
  for(const k of [-1,1]) B.box(0.16,DH+0.14,0.24,0.05,acc,bx+k*(DW/2+0.06),PH+(DH+0.14)/2-0.04,fz+0.06);
  B.box(DW+0.44,0.16,0.24,0.05,acc,bx,PH+DH+0.06,fz+0.06);
  const door=new THREE.Mesh(gR(DW-0.02,DH,0.06,0),doorMat); door.position.set(bx,PH+DH/2,fz+0.02); door.castShadow=true; g.add(door);
  const lamp=RB(g,0.16,0.16,0.06,0.04,LAMP[0],bx+DW/2+0.36,PH+2.4,fz+0.08,{cast:false});
  View.docks.set(s.bays[0].id,{door,lamp,open:0});
  const dk=pickBox(2.6,3.2,1.0); dk.position.set(bx,PH+1.5,fz+0.4); g.add(dk); tagRef(dk,'docks',s.bays[0].id);
  for(const k of [-1,1]) B.box(0.26,0.42,0.16,0.07,0x2B2F3A,bx+k*1.0,PH-0.3,s.zE+0.06);
  B.box(2.2,0.03,1.4,0.02,0xB5BEDC,bx,PH+0.015,s.zE-0.72);
  /* papan nama */
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(W*0.7,mall?13:8),mall?1.3:1.0),new THREE.MeshBasicMaterial({map:storeSign(s.name,s.color),transparent:true}));
  sign.position.set(mall?W*0.12:-W*0.08,H-0.45,fz+0.17); g.add(sign);
  const side=sign.clone(); side.rotation.y=-Math.PI/2; side.position.set(-W/2-0.17,H-0.45,0); side.scale.setScalar(0.75); g.add(side);
  /* platform + jalur */
  const PL=new Parts(), conc=0xE4E8F4, yE=PH+0.012;
  PL.box(s.xs1-s.xs0,PH,3.4,0.05,conc,(s.xs0+s.xs1)/2,PH/2,fz+1.7); PL.box(-W/2-s.xs0,PH,10.2,0.05,conc,(s.xs0-W/2)/2,PH/2,fz+1.5);
  PL.box(s.xs1-s.xs0,0.03,0.16,0,0xF0B43C,(s.xs0+s.xs1)/2,yE,s.zE-0.1); PL.box(0.16,0.03,10.2,0,0xF0B43C,s.xs0+0.1,yE,fz+1.5);
  for(let x=s.xs0+0.5;x<s.xs1;x+=1.0){ PL.box(0.5,0.012,0.05,0,0xFFFFFF,x,yE,s.zc+0.72); PL.box(0.5,0.012,0.05,0,0xFFFFFF,x,yE,s.zc-0.72); }
  BB.add(s.xs1-s.xs0+3,5,(s.xs0+s.xs1)/2,fz+2,0.1,true); BB.add(-W/2-s.xs0+3,12,(s.xs0-W/2)/2,fz+1.5,0.1,true); BB.add(W+4,D+4,0,0,0.1,true);
  for(const sl of s.slots){ rectLine(LN,sl.x,sl.z,1.2,1.2,PH+0.014); const pb=pickBox(1.0,1.0,1.0); pb.position.set(sl.x,PH+0.5,sl.z); g.add(pb); tagRef(pb,'slots',sl.id); View.slots.set(sl.id,pb); }
  for(const r of s.rest){ B.box(0.62,1.0,0.38,0.12,0xF4F6FB,r.x,PH+0.5,fz-2.75); B.box(0.3,0.08,0.04,0.02,0x22C55E,r.x,PH+0.82,fz-2.55); }
  rectLine(LN,bx,s.zDock,2.7,7.2,0.1);
  const {xi0,xi1,zi0,zi1}=s.bounds;
  /* parkir pelanggan & pepohonan */
  for(let x=xi0+3;x<xi1-3;x+=2.9){ const z=-fz-7; LN.box(0.08,0.01,4.8,0,0xFFFFFF,x-1.45,0.1,z); if(R()<0.75) addCar(B,pick([0xF3F5FB,0x2E5BFF,0x9AA4C2,0xE0573B,0x17A090,0x3B4A7A],R),x,z,Math.PI); }
  if(!LOOK.real) B.box(xi1-xi0-2,0.03,7,0.3,0xD9DEEC,(xi0+xi1)/2,0.09,-fz-7); else storeYard(s,B,BB,W,D,fz,mall);
  for(let x=xi0+3;x<xi1-2;x+=7){ if(LOOK.real){ realTree(B,x,zi0+1.6,0.85,1,s.ox,s.oz); continue; } B.add(gCyl(0.11,1.0,6),0xB58B63,x,0.6,zi0+1.6); B.add(gSph(1,10),0x5FB880,x,1.8,zi0+1.6,0,0.9,1.15,0.9); }
  g.add(B.build(.62)); g.add(PL.build(.85)); g.add(noTheme(LN.build(.9,false)));
  const gm=GLs.build(.15,false); gm.material=new THREE.MeshStandardMaterial({color:C(mall?0x8FA7E8:0x9CC9B4),roughness:.15,metalness:.1,emissive:C(0xFFE3B0),emissiveIntensity:0}); g.add(gm); View.nightMats.push({m:gm.material,max:0.7});
  const pk=pickBox(W,H,D); pk.position.set(0,H/2,0); g.add(pk); tagRef(pk,'stores',s.id);
  BB.build(g);
}

/* ---------- mode tampilan bersih: sembunyikan keramaian kota, fokus ke operasi gudang ---------- */
let CLEAN=false;
function applyClean(on){ CLEAN=on; for(const o of View.clutter) o.visible=!on; if(SIGPOOL) SIGPOOL.mesh.visible=!on; }

/* ---------- v36: KRL layang ----------
   Jalur kereta komuter layang di atas Jl. z=-38 (di belakang deretan gudang BKS-01, BGR-01, BGR-02), dengan Stasiun Cibinong di x=0.
   Murni tampilan: tidak ada perlintasan sebidang, jadi truk & mobil tidak terpengaruh. Pilar diletakkan di median, jauh dari persimpangan. */
const RAIL={z:-38,y:9.2,x0:-780,x1:780,v:16,acc:0.7,dwell:30,idle:40,t:0,cars:8,carL:19.8,trains:[],stX:0,stName:'Stasiun Cibinong'};
RAIL.top=RAIL.y+0.66;
function railSchedule(){ const R=RAIL, D=R.v*R.v/(2*R.acc), L0=R.x1, cruise=(L0-D)/R.v, td=R.v/R.acc; return {D,L0,cruise,td,T:cruise*2+td*2+R.dwell,P:cruise*2+td*2+R.dwell+R.idle}; }
/* posisi pusat rangkaian (s dari ujung barat/timur), kecepatan, dan fase */
function trainAt(t){ const R=RAIL, S=railSchedule(); let u=((t%S.P)+S.P)%S.P;
  if(u<S.cruise) return {s:R.v*u,v:R.v,ph:'jalan'}; u-=S.cruise;
  if(u<S.td) return {s:S.L0-S.D+R.v*u-0.5*R.acc*u*u,v:R.v-R.acc*u,ph:'melambat'}; u-=S.td;
  if(u<R.dwell) return {s:S.L0,v:0,ph:'berhenti',left:R.dwell-u}; u-=R.dwell;
  if(u<S.td) return {s:S.L0+0.5*R.acc*u*u,v:R.acc*u,ph:'berangkat',dep:u}; u-=S.td;
  if(u<S.cruise) return {s:S.L0+S.D+R.v*u,v:R.v,ph:'jalan'}; return {s:2*S.L0+400,v:0,ph:'luar'}; }
/* v47: papan nama dengan ukuran huruf yang menyesuaikan lebar teks (dulu nama panjang menabrak tulisan "KRL · Commuter") */
function railTex(text,sub='KRL · Commuter',W=512){ return canvasTex(W,64,(x,w,h)=>{ x.fillStyle='#1B2A6B'; x.fillRect(0,0,w,h); x.fillStyle='#F2B53A'; x.fillRect(0,h-6,w,6);
  const a=T(text), b=sub?T(sub):'', FA='"Plus Jakarta Sans",system-ui,sans-serif'; x.textBaseline='middle';
  x.font='600 24px system-ui'; const wb=b?x.measureText(b).width:0; let fa=34; x.font=`700 ${fa}px ${FA}`; const wa=x.measureText(a).width, room=w-44-(b?wb+26:0);
  if(wa>room){ fa=Math.max(15,Math.floor(fa*room/wa)); x.font=`700 ${fa}px ${FA}`; }
  x.fillStyle='#fff'; x.fillText(a,22,h/2-2); if(b){ x.textAlign='right'; x.font='600 24px system-ui'; x.fillStyle='#BFD0FF'; x.fillText(b,w-20,h/2-2); } }); }
/* papan petunjuk sederhana (jalur, keluar, parkir, pangkalan ojek, gerobak) */
function stnTex(text,bg='#1B2A6B',fg='#FFFFFF',W=256,H=48,icon=null){ return canvasTex(W,H,(x,w,h)=>{ x.fillStyle=bg; x.fillRect(0,0,w,h); const t=T(text);
  let f=Math.round(h*0.5); const FA='"Plus Jakarta Sans",system-ui,sans-serif'; x.font=`700 ${f}px ${FA}`; const iw=icon?h*0.75:0, room=w-16-iw;
  const tw=x.measureText(t).width; if(tw>room){ f=Math.max(10,Math.floor(f*room/tw)); x.font=`700 ${f}px ${FA}`; }
  x.fillStyle=fg; x.textBaseline='middle'; x.textAlign='center'; x.fillText(t,(w+iw)/2,h/2+1);
  if(icon){ x.font=`700 ${Math.round(h*0.62)}px system-ui`; x.fillText(icon,8+iw/2,h/2+1); } }); }
const STN={on:false,PT:0,FL:0,CY:5.6,CX:64,peds:[],pool:[],side:{},ojek:[],vend:[],fixed:[],t:0,vis:true};
const ST_OPEN=[[-34,-26],[26,34]], ST_COLX=[-70,-54,-38,-22,-6,6,22,38,54,70], ST_BENCH=[-62,-46,-14,14,46,62], ST_DOORX=[-7.6,-2.6,2.6,7.6];
const ST_MAIN={xs:-1.35,xe:1.35,zt:-45.2,zb:-55.2}; /* tangga utama (lajur turun) & eskalator (lajur naik) ke plaza utara */
const ST_SIDE={1:{z:-31.9,xf:82,xt:72.4},'-1':{z:-44.1,xf:-82,xt:-72.4}}; /* tangga samping (jejak sama dengan STATION_STAIRS di c_sim) */
const ST_DOORS=[]; for(let i=0;i<8;i++) for(const d of ST_DOORX) ST_DOORS.push(+((i-3.5)*19.8+d).toFixed(2)); ST_DOORS.sort((a,b)=>a-b);
const ST_BLDG=[[-34.5,-60.3],[-18.5,-62.8],[-2.5,-61.75]], ST_OJX=[9.5,11.1,12.7,14.3,15.9], ST_CART=[[21.2,'Kopi','#7C2D12',0x9A3412],[28.6,'Gorengan','#B45309',0xD97706],[33.8,'Nasi uduk','#0F766E',0x0F766E]];
/* KRL beroperasi ±04.15 sampai lewat tengah malam */
const railSvc=h=>!(h>=0.5&&h<4.25);
/* v78: papan dua muka (tulisan tidak terbalik dari belakang) dalam satu mesh */
function twoFace(w,h,d=0.012){ const a=w/2,b=h/2, g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-a,-b,d,a,-b,d,a,b,d,-a,b,d, a,-b,-d,-a,-b,-d,-a,b,-d,a,b,-d],3)); g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2)); g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1,0,0,-1,0,0,-1,0,0,-1,0,0,-1],3)); g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]); return g; }
/* v78: rel di atas kerikil & bantalan beton: satu tekstur berulang (panjang 1,4 m = dua bantalan, lebar 6,6 m = dua jalur) */
const trackTex=()=>canvasTex(LOWP?64:128,LOWP?256:512,(x,w,h)=>{ const R=rng(781), m=v=>v/6.6*h; x.fillStyle='#8B867E'; x.fillRect(0,0,w,h); const C_=['#A39E95','#77726B','#96918A','#6A655F','#B0ABA1'], q=w/128; for(let i=0;i<(LOWP?1400:5200);i++){ x.fillStyle=C_[Math.floor(R()*5)]; const a=(1.2+R()*2.6)*q; x.fillRect(R()*w,R()*h,a,a*(0.7+R()*0.6)); }
  for(const c of [1.5,5.1]) for(const k of [0.25,0.75]){ const y=m(c-1.25), l=m(2.5), sw=w*0.17; x.fillStyle='rgba(40,36,32,.45)'; x.fillRect(k*w-sw/2-2*q,y-2*q,sw+4*q,l+4*q); x.fillStyle='#B9B5AB'; x.fillRect(k*w-sw/2,y,sw,l); x.fillStyle='#CDC9BF'; x.fillRect(k*w-sw/2,y,sw*0.35,l); x.fillStyle='#4A3B30'; for(const e of [-0.72,0.72]) x.fillRect(k*w-sw/2,m(c+e)-m(0.13),sw,m(0.26)); }
  x.fillStyle='rgba(70,46,30,.22)'; for(const c of [1.5,5.1]) for(const e of [-0.72,0.72]) x.fillRect(0,m(c+e)-m(0.2),w,m(0.4)); });
/* v78: kaca lantai tiket: tekstur isi ruangan (lampu plafon, tiang, gerbang tap, loket, orang) berulang tiap 14 m */
const hallTex=night=>canvasTex(LOWP?512:1024,LOWP?96:192,(x,w,h)=>{ const u=w/14, v=h/2.4; const G=x.createLinearGradient(0,0,0,h); if(night){ G.addColorStop(0,'#FFE9BF'); G.addColorStop(1,'#B98F55'); } else { G.addColorStop(0,'#9FB0BE'); G.addColorStop(0.45,'#6F8393'); G.addColorStop(1,'#55646F'); } x.fillStyle=G; x.fillRect(0,0,w,h);
  x.fillStyle=night?'#FFF8E6':'#E9F1F5'; for(let i=0;i<7;i++) x.fillRect((i*2+0.4)*u,0.12*v,1.2*u,0.07*v); x.fillStyle=night?'#8A6A42':'#465561'; x.fillRect(0,h-0.16*v,w,0.16*v);
  const D=night?'#5B4630':'#33424E'; x.fillStyle=D; for(const p of [1.2,8.2]) x.fillRect(p*u,0,0.42*u,h); for(let i=0;i<5;i++){ x.fillStyle=D; x.fillRect((2.6+i*0.95)*u,h-0.98*v,0.28*u,0.9*v); x.fillStyle=i%2?'#39D98A':'#FF6B5E'; x.fillRect((2.66+i*0.95)*u,h-0.94*v,0.16*u,0.07*v); }
  x.fillStyle='#C8202F'; x.fillRect(9.4*u,h-1.75*v,3.4*u,0.3*v); x.fillStyle=night?'#FFFDF3':'#C9D8E2'; x.fillRect(9.5*u,h-1.4*v,3.2*u,0.65*v); x.fillStyle=D; x.fillRect(9.4*u,h-0.75*v,3.4*u,0.6*v);
  const P=(a,k)=>{ x.fillStyle=k; x.beginPath(); x.arc(a*u,h-1.52*v,0.11*v,0,7); x.fill(); x.fillRect((a-0.17)*u,h-1.38*v,0.34*u,0.62*v); x.fillRect((a-0.13)*u,h-0.8*v,0.26*u,0.66*v); }; P(7.4,night?'#6B4A7A':'#3E4C6B'); P(6.75,night?'#7A4A3C':'#6B4438'); P(10.4,D); P(13.4,night?'#3C5B7A':'#2F5068');
  if(!night){ x.fillStyle='rgba(225,238,246,.16)'; for(const a of [0.2,4.4,9]){ x.beginPath(); x.moveTo(a*u,h); x.lineTo((a+1.5)*u,0); x.lineTo((a+2.7)*u,0); x.lineTo((a+1.2)*u,h); x.fill(); } } });
/* v78: gerbong KRL. Sumbu x = panjang, ujung kabin di +x. Badan dari penampang melengkung (sisi tegak, bahu & atap bundar) berwarna baja,
   pita merah-kuning, hidung kabin miring berujung bulat dengan kaca depan hitam. Rancangan sendiri: warna mengingatkan KRL Jabodetabek, tanpa logo operator.
   Titik penting tidak berubah: pintu ST_DOORX, lebar sisi 1,45–1,5, atap 4,05 di atas RAIL.top. */
const thinBox=P=>{ const f=P.box.bind(P); P.box=(w,h,d,r,...a)=>f(w,h,d,Math.min(w,h,d)<0.07||(!HI&&r<0.1)?0:r,...a); return P; };   /* lembar tipis (dan di HP: benda kecil) tanpa sudut membulat, selisihnya tidak terlihat */
function krlParts(L,b){ const ST=0xDDE0E4, SD=0xB4BAC3, RD=0xC8202F, YL=0xF2B53A, DK=0x2B2F38, x0=L/2, H=HI;
  const half=[[1.28,-0.12],[1.42,0.02],[1.45,0.3],[1.45,2.28],[1.4,2.56],[1.24,2.82],[0.95,2.98],[0.5,3.07]], sec=[...half.map(([z,y])=>[z,b+y]),...half.slice().reverse().map(([z,y])=>[-z,b+y])], shell=gBody('krl78',sec,x0,0.05);
  const nose=y=>x0+1.05-0.6*(y-b)/3.1, nz=memo('krlnose',()=>loftX(sec,(H?[[0,0],[0.45,0.02],[0.75,0.09],[0.92,0.2],[1,0.36]]:[[0,0],[0.7,0.08],[1,0.36]]).map(([k,ins])=>({x:y=>lerp(x0-0.05,nose(y),k),ins}))));
  const face=(key,pts,out)=>memo(key,()=>loftX(pts.map(([z,y])=>[z,b+y]),[{x:y=>nose(y)-0.3,ins:0},{x:y=>nose(y)+out*0.6,ins:0},{x:y=>nose(y)+out,ins:0.02}]));
  const wheel=gCyl(0.43,0.12,H?18:10), hub=gCyl(0.2,0.16,H?10:6);
  const bogie=(P,x)=>{ for(const s of [-1,1]){ P.box(2.9,0.24,0.16,0.05,0x3A3F4A,x,b-0.42,s*1.16); P.box(0.9,0.2,0.3,0.05,0x4A505B,x,b-0.22,s*1.1); for(const k of [-1.05,1.05]){ P.add(wheel,0x6B7078,x+k,b-0.45,s*0.76,0,1,1,1,Math.PI/2,0); P.add(hub,0x3A3F4A,x+k,b-0.45,s*1.2,0,1,1,1,Math.PI/2,0); if(H) P.add(gCyl(0.13,0.34,8),0x8A8F98,x+k*0.62,b-0.26,s*1.2); } } P.box(1.6,0.3,1.9,0.08,DK,x,b-0.4,0); };
  const car=(P,cab)=>{ P.add(shell,ST,0,0,0); const x1=x0+0.004, w=2*x1;
    for(const s of [-1,1]){ const z=s*1.452; P.box(w,0.34,0.02,0,RD,0,b+0.98,z); P.box(w,0.07,0.024,0,YL,0,b+1.2,z); P.box(w,0.05,0.022,0,YL,0,b+0.78,z); P.box(w,0.12,0.02,0,RD,0,b+2.33,z-s*0.004); if(H) for(const y of [0.2,0.34,0.48,0.62]) P.box(w,0.025,0.03,0,SD,0,b+y,z);
      /* rongga pintu: ambang, dalam yang terang, tiang pegangan */
      for(const x of ST_DOORX){ P.box(1.42,2.2,0.02,0.02,0x8E949E,x,b+1.5,s*1.458); P.box(1.26,2.05,0.03,0,0x5C636F,x,b+1.5,s*1.462); P.box(1.26,1.2,0.032,0,0x8894A3,x,b+1.72,s*1.463); P.box(1.26,0.1,0.034,0,0xF4EBD2,x,b+2.38,s*1.463); if(H) for(const k of [-0.3,0.3]) P.box(0.035,1.9,0.036,0,YL,x+k,b+1.45,s*1.465); P.box(1.4,0.05,0.12,0.01,YL,x,b+0.42,s*1.49); }
      /* bingkai jendela hitam di antara pintu + layar tujuan */
      for(const x of [-5.1,0,5.1]) P.box(3.42,1.12,0.02,0.05,0x20242C,x,b+1.76,s*1.455); for(const x of [-8.98,8.98]) P.box(0.92,1.12,0.02,0.05,0x20242C,x,b+1.76,s*1.455); }
    /* kolong: kotak alat, tabung udara, bogie */
    P.box(L-0.8,0.22,2.3,0.05,DK,0,b-0.2,0); for(const [x,l,h,c] of [[-3.1,1.7,0.6,0x4A505B],[-0.7,2.2,0.5,0x5A6069],[1.9,1.5,0.62,0x434852],[3.6,1.0,0.45,0x5A6069]]) for(const s of [-1,1]) P.box(l,h,0.75,0.06,c,x,b-0.52,s*0.88); if(H) P.add(gCyl(0.2,1.6,10),0x8A8F98,-3.1,b-0.6,0,0,1,1,1,0,Math.PI/2);
    for(const x of [-6.7,6.7]) bogie(P,x);
    /* atap: AC berkisi & rusuk melintang */
    if(H) for(let x=-9;x<=9;x+=1.5) P.box(0.05,0.03,1.9,0,SD,x,b+3.06,0); for(const x of cab?[-5.4,1.2]:[-5.2,5.2]){ P.box(3.4,0.34,1.75,0.14,0xC6CBD3,x,b+3.2,0); P.box(3.0,0.05,1.35,0.03,0x9AA1AC,x,b+3.38,0); for(const k of [-0.75,0.75]){ P.add(gCyl(0.46,0.05,H?16:10),0x3A3F4A,x+k,b+3.41,0); if(H) for(const e of [0,1.57]) P.box(0.86,0.03,0.06,0,0x8A8F98,x+k,b+3.44,0,e); } }
    /* sambungan antargerbong */
    for(const e of cab?[-1]:[-1,1]){ P.box(0.16,2.4,1.5,0.04,0x2A2E37,e*(x0+0.04),b+1.35,0); P.box(0.3,0.2,0.3,0.03,0x23262E,e*(x0+0.05),b-0.25,0); }
    if(!cab) return; P.add(nz,RD,0,0,0); P.add(face('krlmask',[[0.98,1.2],[1.05,1.55],[1.02,2.2],[0.92,2.5],[0.66,2.68],[-0.66,2.68],[-0.92,2.5],[-1.02,2.2],[-1.05,1.55],[-0.98,1.2]],0.03),0x0E1218,0,0,0); P.add(face('krlchin',[[0.94,1.06],[0.96,1.14],[-0.96,1.14],[-0.94,1.06]],0.035),YL,0,0,0); P.add(face('krlbmp',[[0.8,0.12],[0.88,0.3],[-0.88,0.3],[-0.8,0.12]],0.05),0xE9ECF0,0,0,0);
    for(const s of [-1,1]) P.box(0.08,0.24,0.62,0.04,0x14181F,nose(b+0.72)+0.02,b+0.72,s*0.66); P.box(0.05,0.17,1.05,0.02,0xFFB547,nose(b+2.5)+0.045,b+2.5,0); if(H) for(const s of [-1,1]) P.add(gR(0.03,0.85,0.03,0),0x6B7078,nose(b+1.75)+0.05,b+1.75,s*0.42,0,1,1,1,s*0.35,0.19);
    P.box(0.75,0.42,2.1,0.12,DK,x0+0.5,b-0.28,0); P.box(0.5,0.22,0.3,0.05,0x4A505B,x0+1.12,b-0.2,0);
    /* pantograf satu lengan sampai kawat (5,1 di atas RAIL.top) */
    const pt=b+3.1; P.box(1.5,0.12,1.3,0.03,0x4A505B,6.6,pt+0.05,0); for(const s of [-1,1]) for(const k of [-0.55,0.55]) P.add(gCyl(0.07,0.22,8),0x8C4A2F,6.6+k,pt+0.1,s*0.5); P.add(gR(1.35,0.07,0.09,0),0x3A3F4A,6.7,pt+0.42,0,0,1,1,1,0,-0.42); P.add(gR(1.5,0.05,0.07,0),0x3A3F4A,6.72,pt+0.85,0,0,1,1,1,0,0.26); P.box(0.3,0.04,1.6,0.02,0x23262E,7.42,b+4.14,0); for(const s of [-1,1]) P.add(gR(0.06,0.04,0.3,0),0x23262E,7.42,b+4.08,s*0.92,0,1,1,1,s*0.45,0); };
  const lamps=(P,lead)=>{ for(const s of [-1,1]) P.box(0.05,0.15,lead?0.24:0.2,0.03,lead?0xFFF8E4:0xFF2A2A,nose(b+0.72)+0.065,b+0.72,s*(lead?0.8:0.52)); };
  return {car,lamps}; }
function buildRailView(){
  const R=RAIL, Z=R.z, Y=R.y, g=new THREE.Group(); scene.add(g); const P=thinBox(new Parts()), GL=thinBox(new Parts()), TOP=Y+0.45;
  const PT=TOP+1.08, FL=STN.CY+0.4, CX=STN.CX; STN.PT=PT; STN.FL=FL;
  const vx=[]; for(let k=GRID.x0;k<=GRID.x1+1;k++) vx.push((k-0.5)*PX);
  const nearJ=x=>Math.abs(x)<262&&vx.some(j=>Math.abs(x-j)<13);
  const STW=82; /* setengah panjang peron (8 kereta × 19,8 m) */
  /* pilar T di median jalan */
  for(let x=R.x0+12;x<=R.x1;x+=24){ if(nearJ(x)) continue; const st=Math.abs(x-R.stX)<STW+2;
    if(st){ P.box(1.1,Y-0.45,1.3,0.18,0xD3D9E6,x,(Y-0.45)/2,Z); P.box(1.5,0.95,13.6,0.14,0xC6CDDD,x,Y-0.55,Z); } else { P.add(gRings('pilar78',[[0,0.62,0.78],[Y-2,0.62,0.78],[Y-1.2,0.68,1.15]],HI?18:10),0xD3D9E6,x,0,Z); P.add(gBody('pier78',[[-3.7,Y-0.42],[3.7,Y-0.42],[3.7,Y-0.78],[1.1,Y-1.65],[-1.1,Y-1.65],[-3.7,Y-0.78]],0.72,0.06),0xC6CDDD,x,0,Z); P.box(2.2,0.35,2.4,0.06,0xBFC4CC,x,0.2,Z); } }
  /* dek + parapet + kerikil + rel */
  P.box(R.x1-R.x0,0.9,7.4,0.08,0xE7EBF4,0,Y,Z); P.box(R.x1-R.x0,0.16,7.5,0.02,0xA9B2C9,0,Y-0.52,Z);
  for(const s of [-1,1]){ for(const [a,b] of [[R.x0,-STW-2],[STW+2,R.x1]]){ P.box(b-a,0.75,0.26,0.05,0xF3F5FA,(a+b)/2,TOP+0.37,Z+s*3.57); P.box(b-a,0.06,0.3,0.02,0x2E5BFF,(a+b)/2,TOP+0.52,Z+s*3.72); } }
  P.box(R.x1-R.x0,0.12,6.6,0,0x8B867E,0,TOP+0.05,Z); for(const tz of [-1.8,1.8]) for(const rz of [-0.72,0.72]){ P.box(R.x1-R.x0,0.03,0.15,0,0x5B4638,0,TOP+0.135,Z+tz+rz); P.box(R.x1-R.x0,0.09,0.05,0,0x5B4638,0,TOP+0.17,Z+tz+rz); P.box(R.x1-R.x0,0.025,0.085,0,0xC3C8CF,0,TOP+0.215,Z+tz+rz); }
  { const t=trackTex(); t.wrapS=THREE.RepeatWrapping; t.repeat.set((R.x1-R.x0)/1.4,1); const m=new THREE.Mesh(new THREE.PlaneGeometry(R.x1-R.x0,6.6),new THREE.MeshStandardMaterial({map:t,roughness:1})); m.rotation.x=-Math.PI/2; m.position.set((R.x0+R.x1)/2,TOP+0.125,Z); m.receiveShadow=true; g.add(m); }
  /* tiang listrik aliran atas (LAA); di dalam stasiun tiangnya berdiri di antara dua jalur supaya peron bebas */
  for(let x=R.x0+24;x<=R.x1;x+=48){ if(Math.abs(x-R.stX)<STW) continue; for(const s of [-1,1]) P.box(0.2,6.2,0.2,0.04,0x9AA3BA,x,TOP+3.1,Z+s*3.35); P.box(0.14,0.18,6.9,0.03,0x9AA3BA,x,TOP+5.7,Z); }
  for(let x=-72;x<=72;x+=24){ P.box(0.22,6.0,0.22,0.04,0x9AA3BA,x,TOP+3.0,Z); P.box(0.12,0.16,4.4,0.03,0x9AA3BA,x,TOP+5.65,Z); for(const s of [-1,1]) P.box(0.05,0.32,0.05,0,0x5A6178,x,TOP+5.45,Z+s*1.8); }
  for(const tz of [-1.8,1.8]){ P.box(R.x1-R.x0,0.035,0.035,0,0x5A6178,0,TOP+5.35,Z+tz); if(HI) P.box(R.x1-R.x0,0.025,0.025,0,0x6B7388,0,TOP+5.8,Z+tz); }
  /* ---- peron samping: lantai dengan lubang tangga ke concourse di sisi luar ---- */
  const seg=(x0,x1)=>{ const out=[]; let a=x0; for(const [h0,h1] of ST_OPEN){ if(h1<=a||h0>=x1) continue; if(h0>a) out.push([a,h0]); a=Math.max(a,h1); } if(a<x1) out.push([a,x1]); return out; };
  for(const s of [-1,1]){ const zz=o=>Z+s*o;
    P.box(STW*2+4,0.9,1.75,0.04,0xE7EBF4,0,Y,zz(4.575)); P.box(STW*2,1.08,1.75,0.04,0xDDE2EE,0,TOP+0.54,zz(4.575));
    for(const [a,b] of seg(-STW-2,STW+2)) P.box(b-a,0.9,1.65,0.04,0xE7EBF4,(a+b)/2,Y,zz(6.275));
    for(const [a,b] of seg(-STW,STW)) P.box(b-a,1.08,1.55,0.04,0xDDE2EE,(a+b)/2,TOP+0.54,zz(6.225));
    P.box(STW*2,0.03,0.16,0,0xF4F6FB,0,PT+0.01,zz(3.78)); P.box(STW*2,0.04,0.32,0,0xF2B53A,0,PT+0.02,zz(4.02)); /* tepi peron & jalur pemandu kuning */
    /* pagar tepi luar: alas beton + kaca + pegangan */
    P.box(STW*2,0.3,0.18,0.04,0xF3F5FA,0,PT+0.15,zz(7.0)); GL.box(STW*2,0.78,0.05,0,0xCFE0FF,0,PT+0.69,zz(7.0)); P.box(STW*2,0.06,0.12,0.02,0x9AA3BA,0,PT+1.1,zz(7.0));
    /* lubang tangga: anak tangga turun ke lantai concourse, dinding sumur, pagar kaca */
    for(const [a,b] of ST_OPEN){ const top=Math.abs(a)<Math.abs(b)?a:b, bot=top===a?b:a, dd=Math.sign(bot-top), L=b-a, n=17, rise=(PT-FL)/n, run=(L-0.6)/n, mx=(a+b)/2;
      P.box(L,1.98,0.15,0,0xDDE2EE,mx,(PT+TOP-0.9)/2,zz(6.925));
      for(let k=0;k<n;k++){ const x=top+dd*(0.3+run*(k+0.5)), y=PT-rise*(k+1); P.box(run+0.03,0.14,1.32,0,k%2?0xB7BECC:0xC3C9D6,x,y+0.07,zz(6.15)); }
      for(const o of [5.47,6.83]) P.box(L,PT-FL,0.05,0,0x3B4354,mx,(PT+FL)/2,zz(o)); P.box(0.05,PT-FL,1.4,0,0x3B4354,bot,(PT+FL)/2,zz(6.15));
      GL.box(L-0.2,0.85,0.04,0,0xCFE0FF,mx+dd*0.1,PT+0.45,zz(5.43)); P.box(L-0.2,0.05,0.08,0.02,0x9AA3BA,mx+dd*0.1,PT+0.9,zz(5.43));
      GL.box(0.04,0.85,1.38,0,0xCFE0FF,bot,PT+0.45,zz(6.15)); for(const x of [top+dd*0.2,mx,bot]) P.box(0.06,0.92,0.06,0,0x9AA3BA,x,PT+0.46,zz(5.43));
      P.box(L,0.12,1.42,0,0x2B3040,mx,FL-0.06,zz(6.15)); }
    /* atap peron: rangka baja + panel polikarbonat tembus pandang (kereta & penumpang tetap terlihat dari kamera atas) */
    for(const x of ST_COLX){ P.box(0.2,3.75,0.2,0.04,0xB9C1D8,x,PT+1.88,zz(6.75)); P.box(0.14,0.14,3.6,0.02,0xB9C1D8,x,PT+3.78,zz(5.85)); }
    for(const [o,dy] of [[4.15,0],[7.5,0.12]]) P.box(STW*2+2,0.14,0.14,0.02,0xA9B2C9,0,PT+3.78+dy,zz(o));
    GL.add(gR(STW*2+2,0.04,3.5,0),0xDCE6F6,0,PT+3.92,zz(5.83),0,1,1,1,s*0.035,0);
    for(let x=-STW;x<=STW;x+=4) P.box(0.05,0.05,3.5,0,0xC3CCE2,x,PT+3.95,zz(5.83));
    P.box(STW*2+2,0.26,0.12,0.03,0xF4F6FB,0,PT+3.93,zz(7.6)); P.box(STW*2+2.02,0.09,0.14,0.02,0x2E5BFF,0,PT+4.02,zz(7.6)); P.box(STW*2+2,0.16,0.1,0.03,0xF4F6FB,0,PT+3.86,zz(4.08)); for(const x of [-STW-0.95,STW+0.95]) P.add(gR(0.12,0.2,3.6,0),0xF4F6FB,x,PT+3.9,zz(5.84),0,1,1,1,s*0.035,0);
    /* bangku menghadap rel */
    for(const x of ST_BENCH){ const zb=zz(6.3); for(const dx of [-0.38,0.38]){ P.add(gR(0.66,0.07,0.46,0.03),0x2E5BFF,x+dx,PT+0.465,zb,0,1,1,1,-s*0.05,0); P.add(gR(0.66,0.44,0.06,0.03),0x2E5BFF,x+dx,PT+0.76,zb+s*0.25,0,1,1,1,s*0.16,0); } P.box(1.6,0.07,0.09,0.02,0x8A8F98,x,PT+0.39,zb); for(const dx of [-0.8,0,0.8]) P.box(0.05,0.2,0.42,0.02,0x8A8F98,x+dx,PT+0.57,zb); for(const dx of [-0.55,0.55]){ P.box(0.07,0.38,0.07,0,0x8A8F98,x+dx,PT+0.2,zb); P.box(0.09,0.04,0.42,0.01,0x8A8F98,x+dx,PT+0.02,zb); } }
    /* tempat sampah & papan informasi */
    for(const x of [-36,36]) [[-0.42,0x16A34A],[0,0x2E5BFF],[0.42,0xF2B53A]].forEach(([k,c])=>{ P.box(0.36,0.72,0.36,0.06,c,x+k,PT+0.38,zz(6.6)); P.box(0.38,0.07,0.38,0.03,0x23262E,x+k,PT+0.76,zz(6.6)); });
    /* v78: garis antre di depan pintu, ubin, mesin minuman, papan peta, APAR, kipas */
    for(const x of ST_DOORS){ if(Math.abs(x)>STW-1) continue; for(const k of [-1,1]){ P.box(0.07,0.012,1.0,0,0xFFFFFF,x+k*1.55,PT+0.008,zz(4.85)); P.box(0.07,0.012,1.0,0,0xFFFFFF,x+k*0.82,PT+0.008,zz(4.85)); if(HI) for(const e of [-1,1]) P.box(0.34,0.012,0.06,0,0xF2B53A,x+k*1.185+e*0.11,PT+0.008,zz(4.75),e*s*0.75); } if(HI){ P.box(0.06,0.012,0.7,0,0x2E9FD8,x,PT+0.008,zz(4.75)); for(const e of [-1,1]) P.box(0.3,0.012,0.06,0,0x2E9FD8,x+e*0.09,PT+0.008,zz(5.02),-e*s*0.75); } }
    if(HI) for(let x=-STW+2;x<STW;x+=2) P.box(0.025,0.006,3.0,0,0xBFC4CE,x,PT+0.003,zz(5.3)); for(const o of [4.45,5.55]) P.box(STW*2,0.006,0.025,0,0xBFC4CE,0,PT+0.003,zz(o));
    for(const [x,c] of [[-19.4,0xC8202F],[-18.2,0x2563EB],[19.4,0x178A55]]){ const z=zz(6.5); P.box(1.05,1.95,0.75,0.05,c,x,PT+1.0,z); P.box(0.72,1.15,0.04,0.02,0x141B30,x-0.1,PT+1.25,zz(6.11)); for(let a=0;a<4;a++) for(let q=0;q<3;q++) P.box(0.12,0.2,0.03,0.01,[0xF2B53A,0xE5484D,0x7CC6DA,0xF4F6FB][(a+q)%4],x-0.34+a*0.16,PT+0.86+q*0.36,zz(6.085)); P.box(0.14,0.4,0.03,0.01,0xE9EDF4,x+0.4,PT+1.2,zz(6.11)); P.box(0.7,0.2,0.04,0.02,0x23262E,x-0.1,PT+0.35,zz(6.11)); }
    for(const x of [-10.5,10.5]){ P.box(1.9,1.35,0.08,0.03,0x1B2A6B,x,PT+1.45,zz(6.7)); P.box(1.7,1.0,0.03,0.01,0xF7F9FC,x,PT+1.36,zz(6.645)); P.box(1.7,0.14,0.032,0,0xC8202F,x,PT+1.99,zz(6.645)); [[0xC8202F,0.15],[0x2563EB,-0.1],[0xF2B53A,-0.3]].forEach(([c,y],i)=>{ P.box(1.4-i*0.25,0.035,0.034,0,c,x-0.05*i,PT+1.36+y,zz(6.643)); for(let k=0;k<5;k++) P.box(0.07,0.07,0.036,0,0x1B2340,x-0.55+k*0.26,PT+1.36+y,zz(6.642)); }); for(const e of [-0.85,0.85]) P.box(0.07,0.9,0.07,0,0x8A8F98,x+e,PT+0.45,zz(6.7)); P.box(1.7,1.12,0.03,0.01,x<0?0xF2B53A:0x178A55,x,PT+1.45,zz(6.755)); P.box(1.0,0.5,0.034,0.02,0xFFFFFF,x-0.2,PT+1.6,zz(6.757)); P.box(1.3,0.1,0.034,0,0xFFFFFF,x-0.05,PT+1.13,zz(6.757)); P.add(gCyl(0.16,0.036,12),0xC8202F,x+0.6,PT+1.6,zz(6.757),0,1,1,1,Math.PI/2,0); }
    for(const x of [-38,-6,22,54]){ P.add(gCyl(0.08,0.42,8),0xD2222E,x+0.22,PT+0.75,zz(6.7)); P.box(0.3,0.3,0.02,0.01,0xD2222E,x,PT+1.5,zz(6.63)); }
    for(const x of ST_COLX){ P.add(gR(0.1,0.1,1.5,0),0xB9C1D8,x,PT+3.35,zz(6.15),0,1,1,1,s*0.62,0); P.box(0.3,0.1,0.3,0.02,0x8A8F98,x,PT+0.05,zz(6.75)); P.box(0.24,0.22,0.3,0.05,0xF4F6FB,x+0.35,PT+3.55,zz(5.0)); P.add(gCyl(0.07,0.12,8),0x23262E,x+0.35,PT+3.42,zz(4.92)); }
    for(let x=-70;x<=70;x+=20) View.lampPts.push([x,PT+3.55,zz(5.6)]); }
  /* ---- concourse (lantai tiket & gerbang tap) di bawah peron, membentang di atas jalan seperti stasiun layang MRT ---- */
  const CZ0=Z-7.1, CZ1=Z+7.1, WH=Y-0.52-FL;
  P.box(CX*2,0.4,14.2,0.05,0xC9CFDC,0,STN.CY+0.2,Z); P.box(CX*2+0.4,0.08,14.4,0.02,0x2E5BFF,0,STN.CY+0.04,Z);
  const HALL=[], wallX=(x0,x1,z,gaps)=>{ let a=x0; const segs=[]; for(const [g0,g1] of gaps||[]){ if(g0>a) segs.push([a,g0]); a=g1; } if(a<x1) segs.push([a,x1]);
    for(const [p,q] of segs){ const m=(p+q)/2, w=q-p; P.box(w,0.55,0.16,0.02,0xEEF1F7,m,FL+0.275,z); HALL.push([p,q,z]); P.box(w,0.4,0.16,0.02,0xEEF1F7,m,FL+WH-0.2,z);
      for(let x=p+2;x<q-0.5;x+=4) P.box(0.1,WH-0.95,0.1,0,0xEEF1F7,x,FL+0.55+(WH-0.95)/2,z+Math.sign(z-Z)*0.06); }
    for(const [g0,g1] of gaps||[]) P.box(g1-g0,0.4,0.16,0.02,0xEEF1F7,(g0+g1)/2,FL+WH-0.2,z); };
  wallX(-CX,CX,CZ1,[]); wallX(-CX,CX,CZ0,[[-2.7,2.7]]);
  const wallZ=(x,gap)=>{ for(const [p,q] of [[CZ0,gap[0]],[gap[1],CZ1]]){ if(q-p<0.05) continue; P.box(0.16,WH,q-p,0.02,0xEEF1F7,x,FL+WH/2,(p+q)/2); } P.box(0.16,0.45,gap[1]-gap[0],0.02,0xEEF1F7,x,FL+WH-0.22,(gap[0]+gap[1])/2); };
  wallZ(CX,[ST_SIDE[1].z-1.25,CZ1]); wallZ(-CX,[CZ0,ST_SIDE[-1].z+1.25]);
  /* ---- tangga utama + eskalator dari concourse ke plaza utara ---- */
  { const zt=CZ0, zb=ST_MAIN.zb, run=zt-zb, n=21, rise=FL/n, sl=Math.atan2(FL,run), len=Math.hypot(run,FL), mz=(zt+zb)/2;
    for(let k=0;k<n;k++){ const z=zt-run*(k+0.5)/n, y=FL-rise*(k+0.5); P.box(2.1,rise+0.02,run/n+0.02,0,k%2?0xC9CED8:0xD6DAE3,-1.35,y,z); }
    P.add(gR(2.1,0.3,len,0),0xB9C0CF,-1.35,FL/2-0.25,mz,0,1,1,1,-sl,0); /* bawah tangga */
    P.add(gR(2.0,0.22,len,0),0x3A4152,1.35,FL/2,mz,0,1,1,1,-sl,0); /* badan eskalator */
    for(let k=1;k<26;k++){ const f=k/26; P.box(1.6,0.02,0.06,0,0x9AA3BA,1.35,FL*(1-f)+0.12,zt-run*f); }
    for(const x of [-2.45,-0.2,0.25,2.45]){ P.add(gR(0.1,0.18,len,0),0x9AA3BA,x,FL/2+0.95,mz,0,1,1,1,-sl,0); GL.add(gR(0.04,0.8,len,0),0xCFE0FF,x,FL/2+0.5,mz,0,1,1,1,-sl,0); }
    P.add(gR(0.08,0.06,len,0),0x1B1E27,0.3,FL/2+1.0,mz,0,1,1,1,-sl,0); P.add(gR(0.08,0.06,len,0),0x1B1E27,2.4,FL/2+1.0,mz,0,1,1,1,-sl,0);
    GL.add(gR(5.8,0.05,len+1.2,0),0xDCE6F6,0,FL/2+3.2,mz-0.6,0,1,1,1,-sl,0); /* atap tangga */
    for(const x of [-2.8,2.8]) for(const [z,h] of [[zb-0.2,3.2],[mz,FL/2+3.0]]) P.box(0.14,h,0.14,0.03,0xB9C1D8,x,h/2,z);
    P.box(6.2,0.12,2.4,0.04,0xD6DAE3,0,0.14,zb-1.15); /* pelataran kaki tangga */
    /* gapura pintu masuk + papan nama, mesin tiket KMT */
    for(const x of [-3.5,3.5]) P.box(0.5,4.5,0.5,0.06,0x1B2A6B,x,2.3,zb-1.9); P.box(7.5,0.95,0.55,0.06,0x1B2A6B,0,4.8,zb-1.9);
    for(const x of [-4.7,4.7]){ P.box(0.9,1.85,0.62,0.06,0xD8262E,x,1.0,zb-0.6); P.box(0.6,0.42,0.04,0.02,0x1B2340,x,1.38,zb-0.92); P.box(0.7,0.12,0.06,0.02,0xF4F6FB,x,1.75,zb-0.92); }
    View.lampPts.push([0,4.2,zb-2.3],[-2.8,3.0,zb+2],[2.8,3.0,zb+2]); }
  const portal=new THREE.MeshBasicMaterial({map:railTex(R.stName,'KRL',512)});
  for(const [z,ry] of [[ST_MAIN.zb-2.19,Math.PI],[ST_MAIN.zb-1.61,0]]){ const b=new THREE.Mesh(new THREE.PlaneGeometry(7.2,0.9),portal); b.position.set(0,4.8,z); b.rotation.y=ry; g.add(b); }
  /* ---- tangga samping: naik dari trotoar ke bordes lalu masuk ujung concourse (di bawah dek, di luar jalur kendaraan) ---- */
  for(const s of [1,-1]){ const S=ST_SIDE[s], z=S.z, n=21, run=Math.abs(S.xf-S.xt), rise=FL/n, sl=Math.atan2(FL,run), len=Math.hypot(run,FL), d=Math.sign(S.xt-S.xf);
    for(let k=0;k<n;k++){ const x=S.xf+d*run*(k+0.5)/n, y=rise*(k+0.5); P.box(run/n+0.02,rise+0.02,2.2,0,k%2?0xC9CED8:0xD6DAE3,x,y,z); }
    P.add(gR(len,0.3,2.2,0),0xB9C0CF,(S.xf+S.xt)/2,FL/2-0.25,z,0,1,1,1,0,d*sl);
    const xl=s*CX; P.box(Math.abs(S.xt-xl),0.35,2.4,0.04,0xD6DAE3,(S.xt+xl)/2,FL-0.175,z);
    for(const o of [-1.15,1.15]){ P.add(gR(len,0.08,0.08,0),0x9AA3BA,(S.xf+S.xt)/2,FL/2+0.95,z+o,0,1,1,1,0,d*sl); GL.add(gR(len,0.8,0.04,0),0xCFE0FF,(S.xf+S.xt)/2,FL/2+0.5,z+o,0,1,1,1,0,d*sl);
      P.box(Math.abs(S.xt-xl),0.08,0.08,0,0x9AA3BA,(S.xt+xl)/2,FL+0.95,z+o); GL.box(Math.abs(S.xt-xl),0.8,0.04,0,0xCFE0FF,(S.xt+xl)/2,FL+0.5,z+o);
      for(const x of [S.xt,s*68]) P.box(0.18,FL-0.35,0.18,0.03,0xB9C1D8,x,(FL-0.35)/2,z+o); } }
  /* ---- plaza stasiun di sisi utara: parkir motor, pangkalan ojek, gerobak jajanan ---- */
  const PY=0.12; P.box(87,0.06,14.2,0.05,0xE4DDD0,0,0.09,-52.7);
  for(let x=-42;x<=42;x+=6) P.box(0.04,0.005,14,0,0xD3CBBD,x,0.125,-52.7);
  /* parkir motor beratap */
  const BIKES=[];
  const rows=LOWP?[-50.9]:[-48.7,-53.3], BK=[0x111827,0xC0392B,0xF4F6FB,0x2E5BFF,0x9AA3BA,0x16A34A,0x7C2D12,0x334155];
  for(const z of rows) for(let x=-40.6;x<=-14.2;x+=0.98){ if(hsh(x,z,3)<0.12) continue; BIKES.push(['motor',x,z,(z<-51?0:Math.PI)+(hsh(x,z,4)-0.5)*0.16,BK[Math.floor(hsh(x,z,7)*BK.length)]]); }
  buildParked(BIKES,false); for(let x=-41;x<=-13.8;x+=0.98) for(const z of rows) P.box(0.05,0.012,1.9,0,0xFFFFFF,x-0.09,0.126,z);
  GL.box(29,0.05,9.4,0,0xD8E2F0,-27.4,3.0,-51); for(const x of [-41.6,-34.6,-27.4,-20.2,-13.2]) for(const z of [-46.5,-55.5]) P.box(0.12,2.95,0.12,0.02,0x9AA3BA,x,1.5,z);
  P.box(1.5,2.3,1.3,0.06,0xF4F6FB,-11.6,1.25,-57.8); P.box(1.0,0.7,0.04,0.02,0x1B2340,-11.6,1.55,-57.14); P.box(1.7,0.12,1.5,0.03,0xF97316,-11.6,2.45,-57.8);
  /* pangkalan ojek: bangku beratap terpal */
  for(const k of [-0.15,0,0.15]) P.box(2.6,0.06,0.13,0.02,0x9A6B42,19.2,0.5,-49.9+k); for(const x of [18.1,20.3]) P.box(0.08,0.44,0.44,0,0x4A505B,x,0.3,-49.9);
  for(let k=0;k<9;k++) P.add(gR(0.4,0.05,2.5,0),k%2?0xF4F6FB:0x16A34A,17.6+k*0.4,2.55,-49.6,0,1,1,1,0.12,0); P.box(3.7,0.16,0.05,0.01,0x15803D,19.2,2.32,-48.4); P.box(3.4,0.02,2.9,0,0xC9C5BB,19.2,0.125,-49.6); for(const x of [17.6,20.8]) for(const z of [-48.6,-50.6]) P.box(0.08,2.5,0.08,0,0x9AA3BA,x,1.27,z);
  /* gerobak jajanan di bawah pohon peneduh */
  ST_CART.forEach(([x,,,col],ci)=>{ const z=-58.2, c2=[0xE5484D,0xF2C230,0x2E5BFF][ci%3];   /* v78: etalase kaca, isi dagangan, atap bergaris, payung dua warna */
    P.box(1.8,0.7,0.9,0.05,col,x,0.8,z); P.box(1.84,0.06,0.94,0.02,0xE9ECF0,x,1.17,z); P.box(1.5,0.36,0.03,0.02,0xF7F3E8,x,0.8,z+0.46); GL.box(1.66,0.5,0.8,0,0xCFE8FF,x,1.45,z); for(const a of [-0.85,0.85]) for(const b of [-0.41,0.41]) P.box(0.05,0.75,0.05,0,0xC3C8CF,x+a,1.5,z+b);
    for(let k=0;k<6;k++) P.add(ci===0?gCyl(0.07,0.26,8):gSph(0.1,6),ci===0?[0x7C2D12,0xF4F6FB,0xC8202F][k%3]:ci===1?[0xD9963A,0xB8692B][k%2]:[0xF7F3E8,0x5E9A45,0xE5484D][k%3],x-0.6+(k%3)*0.42,1.32,z-0.15+(k>2?0.3:0)); P.add(gCyl(0.16,0.3,10),0x9AA1AC,x+0.6,1.35,z);
    for(let k=0;k<6;k++) P.add(gR(0.34,0.05,1.25,0),k%2?0xF7F3E8:col,x-0.85+k*0.34,1.92,z+0.08,0,1,1,1,0.12,0); for(const dx of [-0.7,0.7]){ P.add(gCyl(0.34,0.07,14),0x1B1E27,x+dx*1.3,0.46,z,Math.PI/2,1,1,1,0,Math.PI/2); P.add(gCyl(0.1,0.09,8),0xC3C8CF,x+dx*1.3,0.46,z,Math.PI/2,1,1,1,0,Math.PI/2); }
    P.add(gCyl(0.03,2.7,6),0x9AA3BA,x-0.95,1.4,z+0.75); P.add(gCone(1.3,0.5,12),c2,x-0.95,2.85,z+0.75); P.add(gCylT(1.3,1.3,0.1,12),0xF7F3E8,x-0.95,2.57,z+0.75); P.add(gCylT(0.7,0.72,0.06,12),0xF7F3E8,x-0.95,2.8,z+0.75);
    for(const dx of [-0.5,0.5]){ P.add(gCylT(0.17,0.13,0.4,10),0x2E5BFF,x+dx,0.33,-56.4); P.add(gCyl(0.18,0.04,10),0x1F46D8,x+dx,0.54,-56.4); } });
  /* lampu plaza */
  for(const [x,z] of [[-30,-59.2],[-8,-59.2],[8,-46.2],[24,-46.2],[36,-59.2]]){ P.add(gCyl(0.07,4.6,6),0x9AA3BA,x,2.38,z); P.box(0.5,0.12,0.32,0.02,0xEEF1F8,x,4.6,z); View.lampPts.push([x,4.5,z]); }
  /* v78: plaza: pita paving, jalur pemandu, tonggak pembatas, bak pohon, bangku, zona antar-jemput. Dicatat ke YARD, jadi warga (LIFE) ikut duduk di sini */
  for(let z=-59;z<=-46.4;z+=3.1) P.box(87,0.008,0.35,0,0xB9826A,0,0.124,z); for(let x=-3.6;x<=3.6;x+=7.2) P.box(0.35,0.01,14,0,0xB9826A,x,0.125,-52.7); P.box(0.34,0.012,3.6,0,0xE9B83A,0,0.127,-57.6); P.box(40,0.012,0.34,0,0xE9B83A,-20,0.127,-59.3); P.box(43,0.012,0.34,0,0xE9B83A,21.5,0.127,-59.3);
  for(let x=-42.5;x<=42.5;x+=2.5){ if(Math.abs(x)<4||(x>37&&x<43)||Math.abs(x-9)<1) continue; P.add(gCyl(0.09,0.75,HI?10:6),0x4A505B,x,0.48,-45.95); P.add(gCyl(0.095,0.09,HI?10:6),0xF2B53A,x,0.74,-45.95); }
  let TRP=null, PB=null; if(LOOK.real){ TRP=new Parts(); PB=new BlobBatch(); const K=yardKit(P,TRP,PB,null); K.solid(0,-50.3,3.1,5.4); K.solid(-27.4,-51,14.6,5); K.solid(13.6,-49.5,6.2,1.7); K.solid(28,-57.6,9,1.6); K.solid(-11.6,-57.8,1,0.9); for(const k of [-1,1]){ K.solid(k*3.5,-57.1,0.35,0.35); K.solid(k*4.7,-55.8,0.6,0.5); }
    const bed=(x0,z0,x1,z1)=>{ K.rect(x0,z0,x1,z1,0.52,0xCFC9BD,0.42); K.rect(x0+0.22,z0+0.22,x1-0.22,z1-0.22,0.54,0x86A85C,0.1); K.solid((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2); };
    const tr=(x,z,s,k)=>{ realTree(TRP,x,z,s,k,0,0); PB.add(s*2.4,s*2.4,x,z,0.56); }, fl=(x,z,n,c)=>{ for(let i=0;i<n;i++){ const a=x+(hsh(x+i,z,1)-0.5)*1.6, b=z+(hsh(x,z+i,2)-0.5)*1.2; P.add(gIco(0),0x4F7A35,a,0.62,b,i,0.24,0.16,0.24); P.add(gIco(0),c[i%c.length],a,0.77,b,i,0.14,0.1,0.14); } };
    bed(-10.4,-53.6,-4.6,-47.2); tr(-7.5,-49.2,0.62,'mg'); tr(-7.4,-52.2,0.5,'fb'); fl(-9.3,-50.6,HI?9:4,[0xE86FA6,0xF4F5F7]); fl(-5.8,-50.6,HI?9:4,[0xF2B53A,0xD9343F]); K.bench(-7.5,-54.4,Math.PI); K.bench(-4.0,-50.4,Math.PI/2);
    bed(4.0,-51.0,8.2,-47.6); tr(6.1,-49.3,0.55,'kt'); fl(6.1,-50.2,HI?8:4,[0x8E5BD0,0xF4F5F7]);
    bed(24,-51.4,29.4,-48.2); bed(31.6,-51.4,37,-48.2); tr(26.7,-49.8,0.6,'tb'); tr(34.3,-49.8,0.62,'mg'); for(const x of [24.9,28.5,32.5,36.1]) fl(x,-49.8,HI?7:3,x>30?[0xF2B53A,0xE8762C]:[0xD9343F,0xF4F5F7]); K.bench(30.5,-50.4,Math.PI/2); }
  /* papan petunjuk */
  const sign=(txt,x,y,z,ry,w,h,bg,fg,icon)=>{ const m=new THREE.Mesh(twoFace(w,h),new THREE.MeshBasicMaterial({map:stnTex(txt,bg,fg,Math.round(64*w/h),64,icon)})); m.position.set(x,y,z); m.rotation.y=ry; g.add(m); return m; };
  for(const s of [-1,1]){ const tx=s<0?'Jalur 1 · Arah Jakarta Kota':'Jalur 2 · Arah Bogor';
    for(const x of [-48,0,48]){ sign(tx,x,PT+2.85,Z+s*5.2,0,4.2,0.55,'#1B2A6B','#FFFFFF'); P.box(0.03,0.75,0.03,0,0x9AA3BA,x-1.6,PT+3.5,Z+s*5.2); P.box(0.03,0.75,0.03,0,0x9AA3BA,x+1.6,PT+3.5,Z+s*5.2); }
    for(const [a,b] of ST_OPEN){ const top=Math.abs(a)<Math.abs(b)?a:b; sign('Pintu Keluar · Exit',top,PT+2.6,Z+s*6.15,0,2.4,0.42,'#15803D','#FFFFFF','↓'); } }
  /* v78: layar jadwal di peron: jalur, jam, tujuan, dan kedatangan kereta (digambar ulang hanya saat isinya berubah) */
  STN.pids=[-1,1].map((s,k)=>{ const draw=(x,w,h,o)=>{ x.fillStyle='#0B1020'; x.fillRect(0,0,w,h); x.fillStyle=s<0?'#C8202F':'#2563EB'; x.fillRect(0,0,w,34); const F='"Plus Jakarta Sans",system-ui,sans-serif', fit=(t,px,wt,mx)=>{ x.font=`${wt} ${px}px ${F}`; const m=x.measureText(t).width; if(m>mx) x.font=`${wt} ${Math.floor(px*mx/m)}px ${F}`; }; x.textBaseline='middle'; x.textAlign='left'; x.fillStyle='#fff'; fit(T(o[0]),21,700,230); x.fillText(T(o[0]),14,18); x.textAlign='right'; x.font=`700 21px ${F}`; x.fillText(o[1],w-14,18); x.textAlign='left'; x.fillStyle='#FFC24A'; fit(T(o[2]),36,800,w-28); x.fillText(T(o[2]),14,64); x.fillStyle='#8FF0B8'; fit(T(o[3]),25,700,w-28); x.fillText(T(o[3]),14,105); };
    const o0=['Jalur '+(k+1),'','',''], tex=canvasTex(384,128,(x,w,h)=>draw(x,w,h,o0)), sc=tex.image.width/384, geo=twoFace(2.7,0.9,0.07), mt=new THREE.MeshBasicMaterial({map:tex});
    for(const x of [-23.4,23.4]){ const m=new THREE.Mesh(geo,mt); m.position.set(x,PT+2.75,Z+s*5.0); g.add(m); P.box(2.82,1.02,0.12,0.04,0x14181F,x,PT+2.75,Z+s*5.0); for(const e of [-1,1]) P.box(0.04,0.7,0.04,0,0x8A8F98,x+e,PT+3.55,Z+s*5.0); }
    return {s,key:'',set(o){ const q=o.join('|'); if(q===this.key) return; this.key=q; const x=tex.image.getContext('2d'); x.setTransform(sc,0,0,sc,0,0); draw(x,384,128,o); tex.needsUpdate=true; }}; });
  sign('Parkir Motor',-27.4,3.45,-46.45,0,3.2,0.6,'#1B2A6B','#FFFFFF','P'); sign('Pangkalan Ojek',19.2,2.95,-48.35,0,2.6,0.48,'#15803D','#FFFFFF');
  for(const [x,t,bg] of ST_CART) sign(t,x,1.98,-57.68,0,1.5,0.32,bg,'#FFFFFF');
  /* nama stasiun besar di dinding concourse (menghadap jalan & plaza) */
  const sm=new THREE.MeshBasicMaterial({map:railTex(R.stName,'KRL · Commuter',768)});
  for(const [x,z,ry] of [[-26,CZ1+0.24,0],[26,CZ1+0.24,0],[0,CZ0-0.24,Math.PI]]){ P.box(13.2,1.22,0.14,0.03,0x121D4F,x,FL+WH-0.5,z-Math.sign(z-Z)*0.08); const b=new THREE.Mesh(new THREE.PlaneGeometry(13,1.08),sm); b.position.set(x,FL+WH-0.5,z); b.rotation.y=ry; g.add(b); }
  if(TRP){ g.add(TRP.build(.8)); PB.build(g); }
  const m=P.build(.7); m.castShadow=true; m.receiveShadow=true; g.add(m);
  const gm=GL.build(.1,false); gm.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:.1,transparent:true,opacity:.32,depthWrite:false}); gm.renderOrder=2; g.add(gm);
  { const pos=[],uv=[],nor=[],ind=[], y0=FL+0.55, y1=FL+WH-0.4; for(const [p,q,z] of HALL){ const o=pos.length/3, n=Math.sign(z-Z), a=n>0?p:q, b=n>0?q:p; pos.push(a,y0,z,b,y0,z,b,y1,z,a,y1,z); uv.push(a/14*n,0,b/14*n,0,b/14*n,1,a/14*n,1); for(let k=0;k<4;k++) nor.push(0,0,n); ind.push(o,o+1,o+2,o,o+2,o+3); }
    const hg=new THREE.BufferGeometry(); hg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); hg.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); hg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); hg.setIndex(ind); const md=hallTex(false), mn=hallTex(true); md.wrapS=mn.wrapS=THREE.RepeatWrapping; const hm=noTheme(new THREE.Mesh(hg,new THREE.MeshStandardMaterial({map:md,emissiveMap:mn,emissive:C(0xFFFFFF),emissiveIntensity:0,roughness:.12,metalness:.1}))); hm.receiveShadow=true; g.add(hm); View.nightMats.push({m:hm.material,max:0.95}); }
  /* rangkaian kereta: badan, ujung kabin, jendela (menyala malam), daun pintu yang bergeser */
  const B=thinBox(new Parts()), CB=thinBox(new Parts()), WN=thinBox(new Parts()), carL=19.6, base=0.95, KR=krlParts(carL,base); KR.car(B,false); KR.car(CB,true);
  for(const x of [-5.1,0,5.1]) for(const s of [-1,1]) for(const k of [-1.09,0,1.09]) WN.box(1.04,0.94,0.03,0.05,0xFFFFFF,x+k,base+1.76,s*1.463);
  for(const s of [-1,1]) for(const x of [-8.9,8.9]) WN.box(0.74,0.94,0.03,0.05,0xFFFFFF,x,base+1.76,s*1.463);
  const n=2*R.cars, mat=gloss(stdMat(.35,true),0.3,0.8);
  const mk=(geo,matr,cnt,cast=true)=>{ const p=new InstPool(geo,matr,cnt,{cast}); for(let i=0;i<cnt;i++) p.set(p.alloc(),_hide); return p; };   /* v78: InstPool, jadi gerbong di luar layar tidak digambar */
  const winMat=new THREE.MeshStandardMaterial({color:C(0x1A2230),roughness:0.12,metalness:0,envMapIntensity:0.45,emissive:C(0xFFEBC4),emissiveIntensity:0}); View.nightMats.push({m:winMat,max:0.72});
  R.mid=mk(B.geometry(),mat,n), R.cab=mk(CB.geometry(),mat,4), R.win=mk(WN.geometry(),winMat,n,false);
  R.leaves=[]; for(const sd of [-1,1]) for(const dl of [-1,1]){ const Q=thinBox(new Parts()); for(const dx of ST_DOORX){ const x=dx+dl*0.315; Q.box(0.62,2.04,0.04,0.02,0xE4E7EB,x,base+1.5,sd*1.49); Q.box(0.624,0.34,0.012,0,0xC8202F,x,base+0.98,sd*1.512); Q.box(0.624,0.07,0.014,0,0xF2B53A,x,base+1.2,sd*1.512); Q.box(0.42,0.82,0.012,0.03,0x141A24,x,base+1.82,sd*1.512); Q.box(0.03,2.04,0.046,0,0x2A2E37,dx+dl*0.012,base+1.5,sd*1.49); }
    const im=mk(Q.geometry(),mat,n,false); R.leaves.push({sd,dl,im}); }
  /* lampu depan putih di kabin terdepan, lampu merah di kabin belakang */
  const lampG=lead=>{ const Q=new Parts(); KR.lamps(Q,lead); return Q.geometry(); }, lm=()=>new THREE.MeshBasicMaterial({vertexColors:true}); R.head=mk(lampG(true),lm(),2,false); R.tail=mk(lampG(false),lm(),2,false);
  /* dua arah: timur (lajur kiri = sisi utara, z-1,8) dan barat (z+1,8), jadwal selang setengah periode */
  const S=railSchedule(); R.trains=[{dir:1,z:Z-1.8,off:0,name:'Bogor → Jakarta Kota',door:0},{dir:-1,z:Z+1.8,off:S.P*0.5,name:'Jakarta Kota → Bogor',door:0}];
}
const _rm=new THREE.Matrix4(), _rq=new THREE.Quaternion(), _rv=new THREE.Vector3(), _rs=new THREE.Vector3(1,1,1), _re=new THREE.Euler(), _rt=new THREE.Matrix4(), _rl=new THREE.Matrix4();
/* waktu (detik) sampai kereta tiba di peron berikutnya; null bila sedang berhenti */
function trainEta(tr){ const R=RAIL, S=railSchedule(), u=(((R.t+tr.off)%S.P)+S.P)%S.P, ua=S.cruise+S.td; if(tr.st&&tr.st.ph==='berhenti') return null; return (ua-u+S.P)%S.P; }
function syncRail(dt){ const R=RAIL; if(!R.mid) return; R.t+=dt; let ci=0, mi=0; const S=railSchedule();
  R.trains.forEach((tr,k)=>{ let st=trainAt(R.t+tr.off); const cyc=Math.floor((R.t+tr.off)/S.P);
    if(cyc!==tr.cyc){ tr.cyc=cyc; tr.on=railSvc(Store.clock.hour); } /* jam operasional diputuskan per putaran, jadi kereta tidak hilang di tengah jalan */
    if(!tr.on) st={s:2*S.L0+400,v:0,ph:'luar'}; tr.st=st;
    const X=tr.dir*(st.s-S.L0), out=st.ph==='luar', side=tr.dir>0?-1:1;
    let o=0; if(st.ph==='berhenti'){ const e=R.dwell-st.left; o=sstep((e-1.2)/1.6)*(1-sstep((e-(R.dwell-5.2))/1.6)); } tr.door=o;
    tr.x=X; for(let i=0;i<R.cars;i++){ const cx=X-tr.dir*(i-(R.cars-1)/2)*R.carL, cab=i===0||i===R.cars-1, ry=(tr.dir>0?0:Math.PI)+(i===R.cars-1?Math.PI:0);
      _re.set(0,ry,0); _rq.setFromEuler(_re); _rm.compose(_rv.set(cx,R.top,tr.z),_rq,_rs);
      const hide=out||Math.abs(cx)>R.x1+10, idx=k*R.cars+i, face=side*Math.round(Math.cos(ry));
      if(cab){ (i===0?R.head:R.tail).set(k,hide?_hide:_rm); R.cab.set(ci++,hide?_hide:_rm); } else R.mid.set(mi++,hide?_hide:_rm);
      R.win.set(idx,hide?_hide:_rm);
      for(const L of R.leaves){ if(hide){ L.im.set(idx,_hide); continue; } _rt.makeTranslation(L.sd===face?L.dl*o*0.6:0,0,0); _rl.multiplyMatrices(_rm,_rt); L.im.set(idx,_rl); } } });
  pidsTick(dt); }
/* isi layar jadwal peron */
function pidsRows(tr,k){ const st=tr.st, e=tr.on?trainEta(tr):null, h=Store.clock.hour, hh=String(Math.floor(h)%24).padStart(2,'0')+'.'+String(Math.floor(h%1*60)).padStart(2,'0'); return ['Jalur '+(k+1),hh,tr.name.split(' → ')[1],!tr.on?'Tidak beroperasi':st.ph==='berhenti'?(st.left<9?'Pintu segera ditutup':'Silakan naik'):st.ph==='melambat'?'Kereta masuk peron':e<60?'Tiba < 1 mnt':`Tiba ${Math.round(e/60)} mnt lagi`]; }
function pidsTick(dt){ STN.pt=(STN.pt||0)-dt; if(STN.pt>0||!STN.pids||STN.vis===false) return; STN.pt=0.5; RAIL.trains.forEach((tr,k)=>STN.pids[k].set(pidsRows(tr,k))); }

/* ---------- v47: kehidupan Stasiun Cibinong (hanya tampilan, tidak menyentuh Store) ----------
   Penumpang datang dari plaza utara (gedung kantor, ujung trotoar, parkiran motor, diantar ojek), naik eskalator ke concourse,
   muncul lewat tangga di peron, menunggu di belakang garis kuning (sebagian duduk), lalu naik saat pintu KRL terbuka.
   Penumpang turun keluar lewat tangga peron → concourse → tangga utama/samping → ojek pangkalan, gerobak jajanan, parkiran, atau gedung.
   Kepadatan mengikuti jam (sibuk pagi ke arah Jakarta, sibuk sore dari Jakarta) dan KRL tidak beroperasi 00.30–04.15.
   Memakai Math.random (lapisan tampilan), jadi sidik jari simulasi tidak berubah. */
const ST_LK={vest:[0xFFFFFF,0x2E5BFF,0x9AA4C2,0xE0573B,0x17A090,0xF2B53A,0x7C3AED,0x334155,0xF4A6B8,0x1F2937,0x0EA5E9,0xB45309],hair:[0x2A2622,0x3B2A20,0x1B1B1B],
  hijab:[0xF4A6B8,0x7C3AED,0x9AA4C2,0x1F2937,0xE0573B,0x0F766E,0xFDE68A,0xFFFFFF],skin:[0xF0C29C,0xD9A57B,0xB9825A,0xE7B48D],pants:[0x2E3550,0x3B4462,0x2A2F3D,0x1F2937,0x5B6378,0x0F172A]};
const stPick=a=>a[Math.floor(Math.random()*a.length)], stRand=(a,b)=>a+Math.random()*(b-a);
function stLook(){ return {vest:stPick(ST_LK.vest),hat:Math.random()<0.35?stPick(ST_LK.hijab):stPick(ST_LK.hair),skin:stPick(ST_LK.skin),pants:stPick(ST_LK.pants),clip:false,civ:true,seed:Math.random()*10}; }
function stRig(look){ const L=look||{vest:0xFFFFFE,hat:0x2A2623,skin:0xD9A57C,pants:0x2E3551,clip:false,civ:true,seed:Math.random()*10}; const rig=makePerson(L); scene.add(rig.g); updatePerson(rig,false);
  return {rig,look:L,phase:L.seed,ww:0,poseT:0,lx:0,lz:0,lh:0,busy:false,k:(STN.nk=(STN.nk||0)+1)}; }
const ST_POOL=()=>LOWP?32:72, ST_RIGS=()=>ST_POOL()+2+1+3+5*2;
function initStation(){ if(!RAIL.mid) return; const N=ST_POOL(); for(let i=0;i<N;i++) STN.pool.push(stRig());
  const Z=RAIL.z, PT=STN.PT;
  /* petugas keamanan peron (PKD), seragam gelap */
  for(const s of [-1,1]){ const R=stRig({vest:0x334155,hat:0x1F2937,skin:stPick(ST_LK.skin),pants:0x111827,clip:false,civ:false,seed:Math.random()*10});
    STN.fixed.push({k:'pkd',s,R,x:s*-10,z:Z+s*5.1,y:PT,h:s<0?0:Math.PI,hx:s*-10,t:stRand(3,9),pose:'look',tx:null}); }
  /* juru parkir berompi oranye */
  STN.fixed.push({k:'parkir',R:stRig({vest:0xF97316,hat:0x1B1B1C,skin:stPick(ST_LK.skin),pants:0x2A2F3E,clip:false,civ:true,seed:Math.random()*10}),x:-13.7,z:-55.9,y:0.12,h:-Math.PI/2,t:4,pose:'look'});
  /* pedagang gerobak */
  ST_CART.forEach(([x],k)=>{ const R=stRig({vest:[0xFFFFFE,0xDC2626,0x0F766F][k],hat:[0x111827,0x2A2622,0xF4A6B8][k],skin:stPick(ST_LK.skin),pants:0x2E3552,clip:false,civ:true,seed:Math.random()*10});
    STN.vend.push({x,R,cust:0,seats:[null,null],t:0,pose:'push'}); });
  /* ojek pangkalan: motor ber-instancing + pengemudi + penumpang boncengan */
  if(!STN.bikePool){ const O=new Parts(); motoParts(O,O);
    STN.bikePool=new InstPool(O.geometry(),gloss(stdMat(.45,true),0.3,0.7),ST_OJX.length,{color:true}); }
  ST_OJX.forEach((x,k)=>{ const i=STN.bikePool.alloc(); STN.bikePool.color(i,'#'+new THREE.Color([0x178A55,0x23262D,0x178A55,0xB4372E,0xC3C9D2][k]).getHexString());
    const drv=stRig({vest:[0x16A34A,0x7C2D12,0x16A34A,0x1E2A55,0x16A34A][k],hat:[0x16A34A,0x111827,0x15803D,0xF4F6FC,0x16A34B][k],skin:stPick(ST_LK.skin),pants:0x23262F,clip:false,civ:true,seed:Math.random()*10});
    STN.ojek.push({i,bx:x,x,z:-49.4,h:Math.PI,hw:Math.PI,st:'base',drv,pil:stRig(),t:stRand(0,6),cust:null,sit:Math.random()<0.6,route:null,v:0,pose:null}); });
  for(const s of [-1,1]) STN.side[s]={next:stRand(0.5,2),prevOpen:0};
  /* peron tidak kosong saat halaman dibuka */
  const D=stDemand(Store.clock.hour); for(const s of [-1,1]) for(let k=0;k<Math.round(D.wait*(D.w[s]||1));k++){ const p=stSpawn(); if(!p) break; p.side=s; p.role='wait'; const w=stWaitSpot(s,p); p.q=[{t:'at',x:w.x,y:PT,z:w.z,h:w.h},...stWaitSteps(p,w)]; }
  STN.on=true; }
function stSpawn(look){ const R=STN.pool.find(r=>!r.busy); if(!R) return null; R.busy=true; const L=look||stLook(); recolorPerson(R.rig,L); R.look=L; R.rx=null;
  const p={R,x:0,y:0,z:0,h:0,v:0,pose:null,vis:false,q:[],side:0,role:''}; STN.peds.push(p); return p; }
function stFree(p){ p.q.length=0; }
/* jumlah penumpang menunggu per peron & penumpang turun per kereta menurut jam */
function stDemand(h){ if(!railSvc(h)) return {wait:0,alight:0,rate:99,w:{'-1':1,'1':1},a:{'-1':1,'1':1}};
  const am=h>=5.5&&h<9, pm=h>=16&&h<19.5, day=h>=9&&h<16, eve=h>=19.5&&h<22.5;
  let w=am||pm?22:day?11:eve?7:3, a=am||pm?14:day?8:eve?5:2; const f=LOWP?0.5:1;
  return {wait:Math.ceil(w*f),alight:Math.ceil(a*f),rate:am||pm?0.8:day?2.0:eve?3.2:8,w:{'-1':am?1.3:pm?0.7:1,'1':am?0.7:pm?1.25:1},a:{'-1':am?0.6:pm?1.0:1,'1':am?1.0:pm?1.4:1}}; }
function stWaitSpot(s,p){ const Z=RAIL.z, peds=STN.peds.filter(q=>q!==p&&q.side===s&&q.spot);
  if(Math.random()<0.22){ for(const x of ST_BENCH) for(const dx of [-0.38,0.38]){ const bx=x+dx; if(!peds.some(q=>q.spot.bench&&Math.abs(q.spot.x-bx)<0.2)){ const sp={x:bx,z:Z+s*6.22,h:s<0?0:Math.PI,bench:true}; p.spot=sp; return sp; } } }
  let best=null; for(let k=0;k<7;k++){ const nearDoor=Math.random()<0.7, x=nearDoor?stPick(ST_DOORS)+stPick([-1,1])*stRand(0.9,1.9):stRand(-75,75), z=Z+s*(nearDoor?stRand(4.3,5.6):stRand(4.4,5.25)), d=peds.reduce((m,q)=>Math.min(m,Math.hypot(q.spot.x-x,q.spot.z-z)),9); if(!best||d>best.d) best={x,z,d}; if(d>0.85) break; }
  const sp={x:best.x,z:best.z,h:(s<0?0:Math.PI)+stRand(-0.4,0.4),bench:false}; p.spot=sp; return sp; }
/* menunggu kereta: berganti gaya (main HP, melihat sekeliling, mengobrol), naik saat pintu sisi peronnya terbuka */
function stWaitSteps(p,w){ const s=p.side;
  return [{t:'wait',h:w.h,fn:(p,dt)=>{ const tr=RAIL.trains.find(t=>(t.dir>0?-1:1)===s), st=tr&&tr.st;
    p.wt=(p.wt??stRand(2,8))-dt; if(p.wt<=0){ p.wt=stRand(6,16); p.wp=w.bench?stPick(['sit','sit','sitchat']):stPick(['phone','phone','look',null,'drink']); }
    p.pose=w.bench?(p.wp||'sit'):(st&&st.ph==='melambat'?null:p.wp); p.h=w.h;
    if(tr&&tr.door>0.85&&st.ph==='berhenti'&&st.left>6.2){ p.bd=(p.bd??stRand(0,2.4))-dt; if(p.bd<=0){
      const dx=ST_DOORS.reduce((b,x)=>Math.abs(x-p.x)<Math.abs(b-p.x)?x:b,ST_DOORS[0])+stRand(-0.3,0.3), Z=RAIL.z, PT=STN.PT;
      const pts=w.bench?[{x:p.x,y:PT,z:Z+s*5.4}]:[]; pts.push({x:dx,y:PT,z:Z+s*4.3},{x:dx,y:PT,z:Z+s*2.2});
      p.spot=null; p.q.splice(1,0,{t:'walk',pts,sp:1.45}); p.q.length=2; return true; } }
    return false; }}]; }
/* titik lubang tangga peron terdekat: atas (lantai peron) & bawah (lantai concourse) */
function stHole(x){ const h=ST_OPEN.reduce((b,o)=>Math.abs((o[0]+o[1])/2-x)<Math.abs((b[0]+b[1])/2-x)?o:b,ST_OPEN[0]); const top=Math.abs(h[0])<Math.abs(h[1])?h[0]:h[1], bot=top===h[0]?h[1]:h[0]; return {top,bot,dd:Math.sign(bot-top)}; }
function stPlatformDown(p,s){ const Z=RAIL.z, PT=STN.PT, FL=STN.FL, H=stHole(p.x);
  return [{t:'walk',pts:[{x:H.top-H.dd*0.6,y:PT,z:Z+s*4.9},{x:H.top+H.dd*0.25,y:PT,z:Z+s*6.15},{x:H.bot-H.dd*0.25,y:FL,z:Z+s*6.15}],sp:1.3}]; }
function stPlatformUp(s,x){ const Z=RAIL.z, PT=STN.PT, FL=STN.FL, H=stHole(x??stRand(-40,40));
  return [{t:'at',x:H.bot-H.dd*0.25,y:FL,z:Z+s*6.15,h:H.dd>0?-Math.PI/2:Math.PI/2},{t:'walk',pts:[{x:H.top+H.dd*0.25,y:PT,z:Z+s*6.15},{x:H.top-H.dd*0.6,y:PT,z:Z+s*4.9}],sp:1.2}]; }
/* tujuan di plaza setelah keluar dari tangga utama */
const ST_PY=0.12;
function stPlazaDest(p){ const r=Math.random(), h=Store.clock.hour, open=h>=5.5&&h<22.5, Y=ST_PY;
  const oj=STN.ojek.find(o=>o.st==='base'&&!o.cust);
  if(oj&&r<0.3){ oj.cust=p; return [{t:'walk',pts:[{x:oj.bx+0.75,y:Y,z:-52.2},{x:oj.bx+0.7,y:Y,z:-49.6}],sp:1.25},{t:'fn',fn:p=>{ oj.paxLook=p.R.look; oj.cust='naik'; stFree(p); }}]; }
  if(open&&r<0.45){ for(const V of STN.vend) for(let k=0;k<2;k++) if(!V.seats[k]){ V.seats[k]=p; const sx=V.x+(k?0.5:-0.5);
    return [{t:'walk',pts:[{x:sx,y:Y,z:-55.4},{x:sx,y:Y,z:-56.35}],sp:1.2},{t:'sit',h:Math.PI,d:stRand(18,40),pose:stPick(['sit','drink','sitchat'])},{t:'fn',fn:()=>{ V.seats[k]=null; }},...stToBuilding()]; } }
  if(r<0.65){ const z=Math.random()<0.5?-49.7:-52.3, x=stRand(-40,-15); return [{t:'walk',pts:[{x:-12.2,y:Y,z:-56.6},{x:-12.2,y:Y,z:-51},{x,y:Y,z:-51},{x,y:Y,z}],sp:1.25},{t:'idle',d:stRand(2,4),pose:'phone'}]; }
  if(r<0.88) return stToBuilding();
  return [{t:'walk',pts:[{x:-20,y:Y,z:-56.9},{x:-43.2,y:Y,z:-56.9},{x:-44.8,y:Y,z:-52}],sp:1.3}]; }
function stToBuilding(){ const [bx,fz]=stPick(ST_BLDG), Y=ST_PY; return [{t:'walk',pts:[{x:bx+stRand(-1.5,1.5),y:Y,z:-58.6},{x:bx,y:Y,z:fz+0.35}],sp:1.25}]; }
/* sumber penumpang yang datang ke stasiun */
function stPlazaSource(){ const r=Math.random(), Y=ST_PY;
  if(r<0.45){ const [bx,fz]=stPick(ST_BLDG); return [{t:'at',x:bx,y:Y,z:fz+0.35,h:0},{t:'walk',pts:[{x:bx,y:Y,z:-58.6}],sp:1.3}]; }
  if(r<0.7){ const z=Math.random()<0.5?-49.7:-52.3, x=stRand(-40,-15); return [{t:'at',x,y:Y,z,h:0},{t:'walk',pts:[{x,y:Y,z:-51},{x:-12.2,y:Y,z:-51},{x:-12.2,y:Y,z:-56.6}],sp:1.3}]; }
  return [{t:'at',x:-44.8,y:Y,z:-52,h:Math.PI/2},{t:'walk',pts:[{x:-43.2,y:Y,z:-56.9},{x:-20,y:Y,z:-56.9}],sp:1.35}]; }
/* naik eskalator dari plaza ke concourse */
function stUpMain(){ const M=ST_MAIN, Y=ST_PY, FL=STN.FL; return [{t:'walk',pts:[{x:M.xe,y:Y,z:M.zb-1.6},{x:M.xe,y:Y,z:M.zb}],sp:1.25},{t:'walk',pts:[{x:M.xe,y:FL,z:M.zt}],sp:0.55,stand:true},{t:'walk',pts:[{x:M.xe,y:FL,z:M.zt+1.4}],sp:1.2}]; }
function stDownMain(){ const M=ST_MAIN, Y=ST_PY, FL=STN.FL; return [{t:'at',x:M.xs,y:FL,z:M.zt+1.4,h:Math.PI},{t:'walk',pts:[{x:M.xs,y:FL,z:M.zt},{x:M.xs,y:Y,z:M.zb},{x:M.xs+stRand(-0.6,0.6),y:Y,z:M.zb-1.7}],sp:1.15}]; }
function stSideOut(s){ const S=ST_SIDE[s], FL=STN.FL, d=Math.sign(S.xf-S.xt); return [{t:'at',x:s*(STN.CX+0.6),y:FL,z:S.z+stRand(-0.4,0.4),h:d>0?Math.PI/2:-Math.PI/2},{t:'walk',pts:[{x:S.xt,y:FL,z:S.z},{x:S.xf,y:0.08,z:S.z},{x:S.xf+d*4.5,y:0.08,z:S.z}],sp:1.2}]; }
function stSideIn(s){ const S=ST_SIDE[s], FL=STN.FL, d=Math.sign(S.xf-S.xt); return [{t:'at',x:S.xf+d*4.5,y:0.08,z:S.z,h:d>0?-Math.PI/2:Math.PI/2},{t:'walk',pts:[{x:S.xf,y:0.08,z:S.z},{x:S.xt,y:FL,z:S.z},{x:s*(STN.CX+0.6),y:FL,z:S.z}],sp:1.15}]; }
function stArrive(s,D){ if(STN.pool.reduce((n,r)=>n+(r.busy?0:1),0)<Math.ceil(STN.pool.length*0.3)) return; /* sisakan figur untuk penumpang yang turun */ const p=stSpawn(); if(!p) return; p.side=s; p.role='wait'; const r=Math.random();
  const lead=r<0.62?[...stPlazaSource(),...stUpMain()]:r<0.82?stSideIn(s):[{t:'hide',d:0}];
  p.q=[...lead,{t:'hide',d:stRand(3,6)},...stPlatformUp(s),{t:'fn',fn:p=>{ const w=stWaitSpot(s,p); p.q.push({t:'walk',pts:[{x:w.x,y:STN.PT,z:w.z}],sp:1.2},...stWaitSteps(p,w)); }}]; }
function stAlight(s,k){ const p=stSpawn(); if(!p) return; p.side=0; p.role='out'; const Z=RAIL.z, PT=STN.PT, dx=stPick(ST_DOORS)+stRand(-0.3,0.3);
  const main=Math.random()<(s<0?0.72:0.58);
  p.q=[{t:'hide',d:k*0.55+stRand(0,0.5)},{t:'at',x:dx,y:PT,z:Z+s*2.3,h:s<0?Math.PI:0},{t:'walk',pts:[{x:dx,y:PT,z:Z+s*4.5}],sp:1.35},
    {t:'fn',fn:p=>{ p.q.push(...stPlatformDown(p,s),{t:'hide',d:stRand(4,8)},...(main?[...stDownMain(),{t:'fn',fn:p=>{ p.q.push(...stPlazaDest(p)); }}]:stSideOut(s))); }}]; }
function stRun(p,dt){
  for(let g=0;g<10;g++){ const a=p.q[0]; if(!a) return false;
    if(a.t==='fn'){ p.q.shift(); a.fn(p); continue; }
    if(a.t==='at'){ p.q.shift(); p.x=a.x; p.y=a.y; p.z=a.z; if(a.h!=null) p.h=a.h; p.R.rx=null; continue; }
    break; }
  const a=p.q[0]; if(!a) return false; p.v=0; p.pose=a.pose||null; p.stair=0; p.stride=null;
  if(a.t==='walk'){ p.vis=true; const gq=a.pts[0]; if(!gq){ p.q.shift(); return true; }
    const dx=gq.x-p.x, dz=gq.z-p.z, d=Math.hypot(dx,dz), sp=(a.sp||1.25)*dt;
    /* v53: ruas tangga (beda tinggi > 0,3 m, bukan eskalator) dijalani per anak tangga: tinggi badan naik bertahap
       mengikuti langkah, dan panjang langkah = lebar anak tangga, sehingga kaki menapak di tiap anak tangga */
    if(a.seg!==gq){ a.seg=gq; a.sy=p.y; a.L=Math.max(d,0.01); }
    const rise=gq.y-a.sy, n=Math.abs(rise)>0.3&&!a.stand?Math.max(2,Math.round(Math.abs(rise)/0.17)):0;
    if(d<=sp){ p.x=gq.x; p.z=gq.z; p.y=gq.y; a.pts.shift(); if(!a.pts.length) p.q.shift(); }
    else { const k=sp/d; p.x+=dx*k; p.z+=dz*k; p.h=Math.atan2(dx,dz);
      if(n){ const u=clamp(1-(d-sp)/a.L,0,1), f=u*n, ys=(Math.floor(f)+sstep(f-Math.floor(f)))/n; p.y=a.sy+rise*(0.6*ys+0.4*u); p.stair=Math.sign(rise); p.stride=2*a.L/n; }
      else p.y+=(gq.y-p.y)*k; }
    p.v=a.stand?0:(a.sp||1.25)*(n?0.75:1); return true; }
  if(a.t==='hide'){ p.vis=false; a.d-=dt; if(a.d<=0) p.q.shift(); return true; }
  if(a.t==='idle'||a.t==='sit'){ p.vis=true; if(a.h!=null) p.h=a.h; a.d-=dt; if(a.d<=0) p.q.shift(); return true; }
  if(a.t==='wait'){ p.vis=true; if(a.fn(p,dt)) p.q.shift(); return true; }
  p.q.shift(); return true; }
/* performa: figur di luar layar tidak dihitung; saat kamera jauh (figur kecil) animasi diperbarui selang-seling, dt-nya dikumpulkan */
const _stPs=new THREE.Sphere(new THREE.Vector3(),1.3);
function stDraw(R,x,y,z,h,v,pose,dt,show,gait){ if(show){ _stPs.center.set(x,y+0.9,z); show=_frus.intersectsSphere(_stPs); }
  if(!show){ if(R.rig.shown!==false) updatePerson(R.rig,false); R.rx=null; R.acc=0; return; }
  R.acc=(R.acc||0)+dt; if(STN.half&&R.rig.shown&&((STN.fr+(R.k||0))&1)) return;
  animPerson({pos:{x,z},y,heading:h,v,pose,look:R.look,stair:gait&&gait.stair,stride:gait&&gait.stride},R,R.acc); R.acc=0; updatePerson(R.rig,true); }
/* ojek: tunggu di pangkalan → antar penumpang (keluar plaza ke utara) → kembali, kadang membawa penumpang yang mau naik KRL */
const ST_OJ_OUT=x=>[{x,z:-52.6},{x:38.7,z:-52.6},{x:38.7,z:-100}], ST_OJ_BACK=x=>[{x:41.5,z:-100},{x:41.5,z:-47.1},{x,z:-47.1},{x,z:-49.4}];
function stOjek(o,dt,show){ o.t-=dt; const Y=ST_PY;
  if(o.st==='base'){ o.x=o.bx; o.z=-49.4; o.h=Math.PI; o.v=0;
    if(o.cust==='naik'){ recolorPerson(o.pil.rig,o.paxLook); o.pil.look=o.paxLook; o.cust=null; o.st='mount'; o.t=1.4; o.sit=true; }
    else if(o.t<=0&&!o.cust){ o.sit=Math.random()<0.55; o.pose=o.sit?stPick(['sit','sit','phone']):stPick(['chat','phone','look','drink']); o.t=stRand(8,20); } }
  else if(o.st==='mount'){ if(o.t<=0){ o.st='out'; o.route=ST_OJ_OUT(o.bx).map(p=>({...p})); } }
  else if(o.st==='out'||o.st==='back'){ const g=o.route[0]; if(g){ const dx=g.x-o.x, dz=g.z-o.z, d=Math.hypot(dx,dz), sp=Math.min(5.2,1.2+d*1.4)*dt;
      if(d<=sp){ o.x=g.x; o.z=g.z; o.route.shift(); } else { o.x+=dx/d*sp; o.z+=dz/d*sp; o.hw=Math.atan2(dx,dz); } o.h=lerpAngle(o.h,o.hw,Math.min(1,dt*7)); o.v=sp/Math.max(dt,1e-4); }
    if(!o.route.length){ if(o.st==='out'){ o.st='away'; o.t=stRand(30,75); }
      else { o.st='base'; o.t=stRand(4,10); o.h=Math.PI; if(o.carry){ o.carry=false; const p=stSpawn(o.pil.look); if(p){ p.side=Math.random()<0.5?-1:1; p.role='wait'; const s=p.side;
          p.q=[{t:'at',x:o.bx+0.7,y:Y,z:-49.6,h:0},{t:'walk',pts:[{x:o.bx+0.75,y:Y,z:-52.2},{x:5,y:Y,z:-56.9}],sp:1.25},...stUpMain(),{t:'hide',d:stRand(3,6)},...stPlatformUp(s),
            {t:'fn',fn:p=>{ const w=stWaitSpot(s,p); p.q.push({t:'walk',pts:[{x:w.x,y:STN.PT,z:w.z}],sp:1.2},...stWaitSteps(p,w)); }}]; } } } } }
  else if(o.st==='away'){ if(o.t<=0){ o.st='back'; o.x=41.5; o.z=-100; o.h=0; o.hw=0; o.route=ST_OJ_BACK(o.bx).map(p=>({...p})); o.carry=railSvc(Store.clock.hour)&&Math.random()<0.45;
      if(o.carry){ const L=stLook(); recolorPerson(o.pil.rig,L); o.pil.look=L; } } }
  const on=o.st!=='away', riding=o.st==='out'||o.st==='back'||o.st==='mount', pax=o.st==='mount'||o.st==='out'||(o.st==='back'&&o.carry);
  if(on){ _pe.set(0,o.h,0); _pq.setFromEuler(_pe); _pm.compose(_pv.set(o.x,GY+0.06,o.z),_pq,_ps.set(1,1,1)); STN.bikePool.set(o.i,_pm); } else STN.bikePool.set(o.i,_hide);
  const sn=Math.sin(o.h), cs=Math.cos(o.h);
  if(!on) stDraw(o.drv,0,0,0,0,0,null,dt,false);
  else if(riding||o.sit) stDraw(o.drv,o.x-sn*0.12,0.42,o.z-cs*0.12,o.h,0,'sit',dt,show);
  else stDraw(o.drv,o.x+0.8,Y,o.z+0.3,-Math.PI/2+0.3,0,o.pose,dt,show);
  stDraw(o.pil,o.x-sn*0.68,0.5,o.z-cs*0.68,o.h,0,'sit',dt,show&&on&&pax);
  if(show&&on&&(riding||o.sit)){ const b=palletPools().blob; b.set(o.drv.rig.blobI,_hide); b.set(o.drv.rig.blobI2,_hide); if(pax){ b.set(o.pil.rig.blobI,_hide); b.set(o.pil.rig.blobI2,_hide); } } }
const _stSph=new THREE.Sphere(new THREE.Vector3(0,6,-44),105);
function syncStation(dt){ if(!STN.on) return; dt=Math.min(dt,0.1); STN.t+=dt; STN.fr=(STN.fr||0)+1; STN.half=cam.zoom<1.15; const h=Store.clock.hour, D=stDemand(h), Z=RAIL.z, PT=STN.PT;
  const show=STN.vis=_frus.intersectsSphere(_stSph);
  /* penumpang turun saat pintu terbuka; penumpang baru datang sampai jumlah menunggu sesuai jam */
  for(const tr of RAIL.trains){ const s=tr.dir>0?-1:1, S=STN.side[s]; if(tr.door>0.5&&S.prevOpen<=0.5){ const n=Math.round(D.alight*(D.a[s]||1)*stRand(0.7,1.25)); for(let k=0;k<n;k++) stAlight(s,k); } S.prevOpen=tr.door; }
  for(const s of [-1,1]){ const S=STN.side[s]; S.next-=dt; if(S.next>0) continue; S.next=D.rate*stRand(0.6,1.5);
    const want=Math.round(D.wait*(D.w[s]||1)), have=STN.peds.filter(p=>p.role==='wait'&&p.side===s).length; if(have<want) stArrive(s,D); }
  for(let i=STN.peds.length-1;i>=0;i--){ const p=STN.peds[i]; if(!stRun(p,dt)){ p.R.busy=false; stDraw(p.R,0,0,0,0,0,null,dt,false); STN.peds.splice(i,1); continue; }
    stDraw(p.R,p.x,p.y,p.z,p.h,p.v,p.pose,dt,show&&p.vis,p); }
  /* petugas peron: berjaga, mondar-mandir pelan, memberi isyarat saat kereta akan berangkat */
  for(const F of STN.fixed){ F.t-=dt;
    if(F.k==='pkd'){ const tr=RAIL.trains.find(t=>(t.dir>0?-1:1)===F.s), st=tr&&tr.st, go=st&&st.ph==='berhenti'&&st.left<7;
      if(F.tx!=null){ const d=F.tx-F.x, sp=0.7*dt; if(Math.abs(d)<=sp){ F.x=F.tx; F.tx=null; F.t=stRand(8,16); } else { F.x+=Math.sign(d)*sp; F.h=d>0?Math.PI/2:-Math.PI/2; } }
      else { F.h=lerpAngle(F.h,F.s<0?0:Math.PI,Math.min(1,dt*3)); if(F.t<=0&&!go) F.tx=F.hx+stRand(-7,7); }
      F.pose=go?'point':F.tx!=null?null:'look'; stDraw(F.R,F.x,PT,F.z,F.h,F.tx!=null?0.7:0,F.pose,dt,show); }
    else { if(F.t<=0){ F.t=stRand(5,12); F.pose=stPick(['look','point','phone','look']); } stDraw(F.R,F.x,F.y,F.z,F.h,0,F.pose,dt,show); } }
  /* pedagang: memasak saat ada pembeli, buka 05.30–22.30 */
  const open=h>=5.5&&h<22.5; for(const V of STN.vend){ V.t-=dt; const busy=V.seats.some(Boolean); if(V.t<=0){ V.t=stRand(4,10); V.pose=busy?'push':stPick(['push','look','phone']); }
    stDraw(V.R,V.x+0.15,ST_PY,-59.15,0,0,busy?'push':V.pose,dt,show&&open); }
  for(const o of STN.ojek) stOjek(o,dt,show);
}
/* judul sinematik KRL (dipakai cineCandidates dan uji bahasa) */
function krlTitle(tr,ph){ return ph==='melambat'?`KRL ${tr.name} memasuki ${RAIL.stName}`:ph==='berhenti'?`KRL berhenti di ${RAIL.stName}`:`KRL berangkat dari ${RAIL.stName}`; }
/* semua teks stasiun yang bisa tampil, untuk ?ujibahasa (teks dinamis diberi angka contoh) */
function stationTexts(){ const L=['Jalur 1 ke Jakarta Kota','Jalur 2 ke Bogor'], o=[RAIL.stName,'KRL','KRL · Commuter','Jalur 1 · Arah Jakarta Kota','Jalur 2 · Arah Bogor','Pintu Keluar · Exit','Parkir Motor','Pangkalan Ojek',...ST_CART.map(c=>c[1]),
    `Penumpang naik turun KRL di ${RAIL.stName}`,`Plaza ${RAIL.stName}`,'Ojek pangkalan, gerobak jajanan & parkir motor','Ojek pangkalan mengantar penumpang','Jalur 1','Jalur 2','Tidak beroperasi','Silakan naik','Pintu segera ditutup','Kereta masuk peron','Tiba < 1 mnt','Tiba 4 mnt lagi'];
  for(const tr of RAIL.trains){ o.push(tr.name); for(const ph of ['melambat','berhenti','berangkat']) o.push(krlTitle(tr,ph)); }
  for(const l of L) o.push(`${l}: tidak beroperasi`,`${l}: berhenti, berangkat 12 dtk`,`${l}: masuk peron`,`${l}: tiba < 1 mnt`,`${l}: 4 mnt lagi`);
  o.push(`KRL Commuter Line · ${L[0]}: 3 mnt lagi · ${L[1]}: masuk peron · 18 penumpang di peron`); return o; }
/* info untuk tooltip & sinematik */
function stationInfo(x,z){ if(!RAIL.mid) return null;
  if(!((Math.abs(x)<86&&z>-46.8&&z<-29.4)||(Math.abs(x)<44&&z>-60.5&&z<=-46.8))) return null;
  const st=(tr,lbl)=>{ if(!tr) return lbl; const s=tr.st; if(!tr.on) return `${lbl}: tidak beroperasi`; if(s.ph==='berhenti') return `${lbl}: berhenti, berangkat ${Math.ceil(s.left)} dtk`; if(s.ph==='melambat') return `${lbl}: masuk peron`;
    const e=trainEta(tr); return e<60?`${lbl}: tiba < 1 mnt`:`${lbl}: ${Math.round(e/60)} mnt lagi`; };
  const n=STN.peds.filter(p=>p.role==='wait').length;
  return [RAIL.stName,`KRL Commuter Line · ${st(RAIL.trains[0],'Jalur 1 ke Jakarta Kota')} · ${st(RAIL.trains[1],'Jalur 2 ke Bogor')} · ${n} penumpang di peron`]; }

/* ---------- v77: kehidupan taman & halaman blok kota (hanya tampilan, tidak menyentuh Store) ----------
   Tempatnya dicatat yardKit di YARD (d_part1): bangku, kursi kafe, gazebo, tepi air mancur, taman bermain, lapangan.
   LIFE.blocks = blok yang punya tempat itu. Tiap blok punya petak jalan kaki (lfNav, 0,75 m) supaya warga datang & pulang lewat setapak,
   memutari pohon, kolam, dan pagar. Blok toko (nav=false) hanya berisi pengunjung kafe & bangku yang menetap.
   Orangnya data ringan; figur 3D (LIFE.rigs) dipinjam yang paling dekat dengan pusat pandangan saja (LF_CAP), jadi beban HP tetap.
   Ramai atau sepi menurut jam & cuaca (lfDens): hujan → semua lari pulang kecuali yang di gazebo & payung kafe. Blok di luar layar berhenti dihitung,
   lalu disamakan (lfSettle) saat terlihat lagi. Memakai Math.random (lapisan tampilan). */
const LIFE={on:false,blocks:[],rigs:[],plays:[],courts:[],swg:null,saw:null,ball:null,fr:0,h:null,shown:0};
const LF_CAP=()=>LIGHT.on?14:LOWP?26:84, LIFE_RIGS=()=>YARD.seat.length?LF_CAP():0, LF_C=0.75, LF_NX=122, LF_NZ=90;
const LF_KID={vest:[0xE5484D,0xF2B53A,0x2E9FD8,0x34B36A,0xF07BB0,0x8E5BD0,0xF97316,0xFFFFFF],pants:[0x2E3550,0x3B6FB0,0x5B6378,0x7A4B2A,0xC0392B]};
const LF_G={vest:[0xD23B3B,0x2563EB],pants:[0x7F1D1D,0x1E3A8A]};
function lfLook(kid){ const L=stLook(); if(kid){ L.vest=stPick(LF_KID.vest); L.pants=stPick(LF_KID.pants); L.hat=Math.random()<0.86?stPick(ST_LK.hair):stPick([0xF4A6B8,0x7C3AED,0x0F766E]); } return L; }
/* seberapa ramai (0..1) menurut jam & cuaca; k: 'anak' taman bermain, 'dewasa' bangku & jalan-jalan, 'kafe', 'olahraga' */
function lfDens(k,h=Store.clock.hour){ const c=Store.weather.condition, T={anak:[[5.8,0],[7,0.8],[10,1],[13,0.7],[15.5,1],[17.6,1],[18.6,0]],dewasa:[[4.8,0],[6,0.7],[9,1],[13,0.8],[16,1],[19,0.8],[21.5,0.3],[22.5,0]],kafe:[[6.5,0],[8,0.7],[12,1],[14,0.7],[17,1],[21,0.8],[22.5,0]],olahraga:[[5.5,0],[6.2,1],[20.6,1],[21.2,0]]}[k];
  let v=0; for(let i=1;i<T.length;i++) if(h>=T[i-1][0]&&h<T[i][0]) v=lerp(T[i-1][1],T[i][1],(h-T[i-1][0])/(T[i][0]-T[i-1][0])); if(k!=='kafe'&&(c==='rain'||c==='storm'||c==='sandstorm')) return 0; return c==='storm'||c==='sandstorm'?0:c==='rain'?v*0.6:c==='fog'?v*0.6:v; }
/* petak jalan kaki satu blok: 0 terhalang, 2 setapak, 3 trotoar, 6 rumput/aspal */
function lfNav(B){ if(B.g) return B.g; const g=new Uint8Array(LF_NX*LF_NZ).fill(6), x0=B.cx-LF_NX*LF_C/2, z0=B.cz-LF_NZ*LF_C/2, ix=(PX-ROAD)/2-SW, iz=(PZ-ROAD)/2-SW;
  const each=(ax,az,bx,bz,f)=>{ for(let j=Math.max(0,Math.floor((az-z0)/LF_C));j<Math.min(LF_NZ,Math.ceil((bz-z0)/LF_C));j++) for(let i=Math.max(0,Math.floor((ax-x0)/LF_C));i<Math.min(LF_NX,Math.ceil((bx-x0)/LF_C));i++) f(j*LF_NX+i,x0+(i+0.5)*LF_C,z0+(j+0.5)*LF_C); };
  each(x0,z0,-x0+2*B.cx,-z0+2*B.cz,(k,x,z)=>{ if(Math.abs(x-B.cx)>ix||Math.abs(z-B.cz)>iz) g[k]=3; });
  for(const [ax,az,bx,bz,w] of YARD.way){ if(Math.abs((ax+bx)/2-B.cx)>50||Math.abs((az+bz)/2-B.cz)>40) continue; if(!w){ each(ax,az,bx,bz,k=>{ g[k]=2; }); continue; }
    const L=Math.hypot(bx-ax,bz-az)||1, ux=(bx-ax)/L, uz=(bz-az)/L; each(Math.min(ax,bx)-w,Math.min(az,bz)-w,Math.max(ax,bx)+w,Math.max(az,bz)+w,(k,x,z)=>{ const t=clamp((x-ax)*ux+(z-az)*uz,0,L); if(Math.hypot(x-ax-ux*t,z-az-uz*t)<w/2) g[k]=2; }); }
  const M=0.28; for(const [x,z,hx,hz,e] of YARD.obs){ if(Math.abs(x-B.cx)>52||Math.abs(z-B.cz)>42) continue; each(x-hx-1,z-hz-1,x+hx+1,z+hz+1,(k,a,b)=>{ if(e?((a-x)/(hx+M))**2+((b-z)/(hz+M))**2<1:Math.abs(a-x)<hx+M&&Math.abs(b-z)<hz+M) g[k]=0; }); }
  for(const [x,z,s] of CITY_TREES) if(Math.abs(x-B.cx)<47&&Math.abs(z-B.cz)<36) each(x-1,z-1,x+1,z+1,(k,a,b)=>{ if(Math.hypot(a-x,b-z)<0.6) g[k]=0; });
  for(const [x,z,w,d] of CITY_BLDG) each(x-w/2-1.4,z-d/2-1.4,x+w/2+1.4,z+d/2+1.4,k=>{ g[k]=0; });
  B.x0=x0; B.z0=z0; return B.g=g; }
const lfCell=(B,x,z)=>clamp(Math.floor((z-B.z0)/LF_C),0,LF_NZ-1)*LF_NX+clamp(Math.floor((x-B.x0)/LF_C),0,LF_NX-1);
function lfFree(B,x,z){ const g=lfNav(B); let c=lfCell(B,x,z); if(g[c]) return c; const i0=c%LF_NX, j0=(c/LF_NX)|0; for(let r=1;r<7;r++) for(let j=-r;j<=r;j++) for(let i=-r;i<=r;i++) if(Math.max(Math.abs(i),Math.abs(j))===r){ const a=i0+i,b=j0+j; if(a>=0&&b>=0&&a<LF_NX&&b<LF_NZ&&g[b*LF_NX+a]) return b*LF_NX+a; } return -1; }
const _lfD=new Float32Array(LF_NX*LF_NZ), _lfP=new Int32Array(LF_NX*LF_NZ);
/* A* di petak blok, lalu titiknya diluruskan (ruas lurus hanya bila tidak keluar dari setapak) → daftar titik dunia, null bila buntu */
function lfPath(B,x0,z0,x1,z1){ const g=lfNav(B), a=lfFree(B,x0,z0), b=lfFree(B,x1,z1); if(a<0||b<0) return null; _lfD.fill(1e9); _lfD[a]=0; _lfP[a]=-1; const bi=b%LF_NX, bj=(b/LF_NX)|0, H=[[0,a]];
  const push=(f,c)=>{ let i=H.length; H.push([f,c]); while(i){ const p=(i-1)>>1; if(H[p][0]<=H[i][0]) break; const t=H[p]; H[p]=H[i]; H[i]=t; i=p; } }, pop=()=>{ const r=H[0], e=H.pop(); if(H.length){ H[0]=e; let i=0; for(;;){ let c=i*2+1; if(c>=H.length) break; if(c+1<H.length&&H[c+1][0]<H[c][0]) c++; if(H[i][0]<=H[c][0]) break; const t=H[c]; H[c]=H[i]; H[i]=t; i=c; } } return r; };
  const h=c=>Math.hypot(c%LF_NX-bi,((c/LF_NX)|0)-bj)*2; let ok=false; while(H.length){ const [f,c]=pop(); if(c===b){ ok=true; break; } if(f>_lfD[c]+h(c)+1e-3) continue; const i=c%LF_NX, j=(c/LF_NX)|0;
    for(let v=-1;v<2;v++) for(let u=-1;u<2;u++){ if(!u&&!v) continue; const p=i+u,q=j+v; if(p<0||q<0||p>=LF_NX||q>=LF_NZ) continue; const n=q*LF_NX+p; if(!g[n]||(u&&v&&(!g[j*LF_NX+p]||!g[q*LF_NX+i]))) continue; const d=_lfD[c]+g[n]*(u&&v?1.414:1); if(d<_lfD[n]-1e-4){ _lfD[n]=d; _lfP[n]=c; push(d+h(n),n); } } }
  if(!ok) return null; const C=[]; for(let c=b;c>=0;c=_lfP[c]) C.push(c); C.reverse(); const P=c=>({x:B.x0+(c%LF_NX+0.5)*LF_C,z:B.z0+(((c/LF_NX)|0)+0.5)*LF_C}), out=[P(C[0])];
  let i=0; while(i<C.length-1){ let j=Math.min(C.length-1,i+26); for(;j>i+1;j--){ const p=P(C[i]),q=P(C[j]), n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/0.3); let top=0, bad=false; for(let k=i;k<=j;k++) top=Math.max(top,g[C[k]]); for(let k=0;k<=n;k++){ const v=g[lfCell(B,lerp(p.x,q.x,k/n),lerp(p.z,q.z,k/n))]; if(!v||v>top){ bad=true; break; } } if(!bad) break; } i=j; out.push(P(C[i])); }
  return out; }
/* titik keluar-masuk blok di trotoar (di antara pohon). Blok stasiun: sisi selatan milik plaza KRL */
function lfExit(B,x,z,far){ const ix=(PX-ROAD)/2-1.4, iz=(PZ-ROAD)/2-1.4, E=[]; for(const u of [-33,-11,0,11,33]) for(const s of [-1,1]){ if(B.stn&&s>0) continue; E.push([B.cx+u,B.cz+s*iz]); } for(const v of [-8,3,14]) for(const s of [-1,1]) E.push([B.cx+s*ix,B.cz+v]);
  E.sort((p,q)=>Math.hypot(p[0]-x,p[1]-z)-Math.hypot(q[0]-x,q[1]-z)); return E[Math.floor(Math.random()*(far?E.length:4))]; }
/* a.path dijalani dengan a.sp; true bila sampai */
function lfWalk(a,dt){ const P=a.path; if(!P||!P.length){ a.v=0; return true; } const g=P[0], dx=g.x-a.x, dz=g.z-a.z, d=Math.hypot(dx,dz), last=P.length===1; a.v=lerp(a.v||0,last?Math.min(a.sp,Math.max(0.5,d*2.2)):a.sp,1-Math.exp(-dt*5));
  if(d<(last?0.06:0.3)+a.v*dt){ P.shift(); if(last){ a.x=g.x; a.z=g.z; a.v=0; return true; } return false; } const w=Math.atan2(dx,dz); a.h=lerpAngle(a.h,w,1-Math.exp(-dt*8)); a.x+=dx/d*a.v*dt; a.z+=dz/d*a.v*dt; return false; }
const lfAct=(o={})=>({x:0,z:0,y:0.16,h:0,v:0,pose:null,kid:false,S:1,look:null,st:'out',t:0,u:Math.random(),sp:1.2,path:null,R:null,vis:false,...o});
function lfNew(a){ a.look=lfLook(a.kid); a.S=a.kid?a.big?0.76:stRand(0.6,0.7):stRand(0.95,1.03); a.sp=a.kid?stRand(1.3,1.6):stRand(1.05,1.35); }
/* tempat duduk/berdiri: out (kosong) → come (datang lewat setapak) → in → go (pulang) */
function lfSlot(B,a,dt,D){ const s=a.s, want=a.u<D; a.t-=dt; const front={x:s.x+Math.sin(s.h)*(a.stand?0:0.75),z:s.z+Math.cos(s.h)*(a.stand?0:0.75)};
  if(a.st==='out'){ if(want&&a.t<=0&&B.nav){ const e=lfExit(B,s.x,s.z,true), p=lfPath(B,e[0],e[1],front.x,front.z); if(!p){ a.t=60; return; } lfNew(a); a.path=[...p,front]; a.x=e[0]; a.z=e[1]; a.h=Math.atan2(p[0].x-e[0],p[0].z-e[1]); a.st='come'; a.m=0; a.pose=null; } return; }
  if(a.st==='come'){ if(a.path){ if(!want&&a.path.length>3){ lfLeave(B,a); return; } if(lfWalk(a,dt)) a.path=null; return; } a.m=Math.min(1,a.m+dt/0.9); lfSit(a,front,a.m); if(a.m>=1){ a.st='in'; a.t=stRand(50,190); a.pt=0; } return; }
  if(a.st==='in'){ lfSit(a,front,1); a.pt=(a.pt||0)-dt; if(a.pt<=0){ a.pt=stRand(7,20); const mate=B.slots.some(b=>b!==a&&b.s.g===s.g&&b.st==='in'); a.eat=(s.t==='kafe'||s.t==='tikar')&&Math.random()<0.4; a.hp=!mate&&!a.stand&&Math.random()<0.5; a.mode=a.stand?stPick(s.t==='orangtua'?['look','look','chat','phone','point']:['look','phone','look','point']):mate||a.eat?'sitchat':'sit'; } a.pose=a.mode;
    if((!want||a.t<=0)&&B.nav){ a.st='go'; a.m=1; a.path=null; } else if(a.t<=0) a.t=60; return; }
  if(a.st==='go'){ if(a.m>0){ a.m=Math.max(0,a.m-dt/0.8); lfSit(a,front,a.m); if(a.m<=0) lfLeave(B,a); return; } if(lfWalk(a,dt)){ a.st='out'; a.t=stRand(4,30); } } }
function lfSit(a,f,m){ const s=a.s, k=sstep(m); a.x=lerp(f.x,s.x,k); a.z=lerp(f.z,s.z,k); a.y=lerp(s.t==='gazebo'?0.36:0.16,s.y,k); a.h=lerpAngle(a.h,s.h,Math.min(1,0.12+m*0.2)); if(s.t==='tikar'){ if(a.kid) a.y=lerp(0.16,0.175-0.37*a.S,k); a.ov2=k>0.4; a.gy=0.18; } else { a.ov2=false; a.gy=null; } a.v=0; a.pose=m>0.35?(a.mode||(a.stand?'look':'sit')):null; }
function lfLeave(B,a){ const wet=lfDens('dewasa',12)===0, e=lfExit(B,a.x,a.z), p=lfPath(B,a.x,a.z,e[0],e[1]); a.pose=null; a.ov2=false; a.gy=null; a.y=0.16; a.m=0; a.st='go'; a.sp=wet?(a.kid?2.4:2.7):a.sp; a.path=p||[{x:a.x,z:a.z}]; }
/* pejalan: keliling setapak, berhenti sebentar, kadang berdua atau menggandeng anak, sebagian joging */
function lfStroll(B,a,dt,D){ const want=a.u<D; a.t-=dt; if(a.st==='out'){ if(!want||a.t>0||!B.pts.length) return; const e=lfExit(B,B.cx,B.cz,true); lfStart(a); a.x=e[0]; a.z=e[1]; a.st='walk'; lfNext(B,a); return; }
  if(a.st==='walk'){ if(lfWalk(a,dt)){ if(a.out){ a.out=false; a.st='out'; a.t=stRand(5,30); return; } if(!want||--a.laps<=0){ a.out=true; const e=lfExit(B,a.x,a.z); a.path=lfPath(B,a.x,a.z,e[0],e[1])||[{x:a.x,z:a.z}]; if(!want&&lfDens('dewasa',12)===0) a.sp=2.7; return; } if(a.jog||Math.random()<0.5) lfNext(B,a); else { a.st='pause'; a.t=stRand(4,11); a.pose=a.pal?'chat':stPick(['look','phone','point']); } } return; }
  if(a.st==='pause'&&(a.t<=0||!want)){ a.pose=null; a.st='walk'; lfNext(B,a); } }
function lfStart(a){ lfNew(a); a.jog=a.k==='jog'; if(a.jog) a.sp=stRand(2.2,2.7); a.laps=a.jog?14:Math.round(stRand(3,8)); a.out=false; a.pose=null; if(a.pal){ a.pal.kid=Math.random()<0.45; lfNew(a.pal); if(a.pal.kid) a.sp=1.0; } }
function lfNext(B,a){ for(let k=0;k<5;k++){ const q=B.pts[Math.floor(Math.random()*B.pts.length)]; if(Math.hypot(q[0]-a.x,q[1]-a.z)<12) continue; const p=lfPath(B,a.x,a.z,q[0],q[1]); if(p&&p.length>1){ a.path=p; return; } } a.path=[{x:a.x,z:a.z}]; }
/* ---- taman bermain: ayunan & jungkat-jungkit bergerak sungguhan, perosotan antre satu-satu, kejar-kejaran di tepi pasir ---- */
const LF_SL=1.76;   /* panjang tali ayunan sampai dudukan */
function lfPlayInit(p,B){ const A=(k,o)=>{ const a=lfAct({k,kid:true,...o}); p.kids.push(a); return a; }; p.kids=[]; p.t=Math.random()*9; p.sw=[-0.9,0.9].map((e,i)=>({x:p.x+2.2+e,z:p.z-2.6,a:0,A:0,ph:i*2.1+p.q*5,i:LIFE.swg.alloc(),kid:null})); for(const w of p.sw) w.kid=A('ayun',{w});
  p.sa={x:p.x+2.4,z:p.z+2.4,a:0.2,i:LIFE.saw.alloc(),kids:[]}; for(const s of [-1,1]) p.sa.kids.push(A('jungkit',{s})); p.sl={who:null}; for(let i=0;i<(HI?3:2);i++) A('seluncur',{n:i}); A('kubah'); if(p.q<0.55) for(let i=0;i<2;i++) A('kejar',{n:i,big:i===0}); 
  for(const a of p.kids) a.u=a.k==='kejar'?0.3+Math.random()*0.4:Math.random()*0.55; const u=Math.random()*0.5; for(const a of p.sa.kids) a.u=u; p.B=B; }
function lfFront(p,a){ if(a.k==='ayun') return {x:a.w.x,z:a.w.z+1.75}; if(a.k==='jungkit') return {x:p.sa.x+a.s*Math.sin(1.2)*2.3,z:p.sa.z+a.s*Math.cos(1.2)*2.3}; if(a.k==='kubah') return {x:p.x-0.05,z:p.z+3.5}; if(a.k==='kejar') return {x:p.x-4+a.n*2,z:p.z+4.6}; return {x:p.x-4.75,z:p.z-0.4+a.n*0.9}; }
function lfKid(B,p,a,dt,D){ const want=a.u<D, f=lfFront(p,a); a.t-=dt; a.rx=0; a.ov=null;
  if(a.st==='out'){ if(want&&a.t<=0&&B.nav){ const e=lfExit(B,p.x,p.z,true), q=lfPath(B,e[0],e[1],f.x,f.z); if(!q){ a.t=60; return; } lfNew(a); a.sp=1.7; a.path=[...q,f]; a.x=e[0]; a.z=e[1]; a.st='come'; a.m=0; a.pose=null; } return; }
  if(a.st==='come'){ if(a.path){ if(!want){ lfLeave(B,a); return; } if(lfWalk(a,dt)) a.path=null; return; } a.st='in'; a.m=0; a.q=0; }
  if(a.st==='go'){ if(lfWalk(a,dt)){ a.st='out'; a.t=stRand(6,30); } return; }
  const off=!want&&B.nav, done=()=>{ if(p.sl.who===a) p.sl.who=null; lfLeave(B,a); a.sp=Math.max(a.sp,1.8); };
  if(a.k==='ayun'){ const w=a.w; if(off&&Math.abs(w.A)<0.1){ a.m-=dt/0.7; if(a.m<=0){ done(); return; } } else a.m=Math.min(1,a.m+dt/0.7); const k=sstep(a.m), L=LF_SL+0.355*a.S; w.on=a.m>=1&&!off; w.S=a.S;
    a.x=w.x; a.z=lerp(f.z,w.z-Math.sin(w.a)*L,k); a.y=lerp(0.18,2.62-Math.cos(w.a)*L,k); a.rx=w.a*k; a.h=0; a.v=0; a.pose=a.m>0.3?'sit':null; a.ov=a.m>0.5?'ayun':null; a.ex=1; a.pump=w.dv; a.gy=0.19; return; }
  if(a.k==='jungkit'){ const S=p.sa; if(off){ a.m-=dt/0.7; if(a.m<=0){ done(); return; } } else a.m=Math.min(1,a.m+dt/0.7); const k=sstep(a.m), r=1.32, c=Math.cos(S.a), e=a.s*r; const tx=S.x+Math.sin(1.2)*e*c, tz=S.z+Math.cos(1.2)*e*c, ty=0.78-Math.sin(S.a)*e-0.355*a.S; a.x=lerp(f.x,tx,k); a.z=lerp(f.z,tz,k); a.y=lerp(0.18,ty,k); a.h=1.2+(a.s>0?Math.PI:0); a.v=0; a.pose=a.m>0.3?'sit':null; a.ov=a.m>0.5?'pegang':null; a.ex=1; a.gy=0.19; return; }
  if(a.k==='kubah'){ if(off){ a.m-=dt/1.1; if(a.m<=0){ done(); return; } } else a.m=Math.min(1,a.m+dt/1.3); const k=sstep(a.m); a.x=lerp(f.x,p.x-1.45,k); a.z=lerp(f.z,p.z+3.1,k); a.y=0.18+Math.sqrt(Math.max(0,1-(1-k)**2))*(1.12-0.37*a.S*k); a.v=a.m<1?0.6:0; a.h=a.m<0.7?(off?1.2:-1.9):lerpAngle(a.h,0.5,Math.min(1,dt*4)); a.pose=a.m>0.85?'sitchat':null; a.ex=1; a.gy=null; return; }
  if(a.k==='kejar'){ if(off){ done(); return; } const P=[[-5.45,-4.5],[5.45,-4.5],[5.45,4.6],[-5.45,4.6]]; if(a.q===0){ a.q=1; a.c=3; a.sp=a.n?2.5:2.65; } if(a.rest>0){ a.rest-=dt; a.v=0; a.pose='chat'; return; } a.pose=null; if(!a.path||!a.path.length){ a.c=(a.c+1)%4; const q=P[a.c]; a.path=[{x:p.x+q[0],z:p.z+q[1]}]; if(Math.random()<0.14) a.rest=stRand(2,4); }
    const g=a.path[0], d=Math.hypot(g.x-a.x,g.z-a.z); a.v=lerp(a.v,a.sp*(0.85+0.2*Math.sin(p.t*1.3+a.n)),1-Math.exp(-dt*4)); if(d<0.7) a.path=null; else { a.h=lerpAngle(a.h,Math.atan2(g.x-a.x,g.z-a.z),1-Math.exp(-dt*6)); a.x+=Math.sin(a.h)*a.v*dt; a.z+=Math.cos(a.h)*a.v*dt; a.x=clamp(a.x,p.x-5.7,p.x+5.7); a.z=clamp(a.z,p.z-4.75,p.z+4.75); } a.y=0.18; return; }
  /* perosotan: tangga → panggung → duduk → meluncur → lari memutar */
  const sx=p.x-3.4, sz=p.z-1.6, to=(x,z,n)=>{ a.path=a.path||[{x,z}]; if(lfWalk(a,dt)){ a.path=null; a.q=n; a.t=0; } }, H=0.355*a.S; a.y=0.18; if(off&&(a.q<=2)){ done(); return; }
  if(a.q===0) to(sx-1.35,sz-1.3-a.n*0.1,1); else if(a.q===1){ if(p.sl.who&&p.sl.who!==a){ a.v=0; a.pose='look'; a.h=lerpAngle(a.h,1.2,Math.min(1,dt*4)); return; } p.sl.who=a; a.pose=null; a.q=2; a.path=null; } else if(a.q===2) to(sx,sz-1.35,3);
  else if(a.q===8){ a.pose=null; a.sp=2.1; if(lfWalk(a,dt)){ a.q=0; a.sp=1.7; a.path=null; } }
  else { a.ex=1; a.t+=dt*2; const T=a.t; /* a.t dikurangi dt di atas, jadi tambah dua kali */ a.v=0; a.gy=null;
    if(a.q===3){ const k=clamp(T/1.9,0,1); a.climb=k; a.h=0; a.x=sx; a.y=lerp(0.18,1.7,k); a.z=lerp(sz-1.25,sz-0.85,k); if(k>=1){ a.climb=null; a.q=4; a.t=0; } }
    else if(a.q===4){ const k=clamp(T/0.9,0,1); a.y=1.7; a.v=0.8; a.z=lerp(sz-0.85,sz+0.5,k); if(k>=1){ a.q=5; a.t=0; } }
    else if(a.q===5){ const k=clamp(T/0.7,0,1); a.pose='sit'; a.ov='luncur'; a.z=lerp(sz+0.5,sz+0.62,k); a.y=lerp(1.7,1.76-H+0.08,k); if(k>=1){ a.q=6; a.t=0; } }
    else if(a.q===6){ const k=clamp(T/1.15,0,1), e=k*k*(1.6-0.6*k), r=0.52, n=0.08-H; a.pose='sit'; a.ov='luncur'; a.rx=r; a.z=lerp(sz+0.66,sz+3.15,e)+Math.sin(r)*n; a.y=lerp(1.72,0.3,e)+Math.cos(r)*n; if(k>=1){ a.q=7; a.t=0; p.sl.who=null; } }
    else { const k=clamp(T/0.5,0,1); a.pose=k<0.4?'sit':null; a.z=lerp(sz+3.15-0.5*H,sz+3.55,k); a.y=lerp(0.3+0.87*(0.08-H),0.18,sstep(k)); if(k>=1){ a.q=8; a.path=[{x:sx-1.0,z:sz+3.0},{x:sx-1.35,z:sz+1}]; } } } }
function lfPlay(p,dt,D){ p.t+=dt; const B=p.B; for(const a of p.kids){ a.ex=0; a.gy=null; a.climb=null; lfKid(B,p,a,dt,D); }
  for(const w of p.sw){ const on=w.on&&w.kid.st==='in'; w.A=lerp(w.A,on?0.56+0.1*Math.sin(p.t*0.13+w.ph):0,1-Math.exp(-dt*(on?0.35:0.9))); w.ph+=dt*Math.sqrt(9.8/1.95); const a0=w.a; w.a=w.A*Math.sin(w.ph); w.dv=Math.cos(w.ph)*w.A/0.6; if(!on) w.on=false; _pe.set(w.a,0,0); _pm.compose(_pv.set(w.x,2.62,w.z),_pq.setFromEuler(_pe),_ps.set(1,1,1)); LIFE.swg.set(w.i,_pm); }
  { const S=p.sa, n=S.kids.filter(a=>a.st==='in'&&a.m>0.8), k=n.length===2?0.235*Math.sin(p.t*2.0)*(0.85+0.15*Math.sin(p.t*0.4)):n.length?n[0].s*0.235:0.2; S.a=lerp(S.a,k,1-Math.exp(-dt*6)); _pe.set(S.a,1.2,0,'YXZ'); _pm.compose(_pv.set(S.x,0.72,S.z),_pq.setFromEuler(_pe),_ps.set(1,1,1)); _pe.order='XYZ'; LIFE.saw.set(S.i,_pm); } }
/* ---- lapangan: tiga lawan tiga. Basket: menggiring, mengoper, menembak, rebound. Futsal memakai mesin yang sama dengan bola di tanah ---- */
function lfCourtInit(c,B){ c.B=B; c.P=[]; c.u=Math.random()*0.6; for(let i=0;i<6;i++){ const team=i<3?0:1; c.P.push(lfAct({k:'main',team,n:i%3,c})); } c.b={x:c.x,y:0.3,z:c.z}; c.i=LIFE.ball.alloc(); LIFE.ball.color(c.i,c.futsal?'#F4F5F7':'#E8762C'); c.st='kosong'; c.sc=[0,0]; c.T=0; c.f=0; }
const lfRim=(c,team)=>({x:c.x,z:c.z+(team?-1:1)*(c.futsal?13.1:12.28)});
function lfSpotP(c,a){ return {x:c.x+(a.n-1)*4,z:c.z+(a.team?1:-1)*(3+a.n%2*2)}; }
function lfDress(a){ lfNew(a); a.look.vest=LF_G.vest[a.team]; a.look.pants=LF_G.pants[a.team]; a.look.hat=stPick(ST_LK.hair); a.vx=a.vz=0; a.w=null; }
function lfGive(c,a){ c.H=a; c.att=a.team; c.st='giring'; c.T=stRand(1.4,3.2); c.f=0; }
function lfGame(c,dt,D){ const B=c.B, want=c.u<D, b=c.b, fut=c.futsal, sp=fut?3.3:3.1; let ready=0, any=0; dt=Math.min(dt,0.06);
  for(const a of c.P){ a.t-=dt; a.y=0.18; a.ov=null; a.jump=0; const f=lfSpotP(c,a);
    if(a.st==='out'){ if(want&&a.t<=0){ const e=lfExit(B,c.x,c.z,true), q=lfPath(B,e[0],e[1],f.x,f.z); if(!q){ a.t=40; continue; } lfDress(a); a.path=[...q,f]; a.x=e[0]; a.z=e[1]; a.st='come'; a.sp=1.5; a.pose=null; } continue; }
    any++; if(a.st==='come'){ if(!want){ lfLeave(B,a); continue; } if(lfWalk(a,dt)) { a.st='in'; a.pose='look'; } a.y=Math.abs(a.x-c.x)<9.1&&Math.abs(a.z-c.z)<14.6?0.18:0.16; }
    else if(a.st==='go'){ if(lfWalk(a,dt)){ a.st='out'; a.t=stRand(2,20); } } else { if(!want){ a.pose=null; lfLeave(B,a); continue; } ready++; } }
  c.any=any; if(!want||ready<6){ if(c.st!=='kosong'){ c.st='kosong'; c.H=null; b.y=0.3; b.x=clamp(b.x,c.x-7,c.x+7); b.z=clamp(b.z,c.z-12,c.z+12); } return; }
  if(c.st==='kosong') lfGive(c,c.P[Math.random()<0.5?0:3]); c.T-=dt; c.f+=dt;
  const A=c.att, R=lfRim(c,A), H=c.H, dir=A?-1:1, me=i=>c.P[A*3+i];
  /* tujuan tiap pemain */
  for(const a of c.P){ a.pose=null; if(a.team===A){ const k=(H&&H.team===A?H.n:0), o=(a.n-k+3)%3; if(!a.w||a.wa!==A||(a.wt-=dt)<=0){ a.wa=A; a.wt=stRand(1.6,3.6); a.w=o===0?{x:c.x+stRand(-3.2,3.2),z:R.z-dir*stRand(3.4,6.6)}:{x:c.x+(o===1?-1:1)*stRand(3,6),z:R.z-dir*stRand(2.6,8.5)}; } a.gx=a.w.x; a.gz=a.w.z; }
    else { const m=c.P[A*3+a.n], ux=R.x-m.x, uz=R.z-m.z, L=Math.hypot(ux,uz)||1, k=Math.min(1.35,L*0.4); a.gx=m.x+ux/L*k; a.gz=m.z+uz/L*k; } }
  const loose=c.st==='lepas'; if(loose){ let bst=null, bd=1e9; for(const a of c.P){ if(c.only!=null&&a.team!==c.only) continue; const d=Math.hypot(a.x-b.x,a.z-b.z); if(d<bd){ bd=d; bst=a; } } bst.gx=b.x; bst.gz=b.z; if(bd<0.55&&b.y<1.5){ c.only=null; lfGive(c,bst); return; } }
  for(const a of c.P){ let dx=a.gx-a.x, dz=a.gz-a.z; const still=c.st==='bidik'&&a===H, d=Math.hypot(dx,dz), v=still?0:Math.min(sp*(a===H?0.86:1),d*1.8), tx=d>0.05?dx/d*v:0, tz=d>0.05?dz/d*v:0, k=1-Math.exp(-dt*(still?9:4)); a.vx+=(tx-a.vx)*k; a.vz+=(tz-a.vz)*k;
    for(const q of c.P) if(q!==a){ const ex=a.x-q.x, ez=a.z-q.z, e=Math.hypot(ex,ez); if(e<0.95&&e>0.01){ a.vx+=ex/e*(0.95-e)*14*dt*3; a.vz+=ez/e*(0.95-e)*14*dt*3; } }
    a.x=clamp(a.x+a.vx*dt,c.x-7.6,c.x+7.6); a.z=clamp(a.z+a.vz*dt,c.z-(fut?12.6:12.9),c.z+(fut?12.6:12.9)); a.v=Math.hypot(a.vx,a.vz);
    const face=a.team===A&&a===H?Math.atan2(R.x-a.x,R.z-a.z):Math.atan2(b.x-a.x,b.z-a.z), wv=a.v>1.1?Math.atan2(a.vx,a.vz):face; a.h=lerpAngle(a.h,wv,1-Math.exp(-dt*7)); a.stride=1.3+a.v*0.28; if(a.team!==A&&a.v<2&&Math.hypot(a.x-b.x,a.z-b.z)<4.5) a.ov=fut?null:'jaga'; }
  const hand=(a,s,y,f)=>({x:a.x+Math.sin(a.h)*f-Math.cos(a.h)*s,y,z:a.z+Math.cos(a.h)*f+Math.sin(a.h)*s});
  if(c.st==='giring'){ if(fut){ const p=hand(H,0,0,0.42+0.12*Math.sin(c.f*9)); b.x=p.x; b.z=p.z; b.y=0.31; c.roll=(c.roll||0)+H.v*dt/0.12; } else { const q=Math.abs(Math.cos(c.f*Math.PI*1.55)), p=hand(H,0.3,0,0.34); b.x=p.x; b.z=p.z; b.y=0.32+0.62*q; H.ov='giring'; H.ovq=q; }
    if(c.T<=0){ const d=Math.hypot(H.x-R.x,H.z-R.z), M=c.P.filter(a=>a.team===A&&a!==H&&Math.hypot(a.x-H.x,a.z-H.z)>2.2); if(d<(fut?8.5:7)&&Math.random()<0.62||!M.length){ c.st='bidik'; c.T=fut?0.32:0.55; } else { const m=stPick(M); c.st='oper'; c.to=m; c.p0={x:b.x,y:b.y,z:b.z}; c.D=c.T=clamp(Math.hypot(m.x-b.x,m.z-b.z)/9,0.3,0.9); H.kick=0.35; } } }
  else if(c.st==='bidik'){ if(fut){ const p=hand(H,0,0,0.42); b.x=p.x; b.z=p.z; b.y=0.31; H.ov='tendang'; H.ovq=1-c.T/0.32; } else { const k=clamp(1-c.T/0.55,0,1), p=hand(H,0,lerp(1.1,2.15,sstep(k)),0.2); H.jump=k>0.55?Math.sin((k-0.55)/0.45*Math.PI*0.5)*0.32:0; b.x=p.x; b.z=p.z; b.y=p.y+H.jump; H.ov='tembak'; H.ovq=k; }
    if(c.T<=0){ c.goal=Math.random()<(fut?0.42:0.52); c.p0={x:b.x,y:b.y,z:b.z}; const e=fut?(c.goal?stRand(-1.1,1.1):stPick([-1,1])*stRand(1.9,3.4)):c.goal?0:stPick([-1,1])*0.24; c.p1={x:R.x+e,y:fut?stRand(0.35,1.4):3.3,z:fut?R.z:R.z-dir*(c.goal?0:0.12)}; c.D=c.T=fut?clamp(Math.hypot(R.x-b.x,R.z-b.z)/15,0.3,0.7):0.95; c.st='terbang'; c.S=H; H.kick=0.45; } }
  else if(c.st==='oper'){ const k=clamp(1-c.T/c.D,0,1), p=fut?hand(c.to,0,0.31,0.4):hand(c.to,0,1.15,0.35); b.x=lerp(c.p0.x,p.x,k); b.z=lerp(c.p0.z,p.z,k); b.y=lerp(c.p0.y,p.y,k)+(fut?0:0.35*Math.sin(k*Math.PI)); if(!fut&&k>0.5) c.to.ov='tangkap'; if(k>=1) lfGive(c,c.to); }
  else if(c.st==='terbang'){ const k=clamp(1-c.T/c.D,0,1); b.x=lerp(c.p0.x,c.p1.x,k); b.z=lerp(c.p0.z,c.p1.z,k); b.y=lerp(c.p0.y,c.p1.y,k)+(fut?0.25:1.35)*4*k*(1-k); const S=c.S; if(!fut&&k<0.35){ S.ov='tembak'; S.ovq=1; S.jump=0.32*Math.cos(k/0.35*Math.PI/2); }
    if(k>=1){ if(c.goal) c.sc[A]+=fut?1:2; c.st='jatuh'; c.p0={x:b.x,y:b.y,z:b.z}; c.p1=c.goal?{x:c.p1.x+(fut?0:0.05),z:R.z+(fut?dir*0.35:0)}:{x:clamp(b.x+stRand(-2.8,2.8),c.x-6.6,c.x+6.6),z:R.z-dir*stRand(1.6,4)}; c.D=c.T=c.goal?0.62:0.95; c.only=c.goal?1-A:null; c.joy=c.goal?1.6:0; } }
  else if(c.st==='jatuh'){ const k=clamp(1-c.T/c.D,0,1); b.x=lerp(c.p0.x,c.p1.x,k); b.z=lerp(c.p0.z,c.p1.z,k); b.y=c.goal?lerp(c.p0.y,0.3,k*k):lerp(c.p0.y,0.3,k*k)+(fut?0.1:0.75)*4*k*(1-k)*(1-k*0.6); if(k>=1){ c.st='lepas'; c.f=0; c.T=9; } }
  else if(loose) b.y=0.3+0.5*Math.exp(-c.f*1.6)*Math.abs(Math.sin(c.f*5));
  if(c.joy>0){ c.joy-=dt; for(const a of c.P) if(a.team===A&&a!==H){ a.ov='sorak'; } } for(const a of c.P) if(a.kick>0) a.kick-=dt; }
/* ---- gerak lengan & kaki tambahan di atas animPerson ---- */
function lfOver(R,a,dt){ const m=R.rig, w=R.ow=lerp(R.ow||0,a.ov?1:0,1-Math.exp(-dt*9)); if(a.ov) R.on=a.ov; const o=R.on; if(w<0.02||!o) return; const t=performance.now()/1000, q=a.ovq||0;
  const L=(i,x,e,z)=>{ const s=i?1:-1; m.sh[i].rotation.x=lerp(m.sh[i].rotation.x,x,w); m.el[i].rotation.x=lerp(m.el[i].rotation.x,e,w); m.sh[i].rotation.z=lerp(m.sh[i].rotation.z,s*z,w); }, K=(i,th,kn)=>{ m.th[i].rotation.x=lerp(m.th[i].rotation.x,th,w); m.kn[i].rotation.x=lerp(m.kn[i].rotation.x,kn,w); m.an[i].rotation.x=lerp(m.an[i].rotation.x,0.1,w); };
  if(o==='ayun'){ const u=a.pump||0; for(const i of [0,1]){ L(i,-0.62,-1.95,0.1); K(i,-1.5-0.1*u,lerp(1.75,0.35,clamp(0.5+u*0.6,0,1))); } m.torso.rotation.x=lerp(m.torso.rotation.x,-0.28*u,w); }
  else if(o==='pegang'){ for(const i of [0,1]) L(i,-0.95,-0.5,-0.1); }
  else if(o==='luncur'){ for(const i of [0,1]){ L(i,a.q===6?-2.6:-0.5,a.q===6?-0.2:-0.4,a.q===6?0.35:0.15); K(i,-1.45,0.15); } m.torso.rotation.x=lerp(m.torso.rotation.x,-0.35,w); }
  else if(o==='giring') L(0,lerp(-0.3,-0.75,q),lerp(-0.35,-0.95,q),0.06);
  else if(o==='tembak'){ for(const i of [0,1]) L(i,lerp(-1.0,-2.95,sstep(q)),lerp(-1.9,-0.25,sstep(q)),-0.12); if(q<0.55) for(const i of [0,1]) K(i,-0.4,0.75); }
  else if(o==='tangkap'){ for(const i of [0,1]) L(i,-1.25,-0.5,-0.12); }
  else if(o==='jaga'){ for(const i of [0,1]) L(i,-0.9-0.25*Math.sin(t*3+i*2+(a.n||0)),-0.35,0.75); m.torso.rotation.x=lerp(m.torso.rotation.x,0.2,w); }
  else if(o==='sorak'){ for(const i of [0,1]) L(i,-2.8+0.2*Math.sin(t*11+i),-0.25,0.25); }
  else if(o==='tendang'){ K(0,lerp(0.7,-0.9,sstep(q)),lerp(1.2,0.2,sstep(q))); L(1,-0.8,-0.4,0.35); }
  /* v81: kerja di sawah & kampung */
  else if(o==='tanam'){ const e=Math.sin(q), f=Math.max(0,e); m.torso.rotation.x=lerp(m.torso.rotation.x,1.18+0.1*f,w); m.head.rotation.x=lerp(m.head.rotation.x,-0.2,w); for(const i of [0,1]) K(i,-0.42-(i?0.12:0),0.5); L(0,lerp(-1.0,-1.35,f),-0.15,-0.05); L(1,-1.15,-1.0,-0.1); }
  else if(o==='bajak'){ for(const i of [0,1]) L(i,-0.85,-0.45,-0.02); m.torso.rotation.x=lerp(m.torso.rotation.x,0.24,w); }
  else if(o==='galah'){ L(0,-1.05,-0.35,0.05); }
  else if(o==='layang'){ const e=0.5+0.5*Math.sin(q*2.3); L(0,lerp(-1.9,-2.3,e),-0.5,0.05); L(1,lerp(-1.0,-1.35,e),-0.95,-0.1); m.head.rotation.x=lerp(m.head.rotation.x,-0.42,w); }
  else if(o==='cangkul'){ const e=0.5+0.5*Math.sin(q); m.torso.rotation.x=lerp(m.torso.rotation.x,lerp(0.72,0.08,e),w); for(const i of [0,1]){ L(i,lerp(-0.75,-2.3,e),lerp(-0.25,-0.7,e),-0.16); K(i,lerp(-0.4,-0.05,e)*(i?1:0.5),lerp(0.5,0.1,e)); } }
  else if(o==='garuk'){ const e=Math.sin(q); m.torso.rotation.x=lerp(m.torso.rotation.x,0.3+0.1*e,w); L(0,-0.95+0.2*e,-0.5,-0.08); L(1,-0.7+0.2*e,-0.8,-0.12); }
  else if(o==='hp'){ L(0,-0.72,-1.5,-0.16); L(1,-0.6,-1.45,-0.14); m.head.rotation.x=lerp(m.head.rotation.x,0.42,w); } }
function lfDraw(a,dt){ const R=a.R, m=R.rig; R.acc=(R.acc||0)+dt; if(LIFE.half&&m.shown&&((LIFE.fr+R.k)&1)) return; const d=R.acc; R.acc=0; if(!m.shown||a.ex){ R.rx=a.x; R.rz=a.z; R.lx=a.x; R.lz=a.z; if(!m.shown){ R.rh=a.h; R.lh=a.h; } }
  const S=a.S; animPerson({pos:{x:a.x,z:a.z},y:a.y+(a.jump||0),heading:a.h,v:a.v/(a.kid?0.8:1),pose:a.pose,look:R.look,stride:(a.stride||1.3)*S*(a.v>2?1.35:1),climb:a.climb,shoulder:a.sh,lunch:a.eat?{phase:'eat'}:null},R,d);
  m.g.rotation.x=a.rx||0; if(a.hp&&a.st==='in'&&a.pose==='sit') a.ov='hp'; lfOver(R,a,d); if(a.hp) a.ov=null; if(a.ov2&&a.pose){ for(const i of [0,1]){ m.th[i].rotation.x=-1.42; m.kn[i].rotation.x=0.12+0.5*i*(a.u%1); m.th[i].rotation.y=0; m.an[i].rotation.x=-0.15; } } updatePerson(m,true);
  if(a.gy!=null){ const b=palletPools().blob; _pm.makeScale(0.8,1,0.8).setPosition(a.x,a.gy,a.z); b.set(m.blobI,_pm); b.set(m.blobI2,_hide); } }
function lfFreeRig(a){ if(!a.R) return; updatePerson(a.R.rig,false); a.R.busy=false; a.R=null; }
function lfTake(a){ const R=LIFE.rigs.find(r=>!r.busy); if(!R) return; R.busy=true; a.R=R; R.look=a.look; R.lk=a.look; recolorPerson(R.rig,a.look); R.rig.g.scale.setScalar(a.S); R.rig.head.scale.setScalar(a.kid?1.24:1); R.rx=null; R.acc=0; R.ow=0; R.on=null; R.poseT=a.pose?1:0; R.phase=a.look.seed; }
/* samakan keadaan tanpa animasi: awal, jam melompat, atau blok baru terlihat lagi */
function lfSettle(B){ const dA=lfDens('anak'), dD=lfDens('dewasa'), dK=lfDens('kafe'), dO=lfDens('olahraga');
  for(const a of B.slots){ const D=a.dk==='kafe'?dK:a.dk==='gazebo'?Math.max(dD,lfDens('kafe')*0.6):a.dk==='anak'?dA:dD; if(a.u<D){ if(a.st!=='in'){ lfNew(a); a.st='in'; a.t=stRand(20,180); a.pt=0; a.m=1; a.path=null; a.h=a.s.h; lfSit(a,a.s,1); } } else { a.st='out'; a.t=stRand(0,20); } }
  for(const a of B.walk){ if(a.u<dD&&B.pts.length){ if(a.st==='out'){ lfStart(a); const q=B.pts[Math.floor(Math.random()*B.pts.length)], c=lfFree(B,q[0],q[1]); if(c<0) continue; a.x=B.x0+(c%LF_NX+0.5)*LF_C; a.z=B.z0+(((c/LF_NX)|0)+0.5)*LF_C; a.st='walk'; lfNext(B,a); if(a.path[0]) a.h=Math.atan2(a.path[a.path.length-1].x-a.x,a.path[a.path.length-1].z-a.z); } } else { a.st='out'; a.t=stRand(0,20); } }
  for(const p of B.play) for(const a of p.kids){ if(a.u<dA){ if(a.st!=='in'){ lfNew(a); const f=lfFront(p,a); a.x=f.x; a.z=f.z; a.path=null; a.st='in'; a.m=1; a.q=0; a.sp=1.7; if(a.w){ a.w.on=true; a.w.A=0.5; } } } else { a.st='out'; a.t=stRand(0,20); if(p.sl.who===a) p.sl.who=null; if(a.w){ a.w.on=false; a.w.A=0; } } }
  for(const c of B.court){ const on=c.u<dO; if(on&&c.P.every(a=>a.st==='in')) continue; for(const a of c.P){ if(on){ lfDress(a); const f=lfSpotP(c,a); a.x=f.x; a.z=f.z; a.path=null; a.st='in'; } else { a.st='out'; a.t=stRand(0,15); } } c.any=on?6:0; } }
const _lfS=new THREE.Sphere(new THREE.Vector3(),1.4);
function initLife(){ if(!YARD.seat.length&&!YARD.play.length&&!YARD.court.length) return; const by=new Map(), site=new Set(SITE_CONFIG.map(s=>s.gx+','+s.gz)), shop=new Set(STORE_CONFIG.map(s=>s.gx+','+s.gz));
  const blk=(x,z)=>{ const gx=Math.round(x/PX), gz=Math.round(z/PZ), k=gx+','+gz; if(site.has(k)) return null; let B=by.get(k); if(!B){ B={gx,gz,cx:gx*PX,cz:gz*PZ,nav:!shop.has(k),stn:gx===0&&gz===-1,slots:[],walk:[],play:[],court:[],mats:[],pts:[],vis:false,dt:0,g:null,sph:new THREE.Sphere(new THREE.Vector3(gx*PX,1,gz*PZ),56)}; by.set(k,B); LIFE.blocks.push(B); } return B; };
  for(const s of YARD.seat){ const B=blk(s.x,s.z); if(!B) continue; const st=s.t==='berdiri'||s.t==='orangtua'; B.slots.push(lfAct({s,stand:st,dk:s.t==='kafe'?'kafe':s.t==='gazebo'?'gazebo':s.t==='orangtua'?'anak':'dewasa',u:s.t==='kafe'?Math.random()*1.5:s.t==='bangku'?Math.random()*1.5:s.t==='orangtua'?Math.random()*0.8:Math.random()*1.5})); }
  if(YARD.play.length){ const W=new Parts(); for(const e of [-0.22,0.22]) W.box(0.03,LF_SL,0.03,0,0x4A505B,e,-LF_SL/2,0); W.box(0.55,0.06,0.28,0.02,0x23262D,0,-LF_SL,0); const Q=new Parts(); Q.box(0.28,0.08,3.4,0,0x7C3AED,0,0,0); for(const e of [-1,1]){ Q.box(0.3,0.05,0.34,0.02,0xF2B53A,0,0.05,e*1.36); Q.box(0.05,0.34,0.05,0,0x4A505B,0,0.2,e*0.96); Q.box(0.3,0.05,0.05,0,0x4A505B,0,0.36,e*0.96); }
    LIFE.swg=new InstPool(W.geometry(),stdMat(.6,true),YARD.play.length*2,{cast:!LOWP}); LIFE.saw=new InstPool(Q.geometry(),stdMat(.6,true),YARD.play.length,{cast:!LOWP}); View.clutter.push(LIFE.swg.mesh,LIFE.saw.mesh); }
  for(const p of YARD.play){ const B=blk(p.x,p.z); if(!B) continue; lfPlayInit(p,B); B.play.push(p); LIFE.plays.push(p); lfPlay(p,0.001,0); }
  if(YARD.court.length){ LIFE.ball=new InstPool(gSph(0.13,LOWP?8:12),stdMat(.6),YARD.court.length,{color:true,cast:!LOWP}); View.clutter.push(LIFE.ball.mesh); for(const c of YARD.court){ const B=blk(c.x,c.z); if(!B) continue; lfCourtInit(c,B); B.court.push(c); LIFE.courts.push(c); } }
  for(const q of YARD.pts){ const B=blk(q[0],q[1]); if(B) B.pts.push(q); }
  for(const B of LIFE.blocks){ if(!B.nav) continue; const park=(B.play.length||B.slots.some(a=>a.s.t==='gazebo'))&&!CITY_BLDG.some(b=>Math.abs(b[0]-B.cx)<45&&Math.abs(b[1]-B.cz)<34), n=park?9:B.pts.length>8?2:0; B.park=park; for(let i=0;i<n;i++){ const a=lfAct({k:park&&i<3?'jog':'jalan',u:Math.random()*0.9}); if(i>=(park?5:1)) a.pal=lfAct(); B.walk.push(a); } }
  /* tikar piknik: dicari rumput lapang di dekat setapak, dua sampai tiga per taman */
  { const CL=[0xD23B3B,0x2E6FD8,0xF2B53A,0x178A55], MT=CL.map(c=>{ const M=new Parts(); M.box(2.6,0.02,2.2,0,c,0,0,0); for(const u of [-0.95,-0.3,0.35,1.0]) M.box(0.22,0.022,2.2,0,0xF7F3E8,u,0.001,0); M.box(0.42,0.24,0.3,0.03,0xB07B4A,0.15,0.125,0.1); M.box(0.44,0.04,0.32,0.02,0x8A5A33,0.15,0.255,0.1); for(const [u,v,cl] of [[-0.35,0.25,0xF7F5EE],[0.45,-0.35,0xF7F5EE],[-0.2,-0.4,0x7CC6DA]]) M.add(gCyl(0.11,0.03,10),cl,u,0.025,v); return M; });
    const at=[]; for(const B of LIFE.blocks){ if(!B.park) continue; const g=lfNav(B), got=[]; for(let k=0;k<240&&got.length<3;k++){ const x=B.cx+(hsh(B.gx+k,B.gz,51)-0.5)*70, z=B.cz+(hsh(B.gx,B.gz+k,52)-0.5)*48; if(got.some(q=>Math.hypot(q[0]-x,q[1]-z)<16)) continue; let ok=true; for(let i=-4;i<=4&&ok;i++) for(let j=-4;j<=4;j++) if(g[lfCell(B,x+i*0.7,z+j*0.7)]!==6){ ok=false; break; } if(ok) got.push([x,z]); }
      got.forEach(([x,z],n)=>{ const ry=hsh(x,z,7)*3, cs=Math.cos(ry), sn=Math.sin(ry), T={B,ci:(n+B.gx+B.gz+8)%4,m:new THREE.Matrix4().makeRotationY(ry).setPosition(x,0.175,z),L:[],on:null}, u0=Math.random()*0.85; at.push(T); B.mats.push(T);
        [[-0.95,0,Math.PI/2],[0.95,0.45,-Math.PI/2],[0.2,-0.8,0],[0.1,0.85,Math.PI]].forEach(([u,v,h],i)=>{ const a=lfAct({s:{t:'tikar',g:T,x:x+u*cs+v*sn,z:z-u*sn+v*cs,y:-0.2,h:h+ry},dk:'dewasa',kid:i===3,u:i===2?u0+0.5:u0}); T.L.push(a); B.slots.push(a); }); }); }
    MT.forEach((M,c)=>{ const L=at.filter(T=>T.ci===c); if(!L.length) return; const p=new InstPool(M.geometry(),stdMat(.9,true),L.length,{cast:false}); View.clutter.push(p.mesh); for(const T of L){ T.p=p; T.i=p.alloc(); p.set(T.i,_hide); } }); }
  const N=LF_CAP(); for(let i=0;i<N;i++) LIFE.rigs.push(stRig()); LIFE.on=true; }
function syncLife(dt){ if(!LIFE.on) return; dt=Math.min(dt,0.1); LIFE.fr++; LIFE.half=cam.zoom<1.3||LOWP; const h=Store.clock.hour, jump=LIFE.h==null||Math.abs(((h-LIFE.h+36)%24)-12)>0.25; LIFE.h=h;
  if(CLEAN){ if(LIFE.shown){ for(const R of LIFE.rigs){ updatePerson(R.rig,false); R.busy=false; } for(const B of LIFE.blocks){ for(const a of lfAll(B)) a.R=null; B.vis=false; } LIFE.shown=0; dsHide(); } return; }
  const dA=lfDens('anak'), dD=lfDens('dewasa'), dK=lfDens('kafe'), dO=lfDens('olahraga'), V=[], tx=cam.target.x, tz=cam.target.z; if(jump) for(const B of LIFE.blocks) B.vis=false;
  for(const B of LIFE.blocks){ const see=_frus.intersectsSphere(B.sph); if(!see){ if(B.vis){ B.vis=false; for(const a of lfAll(B)) lfFreeRig(a); } continue; } if(!B.vis){ B.vis=true; if(B.nav) lfNav(B); lfSettle(B); }
    for(const a of B.slots) lfSlot(B,a,dt,a.dk==='kafe'?dK:a.dk==='gazebo'?Math.max(dD,dK*0.6):a.dk==='anak'?dA:dD); for(const a of B.walk) lfStroll(B,a,dt,dD); for(const p of B.play) lfPlay(p,dt,dA);
    for(const c of B.court){ lfGame(c,dt,dO); if(c.any){ _pe.set(c.roll||0,0,0); _pm.compose(_pv.set(c.b.x,c.b.y,c.b.z),_pq.setFromEuler(_pe),_ps.set(1,1,1)); LIFE.ball.set(c.i,_pm); } else LIFE.ball.set(c.i,_hide); }
    for(const T of B.mats){ const on=T.L.some(a=>a.st==='in'||a.st==='go'&&a.m>0||a.st==='come'&&!a.path); if(on!==T.on){ T.on=on; T.p.set(T.i,on?T.m:_hide); } }
    for(const a of B.walk) if(a.pal){ const p=a.pal; p.st=a.st; if(a.st!=='out'){ const k=0.62; p.x=a.x+Math.cos(a.h)*k; p.z=a.z-Math.sin(a.h)*k; p.h=a.st==='pause'?a.h-1.1:a.h; p.v=a.v; p.pose=a.st==='pause'?'chat':null; } }
    for(const a of lfAll(B)){ if(a.st==='out'){ if(a.R) lfFreeRig(a); continue; } _lfS.center.set(a.x,a.y+0.9,a.z); if(!_frus.intersectsSphere(_lfS)){ lfFreeRig(a); continue; } a.d=Math.hypot(a.x-tx,a.z-tz)*(a.R?0.85:1); V.push(a); } }
  syncDesa(dt,V,tx,tz);   /* v81 */
  const cap=LF_CAP(); if(V.length>cap){ V.sort((a,b)=>a.d-b.d); for(let i=cap;i<V.length;i++) lfFreeRig(V[i]); V.length=cap; }
  for(const a of V){ if(a.R&&a.R.lk!==a.look) lfFreeRig(a); if(!a.R) lfTake(a); if(a.R) lfDraw(a,dt); } dsAfter(); LIFE.shown=Math.max(1,V.length); }
function* lfAll(B){ yield* B.slots; for(const a of B.walk){ yield a; if(a.pal) yield a.pal; } for(const p of B.play) yield* p.kids; for(const c of B.court) yield* c.P; }
/* shot sinematik */
function lifeShots(){ const o=[]; if(!LIFE.on||CLEAN) return o; if(lfDens('anak')>0.5&&LIFE.plays.length){ const L=LIFE.plays.filter(p=>p.B.park), p=stPick(L.length?L:LIFE.plays); o.push({key:'taman',score:4.5,pos:new THREE.Vector3(p.x,0,p.z),zoom:2.4,phi:0.5,title:'Anak-anak bermain di taman',sub:'Ayunan, perosotan, dan jungkat-jungkit'}); }
  const C=LIFE.courts.filter(c=>c.u<lfDens('olahraga')); if(C.length){ const c=stPick(C); o.push({key:'lapangan',score:4.5,pos:new THREE.Vector3(c.x,0,c.z),zoom:1.9,phi:0.5,title:c.futsal?'Main futsal di halaman kantor':'Main basket di halaman kantor',sub:`Merah ${c.sc[0]} · Biru ${c.sc[1]}`}); } return o; }
const lifeTexts=()=>[...desaTexts(),'Anak-anak bermain di taman','Ayunan, perosotan, dan jungkat-jungkit','Main futsal di halaman kantor','Main basket di halaman kantor','Merah 4 · Biru 6'];

/* ---------- v81: kehidupan desa & sawah (hanya tampilan, tidak menyentuh Store) ----------
   Tiap kegiatan di DESA.sc (d_part1) = fungsi waktu tertutup, jadi tidak perlu disamakan saat baru terlihat. Yang dihitung hanya kegiatan yang
   masuk layar dan < DS_R m dari pusat pandangan. Figur orang meminjam LIFE.rigs lewat syncLife (jatah tetap LF_CAP), hewan & alat = InstPool
   yang slotnya diisi ulang tiap frame (dsPut). Petani pulang saat malam & hujan; pos ronda terisi malam hari. */
const DS={on:false,p:{},t:0,V:[]}, DS_R=()=>LOWP?95:170, DS_VEST=[0x5C6B8A,0x8A5A44,0x4F7A5B,0x9A8F7A,0x7A3E48,0x3F5F7F,0xB9A98A,0x6B5B7B], DS_TOPI=0xCDAA62;
const dsAda=(h,T)=>{ let v=0; for(let i=1;i<T.length;i++) if(h>=T[i-1][0]&&h<T[i][0]) v=lerp(T[i-1][1],T[i][1],(h-T[i-1][0])/(T[i][0]-T[i-1][0])); return v; };
const SPB=()=>memo('spb81',()=>new THREE.SphereGeometry(1,LOWP?9:14,LOWP?7:10));
function initDesa(){ if(!DESA.sc.length) return; const mk=(k,f,n,o={},r=.85)=>{ const P=new Parts(); f(P); DS.p[k]={P:new InstPool(P.geometry(),stdMat(r,true),n,{cast:!LOWP,...o}),n:0,l:0}; }, S=SPB();
  /* kerbau: badan, leher, kepala, tanduk melengkung, ekor; kaki di pool sendiri supaya bisa melangkah */
  mk('kerbau',P=>{ const c=0x4A4648, d=0x3A3739; P.add(S,c,0,1.02,-0.05,0,0.42,0.44,0.86); P.add(S,c,0,1.12,0.5,0,0.36,0.4,0.42); P.add(S,c,0,1.08,-0.62,0,0.38,0.38,0.4); P.add(S,c,0,1.12,0.92,0,0.2,0.25,0.36,-0.25); P.add(S,c,0,1.14,1.28,0,0.17,0.19,0.3,0.45); P.add(S,0x5E5758,0,0.98,1.5,0,0.12,0.11,0.13); for(const e of [-1,1]){ P.add(S,d,e*0.25,1.22,1.12,0,0.15,0.05,0.07); pipe80(P,[[e*0.1,1.3,1.16],[e*0.34,1.36,1.06],[e*0.5,1.42,0.86],[e*0.48,1.5,0.62]],0.036,0x2B292B,6); P.add(S,0x111111,e*0.15,1.2,1.34,0,0.025,0.025,0.025); } pipe80(P,[[0,1.2,-0.98],[0,0.95,-1.1],[0,0.55,-1.08]],0.025,d,5); P.add(S,0x222022,0,0.5,-1.08,0,0.05,0.12,0.05); P.box(0.7,0.09,0.09,0.03,0x8C6A44,0,1.5,0.62); },10);
  mk('kaki',P=>{ P.add(gCylT(0.12,0.075,0.8,7),0x454143,0,-0.4,0); P.add(gCylT(0.085,0.1,0.09,7),0x232123,0,-0.82,0.01); },40);
  mk('bajak',P=>{ for(const e of [-0.12,0.12]) P.addR(gR(0.05,0.05,2.6,0),0x8C6A44,e*2.6,0.72,1.0,0,0.16); P.box(0.1,0.7,0.1,0.02,0x7A5A38,0,0.5,-0.2); P.addR(gR(0.05,0.05,0.9,0),0x8C6A44,0,0.95,-0.45,0,0.45); P.box(0.5,0.05,0.05,0,0x8C6A44,0,1.12,-0.78); P.box(1.5,0.12,0.12,0,0x6F5233,0,0.12,-0.1); },10);
  mk('bebek',P=>{ const c=0xF1ECDF; P.add(S,c,0,0.2,0,0,0.11,0.1,0.18); P.add(S,c,0,0.24,-0.17,0,0.06,0.045,0.09,0.4); pipe80(P,[[0,0.25,0.13],[0,0.4,0.17]],0.035,c,6); P.add(S,c,0,0.43,0.18,0,0.05,0.05,0.06); P.box(0.045,0.02,0.09,0,0xE79A2B,0,0.42,0.26); for(const e of [-1,1]){ P.add(S,0xE4DCC8,e*0.095,0.22,-0.02,0,0.025,0.07,0.14); P.add(S,0x1B1B1B,e*0.045,0.45,0.2,0,0.01,0.01,0.01); } },60,{cast:false,color:true});
  mk('ayam',P=>{ P.add(S,0xFFFFFF,0,0.24,0,0,0.1,0.11,0.15); P.addR(gR(0.03,0.2,0.16,0),0xE8E8E8,0,0.36,-0.15,0,-0.5); P.add(S,0xFFFFFF,0,0.36,0.12,0,0.05,0.09,0.05,0.2); P.add(S,0xFFFFFF,0,0.44,0.15,0,0.045,0.045,0.05); P.box(0.015,0.05,0.06,0,0xE23B32,0,0.5,0.15); P.box(0.02,0.02,0.05,0,0xE7A93B,0,0.44,0.21); for(const e of [-0.04,0.04]) P.box(0.015,0.15,0.015,0,0xE7A93B,e,0.07,0.01); },60,{cast:false,color:true});
  mk('kambing',P=>{ P.add(S,0xFFFFFF,0,0.55,0,0,0.17,0.19,0.36); P.addR(gCyl(0.075,0.32,8),0xFFFFFF,0,0.72,0.34,0,0.6); P.add(S,0xFFFFFF,0,0.86,0.47,0,0.075,0.085,0.15,0.35); for(const e of [-1,1]){ P.add(S,0xD9CDBB,e*0.11,0.86,0.42,0,0.07,0.02,0.035); P.addR(gCone(0.02,0.16,5),0x6B5B45,e*0.04,0.98,0.38,0,-0.6); for(const z of [-0.24,0.24]) P.box(0.055,0.42,0.055,0,0xE8DFD0,e*0.1,0.21,z); } P.addR(gR(0.05,0.03,0.12,0),0xFFFFFF,0,0.68,-0.38,0,-0.5); },30,{color:true});
  mk('kuntul',P=>{ P.add(S,0xFFFFFF,0,0.52,0,0,0.085,0.09,0.2,-0.25); pipe80(P,[[0,0.58,0.14],[0,0.72,0.22],[0,0.84,0.17],[0,0.94,0.2]],0.026,0xFFFFFF,6); P.add(S,0xFFFFFF,0,0.95,0.22,0,0.035,0.035,0.055); P.addR(gCone(0.014,0.15,5),0xE2B23C,0,0.94,0.33,0,Math.PI/2); for(const e of [-0.03,0.03]) P.box(0.014,0.44,0.014,0,0x3A3A32,e,0.22,0); },40,{cast:false});
  { const W=new Parts(); W.box(0.42,0.012,0.2,0,0xFFFFFF,0.21,0,0); W.box(0.3,0.012,0.14,0,0xFFFFFF,0.55,0,-0.03); const m=stdMat(.8,true); m.side=THREE.DoubleSide; DS.p.sayap={P:new InstPool(W.geometry(),m,80,{cast:false}),n:0,l:0}; }
  mk('caping',P=>{ P.add(gCone(0.31,0.17,HI?20:12),DS_TOPI,0,0,0); P.add(gCylT(0.315,0.315,0.012,HI?20:12),0xB08F4E,0,-0.085,0); },LF_CAP(),{});
  mk('cangkul',P=>{ P.add(gCyl(0.018,1.25,6),0xA98454,0,0,0); P.box(0.17,0.02,0.24,0,0x7E858E,0,-0.6,0.12); },12,{cast:false});
  mk('karung',P=>{ P.add(S,0xE9DFC6,0,0,0,0,0.17,0.15,0.36); },12);
  mk('joran',P=>{ P.addR(gCyl(0.012,2.4,5),0xA98454,0,0,1.0,0,1.05); P.box(0.006,1.35,0.006,0,0xE8E8E8,0,-0.1,2.05); },10,{cast:false});
  mk('garuk',P=>{ P.addR(gCyl(0.018,1.7,6),0xA98454,0,0.75,0.55,0,-0.75); P.box(0.7,0.1,0.04,0,0x8C6A44,0,0.1,1.15); },10,{cast:false});
  mk('kail',P=>{ P.box(0.04,1.6,0.04,0,0xA98454,0,0,0); },10,{cast:false});
  { const L=new Parts(), q=[[0,0.62],[0.5,0.08],[0,-0.62],[-0.5,0.08]]; const f=new THREE.BufferGeometry(); f.setAttribute('position',new THREE.Float32BufferAttribute([q[0],q[3],q[2],q[0],q[2],q[1]].flatMap(v=>[v[0],v[1],0]),3)); f.setAttribute('normal',new THREE.Float32BufferAttribute(new Array(6).fill([0,0,1]).flat(),3)); f.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(12).fill(0),2)); L.add(f,0xFFFFFF,0,0,0); for(let k=0;k<5;k++) L.box(0.14,0.05,0.01,0,k%2?0xFFFFFF:0x222831,Math.sin(k)*0.05,-0.85-k*0.28,0); L.box(0.012,1.5,0.008,0,0xF4F5F7,0,-1.3,0);
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide}); DS.p.layang={P:new InstPool(L.geometry(),m,16,{cast:false,color:true}),n:0,l:0}; }
  mk('benang',P=>{ P.box(0.014,1,0.014,0,0xF4F5F7,0,0.5,0); },16,{cast:false});
  DS.on=true; }
const _dq=new THREE.Quaternion(), _de=new THREE.Euler(0,0,0,'YXZ'), _dm=new THREE.Matrix4(), _dv=new THREE.Vector3(), _ds=new THREE.Vector3(), _dS=new THREE.Sphere(new THREE.Vector3(),1), _du=new THREE.Vector3(0,1,0);
const dsM=(x,y,z,h=0,rx=0,rz=0,s=1,sy=s,sz=s)=>_dm.compose(_dv.set(x,y,z),_dq.setFromEuler(_de.set(rx,h,rz)),_ds.set(s,sy,sz));
function dsPut(k,m,c){ const o=DS.p[k]; if(o.n>=o.P.max) return; const i=o.n++; if(o.P.n<=i) o.P.n=i+1; o.P.set(i,m); if(c!=null){ if(!o.c) o.c=[]; if(o.c[i]!==c){ o.c[i]=c; o.P.color(i,c); } } }
const dsEnd=()=>{ for(const k in DS.p){ const o=DS.p[k]; for(let i=o.n;i<o.l;i++) o.P.set(i,_hide); o.l=o.n; o.n=0; } };
/* titik di jalur tertutup [[x,z],…] pada jarak s; arah diambil 0,8 m ke depan supaya belokan halus */
function dsLoop(L){ if(L.len) return L; L.c=[0]; for(let i=0;i<L.length;i++){ const a=L[i], b=L[(i+1)%L.length]; L.c.push(L.c[i]+Math.hypot(b[0]-a[0],b[1]-a[1])); } L.len=L.c[L.length]; return L; }
function dsAt(L,s,o){ dsLoop(L); const P=u=>{ u=((u%L.len)+L.len)%L.len; let i=0; while(L.c[i+1]<u) i++; const a=L[i], b=L[(i+1)%L.length], k=(u-L.c[i])/((L.c[i+1]-L.c[i])||1); return [lerp(a[0],b[0],k),lerp(a[1],b[1],k)]; }; const p=P(s-0.5), q=P(s+0.5); o.x=(p[0]+q[0])/2; o.z=(p[1]+q[1])/2; o.h=Math.atan2(q[0]-p[0],q[1]-p[1]); return o; }
function dsOrg(S,i,o={}){ S.A=S.A||[]; let a=S.A[i]; if(!a){ a=S.A[i]=lfAct({st:'in',u:hsh(S.x+i,S.z,81),kid:!!o.kid}); lfNew(a); if(!o.kid&&!o.warga){ a.look.vest=DS_VEST[Math.floor(a.u*97)%DS_VEST.length]; a.look.pants=[0x3A3F4F,0x4A4038,0x2E3550][i%3]; a.look.hat=stPick(ST_LK.hair); } a.topi=!o.kid&&!o.warga; a.S=o.kid?stRand(0.62,0.74):a.S; } a.ov=null; a.pose=null; a.v=0; a.rx=0; a.gy=null; a.eat=false; a.hp=false; a.sh=false; a.ex=0; return a; }
const dsMain={
  /* menanam bibit: sebaris orang membungkuk, mundur setapak demi setapak */
  tanam(S,t,D,h){ const n=LOWP?3:4+Math.floor(S.u*2); for(let i=0;i<n;i++){ if((i+0.5)/n>D) continue; const a=dsOrg(S,i), L=S.d-3, k=(t*0.035+S.u*7+i*0.05)%1; a.x=S.x-(n-1)*0.85+i*1.7; a.z=S.z+S.d/2-1.5-L*k; a.y=-0.08; a.h=0; a.ov='tanam'; a.ovq=t*1.7+i*1.9; S.V.push(a); } },
  panen(S,t,D,h){ const n=3; for(let i=0;i<n;i++){ if((i+0.5)/n>D) continue; const a=dsOrg(S,i), k=0.5+0.5*Math.sin(t*0.02+S.u*6+i*0.4); a.x=S.x-S.w/2-0.05; a.z=S.z+(i-1)*2.6+(k-0.5)*3; a.y=0.2; a.h=Math.PI/2; a.ov='tanam'; a.ovq=t*1.3+i*2.1; S.V.push(a); } },
  /* membajak: kerbau berjalan bolak-balik, petani memegang gagang di belakangnya */
  bajak(S,t,D,h){ if(D<0.25) return; if(!S.L){ const X=S.w/2-2.6, Z=S.d/2-3, L=[]; for(const e of [0,1,2,3]) L.push(); const g=[-X,-X/3,X/3,X]; for(const r of [[0,1],[2,3]]) for(const i of r) L.push([S.x+g[i],S.z+(i%2?1:-1)*Z],[S.x+g[i],S.z+(i%2?-1:1)*Z]); S.L=[]; g.forEach((x,i)=>{ const f=i%2?1:-1; S.L.push([S.x+x,S.z+f*Z],[S.x+x,S.z-f*Z]); }); S.L.push([S.x+X+0.9,S.z+Z+1.2],[S.x-X-0.0,S.z+Z+1.2]); }
    const s=t*0.62+S.u*90, B=dsAt(S.L,s,S.b=S.b||{}), y=-0.12, sx=Math.sin(B.h), cx=Math.cos(B.h), ph=s*2.6; dsPut('kerbau',dsM(B.x,y+0.02*Math.sin(ph*2),B.z,B.h,0.02*Math.sin(ph)));
    for(const [i,e,f,o] of [[0,-0.22,0.5,0],[1,0.22,0.5,Math.PI],[2,-0.22,-0.58,Math.PI],[3,0.22,-0.58,0]]) dsPut('kaki',dsM(B.x+cx*e+sx*f,y+0.86,B.z-sx*e+cx*f,B.h,0.36*Math.sin(ph+o)));
    const Q=dsAt(S.L,s-2.6,S.q=S.q||{}); dsPut('bajak',dsM(Q.x,y+0.1,Q.z,Q.h)); const a=dsOrg(S,0), P=dsAt(S.L,s-3.75,S.p=S.p||{}); a.x=P.x; a.z=P.z; a.h=P.h; a.y=-0.1; a.v=0.62; a.ov='bajak'; S.V.push(a); },
  /* angon bebek: rombongan mengikuti jalur, penggembala membawa galah */
  bebek(S,t,D,h){ if(D<0.2) return; if(!S.L){ const X=S.w/2-2.2, Z=S.d/2-2.2; S.L=[[S.x-X,S.z-Z],[S.x+X*0.4,S.z-Z*0.7],[S.x+X,S.z-Z],[S.x+X,S.z+Z*0.5],[S.x+X*0.2,S.z+Z],[S.x-X,S.z+Z*0.8]]; } const s=t*0.42+S.u*60, n=LOWP?9:16, q=S.b=S.b||{};
    for(let i=0;i<n;i++){ const e=hsh(i,S.x,3), g=(e-0.5)*1.7+0.35*Math.sin(t*0.5+i*2), B=dsAt(S.L,s-i*0.3-0.5*hsh(i,S.z,4)+0.3*Math.sin(t*0.37+i),q), pk=Math.max(0,Math.sin(t*0.7+i*1.7)-0.75)*3; dsPut('bebek',dsM(B.x+Math.cos(B.h)*g,-0.02+0.012*Math.sin(t*5+i),B.z-Math.sin(B.h)*g,B.h+0.25*Math.sin(t*0.8+i*3),pk*0.8,0.09*Math.sin(t*6+i*2),1.15),['#FFFFFF','#B98E63','#FFFFFF','#8F7152'][i%4]); }
    const a=dsOrg(S,0), P=dsAt(S.L,s-n*0.3-2.4,S.p=S.p||{}); a.x=P.x; a.z=P.z; a.h=P.h; a.y=-0.08; a.v=0.42; a.ov='galah'; dsPut('kail',dsM(a.x+Math.sin(a.h)*0.75-Math.cos(a.h)*0.25,1.25,a.z+Math.cos(a.h)*0.75+Math.sin(a.h)*0.25,a.h,1.05,0,1,1.4,1)); S.V.push(a); },
  /* kuntul: mencari makan di air, sesekali satu-dua ekor terbang memutar */
  kuntul(S,t,D,h,wet,day){ if(!day) return; const n=LOWP?4:7; for(let i=0;i<n;i++){ const e=hsh(i,S.x,5), f=hsh(i,S.z,6), T=26+e*20, u=((t+f*T*3)%T)/T, fly=u>0.78?(u-0.78)/0.22:0, X0=S.x+(e-0.5)*(S.w-3), Z0=S.z+(f-0.5)*(S.d-3);
      if(!fly){ const w=t*0.13+i*5, x=X0+0.7*Math.sin(w), z=Z0+0.7*Math.cos(w*0.8), pk=Math.max(0,Math.sin(t*0.5+i*2.3)-0.7)*2.6; dsPut('kuntul',dsM(x,0,z,Math.atan2(Math.cos(w),-Math.sin(w*0.8)*0.8),pk*0.9,0,1.25)); }
      else { const a=fly*Math.PI*2, r=9+e*5, y=7.5*Math.sin(fly*Math.PI)**0.8, cx=X0+r, x=cx-Math.cos(a)*r+0.7*Math.sin((t)*0.13+i*5)*(1-fly), z=Z0+Math.sin(a)*r*0.8, H=Math.atan2(Math.sin(a)*r,Math.cos(a)*r*0.8), fl=0.15+0.7*Math.sin(t*8+i); dsPut('kuntul',dsM(x,y,z,H,0.35,0,1.25)); const m=_dm.clone(); for(const sd of [-1,1]){ _pm.compose(_pv.set(sd*0.06,0.58,0),_pq.setFromEuler(_pe.set(0,0,sd*fl)),_ps.set(sd,1,1)); _pm.premultiply(m); dsPut('sayap',_pm); } } } },
  /* anak-anak main layang-layang di petak kering */
  layang(S,t,D,h){ const wd=(WEATHER[Store.weather.condition]||{}).windKmh||8, n=2; const DL=dsAda(h,[[7,0],[9,0.7],[12,0.8],[15,1],[17.6,1],[18.2,0]]); for(let i=0;i<n;i++){ if((i+0.3)/n>DL||D<=0) continue; const a=dsOrg(S,i,{kid:true}), w=0.5+S.u*0.4, r=13+i*4, ex=S.x+(i?3.2:-2.6), ez=S.z+(i?-1.5:2); a.x=ex+0.5*Math.sin(t*0.2+i*3); a.z=ez+0.4*Math.cos(t*0.17+i); a.y=0.11; a.v=0.12;
      const kx=a.x+Math.sin(w)*r+2.2*Math.sin(t*0.45+i*2), kz=a.z+Math.cos(w)*r+1.6*Math.cos(t*0.37+i), ky=9.5+i*3+Math.min(3,wd*0.08)+1.1*Math.sin(t*0.7+i*4); a.h=Math.atan2(kx-a.x,kz-a.z); a.v=0; a.ov='layang'; a.ovq=t+i; S.V.push(a);
      const hx=a.x+Math.sin(a.h)*0.3, hz=a.z+Math.cos(a.h)*0.3, hy=1.15; dsPut('layang',dsM(kx,ky,kz,a.h,-0.5+0.1*Math.sin(t*1.3+i),0.3*Math.sin(t*0.9+i*2),1.35),['#E5484D','#F2B53A','#2E9FD8','#7C3AED','#34B36A'][Math.floor(S.u*50+i*2)%5]);
      _dv.set(kx-hx,ky-hy,kz-hz); const L=_dv.length(); _dq.setFromUnitVectors(_du,_dv.normalize()); _dm.compose(_dv.set(hx,hy,hz),_dq,_ds.set(1,L,1)); dsPut('benang',_dm); }
    if(DL>0.6&&HI){ const a=dsOrg(S,5,{kid:true}), q=t*0.55+S.u*9, R=4.2; a.x=S.x+Math.sin(q)*R; a.z=S.z+Math.cos(q)*R*0.7; a.h=Math.atan2(Math.cos(q),-Math.sin(q)*0.7); a.v=2.1; a.y=0.11; S.V.push(a); } },
  /* petak selesai panen: mencangkul + memanggul karung gabah ke pematang */
  jerami(S,t,D,h){ if(D>0.25){ const a=dsOrg(S,0), k=t*1.25+S.u*5; a.x=S.x-S.w*0.22; a.z=S.z+S.d*0.12+0.8*Math.sin(t*0.02); a.y=0.11; a.h=2.2; a.ov='cangkul'; a.ovq=k; const e=0.5+0.5*Math.sin(k), sx=Math.sin(a.h), cz=Math.cos(a.h); dsPut('cangkul',dsM(a.x+sx*lerp(0.62,0.42,e),lerp(0.72,1.65,e),a.z+cz*lerp(0.62,0.42,e),a.h,lerp(-0.62,-2.0,e))); S.V.push(a); }
    if(D>0.6&&HI){ if(!S.L) S.L=[[S.x-S.w*0.3,S.z-S.d*0.35],[S.x+S.w*0.36,S.z-S.d*0.3],[S.x+S.w*0.36,S.z-S.d*0.42],[S.x-S.w*0.3,S.z-S.d*0.44]]; const a=dsOrg(S,1), s=t*0.8+S.u*30; dsAt(S.L,s,a); a.y=0.11; a.v=0.8; const u=((s%S.L.len)+S.L.len)%S.L.len; a.sh=u>1&&u<S.L.c[1]; if(a.sh) a.krg=1; else a.krg=0; S.V.push(a); } },
  jalan(S,t,D,h,wet){ const n=HI?3:2, DW=wet?0:dsAda(h,[[4.6,0],[6,0.8],[9,1],[12,0.8],[15,1],[18,1],[20,0.5],[22,0]]); if(!S.L) S.L=[[S.a,S.z-0.5],[S.b1=S.b,S.z-0.5],[S.b,S.z+0.5],[S.a,S.z+0.5]]; for(let i=0;i<n;i++){ if(hsh(i,S.x,9)>DW*0.85) continue; const kid=hsh(S.z,i,8)<0.3, a=dsOrg(S,i,{kid,warga:hsh(i,S.z,7)<0.6}), v=kid?1.5:0.95+0.25*hsh(i,S.x,2); dsAt(S.L,t*v+i*17+S.u*50,a); a.y=0.085; a.v=v; S.V.push(a); } },
  ronda(S,t,D,h,wet){ const N=h>19.5||h<4.5, on=N||(h>9&&h<17.5&&S.u<0.75), n=N?3:2; if(!on) return; dsDuduk(S,S.S,n,t,true); },
  ngobrol(S,t,D,h,wet){ const W=[4.7,12,15.3,18,19.2], near=W.some(w=>h>w-0.5&&h<w+0.6); if(wet||!(near||S.u<0.4&&h>8&&h<20)) return; for(const i of near?[0,1,2]:[0,1]){ const a=dsOrg(S,i,{warga:true}), b=i*2.09+S.u*6; a.x=S.px+Math.sin(b)*0.62; a.z=S.pz+Math.cos(b)*0.62; a.y=S.py; a.h=b+Math.PI; a.pose=i===Math.floor(t/7)%2?'chat':'look'; S.V.push(a); } },
  mancing(S,t,D,h,wet){ if(wet||D<0.2&&!(h>17&&h<18.6)) return; const a=dsOrg(S,0,{warga:S.u<0.4}); a.x=S.px; a.z=S.pz; a.h=Math.PI; a.y=0.46-0.355*a.S+0.04; a.pose='sit'; a.ov='pegang'; S.V.push(a); dsPut('joran',dsM(a.x,1.0,a.z-0.35,Math.PI,0.04*Math.sin(t*0.8))); },
  kebun(S,t,D,h){ if(D<0.3) return; const a=dsOrg(S,0), k=Math.floor((t*0.06+S.u*4)%4), e=(t*0.06+S.u*4)%1; a.x=S.x-2.6+5.2*(k%2?1-e:e); a.z=S.z-1.8+k*1.8-(k===3?1.8:0); a.h=k%2?-Math.PI/2:Math.PI/2; a.y=0.02; a.ov='tanam'; a.ovq=t*1.2; S.V.push(a); },
  kambing(S,t,D,h){ const n=2+Math.floor(S.u*2.9); for(let i=0;i<n;i++){ const w=t*0.05*(1+hsh(i,S.x,2))+i*2.2, x=S.x+(i-(n-1)/2)*1.5+0.35*Math.sin(w), z=S.z+0.7+0.7*Math.sin(w*0.7+i), g=Math.max(0,Math.sin(t*0.25+i*2.1)); dsPut('kambing',dsM(x,0.05,z,2.6+i*1.7+0.5*Math.sin(w*0.6),0.16*g+0.02*Math.sin(t*4)*g,0,1.05),['#F4F0E6','#8A6243','#3B332E','#C9B08B'][Math.floor(S.u*20+i)%4]); } },
  gabah(S,t,D,h,wet){ if(D<0.3) return; const a=dsOrg(S,0), q=t*0.16+S.u*5, x=S.x+2.3*Math.sin(q), dir=Math.cos(q)>0?1:-1; a.x=x; a.z=S.z+2.75; a.h=Math.PI-dir*0.25; a.y=0.02; a.v=0; a.ov='garuk'; a.ovq=t*1.6; dsPut('garuk',dsM(a.x+Math.sin(a.h)*0.25,0.05,a.z+Math.cos(a.h)*0.25+0.22*Math.sin(t*1.6),a.h)); S.V.push(a); dsAyam(S,t,3,S.x,S.z-1.6,2.2); },
  ayam(S,t,D,h,wet,day){ if(day&&!wet) dsAyam(S,t,LOWP?3:5,S.x,S.z,S.w*0.42); } };
function dsAyam(S,t,n,x,z,R){ for(let i=0;i<n;i++){ const e=hsh(i,S.x,6), w=t*(0.1+0.06*e)+i*3.1, px=q=>x+R*Math.sin(q+e*9)*(0.5+0.5*Math.sin(q*0.37+i)), pz=q=>z+1.1*Math.cos(q*1.3+i*2), pk=Math.max(0,Math.sin(t*2.1+i*2.3)-0.35)*Math.max(0,Math.sin(t*0.6+i)); dsPut('ayam',dsM(px(w),0.02,pz(w),Math.atan2(px(w+0.05)-px(w),pz(w+0.05)-pz(w)),pk*1.1,0,i===0?1.25:i>3?0.6:1),['#B5432C','#F5F1E8','#7A5230','#2E2A2A','#E9C46A'][i%5]); } }
/* duduk di tepi balai saung / pos ronda (kaki menjuntai ke depan) */
function dsDuduk(S,B,n,t,warga){ const c=Math.cos(B.ry), s=Math.sin(B.ry); for(let i=0;i<n;i++){ const a=dsOrg(S,20+i,{warga}), e=(i-(n-1)/2)*0.82; a.x=B.x+e*c+0.92*s; a.z=B.z-e*s+0.92*c; a.h=B.ry+(n>1?(i-(n-1)/2)*-0.35:0); a.y=B.f-0.355*a.S; a.pose=n>1&&i===Math.floor(t/6)%n?'sitchat':'sit'; a.eat=!warga&&i===1; if(a.eat) a.pose='sitchat'; S.V.push(a); } }
/* dipanggil syncLife: menambah orang desa yang terlihat ke daftar V */
function syncDesa(dt,V,tx,tz){ if(!DS.on) return; DS.t+=dt; const t=DS.t, h=Store.clock.hour, c=Store.weather.condition, wet=c==='rain'||c==='storm'||c==='sandstorm', day=h>5.4&&h<18.3, D=wet?0:dsAda(h,[[5.2,0],[6.2,1],[11.4,1],[12.2,0.62],[13,0.8],[13.8,1],[16.8,1],[17.9,0]]), R=DS_R(), S0=DS.V; S0.length=0; let vis=0;
  for(const S of DESA.sc){ S.vis=false; const d=Math.hypot(S.x-tx,S.z-tz); if(d>R+S.r) { dsDrop(S); continue; } _dS.center.set(S.x,1.5,S.z); _dS.radius=S.r; if(!_frus.intersectsSphere(_dS)){ dsDrop(S); continue; } S.vis=true; vis++; S.V=S0; dsMain[S.k](S,t,D,h,wet,day); }
  /* istirahat siang & berteduh di saung */
  const rest=day?(wet?1:clamp(1.15-D,0,1)):0; if(rest>0.1) for(const B of DESA.saung){ const S=B.S||(B.S={x:B.x,z:B.z}); if(Math.hypot(B.x-tx,B.z-tz)>R){ dsDrop(S); continue; } _dS.center.set(B.x,1,B.z); _dS.radius=2.5; if(!_frus.intersectsSphere(_dS)){ dsDrop(S); continue; } S.V=S0; dsDuduk(S,B,hsh(B.x,B.z,12)<0.5?2:3,t,false); } else for(const B of DESA.saung) if(B.S) dsDrop(B.S);
  const now=new Set(S0); for(const a of DS.L||[]) if(!now.has(a)) lfFreeRig(a); for(const a of S0){ a.ds=1; a.d=Math.hypot(a.x-tx,a.z-tz)*(a.R?0.85:1); V.push(a); } DS.L=S0.slice(); DS.vis=vis; }
function dsDrop(S){ if(S.A) for(const a of S.A) if(a&&a.R) lfFreeRig(a); }
/* setelah figur digambar: caping mengikuti kepala, karung di bahu */
function dsAfter(){ if(!DS.on) return; for(const a of DS.L||[]){ if(!a.R||!a.R.rig.shown) continue; const m=a.R.rig; if(a.topi){ _pm.makeTranslation(0,0.27,-0.01); _pm.premultiply(m.head.matrixWorld); dsPut('caping',_pm); } if(a.krg){ const H=m.g.rotation.y; dsPut('karung',dsM(a.x-Math.cos(H)*-0.2,a.y+1.62,a.z-Math.sin(H)*0.2,H+0.1,0.06)); } } dsEnd(); }
function dsHide(){ if(!DS.on) return; for(const S of DESA.sc) dsDrop(S); for(const B of DESA.saung) if(B.S) dsDrop(B.S); DS.L=[]; for(const k in DS.p) DS.p[k].n=0; dsEnd(); }
/* titik yang dibidik kamera: rombongan yang bergerak bila kegiatannya sedang tampil, selain itu tengah petak */
function dsSubj(S){ const A=(S.A||[]).filter(Boolean); if(!S.vis) return {x:S.x,z:S.z}; if(S.k==='bajak'&&S.b&&S.p) return {x:(S.b.x+S.p.x)/2,z:(S.b.z+S.p.z)/2}; if(S.k==='bebek'&&S.b) return {x:S.b.x,z:S.b.z}; if(S.k==='tanam'&&A.length) return {x:(A[0].x+A[A.length-1].x)/2,z:A[0].z}; return {x:S.x,z:S.z}; }
function desaShots(){ const o=[]; if(!DS.on||CLEAN) return o; const h=Store.clock.hour, wet=['rain','storm','sandstorm'].includes(Store.weather.condition), near=k=>DESA.sc.filter(s=>s.k===k&&Math.hypot(s.x,s.z-38)<430), add=(k,zoom,title,sub)=>{ const L=near(k); if(!L.length) return; const s=L[Math.floor(Math.random()*Math.min(L.length,12))]; o.push({key:'desa-'+k,score:4.2,rec:{kind:'wpos',get pos(){ return dsSubj(s); }},zoom,phi:0.5,title,sub}); };
  if(wet||h<6||h>17.6) return o; add('bajak',2.2,'Kerbau membajak sawah','Persiapan musim tanam berikutnya'); add('tanam',2.2,'Petani menanam padi','Bibit ditanam mundur, baris demi baris'); add('bebek',2.2,'Angon bebek di sawah','Bebek mencari makan di petak berair'); if(h>9) add('layang',1.4,'Main layang-layang di sawah','Petak kering jadi lapangan bermain'); return o; }
const desaTexts=()=>['Kerbau membajak sawah','Persiapan musim tanam berikutnya','Petani menanam padi','Bibit ditanam mundur, baris demi baris','Angon bebek di sawah','Bebek mencari makan di petak berair','Main layang-layang di sawah','Petak kering jadi lapangan bermain'];

/* ---------- v36: bayangan awan berjalan ----------
   Awan menggelapkan cahaya matahari langsung (bukan cahaya langit) pada semua material standar lewat onBeforeCompile,
   jadi tanah, atap, truk, dan rel ikut teduh secara konsisten. Tekstur awan disampel dari posisi dunia (x,z). */
const CLOUD_U={cloudMap:{value:null},cloudOff:{value:new THREE.Vector2()},cloudAmt:{value:0}};
/* v40: tema gelap di scene 3D. Warna netral terang (tanah halaman, apron, dinding putih, trailer) dipetakan ke biru tua sesuai terangnya,
   warna jenuh (atap biru, rompi, palet, lampu) dan marka jalan (userData.noTheme) tidak berubah. uDark dianimasikan, jadi tidak perlu kompilasi ulang */
const THEME_U={uDark:{value:0},want:0};
/* v44: efek permukaan gaya realistis untuk semua bidang datar di permukaan tanah (normal dunia menghadap atas, y < 0,9 m):
   butiran halus + bercak sedang + noda besar dari derau posisi dunia (tanpa UV, jadi jalan, apron, trotoar, dan sawah ikut),
   memudar saat kamera jauh supaya tidak berkedip. uWet (hujan): permukaan menggelap & mengilap, genangan dari derau besar
   memantulkan warna langit. Bukan pantulan sungguhan, tapi murah untuk ponsel */
const GFX_U={uReal:{value:LOOK.real?1:0},uWet:{value:0},uSky:{value:new THREE.Color(0x9fb4d8)},uEnvK:{value:1}};
const GFX_NOISE='float gHash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }\nfloat gNoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(gHash(i),gHash(i+vec2(1.0,0.0)),f.x),mix(gHash(i+vec2(0.0,1.0)),gHash(i+vec2(1.0,1.0)),f.x),f.y); }\nfloat gFbm(vec2 p){ return gNoise(p)*0.5+gNoise(p*2.03+17.1)*0.3+gNoise(p*4.11+3.7)*0.2; }\n';
const GFX_COLOR='\nfloat gUp=0.0, gPud=0.0;\nif(uReal>0.5){ gUp=smoothstep(0.82,0.96,vNW.y)*(1.0-smoothstep(0.35,0.9,vCloudW.y));\n if(gUp>0.001){ vec2 q=vCloudW.xz; float dist=length(vViewPosition), near=1.0-smoothstep(70.0,190.0,dist);\n  float fine=gNoise(q*3.1)*0.6+gNoise(q*9.7)*0.4, mid=gFbm(q*0.35), big=gFbm(q*0.045+5.3);\n  vec3 gc=diffuseColor.rgb; float gmx=max(gc.r,max(gc.g,gc.b)), gmn=min(gc.r,min(gc.g,gc.b)), slab=smoothstep(0.40,0.54,dot(gc,vec3(0.2126,0.7152,0.0722)))*(1.0-smoothstep(0.14,0.28,(gmx-gmn)/max(gmx,1e-3)))*gUp;\n  diffuseColor.rgb*=1.0+gUp*((fine-0.5)*0.11*near+(mid-0.5)*0.15+(big-0.5)*0.12);\n  if(slab*near>0.001){ vec2 sp=q/5.0, sf=abs(fract(sp)-0.5), fw=fwidth(sp); vec2 jl=smoothstep(vec2(0.5)-0.007-fw,vec2(0.5)-0.007+fw*0.4,sf); float jk=max(jl.x,jl.y)*(1.0-smoothstep(0.05,0.3,max(fw.x,fw.y))); diffuseColor.rgb*=1.0+slab*near*((gHash(floor(sp))-0.5)*0.10-jk*0.20); }\n  if(uWet>0.001){ gPud=smoothstep(0.54,0.6,gFbm(q*0.09+11.0))*uWet*gUp; diffuseColor.rgb*=mix(1.0,0.64,uWet*gUp)*mix(1.0,0.72,gPud); } } }\n';
/* v82: jalur ringan untuk HP (LOWP).
   1. Material kasar non-logam tanpa pantulan (tanah, gedung, atap, daun): cahaya Lambert saja, kilau yang nyaris tak terlihat tidak dihitung.
   2. Derau permukaan dari satu tekstur (R = derau halus, G = fbm) sebagai ganti ±32 hash sin per piksel.
   3. Bayangan dua ketukan (perangkat keras sudah menghaluskan 2 × 2 texel per ketukan) sebagai ganti lima.
   4. Pantulan langit di bahan mengilap (truk, mobil) dihitung dari gradien yang sama dengan vehEnv(), bukan dibaca dari tekstur PMREM.
   Laptop & desktop tidak memakai jalur ini. */
const litFlat=m=>LOWP&&!m.envMap&&m.roughness>0.5&&m.metalness<0.3;
const NZ_TEX=()=>memo('nz82',()=>{ const N=512, d=new Uint8Array(N*N*4), h=(i,j,k)=>hsh(i,j,k), vn=(x,y,c,k)=>{ const i=Math.floor(x), j=Math.floor(y); let a=x-i, b=y-j; a=a*a*(3-2*a); b=b*b*(3-2*b); const w=v=>((v%c)+c)%c; return lerp(lerp(h(w(i),w(j),k),h(w(i+1),w(j),k),a),lerp(h(w(i),w(j+1),k),h(w(i+1),w(j+1),k),a),b); };
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const o=(y*N+x)*4, u=x/8, v=y/8; d[o]=vn(x/4,y/4,128,91)*255; d[o+1]=(vn(u,v,64,92)*0.5+vn(u*2,v*2,128,93)*0.3+vn(u*4,v*4,256,94)*0.2)*255; d[o+3]=255; }
  const c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d'), im=x.createImageData(N,N); im.data.set(d); x.putImageData(im,0,0); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; });
const NZ_GLSL='uniform sampler2D uNz;\nfloat gHash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }\nfloat gNoise(vec2 p){ return texture2D(uNz,p/128.0).r; }\nfloat gFbm(vec2 p){ return texture2D(uNz,p/64.0).g; }\n';
const FLAT_GLSL='#include <lights_physical_pars_fragment>\nvoid RE_Direct_L(const in IncidentLight dl,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial mt,inout ReflectedLight rl){ rl.directDiffuse+=saturate(dot(gn,dl.direction))*dl.color*BRDF_Lambert(mt.diffuseColor); }\nvoid RE_ID_L(const in vec3 ir,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial mt,inout ReflectedLight rl){ rl.indirectDiffuse+=ir*BRDF_Lambert(mt.diffuseColor); }\n#undef RE_Direct\n#define RE_Direct RE_Direct_L\n#undef RE_IndirectDiffuse\n#define RE_IndirectDiffuse RE_ID_L\n#undef RE_IndirectSpecular\n';
const SH1_GLSL='#include <shadowmap_pars_fragment>\n#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0\nfloat gSh1(sampler2DShadow m,float t,float k,float b,vec4 c){ c.xyz/=c.w; c.z+=b; return c.x>=0.0&&c.x<=1.0&&c.y>=0.0&&c.y<=1.0&&c.z<=1.0?mix(1.0,(texture(m,c.xyz+vec3(0.55,0.25,0.0)*t)+texture(m,c.xyz-vec3(0.55,0.25,0.0)*t))*0.5,k):1.0; }\n#define getShadow(m,s,k,b,r,c) gSh1(m,1.6/s.x,k,b,c)\n#endif\n';
const ENV_GLSL='#include <envmap_physical_pars_fragment>\n#ifdef USE_ENVMAP\nvec3 gEnvR(vec3 v,vec3 n){ float y=normalize(reflect(-v,n)*mat3(viewMatrix)).y; return mix(mix(vec3(0.28,0.33,0.64),vec3(0.55,0.61,0.86),smoothstep(-0.75,0.0,y)),vec3(0.93,0.95,1.0),smoothstep(-0.08,0.42,y)); }\nvec3 gEnvI(vec3 n){ float y=(n*mat3(viewMatrix)).y; return mix(vec3(0.38,0.44,0.72),vec3(0.94,0.955,1.0),smoothstep(-1.0,1.0,y)); }\n#define getIBLIrradiance(n) (PI*envMapIntensity*gEnvI(n))\n#define getIBLRadiance(v,n,r) (envMapIntensity*gEnvR(v,n))\n#endif\n';
function lowShader(sh,m){ sh.uniforms.uNz={value:NZ_TEX()}; sh.fragmentShader=sh.fragmentShader.replace(GFX_NOISE,NZ_GLSL).replace('#include <shadowmap_pars_fragment>',SH1_GLSL).replace('#include <envmap_physical_pars_fragment>',ENV_GLSL); if(litFlat(m)) sh.fragmentShader=sh.fragmentShader.replace('#include <lights_physical_pars_fragment>',FLAT_GLSL); }
function cloudShader(sh){ sh.uniforms.cloudMap=CLOUD_U.cloudMap; sh.uniforms.cloudOff=CLOUD_U.cloudOff; sh.uniforms.cloudAmt=CLOUD_U.cloudAmt; sh.uniforms.uReal=GFX_U.uReal; sh.uniforms.uWet=GFX_U.uWet; sh.uniforms.uSky=GFX_U.uSky; sh.uniforms.uEnvK=GFX_U.uEnvK;
    sh.uniforms.uDark=THEME_U.uDark; sh.uniforms.uThemeK={value:this&&this.userData&&this.userData.noTheme?0:1};
    sh.vertexShader='varying vec3 vCloudW;\nvarying vec3 vNW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 cwp=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\ncwp=instanceMatrix*cwp;\n#endif\nvCloudW=(modelMatrix*cwp).xyz;\nvNW=normalize((vec4(transformedNormal,0.0)*viewMatrix).xyz);');
    sh.fragmentShader='varying vec3 vCloudW;\nvarying vec3 vNW;\nuniform sampler2D cloudMap;\nuniform vec2 cloudOff;\nuniform float cloudAmt;\nuniform float uDark;\nuniform float uThemeK;\nuniform float uReal;\nuniform float uWet;\nuniform vec3 uSky;\nuniform float uEnvK;\n'+GFX_NOISE+sh.fragmentShader.replace('#include <envmap_common_pars_fragment>','#include <envmap_common_pars_fragment>\n#ifdef USE_ENVMAP\n#define envMapIntensity (envMapIntensity*uEnvK)\n#endif').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,0.22,uWet*gUp); roughnessFactor=mix(roughnessFactor,0.05,gPud);').replace('#include <color_fragment>','#include <color_fragment>'+GFX_COLOR+'\nif(uDark*uThemeK>0.001){ vec3 c0=diffuseColor.rgb; float mx=max(c0.r,max(c0.g,c0.b)), mn=min(c0.r,min(c0.g,c0.b)), lu=dot(c0,vec3(0.2126,0.7152,0.0722)), sa=(mx-mn)/max(mx,1e-3); float w=smoothstep(0.30,0.62,lu)*(1.0-smoothstep(0.12,0.30,sa)); vec3 dk=mix(vec3(0.010,0.015,0.058),vec3(0.046,0.062,0.185),smoothstep(0.62,1.0,lu)); diffuseColor.rgb=mix(c0,dk,w*uDark*uThemeK); }').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nif(gUp*uWet>0.001){ float fr=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),4.0); reflectedLight.indirectSpecular+=uSky*(0.08*uWet*gUp+0.6*gPud)*(0.35+fr); }\nif(cloudAmt>0.001){ float cl=texture2D(cloudMap,vCloudW.xz/520.0+cloudOff).a; float ck=1.0-cloudAmt*cl; reflectedLight.directDiffuse*=ck; reflectedLight.directSpecular*=ck; reflectedLight.indirectDiffuse*=1.0-cloudAmt*cl*0.35; }'); }
/* dipasang di prototipe: semua MeshStandardMaterial (tanah, gedung, truk, kereta) ikut teduh tanpa menyentuh tiap pembuat material */
THREE.MeshStandardMaterial.prototype.onBeforeCompile=LOWP?function(sh){ cloudShader.call(this,sh); lowShader(sh,this); }:cloudShader;
if(LOWP) THREE.MeshStandardMaterial.prototype.customProgramCacheKey=function(){ return this.onBeforeCompile.toString()+(litFlat(this)?'·L':''); };
let CLOUDS=null;
function initClouds(){
  const tex=canvasTex(512,512,(x,w,h)=>{ const r=rng(2611); x.clearRect(0,0,w,h);
    for(let i=0;i<22;i++){ const cx=r()*w, cy=r()*h, rad=70+r()*120;
      for(const ox of [-w,0,w]) for(const oy of [-h,0,h]){ const gr=x.createRadialGradient(cx+ox,cy+oy,0,cx+ox,cy+oy,rad); gr.addColorStop(0,'rgba(0,0,0,.55)'); gr.addColorStop(0.5,'rgba(0,0,0,.28)'); gr.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=gr; x.beginPath(); x.arc(cx+ox,cy+oy,rad,0,7); x.fill(); } } });
  tex.colorSpace=THREE.NoColorSpace; tex.wrapS=tex.wrapT=THREE.RepeatWrapping; CLOUD_U.cloudMap.value=tex; CLOUDS={o:0}; }
function updateClouds(dt,E){ if(!CLOUDS) return; const c=Store.weather.condition, want=(c==='clear'?0.3:c==='cloudy'?0.45:0)*(1-clamp(E.n*1.6,0,1))*(reduceMotion?0.6:1);
  CLOUDS.o+=(want-CLOUDS.o)*Math.min(1,dt*0.8); CLOUD_U.cloudAmt.value=CLOUDS.o; const wind=(Store.weather.windKmh||8)/8; LEAF_U.uT.value+=dt*(0.7+wind*0.3); LEAF_U.uWd.value=reduceMotion?0:Math.min(0.16,0.018+wind*0.016);
  CLOUD_U.cloudOff.value.x+=dt*0.0011*wind; CLOUD_U.cloudOff.value.y+=dt*0.0005*wind; }
/* ---------- v51/v68: Kawasan Industri Citeureup (tampilan) ----------
   Tiga pabrik berderet di selatan tol: PBK-01 pemasok umum (atap gergaji, silo), PBK-02 semen (silo besar, menara
   pemanas, ban berjalan, cerobong tinggi), PBK-03 pangan (tangki baja tahan karat, ruang ketel dengan dua cerobong uap).
   Dock muat menghadap barat, pintu gulung terbuka saat ada truk dimuat. Corong asap mengeluarkan asap (SMOKE). */
function factorySign(text,sub,bg){ return canvasTex(1024,200,(x,w,h)=>{ x.fillStyle=bg||'#0E7C4A'; x.fillRect(0,0,w,h); x.fillStyle='#fff'; x.textAlign='center'; x.textBaseline='middle';
  const tx=T(text).toUpperCase(); let fs=78; x.font=`800 ${fs}px "Plus Jakarta Sans", system-ui, sans-serif`; while(x.measureText(tx).width>w-60&&fs>30){ fs-=4; x.font=`800 ${fs}px "Plus Jakarta Sans", system-ui, sans-serif`; } x.fillText(tx,w/2,78); x.font='600 40px "Plus Jakarta Sans", system-ui, sans-serif'; x.fillText(T(sub),w/2,152); }); }
const hexN=c=>parseInt(String(c).replace('#',''),16);
/* ---------- v80: bangunan pabrik (gaya realistis) ----------
   B = Parts bersama kawasan; CL/RF/GW/MT = dinding baja, atap baja, jendela, logam mengilap. Ukuran gedung, dock, corong (SMOKE), dan andon tidak berubah.
   Bagian barat (pintu dock) hanya diberi lapisan di atas ambang pintu, supaya ruang gelap di balik pintu gulung tetap terlihat saat terbuka. */
function pabrik80(g,F,look,ACC,B,CL,RF,GW,MT){ const {x0,x1,z0,z1,H}=F, cx=(x0+x1)/2, cz=(z0+z1)/2, W=x1-x0, D=z1-z0, WL=look==='semen'?0xC4C2BA:look==='pangan'?0xF1F0EA:0xDDE1E2, GR=0x59636E, YL=0xE0A92E, ST=0x9AA3AD;
  B.box(W,H,D,0.05,WL,cx,H/2,cz); B.box(W+0.24,1.3,D+0.24,0.03,0xA9A69D,cx,0.65,cz);
  const lo=1.3, hh=H-lo, y=lo+hh/2, wl=(w,x,z,ry)=>sheet(CL,w,hh,WL,x,y,z,ry); wl(W,cx,z1+0.03,0); wl(W,cx,z0-0.03,Math.PI); wl(D,x1+0.03,cz,Math.PI/2); { const y0=PH+3.5; sheet(CL,D,H-y0,WL,x0-0.02,(H+y0)/2,cz,-Math.PI/2); }
  /* jalur aksen, jendela pita, pilaster, talang, pipa hujan */
  for(const [w,x,z,ry] of [[W,cx,z1+0.05,0],[W,cx,z0-0.05,Math.PI],[D,x1+0.05,cz,Math.PI/2]]){ const n=Math.floor(w/6.4), st=w/n, sn=Math.sin(ry), cs=Math.cos(ry); for(let i=0;i<n;i++){ const u=(i+0.5)*st-w/2, px=x+cs*u, pz=z-sn*u; GW&&sheet(GW,4.4,1.25,0xFFFFFF,px+sn*0.05,H*0.6,pz+cs*0.05,ry,0,1,1); B.box(4.6,0.1,0.18,0,GR,px+sn*0.05,H*0.6-0.68,pz+cs*0.05,ry); B.box(4.6,0.1,0.26,0,GR,px+sn*0.08,H*0.6+0.68,pz+cs*0.08,ry); }
    for(let i=0;i<=n;i++){ const u=i*st-w/2, px=x+cs*u, pz=z-sn*u; B.box(0.26,H-0.4,0.2,0,look==='pangan'?0xD8D6CE:0xB4B8BB,px,H/2-0.1,pz,ry); if(i&&i<n&&i%2) B.add(gCyl(0.08,H-0.9,8),0xD9DCDE,px+sn*0.2+cs*0.3,H/2-0.2,pz+cs*0.2-sn*0.3); } }
  for(const k of [-1,1]){ B.box(W+0.5,0.9,0.22,0.02,ACC,cx,H-0.1,cz+k*(D/2+0.12)); B.box(0.22,0.9,D+0.5,0.02,ACC,cx+k*(W/2+0.12),H-0.1,cz); B.box(W+0.56,0.1,0.34,0,0xE4E6E8,cx,H+0.38,cz+k*(D/2+0.12)); B.box(0.34,0.1,D+0.56,0,0xE4E6E8,cx+k*(W/2+0.12),H+0.38,cz); }
  B.box(W-0.3,0.1,D-0.3,0,0xA9ADB1,cx,H+0.06,cz);
  /* pintu gulung selatan + kanopi, pintu orang, lampu dinding, kisi udara */
  { const dx=x0+11, z=z1+0.1; B.box(3.6,3.7,0.16,0,GR,dx,1.95,z); B.box(3.1,3.35,0.1,0,0xC9CED2,dx,1.72,z+0.06); for(let k=0;k<(HI?11:5);k++) B.box(3.1,0.035,0.04,0,0x9AA3AD,dx,0.3+k*(HI?0.3:0.62),z+0.12); B.addR(gR(4.6,0.09,1.7,0),ACC,dx,4.05,z+0.8,0,0.1); for(const e of [-2.1,2.1]) pipe80(B,[[dx+e,4.0,z+1.5],[dx+e,4.8,z]],0.03,GR,4); for(const e of [-1.9,1.9]) for(let k=0;k<3;k++) B.box(0.22,0.3,0.22,0,k%2?0x23262D:0xF2C230,dx+e,0.2+k*0.3,z+0.35);
    const px=x0+21.4; B.box(1.3,2.4,0.14,0,GR,px,1.25,z); B.box(1.0,2.1,0.08,0,0x3F6E8C,px,1.12,z+0.05); B.box(1.7,0.08,0.9,0,ACC,px,2.6,z+0.4); for(const u of [x0+5,x0+16.4,x1-4]){ B.box(0.4,0.2,0.34,0.03,GR,u,H-1.2,z1+0.2); B.box(0.3,0.05,0.24,0,0xFFF1C4,u,H-1.32,z1+0.24); }
    for(let i=0;i<3;i++){ const u=z0+4+i*(D-8)/2; B.box(0.1,1.5,2.0,0,GR,x1+0.1,2.6,u); for(let k=0;k<5;k++) B.box(0.14,0.06,1.8,0,0xC9CED2,x1+0.14,2.05+k*0.27,u); } }
  /* kanopi di atas dock barat */
  for(const d of F.docks){ B.addR(gR(1.9,0.09,4.0,0),ACC,x0-0.95,PH+3.62,d.z,0,0); for(const e of [-1.8,1.8]) pipe80(B,[[x0-1.8,PH+3.62,d.z+e],[x0,PH+4.5,d.z+e]],0.03,GR,4); for(const e of [-2.05,2.05]) B.add(gCyl(0.1,1.0,8),0xF2C230,x0-0.6,PH+0.5,d.z+e); }
  const stair=(x,z,y0,y1,w,ry)=>{ const n=Math.max(3,Math.round((y1-y0)/0.28)), L=(y1-y0)*1.0, sn=Math.sin(ry), cs=Math.cos(ry); for(let i=0;i<n;i++) B.box(w,0.05,0.28,0,YL,x+sn*(i+0.5)*L/n,y0+(i+1)*(y1-y0)/n,z+cs*(i+0.5)*L/n,ry); for(const e of [-w/2,w/2]) pipe80(B,[[x+cs*e,y0+1,z-sn*e],[x+cs*e+sn*L,y1+1,z-sn*e+cs*L]],0.03,YL,4); };
  if(look==='umum'){
    /* atap gergaji: kaca tegak menghadap selatan, lembar baja miring ke utara */
    const n=5, d=D/n, h=2.1; for(let i=0;i<n;i++){ const zc=z0+(i+0.5)*d, L=Math.hypot(d-0.1,h-0.1); B.add(sweep([[x0+0.5,H+0.1,zc],[x1-0.5,H+0.1,zc]],[[-d/2+0.06,0],[-d/2+0.06,h],[d/2,0.1],[d/2,0],[-d/2+0.06,0]],{caps:true}),0xCDD1D3,0,0,0); sheet(GW,W-1.6,h-0.55,0xFFFFFF,cx,H+0.1+h/2,zc+d/2-0.03,0,0,Math.round(W/6),1); for(let k=0;k<=12;k++) B.box(0.1,h-0.2,0.1,0,0xE4E6E8,x0+0.8+k*(W-1.6)/12,H+0.1+h/2,zc+d/2-0.02);
      B.box(W-0.8,0.12,0.3,0,0xE4E6E8,cx,H+h+0.14,zc+d/2-0.08); sheet(RF,W-1.0,L,0xD3D7D8,cx,H+0.17+h/2+0.02,zc,Math.PI,-Math.PI/2+Math.atan2(h-0.1,d-0.06)); }
    /* silo baja bergelombang + jembatan atas + tangga bersangkar */
    for(let i=0;i<3;i++){ const sx=x1+3.4, sz=z0+4+i*5.4; B.add(gCyl(2.35,0.5,20),0xA9A69D,sx,0.25,sz); MT.add(gCyl(2.2,10.4,28),0xAEB5BB,sx,5.6,sz); for(let k=0;k<(HI?13:6);k++) MT.add(gCyl(2.245,0.09,28),0x8A939B,sx,1.0+k*(HI?0.76:1.6),sz); B.add(gCyl(2.26,1.1,28),ACC,sx,8.3,sz); MT.add(gCylT(0.5,2.3,1.2,24),0xA2A9B0,sx,11.4,sz); B.add(gCyl(0.3,0.8,10),0x7F868D,sx,12.3,sz); for(let k=0;k<4;k++){ const a=k*Math.PI/2+0.785; B.box(0.2,1.6,0.2,0,0x7F868D,sx+Math.sin(a)*2.1,0.9,sz+Math.cos(a)*2.1); } }
    { const sx=x1+3.4, za=z0+2.4, zb=z0+16.6; B.box(1.0,0.1,zb-za,0,GR,sx-1.7,11.0,(za+zb)/2); for(const e of [-0.48,0.48]) rail80(B,[[sx-1.7+e,11.05,za],[sx-1.7+e,11.05,zb]],0.95,YL,1.7); ladder80(B,sx,zb+0.72,0.3,11.6,0); pipe80(B,[[sx,12.7,z0+4],[sx,12.7,z0+14.8]],0.16,ST); pipe80(B,[[sx,12.7,z0+9.4],[x1-1,12.7,z0+9.4],[x1-1,H+1.4,z0+9.4]],0.16,ST); }
    /* cerobong: badan sama, ditambah sabuk & tangga */
    const chx=x1-3, chz=z1-3; for(let k=0;k<6;k++) B.add(gCyl(0.9-k*0.05,2.8,18),k%2?0xD8494C:0xF1F1EE,chx,H+1.4+k*2.8-2.8,chz); for(const y2 of [H+5.6,H+11.2]){ B.add(gCyl(1.35,0.1,14),GR,chx,y2,chz); const rg=[]; for(let i=0;i<=10;i++){ const t=i/10*6.2832; rg.push([chx+Math.sin(t)*1.3,y2,chz+Math.cos(t)*1.3]); } rail80(B,rg,0.8,YL,0.9); } ladder80(B,chx,chz+0.95,H+1.6,H+13.2,0,GR);
    /* kantor dua lantai di selatan */
    { const ox=x1-6, oz=z1+2.3; B.box(9.4,6.2,4.4,0.04,0xECE8DF,ox,3.1,oz); B.box(9.7,0.35,4.8,0,ACC,ox,6.3,oz); B.box(9.6,0.5,4.6,0,0xA9A69D,ox,0.25,oz); for(const yy of [1.95,4.65]){ sheet(GW,8.6,1.5,0xFFFFFF,ox,yy,oz+2.23,0,0,2,1); sheet(GW,3.4,1.5,0xFFFFFF,ox+4.73,yy,oz,Math.PI/2,0,1,1); for(let k=0;k<=6;k++) B.box(0.09,1.6,0.12,0,0xF4F4F0,ox-4.3+k*8.6/6,yy,oz+2.24); B.box(8.9,0.1,0.5,0,0xD9D4C8,ox,yy-0.82,oz+2.36); } B.box(2.6,0.12,1.4,0,ACC,ox-2.4,2.9,oz+2.8); for(const e of [-1.2,1.2]) B.box(0.1,2.8,0.1,0,GR,ox-2.4+e,1.45,oz+3.4); B.box(1.7,2.3,0.08,0,0x35424E,ox-2.4,1.3,oz+2.27); for(let k=0;k<3;k++) B.box(1.2,0.8,0.9,0.03,0xDADDE0,ox-2.6+k*2.2,6.9,oz-0.6); }
  } else if(look==='semen'){
    const a=0.05; for(const k of [-1,1]) sheet(RF,W-0.5,D/2+0.02,0xBEBDB6,cx,H+0.68,cz+k*D/4,k>0?0:Math.PI,-Math.PI/2+a); B.box(W*0.5,1.1,2.4,0,0xB4B3AB,cx+5,H+1.5,cz); sheet(RF,W*0.5+0.4,1.6,0xA9A89F,cx+5,H+2.17,cz+0.75,0,-Math.PI/2+0.2); sheet(RF,W*0.5+0.4,1.6,0xA9A89F,cx+5,H+2.17,cz-0.75,Math.PI,-Math.PI/2+0.2); for(let k=0;k<(HI?14:7);k++) for(const e of [-1,1]) B.box(0.8,0.7,0.06,0,GR,cx+5-W*0.23+k*(W*0.46/(HI?13:6)),H+1.55,cz+e*1.22);
    for(let k=0;k<3;k++) turbine(B,x0+16+k*5,H+0.6,z1-3,1.2);
    /* silo beton: garis cor, tangga, jembatan atas */
    for(let i=0;i<3;i++){ const sx=x1+4.2, sz=z0+3.6+i*6.6, h=16; B.add(gCyl(2.8,h,30),0xCFCDC5,sx,h/2,sz); for(let k=0;k<(HI?7:3);k++) B.add(gCyl(2.815,0.05,30),0xB4B2A9,sx,1.8+k*(HI?2.0:4.4),sz); B.add(gCyl(2.83,1.3,30),ACC,sx,13.2,sz); B.add(gCyl(2.98,0.3,30),0xB4B2A9,sx,h,sz); B.add(gCone(2.9,1.3,30),0xBDBBB2,sx,h+0.8,sz); const rg=[]; for(let q=0;q<=14;q++){ const t=q/14*6.2832; rg.push([sx+Math.sin(t)*2.85,h+0.15,sz+Math.cos(t)*2.85]); } rail80(B,rg,0.9,YL,1.3); B.box(1.5,2.6,0.1,0,GR,sx-2.82,1.4,sz,Math.PI/2); }
    { const sx=x1+4.2; for(let i=0;i<2;i++) B.box(1.0,0.12,1.8,0,GR,sx,16.2,z0+6.9+i*6.6); ladder80(B,sx,z0+3.6+13.2+2.95,0.3,16.6,0); }
    /* galeri ban berjalan miring + kaki rangka */
    { const ax=x1-4, ay=H+0.6, bx=x1+4.2, by=17.4, L=Math.hypot(bx-ax,by-ay), an=Math.atan2(by-ay,bx-ax), zc=z0+10.2; const G=new Parts(); G.box(L,1.5,1.7,0,0xB9B7AE,0,0,0); G.box(L+0.2,0.1,2.0,0,ACC,0,0.8,0); G.box(L,0.12,1.9,0,GR,0,-0.8,0); for(let k=0;k<6;k++) for(const e of [-0.87,0.87]) G.box(0.8,0.5,0.05,0,0x46586A,-L/2+1.2+k*(L-2.4)/5,0.15,e); const m=G.build(.7); m.position.set((ax+bx)/2,(ay+by)/2,zc); m.rotation.z=an; m.castShadow=true; g.add(m); for(const e of [-0.8,0.8]) pipe80(B,[[ax+2.6,H,zc+e],[ax+2.6,ay+2.0,zc+e]],0.1,GR,6); }
    /* menara pemanas: rangka baja terbuka, siklon bertingkat, saluran, tangga */
    { const tx=x0+6, tz=z0+5, s=3, top=22, lv=[H+0.2,12.4,16.8,21.2]; for(const a1 of [-s,s]) for(const b1 of [-s,s]) B.box(0.36,top,0.36,0,0x7F868D,tx+a1,top/2,tz+b1); for(const y2 of lv){ B.box(6.7,0.16,6.7,0,GR,tx,y2,tz); for(const k of [-s,s]){ B.box(6.4,0.36,0.22,0,0x7F868D,tx,y2-0.25,tz+k); B.box(0.22,0.36,6.4,0,0x7F868D,tx+k,y2-0.25,tz); } rail80(B,[[tx-3.3,y2+0.08,tz-3.3],[tx+3.3,y2+0.08,tz-3.3],[tx+3.3,y2+0.08,tz+3.3],[tx-3.3,y2+0.08,tz+3.3],[tx-3.3,y2+0.08,tz-3.3]],0.95,YL,1.65); }
      for(let i=0;i<3;i++){ const ya=lv[i], yb=lv[i+1]; for(const k of [-s,s]){ pipe80(B,[[tx-s,ya,tz+k],[tx+s,yb,tz+k]],0.07,0x7F868D,5); pipe80(B,[[tx+k,ya,tz+s],[tx+k,yb,tz-s]],0.07,0x7F868D,5); } const e=i%2?1:-1; for(const q of [-1,1]){ const qx=tx+e*0.9*q*1.4, qz=tz+q*1.3; B.add(gCyl(1.05,1.7,18),i%2?0xB08A66:0xA9ADB1,qx,ya+3.1,qz); B.add(gCylT(1.05,0.25,1.6,18),i%2?0xB08A66:0xA9ADB1,qx,ya+1.45,qz); B.add(gCyl(1.1,0.1,18),GR,qx,ya+3.95,qz); } pipe80(B,[[tx+e*1.26,ya+4.0,tz+1.3],[tx+e*1.26,yb+1.4,tz+1.3],[tx-e*1.26,yb+1.4,tz-1.3]],0.4,0xA9ADB1,12); }
      B.box(6.9,0.3,6.9,0,ACC,tx,top+0.1,tz); B.box(4.2,1.4,4.2,0,0xB9B7AE,tx,top+0.0-0.5,tz); for(let i=0;i<3;i++) stair(tx+3.9,tz+(i%2?2.6:-2.6),lv[i],lv[i+1],0.8,i%2?Math.PI:0); }
    /* cerobong beton */
    { const chx=x0+14, chz=z0+3.4, CH=34; B.add(gCylT(1.0,1.5,CH,24),0xCFCDC5,chx,CH/2,chz); for(const [y2,c] of [[CH-1.2,0xD8494C],[CH-3.6,0xF1F1EE],[CH-6.0,0xD8494C],[CH-8.4,0xF1F1EE]]) B.add(gCylT(1.02+(CH-1.2-y2)/68,1.06+(CH-1.2-y2)/68,2.4,24),c,chx,y2,chz); B.add(gCyl(1.15,0.3,20),0x5B6472,chx,CH,chz); for(const y2 of [18,CH-9.8]){ B.add(gCyl(1.95,0.1,18),GR,chx,y2,chz); const rg=[]; for(let i=0;i<=12;i++){ const t=i/12*6.2832; rg.push([chx+Math.sin(t)*1.9,y2,chz+Math.cos(t)*1.9]); } rail80(B,rg,0.85,YL,1); } B.addR(gR(0.5,CH-H-1.4,0.06,0),GR,chx,(CH+H)/2,chz+1.32,0,-0.0147); pipe80(B,[[chx,H+2.2,chz],[x0+9.2,H+2.2,chz]],0.7,0xA9ADB1,14); }
    /* tanur putar (rotary kiln) di halaman selatan */
    { const kz=z1+6.2, xa=x0+7, xb=x1+1.5, L=xb-xa, r=1.05, y0=4.1, y1=3.2, at=u=>[xa+u*L,y0+(y1-y0)*u,kz]; pipe80(B,[at(0),at(1)],r,0x8F8474,26); for(const u of [0.1,0.38,0.66,0.92]){ const p=at(u); B.addR(gCyl(r*1.2,0.6,26),0x5E6066,p[0],p[1],p[2],Math.PI/2,Math.PI/2); B.box(1.5,p[1]-r*1.1,2.4,0.03,0xB9B7AE,p[0],(p[1]-r*1.1)/2,kz); for(const e of [-0.7,0.7]) B.addR(gCyl(0.32,0.7,12),0x3A3F48,p[0],p[1]-r*1.12,kz+e,Math.PI/2,Math.PI/2); } { const p=at(0.52); B.addR(gCyl(r*1.36,0.34,26),0xE0A92E,p[0],p[1],p[2],Math.PI/2,Math.PI/2); B.box(1.4,1.2,1.1,0.03,0x2E6FA8,p[0],0.7,kz-1.3); } { const p=at(0.8); pipe80(B,[at(0.72),at(0.88)],r*1.02,0xA0633F,26); }
      B.box(2.6,4.6,3.2,0.03,0xB9B7AE,xb+1.0,2.3,kz); B.box(2.8,0.2,3.4,0,ACC,xb+1.0,4.7,kz); B.box(2.0,3.4,2.6,0.03,0xB9B7AE,xa-0.8,4.2,kz); for(const e of [-0.9,0.9]) for(const q of [-0.8,0.8]) B.box(0.2,2.6,0.2,0,0x7F868D,xa-0.8+q,1.3,kz+e); }
  } else {
    /* atap pelana baja, talang cahaya, panel surya */
    const L=D/2+0.35, a=0.2, rise=Math.tan(a)*D/2; B.add(sweep([[x0+0.2,H,cz],[x1-0.2,H,cz]],[[-D/2+0.2,0],[-D/2+0.2,0.1],[0,rise-0.05],[D/2-0.2,0.1],[D/2-0.2,0],[-D/2+0.2,0]],{caps:true}),0xE6E4DD,0,0,0); for(const k of [-1,1]) sheet(RF,W+0.5,L/Math.cos(a),0xDADCDA,cx,H+0.12+rise-Math.tan(a)*L/2,cz+k*L/2,k>0?0:Math.PI,-Math.PI/2+a);
    B.box(W+0.6,0.16,0.7,0,ACC,cx,H+rise+0.16,cz); const on=(x,q,w,d,c,h=0.08)=>B.addR(gR(w,h,d,0),c,x,H+0.17+rise-Math.tan(a)*q,cz+q,0,a); for(let i=0;i<4;i++) on(x0+3.4+i*8.3,D*0.25,1.0,D*0.4,0xBFD3DC); { const nx=HI?14:7, pw=(W-6)/nx; for(let j=0;j<3;j++) for(let i=0;i<nx;i++){ const x=x0+3+(i+0.5)*pw; if(Math.abs(((x-x0-3.4)%8.3+8.3)%8.3)<1.1||Math.abs(((x-x0-3.4)%8.3+8.3)%8.3)>7.2) continue; const q=2.0+j*2.5; on(x,q,pw-0.12,2.2,0xB9C1CC,0.12); on(x,q,pw-0.24,2.08,0x1D3566,0.14); } } for(let k=0;k<4;k++) turbine(B,x0+5+k*7.2,H+rise-Math.tan(a)*3+0.1,cz-3,1.1);
    /* tangki baja tahan karat + anjungan + pipa */
    for(let i=0;i<2;i++) for(let j=0;j<3;j++){ const sx=x1+2.6+i*3.4, sz=z0+3.2+j*4.2; MT.add(gCyl(1.35,7.2,26),0xB4BABF,sx,4.7,sz); MT.add(gHemi(1.35,22),0xB4BABF,sx,8.3,sz,0,1,0.5,1); MT.add(gCylT(1.35,0.3,0.7,22),0xA2A9B0,sx,0.85,sz); for(const y2 of [2.2,4.6,7.0]) MT.add(gCyl(1.38,0.07,26),0x8A939B,sx,y2,sz); B.add(gCyl(1.37,0.4,26),ACC,sx,6.2,sz); for(let k=0;k<4;k++){ const t=k*Math.PI/2+0.785; B.box(0.14,1.3,0.14,0,0x7F868D,sx+Math.sin(t)*1.1,0.65,sz+Math.cos(t)*1.1); } B.add(gCyl(0.24,0.3,12),0x7F868D,sx,9.05,sz); pipe80(MT,[[sx,0.6,sz],[x1+4.3,0.6,sz]],0.1,0xA2A9B0); }
    { const wx=x1+4.3, za=z0+1.6, zb=z0+13.2; B.box(0.9,0.1,zb-za,0,GR,wx,8.5,(za+zb)/2); for(const e of [-0.44,0.44]) rail80(B,[[wx+e,8.55,za],[wx+e,8.55,zb]],0.95,YL,1.6); ladder80(B,wx,zb+0.2,0.3,9.4,0); pipe80(MT,[[wx,0.6,za+1.4],[wx,0.6,zb-0.8]],0.14,0xA2A9B0); pipe80(MT,[[wx,0.6,z0+7.4],[wx,3.4,z0+7.4],[x1,3.4,z0+7.4]],0.14,0xA2A9B0); pipe80(B,[[x1+0.5,5.4,z0+1],[x1+0.5,5.4,z0+16]],0.12,0x3F8FA8); pipe80(B,[[x1+0.8,5.4,z0+1],[x1+0.8,5.4,z0+16]],0.12,0xE0A92E); }
    /* ruang ketel, dua cerobong, menara pendingin */
    const bx=x1+4.8, bz=z0+18; B.box(6.4,5.2,6,0.04,0xECE8DF,bx,2.6,bz); sheet(CL,6.4,3.8,0xECE8DF,bx,3.2,bz+3.02,0); sheet(CL,6,3.8,0xECE8DF,bx+3.22,3.2,bz,Math.PI/2); B.box(6.6,1.2,6.2,0,0xA9A69D,bx,0.6,bz); B.box(6.8,0.3,6.4,0,ACC,bx,5.35,bz); B.box(6.2,0.06,5.8,0,0xB9BCBE,bx,5.53,bz); B.box(2.4,3.0,0.1,0,0x7E8C99,bx-1,1.6,bz+3.1); for(let k=0;k<5;k++) B.box(1.6,0.08,0.12,0,GR,bx+1.9,3.0+k*0.26,bz+3.08);
    for(const [k,h] of [[-1.6,15],[1.6,12]]){ MT.add(gCyl(0.55,h,20),0xC9CED2,bx+k,h/2,bz); for(let q=0;q<4;q++) MT.add(gCyl(0.6,0.1,20),0x8A939B,bx+k,6.4+q*(h-7)/3.4,bz); B.add(gCyl(0.62,0.7,18),ACC,bx+k,h-0.4,bz); B.add(gCyl(0.85,0.12,16),GR,bx+k,5.62,bz); } pipe80(B,[[bx-3.2,4.6,bz-1],[x1,4.6,bz-1]],0.2,0xE4E6E8);
    for(let k=0;k<2;k++){ const qx=x1-7+k*3.6, qz=z1+3.0; B.box(3.0,3.4,3.0,0.04,0xB9CBD2,qx,2.1,qz); for(let q=0;q<5;q++) for(const e of [-1,1]){ B.box(2.6,0.06,0.1,0,0x7F98A2,qx,0.9+q*0.36,qz+e*1.52); } MT.add(gCylT(1.25,1.1,0.8,22),0xC9CED2,qx,4.2,qz); B.add(gCyl(1.05,0.05,20),0x2B2F3A,qx,4.5,qz); for(let q=0;q<4;q++) B.box(2.0,0.05,0.22,0,0x9AA3AD,qx,4.55,qz,q*Math.PI/4); }
    for(let k=0;k<3;k++){ B.box(1.6,1.0,1.4,0.04,0xDADDE0,x0+16+k*2.6,H+rise-Math.tan(a)*7.4+0.6,z0+3.6); B.add(gCyl(0.46,0.06,16),0x3A3F4E,x0+16+k*2.6,H+rise-Math.tan(a)*7.4+1.13,z0+3.6); }
  }
  /* halaman selatan: jalur pejalan kaki hijau, hidran, lampu sorot, tanaman di sepanjang pagar */
  B.box(W-2,0.012,1.1,0,0x3F8F63,cx,0.062,z1+1.2); for(let k=0;k<3;k++){ const hx=x0+2+k*(W-4)/2, hz=z1+7.4; B.add(gCyl(0.13,0.7,10),0xD7262E,hx,0.4,hz); B.add(gSph(0.15,10),0xD7262E,hx,0.78,hz); B.addR(gCyl(0.06,0.42,8),0xF2C230,hx,0.55,hz,0,Math.PI/2); } }
function buildFactoryView(){ const CL=new Parts(), RF=new Parts(), GW=new Parts(), MT=new Parts(); View.factories=[]; const g=new THREE.Group(); scene.add(g);
  const B=new Parts(), LN=new Parts(), FN=new Parts(), zl=LINK.z, zr=zl+3.4;
  const fence=(ax,az,bx,bz)=>{ const L=Math.hypot(bx-ax,bz-az), n=Math.ceil(L/3); for(let i=0;i<=n;i++){ const u=i/n; FN.add(gCyl(0.05,1.8,6),0x8A93A8,ax+(bx-ax)*u,0.9,az+(bz-az)*u); }
    FN.box(Math.abs(bx-ax)+0.1,1.5,Math.abs(bz-az)+0.1,0,0xB9C1D2,(ax+bx)/2,0.85,(az+bz)/2); };
  const lamp=(x,z)=>{ B.add(gCyl(0.07,6,6),0x9AA3BA,x,3,z); B.box(0.5,0.12,0.25,0.03,0x5A6178,x,6,z); View.lampPts.push([x,5.8,z]); };
  /* v70: panah lajur di lantai; ry 0 = menunjuk −z (utara), π = +z (selatan) */
  const arrow=(x,z,ry)=>{ const k=ry?1:-1, tz=z+k*1.35; LN.box(0.26,0.01,2.2,0,0xFFFFFF,x,0.056,z-k*0.2);
    for(const s of [-1,1]){ const bx=x+s*0.62, bz=z+k*0.6, vx=x-bx, vz=tz-bz; LN.box(0.24,0.01,Math.hypot(vx,vz)+0.12,0,0xFFFFFF,(x+bx)/2,0.056,(tz+bz)/2,Math.atan2(vx,vz)); } };
  const doorMatF=new THREE.MeshStandardMaterial({color:C(0xDDE2EC),roughness:.55,metalness:.15});
  /* pagar pemisah kawasan dengan tol (utara Jl. Kawasan Industri) + garis henti di gerbang barat */
  fence(KAWASAN.x0,zl-3.9,KAWASAN.x1,zl-3.9); LN.box(0.4,0.01,3.0,0,0xFFFFFF,KAWASAN.x0+0.4,0.056,KAW_IN);   /* v70: garis henti pos jaga di lajur masuk */
  { const px=FACTORY_CONFIG.exitX-8.6, pz=zl+5.6; B.box(2.2,2.6,2.2,0.15,0xF4F6FB,px,1.3,pz); B.box(2.5,0.2,2.5,0.06,0x0E7C4A,px,2.7,pz); B.box(2.24,1.0,1.2,0.05,0x9DB4EE,px,1.75,pz-0.5); }   /* pos jaga kawasan */
  for(const F of Store.all('factories')){ const Cf=F.cfg||FACTORY_CONFIG, look=Cf.look||'umum', ACC=hexN(Cf.acc||'#0E7C4A');
    const V={F,docks:[]}; View.factories.push(V);
    const {x0,x1,z0,z1,H}=F, cx=(x0+x1)/2, cz=(z0+z1)/2, W=x1-x0, D=z1-z0, ex=F.exitX, dx=F.docks[0].x, PX0=dx+3.2, AZ1=z1+8, AX1=x1+(look==='umum'?7:9);
    /* halaman beton di selatan Jl. Kawasan Industri; v70: dua lajur dipisah garis kuning di x = exitX (timur = masuk ke selatan, barat = keluar ke utara) */
    B.box(AX1-(ex-6),0.05,AZ1-zr,0,0xCBD1DC,(AX1+ex-6)/2,0.025,(AZ1+zr)/2);
    for(let z=zr+3;z<AZ1-2;z+=4) LN.box(0.12,0.01,2.0,0,0xF0B43C,ex,0.056,z);
    LN.box(3.0,0.01,0.4,0,0xFFFFFF,ex-KAW_LN,0.056,zr+1.0);   /* garis henti lajur keluar sebelum masuk jalan kawasan */
    for(const [ax,az,ry] of [[ex+KAW_LN,zr+5,Math.PI],[ex-KAW_LN,zr+9,0]]) arrow(ax,az,ry);   /* panah arah lajur */
    for(const d of F.docks){ for(const k of [-1,1]) LN.box(7.4,0.01,0.12,0,0xF0B43C,PX0-3.7,0.056,d.z+k*1.85); LN.box(0.12,0.01,3.7,0,0xF0B43C,PX0-7.4,0.056,d.z); }
    /* gedung */
    if(LOOK.real) pabrik80(g,F,look,ACC,B,CL,RF,GW,MT); else {
    const wall=look==='semen'?0xC9CBC9:look==='pangan'?0xF3F4F6:0xE7EBF2;
    B.box(W,H,D,0.12,wall,cx,H/2,cz); B.box(W+0.3,0.8,D+0.3,0.1,ACC,cx,H-0.4,cz);
    if(look==='umum'){ for(let i=0;i<5;i++){ const rz=z0+D*(i+0.5)/5; B.box(W*0.9,1.3,D/5-0.25,0.1,0xAEB7CB,cx,H+0.65,rz); B.box(W*0.9+0.1,0.12,D/5-0.7,0.03,0xD3D9E6,cx,H+1.36,rz); } }
    else if(look==='semen'){ B.box(W*0.94,0.4,D*0.94,0.05,0xA9ADB3,cx,H+0.2,cz); for(let k=0;k<4;k++) B.box(2.2,1.0,1.6,0.08,0x8E949C,x0+5+k*6.5,H+0.9,z0+4); }
    else { for(const k of [-1,1]) B.addR(gR(W*0.96,0.18,D*0.56,0.03),0xE3E6EA,cx,H+1.1,cz+k*D*0.24,0,k*0.2); B.box(W*0.96,0.3,0.5,0.05,ACC,cx,H+2.2,cz); }
    for(let k=0;k<7;k++) B.box(0.14,H*0.8,0.1,0.03,look==='semen'?0xB4B7BB:0xD1D7E4,x0+3+k*(W-6)/6,H*0.44,z1+0.06);
    for(let k=0;k<5;k++) B.box(3.0,1.0,0.1,0.04,0x9DB4EE,x0+4+k*(W-8)/4,H*0.62,z1+0.07);
    }
    /* platform dock & pintu gulung di sisi barat */
    B.box(x0-PX0,PH,D,0.05,0xC9D1EA,(x0+PX0)/2,PH/2,cz); B.box(0.3,0.08,D,0.02,0xF0B43C,PX0+0.15,PH+0.04,cz);
    for(const d of F.docks){ const DW=2.6, DH=2.9;
      for(const k of [-1,1]) B.box(0.3,DH+0.3,0.34,0.05,0x2B2F3A,x0-0.15,PH+(DH+0.3)/2,d.z+k*(DW/2+0.17));
      B.box(0.3,0.34,DW+0.68,0.05,0x2B2F3A,x0-0.15,PH+DH+0.15,d.z); B.box(0.05,DH,DW,0,0x1C2030,x0+0.02,PH+DH/2,d.z);
      for(const k of [-1,1]) B.box(0.18,0.4,0.28,0.07,0x2B2F3A,PX0-0.05,PH-0.28,d.z+k*1.0);
      const door=new THREE.Mesh(gR(0.06,DH,DW-0.02,0),doorMatF); door.position.set(x0-0.05,PH+DH/2,d.z); door.castShadow=true; g.add(door);
      const lp=RB(g,0.06,0.18,0.18,0.04,LAMP[0],x0-0.08,PH+2.5,d.z+DW/2+0.55,{cast:false});
      const tag=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.5),new THREE.MeshBasicMaterial({map:canvasTex(180,100,(x,w,h)=>{ x.fillStyle=Cf.acc||'#0E7C4A'; x.fillRect(0,0,w,h); x.fillStyle='#fff'; x.font='800 64px "Plus Jakarta Sans", system-ui, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(d.code,w/2,h/2+3); })}));
      tag.position.set(LOOK.real?x0-1.97:x0-0.04,PH+DH+(LOOK.real?1.02:0.75),d.z); tag.rotation.y=-Math.PI/2; g.add(tag);
      V.docks.push({d,door,lamp:lp,open:0,DH}); }
    /* papan nama di fasad selatan & barat */
    const sw=Math.min(16,W*0.6);
    const so=LOOK.real?0.42:0; for(const [px,pz,ry,w] of [[cx,z1+0.32+so,0,sw],[x0-0.32-so,z0+5.4,-Math.PI/2,9]]){
      const sign=new THREE.Mesh(new THREE.PlaneGeometry(w,w*0.195),new THREE.MeshBasicMaterial({map:factorySign(F.name,F.type+' · '+F.id,Cf.acc)}));
      sign.position.set(px,H+0.25,pz); sign.rotation.y=ry; g.add(sign); }
    B.box(sw+0.4,sw*0.195+0.3,0.2,0.05,0x2B2F3A,cx,H+0.25,z1+0.18+so); B.box(0.2,2.1,9.3,0.05,0x2B2F3A,x0-0.18-so,H+0.25,z0+5.4);
    /* perlengkapan khas tiap pabrik + corong asap (SMOKE: x, y puncak, z, warna, jari-jari mulut) */
    if(LOOK.real){ if(look==='umum') SMOKE.src.push({fid:F.id,x:x1-3,y:H+14.6,z:z1-3,col:[0.88,0.88,0.88],r:0.65,n:18,rise:13,drift:16,rate:0.07});
      else if(look==='semen') SMOKE.src.push({fid:F.id,x:x0+14,y:34.4,z:z0+3.4,col:[0.80,0.77,0.72],r:0.95,n:26,rise:18,drift:28,rate:0.05},{fid:F.id,x:x0+6,y:22.6,z:z0+5,col:[0.92,0.91,0.88],r:0.8,n:12,rise:7,drift:10,rate:0.09});
      else for(const [k,h] of [[-1.6,15],[1.6,12]]) SMOKE.src.push({fid:F.id,x:x1+4.8+k,y:h+0.2,z:z0+18,col:[1,1,1],r:0.55,n:18,rise:9,drift:12,rate:0.1}); } else
    if(look==='umum'){
      for(let i=0;i<3;i++){ const sx=x1+3.4, sz=z0+4+i*5.4; B.add(gCyl(2.2,11,18),0xD8DDE7,sx,5.5,sz); B.add(gCyl(2.3,0.5,18),0xAEB7CB,sx,11.2,sz); B.add(gCyl(0.25,1.2,8),0x9AA3BA,sx,12,sz);
        for(const k of [-1,1]) B.box(0.14,5.6,0.14,0.02,0x8A93A8,sx-1.6,2.8,sz+k*1.6); B.box(3.4,0.2,0.6,0.03,0x9AA3BA,sx-3.0,11.0,sz); }
      const chx=x1-3, chz=z1-3; for(let k=0;k<6;k++) B.add(gCyl(0.9-k*0.05,2.8,14),k%2?0xE5484D:0xF4F6FB,chx,H+1.4+k*2.8-2.8,chz);
      SMOKE.src.push({fid:F.id,x:chx,y:H+14.6,z:chz,col:[0.88,0.88,0.88],r:0.65,n:18,rise:13,drift:16,rate:0.07});
    } else if(look==='semen'){
      /* silo semen besar berjajar di timur + ban berjalan miring ke atap, menara pemanas, cerobong tinggi */
      for(let i=0;i<3;i++){ const sx=x1+4.2, sz=z0+3.6+i*6.6, h=16; B.add(gCyl(2.8,h,20),0xD5D6D3,sx,h/2,sz); B.add(gCone(2.9,1.6,20),0xB9BBB8,sx,h+0.8,sz); B.add(gCyl(2.95,0.35,20),0x9EA2A6,sx,h*0.55,sz);
        B.add(gCylT(0.5,1.4,2.2,12),0x9EA2A6,sx,1.6,sz); }
      { const ax=x1-4, ay=H+0.6, bx=x1+4.2, by=17.4, L=Math.hypot(bx-ax,by-ay), a=Math.atan2(by-ay,bx-ax);
        const G=new THREE.Mesh(gR(L,0.9,1.4,0.05),M(0x8E949C)); G.position.set((ax+bx)/2,(ay+by)/2,z0+10.2); G.rotation.z=a; G.castShadow=true; g.add(G); }
      const tx=x0+6, tz=z0+5; B.box(6,22,6,0.1,0xB0B4B8,tx,11,tz); for(let k=0;k<4;k++){ B.add(gCylT(1.6,0.7,2.4,14),0x9EA2A6,tx+1.2,5+k*4.4,tz-1.2); B.box(6.6,0.25,6.6,0.03,0x6B7280,tx,3.2+k*4.4,tz); }
      B.box(6.4,0.5,6.4,0.05,ACC,tx,22.25,tz);
      const chx=x0+14, chz=z0+3.4, CH=34; B.add(gCylT(1.0,1.5,CH,16),0xC9CBC9,chx,CH/2,chz); for(const [y,c] of [[CH-1.2,0xE5484D],[CH-3.6,0xF4F6FB],[CH-6.0,0xE5484D]]) B.add(gCyl(1.08,2.4,16),c,chx,y,chz);
      B.add(gCyl(1.15,0.3,16),0x5B6472,chx,CH,chz);
      SMOKE.src.push({fid:F.id,x:chx,y:CH+0.4,z:chz,col:[0.80,0.77,0.72],r:0.95,n:26,rise:18,drift:28,rate:0.05});
      SMOKE.src.push({fid:F.id,x:tx,y:22.6,z:tz,col:[0.92,0.91,0.88],r:0.8,n:12,rise:7,drift:10,rate:0.09});
    } else {
      /* tangki baja tahan karat, ruang ketel dengan dua cerobong uap putih, unit pendingin ruang beku */
      for(let i=0;i<2;i++) for(let j=0;j<3;j++){ const sx=x1+2.6+i*3.4, sz=z0+3.2+j*4.2; B.add(gCyl(1.35,7.5,18),0xDDE3EA,sx,4.6,sz); B.add(gHemi(1.35,16),0xDDE3EA,sx,8.35,sz);
        for(const k of [-1,1]) B.box(0.12,0.9,0.12,0.02,0x8A93A8,sx+k*0.9,0.45,sz); B.add(gCyl(1.4,0.12,18),0xAEB7CB,sx,6.2,sz); }
      const bx=x1+4.8, bz=z0+18; B.box(6.4,5.2,6,0.1,0xE7EBF2,bx,2.6,bz); B.box(6.7,0.3,6.3,0.05,ACC,bx,5.35,bz);
      for(const [k,h] of [[-1.6,15],[1.6,12]]){ B.add(gCyl(0.55,h,14),0xF4F6FB,bx+k,h/2,bz); B.add(gCyl(0.62,0.6,14),0x9AA3BA,bx+k,h-0.3,bz);
        SMOKE.src.push({fid:F.id,x:bx+k,y:h+0.2,z:bz,col:[1,1,1],r:0.55,n:18,rise:9,drift:12,rate:0.1}); }
      for(let k=0;k<3;k++){ B.box(1.6,1.2,1.0,0.08,0xC9CED8,x0+16+k*2.2,H+0.9,z0+3); B.add(gCyl(0.42,0.08,14),0x3A3F4E,x0+16+k*2.2,H+1.54,z0+3); }
    }
    /* tumpukan produk siap kirim */
    const pr=rng(strHash(F.id+'#pal')), pk=look==='semen'?'sack':look==='pangan'?'white':'box';
    for(let i=0;i<5;i++) for(let j=0;j<2;j++) for(let l=0;l<(pr()<0.6?2:1);l++) makePallet_static(pk==='box'&&pr()<0.3?'white':pk,pr,2,x0+3+i*1.3,GY+l*1.18,z1+2.4+j*1.3,0.9,g);
    for(let i=0;i<4;i++) makePallet_static('crate',pr,1,x0+14+i*1.4,GY,z1+2.4,0.9,g);
    fence(AX1,zr,AX1,AZ1); fence(ex-6,AZ1,AX1,AZ1); fence(ex-6,zr+0.2,ex-6,AZ1);
    for(const [x,z] of [[ex-3.6,z0+2],[ex-3.6,z1-2],[ex+4.5,AZ1-2]]) lamp(x,z);
    /* v69: lampu andon status lini di pojok barat-selatan + forklift muat (posisi dari sim F.pr.forks) */
    B.add(gCyl(0.06,2.2,8),0x8A93A8,x0-0.5,H+1.1,z1-1.2); V.andon=new THREE.Mesh(gSph(0.28,14),new THREE.MeshBasicMaterial({color:0x22C55E})); V.andon.position.set(x0-0.5,H+2.35,z1-1.2); g.add(V.andon);
    if(!F.pr) facInit(F); V.forks=F.pr.forks.map(f=>{ const m=makeForklift('general'); g.add(m.g); m.g.visible=false;
      const pal=makePallet(look==='semen'?'sack':look==='pangan'?'white':'box',rng(strHash(f.id)),2,true); pal.position.set(0,0,1.18); pal.scale.setScalar(0.74); m.car.add(pal); pal.visible=false;
      return {f,m,pal}; });
    const pkb=pickBox(W,H+1.6,D); pkb.position.set(cx,H/2,cz); g.add(pkb); tagRef(pkb,'factories',F.id);
    for(const v of V.docks){ const p=pickBox(1.2,3.6,3.2); p.position.set(x0-0.6,PH+1.6,v.d.z); g.add(p); tagRef(p,'factories',F.id); } }
  /* pohon peneduh di selatan kawasan, satu jenis per pabrik */
  { let i=0; for(let x=KAWASAN.x0+6;x<KAWASAN.x1-2;x+=11){ const z=-96+(i%2)*1.6; if(LOOK.real) realTree(B,x,z,0.9,['mg','tb','kt'][Math.floor(i/6)%3]); else { B.add(gCyl(0.11,1.0,6),0xB58B63,x,0.55,z); B.add(gSph(1,10),0x5FB880,x,1.9,z,0,0.95,1.2,0.95); } i++; } }
  G80(g,CL,.6,CLAD_TEX()); G80(g,RF,.5,SEAM_TEX()); G80(g,GW,.2,GRID_TEX().map,{cast:false,mat:m=>{ glow80(m,GRID_TEX().glow,0.95); HI&&gloss(m.material,.18,.8); }}); G80(g,MT,.3,null,{mat:m=>{ m.material=m.material.clone(); HI&&gloss(m.material,.32,.6); m.material.metalness=0.35; }});
  const fm=FN.build(.8); fm.material=fm.material.clone(); /* v75: vcMat dipakai bersama; dulu semua pohon ikut tembus pandang */ fm.material.transparent=true; fm.material.opacity=0.55; g.add(fm);
  const bm=B.build(.7); bm.castShadow=true; bm.receiveShadow=true; g.add(bm); const lm=LN.build(.6); noTheme(lm); g.add(lm);
  /* v69: Pos Timbang Kawasan di Jl. Penghubung Pabrik (x ±622): pelat timbang rata jalan, pos operator, layar berat, palang */
  { const wx=WB.x, wz=WB.z, Q=new Parts(); Q.box(15,0.05,3.4,0.02,0x5B6170,wx,0.045,wz); for(const k of [-1,1]) Q.box(15,0.06,0.18,0,0xF0B43C,wx,0.05,wz+k*1.75);
    for(let i=0;i<8;i++) Q.box(0.16,0.061,3.3,0,0x2B2F3A,wx-7+i*2,0.05,wz);
    const bx=wx, bz=wz+5.4; Q.box(2.6,2.6,2.4,0.12,0xF4F6FB,bx,1.3,bz); Q.box(2.9,0.22,2.7,0.06,0x0E7C4A,bx,2.72,bz); Q.box(2.2,1.0,0.06,0.04,0x9DB4EE,bx,1.7,bz-1.22);
    Q.add(gCyl(0.08,3.2,8),0x8A93A8,wx+8.6,1.6,wz+2.7); Q.add(gCyl(0.08,3.2,8),0x8A93A8,wx+10.2,1.6,wz+2.7);   /* v70: layar di sisi selatan (lajur utara dipakai truk masuk) */
    Q.box(0.5,1.1,0.5,0.05,0xE5E7EB,wx-8.4,0.55,wz+2.6); g.add(Q.build(.7));
    const draw=(x,w,h)=>{ x.fillStyle='#0B1220'; x.fillRect(0,0,w,h); x.fillStyle='#22C55E'; let fs=88; x.font=`800 ${fs}px ui-monospace, monospace`; const tx=T(WBV.txt); while(x.measureText(tx).width>w-30&&fs>40){ fs-=6; x.font=`800 ${fs}px ui-monospace, monospace`; } x.textAlign='center'; x.textBaseline='middle'; x.fillText(tx,w/2,h/2+4); };
    const scr=canvasTex(512,160,draw); WBV.tex=scr; WBV.redraw=()=>{ const x=scr.image.getContext('2d'); x.clearRect(0,0,512,160); draw(x,512,160); scr.needsUpdate=true; }; const sm=new THREE.Mesh(new THREE.PlaneGeometry(2.4,0.75),new THREE.MeshBasicMaterial({map:scr})); sm.position.set(wx+9.4,3.0,wz+2.76); g.add(sm); kBack(sm,2.4,0.75);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.4,0.6),new THREE.MeshBasicMaterial({map:factorySign('Pos Timbang','Jembatan timbang kawasan','#0E7C4A')})); sg.position.set(bx,3.1,bz-1.36); g.add(sg);
    const arm=new THREE.Group(); arm.position.set(wx-8.4,1.0,wz+2.6); const AP=new Parts(); for(let i=0;i<5;i++) AP.box(0.08,0.1,0.85,0.02,i%2?0xE5484D:0xF4F6FB,0,0,-0.45-i*0.85);   /* v70: palang hanya menutup lajur keluar */ arm.add(AP.build(.6)); g.add(arm); WBV.arm=arm; WBV.a=0;
    lamp(wx+3,wz+4.2); lamp(wx-9,wz+4.2); }
  smokeInit(); }
/* v69: tampilan proses pabrik (forklift muat, checker dock, pos timbang); semua dibaca dari F.pr & truk */
const WBV={txt:'SIAP',tex:null,arm:null,a:0}, TARE={tronton:9800,cdd:4300,cde:2700,reefer:10600,cddr:4900,bak:3600};
const ANDON={run:0x22C55E,shift:0xF59E0B,stop:0xE5484D,full:0x3B82F6};
function wbWeight(t){ return (TARE[tClass(t).key]||5000)+t.cargo.reduce((a,id)=>{ const p=id&&Store.get('pallets',id); return a+(p?p.kg+25:0); },0); }
function initFactoryCrew(){ if(!View.factories) return; for(const V of View.factories){ const F=V.F, look={vest:0xF59E0B,hat:0xF4F6FB,clip:true,civ:false,skin:[0xF0C29C,0xD9A57B,0xB9825A][strHash(F.id)%3],pants:0x24305E,seed:strHash(F.id+'c')%997/97};
    const rig=makePerson(look); scene.add(rig.g); updatePerson(rig,false); const d=F.docks[0], px=d.x+3.2+0.75;
    V.chk={rig,look,phase:look.seed,ww:0,poseT:0,lx:px,lz:d.z+2.5,lh:0,x:px,z:d.z+2.5,h:-Math.PI/2,v:0,pose:'clipboard',route:[],at:d}; }
  const look={vest:0x0E7C4A,hat:0x1F2A44,clip:true,civ:false,skin:0xD9A57B,pants:0x2E3550,seed:3.1}, rig=makePerson(look); scene.add(rig.g);
  WBV.op={rig,look,phase:3.1,ww:0,poseT:0,lx:WB.x,lz:WB.z+4.6,lh:0}; }
function syncFactory(dt){ if(!View.factories) return;
  for(const V of View.factories) for(const v of V.docks){ const t=v.d.truckId&&Store.get('trucks',v.d.truckId), want=t&&t.state==='factory'&&(t.fp==='arrive'||t.fp==='load')?1:0;   /* v70: pintu dock dibuka setelah truk merapat, ditutup saat segel */
    v.open=clamp(v.open+(want?1:-1)*dt*0.7,0,1); const s=1-v.open*0.86; v.door.scale.y=s; v.door.position.y=PH+v.DH*(1-s/2);
    const busy=!!t; if(v.busy!==busy){ v.busy=busy; v.lamp.material=LAMP[busy?1:0]; } }
  for(const V of View.factories){ const F=V.F, P=F.pr; if(!P) continue;
    if(V.andon){ const c=ANDON[P.state]||ANDON.run; if(V.andonC!==c){ V.andonC=c; V.andon.material.color.setHex(c); } }
    for(const o of V.forks||[]){ const f=o.f, show=f.ph!=='in'&&f.x<F.x0+0.6, pv=show&&f.carry; o.m.g.visible=show;
      if(!show){ if(o.pal.visible){ o.pal.visible=false; o.pal.userData.pallet.dirty=true; updatePallet(o.pal,false); } continue; }
      o.m.g.position.set(f.x,PH,f.z); o.m.g.rotation.y=f.h; o.m.car.position.y=f.lift; const nt=ENV.cur&&ENV.cur.n>0.5; if(o.m.day&&o.m.night){ o.m.day.visible=!nt; o.m.night.visible=nt; }
      if(o.pal.visible!==pv){ o.pal.visible=pv; o.pal.userData.pallet.dirty=true; } if(pv) o.pal.userData.pallet.dirty=true; updatePallet(o.pal,false); }
    /* checker: berdiri di platform di antara dua dock (di luar lajur forklift), mencatat saat muat, menyegel pintu saat truk selesai */
    const K=V.chk; if(K){ let tgt=null, pose='clipboard', h=-Math.PI/2;
      const act=F.docks.map(d=>({d,t:d.truckId&&Store.get('trucks',d.truckId)})).filter(o=>o.t&&o.t.state==='factory'&&o.t.presence>0.9);
      const seal=act.find(o=>o.t.fp==='seal'), load=act.find(o=>o.t.fp==='load');
      if(seal){ tgt={x:seal.d.x+3.2+0.35,z:seal.d.z+1.55}; pose='point'; h=-Math.PI/2; }
      else if(load){ tgt={x:load.d.x+3.2+0.75,z:load.d.z+2.5}; }
      else tgt={x:F.docks[0].x+3.2+0.75,z:F.docks[0].z+2.5}, pose='look';
      const lane=z=>(V.forks||[]).some(o=>o.f.ph!=='in'&&o.f.ph!=='fetch'&&Math.abs(o.f.z-z)<1.6);
      const dz=tgt.z-K.z, dx=tgt.x-K.x, dd=Math.hypot(dx,dz), sp=1.3*dt, nz=K.z+Math.sign(dz)*Math.min(Math.abs(dz),0.6);
      if(dd>0.05&&!(Math.abs(dz)>0.3&&lane(nz))){ const st=Math.min(dd,sp); K.x+=dx/dd*st; K.z+=dz/dd*st; K.h=Math.atan2(dx,dz); K.v=1.3; K.pose=null; }
      else { K.v=0; K.h=h; K.pose=pose; }
      animPerson({pos:{x:K.x,z:K.z},y:PH,heading:K.h,v:K.v,pose:K.pose,look:K.look},K,dt); updatePerson(K.rig,true); } }
  /* pos timbang: layar berat, palang, operator */
  { let on=null, done=null; for(const t of Store.all('trucks')){ if(!t.fromFac||t.state!=='approach') continue; const wx=t.pos.x+t.site.ox; if(Math.abs(wx-WB.x)<9){ if(t.wbDone) done=t; else on=t; } }
    const txt=on&&on.v<0.1?(on.wbT>1.2?fmt(wbWeight(on))+' kg':'MENIMBANG'):'SIAP';
    if(txt!==WBV.txt&&WBV.redraw){ WBV.txt=txt; WBV.redraw(); }
    const want=done&&!on?1:0; WBV.a+=(want-WBV.a)*Math.min(1,dt*3); if(WBV.arm) WBV.arm.rotation.x=WBV.a*1.35;
    if(WBV.op){ animPerson({pos:{x:WB.x+1.9,z:WB.z+3.75},y:0.05,heading:Math.PI,v:0,pose:on?'clipboard':'look',look:WBV.op.look},WBV.op,dt); updatePerson(WBV.op.rig,true); } }
  smokeSync(dt); }
/* ---------- v68: asap corong pabrik (hanya tampilan) ----------
   Tiap corong memancarkan gumpalan yang naik, membesar, dan hanyut searah angin. Opasitas per gumpalan tidak bisa
   diatur pada satu InstancedMesh, jadi gumpalan dibagi ke 4 pita umur (Sprites terpisah, opasitas menurun).
   Warna dikali cahaya hari (malam lebih gelap, tidak memicu bloom), hujan menekan asap ke bawah, angin badai memanjangkannya. */
const SMOKE={src:[],bands:[],t:0,op:[0.72,0.56,0.38,0.17]};
const smokeTex=canvasTex(128,128,(x,w,h)=>{ const r=rng(77); x.clearRect(0,0,w,h);
  for(let i=0;i<9;i++){ const a=r()*6.28, d=r()*22, cx=64+Math.cos(a)*d, cy=64+Math.sin(a)*d, rr=26+r()*16, g=x.createRadialGradient(cx,cy,0,cx,cy,rr);
    g.addColorStop(0,'rgba(255,255,255,0.55)'); g.addColorStop(0.6,'rgba(255,255,255,0.22)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,w,h); } });
function smokeInit(){ const n=SMOKE.src.reduce((a,s)=>a+s.n,0); for(let b=0;b<4;b++) SMOKE.bands.push(new Sprites(n,1.0,0xFFFFFF,{additive:false,map:smokeTex,colors:true,order:6})); }
function smokeSync(dt){ if(!SMOKE.bands.length) return; SMOKE.t+=dt; const E=ENV.cur, night=E?E.n:0, wx=Store.weather.condition, wet=wx==='rain'||wx==='storm'?1:0;
  const wind=Math.min(3,(Store.weather.windKmh||8)/10), lf=1-0.7*night, wdx=0.94, wdz=-0.34, cnt=[0,0,0,0], keep=LOWP?0.6:1;
  for(const s of SMOKE.src){ const n=Math.max(4,Math.round(s.n*keep)), F=s.fid&&Store.get('factories',s.fid), run=!F||!F.pr||F.pr.state==='run'||F.pr.state==='full', sk=run?1:0.6;   /* v69: lini berhenti → asap tipis */
    for(let k=0;k<n;k++){ if(!run&&k%2) continue; const life=(SMOKE.t*s.rate+k/n)%1, b=Math.min(3,Math.floor(life*4)), q=Math.pow(life,1.35), sw=Math.sin(SMOKE.t*0.7+k*1.9)*life*1.4;
      const y=s.y+life*s.rise*(wet?0.6:1)*(1-0.25*q), dr=q*s.drift*(0.55+0.45*wind);
      const S=SMOKE.bands[b], i=cnt[b]++; const jit=(0.8+0.4*((k*0.618)%1))*sk; S.set(i,s.x+wdx*dr-wdz*sw,y,s.z+wdz*dr+wdx*sw,(s.r*2.6+life*s.r*11)*jit);
      S.color(i,s.col[0]*lf,s.col[1]*lf,s.col[2]*lf); } }
  for(let b=0;b<4;b++){ const S=SMOKE.bands[b]; S.m.visible=cnt[b]>0; S.m.material.opacity=SMOKE.op[b]*(wet?0.7:1); if(cnt[b]) S.update(cnt[b]); } }

/* ---------- v52: perlengkapan K3 gudang (hanya tampilan) ----------
   APAR di dinding dock, rambu wajib APD & batas kecepatan di gerbang, polisi tidur di lajur halaman, cermin cembung,
   kotak P3K & titik kumpul di Pos Sopir, dan ganjal roda yang dipasang di roda belakang truk selama merapat di dock. */
function k3Tex(kind){ return canvasTex(256,256,(c,W,H)=>{ c.clearRect(0,0,W,H);
  if(kind==='speed'){ c.fillStyle='#fff'; c.beginPath(); c.arc(128,128,120,0,7); c.fill(); c.lineWidth=26; c.strokeStyle='#D7262E'; c.beginPath(); c.arc(128,128,106,0,7); c.stroke(); c.fillStyle='#111'; c.font='800 120px "Plus Jakarta Sans", system-ui, sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('10',128,136); }
  else if(kind==='apd'){ c.fillStyle='#1D4ED8'; c.fillRect(0,0,W,H); c.fillStyle='#fff'; c.textAlign='center'; c.textBaseline='middle'; c.font='800 44px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillText(T('WAJIB APD'),128,52);
    c.font='600 28px "Plus Jakarta Sans", system-ui, sans-serif'; [T('Helm'),T('Rompi'),T('Sepatu safety')].forEach((t,i)=>c.fillText(t,128,112+i*44)); }
  else if(kind==='kumpul'){ c.fillStyle='#15803D'; c.fillRect(0,0,W,H); c.fillStyle='#fff'; c.textAlign='center'; c.textBaseline='middle'; c.font='800 40px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillText(T('TITIK'),128,70); c.fillText(T('KUMPUL'),128,118);
    for(let i=0;i<4;i++){ const a=i*Math.PI/2; c.beginPath(); c.moveTo(128+Math.cos(a)*30,186+Math.sin(a)*30); c.lineTo(128+Math.cos(a)*58,186+Math.sin(a)*58); c.lineWidth=10; c.strokeStyle='#fff'; c.stroke(); } c.beginPath(); c.arc(128,186,14,0,7); c.fill(); }
  else if(kind==='p3k'){ c.fillStyle='#fff'; c.fillRect(0,0,W,H); c.fillStyle='#15803D'; c.fillRect(98,40,60,176); c.fillRect(40,98,176,60); }
  else if(kind==='apar'){ c.fillStyle='#D7262E'; c.fillRect(0,0,W,H); c.fillStyle='#fff'; c.textAlign='center'; c.textBaseline='middle'; c.font='800 92px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillText(T('APAR'),128,132); } }); }
const K3TEX={};
const k3t=k=>K3TEX[k]||(K3TEX[k]=k3Tex(k));
function siteSafety(s,g,shell){ const P=new Parts(), SP=new Parts(), G=siteGate(s), yZ=yardZ(s), fz=s.fz;
  const plate=(k,w,h,x,y,z,ry,par=g)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:k3t(k),transparent:true,side:THREE.DoubleSide})); m.position.set(x,y,z); m.rotation.y=ry; par.add(m); return m; };
  /* APAR di dinding muka dock, di antara pintu bay */
  const xs=[]; for(let i=0;i<s.bays.length-1;i++) xs.push((s.bays[i].x+s.bays[i+1].x)/2); xs.push(s.bays[0].x-2.3,s.bays[s.bays.length-1].x+2.3);
  for(const x of xs){ SP.add(gCyl(0.1,0.56,10),0xD7262E,x,PH+0.62,fz+0.14); SP.add(gCyl(0.05,0.1,8),0x2B2F3A,x,PH+0.95,fz+0.14); SP.add(gR(0.04,0.3,0.04,0),0x1B1E27,x+0.1,PH+0.72,fz+0.16);
    plate('apar',0.3,0.3,x,PH+1.35,fz+0.13,0,shell); }
  /* rambu di gerbang */
  { const bx=G.booth.x+2.4, bz=G.booth.z+0.6; P.add(gCyl(0.05,2.6,6),0x9AA3BA,bx,1.3,bz); plate('apd',0.9,0.9,bx-0.06,2.15,bz,-Math.PI/2);
    const sx=G.armX+1.2, sz=yZ-2.7; P.add(gCyl(0.05,2.3,6),0x9AA3BA,sx,1.15,sz); plate('speed',0.62,0.62,sx-0.06,2.1,sz,-Math.PI/2); }
  /* polisi tidur setelah palang + kerucut di ujungnya */
  { const bx=G.armX+3.2; for(let k=0;k<6;k++) P.add(gR(0.42,0.08,0.58,0.03),k%2?0x1B1E27:0xF0B43C,bx,0.13,yZ-1.45+k*0.58);
    for(const dz of [-2.0,2.1]){ P.add(gCone(0.17,0.55,10),0xF26B1D,bx,0.38,yZ+dz); P.add(gCyl(0.12,0.06,10),0xF4F6FB,bx,0.42,yZ+dz); P.add(gR(0.38,0.04,0.38,0.02),0xF26B1D,bx,0.12,yZ+dz); } }
  /* cermin cembung di ujung area tunggu */
  { const mx=s.bays[0].x-4.6, mz=yZ+2.5; P.add(gCyl(0.05,2.6,6),0xF26B1D,mx,1.3,mz); P.add(gCyl(0.34,0.06,14),0xF26B1D,mx,2.65,mz-0.04,0,1,1,1,Math.PI/2,0); P.add(gCyl(0.29,0.03,14),0xCFE0FF,mx,2.65,mz-0.08,0,1,1,1,Math.PI/2,0); P.add(gCyl(0.29,0.03,14),0x8E97AC,mx,2.65,mz,0,1,1,1,Math.PI/2,0); }
  /* P3K & titik kumpul di Pos Sopir */
  if(s.lounge){ const L=s.lounge; P.add(gR(0.5,0.5,0.18,0.04),0xF4F6FB,L.x+3.1,1.45,L.z-1.78); plate('p3k',0.34,0.34,L.x+3.1,1.45,L.z-1.68,0);
    const tx=L.x-1.2, tz=L.z+4.0; P.add(gCyl(0.05,2.4,6),0x9AA3BA,tx,1.2,tz); plate('kumpul',0.8,0.8,tx,2.1,tz+0.06,0); }
  /* tempat sampah terpilah di kantin (organik, anorganik, B3) */
  { const C=canteen(s); [0x15803D,0xE9B526,0xD7262E].forEach((c,i)=>{ const x=C.x+2.0+i*0.62, z=C.z+3.75; P.add(gR(0.5,0.78,0.5,0.06),c,x,0.47,z); P.add(gR(0.54,0.08,0.54,0.03),0x2B2F3A,x,0.9,z); }); }
  { const m=P.build(.55); g.add(m); } { const m=SP.build(.5); shell.add(m); } }
let CHOCK=null;
function syncChocks(){ if(!CHOCK){ const P=new Parts(); P.add(gR(0.26,0.2,0.32,0.04),0xF0B43C,0,0.1,0); P.add(gR(0.27,0.04,0.12,0.01),0x1B1E27,0,0.17,0.06);
    CHOCK=new InstPool(P.geometry(),stdMat(.6,true),Store.tables.trucks.size*2+4); for(let i=0;i<CHOCK.max;i++) CHOCK.alloc(); }
  let n=0; for(const t of Store.tables.trucks.values()){ if(!(t.state==='docked'||t.state==='store_docked')||(t.presence??1)<0.9) continue; const s=t.site; if(!s) continue;
    const C=tClass(t), z=C.rear[0]+(C.tire||0.42)+0.17, h=t.heading, sh=Math.sin(h), ch=Math.cos(h), wx=t.pos.x+s.ox, wz=t.pos.z+s.oz;
    for(const lx of [-1.12,1.12]){ if(n>=CHOCK.max) break; _pe.set(0,h,0); _pq.setFromEuler(_pe); _pm.compose(_pv.set(wx+sh*z+ch*lx,0.04,wz+ch*z-sh*lx),_pq,_ps.set(1,1,1)); CHOCK.set(n++,_pm); } }
  for(let i=n;i<CHOCK.max;i++) CHOCK.set(i,_hide); }
/* ---------- v53: kardus yang dibawa picker (hanya tampilan) ----------
   Muncul di tangan sejak karton diambil dari lokasi picking sampai ditaruh di palet pesanan (p.box di c_sim).
   Posisi tangan diambil dari animPerson (v.hY tinggi, v.hZ jarak ke depan), jadi ikut turun saat picker membungkuk menaruh. */
let CARTON=null;
function syncCartons(){ if(!CARTON){ const P=new Parts(); P.add(gR(0.42,0.3,0.34,0.02),0xD49E61,0,0,0); P.add(gR(0.43,0.012,0.08,0),0xC9A06A,0,0.152,0); P.add(gR(0.1,0.07,0.005,0),0xF5F7FC,0.1,0.02,0.172);
    CARTON=new InstPool(P.geometry(),stdMat(.8,true),12); for(let i=0;i<CARTON.max;i++) CARTON.alloc(); }
  let n=0;
  for(const s of Store.all('sites')){ const pk=s.rk&&s.rk.pick; if(!pk) continue;
    for(const p of pk){ const v=View.people.get(p.id); if(!p.box||!v||v.off||v.rx==null||!v.rig.shown||n>=CARTON.max) continue;
      const h=v.rh, hz=v.hZ||0.36; _pe.set(0,h,0); _pq.setFromEuler(_pe);
      _pm.compose(_pv.set(s.ox+v.rx+Math.sin(h)*hz,(p.y||0)+(v.hY||1.0),s.oz+v.rz+Math.cos(h)*hz),_pq,_ps.set(1,1,1)); CARTON.set(n++,_pm); } }
  for(let i=n;i<CARTON.max;i++) CARTON.set(i,_hide); }
/* ---------- v60: kuli angkut ----------
   Pos kuli (bangku, galon, papan) di tanah timur platform dekat tangga. Karung yang sedang dipindah digambar dengan satu InstPool per gudang:
   sisa tumpukan aktif di bak, karung di palet yang sedang disusun (selama packing 'pad'), dan karung di bahu kuli. Tata letak = SACK_LAY (d_part1),
   sama persis dengan makePallet('sack'), jadi saat palet lengkap (packing 'sack') tidak ada lompatan. */
function kuliPost(s,g){ const G=s.kg, P=new Parts(), x0=G.seats[0].x, x1=G.seats[1].x, z=G.seats[0].z, cx=(x0+x1)/2, bz=z-0.12;
  P.box(1.7,0.06,0.4,0.02,0x9B6B3D,cx,0.46,bz); for(const dx of [-0.72,0.72]) for(const dz of [-0.14,0.14]) P.box(0.06,0.43,0.06,0.01,0x6E4A2A,cx+dx,0.24,bz+dz);
  P.box(0.3,0.32,0.3,0.03,0x2E5BFF,x1+0.75,0.22,bz); P.add(gCyl(0.13,0.34,10),0x8FD3FF,x1+0.75,0.55,bz); P.add(gCyl(0.04,0.06,8),0x2E5BFF,x1+0.75,0.75,bz);
  for(let k=0;k<3;k++) P.box(0.52,0.05,0.82,0.03,0xD8CDB4,x0-0.75,0.1+k*0.055,bz+0.05,0.08*k);   /* karung kosong terlipat */
  const m=P.build(.7); m.castShadow=!LOWP; m.receiveShadow=true; g.add(m);
  kSign(g,'Pos Kuli Angkut','Bongkar karung manual',cx,1.55,bz-0.27,0,1.4,0.5,'#9C4A2F');
  { const B=new Parts(); for(const dx of [-0.6,0.6]) B.box(0.06,1.3,0.06,0.01,0x6E4A2A,cx+dx,0.65,bz-0.3); const bm=B.build(.7); g.add(bm); } }
/* v61: ruang loker (bangunan beratap, pintu di sisi selatan menghadap jalur pejalan kaki staf) */
function lockerRoom(s,g){ const L=s.lk, P=new Parts(), G=new Parts(), cx=(L.x0+L.x1)/2, cz=(L.z0+L.z1)/2, W=L.x1-L.x0, D=L.z1-L.z0, H=2.8, WL=0xE9ECF1, TR=0x2E5BE6, y=GY;
  P.box(W+0.2,0.14,D+0.2,0.03,0xC4CAD4,cx,y+0.07,cz);
  P.box(W,H,0.14,0.02,WL,cx,y+H/2,L.z0); P.box(0.14,H,D,0.02,WL,L.x0,y+H/2,cz); P.box(0.14,H,D,0.02,WL,L.x1,y+H/2,cz);
  const dl=L.door.x-0.6-L.x0, dr=L.x1-(L.door.x+0.6); P.box(dl,H,0.14,0.02,WL,L.x0+dl/2,y+H/2,L.z1); P.box(dr,H,0.14,0.02,WL,L.x1-dr/2,y+H/2,L.z1); P.box(1.2,H-2.25,0.14,0.02,WL,L.door.x,y+2.25+(H-2.25)/2,L.z1);
  P.box(W+0.24,0.2,0.18,0.02,TR,cx,y+0.25,L.z1+0.02); P.box(0.18,0.2,D,0.02,TR,L.x1+0.02,y+0.25,cz);   /* plint biru */
  P.box(W+0.6,0.16,D+0.6,0.04,0x8E98AA,cx,y+H+0.08,cz); P.box(W+0.62,0.12,0.06,0.02,TR,cx,y+H+0.02,L.z1+0.31);
  P.box(0.06,2.2,1.0,0.01,0x5B6B85,L.door.x-0.57,y+1.1,L.z1-0.52);   /* daun pintu terbuka ke dalam */
  P.box(1.1,2.25,0.05,0.01,0x1F2635,L.door.x,y+1.12,L.z1-0.4);   /* ruang dalam gelap terlihat dari pintu */
  for(const k of [0,1,2,3]) P.box(0.42,1.85,0.36,0.02,k%2?0x7F8EA8:0x6B7B96,L.x0+0.5+k*0.46,y+0.95,L.z0+0.27);   /* deret loker (terlihat lewat jendela) */
  P.box(1.5,0.06,0.36,0.02,0x9B6B3D,L.door.x+1.25,y+0.45,L.z1+0.5); for(const dx of [-0.6,0.6]) P.box(0.06,0.42,0.3,0.01,0x6E4A2A,L.door.x+1.25+dx,y+0.22,L.z1+0.5);   /* bangku lepas sepatu */
  P.box(0.9,0.5,0.24,0.02,0x5A4632,L.door.x-1.3,y+0.25,L.z1+0.32);   /* rak sepatu */
  for(const [x,z,ry] of [[L.x0+0.9,L.z1+0.075,0],[L.x1+0.075,cz,Math.PI/2]]) G.box(1.0,0.55,0.03,0.01,0x9EC9F0,x,y+1.75,z,ry);
  const m=P.build(.75); m.castShadow=!LOWP; m.receiveShadow=true; g.add(m); const gm=G.build(.2); gloss(gm.material,0.1,0.9); g.add(gm);
  kSign(g,'Ruang Loker','Ganti seragam',cx,y+H+0.62,L.z1+0.34,0,1.7,0.52,'#2E5BE6'); }
function syncKuli(){ for(const s of Store.all('sites')){ const K=s.kl; if(!K) continue;
    if(!View.kuli) hidden(View,'kuli',new Map()); let v=View.kuli.get(s.id);
    if(!v){ v={pool:new InstPool(SACK_G(),stdMat(.92),2*KULI_N+4,{color:true,cast:!LOWP}),n:0}; View.kuli.set(s.id,v); }
    let n=0; const ox=s.ox, oz=s.oz, put=(x,y,z,ry,rz,c)=>{ if(n>=v.pool.max) return; if(n>=v.pool.n) v.pool.alloc(); _pe.set(0,ry,rz,'YXZ'); _pq.setFromEuler(_pe); _pe.order='XYZ';
      _pm.compose(_pv.set(x+ox,y,z+oz),_pq,_ps.setScalar(0.74)); v.pool.set(n,_pm); v.pool.color(n,c); n++; };
    const t=K.t, b=t&&t.bay;
    if(b&&K.k>=0){ const pal=Store.get('pallets',K.pad), col=pal?pal.col:'#E9E3D2', c=cargoPos(K.k+cargoOff(t));
      const pile=K.left+K.crew.filter(p=>p.kl.claim).length;
      for(let i=0;i<pile;i++){ const q=SACK_LAY(i); put(b.x+c.x+q.x*0.74,GY+c.y+q.y*0.74,s.zDock+c.z+q.z*0.74,q.ry,0,col); }
      if(pal&&pal.packing==='pad') for(let i=0;i<K.n;i++){ const q=SACK_LAY(i); put(b.x+q.x*0.74,PH+(0.16+q.y)*0.74,s.kg.padZ+q.z*0.74,q.ry,0,col); }
      for(const p of K.crew){ if(!p.kl.carry) continue; const pv=View.people.get(p.id), rx=pv&&pv.rx!=null?pv.rx:p.pos.x, rz=pv&&pv.rz!=null?pv.rz:p.pos.z, h=pv&&pv.rh!=null?pv.rh:p.heading;
        put(rx+0.2*Math.cos(h)-0.03*Math.sin(h),(p.y||0)+1.54,rz-0.2*Math.sin(h)-0.03*Math.cos(h),h,-0.38,col); } }
    for(let i=n;i<v.n;i++) v.pool.set(i,_hide); v.n=n; } }
/* ---------- v53: operator forklift turun, istirahat makan di kantin, lalu kembali (hanya tampilan) ----------
   Simulasi tetap seperti v39: forklift diparkir di stasiunnya selama slot istirahat (f.lunch). Lapis tampilan menghidupkan
   operatornya: turun dari kursi dengan tiga titik tumpu → jalur pejalan kaki di platform (z = fz+0,34, sama dengan pengawas dock)
   → tangga platform di ujung timur → lajur kantin → ambil makanan → makan → kembali sebelum slot berakhir.
   Sisa waktu slot dihitung dari jam (laju jam diukur per detik nyata), jadi di mode Siklus cepat (slot hanya beberapa detik)
   operator cukup turun dan minum di samping forklift. Operator berhenti memberi jalan bila forklift yang bergerak ada di depannya. */
const FB_SEAT={lz:-0.15,y:0.35}, FB_SPEED=1.35;
function initForkBreak(){ View.fbreak=new Map(); View.fbRate={h:null,r:0};
  for(const s of Store.all('sites')){ if(s.profile==='robotic') continue; const look={vest:0xF26B1D,hat:0xF6C40A,clip:false,civ:false,skin:0xF0C29C,pants:0x2E3550,seed:strHash(s.id+'fb')%997/97};
    const rig=makePerson(look); View.sites.get(s.id).g.add(rig.g); updatePerson(rig,false);
    View.fbreak.set(s.id,{rig,look,phase:look.seed,ww:0,poseT:0,lx:0,lz:0,lh:0,rx:null,st:'idle',f:null,route:null,x:0,z:0,y:0,h:0,v:0,pose:null,timer:0,plan:null}); } }
/* kursi forklift kosong hanya selama operatornya sedang digambar sebagai figur terpisah */
function forkSeatEmpty(f){ const B=View.fbreak&&View.fbreak.get(f.siteId); return !!(B&&B.f===f&&B.st!=='idle'&&B.st!=='seated'); }
/* detik berjalan dari posisi sekarang kembali ke forklift (menyusuri rute ke belakang) */
function fbBackT(B){ const R=B.route; let d=0, px=B.x, pz=B.z; for(let i=Math.min(B.ri,R.length)-1;i>=0;i--){ d+=Math.hypot(R[i].x-px,R[i].z-pz); px=R[i].x; pz=R[i].z; } return d/FB_SPEED+3; }
const fbLocal=(f,lx,lz)=>{ const c=Math.cos(f.heading), sn=Math.sin(f.heading); return {x:f.pos.x+lx*c+lz*sn, z:f.pos.z-lx*sn+lz*c}; };
/* jalur dari samping forklift ke kursi kantin (koordinat lokal site, dengan tinggi lantai) */
function fbRoute(s,f,side){ const C=canteen(s), S=C.seats[7], fz=s.fz, a=fbLocal(f,side*0.95,-0.1), W=s.zc-1.16, sx=s.xs1+0.6;
  /* tangga platform (buildSiteView): 4 anak tangga di x = xs1+0,6, puncak di z = zE−0,25, turun ke arah utara sampai zE−1,72 */
  return [{x:a.x,z:W,y:PH},{x:s.xs1-0.45,z:W,y:PH},{x:s.xs1-0.45,z:s.zE-0.3,y:PH},{x:sx,z:s.zE-0.3,y:PH},{x:sx,z:s.zE-1.85,y:0.05,steps:4},
    /* menyusuri dinding timur (di antara dinding dan barisan forklift parkir), lalu lajur z = fz−7,3 (jauh dari hand pallet) ke kantin */
    {x:s.W/2+0.55,z:s.zE-2.3,y:0.05},{x:s.W/2+0.55,z:fz-7.3,y:0.05},{x:C.lane,z:fz-7.3,y:0.05},{x:C.lane,z:C.entry.z+0.9,y:0.05},{x:C.entry.x,z:C.entry.z,y:0.05},{x:C.counter.x,z:C.counter.z,y:0.05,food:true},
    {x:S.aisle,z:C.counter.z,y:0.05},{x:S.aisle,z:S.z,y:0.05},{x:S.x,z:S.z,y:0.05,seat:S.h}]; }
function fbSide(s,f){ let best=1, bd=-1; for(const sd of [1,-1]){ const a=fbLocal(f,sd*0.95,-0.1); let m=Infinity;
    for(const o of s.forks) if(o!==f) m=Math.min(m,Math.hypot(o.pos.x-a.x,o.pos.z-a.z)); if(m>bd){ bd=m; best=sd; } } return best; }
/* detik nyata tersisa sampai slot istirahat forklift ini berakhir */
function fbRemain(s,f){ const ln=lunchNow(); if(!ln) return 0; const n=s.forks.filter(o=>!o.role||o.role==='dock').length, k=Math.min(n-1,f.restIdx);
  const R=View.fbRate.r; return R>0?((k+1)/n-ln.d)/R:Infinity; }
function syncForkBreak(dt){ if(!View.fbreak) return;
  /* putar ulang tidak merekam status istirahat: operator tetap di kursi */
  if(typeof RP!=='undefined'&&RP.on){ for(const B of View.fbreak.values()) if(B.st!=='idle'){ B.st='idle'; B.f=null; updatePerson(B.rig,false); } return; }
  { const h=Store.clock.hour, F=View.fbRate; if(F.h!=null&&dt>0){ let d=h-F.h; if(d<-12) d+=24; if(d>=0&&d<0.2){ F.r=lerp(F.n?F.r:d/dt,d/dt,Math.min(1,dt*3)); F.n=(F.n||0)+1; } } F.h=h; }
  for(const s of Store.all('sites')){ const B=View.fbreak.get(s.id); if(!B) continue;
    const f=s.forks.find(o=>o.lunch&&(!o.role||o.role==='dock'));
    /* pengaman: slot berakhir (mis. jam dilompati) saat operator belum kembali → langsung duduk lagi */
    if(B.st!=='idle'&&(B.f!==f)){ B.st='idle'; B.f=null; updatePerson(B.rig,false); }
    if(B.st==='idle'){ if(!f||f.path||Math.abs(f.v||0)>0.05||B.done===f||(View.fbRate.n||0)<20) { if(!f) B.done=null; continue; }
      const L=(FORK_LOOK[s.profile]||FORK_LOOK.general)[f.shiftNow==='malam'?1:0], look={...B.look,vest:L.vest,hat:L.hat,skin:[0xF0C29C,0xD9A57B,0xB9825A][strHash(f.id+f.shiftNow)%3]};
      recolorPerson(B.rig,look); B.look=look; B.f=f; B.side=fbSide(s,f); B.route=fbRoute(s,f,B.side);
      let walk=0; for(let i=1;i<B.route.length;i++) walk+=Math.hypot(B.route[i].x-B.route[i-1].x,B.route[i].z-B.route[i-1].z);
      B.walkT=walk/FB_SPEED+8; B.plan=fbRemain(s,f)>B.walkT*2+40?'cant':'near';
      const sp=fbLocal(f,0,FB_SEAT.lz); Object.assign(B,{st:'down',timer:0,x:sp.x,z:sp.z,y:PH+FB_SEAT.y,h:f.heading,v:0,pose:'sit',rx:null,ri:0,eat:false}); }
    if(B.st==='idle') continue;
    B.timer+=dt; let climb=null, pose=null, gait=null; B.v=0;
    const rem=fbRemain(s,f), seat=fbLocal(f,0,FB_SEAT.lz), side=fbLocal(f,B.side*0.95,-0.1);
    if(B.st==='down'){ /* berdiri dari kursi lalu turun ke samping sambil berpegangan */
      if(B.timer<0.6){ pose='sit'; B.x=seat.x; B.z=seat.z; B.y=PH+FB_SEAT.y; B.h=f.heading; }
      else { const k=clamp((B.timer-0.6)/0.9,0,1); B.x=lerp(seat.x,side.x,sstep(k)); B.z=lerp(seat.z,side.z,sstep(k)); B.y=PH+FB_SEAT.y*(1-k)*(1-k)*0.6+0.02; B.h=f.heading+B.side*Math.PI/2*0; climb=1-k;
        if(k>=1){ B.st=B.plan==='cant'?'go':'near'; B.timer=0; B.ri=0; B.y=PH; } } }
    else if(B.st==='near'){ B.x=side.x+Math.sin(f.heading+B.side*Math.PI/2)*0.35; B.z=side.z+Math.cos(f.heading+B.side*Math.PI/2)*0.35; B.y=PH; B.h=f.heading+Math.PI;
      pose=B.timer>1.2?'drink':null; if(rem<4) { B.st='up'; B.timer=0; } }
    else if((B.st==='go'||B.st==='food')&&rem<fbBackT(B)+8){ B.st='back'; B.ri=Math.max(-1,B.ri-1); B.timer=0; }   /* waktu tidak cukup (mis. jam dipercepat): berbalik sekarang */
    else if(B.st==='go'||B.st==='back'){ const R=B.route, tg=B.st==='go'?R[B.ri]:R[B.ri];
      if(!tg){ if(B.st==='go'){ B.st='eat'; B.timer=0; } else { B.st='up'; B.timer=0; } }
      else { const dx=tg.x-B.x, dz=tg.z-B.z, d=Math.hypot(dx,dz), sp=FB_SPEED*dt;
        /* memberi jalan: berhenti bila forklift yang bergerak dekat dengan titik 1,2 m di depan */
        const hx=d>0.01?dx/d:0, hz=d>0.01?dz/d:0, ax=B.x+hx*1.2, az=B.z+hz*1.2;
        /* yang di dalam gedung (reach truck, picker) terhalang dinding: hanya yang di sisi dinding yang sama dihitung */
        const inB=(x,z)=>Math.abs(x)<s.W/2&&Math.abs(z)<s.fz, me=inB(B.x,B.z);
        const wait=s.forks.some(o=>o!==f&&inB(o.pos.x,o.pos.z)===me&&Math.abs(o.v||0)>0.08&&Math.hypot(o.pos.x-ax,o.pos.z-az)<2.4)||(B.pw||0)<3&&s.people.some(p=>inB(p.pos.x,p.pos.z)===me&&(p.y>0.5)===(B.y>0.5)&&Math.hypot(p.pos.x-ax,p.pos.z-az)<0.7&&(p.v||0)>0.1);
        if(wait){ pose='look'; B.wait=(B.wait||0)+dt; B.pw=(B.pw||0)+dt; }
        else { B.wait=0; if(d<=sp) B.pw=0; const prev=R[B.st==='go'?B.ri-1:B.ri+1]||{x:B.x,z:B.z,y:B.y};
          if(d<=sp){ B.x=tg.x; B.z=tg.z; B.y=tg.y; if(B.st==='go'){ B.ri++; if(tg.food){ B.st='food'; B.timer=0; } } else B.ri--; }
          else { B.x+=hx*sp; B.z+=hz*sp; B.h=Math.atan2(dx,dz); B.v=FB_SPEED;
            const sg=B.st==='go'?tg:prev, rise=tg.y-prev.y; if(Math.abs(rise)>0.3){ const L=Math.hypot(tg.x-prev.x,tg.z-prev.z)||1, u=clamp(1-(d-sp)/L,0,1), n=(sg&&sg.steps)||Math.max(2,Math.round(Math.abs(rise)/0.17)), fq=u*n;
              B.y=prev.y+rise*(0.6*(Math.floor(fq)+sstep(fq-Math.floor(fq)))/n+0.4*u); gait={stair:Math.sign(rise),stride:2*L/n}; B.v=FB_SPEED*0.75; }
            else B.y=tg.y; } } }
      if(B.st==='back'&&B.ri<0){ B.st='walkin'; B.timer=0; } }
    else if(B.st==='food'){ pose='point'; B.h=-Math.PI/2; if(B.timer>2.2){ B.st='go'; B.timer=0; } }
    else if(B.st==='eat'){ const S=B.route[B.route.length-1]; B.x=S.x; B.z=S.z; B.y=0.05; B.h=S.seat; pose='sitchat'; B.eat=B.timer>0.8;
      if(rem<B.walkT+10){ B.st='back'; B.ri=B.route.length-2; B.eat=false; B.timer=0; } }
    else if(B.st==='walkin'){ const dx=side.x-B.x, dz=side.z-B.z, d=Math.hypot(dx,dz), sp=FB_SPEED*dt; if(d<=sp){ B.x=side.x; B.z=side.z; B.st='up'; B.timer=0; } else { B.x+=dx/d*sp; B.z+=dz/d*sp; B.h=Math.atan2(dx,dz); B.v=FB_SPEED; } B.y=PH; }
    else if(B.st==='up'){ const k=clamp(B.timer/0.9,0,1); B.x=lerp(side.x,seat.x,sstep(k)); B.z=lerp(side.z,seat.z,sstep(k)); B.y=PH+FB_SEAT.y*Math.sqrt(k)*0.6+0.02; B.h=f.heading; climb=k;
      if(B.timer>0.9){ pose='sit'; B.x=seat.x; B.z=seat.z; B.y=PH+FB_SEAT.y; } if(B.timer>1.5){ B.st='seated'; } }
    if(B.st==='seated'){ B.done=f; B.st='idle'; B.f=null; updatePerson(B.rig,false); continue; }
    B.pose=pose; animPerson({pos:{x:B.x,z:B.z},y:B.y,heading:B.h,v:B.v,pose,look:B.look,climb,lunch:B.eat?{phase:'eat'}:null,stair:gait&&gait.stair,stride:gait&&gait.stride},B,dt); updatePerson(B.rig,true); } }
