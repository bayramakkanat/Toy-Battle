'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const engine = require('./engine.js');

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;

// harita.js ile birebir ayni koordinat ve kural tanimlari
const bol = l => l.map(([x, y]) => [x / 8.4, y / 8.4]);
const HARITALAR = {
  turnuva: {
    ad: 'turnuva',
    GOAL: 7,
    KALP: [5, 6, 10, 11],
    KILIT: [],
    HQ: [0, 16],
    STAR: [],
    SINIR: [],
    SESSIZ: [],
    P: bol([[425,1270],[152,1275],[700,1275],[320,1085],[535,1085],[132,955],[724,955],[182,695],[427,695],[672,695],[132,440],[724,440],[320,318],[532,318],[148,113],[702,113],[427,125]]),
    E: '0-1 0-2 1-3 2-4 3-5 4-6 3-7 3-8 4-8 4-9 5-7 6-9 7-10 7-12 8-12 8-13 9-13 9-11 10-12 11-13 12-14 13-15 14-16 15-16'.split(' ').map(e => e.split('-').map(Number)),
    R: [[[5,3,7],1],[[6,4,9],1],[[1,3,8,4,2],3],[[7,3,8,12],2],[[8,4,9,13],2],[[14,12,8,13,15],3],[[10,12,7],1],[[11,13,9],1]],
    ayna: [16,15,14,13,12,11,10,9,8,7,6,5,4,3,2,1,0]
  },
  sahil: {
    ad: 'sahil',
    GOAL: 5,
    KALP: [],
    KILIT: [5, 9],
    HQ: [0, 14],
    STAR: [4, 10],
    SINIR: [3, 12],
    SESSIZ: [7],
    P: bol([[590,1280],[320,1272],[445,1065],[715,980],[170,1070],[128,865],[393,812],[715,692],[393,570],[128,515],[170,320],[448,325],[715,405],[312,112],[595,95]]),
    E: '0-1 0-2 0-3 1-4 2-4 2-5 2-6 5-6 5-9 6-7 6-8 7-8 8-9 8-11 9-11 10-11 10-13 11-14 13-14 3-7 7-12 12-14'.split(' ').map(e => e.split('-').map(Number)),
    R: [[[1,4,2],1],[[2,5,6],1],[[5,6,8,9],2],[[6,7,8],1],[[2,3,7,6],2],[[8,9,11],1],[[10,11,13],1],[[7,8,11,12],2]],
    ayna: [14,13,11,12,10,9,8,7,6,5,4,2,3,1,0]
  }
};

// Yeni haritalar haritalar.js'ten gelir. Sunucu dugumleri cevirmez: kirmizi oyuncunun gorunumunu istemci 180 derece dondurur.
for (const [ad, h] of Object.entries(require('./haritalar.js'))) {
  HARITALAR[ad] = { ...h, ayna: h.P.map((_, i) => i) };
}

// Her harita icin bolge ayna eslemesini otomatik hesapla
for (const h of Object.values(HARITALAR)) {
  const anahtar = ns => [...ns].sort((a, b) => a - b).join(',');
  const haritaR = new Map(h.R.map(([ns], i) => [anahtar(ns), i]));
  h.bolgeAyna = h.R.map(([ns]) => {
    const k = anahtar(ns.map(n => h.ayna[n]));
    const idx = haritaR.get(k);
    if (idx == null) throw new Error(`Bolge ayna eslesmesi bulunamadi: ${h.ad} ${k}`);
    return idx;
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  const rawUrl = (req.url || '/').split('?')[0];
  if (rawUrl === '/health') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('ok');
  }
  let cozulen;
  try { cozulen = decodeURIComponent(rawUrl); } catch { res.writeHead(400); return res.end('Bad request'); } // bozuk adres sunucuyu cokertmesin
  const rel = rawUrl === '/' ? 'index.html' : path.posix.normalize('/' + cozulen.replace(/\\/g, '/')).slice(1);
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT + path.sep) && full !== ROOT) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  const top = rel.split(/[\\/]/)[0];
  if (rel.startsWith('.') || ['node_modules', 'test', 'server.js', 'package.json', 'package-lock.json', 'render.yaml'].includes(top)) {
    res.writeHead(404);
    return res.end('Not found');
  }
  fs.stat(full, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(full).toLowerCase();
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
    if (rel.startsWith('img/') || rel.startsWith('img\\')) {
      headers['Cache-Control'] = 'public, max-age=86400';
    }
    res.writeHead(200, headers);
    fs.createReadStream(full).pipe(res);
  });
});

// ---- Oda yonetimi ----
const ALFABE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const odalar = new Map();

function kodTemizle(raw) {
  return String(raw || '').trim().toUpperCase();
}

function kodGecerliMi(kod) {
  return kod.length >= 1 && kod.length <= 12 && /^[\p{L}\p{N}_-]+$/u.test(kod);
}

function kodUret() {
  for (let d = 0; d < 100; d++) {
    let k = '';
    for (let i = 0; i < 4; i++) k += ALFABE[Math.random() * ALFABE.length | 0];
    if (!odalar.has(k)) return k;
  }
  return Date.now().toString(36).slice(-4).toUpperCase();
}

function gonder(ws, veri) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(veri));
}

function hata(ws, mesaj) {
  gonder(ws, { tur: 'hata', mesaj });
}

// Sunucu durumunu ilgili oyuncunun bakis acisina cevir (oyuncu her zaman 0, rakip 1; rakip eli gizli)
// Sahil donme simetrik degil: resim ters cevrilmesin diye misafir haritayi cevirmeden (ustten) oynar
const gorunum = h => (h.ad === 'sahil' ? { ...h, ayna: h.P.map((_, i) => i), bolgeAyna: h.R.map((_, i) => i) } : h);

function durumCevir(oda, koltuk) {
  const s = oda.s;
  const h = gorunum(HARITALAR[oda.harita]);
  const mP = p => (koltuk === 0 ? p : 1 - p);
  const mN = n => (koltuk === 0 ? n : h.ayna[n]);

  const st = h.P.map((_, i) => []);
  s.st.forEach((yigin, n) => {
    st[mN(n)] = yigin.map(t => ({ p: mP(t.p), v: t.v }));
  });

  const claim = [];
  s.claim.forEach((w, i) => {
    if (w != null) claim[koltuk === 0 ? i : h.bolgeAyna[i]] = mP(w);
  });

  const myP = koltuk;
  const opP = 1 - koltuk;

  return {
    at: [s.at[myP].slice(), s.at[opP].slice()],
    kuyruk: [],
    kilit: s.kilit.map(k => ({ p: mP(k.p), i: k.i })),
    st,
    rack: [s.rack[myP].slice(), Array(s.rack[opP].length).fill(-1)],
    res: [s.res[myP].slice(), Array(s.res[opP].length).fill(-1)],
    med: [s.med[myP], s.med[opP]],
    claim,
    win: s.win == null ? null : mP(s.win),
    turn: mP(s.turn),
    from: s.from == null ? null : mN(s.from),
    teklif: s.teklif || null,
    son: s.son ? { n: mN(s.son.n), p: mP(s.son.p), tur: s.son.tur, t: s.son.t } : null,
    yeni: s.yeni ? { p: mP(s.yeni.p), i: s.yeni.i, t: s.yeni.t } : null,
    geri: s.geri ? { p: mP(s.geri.p), v: s.geri.v } : null,
    us: s.us || null // yalniz yeni haritalarda; dugum numaralari cevrilmez
  };
}

function yayinla(oda, olay = null) {
  for (const koltuk of [0, 1]) {
    const ws = oda.oyuncular[koltuk];
    if (!ws) continue;
    gonder(ws, {
      tur: 'durum',
      durum: durumCevir(oda, koltuk),
      mode: oda.s.turn === koltuk ? oda.mode : 'bekle',
      olay: olay ? olayCevir(oda, koltuk, olay) : null
    });
  }
  oda.s.geri = null;
}

function olayCevir(oda, koltuk, olay) {
  const h = gorunum(HARITALAR[oda.harita]);
  const mP = p => (koltuk === 0 ? p : 1 - p);
  const mN = n => (koltuk === 0 ? n : h.ayna[n]);
  const out = { ...olay };
  if (out.p != null) out.p = mP(out.p);
  if (out.n != null) out.n = mN(out.n);
  if (out.jumbo != null) out.jumbo = mN(out.jumbo);
  return out;
}

function oyunBaslat(oda) {
  const h = HARITALAR[oda.harita];
  engine.setHarita(h);
  const baslayan = oda.sonBaslayan == null ? (Math.random() < 0.5 ? 0 : 1) : 1 - oda.sonBaslayan;
  oda.sonBaslayan = baslayan;
  oda.s = engine.yeniOyun(baslayan);
  oda.mode = 'play';
  oda.updatedAt = Date.now();
  for (const koltuk of [0, 1]) {
    gonder(oda.oyuncular[koltuk], {
      tur: 'basla',
      kod: oda.kod,
      koltuk,
      harita: oda.harita,
      anahtar: oda.anahtar[koltuk],
      durum: durumCevir(oda, koltuk),
      mode: oda.s.turn === koltuk ? oda.mode : 'bekle'
    });
  }
}

function turBitir(oda) {
  const s = oda.s;
  const p = s.turn;
  s.kuyruk = engine.kuyrukTemizle(s, p);
  while (s.kuyruk.length) {
    const k = s.kuyruk.shift();
    if (k.tur === 'geri' || k.tur === 'it') {
      if ((k.tur === 'geri' ? engine.geriHedefleri(s, p, k.n) : engine.itKaynaklari(s, p, k.n)).length) {
        s.us = { n: k.n };
        oda.mode = k.tur;
        return;
      }
      continue;
    }
    if (k.tur === 'star') {
      if (s.rack[p].length < 8 && s.res[p].length) {
        s.teklif = { cek: 1, us: true };
        oda.mode = 'yetenek';
        return;
      }
      continue;
    }
    if (k.tur === 'kalp' && s.at[p].length && s.rack[p].length < 8) {
      oda.mode = 'kalp';
      return;
    }
    if (k.tur === 'kilit') {
      const acik = s.rack[1 - p].map((_, j) => j).filter(j => !engine.kapali(s, 1 - p, j));
      if (acik.length) {
        oda.mode = 'kilit';
        return;
      }
    }
  }
  s.kilit = s.kilit.filter(k => k.p !== p);
  s.turn = 1 - p;
  oda.mode = 'play';
  if (s.win == null && !engine.canActState(s, s.turn)) {
    s.win = s.med[s.turn] > s.med[1 - s.turn] ? s.turn : 1 - s.turn;
  }
}

function hamleIsle(oda, koltuk, islem) {
  if (!oda.s || oda.s.win != null) return null;
  const s = oda.s;
  const h = HARITALAR[oda.harita];
  if (s.turn !== koltuk) return { hata: 'Sira sende degil.' };

  engine.setHarita(h);
  const realN = n => (koltuk === 0 ? n : gorunum(h).ayna[n]);
  const tip = islem && islem.tip;

  if (tip === 'cek') {
    if (oda.mode !== 'play') return { hata: 'Su an asker cekemezsin.' };
    if (!s.res[koltuk].length || s.rack[koltuk].length >= 8) return { hata: 'Cekilecek asker yok.' };
    engine.draw(s, koltuk, 2);
    turBitir(oda);
    return { olay: { tip: 'cek', p: koltuk } };
  }

  if (tip === 'koy') {
    if (oda.mode !== 'play' && oda.mode !== 'extra') return { hata: 'Su an asker koyamazsin.' };
    const i = Number(islem.i);
    const n = realN(Number(islem.n));
    if (!Number.isInteger(i) || i < 0 || i >= s.rack[koltuk].length) return { hata: 'Gecersiz asker.' };
    if (!Number.isInteger(n) || n < 0 || n >= h.P.length) return { hata: 'Gecersiz us.' };
    if (engine.kapali(s, koltuk, i)) return { hata: 'Bu asker kilitli.' };
    const v = s.rack[koltuk][i];
    if (!engine.legal(s, koltuk, v).includes(n)) return { hata: 'Gecersiz hamle.' };

    engine.put(s, koltuk, i, n);
    if (s.win != null) {
      oda.mode = 'play';
      return { olay: { tip: 'koy', p: koltuk, n, v } };
    }
    engine.usKuyrugu(s, n);

    if (h.SESSIZ.includes(n)) {
      turBitir(oda);
      return { olay: { tip: 'koy', p: koltuk, n, v } };
    }
    if (v === 5 && s.rack[1 - koltuk].length) {
      oda.mode = 'at';
      return { olay: { tip: 'koy', p: koltuk, n, v } };
    }
    // Asker çekme yeteneği isteğe bağlı: oyuncuya sorulur
    const cek = Math.min(v === 1 ? 2 : v === 6 ? 1 : 0, 8 - s.rack[koltuk].length, s.res[koltuk].length);
    if (cek > 0) {
      s.teklif = { cek, v };
      oda.mode = 'yetenek';
      return { olay: { tip: 'koy', p: koltuk, n, v } };
    }
    const ts = v === 3 ? engine.targets(s, koltuk, n) : [];
    if (v === 2 && s.rack[koltuk].some((x, j) => !engine.kapali(s, koltuk, j) && engine.legal(s, koltuk, x).length)) {
      oda.mode = 'extra';
    } else if (ts.length) {
      oda.mode = 'robot';
      s.from = n;
    } else {
      turBitir(oda);
    }
    return { olay: { tip: 'koy', p: koltuk, n, v } };
  }

  if (tip === 'jumbo') {
    if (oda.mode !== 'robot') return { hata: 'Jumbo secimi beklenmiyor.' };
    const n = realN(Number(islem.n));
    if (!engine.targets(s, koltuk, s.from).includes(n)) return { hata: 'Gecersiz hedef.' };
    engine.zapAt(s, koltuk, n);
    if (s.win != null) oda.mode = 'play';
    else turBitir(oda);
    return { olay: { tip: 'jumbo', p: koltuk, n } };
  }

  if (tip === 'at_sec') {
    if (oda.mode !== 'at') return { hata: 'XB-42 secimi beklenmiyor.' };
    const opp = 1 - koltuk;
    const i = Number(islem.i);
    if (!Number.isInteger(i) || i < 0 || i >= s.rack[opp].length) return { hata: 'Gecersiz asker.' };
    const x = s.rack[opp].splice(i, 1)[0];
    s.kilit = engine.kilitKaydir(s.kilit, opp, i);
    s.at[opp].push(x);
    s.yeni = { p: opp, i: s.at[opp].length - 1, t: Date.now() };
    turBitir(oda);
    return { olay: { tip: 'at', p: opp, i, v: x } };
  }

  if (tip === 'kalp') {
    if (oda.mode !== 'kalp') return { hata: 'Kalp secimi beklenmiyor.' };
    const i = Number(islem.i);
    if (!Number.isInteger(i) || i < 0 || i >= s.at[koltuk].length) return { hata: 'Gecersiz asker.' };
    const [v] = s.at[koltuk].splice(i, 1);
    s.rack[koltuk].push(v);
    s.geri = { p: koltuk, v };
    turBitir(oda);
    return { olay: { tip: 'kalp', p: koltuk, v } };
  }

  if (tip === 'kilit') {
    if (oda.mode !== 'kilit') return { hata: 'Kilit secimi beklenmiyor.' };
    const opp = 1 - koltuk;
    const i = Number(islem.i);
    if (!Number.isInteger(i) || i < 0 || i >= s.rack[opp].length) return { hata: 'Gecersiz asker.' };
    if (engine.kapali(s, opp, i)) return { hata: 'Bu asker zaten kilitli.' };
    s.kilit.push({ p: opp, i });
    turBitir(oda);
    return { olay: { tip: 'kilit', p: opp, i } };
  }

  if (tip === 'kullan') {
    if (oda.mode !== 'yetenek') return { hata: 'Kullanilacak bir yetenek yok.' };
    engine.draw(s, koltuk, s.teklif.cek);
    turBitir(oda);
    return { olay: { tip: 'kullan', p: koltuk } };
  }

  if (tip === 'us_sec') {
    if (!['geri', 'it', 'it2'].includes(oda.mode)) return { hata: 'Us secimi beklenmiyor.' };
    const n = Number(islem.n);
    const gecerli = oda.mode === 'geri' ? engine.geriHedefleri(s, koltuk, s.us.n)
      : oda.mode === 'it' ? engine.itKaynaklari(s, koltuk, s.us.n) : engine.itHedefleri(s, s.us.m);
    if (!gecerli.includes(n)) return { hata: 'Gecersiz hedef.' };
    if (oda.mode === 'it') {
      s.us = { n: s.us.n, m: n };
      oda.mode = 'it2';
      return { olay: { tip: 'us', p: koltuk } };
    }
    if (oda.mode === 'geri') engine.geriUygula(s, koltuk, n);
    else engine.itUygula(s, koltuk, s.us.m, n);
    if (s.win != null) oda.mode = 'play';
    else turBitir(oda);
    return { olay: { tip: 'us', p: koltuk } };
  }

  if (tip === 'atla') {
    if (oda.mode === 'play') return { hata: 'Atlanacak bir yetenek yok.' };
    if (oda.mode === 'kilit' && h.ZORUNLU) return { hata: 'Bu etki zorunlu.' };
    turBitir(oda);
    return { olay: { tip: 'atla', p: koltuk } };
  }

  return { hata: 'Bilinmeyen hamle.' };
}

const BEKLEME = 3 * 60 * 1000; // kopan oyuncunun yeri bu kadar saklanir
const yeniAnahtar = () => require('crypto').randomBytes(12).toString('hex');

function odaSil(kod) {
  const oda = odalar.get(kod);
  if (!oda) return;
  oda.sayac.forEach(clearTimeout);
  oda.oyuncular.forEach(w => {
    if (!w) return;
    w.odaKod = null;
    w.koltuk = null;
    gonder(w, { tur: 'rakip_cikti' });
  });
  odalar.delete(kod);
}

// Baglanti koptu (ekran kilidi, ag degisimi): odayi hemen silme, donmesini bekle
function kopar(ws) {
  const kod = ws.odaKod;
  const oda = odalar.get(kod);
  const k = oda ? oda.oyuncular.indexOf(ws) : -1;
  if (k < 0) return;
  oda.oyuncular[k] = null;
  clearTimeout(oda.sayac[k]);
  oda.sayac[k] = setTimeout(() => odaSil(kod), BEKLEME);
  gonder(oda.oyuncular[1 - k], { tur: 'rakip_koptu' });
}

function geriDon(ws, msg) {
  const kod = kodTemizle(msg.kod);
  const oda = odalar.get(kod);
  const k = oda && typeof msg.anahtar === 'string' ? oda.anahtar.indexOf(msg.anahtar) : -1;
  if (k < 0) return gonder(ws, { tur: 'don_yok' });
  const eski = oda.oyuncular[k];
  if (eski && eski !== ws) { eski.odaKod = null; eski.terminate(); }
  clearTimeout(oda.sayac[k]);
  oda.oyuncular[k] = ws;
  ws.odaKod = kod;
  ws.koltuk = k;
  if (!oda.s) return gonder(ws, { tur: 'kuruldu', kod, koltuk: k, harita: oda.harita, anahtar: oda.anahtar[k] });
  gonder(ws, {
    tur: 'basla', devam: true, kod, koltuk: k, harita: oda.harita, anahtar: oda.anahtar[k],
    durum: durumCevir(oda, k), mode: oda.s.turn === k ? oda.mode : 'bekle'
  });
  gonder(oda.oyuncular[1 - k], { tur: 'rakip_dondu' });
}

function odadanCikar(ws, bildirim = true) {
  const kod = ws.odaKod;
  if (!kod) return;
  const oda = odalar.get(kod);
  ws.odaKod = null;
  ws.koltuk = null;
  if (!oda) return;
  const idx = oda.oyuncular[0] === ws ? 0 : oda.oyuncular[1] === ws ? 1 : -1;
  if (idx === -1) return;
  const diger = oda.oyuncular[1 - idx];
  oda.oyuncular[idx] = null;
  oda.sayac.forEach(clearTimeout);
  if (bildirim && diger) {
    diger.odaKod = null;
    diger.koltuk = null;
    gonder(diger, { tur: 'rakip_cikti' });
  }
  odalar.delete(kod);
}

const wss = new WebSocketServer({ server });

wss.on('connection', ws => {
  ws.missedPings = 0;
  ws.on('pong', () => { ws.missedPings = 0; });

  ws.on('message', raw => {
    ws.missedPings = 0;
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return hata(ws, 'Gecersiz mesaj.'); }
    if (!msg || typeof msg !== 'object') return;

    if (msg.tur === 'ping') {
      return gonder(ws, { tur: 'pong' });
    }

    if (msg.tur === 'kur') {
      const istenen = kodTemizle(msg.kod);
      if (istenen) {
        if (!kodGecerliMi(istenen)) {
          return hata(ws, 'Oda kodu 1-12 harf/rakam olmali.');
        }
        const mevcut = odalar.get(istenen);
        if (mevcut && !mevcut.s && (!mevcut.oyuncular[0] || mevcut.oyuncular[0].readyState !== 1)) {
          odaSil(istenen);
        } else if (mevcut && mevcut.oyuncular[0] !== ws && mevcut.oyuncular[1] !== ws) {
          return hata(ws, 'Bu oda kodu zaten kullaniliyor: ' + istenen);
        }
      }
      odadanCikar(ws, false);
      const harita = Object.hasOwn(HARITALAR, msg.harita) ? msg.harita : 'turnuva';
      const kod = istenen || kodUret();
      const oda = { kod, harita, oyuncular: [ws, null], s: null, mode: 'play', sonBaslayan: null, updatedAt: Date.now(), anahtar: [yeniAnahtar(), null], sayac: [null, null] };
      odalar.set(kod, oda);
      ws.odaKod = kod;
      ws.koltuk = 0;
      gonder(ws, { tur: 'kuruldu', kod, koltuk: 0, harita, anahtar: oda.anahtar[0] });
      return;
    }

    if (msg.tur === 'katil') {
      const kod = kodTemizle(msg.kod);
      if (!kodGecerliMi(kod)) return hata(ws, 'Gecerli bir oda kodu gir.');
      const oda = odalar.get(kod);
      if (!oda) return hata(ws, 'Oda bulunamadi: ' + kod);
      if (oda.oyuncular[0] === ws) {
        return hata(ws, 'Bu odayi zaten sen kurdun. Baska bir cihaz/sekmeden katil.');
      }
      // Mac surerken bos kalan yere ayni kodla geri girilebilir (sekme tamamen kapandiysa)
      if (oda.s) {
        const bos = oda.oyuncular.indexOf(null);
        if (bos < 0) return hata(ws, 'Bu oda dolu.');
        odadanCikar(ws, false);
        oda.anahtar[bos] = yeniAnahtar();
        return geriDon(ws, { kod, anahtar: oda.anahtar[bos] });
      }
      if (oda.oyuncular[1] && oda.oyuncular[1] !== ws) return hata(ws, 'Bu oda dolu.');
      odadanCikar(ws, false);
      oda.anahtar[1] = yeniAnahtar();
      oda.oyuncular[1] = ws;
      ws.odaKod = kod;
      ws.koltuk = 1;
      oyunBaslat(oda);
      return;
    }

    if (msg.tur === 'don') return geriDon(ws, msg);

    if (msg.tur === 'hamle') {
      const oda = odalar.get(ws.odaKod);
      if (!oda || !oda.oyuncular[0] || !oda.oyuncular[1]) return hata(ws, 'Oyun hazir degil.');
      const sonuc = hamleIsle(oda, ws.koltuk, msg.islem);
      if (!sonuc) return;
      if (sonuc.hata) return hata(ws, sonuc.hata);
      oda.updatedAt = Date.now();
      if (sonuc.olay.tip === 'koy') sonuc.olay.i = Number(msg.islem.i); // rakipte ucus animasyonu icin
      yayinla(oda, sonuc.olay);
      return;
    }

    if (msg.tur === 'tekrar') {
      const oda = odalar.get(ws.odaKod);
      if (!oda || !oda.oyuncular[0] || !oda.oyuncular[1]) return hata(ws, 'Rakip bagli degil.');
      if (oda.s && oda.s.win == null) return hata(ws, 'Oyun henuz bitmedi.');
      oyunBaslat(oda);
      return;
    }

    if (msg.tur === 'ayril') {
      odadanCikar(ws, true);
      gonder(ws, { tur: 'ayrildi' });
      return;
    }
  });

  ws.on('close', () => kopar(ws));
});

// Baglanti kontrolu ve eski odalari temizleme
const pingTimer = setInterval(() => {
  wss.clients.forEach(ws => {
    ws.missedPings = (ws.missedPings || 0) + 1;
    if (ws.missedPings > 2) return ws.terminate();
    ws.ping();
  });
  const simdi = Date.now();
  for (const [kod, oda] of odalar) {
    if (simdi - oda.updatedAt > 2 * 60 * 60 * 1000) odaSil(kod);
  }
}, 25000);

wss.on('close', () => clearInterval(pingTimer));

server.listen(PORT, () => {
  console.log(`Toy Battle sunucusu hazir: http://localhost:${PORT}`);
});
