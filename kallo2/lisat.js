// Kultasateen päivä vaihtuu keskiyöllä Suomen aikaa.
const paiva=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Helsinki'}).format(new Date());
function tulokset(b){
 const pisteet=G.kulta-b.alku;
 let palkinto=0,viikko=0;
 if(b.kisa){
  if(S.paiva!==b.paiva){S.paiva=b.paiva;S.parasKulta=0;S.palkittu=false}
  S.parasKulta=Math.max(pisteet,S.parasKulta);
  if(!S.palkittu&&pisteet>=15){S.palkittu=true;palkinto=30;S.raha+=palkinto}
  viikko=viikkoPisteet(b.paiva,pisteet);paivanKirjaus('koetus',pisteet,1);tallenna();
 }
 ikkuna('<div class="saaliskuva '+(b.osumat?'pamaus':'')+'"></div><h2>'+(b.kisa?'Odinin koetus':'Kultasade')+'</h2><p class="kes">Keräsit '+pisteet+' kultaa'+(b.osumat?' · Pommi päätti kierroksen!':' · Aika loppui')+'</p>'+
 (b.kisa?'<p class="kes">Päivän paras '+S.parasKulta+'<br>'+(palkinto?'Palkinto +30 kultaa':S.palkittu?'Päiväpalkinto saatu':'Kerää 15 kultaa ja saat 30 lisää')+'</p>':'')+
 (b.kisa?(viikko?'<p class="kes">Viikkopalkinto +100 kultaa</p>':'')+'<button data-lista>Tulostaulukot'+(julkaistava?' · julkaise tulos':'')+'</button>'+(!b.lippu?'<p class="kes">Paikallinen kierros · ei verkkovarmennusta</p>':''):'')+
 '<button class="go" data-u>Uudestaan</button><button data-k>Kotirantaan</button>',e=>{
  if(!e.target.closest('button'))return;
  if(e.target.closest('[data-lista]'))return kisaTaulu();
  sulje();if(e.target.closest('[data-u]'))harjoittele(b.kisa);else koti();
 });
}
function saalis(o,t){
 const im=lataaK('ammukset'),q=im.naturalWidth/4;
 const pommi=o.pommi,w=pommi?45:13+17*Math.abs(Math.cos(o.t*5));
 if(!q)return osa('esineet',9,pommi?1:3,o.x,o.y,28,28);
 c.save();c.translate(o.x,o.y);
 if(pommi){
  c.rotate(.22*Math.sin(t*6));c.shadowColor='#ff5222';c.shadowBlur=8;
  c.drawImage(im,2*q,3*q,q,q,-21,-25,w,w);
  c.fillStyle='#ffedbd';c.font='900 20px sans-serif';c.textAlign='center';c.fillText('!',-3,9)
 }else c.drawImage(im,q,3*q,q,q,-w/2,-15,w,30);
 c.restore()
}
function purkaus(x,y,i,w,kesto=.36){
 if(G.iskut.length<24)G.iskut.push({x,y,i,w,kesto,alku:G.vii||0})
}
const tehostekuvat=[];
function tehoste(i,x,y,w,h=w){
 const im=lataaK('iskut'),q=im.naturalWidth/2;
 if(!q)return;
 if(!tehostekuvat[i]){
  const kuva=document.createElement('canvas');kuva.width=kuva.height=384;
  const a=kuva.getContext('2d'),g=a.createRadialGradient(192,192,109,192,192,192);
  a.drawImage(im,i%2*q,Math.floor(i/2)*q,q,q,0,0,384,384);
  g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');
  a.globalCompositeOperation='destination-in';a.fillStyle=g;a.fillRect(0,0,384,384);
  tehostekuvat[i]=kuva
 }
 c.drawImage(tehostekuvat[i],x-w/2,y-h/2,w,h)
}
function roiske(x,y){purkaus(x,y-14,0,85,.55)}
function vesi(t){
 c.save();c.globalAlpha=.46;
 for(const d of [-1,1])tehoste(0,G.x+d*lev()*.44,G.y+26,45+5*Math.sin(6*t+d),18);
 c.restore()
}
function naytos(t){
 c.save();
 const v=G.pomo;
 if(v?.iso&&G.voitto){
  const u=raja((2.6-G.voitto)/1.45,0,1);
  c.save();c.translate(v.x,v.y+u*u*100);c.rotate(.42*u);c.globalAlpha=1-u;
  hirvio(v.k,0,0,192-75*u);c.restore();
  for(let i=0;i<4;i++){
   const k=u*2-i*.31;if(k<0||k>1)continue;
   c.globalAlpha=Math.sin(k*Math.PI);tehoste(i===3?0:2,v.x+[0,-43,45,0][i],v.y+i*23,80+k*105)
  }
 }
 for(const a of G.iskut){
  const u=(t-a.alku)/a.kesto;
  if(u>=1)continue;
  c.globalAlpha=.94*(1-u*u);tehoste(a.i,a.x,a.y-u*15,a.w*(.45+.65*Math.sqrt(u)))
 }
 const b=G.kyltti;
 if(b&&t-b.alku<2&&!G.voitto){
  const u=t-b.alku;
  c.globalAlpha=Math.min(1,u*5,(2-u)*3);
  const y=YL+45+12*Math.min(1,u*3);
  osa('u_lankku',1,0,W/2,y,250,51);
  c.fillStyle=b.raivo?'#ff996a':'#ffe6ae';c.font='700 25px "Grenze Gotisch",serif';
  c.textAlign='center';c.shadowColor='#170e09';c.shadowBlur=4;c.fillText(b.nimi,W/2,y+8,218)
 }
 c.restore()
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
 const vaihe=v.hp/v.max<=.3?3:v.hp/v.max<.65?2:1;
 v.am=3.1-vaihe*.38;v.vuoro=(v.vuoro||0)+1;
 const ammu=(vx,vy,k=1,x=v.x,y=v.y+40)=>G.nuo.push({x,y,vx,vy,k,pomo:v.k,d:8+vaihe});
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
 case 'fenrir':uusiV('susi',raja(G.x,32,W-32),v.y+30,{va:2.5});ammu(tahti,190,0);break;
 case 'kaarme':for(let i=-1;i<=1;i+=2)ammu(tahti+i*40,160,2);break;
 case 'peikkoemo':if(v.vuoro%2)ammu(tahti,150);for(let i of [-1,1])uusiV('draugr',raja(v.x+i*55,30,W-30),v.y+20,{lapsi:true});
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
function myrskyKuva(i,x,y,w,h){
 const im=lataaK('myrskyt'),q=im.naturalWidth/2;
 if(!q)return false;
 c.drawImage(im,(i%2)*q,Math.floor(i/2)*q,q,q,x,y,w,h);
 return true
}

function piirraSaa(t){
 if(!G.saa)return;
 c.save();c.textAlign='center';c.font='bold 15px sans-serif';c.fillStyle='#ffefd5';
 c.fillText(G.saa+(G.saa==='Sivutuuli'?(Math.sin(t*.85)>0?' ←':' →'):''),W/2,H-19);
 if(G.saa==='Pyörre'){
  c.translate(W/2,H*.44);c.rotate(t*.85);c.globalAlpha=.72;
  myrskyKuva(0,-104,-104,208,208)
 }
 c.restore()
}

const edutKuva=new Image();edutKuva.src='edut.webp';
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
 return '<div class="kyla vaihe'+aste+'" data-valo="'+satamanValo()+'"><div class="maisemataso">'+(S.jaaviiri?'<div class="viiri routa" aria-label="Routakruunu">❄</div>':'')+(S.meriviiri?'<div class="viiri meri" aria-label="Myrskysalmen viiri">≋</div>':'')+(S.viiri?'<div class="viiri" aria-label="Hylkyrannikon viiri">⚓</div>':'')+'</div><em>'+['Kotikylä','Kalastajakylä','Kauppasatama','Jaarlin satama'][aste]+'</em>'+paikat.map((k,j)=>{
  const l=tal(k),n=TAL[k],saa=l<TMAX&&S.raha>=THIN(k,l);
  return '<button data-t="'+k+'" style="left:'+([17,50,83,18,50,82][j])+'%;top:'+([20,17,21,47,45,48][j])+'%" class="'+(saa?'saa':'')+'">'+taloKuva(k,l)+'<span>'+n.n+' <b>'+l+(saa?' ↑':'')+'</b></span></button>';
 }).join('')+satamaElo()+'<div class="vene" aria-label="Oma laiva laiturissa">'+alusKuva(alus(),alusTaso(alus()))+'</div></div>';
}
function talo(k){
 const l=tal(k),n=TAL[k],h=THIN(k,l),m=l>=TMAX;
 ikkuna('<h2>'+n.n+' · '+l+'</h2><p class="kes">'+n.t(l)+(m?' · Valmis':' → '+n.t(l+1))+'</p>'+(k==='muuri'?varusteet(l):k==='talo'?'<button data-trofeet>Trofeet · '+trofeet().filter(o=>o.saatu).length+' / '+AMMUKSET.length+'</button>':'')+(m?'':'<button data-osta class="go" '+(S.raha<h?'disabled':'')+'>'+(S.raha<h?'Puuttuu '+(h-S.raha):'Paranna · '+h)+' kultaa</button>')+'<button data-sulje>Takaisin kylään</button>',e=>{
  if(e.target.closest('[data-trofeet]'))return kokoelma();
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
// Kuvajärjestys tiedostossa ammukset.webp
const AMMUKSET=['jatti','fenrir','kaarme','peikkoemo','tulijatti','hel','jaarli','meri','routa','kaappari','amiraali','sakset','turso'];
function piirraAmmus(o,t){
 const im=lataaK('ammukset'),q=im.naturalWidth/4,i=AMMUKSET.indexOf(o.pomo);
 if(!q||i<0)return false;
 const koko=i===5?36:30;
 if(i===4)liekki(0,-5,19);
 c.rotate([0,3,6,7,10].includes(i)?t*(i===6?8:3):-Math.atan2(o.vx,o.vy));
 c.drawImage(im,i%4*q,Math.floor(i/4)*q,q,q,-koko/2,-koko/2,koko,koko);
 return true
}
function piirraNuolet(){
 c.save();
 for(const v of G.vih)if(v.k!=='partio'&&v.ampuja&&v.am<.85&&v.y>20&&v.y<H*.62&&!G.voitto){
  pyo(v.x,v.y,v.r+3,null,'#ff9349',3);c.fillStyle='#ffcb6b';c.font='bold 22px sans-serif';c.textAlign='center';c.fillText('!',v.x,v.y-v.r-6);
 }
 c.restore()
}
function taloKuva(k,l){
 const x=['muuri','tori','paja','kasarmi'].indexOf(k),y=Math.min(3,Math.floor(l/3));
 if(x<0)return '<img src="k'+y+'_'+k+'.webp" alt="">';
 const alku=[0,295,575,870][y],h=[290,277,290,380][y];
 return '<svg class="talo" style="aspect-ratio:313.5/'+h+'" viewBox="'+(x*313.5)+' '+alku+' 313.5 '+h+'" aria-hidden="true"><image href="rakennukset.webp" width="1254" height="1254"/></svg>'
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
 return ['Taso 3 · Leveä runko +8 %','Taso 6 · Runkovahvistus +12 kestoa','Taso 9 · Korppilaivan rautaköli torjuu 1 vahingon iskusta'].map((s,i)=>'<p class="kes" style="color:'+(l>=3*i+3?'#ffe09c':'#bcb6ab')+'">'+(l>=3*i+3?'✓ ':'')+s+'</p>').join('');
}
function satamaElo(){
 const savu=Array.from({length:6},(_,j)=>'<i class="savu" style="left:51%;animation-delay:-'+j*.69+'s"></i>').join('');
 return '<div class="elo" aria-hidden="true"><i class="asukas kantaja"></i><i class="asukas halkoja"></i><i class="asukas kalastaja"></i><i class="asukas purje"></i>'+savu+'<i class="lyhtyvalo"></i><i class="heijaste"></i></div>';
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
 c.globalAlpha=on?1:.6;
 c.save();c.rotate(t*1.35);myrskyKuva(0,-72,-72,144,144);c.restore();
 if(a.patsas){
  const w=148+6*Math.sin(t*4);
  myrskyKuva(1,-w*.44,-153,w,166)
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
 const jaa=lataaK('jaarailo'),w=76+leveys;
 if(jaa.naturalWidth){
  c.globalAlpha=a.osui?1:.64+.34*q;
  c.drawImage(jaa,-w/2,0,w,h);c.globalAlpha=1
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
 const h=Math.min(105,pituus*.62);
 myrskyKuva(3,0,-h*.5,pituus,h);
 c.restore()
}

function savukiehkura(x,y,k,t){
 for(let i=0;i<2;i++){
  const u=(t*.65+i*.5)%1,r=k*(1+u*.7);
  c.globalAlpha=.62*Math.sin(Math.PI*u);
  myrskyKuva(2,x-r*.31+k*u*.35,y-r-k*u*.75,r,r)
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
function alusEtu(i,perus,lisa){return G?.sade?.kisa?0:alus()===i?perus+(alusTaso(i)-1)*lisa:0}
function alusOhje(i,l){
 return [l===1?'Tasapainoinen peruslaiva':'Nappausleveys +'+(l-1)*5+' %','Ammusvahinko −'+l,'Laivan kesto +'+(20+10*l),'Ketterämpi ohjaus · '+l+'/3','Retken kulta +'+(8+4*l)+' %','Torjuu iskun '+(22-3*l)+' s välein'][i]
}
function sotaretki(k){return k==='kaappari'||k==='amiraali'}
function retkiMusiikki(i,iso=false){
 const k=KAR(i);
 if(iso&&k.pv)return "pomo-"+k.L.p;
 if(loppumeri(k.L.p))return i===48?'jaaretki':'taistelu2';
 return sotaretki(k.L.p)?(k.o===2?'merisota':'jaaretki'):k.L.p==='routa'?'jaaretki':i%2?'taistelu2':'taistelu'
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
  G.nuo.push({x,y,vx,vy,k:5,pomo:v.pomo?v.k:null,d:10+vaihe});
  if(v.pomo&&vaihe>=2)G.nuo.push({x,y,vx:vx+(d||((v.vuoro%2)?1:-1))*55,vy:vy*.91,k:5,pomo:v.pomo?v.k:null,d:9});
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
 const kuva=i<2?'<img src="'+(i?'korppilaiva.webp':'laiva2.webp')+'" alt="">':'<svg viewBox="'+ruutuAlus(i).join(' ')+'" aria-hidden="true"><image href="laivasto.webp" width="1448" height="1086"/></svg>';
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

// Juhlasalin kokoelma luetaan vanhoistakin kampanjatallennuksista.
const MUISTOT=['Riimukivi','Sudenhammas','Myrkkypisara','Piikkikäpy','Laavakivi','Haamukallo','Hylkykirves','Meren sydän','Jääpiikki','Rautakuula','Piikkimiina','Ravunsaksi','Syvyyden silmä'];
function trofeet(){
 return Array.from({length:KARTTOJA},(_,i)=>i).filter(i=>KAR(i).pv).map(i=>{
  const k=KAR(i).L.p,j=AMMUKSET.indexOf(k);
  return {i,k,j,n:MUISTOT[j],saatu:i<S.voitot||S.tah[i]>0}
 })
}
function kokoelma(){
 const lista=trofeet(),lkm=lista.filter(o=>o.saatu).length;
 const kortit=lista.map(({i,k,j,n,saatu})=>`<li class="${saatu?'ansaittu':''}">
 <i style="background-position:${j%4*100/3}% ${Math.floor(j/4)*100/3}%"></i>
 <b>${PMO[k]}</b><span>${saatu?n:'Kenttä '+(i+1)}</span>
 <small>${saatu?'★'.repeat(S.tah[i]||0)||'Voitettu':'Lukittu'}</small></li>`).join('');
 ikkuna(`<h2>Juhlasalin trofeet</h2><p class="kes">${lkm} / ${lista.length} · ${lkm===lista.length?'Kokoelma on valmis!':'Kukista päävastuksia kampanjassa.'}</p><ol class="trofeet">${kortit}</ol><button data-sali>Takaisin Juhlasaliin</button>`,e=>{
  if(e.target.closest('[data-sali]'))talo('talo')
 })
}
function satamanValo(tunti=new Date().getHours()){
 return tunti<6||tunti>=22?'yo':tunti<9?'aamu':tunti>=18?'ilta':'paiva'
}
function vaihdaValo(){
 if(document.hidden)return;
 for(const el of document.querySelectorAll('.kyla[data-valo]'))el.dataset.valo=satamanValo()
}
setInterval(vaihdaValo,60000);
document.addEventListener('visibilitychange',vaihdaValo);

// Kilpailussa jaetaan vain valittu tunnus ja tulos. Laitteen avain ei näy listalla.
// Palvelin ei ohjaa /wp-json-osoitteita WordPressille, siksi rest_route.
const KISA='/?rest_route=/kallo2/v2/kisa';
function kisaNimi(n){
 return ['Meri','Yö','Kulta','Huurre','Usva','Myrsky','Jää','Tuli'][n>>3]+['karhu','haukka','susi','kettu','korppi','peikko','ilves','kotka'][n%8]
}
function kisaViikko(pv){
 const d=new Date(pv);
 d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
 return d.toISOString().slice(0,10)
}
function viikkoPisteet(pv,pisteet){
 const alku=kisaViikko(pv);
 if(S.viikko?.alku!==alku)S.viikko={alku,paivat:{}};
 const v=S.viikko;
 v.paivat[pv]=Math.max(v.paivat[pv]||0,pisteet);
 if(!v.saatu&&Object.values(v.paivat).filter(n=>n>=15).length>=3){
  v.saatu=true;S.raha+=100;return 100
 }
 return 0
}
function kisaAvain(){
 const kentta='kallo2-odinin-avain';
 let a=localStorage.getItem(kentta);
 if(!a){
  a=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
  localStorage.setItem(kentta,a)
 }
 return a
}
function kisaTaulu(jakso='paiva',laheta=false,poista=false){
 const pv=paiva(),kierros=julkaistava?.pv===pv?julkaistava:null,tulos=S.paiva===pv?S.parasKulta:0;
 const viikonSaalis=S.viikko?.alku===kisaViikko(pv)?Object.values(S.viikko.paivat).filter(n=>n>=15).length:0;
 S.kisanimi??=Math.floor(Math.random()*64);S.kisakuva??=0;
 const valinnat={paiva:'Tänään',viikko:'Viikko',kaikki:'Kaikkien aikojen'};
 ikkuna(`<h2>Odinin koetus</h2><section class="kilpailu">
 <div class="jaksot">${Object.entries(valinnat).map(([k,n])=>`<button data-jakso="${k}" aria-pressed="${k===jakso}">${n}</button>`).join('')}</div>
 <p>${jakso==='viikko'?'Päiväennätysten summa · ma–su':'Paras kierros'} · 30 parasta</p>
 <div class="sijat" aria-live="polite">Haetaan tuloksia…</div>
 <div class="jaksot"><button data-kuva aria-label="Vaihda muotokuva">${pk(VJ[S.kisakuva])}</button><button data-nimi>${kisaNimi(S.kisanimi)} ↻</button></div>
 <p>Oma päiväennätys ${tulos} · ${viikonSaalis>=3?'Viikkopalkinto saatu':'15 kultaa kolmena päivänä → +100 kultaa ('+viikonSaalis+'/3)'}</p>
 ${kierros?'<button data-jaa>Julkaise kierros · '+kierros.pisteet+'</button><p>Palvelin tarkistaa laivan liikkeet. Nimi, kuva ja pisteet näkyvät muille.</p>':julkaistava?'<p>Päivä vaihtui. Pelaa uusi kierros tämän päivän listalle.</p>':''}
 <button class="go" data-pelaa>Pelaa · 15 sekuntia</button>
 <button data-koti>Kotisatamaan</button><button data-poista hidden>Poista tulokseni listoilta</button></section>`,e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-pelaa')){AANI.heraa();sulje();harjoittele(true);return}
  if(b.hasAttribute('data-koti')){sulje();koti();return}
  if(b.hasAttribute('data-poista')){if(b.dataset.varma)kisaTaulu(jakso,false,true);else{b.dataset.varma='1';b.textContent='Poistetaanko varmasti?'}return}
  if(b.hasAttribute('data-nimi'))S.kisanimi=(S.kisanimi+1)%64;
  if(b.hasAttribute('data-kuva'))S.kisakuva=(S.kisakuva+1)%VJ.length;
  if(b.hasAttribute('data-kuva')||b.hasAttribute('data-nimi')){
   tallenna();$('.kilpailu [data-nimi]').textContent=kisaNimi(S.kisanimi)+' ↻';
   $('.kilpailu [data-kuva]').innerHTML=pk(VJ[S.kisakuva]);return
  }
  if(b.dataset.jakso||b.hasAttribute('data-jaa'))kisaTaulu(b.dataset.jakso||jakso,b.hasAttribute('data-jaa'))
 });
 const lista=$('.sijat'),jaa=$('[data-jaa]');
 if(jaa)jaa.disabled=true;
 (async()=>{
  const ohjain=new AbortController(),aika=setTimeout(()=>ohjain.abort(),8000);
  try{
   const body={jakso,avain:kisaAvain()};
   if(laheta&&kierros)Object.assign(body,{...kierros,nimi:S.kisanimi,kuva:S.kisakuva});
   if(poista)body.poista=true;
   const r=await fetch(KISA,{method:'POST',headers:{'Content-Type':'application/json','X-Kallo':'2'},body:JSON.stringify(body),signal:ohjain.signal});
   // Jos vastaus katosi matkalla, tulos voi jo olla listalla. Haetaan silloin vain lista.
   if(r.status===400&&body.lippu&&kierros.yritetty){if(julkaistava===kierros)julkaistava=null;kisaTaulu(jakso);return}
   if(r.status===400){lista.textContent='Kierrosta ei voitu vahvistaa. Pelaa uusi kierros.';return}
   if(!r.ok)throw Error();
   const rivit=await r.json();if(!Array.isArray(rivit))throw Error();
   lista.replaceChildren();
   if(!rivit.length)lista.textContent='Ei vielä julkaistuja tuloksia.';
   for(const [sija,p,n,k,oma] of rivit){
    if(![sija,p,n,k].every(Number.isInteger)||!VJ[k]||n<0||n>63)continue;
    const div=document.createElement('div');div.className=oma?'minun':'';
    div.innerHTML=`<b>${sija}.</b>${pk(VJ[k])}<span>${kisaNimi(n)}${oma?' · sinä':''}</span><b>${p}</b>`;
    lista.append(div)
   }
   const pois=$('.kilpailu [data-poista]');if(pois)pois.hidden=!rivit.some(x=>x[4]);
   if(laheta&&jaa){if(julkaistava===kierros)julkaistava=null;jaa.textContent='Julkaistu ✓';jaa.dataset.valmis='1'}
  }catch{if(laheta&&kierros)kierros.yritetty=true;lista.textContent='Tulospalvelu ei ole käytettävissä. Oma ennätys säilyy laitteella.'}
  finally{clearTimeout(aika);if(jaa&&!jaa.dataset.valmis)jaa.disabled=false}
 })()
}
async function kierroslippu(b){
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),5000);
 try{
  const r=await fetch(KISA,{method:'POST',headers:{'Content-Type':'application/json','X-Kallo':'2'},body:JSON.stringify({avain:kisaAvain(),jakso:'paiva',aloita:true}),signal:stop.signal});
  if(!r.ok)return;
  const data=await r.json();
  if(data.pv===b.paiva&&data.lippu)b.lippu=data.lippu
 }catch{}finally{clearTimeout(timer);b.odottaa=false}
}
// 30 askelta sekunnissa, 400 × 700 pelialue kaikilla näytöillä.
function kilpailuAskel(b,dt){
 if(!G.liik||b.odottaa)return;
 b.aikaYli+=dt;
 while(b.aikaYli>=1/30&&!G.loppu){
  b.aikaYli-=1/30;
  const f=b.liikkeet.length,edellinen=b.y;
  G.x+=raja(Math.round(G.tx)-G.x,-24,24);
  b.y+=raja(raja(Math.round(G.ty*700/H),183,612)-b.y,-24,24);
  G.y=b.y*H/700;
  b.liikkeet.push(G.x*1000+b.y);
  b.aika=(449-f)/30;
  if(f<390&&20*f>=147*b.n){
   let x=Math.round(kolikkorata(b));
   if(++b.n%8===6){
    G.kiv.push({x,pommi:true,t:0,h:58});AANI.soi('varoitus');
    x=x<200?350:50
   }
   G.kiv.push({x,g:1,t:0,h:58})
  }
  for(const o of G.kiv){
   o.t+=1/30;o.h+=12;o.y=o.h*H/700;
   if(o.h>=b.y-16-Math.abs(edellinen-b.y)&&o.h<b.y+36&&Math.abs(G.x-o.x)<64){
    if(o.pommi){b.osumat++;b.aika=0;G.kiv=[];AANI.soi('pamaus');break}
    o.ok=true;purkaus(o.x,o.y-18,3,44,.32);G.kulta++;G.kei=.09;AANI.soi('kilahdus',G.kulta-b.alku)
   }
  }
  G.kiv=G.kiv.filter(o=>!o.ok&&o.h<730);
  if(!b.aika){
   G.loppu=1;if(!b.osumat)AANI.soi('aarre');
   julkaistava=b.lippu&&G.kulta>b.alku?{lippu:b.lippu,liikkeet:b.liikkeet,pv:b.paiva,pisteet:G.kulta-b.alku}:null;
   tulokset(b)
  }
 }
}
let julkaistava=null;

// ---------- Päivän tehtävät ja seitsemän päivän palkinnot ----------
// Palkinnot kasvavat kampanjan mukana: yksi yksikkö on noin yhden kartan saalis.
const kartanSaalis=()=>20+1.25*Math.min(S.voitot,50)**2,palkka=k=>Math.max(10,Math.round(kartanSaalis()*k/5)*5);
const tasotYht=()=>VJ.reduce((a,k)=>a+hl(k),0)+Object.keys(TAL).reduce((a,t)=>a+tal(t),0);
const TEHT={
 retket:{n:()=>3,t:n=>`Purjehdi ${n} retkeä`},
 voitot:{n:()=>2,t:n=>`Voita ${n} karttaa`},
 kaadot:{n:()=>60+Math.min(S.voitot,30)*4,t:n=>`Kaada ${n} hirviötä`},
 putki:{n:()=>S.voitot<8?5:8,t:n=>`Nappaa viikinki ${n} kertaa peräkkäin`},
 tahdet:{n:()=>1,t:()=>'Voita kartta kolmella tähdellä'},
 legenda:{n:()=>1,t:()=>'Yhdistä kaksi viikinkiä legendaksi'},
 pomo:{n:()=>1,t:()=>'Voita jokin päävastus'},
 kulta:{n:()=>palkka(2),t:n=>`Tuo satamaan ${n} kultaa`},
 koetus:{n:()=>15,t:n=>`Kerää ${n} kultaa Odinin koetuksessa`},
 tasot:{n:()=>4,t:n=>`Nosta viikinkien tai kylän tasoja ${n}`}
};
const paivatAuki=()=>S.voitot>=2&&!DEMO&&!harjoitusRannikko;
function paivat(){
 const pv=paiva();let p=S.paivat;
 // Laitteen kellon siirto taaksepäin ei avaa uusia tehtäviä.
 if(p&&p.pv>=pv)return p;
 // Valmiit mutta hakematta jääneet palkinnot eivät katoa yöllä.
 if(p){const v=p.lista.map((_,i)=>i).filter(i=>tehtValmis(p,i)&&!p.saatu[i]);for(const i of v){S.raha+=p.pal;p.saatu[i]=1}if(!p.bonus&&p.saatu.filter(Boolean).length===3)S.raha+=p.pal*2}
 const d=Math.floor(Date.parse(pv)/864e5),y=(l,i)=>l[i%l.length];
 const lista=[y(['retket','voitot','kaadot'],d),y(S.voitot<5?['putki','tahdet']:['putki','legenda','tahdet','pomo'],d),y(['kulta','koetus','tasot'],Math.floor(d/3))];
 // Tasotehtävää ei anneta, jos nostettavaa ei juuri ole.
 if(lista[2]==='tasot'&&auki().reduce((a,k)=>a+HMAX-hl(k),0)+Object.keys(TAL).reduce((a,t)=>a+TMAX-tal(t),0)<8)lista[2]='kulta';
 p=S.paivat={pv,lista,tav:lista.map(k=>TEHT[k].n()),nyt:[0,0,0],saatu:[0,0,0],bonus:0,pal:palkka(.5),tasot:tasotYht()};
 tallenna();return p
}
function tehtNyt(p,i){return Math.min(p.tav[i],p.lista[i]==='tasot'?Math.max(p.nyt[i],tasotYht()-p.tasot):p.nyt[i])}
function tehtValmis(p,i){return tehtNyt(p,i)>=p.tav[i]}
// Kirjaa edistymisen. paras=1: vain suurin kerralla saavutettu lasketaan.
function paivanKirjaus(k,n,paras){
 if(!paivatAuki())return 0;
 const p=paivat(),i=p.lista.indexOf(k);if(i<0||tehtValmis(p,i))return 0;
 p.nyt[i]=paras?Math.max(p.nyt[i],n):p.nyt[i]+n;return tehtValmis(p,i)?1:0
}
// Retki voi päättyä kahdesti, jos pelaaja jatkaa mainoksella. Silloin lasketaan vain erotus.
function paivanRetki(v,t,kul){
 if(!paivatAuki())return 0;
 const e=G.kirjattu||{kaadot:0,kul:0,r:0};let n=0;
 n+=paivanKirjaus('retket',e.r?0:1);n+=paivanKirjaus('kaadot',G.kaadot-e.kaadot);n+=paivanKirjaus('kulta',Math.max(0,kul-e.kul));
 n+=paivanKirjaus('putki',G.paras,1);n+=paivanKirjaus('legenda',G.mie.some(m=>m.ids.length>1)?1:0,1);
 if(v){n+=paivanKirjaus('voitot',1);n+=paivanKirjaus('tahdet',t===3?1:0,1);n+=paivanKirjaus('pomo',G.K.pv?1:0,1)}
 G.kirjattu={kaadot:G.kaadot,kul,r:1};return n
}
// Kierto etenee vain hakupäivinä, joten tauko ei nollaa sitä.
const KIERTO=[.4,.5,.6,.8,1,1.2,2.5];
const kiertoAuki=()=>!S.paluu||paiva()>S.paluu.pv,kiertoNyt=()=>(S.paluu?.n||0)%7;
function paivatOdottaa(){const p=paivat();return kiertoAuki()||p.lista.some((_,i)=>tehtValmis(p,i)&&!p.saatu[i])||(!p.bonus&&p.saatu.every(Boolean))}
function paivatRivi(){const p=paivat();return kiertoAuki()?'Päivän palkinto odottaa':p.bonus?'Kaikki tehty · uudet yöllä':p.lista.filter((_,i)=>tehtValmis(p,i)).length+' / 3 valmiina'}
function paivanIkkuna(viesti=''){
 const p=paivat(),hakea=kiertoAuki(),n=kiertoNyt(),haettu=hakea?n:n||(S.paluu?7:0),kolikko=x=>`<span class="kolikko"><img src="i_g.webp" alt="">+${x}</span>`;
 ikkuna(`<h2>Päivän palkinnot</h2><section class="paivat">
 <ol class="kierto">${KIERTO.map((k,i)=>`<li class="${i<haettu?'haettu':i===n&&hakea?'nyt':''}"><span>${i<6?'Päivä '+(i+1):'Aarre'}</span><i></i><b>${i<haettu?'✓':'+'+palkka(k)}</b></li>`).join('')}</ol>
 ${viesti?`<p class="palo" role="status">${viesti}</p>`:`<p>${hakea?(n===6?'Seitsemäs päivä: kultaa ja kaksi viikinkiä vahvistuu.':'Hae päivän palkinto.'):'Seuraava palkinto huomenna. Tauko ei katkaise kiertoa.'}</p>`}
 ${hakea?`<button class="go" data-hae="kierto">Hae ${kolikko(palkka(KIERTO[n]))}</button>`:''}
 <h3>Tehtävät</h3>
 ${p.lista.map((k,i)=>{const x=tehtNyt(p,i),v=tehtValmis(p,i);return `<div class="tehtava ${p.saatu[i]?'haettu':v?'valmis':''}"><div><span>${TEHT[k].t(p.tav[i])}</span><div class="mitta"><i style="width:${x/p.tav[i]*100}%"></i><b>${x} / ${p.tav[i]}</b></div></div>${p.saatu[i]?'<em>✓</em>':`<button data-hae="${i}" ${v?'class="go"':'disabled'}>${kolikko(p.pal)}</button>`}</div>`}).join('')}
 <div class="tehtava ${p.bonus?'haettu':p.saatu.every(Boolean)?'valmis':''}"><div><span>Kaikki kolme tehty</span></div>${p.bonus?'<em>✓</em>':`<button data-hae="bonus" ${p.saatu.every(Boolean)?'class="go"':'disabled'}>${kolikko(p.pal*2)}</button>`}</div>
 <p>Uudet tehtävät keskiyöllä.</p></section><button data-koti>Kotisatamaan</button>`,e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.hasAttribute('data-koti')){sulje();koti();return}
  const h=b.dataset.hae;let teksti='';
  // Päivä voi vaihtua ikkunan ollessa auki.
  if(paivat()!==p){paivanIkkuna('Päivä vaihtui. Tässä ovat uudet tehtävät.');return}
  if(h==='kierto'&&kiertoAuki()){
   const d=kiertoNyt(),s=palkka(KIERTO[d]);S.raha+=s;teksti='+'+s+' kultaa';
   if(d===6){const l=auki().slice().sort((a,b)=>hl(a)-hl(b)).filter(k=>hl(k)<HMAX).slice(0,2);for(const k of l)S.hah[k]=Math.min(HMAX,hl(k)+2);if(l.length)teksti+=' · '+l.map(k=>VII[k].n).join(' ja ')+' +2 tasoa'}
   S.paluu={n:(S.paluu?.n||0)+1,pv:paiva()}
  }else if(h==='bonus'&&!p.bonus&&p.saatu.every(Boolean)){p.bonus=1;S.raha+=p.pal*2;teksti='+'+p.pal*2+' kultaa. Hieno päivä!'}
  else if(p.lista[h]&&tehtValmis(p,h)&&!p.saatu[h]){p.saatu[h]=1;S.raha+=p.pal;teksti='+'+p.pal+' kultaa'}
  else return;
  tallenna();AANI.soi(h==='kierto'&&teksti.includes('tasoa')?'aarre':'raha');paivanIkkuna(teksti)
 })
}
