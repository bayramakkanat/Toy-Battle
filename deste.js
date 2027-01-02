// Görünür desteler, rakip ıstakası ve asker çekme animasyonu
document.head.insertAdjacentHTML('beforeend',`<style>
#deste{display:flex;gap:44px;justify-content:center;margin:8px 0}
#deste div{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:13px}
#deste button{position:relative;width:70px;height:96px;padding:0;background:none;box-shadow:none}
#deste button svg{position:absolute;left:0;width:64px}
#deste .rakip button{opacity:1;cursor:default}
#deste b{position:absolute;right:-4px;top:-6px;min-width:28px;line-height:28px;border-radius:14px;background:#ffd45c;color:#3b2800}
#rakip{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;min-height:50px;padding:6px;border-radius:12px;background:#c13b3233;border:1px solid #ef6a5e66}
#rakip span{width:36px}#rakip svg,.ucan svg{width:100%;display:block}
.ucan{position:fixed;z-index:20;pointer-events:none}
@media(min-width:800px) and (min-aspect-ratio:1/1){main{grid-template-rows:repeat(15,min-content) 1fr}#map{grid-row:1/span 16}}
</style>`);
let arka=p=>`<svg viewBox="0 0 40 52"><path d="M3 12Q3 6 9 6H13Q20-3 27 6H31Q37 6 37 12V46Q37 51 32 51H8Q3 51 3 46Z" fill="${COL(p)[1]}" stroke="#fff" stroke-width="2"/><rect x="8" y="14" width="24" height="30" rx="5" fill="${COL(p)[2]}"/><text x="20" y="35" font-size="18" text-anchor="middle" fill="#ffd45c">★</text></svg>`;
const yuz=(v,p)=>p?arka(p):tile(v,p);
$('rack').insertAdjacentHTML('beforebegin','<div id="rakip" aria-label="Rakibin ıstakası"></div><div id="deste"><div><button aria-label="Desteden 2 asker çek"></button>Senin desten</div><div class="rakip"><button disabled aria-label="Rakibin destesi"></button>Rakibin destesi</div></div>');
const desteler=[...$('deste').querySelectorAll('button')],istaka=[$('rack'),$('rakip')];
desteler[0].onclick=()=>$('draw').click();

let bekleyen=[0,0],ucuslar=[],oyun=gen;
const eskiCek=draw;
draw=function(g,p,k){const once=g.rack[p].length;eskiCek(g,p,k);if(g===s)bekleyen[p]+=g.rack[p].length-once};

const eskiCiz=render;
render=function(){
eskiCiz();
if(oyun!==gen){oyun=gen;ucuslar=[]}
$('rakip').innerHTML=s.rack[1].map(v=>`<span>${yuz(v,1)}</span>`).join('');
const hareketsiz=false; // animasyonlar Windows ayarından bağımsız her zaman çalışır
for(const p of[0,1]){
const kalan=s.res[p].length;
desteler[p].innerHTML=Array.from({length:Math.ceil(kalan/5)},(_,i)=>arka(p).replace('<svg',`<svg style="top:${14-i*4}px"`)).join('')+`<b>${kalan}</b>`;
const n=istaka[p].children.length,yeni=hareketsiz?0:Math.min(bekleyen[p],n),t=performance.now();
bekleyen[p]=0;
for(let j=0;j<yeni;j++)ucuslar.push({p,i:n-yeni+j,t:t+j*450})}
ucuslar=ucuslar.filter(u=>performance.now()-u.t<800);
ucuslar.forEach(uc);
desteler[0].disabled=$('draw').disabled};

// Kopya yok: ekrandaki gerçek karo desteden yerine uçar. Ekran yeniden çizilirse kaldığı andan sürer.
function uc({p,i,t}){
const k=istaka[p].children[i];if(!k)return;
const a=desteler[p].getBoundingClientRect(),b=k.getBoundingClientRect(),dx=a.left-b.left,dy=a.top-b.top;
const sure={duration:800,delay:t-performance.now()};
k.style.position='relative';k.style.zIndex=20;
const kapak=document.createElement('div');kapak.style.cssText='position:absolute;inset:0';kapak.innerHTML=arka(p);k.append(kapak);
kapak.animate([{opacity:1},{opacity:1,offset:.5},{opacity:0,offset:.5},{opacity:0}],{...sure,fill:'both'});
k.animate([
{transform:`translate(${dx}px,${dy}px) scale(.9,.9)`},
{transform:`translate(${dx/2}px,${dy/2-50}px) scale(0,1.2)`,offset:.5},
{transform:'translate(0,0) scale(1,1)'}],
{...sure,easing:'ease-in-out',fill:'backwards'}).onfinish=()=>{kapak.remove();k.style.zIndex=''}}
// Haritanın solundaki madalya şeridi. Herkes kendi ucundan ortaya doğru dolar (sen alttan, rakip üstten).
// Ortadaki sarı daireye ilk ulaşan kazanır.
let serit=false;
const YUVA=[[574,966,1361,1753,2151,2537],[5312,4909,4513,4121,3724,3332]];
// 6 ve 8 madalyalık haritaların resmi şeridi yok: resmi şerit görselinden kesilen parçalarla kurulur
// (sen alttan, rakip üstten). Delik ve madalyon boyu resmi şeritle aynıdır; yalnız delik aralığı değişir.
function seritCizOzel(){
const boy=5880,k=166.7/boy,w=552*k,x=-(w+.95),cx=x+w/2,ad=2*GOAL-1,uc=380,ara=(boy-2*uc)/ad;
$('map').setAttribute('viewBox',`${x-.65} 0 ${100.65-x} 166.7`);
const yeri=n=>(uc+ara*(n+.5))*k,r=160*k;
// Görselin [kaynak, kaynak+kh] dilimini şeritte hedef yüksekliğine, h boyunda yerleştirir
const dilim=(kaynak,kh,hedef,h=kh)=>`<svg x="${x}" y="${hedef*k}" width="${w}" height="${h*k}" viewBox="0 ${kaynak} 552 ${kh}" preserveAspectRatio="none"><image href="img/madalya.png" width="552" height="${boy}"/></svg>`;
const delikBoy=Math.min(ara,385);
// Örnek yuvalar (çiziksiz olanlar): kırmızı 1361, orta 2934, mavi 4513
const yuvaParca=n=>dilim((n<GOAL-1?1361:n>GOAL-1?4513:2934)-delikBoy/2,delikBoy,uc+ara*(n+.5)-delikBoy/2);
// Rozetteki "7"nin üstüne haritanın hedefi yazılır
const sayi=(y,don)=>`<g transform="translate(${cx} ${y*k}) rotate(${don}) scale(${k})"><circle r="62" fill="#ffbe0b"/><text y="48" font-size="140" font-weight="900" text-anchor="middle" fill="#fff" stroke="#5a3600" stroke-width="20" paint-order="stroke">${GOAL}</text></g>`;
// Önce deliksiz düz bantlar uzatılarak zemin döşenir, sonra yuvalar ve uçlar üstüne konur
let h2=dilim(1158,12,uc-4,boy/2-uc+4)+dilim(4311,12,boy/2,boy/2-uc+4);
h2+=Array.from({length:ad},(_,n)=>yuvaParca(n)).join('');
h2+=dilim(0,uc,0)+dilim(boy-uc,uc,boy-uc)+sayi(170,180)+sayi(boy-170,0);
for(const p of[0,1]){const m=Math.min(s.med[p],GOAL);
h2+=Array.from({length:m},(_,i)=>madalyonNet(cx,yeri(i===GOAL-1?GOAL-1:p?i:ad-1-i),r)).join('')}
$('map').insertAdjacentHTML('beforeend',`<g><title>Madalya: sen ${s.med[0]}, ${window.ONLINE?.aktif?'rakip':'bilgisayar'} ${s.med[1]} (hedef ${GOAL})</title>${h2}</g>`)}
// Turnuva/Sahil haritasındaki hedef rozetleri: resimdeki küçük rozetin üstüne şeridin rozeti aynı boyda çizilir.
// Yeni 8 haritada resmin kendi küçük rozeti kalır. mx: rozetlerin haritadaki yatay merkezi [üst, alt].
function rozetCiz(){
if(HARITALAR[$('harita').value]?.yeni)return;
const bes=GOAL===5,boy=bes?5152:5880,k=166.7/5880,w=552*k,mx=bes?[57.1,53]:[70.2,31];
// Online misafirde harita 180° döndüğü için rozetler yer değiştirir
const don=window.ONLINE?.aktif&&ONLINE.koltuk===1,xs=don?[100-mx[1],100-mx[0]]:mx;
// Kırmızının ucu sivri, mavinin tepesi şeritteki gibi yuvarlak
const rozet=[[0,'M0 0H552V235L276 365L0 235Z'],[boy-365,`M0 ${boy-240}C60 ${boy-330} 170 ${boy-365} 276 ${boy-365}S492 ${boy-330} 552 ${boy-240}V${boy}H0Z`]];
$('map').querySelector(':scope>image')?.insertAdjacentHTML('afterend',xs.map((cx,i)=>{const[yy,yol]=rozet[i];
return`<svg x="${cx-w/2}" y="${i?166.7-365*k:0}" width="${w}" height="${365*k}" viewBox="0 ${yy} 552 365"><clipPath id="rozet${i}"><path d="${yol}"/></clipPath><image href="img/madalya${bes?5:''}.png" width="552" height="${boy}" clip-path="url(#rozet${i})"/></svg>`}).join(''))}
function seritCiz(){
if(GOAL!==5&&GOAL!==7)return seritCizOzel();
// orta: iki tarafın da son madalyasının yeri
const bes=GOAL===5,yuva=bes?[[676,1149,1625,2099],[4475,3996,3523,3047]]:YUVA,orta=bes?2579:2934,boy=bes?5152:5880;
// Turnuva/Sahil: şerit haritanın tüm yüksekliğini kaplar, iki haritada da aynı genişliktedir
const k=(TUR?166.7:104)/5880,w=552*k,x=TUR?-(w+.95):-11,y=TUR?0:2+(5880-boy)*k/2;
// Kısa şerit (Sahil): delikler ezilmesin diye yalnız aralarındaki düz bantlar uzar
const kesim=TUR&&bes?[420,912,1387,1862,2339,2813,3285,3760,4235,4730]:[],ek=kesim.length?(5880-boy)/kesim.length:0;
const yeri=v=>y+(v+ek*kesim.filter(c=>c<v).length)*k;
$('map').setAttribute('viewBox',TUR?`${x-.65} 0 ${100.65-x} 166.7`:'-12 0 112 108');
const disk=(yy,r,renk)=>`<circle cx="${x+276*k}" cy="${yeri(yy)}" r="${r*k}" ${renk}/>`;
// Parçalar: tek numaralılar uzayan bantlar; "pay" ek yerinde ince çizgi kalmasın diye
const sinir=[0,...kesim.flatMap(c=>[c-20,c+20]),boy];
let h2=sinir.slice(1).map((b,i)=>{const a=sinir[i],pay=b<boy?3:0;
return`<svg x="${x}" y="${y+(a+ek*(i>>1))*k}" width="${w}" height="${(b-a+(i%2?ek:0)+pay)*k}" viewBox="0 ${a} 552 ${b-a+pay}" preserveAspectRatio="none"><image href="img/madalya${bes?5:''}.png" width="552" height="${boy}"/></svg>`}).join('');
const ustte=document.body.classList.contains('ustten'); // online Sahil misafiri üstten oynar
for(const p of[0,1]){const yer=yuva[(p?0:1)^ustte],m=s.med[p];
h2+=[...yer,orta].slice(0,Math.min(m,GOAL)).map(yy=>madalyonNet(x+276*k,yeri(yy),160*k)).join('');
if(m>=GOAL)h2+=disk(orta,190,`fill="none" stroke="#fff27a" stroke-width="${50*k}"`)}
if(TUR)rozetCiz();
$('map').insertAdjacentHTML('beforeend',`<g><title>Madalya: sen ${s.med[0]}, ${window.ONLINE?.aktif?'rakip':'bilgisayar'} ${s.med[1]} (hedef ${GOAL})</title>${h2}</g>`)}
const oncekiCiz=render;
render=function(){oncekiCiz();if(serit)seritCiz()};
const seritResmi=new Image();
seritResmi.onload=()=>{serit=true;$('score').hidden=true;document.head.insertAdjacentHTML('beforeend','<style>#score{display:none}</style>');render()};
seritResmi.src='img/madalya.png';
render();

