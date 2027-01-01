/* Byggtjänst: detaljerad 3D för kök, badrum och möbler.
   Egna modeller (inte tillverkarnas 3D-filer). Skåp, fronter, handtag och hoar följer artikelns mått, övriga former är förenklade.
   Ytorna (trä, sten, marmor, tyg) är egna ritade mönster i ungefärlig kulör. Laddas efter huvudskriptet och ersätter dess enklare former. */
(function(){
if(typeof THREE==='undefined')return;
/* ---------- miljöreflex: ett enkelt ljust rum, används bara på möblernas material ---------- */
let ENV=null,envFel=false;
function env(){
  if(ENV||envFel||!renderer)return ENV;
  try{
    const sc=new THREE.Scene(),bm=(c,k)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k||1),side:THREE.DoubleSide});
    const room=new THREE.Mesh(new THREE.BoxGeometry(10,6,10),[bm('#b9bcc0',.8),bm('#a9a59e',.8),bm('#ffffff',1),bm('#8b7d6c',.7),bm('#b4b2ae',.8),bm('#9ea4aa',.8)]);room.material.forEach(m=>m.side=THREE.BackSide);sc.add(room);
    const pl=(w,h,x,y,z,ry,rx,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),bm('#ffffff',k));m.position.set(x,y,z);m.rotation.set(rx,ry,0);sc.add(m);};
    pl(2.2,3,-4.9,.6,1,Math.PI/2,0,5);pl(2.2,3,-4.9,.6,-2.4,Math.PI/2,0,5);pl(3,1,0,2.9,0,0,Math.PI/2,6);pl(3,1,2.6,2.9,3,0,Math.PI/2,5);pl(2.6,2.4,1.6,.8,4.9,Math.PI,0,3);
    const g=new THREE.PMREMGenerator(renderer);ENV=g.fromScene(sc,.03).texture;g.dispose();
  }catch(e){envFel=true;console.warn('miljöreflex',e);}
  return ENV;
}
/* mjuk avrundning av ljusa ytor, så att vita skåp och väggar behåller skuggning i stället för att brännas ut */
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping( vec3 color ) { vec3 c=color*1.06,h=max(c-vec3(.62),vec3(0.)); return min(c,vec3(.62))+.38*(vec3(1.)-exp(-h/.38)); }');
if(renderer){renderer.toneMapping=THREE.CustomToneMapping;scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true);});}
/* ---------- ritade ytor ---------- */
const TX=new Map();
const rnd=s=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
const mix=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')';};
function rita(kind,c){
  const S0=kind==='tyg'?256:1024,cv=document.createElement('canvas');cv.width=cv.height=S0;const g=cv.getContext('2d'),R=rnd(7+kind.length*131+parseInt(c.slice(1,5),16));
  g.fillStyle=c;g.fillRect(0,0,S0,S0);
  if(kind==='tra'){ // ådring längs x
    for(let i=0;i<420;i++){const y=R()*S0,a=.02+R()*.065;g.strokeStyle=mix(c,R()<.62?-.5:.45);g.globalAlpha=a;g.lineWidth=.6+R()*3.4;g.beginPath();const A=2+R()*7,p=R()*6.28;
      for(let x=0;x<=S0;x+=32){const yy=y+Math.sin(x/S0*6.283+p)*A+Math.sin(x/S0*12.566+p*2)*A*.35;x?g.lineTo(x,yy):g.moveTo(x,yy);}g.stroke();}
    for(let k=0;k<4;k++){const cy=(k+.5)*S0/4+(R()-.5)*90,cx=R()*S0;for(let j=1;j<9;j++){g.globalAlpha=.1;g.lineWidth=1.6;g.strokeStyle=mix(c,-.5);g.beginPath();g.ellipse(cx,cy,j*52,j*8,0,0,7);g.stroke();}}
    g.globalAlpha=.16;for(let i=0;i<1500;i++){g.fillStyle=mix(c,-.55);g.fillRect(R()*S0,R()*S0,6+R()*26,1);}
  }else if(kind==='marmor'){
    for(let i=0;i<60;i++){const x=R()*S0,y=R()*S0,r=60+R()*200,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(120,124,130,.07)');q.addColorStop(1,'rgba(120,124,130,0)');g.fillStyle=q;g.fillRect(0,0,S0,S0);}
    for(let i=0;i<26;i++){let x=R()*S0,y=-20,a=.6+R()*.5;const w=i<6?3.4:1.1;g.strokeStyle='#7c8087';for(let n=0;n<60&&y<S0+20;n++){const nx=x+Math.cos(a)*28,ny=y+Math.sin(a)*28;g.globalAlpha=(i<6?.34:.2)*(.4+R());g.lineWidth=w*(.3+R());g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();a+=(R()-.5)*.7;a=Math.max(.2,Math.min(2.4,a));x=nx;y=ny;}}
  }else if(kind==='sten'||kind==='terrazzo'){
    const N=kind==='sten'?9000:900;for(let i=0;i<N;i++){g.globalAlpha=kind==='sten'?.25:.75;g.fillStyle=mix(c,(R()-.5)*(kind==='sten'?.9:1.2));const r=kind==='sten'?.6+R()*1.9:2+R()*9;g.beginPath();g.ellipse(R()*S0,R()*S0,r,r*(.5+R()*.5),R()*3,0,7);g.fill();}
  }else if(kind==='betong'){
    for(let i=0;i<260;i++){const x=R()*S0,y=R()*S0,r=40+R()*150,q=g.createRadialGradient(x,y,0,x,y,r),d=R()<.5;q.addColorStop(0,d?'rgba(0,0,0,.05)':'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(128,128,128,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);}
    g.globalAlpha=.2;for(let i=0;i<900;i++){g.fillStyle=mix(c,-.4);g.fillRect(R()*S0,R()*S0,1.5,1.5);}
  }else if(kind==='tyg'){
    for(let y=0;y<S0;y+=4)for(let x=0;x<S0;x+=4){g.globalAlpha=.1+R()*.16;g.fillStyle=mix(c,((x+y)/4)%2?-.5:.5);g.fillRect(x,y,4,((x/4)%2)?2:4);}
  }
  g.globalAlpha=1;return cv;
}
function tex(kind,c,rot){
  const k=kind+c+(rot?1:0);if(TX.has(k))return TX.get(k);
  const t=new THREE.CanvasTexture(rita(kind,c)),mm={tra:1100,marmor:1500,sten:420,terrazzo:800,betong:1600,tyg:90}[kind]||1000;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/mm,1/mm);if(rot)t.rotation=Math.PI/2;t.anisotropy=8;TX.set(k,t);return t;
}
const hex=c=>'#'+new THREE.Color(c).getHexString();
/* ---------- geometri i mm ---------- */
const GC=new Map();
function gbox(w,h,d,r){
  r=Math.max(0,Math.min(r||0,w/2-.5,h/2-.5,d/2-.5));const k=[w,h,d,r].map(v=>Math.round(v*2)).join();let g=GC.get(k);if(g)return g;
  if(r<.8){g=new THREE.BoxGeometry(w,h,d);const u=g.attributes.uv,S1=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const q=S1[i>>2];u.setXY(i,u.getX(i)*q[0],u.getY(i)*q[1]);}}
  else{const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();const dd=Math.max(.5,d-2*r);
    g=new THREE.ExtrudeGeometry(s,{depth:dd,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:r>6?3:1});g.translate(0,0,-dd/2);}
  if(GC.size>900)GC.clear();GC.set(k,g);return g;
}
/* mjuk kropp av staplade ringar: S=[[y,b,d,e,ox,oz]], e = rundning (2 = oval, 8 = nästan rektangel) */
function loft(S0,o={}){
  const N=o.n||44,P=[],U=[],I=[];
  for(const[y,w,d,e=4,ox=0,oz=0]of S0)for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a),f=v=>Math.sign(v)*Math.pow(Math.abs(v),2/e);const x=f(c)*w/2+ox,z=f(s)*d/2+oz;P.push(x,y,z);U.push(x+y*.3,z+y);}
  const n=N+1;for(let j=0;j<S0.length-1;j++)for(let i=0;i<N;i++){const a=j*n+i,b=a+1,c=a+n,d=c+1;I.push(a,c,b,b,c,d);}
  const cap=(j,up)=>{const[y,,,,ox=0,oz=0]=S0[j],m=P.length/3;P.push(ox,y,oz);U.push(ox,oz);for(let i=0;i<=N;i++){const q=(j*n+i)*3;P.push(P[q],P[q+1],P[q+2]);U.push(P[q],P[q+2]);}for(let i=0;i<N;i++)up?I.push(m,m+2+i,m+1+i):I.push(m,m+1+i,m+2+i);};
  if(o.bot!==false)cap(0,false);if(o.top!==false)cap(S0.length-1,true);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  // jämna ut skarven där ringen sluts
  const nn=g.attributes.normal;for(let j=0;j<S0.length;j++){const a=j*n,b=a+N;const v=[0,1,2].map(k=>(nn.array[a*3+k]+nn.array[b*3+k])/2);nn.setXYZ(a,...v);nn.setXYZ(b,...v);}
  return g;
}
function rrect(s,x,y,w,d,r){r=Math.min(r,w/2-.1,d/2-.1);const a=x-w/2,b=x+w/2,c=y-d/2,e=y+d/2;s.moveTo(a+r,c);s.lineTo(b-r,c);s.absarc(b-r,c+r,r,-Math.PI/2,0,false);s.lineTo(b,e-r);s.absarc(b-r,e-r,r,0,Math.PI/2,false);s.lineTo(a+r,e);s.absarc(a+r,e-r,r,Math.PI/2,Math.PI,false);s.lineTo(a,c+r);s.absarc(a+r,c+r,r,Math.PI,Math.PI*1.5,false);return s;}
/* ---------- byggsats per möbel: egna material, så att markeringen bara färgar den möbeln ---------- */
function Kit(G){
  const mc=new Map();
  const mat=(c,o={})=>{c=hex(c);const k=c+JSON.stringify(o);if(mc.has(k))return mc.get(k);
    const{yta,rot,...r}=o,p=Object.assign({color:c,roughness:.6,metalness:0},r);const e=env();
    if(e){p.envMap=e;if(p.envMapIntensity==null)p.envMapIntensity=p.metalness>.5?1:p.roughness<.3?.55:.16;}
    if(yta){p.map=tex(yta,c,rot);p.color='#ffffff';}
    const m=new THREE.MeshStandardMaterial(p);mc.set(k,m);return m;};
  const add=(geo,m,x,y,z,par)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;(par||G).add(o);return o;};
  const K={G,mat,add,
    metal:(c='#cfd2d5',r=.22)=>mat(c,{metalness:1,roughness:r}),
    ljus:c=>{const k='L'+c;if(!mc.has(k))mc.set(k,new THREE.MeshBasicMaterial({color:c}));return mc.get(k);},
    glas:(c='#cfe3e8',o=.16)=>mat(c,{transparent:true,opacity:o,roughness:.02,envMapIntensity:1,depthWrite:false,side:THREE.DoubleSide}),
    // låda: mitt i x/z, underkant y0
    B:(x,y0,z,w,h,d,m,r,par)=>add(gbox(Math.max(.5,w),Math.max(.5,h),Math.max(.5,d),r),m,x,y0+h/2,z,par),
    C:(x,y,z,r,l,m,ax,r2,seg,par)=>{const o=add(new THREE.CylinderGeometry(r2==null?r:r2,r,l,seg||24),m,x,y,z,par);if(ax==='x')o.rotation.z=Math.PI/2;else if(ax==='z')o.rotation.x=Math.PI/2;return o;},
    L:(S0,m,x,y,z,o,par)=>add(loft(S0,o),m,x||0,y||0,z||0,par),
    rör:(pts,r,m,par,cl)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),!!cl,'catmullrom',.35),40,r,12,!!cl),m,0,0,0,par),
    ring:(x,y,z,R,r,m,par)=>add(new THREE.TorusGeometry(R,r,12,44),m,x,y,z,par),
    skiva:(sh,t,m,x,y,z,b,par)=>{const o=add(new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:!!b,bevelSize:b||0,bevelThickness:b||0,bevelSegments:2,curveSegments:14}),m,x,y,z,par);o.rotation.x=Math.PI/2;return o;} // ligger, överkant y
  };
  return K;
}
/* ---------- fronter ---------- */
const PROF={};KD.fr.forEach(r=>PROF[r[0]]=r[4]);
const TRÄ={SINARP:1,FORSBACKA:1,ASKERSUND:1,ENKÖPING:1,LERHYTTAN:1};
function frontMat(K,f){
  const id=f.front||'',p=PROF[id]||'sl0',s=id.split(' ')[0],c=f.fcol||'#ebe8e0';
  const o={roughness:p==='gl'||/högglans/.test(id)?.07:/rostfritt/.test(id)?.3:.46};if(/rostfritt/.test(id))o.metalness=.85;
  if(p==='gl'||/högglans/.test(id))o.envMapIntensity=.5;
  const tra=TRÄ[s]&&!/^LERHYTTAN$/.test(id)?'tra':null;
  return{p,v:K.mat(c,tra?{...o,yta:'tra',rot:p!=='tl'}:o),h:K.mat(c,tra?{...o,yta:'tra'}:o),s:K.mat(mix2(c,-.16),o),c};
}
function mix2(c,k){const q=new THREE.Color(c);return'#'+(k<0?q.multiplyScalar(1+k):q.lerp(new THREE.Color('#fff'),k)).getHexString();}
/* en front: centrum cx, underkant y0, baksida z0. ner = greppspåret i underkant (väggskåp) */
function front(K,F,cx,y0,w,h,z0,ner,glas){
  const T=18,p=F.p,g=new THREE.Group();g.position.set(cx,y0,z0);K.G.add(g);const B=(x,y,z,a,b,c,m,r)=>K.B(x,y,z,a,b,c,m,r,g);
  const ram=glas||/^(ra|sp|rat|pa)$/.test(p);
  if(ram&&h>150&&w>150){
    const r=Math.min(p==='rat'?62:58,h*.27,w*.27),iw=w-2*r,ih=h-2*r;
    for(const s of[-1,1])B(s*(w/2-r/2),0,T/2,r,h,T,F.v,1.5);
    B(0,0,T/2,iw,r,T,F.h,1.2);B(0,h-r,T/2,iw,r,T,F.h,1.2);
    if(glas){B(0,r,T/2,iw,ih,4,K.glas('#dfeaec',.2));return g;}
    if(p==='pa'){const n=Math.max(2,Math.round(iw/62)),b=iw/n;B(0,r,3,iw,ih,6,F.s);for(let i=0;i<n;i++)B(-iw/2+b*(i+.5),r,6,b-3,ih,9,F.v,1.5);}
    else{B(0,r,5,iw,ih,9,F.v);
      if(p==='sp'&&iw>70&&ih>70){K.add(new THREE.ExtrudeGeometry(rrect(new THREE.Shape(),0,0,iw-56,ih-56,.2),{depth:1,bevelEnabled:true,bevelSize:13,bevelThickness:5,bevelSegments:1}),F.v,0,h/2,9,g);}
      if(p!=='rat'){for(const s of[-1,1]){const m=B(s*(iw/2-4),r,10.5,8,ih,5,F.v);m.rotation.y=-s*.5;const q=B(0,s>0?h-r-8:r,10.5,iw,8,5,F.h);q.rotation.x=s*.5;}}}
  }else if(p==='gr'){const s=24,a=ner?s:0;B(0,a,T/2,w,h-s,T,F.v,1.5);B(0,ner?0:h-s,4,w,s,8,K.mat('#4b4a48',{roughness:.7}));const l=B(0,ner?s-5:h-s-1,T-3,w,7,6,F.s,1);l.rotation.x=ner?.5:-.5;}
  else if(p==='sl'&&h>60){B(0,0,T/2-1.5,w,h,T-3,F.v,1);const e=9;for(const s of[-1,1])B(s*(w/2-e/2),0,T-2,e,h,4,F.v,1);B(0,0,T-2,w-2*e,e,4,F.v,1);B(0,h-e,T-2,w-2*e,e,4,F.v,1);}
  else B(0,0,T/2,w,h,T,p==='tl'?F.h:F.v,1.5);
  return g;
}
/* ---------- handtag ---------- */
const HC=[[/svart/,'#1e1e1f',.35,.5],[/antracit/,'#3a3b3d',.4,.5],[/mässing/,'#c9a35c',1,.25],[/brons/,'#7d5c40',1,.35],[/off-white/,'#ece7db',0,.3],[/vit/,'#f5f5f2',0,.35],[/beige/,'#d6c8b0',0,.5],[/ek/,'#c59d68',0,.5],[/läder/,'#a9733f',0,.7]];
const nyans=t=>HC.find(h=>h[0].test(t))||[0,'#c9ccd0',1,.25];
window.kokHandtag=function(){const a=S.kok&&S.kok.hdl,h=a&&KD.hdl.find(x=>x[5]===a);if(h)return h;const o=(S.ikFront||{}).hdl||'';return o==='inga'?null:o==='knopp'?['','knopp','rostfritt stål',28]:['','handtag','antracit',192];};
function handtag(K,H,x,y,z,stå,maxL){
  const[,c,mt,ro]=nyans(H[2]),m=K.mat(c,{metalness:mt,roughness:ro,...(H[2]==='ek'?{yta:'tra'}:{})}),g=new THREE.Group();g.position.set(x,y,z);K.G.add(g);
  const L=Math.min(H[3]||(+String(H[2]).replace(/\D/g,'')||160),maxL);
  if(H[1]==='knopp'){const r=Math.max(8,Math.min(20,(H[3]||28)/2));K.C(0,0,7,r*.45,14,m,'z',null,20,g);const o=K.L([[0,r*1.5,r*1.5,2],[3,r*2,r*2,2],[9,r*2,r*2,2],[12,r*1.5,r*1.5,2]],m,0,0,13,{n:24},g);o.rotation.x=Math.PI/2;return;}
  if(H[1]==='skålhandtag'){const o=K.add(new THREE.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),m,0,-12,0,g);o.scale.set(Math.max(40,L/2+8),30,26);o.material.side=THREE.DoubleSide;return;}
  if(H[1]==='läderhandtag'){K.rör([[0,18,2],[0,8,16],[0,-18,24],[0,-34,14],[0,-22,3]],7,m,g).scale.x=1.6;K.C(0,16,8,5,6,K.metal('#c9a35c'),'z',null,16,g);return;}
  const b=(px,py,pz,w,h,d,r)=>K.B(px,py-h/2,pz,w,h,d,m,r,g);
  if(H[0]==='BILLSBRO'){b(0,0,8,L,18,3,1);b(0,8,4,L,3,10,1);}
  else if(/HACKÅS|GUBBARP|HAMPHULT|BORGHAMN/.test(H[0])){b(0,0,26,L+24,12,9,3);for(const s of[-1,1])b(s*L/2,0,12,10,10,24,2);}
  else if(/KLINGSTORP|STJÄRNHOV|ENERYDA/.test(H[0])){K.rör([[-L/2,0,2],[-L/2+4,0,22],[-L*.3,0,31],[0,0,33],[L*.3,0,31],[L/2-4,0,22],[L/2,0,2]],6.5,m,g);for(const s of[-1,1])K.C(s*L/2,0,3,10,6,m,'z',null,18,g);}
  else{K.C(0,0,30,6,L+44,m,'x',null,16,g);for(const s of[-1,1])K.C(s*L/2,0,14,4.5,30,m,'z',null,12,g);}
  if(stå)g.rotation.z=Math.PI/2;
}
/* ---------- vitvaror ---------- */
const vvTon=n=>/rostfri/.test(n)?['#c3c6c9',.9,.32]:/\bvit\b/.test(n)?['#f3f3f0',0,.25]:['#1b1b1d',.2,.2];
function ugnFront(K,x,y0,y1,w,z,n,mikro){
  const[c,mt,r]=vvTon(n||'svart'),pan=K.mat(c,{metalness:mt,roughness:r}),vit=/\bvit\b/.test(n||''),gl=K.mat(vit?'#e9eaea':'#0e0f11',{roughness:.04,envMapIntensity:.7}),inn=K.mat('#26282b',{roughness:.1,envMapIntensity:.5}),hd=K.metal(vit?'#e4e6e8':/rostfri/.test(n||'')?'#d5d8da':'#8b8e92'),h=y1-y0-3;
  const b=y0+1.5,ph=mikro?0:96;
  if(mikro){K.B(0+x,b,z+11,w,h,22,pan,2);K.B(x-w*.09,b+22,z+22,w*.74,h-44,4,gl,1);K.B(x-w*.09,b+60,z+24.5,w*.58,h-120,1,inn);K.B(x+w*.385,b+22,z+22,w*.17,h-44,4,gl,1);K.B(x+w*.385,b+h-88,z+24.5,w*.12,26,1,K.ljus('#8fd0e6'));for(let i=0;i<4;i++)K.B(x+w*.385,b+50+i*34,z+24.5,w*.1,12,1,K.mat('#54585c'));return;}
  K.B(x,b+h-ph,z+11,w,ph,22,pan,2);
  K.B(x,b+h-ph+28,z+22.3,w*.3,40,1.4,K.mat('#08090a',{roughness:.05}));K.B(x,b+h-ph+40,z+23.3,w*.15,15,.6,K.ljus('#9fd8ea'));
  for(const s of[-1,1]){const kx=x+s*w*.34;K.C(kx,b+h-ph/2,z+24,21,5,pan,'z',null,28);K.C(kx,b+h-ph/2,z+32,17,18,hd,'z',15,28);}
  K.B(x,b,z+11,w,h-ph-4,22,pan,2);K.B(x,b+16,z+21.5,w-26,h-ph-34,3,gl,1);K.B(x,b+70,z+23.2,w-130,h-ph-180,.8,inn);
  for(let i=0;i<3;i++)K.B(x,b+110+i*70,z+23.8,w-170,2.4,.6,K.mat('#6d7073',{metalness:.8,roughness:.4}));
  const hy=b+h-ph-48;K.C(x,hy,z+58,8,w*.8,hd,'x');for(const s of[-1,1])K.C(x+s*w*.34,hy,z+38,6,40,hd,'z');
}
function hall(K,f,y,app){
  const b=hallB(f),m=vvOf(f,app==='hallf'?'hallf':'hall'),vit=m&&/, vit\b|\bvit$/.test(m.n),d=Math.min(f.d-70,510),t=K.mat(vit?'#f0f0ed':'#0c0d0f',{roughness:.05,envMapIntensity:.6}),l=K.mat(vit?'#a9acb0':'#5d6166',{roughness:.5}),z0=5;
  K.B(0,y,z0,b,6,d,t,2);const ri=(x,z,r)=>{const o=K.add(new THREE.RingGeometry(r-2.2,r,48),l,x,y+6.4,z0+z);o.rotation.x=-Math.PI/2;const q=K.add(new THREE.RingGeometry(r*.5-1,r*.5,40),l,x,y+6.4,z0+z);q.rotation.x=-Math.PI/2;};
  const u=b/590;
  if(app==='hallf'){for(const s of[-1,1]){ri(s*b*.33,-d*.2,82);ri(s*b*.33,d*.12,82);}K.B(0,y+6,z0-20,b*.17,3,d*.62,K.mat('#1e1f21',{roughness:.5}),1);for(let i=0;i<9;i++)K.B(0,y+9,z0-20-d*.28+i*d*.07,b*.15,2,5,K.mat('#4a4d51',{roughness:.4,metalness:.5}));}
  else if(b<400){ri(0,-95,72);ri(0,95,90);}
  else{ri(-140*u,-95,90);ri(140*u,-95,72);ri(-140*u,85,72);ri(140*u,85,105);if(b>700)ri(0,-10,62);}
  for(let i=0;i<7;i++)K.B((i-3)*26,y+6,z0+d/2-26,i===3?18:7,.7,7,l);
}
/* hoar: mått ur artikelns namn (BxD cm), annars efter skåpet. Används också för urtaget i bänkskivan. */
window.hoMatt=function(f){
  const m=vvOf(f,'ho'),n=m?m.n:'',q=n.match(/(\d+)x(\d+) cm/),w=Math.min(f.w-20,q?q[1]*10:m?m.b*10:Math.min(f.w-60,560)),d=Math.min(f.d-90,q?q[2]*10:460);
  const två=/2 hoar/.test(n),avr=/avr/.test(n),hal=/1 ½/.test(n),x0=-w/2,r=24,bd=d-(d>500?110:60),oz=(d-60-bd)/2-(d>500?0:0);let H;
  if(två)H=avr?[[.26,0],[.26,.31]]:[[.44,0],[.44,.5]];else if(hal)H=[[.4,0],[.18,.45]];else if(avr)H=[[.5,0]];else H=[[1-2*r/w,0]];
  return{w,d,x:0,y:8,n,c:/kvarts/.test(n)?(/svart/.test(n)?'#26272a':/gråbeige/.test(n)?'#b3a999':'#f1f0ec'):/HAVSEN|, vit/.test(n)?'#f6f6f3':null,
    hoar:H.map(([a,o])=>({x:x0+r+o*w+a*w/2,y:oz,w:a*w-(H.length>1?r*.5:0),d:bd})),avr:avr?x0+(två?.66:hal?.68:.56)*w:null};
};
function ho(K,f,y){
  const H=hoMatt(f),st=H.c?K.mat(H.c,{roughness:.35}):K.mat('#cfd2d4',{metalness:.9,roughness:.3}),inn=H.c?K.mat(mix2(H.c,-.1),{roughness:.4,side:THREE.DoubleSide}):K.mat('#b9bdc0',{metalness:.85,roughness:.36,side:THREE.DoubleSide});
  const s=rrect(new THREE.Shape(),0,0,H.w,H.d,22);for(const h of H.hoar)s.holes.push(rrect(new THREE.Path(),h.x,h.y,h.w,h.d,38));
  K.skiva(s,2.5,st,0,y+4,H.y,1);
  for(const h of H.hoar){const D=h.w<200?120:175;K.L([[-D,h.w*.8,h.d*.8,7],[-D+10,h.w*.9,h.d*.9,8],[-D+34,h.w*.97,h.d*.97,9],[2,h.w,h.d,10]],inn,h.x,y,H.y+h.y,{top:false});
    K.C(h.x,y-D+2,H.y+h.y,44,3,K.metal('#aeb3b7',.3));K.C(h.x,y-D+4,H.y+h.y,26,3,K.mat('#55595d',{metalness:.8,roughness:.5}));}
  if(H.avr!=null){const a=H.avr,b=H.w/2-30,n=8;for(let i=0;i<n;i++)K.B((a+b)/2,y+3.5,H.y-H.d*.34+i*H.d*.68/(n-1),b-a,2.2,6,st,1);}
  const bl=vvOf(f,'kran'),n=bl?bl.n:'rostfri',[,c,mt,ro]=nyans(n),m=K.mat(c,{metalness:Math.max(.6,mt),roughness:ro}),z=-f.d/2+62,hög=!/LAGAN|YTTRAN/.test(n);
  K.C(0,y+6,z,26,8,m);K.C(0,y+70,z,20,126,m,null,18);
  if(hög)K.rör([[0,y+120,z],[0,y+290,z],[0,y+370,z+48],[0,y+388,z+108],[0,y+360,z+168],[0,y+ (/dusch|dragbar/.test(n)?250:296),z+180]],11.5,m);
  else K.rör([[0,y+120,z],[0,y+165,z+30],[0,y+186,z+110],[0,y+178,z+190],[0,y+150,z+200]],12,m);
  if(/dusch|dragbar/.test(n))K.C(0,y+238,z+180,17,70,m);
  const sp=K.C(46,y+105,z,7,62,m,'x');sp.rotation.z=Math.PI/2-.45;K.C(18,y+96,z,15,22,m,'x');
}
/* ---------- köksskåp, vitvaror och garderober ---------- */
const gammal=ikMesh;
ikMesh=function(f){
  const t=f.ik.typ;
  if(!/^(bank|vagg|hog|fri|pass|skiva)$/.test(t)||f.ik.g==='garderob')return gammal(f);
  const G=new THREE.Group();G.scale.setScalar(M);const wrap=new THREE.Group();wrap.add(G);
  try{skap(Kit(G),f);}catch(e){console.warn('3D-skåp',f.type,e);return gammal(f);}
  return wrap;
};
function skap(K,f){
  const w=f.w,d=f.d,h=f.h,t=f.ik.typ,nm=f.ik.namn||'',D=ikDef(f),FT=18,z0=d/2-FT,a=-w/2,b=w/2;
  if(t==='fri')return friVV(K,f);
  const F=frontMat(K,f);
  if(t==='skiva'){const q=bsYta(f.ik.namn||'');K.B(0,0,0,w,h,d,K.mat(q.c,{roughness:q.r,...(q.y?{yta:q.y}:{})}),2);return;}
  if(t==='pass'){K.B(0,0,z0+FT/2,w-2,h,FT,F.v,1);return;}
  const body=K.mat('#f1f0ec',{roughness:.7}),mörk=K.mat('#6f6c67',{roughness:.9}),L=ikLayout(f),öppen=L.some(q=>q.k==='op'||q.k==='v'),cd=d-FT,cz=-FT/2,T=18;
  const horn=/hörn/.test(nm);
  if(f.ik.dm){K.B(0,4,-FT/2-6,w-8,h-10,cd-12,K.mat('#b9bcc0',{metalness:.7,roughness:.35}),2);K.B(0,h-22,z0-6,w-14,16,6,K.mat('#2a2b2d'));}
  else if(horn&&t==='vagg'){ // 68x68, sned front
    const s=new THREE.Shape(),y0=-d/2,e=y0+w;s.moveTo(a,y0);s.lineTo(b,y0);s.lineTo(b,d/2-FT);s.lineTo(a+d-FT,e);s.lineTo(a,e);s.closePath();K.skiva(s,h,body,0,h,0);
    const p=[b,d/2-FT],q=[a+d-FT,e],l=Math.hypot(p[0]-q[0],p[1]-q[1]),g=new THREE.Group();g.position.set((p[0]+q[0])/2,0,(p[1]+q[1])/2);g.rotation.y=Math.PI/4;K.G.add(g);
    const K2=Object.assign(Kit(g));const F2=frontMat(K2,f);front(K2,F2,0,1.5,Math.min(l-6,397),h-3,1,true);const H=F.p==='gr'?null:kokHandtag();if(H)handtag(K2,H,150,H[1]==='knopp'?60:60+Math.min(H[3]||192,h*.5)/2+10,19,true,h*.5);return;}
  else if(horn&&w===880){ // L-skåp 88x88
    const s=new THREE.Shape(),y0=-d/2,e=y0+w;s.moveTo(a,y0);s.lineTo(b,y0);s.lineTo(b,z0);s.lineTo(a+d-FT,z0);s.lineTo(a+d-FT,e);s.lineTo(a,e);s.closePath();K.skiva(s,h-2,body,0,h-2,0);
    const r=w-d;front(K,F,a+d+r/2,1.5,r-4,h-3,z0,false);const g=new THREE.Group();g.position.set(a+d-FT,0,d/2+r/2);g.rotation.y=Math.PI/2;K.G.add(g);const K2=Kit(g),F2=frontMat(K2,f);front(K2,F2,0,1.5,r-4,h-3,0,false);
    const H=F.p==='gr'?null:kokHandtag();if(H)handtag(K2,H,-r/2+45,h-60-(H[1]==='knopp'?0:Math.min(H[3]||192,400)/2),18,true,400);return;}
  else{ // stomme med sidor, botten, rygg (och topp)
    K.B(a+T/2,0,cz,T,h,cd,body);K.B(b-T/2,0,cz,T,h,cd,body);K.B(0,0,cz,w-2*T,T,cd,body);K.B(0,0,cz-cd/2+4,w-2*T,h,6,body);
    if(t==='bank'){K.B(0,h-T,cz+cd/2-50,w-2*T,T,100,body);K.B(0,h-T,cz-cd/2+58,w-2*T,T,100,body);}else K.B(0,h-T,cz,w-2*T,T,cd,body);
    if(!öppen)K.B(0,2,z0-3,w-4,h-4,2,mörk);
    else{const n=Math.max(1,Math.round(h/320)-1);for(let i=1;i<=n;i++)K.B(0,h*i/(n+1),cz-6,w-2*T,T,cd-30,body);}
  }
  if(t==='hog'&&(f.z||0)>0)K.B(0,-f.z,z0-50,w,f.z,16,F.v);
  const H=F.p==='gr'?null:kokHandtag(),gp=3;
  for(const q of L){const qw=q.x1-q.x0-gp,qh=q.y1-q.y0-gp,cx=(q.x0+q.x1)/2,y=q.y0+gp/2;
    if(q.k==='op')continue;if(q.k==='blind'){K.B(cx-40,y,z0+6,qw-80,qh,12,body);K.B(q.x1-42,y,z0+9,78,qh,18,F.v,1);continue;}
    if(q.k==='ugn'||q.k==='mikro'){const m=vvOf(f,q.k);ugnFront(K,cx,q.y0,q.y1,qw+1,z0-2,m&&m.n,q.k==='mikro');continue;}
    front(K,F,cx,y,qw,qh,z0,q.ner,q.k==='v');
    if(!H||!q.hp)continue;const kn=H[1]!=='handtag',Lh=q.stå?Math.min(H[3]||192,qh*.72):Math.min(H[3]||192,qw*.72);
    if(q.stå){const hx=q.hs>0?q.x1-34:q.x0+34,mn=kn?45:Lh/2+45;const hy=q.hp==='top'?q.y1-mn:q.hp==='bot'?q.y0+mn:Math.max(q.y0+mn,Math.min(q.y1-mn,1000-(f.z||0)));handtag(K,H,hx,hy,d/2,!kn,Lh);}
    else handtag(K,H,cx,q.hp==='bot'?q.y0+38:qh<130?(q.y0+q.y1)/2:qh<250&&!kn?(q.y0+q.y1)/2+(H[1]==='skålhandtag'?8:0):q.y1-(kn?50:42),d/2,false,Lh);}
  if(t==='bank'){const ys=h+(typeof bankTops==='function'?bankTh():28);if(D.app==='diskho')ho(K,f,ys);if(/^hall/.test(D.app))hall(K,f,ys,D.app);}
  if(t==='vagg'&&D.app==='flakt'){const m=vvOf(f,'flakt'),st=K.metal('#c9ccce',.3);K.B(0,-26,d/2-150,w-8,26,280,st,2);K.B(0,-30,d/2-150,w*.84,4,200,K.mat('#8f9396',{metalness:.8,roughness:.5}));for(const s of[-1,1])K.C(s*w*.3,-31,d/2-40,22,3,K.ljus('#fff4d8'));K.B(w*.25,-18,d/2-9,60,9,2,K.mat('#1b1c1e'));}
  if(t==='vagg'&&S.kok&&S.kok.lj!=null&&S.kok.lj!==''&&!horn&&D.app!=='flakt')K.B(0,-9,z0-40,w-40,9,22,K.ljus('#fff3d0'),0);
}
function friVV(K,f){
  const w=f.w,d=f.d,h=f.h,vk=f.ik.vk||'',n=f.ik.namn||'',vit=/vit/.test(n),c=f.color||'#e9eaeb',stål=/rostfri/.test(n)||c==='#c4c7ca';
  const m=stål?K.mat('#c2c5c8',{metalness:.85,roughness:.34}):K.mat(c,{roughness:.32}),sida=K.mat(stål?'#8d9094':c,{roughness:.5}),sv=K.mat('#151618',{roughness:.08,envMapIntensity:.6}),hd=K.metal(stål?'#d9dbdd':'#b9bcbf');
  if(/^kyl/.test(vk))return kyl(K,w,d,h,m,sida,hd,vk==='kyl'?.36:vk==='kyl2'?.38:0,vk==='kyl2');
  if(vk==='mikro'){K.B(0,8,-8,w,h-8,d-16,sida,4);ugnFront(K,0,8,h,w,d/2-22,n,true);return;}
  if(vk==='flakt0'||vk==='flaktb'){K.B(0,0,0,w,h,d,m,2);K.B(0,-3,0,w*.84,4,d*.7,K.mat('#8f9396',{metalness:.8,roughness:.5}));return;}
  // kåpa med skorsten
  const s=Math.min(w*.36,290);K.B(0,0,0,w,46,d,m,2);K.L([[46,w,d,24],[130,w*.72,d*.74,20,0,-d*.1],[190,s,s,24,0,-d/2+s/2]],m,0,0,0);K.B(0,188,-d/2+s/2,s,h-188,s,m,1);
  for(const q of[-1,1]){K.B(q*w*.2,-3,-8,w*.38,4,d*.72,K.mat('#8f9396',{metalness:.8,roughness:.5}));K.C(q*w*.34,-2,d*.4,20,3,K.ljus('#fff4d8'));}for(let i=0;i<4;i++)K.C((i-1.5)*26,23,d/2+1,6,3,hd,'z');
}
function kyl(K,w,d,h,m,sida,hd,del,två){
  const fh=h*del,T=52,z=d/2-T/2;K.B(0,24,-T/2,w-2,h-24,d-T-4,sida,4);K.B(0,0,-30,w-30,26,d-90,K.mat('#2a2b2d'));
  const dr=(x,y0,y1,b,s)=>{K.B(x,y0+2,z,b-5,y1-y0-6,T,m,7);const hx=x+s*(b/2-38),l=Math.min(520,(y1-y0)*.5),cy=y0<h*.3&&fh?y1-50-l/2:y0+60+l/2;K.C(hx,cy,d/2+36,9,l,hd);for(const q of[-1,1])K.C(hx,cy+q*(l/2-25),d/2+17,7,38,hd,'z');};
  if(två){for(const s of[-1,1]){dr(s*w/4,26,fh,w/2,-s);dr(s*w/4,fh,h,w/2,-s);}}else{if(fh)dr(0,26,fh,w,1);dr(0,fh||26,h,w,1);}
}
/* ---------- bänkskivans yta ---------- */
window.bsYta=function(n){n=n.toLowerCase();
  const t=(c,y,r)=>({c,y,r:r==null?.45:r});
  if(/marmor/.test(n))return t(/livligt/.test(n)?'#e6e5e1':'#f0efeb','marmor',.25);if(/terrazzo/.test(n))return t('#b9b9b6','terrazzo',.35);if(/betong/.test(n))return t('#b4b3ae','betong',.55);
  if(/sten/.test(n))return/mörkgrå/.test(n)?t('#55565a','sten',.4):/gråbeige/.test(n)?t('#aaa193','sten',.4):t('#dad9d5','sten',.35);
  if(/valnöt/.test(n))return t('#7c5639','tra');if(/bambu/.test(n))return t('#d5ae72','tra');if(/plywood/.test(n))return t('#dcc193','tra');if(/ljus ask|ask/.test(n))return t('#dfcaa4','tra');if(/\bek|ljus ek/.test(n))return t('#c79f6a','tra');
  if(/terrakotta/.test(n))return t('#b5745a','betong');if(/svart/.test(n))return t('#2a2a2b','sten',.35);if(/vit/.test(n))return t('#f2f1ed',null,.35);if(/grå/.test(n))return t('#b6b7b5',null,.4);if(/beige/.test(n))return t('#d6c9b0',null,.4);if(/brun/.test(n))return t('#8a6342','tra');
  return t(hex(ikCol(n.split(' ')[1])),null);};
bankTops3D=function(){
  const th=bankTh(),q=bsYta(bankBoard().dek||bankBoard().namn);
  for(const R of bankTops()){
    const G=new THREE.Group();G.scale.setScalar(M);const K=Kit(G),mt=K.mat(q.c,{roughness:q.r,...(q.y?{yta:q.y}:{}),envMapIntensity:q.r<.4?.45:.22});
    const s=new THREE.Shape();s.moveTo(R.x0,R.yb);s.lineTo(R.x1,R.yb);s.lineTo(R.x1,R.yf);s.lineTo(R.x0,R.yf);s.closePath();
    for(const h of R.holes)s.holes.push(rrect(new THREE.Path(),h.x,h.y,h.w,h.d,20));
    K.skiva(s,th-2,mt,0,th-1,0,1);
    const k=S.kok;if(k&&k.st!=null&&k.st!==''&&KD.st[k.st]){const sn=KD.st[k.st][0],y=/rostfri/.test(sn)?K.mat('#c6c9cb',{metalness:.9,roughness:.3}):(v=>K.mat(v.c,{roughness:v.r,...(v.y?{yta:v.y}:{})}))(bsYta(sn.replace('LYSEKIL ','')));K.B((R.x0+R.x1)/2,th,R.yb+6,R.x1-R.x0,550,11,y);}
    G.children.forEach(m=>m.raycast=()=>{});const g=new THREE.Group();g.position.set(R.o.x*M,(lvBase(lvOf(R.o))+R.z)*M,R.o.y*M);g.rotation.y=-rad(R.o.rot||0);g.add(G);furnGroup.add(g);
  }
};
const sockelGammal=sockel3D;
sockel3D=function(){
  for(const S0 of sockelRuns()){const R=S0.R,f=R.g.find(q=>q.fcol)||R.o,G=new THREE.Group();G.scale.setScalar(M);const K=Kit(G),F=frontMat(K,f);
    for(const p of S0.P)K.B((p.x0+p.x1)/2,0,(p.y0+p.y1)/2,p.x1-p.x0,S0.zs,p.y1-p.y0,F.h);G.children.forEach(m=>m.raycast=()=>{});
    const g=new THREE.Group();g.position.set(R.o.x*M,lvBase(lvOf(R.o))*M,R.o.y*M);g.rotation.y=-rad(R.o.rot||0);g.add(G);furnGroup.add(g);}
  if(S.kok&&typeof kokTack==='function')for(const t of kokTack()){const f=t.f,G=new THREE.Group();G.scale.setScalar(M);const K=Kit(G),F=frontMat(K,f);
    if(t.ben)K.B(t.ben*(f.w-f.d)/2,t.y0,f.w-f.d/2+6,f.d,t.y1-t.y0,12,F.v,.9);else K.B(t.s*(f.w/2+6),t.y0,0,12,t.y1-t.y0,f.d,F.v,.9);G.children.forEach(m=>m.raycast=()=>{});
    const g=new THREE.Group();g.position.set(f.x*M,(lvBase(lvOf(f))+(f.z||0))*M,f.y*M);g.rotation.y=-rad(f.rot||0);g.add(G);furnGroup.add(g);}
  if(S.kok&&S.kok.kron)for(const f of S.furn)if(f.ik&&f.ik.g==='kok'&&/^(vagg|hog)$/.test(f.ik.typ)&&!/hörn/.test(f.ik.namn)){const G=new THREE.Group();G.scale.setScalar(M);const K=Kit(G),F=frontMat(K,f);
    K.B(0,f.h,f.d/2-16,f.w,38,34,F.h,2);K.B(0,f.h+38,f.d/2-10,f.w,18,52,F.h,4);G.children.forEach(m=>m.raycast=()=>{});const g=new THREE.Group();g.position.set(f.x*M,(lvBase(lvOf(f))+(f.z||0))*M,f.y*M);g.rotation.y=-rad(f.rot||0);g.add(G);furnGroup.add(g);}
};
/* ---------- badrum ---------- */
const PORS={roughness:.12,envMapIntensity:.35};
function blandare(K,x,y,z,hög){const m=K.metal('#dfe2e5',.1);K.C(x,y+3,z,24,6,m);K.C(x,y+hög/2,z,17,hög,m,null,15);K.rör([[x,y+hög-20,z],[x,y+hög-2,z+35],[x,y+hög-8,z+90],[x,y+hög-28,z+118]],11,m);const l=K.B(x,y+hög+2,z-4,14,7,62,m,3);l.rotation.x=.22;K.C(x,y+hög+1,z,17,8,m);}
function bunke(K,x,y,z,w,d,D,m){ // urtagen skål med bottenventil
  K.L([[-D,w*.34,d*.34,2],[-D+4,w*.55,d*.55,2.1],[-D*.72,w*.8,d*.8,2.3],[-D*.35,w*.95,d*.95,2.6],[0,w,d,2.9]],m,x,y,z,{top:false});K.C(x,y-D+4,z,30,4,K.metal('#d5d8db',.15));K.C(x,y-D+8,z,21,5,K.metal('#eceeef',.08));}
function trälist(K,c,rot){return K.mat(c,{yta:'tra',rot,roughness:.5});}
const ljus=c=>{const q=new THREE.Color(c),h={};q.getHSL(h);return h;};
const erTrä=c=>{const h=ljus(c);return h.h>.04&&h.h<.14&&h.s>.18&&h.l<.78;};
const ytM=(K,c,o={},rot)=>erTrä(c)?K.mat(c,{yta:'tra',rot,roughness:.5,...o}):K.mat(c,{roughness:.45,...o});
Object.assign(F3,{
 wc(G,f,c){const K=Kit(G),{w,d,h}=f,m=K.mat(c,PORS),ms=K.mat(c,{...PORS,side:THREE.DoubleSide}),sh=Math.min(420,h*.53),td=Math.min(190,d*.27),bd=d-td*.55,z=d/2-bd/2;
  K.L([[0,w*.62,bd*.74,3.4,0,-bd*.05],[sh*.3,w*.58,bd*.72,3.2,0,-bd*.05],[sh*.62,w*.74,bd*.84,2.9,0,-bd*.02],[sh*.86,w*.93,bd*.97,2.7],[sh-6,w*.95,bd*.98,2.7],[sh,w*.93,bd*.97,2.7]],m,0,0,z);
  K.L([[0,w*.94,bd*.93,2.7],[3,w*.97,bd*.95,2.7],[15,w*.97,bd*.95,2.7],[18,w*.94,bd*.93,2.7]],m,0,sh+4,z+4);
  K.L([[0,w*.95,bd*.94,2.7],[4,w*.98,bd*.96,2.7],[14,w*.97,bd*.95,2.7],[21,w*.84,bd*.84,2.6]],m,0,sh+25,z+4);
  for(const s of[-1,1])K.C(s*w*.2,sh+22,-d/2+td+12,11,26,K.metal(),'x');
  K.L([[0,w*.84,td*.8,7],[14,w*.9,td*.88,7],[h-sh-70,w*.95,td*.94,8]],m,0,sh+10,-d/2+td/2);K.B(0,h-58,-d/2+td/2,w,34,td,m,10);
  K.C(0,h-22,-d/2+td/2,26,8,K.metal('#dfe2e5',.1));K.B(0,h-18,-d/2+td/2,1.5,1,48,K.mat('#777'));K.C(-w*.42,sh*.9,-d/2+30,9,30,K.metal(),'x');},
 sink(G,f,c){const K=Kit(G),{w,d,h}=f,m=K.mat(c,PORS),mi=K.mat(c,{...PORS,side:THREE.DoubleSide}),bh=Math.min(150,h*.2),y=h;
  const bw=w*.74,bd=d*.62,bz=d*.07,s=rrect(new THREE.Shape(),0,0,w-12,d-12,Math.min(70,d*.17));const p=new THREE.Path();p.absellipse(0,bz,bw/2,bd/2,0,Math.PI*2,true);s.holes.push(p);
  K.skiva(s,24,m,0,y-6,0,6);K.L([[0,bw*.62,bd*.7,2.6],[bh*.3,w*.74,d*.72,3.2],[bh-22,w-4,d-4,5]],m,0,y-bh,0,{top:false});bunke(K,0,y-4,bz,bw,bd,bh-38,mi);
  if(d>300&&h>600&&!f.z){K.L([[0,w*.34,d*.4,3.2],[40,w*.28,d*.34,3],[h*.5,w*.2,d*.28,2.6],[h-bh+20,w*.3,d*.4,3]],m,0,0,-d*.14);}
  else{const k=K.metal();K.C(0,y-bh-60,0,16,140,k);K.C(0,y-bh-130,0,34,70,k);K.C(0,y-bh-100,-d/4,16,d/2,k,'z');}
  blandare(K,0,y,-d/2+Math.max(38,d*.12),130);},
 bunder(G,f,c){const K=Kit(G),{w,d,h}=f,m=ytM(K,c,{},true),n=w>=1000?2:1,har=S.furn.some(o=>o!==f&&o.type==='sink'&&o.lv===f.lv&&inFurn(o,f)),tp=har?0:42,H=h-tp;
  K.B(0,0,-10,w-4,H,d-22,K.mat(mix2(c,-.12),{roughness:.6}));
  for(let i=0;i<n;i++)for(let r=0;r<2;r++){const b=w/n,x=-w/2+b*(i+.5),y=r*H/2;K.B(x,y+2,d/2-11,b-4,H/2-4,20,m,2);K.B(x,y+H/2-16,d/2-1,b*.5,7,16,K.metal('#aeb2b6',.3),2);}
  if(!har){const po=K.mat('#f8f8f6',PORS),pi=K.mat('#f8f8f6',{...PORS,side:THREE.DoubleSide}),s=rrect(new THREE.Shape(),0,0,w-4,d+2,14),B=[];for(let i=0;i<n;i++)B.push(-w/2+w/n*(i+.5));const bw=Math.min(560,w/n*.66),bd=d*.56;
    for(const x of B)s.holes.push(rrect(new THREE.Path(),x,d*.07,bw,bd,70));K.skiva(s,tp-8,po,0,h-4,0,4);
    for(const x of B){K.L([[-108,bw*.5,bd*.5,3],[-100,bw*.8,bd*.78,4],[-60,bw*.95,bd*.95,5],[-4,bw,bd,5.4]],pi,x,h,d*.07,{top:false});K.C(x,h-103,d*.07,30,5,K.metal('#e3e5e7',.1));blandare(K,x,h-2,-d/2+52,125);}}},
 bspegel(G,f,c){const K=Kit(G),{w,d,h}=f,n=w>=1000?3:w>=550?2:1,b=w/n,sp=K.mat('#e9eff1',{metalness:1,roughness:.02,envMapIntensity:1.15});K.B(0,0,-8,w,h,d-16,K.mat('#eceded',{roughness:.5}),2);
  for(let i=0;i<n;i++){const x=-w/2+b*(i+.5);K.B(x,2,d/2-8,b-3,h-4,15,K.mat('#dfe3e5',{roughness:.3}),1);K.B(x,8,d/2,b-14,h-16,1.5,sp);}
  K.B(0,h,d*.1,w*.86,16,d*.5,K.metal('#d5d8da',.2),3);K.B(0,h-3,d*.3,w*.82,4,20,K.ljus('#fff6e2'));},
 bhog(G,f,c){const K=Kit(G),{w,d,h}=f,m=ytM(K,c,{},true),y0=f.z?0:90,H=h-y0;K.B(0,y0,-10,w,H,d-20,K.mat(mix2(c,-.1),{roughness:.6}),2);
  if(!f.z)for(const x of[-1,1])for(const z of[-1,1])K.C(x*(w/2-35),45,z*(d/2-35),13,90,K.metal('#9fa3a7',.3));
  const g=[[0,.44],[.45,.14],[.6,.4]];for(const[a,b]of g){K.B(0,y0+a*H+2,d/2-9,w-4,b*H-2,18,m,2);if(b<.2)K.B(0,y0+(a+b/2)*H,d/2+12,w*.4,10,10,K.metal('#aeb2b6',.3),3);else{K.C(w/2-40,y0+(a<.2?a+b:a)*H+(a<.2?-130:130),d/2+18,6,150,K.metal('#aeb2b6',.3));}}},
 tub(G,f,c){const K=Kit(G),{w,d,h}=f,m=K.mat(c,PORS),mi=K.mat(c,{...PORS,side:THREE.DoubleSide}),iw=w-150,id=d-130,D=Math.min(430,h-90);
  const s=rrect(new THREE.Shape(),0,0,w-14,d-14,40);s.holes.push(rrect(new THREE.Path(),0,0,iw,id,150));K.skiva(s,26,m,0,h-7,0,7);
  K.L([[0,w-90,d-70,9],[40,w-70,d-54,9],[h-60,w-30,d-26,10],[h-20,w-8,d-8,11]],m,0,0,0,{top:false});
  K.L([[-D,iw*.62,id*.62,3.6,iw*.05],[-D+14,iw*.72,id*.74,4,iw*.05],[-D*.7,iw*.83,id*.86,4.4,iw*.03],[-D*.3,iw*.94,id*.95,5],[0,iw,id,5.4]],mi,0,h-4,0,{top:false});
  const k=K.metal('#e0e3e6',.08);K.C(iw*.28,h-D,0,32,8,k);const o=K.C(iw/2-34,h-110,0,32,10,k,'x');o.rotation.z+=.3;
  // blandare med handdusch på långsidan
  K.C(0,h+55,-d/2+36,22,170,k,'x');for(const x of[-75,75]){K.C(x,h+25,-d/2+36,12,60,k);}for(const x of[-100,100])K.C(x,h+55,-d/2+36,26,34,k,'x');K.rör([[0,h+50,-d/2+40],[0,h+46,-d/2+110],[0,h+22,-d/2+140]],13,k);
  K.rör([[30,h+70,-d/2+36],[60,h+150,-d/2+50],[20,h+190,-d/2+70],[-30,h+120,-d/2+60]],7,k);K.C(-30,h+120,-d/2+62,14,150,k).rotation.x=.25;},
 shower(G,f,c){const K=Kit(G),{w,d,h}=f,m=K.mat(c,{roughness:.3}),gl=K.glas('#cfe6ea',.17),fr=K.metal('#d3d6d9',.16),k=K.metal('#e0e3e6',.08);
  K.B(0,0,0,w,34,d,m,6);K.B(0,33,0,w-90,3,d-90,K.mat(mix2(c,-.05),{roughness:.45}),1);K.C(0,37,0,46,4,K.metal('#aeb3b7',.3));for(let i=0;i<5;i++)K.B(0,38.5,(i-2)*14,58,1.5,4,K.mat('#4c5053'));
  const Hg=h-50;for(const s of[0,1]){K.B(s?w/4:-w/4,44,d/2-14-(s?22:0),w/2+20,Hg-40,7,gl);K.B(s?-10:w/2-8,44,0,0,0,0,gl);}
  K.B(w/2-12,44,0,7,Hg-40,d-30,gl);
  for(const[x,z]of[[w/2-12,d/2-14],[-w/2+10,d/2-14],[w/2-12,-d/2+10]])K.B(x,34,z,22,h-34,22,fr,2);K.B(0,h-26,d/2-20,w-10,26,40,fr,2);K.B(w/2-12,h-26,0,26,26,d-10,fr,2);K.B(0,34,d/2-20,w-10,16,40,fr,2);K.B(w/2-12,34,0,26,16,d-10,fr,2);
  K.C(30,1020,d/2+16,9,260,k);for(const s of[-1,1])K.C(30,1020+s*105,d/2-2,6,38,k,'z');
  const zx=-w*.1,zz=-d/2+55;K.C(zx,h*.3+h*.26,zz,11,h*.58,k);K.rör([[zx,h*.84,zz],[zx,h*.9,zz+40],[zx,h*.905,zz+d*.3]],11,k);K.C(zx,h*.89,zz+d*.3,112,9,k,null,null,40);K.C(zx,h*.883,zz+d*.3,104,4,K.mat('#8c9196'),null,null,40);
  K.C(zx,h*.52,zz,24,230,k,'x');for(const s of[-1,1])K.C(zx+s*130,h*.52,zz,27,42,k,'x');
  K.rör([[zx+20,h*.5,zz+14],[zx+70,h*.3,zz+60],[zx+110,h*.38,zz+50],[zx+60,h*.66,zz+40]],7,k);K.C(zx+50,h*.68,zz+44,13,190,k).rotation.x=.3;const hh=K.C(zx+50,h*.735,zz+84,52,16,k);hh.rotation.x=.9;},
 wash(G,f,c){const K=Kit(G),{w,d,h}=f,m=K.mat(c,{roughness:.28,envMapIntensity:.25}),ch=K.metal('#d3d6d9',.15),cy=h*.47,z=d/2;
  K.B(0,18,-8,w,h-18,d-16,m,12);for(const x of[-1,1])for(const q of[-1,1])K.C(x*(w/2-50),10,q*(d/2-60),20,20,K.mat('#333'));
  K.B(0,h-22,-6,w,22,d-12,m,6);K.B(0,h-132,z-8,w-6,106,12,K.mat(mix2(c,-.05),{roughness:.25}),3);
  K.B(-w*.31,h-122,z-1,w*.3,84,5,m,3);K.C(0,h-80,z+14,30,30,ch,'z',27,36);K.B(0,h-58,z+30,3,18,2,K.mat('#333'));K.B(w*.28,h-106,z-1,w*.3,54,4,K.mat('#0d0f12',{roughness:.05}),2);K.B(w*.24,h-90,z+1.4,w*.12,20,1,K.ljus('#a8dcec'));
  const R=w*.29;K.ring(0,cy,z,R,20,ch);K.ring(0,cy,z+6,R*.86,16,K.mat('#2a2c2f',{roughness:.3}));const g=K.add(new THREE.SphereGeometry(R*.8,40,16,0,Math.PI*2,0,Math.PI/2),K.mat('#101317',{roughness:.03,envMapIntensity:.9}),0,cy,z+2);g.rotation.x=Math.PI/2;g.scale.y=.35;
  K.B(R*.99,cy-45,z+12,26,90,18,ch,5);K.B(w*.3,34,z-1,w*.22,70,4,m,3);},
 fridge(G,f,c){const K=Kit(G),st=/^#(c|d)/.test(hex(c))&&ljus(c).s<.12,m=st?K.mat('#c6c9cc',{metalness:.8,roughness:.36}):K.mat(c,{roughness:.3});kyl(K,f.w,f.d,f.h,m,K.mat(mix2(c,-.25),{roughness:.5}),K.metal('#dcdee0',.2),.36,false);},
 stove(G,f,c){const K=Kit(G),{w,d,h}=f,st=K.mat(c,{metalness:ljus(c).l<.85?.8:0,roughness:.34}),sv=K.mat('#0d0e10',{roughness:.05,envMapIntensity:.6}),l=K.mat('#5d6166'),hd=K.metal('#dcdee0',.18);
  K.B(0,30,-12,w,h-48,d-26,st,3);K.B(0,0,-40,w-40,30,d-100,K.mat('#232425'));K.B(0,h-18,0,w,14,d,st,2);K.B(0,h-5,0,w-16,6,d-24,sv,2);
  for(const[x,z,r]of[[-.22,-.2,.15],[.22,-.2,.12],[-.22,.18,.12],[.22,.18,.17]]){for(const q of[1,.55]){const o=K.add(new THREE.RingGeometry(w*r*q-2.5,w*r*q,44),l,x*w,h+1.4,z*d);o.rotation.x=-Math.PI/2;}}
  const z=d/2-20;K.B(0,h-128,z+6,w-2,104,24,st,2);for(let i=0;i<6;i++){const x=(i-2.5)*w*.15;if(i===2||i===3)continue;K.C(x,h-76,z+22,20,8,st,'z');K.C(x,h-76,z+34,17,20,hd,'z',15);}K.B(0,h-98,z+19,w*.2,40,2,sv);K.B(0,h-84,z+20.5,w*.1,13,.8,K.ljus('#ffb27a'));
  const dh=h*.52;K.B(0,h-136-dh,z+6,w-4,dh,24,st,3);K.B(0,h-136-dh+40,z+18,w-70,dh-120,3,sv,1);const hy=h-136-38;K.C(0,hy,z+56,9,w*.78,hd,'x');for(const s of[-1,1])K.C(s*w*.34,hy,z+36,6,40,hd,'z');
  K.B(0,36,z+6,w-4,h-136-dh-42,22,st,3);},
 /* ---------- möbler ---------- */
 sofa(G,f,c,n){const K=Kit(G),{w,d,h}=f,t=K.mat(c,{yta:'tyg',roughness:.95}),t2=K.mat(mix2(c,.07),{yta:'tyg',roughness:.95}),tr=trälist(K,'#8a6a4a',true),lg=Math.min(130,h*.16),aw=Math.min(190,w*.11),iw=w-2*aw,N=n||(iw>1500?3:iw>900?2:1),cw=iw/N,sy=h*.27;
  for(const x of[-1,1])for(const z of[-1,1])K.L([[0,24,24,2],[lg,42,42,2]],tr,x*(w/2-70),0,z*(d/2-70),{n:16});
  K.B(0,lg,-4,w-16,sy*.62,d-20,t,14);
  for(const s of[-1,1])K.L([[0,aw-10,d-10,7],[14,aw,d,7],[h*.5-lg*.2,aw,d,6],[h*.62-lg*.4,aw*.94,d*.985,5],[h*.68-lg*.5,aw*.62,d*.94,4]],t,s*(w/2-aw/2),lg,0);
  K.L([[0,iw+20,d*.2,9],[h-lg-60,iw+10,d*.17,8],[h-lg-22,iw,d*.13,6],[h-lg-4,iw*.97,d*.06,5]],t,0,lg,-d/2+d*.11);
  const puta=(x,y,z,a,hh,b,m,rx)=>{const o=K.L([[0,a*.93,b*.92,7],[hh*.14,a*.995,b*.99,8],[hh*.5,a,b,8],[hh*.84,a*.985,b*.97,7],[hh*.96,a*.9,b*.86,5],[hh*1.03,a*.6,b*.52,3.4]],m,x,y,z);if(rx)o.rotation.x=rx;return o;};
  for(let i=0;i<N;i++){const x=-iw/2+cw*(i+.5);puta(x,lg+sy*.6,d*.1,cw-6,h*.2,d*.76,t2);const o=puta(x,lg+sy*.6+h*.2+h*.2,-d/2+d*.285,cw-10,d*.2,h*.42,t2);o.rotation.x=Math.PI/2-.16;o.position.z-=d*.09;}
  const kd=(x,a,cc)=>{const o=K.L([[-55,20,20,2],[-42,330,330,2.6],[-14,400,400,4],[14,400,400,4],[42,330,330,2.6],[55,20,20,2]],K.mat(cc,{yta:'tyg',roughness:.95}),x,lg+sy*.6+h*.2+185,-d/2+d*.47);o.rotation.set(Math.PI/2-.35,a,0);};
  if(!n){kd(-iw/2+190,.2,'#c9b18d');if(iw>1300)kd(iw/2-190,-.25,mix2(c,-.35));}},
 arm(G,f,c){F3.sofa(G,f,c,1);},
 bed(G,f,c){const K=Kit(G),{w,d,h}=f,tr=trälist(K,'#8d6b4a'),tv=trälist(K,'#8d6b4a',true),vit=K.mat('#f6f4ee',{yta:'tyg',roughness:.95}),tä=K.mat(c,{yta:'tyg',roughness:.95}),pl=K.mat(mix2(c,-.3),{yta:'tyg',roughness:.95}),lg=110,mt=Math.min(230,h*.27),y=lg+150;
  for(const x of[-1,1])for(const z of[-1,1])K.B(x*(w/2-50),0,z*(d/2-60),60,lg,60,tv,4);
  K.B(0,lg,30,w,160,d-60,tr,8);K.B(0,0,-d/2+30,w,h*.94,56,tr,10);K.B(0,lg+190,-d/2+66,w-90,h*.94-lg-230,34,K.mat(mix2(c,-.12),{yta:'tyg',roughness:.95}),14);
  K.L([[0,w-60,d-100,12],[12,w-40,d-86,12],[mt-14,w-40,d-86,12],[mt,w-64,d-112,10]],vit,0,y,36);
  const L=d*.66;K.L([[-150,w+4,L-8,14],[-60,w+10,L,14],[18,w+2,L-4,13],[44,w-50,L-50,9],[56,w-240,L-240,5]],tä,0,y+mt-4,d/2-L/2+6);K.L([[0,w-4,210,8],[26,w+2,230,8],[62,w-30,200,5],[70,w-160,110,3]],vit,0,y+mt+16,d/2-L+30);
  K.L([[-130,w+14,360,16],[10,w+14,362,16],[56,w-10,350,10],[62,w-120,340,7]],pl,0,y+mt-2,d/2-240);
  const np=w>1200?2:1,pw=Math.min(660,(w-110)/np);for(let i=0;i<np;i++){const o=K.L([[0,pw*.8,300,4],[30,pw*.98,440,4.4],[75,pw,460,4.4],[120,pw*.9,400,3.6],[145,pw*.45,170,2.6]],vit,(i-(np-1)/2)*(pw+24),y+mt-6,-d/2+340);o.rotation.x=.16;}},
 table(G,f,c){const K=Kit(G),{w,d,h}=f,m=ytM(K,c,{roughness:.42}),mv=ytM(K,c,{},true);K.B(0,h-34,0,w,34,d,m,5);K.B(0,h-104,0,w-190,70,d-190,m,2);
  for(const x of[-1,1])for(const z of[-1,1]){const o=K.L([[0,42,42,6],[h-36,74,74,7]],mv,x*(w/2-90),0,z*(d/2-90),{n:20});o.rotation.z=-x*.035;o.rotation.x=z*.035;}},
 chair(G,f,c){const K=Kit(G),{w,d,h}=f,m=ytM(K,c,{},true),sh=h*.5,ty=K.mat('#4c5358',{yta:'tyg',roughness:.95});
  for(const x of[-1,1]){const fr=K.L([[0,24,24,3],[sh-20,36,36,3]],m,x*(w/2-38),0,d/2-42,{n:16});fr.rotation.x=.03;K.rör([[x*(w/2-34),0,-d/2+16],[x*(w/2-34),sh*.6,-d/2+46],[x*(w/2-34),sh+40,-d/2+46],[x*(w/2-36),h-20,-d/2+10]],15,m);K.B(x*(w/2-38),sh*.42,0,16,26,d-110,m,4);}
  K.L([[0,w-70,d-60,6],[14,w-30,d-22,6],[26,w-34,d-26,6]],m,0,sh-34,6);K.L([[0,w-70,d-66,5],[14,w-52,d-50,5],[30,w-80,d-80,3.6],[34,w-200,d-200,2.6]],ty,0,sh-10,10);
  for(const[y,b]of[[h-110,92],[h-215,44]]){const p=[];for(let i=0;i<=6;i++){const u=i/3-1;p.push([u*(w/2-36),0,-Math.abs(1-u*u)*22]);}const s=new THREE.Shape();p.forEach((q,i)=>i?s.lineTo(q[0],q[2]):s.moveTo(q[0],q[2]));p.slice().reverse().forEach(q=>s.lineTo(q[0],q[2]-16));K.skiva(s,b,m,0,y+b,-d/2+(y>h-150?30:40),2);}},
 ward(G,f,c){const K=Kit(G),{w,d,h}=f,m=ytM(K,c,{},true),mh=ytM(K,c),mö=K.mat(mix2(c,-.45)),n=Math.max(1,Math.round(w/500)),b=(w-8)/n,pl=70,hd=K.metal('#a9adb1',.28);
  K.B(0,0,-20,w-10,pl,d-50,K.mat(mix2(c,-.2)));K.B(0,pl,-12,w,h-pl-24,d-26,m,2);K.B(0,h-26,0,w+12,26,d+4,mh,4);K.B(0,pl+4,d/2-24,w-6,h-pl-34,3,mö);
  for(let i=0;i<n;i++){const x=-w/2+4+b*(i+.5),dh=h-pl-36,r=Math.min(74,b*.2);for(const s of[-1,1])K.B(x+s*(b/2-2-r/2),pl+5,d/2-10,r,dh,20,m,1.5);for(const y of[0,dh*.42,dh-r])K.B(x,pl+5+y,d/2-10,b-4-2*r,r,20,mh,1);K.B(x,pl+5+r,d/2-15,b-4-2*r,dh-2*r,8,m);
    const s=n===1?1:i%2?-1:1;K.C(x+s*(b/2-38),pl+dh*.5,d/2+30,6,210,hd);for(const q of[-1,1])K.C(x+s*(b/2-38),pl+dh*.5+q*80,d/2+14,5,32,hd,'z');}},
 tvb(G,f,c){const K=Kit(G),{w,d,h}=f,m=ytM(K,c),sv=K.mat('#232426',{roughness:.4,metalness:.4}),lg=Math.min(130,h*.26),n=w>=1400?3:2,b=(w-36)/n;
  for(const x of[-1,1])for(const z of[-1,1])K.L([[0,20,20,2],[lg,34,34,2]],sv,x*(w/2-90),0,z*(d/2-60),{n:16});
  K.B(0,h-20,0,w,20,d,m,2);K.B(0,lg,0,w,18,d,m,2);for(const s of[-1,1])K.B(s*(w/2-9),lg+18,0,18,h-lg-38,d,ytM(K,c,{},true));K.B(0,lg+18,-d/2+5,w-36,h-lg-38,6,K.mat(mix2(c,-.4)));
  for(let i=0;i<n;i++){const x=-w/2+18+b*(i+.5);if(n===3&&i===1){K.B(x,lg+18+(h-lg-38)/2-7,0,b,14,d-20,m);K.B(x-60,lg+18,20,300,46,200,sv,4);continue;}K.B(x,lg+20,d/2-10,b-4,h-lg-42,18,m,1.5);K.B(x,h-46,d/2-2,b*.3,12,5,sv,2);}},
 base(G,f,c){const K=Kit(G),{w,d,h}=f,m=K.mat(c),pl=90;K.B(0,0,-50,w,pl,d-110,K.mat(mix2(c,-.25)));K.B(0,pl,-12,w,h-pl-38,d-26,K.mat('#f1f0ec'));const F={p:'sl0',v:m,h:m,s:m};front(K,F,0,pl+2,w-4,h-pl-42,d/2-20,false);handtag(K,['','handtag','svart',160],0,h-90,d/2-2,false,w*.6);K.B(0,h-36,12,w,36,d+20,K.mat('#555a60',{yta:'sten',roughness:.35}),2);}
});
F3.bed90=F3.bed;
const hylla=F3.shelf,skriv=F3.desk;
F3.desk=function(G,f,c){const K=Kit(G),{w,d,h}=f,m=ytM(K,c),sv=K.metal('#9a9ea2',.35),dw=Math.min(420,w*.36),x=w/2-dw/2-15,v=K.mat(mix2(c,-.03),{roughness:.5});
  K.B(0,h-28,0,w,28,d,m,3);for(const z of[-1,1])K.L([[0,30,30,2],[h-30,44,44,2]],sv,-w/2+60,0,z*(d/2-60),{n:20});K.B(-w/2+60,h-70,0,24,24,d-150,sv,3);K.B(x,20,-6,dw,h-50,d-40,v,2);K.B(x,0,-10,dw-40,22,d-90,K.mat('#3a3b3d'));
  const H=(h-54)/3;for(let i=0;i<3;i++){K.B(x,22+i*H,d/2-28,dw-4,H-4,18,v,2);K.C(x,22+i*H+H-46,d/2+2,5,140,sv,'x');for(const s of[-1,1])K.C(x+s*50,22+i*H+H-46,d/2-10,4,24,sv,'z');}};
if(typeof dirty!=='undefined')dirty.furn=true;
window.DET={Kit,front,frontMat,tex,env};
})();
