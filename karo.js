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
const KUTU=[[157,44,710,946],[160,45,705,945],[170,48,685,928],[145,19,736,985],[162,45,702,945],[153,39,718,957],[163,46,701,942],[158,44,709,948]];
const YOL=KUTU.map((_,v)=>`img/karo${v}.webp`),ARKALAR=['img/arka-mavi.png','img/arka-kirmizi.png'];
const tileResimli=function(v,p,box=''){const[x,y0,w,h0]=KUTU[v],y=y0-16,h=h0+16,kx=360/w,ky=480/h; // 16px tepe payı: kubbe kesilmesin
const g=`<image href="${YOL[v]}" x="${-x*kx}" y="${-y*ky}" width="${1024*kx}" height="${1024*ky}" preserveAspectRatio="none"${p^TAKIM?' filter="url(#kirmiziya)"':''}/>`;
// Kırmızı karonun tepesi sivri (arka yüzü gibi), mavininki oval
return`<svg ${box} viewBox="0 0 360 480">${p^TAKIM?`<g clip-path="url(#tepe)"><path fill="#c2414b" d="M56 64L180 0L304 64Z"/>${g}</g>`:g}</svg>`};
// Arka yüz tepenin şekline göre kırpılır: görselin üst kenarında ince çizgi kalmasın.
const arkaResimli=p=>`<svg viewBox="0 0 360 480"><image href="${ARKALAR[p^TAKIM]}" width="360" height="480"${p^TAKIM?' clip-path="url(#tepe)"':''}/></svg>`;
// Emoji/avatar yedeği bir anlığına görünmesin: görsel tabanlı tile ve arka hemen devreye alınır.
const eskiTile=tile,eskiArka=typeof arka==='function'?arka:null;
tile=tileResimli;
if(eskiArka)arka=arkaResimli;
Promise.all([...YOL,...ARKALAR].map(src=>new Promise((tamam,hata)=>{const r=new Image();r.onload=tamam;r.onerror=()=>hata(src);r.src=src}))).then(()=>{
tile=tileResimli;arka=arkaResimli;render()},src=>{tile=eskiTile;if(eskiArka)arka=eskiArka;render();$('info').textContent='Görsel bulunamadı: '+src});
