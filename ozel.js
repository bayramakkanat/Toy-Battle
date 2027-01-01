// Özel üsler: kalp (ıskartadan 1 asker al) ve kilit (rakibin 1 askerini kilitle)
document.head.insertAdjacentHTML('beforeend',`<style>
#iskarta{margin:8px 0;padding:6px 8px;border-radius:12px;background:#0006;border:2px solid #ffffff30;font-size:13px}
#iskarta.sec{border:2px dashed #ffd45c}
#iskarta>b{display:block;text-align:center;color:#ffd45c;margin-bottom:4px}
#iskarta .taslar{display:flex;flex-wrap:wrap;gap:3px;align-content:center;min-height:44px;padding:3px;margin-top:4px;border-radius:8px;background:#c13b3233}
#iskarta .taslar.ben{background:#2374c433}
/* Istaka: sabit 8 yuvalı, asker çektikçe büyümez */
#rack,#rakip{display:grid;box-sizing:border-box;gap:3px;background-image:linear-gradient(90deg,#0005 calc(100% - 3px),transparent 0);background-size:calc((100% + 3px)/8) 100%;background-origin:content-box;background-clip:content-box}
#rack{grid-template-columns:repeat(8,minmax(0,1fr));align-content:center;width:100%;min-height:0;aspect-ratio:11/2;padding:6px}
#rack button{width:100%;min-width:0;align-self:center}#rack button svg{display:block}
#rakip{grid-template-columns:repeat(8,36px);width:max-content;min-height:0;height:62px;margin:0 auto;padding:6px;align-items:center}
#iskarta button{position:relative;width:32px;padding:0;background:none;box-shadow:none;border:0;opacity:1;cursor:default}
#iskarta .adet{position:absolute;right:-2px;bottom:-2px;z-index:1;min-width:24px;line-height:24px;padding:0 3px;border-radius:12px;background:#ffd45c;color:#3b2800;font:800 14px/24px system-ui}
#iskarta.sec button[data-i]{width:46px;cursor:pointer;filter:drop-shadow(0 0 5px #ffd45c)}#iskarta svg{width:100%;display:block}
/* XB-42'nin attığı karo ıskartada 2 kez parlar (oyuncunun seçtiği rakip karosu hariç) */
#iskarta button.yeni{position:relative;z-index:2;animation:parla 1.7s ease-in-out both}
@keyframes parla{0%,100%{transform:none;filter:none}20%,70%{transform:scale(1.25);filter:drop-shadow(0 0 10px #ffd45c) brightness(1.35)}45%{transform:scale(1.1);filter:drop-shadow(0 0 3px #ffd45c)}}
#rakip.sec{outline:3px solid #ffd45c}#rakip.sec span{cursor:pointer}
#rakip.sec-at span{cursor:pointer;position:relative;border-radius:6px;transition:transform .15s,filter .15s;animation:tasParla 1.1s ease-in-out infinite}
#rakip.sec-at span:hover{transform:translateY(-6px) scale(1.12);z-index:2;animation:none;filter:drop-shadow(0 0 10px #ffd45c) brightness(1.25)}
#rakip.sec-kilit span:not(.kilitli){cursor:pointer;position:relative;border-radius:6px;transition:transform .15s,filter .15s;animation:kilitParla 1.1s ease-in-out infinite}
#rakip.sec-kilit span:not(.kilitli):hover{transform:translateY(-6px) scale(1.12);z-index:2;animation:none;filter:drop-shadow(0 0 10px #7cc8ff) brightness(1.22)}
#rakip.sec-kilit span.kilitli{cursor:not-allowed;opacity:.55}
@keyframes tasParla{0%,100%{filter:drop-shadow(0 0 3px #ffd45c)}50%{filter:drop-shadow(0 0 10px #ffd45c) brightness(1.22)}}
@keyframes kilitParla{0%,100%{filter:drop-shadow(0 0 3px #7cc8ff)}50%{filter:drop-shadow(0 0 10px #7cc8ff) brightness(1.2)}}
#rack button.kilitli,#rakip span.kilitli{transform:rotate(180deg);filter:grayscale(1) brightness(.7);transition:transform .35s ease,filter .35s ease}
</style>`);
$('rakip').insertAdjacentHTML('afterend','<div id="iskarta" aria-label="Iskarta"></div>');

// İki tarafın ıskartası hep görünür; sayıya göre sıralı. Kalp üssünde kendi taşların tıklanır.
let atilanUcan=false;
function iskartaSirasi(p,sec){ // yazısız alan: üstte rakip (kırmızı), altta sen (mavi)
const gecen=s.yeni?Date.now()-s.yeni.t:Infinity; // yeniden çizimde parlama kaldığı yerden sürer
// Aynı askerler tek karoda toplanır, adedi üstünde yazar (alan büyümez)
const taslar=[...new Set(s.at[p])].sort((a,b)=>a-b).map(v=>{const i=s.at[p].indexOf(v),adet=s.at[p].filter(x=>x===v).length,yeni=s.yeni&&s.yeni.p===p&&s.at[p][s.yeni.i]===v;
const parlaMi=yeni&&!atilanUcan&&gecen<1700,ucuyor=yeni&&atilanUcan,gorunen=ucuyor?adet-1:adet; // uçan karo varana kadar sayılmaz
return`<button data-v="${v}" ${yeni?'data-yeni="1" ':''}${parlaMi?`class="yeni" style="animation-delay:-${gecen}ms"`:ucuyor&&!gorunen?'style="visibility:hidden"':''} ${!p&&sec?`data-i="${i}"`:'disabled'} title="${T[v][1]}" aria-label="${T[v][1]} ${v||'J'}, ${adet} adet">${tile(v,p)}${gorunen>1?`<i class="adet">×${gorunen}</i>`:''}</button>`}).join('');
return`<div class="taslar ${p?'':'ben'}" aria-label="${p?'Rakibin ıskartası':'Senin ıskartan'}">${taslar}</div>`}

// XB-42 ile seçilen rakip karosu yerinde dönüp açılır, sonra ıskartadaki yerine uçar
function xbAtAnim(a,v,oyun){
let hedef=$('iskarta').querySelector('.taslar button[data-yeni]')||$('iskarta').querySelector('.taslar');
let b=hedef?.getBoundingClientRect();
// Mobilde ıskarta kutusu gizli: destenin yanındaki rakip ıskarta yığınına uç
if(!b?.width){hedef=$('deste')?.querySelector('button[data-isk-p="1"]');b=hedef?.getBoundingClientRect()}
if(!b?.width){atilanUcan=false;return}
const w=a.width,h=Math.max(a.height,w*4/3); // mobilde ıstaka karosu kırpık: uçan karo tam boy
const e=document.createElement('div');
e.style.cssText=`position:fixed;z-index:30;pointer-events:none;left:${a.left}px;top:${a.top}px;width:${w}px;height:${h}px;filter:drop-shadow(0 8px 12px #000a)`;
e.innerHTML=tile(v,1,'width="100%" height="100%"');
const kapak=document.createElement('div');kapak.style.cssText='position:absolute;inset:0';kapak.innerHTML=arka(1);e.append(kapak);
document.body.append(e);
const sure={duration:Math.round(1400*HIZ),easing:'ease-in-out'};
const dx=b.left+b.width/2-(a.left+w/2),dy=b.top+b.height/2-(a.top+h/2);
const hedefOlcek=hedef.matches('button[data-yeni]')?b.width/w:Math.max(.35,Math.min(.9,34/w));
kapak.animate([{opacity:1},{opacity:1,offset:.16},{opacity:0,offset:.16},{opacity:0}],{...sure,fill:'both'});
e.animate([
{transform:'translate(0,0) scale(1,1)'},
{transform:'translate(0,-18px) scale(0,1.35)',offset:.16},
{transform:'translate(0,-24px) scale(1.8,1.8)',offset:.32},
{transform:'translate(0,-24px) scale(1.8,1.8)',offset:.62},
{transform:`translate(${dx}px,${dy}px) scale(${hedefOlcek})`}]
,sure).onfinish=()=>{e.remove();atilanUcan=false;if(oyun===gen)render()}}

let oncekiKilit=new Set(),oncekiKilitOyun=gen,sonAtZamani=0;
function jumboPatlama(n){
const mat=$('map')?.getScreenCTM();if(!mat||!P[n])return;
const[x,y]=P[n],kose=new DOMPoint(x,y).matrixTransform(mat),r=10*mat.a;
const h=document.createElement('div');
h.style.cssText=`position:fixed;z-index:26;pointer-events:none;left:${kose.x-r}px;top:${kose.y-r}px;width:${2*r}px;height:${2*r}px;border-radius:50%;border:3px solid #ff6a5c;box-shadow:0 0 12px #ff6a5c`;
document.body.append(h);
h.animate([{transform:'scale(.55)',opacity:.95},{transform:'scale(1.65)',opacity:0}],{duration:Math.round(480*HIZ),easing:'ease-out'}).onfinish=()=>h.remove()}

// Jumbo ile atılan asker haritadaki üssünden kalkıp ıskartaya süzülerek uçar
function jumboUcAnim(n,v,p,oyun){
const mat=$('map')?.getScreenCTM();if(!mat||!P[n]){atilanUcan=false;return}
const[x,y]=P[n];
const kose=new DOMPoint(x-7.2,y-11).matrixTransform(mat),w=14.4*mat.a,h=19.2*mat.d;
let hedef=$('iskarta')?.querySelectorAll('.taslar')[p?0:1]?.querySelector('button[data-yeni]')||$('iskarta')?.querySelectorAll('.taslar')[p?0:1];
let b=hedef?hedef.getBoundingClientRect():null;
if(!b||b.width===0){
hedef=$('deste')?.querySelector(`button[data-isk-p="${p}"]`);
b=hedef?hedef.getBoundingClientRect():null;
}
if(!b||b.width===0){atilanUcan=false;return}
const e=document.createElement('div');
e.style.cssText=`position:fixed;z-index:30;pointer-events:none;left:${kose.x}px;top:${kose.y}px;width:${w}px;height:${h}px;filter:drop-shadow(0 0 12px #ff6a5c)`;
e.innerHTML=tile(v,p,'width="100%" height="100%"');
document.body.append(e);
const dx=b.left+(hedef.matches('button[data-yeni]')?b.width/2:Math.min(b.width/2,28))-(kose.x+w/2),dy=b.top+b.height/2-(kose.y+h/2);
const hedefOlcek=hedef.matches('button[data-yeni]')?b.width/w:Math.max(.35,Math.min(.9,34/w));
e.animate([
{transform:'translate(0,0) scale(1)',opacity:1},
{transform:'translate(0,-18px) scale(1.28)',opacity:1,offset:.28},
{transform:`translate(${dx}px,${dy}px) scale(${hedefOlcek})`,opacity:.95}],
{duration:Math.round(900*HIZ),easing:'ease-in-out'}).onfinish=()=>{e.remove();atilanUcan=false;if(oyun==null||oyun===gen)render()}}

// Gerçek oyundaki her Jumbo atışında (elle, otomatik veya bot) uçuş animasyonunu oynat
const eskiZapAtOzel=zapAt;
zapAt=function(g,p,n){
const t=eskiZapAtOzel(g,p,n);
if(g===s&&t){
g.yeni={p:t.p,i:g.at[t.p].length-1,t:Date.now()};
atilanUcan=true;
const oyun=gen;
requestAnimationFrame(()=>jumboUcAnim(n,t.v,t.p,oyun));
}
return t};

// Rakip/bot XB-42 ile oyuncunun elinden kart attığında o kart ıstakadan ıskartaya süzülerek uçar
function xbBenAtAnim(a,v,oyun){
if(!a||a.width===0){atilanUcan=false;return}
let hedef=$('iskarta')?.querySelector('.taslar.ben button[data-yeni]')||$('iskarta')?.querySelector('.taslar.ben');
let b=hedef?hedef.getBoundingClientRect():null;
if(!b||b.width===0){
hedef=$('deste')?.querySelector('button[data-isk-p="0"]');
b=hedef?hedef.getBoundingClientRect():null;
}
if(!b||b.width===0){atilanUcan=false;return}
const w=a.width,h=a.height;
const e=document.createElement('div');
e.style.cssText=`position:fixed;z-index:30;pointer-events:none;left:${a.left}px;top:${a.top}px;width:${w}px;height:${h}px;filter:drop-shadow(0 0 12px #ff6a5c)`;
e.innerHTML=tile(v,0,'width="100%" height="100%"');
document.body.append(e);
const dx=b.left+(hedef.matches('button[data-yeni]')?b.width/2:Math.min(b.width/2,28))-(a.left+w/2),dy=b.top+b.height/2-(a.top+h/2);
const hedefOlcek=hedef.matches('button[data-yeni]')?b.width/w:Math.max(.35,Math.min(.9,34/w));
e.animate([
{transform:'translate(0,0) scale(1)',opacity:1},
{transform:'translate(0,-20px) scale(1.3)',opacity:1,offset:.3},
{transform:`translate(${dx}px,${dy}px) scale(${hedefOlcek})`,opacity:.95}],
{duration:Math.round(950*HIZ),easing:'ease-in-out'}).onfinish=()=>{e.remove();atilanUcan=false;if(oyun==null||oyun===gen)render()}}

// Otomatik tekil XB-42 atışında da (rakipte 1 karo varken) ve rakip XB-42 atışında da uçuş animasyonunu oynat
const eskiMagnetOzel=magnet;
magnet=function(g,p,i){
const benAttimOtomatik=(g===s&&p===0&&!atilanUcan&&g.rack[1].length>0);
const rakipAtti=(g===s&&p===1&&!atilanUcan&&g.rack[0].length>0);
const secIdx=(i!=null?i:(rakipAtti?(Math.random()*g.rack[0].length|0):0));
const kaynak=benAttimOtomatik?$('rakip').children[secIdx]:(rakipAtti?$('rack').children[secIdx]:null);
const rect=kaynak?kaynak.getBoundingClientRect():null;
const v=benAttimOtomatik?g.rack[1][secIdx]:(rakipAtti?g.rack[0][secIdx]:null);
const onceAt=g.at[1-p].length;
if((benAttimOtomatik||rakipAtti)&&rect&&rect.width>0)atilanUcan=true;
eskiMagnetOzel(g,p,rakipAtti?secIdx:i);
if(benAttimOtomatik&&g.at[1].length>onceAt&&rect&&rect.width>0){
const oyun=gen;
requestAnimationFrame(()=>xbAtAnim(rect,v,oyun));
}else if(rakipAtti&&g.at[0].length>onceAt&&rect&&rect.width>0){
const oyun=gen;
requestAnimationFrame(()=>xbBenAtAnim(rect,v,oyun));
}else if(atilanUcan&&g.at[1-p].length===onceAt){atilanUcan=false}};

const temelCiz=render;
render=function(){
temelCiz();
if(oncekiKilitOyun!==gen){oncekiKilitOyun=gen;oncekiKilit=new Set();sonAtZamani=0}
const ben=s.turn===0&&s.win==null,sec=ben&&mode==='kalp';
$('iskarta').classList.toggle('sec',sec);
$('iskarta').innerHTML='<b>Iskarta</b>'+iskartaSirasi(1,sec)+iskartaSirasi(0,sec);
$('rakip').classList.toggle('sec-kilit',ben&&mode==='kilit');
$('rakip').classList.toggle('sec-at',ben&&mode==='at');
if(ben&&mode==='at')$('msg').textContent='Rakibin ıstakasından atılacak askeri seç.';
if(sec)$('msg').textContent='Iskartadan geri alacağın askeri seç.';
if(ben&&mode==='kilit')$('msg').textContent='Rakibin ıstakasından kilitlenecek askeri seç.';
const yeniKilit=new Set();
for(const k of s.kilit){
const key=`${k.p}-${k.i}`;yeniKilit.add(key);
const e=$(k.p?'rakip':'rack').children[k.i];
if(e){e.classList.add('kilitli');
if(!oncekiKilit.has(key)){
e.animate([{transform:'rotate(0deg) scale(1)'},{transform:'rotate(90deg) scale(1.22)',offset:.45},{transform:'rotate(180deg) scale(1)'}],{duration:Math.round(420*HIZ),easing:'ease-out'})}}}
oncekiKilit=yeniKilit;
if(s.son&&s.son.tur==='at'&&s.son.t&&s.son.t!==sonAtZamani&&Date.now()-s.son.t<1800){
sonAtZamani=s.son.t;
jumboPatlama(s.son.n);
const t=s.son.p===0?'Jumbo: rakip asker atıldı.':'Jumbo: askerin atıldı.';
$('info').textContent=t;
setTimeout(()=>{if($('info').textContent===t)$('info').textContent=''},2400)}};

$('iskarta').onclick=e=>{const b=e.target.closest('button[data-i]');if(!b||mode!=='kalp'||s.turn)return;
const[v]=s.at[0].splice(+b.dataset.i,1);s.rack[0].push(v);s.geri={p:0,v};oyala(1700);end()};
$('rakip').onclick=e=>{const k=e.target.closest('span');if(!k||s.turn||(mode!=='kilit'&&mode!=='at'))return;
const i=[...$('rakip').children].indexOf(k);
if(mode==='at'){const a=k.getBoundingClientRect(),v=s.rack[1][i],oyun=gen;atilanUcan=true;magnet(s,0,i);end();xbAtAnim(a,v,oyun);return}
if(kapali(s,1,i))return;
s.kilit.push({p:1,i});
end()};
render();
