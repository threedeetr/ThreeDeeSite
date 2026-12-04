# ThreeDee V35 — Site içi sepet ve sipariş

V34 üzerine yalnızca bu ZIP içindeki dosyaları aynı yollarla GitHub deposuna yükle. Render deploy et. Mevcut Supabase kayıtları korunur; ek SQL veya paket gerekmez.

## İlk kurulum
1. Admin > Mağaza ayarları > Sipariş ve kargo: sabit kargo ücretini TL olarak gir (ücretsizse 0), site üzerinden sipariş alımını aç ve kaydet. Varsayılan kapalıdır.
2. Satıştaki ürünler için geçerli fiyat ve satış durumu belirle; Shopier bağlantısı artık zorunlu değildir.
3. Kampanya koşullarını gözden geçir. Ürün indiriminde en yüksek oran, ardından en avantajlı tek sepet/kupon/adet indirimi uygulanır. Kargo kampanyası sepet indirimi sonrası tutara göre uygulanır. Kuponlar geçerli koşullarda değerlendirilir.
4. Müşteri sepetine ürün ekler, giriş yapar, teslimat bilgilerini girer ve sipariş talebi oluşturur. Siparişler admin > Siparişler ve müşterinin Hesabım > Siparişlerim bölümünde görünür.
5. Ödeme doğrulandığında admin siparişi Ödeme alındı olarak işaretler; Hazırlanıyor, Kargoya verildi, Teslim edildi veya uygun durumda İptal edildi seçeneklerini kullanır. İptal otomatik iade değildir. Kargo takibi metin olarak kaydedilebilir. Eski Shopier kayıtları ayrı bölümde korunur.

## Sınırlar
Bu sürüm gerçek ödeme ağ geçidine bağlı değildir. Kart bilgisi istemez, para çekmez, ödeme bağlantısı oluşturmaz. Sipariş talebi oluşturulur; müşteriyle ödeme için iletişime geçilir. Kargo ve ödeme sağlayıcısı, sözleşme/ön bilgilendirme, iade, kişisel veri ve fatura süreçleri gerçek satışa açılmadan önce tamamlanmalıdır. Stok yalnızca mevcut satışta/tükendi durumuyla denetlenir; adet bazında stok rezervasyonu yoktur. Sepet bu tarayıcıda saklanır (cihazlar arası senkronize değildir). Aktif siparişleri olan müşteri hesabını silemez; kapanmış siparişler mevcut hesap silme davranışına göre silinir; ticari kayıt saklama yükümlülükleri için üretim öncesi bu davranışı değerlendirin.

Yerel API testleri: sunucu fiyat hesabı, %10 kampanya, kargo, üyelik, yanlış toplam reddi, çift gönderim önleme, müşteri izolasyonu, admin durum geçişleri, takip numarası, ücret doğrulandıktan sonra satış adedi. Canlı ödeme ve canlı Supabase test edilmedi. Gerçek tarayıcıda localhost erişimi engellendiğinden uçtan uca tarayıcı testi tamamlanamadı.
