/* Kallo edellä: laiva sinkoaa viikinkejä hirviöitä päin. askel(dt) on pelin kulku, piirra() vain piirtää, joten testibotti voi pelata ilman piirtoa. */
'use strict';
const $=q=>document.querySelector(q),raja=(x,a,b)=>Math.max(a,Math.min(b,x)),R=()=>arpa?arpa():Math.random(),sat=a=>a[R()*a.length|0];
/* ---------- Tallennus ---------- */
const harjoitusRannikko=['#finaali','#laivasto','#eero','#jaa','#kaamos','#kartat','#hylkyrannikko','#myrskysalmi'].includes(location.hash)&&!window.SILTA&&!window.KALLO_NETTI;
/* Kauppaversio jatkaa 1.0:n tallennusta. Verkon testipelillä on oma avain, ettei se sotke demoa. */
const AVAIN=window.SILTA?'kallo-tallennus':'kallo-testi2-tallennus',UUSI=()=>({v:1,uusi2:1,raha:0,tal:{},voitot:0,tah:[],leg:{},opit:0,enn:0,ret:0,ml:0,arv:0,aloittaja:'',omat:[],hah:{},pelit:0});
let S=UUSI();
/* Verkkosivulla on demo: ensimmäinen maailma eli neljä karttaa. 0: koko peli. */
const DEMO=window.KALLO_NETTI?4:0;
/* aika: sovellus käyttää varmuuskopiota, jos se on uudempi */
const tallenna=()=>{if(harjoitusRannikko)return;S.aika=Date.now();try{localStorage.setItem(AVAIN,JSON.stringify(S))}catch{}window.SILTA?.kopioi()};
const lataa=()=>{try{const o=JSON.parse(localStorage.getItem(AVAIN));if(o?.v===1){S={...UUSI(),...o};if(o.pelit&&!o.uusi2)S.uusi2=0;/* ensimmäisessä versiossa viisi viikinkiä oli heti auki */if(!o.omat&&o.pelit){S.omat=VJ.slice(0,Math.min(10,5+o.voitot))}}}catch{}};
/* Hahmon taso on pysyvä: se nousee retkellä valituista nostoista ja kullalla */
const hl=k=>PT?PT.taso:S.hah[k]||1,nosta=k=>{if(!PT&&hl(k)<HMAX){S.hah[k]=hl(k)+1;if(G){G.nou[k]=(G.nou[k]||0)+1}tallenna()}},htah=k=>hl(k)>=20?3:hl(k)>=10?2:1;
const tal=k=>PT?PT.talo:S.tal[k]||0,auki=()=>VJ.filter(k=>(PT?PT.vaki:S.omat).includes(k));
/* ---------- Retki ---------- */
const W=400,RU=W/7,PR=17,YL=58; /* YL: yläpalkin alareuna, josta viikingit kimpoavat */
let H=700,G=null,tauolla=0;
/* Laiva liikkuu vapaasti myös pystysuunnassa. LA aloituskorkeus (alle jää tilaa sormelle), LY kilpien korkeus nyt, YR ja AR rajat, VY vedenpinta, johon ohi mennyt putoaa. */
const LA=()=>H-raja(H*.235,140,195),LY=()=>G?G.y:LA(),AR=()=>H-88,YR=()=>YL+(G?.pomo?.iso?255:125),VY=()=>Math.max(LA()+58,LY()+46);
const rii=k=>G.rii[k]||0,lev=()=>(1+alusEtu(0,0,.05))*(tal("muuri")>=3?112:104)*(G.edut[1]?1.35:1)*(1+.17*rii('kilvet'));
function aloita(i){
 const K=PT?paivanKartta(i):KAR(i),L=K.L;
 if(K.pv)lataaK('ammukset');
 lataaK('myrskyt');lataaK('iskut');lataaK('u_lankku');
 if(L.p==='routa')lataaK('jaarailo');
 if(L.p==='meri'||L.p==='turso')lataaK('tyrsky');
 if(alus()===1)lataaK('korppilaiva');
 if(alus()>1||sotaretki(L.p)||loppumeri(L.p))lataaK('laivasto');
 lataaK(olosuhde(i)==='Kaamos'?'kaamos':'vesi'+(loppumeri(L.p)?(L.p==='sakset'?6:7):Math.min(8,RET.indexOf(L))));lataaK(loppumeri(L.p)?'syvyys':sotaretki(L.p)?'laivasto':rannat[L.p]?L.p:'pomot');
 G={iskut:[],pudotus:!PT&&R()<.55?15:Infinity,etuja:0,saa:olosuhde(i),edut:{},lahjat:[],kirves:0,i,L,nou:{},K,kes:[25,32,40][i]??K.a,kh:K.h,t:0,hp:0,max:100+12*tal('muuri')+(tal('muuri')>=6?12:0)+alusEtu(2,30,10),xp:0,tar:5,lvl:1,kulta:0,mie:[],vih:[],kiv:[],nuo:[],vaa:[],hiu:[],num:[],sal:[],rii:{},x:W/2,tx:W/2,y:LA(),ty:LA(),riv:0,valinnat:0,putki:0,paras:0,kaadot:0,tara:0,hid:0,osu:0,vai:0,poik:0,loppu:0,op:S.opit||PT?9:0,hei:0};
 if(PT)sano(PT.saanto.n);else if(rannat[L.p])sano(rannat[L.p][K.o][0]);else if(G.saa)sano(G.saa);G.hp=G.max;if(PT)for(const k of PT.alku)liity([k]);else liity([auki().includes(S.aloittaja)?S.aloittaja:auki()[0]]);
 for(let k=0;k<3;k++)rivi(YL+RU*.6+k*RU);
 G.valinnat=1+Math.floor(tal('talo')/3)-(S.opit?0:1);
}
function liity(ids,lv=ids.length>1?3:htah(ids[0])){const m={ids,lv,til:'laiva',x:G.x,y:LY()-20,vx:0,vy:0,cd:.3+G.mie.length*.1,voi:1,ku:0,os:0,ohi:new Map,uusi:1};G.mie.push(m);return m}
const PER=10;
const hpK=()=>PER*G.kh*(.8+G.t/75+Math.pow(G.t/120,2));
function uusiV(k,x,y,e={}){const d=VIH[k]||{h:1,d:25,x:14},w=(d.w||1)*RU,h=hpK()*d.h*(.9+R()*.2);const v={k,x,y,r:w*.43,hp:h,max:h,d:d.d,xv:d.x,va:d.v||1,val:0,jaa:0,palo:0,pv:0,vai:R()*6,am:2+R()*4,...e};v.lahto=x;v.ampuja=k==='rosvo'||k==='kekale'||k==='jousi'||(k==='draugr'&&G.i>=1&&G.vih.length%9===2);G.vih.push(v);return v}
function rivi(y=YL-RU*.7){if(PT)return paivanRivi(y);perusrivi(y);rannikkorivi(y)}
function perusrivi(y){
 const p=G.K.v,su=Object.values(p).reduce((a,b)=>a+b),tih=raja(.42+G.t/420,.42,.72);G.riv++;if(rannat[G.L.p])return hylkyrivi(y);let var2=-1;
 for(let c=0;c<7;c++){if(c===var2)continue;
  if(G.i>=4&&G.i%4===2&&G.riv%9<4){
   if(Math.abs(c-3)!==G.riv%9)continue;
   uusiV('kilpi',(c+.5)*RU,y,{keskus:(c+.5)*RU});continue
  }
  if(R()>tih)continue;let s=R()*su,k;for(k in p){s-=p[k];if(s<=0)break}
  if(VIH[k].w===2){if(c>5||G.t<18&&G.i<4){k='draugr'}else{var2=c+1;uusiV(k,(c+1)*RU,y-RU*.5);continue}}
  uusiV(k,(c+.5)*RU,y)}
}
function pomo(iso){const k=iso?G.L.p:'vartija',h=hpK()*(iso?26:11),v=uusiV(k,W/2,-90,{pomo:1,iso,r:iso?74:52,hp:h,max:h,d:60,xv:iso?0:24,am:3});G.pomo=v;
 if(iso){
  AANI.musiikki(retkiMusiikki(G.i,true));AANI.soi('pedot',AMMUKSET.indexOf(k));
  G.kyltti={nimi:PMO[k],alku:G.vii||0};
 }else{AANI.soi('torvi');sano('Vartija!')}
 G.tara=.5}
const nopeus=()=>((9.5+G.t*.028)*(G.i>=4?1.1:1))*(1-.12*rii('halla'));
/* Osuma. m on viikinki tai null, kun vahinko tulee vaikutuksesta */
function osu(v,d,vari='#fff',kr,bonus=false){
 if(v.hp<=0)return;if(v.k==='jaarli'&&G.vih.some(u=>u.suoja&&u.hp>0))d*=.25;v.hp-=d;v.val=.09;if(G.num.length<34)G.num.push({x:v.x+(R()-.5)*22,y:v.y-v.r*.5,t:.6,s:(bonus?'↑':'')+Math.max(1,Math.round(d)),c:vari,k:kr?1:0});
 if(v.iso&&!v.raivo&&v.hp>0&&v.hp<=v.max*.3){
  v.raivo=1;G.kyltti={nimi:'Raivo!',alku:G.vii||0,raivo:true};
  AANI.soi('rajah');G.tara=.38;purkaus(v.x,v.y,2,130,.65)
 }
 if(v.hp<=0)kuole(v);
}
function kuole(v){
 G.kaadot++;if(v.k==='arkku')G.arkut=(G.arkut||0)+1;if(!v.pomo&&G.kaadot>=G.pudotus&&!G.voitto&&!G.ranta&&!G.lahjat.length&&G.etuja===0&&G.vii>=9&&G.t<G.kes*.75){
  G.etuja++;
  const valinta=lahjat.map((_,i)=>i);
  G.viimeEtu=sat(valinta);G.lahjat.push({x:raja(v.x,25,W-25),y:v.y,i:G.viimeEtu});
 }AANI.soi(v.pomo?'rajah':'tuho');hiuk(v.x,v.y,v.pomo?46:9,v.k==='jaa'?'#cfeefb':'#e8d7b0',v.pomo?300:150);
 for(let i=0;i<v.xv;i++)G.kiv.push({x:v.x+(R()-.5)*v.r,y:v.y,vx:(R()-.5)*120,vy:-60-R()*90,t:0});
 const kul=v.k==='arkku'?9:v.pomo?(v.iso?28:12):R()<.17+.07*rii('ahneus')?1:0;for(let i=0;i<kul;i++)G.kiv.push({g:1,x:v.x+(R()-.5)*v.r,y:v.y,vx:(R()-.5)*(kul>1?230:90),vy:-90-R()*150,t:0});
 if(v.k==='tynnyri'){AANI.soi('rajah');G.tara=.3;G.vaa.push({x:v.x,y:v.y,r:96,t:.3,raj:1});for(const o of[...G.vih])if(o!==v&&Math.hypot(o.x-v.x,o.y-v.y)<96+o.r*.5)osu(o,hpK()*1.7,'#ffb52e')}
 if(v.pomo){G.tara=.8;G.hid=v.iso?.7:.25;if(v.iso){if(PT)paivanVoitto();G.vih.forEach(o=>{if(o!==v&&o.hp>0){o.hp=0;hiuk(o.x,o.y,6,'#e8d7b0',160)}});G.nuo=[];G.voitto=2.6}else{G.valinnat++;G.pomo=null}}
}
function hiuk(x,y,n,c,v){for(let i=0;i<n&&G.hiu.length<170;i++){const a=R()*6.28,s=v*(.3+R()*.7);G.hiu.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,t:.3+R()*.4,c,r:2+R()*3})}}
const lahin=(x,y,ei)=>{let b=null,p=1e9;for(const v of G.vih){if(v===ei||v.hp<=0||v.y<YL-8)continue;const d=Math.hypot(v.x-x,v.y-y);if(d<p){p=d;b=v}}return b};
const VAU=()=>455*(1+.12*rii('vauhti'))*(PT?.saanto.vauhti||1);
function suunta(m,a){const v=VAU()*(m.pal?.9:1);m.vx=Math.sin(a)*v;m.vy=-Math.cos(a)*v}
const hvoi=l=>1+.05*(l-1),voimaV=m=>PER*.6*m.ids.reduce((a,k)=>a+hvoi(hl(k)),0)/m.ids.length*(1+.6*(m.lv-1))*(m.ids.length>1?1.7:1)*(1+.18*rii('voima'))*(1+.08*tal('kasarmi'))*m.voi*(m.pal?.35:1);
function isku(m,v){
 const on=k=>m.ids.includes(k)&&!m.pal,L=m.lv;let d=voimaV(m)*(G.edut[7]?1.35:1),kr=R()<.04+.09*rii('onni')+(on('ylermi')?.28+.05*L:0);if(kr)d*=3;
 const bonus=!m.pal&&vastavoima(m.ids,v.k)>1;
 if(bonus)d*=1.5;
 const kv=v.k==='kilpi'&&m.vy<0&&m.y>v.y+v.r*.2&&!on('nuutti');if(kv)d*=.25;
 purkaus(m.x,m.y,1,kr?66:39,.22);AANI.soi(kr||m.voi>1.8?'kova':'osuma');hiuk(m.x,m.y,kr?6:3,m.pal?'#c58be0':VII[m.ids[0]].c,110);m.savel=0;m.os++;m.pu=.13;
 osu(v,d,bonus?'#86ffcd':kr?'#ffd35a':kv?'#9fb0b8':'#fff',kr,bonus);
 if(on('pekka')){const r=52+9*L;G.vaa.push({x:v.x,y:v.y,r,t:.18,c:'#e0703a'});for(const o of[...G.vih])if(o!==v&&Math.hypot(o.x-v.x,o.y-v.y)<r+o.r*.6)osu(o,d*.4,'#ffb08a')}
 if(on('tuure')||G.edut[4]){v.palo=3;v.pv=Math.max(v.pv,d*(on('tuure')?.22+.05*L:.13))}
 if(on('taisto')&&!v.pomo&&R()<.3+.08*L)v.jaa=1.6+.3*L;else if(on('taisto')&&v.pomo)v.jaa=Math.max(v.jaa,.25);
 if(on('selma')){let a=v,s=new Set([v]);for(let i=0;i<1+L;i++){let b=null,p=135;for(const o of G.vih){if(s.has(o)||o.hp<=0||o.y<YL)continue;const q=Math.hypot(o.x-a.x,o.y-a.y);if(q<p){p=q;b=o}}if(!b)break;G.sal.push({a:[a.x,a.y],b:[b.x,b.y],t:.16});s.add(b);osu(b,d*.45,'#ffe35a');a=b}if(s.size>1)AANI.soi('salama')}
 if(on('manu')&&G.vaa.length<26)G.vaa.push({x:v.x,y:v.y,r:44+5*L,t:2.2,vaahto:d*.5,c:'#fff2c4'});
 if(on('lempi')&&R()<.34+.1*L&&G.mie.length<26){const p={ids:['lempi'],lv:L,pal:1,til:'lento',x:m.x,y:m.y,voi:m.voi*(m.ids.length>1?1.7:1),elo:3,os:0,ohi:new Map([[v,.3]])};suunta(p,(R()-.5)*5);G.mie.push(p)}
 if(on('irma')&&++G.vai%5===0&&G.hp<G.max){G.hp=Math.min(G.max,G.hp+1+.5*L);G.num.push({x:G.x,y:LY()-34,t:.7,s:'+',c:'#8fdc6a',k:1})}
}
// Enintään 15 astetta kääntöä heittoa kohti, myös legendassa.
function uusiSavel(m){m.savel=Math.PI/12}
function ohjaaEeroa(m,dt){
 if(!m.savel||m.vy>=0||m.y>=LY()-120)return;
 const v=lahin(m.x,m.y);
 if(!v||v.y>=m.y)return;
 const kulma=Math.atan2(m.vx,-m.vy);
 const ero=Math.atan2(v.x-m.x,m.y-v.y)-kulma;
 if(Math.abs(ero)>Math.PI/4)return;
 const r=Math.min(m.savel,dt*(1.1+.15*Math.min(m.lv,3)));
 const kaanto=raja(ero,-r,r);
 m.savel-=Math.abs(kaanto);
 suunta(m,kulma+kaanto);
}
function lenna(m,dt){
 if(m.pal&&(m.elo-=dt)<=0){m.pois=1;return}
 if(m.ids.includes('eero')&&!m.pal)ohjaaEeroa(m,dt);
 if(G.saa)virtaus(m,dt);m.x+=m.vx*dt;m.y+=m.vy*dt;m.ku+=dt*(m.vx>0?5:-5);if(m.pu>0)m.pu-=dt;
 const pr=m.pal?9:PR;
 if(laidatAuki()&&(m.x<pr||m.x>W-pr)){purkaus(m.x<pr?8:W-8,m.y,3,m.pal?34:58,.3);m.x=m.x<pr?W-pr:pr;purkaus(m.x<W/2?8:W-8,m.y,3,m.pal?34:58,.3)}else if(m.x<pr){m.x=pr;m.vx=Math.abs(m.vx)}else if(m.x>W-pr){m.x=W-pr;m.vx=-Math.abs(m.vx)}
 if(m.y<YL+pr){m.y=YL+pr;m.vy=Math.abs(m.vy)}
 for(const[k,t]of m.ohi)t-dt<=0?m.ohi.delete(k):m.ohi.set(k,t-dt);
 const lap=(G.saa==='Rautakallo'&&m.os<2||G.edut[4]&&!m.lapi||m.ids.includes('nuutti'))&&!m.pal;
 for(const v of G.vih){if(v.hp<=0||v.y<YL-v.r*.6)continue;const dx=m.x-v.x,dy=m.y-v.y,r=v.r*.94+pr;if(dx*dx+dy*dy>r*r||m.ohi.has(v))continue;
  if(G.edut[4]&&!v.pomo)m.lapi=true;const oli=v.hp;isku(m,v);m.ohi.set(v,lap?.34:.07);
  if(!(lap&&!v.pomo)){const q=Math.hypot(dx,dy)||1,nx=dx/q,ny=dy/q,p=m.vx*nx+m.vy*ny;if(p<0){m.vx-=2*p*nx;m.vy-=2*p*ny}m.x=v.x+nx*r;m.y=v.y+ny*r;
   /* ei jää kimpoilemaan vaakasuoraan */const s=Math.hypot(m.vx,m.vy)||1;if(Math.abs(m.vy)<s*.22){m.vy=(m.vy<0?-1:1)*s*.3;m.vx=Math.sign(m.vx||1)*s*.95}}
  if(oli>0)break}
 const y=LY();
 if(m.vy>0&&m.y>y-14&&m.y<y+22+(G.dy||0)*2&&Math.abs(m.x-G.x)<lev()/2+pr*.7){nappaa(m);return}
 if(m.vy>0&&m.y>VY()){if(m.pal){m.pois=1;return}if(G.edut[9]&&!G.sulka){G.sulka=15;nappaa(m);return}roiske(m.x,VY());m.til='uinti';m.ui=3.2*(1-.2*rii('uinti'));m.uit=m.ui;m.x0=m.x;m.y0=VY();m.voi=1;G.putki=0;AANI.soi('loiske');hiuk(m.x,VY(),16,'#cfeefb',190);m.opas=(S.uitu||0)<3;if(m.opas){S.uitu=(S.uitu||0)+1;if(S.uitu===1){G.uiO=4}}}
}
function nappaa(m){uusiSavel(m);m.lapi=false;
 roiske(m.x,LY());G.putki++;if(PT)paivanNappaus();G.paras=Math.max(G.paras,G.putki);m.voi=Math.min(4,1+(.3+.035*Math.min(G.putki,12)+.22*rii('karjaisu'))*(1+.07*tal('paja')));m.y=LY()-15;m.ohi.clear();
 suunta(m,raja((m.x-G.x)/(lev()/2),-1,1)*.98+(R()-.5)*.08);AANI.soi('nappaus',G.putki);G.num.push({x:m.x,y:m.y-18,t:.6,s:G.putki>1?`Napattu ×${G.putki}`:'Napattu!',c:'#ffd35a',k:1});hiuk(m.x,m.y,5,'#ffd35a',130);G.kei=.12;if(G.putki%6===0)AANI.huuda(sat(m.ids));if(G.op===1){G.op=2;G.opt=3.5}if(navigator.vibrate)try{navigator.vibrate(8)}catch{}
}
function vahinko(d){
 if(!PT&&alus()===5&&d<G.hp&&G.vii>=(G.haamuAika??0)){
  G.haamuAika=G.vii+22-3*alusTaso(5);G.num.push({x:G.x,y:G.y-45,t:.8,s:'Väistö',c:'#8dfedf',k:1});return
 }
 G.hp-=tal("muuri")>=9?Math.max(1,d-1):d;G.putki=0;G.tara=.35;G.pun=.35;AANI.soi('auh');if(G.hp<=0&&!G.loppu){G.hp=0;lopeta(0,1)}}
// Bonus jatkuu saman retken tulokseen. Harjoittelu ei muuta etenemistä.
function kultasade(harjoitus){
 clearTimeout(sanoT);lataaK('ammukset');
 Object.assign(G,{aalto:null,saa:'',edut:{},lahjat:[],pimea:0,sade:{rata:(harjoitus?harjoitusN++:Math.floor(G.i/4))%3,osumat:0,n:0,aika:15,seuraava:0,alku:G.kulta,harjoitus},mie:[],vih:[],kiv:[],nuo:[],vaa:[],num:[],sal:[],hiu:[],op:9,uiO:0,ilmo:null,san:'',ranta:0,voitto:0});
 AANI.soi('aarre');
}
function keraaKulta(dt){
 const b=G.sade;
 if(b.harjoitus&&!G.liik)return;
 b.aika-=dt;
 if((b.seuraava-=dt)<=0&&b.aika>2){
  b.seuraava+=.245;
  const x=kolikkorata(b);
  if(++b.n%8===6){
   G.kiv.push({pommi:true,x,y:YL,t:0});AANI.soi('varoitus');
   G.kiv.push({g:1,x:x<W/2?W-50:50,y:YL,t:0});
  }else
  G.kiv.push({g:1,x,y:YL,t:0});
 }
 for(const o of G.kiv){
  o.t+=dt;o.y+=dt*H*.52;
  if(o.y>=G.y-16-G.dy&&o.y<G.y+36&&Math.abs(G.x-o.x)<lev()/2+12){
   o.ok=true;
   if(o.pommi){
    b.osumat++;b.aika=0;AANI.soi('pamaus');G.kiv=[];break;
   }
   purkaus(o.x,o.y-18,3,44,.32);G.kulta++;G.kei=.09;AANI.soi('kilahdus',G.kulta-b.alku);
  }
 }
 G.kei=Math.max(0,(G.kei||0)-dt);
 G.kiv=G.kiv.filter(o=>!o.ok&&o.y<H+20);
 if(b.aika>0)return;
 G.loppu=1;if(!b.osumat)AANI.soi('aarre');
 if(!b.harjoitus){lopeta(1);return}
 tulokset(b);
}
function harjoittele(){lahde(0);kultasade(true)}
function askel(dt){
 if(!G||G.loppu)return;if(G.hid>0){G.hid-=dt;dt*=.25}
 G.iskut=G.iskut.filter(a=>(G.vii||0)-a.alku<a.kesto);
 G.t+=G.pomo?.iso?0:dt;G.vii=(G.vii||0)+dt;
 if(PT&&!G.sade&&!G.voitto&&G.vii>=KISA_AIKA){lopeta(0);return}
 G.x+=(raja(G.tx,lev()/2-14,W-lev()/2+14)-G.x)*Math.min(1,dt*(22+alusEtu(3,8,4)));const yv=G.y;G.ty=raja(G.ty,YR(),AR());G.y+=(G.ty-G.y)*Math.min(1,dt*22);G.dy=Math.abs(G.y-yv);
 for(const h of G.hiu){h.t-=dt;h.vy+=320*dt;h.x+=h.vx*dt;h.y+=h.vy*dt}G.hiu=G.hiu.filter(h=>h.t>0);
 for(const h of G.num){h.t-=dt;h.y-=34*dt}G.num=G.num.filter(h=>h.t>0);for(const h of G.sal)h.t-=dt;G.sal=G.sal.filter(h=>h.t>0);
 for(const k of['tara','pun','kei'])if(G[k]>0)G[k]-=dt;if(G.opt>0&&(G.opt-=dt)<=0)G.op=9;if(G.uiO>0)G.uiO-=dt;

 if(G.pimea>0)G.pimea-=dt;
 kita(dt);if(G.loppu)return;
 if(G.sade){keraaKulta(dt);return}
 const oliTauko=tauolla;lahjatAskel(dt);if(!oliTauko&&tauolla)return;
 if(G.L.p==='routa'||sotaretki(G.L.p)){jaakentta(dt);if(G.loppu)return}
 if(G.L.p==='meri'||G.L.p==='turso'){salmi(dt);if(G.loppu)return}

 /* Viholliset */
 const n=nopeus();
 if(!G.vih.length&&!G.pomo&&!G.voitto&&!G.ranta&&G.t<G.kes){
  G.osu=0;G.lau=1.1;rivi(YL+RU*.75);
  if(!G.vih.length)uusiV('draugr',W/2,YL+RU*.75);
 }
 if(!G.pomo&&!G.voitto&&!G.ranta){G.osu+=n*dt;if(G.osu>=RU){G.osu-=RU;rivi(YL-RU*.7+G.osu)}}else if(G.pomo&&!G.voitto){G.osu+=n*dt*.45;if(G.osu>=RU){G.osu=0;for(let i=0;i<2;i++)uusiV(R()<.8?'draugr':'tynnyri',(R()*7|0)*RU+RU/2,YL-RU*.7)}}
 /* kenttä ei jää tyhjäksi: seuraava rivi tulee heti */if(!G.pomo&&!G.voitto&&!G.ranta&&(G.lau=(G.lau||0)-dt)<=0&&(G.vih.length<10||!G.vih.some(v=>v.y<YL+RU*.5))){G.osu=0;G.lau=1.1;rivi()}
 if(G.K.pv&&G.kes>80&&G.t>G.kes*.47&&!G.p1){G.p1=1;pomo(0)}if(G.t>G.kes&&!G.p2&&!G.pomo){G.p2=1;if(G.K.pv)pomo(1);else{G.ranta=1;if(G.i<3)sano('Ranta näkyy!');else{rivi();rivi(YL-RU*1.7);sano('Viimeinen aalto!')}AANI.soi('torvi')}}
 // Alkukartoilla laiva pääsee satamaan kahdeksassa sekunnissa.
 if(G.ranta&&G.i<3&&!G.voitto&&G.t>=G.kes+8){
  for(const v of G.vih)hiuk(v.x,v.y,4,'#b1d5dc',100);
  G.vih=[];
 }
 if(G.ranta&&!G.voitto&&!G.vih.some(v=>v.hp>0)){G.voitto=1.6;G.nuo=[];sano('Perillä!')}
 for(const v of G.vih){if(v.hp<=0)continue;if(v.val>0)v.val-=dt;v.vai+=dt;if(v.keskus)v.x=v.keskus+Math.sin(G.vii*1.6)*(v.suunta?v.suunta*37:12);
  if(v.suoja){v.x=G.pomo.x+v.siirto;v.y=G.pomo.y+90;continue}
  if(v.palo>0){v.palo-=dt;v.ps=(v.ps||0)+dt;if(v.ps>.5){v.ps=0;osu(v,v.pv,'#ff9a4a');if(v.hp<=0)continue}}
  if(v.jaa>0){v.jaa-=dt;continue}
  if(v.iso&&!v.noussut&&v.y>=YL){
   v.noussut=true;
   for(const d of [-1,1])purkaus(v.x+d*59,v.y+55,0,104,.64)
  }
  if(v.pomo){v.y+=(v.y<(v.iso?YL+118:YL+50)?60:v.iso?0:n*.8)*dt;v.x=W/2+Math.sin(v.vai*.7)*(W/2-v.r-8);if(v.iso){v.am-=dt;if(v.am<=0&&v.y>YL)hyokkaa(v)}else if((v.am-=dt)<=0&&v.y>20){v.am=2.8;for(let i=-1;i<=(v.iso?1:-1);i++)G.nuo.push({x:v.x,y:v.y+v.r*.6,vx:v.iso?i*62:(G.x-v.x)*.25,vy:150,k:1,d:v.iso?11:9})}}
  else{const e=v.y<YL+RU*1.3?3.2:1;v.y+=n*v.va*e*dt*liiku(v,dt)*(G.edut[5]?.78:1);if(v.ampuja&&v.y>20&&v.y<H*.62&&(v.am-=dt)<=0){v.am=5.5;
   if(v.k==='partio'){tykita(v,1);v.am=5.8}else if(v.k==='rosvo'&&G.i>=24){
    v.am=7;for(const puoli of [-1,1])G.nuo.push({x:v.x,y:v.y+20,vx:(G.x-v.x)*.22+puoli*28,vy:165,d:5,k:0});
   }else G.nuo.push({x:v.x,y:v.y+20,vx:(G.x-v.x)*.18,vy:170,d:7,k:v.k==='kekale'?3:0})}}
  {const os=v.y+v.r*.7>LY()&&v.y-v.r*.6<LY()+24&&Math.abs(v.x-G.x)<lev()/2+v.r*.8;if(!v.iso&&(os||v.y>H-68)){if(v.k!=='arkku'){vahinko(v.d);hiuk(v.x,v.y,10,'#e2573a',180)}v.hp=0;v.meni=1;if(v.pomo&&!v.iso)G.pomo=null;if(G.loppu)return}}
 }
 G.vih=G.vih.filter(v=>v.hp>0);
 for(const o of G.nuo){if(o.k===2)o.vx+=Math.cos(o.y/36)*dt*300;o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.y>LY()-6&&o.y<LY()+34&&Math.abs(o.x-G.x)<lev()/2+4){o.y=1e4;vahinko(Math.max(1,o.d-alusEtu(1,1,1)));if(G.loppu)return}}G.nuo=G.nuo.filter(o=>o.y<H+20);
 for(const a of G.vaa){a.t-=dt;if(a.vaahto){a.q=(a.q||0)+dt;if(a.q>.45){a.q=0;for(const v of[...G.vih])if(Math.hypot(v.x-a.x,v.y-a.y)<a.r+v.r*.5)osu(v,a.vaahto,'#fff2c4')}}}G.vaa=G.vaa.filter(a=>a.t>0);
 /* Miehistö */
 G.hei-=dt;
 for(const m of G.mie){
  if(m.til==='laiva'){m.x=G.x+(G.mie.indexOf(m)%5-2)*16;m.y=LY()-16;if((m.cd-=dt)<=0&&G.hei<=0){const v=lahin(G.x,LY());m.til='lento';uusiSavel(m);m.lapi=false;m.x=G.x;m.ohi.clear();suunta(m,v?raja(Math.atan2(v.x-G.x,LY()-v.y),-1,1)+(R()-.5)*.16:0);G.hei=.17;AANI.soi('heitto');if(m.uusi){m.uusi=0;AANI.huuda(m.ids[0],0,1)}if(G.op===0){G.op=1}}}
  else if(m.til==='lento')lenna(m,dt);
  else{m.ui-=dt;const k=raja(1-m.ui/m.uit,0,1);m.x=m.x0+(G.x-m.x0)*k;m.y=m.y0+(LY()+40-m.y0)*k*k+Math.sin(G.vii*9)*3;if(m.ui<=0){m.til='laiva';m.cd=.12}}
 }
 G.mie=G.mie.filter(m=>!m.pois);
 /* Riimukivet lentävät laivaan itse, kulta pitää napata */
 for(const o of G.kiv){o.t+=dt;if((!o.g||G.edut[2])&&o.t>.4){const dx=G.x-o.x,dy=LY()-o.y,q=Math.hypot(dx,dy)||1,s=260+o.t*340;o.vx=dx/q*s;o.vy=dy/q*s}else o.vy+=(o.g?250:300)*dt;if(o.g)o.vy=Math.min(o.vy,205);o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.x<8||o.x>W-8)o.vx*=-1;
  if(o.y>LY()-16&&o.y<LY()+44&&Math.abs(o.x-G.x)<lev()/2+16||G.voitto&&o.t>1){o.ok=1;if(o.g){G.kulta+=G.edut[3]?2:1;AANI.soi('raha')}else{G.xp+=1+.05*tal('koulu');AANI.soi('riimu');if(G.xp>=G.tar){G.xp-=G.tar;G.lvl++;G.tar=Math.round((5+G.lvl*2.6+G.lvl*G.lvl*.22)*(.35+.65*G.kes/150));G.valinnat++}}}}
 G.kiv=G.kiv.filter(o=>!o.ok&&o.y<H+20);
 if(G.voitto&&(G.voitto-=dt)<=0){if(PT||G.i%4===1&&!G.K.pv)kultasade(false);else lopeta(1);return}
 if(G.ilmo&&(G.ilmo.t-=dt)<=0)G.ilmo=null;if(G.valinnat>0&&!G.voitto&&(G.vali=(G.vali||0)-dt)<=0){G.vali=.9;tasonnousu()}
}
/* ---------- Tason nousu ---------- */
/* Retkellä ei valita mitään: vahvistus tulee itsestään. Ensin legenda, sitten miehistö kolmeksi, sen jälkeen vaihdellen. */
function seuraava(){if(!PT)return arvoNosto();arpa=siemen(PT.d*977+G.lvl*31+G.valinnat);try{return arvoNosto()}finally{arpa=null}}
function arvoNosto(){
 const a=G.mie.filter(m=>!m.pal),val=a.filter(m=>m.ids.length===1&&m.lv>=3);if(val.length>1&&!PT?.saanto.yksin){const p=val.splice(R()*val.length|0,1)[0];return{l:'leg',p,q:sat(val)}}
 const uu=a.length<5?auki().filter(k=>!a.some(m=>m.ids.includes(k))).map(k=>({l:'uusi',k})):[];if(a.length<3&&uu.length)return sat(uu);
 const ov=a.filter(m=>m.lv<(m.ids.length>1?7:5)).sort((x,y)=>(y.ids.length===1&&y.lv<3)-(x.ids.length===1&&x.lv<3)||y.lv-x.lv).slice(0,2).map(m=>({l:'taso',m})),ri=Object.keys(RII).filter(k=>rii(k)<3).map(k=>({l:'riimu',k}));
 const q=R(),l=[q<.5?ov:q<.62?uu:ri,ri,ov,uu].find(x=>x.length);return l&&sat(l);
}
function ota(o){
 if(o.l==='uusi')liity([o.k]);else if(o.l==='taso'){o.m.lv++;o.m.ids.forEach(nosta)}else if(o.l==='riimu'){G.rii[o.k]=rii(o.k)+1;if(o.k==='keitto'){G.max+=15;G.hp=Math.min(G.max,G.hp+35)}}
 else if(o.l==='leg'){const ids=[o.p.ids[0],o.q.ids[0]];G.mie=G.mie.filter(m=>m!==o.p&&m!==o.q);liity(ids,3);if(PT)return;S.leg[[...ids].sort().join('+')]=1;tallenna()}
}
const pk=(k,x='')=>`<div class="pk ${x}" style="--c:${VII[k].c};background-position:${VJ.indexOf(k)/(VJ.length-1)*100}% 0"></div>`,pari=i=>i.length>1?`<div class="pari">${pk(i[0])}${pk(i[1])}</div>`:pk(i[0]);
/* Tason nousu ei pysäytä peliä: laivan alla näkyy hetken, mikä vahvistui */
function tasonnousu(){G.valinnat--;const o=seuraava();if(!o){G.hp=Math.min(G.max,G.hp+20);return}
 const ids=o.l==='uusi'?[o.k]:o.l==='taso'?o.m.ids:o.l==='leg'?[o.p.ids[0],o.q.ids[0]]:0;ota(o);
 G.ilmo={t:1.7,ids,k:o.k,s:o.l==='uusi'?VII[o.k].n+' tuli mukaan':o.l==='riimu'?RII[o.k].t:o.l==='leg'?legN(...ids):ids.map(k=>VII[k].n).join(' + ')+' vahvistui'};AANI.soi(o.l==='leg'?'legenda':'taso');
 if(o.l==='leg'){AANI.huuda('kertoja',0,1);G.tara=.5;sano(legN(...ids)+'!');hiuk(G.x,LY()-20,40,'#ffd35a',320)}else hiuk(G.x,LY()-14,10,'#ffd35a',170)}
function piirraIlmo(){const o=G.ilmo;c.save();c.globalAlpha=raja(o.t*3,0,1);c.font='800 19px "Alegreya Sans",sans-serif';const l=c.measureText(o.s).width,x=W/2-l/2-20,y=LA()+104;c.fillStyle='#120b07d9';c.strokeStyle='#d9a63a';c.lineWidth=2;c.beginPath();c.roundRect(x-4,y-17,l+52,34,17);c.fill();c.stroke();if(o.ids)paa(o.ids,x+13,y,15,0);else osa('riimut',9,Object.keys(RII).indexOf(o.k),x+13,y,32,32);c.textAlign='left';c.fillStyle='#ffe9bd';c.fillText(o.s,x+35,y+6);c.restore()}
/* ---------- Loppu ---------- */
/* Voitetun kartan jälkeen valitaan yksi pysyvä palkinto: kaksi viikinkiä tai rakennus. Ensimmäinen on valmiiksi valittu. */
function palkinnot(){const ota=(l,n)=>l.sort(()=>R()-.5).slice(0,n),v=ota(auki().filter(k=>hl(k)<HMAX),2).map(k=>({k})),t=ota(Object.keys(TAL).filter(t=>tal(t)<TMAX),3-v.length).map(t=>({t}));return[...v,...t]}
function palkitse(o){if(o.k){S.hah[o.k]=Math.min(HMAX,hl(o.k)+2)}else S.tal[o.t]=tal(o.t)+1;tallenna()}
/* Kerran retkellä uponneen laivan saa takaisin: puolet kestosta ja kenttä tyhjäksi. Upotuksesta saatu kulta otetaan pois, koska se lasketaan lopussa uudelleen. */
function jatkaTasta(){S.raha-=G.tulos.kul;S.pelit--;tallenna();G.railo=null;G.kita=null;G.jatko=1;G.loppu=0;G.tulos=null;G.hp=G.max*.6;G.aalto=null;G.nuo=[];G.vih=G.vih.filter(v=>v.pomo);for(const v of G.vih)v.y=Math.min(v.y,YL+RU*2.5);vetop=null;AANI.musiikki(retkiMusiikki(G.i,G.pomo?.iso));AANI.soi('torvi');sano('Takaisin pintaan!')}
function lopeta(v,upp=0){
 if(PT){paivanLoppu();return}
 if(G.tulos)return;
 G.loppu=1;const ek=v&&G.i>=S.voitot,p=G.hp/G.max,t=v?p>.7?3:p>.35?2:1:0;
 const kul=Math.round((G.kulta+G.kaadot*.12+(v?14+G.i*3+(G.K.pv?25+G.i*4:0):0))*(1+.1*tal('tori'))*(1+.1*G.i)*(1+alusEtu(4,.12,.04)));
 S.raha+=kul;S.pelit++;S.enn=Math.max(S.enn,G.kaadot);let uus=null;if(v){S.tah[G.i]=Math.max(S.tah[G.i]||0,t);if(ek){S.voitot=G.i+1;S.ret=Math.min(KARTTOJA-1,G.i+1);if(AVA.filter(a=>a<=S.voitot).length>S.omat.length-1){uus=VJ.find(k=>!S.omat.includes(k));if(uus)S.omat.push(uus)}}}if(v&&G.L.p==='jaarli'&&G.K.pv)S.viiri=true;if(v&&G.L.p==='meri'&&G.K.pv)S.meriviiri=true;if(v&&G.L.p==='routa'&&G.K.pv)S.jaaviiri=true;
 if(G.t>20)S.opit=1;const tehty=paivanRetki(v,t,kul);tallenna();G.tulos={v,t,kul,uus};
 if(window.nopea)return;AANI.musiikki('');AANI.soi(v?'voitto':'havio');setTimeout(()=>AANI.huuda('kertoja',v?2:3,1),900);
 const loppu=v&&G.i===KARTTOJA-1?'<p class="kes loppu">'+(harjoitusRannikko?'Harjoitus päättyi · Kartta 50':'Kampanja läpi · 50/50 · ★ '+S.tah.slice(0,KARTTOJA).reduce((a,b)=>a+(b||0),0)+'/150')+'</p>':'';
 const nou=VJ.filter(k=>G.nou[k]),pal=v?palkinnot():[];let val=[0],mon=1;const etu=(e,t)=>`<button data-e="${e}"><b>${t}</b><small>${KAUPPA.merkki()}</small></button>`,edut=!KAUPPA.etuja()?'':v?`<div class="edut">${etu('kulta','Kulta ×2')}${pal.length>1?etu('toinen','Toinen palkinto'):''}</div>`:upp&&!G.jatko?`<div class="edut">${etu('jatka','Jatka tästä')}</div>`:'';const tulos=()=>G?.loppu&&ikkuna(`<div class="paluu ${v?'':'haaksirikko'}"></div><h2>${v?(G.i===KARTTOJA-1?'Iku-Turso kukistui!':rannat[G.L.p]&&G.K.pv?G.L.n+' vapautettu!':G.sade?.osumat?'Pommi! Saalis turvassa':'Satamassa!'):'Laiva upposi'}</h2>${loppu}${ek&&G.K.pv&&!harjoitusRannikko?'<p class="kes">Juhlasalin uusi trofee · '+MUISTOT[AMMUKSET.indexOf(G.L.p)]+'</p>':''}${v?`<div class="tahdet">${[1,2,3].map(i=>me(8).replace('"me"',i<=t?'"me on"':'"me"')).join('')}</div>`:`<p class="kes">${G.p2?(G.K.pv?'Päävastus oli jo vastassa.':'Olit jo melkein perillä.'):`Pääsit ${Math.round(G.t/G.kes*100)} % matkasta.`} Vahvista kylää kullalla ja yritä uudelleen.</p>`}${nou.length?`<div class="nousut">${nou.map(k=>`<div>${pk(k)}<b>${hl(k)-G.nou[k]} → ${hl(k)}</b></div>`).join('')}</div>`:''}<p class="kes"><span class="kolikko"><img src="i_g.webp" alt="Kulta"><span class="saalis">+${kul}</span></span>${tehty?'<br><span class="palo">Päivän tehtävä valmis!</span>':''}</p>${uus?`<div class="kortti leg">${pk(uus)}<div><em>Uusi viikinki liittyi miehistöön</em><b>${VII[uus].n}</b><p>${VII[uus].t}</p></div></div>`:''}${pal.length?`<p class="kes palo">Valitse palkinto</p><div class="palkinto">${pal.map((o,i)=>`<button data-p="${i}" aria-pressed="${!i}">${o.k?pk(o.k):`<img src="k${Math.min(3,Math.floor(tal(o.t)/3))}_${TAL[o.t].k||o.t}.webp" alt="">`}<b>${o.k?VII[o.k].n:TAL[o.t].n}</b><small>Taso ${o.k?`${hl(o.k)} → ${Math.min(HMAX,hl(o.k)+2)}`:`${tal(o.t)} → ${tal(o.t)+1}`}</small></button>`).join('')}</div>`:''}${edut}<button class="go iso" data-a="uus">${v?G.i===KARTTOJA-1?(harjoitusRannikko?'Karttavalikko':'Maailmankartta'):DEMO&&G.i>=DEMO-1?'Jatka':'Seuraava kartta':'Yritä uudelleen'}</button><button data-a="koti">${harjoitusRannikko?'Harjoituskartat':'Kotirantaan'}</button>`,e=>{const nay=()=>document.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',val.includes(+b.dataset.p))),n=e.target.closest('[data-p]'),d=e.target.closest('[data-e]')?.dataset.e;if(n){const q=+n.dataset.p;if(!val.includes(q))val=[...val,q].slice(-mon);nay();AANI.soi('valinta');return}
  if(d){if(performance.now()-avattu<400)return;KAUPPA.etu().then(on=>{if(!on||!G?.loppu)return;if(d==='jatka'){sulje();jatkaTasta();return}const a=$('.edut');if(d==='kulta'){S.raha+=kul;tallenna();$('.taulu .saalis').textContent='+'+kul*2;AANI.soi('raha');a.innerHTML='<p>Kulta tuplattu!</p>'}else{mon=2;val=[val[0],pal.findIndex((_,i)=>i!==val[0])];nay();AANI.soi('valinta');a.innerHTML='<p>Valitse kaksi palkintoa.</p>'}});return}const a=e.target.closest('[data-a]')?.dataset.a;if(!a||performance.now()-avattu<400)return;if(pal.length)val.forEach(i=>palkitse(pal[i]));sulje();const i=G.i+(v?1:0);if(harjoitusRannikko&&(a==='koti'||i>=KARTTOJA)){G=null;$('#hud').hidden=true;hylkyValikko();return}if(i>=KARTTOJA){koti();if(a==='uus')merikartta(RET.length-1);return}KAUPPA.vali().then(()=>{if(DEMO&&i>=DEMO){koti();demoLoppu()}else a==='koti'?koti():lahde(i)})});if(v)satamaan(tulos);else setTimeout(tulos,900);if(v&&ek&&G.K.pv)KAUPPA.voitettu();
}
/* ---------- Ikkunat ja koti ---------- */
let avattu=0,ikK=null;
function ikkuna(h,f){tauolla=1;avattu=performance.now();ikK=f;$('#ikkuna').hidden=false;$('.taulu').innerHTML=h}
function sulje(){tauolla=0;ikK=null;$('#ikkuna').hidden=true}
$('#ikkuna').addEventListener('click',e=>{if(ikK){ikK(e)}});
// Odota kentän pelattavuudelle välttämättömiä kuvia ennen peliajan alkua.
async function varmistaKuvat(g){
 const {L,K,i}=g;
 const nimet=['paat','vartalot','hirviot','esineet','merkit','i_g','riimut',
  alus()>1?'laivasto':alus()===1?'korppilaiva':'laiva2',
  g.saa==='Kaamos'?'kaamos':'vesi'+(loppumeri(L.p)?(L.p==='sakset'?6:7):Math.min(8,RET.indexOf(L)))];
 if(rannat[L.p])nimet.push('rannikon-vaki');
 if(sotaretki(L.p)||loppumeri(L.p))nimet.push('laivasto');
 if(K.pv)nimet.push('ammukset',loppumeri(L.p)?'syvyys':sotaretki(L.p)?'laivasto':rannat[L.p]?L.p:'pomot');
 if(i%4===1||i===0)nimet.push('ammukset');
 const ruutu=document.createElement('div');
 ruutu.id='lataus';ruutu.innerHTML='<p role="status">Lastataan laivaa…</p><button hidden>Yritä uudelleen</button><button>Takaisin</button>';
 const [uudestaan,takaisin]=ruutu.querySelectorAll('button');
 g.lataus=ruutu;
 const viive=setTimeout(()=>{if(G===g&&g.lataus)document.body.append(ruutu)},180);
 takaisin.onclick=()=>{ruutu.remove();koti()};
 uudestaan.onclick=()=>{ruutu.remove();varmistaKuvat(g)};
 let rajaAika;
 try{
  await Promise.race([Promise.all([...new Set(nimet)].map(async n=>{
   const kuva=lataaK(n);
   try{await kuva.decode()}catch{
    if(G!==g||g.lataus!==ruutu)return;
    kuva.src=kuva.src.split('?')[0]+'?uusinta='+Date.now();
    await kuva.decode()
   }
  })),new Promise((_,hylkaa)=>{rajaAika=setTimeout(hylkaa,20000)})]);
  ruutu.remove();g.lataus=null
 }catch{
  if(G===g){
   ruutu.querySelector('p').textContent='Kaikkia kuvia ei saatu ladattua.';
   uudestaan.hidden=false;document.body.append(ruutu)
  }
 }finally{clearTimeout(viive);clearTimeout(rajaAika)}
}
function lahde(i,taistelu=null){PT=taistelu;AANI.soi('torvi');AANI.musiikki(retkiMusiikki(i));if(KAR(i).pv)AANI.valmistele(retkiMusiikki(i,true));$('#koti').hidden=true;$('#hud').hidden=false;aloita(i);koko();if(!window.nopea)varmistaKuvat(G)}
const retN=i=>{const K=KAR(i);if(rannat[K.L.p])return rannat[K.L.p][K.o][0];return K.L.n+(K.m>=RET.length?' '+'II III IV V VI VII VIII IX X'.split(' ')[Math.min(8,Math.floor(K.m/RET.length)-1)]:'')};
function valitseEka(){ikkuna(`<h2>Valitse ensimmäinen viikinkisi</h2><p class="kes">Muut liittyvät mukaan matkan varrella.</p>${ALKU.map(k=>`<button class="kortti" data-k="${k}">${pk(k)}<div><b>${VII[k].n}</b><p>${VII[k].t}</p></div></button>`).join('')}`,e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;S.omat=[k];S.aloittaja=k;tallenna();AANI.soi('valinta');AANI.huuda(k,1,1);sulje();koti()})}
function koti(){G?.lataus?.remove();if(harjoitusRannikko){G=null;$('#hud').hidden=true;hylkyValikko();return}
 G=null;PT=null;$('#hud').hidden=true;$('#neuvo').hidden=true;const e=$('#koti');e.hidden=false;AANI.musiikki('kyla');const i=S.ret=Math.min(S.ret,S.voitot,DEMO?DEMO-1:KARTTOJA-1);
 e.innerHTML=`<div class="otsa palkki"><span class="kukkaro vaaka">${me(2,'Kulta')}<b>${S.raha}</b></span><button class="merkki kirja" data-a="kirja" aria-label="Legendat">${me(6)}<b>${Object.keys(S.leg).length}/45</b></button><button class="merkki" data-a="aset" aria-label="Asetukset">${me(1)}</button></div>
 <h1>Kallo edellä${window.SILTA?'':' 2'}</h1>
 ${maisema()}
 <div class="laivavalikko"><button data-a="telakka"><i class="tunnus vasara"></i>Telakka</button><button data-a="kartasto"><i class="tunnus kompassi"></i>Kartta</button></div>
 <div class="reitti"><button class="nelio" data-a="ed" aria-label="Edellinen retki" ${i?'':'disabled'}>‹</button><div><b>${retN(i)}</b><span class="polku">${alueOsat(Math.floor(i/4)).map(o=>{const n=i-i%4+o;return`<i class="${n===i?'nyt ':''}${n<S.voitot?'ok':''}${KAR(n).pv?' pv':''}">${KAR(n).pv?loppumeri(KAR(n).L.p)?petoKuva(KAR(n).L.p):sotaretki(KAR(n).L.p)?alusKuva(KAR(n).L.p==='amiraali'?7:6):KAR(n).L.p==='routa'?'<img src="routa.webp" alt="Routahammas" style="width:30px;left:-2px">':KAR(n).L.p==='meri'?'<img src="meri.webp" alt="Merenvartija" style="width:30px;left:-2px">':KAR(n).L.p==='jaarli'?'<img src="jaarli.webp" alt="Hylkyjaarli" style="width:30px;left:-2px">':`<img src="pomot.webp" alt="" style="left:-${PMJ.indexOf(KAR(n).L.p)*30}px">`:o+1}</i>`}).join('')}</span><span class="dim">${rannat[KAR(i).L.p]?KAR(i).L.n+' · '+(i+1):DEMO?'Demo · ':''}${rannat[KAR(i).L.p]?'':i%4===3?'Päävastus':'Kartta '+(i%4+1)}</span> <span style="color:var(--sun)">${'★'.repeat(S.tah[i]||0)}<span style="opacity:.35">${'★'.repeat(3-(S.tah[i]||0))}</span></span></div><button class="nelio" data-a="seu" aria-label="Seuraava retki" ${i<KARTTOJA-1&&i<S.voitot&&!(DEMO&&i>=DEMO-1)?'':'disabled'}>›</button></div>
 <div class="lahto"><button class="go iso" data-a="lahde">Lähde retkelle</button><button data-a="vastus">Vastustajat</button></div>
 ${window.SILTA||DEMO?'':'<button onclick="location.hash=&quot;kartat&quot;;location.reload()">Kaikki kartat · Harjoittelu</button>'}
 <div class="paivarivi">${paivatAuki()?`<button data-a="paivat">Päivän tehtävät${paivatOdottaa()?' <b>●</b>':''}<small>${paivatRivi()}</small></button>`:''}<button data-a="kisa">Odinin koetus<small>${kisaRivi()}</small></button></div>
 <button class="miehet" data-a="vii"><span class="paat">${auki().slice(-6).map(k=>pk(k)).join('')}</span><span>Vahvista viikinkejä${auki().some(k=>hl(k)<HMAX&&S.raha>=HHIN(hl(k)))?' <b>●</b>':''}</span></button>
 `;
 if(!S.omat.length)valitseEka();
 else if(window.SILTA&&!S.uusi2)uuttaNyt();
}
/* Kerran niille, jotka pelasivat versiota 1.0 */
function uuttaNyt(){S.uusi2=1;tallenna();ikkuna(`<h2>Uusille vesille!</h2><p class="kes">Matkasi jatkuu siitä, mihin jäit. Uutta:</p><ul class="hyva"><li>${KARTTOJA} karttaa ja uudet päävastukset</li><li>Kotisatama, telakka ja trofeet</li><li>Päivän tehtävät ja palkinnot</li><li>Odinin koetus ja tulostaulu</li></ul><button class="go iso" data-a="x">Kotisatamaan</button>`,e=>{if(e.target.closest('[data-a]'))sulje()})}
$('#koti').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a,t=b.dataset.t;
 if(a==='telakka')return telakka();if(a==='kartasto')return merikartta();
 if(t){talo(t);return}
 AANI.soi('nappi');if(a==='vastus')vastusopas();else if(a==='kisa')kisaTaulu();else if(a==='paivat')paivanIkkuna();else if(a==='lahde')lahde(S.ret);else if(a==='ed'){S.ret--;koti()}else if(a==='seu'){S.ret++;koti()}else if(a==='kirja')kirja();else if(a==='vii')viikingit();else if(a==='aset')asetukset()});
function demoLoppu(){AANI.soi('legenda');ikkuna(`<h2>Demo läpäisty!</h2><p class="kes">Hienosti kallo edellä! Koko pelissä matka jatkuu:</p><ul class="hyva"><li>${RET.length} maailmaa ja päävastusta</li><li>${VJ.length} viikinkiä ja 45 legendaa</li></ul><button class="go iso" onclick="window.open('https://apps.apple.com/fi/app/kallo-edell%C3%A4/id6852859491')">Lataa App Storesta</button><button class="go" onclick="window.open('https://play.google.com/store/apps/details?id=fi.suorni.kalloedella')">Lataa Google Playsta</button><button data-a="x">Pelaa demoa lisää</button>`,e=>{if(e.target.closest('[data-a]'))sulje()})}
function viikingit(){
 const y=$('.lista')?.scrollTop||0;
 ikkuna(`<div class="otsa"><h2>Viikingit</h2><span class="kolikko"><img src="i_g.webp" alt="Kulta">${S.raha}</span></div><div class="lista">${[...auki(),...VJ.filter(k=>!S.omat.includes(k))].map((k,i)=>{const v=VII[k],on=S.omat.includes(k),l=hl(k),h=HHIN(l),ka=S.aloittaja===k;return on?`<div class="vk${ka?' ka':''}">${pk(k)}<div><b>${v.n} <em>taso ${l}</em></b><p>${v.t}</p><p class="vahva">+50 % · ${VAHVAT[k].map(vihN).join(", ")}</p><p class="voi">Voima +${Math.round((hvoi(l)-1)*100)} %${l<20?`<br>Taso ${l<10?10:20}: vahva alku`:''}</p></div><div class="nap">${l<HMAX?`<button data-n="${k}" ${S.raha<h?'disabled':''} aria-label="Nosta ${v.n} tasolle ${l+1}"><span class="kolikko"><img src="i_g.webp" alt="">${h}</span></button>`:'<b>Täysi</b>'}<button data-c="${k}" ${ka?'disabled':''}>${ka?'Kapteeni':'Kapteeniksi'}</button></div></div>`:`<div class="vk">${pk(k,'lukko')}<div><b>?</b><p>Liittyy mukaan, kun ${AVA[i-1]} karttaa on voitettu.</p></div></div>`}).join('')}</div><button data-a="x">Sulje</button>`,e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const n=b.dataset.n,c=b.dataset.c;
  if(n){const h=HHIN(hl(n));if(S.raha>=h){S.raha-=h;nosta(n);AANI.soi('valinta');AANI.huuda(n);viikingit()}}else if(c){S.aloittaja=c;tallenna();AANI.soi('ok');viikingit()}else{sulje();koti()}});$('.lista').scrollTop=y}
function kirja(){let h='';for(let i=0;i<VJ.length;i++)for(let j=i+1;j<VJ.length;j++){const a=VJ[i],b=VJ[j],on=S.leg[[a,b].sort().join('+')];h+=`<div>${on?pari([a,b]):`<div class="pari sinetti" aria-label="Lukittu"></div>`}${on?legN(a,b):VII[a].n+' + '+VII[b].n}</div>`}
 ikkuna(`<h2>Legendat</h2><p class="kes dim">Kun kahdella viikingillä on retkellä kolme palloa ●●●, he yhdistyvät legendaksi.</p><div class="kirja">${h}</div><button data-a="x">Sulje</button>`,e=>{if(e.target.closest('[data-a]'))sulje()})}
function asetukset(){const p=()=>ikkuna(`<h2>${G?'Tauko':'Asetukset'}</h2>${G?'<button class="go iso" data-a="x">Jatka</button>':''}<button data-a="m"><i class="tunnus lyyra"></i>Musiikki: ${AANI.as.m?'päällä':'pois'}</button><button data-a="t"><i class="tunnus torvi"></i>Tehosteet: ${AANI.as.t?'päällä':'pois'}</button><button data-a="h"><i class="tunnus kypara"></i>Huudot: ${AANI.as.h?'päällä':'pois'}</button>${G?'<button data-a="k">Lopeta retki</button>':`${KAUPPA.PAALLA?`<button data-a="osta">${KAUPPA.oma()?'Peli on omasi':'Peli omaksi, ei mainoksia'}</button>${window.SILTA?.valintoja()&&!KAUPPA.oma()?'<button data-a="mv">Mainosten yksityisyys</button>':''}`:''}`+'<button data-a="alusta">Aloita alusta</button><button data-a="x">Sulje</button>'}<p class="dim kes" style="font-size:14px">© Suorni Games</p>`,e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a==='x')sulje();else if(a==='osta')KAUPPA.ikk();else if(a==='mv')SILTA.mainosvalinnat();else if(a==='k'){sulje();lopeta(0)}else if(a==='alusta')ikkuna('<h2>Aloitetaanko alusta?</h2><p class="kes">Hahmot, kulta, kylä ja voitot poistuvat pysyvästi.</p><button data-a="ei" class="go">En aloita</button><button data-a="on">Poista ja aloita alusta</button>',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;sulje();if(a==='on'){S=UUSI();tallenna()}koti()});else if(a){AANI.aseta(a,AANI.as[a]?0:1);p()}});p()}
$('#tauko').addEventListener('click',()=>{if(G&&!G.loppu&&!tauolla)asetukset()});
/* Androidin takaisin-nappi. false: sovellus taustalle */
window.kalloTakaisin=()=>{if($('#intro').className||KAUPPA.auki()||G?.loppu)return true;if(G){tauolla?sulje():asetukset();return true}if(ikK&&S.omat.length){sulje();koti();return true}return false};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.loppu&&!tauolla&&!window.nopea)asetukset()});
let sanoT;function sano(t){if(window.nopea)return;G.san=t;clearTimeout(sanoT);sanoT=setTimeout(()=>{if(G)G.san=''},1900)}
/* ---------- Ohjaus: sormi missä tahansa, laiva liikkuu saman matkan ---------- */
const ka=$('#kangas'),c=ka.getContext('2d');let mk=1,px=0,vetop=null;
/* Meri on oma tasonsa kankaan alla. Näytönohjain siirtää sitä, joten sitä ei piirretä joka ruudussa uudelleen. */
const meri=document.createElement('div');meri.id='meri';ka.before(meri);
function meriTaso(ve,vw,o,vari){
 if(meri.vari!==vari)meri.style.background=meri.vari=vari;
 if(!ve.naturalWidth){for(const l of meri.children)l.hidden=true;return}
 const vh=vw*ve.naturalHeight/ve.naturalWidth,n=Math.floor(o/vh),kpl=Math.ceil(H/vh)+1;
 while(meri.children.length<kpl){const l=new Image();l.alt='';l.decoding='sync';meri.append(l)}
 [...meri.children].forEach((l,i)=>{
  if(i>=kpl){l.hidden=true;return}l.hidden=false;
  if(l.src!==ve.src)l.src=ve.src;
  const lev=vw*mk+'px',kor=(vh+1)*mk+'px';if(l.style.width!==lev||l.style.height!==kor){l.style.width=lev;l.style.height=kor}
  l.style.transform=`translate3d(${(W-vw)/2*mk}px,${((i-1)*vh+o%vh-.5)*mk}px,0) scaleY(${(i-1-n)%2?-1:1})`
 })
}
/* Jos puhelin ei pysy mukana, kankaan tarkkuutta lasketaan. Jos se ei auta (esimerkiksi virransäästö), tarkkuus palaa. */
let tarkkuus=2,mitta=null;
function mittaa(ms){
 if(ms>250||document.hidden){mitta&&(mitta.n=mitta.s=0);return}
 mitta??={n:0,s:0,ennen:0,valmis:0};if(mitta.valmis)return;
 mitta.s+=ms;if(++mitta.n<90)return;const ka1=mitta.s/mitta.n;mitta.n=mitta.s=0;
 if(mitta.ennen&&ka1>mitta.ennen*.88){tarkkuus=Math.min(2,tarkkuus+.4);mitta.valmis=1;koko();return}
 mitta.ennen=0;if(ka1>21&&tarkkuus>1.3){mitta.ennen=ka1;tarkkuus-=.4;koko()}
}
function koko(){const w=innerWidth,h=innerHeight,lw=Math.min(w,h*.66,520);H=raja(W*h/lw,600,900);const d=Math.min(tarkkuus,devicePixelRatio||1);mk=lw/W;ka.style.width=lw+'px';ka.style.height=H*mk+'px';ka.width=Math.round(lw*d);ka.height=Math.round(H*mk*d);px=ka.width/W;meri.style.width=ka.style.width;meri.style.height=ka.style.height}
addEventListener('resize',koko);
addEventListener('pointerdown',e=>{AANI.heraa();if(!G||G.lataus||tauolla||e.target.closest('button'))return;vetop={id:e.pointerId,x:e.clientX,t:G.tx,y:e.clientY,u:G.ty}});
addEventListener('pointermove',e=>{if(!G||vetop?.id!==e.pointerId)return;G.tx=raja(vetop.t+(e.clientX-vetop.x)/mk*(1.25+alusEtu(3,.13,.06)),lev()/2-14,W-lev()/2+14);if(G.tx!==vetop.t+(e.clientX-vetop.x)/mk*(1.25+alusEtu(3,.13,.06))){vetop.x=e.clientX;vetop.t=G.tx}const y=vetop.u+(e.clientY-vetop.y)/mk*(1.25+alusEtu(3,.13,.06));G.ty=raja(y,YR(),AR());if(G.ty!==y){vetop.y=e.clientY;vetop.u=G.ty}G.liik=1});
for(const n of['pointerup','pointercancel'])addEventListener(n,()=>vetop=null);
const nap={};addEventListener('keydown',e=>{nap[e.key]=1;if(e.key==='Escape')$('#tauko').click()});addEventListener('keyup',e=>nap[e.key]=0);
document.addEventListener('contextmenu',e=>e.preventDefault());
/* ---------- Piirto ---------- */
const KU={};function lataaK(n){if(!KU[n]){KU[n]=new Image();KU[n].src=n+'.webp'}return KU[n]}for(const n of['roihu','rannikon-vaki','paat','hirviot','vartalot','esineet','laiva2','riimut'])lataaK(n);const paat=KU.paat;
/* Kuva numero i kuvasarjasta, jossa on n kuvaa rinnakkain. Keskipiste x, y ja koko w, h. */
function osa(n,m,i,x,y,w,h){const k=lataaK(n);if(!k.naturalWidth)return;const q=k.naturalWidth/m;c.drawImage(k,q*i,0,q,k.naturalHeight,x-w/2,y-h/2,w,h)}
const HIR=['draugr','kova','susi','kilpi','jousi','peikko','jaa','tynnyri','arkku'];
function hirvio(k,x,y,q){
 const j=LAJITJ.indexOf(k);
 if(j>=0){
  const im=lataaK('rannikon-vaki'),w=im.naturalWidth/3;
  if(w)c.drawImage(im,j%3*w,Math.floor(j/3)*w,w,w,x-q/2,y-q/2,q,q);
  else osa('hirviot',9,0,x,y,q,q);
  return
 }
 if(loppumeri(k))return osa('syvyys',2,k==='turso'?1:0,x,y,q,q);
 if(k==='partio'||sotaretki(k))return runkoKuva(k==='amiraali'?7:6,x,y,q*1.23);
 if(rannat[k]){const im=lataaK(k);if(im.naturalWidth)return osa(k,1,0,x,y,q,q*im.naturalHeight/im.naturalWidth);return osa('hirviot',9,5,x,y,q,q)}const p=PMJ.indexOf(k);p>=0?osa('pomot',6,p,x,y,q,q):osa('hirviot',9,HIR.indexOf(k==='vartija'?'peikko':k),x,y,q,q)}
function pyo(x,y,r,f,s,l){c.beginPath();c.arc(x,y,r,0,6.283);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l||2;c.stroke()}}
function paa(ids,x,y,r,k){const n=paat.width?paat.width/10:0;c.save();c.translate(x,y);c.rotate(k);pyo(0,0,r+2.5,'#1d120b');
 if(n){c.drawImage(paat,VJ.indexOf(ids[0])*n,0,n,n,-r,-r,r*2,r*2);if(ids[1])c.drawImage(paat,VJ.indexOf(ids[1])*n+n/2,0,n/2,n,0,-r,r,r*2)}
 pyo(0,0,r+.5,0,VII[ids[0]].c,2.5);if(ids[1]){c.beginPath();c.arc(0,0,r+.5,-1.571,1.571);c.strokeStyle=VII[ids[1]].c;c.stroke()}c.restore()}
/* Lentävä viikinki: kallo edellä, vaatteet ja jalat viuhuvat perässä */
function lentaja(m){
 if(m.pal){c.save();c.translate(m.x,m.y);c.rotate(m.ku*2);osa('esineet',9,0,0,0,24,24);c.restore();return}
 const a=Math.atan2(m.vy,m.vx),co=VII[m.ids[0]].c,co2=VII[m.ids[1]||m.ids[0]].c,r=m.ids[1]?PR+4:PR,kv=m.voi>1;
 c.save();c.translate(m.x,m.y);c.rotate(a);
 if(kv){const g=c.createLinearGradient(-r*5,0,0,0);g.addColorStop(0,co2+'00');g.addColorStop(1,co+'bb');c.fillStyle=g;c.beginPath();c.moveTo(-r*5.200,0);c.lineTo(0,-r-3);c.lineTo(0,r+3);c.fill()}
 if(Math.cos(a)<0)c.scale(1,-1);c.rotate(Math.sin(G.vii*20+m.x*.05)*.05);const vi=VJ.indexOf(m.ids[0]);osa('vartalot',10,vi<5?vi*2:vi*2-9,-r*1.85,0,r*4.7,r*1.96);c.restore();
 const s=m.pu>0?1+m.pu*1.6:1;paa(m.ids,m.x,m.y,r*s,Math.sin(m.ku)*.35)}
/* Merkki numero n kuvasta merkit.webp: 0 tauko, 1 asetukset, 2 kukkaro, 3 laiva, 4 kallo, 5 riimu, 6 kirja, 7 kirveet, 8 tähti */
function me(n,nimi){return`<i class="me" style="--n:${n}"${nimi?` role="img" aria-label="${nimi}"`:''}></i>`}
function liekki(x,y,k,siemen=0){
 const im=lataaK('roihu'),w=im.naturalWidth/4;
 if(!w)return;
 savukiehkura(x,y-k*.7,k,(G.vii||0)+siemen);
 const t=(G.vii||0)*13+siemen,i=Math.floor(t)%16,d=k*2;
 c.save();
 for(let j=0;j<2;j++){
  const n=(i+j)%16;
  c.globalAlpha=j?t%1:1;
  c.drawImage(im,n%4*w,Math.floor(n/4)*w,w,w,x-d/2,y-d*.87,d,d)
 }
 c.restore()
}
function piirra(){
 const L=G.L,w=lev(),y=LY(),t=G.vii||0;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,ka.width,ka.height);c.setTransform(px,0,0,px,0,0);const ta=G.tara>0?G.tara*16:0;c.translate((R()-.5)*ta,(R()-.5)*ta);
 const ve=lataaK(G.saa==='Kaamos'?'kaamos':'vesi'+(loppumeri(L.p)?(L.p==='sakset'?6:7):Math.min(8,RET.indexOf(L))));
 meriTaso(ve,rannat[L.p]||G.saa==='Kaamos'?W:W*1.22,t*15,L.c[1]);
 c.strokeStyle='#ffffff12';c.lineWidth=2.5;c.lineCap='round';const va=t*15%92;for(let j=-1;j<H/92+1;j++)for(let i=0;i<3;i++){const x=70+(i*110+(((j-Math.floor(t*15/92))%4+4)%4)*37)%270,yy=j*92+va;c.beginPath();c.moveTo(x,yy);c.quadraticCurveTo(x+9,yy-5,x+18,yy);c.quadraticCurveTo(x+27,yy+5,x+36,yy);c.stroke()}
 if(laidatAuki()&&!G.sade)piirraLaidat(t);
 for(const a of G.vaa){c.globalAlpha=raja(a.t*(a.vaahto?1:5),0,1)*(a.vaahto?.5:.6);if(a.raj)tehoste(2,a.x,a.y,a.r*(1.9-a.t*3));else if(a.vaahto)myrskyKuva(0,a.x-a.r,a.y-a.r,a.r*2,a.r*2);else tehoste(1,a.x,a.y,a.r*1.7);c.globalAlpha=1}
 /* alempana olevat piirretään päällimmäisiksi */for(const v of[...G.vih].sort((a,b)=>a.y-b.y)){const b=Math.sin(v.vai*2+v.x)*1.8,r=v.r,yy=v.y+b;
  c.fillStyle='#0003';c.beginPath();c.ellipse(v.x,v.y+r*.86,r*1.1,r*.36,0,0,6.283);c.fill();
  if(v.k!=='jaa'&&v.k!=='partio'&&!v.pomo)osa('esineet',9,L.a,v.x,yy+r*.86,r*2.5,r*2.1);
  const q=r*(v.iso?2.6:v.k==='peikko'?2.3:2.35)*(v.val>0?1.09:1);if(v.iso&&v.y<YL+118){
   const u=raja((v.y+90)/(YL+208),0,1);
   c.save();c.translate(v.x,yy);c.rotate(.14*(1-u)*Math.sin(u*7));c.translate(-v.x,-yy)
  }
  if(v.raivo){c.save();c.shadowColor='#ff4309';c.shadowBlur=14+5*Math.sin(t*7)}
  hirvio(v.k,v.x,yy,q);
  if(v.raivo)c.restore();
  if(v.iso&&v.y<YL+118)c.restore();
  if(v.k==='partio'||sotaretki(v.k))tykkiVaroitus(v,yy);
  if(v.val>0){c.globalCompositeOperation='lighter';c.globalAlpha=.45;if(v.iso&&v.y<YL+118){
   const u=raja((v.y+90)/(YL+208),0,1);
   c.save();c.translate(v.x,yy);c.rotate(.14*(1-u)*Math.sin(u*7));c.translate(-v.x,-yy)
  }
  if(v.raivo){c.save();c.shadowColor='#ff4309';c.shadowBlur=14+5*Math.sin(t*7)}
  hirvio(v.k,v.x,yy,q);
  if(v.raivo)c.restore();
  if(v.iso&&v.y<YL+118)c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  if(v.jaa>0){c.globalAlpha=.6;hirvio('jaa',v.x,yy,r*2.5);c.globalAlpha=1}
  if(v.palo>0){
   const h=Math.min(r,36)*Math.min(1,v.palo*3);
   liekki(v.x,yy-r*.53,h*1.1,v.lahto%13);
   if(v.iso)for(const i of [-1,1])liekki(v.x+i*r*.68,yy-r*.32,h*.82,7+i*4)
  }
  if(v.hp<v.max&&!v.pomo){if(v.hp<v.max*.7&&['kilpi','kova','jaa','tynnyri'].includes(v.k))halkeama(v,yy,r);c.fillStyle='#1d120b';c.fillRect(v.x-r*.7,yy+r*.86,r*1.4,6);c.fillStyle='#e2573a';c.fillRect(v.x-r*.7+1,yy+r*.86+1,(r*1.4-2)*raja(v.hp/v.max,0,1),4)}}
 if(G.vih.some(v=>v.k!=='arkku'&&v.y>LY()+10&&v.y>H-190)){c.globalAlpha=.55+.3*Math.sin(t*9);c.strokeStyle='#ff5a3a';c.lineWidth=3;c.setLineDash([12,9]);c.beginPath();c.moveTo(0,H-50);c.lineTo(W,H-50);c.stroke();c.setLineDash([]);c.globalAlpha=1}
 for(const s of G.sal)piirraSalama(s);
 for(const o of G.nuo){c.save();c.translate(o.x,o.y);if(o.pomo&&piirraAmmus(o,t)){c.restore();continue}c.rotate(o.k===3?0:o.k?t*3:-Math.atan2(o.vx,o.vy));if(o.k===5)osa('esineet',9,1,0,0,25,25);else if(o.k===4)osa('hirviot',9,6,0,0,27,27);else if(o.k===3){pyo(0,0,10,'#ff912a','#7f3015',2);liekki(0,7,23)}else if(o.k===2)pyo(0,0,11,'#327e94','#b4f1ff',3);else if(o.k)osa('esineet',9,1,0,0,30,30);else osa('esineet',9,2,0,-12,46,46);c.restore()}
 for(const o of G.kiv){if(o.pommi||G.sade)saalis(o,t);else if(o.g)osa('i_g',1,0,o.x,o.y,4+20*Math.abs(Math.cos(o.t*5)),24);else{osa('esineet',9,3,o.x,o.y,21,21)}}
 for(const m of G.mie)if(m.til==='lento')lentaja(m);
 if(G.pimea>0){
  const g=c.createRadialGradient(G.x,y,70,G.x,y,400);g.addColorStop(0,'#10082100');g.addColorStop(1,'#100821aa');c.fillStyle=g;c.fillRect(0,0,W,H)
 }
 if(G.pomo?.iso&&!sotaretki(G.pomo.k)&&G.pomo.am<.7&&!G.voitto){const v=G.pomo;pyo(v.x,v.y,v.r+5,null,'#ffb14a',3)}
 if(G.saa!=='Kaamos')piirraSaa(t);piirraAalto(t);vesi(t);if((G.L.p==='routa'||sotaretki(G.L.p))&&!G.sade)piirraRouta(t);piirraKita();laiva(w,y,t);piirraLahjat();piirraNuolet();
 for(const m of G.mie)if(m.til==='uinti'){if(m.opas){const q=.6+.4*Math.sin(t*8),s=G.x<m.x?-1:1;pyo(m.x,m.y,22+q*3,0,'#ffd35a',3);if(Math.abs(G.x-m.x)>60){c.setLineDash([7,7]);c.lineDashOffset=-t*40;c.strokeStyle='#ffd35a';c.lineWidth=3;c.beginPath();const kx=G.x-m.x,ky=LY()+30-m.y,kq=Math.hypot(kx,ky)||1;c.moveTo(m.x+kx/kq*28,m.y+ky/kq*28);c.lineTo(m.x+kx*.85,m.y+ky*.85);c.stroke();c.setLineDash([])}c.font='800 18px "Alegreya Sans",sans-serif';c.textAlign='center';c.lineJoin='round';c.strokeStyle='#1d120b';c.lineWidth=5;const x=raja(m.x,60,W-60);c.strokeText('Uin takaisin!',x,m.y+42);c.fillStyle='#ffe9bd';c.fillText('Uin takaisin!',x,m.y+42)}paa(m.ids,m.x,m.y,15,Math.sin(t*9)*.3);c.strokeStyle='#ffffff88';c.lineWidth=2;c.beginPath();c.ellipse(m.x,m.y+9,19+Math.sin(t*9)*3,5,0,0,6.283);c.stroke()}
 for(const h of G.hiu){c.globalAlpha=raja(h.t*3,0,1);c.fillStyle=h.c;pyo(h.x,h.y,h.r*.46,h.c)}c.globalAlpha=1;
 c.textAlign='center';c.lineJoin='round';for(const h of G.num){c.globalAlpha=raja(h.t*3,0,1);c.font=`800 ${h.k?21:16}px "Alegreya Sans",sans-serif`;c.strokeStyle='#1d120b';c.lineWidth=4;c.strokeText(h.s,raja(h.x,40,W-40),h.y);c.fillStyle=h.c;c.fillText(h.s,raja(h.x,40,W-40),h.y)}c.globalAlpha=1;
 if(G.saa==='Kaamos'){kaamos(t);piirraSaa(t)}
 naytos(t);
 if(G.ilmo&&!G.mie.some(m=>m.til==='uinti'&&m.opas))piirraIlmo();
 if(G.pun>0){c.fillStyle=`rgba(196,40,28,${G.pun})`;c.fillRect(-20,-20,W+40,H+40)}
 if(G.san){c.font='600 44px "Grenze Gotisch",serif';c.strokeStyle='#1d120b';c.lineWidth=8;const q=Math.min(1,(W-30)/c.measureText(G.san).width);c.save();c.translate(W/2,H*.4);c.scale(q,q);c.strokeText(G.san,0,0);c.fillStyle='#ffd35a';c.fillText(G.san,0,0);c.restore()}
 const p=G.pomo;$('#hp i').style.transform=`scaleX(${raja(G.hp/G.max,0,1)})`;$('#hp span').textContent=`${Math.ceil(G.hp)} / ${G.max}`;
 $('#xp i').style.transform=`scaleX(${p?raja(p.hp/p.max,0,1):raja(G.xp/G.tar,0,1)})`;$('#hud').classList.toggle('pomo',!!p);$('#hud').classList.toggle('hata',G.hp<G.max*.25);$('#xp b').style.setProperty('--n',p?4:5);$('#xp span').textContent=p?(p.iso?PMO[p.k]:'Vartija'):`Taso ${G.lvl} · jäljellä ${Math.max(0,Math.round(100-G.t/G.kes*100))} %`;$('#kulta').textContent=G.kulta;if(PT&&!G.sade){$('#kulta').textContent=PT.tulos?PT.tulos.pisteet:paivanPisteet();if(!p)$('#xp span').textContent=`Pomoon ${Math.max(0,Math.ceil(G.kes-G.t))} s`}if(G.ranta)$('#xp span').textContent=G.i<3?'Satamaan '+Math.max(0,Math.ceil(G.kes+8-G.t))+' s':'Viimeinen aalto';
 if(G.sade){
  const b=G.sade;
  $('#xp span').textContent=reitit[b.rata]+' '+Math.max(0,Math.ceil(b.aika))+' s';
  $('#xp i').style.transform='scaleX('+Math.max(0,b.aika/15)+')';
  $('#hp span').textContent='Saalis +'+(G.kulta-b.alku);
  $('#hp i').style.transform='scaleX(1)';
 }
 const o=G.loppu?'':G.sade?(G.sade.harjoitus&&!G.liik?'Liu’uta laivaa. Ensimmäinen pommi päättää kierroksen!':''):saaOhje()?saaOhje():G.uiO>0?'Ohi meni! Viikinki ui itse takaisin laivaan.':G.op===0||G.op===1&&!G.liik?'Liu’uta sormea: laiva liikkuu joka suuntaan':G.op===1?'Nappaa putoava viikinki kilville!':G.op===2?'Hyvä! Napattu viikinki iskee kovempaa.':'';const n=$('#neuvo');n.hidden=!o||tauolla;if(n.textContent!==o)n.textContent=o;
}
function laiva(w,y,t){
 const x=G.x,ke=G.kei>0?4:0;c.save();c.translate(x,y+ke+Math.sin(t*2)*1.5);
 c.save();c.globalAlpha=.35;tehoste(0,0,30,w*1.23,29);c.restore();
 const k=G.mie.filter(m=>m.til==='laiva');k.forEach((m,i)=>paa(m.ids,(i-(k.length-1)/2)*25,-12,14,0));
 const lw=w+44,lh=lw*360/640;const korppi=alus()===1&&lataaK('korppilaiva').naturalWidth;
 if(alus()>1)runkoKuva(alus(),0,1,lw);else osa(korppi?'korppilaiva':'laiva2',1,0,0,3,lw,lh);
 if(korppi)for(const puoli of [-1,1]){
  const x=puoli*lw*.46,y=3-lh*.13;
  const g=c.createRadialGradient(x,y,0,x,y,13+Math.sin(4*t+puoli));
  g.addColorStop(0,'#ffec92bd');g.addColorStop(1,'#ff990000');
  pyo(x,y,15,g)
 }
 runkoKoriste(alusTaso(alus()),lw);
 c.restore()}
let viime=0;function ruutu(t){const dt=viime?Math.min(.05,(t-viime)/1000):0;if(viime&&G&&!G.lataus&&!tauolla&&!G.loppu)mittaa(t-viime);viime=t;if(G&&!G.lataus&&!window.nopea){if(!tauolla){const s=(nap.ArrowRight?1:0)-(nap.ArrowLeft?1:0);if(s){G.tx=raja(G.tx+s*dt*430,0,W);G.liik=1}const u=(nap.ArrowDown?1:0)-(nap.ArrowUp?1:0);if(u){G.ty=raja(G.ty+u*dt*430,YR(),AR());G.liik=1}
   /* opastuksessa peli odottaa, kunnes laivaa on liikutettu */if(!(G.op===1&&!G.liik&&G.t>.6)){askel(dt/2);if(G&&!tauolla)askel(dt/2)}}if(G)piirra()}requestAnimationFrame(ruutu)}
/* ---------- Alku ---------- */
function alku(){
 koko();
 if(location.hash==='#aanet'&&!window.SILTA&&!window.KALLO_NETTI){
  const e=$('#intro');e.className='on alku';
  e.innerHTML='<section id="hylky" class="myrsky kuuntelu"><h2>Musiikki ja tehosteet</h2>'+
   Object.entries({railo:'Jään murtuminen',tyrsky:'Myrskyaalto',tykki:'Laivatykki',telakka:'Telakka',jaaretki:'Jääretki',merisota:'Meritaistelu',salama:'Selman salama'}).map(([k,n])=>
    '<label>'+n+'<audio style="display:block;width:100%" preload="auto" controls src="'+k+'.mp3"></audio></label>').join('')+
   '<a href="'+location.pathname+location.search+'">Takaisin peliin</a></section>';
  for(const a of e.querySelectorAll('audio'))a.onplay=()=>{for(const b of e.querySelectorAll('audio'))if(a!==b)b.pause()};
  return
 }
 if(harjoitusRannikko){hylkyValikko();return}lataa();
 if(location.hash==='#kultasade'){
  const alku=$('#intro');alku.className='on alku';alku.innerHTML='<button class="go iso">Kokeile kultasadetta</button>';
  alku.onclick=()=>{AANI.heraa();alku.className='';alku.innerHTML='';alku.onclick=null;harjoittele()};return;
 }
 if(['#kilpailu','#koetus'].includes(location.hash)){$('#intro').className='';koti();kisaTaulu();return}
 if(location.hash==='#satama'||location.hash==='#trofeet'){
  $('#intro').className='';koti();
  if(location.hash==='#trofeet'&&S.omat.length)kokoelma();
  document.addEventListener('pointerdown',()=>{AANI.heraa();if(!G)AANI.musiikki('kyla')},{once:true});
  return
 }
 koti();const e=$('#intro');for(const k of['kilpi','kirves','korppi','lankku'])new Image().src=`sg_${k}.webp`;
 e.className='on alku';e.innerHTML='<p class="kosk">Napauta aloittaaksesi</p>';
 e.addEventListener('click',()=>{AANI.heraa();AANI.musiikki('');e.className='on';e.innerHTML=SGL();setTimeout(()=>AANI.fanfaari(),380);let ohi=0;const pois=()=>{if(ohi)return;ohi=1;e.classList.add('pois');AANI.musiikki('kyla');setTimeout(()=>{e.className='';e.innerHTML='';KAUPPA.valmis()},1450)};setTimeout(pois,6700);
  setTimeout(()=>e.addEventListener('click',()=>{AANI.hiljaa();pois()},{once:true}),600)},{once:true});
}
alku();requestAnimationFrame(ruutu);
