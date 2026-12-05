# Shopier V56 — hazırlık (canlı ödeme kapalı)
Bu dal V55 IBAN/dekont akışına dokunmaz. Yeni modül yalnız sunucu tarafı REST istemcisi ve katalog eşleştirme önizlemesidir; henüz server.mjs tarafından çağrılmaz.
- Render ortam değişkeni: SHOPIER_PAT. Değeri GitHub'a, sohbetlere veya tarayıcı koduna koymayın.
- Resmi belgeler: https://developer.shopier.com/reference/introduction
- PAT: https://help.shopier.com/help/kisisel-erisim-anahtari-nedir
- Mevcut shopUrl bağlantıları ve mağazadaki ürünler eşleştirilmeden ürün oluşturulmayacak.
- Kalan stok: mevcut ThreeDee stok rezervasyonları ve dış siparişler ile birlikte değerlendirilmelidir; salt toplam stok kopyalanmamalı.
- Katalog API çağrıları, otomatik senkronizasyon, webhook ve ödeme UI henüz bağlı değil.
- Canlı ödeme açılmadan Shopier ile sepet, özel listeleme, kargo, indirim ve iptal/iade akışının desteklendiği doğrulanmalı; resmi olmayan checkout uç noktaları kullanılmamalı.
- Webhook tek başına ödeme onayı olmayacak. Sipariş, tutar, para birimi ve ürün eşleştirmesi API ile doğrulanmalı; aynı Shopier siparişi tekrar işlenmemeli.
- Test: node --test tests/shopier-v56.test.mjs; ayrıca mevcut npm test.
