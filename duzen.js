// Karo boyutları her yerde aynı: ıstakalar, desteler ve ıskarta
document.head.insertAdjacentHTML('beforeend',`<style>
/* PC / yatay ekran: tek ölçü --k; desteler ıskartanın yanında durur */
@media(min-width:800px) and (min-aspect-ratio:1/1){
body{--k:clamp(46px,min((100vw - 70vh - 124px)/8,(100vh - 250px)/5.6),124px)}
body main{grid-template-columns:auto calc(var(--k)*8 + 34px)}
body main>*{grid-column:2}body main>#map{grid-column:1}
#orta{display:flex;gap:10px;align-items:center;margin:6px 0}
#orta #iskarta{flex:1;min-width:0;margin:0}
body #deste{flex-direction:column-reverse;gap:6px;margin:0;width:calc(var(--k) + 8px);align-items:center}
body #deste .isk-kutu{display:none}
body #deste button{width:var(--k);height:calc(var(--k)*1.333 + 12px)}
body #deste button svg{width:var(--k)}
/* Iskarta sabit boyda, tek satır: karolar ıstakadakiyle aynı boyda; sığmayınca (çok tür olunca) birlikte küçülür */
body #iskarta .taslar{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,var(--k));justify-content:start;align-content:center;box-sizing:border-box;height:calc(var(--k)*1.333 + 12px)}
body #iskarta .taslar button,body #iskarta.sec .taslar button[data-i]{width:100%;min-width:0}
body #rakip{width:100%;max-width:none;margin:0}
body #rack{margin:0}
}
/* Telefon: desteler ve ıskarta yığınları ıstakadaki karo kadar; harita kalan yüksekliğe sığar */
@media(max-width:799px),(max-aspect-ratio:1/1){
body{--k:calc((min(100vw,520px) - 49px)/8)}
body main>#map{max-height:max(330px,min(62vh,calc(100dvh - 358px)))}
body main>#rakip{order:2}
body.online main>#map{max-height:max(320px,min(62vh,calc(100dvh - 402px)))}
body .ust{gap:4px;flex-wrap:nowrap}body .ust button:not([hidden]){width:44px;min-width:44px;height:48px}
/* Uzun oda kodu düğmeleri itmesin: kod ve takım iki satır, sığmayan kod "…" ile kısalır */
body.online #zorluk-etiket{display:flex;flex-direction:column;flex:0 1 auto;min-width:0;padding:4px 8px;font-size:12px;line-height:1.3}
body.online #zorluk-etiket span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
body .ust button{flex:none}
body main>#deste{gap:18px;margin:4px 0}
/* Yeteneği atla: alt satırın sağ boşluğuna biner, sayfaya yükseklik eklemez (negatif üst boşluk = yükseklik + alt boşluk) */
body main>#kullan,body main>#skip{order:9;align-self:flex-end;position:relative;z-index:2;box-sizing:border-box;width:calc(50% - 68px);min-width:0;height:48px;margin:-60px 0 12px;padding:0 6px;font-size:13px;line-height:1.15;white-space:normal}
body main>#kullan{align-self:flex-start}
body main>#deste button{width:var(--k);height:calc(var(--k)*1.333 + 12px)}
body main>#deste button svg,body .isk-kutu .isk-yuva{width:var(--k)}
body #rakip{grid-template-columns:repeat(8,var(--k));height:auto;margin:2px auto}
body #rakip span{width:100%}
/* Bildirim (#info) ayrı satır tutmaz: geldiğinde uyarının (#msg) yerinde görünür */
body main>#msg,body main>#info{min-height:22px;margin:4px 0 2px;font-size:15px}
body main>#info:empty{display:none}
body main:has(>#info:not(:empty))>#msg{display:none}
/* Istakalar boşalsa da aynı yükseklikte kalır: karo (3:4) + iç boşluk ve kenarlık */
body main>#rakip,body main>#rack{box-sizing:border-box;min-height:calc(var(--k)*1.333 + 14px)}
/* Rakip tarafı üstte: ☰ solda, rakip destesi ve ıskartası ortada, etiket sağda. Diğer düğmeler ☰ menüsünden. */
body main{position:relative}
body main>.ust{height:72px;align-items:center;justify-content:flex-start}
body .ust #tam,body .ust #new,body .ust #soru,body .ust #ses{display:none!important}
body .ust [data-git="ana"]{order:-2}body .ust #on-cik{order:-1}
body .ust #zorluk-etiket{margin-left:auto;max-width:calc(50% - 56px);height:auto;min-height:36px;padding:0 8px;font-size:12px;line-height:1.15;white-space:normal}
body main>#deste>div.rakip,body main>#deste>.isk-rakip{position:absolute;top:4px;margin:0;font-size:0}
body main>#deste>div.rakip{left:calc(50% - 46px)}
body main>#deste>.isk-rakip{left:calc(50% + 8px)}
body main>#deste>div.rakip button,body main>#deste>.isk-rakip button{width:38px;height:63px}
body main>#deste>div.rakip button svg,body main>#deste>.isk-rakip button svg,body main>#deste>.isk-rakip .isk-yuva{width:38px}
}
body #zorluk-etiket span+span::before{content:none}
@media(min-width:800px) and (min-aspect-ratio:1/1){body #zorluk-etiket span+span::before{content:'\\00a0· '}}
</style>`);
// PC'de deste ile ıskartayı yan yana koyan sarmalayıcı; telefonda eski sıralama kalır
const genisEkran=matchMedia('(min-width:800px) and (min-aspect-ratio:1/1)'),orta=document.createElement('div');orta.id='orta';
// PC: "asker çek" solda, "yeteneği atla" sağda, tek satırda iki sütun
const eylem=document.createElement('div');eylem.id='eylem';
document.head.insertAdjacentHTML('beforeend',`<style>#eylem{display:grid;grid-template-columns:1fr 1fr;column-gap:10px}#eylem>#kullan{grid-area:1/1}#eylem>#skip{grid-area:1/2}</style>`);
function yerlestir(){const d=$('deste'),i=$('iskarta'),k=$('kullan'),a=$('skip');
if(genisEkran.matches){if(!eylem.isConnected){k.before(eylem);eylem.append(k,a)}}
else if(eylem.isConnected){eylem.before(k,a);eylem.remove()}
if(genisEkran.matches){if(!orta.isConnected){i.before(orta);orta.append(d,i)}}
else if(orta.isConnected){orta.before(d,i);orta.remove()}}
genisEkran.addEventListener('change',()=>{yerlestir();render()});yerlestir();render();

// Telefon: ☰ ana menü yerine küçük oyun menüsünü açar; geniş ekranda eskisi gibi çalışır
document.head.insertAdjacentHTML('beforeend',`<style>
#oyunmenu{width:min(300px,86vw);padding:14px;border:2px solid #ffd45c99;border-radius:20px;background:#172a44;color:#eef6ff;box-shadow:0 20px 60px #000c}
#oyunmenu::backdrop{background:#000a}
#oyunmenu button{display:block;box-sizing:border-box;width:100%;height:48px;margin:8px 0;font-size:17px}
#oyunmenu button[hidden]{display:none}
@media(max-width:799px),(max-aspect-ratio:1/1){body .ust #on-cik{display:none!important}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<dialog id="oyunmenu" aria-label="Oyun menüsü">${[['devam','▶ Devam et'],['ses',''],['tam','⛶ Tam ekran'],['kural','? Nasıl oynanır'],['yeni',''],['ana','🏠 Ana menü']].map(([k,a])=>`<button type="button" data-om="${k}">${a}</button>`).join('')}</dialog>`);
const oyunMenu=$('oyunmenu'),om=k=>oyunMenu.querySelector(`[data-om="${k}"]`);
let omOnay=false;
function omYaz(){om('ses').textContent=$('ses').textContent+(sessiz?' Ses kapalı':' Ses açık');om('yeni').textContent=window.ONLINE?.aktif?'✕ Odadan ayrıl':'↻ Yeni oyun';om('tam').hidden=$('tam').hidden}
document.querySelector('.ust [data-git="ana"]').addEventListener('click',e=>{if(genisEkran.matches)return;e.stopPropagation();omOnay=false;omYaz();oyunMenu.showModal()});
oyunMenu.addEventListener('click',e=>{if(e.target===oyunMenu)return oyunMenu.close();
const k=e.target.closest('[data-om]')?.dataset.om;if(!k)return;
if(k==='ses'){$('ses').click();return omYaz()}
// Oyunu bitiren seçenek iki dokunuş ister
if(k==='yeni'&&!omOnay){omOnay=true;om('yeni').textContent='Emin misin? Tekrar dokun';return}
oyunMenu.close();
if(k==='tam')$('tam').click();
if(k==='kural')$('soru').click();
if(k==='yeni')$(window.ONLINE?.aktif?'on-cik':'new').click();
if(k==='ana')git('ana')});

// Bildirim uyarıyı kalıcı örtmesin: 4 saniyede silinir (bağlantı koptu uyarısı kalır)
let infoSure;
new MutationObserver(()=>{clearTimeout(infoSure);const t=$('info').textContent;
if(t&&!t.includes('koptu'))infoSure=setTimeout(()=>{if($('info').textContent===t)$('info').textContent=''},4000)}).observe($('info'),{childList:true,characterData:true,subtree:true});

// Geri alınamayan düğmeler iki tıklama ister (3 saniye içinde)
document.head.insertAdjacentHTML('beforeend',`<style>body .ust button.onay:not([hidden]){width:auto;padding:0 12px;font-size:14px;white-space:nowrap}</style>`);
const onayGeri=b=>{b.textContent=b.dataset.eski;delete b.dataset.eski;b.classList.remove('onay')};
function onayli(b){if(b.dataset.eski!=null){clearTimeout(b.onaySure);onayGeri(b);return true}
b.dataset.eski=b.textContent;b.textContent='Emin misin?';b.classList.add('onay');b.onaySure=setTimeout(()=>onayGeri(b),3000);return false}
// Yeni oyun: yalnız süren oyunda sorulur. Telefonda ☰ menüsü zaten soruyor
$('new').onclick=()=>{if(genisEkran.matches&&s.win==null&&!onayli($('new')))return;start()};
const istSil=$('sifirla').onclick;
$('sifirla').onclick=()=>{if(onayli($('sifirla')))istSil()};

// ---- Tema: yazı tipleri ve ana menü düzeni ----
document.head.insertAdjacentHTML('beforeend',`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@500;700;800&display=swap">
<style>
body,dialog{font-family:Nunito,'Segoe UI',system-ui,sans-serif}
button,.ekran h2,.ekran h3,.sayfa h3,.zorluk-rozet,#zorluk-etiket,.seviye>b,.halka b{font-family:Fredoka,'Trebuchet MS',sans-serif}
button{font-weight:600;letter-spacing:.2px}
.ekran h2{font-weight:700}
#ana h2{font-family:Fredoka,'Arial Black',sans-serif;font-weight:700}
#ana .dizi{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
#ana .dizi>button{grid-column:1/-1;height:58px;font-size:20px;display:flex;align-items:center;justify-content:center;gap:10px}
#ana .dizi>button[hidden]{display:none}
#ana .dizi>.altin{height:70px;font-size:28px}
#ana .dizi>:is([data-git=rehber],[data-git=istat],[data-git=ayar]){grid-column:auto;flex-direction:column;gap:4px;height:80px;padding:0 4px;font-size:15px}
.simge{width:26px;height:26px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
</style>`);
const simgeli=(b,yol,ad)=>{if(b)b.innerHTML=`<svg class="simge" viewBox="0 0 24 24" aria-hidden="true"><path d="${yol}"/></svg><span>${ad}</span>`};
const anaDugme=k=>document.querySelector(`#ana [data-git="${k}"]`);
simgeli(anaDugme('rehber'),'M12 6C9 4 5 4 3 5v14c2-1 6-1 9 1 3-2 7-2 9-1V5c-2-1-6-1-9 1zM12 6v14','Nasıl oynanır');
simgeli(anaDugme('istat'),'M5 20v-7M12 20V4M19 20V9','İstatistikler');
// Ayar simgesi: üç kaydırıcı
simgeli(anaDugme('ayar'),'M4 6h10M18 6h2M16 4v4M4 12h2M10 12h10M8 10v4M4 18h10M18 18h2M16 16v4','Ayarlar');
simgeli([...document.querySelectorAll('#ana .dizi button')].find(b=>b.textContent.includes('Online')),'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18','Online (2 Kişilik)');

// ---- Tema: ara menülerde ortak panel ve sol üstte geri düğmesi ----
document.head.insertAdjacentHTML('beforeend',`<style>
:is(#sec,#rehber,#ayar,#istat,#online).ekran{padding-top:74px}
:is(#sec,#rehber,#ayar,#istat,#online) .kutu{box-sizing:border-box;padding:18px 22px 22px;border-radius:28px;background:#101d33d9;border:2px solid #ffd45c55;box-shadow:0 24px 60px #000a}
#ayar .kutu{max-width:520px}
:is(#sec,#rehber,#ayar,#istat,#online) .kutu h2{margin:0 0 16px;font-size:clamp(30px,5vw,46px)}
:is(#sec,#rehber,#ayar,#istat,#online) [data-git=ana]:not([hidden]){position:fixed;z-index:5;top:14px;left:18px;box-sizing:border-box;width:auto;height:48px;margin:0;padding:0 20px;font-size:17px}
#ayar .kutu>br{display:none}
@media(max-width:600px){:is(#sec,#rehber,#ayar,#istat,#online) .kutu{padding:14px 12px 16px;border-radius:20px}}
@media(prefers-reduced-motion:no-preference){:is(#sec,#rehber,#ayar,#istat,#online)[open] .kutu{animation:temaBelir .22s ease-out}}
@keyframes temaBelir{from{opacity:0}}
</style>`);

// ---- Telefon: rehber sayfaları kaydırmadan sığsın ----
document.head.insertAdjacentHTML('beforeend',`<style>
@media(max-width:600px){
#rehber.ekran{padding:8px}
#rehber .kutu{padding:0;border:0;border-radius:0;background:none;box-shadow:none}
#rehber .kutu h2{height:48px;line-height:48px;margin:0 0 6px;padding-left:92px;font-size:22px;white-space:nowrap}
#rehber [data-git=ana]:not([hidden]){top:8px;left:8px;padding:0 12px;font-size:15px}
#rehber .sayfa{height:calc(100vh - 136px);height:calc(100dvh - 136px)}
#rehber .gez{margin:8px 0 0}
}
</style>`);
