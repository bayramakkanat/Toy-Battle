// Kazanılan madalyalar haritadan kalkıp sırayla soldaki şeritteki yuvasına uçar
let mOyun=null,mAlinan=[],mSayi=[0,0],mUcan=[];
const madalyasizCiz=render;
render=function(){
madalyasizCiz();
if(mOyun!==gen){mOyun=gen;mAlinan=[];mSayi=[0,0];mUcan=[];document.querySelectorAll('.madalya-ucan').forEach(e=>e.remove())}
const mat=$('map').getScreenCTM();
// Şeritteki madalyalar: önce senin, sonra bilgisayarınkiler
const serit=[...$('map').children].find(g=>g.querySelector(':scope>title')?.textContent.startsWith('Madalya:'));
const yuvalar=serit?[...serit.querySelectorAll(':scope>g')]:[];
const adet=Math.min(s.med[0],GOAL),yuva=(p,k)=>k<GOAL?yuvalar[(p?adet:0)+k]:null;
const yeni=[[],[]];
MED.forEach((yerler,i)=>{const p=s.claim[i];if(p!=null&&!mAlinan[i]){mAlinan[i]=true;yeni[p].push(...yerler)}});
let sira=0;
for(const p of[0,1]){yeni[p].forEach(([x,y],j)=>{const k=mSayi[p]+j,hedef=yuva(p,k);if(!hedef||!mat)return;
const h=hedef.transform.baseVal.getItem(0).matrix,a=new DOMPoint(x,y).matrixTransform(mat),b=new DOMPoint(h.e,h.f).matrixTransform(mat);
// Kutu yuva boyunda çizilir, haritadaki yıldız boyuna küçültülerek başlar: büyürken bulanıklaşmaz, yuvaya tam boyda oturur
const yr=hedef.transform.baseVal.getItem(1).matrix.a*50,r=yr*mat.a,ilk=2.1/yr;
const e=document.createElement('div'),u={p,k};
e.className='madalya-ucan';
e.style.cssText=`position:fixed;z-index:30;pointer-events:none;left:${a.x-r}px;top:${a.y-r}px;width:${2*r}px;height:${2*r}px;filter:drop-shadow(0 0 8px #ffd45c)`;
e.innerHTML=`<svg viewBox="-50 -50 100 100" style="width:100%;height:100%;display:block">${madalyonNet(0,0,50)}</svg>`;
document.body.append(e);mUcan.push(u);
const dx=b.x-a.x,dy=b.y-a.y,oyun=gen;
e.animate([
{transform:`scale(${ilk})`},
{transform:`translate(0,-18px) scale(${ilk*2.6})`,offset:.3},
{transform:`translate(${dx}px,${dy}px) scale(1)`}],
{duration:1100,delay:sira++*300,easing:'ease-in-out',fill:'both'}).onfinish=()=>{e.remove();if(oyun!==gen)return;
mUcan.splice(mUcan.indexOf(u),1);render()}})}
mSayi=[...s.med];
// Henüz varmamış madalyanın yuvası boş görünür
mUcan.forEach(u=>{const g=yuva(u.p,u.k);if(g)g.style.visibility='hidden'})};
