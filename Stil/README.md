# Yıldız Krampon / Yelburnu

[Kasabada yürümeye başla](kasaba.html) · [Haritayı aç](kasaba.html#harita) · [Kısa turu izle](onizleme/Kasaba.mp4) · [54 adresin görünümü](onizleme/harita.png)

## Yelburnu ve Limankent

**M** ile haritayı aç. Bir kişi, bölge veya mekân ara. Örneğin İpek için evini ve bisikletçiyi görürsün. Adı seçtiğinde sarı çizgi yürüyüş rotasını gösterir. **Yürüyerek git** yolu takip eder. **Hızlı git** inceleme için anında konum değiştirir. Ekrana tıklayarak da yürüyebilirsin. **WASD** veya yön tuşlarıyla hareket et, **Shift** ile koş. **Esc** yürüyüşü veya tren beklemeyi iptal eder.

İstasyonda **E** ile bir sonraki trene bin. Dört alt geçitten kuzeydeki patikaya, üç köprüden karşı kıyıya geçebilirsin. Meydanda **E** kayıp top görevini, iskelede sahil sokağını, sahada maçı açar. Üstteki **Kasaba** bağlantısıyla geri dön.

Bu sürüm dış mekân denemesi. Kariyerin 12 hanesi ve iş yeri saatleri `P0/src/town.ts` üzerinden geliyor. Ek apartmanlar ve iki istasyonlu hat bu haritaya özel. Rehberdeki 32 isim adres kaydıdır. Sokaktaki karakterler örnek görünümler kullanır. Bina içleri, vardiya simülasyonu, kariyer saati ve kayıt sistemi bu sayfaya bağlı değil.

Haritanın adresleri `atlas.js`, arazi ve katmanları `arazi.js`, `manzara.js` ve `simgeler.js`, yürüyüş ağı `yollar.js`, ulaşım ve arayüz `kasaba.js` içinde. Derleme `kasaba.html` için `dunya.js` dosyasını üretir. Harita internet bağlantısı olmadan açılır.

## Çınaraltı

[Çınaraltı Meydanı'na gir](index.html#cinaralti) · [Kayıp top görevini izle](onizleme/Cinaralti.mp4) · [Sekiz yönde hareket](onizleme/yonler.png)

HD-2D mahallesinde **T** tuşu veya sağ üstteki düğme ile meydan ve sahil arasında geçiş yap. Meydanda manavın önündeki topa yaklaş ve **E** ile al. Çeşmenin solundaki Deniz'e götür. Topa ve Deniz'e tıklarsan oyuncu çeşmenin çevresinden yürüyüp etkileşime girer. Konuşmayı kapatmak için **E** tuşuna bas veya dokun.

Yeni hareketler sahildeki ve meydandaki ana oyuncuya ait. Meydanda stil değiştirirsen sahil sokağına dönersin. Top görevinin durumu sayfayı yenileyene kadar korunur. [Önceki yürüyüş kaydı](onizleme/Piksel-ilk-adim.mp4) karşılaştırma için saklandı.

[Piksel sürümlerini aynı kadrajda karşılaştır](piksel.html) · [Yürüyüş ve golü izle](onizleme/Piksel.mp4) · [Araştırma ve araçlar](PIKSEL.md)

[Önizlemeyi aç](index.html) veya [aynı golü üç sahada izle](onizleme/Yildiz-Krampon.mp4). Klasörü bir arada tut. Derlenmiş sürüm Chrome'da çevrimdışı çalışır. 3B sahne WebGL 2 kullanır.

**Mahalle** ile Yelburnu'nda kısa bir yürüyüşe çık. [Arcade](index.html#mahalle-1), [HD-2D](index.html#mahalle-2) veya [3B](index.html#mahalle-3) ile aç. 1, 2 ve 3 tuşları yürürken konumu ve konuşmayı koruyarak görünümü değiştirir. M ile aynı görünümde maça dönersin. Asya, Hande ve Ulaş'ın yanına git ve E'ye bas. Bir yere tıklayarak da yürüyebilir, sağdaki Taş Saha yolundan maça geçebilirsin. Sokağı gezerken maç saati durur. Bu sahne diyalog ve atmosfer denemesidir. Alışveriş, envanter ve kariyer kaydı içermez.

**Üçünü izle** mahallede [üç yürüyüşü](onizleme/Yelburnu.mp4), maçta üç golü gösterir. Videolar sessizdir. **Golü izle** ayrı bir maçta önceden seçilen hareketleri simüle eder. Tekrarda iki savunmacının başlangıç yeri özel olarak ayarlandı. Maça dönünce oyuncular ve skor eski yerinde kalır. **Konsept** sanat hedefini gösterir.

| Tuş | Eylem |
| --- | --- |
| 1 / 2 / 3 | Çınaraltı, Taş Saha veya Balıkçı İskelesi |
| V veya sağ üstteki saha adı | 3B'de geniş ve yakın kamera, Arcade'de yan ve yakın kamera, HD-2D'de toprak saha ve yağmurlu iskele meydanı |
| M / E | Mahalleye gir veya dön / yakındaki kişiyle konuş |
| B | HD-2D yaz sahnesinde tam piksel ölçeği veya pencereye sığdırma |
| T | HD-2D mahallesinde Çınaraltı Meydanı veya sahil sokağı |
| WASD / yön tuşları | Hareket |
| Shift | Depar |
| J / K | Pas veya pas isteği / ara pas |
| L | Basılı tutup bırakarak şut veya baskı |
| I | Orta veya müdahale |
| Boşluk | Teknik hareket |
| G / C | Gol tekrarı / konsept |
| P / R / F | Duraklat / maçı sıfırla / tam ekran |

## Kapsam

PRD'nin 4, 13 ve 30. sayfalarındaki ilk gün, 3'e 3 maç ve sanat yönüne odaklanan görsel deneme. İki devre 90'ar saniye. Ortak simülasyon P0/src/match.ts dosyasından derlenir. Kariyer kayıtlarına erişmez. Üç ayrı mekân ve ışık seçildiği için karşılaştırmada hava ve kamera açısı da değişiyor.

- Arcade, Three.js 0.187.0 ile perspektifli 3B zemin, hareketli çim, kale ağları ve iki kamera kullanır. Karakterler ve kasaba çizimdir. Kalelerin geçerli gol sınırını hâlâ mahalle maçının fiziği belirler. WebGL 2 desteklenmezse eski 2B saha yüklenir. [Referans](https://x.com/cfenghub/status/2133798412416139428)
- HD-2D, yaz akşamında toprak saha ve etkileşimli mahalle sokağı ile açılır. Yağmurlu meydan da seçilebilir. Yaz sahası ve mahalle 640 × 360 pikselde ayrı katmanlarla çizilir. Yağmurlu meydanda sabit arka plan kullanılır. [Referans 1](https://x.com/Re7_AI/status/2133880088823497137) ve [referans 2](https://x.com/Re7_AI/status/2133761292511137960)
- 3B, Three.js ile oluşturulan eklemli oyuncular, iskele, düzlemsel yansıma ve dalga gölgelendiricisi kullanıyor. Uzak kıyı sabit bir görsel. Sokakta evlerin ön yüzleri resimli dokular, duvarlar, aydınlatmalar ve yol 3B. Forma, ten, saç ve kramponun renk ve kabartma haritaları kodla üretilir. [Referans](https://x.com/batuhanmerguz/status/2133595967068745892)
- [Araç listesinden](https://x.com/Y0urDumble/status/2132163749146476565) FFmpeg ile Chrome kareleri H.264 olarak kodlandı. [Görsel üretim kayıtları](gorseller.md) ve [Three.js lisansı](THREE-LICENSE.txt) bu klasörde.

## Yeniden üretim

Proje kökünden Node.js, Chrome ve video kaydı için FFmpeg ile çalıştır.

```sh
npm ci --prefix P0
npm ci --prefix Stil
node Stil/build.mjs
node Stil/kasaba-check.mjs --clip
node Stil/check.mjs
node Stil/check.mjs --video
node Stil/courtyard-check.mjs --clip
```

Tarayıcı testi şut, pas, duraklatma, gol tekrarı, konsept görselleri ve video oynatmayı denetler. Ayrıca stil değiştirirken maçın ve açık konuşmanın korunduğunu, sahaya dönüşün çalıştığını doğrular. Oyun görüntüleri onizleme klasörüne kaydedilir.
