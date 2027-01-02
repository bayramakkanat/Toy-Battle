// Görsel cila ve ergonomi: son hamle halkası, yol vurgusu, kritik bölge parlaması,
// oyuncu yerleştirme animasyonu, sürükle-bırak ve Escape/boş alanla seçimi iptal.
document.head.insertAdjacentHTML('beforeend',`<style>
@keyframes sonNabiz{0%{opacity:.95;stroke-width:1.6}45%{opacity:.35;stroke-width:.9}100%{opacity:.95;stroke-width:1.6}}
@keyframes sonSon{0%{opacity:.95}100%{opacity:0}}
@keyframes kritikNabiz{0%,100%{opacity:.85;transform:scale(1)}50%{opacity:.28;transform:scale(1.22)}}
.son-halka{animation:sonNabiz 1.1s ease-in-out 2,sonSon .5s ease-out 2.2s forwards;pointer-events:none}
.kritik-halka{transform-box:fill-box;transform-origin:center;animation:kritikNabiz 1.3s ease-in-out infinite;pointer-events:none}
.yol-parla{pointer-events:none;filter:drop-shadow(0 0 2.5px #ffd45c)}
.surukle-karo{position:fixed;z-index:40;pointer-events:none;filter:drop-shadow(0 12px 18px #000b);transform:translate(-50%,-62%) scale(1.12)}
</style>`);

// ---- Görsel efekt ayarları (localStorage'da saklanır) ----
const EFEKT_LISTE = [
  ['yol', '🧭 Yol ipuçları'],
  ['son', '🎯 Son hamle halkası'],
  ['kritik', '⭐ Kritik bölge parlaması'],
  ['inis', '✨ Yerleştirme efekti']
];
const EFEKT = { yol: true, son: true, kritik: true, inis: true };
try {
  const k = JSON.parse(localStorage.getItem('tb-efekt') || 'null');
  if (k && typeof k === 'object') for (const [id] of EFEKT_LISTE) if (typeof k[id] === 'boolean') EFEKT[id] = k[id];
} catch {}

const ayarDizi = $('mhiz')?.closest('.dizi');
if (ayarDizi) {
  ayarDizi.insertAdjacentHTML('afterend', `<h3>Efektler ve ipuçları</h3><div class="dizi" id="efektler">${EFEKT_LISTE.map(([id, ad]) => `<button data-efekt="${id}"></button>`).join('')}</div>`);
  const efektYaz = () => $('efektler').querySelectorAll('button').forEach(b => {
    const id = b.dataset.efekt, ad = EFEKT_LISTE.find(x => x[0] === id)[1], on = EFEKT[id];
    b.textContent = `${ad}: ${on ? 'Açık' : 'Kapalı'}`;
    b.setAttribute('aria-pressed', on);
    b.style.opacity = on ? '1' : '.6';
  });
  efektYaz();
  $('efektler').onclick = e => {
    const b = e.target.closest('button[data-efekt]');
    if (!b) return;
    const id = b.dataset.efekt;
    EFEKT[id] = !EFEKT[id];
    try { localStorage.setItem('tb-efekt', JSON.stringify(EFEKT)); } catch {}
    efektYaz();
    render();
  };
}

// ---- Escape ve boş alana tıklayınca seçimi temizle ----
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && sel != null && s.turn === 0 && s.win == null) {
    sel = null;
    render();
  }
});
document.addEventListener('click', e => {
  if (sel == null || s.turn !== 0 || s.win != null) return;
  if (e.target.closest('#rack,#map,button,dialog')) return;
  sel = null;
  render();
});

// ---- Oyuncu karoyu yerleştirdiğinde tok iniş animasyonu ----
const cilaPlace = place;
place = function(i, n) {
  const benMi = s.turn === 0;
  cilaPlace(i, n);
  if (benMi && !window.ONLINE?.aktif) inisEfekti(n); // online'da sunucu cevabı gelince çalışır
};
function inisEfekti(n) {
  if (!EFEKT.inis) return;
  requestAnimationFrame(() => {
    const g = $('map').querySelector(`g[data-n="${n}"]`);
    const mat = $('map').getScreenCTM();
    if (!g || !mat) return;
    g.style.transformBox = 'fill-box';
    g.style.transformOrigin = 'center';
    g.animate([
      { transform: 'translateY(-4px) scale(1.08)' },
      { transform: 'translateY(0) scale(1)' }
    ], { duration: Math.round(240 * HIZ), easing: 'cubic-bezier(.2,1.5,.4,1)' });
    const [x, y] = P[n];
    const kose = new DOMPoint(x, y).matrixTransform(mat), r = 10 * mat.a;
    const h = document.createElement('div');
    h.style.cssText = `position:fixed;z-index:25;pointer-events:none;left:${kose.x - r}px;top:${kose.y - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;border:3px solid #ffd45c`;
    document.body.append(h);
    h.animate([
      { transform: 'scale(.6)', opacity: .95 },
      { transform: 'scale(1.55)', opacity: 0 }
    ], { duration: Math.round(360 * HIZ), easing: 'ease-out' }).onfinish = () => h.remove();
  });
};

// ---- Harita üstü vurgular: yol bağlantısı, kritik bölge ve son hamle ----
function cilaKatman() {
  const svg = $('map');
  if (!svg || !s) return;
  let ek = '';

  // 1) Seçili askerin yasal hedeflerine giden bağlantı yolları
  const me = s.turn === 0 && s.win == null;
  if (EFEKT.yol && me && sel != null && (mode === 'play' || mode === 'extra')) {
    const v = s.rack[0][sel];
    if (v !== 4) {
      const kenarlar = new Set();
      for (const n of legal(s, 0, v)) {
        for (const [a, b] of reachPath(s, 0, n)) {
          kenarlar.add(a < b ? `${a}-${b}` : `${b}-${a}`);
        }
      }
      for (const k of kenarlar) {
        const [a, b] = k.split('-').map(Number);
        ek += `<line class="yol-parla" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="#ffd45c" stroke-width="1.35" stroke-linecap="round" stroke-dasharray="2.4 2" opacity=".78"/>`;
      }
    }
  }

  // 2) Bir bölgeye sadece 1 üs kaldığında madalyalarını vurgula
  if (EFEKT.kritik) {
    let kEk = '';
    R.forEach(([ns], i) => {
      if (s.claim[i] != null) return;
      const kritik = [0, 1].find(p => ns.filter(n => topOf(s, n)?.p === p).length === ns.length - 1);
      if (kritik == null) return;
      const renk = kritik ^ TAKIM ? '#ff6a5c' : '#ffd45c';
      const yerler = MED[i] || [];
      for (const [mx, my] of yerler) {
        kEk += `<circle class="kritik-halka" cx="${mx}" cy="${my}" r="2.8" fill="none" stroke="${renk}" stroke-width=".65"/>`;
      }
    });
    if (kEk) {
      const t = window.ONLINE?.aktif && ONLINE.koltuk === 1 && !HARITALAR[ONLINE.harita]?.yeni
        ? (ONLINE.harita === 'sahil' ? 'translate(0 166.7) scale(1 -1)' : 'rotate(180 50 83.35)')
        : '';
      ek += t ? `<g transform="${t}">${kEk}</g>` : kEk;
    }
  }

  // 3) Son hamle halkası (2 kez parlar, sonra kaybolur)
  const sonGecen = s.son?.t ? Date.now() - s.son.t : Infinity;
  if (EFEKT.son && s.son && sonGecen < 2700) {
    const [x, y] = P[s.son.n];
    const renk = s.son.tur === 'at' ? '#ff6a5c' : (s.son.p ^ TAKIM ? '#ef6a5e' : '#55a9ee');
    const gecikme = `animation-delay:-${sonGecen}ms,${2200 - sonGecen}ms`;
    ek += `<circle class="son-halka" style="${gecikme}" cx="${x}" cy="${y}" r="10.4" fill="none" stroke="${renk}" stroke-width="1.4" stroke-dasharray="${s.son.tur === 'at' ? '2 1.4' : 'none'}"/>`;
  }

  if (ek) svg.insertAdjacentHTML('beforeend', `<g class="cila-katman">${ek}</g>`);
}

const cilaCiz = render;
render = function() {
  cilaCiz();
  cilaKatman();
};

// ---- Sürükle-bırak (Pointer tabanlı: fare + dokunmatik) ----
let srk = null;
$('rack').addEventListener('pointerdown', e => {
  if (e.button !== 0 || s.turn !== 0 || s.win != null || (mode !== 'play' && mode !== 'extra')) return;
  const b = e.target.closest('button[data-i]');
  if (!b) return;
  const i = +b.dataset.i;
  if (kapali(s, 0, i)) return;
  srk = { i, x0: e.clientX, y0: e.clientY, aktif: false, el: null, pid: e.pointerId };
});
document.addEventListener('pointermove', e => {
  if (!srk || e.pointerId !== srk.pid) return;
  if (!srk.aktif && Math.hypot(e.clientX - srk.x0, e.clientY - srk.y0) > 10) {
    srk.aktif = true;
    sel = srk.i;
    render();
    const b = $('rack').children[srk.i];
    const w = b ? b.getBoundingClientRect().width : 64;
    const d = document.createElement('div');
    d.className = 'surukle-karo';
    d.style.width = w + 'px';
    d.innerHTML = tile(s.rack[0][srk.i], 0);
    document.body.append(d);
    srk.el = d;
  }
  if (srk.aktif && srk.el) {
    srk.el.style.left = e.clientX + 'px';
    srk.el.style.top = e.clientY + 'px';
  }
});
function srkBitir(e, iptal) {
  if (!srk || e.pointerId !== srk.pid) return;
  const cur = srk;
  srk = null;
  if (cur.el) cur.el.remove();
  if (!cur.aktif || iptal) return;
  const alt = document.elementFromPoint(e.clientX, e.clientY);
  const g = alt ? alt.closest('#map g[data-n]') : null;
  if (g && s.turn === 0 && s.win == null && (mode === 'play' || mode === 'extra')) {
    const n = +g.dataset.n;
    if (legal(s, 0, s.rack[0][cur.i]).includes(n)) {
      place(cur.i, n);
    }
  }
}
document.addEventListener('pointerup', e => srkBitir(e, false));
document.addEventListener('pointercancel', e => srkBitir(e, true));

render();
