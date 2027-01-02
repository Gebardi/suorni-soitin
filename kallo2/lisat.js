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
 ikkuna('<h2>'+(b.kisa?'Odinin koetus':'Kultasade')+'</h2><p class="kes">Keräsit '+pisteet+' kultaa · Pommeja osui '+b.osumat+'</p>'+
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
  if(Math.abs(o.y-G.y)<25&&Math.abs(G.x-o.x)<lev()/2+12){o.y=H+60;anna(o.i)}
 }
 G.lahjat=G.lahjat.filter(o=>o.y<H+24);
}
function piirraLahjat(){
 c.save();c.textAlign='center';c.font='bold 20px sans-serif';
 for(const o of G.lahjat){
  pyo(o.x,o.y,17,'#193d3c','#ffc56b',3);c.fillStyle='#fff4d0';c.fillText(lahjat[o.i][1],o.x,o.y+7);
 }
 let x=25;c.font='bold 14px sans-serif';
 for(const i in G.edut)if(G.edut[i]>0){
  c.fillStyle='#122327ee';c.fillRect(x-23,YL,46,22);c.fillStyle='#ffe29a';c.fillText(lahjat[i][1]+' '+Math.ceil(G.edut[i]),x,YL+16);x+=48;
 }
 c.restore();
}
function hyokkaa(v){
 const vaihe=v.hp/v.max<.3?3:v.hp/v.max<.65?2:1;
 v.am=3.1-vaihe*.38;v.vuoro=(v.vuoro||0)+1;
 const ammu=(vx,vy,k=1,x=v.x,y=v.y+40)=>G.nuo.push({x,y,vx,vy,k,d:8+vaihe});
 const tahti=(G.x-v.x)*.42;
 switch(v.k){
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
 if(i<4||i%4!==1)return '';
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
