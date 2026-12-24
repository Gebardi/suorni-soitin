/* Äänet hiljenevät, kun peli jää taustalle */
{const A=window.Audio,all=new Set(),C=window.AudioContext,ctx=new Set();let was=[];
 window.Audio=function(...a){const e=new A(...a);all.add(e);return e};
 if(C)window.AudioContext=class extends C{constructor(...a){super(...a);ctx.add(this)}};
 document.addEventListener('visibilitychange',()=>{const v=document.querySelector('video');if(document.hidden){was=[...all,...(v?[v]:[])].filter(e=>!e.paused);was.forEach(e=>e.pause());ctx.forEach(c=>c.suspend())}else{ctx.forEach(c=>c.resume());was.forEach(e=>e.play().catch(()=>{}));was=[]}})}
/* Vain Android-sovelluksessa: puhelimen takaisin-nappi sulkee ensin kuplan tai ikkunan, sitten palaa karttaan ja lopuksi siirtää pelin taustalle */
{const App=window.Capacitor?.Plugins?.App,$=i=>document.getElementById(i),go=a=>{const b=document.createElement('button');b.dataset.a=a;b.hidden=true;document.body.append(b);b.click();b.remove()};
 App?.addListener('backButton',()=>{const d=$('dlg'),x=document.querySelector('#bub:not([hidden]) .xx');
  if($('intro')?.className.includes('on')&&!$('intro').className.includes('ti'))go('intro:9');
  else if(d?.open){if(window.game?.S?.t>0)go('close:1')}
  else if(x)x.click();
  else if($('nav-kartta')&&$('nav-kartta').getAttribute('aria-current')!=='true')go('tab:kartta');
  else App.minimizeApp()})}
/* Pelin päivitys: haetaan taustalla vain muuttuneet tiedostot. Uusi versio tulee käyttöön napista tai seuraavassa käynnistyksessä. */
{const U=window.Capacitor?.Plugins?.CapacitorUpdater,URL0='https://raw.githubusercontent.com/Gebardi/pohjolan-valtiaat-paivitys/main/',
 oma=+document.querySelector('meta[name=pv-versio]')?.content||0,muisti=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{}};
 /* Kuittaus vain, jos peli todella käynnistyi: muuten sovellus palaa itse edelliseen versioon */
 if(U&&window.game?.S)U.notifyAppReady().catch(()=>{});
 const palkki=b=>{const d=document.createElement('div');d.id='uusiv';d.setAttribute('role','status');
  d.style.cssText='position:fixed;left:12px;right:12px;top:12px;z-index:99;display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:10px;background:#1c2829;color:#f3ead6;border:1px solid #c9a24a;font:16px/1.3 "Alegreya Sans",sans-serif;box-shadow:0 6px 20px #0008';
  const t=document.createElement('span');t.textContent='Uusi versio pelistä on ladattu.';t.style.flex='1';
  const n=(x,f,p)=>{const e=document.createElement('button');e.textContent=x;e.style.cssText='font:inherit;min-height:44px;padding:0 14px;border-radius:8px;border:1px solid #c9a24a;color:'+(p?'#1c2829;background:#e0b95a;font-weight:700':'#f3ead6;background:none');e.onclick=f;return e};
  d.append(t,n('Myöhemmin',()=>d.remove()),n('Päivitä',()=>{try{const S=window.game.S;S.at=Date.now();localStorage.setItem('pohjan-valtiaat-1',JSON.stringify(S))}catch{}muisti('pv-koe',b.version.split('.')[2]);U.set({id:b.id}).catch(()=>d.remove())},1));
  /* alkuvideon tai avoimen ikkunan päälle ei tulla */
  const nayta=()=>document.getElementById('intro')?.className.includes('on')||document.getElementById('dlg')?.open?setTimeout(nayta,1500):document.body.append(d);nayta()};
 const hae=async()=>{try{
  const r=await fetch(URL0+'paivitys.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const m=await r.json(),v='1.0.'+m.versio;
  if(!(m.versio>oma)||m.kuori>1||+muisti('pv-koe')>=m.versio)return; /* pv-koe: jo kokeiltu ja palautettu */
  let b=(await U.list()).bundles.find(x=>x.version===v&&['success','pending'].includes(x.status));
  if(!b){const [k,n]=(muisti('pv-yritys')||'').split(':');if(+k===m.versio&&+n>=3)return;muisti('pv-yritys',m.versio+':'+(+k===m.versio?+n+1:1));
   b=await U.download({url:URL0+'paivitys.json',version:v,manifest:m.tiedostot.map(([f,h])=>({file_name:f,file_hash:h,download_url:m.suora?URL0+f+'?v='+h.slice(0,12):URL0+'t/'+h}))})}
  palkki(b)}catch(e){console.log('Päivitystä ei saatu: '+(e?.message||e))}};
 /* Edellisellä kerralla ladattu versio käyttöön heti käynnistyksessä, kerran kokeillen */
 if(U)U.list().then(({bundles})=>{const n=x=>+x.version.split('.')[2]||0,b=bundles.filter(x=>x.id!=='builtin'&&['success','pending'].includes(x.status)&&n(x)>oma&&n(x)>+(muisti('pv-koe')||0)).sort((a,b)=>n(b)-n(a))[0];
  if(b&&window.game?.S){muisti('pv-koe',n(b));return U.set({id:b.id})}setTimeout(hae,3000)}).catch(()=>setTimeout(hae,3000))}
