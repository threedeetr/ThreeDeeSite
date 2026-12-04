# ThreeDee V46 — E-Ticaret 2.0

V45 üzerine uygulanır. ZIP sadece değişen ve yeni dosyaları içerir. V44/V45 kurulu olmalı. GitHub köküne klasör yapısını koruyarak yükleyin; mevcut dosyaların yerine geçsin. Yeni Supabase SQL veya ortam değişkeni yok. Canlıya geçmeden önce mevcut Supabase verilerinin yedeğini alın. Kartla ödeme eklenmemiştir.

## Değişiklikler
- Ürün kartları sadeleştirildi, renkler detayda, fiyat ve sepet butonu altta. Sıfır ziyaretçi sayısı kartta gizlenir; genel canlı sayaç korunur.
- `/urun/:id` bağımsız ürün sayfası: adet, favori, paylaşım, yorumlar, opsiyonel ürün özellikleri ve 4 ek fotoğraf. Ana ürün görseli ve mevcut animasyonlar korunur.
- Sepet, adres, ödeme ve yasal onay adımları. Havale ve sipariş sonrası dekont akışı devam eder. Adresleri müşteri hesabından seçebilir veya kaydedebilirsiniz.
- Hesabım: adres ekleme/düzenleme/silme; mesajlara erişim; üyeye bağlı özel tasarım geçmişi; iptal/iade talebi; HTTPS kargo takip bağlantısı.
- Admin: ayrı Ödeme yöntemleri sekmesi, açılır sipariş kartları, sipariş sayıları, talep filtreleri, 48 saati geçmiş ödeme bekleyen siparişler filtresi. İptal/iade talebi sonucunu kaydedebilirsiniz. Bu işlem tek başına para iadesi veya sipariş durum değişikliği yapmaz.
- Stok takibi isteğe bağlı. Ürün düzenlemede **satılabilir stok adedi** alanına mevcut satılabilir adedi girin; boş bırakılan ürünler eskisi gibi siparişe göre üretilir. Açık sipariş oluştuğunda stok ayrılır; iptal edilince stok açılır. Ödenen/teslim edilen adetler kullanılmış stok sayılır. Geçmiş manuel siparişler otomatik stoktan düşülmez; mevcut fiziksel stoğu esas alarak giriş yapın. V46 tek sunucu örneğindeki sipariş yazma kuyruğunu kullanır; birden fazla paralel sunucu örneğine geçilirse veritabanı işlemleri/rezervasyonlar atomik bir SQL modeline taşınmalıdır.
- 48 saat yalnızca admin filtresidir; ödemesi gecikmiş siparişler kendiliğinden iptal edilmez. Banka transferi alınıp alınmadığını doğruladıktan sonra iptal edin. Ödemesiz ve dekontsuz siparişte müşteri transfer yapmadığını onaylayarak iptal edebilir. Ödeme bildirilmiş ya da alınmış siparişler için talep iletilir. Kargo entegrasyonu ve otomatik banka iadesi yok.
- Yeni alanlar mevcut JSON kayıtlarında tutulur. Eski siparişler, dekontlar, üyeler, kampanyalar, yasal onaylar ve ürünler korunur. Eski tasarımlarda üye ID'si yoksa müşteri geçmişinde gösterilmez.
- KVKK metninizde kayıtlı adres, iptal/iade talebi ve saklama süreçlerini kontrol edip gerekirse güncelleyin.

## Test durumu
Yerel örnek veriyle adres ekleme/düzenleme ve kullanıcılar arası izolasyon, eşzamanlı son stok siparişleri (bir başarılı, bir 409), ödemesiz iptal ve stok açılması, ürün ve hesap sayfası HTTP yanıtları, admin ve özel tasarım geçmişi yetkilendirmesi test edildi. JavaScript syntax ve HTML id/asset kontrolleri başarılı. 320–1280 px beş genişlikte adres adımı statik HTML/CSS tarayıcı yerleşiminde yatay taşma yok. Canlı tarayıcı navigasyonu ortam tarafından engellendi; tüm etkileşimlerin uçtan uca tarayıcı testi tamamlanmadı. Canlı hizmet ve müşteri verilerine dokunulmadı. Gerçek ödeme/iade/teslimat işlemleri test edilmedi.
