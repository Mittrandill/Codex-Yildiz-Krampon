# Yıldız Krampon

Yelburnu’nda iki taş arasında oynanan 3’e 3 mahalle futbolu. Bu sürümde tek bir futbolcuyu yönetir, Asya ve Rüzgâr ile iki devre boyunca oynarsın.

## Oyna

[Oyun dosyasını indir](https://github.com/Mittrandill/Codex-Yildiz-Krampon/raw/refs/heads/main/P0/dist/Yildiz-Krampon.html) ve bilgisayarında WebGL 2 destekleyen bir tarayıcıyla aç. Dosya çevrimdışı çalışır. Sekmeyi kapattığında maç sona erer.

Yön tuşlarıyla hareket et. Shift ile depar at, Q ile pas ver, Space ile şut çek ve D ile orta aç. Şut gösterip rakibin yanından çıkmak için Space basılıyken E’ye dokun. Esc menüsündeki **Hareketleri izle** bölümünde hareketleri ağır çekimde inceleyebilirsin.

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
