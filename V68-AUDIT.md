# V68 – TD-01–TD-06 denetim düzeltmeleri
- TD-01: flex/grid min-width ve max-width; kategori şeridi kendi içinde kayar. Sabit özel sipariş butonunun konumu değiştirilmedi.
- TD-02: rapor grid'inde minmax(0,1fr); grafik/tablo kendi alanında kayar; mobil CSV tam genişlik.
- TD-03: SSR ürün iskeleti ve istemci galeri slotları eşlendi. CLS 0.10 hedefi gerçek Lighthouse üç tekrar ile doğrulanmalıdır; kesin kayan öğe izi raporda yoktu.
- TD-04: 240/480/720px responsive türevler, sınırlı önbellek ve işlem paralelliği; Sharp optional bağımlılığı kurulamazsa orijinal görsel kullanılır. Orijinal galeri korunur. Gerçek transfer ve keskinlik karşılaştırması gerekiyor.
- TD-05: hesap posta gönderimleri aynı token için hash tabanlı idempotency anahtarıyla geçici hatalarda tekrar denenir. Kişisel bilgi/token içermeyen sağlayıcı kabul/başarısızlık logları. Kabul gerçek teslimat değildir.
- TD-06: üretimden bağımsız çalışan, AES-256-GCM şifreli arşiv aracı. Tüm threedee_store satırları (dahili dönen yedekler hariç), file-v7 kayıtları ve threedee-products medya nesneleri. 128 MB sınırı, tutarsız kaynakta hata; yoğun yazma sırasında tutarlı anlık yedek alınamayabilir. Otomatik planlama, bağımsız depolama hesabı ve üretim geri yükleme yapılmadı. GitHub'daki statik görseller sürümle saklanır. Supabase şeması/RLS, ortam anahtarları ve diğer bucket'lar bu aracın kapsamında değildir.
## Bağımsız yedekleme
Güvenilen ayrı bilgisayarda, repo dışında şifreli diske çalıştır. SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY ortam değişkenlerini güvenli biçimde ayarla. FULL_BACKUP_KEY ayrı rastgele 32 byte hex anahtar; anahtarı arşivden ayrı sakla. Anahtarı sohbet/repo/komut geçmişine yazma.
`node scripts/full-backup-v68.mjs export /secure/td68.backup`
`node scripts/full-backup-v68.mjs verify /secure/td68.backup`
Yalnızca yeni, erişimi kısıtlı çevrimdışı bir dizine çözmek için ALLOW_OFFLINE_UNPACK=YES ile `node scripts/full-backup-v68.mjs unpack /secure/td68.backup /secure/isolated-restore`. Çözülen veriler hassastır; canlı sunucuya yükleme yapmaz. Üretim oturumlarını veya gönderim anahtarlarını test ortamında kullanma. Anahtar, arşiv ve bağımsız hedef kurulumunu kullanıcı yapmalıdır.
## Kabul testi
320/390/412/768 px documentElement.scrollWidth <= innerWidth, alt menü ve Özel Sipariş dokunulabilir; 390px admin CSV normal click/download. Mobil/masaüstü ürün CLS üç tekrar medyan <=0.10, katalog image bytes önce/sonra karşılaştır. Üretim TOTP, TLS, gerçek e-posta/push, RLS ve bağımsız geri yükleme ayrı doğrulanmalı.
