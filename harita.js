// Harita seçimi, tam ekran ve büyük kartlar
document.head.insertAdjacentHTML('beforeend',`<style>
#rack button{width:76px}#rack{min-height:104px}
.ust{display:flex;gap:8px;justify-content:center;margin:6px 0}.ust select{font:inherit;border-radius:12px;padding:8px}
main:fullscreen{overflow:auto}
@media(min-width:800px) and (min-aspect-ratio:1/1){
main{max-width:none;width:max-content;display:grid;grid-template-columns:auto 440px;grid-template-rows:repeat(13,min-content) 1fr;column-gap:24px;align-content:start}
main>*{grid-column:2}
#map{grid-column:1;grid-row:1/span 14;height:calc(100vh - 36px);width:auto;margin:8px}
}
</style>`);

// Üs koordinatları 840x1400 ölçeğindeki görselden alındı (harita birimi = piksel / 8.4)
const bol=l=>l.map(([x,y])=>[x/8.4,y/8.4]);
const TURNUVA={ad:'turnuva',img:'turnuva2.jpg',tur:true,GOAL:7,KALP:[5,6,10,11],KILIT:[],vb:'0 0 100 166.7',HQ:[0,16],STAR:[],
P:bol([[425,1270],[152,1275],[700,1275],[320,1085],[535,1085],[132,955],[724,955],[182,695],[427,695],[672,695],[132,440],[724,440],[320,318],[532,318],[148,113],[702,113],[427,125]]),
E:'0-1 0-2 1-3 2-4 3-5 4-6 3-7 3-8 4-8 4-9 5-7 6-9 7-10 7-12 8-12 8-13 9-13 9-11 10-12 11-13 12-14 13-15 14-16 15-16'.split(' ').map(e=>e.split('-').map(Number)),
R:[[[5,3,7],1],[[6,4,9],1],[[1,3,8,4,2],3],[[7,3,8,12],2],[[8,4,9,13],2],[[14,12,8,13,15],3],[[10,12,7],1],[[11,13,9],1]]};
// Sahil: 4 ve 10 dondurmacı (+1), 5 ve 9 karakol (kilit), 3/7/12 iskele, 0/14 karargah
const SAHIL={ad:'sahil',SINIR:[3,12],SESSIZ:[7],img:'sahil.jpg',tur:true,GOAL:5,KALP:[],KILIT:[5,9],vb:'0 0 100 166.7',HQ:[0,14],STAR:[4,10],
P:bol([[590,1280],[320,1272],[445,1065],[715,980],[170,1070],[128,865],[393,812],[715,692],[393,570],[128,515],[170,320],[448,325],[715,405],[312,112],[595,95]]),
E:'0-1 0-2 0-3 1-4 2-4 2-5 2-6 5-6 5-9 6-7 6-8 7-8 8-9 8-11 9-11 10-11 10-13 11-14 13-14 3-7 7-12 12-14'.split(' ').map(e=>e.split('-').map(Number)),
R:[[[1,4,2],1],[[2,5,6],1],[[5,6,8,9],2],[[6,7,8],1],[[2,3,7,6],2],[[8,9,11],1],[[10,11,13],1],[[7,8,11,12],2]]};
const HARITALAR={turnuva:TURNUVA,sahil:SAHIL};

// Alınmamış yıldız büyük ve net olarak üstüne çizilir (boyut: YILDIZ_R).
// Alınan yıldız haritadan silinir: yanındaki temiz zeminden bir parça üstüne kopyalanır.
// Kayma [sağa, aşağı] yıldız koordinatlarıyla aynı sırada, 900x1500 pikselinde.
SAHIL.kayma=[[[28,0]],[[26,0]],[[30,0],[30,0]],[[28,0]],[[30,0],[30,0]],[[27,8]],[[30,0]],[[28,0],[28,0]]];
const YILDIZ_R=2.1;
// Belgedeki yüksek çözünürlüklü haritalardan ölçülen madalyon merkezleri (harita birimi), bölge sırasıyla.
TURNUVA.yildiz=[[[26.13,114.97]],[[75.53,115.3]],[[50.97,119.37],[51,124.7],[51.03,130.1]],[[36.17,79.37],[36.2,86.17]],[[65.5,78.97],[65.47,86.03]],[[50.87,37.77],[50.8,43.4],[50.83,49.07]],[[26.03,51.77]],[[75.33,51.8]]];
SAHIL.yildiz=[[[36.53,136.97]],[[38,106.9]],[[30.23,79.83],[30.17,84.63]],[[61.9,82.03]],[[70.07,106.17],[70,110.63]],[[38.2,58.3]],[[37.23,28.6]],[[69.7,55.1],[69.7,59.87]]];
for(const h of[TURNUVA,SAHIL])h.yildiz=h.yildiz.map(l=>l.map(([x,y])=>[x,y-.13]));
// Madalyon, haritanın kendi resmindeki bir yıldızdan kesilip büyütülür; sol şeritte de aynısı kullanılır.
let mdlSeq=0;
const madalyon=(x,y,r)=>{const m=HARITALAR[$('harita').value];
if(!m||!m.img)return`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd21f" stroke="#46566a" stroke-width="${r*.25}"/>`;
const[sx,sy]=m.ad==='sahil'?[37.23,28.47]:[50.87,37.64],R=1.38,id=`mdl-${m.ad}-${++mdlSeq}`;
return`<g transform="translate(${x} ${y}) scale(${r/R}) translate(${-sx} ${-sy})"><clipPath id="${id}"><circle cx="${sx}" cy="${sy}" r="${R}"/></clipPath><image href="img/${m.img}" width="100" height="166.7" clip-path="url(#${id})"/></g>`};
// Vektör madalyon (şerit, uçan madalya, sonuç ekranı): her boyutta net. r: dış yarıçap
document.body.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" style="position:absolute;width:0;height:0"><defs><linearGradient id="mdl-halka" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c9ced3"/><stop offset="1" stop-color="#5f666e"/></linearGradient><linearGradient id="mdl-altin" x1="0" y1="0" x2="0" y2="1"><stop offset=".15" stop-color="#fff45a"/><stop offset=".9" stop-color="#ffa000"/></linearGradient></defs></svg>`);
const madalyonNet=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/50}) translate(-50 -50)"><circle cx="50" cy="50" r="50" fill="url(#mdl-halka)"/><circle cx="50" cy="50" r="42" fill="#5b626b" stroke="#444a52" stroke-width="2"/><path d="M50 10L61.5 35.5 89 38.5 68.5 57.5 74.5 85 50 71 25.5 85 31.5 57.5 11 38.5 38.5 35.5Z" fill="url(#mdl-altin)" stroke="#4a3a10" stroke-width="4" stroke-linejoin="round"/><path d="M50 18L41.5 38.5 21 41" fill="none" stroke="#fffbd0" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
function bosYuvalar(){const m=HARITALAR[$('harita').value];
return MED.map((list,i)=>list.map(([x,y],j)=>{
if(s.claim[i]==null)return madalyon(x,y,YILDIZ_R);
const[dx,dy]=(m.kayma?m.kayma[i][j]:[x<45?32:-32,0]).map(v=>v/8.4),id=`bos${i}-${j}`;
return`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="1.66"/></clipPath><image href="img/${m.img}" x="${-dx}" y="${-dy}" width="100" height="166.7" clip-path="url(#${id})"/>`}).join('')).join('')}

function haritaKur(m){
P.splice(0,P.length,...m.P);E.splice(0,E.length,...m.E);R.splice(0,R.length,...m.R);STAR.splice(0,STAR.length,...m.STAR);HQ.splice(0,2,...m.HQ);
N.splice(0,N.length,...P.map((_,i)=>E.filter(e=>e.includes(i)).map(e=>e[0]+e[1]-i)));
TUR=m.tur;MED=m.yildiz||[];GOAL=m.GOAL;KALP=m.KALP;KILIT=m.KILIT;SINIR=m.SINIR||[];SESSIZ=m.SESSIZ||[];if(m.img)IMG=`<image href="img/${m.img}" width="100" height="166.7"/>`;
$('map').setAttribute('viewBox',serit&&m.tur?'-16 0 116 166.7':m.vb);$('harita').value=m.ad;start()}

$('score').insertAdjacentHTML('beforebegin','<div class="ust"><select id="harita" aria-label="Harita"><option value="turnuva" disabled>Turnuva haritası</option><option value="sahil" disabled>Sahil haritası</option></select><button id="tam">⛶ Tam ekran</button></div>');
$('harita').onchange=e=>haritaKur(HARITALAR[e.target.value]);

const tam=document.documentElement,tamAc=tam.requestFullscreen||tam.webkitRequestFullscreen;
if(!tamAc)$('tam').hidden=true;
$('tam').onclick=()=>{(document.fullscreenElement||document.webkitFullscreenElement)?(document.exitFullscreen||document.webkitExitFullscreen).call(document):tamAc.call(tam)};
document.addEventListener('fullscreenchange',()=>$('tam').textContent=document.fullscreenElement?'Tam ekrandan çık':'⛶ Tam ekran');

for(const m of[TURNUVA,SAHIL]){const r=new Image();
r.onload=()=>{$('harita').querySelector(`[value=${m.ad}]`).disabled=false;if(m===TURNUVA)haritaKur(m)};
r.onerror=()=>{$('info').textContent=m.img+' dosyasını img klasörüne kaydet.'};
r.src='img/'+m.img}
