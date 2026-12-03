
/* ==========================================================================
   DATA · tata letak site (angka saja) + pembuatan record awal di Store
   ========================================================================== */
function newPallet(site,R,packing,layers,location,extra){
  const core=site.inv.filter(i=>!i.extra&&!i.sack), it=core[Math.floor(R()*core.length)]; /* palet baru hanya berisi barang inti gudang itu */
  const d=nowWIB(); d.setHours(d.getHours()-Math.floor(R()*30));
  const p={kind:'pallet',id:Store.nextId('PLT'),siteId:site.id,createdT:0,item:it.name,col:it.col,qty:20+Math.floor(R()*60),kg:40+Math.floor(R()*420),
    lot:'L'+(1200+Math.floor(R()*700))+'-'+String.fromCharCode(65+Math.floor(R()*6)),recv:d.toLocaleDateString('id-ID',{day:'numeric',month:'short'})+', '+hm(d),
    packing:packing||'box',layers:layers||2+Math.floor(R()*2),hold:false,location:location||null,...(extra||{})};
  return Store.add('pallets',p);
}
function setPalletLocation(pid,loc){ const p=Store.get('pallets',pid); if(p) p.location=loc; }
function deletePallet(pid){ Store.remove('pallets',pid); }
let SHIP_SEQ=24180; /* nomor kiriman berurutan: tidak pernah bentrok */
function newShipment(site,truck,mode){
  const city=pick(CITIES);
  const sh={kind:'shipment',id:'KRM-'+(++SHIP_SEQ),siteId:site.id,truckId:truck.id,direction:mode==='load'?'outbound':'inbound',
    customer:pick(CUSTOMERS),origin:mode==='load'?site.name:city,destination:mode==='load'?city:site.name,status:'scheduled',total:0,createdAt:hm(nowWIB())};
  if(Store.tables.shipments.size>160){ for(const [id,o] of Store.tables.shipments){ if(o.status==='delivered'||o.status==='completed'){ Store.remove('shipments',id); break; } } }
  return Store.add('shipments',sh);
}
const TRUCK_CIRC=[{z:2.25,r:1.06},{z:0.05,r:1.06},{z:-2.15,r:1.06}];
const FORK_CIRC=[{z:0.72,r:0.6},{z:-0.42,r:0.6},{z:1.42,r:0.42}];
const PERSON_CIRC=[{z:0,r:0.34}];
/* ---------- v51: variasi armada ----------
   Kelas truk tetap per truk (dari hash ID, bukan RAND, supaya urutan acak tata letak tidak bergeser). Semua kelas punya pintu belakang di z −3,2
   (lokal truk), jadi titik dock, jalur mundur, dan lingkaran belakang sama. Truk pendek memendekkan bak dari depan: kabin bergeser `dz`.
   Kapasitas palet `cap`; slot muatan memakai baris belakang trailer (indeks fisik = k + 6 − cap, lihat trailerSpot & cargoPos). */
const TRUCK_CLASS={
  tronton:{key:'tronton',label:'Tronton wingbox',short:'Tronton',cap:6,dz:0,wing:true,rear:[-1.5,-2.42]},
  cdd:{key:'cdd',label:'CDD box',short:'CDD',cap:4,dz:-1.1,rear:[-1.95]},
  cde:{key:'cde',label:'CDE box',short:'CDE',cap:2,dz:-2.2,rear:[-1.95],tire:0.36},
  reefer:{key:'reefer',label:'Tronton reefer',short:'Reefer',cap:6,dz:0,reefer:true,rear:[-1.5,-2.42]},
  cddr:{key:'cddr',label:'CDD reefer',short:'CDD reefer',cap:4,dz:-1.1,reefer:true,rear:[-1.95]},
  bak:{key:'bak',label:'Truk bak kayu (karung)',short:'Bak kayu',cap:4,dz:-1.1,bak:true,rear:[-1.95]}};   /* v60: bak terbuka, dibongkar kuli, tidak lewat FLEET_MIX (dipasang di kuliCrew) */
const FLEET_MIX={general:[['tronton',.45],['cdd',.4],['cde',.15]],crossdock:[['tronton',.7],['cdd',.3]],dc:[['tronton',.3],['cdd',.45],['cde',.25]],
  cold:[['reefer',.65],['cddr',.35]],robotic:[['tronton',.4],['cdd',.45],['cde',.15]]};
function truckClassFor(site,id){ const mix=FLEET_MIX[site.profile]||FLEET_MIX.general; let r=(strHash(id+'#armada')%1000)/1000;
  for(const [k,w] of mix){ r-=w; if(r<0) return k; } return mix[0][0]; }
const tClass=t=>TRUCK_CLASS[t.cls]||TRUCK_CLASS.tronton, truckCap=t=>tClass(t).cap, truckDz=t=>tClass(t).dz, cargoOff=t=>6-tClass(t).cap;
/* lingkaran badan per kelas: belakang tetap, depan mengikuti kabin (r 1,06, jarak antar pusat ≤ 1,95 supaya tidak ada celah) */
const TRUCK_CIRCS={}, TRUCK_CIRCS_DRV={};
function truckCirc(t){ const dz=truckDz(t); if(!TRUCK_CIRCS[dz]){ const front=2.25+dz, n=Math.max(1,Math.ceil((front+2.15)/1.95)), c=[];
    for(let i=0;i<=n;i++) c.push({z:+(front-(front+2.15)*i/n).toFixed(3),r:1.06});
    TRUCK_CIRCS[dz]=c; TRUCK_CIRCS_DRV[dz]=[...c,{z:-4.3,r:0.6}]; } return TRUCK_CIRCS[dz]; }
const truckCircDrv=t=>{ truckCirc(t); return TRUCK_CIRCS_DRV[truckDz(t)]; };
function truckRecord(site,id,car,R){
  const t={kind:'truck',id,siteId:site.id,carrier:car,driver:pick(DRIVERS,R),plate:plate(R),state:'away',mode:'load',dockId:null,shipmentId:null,
    done:0,total:0,cargo:new Array(6).fill(null),pos:P2(-500,-500),heading:Math.PI/2,v:0,doorsT:0,presence:1,
    acc:2.4,dec:3.4,vmax:7,path:null,s:0,circ:TRUCK_CIRC,solid:false,wait:0,pending:0,res:null,wantDoors:0,curv:0,stuck:0,cls:truckClassFor(site,id)};
  t.circ=truckCirc(t);
  relate(t,'site','sites','siteId'); hidden(t,'dest',null); relate(t,'bay','docks','dockId'); relate(t,'shipment','shipments','shipmentId'); hidden(t,'assigned',null);
  Object.defineProperty(t,'ship',{enumerable:false,get(){return this.shipment?this.shipment.id:'—';}});
  Object.defineProperty(t,'place',{enumerable:false,get(){const s=this.shipment; return s?(this.mode==='load'?s.destination:s.origin):'—';}});
  Object.defineProperty(t,'customer',{enumerable:false,get(){return this.shipment?this.shipment.customer:'—';}});
  site.trucks.push(t); return Store.add('trucks',t);
}
function createSite(C,idx){
  const R=rng(idx*977+13);
  const W=C.W,D=C.D,H=C.H,fz=D/2, cx=C.gx*PX, cz=C.gz*PZ, ox=cx+1.75, oz=cz+PZ/2-(fz+21.8);
  const s={kind:'site',id:C.id,name:C.name,type:C.type,address:C.address,capacity:C.capacity,stock:C.stock,ontimePct:C.ontimePct,ontimeDelta:C.ontimeDelta,
    idx,gx:C.gx,gz:C.gz,W,D,H,roof:C.roof,annex:!!C.annex,profile:C.profile||'general',bayCount:C.bays,forkCount:C.forks,ox,oz,fz,
    zE:fz+3.4,zDock:fz+6.6,Zr:fz+19.6,zc:fz+1.5,xL:(cx-PX/2)-ox,xR:(cx+PX/2)-ox,xs0:-W/2-20.6,xs1:W/2+0.6,
    bounds:{xi0:cx-PX/2+ROAD/2+SW-ox,xi1:cx+PX/2-ROAD/2-SW-ox,zi0:cz-PZ/2+ROAD/2+SW-oz,zi1:cz+PZ/2-ROAD/2-SW-oz},
    stockDelta:12+Math.floor(R()*10),outToday:18+Math.floor(R()*9),putToday:11+Math.floor(R()*8),arrivals:1+Math.floor(R()*3),
    inv:C.inventory.map(a=>({name:a[0],qty:a[1],col:a[2],...(a[3]==='sack'?{sack:true}:{})}))};   /* v60: barang karung (sack) hanya datang lewat truk bak + kuli */
  for(const k of ['trucks','forks','people','bays','slots','holds','res','spans','rest']) hidden(s,k,[]);
  hidden(s,'R',R);
  Store.add('sites',s);
  /* docks */
  for(let i=0;i<C.bays;i++){ const bx=(i-(C.bays-1)/2)*3.6;
    const d={kind:'dock',id:C.id+'-B'+(i+1),siteId:s.id,label:'Bay '+(i+1),i,x:bx,truckId:null,doorState:'closed',today:2+Math.floor(R()*6),pos:P2(bx,s.zDock)};
    relate(d,'truck','trucks','truckId'); relate(d,'site','sites','siteId'); s.bays.push(Store.add('docks',d)); }
  /* staging slots + pallets: baris A 5 slot (sisi utara, berbagi lantai dengan charger), baris B 10 slot memanjang ke barat sayap platform */
  for(let row=0;row<2;row++)for(let c=0;c<(row?10:5);c++){
    const sx=-W/2-2.6-c*1.75, sz=row===0? fz-2.4 : fz+5.0;
    const sl={kind:'slot',id:C.id+'-S'+(row?'B':'A')+(c+1),siteId:s.id,code:(row?'B':'A')+(c+1),row,x:sx,z:sz,palletId:null,reserved:false,
      spot:{x:sx,z:row===0? sz+1.18 : sz-1.18,face:row===0?Math.PI:0}};
    relate(sl,'data','pallets','palletId'); Object.defineProperty(sl,'occupied',{enumerable:false,get(){return !!this.palletId;}});
    Store.add('slots',sl); s.slots.push(sl);
    if(R()<0.66){ const pk=R()<0.2?'crate':R()<0.18?'white':'box'; const p=newPallet(s,R,pk,undefined,{type:'slot',id:sl.id}); sl.palletId=p.id; }
  }
  /* charger / rest spots */
  for(let i=0;i<C.forks;i++) s.rest.push({x:-W/2-11.6-i*2.6,z:fz-0.4,face:Math.PI});
  /* Pos Sopir: area istirahat sopir di sisi barat platform + jalur pejalan kaki di depan deretan truk */
  { const LX=-W/2-25.2, LZ=fz+4.2; s.walkZ=fz+6.6+4.3; s.walkX=s.xs0-1.2;
    hidden(s,'lounge',{x:LX,z:LZ,entry:{x:s.walkX,z:LZ+2.6},spots:[
      {x:LX-1.6,z:LZ-1.15,face:0,kind:'bench'},{x:LX-0.5,z:LZ-1.15,face:0,kind:'bench'},{x:LX+0.6,z:LZ-1.15,face:0,kind:'bench'},
      {x:LX-0.75,z:LZ+0.55,face:Math.PI/2,kind:'stool',pair:4},{x:LX+0.75,z:LZ+0.55,face:-Math.PI/2,kind:'stool',pair:3},
      {x:LX-1.85,z:LZ+1.55,face:-Math.PI/2,kind:'counter'},{x:LX-1.85,z:LZ+0.75,face:-Math.PI/2,kind:'counter'},
      {x:LX+1.05,z:LZ+2.75,face:-Math.PI/2,kind:'stand',pair:8},{x:LX-0.05,z:LZ+2.75,face:Math.PI/2,kind:'stand',pair:7}],
    /* v59: kantor admin di selatan Pos Sopir, dua loket menghadap jalur pejalan kaki (sopir menyerahkan surat jalan sebelum istirahat) */
    adm:{x:s.walkX-0.3,z:[fz+8.45,fz+9.55],face:-Math.PI/2,wall:s.walkX-0.9,who:[null,null]}}); }
  /* QC hold pallets */
  for(let i=0;i<2;i++){ const p=newPallet(s,R,i?'crate':'white',2,{type:'hold',id:s.id,index:i},{hold:true}); p.holdPos={x:W/2+3.0+i*1.6,z:fz+3.6+i*0.6}; s.holds.push(p); }
  if(RACK_PROF.has(s.profile)) buildRacks(s); else if(s.profile==='crossdock') buildXd(s); else if(s.profile==='robotic') buildGtp(s);
  if(s.profile==='dc') buildSorter(s);
  return s;
}
/* ---------- v48: rak selektif, pintu dalam, area packing ----------
   Hanya gudang yang memang menyimpan barang (umum, DC, dingin). Cross-dock tidak menyimpan; hub robotik menyusul.
   Koordinat lokal site. Satu lorong forklift dalam (sumbu x) di zA; satu baris rak membelakangi dinding belakang (zB);
   pita depan (zF) berisi pintu masuk/keluar (dilayani forklift dock dari luar, forklift dalam dari dalam), dua meja packing, tumpukan palet kosong, meja label.
   Level 0 = lokasi picking (karton diambil picker), level di atasnya = cadangan palet utuh. */
const RACK_PROF=new Set(['general','dc','cold']);
function rackPlan(s){ if(s.rp) return s.rp; const W=s.W, fz=s.fz, zF=fz-2.4, zA=fz-5.18, xd=W/2-1.75;
  const LV=[0,1.25,2.5], cols=[]; for(let x=-W/2+1.0;x<=W/2-4.2+1e-6;x+=1.42) cols.push(Math.round(x*100)/100);
  const P1=-xd+3.1, P2=P1+2.6;
  hidden(s,'rp',{zF,zA,zB:zA-2.78,lane:zA-1.85,front:zF-0.95,xd,LV,cols,home:{x:W/2-1.9,z:zA,face:-Math.PI/2},
    pack:[{x:P1,stand:{x:P1+1.0,z:zF,h:-Math.PI/2}},{x:P2,stand:{x:P2+1.0,z:zF,h:-Math.PI/2}}],
    stack:{x:-xd+1.55,z:zF}, label:{x:-xd+8.0,z:zF+0.3}}); return s.rp; }
function innerSlot(s,key,code,label,x,z,outside){ const R=rackPlan(s);
  const sl={kind:'slot',id:s.id+'-S'+key,siteId:s.id,code,label,row:2,inner:true,x,z,palletId:null,reserved:false,
    spot:outside?{x,z:s.fz-1.22,face:Math.PI}:null,ispot:{x,z:z-1.18,face:0},pre:{x,z:z-1.18-0.8,face:0}};
  relate(sl,'data','pallets','palletId'); Object.defineProperty(sl,'occupied',{enumerable:false,get(){return !!this.palletId;}});
  Store.add('slots',sl); s.islots.push(sl); return sl; }
function buildRacks(s){ const RR=rng(s.idx*977+71), P=rackPlan(s); hidden(s,'racks',[]); hidden(s,'islots',[]);
  hidden(s,'rk',{hold:null,want:false,inZone:new Set(),wait:0,since:0,orders:0,lines:0,putaway:0,retrieve:0,replen:0,ordSeq:0,log:[]});
  s.rk.dm=innerSlot(s,'DM','DM','Pintu masuk',-P.xd,P.zF,true); s.rk.dk=innerSlot(s,'DK','DK','Pintu keluar',P.xd,P.zF,true);
  s.rk.pk=P.pack.map((k,i)=>innerSlot(s,'P'+(i+1),'PK'+(i+1),'Meja packing '+(i+1),k.x,P.zF,false));
  s.rk.pk.forEach((sl,i)=>{ const m=machineRecord(s,'wrapper','WRP'+(i+1),'WRP-0'+(i+1),'Mesin stretch wrapping '+(i+1),{x:sl.x,z:sl.z,slotId:sl.id,busy:null,t0:0,count:0}); hidden(sl,'wrap',m); });
  for(let c=0;c<P.cols.length;c++) for(let l=0;l<P.LV.length;l++){ const code='A-'+String(c+1).padStart(2,'0')+'-'+(l+1);
    const r={kind:'rack',id:s.id+'-R'+code,siteId:s.id,code,col:c,level:l,x:P.cols[c],z:P.zB,y:P.LV[l],role:l===0?'pick':'reserve',palletId:null,reserved:false,
      spot:{x:P.cols[c],z:P.zB+1.18,face:Math.PI},pre:{x:P.cols[c],z:P.zB+1.18+0.8,face:Math.PI}};
    relate(r,'data','pallets','palletId'); Object.defineProperty(r,'occupied',{enumerable:false,get(){return !!this.palletId;}});
    Store.add('racks',r); s.racks.push(r);
    if(l===0||RR()<0.5){ const p=newPallet(s,RR,RR()<0.15?'crate':'box',l?undefined:2,{type:'rack',id:r.id}); if(!l) p.qty=40+Math.floor(RR()*80); if(!rkFits(s,r,p)) p.layers=2; r.palletId=p.id; } } }
/* palet muat di bawah atap? ruang bersih di atas balok = H - PH - tinggi balok (BGR-01 hanya ±1 m di level teratas) */
const palletH=p=>(0.16+(p.layers||2)*0.505)*0.74;
function rkFits(s,r,p){ return !p||s.H-PH-r.y-0.12>=palletH(p); }
function rackCrew(s){ if(!s.rk) return; const RR=rng(s.idx*977+97), P=rackPlan(s), h=P.home;
  const f={kind:'forklift',id:s.id+'-RT1',siteId:s.id,short:'RT-01',role:'reach',task:'Siaga di stasiun',charging:false,battery:55+Math.floor(RR()*40),carryingPalletId:null,
    lift:0.03,pos:P2(h.x,h.z),heading:h.face,v:0,moves:4+Math.floor(RR()*14),restIdx:s.forks.length,
    acc:1.3,dec:2.4,vmax:2.0,path:null,s:0,circ:FORK_CIRC,solid:true,q:[],liftGoal:0.03,span:null,idleT:0,curv:0};
  relate(f,'site','sites','siteId'); hidden(f,'spot',h); hidden(f,'drivers',{pagi:pick(WORKERS,RR),malam:pick(WORKERS,RR)}); hidden(f,'paceMul',{cold:0.85}[s.profile]||1); hidden(f,'shiftNow','pagi');
  s.forks.push(Store.add('forklifts',f)); s.rk.rt=f;
  P.pack.forEach((k,i)=>{ const p=personRecord(s,RR,'Picker',{plan:'orderpick',ri:0,y:PH,start:{x:k.stand.x,z:k.stand.z,h:k.stand.h},look:{vest:0xF26B1D,hat:0xF6C40A,clip:true}});
    hidden(p,'pack',i); hidden(p,'zw',false); hidden(p,'box',null); }); s.rk.pick=s.people.filter(q=>q.plan==='orderpick'); }

/* ---------- v50: mesin di dalam gudang (tabel Store `machines`) ----------
   Stretch wrapper: meja putar di bawah tiap meja packing gudang ber-rak. Sorter paket: hanya DC (lihat sortPlan). */
function machineRecord(s,type,key,code,name,o){ const m={kind:'machine',id:s.id+'-'+key,siteId:s.id,type,code,name,...o};
  relate(m,'site','sites','siteId'); if(!s.machines) hidden(s,'machines',[]); s.machines.push(m); return Store.add('machines',m); }
/* Sorter paket linear (pop-up wheel sorter) di pita depan DC, dekat dinding depan, di timur meja label.
   Paket diletakkan operator induksi di ujung barat konveyor → lewat gerbang pindai (DWS: dimensi, berat, label) → roda pembelok
   naik di jalur tujuannya → meluncur ke karung di rak karung (sisi utara) → karung penuh diikat petugas karung dan dimasukkan ke rol kontainer.
   Paket yang labelnya tidak terbaca, atau karung tujuannya penuh, terus ke ujung timur (bak no-read) lalu dipindai manual dan diinduksi ulang.
   Koordinat lokal site; konveyor sejajar sumbu x di zB. */
const SORT_DEST=[{code:'JKT-T',name:'Jakarta Timur',w:0.24,col:0xE5484D},{code:'BKS',name:'Bekasi',w:0.2,col:0x2E5BFF},{code:'KRW',name:'Karawang',w:0.12,col:0x178A55},
  {code:'BGR',name:'Bogor',w:0.16,col:0xF6C40A},{code:'DPK',name:'Depok',w:0.14,col:0x7C3AED},{code:'TNG',name:'Tangerang',w:0.14,col:0xF26B1D}];
const SORT_V=1.5, SACK_CAP=40, CAGE_CAP=12;
function sortPlan(s){ if(s.sp) return s.sp; const zB=s.fz-1.1, walk=zB-1.72;
  hidden(s,'sp',{zB,walk,x0:-0.45,x1:8.25,top:0.95,scan:1.75,ind:[{x:0.15},{x:1.0}],indZ:zB-0.68,binZ:zB-1.48,
    ch:SORT_DEST.map((d,i)=>({i,x:2.55+i*0.98})),sackZ:zB-1.02,rej:{x:8.6,z:zB+0.05},
    cage:[{x:1.85,z:walk+0.17,stand:{x:2.55,z:walk+0.12,h:-Math.PI/2}},{x:8.95,z:zB-1.0,stand:{x:8.3,z:zB-1.0,h:Math.PI/2}}],
    rejStand:{x:8.3,z:zB-0.55,h:0.7},hmi:{x:-0.95,z:zB-0.5},rest:[{x:-1.05,z:walk-0.38,h:0.4},{x:-0.35,z:walk-0.38,h:-0.3}]}); return s.sp; }
function buildSorter(s){ const P=sortPlan(s);
  const m=machineRecord(s,'sorter','SRT1','SRT-01','Sorter paket',{x:(P.x0+P.x1)/2,z:P.zB,running:true});
  hidden(s,'so',{m,belt:[],seq:0,sacks:SORT_DEST.map(()=>({n:0,inb:0,full:false,claim:null})),cage:[0,0],inducted:0,sorted:0,rejects:0,noread:0,pend:0,retry:0,
    sacksDone:0,sent:0,rec:[],log:[]});
  /* isi awal karung (stabil, dari rng site, bukan RAND) */
  const RR=rng(s.idx*977+131); s.so.sacks.forEach(k=>{ k.n=Math.floor(RR()*SACK_CAP*0.7); }); s.so.cage=[Math.floor(RR()*5),Math.floor(RR()*5)]; }
/* v52: petugas kebersihan per gudang (area kantin & tempat sampah terpilah). RNG sendiri supaya nama pekerja lain tetap */
function cleanCrew(s){ if(s.kind!=='site') return; const RR=rng(s.idx*977+313), C=canteen(s);
  personRecord(s,RR,'Petugas kebersihan',{plan:'clean',y:GY,start:{x:C.x+2.6,z:C.z+3.0,h:0},look:{vest:0x0F766E,hat:0x0F766E}}); }
/* ---------- v60: kuli angkut (bongkar karung manual) ----------
   Truk bak kayu terbuka (kelas `bak`) membawa karung (semen/beras), bukan palet. Dua kuli naik ke bak lewat tangga platform timur,
   memindah karung satu per satu ke palet kosong di ujung belakang bak (10 karung = 1 palet), lalu forklift dock mengambil palet itu dari bak
   seperti palet biasa dan menaruhnya di staging.
   Koordinat lokal site. Pos kuli = bangku di tanah sebelah timur platform, dekat tangga (xs1+0,6). */
const KULI_SITE={general:1,dc:1}, KULI_N=10;
function kuliGeo(s){ if(s.kg) return s.kg; const zE=s.zE;
  hidden(s,'kg',{sx:s.xs1+0.6,zBot:zE-1.9,zTop:zE-0.3,zBand:zE-0.45,zIn:zE+0.6,padZ:zE+0.5,zDrop:zE+1.21,zWait:zE+1.35,zSafe:zE+1.3,xe:s.xs1-0.45,
    seats:[{x:s.W/2+2.7,z:s.fz+0.95,h:0},{x:s.W/2+3.5,z:s.fz+0.95,h:0}]}); return s.kg; }
function kuliCrew(s){ if(s.kind!=='site'||!KULI_SITE[s.profile]) return; const RR=rng(s.idx*977+421), G=kuliGeo(s);
  const t=s.trucks[s.bayCount+3]; if(t){ t.cls='bak'; t.circ=truckCirc(t); }   /* satu truk bak per gudang: truk aktif terakhir (tidak ikut seedDocks) */
  hidden(s,'kl',{crew:[],t:null,k:-1,left:0,hand:0,n:0,pad:null,span:null,hold:new Set(),sacks:0,pallets:0,trucks:0});
  G.seats.forEach((st,i)=>{ const p=personRecord(s,RR,'Kuli angkut',{plan:'kuli',y:GY,start:{x:st.x,z:st.z,h:st.h},look:{vest:0x9C4A2F,hat:0x1B1B1B,civ:true,clip:false}});
    hidden(p,'kl',{i,at:'home',carry:false,claim:false,st:0,tid:null}); s.kl.crew.push(p); }); }
function sortCrew(s){ const O=s.so; if(!O) return; const RR=rng(s.idx*977+146), P=s.sp;
  P.ind.forEach((d,i)=>{ const p=personRecord(s,RR,'Operator induksi',{plan:'sortind',y:PH,start:{x:d.x,z:P.indZ,h:0},look:{vest:0x7C3AED,hat:0xFFFFFF,clip:false}}); hidden(p,'ind',i); });
  [0,1].forEach(i=>{ const c=P.cage[i].stand, p=personRecord(s,RR,'Petugas karung',{plan:'sortsack',y:PH,start:{x:c.x,z:c.z,h:c.h},look:{vest:0x7C3AED,hat:0xFFFFFF,clip:true}}); hidden(p,'sk',i); hidden(p,'carry',null); });
  O.ops=s.people.filter(q=>q.plan==='sortind'||q.plan==='sortsack'); }

/* ---------- v49: lantai cross-dock ----------
   Lajur satu arah (berlawanan jarum jam bila dilihat dari atas): lorong selatan zJ ke timur, lorong utara zN ke barat.
   Slot pintu (pallet tepat di balik pintu bay) dilayani forklift dock dari luar dan pallet jack dari lorong selatan.
   Baris L (utara lorong selatan): lajur terima di belakang bay bongkar, lajur muat di belakang bay muat. Baris N (selatan lorong utara): lajur tunda.
   Dua pallet jack listrik memindah palet: pintu masuk → lajur muat (atau lajur terima/tunda bila penuh) → pintu keluar. */
const JACK_CIRC=[{z:1.2,r:0.45},{z:0.35,r:0.45},{z:-0.35,r:0.45}];
function xdPlan(s){ if(s.xp) return s.xp; const W=s.W, fz=s.fz, zD=fz-1.48, zJ=zD-1.18, zL=zJ-1.18, zN=zL-2.41;   /* pintu: forklift dock berhenti di z=fz-0,3 supaya badannya bebas dari koridor dock (zc) */
  hidden(s,'xp',{zD,zJ,zL,zN,zNr:zN+1.18,zP:-fz+1.9,xW:-W/2+1.6,xE:W/2-1.6,homes:[-3.6,3.6],desk:{x:-W/2+2.1,z:-s.fz+0.75}}); return s.xp; }
function xdSlot(s,code,label,role,x,z,ln,face,bay,door){
  const sl={kind:'slot',id:s.id+'-S'+code,siteId:s.id,code,label,row:3,inner:true,xd:true,role,bay,x,z,palletId:null,reserved:false,
    spot:door?{x,z:s.xp.zD+1.18,face:Math.PI}:null,ln,jspot:{x,z:ln==='S'?s.xp.zJ:s.xp.zN,face}};
  relate(sl,'data','pallets','palletId'); Object.defineProperty(sl,'occupied',{enumerable:false,get(){return !!this.palletId;}});
  Store.add('slots',sl); s.islots.push(sl); return sl; }
function buildXd(s){ const P=xdPlan(s), RR=rng(s.idx*977+71), h=Math.ceil(s.bays.length/2); hidden(s,'islots',[]);
  hidden(s,'xd',{door:[],lane:{},recv:{},buf:[],moved:0,direct:0,log:[]});
  for(const b of s.bays){ const inb=b.i<h; s.xd.door[b.i]=xdSlot(s,(inb?'PM':'PK')+(b.i+1),inb?`Pintu ${b.label}`:`Pintu ${b.label}`,inb?'in':'out',b.x,P.zD,'S',0,b.i,true);
    const L=(inb?s.xd.recv:s.xd.lane)[b.i]=[]; [-1.2,0,1.2].forEach((dx,k)=>L.push(xdSlot(s,(inb?'R':'L')+(b.i+1)+'-'+(k+1),inb?`Lajur terima ${b.label}`:`Lajur muat ${b.label}`,inb?'recv':'lane',b.x+dx,P.zL,'S',Math.PI,b.i,false))); }
  for(let x=-9.6,k=1;x<=9.61;x+=1.6,k++) s.xd.buf.push(xdSlot(s,'TD-'+String(k).padStart(2,'0'),'Lajur tunda','buf',Math.round(x*100)/100,P.zNr,'N',0,null,false));
  for(const sl of s.islots){ if(sl.spot) continue; if(RR()<(sl.role==='buf'?0.35:0.45)){ const p=newPallet(s,RR,RR()<0.2?'crate':RR()<0.2?'white':'box',undefined,{type:'slot',id:sl.id}); sl.palletId=p.id; } } }
function xdCrew(s){ if(!s.xd) return; const RR=rng(s.idx*977+97), P=s.xp;
  P.homes.forEach((hx,i)=>{ const f={kind:'forklift',id:s.id+'-PJ'+(i+1),siteId:s.id,short:'PJ-0'+(i+1),role:'jack',task:'Siaga di parkir',charging:false,battery:60+Math.floor(RR()*35),carryingPalletId:null,
      lift:0.03,pos:P2(hx,P.zP),heading:Math.PI,v:0,moves:5+Math.floor(RR()*12),restIdx:s.forks.length,
      acc:1.1,dec:2.2,vmax:1.75,path:null,s:0,circ:JACK_CIRC,solid:true,q:[],liftGoal:0.03,span:null,idleT:0,curv:0};
    relate(f,'site','sites','siteId'); hidden(f,'spot',{x:hx,z:P.zP,face:Math.PI}); hidden(f,'home',{x:hx,z:P.zP}); hidden(f,'drivers',{pagi:pick(WORKERS,RR),malam:pick(WORKERS,RR)}); hidden(f,'paceMul',1); hidden(f,'shiftNow','pagi');
    s.forks.push(Store.add('forklifts',f)); });
  s.xd.jacks=s.forks.filter(f=>f.role==='jack');
  const d=P.desk; personRecord(s,RR,'Petugas sortir',{plan:'xdcheck',y:PH,start:{x:d.x,z:d.z+0.75,h:Math.PI},look:{vest:0x8BD12A,hat:0xFFFFFF,clip:true}}); }

/* ---------- v49: hub robotik goods-to-person ----------
   Rak robot (pod) disimpan di grid. Robot pengangkat bergerak di lajur cincin satu arah: lajur depan F (z=0) ke timur, lajur belakang B ke barat.
   Tiap pod menempel pada salah satu lajur: baris P1 & P2 dilayani dari B, P3 dari F. Stasiun di selatan lajur F: dua stasiun petik, satu stasiun isi ulang. */
const DRIVE_CIRC=[{z:0,r:0.55}];
function gtpPlan(s){ if(s.gp) return s.gp; const c=1.25, zF=0, zB=-3.75;
  hidden(s,'gp',{c,zF,zB,xW:-12.5,xE:12.5,rows:{P1:{z:-5.0,ln:'B',face:Math.PI},P2:{z:-2.5,ln:'B',face:0},P3:{z:-1.25,ln:'F',face:Math.PI}},cols:Array.from({length:19},(_,k)=>Math.round((-11.25+k*c)*100)/100),stZ:1.4,
    stations:[{kind:'pick',xin:-7.5},{kind:'pick',xin:-1.25},{kind:'decant',xin:5.0}]}); return s.gp; }
function buildGtp(s){ const P=gtpPlan(s), RR=rng(s.idx*977+71), items=s.inv.filter(i=>!i.extra);
  hidden(s,'gtp',{pods:[],bots:[],chargers:[],st:[],lines:0,orders:0,units:0,decants:0,ordSeq:0,log:[]}); let n=0;
  for(const [row,R] of Object.entries(P.rows)) P.cols.forEach((x,k)=>{
    if(row==='P1'&&(k<3||k>15)){ s.gtp.chargers.push({x,z:R.z,ln:'B',face:R.face,bot:null}); return; }
    const it=items[Math.floor(RR()*items.length)]||{name:'Kardus Lipat (M)',col:0xC8925A}, code='R-'+String(++n).padStart(2,'0');
    const pd={kind:'pod',id:s.id+'-'+code,siteId:s.id,code,row,col:k,item:it.name,col2:it.col,qty:8+Math.floor(RR()*34),cap:48,x,z:R.z,home:{x,z:R.z,ln:R.ln,face:R.face},reserved:false,carriedBy:null};
    Store.add('pods',pd); s.gtp.pods.push(pd); });
  P.stations.forEach((d,i)=>s.gtp.st.push({i,kind:d.kind,xin:d.xin,xout:d.xin+1.6,cx:d.xin+0.8,cz:P.stZ,cur:null,q:[],t0:0,need:0,order:null,op:null,label:d.kind==='pick'?`Stasiun petik ${i+1}`:'Stasiun isi ulang'})); }
function gtpCrew(s){ const G=s.gtp; if(!G) return; const RR=rng(s.idx*977+97);
  G.chargers.forEach((c,i)=>{ const f={kind:'forklift',id:s.id+'-RB'+(i+1),siteId:s.id,short:'RB-0'+(i+1),role:'drive',task:'Mengisi daya',charging:false,battery:55+Math.floor(RR()*40),carryingPalletId:null,
      lift:0,pos:P2(c.x,c.z),heading:c.face,v:0,moves:8+Math.floor(RR()*20),restIdx:s.forks.length,
      acc:1.5,dec:2.6,vmax:1.5,path:null,s:0,circ:DRIVE_CIRC,solid:true,q:[],liftGoal:0,span:null,idleT:0,curv:0};
    relate(f,'site','sites','siteId'); hidden(f,'spot',{x:c.x,z:c.z,face:c.face}); hidden(f,'home',c); hidden(f,'drivers',{pagi:'Otonom',malam:'Otonom'}); hidden(f,'paceMul',1); hidden(f,'shiftNow','pagi'); hidden(f,'job',null);
    c.bot=f; s.forks.push(Store.add('forklifts',f)); G.bots.push(f); });
  for(const st of G.st){ st.op=personRecord(s,RR,st.kind==='pick'?'Operator petik':'Operator isi ulang',{plan:'gtp',y:PH,start:{x:st.cx,z:st.cz+1.25,h:Math.PI},look:{vest:0x2E5BFF,hat:0xFFFFFF,clip:false}}); hidden(st.op,'station',st.i); } }

function populateSite(s){
  const R=s.R, W=s.W, fz=s.fz, cx=s.gx*PX, cz=s.gz*PZ;
  for(let i=0;i<s.bayCount+4;i++){ const t=truckRecord(s,'TRK-'+(3104+i*59+s.idx*97),CARRIERS[(i+s.idx)%CARRIERS.length],R); t.wait=0.3+i*4; }
  for(let i=0;i<2;i++){ const t=truckRecord(s,'TRK-'+(4705+i*11+s.idx*23),CARRIERS[(i+1+s.idx)%CARRIERS.length],R);
    t.state='parked'; t.solid=true; t.pos.set(W/2+9+i*2.8,0,fz+2); t.heading=0; const sh=newShipment(s,t,'load'); t.shipmentId=sh.id; }
  for(let i=0;i<s.forkCount;i++){ const sp=s.rest[i];
    const f={kind:'forklift',id:s.id+'-FL'+(i+1),siteId:s.id,short:'FL-0'+(i+1),task:'Siaga di stasiun',charging:false,battery:45+Math.floor(R()*50),carryingPalletId:null,
      lift:0.03,pos:P2(sp.x,sp.z),heading:sp.face,v:0,moves:6+Math.floor(R()*20),restIdx:i,
      acc:1.6,dec:2.6,vmax:2.2,path:null,s:0,circ:FORK_CIRC,solid:true,q:[],liftGoal:0.03,span:null,idleT:0,curv:0};
    relate(f,'site','sites','siteId'); hidden(f,'spot',sp); hidden(f,'drivers',{pagi:pick(WORKERS,R),malam:pick(WORKERS,R)}); hidden(f,'paceMul',{cold:0.85,robotic:1.12,crossdock:1.1}[s.profile]||1); hidden(f,'shiftNow','pagi'); s.forks.push(Store.add('forklifts',f)); }
  const L=cx-43.6-s.ox, Rr=cx+43.6-s.ox, zB=cz-31.6-s.oz, zF=cz+29-s.oz, route=[{x:L,z:zF},{x:L,z:zB},{x:Rr,z:zB},{x:Rr,z:zF}];
  hidden(s,'gate',{x:L+0.9,z:zF-2.2,post:{x:L-1.6,z:zF-2.2}});
  for(let i=0;i<3;i++){ const a=route[i], b=route[i+1], t=0.3+R()*0.4, dx=b.x-a.x, dz=b.z-a.z, l=Math.hypot(dx,dz);
    personRecord(s,R,'Petugas keamanan',{plan:'patrol',route,ri:i+1,y:0.08,start:{x:a.x+dx*t+dz/l*0.45,z:a.z+dz*t-dx/l*0.45,h:Math.atan2(dx,dz)},look:{vest:0x2E5BFF,hat:0xFFFFFF}}); }
  { const g=siteGate(s); personRecord(s,R,'Petugas gerbang',{plan:'gatekeeper',y:0.08,start:{x:g.home.x,z:g.home.z,h:Math.PI},look:{vest:0x2E5BFF,hat:0xFFFFFF,clip:true}}); }
  personRecord(s,R,'Pengawas dock',{plan:'supervisor',y:PH,start:{x:s.xd?(s.bays[Math.ceil(s.bays.length/2)-1].x+s.bays[Math.ceil(s.bays.length/2)].x)/2:s.bays[0].x,z:fz+0.34,h:0},look:{vest:0xF26B1D,hat:0xFFFFFF,clip:true}});
  const qc=personRecord(s,R,'Petugas QC',{plan:'qc',y:GY,start:{x:W/2+2.6,z:fz+2.3,h:0},look:{vest:0xF6C40A,hat:0xF6C40A,clip:true}});
  /* dua operator gudang di area timur (lihat PLANS.picker) */
  const pk1=personRecord(s,R,'Operator gudang',{plan:'picker',ri:0,y:GY,start:{x:W/2+10.4,z:fz-7.6,h:Math.PI},look:{vest:0xF26B1D,hat:0xF6C40A,clip:true}});
  const pk2=personRecord(s,R,'Operator gudang',{plan:'picker',ri:5,y:GY,start:{x:W/2+15.2,z:fz-4.2,h:-Math.PI/2},look:{vest:0xF26B1D,hat:0xF6C40A,clip:true}});
  /* v39: jadwal makan (kursi kantin & gelombang) + petugas kantin */
  for(const [p,seat,wave] of [[pk1,0,0],[qc,5,0],[pk2,2,1]]){ hidden(p,'lunchSeat',seat); hidden(p,'lunchWave',wave); }
  { const C=canteen(s); personRecord(s,R,'Petugas kantin',{plan:'canteen',y:GY,start:{x:C.staff[0].x,z:C.staff[0].z,h:Math.PI/2},look:{vest:0xF4F6FB,hat:0xE5484D}}); }
  rackCrew(s); xdCrew(s); gtpCrew(s); sortCrew(s); cleanCrew(s); kuliCrew(s); if(s.kind==='site') lockerGeo(s);
}
const SHIFT_UNIFORM={
  'Petugas keamanan':{pagi:{vest:0x2E5BFF,hat:0xFFFFFF},malam:{vest:0x1E2A55,hat:0x2E5BFF}},
  'Petugas gerbang':{pagi:{vest:0x2E5BFF,hat:0xFFFFFF},malam:{vest:0x1E2A55,hat:0x2E5BFF}},
  'Pengawas dock':{pagi:{vest:0xF26B1D,hat:0xFFFFFF},malam:{vest:0x8BD12A,hat:0xFFFFFF}},
  'Petugas QC':{pagi:{vest:0xF6C40A,hat:0xF6C40A},malam:{vest:0x8BD12A,hat:0xF6C40A}},
  'Petugas kebersihan':{pagi:{vest:0x0F766E,hat:0x0F766E},malam:{vest:0x115E59,hat:0x115E59}},
  'Kuli angkut':{pagi:{vest:0x9C4A2F,hat:0x1B1B1B},malam:{vest:0x3F5A4A,hat:0x1B1B1B}},
  'Petugas kantin':{pagi:{vest:0xF4F6FB,hat:0xE5484D},malam:{vest:0xF4F6FB,hat:0x7C3AED}},
  default:{pagi:{vest:0xF26B1D,hat:0xF6C40A},malam:{vest:0x8BD12A,hat:0xFFFFFF}}};
const PROFILE_UNIFORM={
  cold:{pagi:{vest:0x1E40AF,hat:0xFFFFFF},malam:{vest:0x13296B,hat:0x8BD12A}},
  dc:{pagi:{vest:0x7C3AED,hat:0xFFFFFF},malam:{vest:0x5B21B6,hat:0x8BD12A}},
  robotic:{pagi:{vest:0xE2E8F0,hat:0x2E5BFF},malam:{vest:0x334155,hat:0x2E5BFF}}};
const SHIFTS={pagi:{label:'Shift Pagi',hours:'06.00–18.00'},malam:{label:'Shift Malam',hours:'18.00–06.00'}};
function personRecord(site,R,role,o){
  const p={kind:'person',id:(site?site.id:'KOTA')+'-P'+(Store.all('people').length+1),siteId:site?site.id:null,name:pick(WORKERS,R),role,
    shift:'Pagi 06.00–18.00',doing:'Berjalan',pose:null,pos:P2(o.start.x,o.start.z),heading:o.start.h||0,v:0,y:o.y,
    acc:1.4,dec:2.6,vmax:1.0+R()*0.3,path:null,s:0,circ:PERSON_CIRC,solid:true,act:[],plan:o.plan,route:o.route,ri:o.ri||0,rd:1,lastBay:-1};
  hidden(p,'look',{...o.look,seed:R()*10,skin:pick([0xF0C29C,0xD9A57B,0xB9825A,0xE7B48D],R),pants:pick([0x2E3550,0x3B4462,0x2A2F3D],R)});
  if(site){ hidden(p,'names',{pagi:p.name,malam:pick(WORKERS.filter(n=>n!==p.name),R)}); hidden(p,'shiftNow','pagi');
    const U=(role!=='Petugas keamanan'&&role!=='Petugas gerbang'&&role!=='Petugas kantin'&&role!=='Petugas kebersihan'&&role!=='Kuli angkut'&&PROFILE_UNIFORM[site.profile])||SHIFT_UNIFORM[role]||SHIFT_UNIFORM.default; hidden(p,'uniform',{pagi:{...U.pagi,clip:o.look.clip},malam:{...U.malam,clip:o.look.clip}});
    hidden(p,'skins',{pagi:p.look.skin,malam:pick([0xF0C29C,0xD9A57B,0xB9825A,0xE7B48D],R)}); Object.assign(p.look,p.uniform.pagi); }
  if(site){ relate(p,'site','sites','siteId'); site.people.push(p); }
  return Store.add('people',p);
}

/* ---------- v51: pabrik pemasok di ujung timur jalan tol (koordinat dunia) ----------
   Sebagian truk bongkar tidak muncul dari ujung tol, tetapi dimuat dulu di dock pabrik ini lalu keluar lewat
   celah guardrail ke lajur barat tol. Lajur itu di timur titik muncul truk (x 620), jadi truk pabrik tidak
   berpapasan dengan arus lain saat bergabung; satu truk keluar pada satu waktu (`leaving`). */
/* v68: Kawasan Industri Citeureup = tiga pabrik berderet di selatan tol, dihubungkan Jl. Kawasan Industri (z = LINK.z)
   yang mengalir ke barat sampai Jl. Penghubung Pabrik. Geometri tiap pabrik sama dengan PBK-01: dock di x0−6,4,
   lajur keluar di x0−17. `items` = barang yang diproduksi (null = umum); pabrik hanya mengirim ke gudang yang menyimpan
   barang itu. `look` memilih bentuk gedung & warna asap corong (hanya tampilan). Koordinat dunia.
   v69: `line` nama lini produksi, `rate` palet/jam saat lini jalan, `fgCap` kapasitas gudang barang jadi, `forks` jumlah
   forklift muat (dock dibagi rata), `stop` jendela henti terjadwal [jam mulai, jam selesai, alasan]. */
const FACTORIES=[
  {id:'PBK-01',name:'Pabrik Pemasok Jagorawi',type:'Pabrik pemasok',address:'Jl. Raya Jagorawi Km 44, Citeureup',
    x0:668,x1:706,z0:-134,z1:-110,H:7.2,dockX:661.6,exitX:651,dz:[-130.5,-125.5,-120.5,-115.5],look:'umum',items:null,acc:'#0E7C4A',
    line:'Lini perakitan & pengemasan barang umum',rate:40,fgCap:32,forks:2,stop:[]},
  {id:'PBK-02',name:'Pabrik Semen Bukit Kapur',type:'Pabrik semen & bahan bangunan',address:'Kawasan Industri Citeureup Blok B',
    x0:740,x1:772,z0:-134,z1:-112,H:8.4,dockX:733.6,exitX:723,dz:[-130.5,-125.5,-120.5],look:'semen',items:['Semen 50 kg','Helm Proyek'],acc:'#5B6472',
    line:'Mesin pengantong semen (rotary packer) & palletizer',rate:24,fgCap:24,forks:1,stop:[[2,3,'Perawatan kiln & packer terjadwal']]},
  {id:'PBK-03',name:'Pabrik Pangan Sawah Segar',type:'Pabrik makanan & minuman',address:'Kawasan Industri Citeureup Blok C',
    x0:806,x1:838,z0:-134,z1:-112,H:7.6,dockX:799.6,exitX:789,dz:[-130.5,-125.5,-120.5],look:'pangan',items:['Air Mineral 24-pak','Botol Air 600ml','Kacang Polong Beku 10 kg','Beras 50 kg'],acc:'#C2410C',
    line:'Lini pengisian & pengemasan pangan',rate:32,fgCap:28,forks:1,stop:[[3,3.67,'Sanitasi lini (CIP)']]}];
const FACTORY_CONFIG=FACTORIES[0];
const KAWASAN={name:'Kawasan Industri Citeureup',x0:FACTORIES[0].exitX-6,x1:FACTORIES[FACTORIES.length-1].x1+14};   /* ujung timur Jl. Kawasan Industri */
/* dock di sisi barat gedung (menghadap kamera bawaan); truk datang lewat lajur timur halaman lalu mundur ke dock menghadap barat (v70), keluar maju ke barat lalu ke utara */
function createFactory(){ for(const C of FACTORIES){
  const F={kind:'factory',id:C.id,name:C.name,type:C.type,address:C.address,x0:C.x0,x1:C.x1,z0:C.z0,z1:C.z1,H:C.H,exitX:C.exitX,
    docks:C.dz.map((z,i)=>({code:'P'+(i+1),x:C.dockX,z,truckId:null,fid:C.id})),leaving:null,arriving:null,shipped:0,pallets:0,byClass:{}};
  hidden(F,'cfg',C); Store.add('factories',F); } }
/* ---------- toko / mal tujuan pengiriman (data) ---------- */
const STORE_CONFIG=[
  {id:'TK-01',name:'Segar Mart',type:'Supermarket',address:'Jl. Raya Bogor Km 32',gx:2,gz:0,W:14,D:10,H:5.2,color:'#16A34A'},
  {id:'TK-02',name:'Nusantara Plaza',type:'Mal',address:'Jl. Pajajaran No. 88',gx:-1,gz:1,W:22,D:12,H:8.5,color:'#7C3AED'}
];
function createStore(C,idx){
  const W=C.W,D=C.D,fz=D/2, cx=C.gx*PX, cz=C.gz*PZ, ox=cx+1.75, oz=cz+PZ/2-(fz+21.8);
  const s={kind:'store',id:C.id,name:C.name,type:C.type,address:C.address,color:C.color,idx:-1-idx,gx:C.gx,gz:C.gz,W,D,H:C.H,ox,oz,fz,
    zE:fz+3.4,zDock:fz+6.6,Zr:fz+19.6,zc:fz+1.5,xL:(cx-PX/2)-ox,xR:(cx+PX/2)-ox,xs0:-W/2-12,xs1:W/2+0.6,
    bounds:{xi0:cx-PX/2+ROAD/2+SW-ox,xi1:cx+PX/2-ROAD/2-SW-ox,zi0:cz-PZ/2+ROAD/2+SW-oz,zi1:cz+PZ/2-ROAD/2-SW-oz},
    receivedToday:4+Math.floor(RAND()*6),returnsToday:Math.floor(RAND()*4),stockDelta:0,putToday:0,outToday:0,arrivals:0,
    inv:[{name:'Barang retur',qty:0,col:'#E9EDF8'}]};
  for(const k of ['trucks','forks','people','bays','slots','holds','res','spans','rest']) hidden(s,k,[]);
  Store.add('stores',s);
  const d={kind:'dock',id:C.id+'-B1',siteId:s.id,label:'Dock toko',i:0,x:0,truckId:null,doorState:'closed',today:1,pos:P2(0,s.zDock)};
  relate(d,'truck','trucks','truckId'); relate(d,'site','stores','siteId'); s.bays.push(Store.add('docks',d));
  for(let c=0;c<3;c++) for(let row=0;row<2;row++){ const sx=-W/2-2.6-c*1.75, sz=row===0?fz-2.4:fz+5.0;
    const sl={kind:'slot',id:C.id+'-S'+(row?'B':'A')+(c+1),siteId:s.id,code:(row?'B':'A')+(c+1),row,x:sx,z:sz,palletId:null,reserved:false,spot:{x:sx,z:row===0?sz+1.18:sz-1.18,face:row===0?Math.PI:0}};
    relate(sl,'data','pallets','palletId'); Object.defineProperty(sl,'occupied',{enumerable:false,get(){return !!this.palletId;}});
    Store.add('slots',sl); s.slots.push(sl); }
  s.rest.push({x:-W/2-9.0,z:fz-0.4,face:Math.PI});
  for(let i=0;i<2;i++){ const sl=s.slots[i*2]; const p=newPallet(s,RAND,'white',1,{type:'slot',id:sl.id},{retur:true,item:'Retur kardus & palet kosong'}); sl.palletId=p.id; }
  const sp=s.rest[0];
  const f={kind:'forklift',id:s.id+'-FL1',siteId:s.id,short:'FL-T',task:'Siaga di stasiun',charging:false,battery:80,carryingPalletId:null,
    lift:0.03,pos:P2(sp.x,sp.z),heading:sp.face,v:0,moves:Math.floor(RAND()*8),restIdx:0,
    acc:1.6,dec:2.6,vmax:2.2,path:null,s:0,circ:FORK_CIRC,solid:true,q:[],liftGoal:0.03,span:null,idleT:0,curv:0};
  relate(f,'site','stores','siteId'); hidden(f,'spot',sp); s.forks.push(Store.add('forklifts',f));
  return s;
}
