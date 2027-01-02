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
const lahjat=['Korjaus','Kilpirivi','Magneetti','Kultakuume','Surtrin kipinä','Jäämeri','Salama','Berserkki','Bifröst','Freijan sulka','Ukkosmyrsky'];
function anna(i){
 G.edut[i]=true;G.kirves=0;AANI.soi('aarre');sano(lahjat[i]+'!');
}
function salama(v){
 AANI.soi('salama');
 G.sal.push({x:G.x,y:G.y,a:[G.x,G.y],b:[v.x,v.y],t:.2});osu(v,hpK()*1.7,'#ffd966');
}
function lahjatAskel(dt){
 if(G.edut[0])G.hp=Math.min(G.max,G.hp+G.max*.005*dt);
 if(G.sulka)G.sulka=Math.max(0,G.sulka-dt);
 if((G.edut[6]||G.edut[10])&&(G.kirves-=dt)<=0){
  G.kirves=G.edut[6]?8:3;
  if(G.edut[6])for(const v of G.vih.filter(v=>v.hp>0&&v.y>YL).slice(0,3))salama(v);
  else{const v=lahin(G.x,G.y);if(v)salama(v)}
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
 for(const i in G.edut){
  etukuva(i,24,YL+22,38);
  if(+i===9&&G.sulka){pyo(24,YL+22,15,'#151616ce');c.fillStyle='#fff';c.fillText(Math.ceil(G.sulka),24,YL+29)}
 }
 c.restore();
}
function hyokkaa(v){
 const vaihe=v.hp/v.max<.3?3:v.hp/v.max<.65?2:1;
 v.am=3.1-vaihe*.38;v.vuoro=(v.vuoro||0)+1;
 const ammu=(vx,vy,k=1,x=v.x,y=v.y+40)=>G.nuo.push({x,y,vx,vy,k,d:8+vaihe});
 const tahti=(G.x-v.x)*.42;
 switch(v.k){
 case 'sakset':
  for(const d of [-1,1]){
   const x=d<0?34:W-34;
   ammu((G.x-x)*.39,175,1,x,v.y+36);
   if(vaihe>=2)ammu(d*32,195,1,x,v.y+36)
  }
  if(vaihe===3&&v.vuoro%2)uusiV('rapu',v.x,v.y+50);
  break;
 case 'turso':
  if(v.vuoro%3===1){nostaAalto(vaihe);v.am=3.65}
  else if(v.vuoro%3===2)for(let i=-1;i<=1;i++)ammu(tahti+i*58,166+vaihe*12,2);
  else for(let j=0;j<=vaihe;j++)ammu(0,177,3,44+(v.vuoro*37+j*97)%310,YL);
  break;
 case 'amiraali':
 case 'kaappari':
  if(v.k==='amiraali'&&v.vuoro%3===0)avaaRailo(1.65);
  else tykita(v,v.k==='amiraali'?2:1,vaihe);
  v.am=2.8-.22*vaihe;break;
 case 'routa':
  v.am=2.35-.22*vaihe;
  if(v.vuoro%2)avaaRailo(1.8-.15*vaihe);
  else{
   // Tähtää laivan nykyiseen paikkaan. Lentorata lukittuu laukaisussa.
   const vauhti=178+12*vaihe;
   const suunta=(G.x-v.x)*vauhti/Math.max(180,LY()-v.y-40);
   for(let j=-vaihe;j<=vaihe;j++)ammu(suunta+j*46,vauhti,4);
  }
  break;
 case 'meri':
  if(v.vuoro%2===1){nostaAalto(vaihe);v.am=2.7}
  else for(let j=0;j<=vaihe;j++)ammu(tahti+(j-vaihe/2)*66,165+vaihe*9,2);
  break;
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
 if(i===48)return 'Kaamos';if(i===45)return 'Sivutuuli';if(i>=44)return '';
 if(sotaretki(KAR(i).L.p))return i%4===1?(KAR(i).L.p==='amiraali'?'Kaamos':'Sivutuuli'):'';
 if(KAR(i).L.p==='routa')return i%4===1?'Sivutuuli':'';
 if(KAR(i).L.p==='meri')return i%4===1?'':'Sivutuuli';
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
 'Laiva korjautuu vähitellen. Saat 5 % kestävyydestä takaisin 10 sekunnissa.',
 'Laiva levenee 35 %. Viikinkejä on helpompi napata.',
 'Kolikot hakeutuvat laivaan.',
 'Jokainen napattu kolikko on kahden arvoinen.',
 'Viikingit sytyttävät viholliset ja läpäisevät ensimmäisen tavallisen vastustajan.',
 'Tavalliset viholliset etenevät 22 % hitaammin.',
 'Salama iskee enintään kolmeen viholliseen 8 sekunnin välein.',
 'Viikinkien iskut tekevät 35 % enemmän vahinkoa.',
 'Viikingit lentävät kentän laidalta vastakkaiselle laidalle.',
 'Pelastaa putoavan viikingin. Sulka latautuu uudelleen 15 sekunnissa.',
 'Salama iskee lähimpään viholliseen 3 sekunnin välein.'
];
function etukuva(i,x,y,d){
 const u=edutKuva.naturalWidth/4;
 if(u)c.drawImage(edutKuva,i%4*u,Math.floor(i/4)*u,u,u,x-d/2,y-d/2,d,d);
 else pyo(x,y,d*.4,'#22736a','#fed27a',2);
}
function opeta(i){
 if(window.nopea||S.opitut4?.includes(i))return;
 vetop=null;
 ikkuna('<div class="etu" style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></div><h2>'+lahjat[i]+'</h2><p class="kes vahva">Voimassa kartan loppuun</p><p class="kes">'+selite[i]+'</p><button class="go" data-jatka>Jatka peliä</button>',e=>{
  if(!e.target.closest('[data-jatka]'))return;
  (S.opitut4??=[]).push(i);tallenna();sulje();
 });
}
function maisema(){
 const paikat=['koulu','talo','kasarmi','tori','paja','muuri'];
 const aste=Math.min(3,Math.floor(paikat.reduce((a,k)=>a+tal(k),0)/12));
 return '<div class="kyla vaihe'+aste+'"><div class="maisemataso">'+(S.jaaviiri?'<div class="viiri routa" aria-label="Routakruunu">❄</div>':'')+(S.meriviiri?'<div class="viiri meri" aria-label="Myrskysalmen viiri">≋</div>':'')+(S.viiri?'<div class="viiri" aria-label="Hylkyrannikon viiri">⚓</div>':'')+'</div><em>'+['Kotikylä','Kalastajakylä','Kauppasatama','Jaarlin satama'][aste]+'</em>'+paikat.map((k,j)=>{
  const l=tal(k),n=TAL[k],saa=l<TMAX&&S.raha>=THIN(k,l);
  return '<button data-t="'+k+'" style="left:'+([17,50,83,18,50,82][j])+'%;top:'+([20,17,21,47,45,48][j])+'%" class="'+(saa?'saa':'')+'">'+taloKuva(k,l)+'<span>'+n.n+' <b>'+l+(saa?' ↑':'')+'</b></span></button>';
 }).join('')+satamaElo()+'<div class="vene" aria-label="Oma laiva laiturissa">'+alusKuva(alus(),alusTaso(alus()))+'</div></div>';
}
function talo(k){
 const l=tal(k),n=TAL[k],h=THIN(k,l),m=l>=TMAX;
 ikkuna('<h2>'+n.n+' · '+l+'</h2><p class="kes">'+n.t(l)+(m?' · Valmis':' → '+n.t(l+1))+'</p>'+(k==='muuri'?varusteet(l):'')+(m?'':'<button data-osta class="go" '+(S.raha<h?'disabled':'')+'>'+(S.raha<h?'Puuttuu '+(h-S.raha):'Paranna · '+h)+' kultaa</button>')+'<button data-sulje>Takaisin kylään</button>',e=>{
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
  G.omanuolet.push({x:G.x,y:G.y-16});G.jousi=(tal("muuri")>=6?1.4:1.65)*(1-alusEtu(1,.14,.05));AANI.soi('jousi');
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
  c.save();c.translate(x,y+12);c.rotate(Math.PI);
  c.shadowBlur=4;c.shadowColor='#9aefff';osa('esineet',9,2,0,0,32,32);c.restore()
 }
 for(const v of G.vih)if(v.k!=='partio'&&v.ampuja&&v.am<.85&&v.y>20&&v.y<H*.62&&!G.voitto){
  pyo(v.x,v.y,v.r+3,null,'#ff9349',3);c.fillStyle='#ffcb6b';c.font='bold 22px sans-serif';c.textAlign='center';c.fillText('!',v.x,v.y-v.r-6);
 }
 c.restore()
}
function taloKuva(k,l){
 const x=['muuri','tori','paja','kasarmi'].indexOf(k),y=Math.min(3,Math.floor(l/3));
 if(x<0)return '<img src="k'+y+'_'+k+'.webp" alt="">';
 const alku=[0,295,575,870][y],h=[290,277,290,380][y];
 return '<svg class="talo" style="aspect-ratio:313.5/'+h+'" viewBox="'+(x*313.5)+' '+alku+' 313.5 '+h+'" aria-hidden="true"><image href="rakennukset.png" width="1254" height="1254"/></svg>'
}

function hylkyrivi(y){
 const r=G.riv-1,kuvio=rannat[G.L.p][G.K.o][2][r%6];
 for(let i=0;i<7;i++){
  const k=HY_LAJI[kuvio[i]];
  if(!k)continue;
  const x=(i+.5)*RU;
  const v=uusiV(k,x,y);
  if(k==='partio'){v.ampuja=true;v.r=31;v.am=2.9}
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
function hylkyValikko(meri=location.hash==='#myrskysalmi'){
 const jaa=location.hash==='#jaa',e=$('#intro'),alku=jaa?32:meri?28:24;e.className='on alku';
 if(['#laivasto','#finaali'].includes(location.hash)){e.className='';e.onclick=null;merikartta(koeAlue);return}
 if(jaa){lataaK('vesi8');lataaK('routa')}
 if(location.hash==='#kaamos'){
  lataaK('kaamos');lataaK('korppilaiva');lataaK('pomot');
  e.innerHTML='<section id="hylky" class="yo"><h2>Kaamos</h2><p>Helin portti · Kartta 22</p><p>Vain laiva ja kallot tuovat valoa. Seuraa niiden paljastamia vihollisia.</p><button data-kartta="21">Lähde pimeään</button><small>Harjoittelu ei muuta tallennustasi.</small><a href="'+location.pathname+location.search+'">Takaisin kylään</a></section>';
  e.onclick=ev=>{if(ev.target.closest('[data-kartta]'))harjoitusKartalle(21)};
  return;
 }
 if(['#kartat','#eero'].includes(location.hash)){
  e.innerHTML=`<section id="hylky" class="kartat"><h2>${location.hash==='#eero'?'Eero · Harjoittelu':'Kaikki kartat'}</h2><p>Harjoittelu · Oma tallennuksesi säilyy.</p>
   ${RET.map((r,j)=>`<div><b>${r.n}</b>${alueOsat(j).map(x=>x+1).map(o=>`<button data-kartta="${4*j+o-1}">${4*j+o}</button>`).join('')}</div>`).join('')}
   <a href="${location.pathname+location.search}">Takaisin omaan kylään</a></section>`;
  e.scrollTop=0;e.onclick=ev=>{
   const b=ev.target.closest('[data-kartta]');
   if(b)harjoitusKartalle(+b.dataset.kartta);
  };
  return;
 }
 e.innerHTML='<section id="hylky" class="'+(jaa?'routa':meri?'myrsky':'')+'"><h2>'+KAR(alku).L.n+'</h2><p>Harjoittelu · Oma tallennuksesi säilyy.</p>'+
 (jaa?ROUTA:meri?MYRSKY:HYLKY).map(([nimi,ohje],o)=>'<button data-kartta="'+o+'">'+(alku+1+o)+' · '+nimi+'<small>'+ohje+'</small></button>').join('')+
 '<button data-vaihda>'+(jaa?'‹ Myrskysalmi 29–32':meri?'‹ Hylkyrannikko 25–28':'Myrskysalmi 29–32 ›')+'</button><button onclick="location.hash=&quot;kartat&quot;;location.reload()">Kaikki kartat</button><a href="'+location.pathname+'">Takaisin omaan kylään</a></section>';
 e.scrollTop=0;e.onclick=ev=>{
  if(ev.target.closest('[data-vaihda]')){history.replaceState(null,'',meri?'#hylkyrannikko':'#myrskysalmi');hylkyValikko(!meri);return}
  const nappi=ev.target.closest('[data-kartta]');if(!nappi)return;
  harjoitusKartalle(alku+Number(nappi.dataset.kartta));
 };
}
function harjoitusKartalle(i){
  const e=$('#intro'),alku=i-i%4;
  AANI.heraa();e.className='';e.innerHTML='';e.onclick=null;
  S={...UUSI(),opit:1,omat:[...VJ],aloittaja:location.hash==='#eero'?'eero':'pekka',ret:alku,voitot:alku+3,
    hah:Object.fromEntries(VJ.map(k=>[k,alku+4])),tal:Object.fromEntries(Object.keys(TAL).map(k=>[k,Math.min(9,2+alku/2)]))};
  if(['#laivasto','#finaali'].includes(location.hash)){S.alus=koeAlus;S.laivat=koeTasot}
  lahde(i);
}

function rannikkorivi(y){
 const [eka,toka]=lajit(G.i),j=G.riv%5;
 const paikat=G.vih.filter(v=>v.y===y&&!v.pomo&&!v.suoja&&['draugr','kova','susi','jousi'].includes(v.k));
 const k=j===2||j===4?toka:eka;
 let vanha=paikat[0];
 if(!vanha&&G.riv<=2){
  const vapaa=Array.from({length:7},(_,i)=>(i+.5)*RU).find(x=>!G.vih.some(v=>Math.hypot(x-v.x,y-v.y)<v.r+24));
  if(vapaa)uusiV(k,vapaa,y);
 }else if(vanha&&j!==0){
  G.vih.splice(G.vih.indexOf(vanha),1);
  uusiV(k,vanha.x,y);
 }
}
function liiku(v,dt){
 if(v.k==='partio'){v.x=raja(v.lahto+Math.sin(v.vai)*34,44,W-44);return 1}
 if((G.L.p==='routa'||sotaretki(G.L.p))&&v.k==='jaa'){
  v.x=raja(v.lahto+Math.sin(G.vii*1.35+v.lahto)*26,v.r,W-v.r);return .88
 }
 const tapa=LAJIT[v.k]?.[4];
 if(v.k==='huurre'&&G.i>=9&&v.y>YL){
  v.x+=raja(G.x-v.x,-dt*21,dt*21);return .95;
 }
 if(!tapa)return 1;
 v.aika=(v.aika||0)+dt;
 const t=v.aika;
 if(tapa==='ryntays')return t%3<.45?.1:t%3<.9?2.65:.86;
 const liito=tapa==='liito',leveys=liito?78:tapa==='loikka'?42:22;
 const keski=raja(v.lahto,v.r+leveys,W-v.r-leveys);
 const a=tapa==='loikka'?Math.sin(Math.PI*(Math.floor(t/2)+raja((t%2-1.42)/.58,0,1)-.5)):Math.sin(t*(liito?1.24:1.75));
 const kohde=keski+leveys*a*(v.lahto<W/2?1:-1);
 v.x+=raja(kohde-v.x,-dt*180,dt*180);
 return 1;
}
function vastusopas(){
 const i=S.ret,lista=[...lajit(i)];
 if(sotaretki(KAR(i).L.p)||[44,45,49].includes(i))lista.push('partio');
 if(KAR(i).pv)lista.push(KAR(i).L.p);
 ikkuna('<h2>'+retN(i)+'</h2><p class="kes">Näiden viikinkien suorat iskut tekevät 50 % lisävahinkoa.</p>'+
 lista.map(k=>{
  const j=LAJITJ.indexOf(k),kuva=loppumeri(k)?petoKuva(k):k==='partio'||sotaretki(k)?'<div style="width:68px;flex:none">'+alusKuva(k==='amiraali'?7:6)+'</div>':j<0?'':`<i class="otusk" style="background-position:${j%3*50}% ${Math.floor(j/3)*50}%"></i>`;
  return '<div class="vihopas">'+kuva+'<div><b>'+vihN(k)+'</b><p>'+(LAJIT[k]?.[5]||(k==='partio'?'Väistä sivulle, kun tykin suu hehkuu.':'Päävastus'))+'</p><strong>'+VJ.filter(n=>VAHVAT[n].includes(k)).map(n=>VII[n].n).join(', ')+'</strong></div></div>'
 }).join('')+'<button class="go" data-valitse>Valitse kapteeni</button><button data-pois>Takaisin</button>',e=>{
  if(e.target.closest('[data-valitse]')){sulje();viikingit()}
  else if(e.target.closest('[data-pois]'))sulje()
 });
}

// Turvaväylä osoitetaan ennen aallon saapumista. Osuma lasketaan laivan keskeltä.
function nostaAalto(vaihe=1){
 if(G.aalto||G.voitto)return;
 const nro=G.aaltoN=(G.aaltoN||0)+1;
 const x=[106,288,194,300,120][(nro-1)%5];
 G.aalto={x,y:YL,odota:1.35,r:78-vaihe*7,v:H*(.27+.035*vaihe),d:8+vaihe*2};
 AANI.soi('tyrsky');
}
function salmi(dt){
 if(G.voitto){G.aalto=null;return}
 if(G.K.o>0&&!G.pomo&&!G.ranta&&G.t>=(G.seurAalto??7)){
  nostaAalto(G.K.o===1?1:2);G.seurAalto=G.t+[0,14,11,13][G.K.o];
 }
 const a=G.aalto;if(!a)return;
 if((a.odota-=dt)>0)return;
 a.y+=a.v*dt;
 if(!a.ohi&&a.y>=G.y){
  a.ohi=true;
  if(Math.abs(G.x-a.x)>a.r){roiske(G.x,G.y);vahinko(a.d)}
  else AANI.soi('riimu');
 }
 if(a.y>H+30)G.aalto=null;
}
function piirraAalto(t){
 const a=G.aalto;if(!a||G.voitto)return;
 const l=a.x-a.r,r=a.x+a.r;
 c.save();
 if(!a.ohi){
  const valo=c.createLinearGradient(l,0,r,0);
  valo.addColorStop(0,'#78efc538');valo.addColorStop(.5,'#78efc500');valo.addColorStop(1,'#78efc538');
  c.fillStyle=valo;c.fillRect(l,a.y,r-l,H-a.y);
  c.strokeStyle='#aff9cfaa';c.lineWidth=1.5;c.setLineDash([6,7]);
  for(const x of [l,r]){c.beginPath();c.moveTo(x,a.y);c.lineTo(x,H);c.stroke()}
  c.setLineDash([]);c.fillStyle='#072539ec';c.fillRect(a.x-49,H-62,98,25);
  c.fillStyle='#adffcf';c.font='800 16px "Alegreya Sans",sans-serif';c.textAlign='center';c.fillText('›  Väylä  ‹',a.x,H-44);
 }
 c.globalAlpha=a.ohi?.42:1;
 for(const [x0,x1]of [[0,l],[r,W]]){
  const kuva=lataaK('tyrsky');
  c.save();
  const puoli=x0===0?1:-1,reuna=puoli===1?x1:x0,ulko=puoli===1?0:W;
  c.beginPath();c.moveTo(ulko,a.y-86);
  for(let j=0;j<=24;j++)c.lineTo(reuna-puoli*(4+4*Math.sin(j*1.6+t*3)),a.y-86+5*j);
  c.lineTo(ulko,a.y+34);c.closePath();c.clip();
  if(kuva.naturalWidth){
   const h=88+5*Math.sin(t*3);
   c.drawImage(kuva,-18+14*Math.sin(t*1.9),a.y-h*.77,W+36,h);
  }else{
   c.fillStyle='#aadcd9';c.fillRect(x0,a.y-7,x1-x0,12)
  }
  for(let i=0;i<55;i++){
   const x=x0+(x1-x0)*((i*.618+t*.035)%1),u=(i*.39+t*1.4)%1;
   pyo(x,a.y+6*Math.sin(x*.076+t)+u*19,1.8*(1-u),'#ecffffda')
  }
  c.restore();
 }
 c.restore()
}

// Veistämön varusteet seuraavat myös aiempia tallennuksia.
function varusteet(l){
 return ['Taso 3 · Leveä runko +8 %','Taso 6 · Jousen lataus 1,4 s','Taso 9 · Korppilaivan rautaköli torjuu 1 vahingon iskusta'].map((s,i)=>'<p class="kes" style="color:'+(l>=3*i+3?'#ffe09c':'#bcb6ab')+'">'+(l>=3*i+3?'✓ ':'')+s+'</p>').join('');
}
function satamaElo(){
 const savu=Array.from({length:6},(_,j)=>'<i class="savu" style="left:51%;animation-delay:-'+j*.69+'s"></i>').join('');
 return '<div class="elo" aria-hidden="true">'+savu+'<i class="lyhtyvalo"></i><i class="heijaste"></i></div>';
}
function kita(dt){
 if(![13,22,26,28,46].includes(G.i))return;
 if(G.ranta||G.pomo||G.voitto||G.sade){G.kita=null;return}
 if(!G.kita&&G.t>=(G.seurKita??8)){
  G.kita={x:G.x,alku:G.x,y:G.y,t:0,imu:0,patsas:G.i===22};G.seurKita=G.t+20;
  sano(G.kita.patsas?'Väistä liikkuvaa vesipatsasta!':'Väistä pyörteen silmää!');
 }
 const a=G.kita;if(!a)return;
 a.t+=dt;
 if(a.t>6){G.kita=null;return}
 if(a.t<2)return;
 if(a.patsas)a.x=a.alku+(a.alku<200?1:-1)*30*(a.t-2);
 const d=Math.hypot(a.x-G.x,a.y-G.y);
 a.imu=d<38?a.imu+Math.min(dt,a.t-2):0;
 if(a.imu>=1.5){G.kita=null;roiske(G.x,G.y);vahinko(G.hp+1)}
}
function piirraKita(){
 const a=G.kita;if(!a||G.sade||G.loppu)return;
 const t=a.t,on=t>=2;
 c.save();c.translate(a.x,a.y);
 if(a.patsas){
  for(let i=0;i<30;i++){
   const h=i*5,x=Math.sin(i*.18+t*3)*i*.56,r=9+i*i*.066;
   c.beginPath();c.ellipse(x,-h,r,r*.23,0,0,Math.PI*2);
   c.fillStyle='#b9e6ef21';c.fill();
   c.beginPath();c.ellipse(x,-h,r,r*.23,0,t*6+i*.24,t*6+i*.24+3.4);
   c.strokeStyle=i%2?'#e1f7f999':'#54879999';c.lineWidth=2;c.stroke();
  }
 }
 const g=c.createRadialGradient(0,0,2,0,0,70);
 g.addColorStop(0,'#000812');g.addColorStop(.52,'#0a3847');g.addColorStop(1,'#26a9af00');
 c.globalAlpha=on?1:.6;c.fillStyle=g;c.fillRect(-70,-70,140,140);
 for(let j=0;j<21;j++){
  const r=8+(j*13+60-t*24%60)%60,h=t*3+j*2.4;
  c.beginPath();c.arc(0,0,r,h,h+.55+r/90);
  c.lineWidth=1+j%3;c.strokeStyle=['#a6eee4aa','#fffde8aa','#62b4b988'][j%3];c.stroke();
 }
 c.globalAlpha=1;c.strokeStyle=on?'#fb5f40':'#ffce70';c.lineWidth=2;
 c.setLineDash([5,4]);c.beginPath();c.arc(0,0,38,0,Math.PI*2);c.stroke();c.setLineDash([]);
 if(a.imu){c.lineWidth=5;c.beginPath();c.arc(0,0,40,-Math.PI/2,Math.PI*(a.imu/1.5*2-.5));c.stroke()}
 c.font='bold 15px sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#091621';c.fillStyle='#ffdf95';
 const nimi=a.patsas?'Vesipatsas '+(a.alku<200?'→':'←'):'Pyörre';
 const s=a.imu?'VÄISTÄ!':on?nimi:nimi+' · '+Math.ceil(2-t);
 c.strokeText(s,0,-64);c.fillText(s,0,-64);c.restore();
}

// Yksi pelimaailman kokoinen varjokerros myös suuren pikselitiheyden puhelimissa.
const yo=document.createElement('canvas'),varjo=yo.getContext('2d');
function kaamos(t){
 if(yo.height!==Math.ceil(H)+40){yo.width=W+40;yo.height=Math.ceil(H)+40}
 varjo.globalCompositeOperation='source-over';
 varjo.clearRect(0,0,yo.width,yo.height);
 varjo.fillStyle='#020611f9';varjo.fillRect(0,0,yo.width,yo.height);
 varjo.globalCompositeOperation='destination-out';
 function valo(x,y,r,lampo){
  const g=varjo.createRadialGradient(x+20,y+20,0,x+20,y+20,r);
  g.addColorStop(0,'#000');g.addColorStop(.31,'#000');g.addColorStop(.62,'#0009');g.addColorStop(1,'#0000');
  varjo.fillStyle=g;varjo.fillRect(x+20-r,y+20-r,r*2,r*2);
  const a=c.createRadialGradient(x,y,0,x,y,r);
  a.addColorStop(0,lampo?'#ffbf4638':'#85f6ff42');a.addColorStop(1,'#00000000');
  c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2);
 }
 c.save();c.globalCompositeOperation='lighter';
 valo(G.x,LY()-15,185+4*Math.sin(t*3),true);
 for(const m of G.mie)if(m.til==='lento'||m.til==='uinti')valo(m.x,m.y,m.ids.length>1?144:118,false);
 c.restore();c.drawImage(yo,-20,-20);
}

function avaaRailo(aika){
 AANI.soi('railo');
 G.railo={x:raja(G.x,50,W-50),aika,kesto:aika};
}
function jaakentta(dt){
 if(G.voitto){G.railo=null;return}
 const kruunu=G.K.pv;
 if((G.K.o===2||kruunu)&&!G.ranta&&!G.pomo&&G.t>=(G.seurRailo??9)){
  avaaRailo(kruunu?1.7:2);G.seurRailo=G.t+(kruunu?10:12)
 }
 const a=G.railo;if(!a)return;
 a.aika-=dt;
 if(a.aika<=0&&!a.osui){
  a.osui=true;hiuk(a.x,G.y,18,'#bdf6ff',160);
  if(Math.abs(G.x-a.x)<43)vahinko(kruunu?20:14);
  else AANI.soi('riimu')
 }
 if(a.aika<-.35)G.railo=null
}
function piirraRouta(t){
 c.save();
 const myrsky=G.K.o===1,tuuli=myrsky?-Math.sin(t*.85):.25;
 c.fillStyle='#fffeeeaa';
 for(let i=0;i<(myrsky?105:32);i++){
  const y=(i*93+t*(48+i%4*22))%H;
  const x=((i*137+(myrsky?95*Math.cos(t*.85):t*14)+Math.sin(i+t)*7)%W+W)%W;
  c.fillRect(x,y,1+i%3,2+i%2);
  if(myrsky)c.fillRect(x,y+1,tuuli*7,1)
 }
 const a=G.railo;
 if(a){
  const alku=G.pomo?Math.max(YL,G.pomo.y+98):YL;
  piirraRailo(a,alku);
 }
 c.restore()
}
function piirraRailo(a,alku){
 const q=raja(1-a.aika/a.kesto,0,1),leveys=a.osui?28:3+q*12;
 c.save();c.translate(a.x,alku);
 const h=H-alku;
 c.beginPath();c.rect(-43,0,86,h);c.clip();
 const g=c.createLinearGradient(-43,0,43,0);
 for(const [p,v] of [[0,'#ffb451e6'],[.04,'#ff9b3533'],[.17,'#70c6e144'],[.5,'#16476fdd'],[.83,'#70c6e144'],[.96,'#ff9b3533'],[1,'#ffb451e6']])g.addColorStop(p,v);
 c.fillStyle=g;c.fillRect(-43,0,86,h);
 const reuna=[];
 for(let i=0,y=0;y<h+28;i++,y+=15+9*Math.sin(i*12.98))reuna.push([11*Math.sin(i*2.9+a.x)+5*Math.sin(i*1.7),y]);
 for(const d of [-1,1]){
  const sarma=reuna.map(([x,y],i)=>[x+d*leveys*(.65+.35*Math.sin(7*i+d)),y]);
  for(let i=1;i<sarma.length;i++){
   const [x,y]=sarma[i-1],[u,v]=sarma[i];
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineTo(d*(28+10*Math.sin(i*3.7)),y-6);c.closePath();
   c.fillStyle=['#aee8fb88','#59abc66e','#defaff66','#317bad99'][i%4];c.fill();
  }
  c.beginPath();for(const p of sarma)c.lineTo(...p);
  c.lineWidth=3;c.strokeStyle='#529cbc';c.stroke();c.lineWidth=1.4;c.strokeStyle='#e7ffff';c.stroke();
  c.lineTo(0,h+30);c.lineTo(0,0);c.fillStyle='#03192cef';c.fill()
 }
 const y=G.y-alku-72;
 c.fillStyle='#061d2ee6';c.beginPath();c.roundRect(-37,y-13,74,25,12);c.fill();
 c.fillStyle='#ffe2a1';c.textAlign='center';c.font='bold 14px sans-serif';c.fillText(a.osui?'Isku!':'Railo '+Math.ceil(a.aika),0,y+5);
 c.restore()
}

function piirraSalama(s){
 const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],pituus=Math.hypot(dx,dy);
 if(!pituus)return;
 c.save();c.translate(...s.a);c.rotate(Math.atan2(dy,dx));
 c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,s.t*11);
 const polku=new Path2D();polku.moveTo(0,0);
 const n=Math.max(4,Math.ceil(pituus/10));
 for(let i=1;i<n;i++){
  const x=pituus*i/n,y=Math.sin(i*42.3+s.a[0])*Math.min(7,pituus*.11)*Math.sin(Math.PI*i/n);
  polku.lineTo(x,y);
  if(i%5===3){polku.lineTo(x+6,y*2.6);polku.lineTo(x+12,y*2.1);polku.moveTo(x,y)}
 }
 polku.lineTo(pituus,0);
 for(const [w,k] of [[11,'#6643d42b'],[5,'#76adff70'],[1.6,'#fffada']]){
  c.lineWidth=w;c.strokeStyle=k;c.stroke(polku)
 }
 c.restore()
}

function savukiehkura(x,y,k,t){
 for(let i=0;i<5;i++){
  const u=(t*.75+i*.2)%1,r=k*(.21+u*.44),a=x+k*(u*.38+.13*Math.sin(t*4+u*5)),b=y-k*u*1.8;
  const g=c.createRadialGradient(a,b,0,a,b,r);
  g.addColorStop(0,'#544844a6');g.addColorStop(1,'#ada79d00');
  c.globalAlpha=(1-u)*.58;pyo(a,b,r,g)
 }
 c.globalAlpha=1
}

// Telakka. Vanha Veistämö avaa Korppilaivan edelleen tasolla 9.
const LAIVAT=['Lohikäärmelaiva','Korppilaiva','Karhulaiva','Susilaiva','Kultalaiva','Aavelaiva'];
const HINNAT=[0,1800,1200,1500,2400,3200];
const koeTasot=[1,1,1,1,1,1];
let koeAlus=0,koeAlue=location.hash==='#finaali'?11:9;
function alusTaso(i){
 return Math.max(S.laivat?.[i]||0,i===0?1:i===1&&tal('muuri')>=9?1:0)
}
function alus(){
 return Number.isInteger(S.alus)&&LAIVAT[S.alus]&&alusTaso(S.alus)?S.alus:alusTaso(1)?1:0
}
function alusEtu(i,perus,lisa){return alus()===i?perus+(alusTaso(i)-1)*lisa:0}
function alusOhje(i,l){
 return [l===1?'Tasapainoinen peruslaiva':'Nappausleveys +'+(l-1)*5+' %','Jousen latausaika −'+(9+l*5)+' %','Laivan kesto +'+(20+10*l),'Ketterämpi ohjaus · '+l+'/3','Retken kulta +'+(8+4*l)+' %','Torjuu iskun '+(22-3*l)+' s välein'][i]
}
function sotaretki(k){return k==='kaappari'||k==='amiraali'}
function retkiMusiikki(i){
 const k=KAR(i);
 if(loppumeri(k.L.p))return k.pv?'merisota':i===48?'jaaretki':'taistelu2';
 return sotaretki(k.L.p)?(k.pv||k.o===2?'merisota':'jaaretki'):k.L.p==='routa'&&!k.pv?'jaaretki':k.pv?'pomo':i%2?'taistelu2':'taistelu'
}
function tykkiVaroitus(v,y){
 if(v.am>.9||v.jaa>0||G.voitto||v.y<20||(!v.pomo&&v.y>=H*.62))return;
 if(v.k==='amiraali'&&((v.vuoro||0)+1)%3===0)return;
 const r=6+14*raja(1-v.am/.9,0,1);
 for(const d of v.k==='amiraali'?[-1,1]:[0]){
  const x=v.x+d*52,b=y+v.r*.47;
  const g=c.createRadialGradient(x,b,0,x,b,r);
  g.addColorStop(0,'#fffada');g.addColorStop(.35,'#ff9125');g.addColorStop(1,'#ff3e0900');
  pyo(x,b,r,g)
 }
}
function tykita(v,n,vaihe=1){
 const y=v.y+v.r*.47,vy=161+vaihe*12;
 for(const d of n===1?[0]:[-1,1]){
  const x=v.x+d*52;
  const vx=(G.x+d*38-x)*vy/Math.max(170,LY()-y);
  G.nuo.push({x,y,vx,vy,k:5,d:10+vaihe});
  if(v.pomo&&vaihe>=2)G.nuo.push({x,y,vx:vx+(d||((v.vuoro%2)?1:-1))*55,vy:vy*.91,k:5,d:9});
  hiuk(x,y,6,'#ffd177',65)
 }
 AANI.soi('tykki')
}
function ruutuAlus(i){return [(i%2)*724,[0,370,723][Math.floor((i-2)/2)],724,[368,350,357][Math.floor((i-2)/2)]]}
function runkoKuva(i,x,y,w){
 const im=lataaK('laivasto');
 if(im.naturalWidth)c.drawImage(im,...ruutuAlus(i),x-w/2,y-w/4,w,w/2);
 else osa('laiva2',1,0,x,y,w,w*.56)
}
function runkoKoriste(l,w){
 if(l<2)return;
 c.save();c.lineWidth=1.6;c.strokeStyle=l===3?'#fad06c':'#bad7dc';
 c.beginPath();c.moveTo(-w*.36,w*.18);c.quadraticCurveTo(0,w*.23,w*.36,w*.18);c.stroke();
 if(l===3)for(const d of [-1,1])osa('merkit',9,8,d*w*.38,w*.11,15,15);
 c.restore()
}
function alusKuva(i,l=1){
 const kuva=i<2?'<img src="'+(i?'korppilaiva.png':'laiva2.webp')+'" alt="">':'<svg viewBox="'+ruutuAlus(i).join(' ')+'" aria-hidden="true"><image href="laivasto.png" width="1448" height="1086"/></svg>';
 return '<span class="aluskuva aste'+l+'">'+kuva+'</span>'
}
function telakka(i=alus(),paluu=null){
 const koe=paluu!==null,taso=koe?koeTasot[i]:alusTaso(i),nyky=koe?koeAlus:alus();
 const hinta=taso?600*taso+200*i:HINNAT[i];
 ikkuna('<div class="telakka"><h2>Laivatelakka</h2><p>'+(koe?'Harjoittelu · Kokeile maksutta':S.raha+' kultaa')+'</p>'+
 '<div class="alukset">'+LAIVAT.map((n,j)=>'<button data-laiva="'+j+'" aria-pressed="'+(i===j)+'">'+alusKuva(j,koe?koeTasot[j]:alusTaso(j))+'<small>'+n.replace('laiva','')+'</small></button>').join('')+'</div>'+
 '<h3>'+LAIVAT[i]+(taso?' · '+taso+'/3':'')+'</h3><p>'+alusOhje(i,taso||1)+(taso>0&&taso<3?'<br>Seuraavaksi '+alusOhje(i,taso+1):'')+'</p>'+
 (taso<3?'<button data-paranna '+(!koe&&S.raha<hinta?'disabled':'')+'>'+(taso?'Paranna':'Osta')+(koe?' maksutta':' · '+hinta+' kultaa')+'</button>':'')+
 (taso?'<button class="go" data-valitse '+(i===nyky?'disabled':'')+'>'+(i===nyky?'Käytössä':'Ota käyttöön')+'</button>':'')+
 '<button data-pois>'+(koe?'Kartalle':'Kotisatamaan')+'</button></div>',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.hasAttribute('data-laiva'))return telakka(+b.dataset.laiva,paluu);
  if(b.hasAttribute('data-paranna')&&taso<3){
   if(koe)koeTasot[i]=taso+1;
   else{
    if(S.raha<hinta||alusTaso(i)!==taso)return;
    S.raha-=hinta;S.laivat??={};S.laivat[i]=taso+1;S.alus=nyky;tallenna()
   }
   AANI.soi('telakka');return telakka(i,paluu)
  }
  if(b.hasAttribute('data-valitse')&&taso){
   if(koe)koeAlus=i;else{S.alus=i;tallenna()}
   AANI.soi('valinta')
  }
  sulje();if(koe)merikartta(paluu);else koti()
 })
}

// Alueen painike on maalla, ankkuripaikka vesiväylällä (400 × 600).
const SAARET=[[116,510],[290,457],[98,412],[298,374],[134,320],[313,281],[98,245],[106,94],[159,166],[297,121],[316,45],[230,36],[140,34]];
const VAYLA=[
 'M185 553',
 'C220 565 331 555 326 526 Q324 511 294 509',
 'C247 505 189 459 121 466',
 'C77 472 41 460 114 449 S229 437 216 409',
 'C208 394 142 395 153 371 C162 353 221 362 257 332',
 'C299 314 374 331 388 302 Q404 268 348 246',
 'C277 218 247 262 139 214',
 'C96 201 37 215 16 195 C-1 167 30 149 79 141',
 'Q155 126 222 147',
 'Q255 162 310 150 C397 134 408 85 322 91',
 'C292 87 234 104 202 83 Q184 72 201 61',
 'Q158 49 170 29',
 'Q174 9 115 13'
];
function laivanLiike(e){
 const rata=e.querySelector('.merireitti path'),laiva=e.querySelector('.merialus');
 const paikat=VAYLA.map((_,i)=>{
  const osa=rata.cloneNode();
  osa.setAttribute('d',VAYLA.slice(0,i+1).join(' '));
  return osa.getTotalLength()
 });
 let nyt,ruutu;
 return i=>{
  cancelAnimationFrame(ruutu);
  const alku=nyt??paikat[i],matka=paikat[i]-alku,kesto=Math.min(2100,350+Math.abs(matka)*1.6);
  const lahto=performance.now();
  function siirry(t){
   if(!e.isConnected)return;
   const u=Math.min(1,Math.max(0,(t-lahto)/kesto));
   nyt=alku+matka*u*u*(3-2*u);
   const p=rata.getPointAtLength(nyt);
   laiva.style.left=p.x/4+'%';laiva.style.top=p.y/6+'%';
   if(u<1)ruutu=requestAnimationFrame(siirry)
  }
  siirry(!matka||matchMedia('(prefers-reduced-motion: reduce)').matches?lahto+kesto+1:lahto)
 }
}
function merikartta(j=Math.min(RET.length-1,Math.floor(S.ret/4))){
 const koe=harjoitusRannikko&&['#finaali','#laivasto'].includes(location.hash),viimeinen=KARTTOJA-1,rajaN=koe?viimeinen:Math.min(S.voitot,DEMO?DEMO-1:viimeinen);
 const vene=koe?koeAlus:alus();
 const sijainti=n=>'left:'+SAARET[n][0]/4+'%;top:'+SAARET[n][1]/6+'%';
 ikkuna('<section class="atlas"><div class="karttakuva"><svg class="merireitti" viewBox="0 0 400 600"><path d="'+VAYLA.join(' ')+'" fill="none" stroke="#ffe0a2" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 8"/></svg>'+
 SAARET.map((_,n)=>'<button data-alue="'+n+'" style="'+sijainti(n)+'" aria-label="'+RET[n].n+'" '+(n*4>rajaN?'disabled':'')+' aria-pressed="'+(j===n)+'">'+(n+1)+'</button>').join('')+
 '<div class="merialus">'+alusKuva(vene)+'</div></div>'+
 '<h2></h2><p></p><div class="numerot"></div><div class="laivavalikko"><button data-satama>'+(koe?'Telakka':'Laivatelakka')+'</button><button data-pois>Kotisatamaan</button></div></section>',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.hasAttribute('data-alue')){j=+b.dataset.alue;valitse();return}
  if(b.hasAttribute('data-satama')){AANI.heraa();telakka(vene,koe?j:null);return}
  if(b.hasAttribute('data-pois')){
   if(koe)location.assign(location.pathname+location.search);else sulje();return
  }
  if(!b.hasAttribute('data-retki'))return;
  const i=+b.dataset.retki;if(i>rajaN)return;
  AANI.heraa();sulje();
  if(koe){koeAlue=j;harjoitusKartalle(i)}else{S.ret=i;tallenna();lahde(i)}
 });
 const e=$('.atlas'),purjehdi=laivanLiike(e);
 function valitse(){
  purjehdi(j);
  for(const b of e.querySelectorAll('[data-alue]'))b.setAttribute('aria-pressed',+b.dataset.alue===j);
  e.querySelector('h2').textContent=RET[j].n;
  e.querySelector('p').textContent=(koe?'Harjoittelu · ':'')+LAIVAT[vene]+' · Valitse kartta';
  e.querySelector('.numerot').innerHTML=alueOsat(j).map(o=>{
   const i=j*4+o;
   return '<button data-retki="'+i+'" '+(i>rajaN?'disabled':'')+'>'+(i+1)+'<small>'+(rannat[RET[j].p]?.[o][0]||(KAR(i).pv?PMO[RET[j].p]:koe?'Retki':'★'.repeat(S.tah[i]||0)))+'</small></button>'
  }).join('')
 }
 valitse()
}

function petoKuva(k){return '<span class="meripeto '+k+'" aria-hidden="true"></span>'}
