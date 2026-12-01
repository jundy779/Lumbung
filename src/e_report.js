/* ==========================================================================
   v63 · LAPORAN PER GUDANG: PDF & EXCEL (.xlsx)
   Semua dibuat di browser tanpa pustaka:
   - PDF 1.4 tulisan tangan (Helvetica/Helvetica-Bold WinAnsi, logo JPEG dari kanvas), A4 tegak.
   - XLSX: ZIP tanpa kompresi + CRC32, gaya sel, sel gabung, freeze pane, autofilter,
     format bersyarat (data bar & skala warna), rumus total, logo PNG, siap cetak lanskap.
   Hanya MEMBACA Store, jadi simulasi & sidik jari tidak berubah.
   Teks lewat T() (mode Inggris), angka diformat id-ID lalu diubah T() seperti di UI.
   ========================================================================== */
const LP_C={ink:'17204A',ink2:'56608A',ink3:'8E96B6',line:'E4E8F4',soft:'F4F6FD',zebra:'F8F9FD',blue:'2E5BFF',blueS:'E8EEFF',blueL:'B9C8FF',navy:'1B2A6B',
  green:'178A55',greenS:'E1F5EA',amber:'B76E00',amberS:'FFF1D6',amberI:'8A5300',red:'C93C3C',redS:'FDE8E8',mut:'6B7491',mutS:'EEF0F6',white:'FFFFFF'};
const LP_TONE={ok:['green','greenS'],warn:['amber','amberS'],bad:['red','redS'],info:['blue','blueS'],mut:['mut','mutS']};
const lpTone=c=>LP_TONE[c]||LP_TONE.mut;
const lpNum=(v,d=0)=>v==null||!isFinite(v)?'–':Number(v).toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
const lpPct=(v,d=0)=>v==null||!isFinite(v)?'–':lpNum(v*100,d)+'%';
const lpFmt=(v,f,suf='')=>typeof v==='string'?v:v==null||!isFinite(v)?'–':(f==='%'?lpPct(v):f==='%1'?lpPct(v,1):f==='1'?lpNum(v,1):lpNum(v))+(suf?' '+T(suf):'');
const lpP2=x=>String(x).padStart(2,'0');
const lpClock=d=>lpP2(d.getHours())+(EN?':':'.')+lpP2(d.getMinutes());
const lpDay=d=>d.toLocaleDateString(EN?'en-GB':'id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const lpStamp=d=>`${d.getFullYear()}-${lpP2(d.getMonth()+1)}-${lpP2(d.getDate())}_${lpP2(d.getHours())}${lpP2(d.getMinutes())}`;

/* ---------- 1. data laporan (satu sumber untuk PDF & Excel) ---------- */
function lpData(s){
  const at=simNow(), N=siteNumbers(s), d=dockSummary(s)||{bays:[]}, k=kpiSummary(s)||{}, dk=s.metrics&&s.metrics.dk, nb=s.bays.length, half=Math.ceil(nb/2);
  const H=dk&&dk.h>=0?dk.h:Math.floor(Store.clock.hour);
  const hours=Array.from({length:24},(_,i)=>{ const h=(H+1+i)%24, hb=dk&&dk.hours[h], v=s.bays.map((b,j)=>dockHourPct(hb,j)), ok=v.filter(x=>x!=null);
    return {h,est:!!(hb&&hb.seed),cur:i===23,avg:ok.length?ok.reduce((a,x)=>a+x,0)/ok.length:null,v}; });
  const role=i=>s.profile==='crossdock'?(i<half?'Bongkar':'Muat'):'Muat & bongkar';
  const bays=s.bays.map((b,i)=>{ const x=d.bays[i]||{}; return {label:b.label,role:role(i),st:dockStatus(b),truck:b.truck?b.truck.id:'',occ:x.occupancyPct==null?null:x.occupancyPct/100,today:b.today||0,dwell:x.avgDwellMin}; });
  const RANK={docked:0,prep:1,reverse:1,pull:2,close:2,gate:3,yard_wait:3,approach:4,toll_in:5,inbound:5,factory:6,transfer:6,to_store:7,store_prep:7,store_reverse:7,store_docked:7,store_pull:7,store_close:7,leave:8,depart:8,toll_out:8,highway:9};
  const trucks=s.trucks.filter(t=>t.state!=='away'&&t.state!=='parked').sort((a,b)=>(RANK[a.state]??9)-(RANK[b.state]??9)||(a.id<b.id?-1:1)).map(t=>{
    const sh=t.shipmentId&&Store.get('shipments',t.shipmentId), C=tClass(t);
    return {id:t.id,st:truckStatus(t),cls:C.label,carrier:t.carrier.name,plate:t.plate,driver:t.driver,mode:t.mode==='load'?'Muat':'Bongkar',done:t.done||0,total:t.total||0,
      bay:t.bay&&t.bay.siteId===s.id?t.bay.label:'',dest:sh?(sh.direction==='inbound'?sh.origin:sh.destination)||'':'',dir:sh?(sh.direction==='inbound'?'Dari':'Ke'):'',ship:t.shipmentId||''}; });
  const pal=new Map(); for(const p of Store.tables.pallets.values()) if(p.siteId===s.id&&!(p.location&&p.location.type==='truck')) pal.set(p.item,(pal.get(p.item)||0)+1);
  const inv=s.inv.map(i=>({name:i.name,qty:i.qty,pal:pal.get(i.name)||0,extra:!!i.extra,
    st:i.extra?[/retur/i.test(i.name)?'Retur':'Titipan','info']:i.qty<STOCK_LOW?['Stok menipis','warn']:['Tersedia','ok']}));
  const ftype=f=>f.role==='reach'?'Reach truck':f.role==='jack'?'Pallet jack':f.role==='drive'?'Robot pembawa rak':s.profile==='robotic'?'AGV':'Forklift counterbalance';
  const forks=s.forks.map(f=>({id:f.short,type:ftype(f),st:forkStatus(f),bat:Math.round(f.battery)/100,moves:f.moves||0,task:f.task||''}));
  const SEV={crit:['Kritis','bad'],warn:['Waspada','warn'],info:['Info','info']}, so={crit:0,warn:1,info:2};
  const alerts=[...ALERTS.values()].filter(a=>a.siteId===s.id&&(a.state==='open'||a.state==='done')).sort((a,b)=>(so[a.sev]??2)-(so[b.sev]??2)||b.seq-a.seq)
    .map(a=>({sev:SEV[a.sev]||SEV.info,title:a.title||'',detail:a.detail||'',state:a.state==='done'?(a.doneLabel||'Ditindaklanjuti'):'Terbuka'}));
  const events=Store.events.filter(e=>e.siteId===s.id).slice(0,30).map(e=>({t:e.t,text:e.text,color:String(e.color||'#2E5BFF').replace('#','').slice(0,6)}));
  const ot=ontimeNow(s), cap=s.tgate?s.tgate.cap:0, parked=s.trucks.filter(t=>t.state==='parked').length;
  const kpis=[
    {label:'Stok tersedia',val:N.stock,f:'n',unit:'unit',sub:`${lpPct(N.stock/s.capacity)} dari kapasitas ${lpNum(s.capacity)}`,bar:N.stock/s.capacity},
    {label:'Bay sibuk',val:N.busy,f:'n',unit:`/ ${nb}`,sub:`${N.docked} truk sedang di dock`,bar:N.busy/Math.max(1,nb)},
    {label:'Truk tiba hari ini',val:s.arrivals||0,f:'n',unit:'truk',sub:`${N.arriving} menuju dock · ${N.waiting} di gerbang`},
    {label:'Truk keluar hari ini',val:s.outToday||0,f:'n',unit:'truk',sub:`${trucks.filter(t=>t.mode==='Muat').length} truk muat aktif`},
    {label:'Put-away hari ini',val:s.putToday||0,f:'n',unit:'palet',sub:`${N.staged} palet di staging`},
    {label:'Okupansi dock',val:d.occupancyPct==null?null:d.occupancyPct/100,f:'%',sub:`rata-rata ${d.windowMin||0} menit terakhir`,bar:d.occupancyPct==null?null:d.occupancyPct/100},
    {label:'Tunggu di gerbang',val:d.medianWaitMin,f:'1',unit:'mnt',sub:d.waitSamples?`median · p90 ${lpNum(d.p90WaitMin,1)} mnt · ${d.waitSamples} truk`:'belum ada truk tercatat'},
    {label:'Tepat waktu',val:ot/100,f:'%1',est:true,sub:'perkiraan · demo'}];
  const box1=[{l:'Truk di lokasi',v:N.onsite,f:'n'},{l:'Di dock',v:N.docked,f:'n'},{l:'Menuju dock',v:N.arriving,f:'n'},
    {l:'Gerbang & area tunggu',v:cap?`${N.waiting} / ${cap}`:N.waiting,f:'n'},{l:'Check-in gerbang hari ini',v:s.tgate?s.tgate.checked||0:null,f:'n'},{l:'Truk parkir',v:parked,f:'n'}];
  const box2=[{l:'Shift',v:(SHIFTS[s.shiftNow||'pagi']||SHIFTS.pagi).label},{l:'Pekerja bertugas',v:s.people.length,f:'n'},{l:'Forklift bekerja',v:`${N.working} / ${s.forks.length}`},
    {l:'Palet di staging',v:`${N.staged} / ${s.slots.length}`}];
  const W=(typeof rackSummary==='function'&&rackSummary(s))||null, X=(typeof xdSummary==='function'&&xdSummary(s))||null, G=(typeof gtpSummary==='function'&&gtpSummary(s))||null;
  if(W) box2.push({l:'Lokasi rak terisi',v:W.occupancyPct/100,f:'%'}); else if(X) box2.push({l:'Lantai cross-dock terisi',v:X.occupancyPct/100,f:'%'}); else if(G) box2.push({l:'Isi pod rata-rata',v:G.podFillPct/100,f:'%'});
  if(s.kl) box2.push({l:'Karung dibongkar kuli hari ini',v:s.kl.sacks||0,f:'n'});
  const box3=[];
  switch(s.profile){
    case 'cold': box3.push({l:'Suhu ruang',v:k.roomTempC,f:'1',suf:'°C'},{l:'Batas aman',v:`${lpNum(KPI_COLD.lo)} s/d ${lpNum(KPI_COLD.hi)} °C`},{l:'Pintu dock terbuka',v:`${k.doorsOpen||0} / ${nb}`}); break;
    case 'crossdock': box3.push({l:'Transit median',v:k.medianTransitMin,f:'1',suf:'mnt'},{l:'Sampel palet transit',v:k.samples||0,f:'n'}); if(X) box3.push({l:'Palet dipindah pallet jack',v:X.palletMoves||0,f:'n'}); break;
    case 'dc': box3.push({l:'Paket per jam',v:k.packagesPerHour||0,f:'n'},{l:'Jendela ukur',v:k.windowMin||0,f:'n',suf:'mnt'}); if(s.so) box3.push({l:'Paket disortir',v:s.so.sorted||0,f:'n'},{l:'Karung terkirim',v:s.so.sent||0,f:'n'}); break;
    case 'robotic': box3.push({l:'Utilisasi AGV',v:k.agvUtilPct==null?null:k.agvUtilPct/100,f:'%'}); if(G) box3.push({l:'Baris pesanan diambil',v:G.linesPicked||0,f:'n'},{l:'Pesanan selesai',v:G.ordersCompleted||0,f:'n'},{l:'Robot sibuk',v:`${G.driveUnitsBusy} / ${G.driveUnits}`}); break;
    default: box3.push({l:'Rata-rata di dock',v:k.avgDockDwellMin,f:'1',suf:'mnt'},{l:'Sampel truk',v:k.samples||0,f:'n'}); if(W) box3.push({l:'Pesanan dikemas',v:W.ordersPacked||0,f:'n'},{l:'Baris diambil',v:W.linesPicked||0,f:'n'}); }
  const shift=(SHIFTS[s.shiftNow||'pagi']||SHIFTS.pagi);
  return {s,at,id:s.id,name:T(s.name),type:s.type,address:T(s.address),profile:s.profile,shift,kpis,box1,box2,box3,dock:d,hours,bays,trucks,inv,forks,alerts,events,nb,seed:SEED};
}
/* teks yang dipakai berulang */
const lpTitle=()=>T('Laporan Operasional Gudang');
const lpNote=()=>T('Data simulasi demo Lumbung, bukan data operasional nyata. Nilai bertanda * adalah perkiraan.');
const lpFooter=()=>'Lumbung · PT Fusionify Digital Store · lumbung.fusionify.id';
const lpWhen=D=>`${lpDay(D.at)} · ${T('Pukul')} ${lpClock(D.at)} WIB`;

/* ---------- 2. PDF ---------- */
const LP_HW=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,556,222,556,333,1000,556,556,333,1000,667,333,1000,556,611,556,556,222,222,333,333,350,556,1000,333,1000,500,333,944,556,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500];
const LP_HB=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,556,278,556,500,1000,556,556,333,1000,667,333,1000,556,611,556,556,278,278,500,500,350,556,1000,333,1000,556,333,944,556,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556];
const LP_WIN={'€':0x80,'‚':0x82,'„':0x84,'…':0x85,'‰':0x89,'‘':0x91,'’':0x92,'“':0x93,'”':0x94,'•':0x95,'–':0x96,'—':0x97,'™':0x99};
const LP_SUB={'→':'->','←':'<-','≥':'>=','≤':'<=','✓':'v','✕':'x','−':'-','↓':'v','↑':'^','≈':'~',' ':' ',' ':' ','​':''};
/* teks → byte WinAnsi (satu karakter JS = satu byte) */
function lpWin(s){ let o=''; for(const ch of String(s??'')){ if(LP_SUB[ch]!=null){ o+=LP_SUB[ch]; continue; } const c=ch.codePointAt(0);
  if((c>=32&&c<127)||(c>=160&&c<256)) o+=ch; else if(LP_WIN[ch]) o+=String.fromCharCode(LP_WIN[ch]); else if(c===9||c===10||c===13) o+=' '; else o+='?'; } return o; }
const lpWid=(w,b,sz)=>{ const t=b?LP_HB:LP_HW; let a=0; for(let i=0;i<w.length;i++){ const c=w.charCodeAt(i); if(c>=32) a+=t[c-32]||556; } return a*sz/1000; };
function lpCut(w,b,sz,max){ if(lpWid(w,b,sz)<=max) return w; const e='\x85'; let lo=0, hi=w.length; while(lo<hi){ const m=(lo+hi+1)>>1; if(lpWid(w.slice(0,m).trimEnd()+e,b,sz)<=max) lo=m; else hi=m-1; } return w.slice(0,lo).trimEnd()+e; }
function lpWrap(w,b,sz,max){ const out=[]; let line=''; for(const word of w.split(' ')){ const t=line?line+' '+word:word; if(lpWid(t,b,sz)<=max||!line) line=t; else { out.push(line); line=word; } } if(line) out.push(line); return out.map(l=>lpCut(l,b,sz,max)); }
const lpEscP=w=>w.replace(/[\\()]/g,m=>'\\'+m);
/* logo → JPEG (latar putih); null bila gambar belum siap */
function lpLogoJpeg(px=160){ try{ if(typeof LOGO_IMG==='undefined'||!LOGO_IMG.complete||!LOGO_IMG.naturalWidth) return null;
  const c=document.createElement('canvas'); c.width=c.height=px; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,px,px); x.drawImage(LOGO_IMG,0,0,px,px);
  const u=c.toDataURL('image/jpeg',0.92); return {w:px,h:px,data:atob(u.slice(u.indexOf(',')+1))}; }catch(_){ return null; } }

function lpPdf(D){
  const W=595.28, H=841.89, M=40, CW=W-2*M, BOT=H-52, pages=[], f2=v=>+v.toFixed(2), Y=v=>f2(H-v);
  const hexRGB=h=>[0,2,4].map(i=>+(parseInt(h.slice(i,i+2),16)/255).toFixed(3)).join(' ');
  let c=null, y=0;
  const fill=h=>c.push(hexRGB(LP_C[h]||h)+' rg'), strokeC=h=>c.push(hexRGB(LP_C[h]||h)+' RG');
  const rect=(x,yy,w,h,fc,sc,lw=0.6)=>{ if(fc) fill(fc); if(sc){ strokeC(sc); c.push(lw+' w'); } c.push(`${f2(x)} ${Y(yy+h)} ${f2(w)} ${f2(h)} re ${fc&&sc?'B':fc?'f':'S'}`); };
  const rrect=(x,yy,w,h,r,fc,sc,lw=0.6)=>{ r=Math.min(r,w/2,h/2); const k=0.5523*r, X0=x, X1=x+w, B=H-yy-h, T_=H-yy; if(fc) fill(fc); if(sc){ strokeC(sc); c.push(lw+' w'); }
    c.push([`${f2(X0+r)} ${f2(B)} m`,`${f2(X1-r)} ${f2(B)} l`,`${f2(X1-r+k)} ${f2(B)} ${f2(X1)} ${f2(B+r-k)} ${f2(X1)} ${f2(B+r)} c`,`${f2(X1)} ${f2(T_-r)} l`,
      `${f2(X1)} ${f2(T_-r+k)} ${f2(X1-r+k)} ${f2(T_)} ${f2(X1-r)} ${f2(T_)} c`,`${f2(X0+r)} ${f2(T_)} l`,`${f2(X0+r-k)} ${f2(T_)} ${f2(X0)} ${f2(T_-r+k)} ${f2(X0)} ${f2(T_-r)} c`,
      `${f2(X0)} ${f2(B+r)} l`,`${f2(X0)} ${f2(B+r-k)} ${f2(X0+r-k)} ${f2(B)} ${f2(X0+r)} ${f2(B)} c h`,fc&&sc?'B':fc?'f':'S'].join(' ')); };
  const line=(x1,y1,x2,y2,col,lw=0.5,dash)=>{ strokeC(col); c.push(`${lw} w${dash?` [${dash}] 0 d`:''} ${f2(x1)} ${Y(y1)} m ${f2(x2)} ${Y(y2)} l S${dash?' [] 0 d':''}`); };
  const circ=(cx,cy,r,col)=>{ const k=0.5523*r, X=cx, Yc=H-cy; fill(col); c.push(`${f2(X+r)} ${f2(Yc)} m ${f2(X+r)} ${f2(Yc+k)} ${f2(X+k)} ${f2(Yc+r)} ${f2(X)} ${f2(Yc+r)} c ${f2(X-k)} ${f2(Yc+r)} ${f2(X-r)} ${f2(Yc+k)} ${f2(X-r)} ${f2(Yc)} c ${f2(X-r)} ${f2(Yc-k)} ${f2(X-k)} ${f2(Yc-r)} ${f2(X)} ${f2(Yc-r)} c ${f2(X+k)} ${f2(Yc-r)} ${f2(X+r)} ${f2(Yc-k)} ${f2(X+r)} ${f2(Yc)} c f`); };
  /* teks: s mentah (akan di-WinAnsi-kan), y = garis dasar */
  const text=(str,x,yy,o={})=>{ const sz=o.sz||9, b=!!o.b; let w=lpWin(str); if(o.max) w=lpCut(w,b,sz,o.max); if(!w) return 0; const tw=lpWid(w,b,sz)+(o.cs?o.cs*w.length:0);
    const xx=o.al==='r'?x-tw:o.al==='c'?x-tw/2:x; c.push(`BT /${b?'F2':'F1'} ${sz} Tf ${hexRGB(LP_C[o.col]||o.col||LP_C.ink)} rg${o.cs?` ${o.cs} Tc`:''} ${f2(xx)} ${Y(yy)} Td (${lpEscP(w)}) Tj${o.cs?' 0 Tc':''} ET`); return tw; };
  const pill=(str,x,yy,tone,al='l',sz=7.2)=>{ const [fg,bg]=lpTone(tone), w=lpWin(T(str)), tw=lpWid(w,true,sz)+10, xx=al==='r'?x-tw:x;
    rrect(xx,yy-sz-2.4,tw,sz+5.2,(sz+5.2)/2,bg); text(T(str),xx+5,yy,{sz,b:true,col:fg}); return tw; };
  const logo=lpLogoJpeg();
  const newPage=(first)=>{ c=[]; pages.push(c); if(first){ y=0; return; }
    text(`Lumbung · ${lpTitle()} · ${D.id} ${D.name}`,M,30,{sz:7.5,col:'ink3',max:CW*0.7}); text(lpWhen(D),W-M,30,{sz:7.5,col:'ink3',al:'r'}); line(M,37,W-M,37,'line',0.6); y=56; };
  const need=h=>{ if(y+h>BOT) newPage(false); };
  const tmin=n=>30+19+18*(n<=8?Math.max(1,n):3)+10, sec=(title,note,min=110)=>{ need(min); y+=6; rect(M,y,3,13,'blue'); text(T(title),M+9,y+10.5,{sz:12,b:true}); if(note) text(T(note),W-M,y+10,{sz:7.8,col:'ink3',al:'r'}); y+=22; };
  /* tabel umum. cols: {h,w,al,k:'pill'|'bar'|'dot'|'prog'}. Sel: teks, atau {t,tone}/{p,t}/{c,t}/{d,n} */
  const table=(title,cols,rows,o={})=>{ const rh=o.rh||18, hh=19, drawHead=()=>{ rrect(M,y,CW,hh,4,'soft'); let x=M; for(const col of cols){ const tx=T(col.h).toUpperCase(), w=lpWin(tx); let sz=6.9; while(sz>5.7&&lpWid(w,true,sz)+0.2*w.length>col.w-12) sz-=0.2;
      text(tx,col.al==='r'?x+col.w-7:col.al==='c'?x+col.w/2:x+7,y+12.6,{sz,b:true,col:'ink2',al:col.al,cs:0.2,max:col.w-10}); x+=col.w; } y+=hh; };
    need(hh+rh*Math.min(3,Math.max(1,rows.length))+4); drawHead();
    if(!rows.length){ text(T(o.empty||'Tidak ada data.'),M+7,y+12.5,{sz:8.2,col:'ink3'}); y+=rh+4; return; }
    rows.forEach((r,ri)=>{ if(y+rh>BOT){ newPage(false); text(`${T(title)} (${T('lanjutan')})`,M,y+8,{sz:8.5,b:true,col:'ink2'}); y+=16; drawHead(); }
      if(ri%2===1) rect(M,y,CW,rh,'zebra'); if(o.bold&&o.bold(r,ri)) rect(M,y,CW,rh,'blueS');
      let x=M; cols.forEach((col,ci)=>{ const v=r[ci], cx=col.al==='r'?x+col.w-7:col.al==='c'?x+col.w/2:x+7, by=y+rh/2+3, b=!!(o.bold&&o.bold(r,ri))||col.b;
        if(v==null||v===''){ x+=col.w; return; }
        if(col.k==='pill'){ pill(v[0],col.al==='r'?x+col.w-7:x+6,by,v[1],col.al==='r'?'r':'l'); }
        else if(col.k==='bar'||col.k==='prog'){ const p=v.p==null?null:clamp(v.p,0,1), bw=col.w-14-(col.tw||40), bx=x+7, tone=v.tone||(col.k==='bar'?(p<0.26?'bad':p<0.5?'warn':'ok'):'info');
          if(p!=null){ rrect(bx,by-4.6,bw,4.2,2.1,'line'); if(p>0.005) rrect(bx,by-4.6,Math.max(4.2,bw*p),4.2,2.1,lpTone(tone)[0]); } text(T(v.t),x+col.w-7,by,{sz:8,al:'r',col:'ink',b:true}); }
        else if(col.k==='dot'){ circ(x+9,by-2.7,2.6,v.c); text(v.t,x+16,by,{sz:8,col:'ink',max:col.w-20}); }
        else text(/\p{L}/u.test(String(v))?String(v):T(String(v)),cx,by,{sz:8,b,col:col.mut?'ink2':'ink',al:col.al,max:col.w-12});
        x+=col.w; });
      line(M,y+rh,W-M,y+rh,'line',0.4); y+=rh; });
    y+=8; };

  /* ===== halaman 1: kepala ===== */
  newPage(true);
  rect(0,0,W,108,'blue');
  c.push('q'); c.push(`0 ${Y(108)} ${f2(W)} 108 re W n`); circ(W-46,6,92,'3D68FF'); circ(W-150,118,64,'3762FF'); c.push('Q');
  rrect(M,26,56,56,14,'white');
  if(logo){ c.push(`q 46 0 0 46 ${f2(M+5)} ${Y(26+51)} cm /Im1 Do Q`); } else text('L',M+28,62,{sz:26,b:true,col:'blue',al:'c'});
  const tx=M+70, rightW=170;
  text(lpTitle().toUpperCase(),tx,40,{sz:7.6,b:true,col:'D6E0FF',cs:0.6});
  text(D.name,tx,63,{sz:20,b:true,col:'white',max:W-M-tx-rightW});
  text(`${T(D.type)} · ${D.id} · ${D.address}`,tx,81,{sz:9,col:'DCE4FF',max:W-M-tx-rightW+40});
  text(lpDay(D.at),W-M,41,{sz:9.5,b:true,col:'white',al:'r'});
  text(`${T('Pukul')} ${lpClock(D.at)} WIB · ${T(D.shift.label)}`,W-M,56,{sz:8.5,col:'DCE4FF',al:'r'});
  text(`${T('Profil')}: ${T(D.type)}`,W-M,70,{sz:8.5,col:'DCE4FF',al:'r'});
  y=122;
  rrect(M,y,CW,22,6,'amberS'); circ(M+12,y+11,5.2,'amber'); text('i',M+12,y+14.1,{sz:7.5,b:true,col:'white',al:'c'}); text(lpNote(),M+24,y+14.4,{sz:8,col:'amberI',max:CW-30}); y+=34;

  /* ===== kartu indikator ===== */
  sec('Indikator utama',`per ${lpClock(D.at)} WIB`);
  const gap=9, cw=(CW-gap*3)/4, ch=66;
  D.kpis.forEach((K,i)=>{ if(i%4===0&&i){ y+=ch+gap; } const x=M+(i%4)*(cw+gap), yy=y;
    rrect(x,yy,cw,ch,8,'soft','line',0.6); rrect(x,yy,cw,3,1.5,'blue');
    text(T(K.label).toUpperCase(),x+10,yy+17,{sz:6.6,b:true,col:'ink2',cs:0.3,max:cw-18});
    const v=lpFmt(K.val,K.f)+(K.est?'*':''); const vw=text(T(v),x+10,yy+38,{sz:17,b:true,col:'ink'}); if(K.unit&&K.val!=null) text(T(K.unit),x+14+vw,yy+38,{sz:8,col:'ink2',max:cw-vw-22});
    if(K.bar!=null){ rrect(x+10,yy+45,cw-20,3.6,1.8,'line'); rrect(x+10,yy+45,Math.max(3.6,(cw-20)*clamp(K.bar,0,1)),3.6,1.8,K.bar>0.9?'amber':'blue'); }
    text(T(K.sub||''),x+10,yy+(K.bar!=null?59:55),{sz:7,col:'ink3',max:cw-18}); });
  y+=ch+16;

  /* ===== kondisi saat ini: tiga kotak ===== */
  sec('Kondisi saat ini',null,170);
  const bw=(CW-gap*2)/3, boxes=[['Truk & gerbang',D.box1],['Gudang',D.box2],[`Kinerja khas · ${T(D.type)}`,D.box3]], rows=Math.max(...boxes.map(b=>b[1].length)), bh=26+rows*16+6;
  need(bh); boxes.forEach(([t,list],i)=>{ const x=M+i*(bw+gap); rrect(x,y,bw,bh,8,null,'line',0.7); rrect(x,y,bw,22,8,'blueS'); rect(x,y+14,bw,8,'blueS'); line(x,y+22,x+bw,y+22,'line',0.5);
    text(T(t),x+9,y+14.6,{sz:8.2,b:true,col:'navy',max:bw-16});
    list.forEach((r,j)=>{ const ry=y+22+j*16; if(j) line(x+8,ry,x+bw-8,ry,'line',0.35); const v=T(lpFmt(r.v,r.f,r.suf)), vw=lpWid(lpWin(v),true,8.2);
      text(T(r.l),x+9,ry+11.2,{sz:7.8,col:'ink2',max:bw-24-vw}); text(v,x+bw-9,ry+11.2,{sz:8.2,b:true,al:'r'}); }); });
  y+=bh+16;

  /* ===== grafik okupansi dock 24 jam ===== */
  sec('Okupansi dock · 24 jam terakhir','rata-rata semua bay',200);
  const gh=118, gx=M+30, gw=CW-30; need(gh+48); const gy=y+8;
  [0,0.25,0.5,0.75,1].forEach(p=>{ const yy=gy+gh-gh*p; line(gx,yy,gx+gw,yy,'line',p?0.4:0.7,p?'2 2':null); text(lpPct(p),gx-6,yy+2.6,{sz:6.8,col:'ink3',al:'r'}); });
  const sw=gw/24; let peak=-1; D.hours.forEach((h,i)=>{ if(!h.est&&h.avg!=null&&(peak<0||h.avg>D.hours[peak].avg)) peak=i; });
  D.hours.forEach((h,i)=>{ const x=gx+i*sw+sw*0.18, w=sw*0.64, v=h.avg==null?0:h.avg/100, bh2=Math.max(v>0?1.5:0,gh*v);
    if(bh2>0) rrect(x,gy+gh-bh2,w,bh2,Math.min(2.2,w/2),h.cur?'navy':h.est?'blueL':'blue');
    if(i%3===2||h.cur) text(lpP2(h.h),x+w/2,gy+gh+11,{sz:6.8,col:h.cur?'navy':'ink3',b:h.cur,al:'c'});
    if(i===peak&&v>0.02) text(lpPct(v),x+w/2,gy+gh-bh2-3.5,{sz:6.6,b:true,col:'navy',al:'c'}); });
  /* legenda */
  let lx=gx; [['blue','Terukur'],['blueL','Perkiraan riwayat *'],['navy','Jam berjalan']].forEach(([col,t])=>{ rrect(lx,gy+gh+19,8,8,2,col); lx+=12+text(T(t),lx+12,gy+gh+26,{sz:7.2,col:'ink2'})+14; });
  if(D.dock.medianWaitMin!=null) text(`${T('Tunggu gerbang median')} ${lpNum(D.dock.medianWaitMin,1)} ${T('mnt')} · p90 ${lpNum(D.dock.p90WaitMin,1)} ${T('mnt')}`,W-M,gy+gh+26,{sz:7.2,col:'ink2',al:'r'});
  y=gy+gh+40;

  /* ===== tabel bay ===== */
  sec('Bay dock',`${D.nb} bay`,tmin(D.nb));
  table('Bay dock',[{h:'Bay',w:58,b:true},{h:'Peran',w:70,mut:true},{h:'Status',w:80,k:'pill'},{h:'Truk',w:66},{h:'Okupansi 60 mnt',w:102,k:'prog',tw:34},{h:'Truk hari ini',w:60,al:'r'},{h:'Rata-rata di dock',w:CW-436,al:'r'}],
    D.bays.map(b=>[T(b.label),T(b.role),b.st,b.truck||'–',{p:b.occ||0,t:lpPct(b.occ),tone:'info'},lpNum(b.today),b.dwell==null?'–':`${lpNum(b.dwell,1)} ${T('mnt')}`]));

  /* ===== tabel truk ===== */
  sec('Truk aktif',`${D.trucks.length} truk`,tmin(D.trucks.length));
  table('Truk aktif',[{h:'Truk',w:54,b:true},{h:'Status',w:74,k:'pill'},{h:'Armada',w:70,mut:true},{h:'Pelat',w:52},{h:'Sopir',w:74},{h:'Muatan',w:46},{h:'Progres',w:60,k:'prog',tw:22},{h:'Tujuan / asal',w:CW-430}],
    D.trucks.map(t=>[t.id,t.st,T(t.cls),t.plate,t.driver,T(t.mode),{p:t.total?t.done/t.total:0,t:`${t.done}/${t.total}`,tone:'info'},t.dest?`${T(t.dir)} ${T(t.dest)}`:t.bay?T(t.bay):'–']),{empty:'Tidak ada truk aktif saat ini.'});

  /* ===== tabel inventaris ===== */
  sec('Inventaris','unit per barang',tmin(D.inv.length+1));
  const maxQ=Math.max(1,...D.inv.map(i=>i.qty)), totQ=D.inv.reduce((a,i)=>a+i.qty,0), totP=D.inv.reduce((a,i)=>a+i.pal,0);
  const invRows=D.inv.map(i=>[T(i.name),{p:i.qty/maxQ,t:lpNum(i.qty),tone:i.st[1]==='warn'?'warn':'info'},lpNum(i.pal),i.st]);
  invRows.push([T('Total'),{p:null,t:lpNum(totQ)},lpNum(totP),'']);
  table('Inventaris',[{h:'Barang',w:190},{h:'Unit',w:150,k:'prog',tw:36},{h:'Palet di gudang',w:80,al:'r'},{h:'Status',w:CW-420,k:'pill'}],invRows,{bold:(r,i)=>i===invRows.length-1});

  /* ===== forklift ===== */
  sec('Forklift & alat angkut',`${D.forks.length} unit`,tmin(D.forks.length));
  table('Forklift & alat angkut',[{h:'Unit',w:48,b:true},{h:'Jenis',w:100,mut:true},{h:'Status',w:84,k:'pill'},{h:'Baterai',w:92,k:'bar',tw:30},{h:'Pindah hari ini',w:72,al:'r'},{h:'Tugas',w:CW-396,mut:true}],
    D.forks.map(f=>[f.id,T(f.type),f.st,{p:f.bat,t:lpPct(f.bat)},lpNum(f.moves),T(f.task)]));

  /* ===== peringatan ===== */
  sec('Peringatan',D.alerts.length?`${D.alerts.length} aktif`:'',tmin(D.alerts.length));
  table('Peringatan',[{h:'Tingkat',w:72,k:'pill'},{h:'Judul',w:170,b:true},{h:'Keterangan',w:CW-342,mut:true},{h:'Status',w:100,mut:true}],
    D.alerts.map(a=>[a.sev,T(a.title),T(a.detail),T(a.state)]),{empty:'Tidak ada peringatan terbuka untuk gudang ini.'});

  /* ===== kejadian ===== */
  sec('Kejadian terakhir','jam simulasi',tmin(Math.min(4,D.events.length)));
  table('Kejadian terakhir',[{h:'Waktu',w:52},{h:'Kejadian',w:CW-52,k:'dot'}],D.events.map(e=>[lpClock(e.t),{c:e.color,t:T(e.text)}]),{empty:'Belum ada kejadian tercatat.'});

  /* catatan penutup */
  /* catatan penutup hanya bila muat di halaman terakhir (tidak membuat halaman baru untuk dua baris) */
  if(y+44<=BOT){ y+=4; line(M,y,W-M,y,'line',0.6); y+=14;
    for(const l of lpWrap(lpWin(T('Laporan ini dibuat otomatis oleh dashboard Lumbung dari keadaan simulasi saat tombol unduh ditekan. Angka tepat waktu, ETA, dan jam berlabel perkiraan adalah nilai demo.')),false,7.6,CW)){ text(l,M,y,{sz:7.6,col:'ink3'}); y+=10; } }
  else y=Math.max(y,BOT-6);
  if(y+2<=BOT+8) text(`${T('Seed simulasi')} ${D.seed} · ${T('Dibuat')} ${lpDay(D.at)} ${lpClock(D.at)} WIB`,M,y+2,{sz:7.6,col:'ink3'});

  /* kaki halaman (setelah jumlah halaman diketahui) */
  pages.forEach((pg,i)=>{ c=pg; line(M,H-36,W-M,H-36,'line',0.6); text(lpFooter(),M,H-24,{sz:7.4,col:'ink3'});
    text(T(`Halaman ${i+1} dari ${pages.length}`),W-M,H-24,{sz:7.4,col:'ink3',al:'r'}); });

  /* rakit berkas */
  const objs=[], add=b=>(objs.push(b),objs.length);
  const cat=add(''), pgs=add(''), F1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'), F2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const im=logo?add(`<< /Type /XObject /Subtype /Image /Width ${logo.w} /Height ${logo.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.data.length} >>\nstream\n${logo.data}\nendstream`):0;
  const pd=d=>`(D:${d.getFullYear()}${lpP2(d.getMonth()+1)}${lpP2(d.getDate())}${lpP2(d.getHours())}${lpP2(d.getMinutes())}00+07'00')`;
  const info=add(`<< /Title (${lpEscP(lpWin(`${lpTitle()} ${D.id} ${D.name}`))}) /Author (${lpEscP(lpWin('Lumbung · PT Fusionify Digital Store'))}) /Subject (${lpEscP(lpWin(lpNote()))}) /Creator (Lumbung) /Producer (Lumbung) /CreationDate ${pd(D.at)} >>`);
  const kids=[]; for(const pg of pages){ const body=pg.join('\n'), cs=add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent ${pgs} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${F1} 0 R /F2 ${F2} 0 R >>${im?` /XObject << /Im1 ${im} 0 R >>`:''} >> /Contents ${cs} 0 R >>`)); }
  objs[cat-1]=`<< /Type /Catalog /Pages ${pgs} 0 R /Lang (${EN?'en':'id'}) >>`; objs[pgs-1]=`<< /Type /Pages /Kids [${kids.map(k=>k+' 0 R').join(' ')}] /Count ${kids.length} >>`;
  let out='%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'; const off=[];
  objs.forEach((o,i)=>{ off.push(out.length); out+=`${i+1} 0 obj\n${o}\nendobj\n`; });
  const xr=out.length; out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('');
  out+=`trailer\n<< /Size ${objs.length+1} /Root ${cat} 0 R /Info ${info} 0 R >>\nstartxref\n${xr}\n%%EOF\n`;
  const u8=new Uint8Array(out.length); for(let i=0;i<out.length;i++) u8[i]=out.charCodeAt(i)&255; return {bytes:u8,pages:pages.length}; }

/* ---------- 3. ZIP (tanpa kompresi) ---------- */
const LP_CRC=(()=>{ const t=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[n]=c>>>0; } return t; })();
function lpCrc(u8){ let c=0xFFFFFFFF; for(let i=0;i<u8.length;i++) c=LP_CRC[(c^u8[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
function lpZip(files,when){ const enc=new TextEncoder(), parts=[], cen=[]; let off=0;
  const d=when||new Date(), dt=((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1))&0xFFFF, dd=(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate())&0xFFFF;
  for(const f of files){ const nm=enc.encode(f.name), data=typeof f.data==='string'?enc.encode(f.data):f.data, crc=lpCrc(data);
    const h=new DataView(new ArrayBuffer(30)); h.setUint32(0,0x04034b50,true); h.setUint16(4,20,true); h.setUint16(6,0x0800,true); h.setUint16(8,0,true); h.setUint16(10,dt,true); h.setUint16(12,dd,true);
    h.setUint32(14,crc,true); h.setUint32(18,data.length,true); h.setUint32(22,data.length,true); h.setUint16(26,nm.length,true); h.setUint16(28,0,true); parts.push(new Uint8Array(h.buffer),nm,data);
    const e=new DataView(new ArrayBuffer(46)); e.setUint32(0,0x02014b50,true); e.setUint16(4,20,true); e.setUint16(6,20,true); e.setUint16(8,0x0800,true); e.setUint16(10,0,true); e.setUint16(12,dt,true); e.setUint16(14,dd,true);
    e.setUint32(16,crc,true); e.setUint32(20,data.length,true); e.setUint32(24,data.length,true); e.setUint16(28,nm.length,true); e.setUint32(42,off,true); cen.push(new Uint8Array(e.buffer),nm);
    off+=30+nm.length+data.length; }
  const cs=cen.reduce((a,x)=>a+x.length,0), z=new DataView(new ArrayBuffer(22)); z.setUint32(0,0x06054b50,true); z.setUint16(8,files.length,true); z.setUint16(10,files.length,true); z.setUint32(12,cs,true); z.setUint32(16,off,true);
  const all=[...parts,...cen,new Uint8Array(z.buffer)], out=new Uint8Array(all.reduce((a,x)=>a+x.length,0)); let p=0; for(const x of all){ out.set(x,p); p+=x.length; } return out; }

/* ---------- 4. XLSX ---------- */
const lpX=s=>String(s??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g,'').replace(/[<>&"]/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[m]));
const lpCol=n=>{ let s=''; while(n>0){ const m=(n-1)%26; s=String.fromCharCode(65+m)+s; n=(n-m-1)/26; } return s; };
const lpRef=(r,c)=>lpCol(c)+r;
function lpStyles(){
  const fonts=[], fills=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>'], borders=['<border><left/><right/><top/><bottom/><diagonal/></border>'], fmts=[], xfs=[];
  const mk=(arr,x,base=0)=>{ let i=arr.indexOf(x); if(i<0){ arr.push(x); i=arr.length-1; } return i+base; };
  const col=h=>`FF${LP_C[h]||h}`, side=(n,v)=>v?`<${n} style="${v[0]}"><color rgb="${col(v[1])}"/></${n}>`:`<${n}/>`, BUILT={'0':1,'#,##0':3,'0%':9,'0.00%':10,'#,##0.00':4};
  const cache=new Map();
  const st=(o={})=>{ const key=JSON.stringify(o); if(cache.has(key)) return cache.get(key);
    const F=o.font||{}, fi=mk(fonts,`<font>${F.b?'<b/>':''}${F.i?'<i/>':''}<sz val="${F.sz||10}"/><color rgb="${col(F.c||'ink')}"/><name val="Calibri"/><family val="2"/></font>`);
    const fl=o.fill?mk(fills,`<fill><patternFill patternType="solid"><fgColor rgb="${col(o.fill)}"/><bgColor indexed="64"/></patternFill></fill>`):0;
    const B=o.border||{}, bi=(B.l||B.r||B.t||B.b)?mk(borders,`<border>${side('left',B.l)}${side('right',B.r)}${side('top',B.t)}${side('bottom',B.b)}<diagonal/></border>`):0;
    let ni=0; if(o.num){ ni=BUILT[o.num]??mk(fmts,o.num,164); }
    const al=`<alignment horizontal="${o.h||'general'}" vertical="${o.v||'center'}"${o.wrap?' wrapText="1"':''}${o.shrink?' shrinkToFit="1"':''}${o.ind?` indent="${o.ind}"`:''}/>`;
    xfs.push(`<xf numFmtId="${ni}" fontId="${fi}" fillId="${fl}" borderId="${bi}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">${al}</xf>`);
    const i=xfs.length-1; cache.set(key,i); return i; };
  st({});   /* indeks 0 = gaya bawaan */
  const xml=()=>`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">`+
    (fmts.length?`<numFmts count="${fmts.length}">${fmts.map((f,i)=>`<numFmt numFmtId="${164+i}" formatCode="${lpX(f)}"/>`).join('')}</numFmts>`:'')+
    `<fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="${borders.length}">${borders.join('')}</borders>`+
    `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs>`+
    `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="0"/><tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/></styleSheet>`;
  return {st,xml}; }
/* lembar kerja: sel 1-based */
function lpSheet(name,tab){ const S={name,tab,rows:new Map(),cols:[],merges:[],cf:[],ht:{},freeze:0,filter:null,draw:false,titles:null,maxR:1,maxC:1};
  S.set=(r,c,v,s=0)=>{ let row=S.rows.get(r); if(!row){ row=new Map(); S.rows.set(r,row); } row.set(c,{v,s}); S.maxR=Math.max(S.maxR,r); S.maxC=Math.max(S.maxC,c); };
  S.fill=(r,c1,c2,s)=>{ for(let c=c1;c<=c2;c++){ const row=S.rows.get(r), ex=row&&row.get(c); if(ex) ex.s=s; else S.set(r,c,null,s); } };
  S.merge=(r1,c1,r2,c2)=>S.merges.push(`${lpRef(r1,c1)}:${lpRef(r2,c2)}`);
  S.xml=(id,foot)=>{ const rows=[...S.rows.keys()].sort((a,b)=>a-b).map(r=>{ const row=S.rows.get(r), ht=S.ht[r];
      const cells=[...row.keys()].sort((a,b)=>a-b).map(c=>{ const {v,s}=row.get(c), ref=lpRef(r,c), sa=s?` s="${s}"`:'';
        if(v==null||v==='') return `<c r="${ref}"${sa}/>`;
        if(typeof v==='number') return isFinite(v)?`<c r="${ref}"${sa}><v>${+v.toFixed(6)}</v></c>`:`<c r="${ref}"${sa}/>`;
        if(typeof v==='object'&&v.f) return `<c r="${ref}"${sa}><f>${lpX(v.f)}</f>${v.v!=null?`<v>${+(+v.v).toFixed(6)}</v>`:''}</c>`;
        return `<c r="${ref}"${sa} t="inlineStr"><is><t xml:space="preserve">${lpX(v)}</t></is></c>`; }).join('');
      return `<row r="${r}"${ht?` ht="${ht}" customHeight="1"`:''}>${cells}</row>`; }).join('');
    const fr=S.freeze?`<pane ySplit="${S.freeze}" topLeftCell="A${S.freeze+1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="B${S.freeze+1}" sqref="B${S.freeze+1}"/>`:'<selection activeCell="B2" sqref="B2"/>';
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">`+
      `<sheetPr><tabColor rgb="FF${S.tab||LP_C.blue}"/><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:${lpRef(S.maxR,S.maxC)}"/>`+
      `<sheetViews><sheetView${id===1?' tabSelected="1"':''} showGridLines="0" workbookViewId="0">${fr}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>`+
      (S.cols.length?`<cols>${S.cols.map((w,i)=>w?`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`:'').join('')}</cols>`:'')+
      `<sheetData>${rows}</sheetData>`+(S.filter?`<autoFilter ref="${S.filter}"/>`:'')+
      (S.merges.length?`<mergeCells count="${S.merges.length}">${S.merges.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:'')+
      S.cf.map((x,i)=>`<conditionalFormatting sqref="${x.ref}"><cfRule type="${x.type}" priority="${i+1}">${x.body}</cfRule></conditionalFormatting>`).join('')+
      `<printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.55" bottom="0.6" header="0.3" footer="0.3"/>`+
      `<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>`+
      `<headerFooter><oddFooter>${lpX(`&L&8${foot}&R&8${T('Halaman')} &P / &N`)}</oddFooter></headerFooter>${S.draw?'<drawing r:id="rId1"/>':''}</worksheet>`; };
  return S; }
const lpBar=(c)=>`<dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="FF${c}"/></dataBar>`;
const lpScale=(a,b,c,lo=0,hi=1)=>`<colorScale><cfvo type="num" val="${lo}"/><cfvo type="num" val="${(lo+hi)/2}"/><cfvo type="num" val="${hi}"/><color rgb="FF${a}"/><color rgb="FF${b}"/><color rgb="FF${c}"/></colorScale>`;
const lpXFmt=(f,suf)=>{ const base=f==='%'?'0%':f==='%1'?'0.0%':f==='1'?'#,##0.0':'#,##0'; return suf?`${base}" ${T(suf).replace(/"/g,'')}"`:base; };
function lpB64(b64){ const s=atob(b64), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u; }

function lpXlsx(D){
  const {st,xml}=lpStyles(), sheets=[], foot=`Lumbung · ${D.id} ${D.name}`.replace(/&/g,'&&');
  /* gaya */
  const S_={
    kicker:st({font:{b:true,sz:9,c:'blue'},ind:0}), title:st({font:{b:true,sz:20,c:'ink'}}), sub:st({font:{sz:10,c:'ink2'}}),
    rDate:st({font:{b:true,sz:10,c:'ink'},h:'right'}), rSub:st({font:{sz:9,c:'ink2'},h:'right'}), accent:st({fill:'blue'}),
    note:st({font:{sz:9,c:'amberI'},fill:'amberS',ind:1}), sec:st({font:{b:true,sz:12,c:'navy'},border:{b:['medium','blue']}}), secL:st({border:{b:['medium','blue']}}),
    sh1:st({font:{b:true,sz:16,c:'ink'}}), sh2:st({font:{sz:9,c:'ink2'}}),
    th:st({font:{b:true,sz:9,c:'white'},fill:'navy',ind:1,border:{b:['thin','navy']}}), thR:st({font:{b:true,sz:9,c:'white'},fill:'navy',h:'right',border:{b:['thin','navy']}}),
    thC:st({font:{b:true,sz:9,c:'white'},fill:'navy',h:'center',border:{b:['thin','navy']}}), thE:st({font:{b:true,i:true,sz:9,c:'C9D3F5'},fill:'navy',h:'center',border:{b:['thin','navy']}}),
    foot:st({font:{i:true,sz:8.5,c:'ink3'}}) };
  const cell=(z,o={})=>st({font:{sz:10,c:o.c||'ink',b:o.b},fill:z?'zebra':o.fill,border:{b:['thin',LP_C.line]},h:o.h,num:o.num,ind:o.h==='right'||o.h==='center'?0:1,wrap:o.wrap});
  const tone=(t,z)=>{ const [fg,bg]=lpTone(t); return st({font:{b:true,sz:9,c:fg},fill:bg,h:'center',border:{b:['thin',LP_C.line],l:['thin',z?LP_C.zebra:LP_C.white],r:['thin',z?LP_C.zebra:LP_C.white]}}); };
  const head=(S,title,ncol)=>{ S.ht[1]=30; S.set(1,2,title,S_.sh1); S.set(2,2,`${D.id} · ${D.name} · ${lpWhen(D)} · ${T('Data simulasi')}`,S_.sh2); S.ht[3]=6; S.fill(3,2,ncol+1,S_.accent); };
  const tableHead=(S,r,cols)=>{ S.ht[r]=24; cols.forEach((c,i)=>S.set(r,i+2,T(c.h),c.h0||(c.al==='r'?S_.thR:c.al==='c'?S_.thC:S_.th))); };

  /* ===== Ringkasan ===== */
  { const S=lpSheet(T('Ringkasan')); S.cols=[2.5,...Array(12).fill(11.5)]; S.draw=true;
    S.ht[1]=20; S.ht[2]=30; S.ht[3]=18; S.ht[4]=5;
    S.set(1,3,lpTitle().toUpperCase(),S_.kicker); S.merge(1,3,1,10); S.set(2,3,D.name,S_.title); S.merge(2,3,2,10); S.set(3,3,`${T(D.type)} · ${D.id} · ${D.address}`,S_.sub); S.merge(3,3,3,10);
    S.set(1,11,lpDay(D.at),S_.rDate); S.merge(1,11,1,13); S.set(2,11,`${T('Pukul')} ${lpClock(D.at)} WIB · ${T(D.shift.label)}`,S_.rSub); S.merge(2,11,2,13); S.set(3,11,`${T('Seed simulasi')} ${D.seed}`,S_.rSub); S.merge(3,11,3,13);
    S.fill(4,2,13,S_.accent); S.ht[5]=8; S.ht[6]=22; S.set(6,2,'ⓘ  '+lpNote(),S_.note); S.fill(6,3,13,S_.note); S.merge(6,2,6,13);
    let r=8; const sec=(t,note)=>{ S.ht[r]=22; S.set(r,2,T(t),S_.sec); S.fill(r,3,13,S_.secL); if(note){ S.set(r,11,T(note),st({font:{sz:8.5,c:'ink3'},h:'right',border:{b:['medium','blue']}})); S.merge(r,11,r,13); } r+=2; };
    sec('Indikator utama',`per ${lpClock(D.at)} WIB`);
    const lab=st({font:{b:true,sz:8,c:'ink2'},fill:'soft',ind:1,border:{t:['thick','blue'],l:['thick','white']}}), labI=st({fill:'soft',border:{t:['thick','blue']}});
    const subS=st({font:{sz:8.5,c:'ink3'},fill:'soft',ind:1,v:'top',border:{l:['thick','white']}}), subI=st({fill:'soft'});
    D.kpis.forEach((K,i)=>{ const row=r+Math.floor(i/4)*4, c0=2+(i%4)*3, val=st({font:{b:true,sz:18,c:'ink'},fill:'soft',ind:1,h:'left',num:lpXFmt(K.f,K.unit)+(K.est?'"*"':''),border:{l:['thick','white']}}), valI=st({fill:'soft'});
      S.ht[row]=18; S.ht[row+1]=30; S.ht[row+2]=18;
      S.set(row,c0,T(K.label).toUpperCase(),lab); S.fill(row,c0+1,c0+2,labI); S.merge(row,c0,row,c0+2);
      S.set(row+1,c0,K.val==null?'–':K.val,val); S.fill(row+1,c0+1,c0+2,valI); S.merge(row+1,c0,row+1,c0+2);
      S.set(row+2,c0,T(K.sub||''),subS); S.fill(row+2,c0+1,c0+2,subI); S.merge(row+2,c0,row+2,c0+2); S.ht[row+3]=8; });
    r+=Math.ceil(D.kpis.length/4)*4+1;
    sec('Kondisi saat ini');
    const bhF=bi=>st({font:{b:true,sz:9.5,c:'navy'},fill:'blueS',ind:1,border:bi?{l:['thick','white']}:{}}), bhI=st({fill:'blueS'});
    const boxes=[['Truk & gerbang',D.box1],['Gudang',D.box2],[`${T('Kinerja khas')} · ${T(D.type)}`,D.box3]], n=Math.max(...boxes.map(b=>b[1].length));
    boxes.forEach(([t,list],bi)=>{ const c0=2+bi*4+(bi?0:0); S.ht[r]=22; S.set(r,c0,T(t),bhF(bi)); S.fill(r,c0+1,c0+3,bhI); S.merge(r,c0,r,c0+3);
      for(let j=0;j<n;j++){ const it=list[j], rr=r+1+j, lb=st({font:{sz:9.5,c:'ink2'},ind:1,border:{b:['thin',LP_C.line],l:bi?['thin',LP_C.line]:undefined}}), vb=st({font:{b:true,sz:10,c:'ink'},h:'right',ind:1,shrink:true,num:it&&typeof it.v==='number'?lpXFmt(it.f,it.suf):undefined,border:{b:['thin',LP_C.line]}});
        S.ht[rr]=18; if(!it) continue; S.set(rr,c0,T(it.l),lb); S.fill(rr,c0+1,c0+2,lb); S.merge(rr,c0,rr,c0+2);
        S.set(rr,c0+3,typeof it.v==='number'?it.v:T(lpFmt(it.v,it.f,it.suf)),vb); } });
    r+=n+3;
    sec('Peringatan',D.alerts.length?`${D.alerts.length} aktif`:'');
    if(!D.alerts.length){ S.set(r,2,T('Tidak ada peringatan terbuka untuk gudang ini.'),st({font:{i:true,sz:9.5,c:'ink3'},ind:1})); S.merge(r,2,r,13); r+=2; }
    else { const cols=[['Tingkat',2,2],['Judul',3,6],['Keterangan',7,11],['Status',12,13]]; S.ht[r]=22; cols.forEach(([h,a,b])=>{ S.set(r,a,T(h),S_.th); S.fill(r,a+1,b,S_.th); if(b>a) S.merge(r,a,r,b); }); r++;
      D.alerts.forEach((a,i)=>{ const z=i%2===1; S.ht[r]=30; S.set(r,2,T(a.sev[0]),tone(a.sev[1],z));
        const vals=[[T(a.title),3,6,{b:true}],[T(a.detail),7,11,{c:'ink2',wrap:true}],[T(a.state),12,13,{c:'ink2',wrap:true}]];
        vals.forEach(([v,c1,c2,o])=>{ const s2=cell(z,o); S.set(r,c1,v,s2); S.fill(r,c1+1,c2,s2); S.merge(r,c1,r,c2); }); r++; }); r++; }
    S.set(r,2,`${T('Dibuat otomatis oleh dashboard Lumbung')} · ${lpFooter()}`,S_.foot); S.merge(r,2,r,13);
    sheets.push(S); }

  /* ===== Dock ===== */
  { const S=lpSheet(T('Dock')), cols=[{h:'Bay',w:14},{h:'Peran',w:16},{h:'Status',w:16,al:'c'},{h:'Truk',w:14},{h:'Okupansi 60 mnt',w:17,al:'r'},{h:'Truk hari ini',w:14,al:'r'},{h:'Rata-rata di dock (mnt)',w:22,al:'r'}];
    S.cols=[2.5,...cols.map(c=>c.w)]; head(S,`${T('Bay dock')} · ${D.name}`,cols.length); tableHead(S,5,cols); S.freeze=5; let r=6;
    D.bays.forEach((b,i)=>{ const z=i%2===1; S.ht[r]=20; S.set(r,2,T(b.label),cell(z,{b:true})); S.set(r,3,T(b.role),cell(z,{c:'ink2'})); S.set(r,4,T(b.st[0]),tone(b.st[1],z)); S.set(r,5,b.truck||'–',cell(z));
      S.set(r,6,b.occ,cell(z,{h:'right',num:'0%'})); S.set(r,7,b.today,cell(z,{h:'right',num:'#,##0'})); S.set(r,8,b.dwell,cell(z,{h:'right',num:'0.0'})); r++; });
    S.cf.push({ref:`F6:F${r-1}`,type:'dataBar',body:lpBar(LP_C.blue)});
    S.ht[r]=22; const tot=st({font:{b:true,sz:10,c:'navy'},fill:'blueS',ind:1,border:{t:['thin','navy']}}), totR=st({font:{b:true,sz:10,c:'navy'},fill:'blueS',h:'right',num:'#,##0',border:{t:['thin','navy']}});
    S.set(r,2,T('Total'),tot); S.fill(r,3,6,tot); S.set(r,7,{f:`SUM(G6:G${r-1})`,v:D.bays.reduce((a,b)=>a+b.today,0)},totR); S.fill(r,8,8,tot); r+=2;
    const kv=(l,v,num)=>{ S.ht[r]=18; S.set(r,2,T(l),st({font:{sz:9.5,c:'ink2'},ind:1,border:{b:['thin',LP_C.line]}})); S.fill(r,3,4,st({border:{b:['thin',LP_C.line]}})); S.merge(r,2,r,4);
      S.set(r,5,v==null?'–':v,st({font:{b:true,sz:10},h:'right',num,border:{b:['thin',LP_C.line]}})); r++; };
    S.set(r,2,T('Ringkasan 60 menit terakhir'),st({font:{b:true,sz:11,c:'navy'}})); r++;
    kv('Okupansi rata-rata',D.dock.occupancyPct==null?null:D.dock.occupancyPct/100,'0%'); kv('Tunggu gerbang median (mnt)',D.dock.medianWaitMin,'0.0'); kv('Tunggu gerbang p90 (mnt)',D.dock.p90WaitMin,'0.0'); kv('Sampel truk',D.dock.waitSamples||0,'#,##0');
    sheets.push(S); }

  /* ===== Dock per jam ===== */
  { const S=lpSheet(T('Dock per jam')), n=D.hours.length; S.cols=[2.5,16,...Array(n).fill(6.4),9];
    head(S,`${T('Okupansi dock per jam')} · ${D.name}`,n+2); S.ht[5]=24;
    S.set(5,2,T('Bay'),S_.th); D.hours.forEach((h,i)=>S.set(5,3+i,lpP2(h.h)+(h.est?'*':''),h.cur?st({font:{b:true,sz:9,c:'white'},fill:'blue',h:'center'}):h.est?S_.thE:S_.thC)); S.set(5,3+n,T('Rata-rata'),S_.thC); S.freeze=5;
    let r=6; const pc=(z,b)=>st({font:{sz:9,c:'ink',b},h:'center',num:'0%',border:{b:['thin',LP_C.line],r:['thin','FFFFFF']}}), fr=r;
    D.bays.forEach((b,j)=>{ const z=j%2===1; S.ht[r]=20; S.set(r,2,T(b.label),cell(z,{b:true})); D.hours.forEach((h,i)=>S.set(r,3+i,h.v[j]==null?null:h.v[j]/100,pc(z)));
      S.set(r,3+n,{f:`IFERROR(AVERAGE(${lpRef(r,3)}:${lpRef(r,2+n)}),"")`,v:(()=>{ const a=D.hours.map(h=>h.v[j]).filter(x=>x!=null); return a.length?a.reduce((x,y)=>x+y,0)/a.length/100:null; })()},st({font:{b:true,sz:9},h:'center',num:'0%',fill:'soft',border:{b:['thin',LP_C.line]}})); r++; });
    S.ht[r]=22; S.set(r,2,T('Rata-rata'),st({font:{b:true,sz:10,c:'navy'},fill:'blueS',ind:1})); D.hours.forEach((h,i)=>S.set(r,3+i,h.avg==null?null:{f:`IFERROR(AVERAGE(${lpRef(fr,3+i)}:${lpRef(r-1,3+i)}),"")`,v:h.avg/100},st({font:{b:true,sz:9,c:'navy'},fill:'blueS',h:'center',num:'0%'})));
    S.set(r,3+n,null,st({fill:'blueS'}));
    S.cf.push({ref:`${lpRef(fr,3)}:${lpRef(r-1,2+n)}`,type:'colorScale',body:lpScale('FFFFFF',LP_C.blueL,LP_C.blue,0,1)}); r+=2;
    S.set(r,2,T('* jam ditandai bintang adalah perkiraan riwayat (belum ada data terukur sejak dashboard dibuka). Kolom biru = jam berjalan. Kolom berurutan dari 23 jam lalu sampai sekarang.'),S_.foot); S.merge(r,2,r,3+n);
    sheets.push(S); }

  /* ===== Truk ===== */
  { const S=lpSheet(T('Truk')), cols=[{h:'Truk',w:12},{h:'Status',w:18,al:'c'},{h:'Armada',w:22},{h:'Operator',w:22},{h:'Pelat',w:13},{h:'Sopir',w:20},{h:'Muatan',w:10},{h:'Palet selesai',w:10,al:'r'},{h:'Palet total',w:10,al:'r'},{h:'Progres',w:12,al:'r'},{h:'Bay',w:9},{h:'Tujuan / asal',w:26},{h:'Kiriman',w:13}];
    S.cols=[2.5,...cols.map(c=>c.w)]; head(S,`${T('Truk aktif')} · ${D.name}`,cols.length); tableHead(S,5,cols); S.freeze=5; let r=6;
    D.trucks.forEach((t,i)=>{ const z=i%2===1; S.ht[r]=20; S.set(r,2,t.id,cell(z,{b:true})); S.set(r,3,T(t.st[0]),tone(t.st[1],z)); S.set(r,4,T(t.cls),cell(z,{c:'ink2'})); S.set(r,5,t.carrier,cell(z));
      S.set(r,6,t.plate,cell(z)); S.set(r,7,t.driver,cell(z)); S.set(r,8,T(t.mode),cell(z)); S.set(r,9,t.done,cell(z,{h:'right',num:'#,##0'})); S.set(r,10,t.total,cell(z,{h:'right',num:'#,##0'}));
      S.set(r,11,{f:`IF(J${r}>0,I${r}/J${r},0)`,v:t.total?t.done/t.total:0},cell(z,{h:'right',num:'0%'})); S.set(r,12,t.bay?T(t.bay):'',cell(z)); S.set(r,13,t.dest?`${T(t.dir)} ${T(t.dest)}`:'',cell(z)); S.set(r,14,t.ship,cell(z,{c:'ink2'})); r++; });
    if(!D.trucks.length){ S.set(r,2,T('Tidak ada truk aktif saat ini.'),S_.foot); r++; }
    else { S.filter=`B5:${lpRef(r-1,14)}`; S.titles=5; S.cf.push({ref:`K6:K${r-1}`,type:'dataBar',body:lpBar(LP_C.blue)}); }
    sheets.push(S); }

  /* ===== Inventaris ===== */
  { const S=lpSheet(T('Inventaris')), cols=[{h:'Barang',w:30},{h:'Unit',w:14,al:'r'},{h:'Palet di gudang',w:16,al:'r'},{h:'Batas stok menipis',w:18,al:'r'},{h:'Status',w:16,al:'c'}];
    S.cols=[2.5,...cols.map(c=>c.w)]; head(S,`${T('Inventaris')} · ${D.name}`,cols.length); tableHead(S,5,cols); S.freeze=5; let r=6;
    D.inv.forEach((it,i)=>{ const z=i%2===1; S.ht[r]=20; S.set(r,2,T(it.name),cell(z,{b:true})); S.set(r,3,it.qty,cell(z,{h:'right',num:'#,##0'})); S.set(r,4,it.pal,cell(z,{h:'right',num:'#,##0'}));
      S.set(r,5,it.extra?'':STOCK_LOW,cell(z,{h:'right',num:'#,##0',c:'ink3'})); S.set(r,6,T(it.st[0]),tone(it.st[1],z)); r++; });
    const tot=st({font:{b:true,sz:10,c:'navy'},fill:'blueS',ind:1,border:{t:['thin','navy']}}), totR=st({font:{b:true,sz:10,c:'navy'},fill:'blueS',h:'right',num:'#,##0',border:{t:['thin','navy']}});
    S.ht[r]=22; S.set(r,2,T('Total'),tot); S.set(r,3,{f:`SUBTOTAL(109,C6:C${r-1})`,v:D.inv.reduce((a,i)=>a+i.qty,0)},totR); S.set(r,4,{f:`SUBTOTAL(109,D6:D${r-1})`,v:D.inv.reduce((a,i)=>a+i.pal,0)},totR); S.fill(r,5,6,tot);
    S.filter=`B5:F${r-1}`; S.titles=5; S.cf.push({ref:`C6:C${r-1}`,type:'dataBar',body:lpBar(LP_C.blue)});
    sheets.push(S); }

  /* ===== Forklift ===== */
  { const S=lpSheet(T('Forklift')), cols=[{h:'Unit',w:10},{h:'Jenis',w:24},{h:'Status',w:16,al:'c'},{h:'Baterai',w:11,al:'r'},{h:'Pindah hari ini',w:15,al:'r'},{h:'Tugas',w:44}];
    S.cols=[2.5,...cols.map(c=>c.w)]; head(S,`${T('Forklift & alat angkut')} · ${D.name}`,cols.length); tableHead(S,5,cols); S.freeze=5; let r=6;
    D.forks.forEach((f,i)=>{ const z=i%2===1; S.ht[r]=20; S.set(r,2,f.id,cell(z,{b:true})); S.set(r,3,T(f.type),cell(z,{c:'ink2'})); S.set(r,4,T(f.st[0]),tone(f.st[1],z));
      S.set(r,5,f.bat,cell(z,{h:'right',num:'0%',b:true})); S.set(r,6,f.moves,cell(z,{h:'right',num:'#,##0'})); S.set(r,7,T(f.task),cell(z,{c:'ink2'})); r++; });
    if(D.forks.length){ S.filter=`B5:G${r-1}`; S.titles=5; S.cf.push({ref:`E6:E${r-1}`,type:'colorScale',body:lpScale('F6C9C9','FFE7B3','C7EBD7',0.2,0.9)}); }
    sheets.push(S); }

  /* ===== Kejadian ===== */
  { const S=lpSheet(T('Kejadian')), cols=[{h:'Waktu',w:11,al:'c'},{h:'Kejadian',w:100}];
    S.cols=[2.5,...cols.map(c=>c.w)]; head(S,`${T('Kejadian terakhir')} · ${D.name}`,cols.length); tableHead(S,5,cols); S.freeze=5; let r=6;
    D.events.forEach((e,i)=>{ const z=i%2===1; S.ht[r]=20; S.set(r,2,lpClock(e.t),cell(z,{h:'center',c:'ink2'})); S.set(r,3,T(e.text),cell(z,{wrap:true})); r++; });
    if(!D.events.length){ S.set(r,2,T('Belum ada kejadian tercatat.'),S_.foot); r++; }
    sheets.push(S); }

  /* ===== rakit paket ===== */
  const logo=(()=>{ try{ return typeof LOGO_SRC==='string'?lpB64(LOGO_SRC.slice(LOGO_SRC.indexOf(',')+1)):null; }catch(_){ return null; } })();
  const files=[], ns='http://schemas.openxmlformats.org', rel=`${ns}/officeDocument/2006/relationships`;
  files.push({name:'[Content_Types].xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="${ns}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${logo?'<Default Extension="png" ContentType="image/png"/>':''}`+
    `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>`+
    sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')+
    (logo?'<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>':'')+
    `<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`});
  files.push({name:'_rels/.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="${ns}/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="${rel}/extended-properties" Target="docProps/app.xml"/></Relationships>`});
  const iso=new Date(D.at.getTime()-7*3600e3).toISOString().replace(/\.\d+Z$/,'Z');
  files.push({name:'docProps/core.xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="${ns}/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">`+
    `<dc:title>${lpX(`${lpTitle()} ${D.id} ${D.name}`)}</dc:title><dc:subject>${lpX(lpNote())}</dc:subject><dc:creator>Lumbung · PT Fusionify Digital Store</dc:creator><cp:keywords>Lumbung, ${lpX(D.id)}</cp:keywords><dc:language>${EN?'en-GB':'id-ID'}</dc:language>`+
    `<dcterms:created xsi:type="dcterms:W3CDTF">${iso}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${iso}</dcterms:modified></cp:coreProperties>`});
  files.push({name:'docProps/app.xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Properties xmlns="${ns}/officeDocument/2006/extended-properties" xmlns:vt="${ns}/officeDocument/2006/docPropsVTypes"><Application>Lumbung</Application><Company>PT Fusionify Digital Store</Company></Properties>`});
  const dn=sheets.map((S,i)=>(S.filter?`<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">${lpX(`'${S.name}'!${S.filter.replace(/([A-Z]+)(\d+)/g,'$$$1$$$2')}`)}</definedName>`:'')+(S.titles?`<definedName name="_xlnm.Print_Titles" localSheetId="${i}">${lpX(`'${S.name}'!$${S.titles}:$${S.titles}`)}</definedName>`:'')).join('');
  files.push({name:'xl/workbook.xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="${ns}/spreadsheetml/2006/main" xmlns:r="${rel}"><workbookPr/><bookViews><workbookView activeTab="0"/></bookViews>`+
    `<sheets>${sheets.map((S,i)=>`<sheet name="${lpX(S.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets>${dn?`<definedNames>${dn}</definedNames>`:''}<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`});
  files.push({name:'xl/_rels/workbook.xml.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="${ns}/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${rel}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>`});
  if(!logo) sheets[0].draw=false;
  sheets.forEach((S,i)=>files.push({name:`xl/worksheets/sheet${i+1}.xml`,data:S.xml(i+1,foot)}));
  if(logo){ files.push({name:'xl/worksheets/_rels/sheet1.xml.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/drawing" Target="../drawings/drawing1.xml"/></Relationships>`});
    const E=640080; /* 0,7 inci */
    files.push({name:'xl/drawings/drawing1.xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<xdr:wsDr xmlns:xdr="${ns}/drawingml/2006/spreadsheetDrawing" xmlns:a="${ns}/drawingml/2006/main" xmlns:r="${rel}">`+
      `<xdr:oneCellAnchor><xdr:from><xdr:col>1</xdr:col><xdr:colOff>91440</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>45720</xdr:rowOff></xdr:from><xdr:ext cx="${E}" cy="${E}"/>`+
      `<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Logo Lumbung" descr="Logo Lumbung"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>`+
      `<xdr:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${E}" cy="${E}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>`});
    files.push({name:'xl/drawings/_rels/drawing1.xml.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/image" Target="../media/image1.png"/></Relationships>`});
    files.push({name:'xl/media/image1.png',data:logo}); }
  files.push({name:'xl/styles.xml',data:xml()});
  return {bytes:lpZip(files,D.at),sheets:sheets.length}; }

/* ---------- 5. unduh ---------- */
function lpBuild(s,kind){ const D=lpData(s); return kind==='pdf'?lpPdf(D):lpXlsx(D); }
function lpName(s,kind){ const D=simNow(); return `${EN?'Lumbung_Report':'Lumbung_Laporan'}_${String(s.id).replace(/[^\w-]+/g,'')}_${lpStamp(D)}.${kind}`; }
function lpDownload(s,kind){ const r=lpBuild(s,kind), type=kind==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const url=URL.createObjectURL(new Blob([r.bytes],{type})), a=document.createElement('a'); a.href=url; a.download=lpName(s,kind); a.rel='noopener'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000); return r; }
const lpBlock=s=>`<div class="sec"><h3>Laporan</h3><small>data simulasi</small></div><div class="rptbtns">
  <button class="dopt" data-rpt="pdf"><b>Unduh PDF</b><small>A4 · siap cetak</small></button><button class="dopt" data-rpt="xlsx"><b>Unduh Excel</b><small>7 lembar · bisa difilter</small></button></div>`;

/* ---------- 6. uji ?ujilaporan (Playwright: window.__ujilaporan) ----------
   Tiap gudang: PDF (kepala, xref menunjuk ke objek, %%EOF) dan XLSX (CRC tiap entri, semua XML terurai DOMParser).
   Sekali lagi dengan teks data berbahaya (<, &, kutip, kurung, garis miring terbalik) supaya pelolosan XML/PDF teruji. */
function lpCheckPdf(u8){ const s=Array.from(u8,b=>String.fromCharCode(b)).join(''), e=[];
  if(!s.startsWith('%PDF-1.4')) e.push('kepala'); if(!s.endsWith('%%EOF\n')) e.push('EOF');
  const sx=+(s.match(/startxref\n(\d+)\n%%EOF\n$/)||[])[1]; if(!(s.slice(sx,sx+4)==='xref')) e.push('startxref');
  const m=s.slice(sx).match(/^xref\n0 (\d+)\n/); if(!m) e.push('xref'); else { const n=+m[1], body=s.slice(sx+m[0].length);
    for(let i=1;i<n;i++){ const o=+body.slice(i*20,i*20+10); if(s.slice(o,o+String(i).length+6)!==`${i} 0 obj`) { e.push('offset '+i); break; } } }
  const pages=(s.match(/\/Type \/Page\b/g)||[]).length; return {ok:!e.length,err:e,pages}; }
function lpCheckXlsx(u8){ const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength), e=[], dec=new TextDecoder(), names=[];
  let p=u8.length-22; if(dv.getUint32(p,true)!==0x06054b50) return {ok:false,err:['EOCD']};
  const n=dv.getUint16(p+10,true); let c=dv.getUint32(p+16,true);
  for(let i=0;i<n;i++){ if(dv.getUint32(c,true)!==0x02014b50){ e.push('central '+i); break; } const crc=dv.getUint32(c+16,true), size=dv.getUint32(c+20,true), nl=dv.getUint16(c+28,true), off=dv.getUint32(c+42,true);
    const name=dec.decode(u8.subarray(c+46,c+46+nl)), lh=off+30+dv.getUint16(off+26,true)+dv.getUint16(off+28,true), data=u8.subarray(lh,lh+size); names.push(name);
    if(lpCrc(data)!==crc) e.push('crc '+name);
    if(/\.(xml|rels)$/.test(name)){ const doc=new DOMParser().parseFromString(dec.decode(data),'application/xml'); if(doc.getElementsByTagName('parsererror').length) e.push('xml '+name); }
    c+=46+nl+dv.getUint16(c+30,true)+dv.getUint16(c+32,true); }
  return {ok:!e.length,err:e,files:names.length}; }
function runReportTest(){ const R={pass:false,sites:[],hostile:null,galat:[]};
  try{ for(const s of SITES()){ const p=lpBuild(s,'pdf'), x=lpBuild(s,'xlsx'), cp=lpCheckPdf(p.bytes), cx=lpCheckXlsx(x.bytes);
      R.sites.push({id:s.id,pdfOk:cp.ok,pdfErr:cp.err,pages:cp.pages,pdfKB:Math.round(p.bytes.length/1024),xlsxOk:cx.ok,xlsxErr:cx.err,files:cx.files,xlsxKB:Math.round(x.bytes.length/1024)}); }
    /* data berbahaya */
    const s=SITES()[0], t=s.trucks.find(o=>o.state!=='away')||s.trucks[0], keep={a:s.address,d:t.driver,st:t.state}, bad='<b>&amp; "kutip" \'satu\' (kurung) \\miring\\ ]]> \u0007';
    const missKeep=new Set(I18N.miss.keys()); s.address=bad; t.driver=bad; if(t.state==='away') t.state='approach';
    try{ const p=lpBuild(s,'pdf'), x=lpBuild(s,'xlsx'); R.hostile={pdf:lpCheckPdf(p.bytes),xlsx:lpCheckXlsx(x.bytes)}; }
    finally{ s.address=keep.a; t.driver=keep.d; t.state=keep.st; for(const k of [...I18N.miss.keys()]) if(!missKeep.has(k)) I18N.miss.delete(k); }   /* teks uji bukan teks UI */
  }catch(err){ R.galat.push(String(err&&err.stack||err)); }
  R.miss=EN?[...I18N.miss].map(([k,v])=>({kunci:k,contoh:v})):[];
  R.pass=!R.miss.length&&!R.galat.length&&R.sites.length>0&&R.sites.every(x=>x.pdfOk&&x.xlsxOk&&x.pages>=1)&&!!R.hostile&&R.hostile.pdf.ok&&R.hostile.xlsx.ok;
  window.__ujilaporan=R; try{ console.log('ujilaporan',JSON.stringify(R)); }catch(_){} return R; }
