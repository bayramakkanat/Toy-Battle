// Ses efektleri: dosya yok, hepsi Web Audio ile üretilir
let ac=null,cikis=null,sessiz=false;
try{sessiz=localStorage.getItem('tb-sessiz')==='1'}catch{}
// Tarayıcı sesi ancak bir dokunuştan sonra açar
function sesAc(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
if(!ac){ac=new A();cikis=ac.createGain();cikis.gain.value=.5;cikis.connect(ac.destination)}
if(ac.state==='suspended')ac.resume()}
addEventListener('pointerdown',sesAc,true);addEventListener('keydown',sesAc,true);

function zarf(dugum,t,sure,guc){const g=ac.createGain();g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(guc,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+sure);dugum.connect(g);g.connect(cikis)}
function nota(f,bas=0,sure=.15,guc=.4,tip='sine',son=f){if(!ac||sessiz)return;const t=ac.currentTime+bas,o=ac.createOscillator();o.type=tip;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(son,t+sure);zarf(o,t,sure,guc);o.start(t);o.stop(t+sure+.05)}
function hisirti(bas=0,sure=.2,guc=.3,f1=800,f2=3000){if(!ac||sessiz)return;const t=ac.currentTime+bas,n=Math.ceil(ac.sampleRate*sure),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
const k=ac.createBufferSource(),s2=ac.createBiquadFilter();k.buffer=b;s2.type='bandpass';s2.frequency.setValueAtTime(f1,t);s2.frequency.exponentialRampToValueAtTime(f2,t+sure);k.connect(s2);zarf(s2,t,sure,guc);k.start(t)}

const SES={
sec:()=>nota(660,0,.07,.2,'triangle'),
cek:i=>{hisirti(i*.45,.3,.35,600,3200);nota(520,i*.45+.72,.07,.25,'triangle',300)}, // kayma + ıstakaya oturma
koy:()=>{nota(190,0,.18,.7,'sine',60);hisirti(0,.06,.4,1800,900)},
at:()=>{nota(700,0,.35,.25,'sawtooth',80);hisirti(.05,.3,.3,2500,300)},
kilit:()=>{nota(900,0,.06,.25,'square');nota(450,.09,.12,.3,'square')},
madalya:()=>[784,988,1319].forEach((f,i)=>nota(f,.25+i*.09,.35,.3,'triangle')),
kazan:()=>[523,659,784,1047,784,1047].forEach((f,i)=>nota(f,.3+i*.14,i===5?.7:.2,.35,'triangle')),
kaybet:()=>[392,349,311,262].forEach((f,i)=>nota(f,.3+i*.22,i===3?.7:.25,.3,'triangle'))};

const sesliCek=draw;
draw=function(g,p,k){const once=g.rack[p].length;sesliCek(g,p,k);if(g===s&&typeof gorulen!=='undefined'&&gorulen===gen)for(let i=0;i<g.rack[p].length-once;i++)SES.cek(i)};
const sesliKoy=place;place=function(i,n){SES.koy();return sesliKoy(i,n)};
const sesliAt=zap;zap=function(n){SES.at();return sesliAt(n)};
const sesliMor=magnet;magnet=function(g,p,i){const once=g.rack[1-p].length;sesliMor(g,p,i);if(g===s&&g.rack[1-p].length<once)SES.at()};

let oyunNo=null,madalyaSayisi=0,bitti=false,sonKilit=0;
const sesliCiz=render;
render=function(){sesliCiz();
if(oyunNo!==gen){oyunNo=gen;madalyaSayisi=0;bitti=false;sonKilit=0}
const m=s.med[0]+s.med[1];if(m>madalyaSayisi&&s.win==null)SES.madalya();madalyaSayisi=m;
if(s.kilit.length>sonKilit)SES.kilit();sonKilit=s.kilit.length;
if(s.win!=null&&!bitti){bitti=true;SES[s.win?'kaybet':'kazan']()}};
$('rack').addEventListener('click',e=>{if(e.target.closest('button'))SES.sec()});

// Sessize alma: oyun ekranında ve ayarlarda
document.querySelector('.ust').insertAdjacentHTML('beforeend','<button id="ses"></button>');
$('mtam').insertAdjacentHTML('afterend','<button id="mses"></button>');
function sesYaz(){$('ses').textContent=sessiz?'🔇':'🔊';$('ses').title=sessiz?'Sesi aç':'Sesi kapat';$('ses').setAttribute('aria-label',$('ses').title);$('mses').textContent=sessiz?'🔇 Ses kapalı':'🔊 Ses açık'}
$('ses').onclick=$('mses').onclick=()=>{sessiz=!sessiz;try{localStorage.setItem('tb-sessiz',sessiz?'1':'0')}catch{}sesYaz();sesAc();SES.sec()};
sesYaz();
