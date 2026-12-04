# ThreeDee V26 — Müşteri Tasarım Sayfası

Bu paket şu özellikleri ekler:

1. `/tasarla` adresinde ayrı müşteri tasarım sayfası
2. Kartlık şablonu üzerinde çizim, boyama, silme, görsel yükleme
3. 0.4 nozzle uyum modu için otomatik sadeleştirme / 4 renk işleme
4. Tasarımı admin paneline gönderme
5. Admin paneline `Özel Tasarımlar` sekmesi
6. Adminin tasarımları görüntülemesi, durum vermesi, not eklemesi ve silmesi
7. Ana sayfaya tasarım sayfası bağlantısı

## Değişen dosyalar
- server.mjs
- public/index.html
- public/admin.html
- public/admin.js
- public/customizer.html
- public/customizer-v26.css
- public/customizer-v26.js
- public/customizer-admin-v26.css
- public/customizer-admin-v26.js

## Notlar
- Gönderilen tasarımlar `custom-designs-v26` kaydı olarak saklanır.
- Müşteri sayfasındaki işleme istemci tarafında yapılır; bu yüzden ekstra kütüphane gerekmez.
- Tasarım kaydı için ad, e-posta ve işlenmiş önizleme gönderilir.
