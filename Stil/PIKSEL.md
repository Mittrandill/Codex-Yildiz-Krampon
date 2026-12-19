# Yelburnu için piksel sanatı araştırması

**Çınaraltı güncellemesi.** Aşağıdaki atlas deneyi [ilk sürümdeki yürüyüşü](onizleme/sokak-ilk-adim.png) belgeliyor. Yeni [ana oyuncunun](onizleme/yonler.png) sokak ve meydan hareketleri `captain.js` ile çiziliyor. Her yönde yürüyüş ve koşu için 16 ayrı adım evresi var. Ayakların temas süresi hareket hızına göre değişiyor. Dizler iki eklem arasındaki uzaklıktan hesaplanıyor. Saç, forma ve yüz çizgileri piksel ızgarasında çiziliyor. Diğer oyuncular ve maçlar atlasları kullanmaya devam ediyor. Yeni görev ve kontroller [README'de](README.md).

19 Aralık 2026 · [Etkileşimli karşılaştırma](piksel.html) · [Oyun](index.html#mahalle-2) · [Oyun içinden kayıt](onizleme/Piksel.mp4) · [GitHub arama dökümü](arastirma/github.md)

**Kararım** — Yelburnu'nun yaz sahnesinde 640×360 piksel, ayrı katmanlar, iki karakter ölçeği, yönlü ışık ve tam kat büyütme birlikte iyi çalışıyor. Oyuncu hareket ederken bankın tahtalarını ve çiçekleri seçebilmek benim için önemliydi. Yüzlerin ve forma renklerinin seçilebilirliğini, çim ve toprak detayından daha öncelikli tuttum. Üç farklı maç görünümü aynı simülasyonu kullanmaya devam ediyor.

## Araştırmanın kapsamı

GitHub bağlantısı üzerinden yedi konu aradım. İlk altı sorgu 12'şer sonuç, son sorgu 5 sonuç döndürdü. 77 kayıttan yinelenenleri çıkarınca 75 farklı depo kaldı. Ek olarak doğrudan web aramasıyla motor, piksel örnekleme, sahne ışığı, atlas, renk, harita, Codex becerileri ve görsel test belgelerini taradım. [Keşif listesi](arastirma/github.md) aramalardan gelen adayları gösteriyor. Aşağıdaki tablolarda yerel deneme ile belge incelemesini ayırdım. Tek bir evrensel kalite sıralaması çıkarmak için yeterli karşılaştırmalı veri bulamadım.

Karar verirken şu soruları kullandım.

1. 38–49 piksel yüksekliğindeki oyuncuda forma, saç, takım ve koşu yönü okunuyor mu?
2. Kamera hareketinde ön plan keskin ve dünya üzerindeki ayrıntılar sabit mi?
3. Aynı kaynak tekrar derlenince aynı oyun kareleri elde edilebiliyor mu?
4. Araç, mevcut tarayıcı oyununda çevrimdışı çalışabiliyor mu? Çıktının hakları ve bakım yükü takip edilebiliyor mu?

## GPT-6.3 Astra ile nasıl çalışırdım?

[Resmî model sayfası](https://developers.openai.com/api/docs/models/gpt-6.3-astra) ve [Astra kullanım kılavuzu](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-6.3-astra) kod, görsel tasarım ve kayıt inceleme yeteneklerini açıklıyor. [Görsel giriş kılavuzu](https://developers.openai.com/api/docs/guides/images-vision) ve [Codex becerileri](https://developers.openai.com/codex/skills/) bu projede iki noktada işe yarıyor. Ajanın hem oyunun çıktısını görmesi hem de değişiklikleri aynı ölçülerde tekrar sınayabilmesi gerekiyor.

- **Girdi** olarak aynı karede eski ve yeni PNG'yi, atlas sınırlarını, oyuncunun ayak çizgisini ve 13 saniyelik videoyu ver. Küçük bir yüz veya top için yakın planı ayrıca göster. Videodan tek piksel rengi ölçerken sıkıştırma sonuçları etkileyebilir.
- **Görev** olarak bir görsel sorunu seç. Örneğin yürürken çit aralıkları titreşiyorsa çizim koordinatını, tarayıcı ölçeğini ve katman kaymasını ayrı ayrı incele. Bir atlası baştan üretmeden önce hatanın hangi aşamada geldiğini tespit et.
- **Çıktı** olarak değiştirilen kaynak, yeniden üretme adımı, aynı konumda iki kare ve hareketli kayıt iste. Aynı sorunu sonraki değişikliklerde tekrar arayan bir test ekle.
- Yerel proje becerisi [yelburnu-pixel](../.agents/skills/yelburnu-pixel/SKILL.md) bu çalışma biçimini kaydediyor. Gelecek bir Codex oturumunda örnek istek şöyle olabilir.

> $yelburnu-pixel ile lokanta önüne hareketli bir çay tepsisi ekle. Oyuncunun geçiş yolunu açık tut. Aynı kamerada gündelik yürüyüşü ve koşuyu karşılaştır. Yeni kareleri göster, bardak kenarları titriyorsa kaynağını bul.

Bu turda dışarıdan bir Astra API çağrısı yapılmadı. Model ayarı değiştirilmedi. Öneriler mevcut Codex ortamında çalışan araçlar, belgeler ve Yelburnu görüntülerine dayanıyor. Modeller arasında performans testi yapılmadı.

## Yerelde denenen ve kullanılan araçlar

| Araç | Deneme | Karar |
| --- | --- | --- |
| [Sprite Fusion Pixel Snapper](https://github.com/Hugo-Dz/spritefusion-pixel-snapper) | İki 1448×1086 atlas için 8 piksel ve 36 renk, ardından 9,5 piksel ve 52 renk parametreleri | Sokakta büyük, maçta küçük atlas. Her ikisinde de ayak çizgisi kare sınırından hesaplanıyor. |
| [Sprite Fusion Sprite Normals](https://github.com/Hugo-Dz/spritefusion-sprite-normals) | 18 bina, ağaç ve eşya için 1,1 normal gücü, 3,8 detay, 1,25 şekil gücü | Normalin yatay ve dikey bileşenini üç ışık kademesiyle kullanıyorum. Yüzey ışığı ilk çizimde hesaplanıyor. Her karede yeniden hesaplanmıyor. |
| [gifenc](https://github.com/mattdesl/gifenc) | PNN renk gruplaması ve palet uygulama | Çevrede 96 girişlik ortak başlangıç paleti. Işık ve hava efektleri son karede ek renkler üretiyor. |
| [simplex-noise.js](https://github.com/jwagner/simplex-noise.js) | Aynı tohumla toprak, gölge ve taş varyasyonu | Yüzey desenleri dünya koordinatında sabit. Hareket eden ışık parıltıları ayrı çiziliyor. |
| [pngjs](https://github.com/pngjs/pngjs) | Kaynak boyutu, alfa sınırları ve normal eşleşmesi | Çevrimdışı derlemede saydam aralıklardan 4×3 kare dizilimini çıkarıyor. Boşluk kapanırsa derleme hata veriyor. |
| [Playwright](https://github.com/microsoft/playwright) ve [pixelmatch](https://github.com/mapbox/pixelmatch) | Chrome'da aynı durumu kurup PNG kaydı, karşılaştırma, 2×2 renk blokları, kamera sınırları | Yeni sürümün önceki sürümden ne kadar farklı olduğunu ölçüyor. Estetik kalite kararı görsel kontrole ait. |

### İki atlas neden gerekli oldu?

| Kullanım | Pixel Snapper parametresi | A ve B sonuçları | Oyunda uygulama |
| --- | --- | --- | --- |
| Sokak | 8 px, 36 renk | 198×152 ve 197×156 | Büyük siluet, yüzde daha fazla alan, ana karakterler bire bir çiziliyor. |
| Maç | 9,5 px, 52 renk | 162×127 ve 166×129 | Daha küçük oyuncu, top için daha açık alan. Yan çizgi seyircileri 30 piksele küçültülüyor. |

Her iki ayarda da kaynak 24 pozdan oluşuyor. Tam genişliği dörde bölmek hatalı olabiliyor. Saydam bölümlerden satır ve sütunlar bulunduktan sonra her pozun dolu alanı ölçüldü. Bu işlem ayakkabının zemine göre konumunu dengeliyor. Yürüyüş ritmi hâlâ sınırlı sayıda çizilmiş poza bağlı. Bir sonraki karakter denemesinde en değerli yatırım dört yön için ayrı temas ve geçiş pozları olur.

## Diğer araçlardan hangisi ne zaman değerli?

| Aday | Kullanım kararı |
| --- | --- |
| [Pixelcore](https://github.com/xikhar/pixelcore) | Depoyu indirip katman, ışık ve hareket rehberini inceledim. Soğuk gölge, alçak sıcak güneş ve farklı derinlik hızlarını mevcut Canvas çizimine uyarladım. Kendi WebGL2 motorunu eklemedim. |
| [Pixel Art Studio](https://github.com/MingfengHong/pixel-art-studio) | Ajanın siluet, palet, animasyon ve düzenlenebilir kaynakla çalışması için yararlı. Yeni bir eşya ailesi çizerken değerlendirilebilir. |
| [Sprite Fusion Skills](https://github.com/Sprite-Fusion/spritefusion-skills) | Yönler, animasyon, palet ve efektler için birleşik iş akışı. Servis hesabı isteyen kısım yerine bu turda iki bağımsız yerel CLI kullanıldı. |
| [PixelLab MCP](https://www.pixellab.ai/mcp) | Dört veya sekiz yönlü karakter üretimi ve tileset için sonraki aday. Bu denemede kredi harcanmadı. Yeni üretimden önce renk, bakış açısı ve ayak çizgisi tek karakterde denenmeli. |
| [Pixel Art Fixer](https://github.com/Retro-Diffusion/pixel-art-fixer) | Yapay olarak büyütülmüş çizimlerde ızgara kurtarmak için alternatif. Snapper sonucu kullanılabilir olduğu için ikinci bir düzeltme uygulanmadı. |
| [Pixel Game Kit](https://github.com/kenyonxu/pixel-game-kit) | Izgara düzeltme araçlarını araştırırken incelendi. Aynı işlemi iki farklı araçla peş peşe yapmak ince çizgileri kaybettirebilir. |
| [Aseprite](https://github.com/aseprite/aseprite) ve [Aseprite AI Artist](https://github.com/with-pebbly/aseprite-ai-artist) | Elle animasyon, önceki kareyi görerek düzeltme ve etiketli atlas üretimi için iyi bir ikili. Aseprite'in kendine özgü lisans koşulları var. Kurulum yapılmadı. |
| [Pixelorama](https://github.com/Orama-Interactive/Pixelorama) | Animasyon ve karo üzerinde elle rötuş için açık kaynaklı editör adayı. Bu prototipin derlemesinde editör zorunluluğu yok. |
| [Tiled](https://github.com/mapeditor/tiled) ve [arazi setleri](https://docs.mapeditor.org/en/stable/manual/terrain/) | Çok sokaklı haritada taş, toprak ve çim geçişleri için ilk tercihim. Kenar ve köşe kombinasyonlarını yazarak aynı karoları tekrar kullanmak mümkün. |
| [LDtk](https://github.com/deepnight/ldtk) | Ev kapıları, konuşma noktaları ve görev tetikleyicilerini görsel düzenleyicide yönetmek istenirse araştırılacak diğer seçenek. Bir harita için iki editörü eş zamanlı kullanmayı önermiyorum. |
| [ply2d](https://github.com/danielwh2/ply2d) | Kat kat çizimle hacim ve dönme gereken küçük objelerde yararlı olabilir. Sabit cepheli sokağa ek karmaşıklık getirir. |
| [PixiJS](https://github.com/pixijs/pixijs) ve [Phaser](https://github.com/phaserjs/phaser) | Çok sayıda hareketli nesne veya daha kapsamlı 2B sahne yönetimi gerektiğinde tekrar değerlendirilir. Bu prototipte önce ölçüm yapılmasını öneriyorum. |
| [melonJS ışık örneği](https://github.com/melonjs/melonJS/wiki/Using-SpriteIlluminator-for-Per-pixel-Lighting) ve [libretro piksel ölçekleme](https://github.com/libretro/glsl-shaders/blob/master/pixel-art-scaling/shaders/pixel_aa/pixel_aa.glsl) | Alternatif aydınlatma ve kesirli büyütme referansları. Kodları projeye alınmadı. |

## Netlik ve hareket

Ön plandaki ana sorun 640×360 katmana eklenen 1,6 piksel bulanıklıktı. Bu filtre kaldırıldı. İkinci sorun oyuncu atlaslarının yüksek kaliteli yumuşatma ile küçültülmesiydi. Yeni oyuncu kareleri kendi ölçeklerinde çiziliyor. [MDN piksel çizimi rehberi](https://developer.mozilla.org/en-US/docs/Games/Techniques/Crisp_pixel_art_look), [Canvas örnekleme ayarı](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled) ve [Canvas performans önerileri](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) iki ayrı ölçekleme adımına dikkat çekiyor.

- **Pencereye sığdırma** varsayılan görünüm. Kesirli oranlarda bazı pikseller bir fiziksel piksel daha geniş olabilir.
- **Tam piksel** modunu B ile seç. Görüntü 640×360'ın sığan en büyük fiziksel katına oturur. Küçük ekranlarda boşluk kalabilir. 640 fiziksel pikselden dar ekranda sığdırma kullanılır.
- **Kamera** 24 dünya pikseli kadar serbest hareket ve zaman tabanlı yumuşatma kullanır. Son kayma tam piksele yuvarlanır. Ön plandaki kedi, bank ve çit aynı koordinatla taşınır.

## Test ve sınırlar

[Önceki sokak](onizleme/sokak-once.png) · [Yeni sokak](onizleme/sokak-sonra.png) · [Önceki saha](onizleme/saha-once.png) · [Yeni saha](onizleme/saha-sonra.png)

- Aynı kare iki kez 1280×720 PNG olarak alındı. Pixelmatch 0,1 eşikte sokakta 303.245, sahada 241.398 farklı piksel ölçtü. Bu bir değişim sayısıdır. Netlik puanı değildir.
- Her sahnede ekranın 536–633 satırları arasında 31.360 adet 2×2 blok tek renk çıktı. Bu test iki kat büyütme sırasında karışım oluşmadığını gösteriyor. Kaynak çizimin estetik kalitesini ölçmüyor.
- Chrome'da 1, 1,25 ve 2 cihaz piksel oranında tam kat boyutu denetlendi. 20, 60 ve 120 adım/sn ile sokak sınırına ulaşıldı. Bunlar simülasyon adımlarıdır. Donanımın gerçek kare hızı ölçülmedi.
- Görsel çalışma Stil klasöründeki yaz mahallesi ve Taş Saha'yı kapsar. Yağmurlu meydan, Arcade karakter duruşları, 3B karakterler ve P0 kariyer oyunu kapsam dışı kaldı.

## Yerel kurulum ve yeniden üretim

Sprite Fusion araçları Windows kullanıcı profilinde `%LOCALAPPDATA%\YildizKrampon\tools` altında. Genel PATH değişmedi. Farklı konum için `YELBURNU_TOOLS` ayarlanabilir. Rust kaynakları [Snapper 02f9315](https://github.com/Hugo-Dz/spritefusion-pixel-snapper/tree/02f9315d73d3219274d17767b36d9a231a6b1f4b) ve [Normals d14b067](https://github.com/Hugo-Dz/spritefusion-sprite-normals/tree/d14b06726cabab09c68a403ce2e684a52efbfe4c) sürümlerinden `cargo build --locked` ile derlendi. Derlenmiş oyun bu araçlar olmadan açılır.

```powershell
node Stil/prepare-pixels.mjs
node Stil/build.mjs
node Stil/pixel-check.mjs --clip
node Stil/check.mjs --video
```

İlk komut isteğe bağlıdır. Deneme çıktılarını `Stil/node_modules/.pixel-trial` altına yazar. İkinci çalıştırmada 22 dosyanın tamamı teslim edilenlerle aynı SHA-256 değerlerini verdi. Kaynak değiştiğinde ve deneme çıktısını kullanmak istediğinde `node Stil/prepare-pixels.mjs --apply` dört atlası ve 18 normal haritasını yeniler. Ardından derle. Paket kurulumu ve tarayıcı gereksinimleri [README](README.md) içinde.
