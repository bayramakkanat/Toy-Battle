// Yeni 8 haritanın arayüz tarafı: harita kartları, kırmızı takım için 180° görünüm, üs seçimleri ve açıklamalar
(function () {
  const yeniler = Object.values(YENI_HARITALAR);
  Object.assign(HARITALAR, YENI_HARITALAR);

  document.head.insertAdjacentHTML('beforeend', `<style>
    .on-harita{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))!important}
    .us-hedef{pointer-events:none}
    /* PC: yanlarda "Geri" düğmesine yer kalır, kutu yukarı çıkar */
    @media(min-width:900px) and (min-height:600px){
      body #sec.ekran{padding:10px 16px}
      body #sec .kutu{max-width:min(1280px,calc(100vw - 260px));padding:10px 18px 12px}
      body #sec .kutu h2{margin:0 0 6px;font-size:clamp(28px,4.4vh,44px);line-height:1.15}
      body #sec .sira{margin:6px auto}
      body #sec .sira [data-zorluk]{height:52px}
      body #sec .dizi button,body #sec #takimlar button{height:42px}
    }
  </style>`);

  for (const m of yeniler) {
    $('harita').insertAdjacentHTML('beforeend', `<option value="${m.ad}">${m.baslik}</option>`);
    $('sec').querySelector('.haritalar').insertAdjacentHTML('beforeend',
      `<button data-harita="${m.ad}"><img src="img/${m.img}" alt="" loading="lazy"><b>${m.baslik}</b><br><small>${m.GOAL} madalya · ${m.bilgi}</small></button>`);
    $('online')?.querySelector('.on-harita')?.insertAdjacentHTML('beforeend',
      `<button data-on-harita="${m.ad}">${m.baslik} (${m.GOAL})</button>`);
  }

  // Eski 2 harita listenin sonunda: kutudan önce yeni 8 harita çıkıyor
  for (const liste of [$('sec').querySelector('.haritalar'), $('online')?.querySelector('.on-harita')]) {
    for (const b of liste?.querySelectorAll('[data-harita="turnuva"],[data-harita="sahil"],[data-on-harita="turnuva"],[data-on-harita="sahil"]') ?? []) liste.append(b);
  }

  // Harita seçimi sayfalı galeri: PC'de 4'erli, telefonda 2'şerli (ok düğmeleri, klavye veya parmakla kaydırma)
  (function () {
    const liste = $('sec').querySelector('.haritalar');
    const kartlar = [...liste.querySelectorAll('[data-harita]')];
    const telefon = matchMedia('(max-width:600px)');
    const adet = () => (telefon.matches ? 2 : 4);
    const sayfaSayisi = () => Math.ceil(kartlar.length / adet());
    document.head.insertAdjacentHTML('beforeend', `<style>
      /* Çerçeve ekranı doldurur: her sayfada aynı boyda kalır, artan yer harita resmine gider */
      body #sec .kutu{display:flex;flex-direction:column;flex:1 0 auto;width:100%;max-height:960px}
      body #sec .kutu .sira{width:100%;flex:none}
      body #sec .kutu .haritalar:has(button){display:flex;flex-wrap:nowrap;justify-content:center;align-items:stretch;flex:1 0 auto;gap:16px;margin:12px 0 10px}
      body #sec .haritalar button{display:flex;flex-direction:column;box-sizing:border-box;width:calc((100% - 48px)/4);min-width:0;padding:8px;font-size:18px;line-height:1.25;background:#0a1322;color:#eef6ff;border:2px solid #ffffff24;box-shadow:0 4px 0 #0008}
      body #sec .haritalar button.gal-disi{display:none}
      body #sec .haritalar img{flex:1 1 0;width:100%;height:auto;min-height:220px;aspect-ratio:auto;object-fit:contain;margin:0 0 6px}
      body #sec .haritalar br{display:none}
      body #sec .haritalar b{display:block}
      body #sec .haritalar small{display:block;height:3.75em;min-height:0;overflow:hidden;font-size:14px;line-height:1.25}
      .gal-gez{display:flex;justify-content:center;align-items:center;gap:28px;flex:none}
      .gal-gez button{width:96px;height:48px;font-size:24px}
      .gal-gez button:disabled{opacity:.35}
      @media(max-width:600px){
        body #sec.ekran{padding:68px 8px 8px}
        body #sec .kutu{max-height:none;padding:10px 10px 12px}
        body #sec .kutu h2{margin:0 0 8px}
        body #sec .kutu .haritalar:has(button){gap:8px;margin:10px 0 8px}
        body #sec .haritalar button{width:calc((100% - 8px)/2);padding:6px;font-size:15px}
        body #sec .haritalar img{min-height:170px}
        body #sec .haritalar small{height:6.25em;font-size:13px}
        .gal-gez{justify-content:space-between}
        .gal-gez button{width:72px}
      }
    </style>`);
    liste.insertAdjacentHTML('afterend', '<div class="gal-gez"><button type="button" data-gal="-1" aria-label="Önceki haritalar">←</button><b aria-live="polite"></b><button type="button" data-gal="1" aria-label="Sonraki haritalar">→</button></div>');
    const gez = liste.nextElementSibling, [geriOk, ileriOk] = gez.querySelectorAll('button');
    let sayfa = 0;
    function goster(n) {
      sayfa = Math.max(0, Math.min(sayfaSayisi() - 1, n));
      kartlar.forEach((b, i) => b.classList.toggle('gal-disi', Math.floor(i / adet()) !== sayfa));
      geriOk.disabled = !sayfa;
      ileriOk.disabled = sayfa === sayfaSayisi() - 1;
      gez.querySelector('b').textContent = `${sayfa + 1} / ${sayfaSayisi()}`;
    }
    gez.onclick = e => { const b = e.target.closest('[data-gal]'); if (b) goster(sayfa + +b.dataset.gal); };
    let x0 = null, y0 = 0;
    liste.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    liste.addEventListener('touchend', e => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) goster(sayfa + (dx < 0 ? 1 : -1));
    }, { passive: true });
    $('sec').addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') goster(sayfa + 1);
      if (e.key === 'ArrowLeft') goster(sayfa - 1);
    });
    // Ekran boyu değişince aynı haritaların olduğu sayfada kalınır
    telefon.addEventListener('change', () => goster(Math.floor(sayfa * (telefon.matches ? 4 : 2) / adet())));
    goster(0);
  })();

  // Alınan yıldızın resimdeki basılı izi, yakındaki temiz zeminden kopyalanan parçayla kapatılır.
  // Dönen değer: parçanın alınacağı nokta. Ölçüler 840x1400 görsel pikselidir (harita birimi x 8.4).
  function zemin(ad, px, py, adet, yatay) {
    const yan = px < 420 ? 22 : -22; // haritanın ortasına doğru
    const yakin = (a, b) => Math.abs(px - a) < 6 && (b === undefined || Math.abs(py - b) < 6);
    if (ad === 'yanardag') return [533, 912]; // boş toprak tümsek
    if (ad === 'karayip') return [px + 24, py];
    if (ad === 'havuz') return [px + (yakin(338) || yakin(274) || yakin(298) || yakin(502, 907) || yakin(331) ? -24 : 24), py];
    // Gökkuşağı şeritleri dikey: ortadaki yıldızlar yukarıdan kopyalanır
    if (ad === 'bulut' && Math.abs(px - 420) < 12) return [px, py - (adet > 1 ? 44 : 20)];
    if (ad === 'savas' && adet === 3) return [px, py + 18];
    if (ad === 'mezarlik') {
      if (yatay) return [px, py < 700 ? py - 22 : py + 22];
      if (yakin(259)) return [px - 22, py];
      if (yakin(577)) return [px - 18, py];
    }
    return [px + yan, py];
  }

  // Yeni haritalarda madalyonlar eski haritalardaki boyda çizilir. Resimdeki basılı küçük yıldızlar her zaman
  // yamayla kapatılır; madalyon alınınca yerinde temiz zemin kalır.
  const eskiYuvalar = bosYuvalar;
  bosYuvalar = function () {
    const m = HARITALAR[$('harita').value];
    if (!m?.yeni) return eskiYuvalar();
    const ters = window.ONLINE?.aktif ? ONLINE.koltuk === 1 : !!TAKIM;
    const yamalar = m.iz.map((list, i) => {
      const yatay = list.length === 2 && Math.abs(list[0][1] - list[1][1]) < .1;
      return list.map(([ox, oy], j) => {
        // Hesap döndürülmemiş resim üzerinde yapılır, parça sonra resimle birlikte döndürülür
        const [kx, ky] = zemin(m.ad, ox * 8.4, oy * 8.4, list.length, yatay);
        const dx = kx / 8.4 - ox, dy = ky / 8.4 - oy, id = `yz${i}-${j}`;
        return `<g${ters ? ' transform="rotate(180 50 83.35)"' : ''}><clipPath id="${id}"><circle cx="${ox}" cy="${oy}" r="1.35"/></clipPath><image href="img/${m.img}" x="${-dx}" y="${-dy}" width="100" height="166.7" clip-path="url(#${id})"/></g>`;
      }).join('');
    }).join('');
    return yamalar + MED.map((list, i) => s.claim[i] == null ? list.map(([x, y]) => madalyonNet(x, y, YILDIZ_R)).join('') : '').join('');
  };

  // Kırmızı takımsan harita 180° döner: kendi (kırmızı) karargâhın altta kalır
  const don = ([x, y]) => [100 - x, 166.7 - y];
  const eskiKur = haritaKur;
  haritaKur = function (m) {
    const ters = !!m.yeni && !!TAKIM;
    const g = ters ? { ...m, P: m.P.map(don), yildiz: m.yildiz.map(l => l.map(don)), HQ: [m.HQ[1], m.HQ[0]] } : m;
    ozelAyarla(m, ters);
    return eskiKur(g);
  };

  const METIN = {
    geri: 'Geri alacağın (başka bir) askerini seç ya da atla.',
    it: 'Sürmek istediğin komşu rakip askeri seç ya da atla.',
    it2: 'Rakip askerin gideceği komşu üssü seç.'
  };
  const eskiCiz = render;
  render = function () {
    eskiCiz();
    const m = HARITALAR[$('harita').value];
    if (!m?.yeni) return;
    const ben = s.turn === 0 && s.win == null;
    const online = window.ONLINE?.aktif;
    const resim = $('map').querySelector(`:scope > image[href="img/${m.img}"]`);
    if (resim && (online ? ONLINE.koltuk === 1 : TAKIM)) resim.setAttribute('transform', 'rotate(180 50 83.35)');
    // Özel üslerin açıklaması (üstüne gelince / dokununca)
    for (const g of $('map').querySelectorAll(':scope > g[data-n]')) {
      const metin = m.ozel[+g.dataset.n];
      if (!metin) continue;
      let t = g.querySelector('title');
      if (!t) { t = document.createElementNS('http://www.w3.org/2000/svg', 'title'); g.prepend(t); }
      t.textContent = metin;
    }
    if (!ben) return;
    if (METIN[mode]) {
      $('msg').textContent = METIN[mode];
      const halka = usHedefleri().map(n => `<circle class="us-hedef" cx="${P[n][0]}" cy="${P[n][1]}" r="9.5" fill="#ffc93833" stroke="#f28c00" stroke-width="1.4" stroke-dasharray="3 1.5"/>`).join('');
      $('map').insertAdjacentHTML('beforeend', `<g class="us-hedef">${halka}</g>`);
    }
    if (mode === 'yetenek' && s.teklif.us) $('msg').textContent = 'Üs etkisi: 1 asker çekmek ister misin?';
    // Savaş Meydanı: nişancı kulesi zorunlu, atlanamaz
    if (mode === 'kilit' && m.ZORUNLU) $('skip').hidden = $('skip').disabled = true;
  };

  // Boş özel üsse dokununca açıklaması yazılır (gorsel.js'teki genel "+1" metninin yerine)
  $('map').addEventListener('click', e => {
    const m = HARITALAR[$('harita').value], g = e.target.closest('g[data-n]');
    if (m?.yeni && g && sel == null && m.ozel[+g.dataset.n]) $('info').textContent = m.ozel[+g.dataset.n];
  });

  // Online: üs seçimi sunucuya gider
  const eskiSec = usSec;
  usSec = function (n) {
    if (!window.ONLINE?.aktif) return eskiSec(n);
    if (s.turn !== 0 || s.win != null || !usHedefleri().includes(n)) return;
    ONLINE.gonder({ tur: 'hamle', islem: { tip: 'us_sec', n } });
  };
  render();
})();
