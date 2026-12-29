// Toy Battle — Otomatik kural testleri (Node.js ile çalıştır: node test/kurallar.test.js)
const assert = require('assert');
const eng = require('../engine.js');

const { HQ, P, R, reach, reachPath, legal, draw, score, kilitKaydir, put, targets, zapAt, canActState, kuyrukTemizle, yeniOyun, kapali } = eng;
const VARSAYILAN_R = structuredClone(R);

let gecti = 0;
function test(ad, fn) {
  fn();
  gecti++;
  console.log('✓ ' + ad);
}

test('Karargâh bağlantısı ve kesintisiz yol', () => {
  const g = yeniOyun(0);
  // Başlangıçta sadece HQ[0] komşuları (1 ve 2) ulaşılabilir
  const r0 = reach(g, 0);
  assert(r0.has(1) && r0.has(2) && !r0.has(3));
  // 1'e mavi asker koyunca 3 ve 4 de açılır
  g.st[1].push({ p: 0, v: 3 });
  const r1 = reach(g, 0);
  assert(r1.has(3) && r1.has(4));
  // 1'in üstünü kırmızı kapatırsa bağlantı kesilir
  g.st[1].push({ p: 1, v: 5 });
  const r2 = reach(g, 0);
  assert(!r2.has(3) && !r2.has(4));
});

test('reachPath doğru yol kenarlarını döndürür', () => {
  const g = yeniOyun(0);
  g.st[1].push({ p: 0, v: 2 });
  g.st[4].push({ p: 0, v: 6 });
  const path = reachPath(g, 0, 6);
  assert.deepStrictEqual(path[path.length - 1], [0, 1]);
  assert.strictEqual(path[0][1], 6);
});

test('Vakvak (0) joker ve Kanca (4) bağlantı istisnası (karargâh hariç)', () => {
  const g = yeniOyun(0);
  g.st[1].push({ p: 1, v: 7 }); // en güçlü rakip Dino
  assert(legal(g, 0, 0).includes(1), 'Vakvak Dino üzerine konabilmeli');
  assert(!legal(g, 0, 6).includes(1), 'Gökkuşağı Dino üzerine konamamalı');
  assert(legal(g, 0, 4).includes(9), 'Kanca bağlantısız üsse konabilmeli');
  assert(!legal(g, 0, 4).includes(HQ[1]), 'Kanca bağlantısız düşman karargâhına konamamalı');
});

test('Özel iskele sınırı (SINIR): yalnız Vakvak ve 4-7', () => {
  eng.setHarita({
    P, E: [[0,1],[1,2]], R: [], STAR: [], HQ: [0,2], GOAL: 5, SINIR: [1], SESSIZ: []
  });
  const g = { at:[[],[]], kuyruk:[], kilit:[], st:P.map(()=>[]), rack:[[],[]], res:[[],[]], med:[0,0], claim:[], win:null, turn:0 };
  assert(legal(g, 0, 0).includes(1));
  assert(!legal(g, 0, 1).includes(1));
  assert(!legal(g, 0, 2).includes(1));
  assert(!legal(g, 0, 3).includes(1));
  assert(legal(g, 0, 4).includes(1));
  assert(legal(g, 0, 7).includes(1));
  // Varsayılan haritaya geri dön
  eng.setHarita({
    P,
    E: '0-1 0-2 1-2 1-3 1-4 2-4 2-5 3-6 4-6 4-7 5-7 6-8 6-9 7-9 7-10 8-11 9-11 9-12 10-12 11-12 11-13 12-13'.split(' ').map(e=>e.split('-').map(Number)),
    R: VARSAYILAN_R, STAR: [3,5,8,10], HQ: [0,13], GOAL: 7, SINIR: [], SESSIZ: []
  });
});

test('Kapatılan askerin özel üssü kuyruktan düşer', () => {
  const g = yeniOyun(0);
  g.rack[0] = [2, 7];
  put(g, 0, 0, 1);
  g.kuyruk.push({ tur: 'star', n: 1, h: g.st[1].length });
  // Yüzbaşım ile aynı üssün üstünü kapat
  put(g, 0, 0, 1);
  g.kuyruk.push({ tur: 'kalp', n: 1, h: g.st[1].length });
  const temiz = kuyrukTemizle(g, 0);
  assert.strictEqual(temiz.length, 1);
  assert.strictEqual(temiz[0].tur, 'kalp');
});

test('Çoklu kilit ve XB-42 (kilitKaydir) indeks güncellemesi', () => {
  let kilit = [{ p: 1, i: 1 }, { p: 1, i: 3 }];
  // İndeks 0 silinirse her iki kilit 1 sola kayar
  kilit = kilitKaydir(kilit, 1, 0);
  assert.deepStrictEqual(kilit, [{ p: 1, i: 0 }, { p: 1, i: 2 }]);
  // İndeks 0 (kilitli asker) silinirse o kilit kalkar, diğeri 1 sola kayar
  kilit = kilitKaydir(kilit, 1, 0);
  assert.deepStrictEqual(kilit, [{ p: 1, i: 1 }]);
  const g = yeniOyun(0);
  g.kilit = kilit;
  assert(kapali(g, 1, 1));
  assert(!kapali(g, 1, 0));
});

test('Jumbo (3) atışı alttaki askeri açıp bölge kazandırır', () => {
  const g = yeniOyun(0);
  g.st[1].push({ p: 0, v: 2 }, { p: 1, v: 5 });
  g.st[2].push({ p: 0, v: 4 });
  g.st[4].push({ p: 0, v: 6 });
  zapAt(g, 0, 1);
  assert.strictEqual(g.med[0], 1);
  assert.strictEqual(g.claim[0], 0);
});

test('8 asker limiti ve canActState kontrolü', () => {
  const g = yeniOyun(0);
  g.rack[0] = [1, 2, 3, 4, 5, 6, 7];
  g.res[0] = [0, 0, 0];
  draw(g, 0, 2);
  assert.strictEqual(g.rack[0].length, 8);
  assert.strictEqual(g.res[0].length, 2);
  // Tüm elde tek asker kilitli ve deste boşsa hamle yok
  g.rack[0] = [7];
  g.res[0] = [];
  g.kilit = [{ p: 0, i: 0 }];
  assert.strictEqual(canActState(g, 0), false);
});

test('Uzman mod Kalp seçimi ve hamle skoru hatasız çalışır', () => {
  eng.setZorluk('uzman');
  const g = yeniOyun(1);
  g.at[1] = [1, 7, 2];
  const j = eng.enIyiKalpSecimi(g, 1);
  assert(j >= 0 && j < g.at[1].length);
  const sc = eng.hamleSkoru(g, 1, 0, eng.legal(g, 1, g.rack[1][0])[0]);
  assert(Number.isFinite(sc));
  eng.setZorluk('normal');
});

console.log(`\nTüm testler geçti (${gecti}/${gecti}).`);
