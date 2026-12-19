---
name: yelburnu-pixel
description: Yıldız Krampon'un Stil klasöründeki HD-2D yaz sokağı ve Taş Saha için piksel sanatını, karakter karelerini, katmanları ve ışığı geliştirirken veya görsel olarak sınarken kullan.
---

# Yelburnu piksel sanatı

Çınaraltı Meydanı için `Stil/courtyard.js`, ana karakterin kodla çizilen sekiz yönlü yürüyüş ve deparı için `Stil/captain.js` dosyalarını kullan. `node Stil/courtyard-check.mjs --clip` hareketi, yönleri, çeşme çarpışmasını, tıklamayı ve kayıp top görevini sınar. `Stil/onizleme/meydan.png` ve `Stil/onizleme/yonler.png` görsel denetim kareleridir.

Proje kökünde çalış. Önce `Stil/onizleme/sokak-sonra.png` ve `Stil/onizleme/saha-sonra.png` karelerini incele. `Stil/PIKSEL.md` seçilen araçları ve yeniden üretimi açıklar. Yeni bir karşılaştırma istenirse var olan sonuçları ayrı adlara kopyala. `*-once.png` ilk bulanık sürümün karşılaştırma kaydıdır.

## Sahne kuralları

- `Stil/pixels.js` içindeki 640×360 dünya ızgarasını ve en yakın komşu örneklemesini koru. Son çizim konumlarını yuvarla. Fizik ve kamera hedefini kesirli tut. Etkileşimlerin ekran izdüşümü de aynı kamera ofsetini kullanır.
- Ön planın ayrımı daha koyu tonlar ve paralaksla sağlanıyor. Bank, çiçek, ağaç ve oyuncu kenarlarını net tut. Işık halesini kaynağa yerleştir. Yeni küçük ayrıntılar için `neighborhood.js`, ışık ve zemin için `coast-light.js` kullan.
- `pixel-pack.mjs` çizimleri ve normal haritalarını boyutlarına göre eşler. Karakter atlasları 4 sütun, 3 satırdır. Kareler arasında saydam boşluk bırak. Her kareyi kendi ayak çizgisine oturt. Atlas indisini ve resim yükleme sırasını birlikte kontrol et.
- Kaynak çizim değiştiğinde `node Stil/prepare-pixels.mjs` ile deneme üret. Varsayılan çıktı `Stil/node_modules/.pixel-trial` altındadır. `--apply` türetilmiş atlasları ve normal haritalarını yeniden yazar.

## Görsel doğrulama

`node Stil/build.mjs` ardından `node Stil/pixel-check.mjs` çalıştır. Üretilen iki oyun karesini gerçek boyutta incele. Özellikle forma ayrımını, ayak çizgisini, bank detaylarını, topun zeminle kontrastını ve kamera sınırlarını kontrol et. Blok testi yalnız ölçeklemeyi ölçer. Hareketi görmek için `node Stil/pixel-check.mjs --clip` ile video al. Ortak giriş veya ekran kodunu değiştirirsen `node Stil/check.mjs` ile diğer görünümleri de sına.
