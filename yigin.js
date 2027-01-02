// Üsteki yığına bakma: tıkla (yerleştirme yapmıyorken) ya da her zaman sağ tık / basılı tut
document.head.insertAdjacentHTML('beforeend',`<style>
#yigin{max-width:min(620px,94vw);border:0;border-radius:18px;padding:16px;background:#172a44;color:#eef6ff;text-align:center;box-shadow:0 20px 60px #000c}
#yigin::backdrop{background:#0008}
#yigin ol{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;list-style:none;padding:0;margin:0 0 14px}
#yigin li{width:80px;font-size:13px}#yigin li svg{display:block;width:100%}
#map g[data-n]{-webkit-touch-callout:none;user-select:none}
</style>`);
document.body.insertAdjacentHTML('beforeend','<dialog id="yigin" aria-label="Üsteki askerler"><ol></ol><form method="dialog"><button>Kapat</button></form></dialog>');

function yiginAc(n){const y=s.st[n];if(!y.length)return false;
// Soldan sağa: en üstteki karodan en alttakine
$('yigin').querySelector('ol').innerHTML=[...y].reverse().map((t,i)=>`<li>${tile(t.v,t.p)}${y.length<2?'':i===0?'En üst':i===y.length-1?'En alt':'↓'}</li>`).join('');
$('yigin').showModal();return true}

const usBul=e=>{const g=e.target.closest('g[data-n]');return g?+g.dataset.n:null};
$('map').addEventListener('click',e=>{const n=usBul(e);if(n==null)return;
const hamle=s.turn===0&&s.win==null&&(usHedefleri().length?usHedefleri().includes(n):mode==='robot'?targets(s,0,s.from).includes(n):sel!=null&&legal(s,0,s.rack[0][sel]).includes(n));
if(!hamle&&yiginAc(n))e.stopPropagation()},true);
$('map').addEventListener('contextmenu',e=>{const n=usBul(e);if(n!=null&&yiginAc(n))e.preventDefault()});
// Dokunmatik cihazlarda uzun basınca yığını aç
let basTimer=null,basN=null;
$('map').addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;const n=usBul(e);if(n==null||!s.st[n].length)return;basN=n;clearTimeout(basTimer);basTimer=setTimeout(()=>{if(basN===n&&yiginAc(n))basN=null},480)});
['pointerup','pointercancel','pointermove'].forEach(ev=>$('map').addEventListener(ev,()=>{clearTimeout(basTimer);basN=null}));
// Pencerenin dışına tıklayınca kapanır
$('yigin').onclick=e=>{if(e.target===$('yigin'))$('yigin').close()};
