// Asker karoları (img/karo0-7.webp, mavi) ve arka yüzleri
// Kırmızı takım için karonun mavi pikselleri filtreyle kırmızıya çevrilir.
document.body.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" style="position:absolute;width:0;height:0"><filter id="kirmiziya" color-interpolation-filters="sRGB">
<feColorMatrix in="SourceGraphic" result="maske" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -5 0 5 0 -.4"/>
<feColorMatrix in="SourceGraphic" result="maskeYesil" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -5 5 0 0"/>
<feComposite in="maske" in2="maskeYesil" operator="in" result="ortak"/>
<feColorMatrix in="SourceGraphic" result="kirmizi" values="0 0 1 0 0  .85 0 0 0 0  1 0 0 0 0  0 0 0 1 0"/>
<feComposite in="kirmizi" in2="ortak" operator="in" result="boyali"/>
<feComposite in="boyali" in2="SourceGraphic" operator="atop"/></filter><clipPath id="tepe"><path d="M0 480V52L58 48L180 0L302 48L360 52V480Z"/></clipPath></svg>`);
// Her görselde karonun 1024x1024 tuval içindeki yeri: [x, y, genişlik, yükseklik]
// Açılışta bir kez boyanan kırmızı karolar; hazır değilse yukarıdaki filtre kullanılır
const KIRMIZI=[];
// kirmiziya filtresinin piksel karşılığı
function kirmiziBoya(d){for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2];
const k=d[i+3]/255*Math.min(1,Math.max(0,(b-r)*5/255-.4))*Math.min(1,Math.max(0,(b-g)*5/255));
if(k){d[i]=r+(b-r)*k;d[i+1]=g+(.85*r-g)*k;d[i+2]=b+(r-b)*k}}}
const KUTU=[[157,44,710,946],[160,45,705,945],[170,48,685,928],[145,19,736,985],[162,45,702,945],[153,39,718,957],[163,46,701,942],[158,44,709,948]];
const YOL=KUTU.map((_,v)=>`img/karo${v}.webp`),ARKALAR=['img/arka-mavi.png','img/arka-kirmizi.png'];
const tileResimli=function(v,p,box=''){const[x,y0,w,h0]=KUTU[v],y=y0-16,h=h0+16,kx=360/w,ky=480/h; // 16px tepe payı: kubbe kesilmesin
const kirmizi=p^TAKIM,hazir=kirmizi&&KIRMIZI[v];
const g=`<image href="${hazir||YOL[v]}" x="${-x*kx}" y="${-y*ky}" width="${1024*kx}" height="${1024*ky}" preserveAspectRatio="none"${kirmizi&&!hazir?' filter="url(#kirmiziya)"':''}/>`;
// Kırmızı karonun tepesi sivri (arka yüzü gibi), mavininki oval
return`<svg ${box} viewBox="0 0 360 480">${p^TAKIM?`<g clip-path="url(#tepe)"><path fill="#c2414b" d="M56 64L180 0L304 64Z"/>${g}</g>`:g}</svg>`};
// Arka yüz tepenin şekline göre kırpılır: görselin üst kenarında ince çizgi kalmasın.
const arkaResimli=p=>`<svg viewBox="0 0 360 480"><image href="${ARKALAR[p^TAKIM]}" width="360" height="480"${p^TAKIM?' clip-path="url(#tepe)"':''}/></svg>`;
// Emoji/avatar yedeği bir anlığına görünmesin: görsel tabanlı tile ve arka hemen devreye alınır.
const eskiTile=tile,eskiArka=typeof arka==='function'?arka:null;
tile=tileResimli;
if(eskiArka)arka=arkaResimli;
// Menüdeki üç karo, kırmızısı da hazır olunca birlikte görünür (en geç 4 sn sonra)
document.head.insertAdjacentHTML('beforeend','<style>body:not(.karo-hazir) .vitrin{visibility:hidden}</style>');
const karoGoster=()=>document.body.classList.add('karo-hazir');
setTimeout(karoGoster,4000);
const resimYukle=src=>new Promise((tamam,hata)=>{const r=new Image();r.onload=()=>tamam(r);r.onerror=()=>hata(src);r.src=src});
async function kirmiziHazirla(resimler){try{for(let v=0;v<resimler.length;v++){
const c=document.createElement('canvas');c.width=resimler[v].naturalWidth;c.height=resimler[v].naturalHeight;
const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(resimler[v],0,0);
const veri=x.getImageData(0,0,c.width,c.height);kirmiziBoya(veri.data);x.putImageData(veri,0,0);
const blob=await new Promise(t=>c.toBlob(t));if(!blob)return;
const url=URL.createObjectURL(blob),r=await resimYukle(url);await r.decode?.();KIRMIZI[v]=url}}
catch(e){console.warn('Kırmızı karolar hazırlanamadı, filtre kullanılıyor:',e)}} // örn. dosyadan (file://) açılınca
Promise.all([...YOL,...ARKALAR].map(resimYukle)).then(async resimler=>{
tile=tileResimli;arka=arkaResimli;
await kirmiziHazirla(resimler.slice(0,YOL.length));
render();karoGoster()},src=>{tile=eskiTile;if(eskiArka)arka=eskiArka;render();karoGoster();$('info').textContent='Görsel bulunamadı: '+src});
