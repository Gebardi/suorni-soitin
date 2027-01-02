/* Suorni Games -logo alkuesittelyyn */
'use strict';
const SGL=()=>{const im=(k,x,y,w,h,c)=>`<g class="so ${c}"><image href="sg_${k}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`,kv=im('kirves',165,140,424,398,'s2');
 return`<svg viewBox="-60 -40 920 924" role="img" aria-label="Suorni Games"><defs><radialGradient id="sgh"><stop stop-color="#ffcf7a" stop-opacity=".9"/><stop offset=".45" stop-color="#ff8a2a" stop-opacity=".35"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient><linearGradient id="sgk"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff3c8" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="sgc"><rect x="28" y="620" width="744" height="196" rx="8"/></clipPath></defs>
 <circle class="sh" cx="400" cy="380" r="440" fill="url(#sgh)"/><g class="st1">${im('kilpi',52,29,697,702,'s1')}${kv}<g transform="translate(800 0) scale(-1 1)">${kv.replace('s2','s2 s3')}</g><circle class="sv" cx="400" cy="400" r="330" fill="url(#sgh)"/>${im('korppi',131,293,538,281,'s4')}${im('lankku',24,616,752,204,'s5')}
 <g clip-path="url(#sgc)"><rect class="sk" x="-160" y="600" width="150" height="240" fill="url(#sgk)"/></g></g></svg>`};
/* Päävastuksen merkki kartan polulla */
