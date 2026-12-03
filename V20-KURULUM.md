# ThreeDee V20 — Hata, hız ve güvenlik güncellemesi

V19 üzerine uygulanır. ZIP içindeki dosyaları aynı yollarla GitHub'a yükle; Render'da son commit'i deploy et. Önce GitHub'da son çalışan commit'i not al, Supabase katalog ve destek kayıtlarını güvenli bir yerde yedekle. Yedekleri herkese açık depoya koyma. Mevcut veritabanı tablosu ve kayıt kimlikleri değişmez. SQL gerekmez.

## 1. Açılış ve görsel düzenleyici
- `app.js` hem HTML hem üyelik modülünde aynı URL ile yüklenir. Modül bir kez çalışır.
- CSP yalnızca `img-src` için `blob:` izni ekler; script kısıtlamaları korunur.

## 2. Görselleri ayrı depolama
Yeni yüklenen ürün görselleri `threedee-products` adlı özel Supabase Storage bucket'ına, içerik hash'iyle kaydedilir. Sunucu bucket'ı gerektiğinde oluşturur; tarayıcıya secret key gönderilmez. Katalogda yalnızca aynı alan adındaki `/media/...` yolu bulunur. Görseller değişmez isimle önbelleğe alınır. Bu değişiklik sohbet eklerini veya yorum fotoğraflarını taşımaz.

Önce yeni bir test ürününe görsel yükle. Admin > Mağaza Ayarları > Görsel depolama > Eski fotoğrafları taşı düğmesine bas. Her fotoğraf ayrı işlemde taşınır; yükleme başarısızsa eski görsel referansı değiştirilmez. Yeniden denemek mümkündür. Dosya biçimi geçersizse ilgili ürünü düzenleyip yeniden yükle. Storage yetkisi yoksa Supabase Storage ekranında `threedee-products` adlı özel bucket oluştur (1.2 MB limit, JPG/PNG/WebP). Yeni SQL gerekmiyor. Render'da Supabase anahtarı bulunmuyorsa dosyalar yerel disk üzerinde kalır, ücretsiz Render diskinde kalıcı değildir. Depolama kotasını kontrol et.

Eski kaynak koda dönmek gerekiyorsa dikkat: V19 `/media/` yollarını sunamaz. Sadece kodu geri almak yeterli olmaz; güncelleme öncesi katalog yedeğini geri yüklemek veya V20 medya sunucusunu korumak gerekir. Medya migration işlemi öncesi katalog yedeği önemlidir. Yeni oluşturulan Storage dosyaları otomatik silinmez (yanlışlıkla silmeyi önlemek için); gereksiz dosyalar ileride güvenli bir temizlik işiyle ayıklanabilir.

## 3. Ürün bağlantıları
Ürün açıldığında `/urun/<ürün-id>` adresi oluşur. Paylaş butonu cihaz paylaşımını veya kopyalamayı açar. Gizli/silinmiş ürün bağlantısı 404 döner. Doğrudan bağlantı mevcut ürün panelini açar; başlık ve açıklama sunucuda ürüne özel hazırlanır.

## 4. E-posta doğrulama ve şifre sıfırlama
V14'teki Resend altyapısını kullanır. Render'da `RESEND_API_KEY` ve `RESET_FROM` (ör. `ThreeDee <destek@threedee.site>`) olmalı, Resend'de alan adı ve gönderici doğrulanmış olmalı. Bağlantılar https://threedee.site alan adına gönderilir. Ayarlar yoksa mevcut girişler çalışmaya devam eder, doğrulama hizmetinin etkin olmadığı gösterilir.

Eski üyeler giriş yapmaya devam eder ve Hesabım > Profilim üzerinden doğrulama isteyebilir. E-posta hizmeti etkin iken açılan yeni hesaplarda mesaj ve yorum göndermek için doğrulama zorunludur; favoriler ve ürün inceleme açık kalır. Doğrulama bağlantısı 24 saat geçerlidir ve tek kullanımlıktır. Şifre sıfırlama bağlantısıyla e-postanın sahipliği doğrulanmış sayılır. Resend yapılandırıldıktan sonra yeni bir test hesabıyla doğrulama ve şifre yenileme e-postalarını test et.

Hesabım > Güvenlik bölümünde hesap silme şifre ve `SİL` onayıyla yapılır. Üyelik, oturumlar, favoriler, sohbetler, yorumlar ve site içi sipariş kayıtları kaldırılır; Shopier satış kayıtları etkilenmez. Bir dosya temizleme işlemi başarısız olursa kullanıcıya uyarı verilir. Yedekler ve dış sistemlerdeki kayıtlar otomatik silinmez. Yasal saklama yükümlülüklerine göre Shopier kayıtlarını yönet.

## 5. Admin iki aşamalı doğrulama (isteğe bağlı, önerilir)
1. Ayrı paylaşılan `ThreeDee-V20-2FA-kurulum.html` dosyasını telefonda aç. Bu dosya internete veri göndermez, anahtarı cihazında üretir. GitHub'a yükleme.
2. Authenticator uygulamasında yeni hesap ekle, kurulum anahtarı girme yöntemini seç. Hesap adı ThreeDee Admin; anahtar dosyada üretilen 32 karakter; tür zamana dayalı (TOTP).
3. Aynı anahtarı Render > Environment > `ADMIN_TOTP_SECRET` değeri olarak ekle. Anahtarı güvenli şekilde sakla, kimseyle paylaşma. Render deploy edince mevcut admin oturumları geçersiz olur, yeniden giriş gerekir.
4. `/admin` sayfasında şifre ve 6 haneli kodla giriş yap. PWA da aynı giriş ekranını kullanır. Telefonun saati otomatik ayarlı olmalı. Kod bir kez kabul edilir; aynı 30 saniyelik kodu tekrar kullanma.
5. Telefonu kaybedersen Render hesabından `ADMIN_TOTP_SECRET` değişkenini kaldır ve `SESSION_SECRET` değerini yenile; sonra deploy et ve yeni bir 2FA anahtarı oluştur. Render hesabını da 2FA ile koru. 2FA anahtarını GitHub'a yükleme.

## Test durumu
Yerel HTTP API testleri, dosya kaydı/taşıma, ürün linkleri, tek kullanımlık e-posta doğrulaması, hesap silme, 2FA kodu tekrar kullanımının engellenmesi başarılı. E-posta/Web Push sahte servislerle test edildi; gerçek Resend, Supabase Storage ve canlı Render doğrulanmadı. Tarayıcı erişim kısıtlaması nedeniyle gerçek arayüz testi tamamlanamadı. Deploy sonrasında ürün açma, fotoğraf kırpma, eski fotoğraf taşıma, favoriler, yeni üyelik, doğrulama, hesap silme ve admin girişini ayrı bir test hesabıyla kontrol et.
