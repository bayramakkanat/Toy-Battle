// Yeni 8 harita: tek kaynak, hem tarayıcı hem sunucu okur.
// Koordinatlar görsellerden ölçüldü (ölçek: 1/5.985 = harita birimi). Oyuncu 0 mavi (altta), 1 kırmızı.
(function (kok) {
  const B = 5.985;
  function harita(ad, baslik, GOAL, o) {
    const adlar = [], P = [];
    for (const t of o.us.trim().split(/\s+/)) {
      const [k, x, y] = t.split(/[:,]/);
      adlar.push(k);
      P.push([+x / B, +y / B]);
    }
    const no = k => { const i = adlar.indexOf(k); if (i < 0) throw new Error(ad + ': bilinmeyen us ' + k); return i; };
    const liste = s => (s ? s.split(' ').map(no) : []);
    const R = [], yildiz = [], iz = []; // iz: resimde basılı küçük yıldızlar, yildiz: üstüne çizilen büyük madalyonlar
    for (const [x, y, adet, yon, uslar] of o.bolge) {
      R.push([liste(uslar), adet]);
      const diz = (ara, ucgen) => {
        const d = i => (i - (adet - 1) / 2) * ara;
        const ucgenMi = yon === 't' || yon === 'u'; // 'u': ters üçgen (resimde iki yıldız üstte)
        const yer = ucgenMi ? ucgen.map(([a, b]) => [a, yon === 'u' ? -b : b]) : Array.from({ length: adet }, (_, i) => (yon === 'h' ? [d(i), 0] : [0, d(i)]));
        return yer.map(([a, b]) => [(x + a) / B, (y + b) / B]);
      };
      iz.push(diz(17, [[0, -12], [-11, 7], [11, 7]]));
      // Madalyonlar eski haritalardaki boyda: birbirine binmesin diye araları açılır
      yildiz.push(diz(26.5, [[0, -15], [-14, 9], [14, 9]]));
    }
    const HQS = [liste(o.mavi), liste(o.kirmizi)];
    const IZIN = {};
    for (const [k, v] of Object.entries(o.izin || {})) IZIN[no(k)] = v;
    const ozel = {};
    for (const [uslar, metin] of o.ozel || []) for (const n of liste(uslar)) ozel[n] = metin;
    return {
      ad, baslik, img: 'harita-' + ad + '.jpg', yeni: true, tur: true, vb: '0 0 100 166.7', GOAL, P,
      E: o.yol.trim().split(/\s+/).map(e => e.split('-').map(no)), R, yildiz, iz, HQS, HQ: [HQS[0][0], HQS[1][0]],
      STAR: liste(o.cek), KALP: liste(o.dirilt), KILIT: liste(o.dondur), GERI: liste(o.geri), IT: liste(o.it),
      SESSIZ: liste(o.sessiz), SINIR: [], IZIN, KANCASIZ: !!o.sessiz, ZORUNLU: !!o.dondur, ozel, bilgi: o.bilgi, adlar
    };
  }

  const H = {};
  const ekle = h => { H[h.ad] = h; };

  ekle(harita('kale', 'Kale Geçidi', 7, {
    us: `A:99,72 B:503,72 K:301,60 C:224,212 D:379,212 TL:87,295 TR:515,292 X:117,495 Y:308,495 Z:494,495
      E:224,768 F:380,768 G:87,690 H:515,690 I:99,915 J:505,915 M:301,930`,
    yol: `A-K K-B A-C B-D C-TL D-TR C-X C-Y D-Y D-Z TL-X TR-Z G-X H-Z E-X E-Y F-Y F-Z G-E H-F E-I F-J I-M M-J`,
    bolge: [[152,287,1,'v','C TL X'], [301,287,3,'v','A C Y D B'], [449,287,1,'v','D TR Z'], [210,496,2,'v','C X E Y'],
      [393,496,2,'v','D Y F Z'], [152,698,1,'v','E G X'], [301,698,3,'v','I E Y F J'], [450,698,1,'v','F H Z']],
    mavi: 'M', kirmizi: 'K', geri: 'TL TR G H',
    ozel: [['TL TR G H', 'Davul kulesi: haritadaki başka bir askerini ıstakana geri alabilirsin.']],
    bilgi: 'Davul kuleleri: başka bir askerini geri al.'
  }));

  ekle(harita('bulut', 'Bulutlar Şehri', 8, {
    us: `K:299,58 L1:65,145 L2:65,318 L3:65,493 L4:65,675 L5:65,857 R1:536,145 R2:536,318 R3:536,493 R4:536,675 R5:536,857
      G1:299,222 P1:299,402 P2:299,575 G2:299,762 M:299,930`,
    yol: `K-L1 K-R1 L1-L2 L2-L3 L3-L4 L4-L5 R1-R2 R2-R3 R3-R4 R4-R5 G1-L1 G1-L2 G1-R1 G1-R2 P1-L2 P1-L3 P1-R2 P1-R3
      P2-L3 P2-L4 P2-R3 P2-R4 G2-L4 G2-L5 G2-R4 G2-R5 M-L5 M-R5`,
    bolge: [[299,149,1,'v','L1 G1 R1'], [126,210,1,'v','L1 L2 G1'], [472,210,1,'v','R1 R2 G1'], [299,308,2,'v','G1 L2 P1 R2'],
      [126,385,1,'v','L2 L3 P1'], [472,385,1,'v','R2 R3 P1'], [299,488,2,'v','P1 L3 P2 R3'], [126,598,1,'v','L3 L4 P2'],
      [472,598,1,'v','R3 R4 P2'], [299,670,2,'v','P2 L4 G2 R4'], [126,777,1,'v','L4 L5 G2'], [472,777,1,'v','R4 R5 G2'], [299,842,1,'v','G2 L5 R5']],
    mavi: 'M', kirmizi: 'K', cek: 'G1 P1 P2 G2',
    ozel: [['G1 P1 P2 G2', 'Mücevher üssü: desteden 1 asker çekebilirsin.']],
    bilgi: 'Mücevher üsleri: 1 asker çek.'
  }));

  ekle(harita('yanardag', 'Yanardağ Ormanı', 7, {
    us: `A:93,80 B:310,80 K:514,80 P:70,283 M:310,280 N:508,280 L:80,487 C:292,487 D:510,487
      E:95,692 F:292,692 Q:533,690 V:75,890 G:292,908 H:510,908`,
    yol: `A-B B-K A-P B-M B-N K-N P-M P-L M-C N-D L-C C-D L-E C-F D-Q E-V E-G F-Q F-G V-G G-H Q-H`,
    bolge: [[202,193,2,'v','A B M P'], [412,370,3,'t','B M C D N'], [195,383,2,'v','P M C L'], [189,601,3,'u','L C F G E'],
      [410,593,2,'v','C D Q F'], [388,783,2,'v','F Q H G']],
    mavi: 'V', kirmizi: 'K', it: 'P Q',
    ozel: [['P Q', 'Yanardağ: bitişik bir rakip askeri, bulunduğu üssün komşusu bir üsse sürebilirsin.']],
    bilgi: 'Köprülü platform: komşu rakibi başka üsse sür.'
  }));

  ekle(harita('havuz', 'Tropik Havuz', 6, {
    us: `KL:91,108 KR:506,105 T:306,120 L2:98,267 C2:307,280 R2:501,268 L3:99,433 R3:496,412 O:300,498 L4:117,577 R4:504,562
      L5:104,730 C5:298,712 R5:496,727 S:300,880 ML:97,888 MR:507,888`,
    yol: `KL-C2 T-KR T-R2 T-C2 L2-C2 L2-O L2-L3 C2-R2 C2-O R2-R3 L3-L4 R3-O R3-R4 O-L4 O-C5 O-R5 L4-L5 R4-R5
      L5-C5 L5-S C5-R5 C5-S C5-MR S-ML`,
    bolge: [[362,218,1,'v','T C2 R2'], [241,335,1,'v','L2 C2 O'], [386,358,2,'v','C2 R2 R3 O'], [196,460,2,'v','L2 L3 L4 O'],
      [405,520,2,'v','O R3 R4 R5'], [213,638,2,'v','L4 L5 C5 O'], [358,647,1,'v','O C5 R5'], [237,769,1,'v','L5 C5 S']],
    mavi: 'ML MR', kirmizi: 'KL KR',
    izin: { KL: [6, 7], MR: [6, 7], O: [6, 7], R2: [1, 2], L5: [1, 2], L3: [3, 4, 5], R4: [3, 4, 5] },
    ozel: [['KL MR O', 'Yalnızca 6 ve 7 konabilir.'], ['R2 L5', 'Yalnızca 1 ve 2 konabilir.'], ['L3 R4', 'Yalnızca 3, 4 ve 5 konabilir.']],
    bilgi: 'Turuncu simitler yalnız yazan sayıları kabul eder; iki tarafta 2’şer karargâh.'
  }));

  ekle(harita('mezarlik', 'Lanetli Mezarlık', 7, {
    us: `A:190,96 K:495,90 PA:83,230 S:320,230 PB:512,228 SL:193,358 SR:408,354 ML:77,498 C:300,497 MR:514,496
      TL:190,641 TR:406,636 PC:87,763 T:282,765 PD:515,763 M:100,915 D:409,900`,
    yol: `A-K A-PA A-SL A-S K-S S-PB S-SR PA-SL PB-SR SL-SR SL-C SR-C SL-ML SR-MR ML-TL MR-TR TL-C TR-C TL-TR
      TL-PC TL-T PC-T T-M T-D TR-D TR-PD PD-D M-D`,
    bolge: [[153,231,1,'v','A PA SL'], [262,284,2,'h','A S SR SL'], [423,284,1,'v','S PB SR'], [300,422,1,'v','SL SR C'],
      [184,498,2,'v','SL ML TL C'], [411,498,2,'v','SR MR TR C'], [300,574,1,'v','C TL TR'], [176,712,1,'v','TL PC T'],
      [337,712,2,'h','TL TR D T'], [446,766,1,'v','TR PD D']],
    mavi: 'M', kirmizi: 'K', dirilt: 'PA PB PC PD',
    ozel: [['PA PB PC PD', 'Balkabağı: ıskartadaki bir askerini ıstakana geri alabilirsin.']],
    bilgi: 'Balkabakları: ıskartadan 1 asker geri al.'
  }));

  ekle(harita('karayip', 'Karayip Denizi', 5, {
    us: `K:300,90 T:99,105 Ka:460,185 P:103,280 O:297,280 Pr:520,372 L:96,480 U:298,481 Rr:522,598 Ls:96,663
      Lp:248,668 J:397,722 D:301,886 M1:94,890 M2:525,890`,
    yol: `K-T K-O T-P P-O O-Ka Ka-Pr Ka-J P-L O-U L-U L-Lp U-J Pr-Rr Rr-J Rr-M2 Ls-Lp Ls-M1 Lp-D J-D M1-D`,
    bolge: [[194,198,1,'v','T P O'], [195,381,2,'v','P O U L'], [352,381,2,'v','O Ka J U'], [463,450,2,'v','Ka Pr Rr J'],
      [322,665,3,'v','L U J D Lp'], [195,787,1,'v','Ls Lp D']],
    mavi: 'M1 M2', kirmizi: 'K',
    bilgi: 'Özel üs yok. Mavinin 2, kırmızının 1 karargâhı var.'
  }));

  ekle(harita('metalx', 'Metal-X İstasyonu', 7, {
    us: `A:66,72 K:531,72 B:337,158 C:67,290 D:544,289 E:299,348 X1:174,497 X2:302,497 X3:432,497 F:302,642 G:59,702
      H:536,701 I:265,835 J:535,922 M:68,918`,
    yol: `A-K A-E A-C K-B B-E B-D C-E D-E C-X1 D-X3 E-X1 E-X2 E-X3 X1-X2 X2-X3 F-X1 F-X2 F-X3 G-X1 H-X3 G-F H-F
      I-F J-F G-I H-J I-M J-M`,
    bolge: [[261,147,1,'v','A E B'], [176,241,1,'v','A C E'], [392,261,1,'v','B D E'], [149,353,1,'v','C E X1'],
      [440,353,1,'v','D E X3'], [245,415,1,'v','E X1 X2'], [358,415,1,'v','E X2 X3'], [245,576,1,'v','F X1 X2'],
      [358,576,1,'v','F X2 X3'], [154,637,1,'v','G F X1'], [447,637,1,'v','H F X3'], [214,731,1,'v','G I F'],
      [420,752,1,'v','H J F'], [334,848,1,'v','I J F']],
    mavi: 'M', kirmizi: 'K', sessiz: 'X1 X2 X3',
    ozel: [['X1 X2 X3', 'Etkisizleştirme ışını: buraya konan askerin yeteneği çalışmaz.']],
    bilgi: 'Işın altındaki 3 üste asker yetenekleri çalışmaz.'
  }));

  ekle(harita('savas', 'Savaş Meydanı', 8, {
    us: `A:128,103 K:300,95 B:469,103 UL:133,267 Tt:301,255 UR:470,267 L:66,493 C1:224,490 C2:380,490 R:520,493
      LL:133,714 Tb:301,730 LR:473,713 BL:128,882 M:300,900 BR:470,882`,
    yol: `A-K K-B A-UL B-UR UL-Tt Tt-UR UL-L UL-C1 Tt-C1 Tt-C2 UR-C2 UR-R L-LL C1-LL C1-Tb C2-Tb C2-LR R-LR
      LL-Tb Tb-LR LL-BL LR-BR BL-M M-BR`,
    bolge: [[300,180,3,'h','A UL Tt UR B'], [218,331,1,'v','UL Tt C1'], [379,331,1,'v','Tt UR C2'], [154,490,2,'v','UL L LL C1'],
      [300,490,2,'v','Tt C1 Tb C2'], [445,490,2,'v','UR R LR C2'], [218,649,1,'v','C1 LL Tb'], [380,649,1,'v','C2 Tb LR'],
      [300,805,3,'h','BL LL Tb LR BR']],
    mavi: 'M', kirmizi: 'K', dondur: 'Tt Tb L R',
    ozel: [['Tt Tb L R', 'Nişancı kulesi: rakibin bir askerini seç; sıradaki hamlesinde oynayamaz.']],
    bilgi: 'Nişancı kuleleri: rakibin 1 askerini dondur.'
  }));

  if (typeof module !== 'undefined' && module.exports) module.exports = H;
  else kok.YENI_HARITALAR = H;
})(typeof window !== 'undefined' ? window : globalThis);
