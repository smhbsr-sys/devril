# Devril

Çini desenli, 100 bölümlük bir blok ve renk eşleştirme bulmacası. Taşları 9x9 tepsiye bırak, aynı desenden dördünü birleştirip patlat, tepsiyi çevirerek zincir kur ve sınırlı hamlede bölüm hedeflerini tamamla.

## Oynamak

`index.html` dosyasını bir tarayıcıda (Chrome, Edge, Safari, Firefox) aç. Kurulum gerekmez; oyun tek dosyadır.

GitHub Pages açıksa oyun şu adreste oynanır: `https://smhbsr-sys.github.io/devril/`

## Kurallar

- **Bırak:** Taşı sütunun üstüne sürükleyip bırak.
- **Birleştir:** Yan yana 4 aynı desen patlar. 6 ve fazlası nazar boncuğu doğurur.
- **Çevir:** Tepsiyi sağa ya da sola yatır; taşlar yeni zemine düşer. Hak, taş patlattıkça dolar.
- **Yıldız:** Hedefleri az hamlede bitirirsen 3 yıldıza kadar alırsın.

Klavye: ok tuşları ile taşı, yukarı ok ile döndür, boşluk ile bırak, Q ve E ile tepsiyi çevir.

## Engeller

| Bölüm | Engel | Ne yapar |
|---|---|---|
| 6 | Kaya | Eşleşmez, yanında patlama olunca kırılır |
| 11 | Fincan | Tepsinin en alt sırasına inince toplanır |
| 21 | Buzlu taş | Yerinden oynamaz; patlamayla buzu kırılır |
| 31 | Altın kare | Üstünde ya da yanında patlama olunca temizlenir |
| 41 | Sert kaya, kaya yağmuru | İki darbede kırılır; arada gökten kaya düşer |
| 51 | Fitilli taş | Sayaç sıfıra inmeden eşleşmeye katılmalı |
| 61 | Rüzgâr | Birkaç hamlede bir tepsiyi kendiliğinden çevirir |

## Kod

Oyun kuralları `index.html` içinde `/*RULES*/` ile `/*END*/` arasındadır ve ekrandan bağımsızdır. Her bölümün hamle sınırı ve yıldız eşikleri, bölümler bir botla oynatılarak hesaplanmış ve `CAL` dizisine yazılmıştır.

İlerleme ve altın tarayıcının yerel deposunda (`localStorage`) tutulur.

## Özel taşlar ve güçlendiriciler

- **Kandil (5 taş):** çevresindeki 3x3 alanı temizler.
- **Nazar (6 taş):** satırını ve sütununu temizler.
- **Mühür (7+ taş):** yanında patlayan desenin bütün taşlarını siler.
- **Çekiç (30 altın), Karıştır (40 altın), +5 hamle (60 altın).** Altın bölüm kazandıkça gelir.
- Bölüm bitince artan hamleler özel taşa dönüşüp patlar.
