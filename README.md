# Yıldız Krampon

Yelburnu’nda iki taş arasında oynanan 3’e 3 mahalle futbolu. **Kariyer** ile kendi futbolcunu oluşturup ilk yaz haftasına başla. **Hızlı maç** veya Enter ile doğrudan Asya ve Rüzgâr’ın takımına katıl.

## HD-2D kasaba

[Yelburnu ve Limankent’i gez](Stil/kasaba.html) · [Haritaya bak](Stil/onizleme/harita.png) · [Kısa turu izle](Stil/onizleme/Kasaba.mp4) · [Devam günlüğü](DEVAM_GUNLUGU.md)

`Stil/kasaba.html` dosyasını tarayıcıda aç. **M** ile haritadan bir adres seç, **E** ile istasyonda trene bin. Bu dış dünya denemesi aşağıdaki kariyer oyunundan ayrı çalışır.

## Oyna

[Oyun dosyasını](P0/dist/Yildiz-Krampon.html) bilgisayarında WebGL 2 destekleyen bir tarayıcıyla aç. Dosya çevrimdışı çalışır. Kariyer kaydın bu tarayıcıda ve oyunu açtığın adreste tutulur. Hızlı maç sekmeyi kapattığında sona erer.

**Kariyerde** WASD veya yön tuşlarıyla yürü. Eşyaya yaklaş ve E’ye bas. Meydanda M ile haritayı aç. Boşluk tuşunu basılı tutup bırakarak topu kaldır. Top düşerken doğru anda tekrar bırak. Q ile topu ayağına alıp pas verebilirsin. Telefonda sol çubukla yürü ve **Sektir** düğmesini kullan. [Ev, sokak ve sektirme denemeleri](GAME.md)

**Maçta** yön tuşlarıyla hareket et. Shift ile depar at, Q ile pas ver, Space ile şut çek ve D ile orta aç. Şut gösterip rakibin yanından çıkmak için Space basılıyken E’ye dokun. Esc menüsündeki **Hareketleri izle** bölümünde hareketleri ağır çekimde inceleyebilirsin.

[Tüm kontroller ve maç kuralları](P0/README.md)

## Geliştirme

Kaynak kodu ve testler `P0` dizininde. Node.js 24 ve npm kurulu bir ortamda depo kökünden çalıştır.

```sh
cd P0
npm ci
npm run build
npm test
npm run test:browser
```

Son komut yerel Chrome kurulumunu kullanır. Derleme tek dosyalık oyunu `P0/dist/Yildiz-Krampon.html` konumunda yeniler. Test görselleri `P0/tests/evidence` dizininde üretilir.
