// Takım rengi seçimi ve oyun başında "kim başlıyor" ekranı
// Oyuncu hep s içinde 0 numaradır; TAKIM=1 olunca yalnızca renkler yer değiştirir.
document.body.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" style="position:absolute;width:0;height:0"><filter id="takas" color-interpolation-filters="sRGB">
<feColorMatrix in="SourceGraphic" result="m1" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -5 0 5 0 -.4"/>
<feColorMatrix in="SourceGraphic" result="m2" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -5 5 0 0"/>
<feComposite in="m1" in2="m2" operator="in" result="mavi"/>
<feColorMatrix in="SourceGraphic" result="k1" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  6 -6 0 0 -1.5"/>
<feColorMatrix in="SourceGraphic" result="k2" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5 0 -5 0 -.5"/>
<feComposite in="k1" in2="k2" operator="in" result="kirmizi"/>
<feColorMatrix in="SourceGraphic" result="kirmiziHali" values="0 0 1 0 0  .85 0 0 0 0  1 0 0 0 0  0 0 0 1 0"/>
<feColorMatrix in="SourceGraphic" result="maviHali" values="0 0 1 0 0  .45 .2 0 0 0  1 0 0 0 0  0 0 0 1 0"/>
<feComposite in="kirmiziHali" in2="mavi" operator="in" result="b1"/>
<feComposite in="b1" in2="SourceGraphic" operator="atop" result="ara"/>
<feComposite in="maviHali" in2="kirmizi" operator="in" result="b2"/>
<feComposite in="b2" in2="ara" operator="atop"/></filter></svg>`);
document.head.insertAdjacentHTML('beforeend',`<style>
body.kirmizi #map image[href^="img/turnuva"],body.kirmizi #map image[href="img/sahil.jpg"],body.kirmizi #map image[href^="img/madalya"]{filter:url(#takas)}
body.kirmizi #iskarta .taslar{background:#2374c433}body.kirmizi #iskarta .taslar.ben{background:#c13b3233}
body.kirmizi #rakip{background-color:#2374c433;border-color:#55a9ee66}
body.kirmizi #son{--renk:#c13b32;--koyu:#6f1a15}body.kirmizi #son.kayip{--renk:#2374c4;--koyu:#0f4678}
body.kirmizi #skor span{background:#c13b32}body.kirmizi #skor .bot span{background:#2374c4}
#takimlar button{color:#fff;box-shadow:none;border:3px solid transparent;background:#2374c4}
#takimlar button[data-takim="1"]{background:#c13b32}
#takimlar button[aria-pressed=true]{border-color:#ffd45c;box-shadow:0 0 14px #ffd45c}
#ilk{background:#0e1a2ceb;cursor:pointer}
#ilk .kutu{perspective:900px}
/* Yazı tura: iki yüzlü karo havaya atılıp döner, üste gelen renk başlar */
.para{position:relative;width:170px;height:227px;margin:130px auto 28px;transform-style:preserve-3d;transform:rotateY(var(--son))}
.para i{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}.para i+i{transform:rotateY(180deg)}
.para svg{display:block;width:100%;height:100%}
@keyframes belir{from{opacity:0;transform:translateY(12px)}}
#ilk[open] h2,#ilk[open] p{animation:belir .3s 2.4s both}
/* Başlangıç ekranı açıkken ıstakalar boş durur; askerler ekran kapanınca gelir */
body.bekle #rack>*,body.bekle #rakip>*{visibility:hidden}
/* Ortak dügme ölçüsü: tüm menülerde 52px yükseklik, aynı gruptakiler eşit genişlik */
.ekran .dizi button,#sec .sira button,.gez button,#son .dugmeler button{box-sizing:border-box;height:52px;padding:0 12px;font-size:18px}
.ekran .dizi{width:100%;max-width:436px}
#sec .sira{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:12px;max-width:436px;margin:12px auto}
#sec .haritalar{margin-top:16px}
.gez button{width:150px}
.ust button:not([hidden]),#atam:not([hidden]){box-sizing:border-box;display:inline-grid;place-items:center;width:52px;height:52px;padding:0;font-size:22px;line-height:1}
</style>`);

document.querySelector('#sec .sira').insertAdjacentHTML('afterend',`<div class="sira" id="takimlar" role="group" aria-label="Takım rengi"><button data-takim="0">Mavi takım</button><button data-takim="1">Kırmızı takım</button></div>`);
function takimSec(t){TAKIM=t?1:0;document.body.classList.toggle('kirmizi',!!TAKIM);
$('takimlar').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.takim===TAKIM));
try{localStorage.setItem('tb-takim',TAKIM)}catch{}
render()}
$('takimlar').onclick=e=>{const b=e.target.closest('button');if(b)takimSec(+b.dataset.takim)};

// Yazı tura sesi: atış, dönerken yavaşlayan metal çınlamaları, sonda yere konuş
SES.tura=()=>{hisirti(.2,.45,.3,500,2800);
[.3,.43,.56,.7,.85,1.02,1.22,1.46,1.74,2.08].forEach((t,i)=>nota(i%2?2093:2637,t,.09,.18,'triangle'));
nota(170,2.4,.2,.6,'sine',60);[1047,1319,1568].forEach((f,i)=>nota(f,2.45+i*.07,.4,.25,'triangle'))};

ekran('ilk','');
let gorulen=null,ilkSure=null;
function ilkAc(){
$('ilk').firstChild.innerHTML=`<div class="para" style="--son:${s.turn?1980:1800}deg" aria-hidden="true"><i>${arka(0)}</i><i>${arka(1)}</i></div><h2>${s.turn?'Bilgisayar başlıyor':'Sen başlıyorsun'}</h2><p>${s.turn^TAKIM?'Kırmızı':'Mavi'} takım üste geldi.</p><small class="gec">Geçmek için tıkla veya dokun</small>`;
$('ilk').showModal();document.body.classList.add('bekle');
// Dönüş, askerlerin dağıtımı gibi Windows animasyon ayarından bağımsız çalışır
const son=s.turn?1980:1800;
$('ilk').querySelector('.para').animate([
{transform:'translateY(0) scale(1) rotateY(0deg)'},
{transform:`translateY(-110px) scale(1.25) rotateY(${son*.6}deg)`,offset:.45},
{transform:`translateY(0) scale(1) rotateY(${son}deg)`}],
{duration:2200,delay:200,easing:'ease-in-out',fill:'both'});
SES.tura();
clearTimeout(ilkSure);ilkSure=setTimeout(()=>$('ilk').close(),3800)}
$('ilk').onclick=()=>$('ilk').close();

// Başlangıç ekranı kapanınca ilk askerler göz önünde dağıtılır; bilgisayar dağıtım bitmeden oynamaz
let dagitimBitis=0;
$('ilk').addEventListener('close',()=>{if($('ilk').open)return;clearTimeout(ilkSure);document.body.classList.remove('bekle');
bekleyen=[s.rack[0].length,s.rack[1].length];ucuslar=[];
dagitimBitis=performance.now()+800+(Math.max(...bekleyen)-1)*450+500;
s.rack[0].forEach((_,i)=>SES.cek(i));render()});
const bekleyenBot=bot;
bot=function(){if($('ilk').open||performance.now()<dagitimBitis){const g=gen;setTimeout(()=>g===gen&&bot(),200);return}bekleyenBot()};

// Iskartadan geri alınan asker: ıskartadan yükselir, yüzünü gösterip ıstakaya uçar
// Iskartada tıklanan karonun yeri: uçuş oradan başlar
let geriYeri=null;
$('iskarta').addEventListener('click',e=>{const b=e.target.closest('button[data-i]'),r=b?.getBoundingClientRect();geriYeri=r?.width?r:null},true);
function geriAlAnim({p,v}){
const tiklanan=p?null:geriYeri;geriYeri=null;
let kaynak=document.querySelectorAll('#iskarta .taslar')[p?0:1];
const hedef=$(p?'rakip':'rack').lastElementChild;
// Mobilde ıskarta kutusu gizli: destenin yanındaki ıskarta yığınından çık
const mobil=!kaynak?.getBoundingClientRect().width;
if(mobil)kaynak=document.querySelector(`#deste button[data-isk-p="${p}"]`);
if(!kaynak||!hedef)return;
const a=tiklanan||kaynak.getBoundingClientRect(),b=hedef.getBoundingClientRect(),w=b.width,h=w*4/3;
const e=document.createElement('div');
e.style.cssText=`position:fixed;z-index:30;pointer-events:none;left:${b.left}px;top:${b.top+(b.height-h)/2}px;width:${w}px;height:${h}px;filter:drop-shadow(0 0 12px #ffd45c)`;
e.innerHTML=tile(v,p,'width="100%" height="100%"');
document.body.append(e);hedef.style.visibility='hidden';
const dx=a.left+a.width/2-(b.left+w/2),dy=a.top+a.height/2-(b.top+b.height/2),k=tiklanan?a.width/w:46/w,buyuk=Math.max(1.25,90/w);
// Deste tarafına sapmaz: olduğu yerde hafif yükselir, sonra düz çizgide ıstakaya gider
const gy=Math.max(dy-24,h*buyuk/2+4-(b.top+b.height/2));
const goster=`translate(${dx}px,${gy}px) scale(${buyuk})`;
e.animate([
{transform:`translate(${dx}px,${dy}px) scale(${k})`},
{transform:goster,offset:.3},
{transform:goster,offset:.6},
{transform:'none'}],
{duration:Math.round(1600*HIZ),easing:'ease-in-out'}).onfinish=()=>{e.remove();hedef.style.visibility=''};
[784,1175,1568].forEach((f,i)=>nota(f,i*.12,.3,.25,'triangle'))}

// Askerin yeteneğiyle başlayan animasyonların süresi kadar sıradaki adım bekletilir
const sirayaCek=draw;
draw=function(g,p,k){sirayaCek(g,p,k);if(g===s&&bekleyen[p])oyala(800+(bekleyen[p]-1)*450)};
const sirayaMor=magnet;
magnet=function(g,p,i){const n=g.at[1-p].length;sirayaMor(g,p,i);if(g===s&&g.at[1-p].length>n)oyala(1600)};

const takimCiz=render;
render=function(){takimCiz();
if(mode==='bekle'&&s.win==null){$('skip').hidden=$('skip').disabled=true;$('msg').textContent='Yetenekler uygulanıyor…'}
if(s.geri){const g=s.geri;s.geri=null;geriAlAnim(g)}
if(oynandi&&gorulen!==gen&&s.win==null){gorulen=gen;ilkAc()}};
let kayitliTakim=0;try{kayitliTakim=+localStorage.getItem('tb-takim')}catch{}
takimSec(kayitliTakim);

// Harita seç ekranı: yıldızlı zorluk düğmeleri ve yeni haritalara yer açan kart dizilimi
$('sec').querySelectorAll('[data-zorluk]').forEach(b=>{const n={zor:1,uzman:2,efsane:3}[b.dataset.zorluk]||0;
b.insertAdjacentHTML('beforeend',`<span class="yildizlar" aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<n?'dolu':''}">★</i>`).join('')}</span>`)});
document.head.insertAdjacentHTML('beforeend',`<style>
/* Menü açıkken arkadaki oyun sayfası kaymıyor: fazladan kaydırma çubuğu çıkmaz */
html:has(dialog.ekran[open]){overflow:hidden}
/* Tam ekranda yukarıdaki tek başına yetmiyor: arkadaki oyun sayfası ekran boyunda kırpılır */
html:has(dialog.ekran[open]) body{height:100vh;height:100dvh;min-height:0;overflow:hidden}
#sec .kutu{max-width:1280px}
#sec .sira{max-width:640px}
#sec .sira [data-zorluk]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;height:68px;min-width:0;padding:4px 2px;line-height:1.1}
.yildizlar{display:flex;gap:2px;font-size:15px}.yildizlar i{font-style:normal;color:#0003}.yildizlar i.dolu{color:#e39a00}
#sec .altin .yildizlar i.dolu{color:#6b3f00}
#sec .haritalar{--h:clamp(260px,calc(100dvh - 440px),520px);display:flex;flex-wrap:wrap;justify-content:center;gap:22px;margin:18px 0}
/* 4 ve üstü harita: kartlar küçülür, iki sıraya sığar */
#sec .haritalar:has(button:nth-child(4)){--h:clamp(220px,calc((100dvh - 400px)/2),360px)}
#sec .haritalar button{width:calc(var(--h)*.6 + 20px);padding:8px;border-radius:16px;font-size:17px;transition:transform .15s,box-shadow .15s}
#sec .haritalar img{height:var(--h);border-radius:10px;margin-bottom:8px}
#sec .haritalar button:is(:hover,:focus-visible){transform:translateY(-6px);box-shadow:0 0 0 3px #ffd45c,0 16px 30px #000a}
@media(max-width:600px){#sec .sira{gap:6px}#sec .sira [data-zorluk]{font-size:14px}.yildizlar{font-size:12px}
#sec .haritalar{display:grid;grid-template-columns:1fr 1fr;gap:10px}#sec .haritalar button{width:auto;min-width:0;padding:6px;font-size:15px}#sec .haritalar img{height:auto;aspect-ratio:3/5}}
</style>`);
