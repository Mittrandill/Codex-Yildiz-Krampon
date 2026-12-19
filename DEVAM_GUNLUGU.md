# Yıldız Krampon · Devam günlüğü

## 19 Aralık 2026 · Yelburnu ve Limankent

**Kaldığımız yer** — Öncelik HD-2D dış dünya. [Kasabayı aç](Stil/kasaba.html), **M** ile haritayı göster. [Kuşbakışı görünüm](Stil/onizleme/harita.png) ve [15 saniyelik oyun turu](Stil/onizleme/Kasaba.mp4) aynı sürümden. Mevcut [P0 kariyer oyunu](P0/dist/Yildiz-Krampon.html) ayrı çalışıyor.

### Bu turda

- Arcade, HD-2D ve 3B karşılaştırmasından sonra mahalle RPG’si için HD-2D ile devam ediyoruz. Oyuncu sekiz yönde yürüyor ve koşuyor. Ön plandaki nesneler 640 × 360 piksel ızgarasında çiziliyor.
- 54 hedefi tek yürüyüş ağına bağladık. Evler, iş yerleri, okul, sağlık binaları, Çınaraltı Meydanı, Taş Saha, çarşı, iskele, plaj, fener, orman, göl, değirmen ve mağara aynı haritada.
- 32 karakteri isimle aramak mümkün. 12 hanenin sakinleri ve iş yeri saatleri [kariyer verilerinden](P0/src/town.ts) geliyor. Ek apartmanlardaki hane dağılımı ve kuzeydeki tren hattı deneme amaçlı tasarlandı.
- Yelburnu ve Limankent arasında tren çalışıyor. İstasyonda **E** ile biniliyor. Dört alt geçit orman patikasına, üç köprü karşı kıyıya çıkıyor. Haritadan rota seçilebiliyor. **Hızlı git** inceleme için eklendi.
- Meydanda **E** kayıp top görevine, iskelede sahil sokağına, sahada maça geçiyor. **Kasaba** bağlantısı aynı konuma döndürüyor.

### Bir sonraki oturum

Önce [haritayı](Stil/kasaba.html#harita) inceleyip mahallelerin yerleşimini ve ölçülerini değerlendir. Tekrarlanan bina cephelerini evlere ve mesleklere göre çeşitlendir. Özellikle evden meydana, meydandan sahaya ve iskeleye yürüyüşü gözden geçir. PRD’de bu yollar için sırasıyla 5, 5 ve 10 oyun dakikası hedefleniyor.

HD-2D’de henüz bina içleri, karakterlerin günlük rotaları, çalışma saatlerine bağlı etkileşimler ve kariyer kaydı yok. Rehberdeki isimler adres verisi, sokak karakterleri örnek görünümler kullanıyor. Limankent’e erişim kariyer ilerlemesine bağlı değil. İskeledeki şut oyunu ve Arcade oyuncularının duruş düzeltmesi sonraya bırakıldı.

### Teknik başlangıç

Adresler [atlas.js](Stil/atlas.js), yürüyüş ve çarpışmalar [yollar.js](Stil/yollar.js), arazi ve çizimler [arazi.js](Stil/arazi.js), [manzara.js](Stil/manzara.js) ve [simgeler.js](Stil/simgeler.js) içinde. [kasaba.js](Stil/kasaba.js) kamera, tren, rehber ve kontrolleri yönetiyor. [Stil rehberi](Stil/README.md) ve [piksel araştırması](Stil/PIKSEL.md) üretim adımlarını anlatıyor.

Depo kökünde ilk kurulum için `npm ci --prefix P0` ve `npm ci --prefix Stil` çalıştır. Derleme ve Chrome kontrolleri bu sürümde geçti.

```sh
node Stil/build.mjs
node Stil/kasaba-check.mjs
node Stil/pixel-check.mjs
node Stil/courtyard-check.mjs
node Stil/check.mjs
```

Harita testi evden 54 hedefe varışı, isimle aramayı, trenle gidiş dönüşü, meydandan dönüşü ve telefon boyutunda aramayı doğruladı. FFmpeg kuruluysa `node Stil/kasaba-check.mjs --clip` yeni turu `Kasaba.mp4` olarak kaydeder. `Yelburnu.mp4` üç stilin yürüyüş karşılaştırmasıdır.
