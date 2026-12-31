// Efsane - Uzman karşılaşması: node test/efsane-mac.js [maç sayısı]
// Varsayılan tahta, özel üslerden yalnızca yıldız (+1 asker) uygulanır.
const M = require('../engine.js');

const adet = +process.argv[2] || 20;
let efsane = 0, bitmeyen = 0;

function tur(g, p, efs, tekrar = false) {
  M.setZorluk(efs ? 'efsane' : 'uzman');
  const h = M.uzmanHamle(g, p, tekrar, false, efs);
  if (!h || h.cek) { if (!tekrar) M.draw(g, p, 2); return; }
  const v = M.put(g, p, h.i, h.n);
  if (g.win != null) return;
  if (v === 1) M.draw(g, p, 2);
  if (v === 6) M.draw(g, p, 1);
  if (v === 5 && g.rack[1 - p].length) g.at[1 - p].push(g.rack[1 - p].splice(Math.random() * g.rack[1 - p].length | 0, 1)[0]);
  if (v === 3 && M.targets(g, p, h.n).length) M.zapAt(g, p, M.enIyiJumboHedefi(g, p, h.n).n);
  if (M.STAR.includes(h.n)) M.draw(g, p, 1);
  if (v === 2 && g.win == null) tur(g, p, efs, true);
}

for (let m = 0; m < adet; m++) {
  const e = m % 2; // Efsane'nin koltuğu sırayla değişir
  const g = M.yeniOyun(m >> 1 & 1);
  let sayac = 0;
  while (g.win == null && sayac++ < 200) {
    const p = g.turn;
    if (!M.canActState(g, p)) { g.win = g.med[p] > g.med[1 - p] ? p : 1 - p; break; }
    tur(g, p, p === e);
    g.turn = 1 - p;
  }
  if (g.win == null) bitmeyen++;
  else if (g.win === e) efsane++;
  console.log(`Maç ${m + 1}/${adet}: Efsane ${efsane} - Uzman ${m + 1 - efsane - bitmeyen}`);
}
