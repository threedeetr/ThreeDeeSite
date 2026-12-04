# ThreeDee V45 — Havale / EFT / FAST

## Kurulum
V44 üzerine ZIP içindeki dosyaları mevcut yollarıyla GitHub'a yükle. V44 yüklenmediyse önce V44'ü uygula. Veritabanı şeması veya yeni ortam değişkeni gerekmez. Mevcut Supabase JSON depolaması kullanılır; yerel depolama kullanılıyorsa Render'ın geçici diskinde verilerin kaybolma riski vardır.

1. Admin → Siparişler → Ödeme yöntemleri · Havale / FAST: banka adı, hesap sahibinin adı ve geçerli Türkiye IBAN'ını gir. Vergi muafiyeti kapsamında tahsilat yaptığın uygun ticari hesabı kullan. IBAN'ın gerçekten doğru kişiye ait olduğunu kendin kontrol et (kontrol basamakları sahipliği doğrulamaz).
2. KVKK metninde dekont dosyaları, erişim, saklama/aktarım ve hukuki dayanakları; satış ve ön bilgilendirme metinlerinde havale yöntemi, ödeme/onay koşulları ve iade sürecini kontrol edip yayınla. Siparişe özel havale bilgileri müşteriye onay öncesinde gösterilir ve sözleşme kaydına eklenir. Bu yazılım hukuki uygunluk garantisi vermez.
3. Mağaza ayarlarında kargo ücretini ve sipariş alımını etkinleştir; ödeme yöntemini de etkinleştir ve kaydet. Varsayılan kapalıdır. Geçerli yasal metinler yayınlanmadan sipariş açılmaz. Sıfır tutarlı sepet için bu yöntem kullanılmaz.
4. Müşteri sepetten sipariş oluşturur, IBAN'a tam tutarı sipariş numarasıyla yollar, Hesabım veya sipariş sonrası ekrandan PDF/JPG/PNG/WebP dekont (en fazla 3 MB) gönderir.
5. Admin → Siparişler → Dekont incelemede filtresi. Dekontu indir, **bankadan gelen gerçek tutarı ve açıklamayı kontrol et**, sonra ödemeyi onayla. Ret gerekçesi girilirse müşteri yeniden dekont gönderebilir. Dekont tek başına ödeme kanıtı değildir.

Ödemeler manuel doğrulanır; banka API, sanal POS, otomatik tahsilat veya otomatik iade yoktur. Ödeme sonucu Hesabım ekranında görünür; mevcut Resend yapılandırması çalışıyorsa ve müşterinin e-postası doğrulanmışsa onay/ret için ayrıca işlem e-postası gönderilmeye çalışılır. Bu e-postanın başarısız olması sipariş kaydını geri almaz. Admin yeni dekontları sipariş filtresinden görür; push bildirimi eklenmedi.

Önceki siparişler ve durumları korunur; yeni havale siparişleri banka bilgilerini oluşturuldukları anda saklar. IBAN değişikliği eski siparişlere uygulanmaz. İptal, otomatik para iadesi değildir; ödenmiş iptallerde bankadan ayrıca iade yap ve kayıt tut. Eski manuel siparişler mevcut durum yönetiminden devam eder. PayTR daha sonra ayrı entegrasyon olarak eklenebilir; bu paket gerçek kartla ödeme sağlamaz.

## Test
Yerel HTTP testinde yetkilendirme, IBAN kontrol basamakları, kapalı ödeme yöntemi, fiyat doğrulama, yasal kayıt, tekrarlanan sipariş anahtarı, özel dekont indirme, geçersiz dosya reddi, ret/tekrar bildirim, onay sonrası sipariş geçişi ve farklı müşteriden erişim engeli doğrulandı. Test verileri pakette yoktur. Canlı Render/Supabase, gerçek banka, gerçek Resend e-posta gönderimi ve mobil tarayıcı uçtan uca testi yapılmadı.
