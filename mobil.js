// Mobil düzen iyileştirmeleri (yalnızca tek sütunlu / dikey mobil ekranlarda aktif)
// - Oyuncunun kendi ıstakası (#rack) haritanın hemen altında, üst sırada yer alır.
// - Ayrı ıskarta kutusu gizlenir; destelerin yanına deste görünümlü ıskarta yığınları eklenir.
// - Kalp üssünde ıskartada tek karo varsa doğrudan seçilir; çok karo varsa pencere açılır.
(function () {
  document.head.insertAdjacentHTML('beforeend', `<style>
    .isk-kutu{display:none}
    #isk-modal{max-width:min(520px,94vw);border:2px solid #ffd45c99;border-radius:20px;padding:16px;background:#172a44;color:#eef6ff;text-align:center;box-shadow:0 20px 60px #000c}
    #isk-modal::backdrop{background:#0009}
    #isk-modal h3{margin:0 0 12px;color:#ffd45c;font-size:19px}
    #isk-modal .isk-liste{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 14px}
    #isk-modal .isk-liste button{width:64px;padding:0;background:none;border:0;box-shadow:none;opacity:1;cursor:default}
    #isk-modal .isk-liste button[data-i]{cursor:pointer;filter:drop-shadow(0 0 6px #ffd45c);transition:transform .12s}
    #isk-modal .isk-liste button[data-i]:active{transform:scale(.95)}
    #isk-modal .isk-liste svg{display:block;width:100%}
    #isk-modal .isk-bos{opacity:.75;margin:10px 0 16px}

    @media (max-width: 799px), (max-aspect-ratio: 1/1) {
      main{display:flex;flex-direction:column;gap:0;max-width:520px;padding:2px 8px 6px}
      main>.ust{order:1;margin:0 0 4px}
      main>#score{order:2}
      main>#map{order:3;width:100%;max-height:62vh;margin:0 auto 2px;object-fit:contain}
      main>#msg{order:4;margin:4px 0 2px;font-size:15px}
      main>#info{order:5;margin:0;min-height:18px;font-size:14px}
      main>#rack{order:6;margin:4px 0 6px}
      main>#skip{order:7;align-self:center;margin:2px 0 4px}
      main>#deste{order:8;display:flex;justify-content:center;align-items:flex-start;gap:clamp(8px,3.2vw,20px);margin:6px 0 8px;flex-wrap:nowrap}
      main>#deste>div{flex:0 1 auto;font-size:11px;gap:3px;text-align:center}
      main>#deste button{width:clamp(54px,15vw,70px);height:clamp(74px,20.5vw,96px)}
      main>#deste button svg{width:clamp(50px,13.8vw,64px)}
      main>#deste b{min-width:24px;line-height:24px;font-size:12px;right:-4px;top:-6px}
      main>#rakip{order:9;margin:4px auto 8px}
      main>#iskarta{display:none!important}
      .isk-kutu{display:flex;flex-direction:column;align-items:center}
      .isk-kutu button{opacity:1!important;cursor:pointer}
      .isk-kutu button:disabled{opacity:.45!important;cursor:default}
      .isk-kutu .isk-yuva{position:absolute;left:0;top:14px;width:clamp(50px,13.8vw,64px);aspect-ratio:3/4;box-sizing:border-box;border:2px dashed #ffffff55;border-radius:10px;background:#0004}
      .isk-kutu.sec button{animation:iskSecParla 1.1s ease-in-out infinite}
      .isk-kutu.sec .isk-yuva{border-color:#ffd45c}
      @keyframes iskSecParla{0%,100%{filter:drop-shadow(0 0 4px #ffd45c)}50%{filter:drop-shadow(0 0 12px #ffd45c) brightness(1.18)}}
    }
  </style>`);

  const desteDiv = $('deste');
  if (!desteDiv) return;

  // Destelerin yanına iki ıskarta düğmesi ekle (oyuncunun ve rakibin)
  const desteGruplar = desteDiv.querySelectorAll(':scope > div');
  if (desteGruplar[0]) {
    desteGruplar[0].insertAdjacentHTML(
      'afterend',
      '<div class="isk-kutu isk-ben"><button type="button" data-isk-p="0" aria-label="Senin ıskartan"></button>Iskartan</div>'
    );
  }
  if (desteGruplar[1]) {
    desteGruplar[1].insertAdjacentHTML(
      'afterend',
      '<div class="isk-kutu isk-rakip"><button type="button" data-isk-p="1" aria-label="Rakibin ıskartası"></button>Rakip ısk.</div>'
    );
  }

  document.body.insertAdjacentHTML(
    'beforeend',
    '<dialog id="isk-modal" aria-label="Iskarta"><h3></h3><div class="isk-icerik"></div><form method="dialog"><button>Kapat</button></form></dialog>'
  );
  const modal = $('isk-modal');
  modal.onclick = (e) => { if (e.target === modal) modal.close(); };

  function kalpSec(idx) {
    // Gizli PC ıskartasında aynı askerler tek karo olduğu için askere göre bulunur
    const hedefBtn = $('iskarta')?.querySelector(`.taslar.ben button[data-v="${s.at[0][idx]}"][data-i]`);
    if (hedefBtn) hedefBtn.click();
  }

  function iskartaYiginiHtml(p) {
    const liste = s.at[p];
    // Haritadan ya da ıstakadan hâlâ uçan karo, varana kadar yığında sayılmaz
    const ucan = atilanUcan && s.yeni && s.yeni.p === p ? s.yeni.i : -1;
    const gorunen = liste.filter((_, i) => i !== ucan);
    const n = gorunen.length;
    if (!n) return '<span class="isk-yuva"></span><b>0</b>';
    // En fazla 3 katmanlı deste görünümü (en üstte son atılan karo)
    const goster = gorunen.slice(-3);
    const svgler = goster
      .map((v, i) => tile(v, p).replace('<svg', `<svg style="top:${14 - i * 4}px"`))
      .join('');
    return `${svgler}<b>${n}</b>`;
  }

  function iskartaModalAc(p, sec) {
    const liste = s.at[p];
    const baslik = modal.querySelector('h3');
    const icerik = modal.querySelector('.isk-icerik');
    baslik.textContent = p ? 'Rakibin ıskartası' : sec ? 'Iskartadan bir asker seç' : 'Senin ıskartan';
    if (!liste.length) {
      icerik.innerHTML = '<p class="isk-bos">Iskartada asker yok.</p>';
    } else {
      const sirali = liste.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
      icerik.innerHTML = '<div class="isk-liste">' + sirali.map(([v, i]) =>
        `<button type="button" ${sec && !p ? `data-i="${i}"` : 'disabled'} title="${T[v][1]}" aria-label="${T[v][1]} ${v || 'J'}">${tile(v, p)}</button>`
      ).join('') + '</div>';
    }
    if (!modal.open) modal.showModal();
  }

  modal.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-i]');
    if (!b) return;
    const idx = +b.dataset.i;
    modal.close();
    kalpSec(idx);
  });

  desteDiv.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-isk-p]');
    if (!btn) return;
    const p = +btn.dataset.iskP;
    const sec = p === 0 && s.turn === 0 && s.win == null && mode === 'kalp';
    if (!s.at[p].length) return;
    // Tek karo varsa ve Kalp seçimi yapılıyorsa pencere açmadan doğrudan al
    if (sec && s.at[0].length === 1) {
      kalpSec(0);
      return;
    }
    iskartaModalAc(p, sec);
  });

  const eskiCiz = render;
  render = function () {
    eskiCiz();
    if (!s) return;
    const benSec = s.turn === 0 && s.win == null && mode === 'kalp' && s.at[0].length > 0;
    for (const p of [0, 1]) {
      const btn = desteDiv.querySelector(`button[data-isk-p="${p}"]`);
      if (!btn) continue;
      btn.innerHTML = iskartaYiginiHtml(p);
      btn.disabled = s.at[p].length === 0;
      btn.parentElement.classList.toggle('sec', p === 0 && benSec);
    }
    // Eğer Kalp modu bittiyse açık seçim penceresini kapat
    if (modal.open && !benSec && modal.querySelector('h3').textContent === 'Iskartadan bir asker seç') {
      modal.close();
    }
  };
  render();
})();
