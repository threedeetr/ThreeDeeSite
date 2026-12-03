# V25 — Üyeler ve Kampanyalar

V24 üzerine güncelleme (V22 iptal edilmiş, V23 bakım ekranı korunmuş). ZIP dosyalarını mevcut dosyalarla birleştir; diğer dosyaları silme. Render deploy. Yeni ortam değişkeni veya SQL yok. Kampanyalar mevcut katalog kaydına, üye durumları mevcut destek kaydına eklenir. Önce yedek al. Mevcut ürünlerin normal fiyatı değişmez.

## Üyeler
Admin > Üyeler: ara, duruma göre filtrele, ad/telefon düzenle, askıya al veya kaldır, oturumları kapat. Askıya alma mevcut müşteri oturumlarını iptal eder. Üye şifreleri ve hash değerleri API yanıtlarına dahil edilmez. Siparişler ve mesajlar korunur. E-posta güvenlik nedeniyle değiştirilemez; kalıcı silme bu yönetim ekranında yok.

## Kampanyalar
Admin > Kampanyalar: ürün indirimi (%), sepet yüzdesi, sepet sabit TL, adet koşullu yüzde, ücretsiz kargo eşiği ve kupon kodu. Tüm mağaza veya seçili ürünler (kargo tüm mağaza), tarih aralığı (Türkiye saati, bitiş dahil), yayınlama ve kaldırma. Ürün indirimi eski/yeni fiyatı, köşe şeridini ve SEO teklif fiyatını değiştirir; koşullu indirim fiyatı koşulsuz düşürmez. Ürün indirimleri için çakışmada en yüksek oran gösterilir. Shopier'de aynı fiyat ve koşulların gerçekten geçerli olduğundan emin ol; eski fiyat geçerli referans fiyat olmalıdır. Sepetteki nihai ödeme, birleştirme kuralları, stok ve kargo tutarları Shopier'in kontrolündedir. Bu güncelleme Shopier API'sine yazmaz, site içi bağımsız sepet oluşturmaz. Önce Shopier'de kampanyayı oluştur, burada aynı koşulları gir, onay kutusunu işaretle ve yayınla. Düzenleme/kapatma/silme işlemlerini iki tarafta eşleştir. Tarih kontrolü her katalog isteğinde yapılır; açık sekmenin yeni kampanyaları görmesi için yenileme gerekir.

Shopier yardım: https://help.shopier.com/help/tum-dukkanim-veya-secili-urunlerim-icin-indirimlerden ; https://help.shopier.com/help/bir-urunume-nasil-indirim-uygulayabilirim ; https://help.shopier.com/help/musterilerimin-odeyecegi-kargo-ucretlerini-nasil-tanimlayabilirim

Test: yerel geçici veriyle yetkilendirme, kampanya onay koşulu, 200→160 TL fiyat, SEO yanıtı, kargo duyurusu, indirim kapatma, üyelerin hassas alanlarının gizlenmesi, askıya alma/oturum iptali ve tekrar giriş, özel yönetim adresi. Yerel web-push paketi test taklididir; ZIP'e dahil değildir. Canlı Supabase, Shopier ödeme ve gerçek mobil tarayıcı test edilmedi.
