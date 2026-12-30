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
function seritCiz(){
// orta: iki tarafın da son madalyasının yeri
const bes=GOAL===5,yuva=bes?[[676,1149,1625,2099],[4475,3996,3523,3047]]:YUVA,orta=bes?2579:2934,boy=bes?5152:5880;
const k=(TUR?150:104)/5880,h=boy*k,w=552*k,x=TUR?-15:-11,y=TUR?8+(5880-boy)*k/2:2+(5880-boy)*k/2;
$('map').setAttribute('viewBox',TUR?'-16 0 116 166.7':'-12 0 112 108');
const disk=(yy,r,renk)=>`<circle cx="${x+276*k}" cy="${y+yy*k}" r="${r*k}" ${renk}/>`;
let h2=`<image href="img/madalya${bes?5:''}.png" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const ustte=document.body.classList.contains('ustten'); // online Sahil misafiri üstten oynar
for(const p of[0,1]){const yer=yuva[(p?0:1)^ustte],m=s.med[p];
h2+=[...yer,orta].slice(0,Math.min(m,GOAL)).map(yy=>madalyon(x+276*k,y+yy*k,160*k)).join('');
if(m>=GOAL)h2+=disk(orta,190,`fill="none" stroke="#fff27a" stroke-width="${50*k}"`)}
$('map').insertAdjacentHTML('beforeend',`<g><title>Madalya: sen ${s.med[0]}, bilgisayar ${s.med[1]} (hedef ${GOAL})</title>${h2}</g>`)}
const oncekiCiz=render;
render=function(){oncekiCiz();if(serit)seritCiz()};
const seritResmi=new Image();
seritResmi.onload=()=>{serit=true;$('score').hidden=true;document.head.insertAdjacentHTML('beforeend','<style>#score{display:none}</style>');render()};
seritResmi.src='img/madalya.png';
render();

