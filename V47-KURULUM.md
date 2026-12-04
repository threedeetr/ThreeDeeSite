# ThreeDee V47 – Mobil ürün, alışveriş ve ödeme durumu düzeltmeleri

V46 üzerine ZIP içeriğini, klasör yapısını koruyarak GitHub deposuna yükle. Yeni ortam değişkeni veya Supabase SQL gerekmiyor. Canlıya yüklemeden önce mevcut kodun yedeğini al.

- Mobil alt menü: Ana Sayfa, Ürünler, Tasarla, Hesabım. Koleksiyondaki arama kutusu korunur.
- Ürün sayfasında sunucu önizlemesi, JavaScript yüklenirken kısa yükleme durumuyla değiştirilir; hata olursa okunabilir sunucu içeriği geri görünür. Ürün sayfasında görünmeyen ana sayfa animasyonlarının çalıştırılması azaltıldı.
- Ürün kartlarında değerlendirme yok veya yıldız puanı ve değerlendirme sayısı gösterilir. Yorumlar detay sayfasında kalır.
- Mobil satın alma kontrolleri sabit alt satırda, Özel Sipariş ile çakışmayacak şekilde; masaüstü normal yerleşimde.
- Sepet → Adres → Onay → Havale. Onayda görselli özet, fiyatlar, adres ve sözleşmeler. IBAN ve transfer açıklaması sipariş sonrasındaki ödeme alanında. Sözleşmelerdeki banka bilgileri ve sipariş anındaki yasal kayıtlar korunur.
- Dekont inceleme durumunda tekrar ödeme uyarısı; onaylandıktan sonra ödeme bilgileri yerine ödeme alındı durumu. Açık sipariş sonucu ve Hesabım / Siparişlerim sayfası görünürken yaklaşık 5 saniyede durum kontrolü. Yeni salt okunur API'ler yalnızca kendi siparişlerine izin verir.

Test: Yerel sunucuda sipariş, dekont, admin ödeme onayı, müşteri durum API'leri, hesap yanıtı ve başka müşteriye erişim reddi doğrulandı. Chromium'da örnek HTML/CSS ile 320–1280 px genişliklerde sabit satır, çakışma ve sipariş onayı yatay taşma testi yapıldı. Gerçek telefon ve canlı site uçtan uca test edilmedi. Banka hareketi doğrulaması yine admin sorumluluğundadır. Kartla ödeme eklenmedi.
