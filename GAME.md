# Yıldız Krampon · Bir sabahı oyna

İlk hedef, Yelburnu’nda uyanıp kendi seçtiğin yoldan akşam maçına yetişmek. [Oyunu aç](P0/dist/Yildiz-Krampon.html), **Kariyer** ile yeni bir hafta başlat. Var olan bir kaydı korumak için boş bir yuva kullan. Yerel sunucu çalışıyorsa [5173 numaralı adresten](http://localhost:5173/) de oynayabilirsin. Aynı kayda dönmek için aynı adres ve tarayıcıyı kullan.

## İlk sahnenin iki denemesi

Klavye kullanıyorsan WASD veya yön tuşlarıyla yürü, Shift ile koş, E ile yakındaki nesneyi kullan. Telefonda soldaki çubuğu sürükle ve sağda beliren eyleme dokun. Oyun kolunda sol çubukla yürü, A ile etkileşime gir.

| Deneme | Oyuncunun hareketi | Beklenen sonuç |
| --- | --- | --- |
| Masayı geç | Kilimden aşağı bir adım at. Sağa doğru yürü, masayı geç. | Karakter durmaz. Tabaklar masada kalır. Yeni sabahın ilk dakikalarında tokluk 54’tür. |
| Masaya geri dön | Sarı işaret büyüyünce E’ye bas. Hareket bitince tekrar dene. | Kahvaltı 15 dakika sürer. Tokluk 84 olur. Tabaklar kalkar. Tekrar kazanç olmaz. |
| Kapıyı geç | Arka duvarda kapının önünden aynaya doğru yürü. | Kamera evde kalır. Ayna yakındayken yalnız aynaya ait eylem görünür. |
| Dışarı çık | Kapıya dönüp E’ye bas. | Meydanda evin önündesin. Sağa yürüyüp SAHA girişine ulaşabilirsin. |
| Kayda dön | Sabah kahvaltıdan sonra sayfayı yenile ve aynı kariyeri aç. | Aynı odada, son kayıt konumundasın. Kahvaltı yeniden verilmez. |

Gündüz serbest dolaşımda saat saniyede iki oyun dakikası ilerler. İlk iki denemeyi arka arkaya yap. Eylemin süre maliyetini ayrı ölçmek için `P0` içinde `node --test tests/life.test.mjs` çalıştır.

## Kasabada iki yürüyüş

Dışarıda **M** ile haritayı aç. Bir çatıya dokun veya listeden seç. **M** ya da **Esc** ile kapat. Ok hedefe giden yolun sıradaki dönüşünü gösterir. Harita açıkken zaman geçmez.

- Batıya giderken terziye 10.00’dan önce uğra. Kapıda açılış saatini görmelisin. Bostana dön ve Feriha’nın önünde **E** ile domates topla. Aynı gün tekrar denediğinde ikinci bir hasat verilmez.
- Gaye ve Nadir’in evini seç. Rehberden hastaneye, sonra evlerine tekrar rota çiz. Kapıyı 09.00 ile 10.00 arasında çaldığında Gaye hastanededir. Nadir saatin kaç olduğuna göre evdedir veya iş yolundadır. Komşuların ve dükkânların kapıları dışarıdan kullanılır.

## Maçta ilk kontrol

Pas gelirken çıkmak istediğin yöne koş. Asya’dan yüksek orta iste ve ilk denemede şut tuşuna basma. Yakınından inen top önce vücudunda yumuşar, sonra ayağına düşer. İkinci denemede top hâlâ havadayken zamanında **Boşluk** tuşuna bas. Kafa veya vole önce gelir. Top erişim yüksekliğinden yukarıdaysa altından geçebilirsin.

`P0` içinde `node --test tests/reception.test.mjs tests/town.test.mjs` otomatik kontrolleri çalıştırır. `node tests/browser.mjs --town` ve `node tests/browser.mjs --east` oynanabilir kasabayı otomatik tuş girişleriyle gezer. Önceki yerel kopya `P0/tests/evidence/before-town/Yildiz-Krampon.html` içindedir.

## Meydanda dene

Arka duvardaki kapıdan çıkınca **M** ile haritaya bak. İskele altta, saha sağ üstte. Kapatınca oyun aynı dakikada devam eder. Aşağıdaki denemeler kariyerin açık meydanında yapılır.

| Deneme | Beklenen sonuç |
| --- | --- |
| Boşluk tuşuna kısa dokun ve topu yere bırak. | İlk kaldırış sıfır puandır. |
| Boşluk tuşunu yarım saniye tut, bırak, top alçalırken yeşil işarette tekrar dokun. | Yüksek top kafa vuruşuna fırsat verir. Yalnız başarılı temas puan kazandırır. Telefonda aynı hareketi Sektir düğmesiyle yap. |
| Üç temas yap. Sayfayı yenile ve aynı yuvayı aç. Ardından bir kez sektirip düşür. | En yüksek seri üçte kalır. Diğer kariyer yuvalarının kendi rekorları vardır. |
| Q ile topu çıkar. Asya’ya dön, Q ile pas ver. Dönüş topunun yolundan çık. Ardından bir kez daha dene ve dönüşü karşıla. | Yalnız karşıladığın pas sayılır. |
| Portakal ağacının dibine yürü. Sonra biraz geriden topla ağaca vur. | Meyve yalnız topun yeterli hızla çarptığı denemede düşer. Yürüyüp al ve kıyıdaki bankta dinlen. |

Harita ve rekorun otomatik tarayıcı kayıtları `P0/tests/evidence/yelburnu-harita.jpg`, `meydan-sektir.jpg`, `meydan-rekor.jpg` ve `meydan-telefon.jpg` dosyalarında. Önceki piksel sürümünün yerel kopyası `P0/tests/evidence/before-textures/Yildiz-Krampon.html` içinde.

## Evden kıyıya görsel kontrol

`P0` içinde `npm run build` ve ardından `npm run test:browser -- --art` çalıştır. Bu görüntüler oynanabilir sahnelerden otomatik tuş girişleriyle alınır. Aynı rotayı iki kez denediğinde taşların birleşim yerleri, çiçekler ve ahşap desenleri yer değiştirmemeli.

| Konum | Kontrol |
| --- | --- |
| Kapı eşiği | Yeşil kapının ölçüsü, kolları ve renkleri iki tarafta eşleşir. Karakterin kıyafeti, saçı ve yüzü içeriden dışarıya geçerken korunur. |
| Pazar | Sabah tezgâha yaklaşınca pazarcı başını kaldırır. Tente yüzünü kapatmaz. |
| Portakal ağacı | Arkasına geçince yaprakların arasından oyuncu görünür. M ile haritaya bakınca ağaç tam görünür. |
| Kıyı | Bankın arkasından geçerken ayaklarını görebilirsin. Oturunca bank tam görünür. Kayıklar iskeleden bağımsız olarak dalgayla hareket eder. |

## Görünüş ve hareket

- Karakteri oluştururken aynı yüzü önden, yandan ve koşarken incele. Başın omuzlara oranını, saç çizgisini ve kolun gövdeyle birleştiği yeri kontrol et.
- Gündelik kıyafeti sabah ışığında ve gece lambasında dene. Karakterin kilim desenleri ve gölgelerin içinde seçilebilir kalması önemli.
- Düz yürüyüş ve koşu testinde iki ayakkabının yere bastığı evrede tabandaki birer noktanın konumu ölçülür. Sınır 3 mm. Bu ölçüm düz gidişi kapsar. Dönüşleri ayrıca gözle incele.
- Model değiştiğinde `npm test` ile maçtaki baş ve ayak temaslarını da kontrol et. Maçın hareketli orta ve pas kontrollerini `npm run test:browser` ile tekrarla.

## Tekrarlanabilir kayıtlar

`P0` altında Node.js 24 ile `npm run build`, `npm test` ve `npm run test:browser` çalışır. Son komut kurulu Chrome’u kullanır. Görüntüler oynanabilir oyunda otomatik klavye ve dokunma girdileriyle alınır. Aşağıdaki dosyalar yerel test çıktısıdır ve Git’e eklenmez.

- `tests/evidence/kahvalti-once.jpg`, `kahvalti-hareket.jpg`, `kahvalti-sonra.jpg` aynı kameradan masayı gösterir.
- `tests/evidence/kariyer-kimlik.jpg`, `kariyer-ev-telefon.jpg`, `kariyer-meydan.jpg`, `kariyer-rihtim.jpg`, `kariyer-aksam.jpg` karakteri ve günün farklı aşamalarını gösterir.
- Bu çalışma alanındaki `P0/tests/evidence/before-walk/Yildiz-Krampon.html` önceki oynanabilir sürümdür. Ayrı dosyada açıp önceki karakter ve kahvaltı akışıyla karşılaştırabilirsin.

Bu turda görseller ve hareketler mevcut yerel varlıklarla ve kodla geliştirildi. Harici üretim harcaması 0 ABD doları. Yöntem için [PJ Accetturo’nun GAME.md rehberindeki](https://gist.github.com/theatlas-hub/3b0c9acff4ae13ce65025151faa184ae) aynı sahneyi iki farklı hareketle deneme yaklaşımından yararlanıldı.
