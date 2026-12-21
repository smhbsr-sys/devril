# Devril

Çini desenli, 100 bölümlük bir blok ve renk eşleştirme bulmacası. Taşları 9x9 tepsiye bırak, aynı desenden dördünü birleştirip patlat, tepsiyi çevirerek zincir kur ve sınırlı hamlede bölüm hedeflerini tamamla.

## İndir ve oyna

Hazır dosyalar **[Releases](../../releases/latest)** sayfasında:

| Dosya | Ne için |
|---|---|
| `Devril.apk` | Android telefona kurulan uygulama |
| `Devril.html` | Bilgisayarda çift tıklayıp tarayıcıda oyna; internet gerekmez |
| `Devril-web.zip` | Kendi sitene koyacağın, telefona kurulabilen sürüm (PWA) |

- **Android:** `Devril.apk`'yı telefonda indirip aç. "Bilinmeyen kaynaklardan yükleme" izni istenirse ver.
- **iPhone:** iPhone dosyadan uygulama kurmaz. Depo herkese açıksa oyun `https://smhbsr-sys.github.io/devril/` adresinde yayında olur; Safari'de açıp **Paylaş → Ana Ekrana Ekle** ile uygulama gibi kur. İlk açılıştan sonra internetsiz de çalışır.

## Oyun

- **Bırak:** Taşı sütunun üstüne sürükleyip bırak. Hamle sayısı sınırlı.
- **Birleştir:** Yan yana 4 aynı desen patlar.
- **Çevir:** Tepsiyi sağa ya da sola yatır; taşlar yeni zemine düşer. Hamle saymaz; hak, taş patlattıkça dolar.
- **Yıldız:** Hedefleri az hamlede bitirirsen 3 yıldıza kadar alırsın. Bölüm bitince artan hamleler özel taşa dönüşüp patlar.

| Özel taş | Nasıl oluşur | Ne yapar |
|---|---|---|
| Kandil | 5 taşlık eşleşme | Çevresindeki 3x3 alanı temizler |
| Nazar | 6 taşlık eşleşme | Satırını ve sütununu temizler |
| Mühür | 7 ve fazlası | Yanında patlayan desenin tepsideki bütün taşlarını siler |

**Sonsuz oyun:** Haritanın altındaki düğmeden açılır. Hamle sınırı yoktur; taş patlattıkça seviye atlanır ve oyun zorlaşır (7. seviyede beşinci desen, 3. seviyeden sonra kaya yağmuru), tepsi dolunca biter. Rekor saklanır, yarım kalan oyuna devam edilebilir. Rekorlar eşit olsun diye güçlendiriciler bu modda kapalıdır.

Güçlendiriciler bölüm kazandıkça gelen altınla alınır: **çekiç** (30) bir taşı kırar, **karıştır** (40) desenleri yeniden dağıtır, **+5 hamle** (60) hamle bitince çıkar.

**Tepsi düzenleri:** 8. bölümden sonra bölümlerin çoğu, taşların bir kenarda yüksek bir *duvar* ya da iki yüksek *kule* halinde yığıldığı bir tepsiyle başlar. Hedefler bu yığınların üstündedir; onlara ulaşmanın yolu tepsiyi doğru yöne çevirmektir. Bu bölümlere 2 çevirme hakkıyla başlanır. 3. bölüm çevirmeyi öğretir.

| Bölüm | Engel | Ne yapar |
|---|---|---|
| 6 | Kaya | Eşleşmez, yanında patlama olunca kırılır |
| 11 | Fincan | Tepsinin en alt sırasına inince toplanır |
| 21 | Buzlu taş | Yerinden oynamaz; patlamayla buzu kırılır |
| 31 | Altın kare | Üstünde ya da yanında patlama olunca temizlenir |
| 41 | Sert kaya, kaya yağmuru | İki darbede kırılır; arada gökten kaya düşer |
| 51 | Fitilli taş | Sayaç sıfıra inmeden eşleşmeye katılmalı |
| 61 | Rüzgâr | Birkaç hamlede bir tepsiyi kendiliğinden çevirir |

Klavye: ok tuşları ile taşı, yukarı ok ile döndür, boşluk ile bırak, Q ve E ile tepsiyi çevir.

## Proje yapısı

```
src/
  index.html     sayfa iskeleti
  style.css      görünüm ve yerel yazı tipleri
  rules.js       oyun kuralları, 100 bölümün üretimi ve hamle sınırları (CAL); ekrandan bağımsız
  game.js        çizim, animasyon, harita, pencereler, ses ve girdi
  fonts/         Lalezar ve Nunito Sans (internet olmadan çalışsın diye)
  icons/         uygulama simgeleri
tools/
  build.mjs      src/'den dist/devril.html (tek dosya) ve dist/web/ (PWA) üretir
  calibrate.js   bölümleri botla oynatıp hamle sınırlarını hesaplar
tests/
  rules.test.js  kural testleri
  browser.mjs    derlenmiş oyunu Chrome'da oynatan test
android/         Capacitor ile Android uygulaması
.github/workflows/
  release.yml    sürüm etiketiyle APK ve dosyaları üretip Releases'e koyar
  pages.yml      oyunu GitHub Pages'e koyar (depo herkese açıksa)
```

Bütün görseller kodla çizilir; ayrı resim ya da ses dosyası yoktur. İlerleme ve altın tarayıcının yerel deposunda (`localStorage`) tutulur.

## Geliştirme

Node.js 24 gerekir.

```sh
npm install
npm run build            # dist/devril.html ve dist/web/
npm test                 # kural testleri
npm run test:browser     # Chrome ile oyun testi (CHROME=/chrome/yolu ile yol verilebilir)
```

`dist/devril.html` dosyasını tarayıcıda açarak değişikliklerini dene.

### Bölüm dengesi

Kurallarda ya da bölüm üretiminde bir şey değiştirirsen hamle sınırlarını yeniden hesapla:

```sh
node tools/calibrate.js                        # sonuçları göster
node tools/calibrate.js --write                # src/rules.js içindeki CAL dizisine yaz
node tools/calibrate.js --only 19,70 --variants 14 --write   # yalnızca bazı bölümler
node tools/calibrate.js --only 17 --variant 2 --write          # bir bölümde belirli tepsi düzenini kullan
```

Bot her bölümü 24 kez oynar. Hamle sınırı, tepsiyi çeviren botun 1. bölümde yaklaşık %93, 100. bölümde %50 kazanacağı şekilde, insan oyuncu için biraz pay bırakılarak seçilir. Araç ayrıca aynı sınırda tepsiyi yalnızca sıkışınca çeviren bir botu oynatır ve iki botun kazanma oranını yazar; böylece çevirmenin ne kadar gerektiği görülür. Bot güçlendirici kullanmaz.

### Android

Android Studio ya da Android SDK ve Java 21 gerekir.

```sh
npm run android:apk      # android/app/build/outputs/apk/debug/app-debug.apk
npx cap open android     # Android Studio'da aç
```

Releases'teki APK hata ayıklama (debug) anahtarıyla imzalıdır; telefona elle kurmak için yeterlidir. Google Play'e yüklemek için kendi imza anahtarınla `bundleRelease` üretmen gerekir.

## Yeni sürüm çıkarmak

1. `package.json` içindeki `version` değerini artır (ör. `1.1.0`). Android'de de görünmesi için `android/app/build.gradle` içindeki `versionCode` ve `versionName` değerlerini güncelle.
2. Değişiklikleri gönder ve etiket koy:
   ```sh
   git tag v1.1.0 && git push origin main v1.1.0
   ```
3. **Actions** sekmesindeki **Sürüm** işi birkaç dakikada APK'yı ve diğer dosyaları üretip Releases'e koyar. Bu iş Actions sekmesinden elle de başlatılabilir.
