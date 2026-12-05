# Shopier V56 — hazırlık (canlı ödeme kapalı)
Bu sürüm V55 IBAN/dekont akışına dokunmaz. Sunucu tarafı REST istemcisi, katalog eşleştirme önizlemesi ve yalnızca okuma yapan bağlantı tanısı vardır. Admin > Ödeme bölümünde bağlantı test edilebilir. Açılışta sadece güvenli durum kodu loglanır. Kartlı ödeme kapalıdır.
- Render ortam değişkeni: SHOPIER_PAT. Değeri GitHub'a, sohbetlere veya tarayıcı koduna koymayın.
- Resmi belgeler: https://developer.shopier.com/reference/introduction
- PAT: https://help.shopier.com/help/kisisel-erisim-anahtari-nedir
- Mevcut shopUrl bağlantıları ve mağazadaki ürünler eşleştirilmeden ürün oluşturulmayacak.
- Kalan stok: mevcut ThreeDee stok rezervasyonları ve dış siparişler ile birlikte değerlendirilmelidir; salt toplam stok kopyalanmamalı.
- Ürün okuma tanısı dışında katalog senkronizasyonu, webhook ve ödeme UI henüz bağlı değil.
- Canlı ödeme açılmadan Shopier ile sepet, özel listeleme, kargo, indirim ve iptal/iade akışının desteklendiği doğrulanmalı; resmi olmayan checkout uç noktaları kullanılmamalı.
- Webhook tek başına ödeme onayı olmayacak. Sipariş, tutar, para birimi ve ürün eşleştirmesi API ile doğrulanmalı; aynı Shopier siparişi tekrar işlenmemeli.
- Test: node --test tests/shopier-v56.test.mjs; ayrıca mevcut npm test.
