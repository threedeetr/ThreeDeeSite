# ThreeDee V36 – Hesabım sayfası ve yönetim iyileştirmeleri

V35 üzerine ZIP içindeki dosyaları aynı yollarla GitHub'a yükleyin ve Render deploy edin. Yeni paket, ortam değişkeni veya SQL gerekmez.

- Hesabım ve favoriler normal `/hesabim` sayfasına açılır. Siparişler, profil, favoriler ve güvenlik ayrı sekmelerdir. Ödeme, tasarım ve destek gibi işlemlerin akışını bozmamak için işlem içi giriş pencereleri korunur.
- Bütün textarea kutularının köşeden büyütülmesi engellendi; uzun yazılar kutu içinde kaydırılabilir.
- Yeni siparişlerde ürün görselinin dosya yolu saklanır. Eski siparişlerde mevcut katalog görseli kullanılır; ürün görseli artık mevcut değilse yer tutucu gösterilir. Katalogdan kaldırılan yeni sipariş görsellerine sadece ilgili müşteri ve yönetici erişebilir (dosya depoda kaldığı sürece).
- Eski ödeme yönlendirme markasının görünür arayüz yazıları kaldırıldı. Eski kayıtlar ve saklanan bağlantılar silinmedi.
- Yönetici, tamamlanmış veya iptal edilmiş siparişleri Siparişi kaldır düğmesiyle arşivleyebilir; Arşivlenenleri göster seçeneğinden geri getirebilir. Arşivleme, siparişin ödeme durumunu değiştirmez, iade yapmaz, müşteri geçmişini ve satış kayıtlarını korur. Açık sipariş önce uygun biçimde tamamlanmalı veya iptal edilmelidir.
- Üyeyi sil düğmesi onay ister. Açık sipariş varsa işlem durdurulur. Silinen üye tekrar giriş yapamaz; oturumları, profil, favori ve sohbetleri kaldırılır. Yorum ve dosya temizliği de denenir; kısmi başarısızlık bildirilir. Ticari kayıtlar ve özel tasarım talepleri korunur. Üyenin kendi hesabını silme akışı önceki sürümdeki gibidir.

Yerel test: HTTP hesabım sayfası, ürün görseli, müşteri izolasyonu, yetkisiz silme reddi, açık sipariş koruması, arşiv ve geri getirme, üye silme, oturum iptali ve geçmiş kayıtların korunması doğrulandı. JS sözdizimi kontrol edildi. Canlı Supabase ve tarayıcı uçtan uca testi yapılmadı; tarayıcı ortamı yerel bağlantıyı engelledi. Gerçek ödeme sağlayıcısı önceki sürümde olduğu gibi bağlı değil.
