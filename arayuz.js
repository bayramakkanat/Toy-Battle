// Sade ekran: üstte simge düğmeleri, kurallar "?" penceresinde
document.head.insertAdjacentHTML('beforeend',`<style>
#draw{display:none!important}
.ust{align-items:center}.ust button{min-width:44px;font-size:18px}
#msg{font-size:17px;font-weight:700}
@media(min-width:1150px) and (min-aspect-ratio:1/1){main{grid-template-columns:auto 440px}main>*{grid-column:2}main>#map{grid-column:1}}
/* Geniş ekranda sağ sütun boş yeri kullanır: ıstaka ve karolar büyür */
@media(min-width:1150px) and (min-aspect-ratio:1/1){
main{grid-template-columns:auto clamp(440px,min(calc(100vw - 70vh - 90px),82vh),760px)}
#rakip{grid-template-columns:repeat(8,minmax(0,1fr));width:100%;max-width:500px;height:auto;aspect-ratio:11/2}#rakip span{width:100%}#rakip svg{display:block}
#iskarta button{width:46px}#iskarta .taslar{min-height:66px}
#deste button{width:88px;height:122px}#deste button svg{width:82px}
#msg{font-size:20px}}
</style>`);
const USLER=[['+1','Destek üssü (sahilde pembe dondurmacı): 1 asker çekersin.'],['♥','Kalp üssü (turnuva çadırları): ıskartadaki 1 askerini seçip ıstakana geri alırsın.'],['🎯','Karakol: rakibin ıstakasından 1 asker seçersin, rakip sıradaki hamlesinde onu oynayamaz.'],['4→7','Vakvaklı iskele: yalnızca Vakvak ve 4, 5, 6, 7 konabilir.'],['✖','Çarpılı iskele: buraya konan askerin yeteneği çalışmaz.']];

const ust=document.querySelector('.ust');
ust.append($('new'));
ust.insertAdjacentHTML('beforeend','<button id="soru" aria-label="Kurallar" title="Kurallar">?</button>');
$('new').textContent='↻';$('new').title='Yeni oyun';$('new').setAttribute('aria-label','Yeni oyun');
const simge=()=>{$('tam').textContent='⛶';$('tam').title=document.fullscreenElement?'Tam ekrandan çık':'Tam ekran'};
simge();document.addEventListener('fullscreenchange',simge);
document.querySelectorAll('#deste div').forEach(d=>[...d.childNodes].forEach(n=>{if(n.nodeType===3)n.remove()}));

const sadeCiz=render;
render=function(){sadeCiz();if($('msg').textContent==='Bir asker seç veya 2 asker çek.')$('msg').textContent='Bir asker seç ya da desteden çek.'};
render();
