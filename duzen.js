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
body #iskarta button,body #iskarta.sec button[data-i]{width:var(--k)}
body #iskarta .taslar{min-height:calc(var(--k)*1.333 + 6px)}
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
body main>#deste{gap:18px;margin:4px 0}
body main>#deste button{width:var(--k);height:calc(var(--k)*1.333 + 12px)}
body main>#deste button svg,body .isk-kutu .isk-yuva{width:var(--k)}
body #rakip{grid-template-columns:repeat(8,var(--k));height:auto;margin:2px auto}
body #rakip span{width:100%}
}
</style>`);
// PC'de deste ile ıskartayı yan yana koyan sarmalayıcı; telefonda eski sıralama kalır
const genisEkran=matchMedia('(min-width:800px) and (min-aspect-ratio:1/1)'),orta=document.createElement('div');orta.id='orta';
function yerlestir(){const d=$('deste'),i=$('iskarta');
if(genisEkran.matches){if(!orta.isConnected){i.before(orta);orta.append(d,i)}}
else if(orta.isConnected){orta.before(d,i);orta.remove()}}
genisEkran.addEventListener('change',()=>{yerlestir();render()});yerlestir();render();
