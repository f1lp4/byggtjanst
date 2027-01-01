/* Byggtjänst: Köksplanerare (helskärm) med IKEA METOD.
   Produkter, priser och art.nr: lib/kok-data.js (ikea.com/se/sv, hämtat KD.hamtat).
   Delregler (vilka lådor, gångjärn och hyllplan ett skåp får) är utlästa ur IKEAs färdiga METOD-kombinationer på ikea.com samma dag.
   EGNA ANTAGANDEN, anges också i inköpslistan: 4 ben per golvskåp, upphängningsskena = väggskåpens sammanlagda bredd per vägg,
   sockel i en obruten längd, passbitar och täcksidor sågas ur täcksidor med 4 mm sågspår, 12 mm tjock täcksida i fria ändar. */
(function(){
const art=a=>a.replace(/^s/,'').replace(/(\d{3})(\d{3})(\d{2})/,'$1.$2.$3'),plnk=a=>'https://www.ikea.com/se/sv/p/-'+String(a).replace(/\./g,'')+'/';
/* ---------- registrera fronter, bänkskivor och vitvaror ---------- */
const FR={};
for(const[id,serie,kul,c,prof,fo,rader]of KD.fr){const P={};for(const r of rader.split('|')){const[k,p,a]=r.split('~');P[k]={pris:+p,art:a};}
  FR[id]={id,serie,kul,c,prof,fo,P};FRONTF[id]=c;
  const e=IKEA.kok.fronter.find(x=>x.namn===id);if(e)e.farg=kul;else IKEA.kok.fronter.push({namn:id,farg:kul,url:plnk((P.d60x80||P.l60x40||Object.values(P)[0]).art)});}
IKEA.kok.fronter.sort((a,b)=>a.namn.localeCompare(b.namn,'sv'));
const FO={};for(const[k,v]of Object.entries(KD.fo)){FO[k]={};for(const r of v.split('|')){const[t,p,a]=r.split('~');FO[k][t]={pris:+p,art:a};}}
for(const[s,n,b,h,p,a]of KD.bs){const dek=s+' '+n.replace(/[,/]+/g,' ').replace(/\s+/g,' ').replace(/ (laminat|faner)$/,''),e=IKEA.kok.bankskiva.find(x=>x.art===art(a));
  if(e){e.dek=dek;e.pris=p;}else IKEA.kok.bankskiva.push({namn:dek,b,d:63.5,h,art:art(a),pris:p,url:plnk(a),typ:'skiva',dek});}
for(const x of IKEA.kok.bankskiva)if(!x.dek)x.dek=x.namn;
for(const[k,L]of Object.entries(KD.vv))for(const[t,b,p,s]of L){const a=art(s.match(/(\d{8})$/)[1]);if(VV[k].some(v=>v.art===a)){const v=VV[k].find(v=>v.art===a);v.pris=p;if(k==='ho')v.n=t;continue;}
  VV[k].push({n:t.replace(/kyl-\/frysskåp/,'kyl/frys').replace(/inbyggnadsdiskho/,'diskho'),b,pris:p,art:a,url:IKURL+s+'/'});}
for(const k in VV)VV[k].sort((a,b)=>a.pris-b.pris);
IK_FL.bank.push(['op','Öppet, hyllor']);IK_FL.vagg.push(['v','Vitrindörr'],['op','Öppet, hyllor']);IK_FL.hog.push(['80','Dörrar 80 + 120'],['1','En hög dörr'],['l2','2 lådor + dörr']);
for(const[k,n,w,d,h,z,r]of[['bank','Passbit bänk',50,600,800,80],['vagg','Passbit vägg',50,370,800,1400],['hog','Passbit hög',50,600,2000,80]])
  CAT['ik_kok_pass_'+k]={n,w,d,h,z,c:'#f2f1ec',p:[[0,0,0,1,1,1]],lbl:n,ik:{g:'kok',grp:IKEA_GRP.kok.n,sub:'Passbitar',typ:'pass',rad:k,art:'–',url:'',pris:null,namn:'Passbit'}};

/* ---------- vad som sitter i skåpets front ----------
   k: d dörr, v vitrindörr, l lådfront, lyft lucka, m diskmaskinsfront, blind, fyll, ugn, mikro, op, h88, d45. Mått i mm från skåpets mitt/underkant. */
window.ikLayout=function(f){
  if(!f.ik||f.ik.g!=='kok'||!/^(bank|vagg|hog)$/.test(f.ik.typ))return[];
  const D=ikDef(f),w=f.w,h=f.h,t=f.ik.typ,nm=f.ik.namn||'',o=[],a=-w/2,b=w/2,cm=v=>Math.round(v/10),add=(k,x0,x1,y0,y1,e)=>o.push({k,x0,x1,y0,y1,...e}),ner=t==='vagg';
  const hs=f.hang==='h'?-1:1;
  const dor=(y0,y1,hp,two,k='d')=>{if(y1-y0<30)return;const hc=cm(y1-y0),q=(x0,x1,s)=>add(k,x0,x1,y0,y1,{hp,hs:s,stå:hc>20,ner,del:k+cm(x1-x0)+'x'+hc});
    if(hc<=20){add('l',a,b,y0,y1,{hp:'mid',del:'l'+cm(w)+'x'+hc});return;}if(two){q(a,0,1);q(0,b,-1);}else q(a,b,hs);};
  const lad=(y0,y1,låda)=>{const hc=cm(y1-y0);add('l',a,b,y0,y1,{hp:'top',låda,del:'l'+cm(w)+'x'+hc});};
  if(/hörn/.test(nm)){
    if(t==='vagg'){add('d45',a,b,0,h,{hp:'bot',ner:1,del:'d40x'+cm(h)});return o;}
    if(w<1000){add('h88',a,b,0,h,{hp:'top',del:'h25x80'});return o;}
    const x=b-600;add('blind',a,x,0,h);const y=D.fl==='ld'?h-200:h;if(D.fl==='ld')add('l',x,b,y,h,{hp:'top',låda:'m',del:'l60x20',bl:60});add('d',x,b,0,y,{hp:'top',hs:1,stå:1,del:'d60x'+cm(y)});return o;}
  if(t==='bank'){
    if(D.app==='disk'){add('m',a,b,0,h,{hp:'top',del:w===450?'m45x80':'d'+cm(w)+'x'+cm(h)});return o;}
    if(D.app==='ugn'){lad(0,h-600,'m');add('ugn',a,b,h-600,h);return o;}
    if(D.app==='hallugn'){lad(0,100,'l');add('ugn',a,b,100,h-100);add('fyll',a,b,h-100,h,{del:'l'+cm(w)+'x10'});return o;}
    const fl=D.fl,två=w>=800,hf=D.app==='hallf',ho=D.app==='diskho';
    if(fl==='op')add('op',a,b,0,h);
    else if(fl==='ld'){dor(0,h-200,'top',två);lad(h-200,h,ho||hf?'':'m');}
    else if(fl==='2l'){lad(0,h/2,hf||ho?'h45':'h');lad(h/2,h,ho?'l37':hf?'m37':'h');}
    else if(fl==='3l'){lad(0,h/2,hf||ho?'h45':'h');lad(h/2,h*.75,hf?'m37':ho?'l37':'m');lad(h*.75,h,hf||ho?'':D.app==='hall'?'l':'m');}
    else if(fl==='4l')for(let i=0;i<4;i++)lad(h*i/4,h*(i+1)/4,i===3&&(hf||ho)?'':'m');
    else dor(0,h,'top',fl==='2d'||w>600);
  }else if(t==='vagg'){
    if(D.fl==='op')add('op',a,b,0,h);
    else if(D.fl==='lyft'||h<=400){if(h%400===0)for(let y=0;y<h;y+=400)add('lyft',a,b,y,y+400,{hp:'bot',ner,del:'l'+cm(w)+'x40'});else add('lyft',a,b,0,h,{hp:'bot',ner,del:'d'+cm(w)+'x'+cm(h)});}
    else dor(0,h,'bot',D.fl==='2d'||w>600||(D.fl==='v'&&w>400),D.fl==='v'?'v':'d');
  }else{
    const sp=(D.fl==='2d'&&w>=600)||w>600;
    if(D.app==='ugn'||D.app==='ugnmikro'){lad(0,400,'h');if(D.app==='ugnmikro'&&h<2200){o.length=0;lad(0,400,'h');lad(400,600,'m');add('ugn',a,b,600,1200);add('mikro',a,b,1200,1600);dor(1600,h,'bot',sp);}
      else{lad(400,800,'h');add('ugn',a,b,800,1400);if(D.app==='ugnmikro'){add('mikro',a,b,1400,1800);dor(1800,h,'bot',sp);}else dor(1400,h,'bot',sp);}}
    else if(D.fl==='l2'){lad(0,400,'h');lad(400,800,'h');dor(800,h,'mid',sp);}
    else if(D.fl==='80'){dor(0,800,'top',sp);dor(800,h,'bot',sp);}
    else if(D.fl==='1'&&h<=2000)dor(0,h,'mid',sp);
    else{const lo=Math.min(h,1400);dor(0,lo,h>lo?'top':'mid',sp);if(h>lo)dor(lo,h,'bot',sp);}
  }
  return o;
};
/* delar per skåp enligt IKEAs kombinationer. Nycklar: frontdelar (d60x80, l60x20 …) och KD.del (gj, H60x60, Lm60x60 …) */
window.ikDelar=function(f){
  const L=ikLayout(f),m={},p=(k,n=1)=>{if(n>0)m[k]=(m[k]||0)+n;},D=ikDef(f),nm=f.ik.namn||'',w=Math.round(f.w/10),dj=f.d>=500?60:37,h=f.h,t=f.ik.typ;
  let g=0,g95=0,tio={};
  for(const q of L){if(q.del){if(/^l\d+x10$/.test(q.del))tio[q.del]=(tio[q.del]||0)+1;else p(q.del);}
    const hc=Math.round((q.y1-q.y0)/10);
    if(q.k==='d'||q.k==='v'){if(/hörn/.test(nm))p('gjh');else if(D.app==='kyl'){if(hc===60)g++;else g95+=hc>=120?2:hc===100?1.5:1;}else g+=hc>=100?2:1;}
    if(q.k==='lyft')p('gjl');if(q.k==='h88')p('gj153');
    if(q.låda){const sp=q.låda.slice(1);p('L'+q.låda[0]+(q.bl||w)+'x'+(sp||dj));}}
  for(const k in tio)p(k,Math.ceil(tio[k]/2)); // lådfront 10 cm säljs i 2-pack
  p('gj',Math.ceil(g));p('gj95',Math.ceil(g95));
  const H='H'+w+'x'+dj,fl=D.fl;
  if(/hörn/.test(nm)){if(t==='vagg')p('H68',h>600?2:1);else p(w>100?'H128':'H88');return m;}
  if(f.ik.dm)return m;
  if(t==='bank'){if(/ugn/.test(D.app))p('kons');else if(!D.app&&/^(d|2d|ld|op)$/.test(fl)&&D.app!=='diskho')p(H);
    if(D.app==='hall')p(w>=80?'N80':'N60');}
  else if(t==='vagg'){if(D.app!=='flakt'&&h>400&&w>20)p(H);}
  else if(D.app==='ugn')p('fast',h>=2000?1:0);else if(D.app==='ugnmikro')p('fast');else if(D.app==='kyl')p('fast',/^(80|1)$/.test(fl)?0:1);
  else p(H,fl==='l2'?1:h>=2200?3:h>=2000?2:1);
  return m;
};
/* del i frontens serie; saknas den (täcksida, sockel, krönlist) tas närmaste FÖRBÄTTRA-kulör */
function frDel(id,k){const F=FR[id];if(!F)return null;if(F.P[k])return{...F.P[k],namn:F.serie,kul:F.kul};const o=FO[F.fo];if(o&&o[k])return{...o[k],namn:'FÖRBÄTTRA',kul:F.fo};return null;}
function frStl(id,b){const F=FR[id];if(!F)return[];const r=P=>Object.keys(P).filter(k=>k.startsWith('t'+b+'x')).map(k=>+k.split('x')[1]);let L=r(F.P);if(!L.length&&FO[F.fo])L=r(FO[F.fo]);return L.sort((x,y)=>x-y);}
ikFrontLista=function(f){return Object.entries(ikDelar(f)).filter(([k])=>/^[dvlhm]\d/.test(k)).flatMap(([k,n])=>{const q=k.match(/^(.)(\d+)x(\d+)/);return Array(n).fill([q[1],+q[2],+q[3]]);});};
const DN={d:'dörr',v:'vitrindörr',l:'lådfront',h:'dörr för bänkhörnskåp, 2 delar',m:'front för diskmaskin',t:'täcksida',s:'sockel 220 cm',k:'krönlist 221 cm'};
const frNamn=(id,k,x)=>{const F=FR[id],q=k.match(/^(.)(.*)$/);return(x?x.namn:F?F.serie:id)+' '+DN[q[1]]+', '+(x?x.kul:F?F.kul:'')+(q[2]?', '+q[2]+' cm':'')+(/^l\d+x10$/.test(k)?' (2-pack)':'');};
/* gamla inköpslistan: alla serier i stället för bara HAVSTORP beige */
vvInk=function(){
  const m=new Map(),ej=new Map(),L=(k,r)=>{const q=m.get(k);if(q)q[5]++;else m.set(k,r);},E=t=>ej.set(t,(ej.get(t)||0)+1);
  for(const f of S.furn){if(!f.ik||f.ik.g!=='kok')continue;
    for(const k of vvKinds(f)){if(k==='disk'&&f.ik.dm)continue;const v=vvOf(f,k);if(v)L('v'+v.art,['Kök','Vitvaror',v.n,v.art,'–',1,v.pris]);else E(VV_NAMN[k].toLowerCase());}
    if(f.ik.dm&&f.ik.pris==null)E('diskmaskin');
    if(FR[f.front])for(const[t,b,h]of ikFrontLista(f)){const k=t+b+'x'+h,x=frDel(f.front,k);L(f.front+k,['Kök','Luckor och fronter',frNamn(f.front,k,x)+(x?'':' (storleken finns inte i serien, kontrollera indelningen)'),x?art(x.art):'–',f.front,1,x?x.pris:null]);}}
  return{rader:[...m.values()],ej:[...ej].map(([k,n])=>n+' '+k).join(', ')};
};
/* ---------- täcksidor i fria ändar ---------- */
const lok=(f,x,y)=>{const r=rad(f.rot||0),c=Math.cos(r),s=Math.sin(r);return{x:f.x+c*x-s*y,y:f.y+s*x+c*y};};
window.kokTack=function(){
  const out=[];if(!S.kok||S.kok.ts===false)return out;
  for(const f of S.furn){if(!f.ik||f.ik.g!=='kok'||!/^(bank|vagg|hog)$/.test(f.ik.typ))continue;
    const ws=S.walls.filter(w=>lvOf(w)===lvOf(f)),os=S.furn.filter(o=>o!==f&&lvOf(o)===lvOf(f)),z0=f.z||0,z1=z0+f.h;
    for(const s of[-1,1]){const val=(f.ts||{})[s];if(val===0)continue;const ss=f.mir?-s:s; // s = sida i vyn framifrån
      if(val!==1){const täckt=y=>{const p=lok(f,s*(f.w/2+16),y);return ws.some(w=>ptSeg(p,w.a,w.b).d<w.t/2+2)||os.some(o=>o.ik&&o.ik.typ!=='skiva'&&(o.z||0)<=z0+10&&(o.z||0)+o.h>=z1-10&&inFurn(o,p));};
        if(täckt(-f.d/2+50)&&täckt(f.d/2-50))continue;if(/hörn/.test(f.ik.namn)&&täckt(-f.d/2+50))continue;}
      const golv=f.ik.typ==='hog';out.push({f,s:ss,y0:golv?-z0:0,y1:f.h,b:f.d>450?62:39});}
    // L-formade hörnskåp: gaveln på det andra benet
    if(f.w<1000&&/hörn/.test(f.ik.namn)&&(f.ts||{}).b!==0){const sx=f.mir?1:-1,täckt=x=>{const p=lok(f,x,f.w-f.d/2+16);return ws.some(w=>ptSeg(p,w.a,w.b).d<w.t/2+2)||os.some(o=>o.ik&&(o.z||0)<=z0+10&&(o.z||0)+o.h>=z1-10&&inFurn(o,p));};
      if(!(täckt(sx*(f.w/2-50))&&täckt(sx*(f.w/2-f.d+50))))out.push({f,ben:sx,y0:0,y1:f.h,b:f.d>450?62:39});}}
  return out;
};
/* ---------- komplett inköpslista för köket: [grupp, artikel, art.nr, antal, pris, url] ---------- */
function pack1(L,stl){ // lägg remsor i så få skivor som går: L = längder (mm), stl = tillgängliga längder (cm) → {cm:antal}
  const m={},B=[];for(const l of L.slice().sort((a,b)=>b-a)){const q=B.find(b=>b.r>=l+4);if(q){q.r-=l+4;continue;}const s=stl.find(c=>c*10>=l-1);if(s==null){m.X=(m.X||0)+1;continue;}B.push({s,r:s*10-l});}
  for(const b of B)m[b.s]=(m[b.s]||0)+1;return m;}
window.kokInk=function(only){
  const R=new Map(),not=[],ej=new Map(),add=(g,n,a,p,ant,url)=>{if(!(ant>0))return;const k=g+a+n,r=R.get(k);if(r)r[3]+=ant;else R.set(k,[g,n,a,ant,p,url]);},E=(t,n=1)=>ej.set(t,(ej.get(t)||0)+n);
  const FS=only?[only]:S.furn.filter(f=>f.ik&&f.ik.g==='kok'),full=!S.kok||S.kok.del!==false;let hdl=0,ben=0,utanF=0;const sp=new Map(),pass=new Map();
  for(const f of FS){const t=f.ik.typ;
    if(t==='pass'){const k=(f.front||'')+'|'+f.h;if(!pass.has(k))pass.set(k,[]);pass.get(k).push(f.w);continue;}
    if(f.ik.dm||t==='fri'){if(f.ik.pris!=null)add('Vitvaror',f.ik.namn,f.ik.art,f.ik.pris,1,f.ik.url);else E(f.ik.dm?'diskmaskin':f.ik.namn.split(',')[0]);}
    else add(t==='skiva'?'Bänkskiva':'Stommar',f.ik.namn,f.ik.art,f.ik.pris,1,f.ik.url);
    for(const k of vvKinds(f)){if(k==='disk'&&f.ik.dm)continue;const v=vvOf(f,k);if(v)add(/^(ho|kran)$/.test(k)?'Diskho och blandare':'Vitvaror',v.n,v.art,v.pris,1,v.url);else E(VV_NAMN[k].toLowerCase());}
    if(!/^(bank|vagg|hog)$/.test(t))continue;
    for(const[k,n]of Object.entries(ikDelar(f))){
      if(/^[dvlhm]\d/.test(k)){if(!FR[f.front]){utanF+=n;continue;}const x=frDel(f.front,k);if(x)add('Fronter',frNamn(f.front,k,x),art(x.art),x.pris,n,plnk(x.art));else{add('Fronter',frNamn(f.front,k)+' – finns inte i serien, välj annan indelning','–',null,n,'');}}
      else if(full){const d=KD.del[k];if(d)add(k[0]==='L'?'Lådor':/^H|fast/.test(k)?'Hyllplan':'Gångjärn och beslag',d[2]+(/^(H\d\dx|gj)/.test(k)?' (2-pack)':''),art(d[1]),d[0],n,plnk(d[1]));}}
    if(!FR[f.front]||FR[f.front].prof!=='gr')hdl+=ikLayout(f).filter(q=>q.hp).length;
    if(t!=='vagg'&&!f.ik.dm)ben+=4;if(t!=='bank'){const k=lvOf(f)+'|'+Math.round(f.rot||0)+'|'+t;sp.set(k,(sp.get(k)||0)+f.w);}}
  if(only&&!only.ik)return{rader:[],not,ej};
  const K=S.kok||{},H=K.hdl&&(S.ikFront||{}).hdl!=='inga'&&KD.hdl.find(h=>h[5]===K.hdl);
  if(hdl){if(H){const två=H[3]<2000;add('Handtag',H[0]+' '+H[1]+', '+H[2]+(H[3]?', '+H[3]+' mm':'')+(två?' (2-pack)':''),art(H[5]),H[4],only?hdl/2:Math.ceil(hdl/(två?2:1)),plnk(H[5]));}else if((S.ikFront||{}).hdl!=='inga')E('handtag ('+hdl+' st behövs)');}
  const TK=kokTack().filter(t=>!only||t.f===only),tg=new Map();
  for(const t of TK){const k=(t.f.front||'')+'|'+t.b;if(!tg.has(k))tg.set(k,[]);tg.get(k).push(t.y1-t.y0);}
  const skiv=(id,b,m,g)=>{for(const[s,n]of Object.entries(m)){if(s==='X'){not.push(n+' '+g+' är högre än längsta täcksidan i serien.');continue;}const x=frDel(id,'t'+b+'x'+s);if(x)add('Täcksidor och passbitar',frNamn(id,'t'+b+'x'+s,x)+(g==='passbit'?' (sågas till passbitar)':''),art(x.art),x.pris,n,plnk(x.art));}};
  for(const[k,L]of tg){const[id,b]=k.split('|');if(!FR[id]){E('täcksida',L.length);continue;}skiv(id,b,only?L.reduce((m,l)=>{const s=frStl(id,b).find(c=>c*10>=l-1)||'X';m[s]=(m[s]||0)+1;return m;},{}):pack1(L,frStl(id,b)),'täcksida');}
  for(const[k,L]of pass){const[id,h]=k.split('|');if(!FR[id]){E('passbit',L.length);continue;}const s=frStl(id,39).find(c=>c*10>=h-1)||'X';if(L.some(w=>w>390))not.push('En passbit är bredare än 39 cm, välj ett smalare skåp i stället.');const B=[];for(const w of L.sort((a,b)=>b-a)){const q=B.find(i=>B[i]>=w+4);let i=B.findIndex(r=>r>=w+4);if(i<0)B.push(390-w);else B[i]-=w+4;}skiv(id,39,{[s]:B.length},'passbit');}
  if(!only){
    // sockel: bänkraderna (med fria gavlar) och högskåpen, per front
    const so=new Map(),sl=(id,l)=>so.set(id||'',(so.get(id||'')||0)+l);for(const r of sockelRuns())sl((r.R.g.find(q=>q.front)||{}).front,r.len);
    let vs=0;for(const f of FS)if(f.ik.typ==='hog'&&f.z>0){if(ikDef(f).app==='kyl')vs++;else sl(f.front,f.w);}
    for(const[id,l]of so){const x=frDel(id,'s'),n=Math.ceil(l/2200);if(x)add('Sockel och lister',frNamn(id,'s',x),art(x.art),x.pris,n,plnk(x.art));else E('sockel ('+(l/1000).toFixed(1).replace('.',',')+' m)');}
    const V=KD.del;if(vs)add('Sockel och lister',V.vsock[2],art(V.vsock[1]),V.vsock[0],vs,plnk(V.vsock[1]));
    if(K.kron){const kr=new Map();for(const f of FS)if(/^(vagg|hog)$/.test(f.ik.typ)&&!/hörn/.test(f.ik.namn))kr.set(f.front||'',(kr.get(f.front||'')||0)+f.w);for(const[id,l]of kr){const x=frDel(id,'k');if(x)add('Sockel och lister',frNamn(id,'k',x),art(x.art),x.pris,Math.ceil(l/2210),plnk(x.art));}}
    if(full){if(ben)add('Gångjärn och beslag',V.ben[2]+' (2-pack)',art(V.ben[1]),V.ben[0],ben/2,plnk(V.ben[1]));let sk=0;for(const l of sp.values())sk+=Math.ceil(l/2000);add('Gångjärn och beslag',V.skena[2]+', 200 cm',art(V.skena[1]),V.skena[0],sk,plnk(V.skena[1]));}
    const bb=bankBoard(),DK=IKEA.kok.bankskiva.filter(x=>x.dek===bb.dek&&x.pris!=null),BT=bankTops();let stl=0;
    const rest=[];BT.slice().sort((a,b)=>(b.x1-b.x0)-(a.x1-a.x0)).forEach(r=>{const L=Math.round(r.x1-r.x0);stl+=L;const spill=rest.findIndex(v=>v>=L+4);if(spill>=0){rest[spill]-=L+4;return;}let best=null;const A=DK.find(x=>x.b===186),B=DK.find(x=>x.b===246);
      if(A&&B){for(let i=0;i<8;i++){const j=Math.max(0,Math.ceil((L-i*2460)/1860)),p=i*B.pris+j*A.pris;if(!best||p<best.p)best={p,L:[[B,i],[A,j]]};}}else best={L:[[bb,Math.ceil(L/(bb.b*10))]]};
      rest.push(best.L.reduce((q,[x,n])=>q+x.b*10*n,0)-L);for(const[x,n]of best.L)add('Bänkskiva',(x.dek||x.namn)+', '+x.b+'x'+x.d+'x'+String(x.h).replace('.',',')+' cm',x.art,x.pris,n,x.url);
      if(r.yf-r.yb>bb.d*10+1)not.push('En bänkrad är '+Math.round(r.yf-r.yb)+' mm djup, djupare än skivans 635 mm.');});
    const s=K.st!=null&&K.st!==''&&KD.st[K.st];if(s&&stl){let n=0;BT.forEach(r=>n+=Math.ceil((r.x1-r.x0)/1196));add('Stänkskydd',s[0]+', 119,6x55 cm',art(s[2]),s[1],n,plnk(s[2]));}
    if(K.lj!=null&&K.lj!==''){const nm=ljTyp[K.lj];for(const f of FS)if(f.ik.typ==='vagg'&&!/hörn/.test(f.ik.namn)&&ikDef(f).app!=='flakt'){const q=KD.lj.filter(x=>x[0]===nm&&x[1]*10<=f.w).pop();if(q)add('Belysning',q[0]+', '+q[1]+' cm',art(q[3]),q[2],1,plnk(q[3]));}}
  }
  if(utanF)E('fronter ('+utanF+' st, välj serie under Fronter)');
  const ord=['Stommar','Fronter','Lådor','Hyllplan','Gångjärn och beslag','Handtag','Täcksidor och passbitar','Sockel och lister','Bänkskiva','Stänkskydd','Belysning','Diskho och blandare','Vitvaror'],rader=[...R.values()].sort((a,b)=>ord.indexOf(a[0])-ord.indexOf(b[0])||a[1].localeCompare(b[1],'sv'));
  return{rader,not,ej:[...ej].map(([k,n])=>n>1&&!/\(/.test(k)?n+' '+k:k),sum:rader.reduce((s,r)=>s+(r[4]||0)*r[3],0),utanPris:rader.filter(r=>r[4]==null).length};
};
const ljTyp=[...new Set(KD.lj.map(x=>x[0]))];
const LISTNOT='Priser från ikea.com/se hämtade '+KD.hamtat+' (stommar '+IKEA.hamtat+'), kontrollera före köp. Antaganden: 4 ben per golvskåp, skena = skåpens bredd per vägg, sockel, täcksidor och passbitar med skarv och 4 mm sågspår. Täcksidor och sockel i FÖRBÄTTRA används där serien saknar egna. Bänkskivor: kortare rader tas ur spill från längre där det räcker. Ingår inte: installation, vattenlås, ventilationsrör, drivdon till belysning, skruv, silikon, kantlister och skarvbeslag.';
const gammalInk=ikeaInk;
ikeaInk=function(box,sec,note){
  if(!S.kok||!S.furn.some(f=>f.ik&&f.ik.g==='kok'))return gammalInk(box,sec,note);
  sec('10. Kök och garderob (IKEA)');const I=kokInk();
  inkTable(box,'Kök: stommar, fronter, beslag, bänkskiva och vitvaror',['Grupp','Artikel','Art.nr','Antal','À-pris (kr)','Summa (kr)'],I.rader.map(r=>[r[0],r[1],r[2],r[3],r[4]!=null?r[4]:'–',r[4]!=null?r[4]*r[3]:'–']),[['Summa kök','','','','',I.sum]]);
  if(I.ej.length)note('Ej valt, ingår inte i summan: '+I.ej.join(', ')+'.');if(I.utanPris)note(I.utanPris+' rad(er) saknar pris.');for(const n of new Set(I.not))note(n);note(LISTNOT);
  const alla=S.furn,g=alla.filter(f=>f.ik&&f.ik.g==='garderob');if(g.length){try{S.furn=g;gammalInk(box,()=>{},note);}finally{S.furn=alla;}}
};

/* =====================  PLANERAREN  ===================== */
const css=document.createElement('style');css.textContent=`
#kp{position:fixed;inset:0;z-index:40;background:var(--bg);color:var(--ink);display:grid;grid-template:auto minmax(0,1fr)/300px minmax(0,1fr) 320px;grid-template-areas:"h h h" "k m e";font-size:13px}
#kp[hidden]{display:none}
#kp header{grid-area:h;display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:7px 12px;background:var(--panel);border-bottom:1px solid var(--line)}
#kp header b.t{font-size:16px;color:var(--navy)}#kp header .pris{margin-left:auto;text-align:right;line-height:1.15}#kp header .pris b{font-size:18px;font-variant-numeric:tabular-nums}#kp header .pris small{display:block;color:var(--mute);font-size:11px}
#kp .kk,#kp .ke{background:var(--panel);overflow:auto;min-height:0;padding:10px 12px}#kp .kk{grid-area:k;border-right:1px solid var(--line)}#kp .ke{grid-area:e;border-left:1px solid var(--line)}
#kp .km{grid-area:m;display:flex;flex-direction:column;min-width:0;min-height:0}
#kp .flik{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px}#kp .flik button,#kp .chip{padding:4px 9px;border-radius:14px;font-size:12px}#kp .on{background:var(--acc)!important;color:var(--acc-ink)!important;border-color:var(--acc)!important}
#kp h4{margin:12px 0 6px;font-size:12px;color:var(--mute);font-weight:600}#kp h4:first-child{margin-top:0}
#kp .kort{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px}#kp .kort button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 4px;height:auto;white-space:normal;line-height:1.2;font-size:12px;touch-action:pan-y}#kp .kort svg{height:58px;max-width:100%}#kp .kort small{color:var(--mute);font-variant-numeric:tabular-nums}#kp .kort .on small{color:inherit}
#kp .rut{display:grid;grid-template-columns:1fr 1fr;gap:5px}#kp .rut button{display:flex;gap:7px;align-items:center;text-align:left;padding:5px 7px;height:auto;white-space:normal;line-height:1.2;font-size:12px}#kp .rut i{flex:none;width:26px;height:30px;border-radius:3px;border:1px solid rgba(0,0,0,.25)}#kp .rut small{display:block;color:var(--mute)}#kp .rut .on small{color:inherit}
#kpE{flex:1;min-height:0;overflow:auto;background:var(--bg);position:relative}#kpE svg{display:block;touch-action:pan-x pan-y;user-select:none;-webkit-user-select:none}#kpE [data-f]{cursor:grab;touch-action:none}
#kp3{flex:1.05;min-height:0;position:relative;border-top:1px solid var(--line)}#kp3 #p3{display:block!important;position:absolute;inset:0;border:0}#kp3 #cutBox,#kp3 #bRender,#kp3 #bSketch{display:none}
#kp.v-e #kp3,#kp.v-3 #kpE{display:none}
#kp .varn{border-left:3px solid var(--warn);padding:3px 8px;margin:4px 0;background:var(--bg);font-size:12px}
#kp table{width:100%;border-collapse:collapse;font-size:12px}#kp td{padding:3px 4px 3px 0;border-bottom:1px solid var(--line);vertical-align:top}#kp td.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}#kp td a{color:inherit}#kp .gr td{font-weight:600;padding-top:9px}
#kp .row select{width:170px}#kp .btns button{font-size:12px}
#kpM{display:none}#kpG{position:fixed;z-index:50;pointer-events:none;background:var(--acc);color:var(--acc-ink);padding:4px 9px;border-radius:6px;font-size:12px}
#kpT{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:55;background:#222;color:#fff;padding:8px 14px;border-radius:8px;font-size:13px;max-width:90vw}
.kpOpen{width:100%;padding:11px!important;height:auto!important;font-size:14px!important;font-weight:600;background:var(--acc)!important;color:var(--acc-ink)!important;border-color:var(--acc)!important}
@media (max-width:900px){#kp{grid-template:auto minmax(0,1.15fr) auto minmax(0,1fr)/minmax(0,1fr);grid-template-areas:"h" "m" "f" "k"}#kp .ke{grid-area:k;border:0}#kp .kk{border:0}#kpM{grid-area:f;display:flex;background:var(--panel);border-block:1px solid var(--line)}#kpM button{flex:1;border:0;border-radius:0;padding:9px 4px}#kp.m-k .ke,#kp:not(.m-k) .kk{display:none}#kp header{padding:5px 8px;gap:5px 8px}#kp header b.t,#kp header .bred,#kp header .pris small{display:none}#kp header button{padding:4px 8px;min-height:32px;font-size:12px}#kp header select{max-width:38vw}#kp header .pris b{font-size:15px}}
@media (max-width:900px) and (orientation:landscape){#kp{grid-template:auto minmax(0,1fr) auto/minmax(0,1.5fr) minmax(0,1fr);grid-template-areas:"h h" "m k" "m f"}}
/* iPhone: håll knapparna fria från kameraurtag, rundade hörn och hemstrecket */
#kp{padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left)}#kp header{padding-top:max(6px,env(safe-area-inset-top))!important}#kp .kk,#kp .ke{padding-bottom:max(12px,env(safe-area-inset-bottom))}
@media (max-width:900px) and (orientation:landscape){#kpM{padding-bottom:env(safe-area-inset-bottom)}}
html.touch #kp select,html.touch #kp input:not([type=checkbox]){font-size:16px}#kpT{bottom:max(24px,env(safe-area-inset-bottom))}`;
document.head.append(css);
const el=document.createElement('div');el.id='kp';el.hidden=true;el.className='v-b m-k';el.innerHTML='<header></header><div class="kk"></div><div class="km"><div id="kpE"></div><div id="kp3"></div></div><nav id="kpM"><button data-m="k">Lägg till</button><button data-m="e">Valt och lista</button></nav><div class="ke"></div>';document.body.append(el);
const q=s=>el.querySelector(s),kr=v=>v==null?'–':Math.round(v).toLocaleString('sv-SE')+' kr';
const KP=window.KP={w:null,s:1,flik:'skap',typ:'bank',inr:'',dj:60,vy:'b',ute:'valt',hist:null};
function kfg(){if(!S.kok)S.kok={ts:true,del:true,hdl:'50338419'};return S.kok;}
function toast(t){const d=document.createElement('div');d.id='kpT';d.textContent=t;document.querySelectorAll('#kpT').forEach(x=>x.remove());document.body.append(d);setTimeout(()=>d.remove(),4200);}
/* väggens koordinater sedd framifrån: u åt höger längs väggen, v ut i rummet */
function fram(){const w=wallById(KP.w);if(!w)return null;const d=wdir(w),s=KP.s,ex={x:d.x*s,y:d.y*s},n={x:-ex.y,y:ex.x},A=s>0?w.a:w.b,L=d.L,rot=((Math.round(Math.atan2(ex.y,ex.x)*180/Math.PI*100)/100)+360)%360;
  return{w,ex,n,A,L,rot,uv:p=>{const x=p.x-A.x,y=p.y-A.y;return{u:x*ex.x+y*ex.y,v:x*n.x+y*n.y-w.t/2};},xy:(u,v)=>({x:A.x+ex.x*u+n.x*(v+w.t/2),y:A.y+ex.y*u+n.y*(v+w.t/2)})};}
function fria(F){ // fria sträckor längs väggen (mellan anslutande väggar)
  const ws=S.walls.filter(w=>w!==F.w&&lvOf(w)===lvOf(F.w)),tr=u=>{for(const v of[40,300]){const p=F.xy(u,v);if(ws.some(w=>ptSeg(p,w.a,w.b).d<w.t/2))return true;}return false;},out=[];let a=null;
  const fin=(x,y)=>{for(let i=0;i<7;i++){const m=(x+y)/2;tr(m)===tr(x)?x=m:y=m;}return(x+y)/2;};
  for(let u=0;u<=F.L;u+=20){const t=tr(u);if(!t&&a==null)a=u?fin(u-20,u):0;if(t&&a!=null){out.push([a,fin(u-20,u)]);a=null;}}if(a!=null)out.push([a,F.L]);return out.filter(r=>r[1]-r[0]>100).map(r=>r.map(v=>Math.round(v)));}
const kökf=f=>(f.ik&&f.ik.g==='kok')||/^(base|fridge|stove)$/.test(f.type);
const spår=f=>{const o=[[-f.w/2,-f.d/2,f.w,f.d]];if(f.ik&&/hörn/.test(f.ik.namn)&&f.w<1000)o.push([f.mir?f.w/2-f.d:-f.w/2,-f.d/2,f.d,f.w]);return o;}; // skåpets yta på golvet (L-form för 88- och 68-hörn)
function saker(F){const egna=[],andra=[];
  for(const f of curFurn()){const c=F.uv(f),dr=Math.abs((((f.rot||0)-F.rot)%360+540)%360-180);
    if(dr<2&&Math.abs(c.v-f.d/2)<160&&c.u>-60&&c.u<F.L+60){if(f.ik&&f.ik.typ==='skiva')continue;egna.push({f,u0:c.u-f.w/2,u1:c.u+f.w/2,z0:f.z||0,z1:(f.z||0)+f.h,kok:!!kökf(f)});continue;}
    for(const r of spår(f)){const P=[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>F.uv(lok(f,r[0]+a*r[2],r[1]+b*r[3]))),u0=Math.min(...P.map(p=>p.u)),u1=Math.max(...P.map(p=>p.u)),v0=Math.min(...P.map(p=>p.v)),v1=Math.max(...P.map(p=>p.v));if(v0<560&&v1>20&&u1>0&&u0<F.L)andra.push({f,u0,u1,z0:f.z||0,z1:(f.z||0)+f.h});}}
  return{egna:egna.sort((a,b)=>a.u0-b.u0),andra};}
const öppn=F=>S.open.filter(o=>o.wall===F.w.id).map(o=>{const u=KP.s>0?o.c:F.L-o.c;return{o,u0:u-o.w/2,u1:u+o.w/2,z0:o.sill||0,z1:(o.sill||0)+o.h,d:o.kind!=='window'};});
const skär=(a,b,t=3)=>a.u0<b.u1-t&&a.u1>b.u0+t&&a.z0<b.z1-t&&a.z1>b.z0+t;
const sätt=(F,f,u0)=>{const p=F.xy(u0+f.w/2,f.d/2);f.x=Math.round(p.x*10)/10;f.y=Math.round(p.y*10)/10;f.rot=F.rot;};
/* lägg till: första lediga plats, helst till höger om det valda skåpet */
function plats(F,w,z0,z1,nära){const{egna,andra}=saker(F),B=[...egna,...andra,...öppn(F).filter(o=>o.d||z0>=900)],fr=fria(F),ok=u=>fr.some(r=>u>=r[0]-1&&u+w<=r[1]+1)&&!B.some(b=>skär({u0:u,u1:u+w,z0,z1},b)),K=new Set();
  const rad0=egna.filter(e=>e.z0<z1&&e.z1>z0),c=[];for(const r of fr)c.push(r[0],r[1]-w);for(const b of B)if(b.z0<z1&&b.z1>z0)c.push(b.u1,b.u0-w);for(const e of egna)c.push(e.u0,e.u1-w);
  const g=c.map(Math.round).filter(u=>!K.has(u)&&K.add(u)&&ok(u));if(!g.length)return null;
  const s=nära&&egna.find(e=>e.f.id===nära);if(s){if(s.z0<z1&&s.z1>z0){if(ok(Math.round(s.u1)))return Math.round(s.u1);if(ok(Math.round(s.u0-w)))return Math.round(s.u0-w);}return g.sort((a,b)=>Math.abs(a-s.u0)-Math.abs(b-s.u0))[0];}
  if(rad0.length){const e=rad0[rad0.length-1];if(ok(Math.round(e.u1)))return Math.round(e.u1);}return g.sort((a,b)=>a-b)[0];}
function nyttSkåp(key,o={}){const t=CAT[key],f={id:uid(),lv:curLv().id,type:key,name:t.n,w:t.w,d:t.d,h:t.h,x:0,y:0,rot:0,color:t.c};if(t.z)f.z=t.z;f.ik={...t.ik};
  const id=(S.ikFront||{}).kok;if(id&&!/^(fri|skiva)$/.test(t.ik.typ)){f.front=id;f.fcol=FRONTF[id];}if(t.ik.typ==='vagg'&&kfg().vz)f.z=kfg().vz;for(const k of['fl','app','vv','w','h','z','d','mir'])if(o[k]!=null)f[k]=o[k];return f;}
function lägg(key,o={},u){
  const F=fram();if(!F){toast('Välj eller skapa en vägg först.');return null;}const f=nyttSkåp(key,o),z0=f.z||0,horn=/hörn/.test((f.ik||{}).namn||'');
  if(u==null){if(horn){const{egna,andra}=saker(F),fr=fria(F),fri=u0=>![...egna,...andra].some(b=>skär({u0,u1:u0+f.w,z0,z1:z0+f.h},b));
      for(const r of fr){if(r[1]-r[0]<f.w)continue;if(fri(r[0])){u=r[0];break;}if(fri(r[1]-f.w)){u=r[1]-f.w;f.mir=true;break;}}}
    else if(f.ik&&(/^flakt/.test(f.ik.vk||'')||ikDef(f).app==='flakt')){const hl=saker(F).egna.find(e=>e.f.type==='stove'||(e.f.ik&&/^hall/.test(ikDef(e.f).app||'')));if(hl){const x=Math.round((hl.u0+hl.u1)/2-f.w/2);if(!saker(F).egna.some(b=>skär({u0:x,u1:x+f.w,z0,z1:z0+f.h},b)))u=x;}}
    if(u==null&&!horn)u=plats(F,f.w,z0,z0+f.h,sel&&sel.kind==='furn'&&sel.id);}
  if(u==null){toast('Det finns ingen ledig plats för '+f.w/10+' cm på väggen. Ta bort något eller välj ett smalare skåp.');return null;}
  sätt(F,f,u);visaMobler();kfg();S.furn.push(f);if(!o.tyst){changed({furnOnly:true});select({kind:'furn',id:f.id});}return f;}
/* ---------- kontroller och glapp ---------- */
function glapp(F){const{egna,andra}=saker(F),fr=fria(F),ut=[];
  for(const typ of['bank','vagg','hog']){const E=egna.filter(e=>e.f.ik&&(e.f.ik.typ===typ||e.f.ik.rad===typ));
    for(const e of E){if(e.f.ik.typ==='pass')continue;for(const s of[-1,1]){const k=s>0?e.u1:e.u0;let b=null,vg=0;
      for(const r of fr){const v=s>0?r[1]:r[0];if((v-k)*s>=-2)b=b==null?v:s>0?Math.min(b,v):Math.max(b,v);}
      for(const g of[...egna,...andra])if(g.f!==e.f&&g.z0<e.z1-20&&g.z1>e.z0+20){const v=s>0?g.u0:g.u1;if((v-k)*s>=-2&&(b==null||(b-v)*s>0)){b=v;vg=1;}}
      if(b==null)continue;const w=(b-k)*s;if(w>=(vg?17:8)&&w<=200)ut.push({e,typ,u0:Math.min(k,b),w:Math.round(w)});}}}
  const m=new Map();for(const g of ut)m.set(g.typ+Math.round(g.u0),g);return[...m.values()];}
function fyllGlapp(){const F=fram();if(!F)return;let n=0;for(const g of glapp(F)){const f=nyttSkåp('ik_kok_pass_'+g.typ,{w:g.w,h:g.e.f.h,z:g.e.f.z||0,d:g.e.f.d});f.front=g.e.f.front;f.fcol=g.e.f.fcol;f.ik.namn='Passbit '+g.w+' mm';sätt(F,f,g.u0);S.furn.push(f);n++;}
  if(n){kfg();changed({furnOnly:true});}toast(n?n+' passbit'+(n>1?'ar':'')+' inlagd'+(n>1?'a':'')+'.':'Inga glapp mellan 8 och 200 mm på den här väggen.');}
function kontroll(F){const{egna,andra}=saker(F),L=[],fr=fria(F),nm=e=>e.f.name+' '+e.f.w/10,tak=(F.w.h||curLv().h),Ö=öppn(F);
  egna.forEach((e,i)=>{if(!e.kok)return;
    for(const g of egna.slice(i+1))if(skär(e,g))L.push([e.f.id,nm(e)+' och '+nm(g)+' krockar.']);for(const g of andra)if(skär(e,g))L.push([e.f.id,nm(e)+' krockar med '+(g.f.name||'möbel')+' på en annan vägg.']);
    for(const o of Ö)if(skär(e,o))L.push([e.f.id,nm(e)+' täcker '+(o.d?'en dörröppning.':'ett fönster.')]);
    if(!fr.some(r=>e.u0>=r[0]-3&&e.u1<=r[1]+3))L.push([e.f.id,nm(e)+' går in i en anslutande vägg.']);if(e.z1>tak+2)L.push([e.f.id,nm(e)+' når '+Math.round(e.z1)+' mm, högre än väggens '+tak+' mm.']);
    if(e.f.ik&&/^(bank|vagg|hog)$/.test(e.f.ik.typ))for(const k of Object.keys(ikDelar(e.f)))if(/^[dvlhm]\d/.test(k)&&FR[e.f.front]&&!frDel(e.f.front,k))L.push([e.f.id,nm(e)+': '+DN[k[0]]+' '+k.slice(1)+' finns inte i '+e.f.front+'.']);});
  for(const r of fr)for(const e of egna)if(e.f.ik&&/^(bank|hog|vagg)$/.test(e.f.ik.typ)&&!/hörn/.test(e.f.ik.namn)&&(Math.abs(e.u0-r[0])<8||Math.abs(e.u1-r[1])<8)){L.push([e.f.id,nm(e)+' står dikt mot sidoväggen. Lämna plats för en passbit så att dörr och låda går att öppna helt (min bedömning, kontrollera mot IKEAs anvisning).']);}
  const g=glapp(F);if(g.length)L.push([null,g.length+' glapp att fylla med passbit: '+g.map(x=>x.w+' mm').join(', ')+'.']);return L;}
/* ---------- uppställning (SVG) ---------- */
const X=v=>v.toFixed(1);
function frontSVG(f,x0,y){ // x0 = vänsterkant, y(z) = skärmens y för höjd över skåpets underkant
  const c=f.fcol||'#ebe8e0',mk=new THREE_Color(c),k='rgba('+(mk.l<.35?'255,255,255':'0,0,0')+',',L=ikLayout(f),P=(FR[f.front]||{}).prof,H=P==='gr'?null:window.kokHandtag?kokHandtag():['','handtag','antracit',192];let s='';
  const X0=(q,a)=>f.mir?x0+f.w/2-(a?q.x0:q.x1):x0+f.w/2+(a?q.x1:q.x0),R=(x,y0,w,h,e)=>`<rect x="${X(x)}" y="${X(y0)}" width="${X(Math.max(1,w))}" height="${X(Math.max(1,h))}" ${e}/>`;
  if(f.ik&&f.ik.typ==='pass')return R(x0,y(f.h),f.w,f.h,`fill="${c}" stroke="${k}.5)" stroke-dasharray="12 8" vector-effect="non-scaling-stroke"`);
  if(!L.length){const fri=f.ik&&f.ik.typ==='fri',vk=f.ik&&f.ik.vk||'';s+=R(x0,y(f.h),f.w,f.h,`fill="${f.color||'#ddd'}" stroke="#555" vector-effect="non-scaling-stroke" rx="6"`);if(/^kyl$/.test(vk)||f.type==='fridge')s+=R(x0,y(f.h*.36),f.w,4,'fill="#777"');if(f.type==='stove'||vk==='mikro')s+=R(x0+40,y(f.h*.72),f.w-80,f.h*.5,'fill="#17181a" rx="8"');return s;}
  s+=R(x0,y(f.h),f.w,f.h,'fill="#8a8782"');
  for(const q of L){const x=Math.min(X0(q),X0(q,1))+1.5,w=q.x1-q.x0-3,h=q.y1-q.y0-3,t=y(q.y1)+1.5;
    if(q.k==='op'){s+=R(x,t,w,h,'fill="#d9d5cc"');for(let i=1;i<3;i++)s+=R(x,t+h*i/3,w,16,'fill="#f4f2ec"');continue;}
    if(q.k==='blind'){s+=R(x,t,w,h,'fill="#e6e3dc" stroke="#999" stroke-dasharray="10 8" vector-effect="non-scaling-stroke"');continue;}
    if(q.k==='ugn'||q.k==='mikro'){const m=vvOf(f,q.k),n=m?m.n:'svart',pc=/rostfri/.test(n)?'#b9bcbf':/\bvit\b/.test(n)?'#f2f2ef':'#1c1d1f';s+=R(x,t,w,h,`fill="${pc}" rx="4"`);if(q.k==='ugn'){s+=R(x+14,t+112,w-28,h-130,'fill="#101113" rx="8"')+R(x+w*.1,t+120,w*.8,14,'fill="#9a9da0" rx="7"')+R(x+w*.36,t+30,w*.28,38,'fill="#08090a" rx="4"');for(const u of[.16,.84])s+=`<circle cx="${X(x+w*u)}" cy="${X(t+49)}" r="19" fill="#8d9093"/>`;}else s+=R(x+18,t+20,w*.72,h-40,'fill="#101113" rx="8"')+R(x+w*.8,t+20,w*.17,h-40,'fill="#101113" rx="6"');continue;}
    const fl=q.k==='v'?'#cfdde0':c;s+=R(x,t,w,h,`fill="${q.k==='v'?c:fl}" stroke="${k}.35)" vector-effect="non-scaling-stroke"`);
    if(q.k==='d45'||q.k==='h88')s+=R(x+w/2-1,t,3,h,`fill="${k}.4)"`);
    if((/^(ra|sp|rat|pa)$/.test(P)||q.k==='v')&&h>150&&w>150){const r=Math.min(58,h*.27);s+=R(x+r,t+r,w-2*r,h-2*r,`fill="${q.k==='v'?'#cfdde0':'none'}" stroke="${k}.38)" vector-effect="non-scaling-stroke"`);if(P==='pa'&&q.k!=='v')for(let i=x+r+60;i<x+w-r;i+=62)s+=R(i,t+r,2,h-2*r,`fill="${k}.25)"`);if(P==='sp'&&q.k!=='v'&&h>260)s+=R(x+r+26,t+r+26,w-2*r-52,h-2*r-52,`fill="none" stroke="${k}.28)" vector-effect="non-scaling-stroke"`);}
    if(P==='gr')s+=R(x,q.ner?t+h-24:t,w,22,'fill="rgba(0,0,0,.35)"');
    if(H&&q.hp&&q.k!=='h88'){const hc=/svart|antracit/.test(H[2])?'#2a2b2d':/mässing|brons/.test(H[2])?'#a9843f':'#8f9397',kn=H[1]==='knopp',st=q.stå,hl=st?Math.min(H[3]||192,h*.7):Math.min(H[3]||192,w*.7),hsx=(q.hs||1)*(f.mir?-1:1),hx=st?(hsx>0?x+w-34:x+34):x+w/2,ty=q.hp==='top'?t+45:q.hp==='bot'?t+h-45:t+h/2;
      if(kn)s+=`<circle cx="${X(hx)}" cy="${X(ty)}" r="17" fill="${hc}"/>`;else if(st)s+=R(hx-6,q.hp==='top'?ty:q.hp==='bot'?ty-hl:ty-hl/2,12,hl,`fill="${hc}" rx="6"`);else s+=R(hx-hl/2,(h<250?t+h/2:ty)-6,hl,12,`fill="${hc}" rx="6"`);}}
  return s;}
function THREE_Color(c){const n=parseInt(c.slice(1),16);this.l=((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255;}
const mini=f=>{const H=Math.max(f.h,800),W=Math.max(f.w,400);return`<svg viewBox="${-W/2} 0 ${W} ${H}" width="${Math.round(58*W/H)}">${frontSVG(f,-f.w/2,z=>H-z)}</svg>`;};
function rita(){
  const box=$('#kpE'),F=fram();if(!F){box.innerHTML='<div style="padding:26px;max-width:420px"><b>Ingen vägg i planet.</b><p class="note">Köket placeras mot en vägg. Rita väggar i planen, eller börja med ett rum på 4 × 3 m.</p><button id="kpRum">Skapa rum 4 × 3 m</button></div>';$('#kpRum').onclick=nyttRum;return;}
  const{egna,andra}=saker(F),fr=fria(F),Ö=öppn(F),T=F.w.h||curLv().h||2500,u0=fr.length?fr[0][0]:0,u1=fr.length?fr[fr.length-1][1]:F.L,Wb=box.clientWidth||600,Hb=box.clientHeight||360,mL=330,mR=330,mT=300,mB=430,VW=u1-u0+mL+mR,VH=T+mT+mB;
  const k=Math.max(Math.min(Wb/VW,Hb/VH),Math.min(Hb/VH,.085)),W=Math.max(Wb,VW*k),Hh=Math.max(Hb,VH*k),vx=u0-mL-(W/k-VW)/2,px=1/k,fs=11.5*px,y=z=>T-z,ink='var(--ink)',mu='var(--mute)';KP.k=k;
  let s=`<svg width="${Math.floor(W)}" height="${Math.floor(Hh)}" viewBox="${X(vx)} ${X(-mT)} ${X(W/k)} ${X(Hh/k)}" font-size="${X(fs)}" font-family="inherit">`;
  const R=(x,yy,w,h,e)=>`<rect x="${X(x)}" y="${X(yy)}" width="${X(Math.max(.5,w))}" height="${X(Math.max(.5,h))}" ${e}/>`;
  s+=R(u0,0,u1-u0,T,'fill="#f6f4ef"')+R(u0-120,y(0),u1-u0+240,70,'fill="#b59a78"')+R(u0-120,-70,u1-u0+240,70,'fill="#c9c7c2"')+R(u0-120,-70,120,T+140,'fill="#a9a7a2"')+R(u1,-70,120,T+140,'fill="#a9a7a2"');
  for(let i=1;i<fr.length;i++)s+=R(fr[i-1][1],0,fr[i][0]-fr[i-1][1],T,'fill="#a9a7a2"');
  for(const o of Ö)s+=o.d?R(o.u0,y(o.z1),o.u1-o.u0,o.z1,'fill="#e5ddd0" stroke="#8b7f6d" vector-effect="non-scaling-stroke"')+`<text x="${X((o.u0+o.u1)/2)}" y="${X(y(o.z1/2))}" text-anchor="middle" fill="#6d6353">Dörr</text>`:R(o.u0,y(o.z1),o.u1-o.u0,o.z1-o.z0,'fill="#cfe3ee" stroke="#fff" stroke-width="5" vector-effect="non-scaling-stroke"')+R((o.u0+o.u1)/2-3,y(o.z1),6,o.z1-o.z0,'fill="#fff"');
  for(const a of andra)s+=R(a.u0,y(a.z1),a.u1-a.u0,a.z1-a.z0,'fill="rgba(120,118,112,.28)" stroke="#8d8a84" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"');
  // stänkskydd, bänkskiva, sockel, täcksidor
  const th=bankTh(),bc=window.bsYta?bsYta(bankBoard().dek).c:'#c9a06a',K=S.kok||{},samma=r=>{const d=Math.abs((((r.o.rot||0)-F.rot)%360+540)%360-180),c=F.uv(r.W((r.x0+r.x1)/2,r.yb));return lvOf(r.o)===lvOf(F.w)&&d<2&&Math.abs(c.v)<160&&c.u>0&&c.u<F.L;};
  for(const r of bankTops().filter(samma)){const a=F.uv(r.W(r.x0,0)).u,b=F.uv(r.W(r.x1,0)).u;if(K.st!=null&&K.st!==''&&KD.st[K.st])s+=R(a,y(r.z+th+550),b-a,550,`fill="${window.bsYta?bsYta(KD.st[K.st][0]).c:'#ddd'}" opacity=".85"`);s+=R(a,y(r.z+th),b-a,th,`fill="${bc}" stroke="rgba(0,0,0,.45)" vector-effect="non-scaling-stroke"`);
    for(const m of r.marks){const c=F.uv(r.W(m.x,0)).u;s+=R(c-m.w/2,y(r.z+th+8),m.w,8,'fill="#111"');}for(const h of r.g.filter(g=>g.ik&&ikDef(g).app==='diskho')){const c=F.uv(h).u,z=r.z+th;s+=`<path d="M${X(c)} ${X(y(z))}V${X(y(z+330))}q0 -50 50 -50t50 60" fill="none" stroke="#8f9499" stroke-width="22" stroke-linecap="round"/>`;}}
  for(const q of sockelRuns().filter(q=>samma(q.R)))s+=R(F.uv(q.R.W(q.R.cx0,0)).u,y(q.zs),q.R.cx1-q.R.cx0,q.zs,`fill="${(q.R.g.find(g=>g.fcol)||{}).fcol||'#ddd'}" stroke="rgba(0,0,0,.4)" vector-effect="non-scaling-stroke"`);
  for(const t of kokTack()){if(t.ben)continue;const e=egna.find(e=>e.f===t.f);if(e){const sd=t.f.mir?-t.s:t.s;s+=R(sd>0?e.u1:e.u0-12,y(e.z0+t.y1),12,t.y1-t.y0,`fill="${t.f.fcol||'#ddd'}" stroke="#555" vector-effect="non-scaling-stroke"`);}}
  for(const e of egna){const f=e.f,on=sel&&sel.kind==='furn'&&sel.id===f.id,kr=egna.some(g=>g!==e&&skär(e,g))||andra.some(g=>skär(e,g))||Ö.some(o=>skär(e,o));
    s+=`<g ${e.kok?`data-f="${f.id}"`:''}><title>${esc(f.name+' '+f.w/10+' cm')}</title>`+(f.ik&&f.ik.typ==='hog'&&e.z0?R(e.u0,y(e.z0),f.w,e.z0,`fill="${f.fcol||'#ddd'}" stroke="rgba(0,0,0,.4)" vector-effect="non-scaling-stroke"`):'')+frontSVG(f,e.u0,z=>y(e.z0+z));
    if(f.ik&&ikDef(f).app==='flakt')s+=R(e.u0+4,y(e.z0),f.w-8,26,'fill="#a9adb0"');if(kr)s+=R(e.u0,y(e.z1),f.w,f.h,'fill="rgba(208,40,40,.28)" stroke="#d02828" stroke-width="2" vector-effect="non-scaling-stroke"');
    if(on)s+=R(e.u0-4,y(e.z1)-4,f.w+8,f.h+8,'fill="none" stroke="#e0a000" stroke-width="3" vector-effect="non-scaling-stroke"');s+='</g>';}
  // måttkedjor
  const ked=(lista,yy)=>{const p=new Set();for(const r of fr)r.forEach(v=>p.add(Math.round(v)));for(const e of lista){p.add(Math.round(e.u0));p.add(Math.round(e.u1));}const a=[...p].sort((x,y)=>x-y).filter((v,i,A)=>!i||v-A[i-1]>1);let o='';
    for(let i=0;i<a.length;i++){o+=`<line x1="${a[i]}" x2="${a[i]}" y1="${X(yy-5*px)}" y2="${X(yy+5*px)}" stroke="${mu}" vector-effect="non-scaling-stroke"/>`;if(!i)continue;const w=a[i]-a[i-1],full=lista.some(e=>Math.abs(e.u0-a[i-1])<2||e.u0<a[i-1]+2&&e.u1>a[i]-2);if(w*k>17)o+=`<text x="${X((a[i]+a[i-1])/2)}" y="${X(yy-4*px)}" text-anchor="middle" fill="${full?ink:'#c8741a'}">${w*k<30?`<tspan font-size="${X(fs*.8)}">${w}</tspan>`:w}</text>`;}
    return`<line x1="${a[0]}" x2="${a[a.length-1]}" y1="${X(yy)}" y2="${X(yy)}" stroke="${mu}" vector-effect="non-scaling-stroke"/>`+o;};
  const ned=egna.filter(e=>e.z0<900),upp=egna.filter(e=>e.z0>=900||(e.f.ik&&e.f.ik.typ==='hog'));s+=ked(ned,T+mB*.42);s+=ked([],T+mB*.8);if(upp.length)s+=ked(upp,-mT*.45);
  const zs=new Set([0,T]);for(const e of egna){zs.add(Math.round(e.z1));if(e.z0>900)zs.add(Math.round(e.z0));}if(ned.some(e=>isBankCab(e.f)))zs.add(880+th);const za=[...zs].sort((a,b)=>a-b);let pz=-1e9;for(const z of za){if((z-pz)*k<12)continue;pz=z;s+=`<line x1="${X(u1+120)}" x2="${X(u1+120+7*px)}" y1="${X(y(z))}" y2="${X(y(z))}" stroke="${mu}" vector-effect="non-scaling-stroke"/><text x="${X(u1+120+9*px)}" y="${X(y(z)+4*px)}" fill="${mu}">${z}</text>`;}
  box.innerHTML=s+'</svg>';
}
/* dra i uppställningen: fäster mot grannar, väggar och fönster (håll Alt för fritt) */
let dr=null;
$('#kpE').addEventListener('pointerdown',e=>{const g=e.target.closest('[data-f]');if(!g){if(e.target.closest('svg')&&sel)select(null);return;}
  const id=+g.dataset.f,f=S.furn.find(x=>String(x.id)===g.dataset.f)||S.furn.find(x=>x.id===id),F=fram();if(!f||!F)return;if(!sel||sel.id!==f.id)select({kind:'furn',id:f.id});
  KP.ute='valt';el.classList.remove('m-k');panel();dr={f,F,x:e.clientX,y:e.clientY,u:F.uv(f).u-f.w/2,z:f.z||0,M:0};$('#kpE').setPointerCapture(e.pointerId);});
$('#kpE').addEventListener('pointermove',e=>{if(!dr)return;const dx=e.clientX-dr.x,dy=e.clientY-dr.y;if(!dr.M&&Math.hypot(dx,dy)<5)return;dr.M=1;const{f,F}=dr,k=KP.k;let u=dr.u+dx/k,z=dr.z;const lyft=f.ik&&/^(vagg|fri)$/.test(f.ik.typ)&&(dr.z>300);if(lyft)z=Math.max(0,dr.z-dy/k);
  if(!e.altKey){const{egna,andra}=saker(F),kand=[];for(const r of fria(F))kand.push(r[0],r[1]-f.w);for(const g of[...egna,...andra,...öppn(F)])if(g.f!==f){kand.push(g.u1,g.u0-f.w);if(g.f){kand.push(g.u0,g.u1-f.w);}kand.push((g.u0+g.u1)/2-f.w/2);}
    let b=null;for(const c of kand)if(Math.abs(c-u)<9/k&&(b==null||Math.abs(c-u)<Math.abs(b-u)))b=c;u=b==null?Math.round(u/10)*10:b;
    if(lyft){const zk=[1400];for(const g of egna)if(g.f!==f&&g.z1>1000)zk.push(g.z0,g.z1-f.h);let c=null;for(const q of zk)if(Math.abs(q-z)<9/k&&(c==null||Math.abs(q-z)<Math.abs(c-z)))c=q;z=c==null?Math.round(z/10)*10:c;}}
  if(lyft)f.z=Math.round(z);sätt(F,f,Math.max(0,Math.min(F.L-f.w,u)));changed({furnOnly:true});clearTimeout(histT);});
const släpp=()=>{if(dr&&dr.M)changed({furnOnly:true});dr=null;};$('#kpE').addEventListener('pointerup',släpp);$('#kpE').addEventListener('pointercancel',släpp);
/* ---------- rubrik ---------- */
function huvud(){const h=q('header'),W=curWalls();h.innerHTML='';const t=document.createElement('b');t.className='t';t.textContent='Köksplanerare';h.append(t);
  if(W.length){const s=document.createElement('select');W.forEach((w,i)=>{const o=document.createElement('option');o.value=w.id;const n=curFurn().filter(f=>kökf(f)&&närVägg(f,w)).length;o.textContent='Vägg '+(i+1)+', '+(len(w.a,w.b)/1000).toFixed(2).replace('.',',')+' m'+(n?' ('+n+')':'');s.append(o);});s.value=KP.w;s.title='Vägg att arbeta på';s.onchange=()=>{KP.w=W.find(w=>String(w.id)===s.value).id;KP.s=sida(wallById(KP.w));allt();kam();};h.append(s,mkBtn('Byt sida',()=>{KP.s=-KP.s;allt();kam();}));}
  const v=document.createElement('span');v.className='seg';for(const[k,n]of[['e','Uppställning'],['b','Båda'],['3','3D']]){const b=mkBtn(n,()=>{KP.vy=k;el.classList.remove('v-e','v-b','v-3');el.classList.add('v-'+k);huvud();rita();resize3();});if(KP.vy===k)b.classList.add('on');v.append(b);}h.append(v,mkBtn('Ångra',()=>undo()),mkBtn('Gör om',()=>redo(),'bred'));
  const p=document.createElement('div');p.className='pris';h.append(p,mkBtn('Klar',stäng,'primary'));prisUpp();}
function prisUpp(){const p=q('header .pris');if(!p)return;const I=S.kok?KP.ink||(KP.ink=kokInk()):{sum:0,ej:[]};p.innerHTML='<b>'+kr(I.sum)+'</b><small>'+(I.ej.length?I.ej.length+' val kvar':'IKEA-priser '+KD.hamtat)+'</small>';}
const närVägg=(f,w)=>{const d=wdir(w),r=ptSeg(f,w.a,w.b),v=Math.atan2(d.y,d.x)*180/Math.PI;return Math.abs(r.d-w.t/2-f.d/2)<160&&Math.abs((((f.rot||0)-v)%180+180)%180-0)%178<2;};
function sida(w){const f=curFurn().find(f=>kökf(f)&&närVägg(f,w));if(f)return ghSide(w,f);const b=bbox();return ghSide(w,{x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2});}
/* ---------- katalog ---------- */
const nr=(a,b)=>a.localeCompare(b,'sv',{numeric:true});
function kort(box,key,o,namn,under){const t=CAT[key],f=nyttSkåp(key,o);S.nid--;const b=document.createElement('button');let p=0;try{p=o&&o.pris!=null?o.pris:kokInk(f).sum;}catch(e){}
  b.innerHTML=mini(f)+'<span>'+esc(namn||t.lbl)+'</span><small>'+(p?kr(p):'')+(under?'<br>'+esc(under):'')+'</small>';b.title=(t.ik.namn||t.n)+'\nKlicka för att lägga till, eller dra in i uppställningen';b.onclick=()=>{if(b.dragen){b.dragen=0;return;}lägg(key,o);};
  b.onpointerdown=e=>{if(e.pointerType!=='mouse'||e.button)return;const sx=e.clientX,sy=e.clientY;let g=null;const mv=ev=>{if(!g&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>8){g=document.createElement('div');g.id='kpG';g.textContent=namn||t.lbl;document.body.append(g);}if(g){g.style.left=ev.clientX+10+'px';g.style.top=ev.clientY+10+'px';}},up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(!g)return;g.remove();b.dragen=1;setTimeout(()=>b.dragen=0,50);
      const sv=$('#kpE svg');if(!sv)return;const r=$('#kpE').getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)return;const m=sv.createSVGPoint();m.x=ev.clientX;m.y=ev.clientY;const P=m.matrixTransform(sv.getScreenCTM().inverse()),F=fram();let u=Math.round((P.x-f.w/2)/10)*10;for(const c of[...fria(F).flatMap(r=>[r[0],r[1]-f.w]),...saker(F).egna.flatMap(e=>[e.u1,e.u0-f.w])])if(Math.abs(c-u)<60){u=c;break;}lägg(key,o,Math.max(0,Math.min(F.L-f.w,u)));};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);};box.append(b);}
const h4=(b,t)=>{const h=document.createElement('h4');h.textContent=t;b.append(h);},note=(b,t)=>{const n=document.createElement('div');n.className='note';n.textContent=t;b.append(n);},chips=(b,L,val,fn)=>{const d=document.createElement('div');d.className='flik';for(const[k,n]of L){const x=mkBtn(n,()=>fn(k),'chip');if(k===val)x.classList.add('on');d.append(x);}b.append(d);},grid=(b,c='kort')=>{const g=document.createElement('div');g.className=c;b.append(g);return g;};
function katalog(){const b=q('.kk'),st=b.scrollTop;b.innerHTML='';
  chips(b,[['skap','Skåp'],['vit','Vitvaror'],['front','Fronter'],['bank','Bänkskiva'],['hdl','Handtag'],['detalj','Passbitar m.m.'],['start','Förslag']],KP.flik,k=>{KP.flik=k;b.scrollTop=0;katalog();});
  ({skap:kSkåp,vit:kVit,front:kFront,bank:kBänk,hdl:kHdl,detalj:kDetalj,start:kStart})[KP.flik](b);b.scrollTop=st;}
const KEYS=(re)=>Object.keys(CAT).filter(k=>re.test(k)),sort=(a,b)=>CAT[a].h-CAT[b].h||CAT[a].w-CAT[b].w;
function kSkåp(b){
  chips(b,[['bank','Bänkskåp'],['vagg','Väggskåp'],['hog','Högskåp'],['horn','Hörnskåp']],KP.typ,k=>{KP.typ=k;KP.inr='';katalog();});
  const t=KP.typ,IN={bank:[['','Dörr'],['ld','Låda + dörr'],['2l','2 lådor'],['3l','3 lådor'],['4l','4 lådor'],['op','Öppet']],vagg:[['','Dörr'],['v','Vitrin'],['lyft','Lucka'],['op','Öppet']],hog:[['','Dörrar'],['l2','Lådor + dörr'],['80','80 + 120'],['1','En dörr']],horn:[['','Dörr'],['ld','Låda + dörr']]}[t];h4(b,'Inredning');chips(b,IN,KP.inr,k=>{KP.inr=k;katalog();});
  if(t!=='vagg'&&t!=='horn'){h4(b,'Djup');chips(b,[[60,'60 cm'],[37,'37 cm']],KP.dj,k=>{KP.dj=k;katalog();});}
  const re={bank:/^ik_kok_bankskap_/,vagg:/^ik_kok_(vaggskap|vitvaror)_/,hog:/^ik_kok_hogskap_/,horn:/^ik_kok_horn_/}[t];let L=KEYS(re).filter(k=>CAT[k].ik.typ===t||t==='horn');
  if(t==='bank'||t==='hog')L=L.filter(k=>CAT[k].d===KP.dj*10);if(t==='horn'&&KP.inr==='ld')L=L.filter(k=>CAT[k].w>1000);
  const pass=k=>{const f=nyttSkåp(k,{fl:KP.inr||null});S.nid--;const F=FR[f.front]||FR.HAVSTORP;return KP.inr==='op'||Object.keys(ikDelar(f)).every(d=>!/^[dvlhm]\d/.test(d)||F.P[d]);};L=L.filter(pass).sort(sort);
  const g=new Map();for(const k of L){const h=CAT[k].h;if(!g.has(h))g.set(h,[]);g.get(h).push(k);}
  for(const[h,ks]of g){h4(b,'Höjd '+h/10+' cm');const gr=grid(b);for(const k of ks){const c=CAT[k];kort(gr,k,KP.inr?{fl:KP.inr}:{},(/överskåp/.test(c.ik.namn)?'Över ':/fläkt/.test(c.ik.namn)?'Fläkt ':'')+c.w/10+(c.w>1000||c.w===680||c.w===880?'':'')+' cm',c.d!==(t==='vagg'?370:600)?'djup '+c.d/10:'');}}
  if(!L.length)note(b,'Ingen storlek har fronter för den här indelningen i vald serie. Välj en annan indelning eller serie.');
  note(b,'Priset gäller hela skåpet: stomme, front, lådor, hyllplan och gångjärn'+((S.ikFront||{}).kok?' i '+S.ikFront.kok:'. Välj en front under Fronter så räknas den med')+'.');}
function kVit(b){const G=[['Ugn och häll',/^(hallugn|hall|hallf|ugn|ugnmikro)$/],['Diskho och diskmaskin',/^(disk|diskho)$/],['Inbyggd kyl och frys',/^kyl$/]],ks=KEYS(/^ik_kok_vv_/);
  for(const[n,re]of G){h4(b,n);const g=grid(b);for(const k of ks)if(CAT[k].ik.app0&&re.test(CAT[k].ik.app0))kort(g,k,{},CAT[k].lbl,'');}
  h4(b,'Fläktskåp');let g=grid(b);for(const k of KEYS(/^ik_kok_vitvaror_/).filter(k=>/fläkt/.test(CAT[k].ik.namn)))kort(g,k,{},'Fläkt '+CAT[k].w/10+'×'+CAT[k].h/10);
  for(const[n,re]of[['Fristående kyl och frys',/^kyl/],['Fläktkåpor',/^flakt/],['Mikro på bänk',/^mikro/]]){h4(b,n);g=grid(b);for(const k of ks)if(CAT[k].ik.typ==='fri'&&re.test(CAT[k].ik.vk))kort(g,k,{},CAT[k].lbl.replace(/, (vit|rostfri)$/,' $1'),CAT[k].w/10+' cm');}
  note(b,'Skåpets pris visas. Välj modell av ugn, häll, ho, blandare, diskmaskin och kyl när skåpet är markerat.');}
function bytFront(id,f){const s=x=>{x.front=id;x.fcol=FRONTF[id];};kfg();if(f)s(f);else{(S.ikFront=S.ikFront||{}).kok=id;for(const x of S.furn)if(x.ik&&x.ik.g==='kok'&&!/^(fri|skiva)$/.test(x.ik.typ))s(x);}changed({furnOnly:true});allt();}
const sw=c=>'<i style="background:'+c+'"></i>';
function kFront(b){const f=valt(),egen=f&&f.ik&&/^(bank|vagg|hog|pass)$/.test(f.ik.typ),cb=document.createElement('input');cb.type='checkbox';cb.checked=!!KP.ett;cb.onchange=()=>{KP.ett=cb.checked;katalog();};if(egen)b.append(mkRow('Byt bara på det markerade skåpet',cb));
  const cur=egen&&KP.ett?f.front:(S.ikFront||{}).kok,g=grid(b,'rut');for(const F of Object.values(FR).sort((x,y)=>((x.P.d60x80||{}).pris||1e9)-((y.P.d60x80||{}).pris||1e9))){const p=F.P.d60x80,x=mkBtn('',()=>bytFront(F.id,egen&&KP.ett?f:null));x.innerHTML=sw(F.c)+'<span>'+F.serie+'<small>'+esc(F.kul)+(p?'<br>60×80: '+kr(p.pris):'')+'</small></span>';if(cur===F.id)x.classList.add('on');g.append(x);}
  note(b,'Kulörerna är avlästa ur IKEAs produktbilder och kan avvika från verkligheten.');}
function kBänk(b){const c=bankCfg(),cur=bankBoard(),L=new Map();for(const x of IKEA.kok.bankskiva)if(x.pris!=null&&(!L.has(x.dek)||x.b===246))L.set(x.dek,x);const g=grid(b,'rut');
  for(const[d,x]of[...L].sort((p,q)=>p[1].pris-q[1].pris)){const y=window.bsYta?bsYta(d).c:'#ccc',k=mkBtn('',()=>{kfg();bankCfg().art=x.art;bankCfg().auto=true;changed({furnOnly:true});katalog();});k.innerHTML=sw(y)+'<span>'+esc(d.split(' ')[0])+'<small>'+esc(d.replace(/^\S+ /,''))+'<br>'+x.b+' cm, '+String(x.h).replace('.',',')+' cm tjock: '+kr(x.pris)+'</small></span>';if(cur.dek===d)k.classList.add('on');g.append(k);}
  h4(b,'Överhäng');b.append(mkRow('Framkant (mm)',mkNum('kF',c.ovF,v=>{bankCfg().ovF=Math.max(0,Math.round(v));changed({furnOnly:true});})),mkRow('Fria ändar (mm)',mkNum('kS',c.ovS,v=>{bankCfg().ovS=Math.max(0,Math.round(v));changed({furnOnly:true});})));note(b,'35 mm framkant ger IKEAs skivdjup 63,5 cm. Längderna 186 och 246 cm kombineras så att priset blir lägst per rad. Ytorna är ungefärliga.');}
function kHdl(b){const k=kfg(),cur=k.hdl,G=new Map();const C=t=>/svart/.test(t)?'#222':/antracit/.test(t)?'#3c3d3f':/mässing/.test(t)?'#c6a15b':/brons/.test(t)?'#7a5a3e':/vit|off/.test(t)?'#f2f1ec':/beige/.test(t)?'#d9cbb3':/ek/.test(t)?'#c59d68':/läder/.test(t)?'#a8713f':'#c3c7ca';
  const x=mkBtn('Inga handtag',()=>{k.hdl=null;(S.ikFront=S.ikFront||{}).hdl='inga';changed({furnOnly:true});katalog();});if(!cur&&(S.ikFront||{}).hdl==='inga')x.classList.add('on');b.append(x);
  for(const h of KD.hdl){if(!G.has(h[0]))G.set(h[0],[]);G.get(h[0]).push(h);}for(const[s,L]of G){h4(b,s);const g=grid(b,'rut');for(const h of L){const y=mkBtn('',()=>{k.hdl=h[5];if(S.ikFront)delete S.ikFront.hdl;changed({furnOnly:true});katalog();});y.innerHTML=sw(C(h[2]))+'<span>'+h[1][0].toUpperCase()+h[1].slice(1)+(h[3]?' '+h[3]+' mm':'')+'<small>'+esc(h[2])+'<br>'+kr(h[4])+(h[3]<2000?' / 2 st':'')+'</small></span>';if(cur===h[5])y.classList.add('on');g.append(y);}}
  note(b,'UPPLÖV och VOXTORP har greppspår i fronten och får inga handtag.');}
function kDetalj(b){const k=kfg(),cb=(n,key,std)=>{const c=document.createElement('input');c.type='checkbox';c.checked=k[key]==null?std:!!k[key];c.onchange=()=>{k[key]=c.checked;changed({furnOnly:true});};b.append(mkRow(n,c));},sl=(n,key,L)=>{const s=document.createElement('select');[['','Ingen'],...L].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;s.append(o);});s.value=k[key]==null?'':k[key];s.onchange=()=>{k[key]=s.value;changed({furnOnly:true});};b.append(mkRow(n,s));};
  h4(b,'Passbitar');const F=fram(),g=F?glapp(F):[];note(b,g.length?'Glapp på väggen: '+g.map(x=>x.w+' mm').join(', ')+'.':'Inga glapp mellan 8 och 200 mm på väggen.');const B=document.createElement('div');B.className='btns';B.append(mkBtn('Fyll glapp med passbitar',fyllGlapp));b.append(B);const gr=grid(b);gr.style.marginTop='8px';for(const t of['bank','vagg','hog'])kort(gr,'ik_kok_pass_'+t,{},CAT['ik_kok_pass_'+t].n,'5 cm');note(b,'Passbitar sågas ur en täcksida i frontens kulör. Bredden ändras när passbiten är markerad.');
  h4(b,'Täcksidor och lister');cb('Täcksidor på fria ändar','ts',true);cb('Krönlist ovanpå väggskåp och högskåp','kron',false);note(b,'Täcksidan är 12 mm och läggs utanpå skåpet där ingen vägg eller granne täcker sidan. Ändra per skåp när det är markerat.');
  h4(b,'Mellan bänk och väggskåp');sl('Stänkskydd','st',KD.st.map((x,i)=>[i,x[0].replace('LYSEKIL ','')+', '+x[1]+' kr']));sl('Belysning','lj',ljTyp.map((x,i)=>[i,x.replace(' LED ljuslist för köksbänk, dimbar','').replace(' LED bänkbelysning','')]));
  h4(b,'Väggskåp');b.append(mkRow('Höjd över golv, nya skåp (mm)',mkNum('kvz',k.vz||IKEA_WALL_Z,v=>{k.vz=Math.max(0,Math.round(v));persist();})));const B2=document.createElement('div');B2.className='btns';B2.append(mkBtn('Flytta alla väggskåp till höjden',()=>{for(const f of curFurn())if(f.ik&&f.ik.g==='kok'&&(f.ik.typ==='vagg'||f.ik.rad==='vagg'))f.z=k.vz||IKEA_WALL_Z;changed({furnOnly:true});}));b.append(B2);
  h4(b,'Inköpslistan');cb('Räkna lådor, hyllplan, gångjärn och ben','del',true);}
function kStart(b){note(b,'Fyller den valda väggen med ett komplett förslag. Befintliga köksdelar på väggen ersätts. Allt går att flytta och byta efteråt, och Ångra tar bort förslaget.');
  for(const[k,n,t]of[['full','Komplett kök','Högskåp för kyl, häll och ugn, lådor, diskmaskin, diskho och väggskåp'],['bas','Bara bänkskåp','Häll och ugn, lådor, diskmaskin och diskho'],['hog','Högskåpsvägg','Kyl, ugn med mikro och skafferi']]){const x=mkBtn('',()=>förslag(k));x.innerHTML='<b>'+n+'</b><br><small>'+t+'</small>';x.style.cssText='display:block;width:100%;text-align:left;height:auto;padding:9px;margin:6px 0;white-space:normal';b.append(x);}}
function förslag(typ){const F=fram();if(!F)return;const{egna}=saker(F),gml=egna.filter(e=>e.f.ik&&e.f.ik.g==='kok').map(e=>e.f);if(gml.length&&!confirm('Ersätta '+gml.length+' köksdelar på väggen med förslaget?'))return;kfg();S.ikFront=S.ikFront||{};if(!S.ikFront.kok)S.ikFront.kok='VALLSTENA';
  S.furn=S.furn.filter(f=>!gml.includes(f));const fr=fria(F).slice();const hind=[...öppn(F).filter(o=>o.d),...saker(F).andra,...saker(F).egna];let seg=fr;for(const h of hind)seg=seg.flatMap(r=>h.u1<=r[0]||h.u0>=r[1]?[r]:[[r[0],h.u0],[h.u1,r[1]]]).filter(r=>r[1]-r[0]>400);
  if(!seg.length){toast('Väggen har ingen fri sträcka på minst 40 cm.');changed({furnOnly:true});return;}const s=seg.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0],vv=l=>KEYS(/^ik_kok_vv_/).find(k=>CAT[k].lbl===l),ik=(re,w,d,h)=>KEYS(re).find(k=>CAT[k].w===w&&CAT[k].d===d&&CAT[k].h===h);
  const bänk=w=>ik(/^ik_kok_bankskap_/,w,600,800),v=w=>ik(/^ik_kok_vaggskap_/,w,370,800),H=ik(/^ik_kok_hogskap_/,600,600,2000),kant=u=>fr.some(r=>Math.abs(r[0]-u)<5||Math.abs(r[1]-u)<5)?50:12;
  const a=s[0]+kant(s[0]),W=s[1]-kant(s[1])-a;let D=typ==='hog'?[[vv('Kyl/frys inbyggd')],[vv('Ugn + mikro i högskåp')],[H],[H],[H],[H]]:[...(typ==='full'&&W>=3000?[[vv('Kyl/frys inbyggd'),{},'h']]:[]),[bänk(400),{fl:'3l'}],[vv('Häll + ugn 60')],[bänk(800),{fl:'3l'}],[vv('Diskmaskin 60')],[vv('Diskho 60')]];
  const br=()=>D.reduce((q,x)=>q+CAT[x[0]].w+(x[2]?12:0),0);if(typ!=='hog')for(const bort of[bänk(400),bänk(800),vv('Diskmaskin 60')])if(br()>W)D=D.filter(x=>x[0]!==bort);while(D.length&&br()>W)D.pop();
  if(typ!=='hog')for(const w of[800,600,400,300,200]){while(W-br()>=w&&D.length<14)D.push([bänk(w),w>=400?{fl:w>=600?'2l':'3l'}:{}]);}
  let u=Math.round(a);const lagt=[];for(const[k,o,hög]of D){const f=lägg(k,{...(o||{}),tyst:1},u);if(f)lagt.push([f,u,hög]);u+=CAT[k].w+(hög?12:0);}
  if(typ==='full'){const Ö=öppn(F).filter(o=>!o.d);for(const[f,x,hög]of lagt){if(hög)continue;const hl=/^hall/.test(ikDef(f).app),k=hl?KEYS(/^ik_kok_vitvaror_/).find(k=>/fläkt/.test(CAT[k].ik.namn)&&CAT[k].w===f.w&&CAT[k].h===800):v(f.w);if(!k)continue;const z=kfg().vz||IKEA_WALL_Z;if(!Ö.some(o=>skär(o,{u0:x,u1:x+f.w,z0:z,z1:z+800})))lägg(k,{tyst:1},x);}}
  const väl=(k,re)=>VV[k].find(m=>re.test(m.n));for(const f of S.furn)if(lagt.some(l=>l[0]===f)||(f.ik&&f.ik.typ==='vagg'&&ikDef(f).app==='flakt'&&!f.vv))for(const k of vvKinds(f)){const m=vvPass(k,f)[0];if(!m)continue;if(f.ik.dm)f.ik={...f.ik,art:m.art,pris:m.pris,url:m.url,namn:m.n};else f.vv={...(f.vv||{}),[k]:m.art};}
  for(const g of glapp(F)){const f=nyttSkåp('ik_kok_pass_'+g.typ,{w:g.w,h:g.e.f.h,z:g.e.f.z||0,d:g.e.f.d});f.ik.namn='Passbit '+g.w+' mm';sätt(F,f,g.u0);S.furn.push(f);}
  visaMobler();changed({furnOnly:true});select(null);allt();kam();toast('Förslaget är inlagt med de billigaste vitvarorna i listan. Byt modell genom att markera skåpet.');}
/* ---------- valt skåp, lista och kontroll ---------- */
const valt=()=>sel&&sel.kind==='furn'?S.furn.find(f=>f.id===sel.id):null;
function panel(){const b=q('.ke'),st=b.scrollTop;b.innerHTML='';chips(b,[['valt','Valt skåp'],['lista','Inköpslista'],['koll','Kontroll']],KP.ute,k=>{KP.ute=k;panel();});({valt:pValt,lista:pLista,koll:pKoll})[KP.ute](b);b.scrollTop=st;q('#kpM [data-m=k]').classList.toggle('on',el.classList.contains('m-k'));q('#kpM [data-m=e]').classList.toggle('on',!el.classList.contains('m-k'));}
function val(b,n,L,v,fn){const s=document.createElement('select');for(const[k,t]of L){const o=document.createElement('option');o.value=k;o.textContent=t;s.append(o);}s.value=v==null?'':v;s.onchange=()=>fn(s.value);b.append(mkRow(n,s));}
function pValt(b){const f=valt(),F=fram();if(!f||!F){note(b,'Markera ett skåp i uppställningen eller i 3D för att ändra det. Dra i sidled för att flytta. Väggskåp kan också dras i höjdled.');pKoll(b);return;}
  const k=()=>{changed({furnOnly:true});panel();},t=f.ik&&f.ik.typ,c=F.uv(f),D=f.ik?ikDef(f):{},fr=fria(F).find(r=>c.u>r[0]&&c.u<r[1])||[0,F.L];const h=document.createElement('b');h.textContent=f.name+', '+f.w/10+' × '+f.d/10+' × '+f.h/10+' cm';h.style.fontSize='14px';b.append(h);
  if(f.ik&&f.ik.art!=='–'){const a=document.createElement('div');a.className='note';a.innerHTML=esc(f.ik.namn)+', art.nr '+f.ik.art+(f.ik.url?' · <a target="_blank" rel="noopener" href="'+esc(f.ik.url)+'">ikea.com</a>':'');b.append(a);}
  const B=document.createElement('div');B.className='btns';B.append(mkBtn('← Byt plats',()=>byt(-1)),mkBtn('Byt plats →',()=>byt(1)),mkBtn('Kopiera',()=>{const g=JSON.parse(JSON.stringify(f));g.id=uid();const u=plats(F,f.w,f.z||0,(f.z||0)+f.h,f.id);if(u==null){toast('Ingen ledig plats på väggen.');return;}sätt(F,g,u);S.furn.push(g);changed({furnOnly:true});select({kind:'furn',id:g.id});}),mkBtn('Ta bort',()=>{S.furn=S.furn.filter(x=>x!==f);select(null);changed({furnOnly:true});},'danger'));b.append(B);
  h4(b,'Läge');b.append(mkRow('Från vänster vägg (mm)',mkNum('kx',Math.round(c.u-f.w/2-fr[0]),v=>{sätt(F,f,fr[0]+v);k();})));if(t!=='bank'&&t!=='hog')b.append(mkRow('Höjd över golv (mm)',mkNum('kz',f.z||0,v=>{f.z=Math.max(0,v);k();})));
  if(t==='pass')b.append(mkRow('Bredd (mm)',mkNum('kw',f.w,v=>{const u=c.u-f.w/2;f.w=Math.max(8,Math.min(390,Math.round(v)));f.ik.namn='Passbit '+f.w+' mm';sätt(F,f,u);k();})));
  if(/^(bank|vagg|hog)$/.test(t)){const sam=KEYS(new RegExp('^'+f.type.replace(/\d+$/,''))).filter(x=>CAT[x].d===f.d&&CAT[x].ik.typ===t&&CAT[x].ik.app0===f.ik.app0&&CAT[x].ik.namn.split(',')[0]===CAT[f.type].ik.namn.split(',')[0]);
    const bw=sam.filter(x=>CAT[x].h===f.h).sort(sort),bh=sam.filter(x=>CAT[x].w===f.w).sort(sort),nyT=x=>{const u=c.u-f.w/2;f.type=x;f.name=CAT[x].n;f.w=CAT[x].w;const z1=(f.z||0)+f.h;f.h=CAT[x].h;f.ik={...CAT[x].ik};if(f.vv)for(const q in f.vv)if(!vvPass(q,f).some(m=>m.art===f.vv[q]))delete f.vv[q];sätt(F,f,u);k();};
    if(bw.length>1){h4(b,'Bredd');chips(b,bw.map(x=>[x,CAT[x].w/10+'']),f.type,nyT);}if(bh.length>1){h4(b,'Höjd');chips(b,bh.map(x=>[x,CAT[x].h/10+'']),f.type,nyT);}
    h4(b,'Utförande');const horn=/hörn/.test(f.ik.namn);if(!f.ik.dm&&!(horn&&(t==='vagg'||f.w<1000))&&!/ugn|kyl$/.test(D.app)||D.app==='kyl')val(b,'Indelning',IK_FL[t].filter(x=>horn?/^(d|ld)$/.test(x[0]):!(x[0]==='d'&&f.w>600&&t!=='hog')&&!(D.app==='kyl'&&!/^(d|80|1)$/.test(x[0]))&&!(x[0]==='2d'&&t==='hog'&&f.w>600)&&!(x[0]==='1'&&f.h>2000)),D.fl,v=>{f.fl=v;k();});
    if(!f.ik.dm&&!horn)val(b,'Inbyggt',IK_APP[t],D.app,v=>{f.app=v;k();});
    if(ikLayout(f).some(q=>(q.k==='d'||q.k==='v')&&q.x1-q.x0>f.w-20))val(b,'Dörren hänger',[['','Vänster'],['h','Höger']],f.hang||'',v=>{f.hang=v;k();});
    if(horn)val(b,'Hörnet är',[['','Till vänster'],['1','Till höger']],f.mir?'1':'',v=>{if(v)f.mir=true;else delete f.mir;k();});
    val(b,'Front',[['','(ingen vald)'],...Object.values(FR).map(x=>[x.id,x.serie+', '+x.kul])],f.front,v=>{if(v)bytFront(v,f);else{delete f.front;delete f.fcol;k();}});
    const kn=vvKinds(f);if(kn.length)h4(b,'Vitvaror');for(const q of kn){const L=vvPass(q,f),cur=f.ik.dm?(f.ik.pris==null?'':f.ik.art):(vvOf(f,q)||{}).art;val(b,VV_NAMN[q],[['','(välj modell)'],...L.map(m=>[m.art,kr(m.pris)+' · '+m.n])],cur,v=>{kfg();const m=L.find(x=>x.art===v);if(f.ik.dm)f.ik={...f.ik,...(m?{art:m.art,pris:m.pris,url:m.url,namn:m.n}:{art:'–',pris:null,namn:'Integrerad diskmaskin '+f.w/10+' cm (inget skåp)'})};else{f.vv={...(f.vv||{})};if(m)f.vv[q]=m.art;else delete f.vv[q];}k();});}
    h4(b,'Täcksida');for(const[s,n]of[[-1,'Vänster'],[1,'Höger']])val(b,n,[['','Automatiskt'],['1','Ja'],['0','Nej']],(f.ts||{})[s]==null?'':String(f.ts[s]),v=>{f.ts={...(f.ts||{})};if(v==='')delete f.ts[s];else f.ts[s]=+v;kfg();k();});}
  if(f.ik){const I=kokInk(f);h4(b,'Delar i skåpet');tab(b,I.rader,I.sum);if(I.ej.length)note(b,'Ej valt: '+I.ej.join(', ')+'.');}}
function byt(s){const f=valt(),F=fram(),{egna}=saker(F),e=egna.find(x=>x.f===f);if(!e)return;const g=egna.filter(x=>x!==e&&x.kok&&x.z0<e.z1&&x.z1>e.z0&&(s>0?Math.abs(x.u0-e.u1)<14:Math.abs(x.u1-e.u0)<14))[0];if(!g){toast('Inget skåp dikt intill åt det hållet.');return;}const a=s>0?e:g,b=s>0?g:e;sätt(F,b.f,a.u0);sätt(F,a.f,a.u0+b.f.w+(b.u0-a.u1));changed({furnOnly:true});panel();}
function tab(b,R,sum){const t=document.createElement('table');let g='',s='';for(const r of R){if(r[0]!==g){g=r[0];s+='<tr class="gr"><td colspan="3">'+esc(g)+'</td></tr>';}s+='<tr><td>'+(r[5]?'<a target="_blank" rel="noopener" href="'+esc(r[5])+'">'+esc(r[1])+'</a>':esc(r[1]))+(r[2]&&r[2]!=='–'?'<br><small style="color:var(--mute)">'+r[2]+'</small>':'')+'</td><td class="n">'+String(r[3]).replace('.',',')+' st</td><td class="n">'+(r[4]!=null?kr(r[4]*r[3]):'–')+'</td></tr>';}t.innerHTML=s+'<tr class="gr"><td colspan="2">Summa</td><td class="n">'+kr(sum)+'</td></tr>';b.append(t);}
function pLista(b){if(!S.kok||!S.furn.some(f=>f.ik&&f.ik.g==='kok')){note(b,'Listan fylls på när du lägger in skåp.');return;}const I=KP.ink||(KP.ink=kokInk());if(I.ej.length){const d=document.createElement('div');d.className='varn';d.textContent='Ej valt, ingår inte i summan: '+I.ej.join(', ')+'.';b.append(d);}tab(b,I.rader,I.sum);for(const n of new Set(I.not))note(b,n);const B=document.createElement('div');B.className='btns';
  B.append(mkBtn('Kopiera listan',()=>{const t=I.rader.map(r=>[r[0],r[1],r[2],r[3],r[4]==null?'':r[4],r[4]==null?'':r[4]*r[3]].join('\t')).join('\n')+'\nSumma\t\t\t\t\t'+I.sum;navigator.clipboard.writeText(t).then(()=>toast('Listan är kopierad och kan klistras in i Excel.'),()=>toast('Kunde inte kopiera.'));}),mkBtn('Ta med i inköpsspecen',()=>{stäng();openInk();}));b.append(B);note(b,LISTNOT);}
function pKoll(b){const F=fram();if(!F)return;const L=kontroll(F);h4(b,'Kontroll av väggen');if(!L.length)note(b,'Inga krockar eller glapp hittade på väggen.');for(const[id,t]of L){const d=document.createElement('div');d.className='varn';d.textContent=t;if(id!=null){d.style.cursor='pointer';d.onclick=()=>{KP.ute='valt';select({kind:'furn',id});};}b.append(d);}}
/* ---------- öppna, stäng, uppdatera ---------- */
let ph=null,raf=0;
function allt(){KP.ink=null;huvud();katalog();rita();panel();}
function uppd(){if(el.hidden||raf)return;raf=requestAnimationFrame(()=>{raf=0;KP.ink=null;if(!wallById(KP.w)){const w=curWalls()[0];KP.w=w?w.id:null;huvud();}rita();prisUpp();if(!dr){const a=document.activeElement;if(!a||!el.contains(a)||!/INPUT/.test(a.tagName))panel();}});}
function nyttRum(){const t=S.wallT||120,lv=curLv().id,P=[[0,0],[4000+t,0],[4000+t,3000+t],[0,3000+t]].map(p=>({x:p[0],y:p[1]}));for(let i=0;i<4;i++)S.walls.push({id:uid(),lv,a:{...P[i]},b:{...P[(i+1)%4]},t,h:S.wallH||curLv().h});changed();KP.w=S.walls[S.walls.length-4].id;KP.s=sida(wallById(KP.w));allt();kam();}
function kam(){if(!renderer)return;const F=fram();if(!F)return;if(POV.on)povOff();const fr=fria(F),r=fr.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0]||[0,F.L],{egna}=saker(F),E=egna.filter(e=>e.kok),u=E.length?(Math.min(...E.map(e=>e.u0))+Math.max(...E.map(e=>e.u1)))/2:(r[0]+r[1])/2,bredd=E.length?Math.max(2400,Math.max(...E.map(e=>e.u1))-Math.min(...E.map(e=>e.u0))):r[1]-r[0];
  const ws=S.walls.filter(w=>w!==F.w&&lvOf(w)===lvOf(F.w));let fri=6500;for(let v=600;v<6500;v+=50){const p=F.xy(u,v);if(ws.some(w=>ptSeg(p,w.a,w.b).d<w.t/2+60)){fri=v-60;break;}}
  const a=camera.aspect||1.6,mål=bredd*.62/Math.max(.5,a)/Math.tan(25*Math.PI/180)*.9+500,D=Math.max(1400,Math.min(Math.max(mål,3000),fri)),b=lvBase(lvOf(F.w)),T=F.xy(u,300),C=F.xy(u+Math.min(700,D*.22),D);controls.target.set(T.x*M,(b+1050)*M,T.y*M);camera.position.set(C.x*M,(b+1600)*M,C.y*M);controls.update();}
window.openKok=function(wid){
  if(!el.hidden)return;if(typeof leaveBase==='function')try{leaveBase();}catch(e){}el.hidden=false;const f=valt(),W=curWalls();let w=wid!=null&&wallById(wid);if(!w&&f)w=W.find(w=>närVägg(f,w));if(!w){const n=w=>curFurn().filter(f=>kökf(f)&&närVägg(f,w)).length;w=W.slice().sort((a,b)=>n(b)-n(a)||len(b.a,b.b)-len(a.a,a.b))[0];}
  KP.w=w?w.id:null;if(w)KP.s=f&&närVägg(f,w)?ghSide(w,f):sida(w);if(!curFurn().some(kökf)&&W.length)KP.flik='start';
  const p=$('#p3');ph=document.createComment('p3');p.before(ph);$('#kp3').append(p);if(innerWidth<900&&KP.vy==='b'){KP.vy='e';el.classList.remove('v-b');el.classList.add('v-e');}
  allt();resize3();kam();};
function stäng(){el.hidden=true;if(ph){ph.replaceWith($('#p3'));ph=null;}resize3();centerCam(false);draw();renderProps();}
KP.stäng=stäng;KP.lägg=lägg;KP.förslag=förslag;KP.fyll=fyllGlapp;
q('#kpM').onclick=e=>{const m=e.target.dataset.m;if(!m)return;el.classList.toggle('m-k',m==='k');panel();};
new ResizeObserver(()=>{if(!el.hidden){rita();resize3();}}).observe(q('.km'));
const _ch=changed;changed=function(o){_ch(o);uppd();};const _se=select;select=function(s){_se(s);if(!el.hidden&&!dr){if(s)KP.ute='valt';uppd();}};
if(typeof restoreHist==='function'){const _rh=restoreHist;restoreHist=function(...a){const r=_rh(...a);if(!el.hidden){KP.ink=null;uppd();setTimeout(()=>{if(!el.hidden)allt();},30);}return r;};}
/* knapp i panelen Kök */
const _bp=buildIkPanel;buildIkPanel=function(g){_bp(g);if(g!=='kok')return;const box=$('#catKok'),b=mkBtn('Öppna köksplaneraren',()=>openKok());b.className='kpOpen';const n=document.createElement('div');n.className='note';n.style.marginBottom='10px';n.textContent='Uppställning och 3D per vägg med IKEA-priser, vitvaror, passbitar, täcksidor och färdig inköpslista.';box.prepend(b,n);};
try{buildIkPanel('kok');}catch(e){console.warn('kökspanel',e);}
})();
