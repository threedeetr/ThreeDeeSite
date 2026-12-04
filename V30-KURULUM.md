# ThreeDee V30 — Kartlık Studio entegrasyonu

V28/V29 üzerine kurulur. ZIP yalnızca değişen/yeni dosyaları içerir. ThreeDeeSite GitHub deposuna aynı dizinlerle yükleyin ve Render deploy işlemini tamamlayın. V26–V28 dosyalarının kurulu olduğu varsayılır. Önceki V29 paketi ayrıca gerekli değildir.

## Müşteri
- Kalem ve silgi 1,0 mm’den başlar (60 × 90 mm tasarım alanı; 600 × 900 piksel).
- Baskı önizleme ve PNG indirme çizimi olduğu gibi gösterir. Görseli otomatik küçülten/pikselleştiren işlem kaldırılmıştır.

## Yönetici
Özel Tasarımlar sekmesinde Görseli aç (aynı sayfada önizleme), Düzenle (çizim stüdyosu), Kartlık Studio / 3MF (üretim sayfası) bulunur. Üretim sayfası yönetim adresinizin `/studio` alt yoludur ve yönetici oturumu ister. Önceki müşteri çizimi korunur, yönetici düzenlemesi ayrı alanlara yazılır. Üretim stüdyosunda kaydetme, yerleşim ayarlarını 600 × 900 görsel olarak işler; tekrar açıldığında konum/ölçek değerleri sıfırlanır, görünüm kaydedilmiş şekilde kalır.

## 3MF
Mevcut `https://kartlik-studio.onrender.com/api/export` Python servisi kullanılır. Kaynak: `https://github.com/threedeetr/ThreeDee-Kartlik-Studio`. Üretim sayfası önceki editördeki boyut, konum, döndürme, kenar boşluğu, ayna, dört filament, detay düzeyi, 2D/temsili 3D ve iki parça kontrollerini içerir. Yalnızca renk haritası, dört renk ve tasarım dosya adı gönderilir. Müşteri iletişim bilgileri gönderilmez. Gerçek şablon, gövde/arka parça, renk katmanları ve orijinal baskı profili mevcut Python motoruna aittir. Şablonun lisansına uyulmalıdır. Geometriye ilişkin sınırlar önceki Studio ile aynıdır; gerçek baskıya uygunluk dilimleyicide kontrol edilmelidir.

Normal önizleme pürüzsüz kaynak görüntüyü kullanır. Dört renkli üretim haritası ayrı bir seçenek ve 3MF oluşturulurken uygulanır; fiziksel geometri sonlu örnekleme aralığına sahiptir. Ücretsiz Render hizmeti uykuya geçebilir; hata olursa Studio hizmetinin çalıştığını kontrol edin ve tekrar deneyin.

## Ayarlar ve testler
- Supabase SQL, yeni ortam değişkeni ya da Kartlık Studio projesinde değişiklik gerekmiyor. Mevcut Studio servisinin çalışması gerekli.
- Yerel HTTP testleri: kayıt oluşturma, yetkisiz erişim engeli, özel yönetim adresi, yönetici düzenleme kaydı, orijinalin korunması, 3MF proxy üzerinden temsili ZIP yanıtı başarılı.
- JS sözdizimi kontrolleri başarılı. Chromium test ortamı yerel navigasyonu engelledi. Canlı Studio erişimi/Dilimleyicide gerçek 3MF açılışı test edilmedi.
