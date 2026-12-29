// Oda koduyla online 2 kisilik mod (WebSocket)
// Offline/bilgisayara karsi moddan bagimsiz calisir; aktif degilken davranisi degistirmez.
(function () {
  const ONLINE = {
    aktif: false,
    ws: null,
    kod: null,
    koltuk: 0,
    harita: 'turnuva',
    bekle: false,
    takim: 0,
    sessizAyril: false
  };
  window.ONLINE = ONLINE;

  document.head.insertAdjacentHTML('beforeend', `<style>
    #online .kutu{max-width:480px}
    .on-kart{background:#0006;border:2px solid #ffffff28;border-radius:18px;padding:16px;margin:12px 0}
    .on-kart h3{margin:0 0 10px;color:#ffd45c}
    .on-harita{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}
    .on-harita button{height:44px;font-size:16px}
    .on-kod-giris{display:flex;gap:8px;justify-content:center}
    .on-kod-giris input,.on-kur-kod{width:200px;max-width:100%;height:48px;box-sizing:border-box;border-radius:12px;border:2px solid #ffd45c99;background:#0e1a2c;color:#fff;font:800 22px monospace;text-align:center;letter-spacing:3px;text-transform:uppercase}
    .on-kur-kod{width:100%;margin:6px 0 10px;font-size:18px;letter-spacing:2px}
    .on-kod-goster{font:900 38px monospace;letter-spacing:6px;color:#ffd45c;background:#0e1a2c;border:2px dashed #ffd45c;border-radius:14px;padding:12px 18px;margin:10px auto;display:inline-block;max-width:100%;box-sizing:border-box;word-break:break-all}
    #on-durum{min-height:22px;font-weight:700;color:#ffd45c;margin:8px 0}
    #on-cik{display:none;background:#c13b32;color:#fff;box-shadow:0 4px 0 #7d1f19}
    body.online #on-cik{display:inline-grid}
    body.online #new{display:none!important}
    /* Misafir (koltuk 1) icin harita cevrilince kirmizi karargah zaten altta olur; renk takasi filtresi gerekmez */
    body.online-misafir #map image[href^="img/turnuva"],
    body.online-misafir #map image[href="img/sahil.jpg"]{filter:none!important}
  </style>`);

  // Ana menuye Online dugmesi ekle
  const oynaBtn = document.querySelector('#ana [data-git="sec"]');
  if (oynaBtn) {
    oynaBtn.insertAdjacentHTML('afterend', '<button id="online-btn">🌐 Online (2 Kişilik)</button>');
  }

  // Ust cubuga odadan ayril dugmesi ekle
  const ust = document.querySelector('.ust');
  if (ust) {
    ust.insertAdjacentHTML('beforeend', '<button id="on-cik" title="Odadan ayrıl" aria-label="Odadan ayrıl">✕</button>');
  }

  // Online modal ekrani
  ekran('online', `<h2>Online Oyun</h2>
    <p id="on-durum" role="status"></p>
    <div id="on-lobi">
      <div class="on-kart">
        <h3>Yeni oda kur</h3>
        <div class="on-harita" role="group" aria-label="Online harita">
          <button data-on-harita="turnuva" class="altin">Turnuva (7)</button>
          <button data-on-harita="sahil">Sahil (5)</button>
        </div>
        <input id="on-kur-kod" class="on-kur-kod" maxlength="12" placeholder="Kendi kodun (örn. 1, A, 42)" autocomplete="off" aria-label="Kendi oda kodun">
        <div class="dizi"><button class="altin" id="on-kur">Oda kur</button></div>
      </div>
      <div class="on-kart">
        <h3>Odaya katıl</h3>
        <div class="on-kod-giris">
          <input id="on-kod" maxlength="12" placeholder="Oda kodu" autocomplete="off" aria-label="Oda kodu">
          <button class="altin" id="on-katil">Katıl</button>
        </div>
      </div>
    </div>
    <div id="on-bekle" hidden>
      <div class="on-kart">
        <h3>Rakip bekleniyor…</h3>
        <div class="on-kod-goster" id="on-kod-yazi">----</div>
        <p>Bu kodu arkadaşına gönder.</p>
        <div class="dizi">
          <button class="altin" id="on-kopyala">Kodu kopyala</button>
          <button id="on-iptal">İptal</button>
        </div>
      </div>
    </div>
    <div class="dizi" style="margin-top:14px"><button data-git="ana" id="on-geri">← Geri</button></div>`);

  let seciliHarita = 'turnuva';
  let pingId = null;
  let bekleyenIsler = [];
  const durumYaz = (t) => { $('on-durum').textContent = t || ''; };
  const pingDurdur = () => { if (pingId) { clearInterval(pingId); pingId = null; } };
  const pingBaslat = () => {
    pingDurdur();
    pingId = setInterval(() => gonder({ tur: 'ping' }), 20000);
  };

  function ekranLobi() {
    $('on-lobi').hidden = false;
    $('on-bekle').hidden = true;
    $('on-geri').hidden = false;
  }

  function ekranBekle(kod) {
    $('on-lobi').hidden = true;
    $('on-bekle').hidden = false;
    $('on-geri').hidden = true;
    $('on-kod-yazi').textContent = kod;
  }

  function wsUrl() {
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return null;
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${location.host}`;
  }

  function baglan(hazir) {
    if (ONLINE.ws && ONLINE.ws.readyState === WebSocket.OPEN) {
      hazir();
      return;
    }
    if (ONLINE.ws && ONLINE.ws.readyState === WebSocket.CONNECTING) {
      bekleyenIsler.push(hazir);
      durumYaz('Sunucuya bağlanılıyor…');
      return;
    }
    const url = wsUrl();
    if (!url) {
      durumYaz('Online mod için oyunu sunucudan açmalısın (node server.js → http://localhost:3000).');
      return;
    }
    bekleyenIsler = [hazir];
    durumYaz('Sunucuya bağlanılıyor…');
    try {
      const ws = new WebSocket(url);
      ONLINE.ws = ws;
      ws.onopen = () => {
        if (ONLINE.ws !== ws) return;
        durumYaz('');
        pingBaslat();
        const isler = bekleyenIsler;
        bekleyenIsler = [];
        isler.forEach(fn => fn());
      };
      ws.onmessage = (e) => {
        let msg;
        try { msg = JSON.parse(e.data); } catch { return; }
        try {
          mesajIsle(msg);
        } catch (err) {
          console.error('Online mesaj hatasi:', err);
          if (!$('online').open) git('online');
          durumYaz('Hata: ' + (err?.message || err));
        }
      };
      ws.onerror = () => {
        durumYaz('Sunucuya bağlanılamadı.');
      };
      ws.onclose = (ev) => {
        pingDurdur();
        if (ONLINE.ws === ws) ONLINE.ws = null;
        bekleyenIsler = [];
        if (ONLINE.aktif) {
          onlineKapat();
          git('online');
          durumYaz(`Sunucu bağlantısı koptu (${ev.code}).`);
        } else if (ONLINE.kod) {
          ONLINE.kod = null;
          ekranLobi();
          durumYaz(`Bağlantı koptu (${ev.code}). Tekrar dene.`);
        }
      };
    } catch (err) {
      bekleyenIsler = [];
      durumYaz('Bağlantı başlatılamadı: ' + (err?.message || err));
    }
  }

  function gonder(veri) {
    if (ONLINE.ws && ONLINE.ws.readyState === WebSocket.OPEN) {
      ONLINE.ws.send(JSON.stringify(veri));
    }
  }

  function onlineKapat() {
    if (ONLINE.aktif) { ONLINE.aktif = false; takimSec(ONLINE.takim); } // kendi takım rengi tercihi geri gelsin
    ONLINE.kod = null;
    ONLINE.koltuk = 0;
    ONLINE.bekle = false;
    document.body.classList.remove('online', 'online-misafir');
    ekranLobi();
    if ($('zorluk-etiket')) $('zorluk-etiket').textContent = zorlukAd[ZORLUK];
  }

  function etiketGuncelle() {
    if (!$('zorluk-etiket')) return;
    if (ONLINE.aktif) {
      const renk = ONLINE.koltuk ? 'Kırmızı' : 'Mavi';
      $('zorluk-etiket').textContent = `Oda ${ONLINE.kod} · ${renk}`;
    } else {
      $('zorluk-etiket').textContent = zorlukAd[ZORLUK];
    }
  }

  function durumUygula(yeniDurum, yeniMode) {
    const onceRack0 = s ? s.rack[0].length : 0;
    const onceRack1 = s ? s.rack[1].length : 0;
    s = yeniDurum;
    mode = yeniMode || 'play';
    sel = null;
    if (s.rack[0].length > onceRack0 && typeof bekleyen !== 'undefined') {
      bekleyen[0] += s.rack[0].length - onceRack0;
    }
    if (s.rack[1].length > onceRack1 && typeof bekleyen !== 'undefined') {
      bekleyen[1] += s.rack[1].length - onceRack1;
    }
    if (s.win != null && typeof sayildi !== 'undefined') sayildi = s; // online oyun lokal istatistige yazilmasin? yazilsin isterse kaldirilabilir
    render();
  }

  function mesajIsle(msg) {
    if (msg.tur === 'pong') return;
    if (msg.tur === 'hata') {
      durumYaz(msg.mesaj || 'Bir hata oluştu.');
      return;
    }
    if (msg.tur === 'kuruldu') {
      ONLINE.kod = msg.kod;
      ONLINE.koltuk = 0;
      ONLINE.harita = msg.harita;
      ekranBekle(msg.kod);
      durumYaz('Oda hazır.');
      return;
    }
    if (msg.tur === 'basla') {
      if (!ONLINE.aktif) ONLINE.takim = TAKIM;
      ONLINE.aktif = true;
      ONLINE.kod = msg.kod;
      ONLINE.koltuk = msg.koltuk;
      ONLINE.harita = msg.harita;
      document.body.classList.add('online');
      document.body.classList.toggle('online-misafir', msg.koltuk === 1);
      if (typeof takimSec === 'function') takimSec(msg.koltuk);
      oynandi = true;
      sayildi = null;
      gen++;
      git();
      const m = HARITALAR[msg.harita];
      P.splice(0, P.length, ...m.P);
      E.splice(0, E.length, ...m.E);
      R.splice(0, R.length, ...m.R);
      STAR.splice(0, STAR.length, ...m.STAR);
      HQ.splice(0, 2, ...m.HQ);
      N.splice(0, N.length, ...P.map((_, i) => E.filter(e => e.includes(i)).map(e => e[0] + e[1] - i)));
      TUR = m.tur;
      MED = m.yildiz || [];
      GOAL = m.GOAL;
      KALP = m.KALP;
      KILIT = m.KILIT;
      SINIR = m.SINIR || [];
      SESSIZ = m.SESSIZ || [];
      if (m.img) IMG = `<image href="img/${m.img}" width="100" height="166.7"/>`;
      $('map').setAttribute('viewBox', serit && m.tur ? '-16 0 116 166.7' : m.vb);
      $('harita').value = m.ad;
      $('info').textContent = '';
      s = msg.durum;
      mode = msg.mode || 'play';
      sel = null;
      etiketGuncelle();
      render();
      return;
    }
    if (msg.tur === 'durum') {
      if (!ONLINE.aktif) return;
      const onceRakipRect = (msg.olay && msg.olay.tip === 'koy' && msg.olay.v === 5 && msg.olay.atilan != null && msg.olay.p === 0 && $('rakip').children[0])
        ? $('rakip').children[0].getBoundingClientRect()
        : null;
      let onceBenRect = null, onceBenV = null;
      if (msg.olay && s) {
        const atilanV = msg.olay.tip === 'at' && msg.olay.p === 0
          ? msg.olay.v
          : (msg.olay.tip === 'koy' && msg.olay.v === 5 && msg.olay.atilan != null && msg.olay.p === 1 ? msg.olay.atilan : null);
        if (atilanV != null) {
          const idx = s.rack[0].indexOf(atilanV);
          const el = idx >= 0 ? $('rack').children[idx] : $('rack').children[0];
          if (el) { onceBenRect = el.getBoundingClientRect(); onceBenV = atilanV; }
        }
      }
      const jumboN = msg.olay ? (msg.olay.tip === 'jumbo' ? msg.olay.n : (msg.olay.jumbo != null ? msg.olay.jumbo : null)) : null;
      const onceJumbo = (jumboN != null && s && s.st[jumboN] && s.st[jumboN].length)
        ? { n: jumboN, ...s.st[jumboN][s.st[jumboN].length - 1] }
        : null;
      if (onceJumbo && typeof jumboUcAnim === 'function') {
        msg.durum.yeni = { p: onceJumbo.p, i: msg.durum.at[onceJumbo.p].length - 1, t: Date.now() };
        if (typeof atilanUcan !== 'undefined') atilanUcan = true;
      }
      if (onceBenRect && onceBenV != null && typeof xbBenAtAnim === 'function') {
        if (typeof atilanUcan !== 'undefined') atilanUcan = true;
      }
      durumUygula(msg.durum, msg.mode);
      if (onceJumbo && typeof jumboUcAnim === 'function') {
        const oyun = gen;
        requestAnimationFrame(() => jumboUcAnim(onceJumbo.n, onceJumbo.v, onceJumbo.p, oyun));
      }
      if (onceBenRect && onceBenV != null && typeof xbBenAtAnim === 'function') {
        const oyun = gen;
        requestAnimationFrame(() => xbBenAtAnim(onceBenRect, onceBenV, oyun));
        const t = 'XB-42: senin elinden ' + T[onceBenV][0] + ' ' + T[onceBenV][1] + ' atıldı.';
        $('info').textContent = t;
        setTimeout(() => { if ($('info').textContent === t) $('info').textContent = ''; }, 3000);
      }
      if (msg.olay && msg.olay.tip === 'koy' && msg.olay.v === 5 && msg.olay.atilan != null) {
        const benAttim = msg.olay.p === 0;
        const t = 'XB-42: ' + (benAttim ? 'rakibin' : 'senin') + ' elinden ' + T[msg.olay.atilan][0] + ' ' + T[msg.olay.atilan][1] + ' atıldı.';
        $('info').textContent = t;
        setTimeout(() => { if ($('info').textContent === t) $('info').textContent = ''; }, 3000);
        if (benAttim && onceRakipRect && onceRakipRect.width > 0 && typeof xbAtAnim === 'function') {
          const oyun = gen;
          requestAnimationFrame(() => xbAtAnim(onceRakipRect, msg.olay.atilan, oyun));
        }
      }
      if (s.win != null) {
        const o = s, kale = topOf(o, HQ[1 - o.win])?.p === o.win;
        setTimeout(() => {
          if (!ONLINE.aktif || s !== o) return;
          sonucYaz(o, kale);
          $('sonuc').textContent = o.win ? 'Rakip kazandı' : 'Kazandın!';
          $('son-zorluk').textContent = `Oda ${ONLINE.kod}`;
          $('neden').textContent = kale
            ? (o.win ? 'Karargâhın ele geçirildi.' : 'Rakip karargâhı ele geçirdin.')
            : o.med[o.win] >= GOAL
              ? (o.win ? 'Rakip madalya hedefine ulaştı.' : 'Madalya hedefine ulaştın.')
              : o.med[0] === o.med[1] ? 'Hamle kalmadı, madalyalar eşitti.' : 'Hamle kalmadı, madalyası çok olan kazandı.';
          const skorDivler = $('skor').querySelectorAll('b');
          if (skorDivler[1]) skorDivler[1].textContent = 'Rakip';
          git('son');
        }, kale ? 1200 : 2800);
      }
      return;
    }
    if (msg.tur === 'rakip_cikti') {
      onlineKapat();
      git('online');
      durumYaz('Rakip odadan ayrıldı.');
      return;
    }
    if (msg.tur === 'ayrildi') {
      if (ONLINE.sessizAyril) { ONLINE.sessizAyril = false; return; } // yeni oyun açıldı, menüye dönme
      onlineKapat();
      git('ana');
    }
  }

  // Harita secimi butonlari
  $('online').addEventListener('click', (e) => {
    const h = e.target.closest('[data-on-harita]');
    if (!h) return;
    seciliHarita = h.dataset.onHarita;
    $('online').querySelectorAll('[data-on-harita]').forEach(b => b.classList.toggle('altin', b === h));
  });

  if ($('online-btn')) {
    $('online-btn').onclick = () => {
      durumYaz('');
      ekranLobi();
      git('online');
    };
  }
  $('on-kur').onclick = () => {
    const kod = $('on-kur-kod').value.trim().toUpperCase();
    baglan(() => gonder({ tur: 'kur', harita: seciliHarita, kod }));
  };
  $('on-kur-kod').onkeydown = (e) => { if (e.key === 'Enter') $('on-kur').click(); };
  $('on-katil').onclick = () => {
    const kod = $('on-kod').value.trim().toUpperCase();
    if (!kod) return durumYaz('Oda kodu gir.');
    baglan(() => gonder({ tur: 'katil', kod }));
  };
  $('on-kod').onkeydown = (e) => { if (e.key === 'Enter') $('on-katil').click(); };
  $('on-kopyala').onclick = () => {
    const kod = $('on-kod-yazi').textContent;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(kod).then(() => durumYaz('Kod kopyalandı: ' + kod)).catch(() => durumYaz('Kod: ' + kod));
    } else {
      durumYaz('Kod: ' + kod);
    }
  };
  $('on-iptal').onclick = () => { gonder({ tur: 'ayril' }); onlineKapat(); ekranLobi(); durumYaz(''); };
  $('on-cik').onclick = () => { gonder({ tur: 'ayril' }); onlineKapat(); git('ana'); };

  // Online oyundayken bilgisayara karsi yeni oyun acilirsa once odadan cik
  const eskiHaritaKur = haritaKur;
  haritaKur = function (m) {
    if (ONLINE.aktif || ONLINE.kod) {
      ONLINE.sessizAyril = true;
      gonder({ tur: 'ayril' });
      onlineKapat();
    }
    return eskiHaritaKur(m);
  };

  // Online modda oyun aksiyonlarini sunucuya yonlendir
  const eskiPlace = place;
  place = function (i, n) {
    if (!ONLINE.aktif) return eskiPlace(i, n);
    if (s.turn !== 0 || s.win != null) return;
    gonder({ tur: 'hamle', islem: { tip: 'koy', i, n } });
  };

  const eskiZap = zap;
  zap = function (n) {
    if (!ONLINE.aktif) return eskiZap(n);
    if (s.turn !== 0 || s.win != null) return;
    gonder({ tur: 'hamle', islem: { tip: 'jumbo', n } });
  };

  const eskiBot = bot;
  bot = function () {
    if (ONLINE.aktif) return;
    return eskiBot();
  };

  const eskiDrawClick = $('draw').onclick;
  $('draw').onclick = function () {
    if (!ONLINE.aktif) return eskiDrawClick && eskiDrawClick.call(this);
    if (s.turn !== 0 || s.win != null || mode !== 'play') return;
    gonder({ tur: 'hamle', islem: { tip: 'cek' } });
  };

  const eskiSkipClick = $('skip').onclick;
  $('skip').onclick = function () {
    if (!ONLINE.aktif) return eskiSkipClick && eskiSkipClick.call(this);
    if (s.turn !== 0 || s.win != null || mode === 'play') return;
    gonder({ tur: 'hamle', islem: { tip: 'atla' } });
  };

  const eskiIskartaClick = $('iskarta').onclick;
  $('iskarta').onclick = function (e) {
    if (!ONLINE.aktif) return eskiIskartaClick && eskiIskartaClick.call(this, e);
    const b = e.target.closest('button[data-i]');
    if (!b || mode !== 'kalp' || s.turn !== 0) return;
    gonder({ tur: 'hamle', islem: { tip: 'kalp', i: +b.dataset.i } });
  };

  const eskiRakipClick = $('rakip').onclick;
  $('rakip').onclick = function (e) {
    if (!ONLINE.aktif) return eskiRakipClick && eskiRakipClick.call(this, e);
    const k = e.target.closest('span');
    if (!k || s.turn !== 0 || (mode !== 'kilit' && mode !== 'at')) return;
    const i = [...$('rakip').children].indexOf(k);
    if (mode === 'at') {
      gonder({ tur: 'hamle', islem: { tip: 'at_sec', i } });
      return;
    }
    if (kapali(s, 1, i)) return;
    gonder({ tur: 'hamle', islem: { tip: 'kilit', i } });
  };

  const eskiTekrarClick = $('tekrar').onclick;
  $('tekrar').onclick = function () {
    if (!ONLINE.aktif) return eskiTekrarClick && eskiTekrarClick.call(this);
    gonder({ tur: 'tekrar' });
  };

  // Misafir (koltuk 1) icin harita arka planini ve bos yuva yamalarini cevir (kirmizi HQ altta olsun)
  const eskiBosYuvalar = bosYuvalar;
  bosYuvalar = function () {
    const ic = eskiBosYuvalar();
    if (!ONLINE.aktif || ONLINE.koltuk !== 1) return ic;
    const t = ONLINE.harita === 'sahil' ? 'translate(0 166.7) scale(1 -1)' : 'rotate(180 50 83.35)';
    return `<g transform="${t}">${ic}</g>`;
  };

  // Render sarmalayici: misafir harita donusu + "Bilgisayar" -> "Rakip" metin uyarlamasi
  const onlineOncekiCiz = render;
  render = function () {
    onlineOncekiCiz();
    if (!ONLINE.aktif) return;
    // Misafirde yalnizca ana harita gorselini cevir (sol madalya seridi dik kalir)
    if (ONLINE.koltuk === 1) {
      const m = HARITALAR[ONLINE.harita];
      const anaGorsel = $('map').querySelector(`:scope > image[href="img/${m.img}"]`);
      if (anaGorsel) {
        const t = ONLINE.harita === 'sahil' ? 'translate(0 166.7) scale(1 -1)' : 'rotate(180 50 83.35)';
        anaGorsel.setAttribute('transform', t);
      }
    }
    const msg = $('msg').textContent;
    if (msg === 'Bilgisayar düşünüyor…' || (s.win == null && s.turn === 1)) {
      $('msg').textContent = 'Rakip düşünüyor…';
    } else if (msg === 'Bilgisayar kazandı.') {
      $('msg').textContent = 'Rakip kazandı.';
    }
    if ($('ilk').open) {
      const h2 = $('ilk').querySelector('h2');
      if (h2 && h2.textContent === 'Bilgisayar başlıyor') h2.textContent = 'Rakip başlıyor';
    }
    etiketGuncelle();
  };
})();
