# Toy Battle

Aile içi kullanım için dijital masa oyunu uyarlaması. `index.html` dosyasına çift tıklayınca tarayıcıda bilgisayara karşı oynanır.

## Özellikler
- **Haritalar:** Turnuva (7 madalya, kalp üsleri) ve Sahil (5 madalya, destek üssü, karakol ve iskele kısıtları).
- **Orijinal asker isimleri ve kurallar:** Vakvak (joker), Bay Kurukafa (1), Yüzbaşım (2), Jumbo (3), Kanca (4), XB-42 (5), Gökkuşağı (6), Dino (7).
- **Kural doğruluğu:** Yerleştirme sırasıyla özel üs çözümü, aynı turda kapatılan askerin özel üs iptali, çoklu kilit (Karakol) ve XB-42 atışında kilit indeks güncellemesi, 8 asker limiti ve oyun sonu eşitlik kuralı.
- **Zorluk seviyeleri:** Kolay, Normal, Zor ve Uzman (karşı tehdit analizi, akıllı Kalp seçimi, Jumbo atış simülasyonu ve Yüzbaşım 1 hamle ileri bakış). Seçili zorluk oyun ve sonuç ekranında gösterilir.
- **Animasyon ve etkileşim:**
  - `XB-42` ve Karakol seçiminde tekil karo parlaması, yerinde dönme ve ıskartaya/kilide geçiş animasyonu.
  - Sürükle-bırak ile asker yerleştirme, `Escape` / boş alanla seçimi iptal, mobilde uzun basarak yığın inceleme.
  - Oyun hızı ayarı (`Normal / Hızlı`).
  - Ayarlar ekranından ayrı ayrı açılıp kapatılabilen efekt ve ipuçları: yol ipuçları, son hamle halkası (2 kez parlayıp kaybolur), kritik bölge parlaması ve yerleştirme efekti.

## Dosya yapısı
- `engine.js` — Saf oyun kuralları, durum yardımcıları ve yapay zekâ değerlendirmesi (tarayıcı ve Node.js uyumlu).
- `index.html` — Oyun akışı ve script yükleme sırası.
- `harita.js`, `gorsel.js`, `karo.js`, `deste.js`, `ozel.js`, `arayuz.js`, `menu.js`, `ses.js`, `botanim.js`, `yigin.js`, `madalya.js`, `takim.js`, `cila.js` — Görseller, arayüz, sesler, animasyonlar ve ayarlar.
- `server.js`, `online.js` — Oda koduyla online 2 kişilik mod (WebSocket tabanlı yetkili sunucu ve istemci).
- `test/kurallar.test.js` — Otomatik kural testleri.

## Online 2 kişilik modu çalıştırma
```bash
npm install
npm start
```
Tarayıcıdan `http://localhost:3000` adresini açıp ana menüden **Online (2 Kişilik)** seçerek oda kurabilir (kendi kodunu yazabilirsin, 1-12 harf/rakam; boş bırakırsan 4 karakterli kod üretilir) veya mevcut bir odaya katılabilirsin. (Çevrimdışı bilgisayara karşı mod `index.html` ile doğrudan çalışmaya devam eder.)

## Render üzerinde yayına alma
Projede `render.yaml` ve `.gitignore` hazırdır.
1. Bu klasörü bir GitHub deposuna yükle (`node_modules` `.gitignore` ile otomatik hariç tutulur).
2. Render'da **New + → Blueprint** (veya **Web Service**) seçip GitHub deponu bağla.
3. Blueprint otomatik olarak şu ayarları kullanır:
   - **Build Command:** `npm ci`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
4. Yayın tamamlanınca verilen `https://...onrender.com` adresinden iki farklı cihazda **Online (2 Kişilik)** mod ile oynayabilirsin. (WebSocket bağlantısı `https` üzerinde otomatik `wss://` kullanır.)

> Not: Render'ın ücretsiz planı bir süre işlem olmazsa uyku moduna geçer; ilk açılışta 30–60 sn uyanması normaldir.

## Testleri çalıştırma
```bash
node test/kurallar.test.js
```

## Sırada
- Yeni haritalar (harita görselleri eklendikçe)
