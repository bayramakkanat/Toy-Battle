// Ana menü, harita seçimi, görselli rehber, istatistik ve oyun sonu ekranı
document.head.insertAdjacentHTML('beforeend',`<style>
#harita{display:none}
.ekran{box-sizing:border-box;width:100%;height:100vh;height:100dvh;max-width:100%;max-height:100dvh;margin:0;border:0;padding:16px;overflow-x:hidden;overflow-y:auto;color:#eef6ff;text-align:center;background:linear-gradient(#0e1a2cd9,#172a44f2),url(img/turnuva2.jpg) center/cover}
.kutu{width:100%;max-width:720px;margin:auto}
.ekran[open]{display:flex;flex-direction:column} /* margin:auto ile dikey ve yatay ortalar; uzun sayfa yine kayar */
@media(min-width:1200px) and (min-height:920px){#ayar .kutu,#son .kutu{zoom:1.15}}
.ekran h2{font:900 clamp(30px,6vw,54px) 'Trebuchet MS',sans-serif;color:#ffd45c;text-shadow:0 4px 0 #9a6500,0 8px 20px #000a;margin:8px 0 14px}
.ekran h3{color:#ffd45c;margin:22px 0 8px}
.dizi{display:flex;flex-direction:column;gap:10px;max-width:300px;margin:auto}.dizi button{font-size:19px;padding:13px}
.ekran .altin{background:linear-gradient(#ffe27a,#f2ad0c);box-shadow:0 4px 0 #9a6500}
.vitrin{display:flex;justify-content:center;align-items:center;gap:14px;margin:0 auto 14px}
.vitrin span{width:clamp(78px,15vh,145px);filter:drop-shadow(0 10px 14px #000a)}.vitrin span:nth-child(1){transform:rotate(-8deg)}.vitrin span:nth-child(2){width:clamp(92px,19vh,175px)}.vitrin span:nth-child(3){transform:rotate(8deg)}
.vitrin svg{display:block;width:100%}
.kunye{margin-top:16px;font-size:13px;line-height:1.5;opacity:.75}
.haritalar{display:flex;gap:16px;justify-content:center;flex-wrap:wrap;margin-bottom:14px}
.haritalar button{width:210px;padding:8px}.haritalar img{display:block;width:100%;height:clamp(210px,36vh,300px);object-fit:cover;border-radius:8px;margin-bottom:6px}
@media(max-width:600px){.haritalar{display:grid;grid-template-columns:1fr 1fr;gap:10px}.haritalar button{width:auto;min-width:0;padding:6px}.haritalar img{height:clamp(120px,22vh,220px)}}
.satir{display:flex;gap:14px;align-items:center;text-align:left;background:#0006;border-radius:14px;padding:10px;margin:8px 0}
.satir>span{width:72px;flex:none}.satir svg{display:block;width:100%;border-radius:8px}
/* Oyun ekranı: geniş ekranda taş alanı ve ıstaka daha büyük */
@media(min-width:1150px) and (min-aspect-ratio:1/1){
main{grid-template-columns:auto clamp(440px,min(calc(100vw - 70vh - 90px),96vh),1000px)}
#rakip{max-width:600px}
#deste button{width:100px;height:138px}#deste button svg{width:94px}}
/* Üzerine gelme efektleri */
#rack button:not(.kilitli):hover{transform:translateY(-8px) scale(1.09);position:relative;z-index:2}
#rack button.sel:not(.kilitli):hover{transform:translateY(-11px) scale(1.09)}
#deste button{transition:transform .15s,filter .15s}
#deste div:not(.rakip) button:not(:disabled):is(:hover,:focus-visible){transform:translateY(-7px) scale(1.07);filter:drop-shadow(0 0 10px #ffd45c) brightness(1.12)}
</style>`);

const oku=()=>{try{return JSON.parse(localStorage.getItem('tb-ist'))||{g:0,m:0}}catch{return{g:0,m:0}}};
let oynandi=false,sayildi=null;
const ekran=(id,ic)=>document.body.insertAdjacentHTML('beforeend',`<dialog class="ekran" id="${id}"><div class="kutu">${ic}</div></dialog>`);
const geri='<div class="dizi"><button data-git="ana">← Geri</button></div>';
const vitrin=()=>{document.querySelector('.vitrin').innerHTML=[[4,0],[0,0],[7,1]].map(([v,p])=>`<span>${tile(v,p)}</span>`).join('')};
ekran('ana',`<h2>TOY BATTLE</h2><div class="vitrin"></div><div class="dizi">
<button id="devam">Devam et</button><button class="altin" data-git="sec">▶ Oyna</button><button data-git="rehber">Nasıl oynanır?</button><button data-git="istat">📊 İstatistikler</button><button data-git="ayar">⚙ Ayarlar</button></div>
<p class="kunye">Tasarım: Paolo Mori &amp; Alessandro Zucchini · Çizim: Paul Mafayon<br>© Repos Production, 2025 · Kişisel, aile içi kullanım için dijital uyarlama</p>`);
ekran('sec',`<h2>Harita seç</h2><div class="haritalar">${[['turnuva','Turnuva','turnuva2.jpg','7 madalya, kalp üsleri'],['sahil','Sahil','sahil.jpg','5 madalya, karakol ve iskeleler']].map(([k,a,r,n])=>`<button data-harita="${k}"><img src="img/${r}" alt=""><b>${a}</b><br><small>${n}</small></button>`).join('')}</div>${geri}`);
ekran('rehber','');
ekran('ayar',`<h2>Ayarlar</h2><div class="dizi"><button id="mtam">⛶ Tam ekran</button><button id="mhiz"></button></div><br>${geri}`);
ekran('istat',`<h2>İstatistikler</h2><div id="ist"></div><div class="dizi"><button data-git="ana">← Geri</button><button id="sifirla">İstatistiği sıfırla</button></div>`);
document.head.insertAdjacentHTML('beforeend',`<style>
#istat .kutu{max-width:660px}
.ozet{display:grid;grid-template-columns:1fr auto 1fr;gap:16px;align-items:center;margin-bottom:18px}
.ozet>div{background:#0007;border:2px solid #ffffff26;border-radius:18px;padding:16px 4px}
.ozet>div b{display:block;font-size:42px;line-height:1.1}.ozet .g{border-color:#6fd08c88}.ozet .g b{color:#6fd08c}.ozet .m{border-color:#ef6a5e88}.ozet .m b{color:#ef6a5e}
.halka{display:grid;place-content:center;width:var(--boy);height:var(--boy);margin:auto;border-radius:50%;background:radial-gradient(closest-side,#101d33 76%,#0000 78% 99%,#0000),conic-gradient(#ffd45c calc(var(--p)*1%),#ffffff1f 0)}
.halka b{font-size:calc(var(--boy)*.23);color:#ffd45c}.ozet .halka{--boy:clamp(118px,30vw,164px)}.ozet .halka small{opacity:.75}
.seviyeler{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
.seviye{box-sizing:border-box;width:calc((100% - 40px)/5);padding:12px 4px;border-radius:16px;background:#0007;border:2px solid #ffffff1f}
.seviye.oynandi{border-color:#ffd45c80}.seviye>b{display:block;font-size:17px}
.seviye .yildizlar{justify-content:center;margin:2px 0 8px}.seviye .yildizlar i{color:#ffffff26}.seviye .yildizlar i.dolu{color:#ffd45c}
.seviye .halka{--boy:74px}.seviye p{margin:8px 0 0;font-size:20px;font-weight:800}.seviye p span{color:#6fd08c}.seviye p em{font-style:normal;color:#ef6a5e}.seviye p i{font-style:normal;opacity:.4;margin:0 6px}
#ist>small{display:block;margin-top:10px;opacity:.65}#istat .dizi{flex-direction:row;margin-top:18px;gap:12px}#istat .dizi button{flex:1;font-size:16px}
@media(max-width:600px){.ozet{gap:8px}.ozet>div b{font-size:30px}.seviye{width:calc((100% - 20px)/3)}}
</style>`);
function istatistikYaz(){const i=oku(),oran=z=>z.g+z.m?Math.round(100*z.g/(z.g+z.m)):0,yildizSayisi={zor:1,uzman:2,efsane:3};
const halka=(z,alt='')=>`<div class="halka" style="--p:${oran(z)}"><b>${z.g+z.m?'%'+oran(z):'—'}</b>${alt}</div>`;
const seviyeler=Object.entries(zorlukAd).map(([k,a])=>[k,a,i.z?.[k]||{g:0,m:0}]);
const eski=i.g+i.m-seviyeler.reduce((t,[,,z])=>t+z.g+z.m,0);
$('ist').innerHTML=`<div class="ozet"><div class="g"><b>${i.g}</b>Galibiyet</div>${halka(i,`<small>${i.g+i.m} maç</small>`)}<div class="m"><b>${i.m}</b>Mağlubiyet</div></div><div class="seviyeler">${seviyeler.map(([k,a,z])=>`<div class="seviye${z.g+z.m?' oynandi':''}"><b>${a}</b><div class="yildizlar" aria-label="${yildizSayisi[k]||0} yıldız">${[0,1,2].map(n=>`<i class="${n<(yildizSayisi[k]||0)?'dolu':''}">★</i>`).join('')}</div>${halka(z)}<p title="Galibiyet – mağlubiyet"><span>${z.g}</span><i>–</i><em>${z.m}</em></p></div>`).join('')}</div>${eski>0?`<small>${eski} eski maçın zorluğu kayıtlı değil; yalnız toplamda sayılır.</small>`:''}`}
ekran('son',`<div class="levha"><div id="arma" aria-hidden="true"></div><h2 id="sonuc"></h2><div class="zorluk-rozet" id="son-zorluk"></div><p id="neden"></p><div id="skor"></div>
<div class="dugmeler"><button class="altin" id="tekrar">Tekrar oyna</button><button data-git="ana">Ana menü</button></div></div>`);
// Sonuç levhası: kazanan takımın rengini alır, madalyalar oyundaki yuvalar gibi dolar
document.head.insertAdjacentHTML('beforeend',`<style>
#son{--renk:#2374c4;--koyu:#0f4678}#son.kayip{--renk:#c13b32;--koyu:#6f1a15}
#son .kutu{max-width:560px}
.levha{margin-top:76px;padding:0 26px 26px;border-radius:30px;border:4px solid #ffd45c;background:linear-gradient(var(--renk),var(--koyu) 190px,var(--koyu) 240px,#101d33 240px);box-shadow:0 10px 0 #9a6500,0 30px 70px #000c}
#arma{width:128px;height:150px;margin:-76px auto 0;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 12px 14px #000a)}
#arma svg{display:block;width:100%;max-height:100%}
#son h2{font-size:clamp(34px,7vw,52px);line-height:1.1;margin:8px 0 6px;color:#fff;text-shadow:0 4px 0 #0007}
/* Koyu alan açıklama satırıyla başlar: renk sınırı her ekran boyunda yazının üstünde kalır */
#neden{font-size:18px;margin:0 -26px;padding:20px 26px 30px;background:#101d33}
#skor>div{display:grid;grid-template-columns:96px 1fr 28px;gap:10px;align-items:center;margin:12px 0;text-align:left}
#skor span{display:flex;align-items:center;gap:4px;min-width:0}
#skor .serit{flex:1;min-width:0;display:block;border-radius:0 99px 99px 0}
#skor .rozet{flex:none;width:clamp(48px,13vw,66px);aspect-ratio:552/365;filter:drop-shadow(0 2px 3px #0008)}
#skor .f{transform-box:fill-box;transform-origin:center}
#son svg.yil{clip-path:circle(50%)}
#skor em{font-style:normal;font-weight:800;font-size:24px;text-align:right}
#son .dugmeler{display:flex;gap:14px;margin-top:28px}#son .dugmeler button{flex:1;font-size:19px;padding:15px}
@media(prefers-reduced-motion:no-preference){
#son[open] .levha{animation:levha .45s cubic-bezier(.2,1.4,.4,1) both}
#son[open] #skor .f{animation:dol .35s cubic-bezier(.2,1.8,.4,1) both}}
@keyframes levha{from{opacity:0;transform:scale(.8)}}@keyframes dol{from{transform:scale(0)}}
</style>`);
const zorlukAd={kolay:'Kolay',normal:'Normal',zor:'Zor',uzman:'Uzman',efsane:'Efsane'};
function sonucYaz(o,kale){const w=o.win;
$('son').classList.toggle('kayip',!!w);
$('sonuc').textContent=w?'Bilgisayar kazandı':'Kazandın!';
$('son-zorluk').textContent=zorlukAd[ZORLUK]+' mod';
$('neden').textContent=kale?(w?'Karargâhın ele geçirildi.':'Rakip karargâhı ele geçirdin.'):o.med[w]>=GOAL?(w?'Bilgisayar madalya hedefine ulaştı.':'Madalya hedefine ulaştın.'):o.med[0]===o.med[1]?(w?'Madalyalar eşitti; hamle yapamadığın için kaybettin.':'Madalyalar eşitti; bilgisayar hamle yapamadığı için kazandın.'):'Hamle kalmadı, madalyası çok olan kazandı.';
// Karargâhla bitişte oyunu bitiren asker, diğerlerinde büyük madalya
// Şeritteki madalyonla aynı vektör çizim
const yildiz=()=>`<svg class="yil" viewBox="0 0 100 100">${madalyonNet(50,50,50)}</svg>`;
$('arma').innerHTML=kale?tile(topOf(o,HQS[1-w].find(h=>topOf(o,h)?.p===w)).v,w):yildiz();
// Her satır haritadaki şeridin kendi yarısıdır (yatay): solda büyük hedef rozeti, sağa doğru dolar.
const satirSerit=p=>{if(GOAL!==5&&GOAL!==7)return`<svg class="serit" viewBox="0 0 ${GOAL*360} 552"><rect width="${GOAL*360}" height="552" rx="140" fill="#0008"/>${Array.from({length:GOAL},(_,i)=>i<o.med[p]?`<g class="f" style="animation-delay:${.3+i*.07}s">${madalyonNet(180+i*360,276,160)}</g>`:`<circle cx="${180+i*360}" cy="276" r="140" fill="${COL(p)[2]}"/>`).join('')}</svg>`;const kirmizi=p^TAKIM,bes=GOAL===5,boy=bes?5152:5880,orta=bes?2579:2934,img=`img/madalya${bes?5:''}.png`;
const yuva=kirmizi?(bes?[676,1149,1625,2099]:YUVA[0]):(bes?[4475,3996,3523,3047]:YUVA[1]);
// X: rozet ucundan uzaklık
const X=v=>kirmizi?v:boy-v;
const dolu=[...yuva,orta].slice(0,Math.min(o.med[p],GOAL)).map((v,i)=>`<g class="f" style="animation-delay:${.3+i*.07}s">${madalyonNet(X(v),276,160)}</g>`).join('');
// Şerit tek parçadır: rozet ucu şeridin devamı olarak yatar, yalnız ortasındaki yıldız dik çevrilir.
// Sağ uçta sarı dairenin kendi renkli yarısı aynalanır, karşı takımın rengi görünmez.
const resim=`<image href="${img}" width="552" height="${boy}" transform="${kirmizi?'translate(0 552) rotate(-90)':`translate(${boy} 0) rotate(90)`}"/>`;
const m=X(orta)-6,cx=kirmizi?190:182;
return`<svg class="serit" viewBox="0 0 ${m+230} 552"><clipPath id="sana${p}"><rect width="${m}" height="552"/></clipPath><clipPath id="sayna${p}"><rect x="${m-230}" width="230" height="552"/></clipPath><clipPath id="syildiz${p}"><circle cx="${cx}" cy="276" r="195"/></clipPath>
<g clip-path="url(#sana${p})">${resim}</g><g transform="translate(${2*m} 0) scale(-1 1)"><g clip-path="url(#sayna${p})">${resim}</g></g>
<g transform="rotate(-90 ${cx} 276)"><g clip-path="url(#syildiz${p})">${resim}</g></g>
<text x="${cx}" y="360" font-size="240" font-weight="900" text-anchor="middle" fill="#fff" stroke="#5a3600" stroke-width="32" paint-order="stroke">${GOAL}</text>${dolu}</svg>`};
kutla(!w);
$('skor').innerHTML=[0,1].map(p=>`<div class="${p?'bot':''}"><b>${p?'Bilgisayar':'Sen'}</b><span aria-hidden="true">${satirSerit(p)}</span><em>${o.med[p]}</em></div>`).join('')}
// Kazanınca arkada dönen ışık huzmeleri (CSS) ve tek seferlik konfeti
function kutla(kazandi){$('son').querySelectorAll('.konfeti').forEach(e=>e.remove());
if(!kazandi)return;
for(let i=0;i<70;i++){const e=document.createElement('i');e.className='konfeti';
e.style.left=Math.random()*100+'vw';e.style.background=['#ffd45c','#55a9ee','#ef6a5e','#6fd08c','#fff'][i%5];
$('son').append(e);
e.animate([{transform:'translate(0,0) rotate(0deg)'},{transform:`translate(${Math.random()*160-80}px,105vh) rotate(${Math.random()*1440-720}deg)`}],
{duration:2200+Math.random()*1800,delay:Math.random()*900,easing:'cubic-bezier(.3,.2,.7,1)',fill:'both'}).onfinish=()=>e.remove()}}
$('son').insertAdjacentHTML('afterbegin','<div id="isik" aria-hidden="true"></div>');
document.head.insertAdjacentHTML('beforeend',`<style>
#isik{position:fixed;z-index:-1;pointer-events:none;left:50%;top:50%;width:180vmax;height:180vmax;translate:-50% -50%;background:repeating-conic-gradient(#ffd45c30 0 8deg,#0000 8deg 24deg);-webkit-mask-image:radial-gradient(closest-side,#000 15%,#0000 70%);mask-image:radial-gradient(closest-side,#000 15%,#0000 70%);animation:isik 40s linear infinite}
#son.kayip #isik{display:none}
@keyframes isik{to{rotate:360deg}}
.konfeti{position:fixed;z-index:2;top:-20px;width:9px;height:15px;border-radius:2px;pointer-events:none}
/* Takım rengi şeridin resminden gelir, arkasına ayrıca renk konmaz. Telefonda şerit isim ve sayının altına iner */
body #skor span{background:none!important}
/* Telefon: kutu kenarlara yaklaşır; isim üstte, sayı şeridin sağında aynı hizada */
@media(max-width:480px){#son.ekran{padding:16px 8px}#son .levha{padding:0 12px 20px}body #neden{margin:0 -12px;padding:20px 12px 26px}
#skor>div{grid-template-columns:minmax(0,1fr) auto;gap:4px 8px}#skor b{grid-column:1/-1}#skor span{grid-column:1;grid-row:2}#skor em{grid-column:2;grid-row:2}}
</style>`);
// Zorluk seçimi (harita ekranında, tarayıcıda hatırlanır)
$('sec').querySelector('h2').insertAdjacentHTML('afterend',`<div class="sira" role="group" aria-label="Zorluk">${[['kolay','Kolay'],['normal','Normal'],['zor','Zor'],['uzman','Uzman'],['efsane','Efsane']].map(([k,a])=>`<button data-zorluk="${k}">${a}</button>`).join('')}</div>`);
function zorlukSec(z){ZORLUK=['kolay','zor','uzman','efsane'].includes(z)?z:'normal';
$('sec').querySelectorAll('[data-zorluk]').forEach(b=>{const on=b.dataset.zorluk===ZORLUK;b.classList.toggle('altin',on);b.setAttribute('aria-pressed',on)});
if($('zorluk-etiket'))$('zorluk-etiket').textContent=zorlukAd[ZORLUK];
try{localStorage.setItem('tb-zorluk',ZORLUK)}catch{}}
$('sec').addEventListener('click',e=>{const b=e.target.closest('[data-zorluk]');if(b)zorlukSec(b.dataset.zorluk)});
let kayitli=null;try{kayitli=localStorage.getItem('tb-zorluk')}catch{}
zorlukSec(kayitli);

// Özel üs görselleri haritaların kendi resminden, yetenek işareti de içinde kalacak şekilde kesilir: [resim, x, y, kenar]
const KES=[['sahil',18.3,121.4,18],['turnuva2',13,49,20],['sahil',13.6,98,20],['sahil',82,43.3,20],['sahil',82.2,75.3,20]];
const kes=([r,x,y,b=18])=>`<svg viewBox="${x-b/2} ${y-b/2} ${b} ${b}"><image href="img/${r}.jpg" width="100" height="166.7"/></svg>`;
const satir=(g,b,a)=>`<div class="satir"><span>${g}</span><div><b>${b}</b><br>${a}</div></div>`;
// ---- Rehber: aynı boyutta sayfalar ----
document.head.insertAdjacentHTML('beforeend',`<style>
#rehber h2{font-size:30px;margin:0 0 10px}
.sayfa{box-sizing:border-box;height:min(540px,calc(100vh - 210px));overflow:auto;background:#0007;border:2px solid #ffffff30;border-radius:20px;padding:14px 18px;display:flex;flex-direction:column;line-height:1.45}
.sayfa[hidden]{display:none}.sayfa>div{margin:auto 0}.sayfa h3{margin:0 0 10px;font-size:22px}
.sira{display:flex;justify-content:center;align-items:center;gap:8px;margin:8px 0;flex-wrap:wrap}
.t{width:58px;flex:none}.t svg{display:block;width:100%;border-radius:8px}.t.b{width:96px}
.bos{height:58px;border:3px dashed #ffd45c;border-radius:12px;box-sizing:border-box}
.yol{width:28px;height:8px;background:#e8cfa6;border-radius:4px;flex:none}
.iki{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px}.iki .satir{margin:0}.iki.us .satir>span{width:104px}
.gez{display:flex;justify-content:space-between;align-items:center;margin:10px 0}.gez button{min-width:110px}.gez button:disabled{opacity:.35}
/* Ana menü: büyük başlık ve hareketli karolar */
#ana h2{font:900 clamp(44px,min(8vw,11vh),90px)/1.1 'Arial Black','Segoe UI Black',Impact,sans-serif;letter-spacing:2px;white-space:nowrap;-webkit-text-stroke:2px #7a4a00;text-shadow:0 3px 0 #c98a00,0 7px 0 #7a4a00,0 16px 28px #000c}
@media(max-width:600px){#ana h2{font-size:10vw}}
.vitrin span{animation:suzul 3s ease-in-out infinite;transition:scale .2s}
.vitrin span:nth-child(2){animation-delay:-1s}.vitrin span:nth-child(3){animation-delay:-2s}
.vitrin span:hover{scale:1.12}
@keyframes suzul{0%,100%{translate:0 0}50%{translate:0 -14px}}
#zorluk-etiket{display:inline-flex;align-items:center;height:36px;padding:0 12px;border-radius:99px;background:#0006;border:1.5px solid #ffd45c99;color:#ffd45c;font-size:14px;font-weight:800;white-space:nowrap}
.zorluk-rozet{display:inline-block;margin:0 0 12px;padding:4px 14px;border-radius:99px;background:#0005;border:1.5px solid #ffd45c99;color:#ffd45c;font-size:14px;font-weight:800}
</style>`);
const k=(v,p=0,c='')=>`<i class="t ${c}">${tile(v,p)}</i>`,gor=x=>`<i class="t b">${kes(x)}</i>`,bos='<i class="t bos"></i>',yol='<i class="yol"></i>';
const sira=(...x)=>`<div class="sira">${x.join('')}</div>`;
const askerler=(a,b)=>`<div class="iki">${T.slice(a,b).map((t,i)=>satir(tile(a+i,0),`${t[1]} (${a+i||'joker'})`,t[2])).join('')}</div>`;
// Turnuva haritasından bir bölge: 5 üs de senin, ortadaki 3 madalya senin olur. [asker, x, y]
// 3 madalya haritadaki yerinden (çizginin üstünden) temizlenip bölgenin ortasına çizilir
const madalya=(x,y,r)=>madalyonNet(x,y,r); // oyundakiyle aynı madalyon
const sil=[119.37,124.7,130.1].map((y,i)=>`<clipPath id="rsil${i}"><circle cx="51" cy="${y}" r="2.5"/></clipPath><image href="img/turnuva2.jpg" x="5.2" width="100" height="166.7" clip-path="url(#rsil${i})"/>`).join('');
const bolge=()=>`<div style="position:relative;width:min(210px,27vh);margin:8px auto">
<svg viewBox="10 72 82 90" style="display:block;width:100%;border-radius:14px"><image href="img/turnuva2.jpg" width="100" height="166.7"/>${sil}
<path d="M50.8 82.7L38.1 129.2L18.1 151.8H83.3L63.7 129.2Z" fill="#2374c433" stroke="#1769d1" stroke-width="1.2" stroke-dasharray="3 1.5"/>${[104.5,110.5,116.5].map(y=>madalya(50.9,y,2.7)).join('')}</svg>
${[[4,50.8,82.7],[1,38.1,129.2],[7,63.7,129.2],[6,18.1,151.8],[3,83.3,151.8]].map(([v,x,y])=>`<i class="t" style="position:absolute;width:17%;left:${(x-10)/.82}%;top:${(y-72)/.9}%;transform:translate(-50%,-55%)">${tile(v,0)}</i>`).join('')}</div>`;
// Karargahtan karargâha kesintisiz yol ve tamamen dolmuş madalya şeridi
const yolHQ=()=>sira(gor(['turnuva2',50.6,149]),yol,k(2),yol,k(6),yol,k(4),yol,`<i class="t b" style="position:relative">${kes(['turnuva2',50.6,16])}<span style="position:absolute;width:52%;left:24%;top:22%">${tile(7,0)}</span></i>`);
const serit7=()=>`<svg viewBox="0 0 5880 552" style="display:block;width:100%;max-width:520px;margin:6px auto"><image href="img/madalya.png" width="552" height="5880" transform="translate(0 552) rotate(-90)"/>${[5312,4909,4513,4121,3724,3332,2934].map(x=>madalya(x,276,170)).join('')}</svg>`;
// Özel üs işaretleri (haritadakilerin çizimi)
const kart=(renk,ic)=>`<circle cx="20" cy="20" r="18" fill="${renk}" stroke="#fff" stroke-width="3"/><path d="M12 30V16h4q0-7 4-7t4 7h4v14Z" fill="#fff"/>${ic}`;
const tabela=ic=>`<path d="M20 2L39 37H1Z" fill="#fff" stroke="#12809c" stroke-width="2.5" stroke-linejoin="round"/>${ic}`;
const ISARET=[
kart('#e0559a','<path d="M20 17v10M15 22h10" stroke="#e0559a" stroke-width="3"/>'),
kart('#8a6a4a','<text x="20" y="28" font-size="15" text-anchor="middle" fill="#d9453a">♥</text>'),
kart('#2374c4','<path d="M20 17l5 5-5 5-5-5Z" fill="none" stroke="#2374c4" stroke-width="2.5"/>'),
tabela('<text x="20" y="23" font-size="13" text-anchor="middle">🦆</text><text x="20" y="34" font-size="10" font-weight="900" text-anchor="middle" fill="#12809c">4→7</text>'),
tabela('<path d="M14 20l12 12M26 20L14 32" stroke="#12809c" stroke-width="4"/>')];
const us=i=>`<i style="display:block;position:relative">${kes(KES[i])}<svg viewBox="0 0 40 40" style="position:absolute;right:-8px;bottom:-8px;width:52%;filter:drop-shadow(0 2px 4px #000a)">${ISARET[i]}</svg></i>`;
const sayfalar=()=>[
['Amaç',`<p>İki yoldan biriyle kazanırsın.</p><p><b>1. Karargâh:</b> kendi karargâhından bağlı yolla rakibin karargâhına bir asker yerleştir.</p>${yolHQ()}<p><b>veya</b></p><p><b>2. Madalya:</b> haritanın madalya hedefine ilk sen ulaş. Şerit ortaya kadar dolunca kazanırsın.</p>${serit7()}`],
['Hazırlık',`<p>Herkesin 8 türden 3’er, toplam 24 askeri vardır. 4 tanesi gizlice oyundan çıkar.</p>${sira(...[0,1,2,3,4,5,6,7].map(v=>k(v)))}<p>Başlayan oyuncu <b>3 asker</b>, ikinci oyuncu <b>4 asker</b> ile başlar.</p>`],
['Sıranda',`<p>İki hamleden <b>birini</b> yap.</p><p><b>1. Desteden 2 asker çek</b></p>${sira(`<i class="t">${arka(0)}</i>`,'➜',k(2),k(5))}<p>Istakanda en fazla 8 asker olabilir.</p><p><b>2. Haritaya 1 asker yerleştir</b></p>${sira(k(3),'➜',bos)}<p>Önce askerin yeteneği, sonra özel üssün etkisi uygulanır. İkisi de isteğe bağlıdır, istemezsen atlayabilirsin.</p>`],
['Nereye koyabilirsin?',`<div class="iki">${[['✅ Boş bir üsse',[k(3),'➜',bos]],['✅ Kendi askerinin üstüne',[k(1),'➜',k(6)]],['✅ Daha küçük sayılı rakibin üstüne',[k(5),'➜',k(3,1)]],['❌ Eşit veya büyük rakibe konmaz',[k(2),'✖',k(6,1)]]].map(([a,g])=>`<div>${a}${sira(...g)}</div>`).join('')}</div><p><b>Vakvak istisnadır:</b> her askeri kapatır, her asker de onu kapatır.</p>`],
['Bağlantı',`<p>Üs, karargâhından yalnızca <b>kendi askerlerinle</b> kesintisiz bir yolla bağlı olmalı.</p><p>✅ Bağlı</p>${sira(gor(['turnuva2',50.6,149]),yol,k(2),yol,k(6),yol,bos)}<p>❌ Rakip asker yolu keser (boş üs de keser)</p>${sira(gor(['turnuva2',50.6,149]),yol,k(2),yol,k(4,1),yol,bos)}<p>Kanca bağlantı istemez, ama karargâha girmek için yine bağlantı gerekir.</p>`],
['Bölge ve madalya',`<p>Bir bölgenin etrafındaki <b>tüm üsler</b> senin olunca ortasındaki madalyaları alırsın.</p>${bolge()}<p>Kazandığın madalya, bölgeyi sonradan kaybetsen bile sende kalır. Yalnızca en üstteki asker üssün sahibidir.</p>`],
['Askerler (1/2)',askerler(0,4)],
['Askerler (2/2)',askerler(4,8)],
['Özel üsler',`<div class="iki us">${USLER.map(([,a],i)=>{const[b,...c]=a.split(': ');return satir(us(i),b,c.join(': '))}).join('')}</div>`],
['Yeni haritalar',`<div class="iki">${Object.values(YENI_HARITALAR).map(m=>`<div class="satir"><div><b>${m.baslik}</b> (${m.GOAL} madalya)<br>${m.bilgi}</div></div>`).join('')}</div>`],
['Oyunun sonu',`<p>Karargâh ele geçirilince veya madalya hedefine ulaşılınca oyun hemen biter.</p>${sira(k(7),'➜',gor(['turnuva2',50.6,149]))}<p>Sırası gelen oyuncu ne asker çekebiliyor ne yerleştirebiliyorsa oyun yine biter: <b>madalyası çok olan</b> kazanır.</p><p>Madalyalar eşitse hamle yapamayan oyuncu kaybeder.</p>`]];
let no=0,toplam=0;
function sayfaAc(n){no=Math.max(0,Math.min(toplam-1,n));$('rehber').querySelectorAll('.sayfa').forEach((e,i)=>{e.hidden=i!==no;if(i===no)e.scrollTop=0});
$('onceki').disabled=!no;$('sonraki').disabled=no===toplam-1;$('sno').textContent=`${no+1} / ${toplam}`}
const rehber=()=>{const l=sayfalar();toplam=l.length;return`<h2>Nasıl oynanır?</h2>${l.map(([b,i])=>`<section class="sayfa"><div><h3>${b}</h3>${i}</div></section>`).join('')}
<div class="gez"><button id="onceki">← Önceki</button><b id="sno"></b><button id="sonraki">Sonraki →</button></div>${geri}`};
$('rehber').addEventListener('click',e=>{const b=e.target.closest('#onceki,#sonraki');if(b)sayfaAc(no+(b.id==='sonraki'?1:-1))});
$('rehber').addEventListener('keydown',e=>{if(e.key==='ArrowRight')sayfaAc(no+1);if(e.key==='ArrowLeft')sayfaAc(no-1)});

function git(id){document.querySelectorAll('dialog[open]').forEach(d=>d.close());
if(!id)return;
if(id==='ana'){$('devam').hidden=!(oynandi&&s.win==null);vitrin()}
if(id==='rehber'){$('rehber').firstChild.innerHTML=rehber();sayfaAc(0)}
if(id==='istat')istatistikYaz();
$(id).showModal();$(id).scrollTop=0}
function basla(k){oynandi=true;sayildi=null;git();haritaKur(HARITALAR[k])}

document.addEventListener('click',e=>{const g=e.target.closest('[data-git]'),h=e.target.closest('[data-harita]');
if(g)git(g.dataset.git);if(h)basla(h.dataset.harita)});
document.querySelectorAll('.ekran').forEach(d=>d.addEventListener('cancel',e=>e.preventDefault()));
$('devam').onclick=()=>git();
$('tekrar').onclick=()=>basla($('harita').value);
$('mtam').onclick=()=>$('tam').click();
function hizYaz(){$('mhiz').textContent=HIZ<1?'⚡ Oyun hızı: Hızlı':'🐢 Oyun hızı: Normal'}
let kayitliHiz=null;try{kayitliHiz=localStorage.getItem('tb-hiz')}catch{}
HIZ=kayitliHiz==='hizli'?.55:1;hizYaz();
$('mhiz').onclick=()=>{HIZ=HIZ<1?1:.55;try{localStorage.setItem('tb-hiz',HIZ<1?'hizli':'normal')}catch{}hizYaz()};
$('sifirla').onclick=()=>{try{localStorage.removeItem('tb-ist')}catch{}git('istat')};

document.querySelector('.ust').insertAdjacentHTML('afterbegin','<span id="zorluk-etiket" aria-label="Zorluk seviyesi"></span><button data-git="ana" title="Ana menü" aria-label="Ana menü">☰</button>');
$('zorluk-etiket').textContent=zorlukAd[ZORLUK];
$('soru').onclick=()=>{git('rehber');$('rehber').querySelector('[data-git]').onclick=e=>{e.stopPropagation();git()}};

const menuCiz=render;
render=function(){menuCiz();
if($('ana').open)vitrin(); // karo görselleri yüklenince yenilenir
if(oynandi&&s.win!=null&&sayildi!==s){sayildi=s;const i=oku(),son=s.win?'m':'g';i[son]++;i.z=i.z||{};i.z[ZORLUK]=i.z[ZORLUK]||{g:0,m:0};i.z[ZORLUK][son]++;try{localStorage.setItem('tb-ist',JSON.stringify(i))}catch{}
const o=s,kale=HQS[1-o.win].some(h=>topOf(o,h)?.p===o.win); // karargah ele geçirildiyse beklenecek madalya uçuşu yok
setTimeout(()=>{if(s!==o)return;sonucYaz(o,kale);git('son')},kale?1200:2800)}};
// Ana menünün sağ üstünde tam ekran simgesi (tarayıcı desteklemiyorsa gizlenir)
$('ana').insertAdjacentHTML('beforeend','<button id="atam" style="position:absolute;top:14px;right:28px;font-size:22px;min-width:48px" title="Tam ekran aç/kapat" aria-label="Tam ekran aç/kapat">⛶</button>');
$('atam').hidden=$('tam').hidden;
$('atam').onclick=()=>$('tam').click();
git('ana');
// Her şey (haritalar, karolar) yüklenince göster: eski tasarım bir an görünmesin
addEventListener('load',()=>document.body.classList.add('hazir'));
