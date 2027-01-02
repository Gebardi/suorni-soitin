/* Pelin sisältö taulukoina */
'use strict';
/* Viikingit. Järjestys on sama kuin kuvassa paat.webp, joten lisää uudet vain loppuun.
   n nimi, c väri, e etuliite ja s sana legendan nimeen, t selitys */
const VII={
 pekka:{n:'Pekka',c:'#e0703a',e:'Järisyttävä',s:'Jyrä',t:'Isku tärähtää myös lähellä oleviin.'},
 tuure:{n:'Tuure',c:'#ff8a2a',e:'Tulinen',s:'Roihu',t:'Sytyttää vihollisen palamaan.'},
 taisto:{n:'Taisto',c:'#7fd0f5',e:'Jäinen',s:'Routa',t:'Jäädyttää vihollisen paikoilleen.'},
 lempi:{n:'Lempi',c:'#c58be0',e:'Villainen',s:'Kerä',t:'Osumasta sinkoaa lankakeriä.'},
 nuutti:{n:'Nuutti',c:'#9aa3a0',e:'Viuhuva',s:'Varjo',t:'Lentää vihollisten läpi.'},
 selma:{n:'Selma',c:'#ffe35a',e:'Salamoiva',s:'Ukkonen',t:'Salama hyppää vihollisesta toiseen.'},
 eero:{n:'Eero',c:'#8fdc6a',e:'Laulava',s:'Sävel',t:'Kaartaa hieman edessä olevaa vihollista kohti ensimmäiseen osumaan asti.'},
 manu:{n:'Manu',c:'#f2c14a',e:'Vaahtoava',s:'Kolpakko',t:'Jättää jälkeensä syövyttävää vaahtoa.'},
 irma:{n:'Irma',c:'#ff8fa0',e:'Lempeä',s:'Kauha',t:'Joka viides osuma korjaa laivaa.'},
 ylermi:{n:'Ylermi',c:'#ffd98a',e:'Kultainen',s:'Hurmuri',t:'Tekee usein kolminkertaisen osuman.'}
};
const VJ=Object.keys(VII);
/* Alussa valitaan yksi kolmesta. Uusi viikinki liittyy, kun näin monta karttaa on voitettu. */
const ALKU=['pekka','tuure','lempi'],AVA=[1,2,4,6,8,11,14,17,20];
const legN=(a,b)=>`${VII[a].e} ${VII[b].s}`;
/* Riimut: vaikuttavat koko retken ajan, enintään kolme tasoa */
const RII={
 voima:{n:'Kovat kallot',t:'Osumat kovempia'},vauhti:{n:'Myötätuuli',t:'Lento nopeampi'},kilvet:{n:'Lisää kilpiä',t:'Laiva levenee'},
 uinti:{n:'Uimakoulu',t:'Uinti nopeampi'},karjaisu:{n:'Sotahuuto',t:'Napattu iskee kovempaa'},keitto:{n:'Hernekeitto',t:'Laiva korjataan'},
 ahneus:{n:'Ahneus',t:'Enemmän kultaa'},halla:{n:'Halla',t:'Hirviöt hitaampia'},onni:{n:'Neliapila',t:'Enemmän täysosumia'}
};
/* Viholliset: h kesto, d vahinko laivalle, x riimukiviä, w leveys ruutuina */
const VIH={draugr:{h:1,d:9,x:1},kova:{h:2.2,d:13,x:2},susi:{h:.7,d:10,x:1,v:1.7},kilpi:{h:1.3,d:10,x:2},jousi:{h:1,d:8,x:2},peikko:{h:7,d:28,x:7,w:2},jaa:{h:2.4,d:6,x:1},tynnyri:{h:.6,d:12,x:1},arkku:{h:3,d:0,x:2}};
/* Maailmat. Jokaisessa on kolme tavallista karttaa ja neljäs, jossa on päävastus. v hirviöiden painot, p päävastus, c veden värit [ylä, ala, reuna], a alustan numero kuvassa esineet.webp, taustana vesi0-vesi5.webp */
const RET=[
 {n:'Usvavuono',c:['#2d5a68','#16323f','#22372f'],a:4,p:'jatti',v:{draugr:10,jaa:2,tynnyri:1.5,arkku:.5}},
 {n:'Susisaaret',c:['#4a5f78','#1d2c40','#39424c'],a:4,p:'fenrir',v:{draugr:8,susi:4,tynnyri:1.5,peikko:.8,arkku:.5}},
 {n:'Jäämeri',c:['#5f9db8','#235a78','#b8d4e0'],a:5,p:'kaarme',v:{draugr:7,jaa:4,kilpi:3,peikko:.8,susi:1.5,arkku:.5}},
 {n:'Peikkosuo',c:['#4c5d33','#232f1c','#2a3018'],a:6,p:'peikkoemo',v:{draugr:4,kova:4,peikko:2.2,jousi:2,tynnyri:2,arkku:.5}},
 {n:'Tulivuoren ranta',c:['#7a3a2a','#2e1614','#1d1210'],a:7,p:'tulijatti',v:{kova:7,susi:3,kilpi:2.5,jousi:2,tynnyri:3,peikko:1.2,arkku:.5}},
 {n:'Helin portti',c:['#4a3568','#1a1230','#120c1e'],a:8,p:'hel',v:{kova:7,kilpi:3,jousi:3,susi:3,peikko:2,jaa:1,tynnyri:1.5,arkku:.6}},
 {n:'Hylkyrannikko',c:['#3b575c','#07252f','#473222'],a:4,p:'jaarli',v:{draugr:4,kilpi:2,tynnyri:2,jousi:1}},
 {n:'Myrskysalmi',c:['#2d4876','#0c2442','#324763'],a:5,p:'meri',v:{draugr:5,kilpi:2,jousi:1}},
 {n:'Jäävaltakunta',c:['#84bacc','#103b47','#99cace'],a:5,p:'routa',v:{jaa:4,susi:2}}
];
/* Päävastusten nimet samassa järjestyksessä kuin kuvassa pomot.webp */
const PMO={jatti:'Jotunin kuningas',fenrir:'Fenrir',kaarme:'Merikäärme',peikkoemo:'Peikkoemo',tulijatti:'Tulijätti',hel:'Hel',jaarli:'Hylkyjaarli',meri:'Merenvartija',routa:'Routahammas'},PMJ=Object.keys(PMO);
/* Kotiranta: pysyvät parannukset. h hinta alussa, kuvat k0-k3 vaihtuvat joka kolmas taso */
const TAL={kasarmi:{n:'Harjoitustupa',h:30,t:l=>`Voima +${l*8} %`},muuri:{n:'Veistämö',k:'saha',h:25,t:l=>`Laivan kesto +${l*12}`},paja:{n:'Kypäräpaja',h:35,t:l=>`Nappaus +${l*7} %`},tori:{n:'Tori',h:40,t:l=>`Kulta +${l*10} %`},koulu:{n:'Riimukoulu',h:40,t:l=>`Riimut +${l*5} %`},talo:{n:'Juhlasali',h:120,t:l=>`Alkuapuja ${1+Math.floor(l/3)}`}};
/* Kartta i: maailma, osa 0-3, a pituus sekunteina, h hirviöiden kestävyys */
const KAR=i=>{const m=Math.floor(i/4),o=i%4,L=RET[m%RET.length],pv=o===3||i===KARTTOJA-1;return{L,m,o,pv,a:m>=11?[61,68,71,74][o]:m===9||m===10?[60,65,68,74][o]:L.p==='routa'?[62,66,70,76][o]:L.p==='meri'?[62,66,72,76][o]:L.p==='jaarli'?[62,66,72,78][o]:pv?Math.min(110,60+m*10):Math.min(80,45+m*5+o*4),h:(.62+.42*i+.035*i*i)*(pv?1.15:1),v:i===0?{draugr:12,arkku:.4}:i===1?{draugr:10,tynnyri:1.5,arkku:.4}:L.v}};
const TMAX=12,THIN=(k,l)=>Math.round(TAL[k].h*Math.pow(1.48,l)/5)*5;
/* Hahmojen pysyvät tasot. Tasolla 10 ja 20 hahmo tulee retkelle jo valmiiksi vahvempana. */
const HMAX=50,HHIN=l=>Math.round(18*Math.pow(1.17,l-1)/2)*2;
/* Huudot tiedostossa huudot.mp3: [alku, kesto] sekunteina. kertoja: legenda, päävastus, voitto, häviö */
const HUU={pekka:[[0.0,1.093],[1.293,1.933],[3.426,1.35]],tuure:[[4.976,0.943],[6.119,0.963],[7.281,0.873]],taisto:[[8.354,0.883],[9.437,1.343],[10.98,1.503]],lempi:[[12.683,1.083],[13.966,2.403],[16.569,1.381]],nuutti:[[18.15,1.403],[19.753,1.273],[21.226,0.723]],selma:[[22.149,1.753],[24.101,2.003],[26.304,1.17]],eero:[[27.674,1.873],[29.747,1.363],[31.31,2.175]],manu:[[33.685,1.083],[34.968,1.873],[37.041,1.333]],irma:[[38.573,1.583],[40.356,1.093],[41.649,1.003]],ylermi:[[42.852,1.023],[44.075,2.283],[46.558,1.233]],kertoja:[[47.991,1.973],[50.163,1.143],[51.506,1.893],[53.599,0.968]]};

// Hylkyrannikon neljä karttaa, rivit ylhäältä alas.
const HYLKY=[
 ['Kilpisaarto','Kierrä kilvet laitojen kautta.',['.d.a.d.','..t.t..','.kk.kk.','d..s..d','.k.d.k.','..tkt..']],
 ['Ruutisalmi','Sytytä tynnyriketju keskeltä.',['.j...j.','d.tat.d','.tt.tt.','..ktk..','s.....s','.tdtdt.']],
 ['Kääntöväylä','Tähtää liikkuvan muurin aukkoon.',['..j.j..','.k.k.k.','d..a..d','..ktk..','.s...s.','.kk.kk.']],
 ['Jaarlin hauta','Riko suojakilvet ennen uutta salvaa.',['.j...d.','..ptp..','k..a..k','.t...t.','d..k..d','..s.s..']]
];
const HY_LAJI={i:'jaa',d:'draugr',k:'kilpi',s:'susi',a:'arkku',j:'jousi',t:'tynnyri',p:'kova'};

// Järjestys vastaa rannikon-vaki.webp:n yhdeksää ruutua.
const LAJIT={
 mursu:['Mursu',1.45,12,.89,'keinuu', 'Keinuu hitaasti sivuille.'],
 korppi:['Yökorppi',.82,9,1.3,'liito','Liitää laidalta toiselle.'],
 huurre:['Huurrejätti',2.45,17,.74,'','Kestää monta osumaa. Kartasta 10 alkaen seuraa laivaa.'],
 konna:['Suokonna',1.2,11,.95,'loikka','Loikkaa sivuun lyhyin hypyin.'],
 kekale:['Hiilivahti',1.85,14,.86,'','Ampuu palavia kekäleitä.'],
 haamu:['Kalmanhenki',1.25,12,1.08,'liito','Vaeltaa poikittain.'],
 rosvo:['Hylkyrosvo',1.25,11,1,'keinuu','Väistelee ja ampuu kaksi nuolta viuhkana Hylkyrannikolta alkaen.'],
 rapu:['Rautarapu',1.7,13,.85,'loikka','Väistää sivuttain panssarinsa suojassa.'],
 karju:['Metsäkarju',1.12,12,1.35,'ryntays','Pysähtyy ennen rynnäkköä.']
};
const LAJITJ=Object.keys(LAJIT);
for(const [k,[,h,d,v]] of Object.entries(LAJIT))VIH[k]={h,d,v,x:1};
const PARVET=[
 ['mursu','rapu','korppi','mursu'],
 ['karju','korppi','mursu','karju'],
 ['huurre','mursu','rapu','huurre'],
 ['konna','karju','korppi','konna'],
 ['kekale','rapu','karju','kekale'],
 ['haamu','korppi','konna','haamu'],
 ['rosvo','rapu','haamu','rosvo'],['korppi','mursu','huurre','haamu'],['mursu','korppi','huurre','mursu']
];
function lajit(i){
 const a=PARVET[Math.floor(i/4)%PARVET.length],j=i%4;
 return [a[j],a[(j+1)%3]];
}
const VAHVAT={
 pekka:['rapu','huurre','kova','jatti','routa'],tuure:['mursu','huurre','jaa','kaarme','routa'],
 taisto:['kekale','karju','susi','tulijatti'],lempi:['korppi','konna','susi','fenrir'],
 nuutti:['rapu','rosvo','kilpi','jaarli'],selma:['haamu','mursu','peikko','hel','meri'],
 eero:['korppi','rosvo','jousi','fenrir','meri'],manu:['kekale','rapu','kova','jatti'],
 irma:['haamu','konna','draugr','peikkoemo'],ylermi:['karju','rosvo','peikko','jaarli']
};
const vihN=k=>LAJIT[k]?.[0]||PMO[k]||({partio:'Vartioalus',kova:'Panssarimies',jaa:'Jää',susi:'Susi',kilpi:'Kilpimies',peikko:'Peikko',jousi:'Jousimies',draugr:'Draugr'})[k];
const vastavoima=(ids,k)=>ids.some(id=>VAHVAT[id]?.includes(k))?1.5:1;

const MYRSKY=[
 ['Tuulensuu','Seuraa tuulinuolta ja ennakoi paluukaari.',['d.t...d','.k..k..','..da.d.','..k..k.','d...t.d','.s...s.']],
 ['Vaahtopäät','Ohjaa laivan keskikohta aaltojen aukkoon.',['d..a..d','.k.t.k.','..dsd..','j.....j','.t.k.t.','k..d..k']],
 ['Ristiaallokko','Väistä aallot samalla kun tuuli vaihtuu.',['..d.d..','.k.j.k.','t..a..t','..ksk..','.d...d.','j.t.t.j']],
 ['Veden valtaistuin','Merenvartija nostaa aaltoja. Väistä myös vesipallot.',['j..d..j','.tk.kt.','..dad..','s.....s','k..t..k','.dp.pd.']]
];
const ROUTA=[
 ['Ajojää','Riko ajelehtivat jäälautat.',['i..d..i','.d.t.d.','..iai..','s.....s','.i.d.i.','d..t..d']],
 ['Lumisola','Lumipuuskat taivuttavat lentorataa.',['.j...j.','i.d.d.i','..i.i..','..tat..','d..s..d','.k...k.']],
 ['Railonsuu','Väistä railoa laivan keskikohdalla.',['k..a..k','.i.t.i.','..d.d..','.k.s.k.','i..t..i','d.....d']],
 ['Routakruunu','Väistä railot ja jääsirpaleet.',['i..p..i','.d.k.d.','..tat..','j.....j','.i.s.i.','d..d..d']]
];
const rannat={jaarli:HYLKY,meri:MYRSKY,routa:ROUTA};
RET.push({n:'Jääsaarto',p:'kaappari',c:RET[8].c,a:5,v:RET[8].v},{n:'Pohjan linna',p:'amiraali',c:RET[8].c,a:5,v:RET[8].v});
Object.assign(PMO,{kaappari:'Musta köli',amiraali:'Verisarvi'});
PARVET.push(['rosvo','huurre','rapu','rosvo'],['huurre','korppi','mursu','huurre']);
VAHVAT.nuutti.push('kaappari','partio');VAHVAT.manu.push('amiraali','partio');VAHVAT.ylermi.push('amiraali','kaappari');
VIH.partio={h:3.4,d:16,x:4,v:.85};HY_LAJI.b='partio';
rannat.kaappari=[
 ['Sumuvartio','Älä jää tykin tähtäyslinjalle.',['..d.d..','...b...','i..t..i','.s...s.','..dad..','.k...k.']],
 ['Tuulensilmä','Sivutuuli kiertää jäiden lomassa.',['i.t.t.i','.b...d.','..k.k..','s..a..s','..d.b..','i..t..i']],
 ['Murtovesi','Väistä railoja ja vartioaluksia.',['..i.i..','k..b..k','.t...t.','..dad..','s..i..s','.k...k.']],
 ['Musta köli','Kaappari tähtää laivan nykyiseen paikkaan.',['.j...j.','..tit..','s..a..s','..k.k..','.i...i.','d..b..d']]
];
rannat.amiraali=[
 ['Huurreportti','Kahden suunnan tykkituli.',['.b...b.','..i.i..','d..t..d','.k.a.k.','..s.s..','i..d..i']],
 ['Valkoinen yö','Kallojen valo paljastaa saarron.',['i..t..i','..k.k..','d..b..d','.t...t.','..iai..','s.....s']],
 ['Jäänmurtaja','Riko panssari ja väistä railot.',['i..p..i','.t.a.t.','...b...','.k.i.k.','s..t..s','..p.p..']],
 ['Verisarvi','Lippulaivan kaksi tykkiä ja murtuva jää.',['.i...i.','k..b..k','.t.a.t.','..p.p..','d..t..d','.j...j.']]
];

// Viimeinen alue on kaksiosainen. Sama raja koskee reittiä ja harjoittelua.
RET.push({n:'Saksiriutta',p:'sakset',c:RET[6].c,a:4,v:RET[6].v},{n:'Syvänne',p:'turso',c:RET[7].c,a:5,v:RET[7].v});
Object.assign(PMO,{sakset:'Rautasaksi',turso:'Iku-Turso'});
PARVET.push(['rapu','rosvo','korppi','rapu'],['haamu','mursu','huurre','haamu']);
VAHVAT.pekka.push('sakset');VAHVAT.manu.push('sakset');
VAHVAT.taisto.push('turso');VAHVAT.irma.push('turso');
rannat.sakset=[
 ['Hylkyväylä','Murskaa suojakilvet ja väistä tykinkuulat.',['k..a..k','..t.t..','...b...','d..s..d','.k.p.k.','.j...j.']],
 ['Vastavirta','Sivutuuli vie heiton pois linjalta.',['.t...t.','d..b..d','..kak..','.s...s.','p..t..p','..d.d..']],
 ['Kidan reuna','Väistä pyörteen silmää.',['..p.p..','d..t..d','.k.a.k.','s.....s','..j.j..','.t.k.t.']],
 ['Saksikuningas','Rautasaksi sulkee laivan kahden kiviryöpyn väliin.',['k..p..k','..tat..','.j...j.','d..s..d','.p.k.p.','..t.t..']]
];
rannat.turso=[
 ['Viimeinen lyhty','Kaamoksessa vain kallot ja laiva valaisevat.',['..d.d..','k..a..k','.t...t.','..s.s..','i..p..i','d.....d']],
 ['Iku-Turso','Etsi väylä aaltoihin. Väistä tulta ja vesipalloja.',['d..b..d','.k...k.','..tat..','s..i..s','.j.p.j.','k..d..k']]
];
const KARTTOJA=(RET.length-1)*4+rannat.turso.length;
const alueOsat=j=>[0,1,2,3].filter(o=>4*j+o<KARTTOJA);
const loppumeri=k=>k==='sakset'||k==='turso';
