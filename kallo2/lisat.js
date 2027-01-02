// Kultasateen päivä vaihtuu keskiyöllä Suomen aikaa.
const paiva=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Helsinki'}).format(new Date());
function tulokset(b){
 const pisteet=G.kulta-b.alku;
 let palkinto=0;
 if(b.kisa){
  if(S.paiva!==b.paiva){S.paiva=b.paiva;S.parasKulta=0;S.palkittu=false}
  S.parasKulta=Math.max(pisteet,S.parasKulta);
  if(!S.palkittu&&pisteet>=15){S.palkittu=true;palkinto=30;S.raha+=palkinto}
  tallenna();
 }
 ikkuna('<h2>'+(b.kisa?'Odinin koetus':'Kultasade')+'</h2><p class="kes">Keräsit '+pisteet+' kultaa'+(b.osumat?' · Pommi päätti kierroksen!':' · Aika loppui')+'</p>'+
 (b.kisa?'<p class="kes">Päivän paras '+S.parasKulta+'<br>'+(palkinto?'Palkinto +30 kultaa':S.palkittu?'Päiväpalkinto saatu':'Kerää 15 kultaa ja saat 30 lisää')+'</p>':'')+
 '<button class="go" data-u>Uudestaan</button><button data-k>Kotirantaan</button>',e=>{
  if(!e.target.closest('button'))return;
  sulje();if(e.target.closest('[data-u]'))harjoittele(b.kisa);else koti();
 });
}
function pommi(o,t){
 const x=o.x,y=o.y;
 c.save();c.translate(x,y);c.rotate(.3*Math.sin(t*6));
 c.strokeStyle='#e7b664';c.lineWidth=3;c.beginPath();c.moveTo(0,-12);c.quadraticCurveTo(0,-24,8,-20);c.stroke();
 liekki(8,-21,6+Math.sin(t*26));
 const g=c.createRadialGradient(-6,-7,1,1,2,17);
 g.addColorStop(0,'#677486');g.addColorStop(.4,'#303642');g.addColorStop(1,'#0e0b15');
 pyo(0,0,15,g,'#ff5535',2.5);
 c.fillStyle='#ffead8';c.font='900 22px sans-serif';c.textAlign='center';c.fillText('!',0,8);c.restore();
}
function roiske(x,y){
 hiuk(x,y,11,'#b3e4eb',122);
 G.aallot.push({x,y,t:.5});
}
function vesi(t){
 for(const a of G.aallot){
  c.save();c.globalAlpha=a.t*1.6;c.strokeStyle='#d5faff';c.lineWidth=2;
  c.beginPath();c.ellipse(a.x,a.y,6+(.5-a.t)*94,3+(.5-a.t)*25,0,0,Math.PI*2);c.stroke();c.restore();
 }
 c.save();c.lineWidth=1.6;
 for(let i=0;i<12;i++){
  const u=(t*.85+i*.31)%1,x=G.x+(i%2?1:-1)*(lev()*.44+u*24),y=G.y+28+u*18+i%3*3;
  c.strokeStyle='rgba(211,247,246,'+(.6*(1-u))+')';
  c.beginPath();c.moveTo(x-7,y);c.quadraticCurveTo(x,y+3,x+7,y-1);c.stroke();
 }
 c.restore();
}
function halkeama(v,y,r){
 c.save();c.translate(v.x,y);c.scale(r,r);
 for(let i=0;i<(v.hp<v.max*.35?3:1);i++){
  c.rotate(2.1);
  c.beginPath();c.moveTo(.12,-.86);c.lineTo(-.12,-.48);c.lineTo(.09,-.45);c.lineTo(-.21,.04);
  c.strokeStyle='#ffe2ab';c.lineWidth=.11;c.stroke();c.strokeStyle='#221617';c.lineWidth=.075;c.stroke();
 }
 c.restore();
}
const lahjat=[
 ['Korjaus','+',0],['Kilpirivi','↔',10],['Magneetti','∩',9],['Kultakuume','×2',9],
 ['Surtrin kipinä','♨',6],['Jäämeri','❄',0],['Salama','ϟ',0],['Berserkki','⚔',8],
 ['Bifröst','∞',7],['Freijan sulka','✦',18],['Ukkosmyrsky','✕',7]
];
function anna(i){
 const [nimi,,aika]=lahjat[i];G.edut[i]=aika;AANI.soi('aarre');sano(nimi+'!');
 if(i===0)G.hp=Math.min(G.max,G.hp+.15*G.max);
 if(i===5)for(const v of G.vih)v.jaa=v.pomo?.8:4;
 if(i===6)for(const v of G.vih.filter(v=>v.hp>0).slice(0,5))salama(v);
}
function salama(v){
 G.sal.push({x:G.x,y:G.y,a:[G.x,G.y],b:[v.x,v.y],t:.2});osu(v,hpK()*1.7,'#ffd966');
}
function lahjatAskel(dt){
 for(const i in G.edut)G.edut[i]=Math.max(0,G.edut[i]-dt);
 if(G.edut[10]&&(G.kirves-=dt)<=0){
  G.kirves=.65;const v=lahin(G.x,G.y);if(v)salama(v);
 }
 for(const o of G.lahjat){
  o.y+=dt*157;
  if(Math.abs(o.y-G.y)<25&&Math.abs(G.x-o.x)<lev()/2+12){o.y=H+60;anna(o.i);opeta(o.i);break}
 }
 G.lahjat=G.lahjat.filter(o=>o.y<H+24);
}
function piirraLahjat(){
 c.save();c.textAlign='center';c.font='bold 20px sans-serif';
 for(const o of G.lahjat){
  etukuva(o.i,o.x,o.y,46);
 }
 let x=25;c.font='bold 14px sans-serif';
 for(const i in G.edut)if(G.edut[i]>0){
  c.fillStyle='#122327ee';c.fillRect(x-23,YL,46,22);c.fillStyle='#ffe29a';etukuva(i,x-10,YL+11,24);c.fillText(Math.ceil(G.edut[i]),x+11,YL+16);x+=48;
 }
 c.restore();
}
function hyokkaa(v){
 const vaihe=v.hp/v.max<.3?3:v.hp/v.max<.65?2:1;
 v.am=3.1-vaihe*.38;v.vuoro=(v.vuoro||0)+1;
 const ammu=(vx,vy,k=1,x=v.x,y=v.y+40)=>G.nuo.push({x,y,vx,vy,k,d:8+vaihe});
 const tahti=(G.x-v.x)*.42;
 switch(v.k){
 case 'jaarli':jaarlinIsku(v,vaihe,ammu);break;
 case 'jatti':for(let i=-1;i<=1;i++)ammu(i*62,145+vaihe*8);break;
 case 'fenrir':uusiV('susi',raja(G.x,32,W-32),v.y+30,{va:2.5});if(vaihe>1)ammu(tahti,190,0);break;
 case 'kaarme':for(let i=-1;i<=1;i+=2)ammu(tahti+i*40,160,2);break;
 case 'peikkoemo':for(let i of [-1,1])uusiV('draugr',raja(v.x+i*55,30,W-30),v.y+20,{lapsi:true});
 if(G.vih.filter(u=>u.lapsi&&u.hp>0).length>3)v.hp=Math.min(v.max,v.hp+.02*v.max);break;
 case 'tulijatti':for(let i=0;i<2+vaihe;i++)ammu(0,185,3,28+((i*79+v.vuoro*43)%344),YL);break;
 case 'hel':uusiV('jousi',W-v.x,YL+20);G.pimea=1.6;ammu(tahti,155,0);break;
 }
 if(vaihe===3&&v.vuoro%2===0)ammu(tahti,215,0);
}

// Vaihtelu alkaa vasta toisen maailman toisella kartalla.
function olosuhde(i){
 if(KAR(i).L.p==='jaarli'||i<4||i%4!==1)return '';
 return ['Sivutuuli','Peilimeri','Pyörre','Rautakallo','Kaamos'][(Math.floor(i/4)-1)%5];
}
function virtaus(m,dt){
 let kulma=0;
 if(G.saa==='Sivutuuli')kulma=.34*Math.sin(G.vii*.85)*Math.sign(m.vy);
 if(G.saa==='Pyörre'){
  const dx=W/2-m.x,dy=H*.44-m.y;
  if(Math.hypot(dx,dy)<104)kulma=raja((m.vx*dy-m.vy*dx)/22000,-1,1);
 }
 if(kulma){
  const a=kulma*dt,vx=m.vx*Math.cos(a)-m.vy*Math.sin(a),vy=m.vx*Math.sin(a)+m.vy*Math.cos(a);
  if(Math.abs(vy)>95){m.vx=vx;m.vy=vy}
 }
}
function piirraSaa(t){
 if(!G.saa)return;
 c.save();c.textAlign='center';c.font='bold 15px sans-serif';c.fillStyle='#ffefd5';
 c.fillText(G.saa+(G.saa==='Sivutuuli'?(Math.sin(t*.85)>0?' ←':' →'):''),W/2,H-19);
 if(G.saa==='Pyörre'){
  c.translate(W/2,H*.44);c.rotate(t*2);c.strokeStyle='#a1e2ed88';c.lineWidth=2;
  for(let i=0;i<5;i++){c.beginPath();c.arc(0,0,20+i*20,i,i+4);c.stroke()}
 }
 c.restore()
}

const edutKuva=new Image();edutKuva.src='edut.png';
const selite=[
 'Korjaa laivaa heti 15 % sen enimmäiskestävyydestä.',
 'Laiva levenee 35 % kymmeneksi sekunniksi. Viikinkejä on helpompi napata.',
 'Kultakolikot hakeutuvat laivaan 9 sekunnin ajan.',
 'Jokainen napattu kolikko on kahden arvoinen 9 sekuntia.',
 'Viikingit sytyttävät vihollisia ja lentävät tavallisten vihollisten läpi 6 sekuntia.',
 'Pysäyttää tavalliset viholliset 4 sekunniksi ja päävastuksen hetkeksi.',
 'Salama iskee heti enintään viiteen viholliseen.',
 'Viikinkien iskut tekevät kaksinkertaisen vahingon 8 sekuntia.',
 'Viikingit lentävät kentän laidalta vastakkaiselle laidalle 7 sekunnin ajan.',
 'Pelastaa yhden putoavan viikingin seuraavien 18 sekunnin aikana.',
 'Salamat iskevät lähimpään viholliseen 7 sekunnin ajan.'
];
function etukuva(i,x,y,d){
 const u=edutKuva.naturalWidth/4;
 if(u)c.drawImage(edutKuva,i%4*u,Math.floor(i/4)*u,u,u,x-d/2,y-d/2,d,d);
 else pyo(x,y,d*.4,'#22736a','#fed27a',2);
}
function opeta(i){
 if(window.nopea||S.opitut?.includes(i))return;
 vetop=null;
 ikkuna('<div class="etu" style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></div><h2>'+lahjat[i][0]+'</h2><p class="kes">'+selite[i]+'</p><button class="go" data-jatka>Jatka peliä</button>',e=>{
  if(!e.target.closest('[data-jatka]'))return;
  (S.opitut??=[]).push(i);tallenna();sulje();
 });
}
function maisema(){
 const paikat=['koulu','talo','kasarmi','tori','paja','muuri'];
 const aste=Math.min(3,Math.floor(paikat.reduce((a,k)=>a+tal(k),0)/12));
 return '<div class="kyla vaihe'+aste+'"><div class="maisemataso">'+kylatyot(aste)+(S.viiri?'<div class="viiri" aria-label="Hylkyrannikon viiri">⚓</div>':'')+'</div><em>'+['Kotikylä','Kalastajakylä','Kauppasatama','Jaarlin satama'][aste]+'</em>'+paikat.map((k,j)=>{
  const l=tal(k),n=TAL[k],saa=l<TMAX&&S.raha>=THIN(k,l);
  return '<button data-t="'+k+'" style="left:'+([17,50,83,18,50,82][j])+'%;top:'+([20,17,21,47,45,48][j])+'%" class="'+(saa?'saa':'')+'">'+taloKuva(k,l)+'<span>'+n.n+' <b>'+l+(saa?' ↑':'')+'</b></span></button>';
 }).join('')+'<img class="vene" src="laiva2.webp" alt="Oma laiva laiturissa"></div>';
}
function talo(k){
 const l=tal(k),n=TAL[k],h=THIN(k,l),m=l>=TMAX;
 ikkuna('<h2>'+n.n+' · '+l+'</h2><p class="kes">'+n.t(l)+(m?' · Valmis':' → '+n.t(l+1))+'</p>'+(m?'':'<button data-osta class="go" '+(S.raha<h?'disabled':'')+'>'+(S.raha<h?'Puuttuu '+(h-S.raha):'Paranna · '+h)+' kultaa</button>')+'<button data-sulje>Takaisin kylään</button>',e=>{
  if(e.target.closest('[data-osta]')&&!m&&S.raha>=h){S.raha-=h;S.tal[k]=l+1;tallenna();AANI.soi('valinta');sulje();koti()}
  else if(e.target.closest('[data-sulje]'))sulje();
 });
}
function satamaan(nayta){
 const s=document.createElement('div');s.id='satama';s.innerHTML=maisema()+'<button>Saavu satamaan ›</button>';document.body.append(s);
 s.firstChild.inert=true;$('#hud').hidden=true;$('#neuvo').hidden=true;
 const valmis=()=>{clearTimeout(ajastin);s.remove();AANI.soi('ranta');nayta()};
 const ajastin=setTimeout(valmis,matchMedia('(prefers-reduced-motion: reduce)').matches?1:1550);
 s.onclick=valmis;
}
const reitit=['Aallokko','Saaripari','Siksak'];
let harjoitusN=0;
function kolikkorata(b){
 const n=b.n,t=b.kisa?Number(b.paiva.slice(-2)):0;
 if(b.rata===1)return (Math.floor((n+t)/6)%2?290:110)+32*Math.sin(n);
 if(b.rata===2)return 46+308*Math.abs((n+t)%16-8)/8;
 return 200+158*Math.sin(n*.39+t);
}
function jouset(dt){
 if(G.voitto)return;
 G.jousi-=dt;
 if(G.jousi<=0&&G.vih.some(v=>v.hp>0&&v.y<G.y&&Math.abs(v.x-G.x)<v.r+4)){
  G.omanuolet.push({x:G.x,y:G.y-16});G.jousi=1.65;AANI.soi('jousi');
 }
 for(const a of G.omanuolet){
  a.y-=dt*470;
  const v=G.vih.find(v=>v.hp>0&&Math.hypot(v.x-a.x,v.y-a.y)<v.r+4);
  if(v){osu(v,hpK()*.38,'#a2e8fb');hiuk(a.x,a.y,4,'#c7e9ef',75);a.y=-50}
 }
 G.omanuolet=G.omanuolet.filter(a=>a.y>YL);
}
function piirraNuolet(){
 c.save();c.lineWidth=3;c.strokeStyle='#c1f7ff';
 for(const {x,y} of G.omanuolet){
  c.beginPath();c.moveTo(x,y+21);c.lineTo(x,y);c.lineTo(x-5,y+7);c.moveTo(x,y);c.lineTo(x+5,y+7);c.stroke()
 }
 for(const v of G.vih)if(v.ampuja&&v.am<.85&&v.y>20&&v.y<H*.62&&!G.voitto){
  pyo(v.x,v.y,v.r+3,null,'#ff9349',3);c.fillStyle='#ffcb6b';c.font='bold 22px sans-serif';c.textAlign='center';c.fillText('!',v.x,v.y-v.r-6);
 }
 c.restore()
}
function kylatyot(v){
 if(!v)return '';
 const laituri=(x,y,n)=>'<g transform="translate('+x+' '+y+')" stroke="#452613" stroke-width="1">'+Array.from({length:n},(_,i)=>'<rect y="'+i*3+'" width="25" height="3" fill="'+(i%2?'#96613b':'#b98755')+'"/>').join('')+'<circle cx="2" cy="2" r="2" fill="#dbba7f"/><circle cx="23" cy="2" r="2" fill="#dbba7f"/></g>';
 const lyhty=(x,y)=>'<g transform="translate('+x+' '+y+')"><path d="M0 0v-19" stroke="#482719" stroke-width="3"/><circle cy="-20" r="13" fill="#ffb53544"/><path d="M-4 -24h8v9h-8z" fill="#ffdf72" stroke="#522d10"/></g>';
 return '<svg preserveAspectRatio="none" viewBox="0 0 400 400">'+
 '<path d="M45 98 Q112 67 200 116 T355 94 M200 116L200 249 M68 202Q210 167 330 202" fill="none" stroke="#d3af79" opacity=".58" stroke-width="9" stroke-linecap="round"/>'+
 laituri(46,233,17)+(v>=2?laituri(323,235,20)+lyhty(166,293)+lyhty(235,293)+lyhty(110,131)+lyhty(294,131):'')+
 (v>=3?laituri(20,274,6)+laituri(349,279,6)+[42,351].map(x=>'<g transform="translate('+x+' 243)"><path d="M0 0v-58" stroke="#432919" stroke-width="4"/><path d="M0-57l30 9-30 12Z" fill="#ac301b" stroke="#f7c071" stroke-width="2"/></g>').join(''):'')+'</svg>';
}
function taloKuva(k,l){
 const x=['muuri','tori','paja','kasarmi'].indexOf(k),y=Math.min(3,Math.floor(l/3));
 if(x<0)return '<img src="k'+y+'_'+k+'.webp" alt="">';
 const alku=[0,295,575,870][y],h=[290,277,290,380][y];
 return '<svg class="talo" style="aspect-ratio:313.5/'+h+'" viewBox="'+(x*313.5)+' '+alku+' 313.5 '+h+'" aria-hidden="true"><image href="rakennukset.png" width="1254" height="1254"/></svg>'
}

function hylkyrivi(y){
 const r=G.riv-1,kuvio=HYLKY[G.K.o][2][r%6];
 for(let i=0;i<7;i++){
  const k=HY_LAJI[kuvio[i]];
  if(!k)continue;
  const x=(i+.5)*RU;
  const v=uusiV(k,x,y);
  if(G.K.o===2&&k==='kilpi'){v.keskus=x;v.suunta=r%2?1:-1}
 }
}
function suojaaJaarli(v){
 if(G.vih.some(u=>u.suoja&&u.hp>0))return;
 for(let i=-1;i<=1;i++){
  const h=hpK()*.96;
  uusiV('kilpi',v.x+i*54,v.y+90,{suoja:true,siirto:i*54,hp:h,max:h,xv:0,d:0});
 }
 sano('Murskaa kilvet!');
}
function jaarlinIsku(v,vaihe,ammu){
 if(v.vuoro%3===1)suojaaJaarli(v);
 const suunta=v.vuoro%2?1:-1;
 for(let i=0;i<=vaihe;i++)ammu(suunta*(i*56-32*vaihe),150+vaihe*12,1);
 if(vaihe>=2)ammu(raja((G.x-v.x)*.6,-95,95),195,0);
}
function hylkyValikko(){
 const e=$('#intro');e.className='on alku';
 e.innerHTML='<section id="hylky"><h2>Hylkyrannikko</h2><p>Harjoittelu · Oma tallennuksesi säilyy.</p>'+
 HYLKY.map(([nimi,ohje],o)=>'<button data-kartta="'+o+'">'+(25+o)+' · '+nimi+'<small>'+ohje+'</small></button>').join('')+
 '<a href="'+location.pathname+'">Takaisin omaan kylään</a></section>';
 e.onclick=ev=>{
  const nappi=ev.target.closest('[data-kartta]');if(!nappi)return;
  AANI.heraa();e.className='';e.innerHTML='';e.onclick=null;
  S={...UUSI(),opit:1,omat:[...VJ],aloittaja:'pekka',ret:24,voitot:27,
    hah:Object.fromEntries(VJ.map(k=>[k,28])),tal:Object.fromEntries(Object.keys(TAL).map(k=>[k,9]))};
  lahde(24+Number(nappi.dataset.kartta));
 };
}
