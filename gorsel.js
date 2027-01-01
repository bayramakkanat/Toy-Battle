document.head.insertAdjacentHTML('beforeend',`<style>
body{background:radial-gradient(circle at 50% -10%,#3d6a8f,#172a44 55%,#0e1a2c) fixed;color:#eef6ff;min-height:100vh;font-family:'Segoe UI',system-ui,sans-serif}
main{max-width:clamp(360px,68vh,540px)}
h1{text-align:center;font:900 26px 'Trebuchet MS',sans-serif;color:#fff;text-shadow:0 2px 0 #2b6ea8,0 5px 12px #0008}
#score{display:flex;gap:8px}.side{flex:1;border-radius:14px;padding:7px 10px;background:linear-gradient(#2f86d6,#17508c);box-shadow:inset 0 1px #fff6,0 4px 10px #0006}
.side.bot{background:linear-gradient(#dd5348,#8e241d)}.side.on{outline:3px solid #ffd45c}.side small{display:block;opacity:.85}
.pips{display:flex;gap:3px;margin:4px 0}.pips i{flex:1;height:8px;border-radius:4px;background:#0006}.pips i.f{background:linear-gradient(#ffe989,#e59a00)}
#map{margin:10px 0;border-radius:20px;box-shadow:0 0 0 4px #cfe6f7,0 0 0 7px #3b6d96,0 18px 40px #000a}
button{background:linear-gradient(#fff,#cddceb);color:#14283d;border:0;border-radius:12px;box-shadow:0 4px 0 #56748f;font-weight:700;padding:9px 14px}
button:active:not(:disabled){transform:translateY(3px);box-shadow:0 1px 0 #56748f}
#draw{background:linear-gradient(#ffe27a,#f2ad0c);box-shadow:0 4px 0 #9a6500}
#rack{justify-content:center;background:#ffffff14;border:1px solid #ffffff30;border-radius:16px;padding:10px;min-height:74px}
#rack button{width:54px;padding:0;background:none;box-shadow:none;transition:transform .15s}
#rack button:hover{transform:translateY(-4px)}#rack button svg{width:100%}#rack .sel{background:none;transform:translateY(-9px);filter:drop-shadow(0 0 7px #ffd45c)}
#msg,#info{text-align:center}.key{font-size:13px;text-align:center;margin:4px;opacity:.85}
g[data-n]:focus:not(:focus-visible){outline:none}
g[data-n]:focus-visible{outline:2px solid #ffd45c}
g[data-n],#map{-webkit-tap-highlight-color:transparent;user-select:none}
</style>`);
const ART=[];
var TUR=false,IMG='',MED=[],TAKIM=0; // TAKIM: oyuncunun rengi (0 mavi, 1 kırmızı)
const ICON=['∞','+2','»','✖','⇪','−1','+1',''];
const SPECIAL='Destek üssü: buraya asker koyunca (yeteneğinden sonra) 1 asker çekersin. Her yerleştirmede çalışır.';
const COL=p=>p^TAKIM?['#ef6a5e','#c13b32','#7d1f19']:['#55a9ee','#2374c4','#0f4678'];
function tile(v,p,box=''){const c=COL(p);
return`<svg ${box} viewBox="0 0 40 52"><path d="M3 12Q3 6 9 6H13Q20-3 27 6H31Q37 6 37 12V46Q37 51 32 51H8Q3 51 3 46Z" fill="${c[1]}" stroke="${c[2]}" stroke-width="2.5"/><path d="M6 13Q6 9 10 9H30Q34 9 34 13V22Q20 28 6 22Z" fill="${c[0]}"/><rect x="7" y="15" width="26" height="24" rx="6" fill="#fff9"/>${ART[v]?`<image href="${ART[v]}" x="5" y="13" width="30" height="28" preserveAspectRatio="xMidYMid meet"/>`:`<text x="20" y="34" font-size="20" text-anchor="middle">${T[v][0]}</text>`}<circle cx="20" cy="9" r="8" fill="#fff" stroke="${c[2]}" stroke-width="2"/><text x="20" y="13" font-size="11" font-weight="800" text-anchor="middle" fill="${c[2]}">${v||'J'}</text>${ICON[v]?`<circle cx="20" cy="43" r="6.5" fill="${c[2]}"/><text x="20" y="46" font-size="9" font-weight="800" text-anchor="middle" fill="#fff">${ICON[v]}</text>`:''}</svg>`}

// ---- Kış haritası (bir kez çizilir) ----
const shade=(x,y,rx,ry)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#38618c" opacity=".28"/>`;
const pine=([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})">${shade(2,4,6,2.4)}<rect x="-.8" y="1" width="1.6" height="3" fill="#6b4a2f"/>${[[3,5.5],[-1,4.5],[-4.5,3.3]].map(([t,w])=>`<path d="M0 ${t-6}L${w} ${t}Q0 ${t+2} ${-w} ${t}Z" fill="url(#pn)"/><path d="M0 ${t-6}L${w*.55} ${t-2.4}Q${w*.2} ${t-3.4} 0 ${t-2}Q${-w*.25} ${t-3.6} ${-w*.55} ${t-2.4}Z" fill="#fff"/>`).join('')}</g>`;
const rock=([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})">${shade(1,2,5,1.8)}<path d="M-4 2L-3-2 1-3.5 4-1 4.5 2Z" fill="#7f93aa"/><path d="M-3-2L1-3.5 4-1Q1-.5-3-2Z" fill="#fff"/></g>`;
const road=(([a,b],i)=>{const[x1,y1]=P[a],[x2,y2]=P[b],k=i%2?1.6:-1.6,l=Math.hypot(x2-x1,y2-y1);return`M${x1} ${y1}Q${(x1+x2)/2-(y2-y1)/l*k} ${(y1+y2)/2+(x2-x1)/l*k} ${x2} ${y2}`});
const roads=E.map(road).join('');
const BG=`<defs><linearGradient id="sn" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbfdff"/><stop offset="1" stop-color="#bcd5ec"/></linearGradient>
<linearGradient id="pn" x1="0" x2="1"><stop stop-color="#5fa58a"/><stop offset="1" stop-color="#1d5a53"/></linearGradient>
<radialGradient id="ic"><stop stop-color="#e2f8ff"/><stop offset=".6" stop-color="#8fd6f3"/><stop offset="1" stop-color="#3c9ccd"/></radialGradient>
<linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#dbe4ee"/><stop offset="1" stop-color="#93a6bb"/></linearGradient>
<radialGradient id="au" cx=".35" cy=".3"><stop stop-color="#fff6b0"/><stop offset="1" stop-color="#e09100"/></radialGradient></defs>
<rect width="100" height="108" fill="url(#sn)"/>
${[[18,30,20,9],[82,46,18,12],[20,80,22,10],[80,96,20,9],[55,22,16,7]].map(([x,y,a,b])=>`<ellipse cx="${x+1}" cy="${y+1.5}" rx="${a}" ry="${b}" fill="#a9c6e2" opacity=".35"/><ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#fff" opacity=".65"/>`).join('')}
<path d="M34 54C34 45 45 47 52 45S68 48 66 55 58 65 49 63 34 62 34 54Z" fill="url(#ic)" stroke="#fff" stroke-width="2"/>
<path d="M39 51l7-2M55 60l7-3M43 59l3 1" stroke="#fff" stroke-width=".8" stroke-linecap="round" fill="none"/>
<path d="${roads}" fill="none" stroke="#9db7d2" stroke-width="6.4" stroke-linecap="round"/>
<path d="${roads}" fill="none" stroke="#c49a6c" stroke-width="4.4" stroke-linecap="round"/>
<path d="${roads}" fill="none" stroke="#e8cfa6" stroke-width="2.4" stroke-linecap="round"/>
<path d="${roads}" fill="none" stroke="#a67c52" stroke-width=".8" stroke-dasharray=".1 3" stroke-linecap="round"/>
${[[6,7,1.1],[14,4,.8],[27,8,.9],[73,6,1],[92,8,1.2],[84,3,.8],[7,29,1],[93,32,1.1],[50,28,.8],[4,54,1.2],[96,53,1],[9,83,1.1],[93,80,1],[50,82,.85],[6,100,1.2],[18,103,.85],[79,103,.9],[94,101,1.2]].map(pine).join('')}
${[[36,12,.8],[64,14,.7],[96,19,1],[4,42,.9],[95,66,.8],[5,68,1],[37,95,.8],[65,97,.9]].map(rock).join('')}
${Array.from({length:70},(_,i)=>`<circle cx="${i*37%101}" cy="${i*53%109}" r="${i%3*.15+.2}" fill="#fff"/>`).join('')}`;

const flag=(x,y,c)=>`<path d="M${x} ${y}v-6" stroke="#4a3a2a" stroke-width=".7"/><path d="M${x} ${y-6}l5 1.6-5 1.8Z" fill="${c}"/>`;
function castle(x,y,p){const c=COL(p),roof=(a,b,w)=>`<path d="M${a-w} ${b}L${a} ${b-w*1.5}L${a+w} ${b}Z" fill="${c[1]}"/><path d="M${a-w*.45} ${b-w*.8}L${a} ${b-w*1.5}L${a+w*.45} ${b-w*.8}Z" fill="#fff"/>`;
return`<ellipse cx="${x}" cy="${y+1}" rx="12" ry="8.5" fill="url(#ic)" stroke="#fff" stroke-width="1.5"/>${shade(x+2,y+5,10,3)}<path d="M${x-7} ${y+5}v-8h3v2h2.5v-2h3v2h2.5v-2h3v8Z" fill="url(#st)" stroke="#5d7189" stroke-width=".4"/><rect x="${x-9}" y="${y-3}" width="4.4" height="9" rx="1" fill="#e8eef5"/><rect x="${x+4.6}" y="${y-3}" width="4.4" height="9" rx="1" fill="#c3d0df"/>${roof(x-6.8,y-3,3.2)}${roof(x+6.8,y-3,3.2)}<path d="M${x-2.3} ${y+5}v-3q2.3-3.4 4.6 0v3Z" fill="${c[2]}"/>${flag(x,y-3,c[1])}`}
function pad(x,y,sp){const o=(dy,f,r)=>`<path d="M${x-r*.45} ${y-r+dy}h${r*.9}l${r*.55} ${r*.55}v${r*.9}l${-r*.55} ${r*.55}h${-r*.9}l${-r*.55} ${-r*.55}v${-r*.9}Z" fill="${f}"/>`;
return shade(x+1.5,y+4,9,5)+o(2.2,'#566d87',7.6)+o(0,'#fff',7.6)+o(.4,'url(#st)',6.2)+`<path d="M${x-5} ${y-1}l4 1 2-4M${x-2} ${y+5}l1-4 5 1" fill="none" stroke="#7d91a8" stroke-width=".4"/>`+(sp?`<circle cx="${x}" cy="${y}" r="4.6" fill="#1f8a55" opacity=".85"/><rect x="${x-2.6}" y="${y-2}" width="5.2" height="4.4" rx=".6" fill="#fff"/><path d="M${x} ${y-2}v4.4M${x-2.6} ${y}h5.2" stroke="#d9453a" stroke-width=".9"/>`:'')}
const pips=n=>Array.from({length:GOAL},(_,i)=>`<i class="${i<n?'f':''}"></i>`).join('');

render=function(){const me=s.turn===0&&s.win==null,leg=me&&sel!=null?legal(s,0,s.rack[0][sel]):me&&mode==='robot'?targets(s,0,s.from):[];
$('score').innerHTML=[0,1].map(p=>`<div class="side ${p?'bot':''} ${s.win==null&&s.turn===p?'on':''}"><b>${name(p)}</b> ${s.med[p]} / ${GOAL} madalya<div class="pips">${pips(s.med[p])}</div><small>Elde ${s.rack[p].length} asker</small></div>`).join('');
let h=TUR?IMG:BG;
if(TUR)h+=bosYuvalar();
else h+=R.map(([ns,m],i)=>{const x=ns.reduce((a,n)=>a+P[n][0],0)/ns.length,y=ns.reduce((a,n)=>a+P[n][1],0)/ns.length,w=s.claim[i];
return w==null?Array.from({length:m},(_,k)=>{const cx=x+(k-(m-1)/2)*4.8;return shade(cx+.5,y+1.6,2.4,1.2)+`<circle cx="${cx}" cy="${y}" r="2.3" fill="url(#au)" stroke="#9a6500" stroke-width=".4"/><text x="${cx}" y="${y+1.1}" font-size="3" text-anchor="middle" fill="#8a5600">★</text>`}).join(''):shade(x+1,y+3,3,1.2)+flag(x-1,y+3,COL(w)[1])}).join('');
h+=P.map(([x,y],n)=>{const t=topOf(s,n),hq=HQ.indexOf(n),sp=STAR.includes(n);
let b=TUR?`<rect x="${x-7}" y="${y-7}" width="14" height="14" fill="transparent"/>`:hq>-1?castle(x,y,hq):pad(x,y,sp);
if(t)b+=shade(x+1,y+6,7,2.6)+tile(t.v,t.p,`x="${x-7.2}" y="${y-11}" width="14.4" height="19.2"`);
if(sp&&!TUR)b+=`<rect x="${x+2.5}" y="${y-11}" width="9" height="6" rx="3" fill="#1f8a55" stroke="#fff" stroke-width=".5"/><text x="${x+7}" y="${y-6.6}" font-size="4.2" font-weight="800" text-anchor="middle" fill="#fff">+1</text>`;
if(leg.includes(n))b+=`<circle cx="${x}" cy="${y}" r="9.5" fill="#ffc93833" stroke="#f28c00" stroke-width="1.4" stroke-dasharray="3 1.5"/>`;
return`<g data-n="${n}" tabindex="0">${sp?`<title>${SPECIAL}</title>`:''}${b}</g>`}).join('');
$('map').innerHTML=h;
$('rack').innerHTML=s.rack[0].map((v,i)=>`<button data-i="${i}" class="${sel===i?'sel':''}" title="${T[v][1]}: ${T[v][2]}" aria-label="${T[v][1]} ${v}">${tile(v,0)}</button>`).join('');
$('draw').disabled=!(me&&mode==='play'&&s.res[0].length&&s.rack[0].length<8);$('skip').hidden=$('skip').disabled=!(me&&mode!=='play'&&mode!=='bekle');
const ETIKET={yetenek:()=>`✔ ${s.teklif.cek} asker çek`,extra:()=>'✔ 1 asker daha yerleştir',robot:()=>'✔ Askeri at',at:()=>'✔ Askeri at',kalp:()=>'✔ Asker geri al',kilit:()=>'✔ Askeri kilitle'};
const sor=me&&ETIKET[mode];$('kullan').hidden=!sor;if(sor)$('kullan').textContent=sor();
$('msg').textContent=s.win!=null?(s.win?'Bilgisayar kazandı.':'Kazandın!'):!me?'Bilgisayar düşünüyor…':mode==='yetenek'?`${s.teklif.us?'Destek üssü':T[s.teklif.v][1]}: ${s.teklif.cek} asker çekmek ister misin?`:mode==='robot'?'Atılacak komşu rakibi seç.':sel!=null?T[s.rack[0][sel]][1]+': '+T[s.rack[0][sel]][2]:mode==='extra'?'Yüzbaşım: 1 asker daha yerleştirmek ister misin?':'Bir asker seç veya 2 asker çek.'};
$('map').addEventListener('click',e=>{const g=e.target.closest('g[data-n]');if(g&&sel==null&&STAR.includes(+g.dataset.n))$('info').textContent=SPECIAL});
render();
