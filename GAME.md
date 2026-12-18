# Yıldız Krampon · Bir sabahı oyna

İlk hedef, Yelburnu’nda uyanıp kendi seçtiğin yoldan akşam maçına yetişmek. [Oyunu aç](P0/dist/Yildiz-Krampon.html), **Kariyer** ile yeni bir hafta başlat. Var olan bir kaydı korumak için boş bir yuva kullan. Yerel sunucuyu `P0` klasöründe `npm start` ile başlatıp [localhost:5199](http://localhost:5199/) adresinden oynayabilirsin. Aynı kayda dönmek için aynı adres ve tarayıcıyı kullan.

## Yelburnu kasabası

[Kasabayı tek dosyada aç](P0/dist/Yelburnu.html) veya `P0` içinde `npm run sokak` çalıştırıp [localhost:5200](http://localhost:5200/) adresine git. Bu sürümde kasabayı dışarıdan gezebilirsin. Evlerin ve dükkânların kapıları açılmaz. Kasabalıların yürüyüşleri bu sahneye özel. Kariyer kayıtları, iç mekânlar ve maçlar [5199’daki ana oyunda](http://localhost:5199/) kalır.

**WASD** ile yürü, **Shift** ile koş. Fareyi veya parmağını sürükleyerek etrafına bak. **Q ve E** ile kamerayı çevir, **C** ile arkana bak. Çift tıklayarak kamerayı hizala. **M** veya küçük harita kasaba planını açar. Kırmızı ok konumunu ve baktığın yönü gösterir. Planın üstünde bulunduğun bölgenin adı yazar. Çift taraflı ahşap oklar okul, bostan, çarşı, saha, plaj, mağara ve fener yollarını gösterir. **Esc**, **M** veya plana dokunmak yürüyüşe döndürür. **R** evin önüne getirir. **H** arayüzü gizler veya geri açar.

- **Okul ve bostan** için evden denize doğru yürüyüp ilk soldan gir. Okulu geçince durak ve bostan karşına çıkar.
- **Yukarı Mahalle** için okuldan hemen önce Çınaraltı tabelasını izle. Çınarın yanından Üretici Pazarı’na geç. Tezgâhları geçince Bağ Yolu’ndan değirmene çıkabilir veya asmaların arasından bostana dönebilirsin. Durak yolundan da pazara ulaşabilirsin. Esnaf yaklaştığında sana döner. Tezgâhlarda alışveriş henüz yok.
- **Çarşı ve İki Taş Sahası** için çeşmeden sola dön. Bakkal ile bisikletçinin arasından geç. Terzi ve kramponcu sırasının sonunda sahaya çıkarsın. Sahanın deniz tarafındaki sokakta belediye tesisleri, spor salonu ve marangoz var.
- **Kordon ve plaj** için iskeleye yaklaşırken sola dön. Yol balıkçı kulübesi, hastane ve laboratuvarın önünden Gece Mağarası’na gider. Fener için iskeleye gelmeden sağa dönüp korkuluklu mendireği takip et.

Meydanda **Boşluk** tuşunu basılı tutup bırak. Top düşerken gösterge yeşile döndüğünde tekrar dokun. Telefonda soldaki çubuğu sonuna kadar iterek koş, sağdaki **Sektir** düğmesiyle topu kaldır. Rekor aynı tarayıcıda ve açtığın adreste saklanır.

### Kasabayı yeniden derleme ve sınama

`P0` içinde `npm run build:sokak` modeli, yazı tipini ve kodu tek HTML dosyasına gömer. Blender modelleri `sokak/mahalle.bin.gz` içindedir. Kaynak modelleri değiştirirsen önce `blender -b --factory-startup -t 3 --python-exit-code 1 --python tools/sokak.py` çalıştır. Parseller `sokak/plan.js`, yol eğrileri `sokak/roads.js`, Yukarı Mahalle’nin evleri ve tezgâhları `sokak/quarter.js` içinde tanımlı. Yol döşemesi, yaya rotaları, yürüyüş sınırları ve kasaba planı aynı eğrileri kullanıyor. Tek sokaklı eski sürümün yerel yedeği `tests/evidence/before-town-art/Yelburnu.html` konumundadır.

Deniz ve 30 kasabalı için ortak yüz modeli [Yelburnu.blend](P0/tools/Yelburnu.blend) dosyasındadır. Blender’da çene genişliğini, yanakları, burnu ve çene ucunu düzenleyebilirsin. Kaydettikten sonra `P0` içinde `blender -b --factory-startup -t 3 --python-exit-code 1 --python tools/yuz.py -- --edited` komutuyla `sokak/yuz.json` dosyasını güncelle ve `npm run build:sokak` çalıştır. `-- --edited` olmadan betik Blender dosyasını baştan oluşturur. Kişiye özel oranlar `sokak/portrait.js` içinde.

| Komut | Deneme |
| --- | --- |
| `node --test tests/sokak.test.mjs` | Evden tüm adreslere yarım metrelik adımlarla erişimi, kot farklarını ve ayak temasını denetler. |
| `npm run test:sokak` | Evden iskeleye gider, geri döner ve sektirme rekorunun sayfa yenilemesinden sonra korunduğunu denetler. |
| `node tests/sokak.mjs --west` | Klavyeyle okul yolundan çarşıya ve sahaya yürür, haritayı açıp kapatır. |
| `node tests/sokak.mjs --ridge` | Evden başlayıp okulun arka yolundan Çınaraltı’na, pazara ve değirmene klavyeyle yürür. |
| `node tests/sokak.mjs --hills` | Yokuşları ve yeni mahalleyi sabit kamera noktalarından kaydeder. [Eski ve yeni sokakları karşılaştır](P0/tests/evidence/yamac/karsilastir.html) sayfası bu yerel görüntüleri kullanır. |
| `node tests/sokak.mjs --coast` | Klavyeyle mendirekten fenere, ikinci turda kordondan plaja yürür. |
| `node tests/sokak.mjs --touch` | Chrome’da dokunmatik ekranı taklit ederek yürüyüşü, haritayı ve sektirmeyi sınar. |
| `node tests/sokak.mjs --regions` | Ayrı bir test derlemesinde kamerayı adreslere otomatik yerleştirir. Görsel inceleme karelerini `tests/evidence/sokak` altına kaydeder. |
| `node tests/sokak.mjs --encounter` | Çarşıda karşıdan gelen komşunun yanından yürür. 30 karede komşunun görünürlüğünü ve iki karakter arasındaki mesafeyi denetler. |
| `node tests/sokak.mjs --streets` | Yol levhalarını, sahili, mendirekten görünen evleri ve planı sabit açılardan `tests/evidence/tabelalar` altına kaydeder. |
| `node tests/sokak.mjs --shops` | On dükkânı sokaktan görüntüler. Yüzleri ve duruşları incelemek için kasabalıları yalnızca test sırasında yan yana dizer. Kareler `tests/evidence/esnaf/sonra` altına kaydedilir. |
| `node tests/sokak.mjs --style` | Sabit kamera açılarıyla karakteri ve sokakları kaydeder. Kareler `tests/evidence/karakter/sonra` altına gider. |
| `node tests/sokak.mjs --motion` | Yürüyüşten koşuya geçişi 180 kare olarak kaydeder. `--baseline` eklendiğinde `tests/evidence/karakter/once/Yelburnu.html` yedeğini kullanır. |
| `node tests/sokak.mjs --realtime` | İlk yokuşta dört saniyelik kare hızı örneği alır. `--baseline` eklenirse `tests/evidence/esnaf/once/Yelburnu.html` konumundaki yerel yedeği ölçer. |

Tarayıcı denemeleri varsayılan olarak yerel HTML dosyasını açar. Çalışan 5200 sunucusunu denemek için yürüyüş komutlarına `--local` ekle.

## Kariyerde ilk sahnenin iki denemesi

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
- Gaye ve Nadir’in evini seç. Rehberden hastaneye, sonra evlerine tekrar rota çiz. Kapıyı 09.00 ile 10.00 arasında çaldığında Gaye hastanededir. Nadir saatin kaç olduğuna göre evdedir veya iş yolundadır.

## Hande’nin lokantasında iki deneme

1. İlk sabah kahvaltıyı atla. **M** ile Lokanta’yı bul, kapıda **E** ile gir. Masayı geçerken 60 akçen cebinde kalmalı. Geri dönüp sandalyede **E**’ye bas. Çorba içerken yeniden bassan da 45 akçen kalmalı ve tokluk 89 olmalı. Tezgâhın sağındaki defteri açtığında saat durmalı. **Esc** ile defteri kapat, girişteki paspasta **E** ile sokağa dön.
2. İskelede kefal tut. Domatesin yoksa bostanda Feriha’ya uğra. Lokantada Hande’yle konuş, kesme tahtasında **E** ile sandviç hazırla. Meydanda Asya’yla paylaş. Pas çalışman kaldıysa tekrar yaklaşınca paslaşma seçeneği çıkmalı. Akşam uyu ve ertesi sabah defterde Asya’nın notunu bul.

`P0` içinde `node tests/browser.mjs --diner` ve `node tests/browser.mjs --lunch` bu rotaları otomatik girişlerle oynar. Oyun içi görüntüler `tests/evidence/lokanta*.jpg` dosyalarına kaydedilir.

## Selma’nın atölyesinde iki deneme

- **Prova ve iptal** — Saat 10.00’dan sonra terziye gir. Soldaki askıda **E** ile Sabah Vapuru’nu dene. Sürükle veya sağ oka basıp sırtındaki ad ve numaraya bak. **Esc** ile çık. Saat ve seçili forman değişmemeli. Sağdaki askıda Çamlıtepe’yi dene, **Maçta giy** ile onayla.
- **İlk Belediye** — Sabah erkenden Hande ve Selma’nın kapısını çal. Selma evdeyse kapıya çıkar. Yola çıktıysa atölye açıldığında kendisiyle konuş. Kramponcudan eski formayı alıp Selma’nın dikiş makinesine götür. Ortada çizimin yerini sarı şeritli forma alır. Formayı dene ve **E** ile seç. Sayfayı yenile, aynı kariyeri aç ve sahaya yürü. Takım fotoğrafında yeni formayı, maçta kendi numaranı görmelisin.

`P0` içinde `node tests/browser.mjs --tailor` bu yolu otomatik tuş girişleriyle oynar. Görüntüler `tests/evidence/terzi*.jpg` dosyalarındadır. Terzi eklenmeden önceki oynanabilir sürüm `tests/evidence/before-tailor/Yildiz-Krampon.html` konumundadır.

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
