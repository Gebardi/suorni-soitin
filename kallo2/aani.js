/* Äänet. Tehosteissa yhdistyvät ääninäytteet ja synteesi. iPhone sallii äänen vasta ensimmäisen kosketuksen jälkeen: herää(). */
'use strict';
const AANI=(()=>{
 let ac,mg,fx,koh,fan,odota=0,nyt='';const rad={};
 const AS=window.SILTA?'kallo-asetukset':'kallo-testi2-asetukset';let as={m:1,t:1,h:1};try{as={...as,...JSON.parse(localStorage.getItem(AS)||'{}')}}catch{}
 const naytteet={},tasot={pedot:1,telakka:1,tykki:.68,salama:.64,railo:.95,tyrsky:.82};
 const lataaTehosteet=()=>Object.keys(tasot).forEach(async k=>{
  try{
   const r=await fetch(k+'.mp3');
   if(r.ok)naytteet[k]=await ac.decodeAudioData(await r.arrayBuffer());
  }catch{} // Synteettinen varaääni toimii myös verkkokatkon aikana.
 });
 const heraa=()=>{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();mg=ac.createGain();mg.gain.value=.5*as.m;mg.connect(ac.destination);fx=ac.createGain();fx.gain.value=.55*as.t;fx.connect(ac.destination);lataaTehosteet();
   koh=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=koh.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(!hb)puraH();if(ac.state!=='running')ac.resume().catch(()=>{})};
 const lataa=fetch('suorni.mp3').then(r=>r.arrayBuffer()).catch(()=>null);
 const fanfaari=async()=>{const b=await lataa;if(!ac||!b||!as.m)return;try{fan??=await ac.decodeAudioData(b)}catch{return}const n=ac.createBufferSource(),v=ac.createGain();v.gain.value=.2;n.buffer=fan;n.connect(v);v.connect(ac.destination);odota=n;n.start()};
 /* Hahmojen huudot: yksi tiedosto, josta soitetaan pätkä. HUU: hahmon pätkät [alku, kesto]. Ei koskaan kahta päällekkäin eikä samaa peräkkäin, ja tavallisten huutojen väliin jää aikaa. */
 const lataaH=fetch('huudot.mp3').then(r=>r.arrayBuffer()).catch(()=>null);let hb=null,hloppu=0,hvii='';
 const puraH=async()=>{const b=await lataaH;if(b&&ac&&!hb)try{hb=await ac.decodeAudioData(b)}catch{}};
 const huuda=(k,n=-1,heti=0)=>{const l=typeof HUU!=='undefined'&&HUU[k];if(!l||!hb||!as.h||window.nopea||ac.state!=='running')return;const t=ac.currentTime;if(t<hloppu+(heti?0:7))return;if(n<0){do n=Math.random()*l.length|0;while(l.length>1&&k+n===hvii)}hvii=k+n;const[a,d]=l[n],s=ac.createBufferSource(),v=ac.createGain();v.gain.value=.58;s.buffer=hb;s.connect(v);v.connect(ac.destination);s.start(0,a,d);hloppu=t+d};
 const hiljaa=()=>{try{odota&&odota.stop()}catch{}odota=0};
 const sav=(f,t,l,v=.3,ty='triangle',f2)=>{const o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+t;o.type=ty;o.frequency.setValueAtTime(f,a);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a+l);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.008);g.gain.exponentialRampToValueAtTime(.001,a+l);o.connect(g);g.connect(fx);o.start(a);o.stop(a+l+.02)};
 const kohi=(t,l,v,f,q=1,ty='bandpass')=>{const n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),a=ac.currentTime+t;n.buffer=koh;b.type=ty;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.001,a+l);n.connect(b);b.connect(g);g.connect(fx);n.start(a,Math.random()*.5);n.stop(a+l)};
 const F={jousi(){kohi(0,.085,.09,2600);sav(580,0,.1,.07,"triangle",145)},ranta(){kohi(0,.46,.12,560);sav(143,.11,.21,.17,"triangle",68)},pamaus(){kohi(0,.27,.39,840,.6);sav(145,0,.24,.29,"triangle",33)},varoitus(){kohi(0,.21,.08,3800)},
  nappi(){sav(300,0,.06,.16,'sine',200)},ok(){sav(520,0,.14,.18)},heitto(){kohi(0,.12,.16,900,1.2);sav(240,0,.09,.07,'sine',420)},
  osuma(){sav(150+Math.random()*60,0,.07,.22,'triangle',70);kohi(0,.04,.25,1500)},kova(){sav(110,0,.16,.4,'sine',45);kohi(0,.1,.45,700)},
  tuho(){kohi(0,.16,.35,500);sav(190,0,.14,.16,'square',60)},nappaus(n){sav(440*Math.pow(1.06,Math.min(n||0,14)),0,.1,.2);sav(880*Math.pow(1.06,Math.min(n||0,14)),.03,.1,.1)},
  loiske(){kohi(0,.25,.2,1300,.7);kohi(.05,.2,.12,600)},auh(){sav(220,0,.22,.35,'sawtooth',70);kohi(0,.2,.5,300)},riimu(){sav(1250+Math.random()*300,0,.06,.05,'sine')},aarre(){for(let i=0;i<5;i++)sav(1200+Math.random()*1600,i*.044,.16,.065)},kilahdus(n){sav(1420+n%5*60,0,.07,.07);sav(2840,.018,.12,.04)},raha(){sav(1500+Math.random()*250,0,.09,.1);sav(2100,.045,.16,.08)},
  taso(){[523,659,784,1047].forEach((f,i)=>sav(f,i*.06,.22,.18))},valinta(){sav(660,0,.12,.2);sav(990,.08,.2,.2)},salama(){kohi(0,.12,.3,4500,.6,'highpass');sav(900,0,.1,.1,'sawtooth',120)},rajah(){sav(90,0,.4,.6,'sine',28);kohi(0,.4,.7,260,.6)},
  torvi(){sav(147,0,.9,.3,'sawtooth',150);sav(220,.05,.85,.16,'sawtooth',222)},legenda(){[392,523,659,784,1047,1319].forEach((f,i)=>sav(f,i*.09,.5,.2));sav(98,0,.9,.4,'sine',49)},voitto(){[523,659,784,1047,784,1047].forEach((f,i)=>sav(f,i*.13,.35,.22))},havio(){[330,294,247,196].forEach((f,i)=>sav(f,i*.18,.4,.2))}};
 const vali={salama:.22,railo:.6,tyrsky:2,osuma:.09,kova:.11,tuho:.15,riimu:.1,auh:.22};
 const vii={};
 const soi=(k,n)=>{
  if(!(ac&&as.t&&ac.state==='running'))return;
  const t=ac.currentTime;
  if(t-(vii[k]??-Infinity)<(vali[k]??.04))return;
  vii[k]=t;
  if(!naytteet[k]){
   if(k==='telakka')return F.ok();
   if(k==='tykki'||k==='railo')return F.pamaus();
   if(k==='tyrsky')return F.loiske();
   return F[k]?.(n)
  }
  const s=ac.createBufferSource(),g=ac.createGain();
  s.buffer=naytteet[k];g.gain.value=tasot[k];s.connect(g);g.connect(fx);if(k==="pedot"){// Tasoerojen tasaus kolmen sekunnin näytteissä.
   g.gain.value=[.52,.7,.85,1,.75,.66,1.35,5,2.8,.8,.8,1.6,1.5][n]||1;
   s.start(0,n*3,2.7);g.gain.setTargetAtTime(0,t+2.35,.07)}else s.start();
 };
 // Vain viimeisin päävastusteema pidetään valmiina. Toisto käyttää
 // kosketuksella avattua äänikontekstia myös puhelimella.
 let teema='',lataus,soitin,pyynto=0;
 function valmistele(k){
  if(!ac)return;
  if(teema!==k){
   teema=k;
   lataus=fetch(k+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).catch(()=>{
    if(teema===k)teema='';
    return null
   })
  }
  return lataus
 }
 const musiikki=async k=>{
  if(!ac)return;
  const id=++pyynto;
  if(k===nyt)return;
  const p=k.startsWith('pomo-');
  const buffer=p?await valmistele(k):null;
  if(id!==pyynto)return;
  if(p&&!buffer)return;
  if(soitin){soitin.stop();soitin.disconnect();soitin=null}
  const v=rad[nyt];nyt=k;if(v){v.g.gain.setTargetAtTime(0,ac.currentTime,.4);setTimeout(()=>nyt!==v.k&&v.a.pause(),1600)}if(!k)return;
  if(buffer){
   soitin=ac.createBufferSource();soitin.buffer=buffer;soitin.loop=true;
   soitin.connect(mg);soitin.start();return
  }
  let r=rad[k];if(!r){const a=new Audio(k+'.mp3');a.loop=true;const g=ac.createGain();g.gain.value=0;ac.createMediaElementSource(a).connect(g);g.connect(mg);r=rad[k]={a,g,k}}if(as.m)r.a.play().catch(()=>{});r.g.gain.setTargetAtTime(1,ac.currentTime+.1,.8)};
 const aseta=(k,v)=>{as[k]=v;try{localStorage.setItem(AS,JSON.stringify(as))}catch{}if(!ac)return;mg.gain.value=.5*as.m;fx.gain.value=.55*as.t;const r=rad[nyt];if(k==='m'&&r)v?r.a.play().catch(()=>{}):r.a.pause()};
 document.addEventListener('visibilitychange',()=>{if(!ac)return;const r=rad[nyt];if(document.hidden){r?.a.pause();ac.suspend()}else{ac.resume();if(as.m)r?.a.play().catch(()=>{})}});
 return{valmistele,huuda,heraa,fanfaari,hiljaa,soi,musiikki,aseta,as}})();
