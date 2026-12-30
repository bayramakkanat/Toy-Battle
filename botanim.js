// Bilgisayarın yerleştirmesi görünür: karo ıstakadan kalkar, yüzünü gösterir, haritadaki üsse uçar
// v: online'da rakibin eli gizli olduğu için asker numarası sunucudan gelir
function rakipUcur(i,n,v,bitince){
const kaynak=$('rakip').children[i],mat=$('map').getScreenCTM();
if(!kaynak||!mat)return bitince();
const oyun=gen,a=kaynak.getBoundingClientRect(),[x,y]=P[n];
// Hedef: karonun haritada çizildiği yer (x-6.5, y-10, 13x17 birim)
const kose=new DOMPoint(x-6.5,y-10).matrixTransform(mat),w=13*mat.a,h=17*mat.d;
const e=document.createElement('div');
e.style.cssText=`position:fixed;z-index:30;pointer-events:none;left:${kose.x}px;top:${kose.y}px;width:${w}px;height:${h}px;filter:drop-shadow(0 8px 12px #000a)`;
e.innerHTML=tile(v,1,'width="100%" height="100%"');
document.body.append(e);kaynak.style.visibility='hidden';
const dx=a.left+a.width/2-(kose.x+w/2),dy=a.top+a.height/2-(kose.y+h/2),k=a.width/w;
const goster=`translate(${dx}px,${dy+70}px) scale(1.8)`;
e.animate([
{transform:`translate(${dx}px,${dy}px) scale(${k})`},
{transform:goster,offset:.25},
{transform:goster,offset:.6},
{transform:'none'}],
{duration:Math.round(1600*HIZ),easing:'ease-in-out'}).onfinish=()=>{e.remove();if(oyun===gen)bitince()};
}
const anindaKoy=place;
place=function(i,n){
if(s.turn!==1)return anindaKoy(i,n);
rakipUcur(i,n,s.rack[1][i],()=>anindaKoy(i,n));
};
