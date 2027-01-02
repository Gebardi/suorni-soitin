/* Mainokset, peli omaksi ja arvostelupyyntö. Kaikki kaupan asiat ovat vain tässä tiedostossa: sovelluksessa (SILTA) paikkamerkkien tilalla ovat AdMob, kaupan osto ja kaupan oma arvosteluikkuna.
   Verkkoversiossa (julkaise.py asettaa KALLO_NETTI) mitään näistä ei näy. Ostos on omassa avaimessaan, joten "Aloita alusta" ei poista sitä. */
'use strict';
const KAUPPA=(()=>{
 const OA=window.SILTA?'kallo-ostos':'kallo-testi2-ostos',HINTA='3,99 €',PAALLA=!window.KALLO_NETTI,EKA=6,VALI=3,TAUKO=180e3,ARV=120*864e5;let viim=0;
 const oma=()=>{try{return localStorage.getItem(OA)==='1'}catch{return false}},aseta=x=>{try{x?localStorage.setItem(OA,'1'):localStorage.removeItem(OA)}catch{}};
 const levy=document.createElement('div');levy.id='mainos';levy.hidden=true;document.body.append(levy);
 const nayta=(h,f)=>{levy.innerHTML=`<div>${h}</div>`;levy.hidden=false;levy.onclick=e=>{const a=e.target.closest('[data-m]')?.dataset.m;if(a)f(a)}},pois=()=>{levy.hidden=true;levy.innerHTML='';levy.onclick=null};
 /* Paikkamerkki. etu: vapaaehtoinen mainos, josta saa edun vain loppuun asti katsomalla */
 const paikka=etu=>new Promise(ok=>{let s=5,k=0;const p=()=>nayta(`<small>Testi</small><h2>Mainospaikka</h2><p>${etu?'Tässä näkyy vapaaehtoinen mainos.':'Tässä näkyy mainos karttojen välissä.'}</p>${s?`<p>${etu?'Etu':'Voit jatkaa'} ${s} s päästä</p>`:''}${etu?s?'<button data-m="ei">Luovu edusta</button>':'<button class="go" data-m="on">Ota etu</button>':`${s?'':'<button class="go" data-m="on">Jatka</button>'}<button data-m="osta">Poista mainokset</button>`}`,a=>{clearInterval(k);pois();viim=Date.now();S.ml=0;tallenna();if(a==='osta')ikk(()=>ok(true));else ok(a==='on')});p();k=setInterval(()=>{s--;p();if(!s)clearInterval(k)},1000)});
 /* Sovelluksessa oikea mainos. Jos mainosta ei ole, etua ei saa, mutta karttojen välissä peli jatkuu heti. */
 async function mainos(etu){if(!window.SILTA)return paikka(etu);const t=await SILTA.mainos(etu);if(t===null){if(etu)await new Promise(ok=>nayta('<h2>Ei mainosta juuri nyt</h2><p>Kokeile hetken päästä uudelleen.</p><button data-m="on">Selvä</button>',()=>{pois();ok()}));return !etu}viim=Date.now();S.ml=0;tallenna();return t}
 /* Omistaja saa edut katsomatta mainosta */
 const etu=()=>oma()?Promise.resolve(true):mainos(1);
 /* Arvostelu ensimmäisen kerran voitetun päävastuksen voittoikkunan päälle. Sovelluksessa kaupan oma ikkuna, muualla paikkamerkki. Pelistä ei saa kysyä ensin, tykkääkö pelaaja, eikä arvostelusta saa antaa palkintoa. */
 let kysytty=0;
 const arvostele=()=>{S.arv=Date.now();tallenna();kysytty=1;if(window.SILTA)return SILTA.arvostele();nayta(`<small>Testi: tässä näkyy kaupan oma ikkuna</small><h2>Arvostele Kallo edellä</h2><div class="arv">${[1,2,3,4,5].map(i=>`<button data-m="${i}" aria-label="${i} tähteä">★</button>`).join('')}</div><button data-m="ei">Ei nyt</button>`,pois)};
 const voitettu=()=>{kysytty=0;if(PAALLA&&Date.now()-(S.arv||0)>ARV)setTimeout(()=>{if(G?.loppu)arvostele()},1300)};
 /* Kartan jälkeen, ennen seuraavaa: joka kolmas kerta mainos, ei samalla kertaa arvostelun kanssa */
 async function vali(){if(!PAALLA)return;S.ml=(S.ml||0)+1;tallenna();const a=kysytty;kysytty=0;if(!a&&!oma()&&S.pelit>=EKA&&S.ml>=VALI&&Date.now()-viim>TAUKO)await mainos(0)}
 const EDUT='<ul class="hyva"><li>Ei mainoksia karttojen välissä</li><li>Mainosten edut heti ilman katsomista</li></ul>';
 /* Sovelluksessa hinta, osto ja palautus tulevat kaupasta, muualla testiostos */
 function ikk(f,viesti=''){if(window.SILTA)return ikkS(f,viesti);const o=oma();ikkuna(`<h2>${o?'Peli on omasi':'Peli omaksi'}</h2><p class="kes">${o?'Kiitos tuesta! Mainoksia ei näytetä, ja saat edut heti.':'Yksi maksu, ei tilausta.'}</p>${o?'<button data-a="peru">Peru testiostos</button>':EDUT+`<button class="go iso" data-a="osta">Osta ${HINTA}</button><button data-a="pal">Palauta ostos</button>`}<button data-a="x">${o?'Sulje':'Ei nyt'}</button><p class="dim kes pieni">Testi: oikeaa rahaa ei veloiteta.</p>`,e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='x'){sulje();f&&f()}else if(a==='pal')document.querySelector('.taulu .pieni').textContent='Aiempaa ostosta ei löytynyt.';else{aseta(a==='osta');AANI.soi(a==='osta'?'legenda':'nappi');ikk(f)}})}
 let hinta=null;
 function ikkS(f,viesti){const o=oma();let kesken=0;ikkuna(`<h2>${o?'Peli on omasi':'Peli omaksi'}</h2><p class="kes">${o?'Kiitos tuesta! Mainoksia ei näytetä, ja saat edut heti.':'Yksi maksu, ei tilausta.'}</p>${o?'':EDUT+`<button class="go iso" data-a="osta" ${hinta?'':'disabled'}>${hinta?'Osta '+hinta:'Haetaan hintaa'}</button><button data-a="pal">Palauta ostos</button>`}<button data-a="x">${o?'Sulje':'Ei nyt'}</button><p class="dim kes pieni" role="status">${viesti}</p>`,async e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a||kesken)return;if(a==='x'){sulje();f&&f();return}
   kesken=1;const t=taulu();t.pieni.textContent=a==='osta'?'Avataan kauppaa.':'Etsitään ostosta.';let r,v='';
   if(a==='osta'){r=await SILTA.kauppa.osta();v={on:'',peru:'',odottaa:'Ostos odottaa hyväksyntää. Peli muuttuu omaksesi, kun se on hyväksytty.',vika:'Osto ei onnistunut. Kokeile hetken päästä uudelleen.'}[r];if(r==='on')aseta(1)}
   else{r=await SILTA.kauppa.palauta();if(r)aseta(1);v=r?'':r===null?'Kauppaan ei saada yhteyttä juuri nyt.':'Aiempaa ostosta ei löytynyt.'}
   if(oma())AANI.soi('legenda');SILTA.kopioi();if(t.on())ikk(f,v)});
  if(!o&&!hinta){const t=taulu();SILTA.kauppa.hinta().then(h=>{hinta=h||null;const b=t.on()&&t.e.querySelector('[data-a=osta]');if(!b)return;if(h){b.disabled=false;b.textContent='Osta '+h}else{b.textContent='Osta';if(!kesken)t.pieni.textContent='Kauppaan ei saada yhteyttä juuri nyt.'}})}}
 /* Juuri avattu ikkuna: on() kertoo, onko se vielä sama */
 const taulu=()=>{const e=document.querySelector('.taulu'),pieni=e.querySelector('.pieni');return{e,pieni,on:()=>pieni.isConnected&&!document.querySelector('#ikkuna').hidden}};
 /* Käynnistyksessä omistus kaupalta. null: ei yhteyttä, silloin puhelimen oma tieto pitää. */
 const paivita=x=>{if(x===null||x===oma())return;aseta(x);SILTA.kopioi();if(!x)SILTA.valmis()};
 const valmis=()=>{if(!PAALLA||!window.SILTA)return;if(!oma())SILTA.valmis();SILTA.kauppa.kuuntele(paivita);SILTA.kauppa.omistaa().then(paivita)};
 return{etu,vali,voitettu,valmis,auki:()=>!levy.hidden,ikk,oma,PAALLA,HINTA,etuja:()=>PAALLA&&S.pelit>=3,merkki:()=>oma()?'Etusi':'▶ Katso mainos'}})();
