// Toy Battle — Saf oyun kuralları, durum yardımcıları ve yapay zekâ değerlendirmesi
// Hem tarayıcıda (index.html) hem Node.js testlerinde doğrudan çalışır.

const T = [
  ['🦆', 'Vakvak', 'Her rakibin üstüne konur, her rakip de onu kapatır'],
  ['💀', 'Bay Kurukafa', '2 asker çek'],
  ['🪖', 'Yüzbaşım', '1 asker daha yerleştir'],
  ['🤖', 'Jumbo', 'Komşu bir rakip askeri at'],
  ['🐒', 'Kanca', 'Bağlantı gerekmez (karargâh hariç)'],
  ['👾', 'XB-42', 'Rakibin ıstakasından 1 askeri at'],
  ['🦄', 'Gökkuşağı', '1 asker çek'],
  ['🦖', 'Dino', 'Yeteneği yok']
];

const P = [[50,101],[28,86],[72,86],[14,69],[50,69],[86,69],[30,54],[70,54],[14,39],[50,39],[86,39],[28,22],[72,22],[50,7]];
const E = '0-1 0-2 1-2 1-3 1-4 2-4 2-5 3-6 4-6 4-7 5-7 6-8 6-9 7-9 7-10 8-11 9-11 9-12 10-12 11-12 11-13 12-13'.split(' ').map(e => e.split('-').map(Number));
const N = P.map((_, i) => E.filter(e => e.includes(i)).map(e => e[0] + e[1] - i));
const R = [[[1,2,4],1],[[1,3,6,4],2],[[2,4,7,5],2],[[4,6,9,7],3],[[6,8,11,9],2],[[7,9,12,10],2],[[9,11,12],1]];
const HQ = [0, 13];
const STAR = [3, 5, 8, 10];
let GOAL = 7, KALP = [], KILIT = [], SINIR = [], SESSIZ = [];
// HQS: her oyuncunun karargâhları (bazı haritalarda 2 tane). GERI/IT: Kale ve Yanardağ üsleri; IZIN: üsse konabilen sayılar
const HQS = [[0], [13]];
let GERI = [], IT = [], IZIN = {}, KANCASIZ = false;
function ozelAyarla(m, ters = false) {
  const h = m.HQS || m.HQ.map(x => [x]);
  HQS.splice(0, 2, ...(ters ? [h[1], h[0]] : h));
  GERI = m.GERI || []; IT = m.IT || []; IZIN = m.IZIN || {}; KANCASIZ = !!m.KANCASIZ;
}
const karargah = n => HQS[0].includes(n) || HQS[1].includes(n);
let ZORLUK = 'normal', HIZ = 1; // HIZ: 1 normal, 0.55 hızlı

const usta = () => ZORLUK === 'uzman' || ZORLUK === 'efsane';
const kapali = (g, p, i) => g.kilit.some(k => k.p === p && k.i === i);
const topOf = (g, n) => g.st[n][g.st[n].length - 1];

// Bir oyuncunun karargâhından kendi askerleriyle kesintisiz bağlı tüm komşu üsler
function reach(g, p) {
  const seen = new Set(HQS[p]), q = [...HQS[p]], out = new Set();
  while (q.length) {
    for (const m of N[q.shift()]) {
      out.add(m);
      if (!seen.has(m) && topOf(g, m)?.p === p) {
        seen.add(m);
        q.push(m);
      }
    }
  }
  return out;
}

// Karargâhtan hedef üsse giden en kısa bağlı yolun kenarları (vurgulama için)
function reachPath(g, p, target) {
  const prev = new Map(HQS[p].map(h => [h, null])), q = [...HQS[p]];
  while (q.length) {
    const u = q.shift();
    for (const m of N[u]) {
      if (m === target) {
        const edges = [];
        let cur = u, nxt = m;
        while (cur != null) { edges.push([cur, nxt]); nxt = cur; cur = prev.get(cur); }
        return edges;
      }
      if (!prev.has(m) && topOf(g, m)?.p === p) {
        prev.set(m, u);
        q.push(m);
      }
    }
  }
  return [];
}

function legal(g, p, v) {
  const r = reach(g, p);
  return P.map((_, n) => n).filter(n => {
    if (SINIR.includes(n) && v > 0 && v < 4) return false;
    if (IZIN[n] && !IZIN[n].includes(v)) return false;
    if (HQS[p].includes(n)) return false;
    if (HQS[1 - p].includes(n)) return r.has(n);
    const t = topOf(g, n);
    return ((v === 4 && !(KANCASIZ && SESSIZ.includes(n))) || r.has(n)) && (!t || t.p === p || v === 0 || t.v === 0 || v > t.v);
  });
}

function draw(g, p, k) {
  while (k-- && g.rack[p].length < 8 && g.res[p].length) {
    g.rack[p].push(g.res[p].pop());
  }
}

function score(g, first) {
  if (g.win != null) return;
  for (const p of [first, 1 - first]) {
    R.forEach(([ns, m], i) => {
      if (g.claim[i] == null && ns.every(n => topOf(g, n)?.p === p)) {
        g.claim[i] = p;
        g.med[p] += m;
      }
    });
    if (g.med[p] >= GOAL) { g.win = p; return; }
  }
}

function kilitKaydir(kilit, p, idx) {
  return kilit
    .filter(k => !(k.p === p && k.i === idx))
    .map(k => (k.p === p && idx < k.i ? { p: k.p, i: k.i - 1 } : k));
}

function put(g, p, i, n) {
  g.kilit = kilitKaydir(g.kilit, p, i);
  const v = g.rack[p].splice(i, 1)[0];
  g.st[n].push({ p, v });
  g.son = { n, p, tur: 'koy', t: Date.now() };
  if (HQS[1 - p].includes(n)) g.win = p;
  else score(g, p);
  return v;
}

const targets = (g, p, n) => N[n].filter(m => !karargah(m) && topOf(g, m)?.p === 1 - p);

function zapAt(g, p, n) {
  const t = g.st[n].pop();
  g.at[t.p].push(t.v);
  g.son = { n, p, tur: 'at', t: Date.now() };
  score(g, p);
  return t;
}

function canActState(g, p) {
  return (g.res[p].length && g.rack[p].length < 8) ||
    g.rack[p].some((v, i) => !kapali(g, p, i) && legal(g, p, v).length);
}

// Yerleştirilen üssün özel etkisini sıraya al
function usKuyrugu(g, n) {
  const h = g.st[n].length;
  for (const [liste, tur] of [[STAR, 'star'], [KALP, 'kalp'], [KILIT, 'kilit'], [GERI, 'geri'], [IT, 'it']]) {
    if (liste.includes(n)) g.kuyruk.push({ tur, n, h });
  }
}

// Kale Geçidi: üsteki BAŞKA bir askerini ıstakaya geri al
const geriHedefleri = (g, p, n) => (g.rack[p].length >= 8 ? [] :
  P.map((_, m) => m).filter(m => m !== n && !karargah(m) && topOf(g, m)?.p === p));
function geriUygula(g, p, m) {
  const t = g.st[m].pop();
  g.rack[p].push(t.v);
  g.son = null;
  score(g, p);
  return t;
}

// Yanardağ: üsse komşu rakip askeri (kaynak), kendi üssünün komşusu bir üsse (hedef) sürülür; yerleştirme kuralı aranmaz
const itHedefleri = (g, m) => N[m].filter(k => !karargah(k));
const itKaynaklari = (g, p, n) => targets(g, p, n).filter(m => itHedefleri(g, m).length);
function itUygula(g, p, m, hedef) {
  const t = g.st[m].pop();
  g.st[hedef].push(t);
  g.son = { n: hedef, p: t.p, tur: 'koy', t: Date.now() };
  score(g, p);
  return t;
}

// Bilgisayarın geri alma / sürme kararı: yalnız konumu iyileştiriyorsa uygular
const GERI_DEGER = [20, 14, 18, 17, 15, 12, 9, 16];
function otoUs(g, p, tur, n) {
  const olc = x => {
    let sc = value(x, p, n);
    // Rakibin elinin büyüklüğüne göre: karargâhıma açık yol bırakan seçim zaten value içinde cezalanır
    R.forEach(([ns, m], i) => { if (x.claim[i] == null && ns.filter(k => topOf(x, k)?.p === 1 - p).length === ns.length - 1) sc -= m * 6; });
    return sc;
  };
  let en = null, sc = olc(g);
  const dene = (uygula, ek) => {
    const k = structuredClone(g);
    uygula(k);
    const x = olc(k) + ek;
    if (x > sc) { sc = x; en = uygula; }
  };
  if (tur === 'geri') for (const m of geriHedefleri(g, p, n)) dene(k => geriUygula(k, p, m), GERI_DEGER[topOf(g, m).v]);
  else for (const m of itKaynaklari(g, p, n)) for (const h of itHedefleri(g, m)) dene(k => itUygula(k, p, m, h), 0);
  if (en) en(g);
  return !!en;
}

// Özel üs kuyruğunu yerleştirme sırasıyla işle; kapatılan/atılan askerin etkisini atla
function kuyrukTemizle(g, p) {
  const gecerli = [];
  for (const k of g.kuyruk) {
    if (g.st[k.n].length === k.h && topOf(g, k.n)?.p === p) gecerli.push(k);
  }
  return gecerli;
}

function yeniOyun(baslayan = Math.random() < .5 ? 0 : 1) {
  const g = {
    at: [[], []],
    kuyruk: [],
    kilit: [],
    st: P.map(() => []),
    rack: [[], []],
    res: [],
    med: [0, 0],
    claim: [],
    win: null,
    turn: baslayan,
    son: null
  };
  for (const p of [0, 1]) {
    const d = [];
    for (let v = 0; v < 8; v++) d.push(v, v, v);
    for (let i = d.length - 1; i > 0; i--) {
      const j = Math.random() * (i + 1) | 0;
      [d[i], d[j]] = [d[j], d[i]];
    }
    g.res[p] = d.slice(4);
  }
  draw(g, g.turn, 3);
  draw(g, 1 - g.turn, 4);
  return g;
}

// ---- Yapay zekâ değerlendirme ----
function value(g, p, n) {
  if (g.win === p) return 1e4;
  if (g.win === 1 - p) return -1e4;
  const o = 1 - p;
  let x = (g.med[p] - g.med[o]) * 60;
  const r = reach(g, o);
  if (HQS[p].some(h => r.has(h)) && g.rack[o].length) x -= 500;
  if (HQS[o].some(h => reach(g, p).has(h))) x += 120;
  P.forEach((_, m) => {
    const t = topOf(g, m);
    if (t && !karargah(m)) x += (t.p === p ? 1 : -1) * 8;
  });
  for (const [ns, m] of R) {
    const c = ns.filter(k => topOf(g, k)?.p === p).length;
    x += m * c * c / ns.length * 2;
  }
  if (KALP.includes(n) && g.at[p].length && g.rack[p].length < 8) x += 10 + (g.at[p].includes(0) ? 8 : Math.max(...g.at[p]) * 1.2);
  if (KILIT.includes(n) && g.rack[o].length) x += 8;
  if (GERI.includes(n) && g.rack[p].length < 8) x += 5;
  if (IT.includes(n) && targets(g, p, n).length) x += 14;
  if (STAR.includes(n) && g.res[p].length && g.rack[p].length < 8) x += 7;
  return x + (p ? P[n][1] : -P[n][1]) * .3;
}

// Zor mod: rakibin elini görmez; açıkta olmayan taşlardan olasılık hesaplar
function risk(g, n, v) {
  const kalan = [3, 3, 3, 3, 3, 3, 3, 3];
  g.st.forEach(y => y.forEach(t => { if (!t.p) kalan[t.v]--; }));
  g.at[0].forEach(x => kalan[x]--);
  const top = kalan.reduce((a, b) => a + b, 0) || 1;
  const el = g.rack[0].length, r = reach(g, 0);
  const ols = u => 1 - Math.pow(1 - kalan.reduce((a, c, w) => a + (w === 0 || u === 0 || w > u ? c : 0), 0) / top, el);
  let x = r.has(n) ? ols(v) * 16 : 0;
  if (v === 0) x += 10;
  R.forEach(([ns, m], i) => {
    if (g.claim[i] != null) return;
    const eksik = ns.filter(k => topOf(g, k)?.p !== 0);
    if (eksik.length === 1 && r.has(eksik[0])) {
      const t = topOf(g, eksik[0]);
      x += (t ? ols(t.v) : el ? 1 : 0) * m * 40;
    }
  });
  return x;
}

// Jumbo (3) için en iyi hedef üssü ve kazanılan değer farkını bulur
function enIyiJumboHedefi(g, p, from) {
  const hs = targets(g, p, from);
  if (!hs.length) return null;
  if (ZORLUK === 'kolay') return { n: hs[Math.random() * hs.length | 0], skor: 0 };
  const ileri = ZORLUK === 'zor' || usta();
  let best = null;
  for (const m of hs) {
    const g2 = structuredClone(g);
    const t = zapAt(g2, p, m);
    let sc = value(g2, p, m) + t.v * 3;
    if (ileri) {
      // Rakip karargâh bağlantısını kesmek büyük avantaj
      const r2 = reach(g2, 1 - p);
      if (!HQS[p].some(h => r2.has(h))) sc += usta() ? 28 : 15;
    }
    if (usta()) sc -= uzmanKarsiTehdit(g2, p) * .5;
    if (!best || sc > best.skor) best = { n: m, skor: sc };
  }
  return best;
}

// Uzman mod: rakibin elini görmeden kalan taş havuzundan karşı tehditleri ölçer
function uzmanKarsiTehdit(g, p) {
  const o = 1 - p;
  const kalan = [3, 3, 3, 3, 3, 3, 3, 3];
  g.st.forEach(y => y.forEach(t => { if (t.p === o) kalan[t.v]--; }));
  g.at[o].forEach(x => kalan[x]--);
  const top = kalan.reduce((a, b) => a + b, 0) || 1;
  const el = g.rack[o].length;
  const r = reach(g, o);
  const ols = u => el ? 1 - Math.pow(1 - kalan.reduce((a, c, w) => a + (w === 0 || u === 0 || w > u ? c : 0), 0) / top, el) : 0;
  let tehdit = 0;
  // Kanca ile doğrudan bağlı olmayan kritik bölgeleri de kısmen hesaba kat
  const kancaOls = el ? 1 - Math.pow(1 - kalan[4] / top, el) : 0;
  R.forEach(([ns, m], i) => {
    if (g.claim[i] != null) return;
    const eksik = ns.filter(k => topOf(g, k)?.p !== o);
    if (eksik.length === 1) {
      const k = eksik[0], t = topOf(g, k);
      const baz = t ? ols(t.v) : (el ? 1 : 0);
      const erisim = r.has(k) ? 1 : (t && t.v >= 4 && t.v !== 0 ? 0 : kancaOls * .85);
      tehdit += baz * erisim * m * (g.med[o] + m >= GOAL ? 160 : 52);
    } else if (eksik.length === 2 && eksik.some(k => r.has(k))) {
      tehdit += m * 6;
    }
  });
  return tehdit;
}

// Uzman mod: Kalp üssünde ıskartadan duruma en çok katkı sağlayan askeri seçer
function enIyiKalpSecimi(g, p) {
  const a = g.at[p];
  if (!a.length) return -1;
  if (!usta()) {
    return a.includes(0) ? a.indexOf(0) : a.indexOf(Math.max(...a));
  }
  const goruldu = new Set();
  let bestIdx = 0, bestSc = -Infinity;
  a.forEach((v, idx) => {
    if (goruldu.has(v)) return;
    goruldu.add(v);
    const g2 = structuredClone(g);
    g2.at[p].splice(idx, 1);
    g2.rack[p].push(v);
    const yeniI = g2.rack[p].length - 1;
    let sc = [18, 12, 16, 15, 13, 10, 7, 14][v];
    for (const n of legal(g2, p, v)) {
      const s2 = hamleSkoru(g2, p, yeniI, n, 1);
      if (s2 > sc) sc = s2;
    }
    if (sc > bestSc) { bestSc = sc; bestIdx = idx; }
  });
  return bestIdx;
}

// Bir adımlık hamleyi değerlendir (Zor/Uzman modda Yüzbaşım + Jumbo + karşı tehdit dahil)
function hamleSkoru(base, p, i, n, derinlik = 0) {
  const g = structuredClone(base);
  const v = put(g, p, i, n);
  const sessiz = SESSIZ.includes(n);
  const ileri = ZORLUK === 'zor' || usta();
  let x = value(g, p, n);
  if (g.win === p) return x;
  if (!sessiz) {
    x += [-25, 14, 12, targets(g, p, n).length * 20 - 4, 0, 12, 6, -6][v];
    // Zor/Uzman mod: Jumbo'nun en iyi atışının gerçek tahta etkisini simüle et
    if (ileri && v === 3) {
      const j = enIyiJumboHedefi(g, p, n);
      if (j) x = Math.max(x, j.skor + (usta() ? 10 : 8));
    }
    // Zor/Uzman mod: Yüzbaşım (2) için 1 seviye ileri bakıp en iyi ikinci hamleyi ekle
    if (ileri && v === 2 && derinlik === 0) {
      let best2 = -Infinity;
      g.rack[p].forEach((v2, i2) => {
        if (kapali(g, p, i2)) return;
        for (const n2 of legal(g, p, v2)) {
          const sc2 = hamleSkoru(g, p, i2, n2, 1);
          if (sc2 > best2) best2 = sc2;
        }
      });
      if (best2 > -Infinity) x = Math.max(x, best2 - 2);
    }
  }
  if (ileri) x -= risk(g, n, v);
  if (usta()) {
    x -= uzmanKarsiTehdit(g, p) * .6;
    // Kritik taşları (Vakvak/Dino) gereksiz yere harcamaktan kaçın
    if ((v === 0 || v === 7) && g.med[p] === base.med[p] && !HQS[1 - p].some(h => reach(g, p).has(h))) x -= (v === 0 ? 12 : 5);
    return x + Math.random() * .6;
  }
  return x + Math.random() * 5;
}

// ---- Uzman arama: aday hamleyi oyna, rakibin olası eline göre en iyi cevabını dene ----
// Dönüş: { i, n } yerleştir ya da { cek: true }. tekrar: Yüzbaşım sonrası ikinci yerleştirme
const uzmanHamle = (() => {
  const GUC = [18, 12, 16, 15, 13, 10, 7, 14];
  // Binlerce maç denemesiyle seçilen ağırlıklar; sureMs: bir karar için üst süre
  const UZ = { madalya: 100, bolge: 8, el: 20, dolu: 8, aday: 7, ornek: 12, sureMs: 700, on: 8, tehdit: 400 };
  // Efsane: daha çok aday ve örnek; ilk bakış puanına (on) daha az, aramaya daha çok güvenir.
  // Uzman'a karşı eşli testte 340 maçın 214'ünü aldı (yıldız dışı özel üsler kapalı).
  const EF = { ...UZ, aday: 12, ornek: 24, sureMs: 1800, on: 2 };
  let A = UZ;
  const kopya = g => ({ at: [g.at[0].slice(), g.at[1].slice()], kuyruk: g.kuyruk.slice(), kilit: g.kilit.slice(), st: g.st.map(y => y.slice()), rack: [g.rack[0].slice(), g.rack[1].slice()], res: [g.res[0].slice(), g.res[1].slice()], med: g.med.slice(), claim: g.claim.slice(), win: g.win, turn: g.turn, son: null });
  const karistir = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Hile yok: rakibin eli ve destelerin sırası açıkta olmayan taşlardan rastgele dağıtılır
  function varsay(g, p) {
    const s = kopya(g);
    for (const q of [0, 1]) {
      const kalan = [3, 3, 3, 3, 3, 3, 3, 3];
      g.st.forEach(y => y.forEach(t => { if (t.p === q) kalan[t.v]--; }));
      g.at[q].forEach(v => kalan[v]--);
      if (q === p) g.rack[q].forEach(v => kalan[v]--);
      const havuz = karistir(kalan.flatMap((c, v) => Array(Math.max(c, 0)).fill(v)));
      if (q !== p) s.rack[q] = havuz.splice(0, g.rack[q].length);
      s.res[q] = havuz.slice(0, g.res[q].length);
    }
    return s;
  }

  // Konumun p için değeri. siraBende: sıradaki hamle p'nin mi
  function puan(g, p, siraBende) {
    if (g.win != null) return g.win === p ? 1e4 : -1e4;
    const o = 1 - p;
    let x = (g.med[p] - g.med[o]) * A.madalya;
    for (const [i, [ns, m]] of R.entries()) {
      if (g.claim[i] != null) continue;
      let a = 0, b = 0;
      for (const k of ns) { const t = topOf(g, k); if (t) t.p === p ? a++ : b++; }
      x += m * (a * a - b * b) / ns.length * A.bolge;
    }
    g.st.forEach(y => { const t = y[y.length - 1]; if (t) x += (t.p === p ? 1 : -1) * GUC[t.v] * .2; });
    for (const q of [p, o]) {
      const isaret = q === p ? 1 : -1;
      g.rack[q].forEach((v, j) => { x += isaret * ((j < A.dolu ? A.el : A.el * .3) + GUC[v] * .5); });
      const r = reach(g, q);
      x += isaret * r.size * 2;
      if (HQS[1 - q].some(h => r.has(h)) && g.rack[q].length) x += isaret * ((q === p) === siraBende ? 3000 : A.tehdit);
    }
    return x;
  }

  function turBitir(g, p) {
    g.kuyruk = kuyrukTemizle(g, p);
    while (g.kuyruk.length) {
      const k = g.kuyruk.shift();
      if (k.tur === 'geri' || k.tur === 'it') otoUs(g, p, k.tur, k.n);
      else if (k.tur === 'star') draw(g, p, 1);
      else if (k.tur === 'kalp' && g.at[p].length && g.rack[p].length < 8) {
        let j = 0;
        g.at[p].forEach((v, i) => { if (GUC[v] > GUC[g.at[p][j]]) j = i; });
        g.rack[p].push(g.at[p].splice(j, 1)[0]);
      } else if (k.tur === 'kilit') {
        const a = g.rack[1 - p].map((_, j) => j).filter(j => !kapali(g, 1 - p, j));
        if (a.length) g.kilit.push({ p: 1 - p, i: a[Math.random() * a.length | 0] });
      }
    }
    g.kilit = g.kilit.filter(k => k.p !== p);
  }

  // Bir yerleştirmeyi etkileriyle birlikte oynar ve turu bitirir
  function oyna(g, p, i, n, derin) {
    const v = put(g, p, i, n);
    if (g.win != null) return g;
    usKuyrugu(g, n);
    if (!SESSIZ.includes(n)) {
      if (v === 1) draw(g, p, 2);
      if (v === 6) draw(g, p, 1);
      if (v === 5 && g.rack[1 - p].length) {
        const j = Math.random() * g.rack[1 - p].length | 0;
        const x = g.rack[1 - p].splice(j, 1)[0];
        g.kilit = kilitKaydir(g.kilit, 1 - p, j);
        g.at[1 - p].push(x);
      }
      if (v === 3) {
        let en = null;
        for (const m of targets(g, p, n)) {
          const g2 = kopya(g);
          zapAt(g2, p, m);
          const sc = puan(g2, p, false);
          if (!en || sc > en.sc) en = { sc, g2 };
        }
        if (en) g = en.g2;
        if (g.win != null) return g;
      }
      if (v === 2 && derin < 1) {
        const e = enIyiCevap(g, p, derin + 1);
        if (e) return e;
      }
    }
    turBitir(g, p);
    return g;
  }

  // p için tek turluk en iyi sonuç (aynı değerdeki askerler bir kez denenir)
  function enIyiCevap(g, p, derin = 0) {
    let en = null, sc = -Infinity;
    const denendi = new Set();
    for (let i = 0; i < g.rack[p].length; i++) {
      const v = g.rack[p][i];
      if (denendi.has(v) || kapali(g, p, i)) continue;
      denendi.add(v);
      for (const n of legal(g, p, v)) {
        const g2 = oyna(kopya(g), p, i, n, derin);
        const x = puan(g2, p, false);
        if (x > sc) { sc = x; en = g2; }
        if (g2.win === p) return g2;
      }
    }
    return en;
  }

  // hafif: Zor modun kısa araması (daha az aday ve örnek)
  return function (g, p, tekrar = false, hafif = false, efsane = false) {
    A = efsane ? EF : UZ;
    const { aday, ornek } = hafif ? { aday: 4, ornek: 4 } : A;
    const adaylar = [], denendi = new Set();
    g.rack[p].forEach((v, i) => {
      if (kapali(g, p, i)) return;
      for (const n of legal(g, p, v)) {
        if (denendi.has(v * 100 + n)) continue;
        denendi.add(v * 100 + n);
        const israf = efsane && v === 1 && g.rack[p].length >= 8 && !SESSIZ.includes(n) ? 15 : 0;
        adaylar.push({ i, n, on: hamleSkoru(g, p, i, n, tekrar ? 1 : 0) - israf });
      }
    });
    const kazanan = adaylar.find(a => HQS[1 - p].includes(a.n) || a.on >= 1e4);
    if (kazanan) return { i: kazanan.i, n: kazanan.n };
    adaylar.sort((a, b) => b.on - a.on);
    const secili = adaylar.slice(0, aday);
    if (!tekrar && g.res[p].length && g.rack[p].length < 8) secili.push({ cek: true });
    if (secili.length < 2) return secili[0] || null;
    const toplam = secili.map(() => 0);
    const bas = Date.now();
    let d = 0;
    for (; d < ornek && (d < 4 || Date.now() - bas < A.sureMs); d++) {
      const temel = varsay(g, p);
      secili.forEach((a, k) => {
        let s = kopya(temel);
        if (a.cek) { draw(s, p, 2); turBitir(s, p); } else s = oyna(s, p, a.i, a.n, 0);
        if (s.win == null) s = enIyiCevap(s, 1 - p) || (draw(s, 1 - p, 2), s);
        let x = puan(s, p, true);
        // Efsane: rakibin cevabından sonraki kendi hamlesine de bakar
        if (efsane && s.win == null) {
          const s3 = enIyiCevap(s, p);
          if (s3) x = (x + puan(s3, p, false)) / 2;
        }
        toplam[k] += x;
      });
    }
    // Anlık değerlendirme de hesaba katılır
    // Efsane: eli doldukça çekmeye daha az istekli
    const cekOn = secili[0].on - (efsane ? Math.max(0, g.rack[p].length - 3) * 8 : 0);
    const son = toplam.map((t, j) => t + (secili[j].cek ? cekOn : secili[j].on) * A.on * (efsane ? d : ornek));
    let k = 0;
    son.forEach((t, j) => { if (t > son[k]) k = j; });
    return secili[k];
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    T, P, E, N, R, HQ, HQS, STAR, ozelAyarla, karargah, usKuyrugu, geriHedefleri, geriUygula, itKaynaklari, itHedefleri, itUygula, otoUs,
    setHarita(h) {
      P.splice(0, P.length, ...h.P);
      E.splice(0, E.length, ...h.E);
      R.splice(0, R.length, ...h.R);
      STAR.splice(0, STAR.length, ...h.STAR);
      HQ.splice(0, 2, ...h.HQ);
      N.splice(0, N.length, ...P.map((_, i) => E.filter(e => e.includes(i)).map(e => e[0] + e[1] - i)));
      ozelAyarla(h);
      GOAL = h.GOAL; KALP = h.KALP || []; KILIT = h.KILIT || []; SINIR = h.SINIR || []; SESSIZ = h.SESSIZ || [];
    },
    uzmanHamle, kapali, topOf, reach, reachPath, legal, draw, score, kilitKaydir, put, targets, zapAt, canActState, kuyrukTemizle, yeniOyun, value, risk, enIyiJumboHedefi, enIyiKalpSecimi, uzmanKarsiTehdit, hamleSkoru, setZorluk(z) { ZORLUK = z; }
  };
}
