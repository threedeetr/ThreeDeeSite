# ThreeDee — Kartlık mağazası

Mobil uyumlu vitrin, animasyonlu kartlar, kategori ve arama, yerel favoriler, ürün detayları ve şifreli yönetim paneli. Node.js 22+; V3 Web Push için `web-push` npm paketini kullanır.

## Render kurulumu (GitHub üzerinden)
1. ZIP'i aç. İçindeki dosyaları (package.json, server.mjs, public, seed.mjs, vb.) yeni GitHub deposunun köküne yükle.
2. Render > New > Web Service; GitHub deponu seç. Runtime: Node. Build Command: `npm install --ignore-scripts`. Start Command: `npm start`. Plan: tercihine göre. Health Check Path: `/health`.
3. Environment bölümünde `ADMIN_PASSWORD` (en az 10 karakter; uzun benzersiz şifre) ve `SESSION_SECRET` (en az 24 karakter, rastgele ve gizli) oluştur. İsteğe bağlı Node sürümü: `NODE_VERSION=22.16.0`. PORT'u Render kendisi sağlar.
4. Kalıcı katalog için Supabase projenin SQL Editor bölümünde `supabase.sql` dosyasının içeriğini çalıştır. Render ortam değişkenlerine `SUPABASE_URL` ve `SUPABASE_SERVICE_ROLE_KEY` ekle (yalnızca sunucu tarafında; GitHub'a ekleme). İkisini de aynı anda ayarla. Supabase ücretsiz plan sınırlarına tabidir. Bu proje tek sunucu örneği için tasarlandı.
5. Deploy. Render'ın verdiği URL mağazandır; sonuna `/admin` ekleyip şifrenle giriş yap.

**Önemli:** Supabase olmadan `data/store.json` kullanılır. Render ücretsiz web servisinin dosya sistemi kalıcı değildir; yeniden dağıtım / yeniden başlatmada veriler kaybolabilir. Kalıcı disk kullanırsan `DATA_DIR` değişkenini disk bağlama yoluna ayarla. Yerel dosyadan Supabase'e geçiş otomatik veri aktarımı yapmaz; kalıcı depolamayı ilk kurulumda ayarlaman önerilir.

## Ürünleri satışa açma
- Örnek tasarımlar önizleme olarak gelir; gerçek fiyatları ve stok durumlarını gir. Bunlar baskı fotoğrafı değil, tasarım görselidir. Satışa açmadan önce gerçek fotoğraflarını ve kullanım açıklamalarını yükle, tasarımların satış haklarını kontrol et.
- Shopier hesabında ilgili ürünü listele, kısa ürün linkini kopyala. Admin > Düzenle > Shopier ürün bağlantısı alanına ekle. Fiyatı gir, satış durumunu Satışta yap ve kaydet.
- Alıcı ürün detayında **Shopier’de satın al** ile doğrudan ilgili ürüne gider. Ödeme, adet, sepet ve kargo işlemleri Shopier'de yürür. Mağaza yerel olarak ödeme bilgisi toplamaz; ödeme doğrulaması, sipariş ve stok senkronizasyonu yoktur. Fiyat ve stok durumlarını iki tarafta tutarlı tut. Gerçek bir ödeme işlemiyle test edilmemiştir.
- Mağaza ayarlarında başlık, açıklama, Shopier mağaza adresi, Instagram ve iletişim bilgilerini güncelle. Satıcı bilgileri, iade/teslimat ve gizlilik açıklamalarını yayın öncesi kendi işletmene göre ekle.

## Bilgisayarda çalıştırma
Node.js 22+ yüklü olmalı. Terminalde proje klasörüne gir ve `npm install` çalıştır. Linux/macOS örneği: `ADMIN_PASSWORD='uzun-benzersiz-sifre' SESSION_SECRET='rastgele-uzun-gizli-anahtar-olustur' npm start`. Windows PowerShell'de önce `$env:ADMIN_PASSWORD='uzun-benzersiz-sifre'` ve `$env:SESSION_SECRET='rastgele-uzun-gizli-anahtar-olustur'`, sonra `npm start`.
`http://localhost:3000` ve `http://localhost:3000/admin` adreslerini aç.
`.env.example` yalnızca örnektir, otomatik okunmaz. Node ile `.env` kullanmak istersen `node --env-file=.env server.mjs` komutunu çalıştır.

## Test durumu
JavaScript sözdizimi ve yerel HTTP API testleri geçti: giriş/çıkış, yetkilendirme, ürün ekleme/düzenleme/silme, görsel kaydı, görünürlük, Shopier URL doğrulaması ve ayarlar. Bu ortamın tarayıcı erişim kısıtlaması nedeniyle etkileşimli tarayıcı testi tamamlanamadı. Canlı Render, Supabase ve gerçek Shopier ödemesi kullanıcı hesabı ve bağlantıları olmadan test edilmedi.

## V2 güncellemesi — üyelik ve destek sohbeti
- Var olan GitHub deposuna ZIP içindeki güncellenmiş dosyaların tamamını yükle (özellikle yeni `support.mjs`, `public/support-*.js`, `public/support.css` ve logo görselleri). Render'daki mevcut servis ve ortam değişkenlerini koru; yeniden deploy et.
- Supabase'de mevcut `threedee_store` tablosu kullanılır. Ürünlerin `catalog` satırı değişmez; üyeler, oturumlar ve mesajlar `support-v2` adlı ayrı satırda otomatik oluşturulur. V1 SQL çalıştırılmışsa yeni SQL gerekmez. Tablo daha önce kurulmadıysa `supabase.sql` dosyasını çalıştır. Güncelleme öncesi yedek önerilir.
- Yeni `sb_secret_...` anahtarı yalnızca `apikey` başlığında gönderilir; eski service_role JWT biçimi de desteklenir. Render değişken adını değiştirme.
- Müşteri sağ alttaki Bize ulaş düğmesinden e-posta, ad ve en az 10 karakterli şifre ile hesap açar. Şifreler scrypt ve rastgele salt ile saklanır. E-posta doğrulama, şifre sıfırlama ve harici bildirimler bu sürümde yoktur. Hesaplar mağazanın kendi üyelik sistemidir; Supabase Auth kullanıcı listesine eklenmez.
- Yönetici `/admin` > Mesajlar sekmesinden sohbetleri okur, yanıtlar ve okunmamış mesaj sayısını görür. Sohbetler yaklaşık 5 saniyede bir yenilenir; sayfa arka plandaysa yenileme durur. Müşteriler sadece kendi sohbetlerini görür. Gerçek zamanlı WebSocket veya push bildirimi kullanılmaz.
- Kalıcı depolama için Supabase gereklidir (veya kalıcı disk). Tek sunucu örneği için tasarlanmış JSON kayıt mimarisi küçük ölçekli mağazaya uygundur. Yatay ölçekleme ve yüksek hacim için ilişkisel mesaj tablolarına geçiş önerilir. Yayına almadan önce kendi gizlilik/KVKK metnini, veri saklama ve silme süreçlerini düzenle.
- V2 yerel HTTP testlerinde üyelik, giriş, iki hesabın izolasyonu, admin yetkilendirme, iki yönlü sohbet, okundu bilgisi, çıkış ve yeniden başlatma sonrası veri kalıcılığı doğrulandı. Tarayıcı testi ortamda ERR_BLOCKED_BY_ADMINISTRATOR nedeniyle tamamlanamadı. Canlı Supabase ve Render bağlantısı test edilmedi.

## V3 — ThreeDee Admin PWA ve Web Push bildirimleri

### Mevcut V2 mağazasını güncelleme
1. V3 değişiklik ZIP'ini aç, içindeki dosyaları GitHub deponun aynı konumlarına yükle. `public/` ve `public/images/` klasörlerini koru. Mevcut ürün görsellerini silme. ZIP sadece V2 üzerine güncellemedir, tek başına çalışmaz.
2. Render'daki mevcut Web Service'i kullan. Build Command `npm install` (veya `npm install --ignore-scripts`), Start Command `npm start`. `package.json` yeni `web-push@3.6.7` bağımlılığını içerir. Build komutun `npm ci` ise yeni kilit dosyası olmadan çalışmaz; bu güncellemede `npm install` kullan.
3. Mevcut `ADMIN_PASSWORD`, `SESSION_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` değişkenlerine dokunma. Render > Manual Deploy > Deploy latest commit. HTTPS olan mevcut site adresini kullan.
4. V2'nin Supabase tablosu çalışıyorsa yeni SQL veya yeni proje gerekmez. `catalog` ve `support-v2` kayıtları korunur; `push-v3` adlı yeni satıra Web Push VAPID anahtar çifti ve yönetici telefon abonelikleri otomatik kaydedilir. Bu satırı ve özel anahtarını silme, paylaşma. Supabase olmadan `data/push-v3.json` kullanılır; Render ücretsiz dosya sistemi yeniden deploy sırasında kaybolabilir, bu durumda aboneliği yeniden açmak gerekir. Tek sunucu örneği içindir. Önceden yedek alman önerilir.

### Android telefona yükleme
1. Chrome'da `https://SENIN-SITE-ADRESIN/admin` aç ve mevcut yönetici şifrenle giriş yap.
2. ThreeDee Admin kutusunda **Uygulamayı yükle** düğmesine dokun. Sistem yükleme penceresi çıkmazsa Chrome ⋮ menüsü > Uygulamayı yükle / Ana ekrana ekle seçeneğini kullan. Menü adı cihaz ve Chrome sürümüne göre değişebilir.
3. Ana ekrandan ThreeDee Admin simgesini aç. **Bildirimleri aç** düğmesine dokun ve tarayıcı/Android bildirim iznini ver. **Test bildirimi** ile telefonuna gerçek bildirim gelip gelmediğini doğrula. Bildirim isteğinin push servisi tarafından kabul edilmesi, telefona kesin teslim edildiğini göstermez.
4. Uygulamayı kapat, farklı bir müşteri hesabıyla mağazadan mesaj gönder. Bildirim gelirse dokun: ilgili sohbet açılır. Yönetici oturumu bitmişse önce şifre ile giriş yapman gerekir (V2 oturum süresi 8 saattir). Bildirim aboneliği normal oturum süresi dolsa da devam eder. Bilerek Çıkış yaparsan bu cihazın aboneliği kaldırılır; tekrar giriş yaptığında Bildirimleri aç ile yeniden etkinleştir.

### Sınırlar ve güvenlik
- Web Push aboneliği yalnızca yetkili yöneticiye açıktır. En fazla 10 cihaz. Android Chrome hedeflenir. Push adresleri bilinen sağlayıcılara sınırlandırılmıştır. Tarayıcı/işletim sistemi destek ve izinleri gerekir. Ana ekrana yüklemek şart olmadan da destekleyen Chrome'da bildirim açılabilir.
- Müşteri adı, e-posta ve mesaj içeriği telefon kilit ekranında gösterilmez. Yönetici panelinde oturum açarak okunur. Yönetim API verileri çevrimdışı önbelleğe alınmaz. Uygulama çevrimdışı yönetim yapmaz. Mağaza vitrini PWA güncellemesinden etkilenmez.
- Mesaj kaydedildikten sonra push gönderilir. Gönderim başarısız olursa mesaj kaybolmaz; push için otomatik tekrar kuyruğu yoktur. Ücretsiz Render'ın uyku modu, telefonun pil/arka plan kısıtları ve tarayıcı izinleri bildirimleri geciktirebilir veya engelleyebilir. Chrome ve Android bildirim ayarlarını kontrol et. Bildirimi kullanıcı isteği olmadan zorla açamayız. Telegram/APK eklenmemiştir.
- İsteğe bağlı `PUSH_SUBJECT`: Web Push VAPID için iletişim URL'si veya `mailto:` adresi. Render'ın verdiği HTTPS servis URL'si varsayılan olarak kullanılır; yeni ortam değişkeni eklemek şart değildir.
- V3 kontrolü: JavaScript sözdizimi ve yerel API akışı simüle push sağlayıcısı ile test edildi. Bu ortamda npm registry DNS erişimi yok; gerçek `web-push` bağımlılığı yüklenemedi. Gerçek Chrome/Android kurulumu, push teslimatı, canlı Supabase ve Render test edilmedi. Deploy sonrası Test bildirimi ve gerçek müşteri mesajı ile doğrulama yapılmalı.

## V7 — İstatistik, yorumlar ve dosyalı sohbet

V6 üzerine güncellemedir. ZIP içindeki dosyaları mevcut dizin yapısı ile değiştirin/ekleyin. Render: `npm install`, `npm start`. Önce mevcut verilerinizin yedeğini almanız önerilir. Supabase V2 kurulumu çalışıyorsa yeni SQL, tablo, bucket ya da ortam değişkeni gerekmez. `threedee_store` tablosundaki `catalog`, `support-v2`, `push-v3` kayıtları korunur; `reviews-v7`, `analytics-v7` ve `file-v7-<uuid>` kayıtları ihtiyaç olduğunda oluşturulur. RLS'yi kapatmayın ve Secret Key'i istemci tarafına eklemeyin.

- Admin > İstatistikler: bugün, 7 gün, 30 gün. Ziyaretçi sayısı günlük tekil tarayıcı kimliklerinin toplamıdır (bir kişinin farklı gün/cihazları ayrı sayılabilir). Aktif ziyaretçi son 90 saniyede olay gönderen tarayıcılar, ürün inceleme ve Shopier ürün bağlantısı tıklamaları ölçülür. Tarihler Türkiye saatine göre; geçmiş dönem verileri geriye dönük oluşmaz. 30 günlük kayıt tutulur, yeni olayla eski günler temizlenir. Sayılar tahminidir; ödeme/satış verisi değildir. Tarayıcıda rastgele kimlik yerel olarak saklanır. Sitenizin gizlilik bilgilendirmesinde bu ölçümleri açıklayın.
- Her ürünün inceleme paneli ve ana sayfadaki Yorumlar bölümü: üyeler 1–5 yıldız, yorum ve isteğe bağlı bir fotoğraf bırakabilir. Her üye ürün başına ve genel bölümde birer yorum gönderebilir. Yönetici onayı olmadan yorum ve fotoğraf herkese açılmaz. Admin > Yorumlar: onayla, yayından kaldır, sil. Yorumlar doğrulanmış satın alma değerlendirmesi değildir. Üye adı kısaltılarak gösterilir; e-posta gösterilmez. Fotoğraflarda kişisel bilgi olmaması gerektiğini kullanıcıya hatırlatın.
- Özel Sipariş ve Admin > Mesajlar: mesajla veya tek başına bir fotoğraf/belge eki. JPG/JPEG, PNG, WebP, PDF, DOCX, XLSX, TXT; her mesajda tek dosya, en fazla 5 MB. Sohbet ekleri sadece o üye veya yöneticiye sunulur; belgeler indirilebilir. Dosya uzantısı/içerik imzası temel düzeyde kontrol edilir; antivirüs taraması yoktur. Bilinmeyen dosyaları açmadan önce tarayın. Üye hesabı silinmeden sohbeti iki taraftan silmek mümkündür. Ek kayıtlarının içerikleri silme sırasında boşaltılır; başarısız temizlik durumunda yönetici uyarılır. Yedeklerde geçmiş kayıtlar kalabilir.
- Dosyalar mevcut JSONB tablosunda ayrı kayıtlar olarak saklanır. Küçük hacimli mağaza için ek altyapı gerektirmeyen yöntemdir; dosyalar büyürse özel Supabase Storage bucket'ına geçilmesi önerilir. Ücretsiz proje kotalarını izleyin. Yerel dosya modu Render ücretsiz planda kalıcı değildir. Birden fazla sunucu örneğiyle çalıştırmak için veri yazma eşzamanlılığı yeniden tasarlanmalıdır.

Test: V6→V7 geçişi, üye ve katalog korunması, ek erişim kontrolü, iki yönlü dosya mesajı, yorum onayı/yayın/silme, tekrarlı yorum engeli, yıldız ortalaması, analitik, yeniden başlatma ve sohbet silme taklit Supabase ile yerel HTTP API testinden geçti. Web Push taşıyıcısı testte taklit edildi; gerçek Render/Supabase/Web Push ve tarayıcı testi yapılmadı (tarayıcı yerel adrese erişimi engelledi). Kurulumdan sonra telefonu kullanarak tüm akışı doğrulayın.
