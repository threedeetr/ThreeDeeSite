# ThreeDee V14 — Hesabım

V13 üzerine uygulanır. ZIP içindeki dosyaları aynı konumlarına yükle ve Render'da deploy et. Yeni npm bağımlılığı veya SQL yok. Mevcut Supabase `support-v2` kaydındaki üyeler/mesajlar korunur; yeni alanlar gerektiğinde eklenir. Yedek almak önerilir. Canlı GitHub deposu/Render değiştirilmedi.

## Hesabım ve Özel Sipariş
- Hesabım bağımsız modal: profil (ad, isteğe bağlı telefon, salt okunur e-posta), favoriler, siparişler, güvenlik.
- Üstteki kalp Hesabım > Favorilerim'e gider. Giriş yapmış kullanıcıların favorileri sunucuda saklanır. Eski yerel favorileri aktarma seçeneği bulunur. Ziyaretçiler favorileri yerelde tutabilir; hesap paneli için giriş gerekir.
- Özel Sipariş yalnızca sohbet açar; üye olmayan önce giriş yapar, sonra sohbete geçer.
- Şifre değiştirme mevcut şifreyi gerektirir ve diğer oturumları iptal eder.

## Siparişler
Admin > Siparişler: Shopier'de tamamlanan ödemeyi ve üyenin sipariş sahibi olduğunu bağımsız olarak doğrula; kullanıcı e-postaları kayıt sırasında doğrulanmıyor. İlgili üyeyi, ürünü, sipariş numarasını, adedi, tarihi, durumu ve isteğe bağlı toplamı gir. Durumu güncelleyebilir veya site kaydını silebilirsin. Bu işlemler Shopier'de sipariş oluşturmaz, ödeme almaz, iptal etmez. Otomatik Shopier senkronizasyonu yok. Geçmiş siparişleri doğrulayıp elle eklemek gerekir.

## Şifremi unuttum e-postaları (isteğe bağlı, etkinleştirme gerekli)
1. https://resend.com/domains sayfasında `threedee.site` (veya gönderen için `mail.threedee.site` gibi bir alt alan adı) ekle. Resend'in verdiği doğrulama/gönderim DNS kayıtlarını GoDaddy'de ekle; mevcut Render A/CNAME kayıtlarını değiştirme. Mevcut SPF varsa ikinci SPF yaratmak yerine sağlayıcının talimatlarını izle.
2. https://resend.com/api-keys üzerinden gönderim yetkili bir API anahtarı oluştur.
3. Render > ThreeDee > Environment: `RESEND_API_KEY` = kendi `re_...` anahtarın; `RESET_FROM` = `ThreeDee <destek@threedee.site>` (doğrulanmış alan adına göre değiştir). Bunları GitHub'a veya tarayıcıya koyma.
4. Deploy et. Bir deneme üyeliği ile Şifremi unuttum akışını gerçek e-postada test et. Bağlantı yalnızca https://threedee.site alan adına gider. 30 dakikalık, tek kullanımlık bağlantının yalnızca hash'i saklanır. Yenilemede tüm eski müşteri oturumları iptal edilir.
5. E-posta hizmeti kurulmadan kayıt/giriş ve şifre değiştirme çalışır; unutulan şifre e-postası gönderilmez. E-posta adresi düzenleme ve üyelik e-posta doğrulaması bu sürümde yoktur.

## Test
Yerel sunucuda iki ayrı üye ile profil, favoriler, sohbet, admin sipariş yetkisi, sipariş izolasyonu ve şifre değiştirme test edildi. Reset bağlantısı için taklit e-posta taşıyıcısıyla hash, tek kullanım, eski şifre ve eski oturum reddi test edildi. Web-push taşıyıcısı yerel testte taklit edildi. Gerçek Supabase/Resend/Shopier test edilmedi. Chromium yerel sayfaya erişimi ERR_BLOCKED_BY_ADMINISTRATOR ile engelledi; görsel/mobil tarayıcı testi tamamlanmadı.
