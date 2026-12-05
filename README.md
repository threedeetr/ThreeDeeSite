# ThreeDee — Kartlık mağazası

Node.js tabanlı mağaza: POS animasyonu, ürün vitrini, ürün detay panelleri, üyelik, sepet, kampanya, sipariş ve stok yönetimi, havale/EFT/FAST, destek sohbeti, özel tasarım ve 3MF üretim stüdyosu, yasal metinler ve admin PWA.

## Kurulum

- Node.js 22 veya üzeri. Yerelde `npm install`, ardından `npm start`. Varsayılan port 3000.
- Render Web Service: build `npm install --ignore-scripts`, start `npm start`, sağlık kontrolü `/health`. Mevcut servis, alan adı ve ortam değişkenlerini koruyun.
- `ADMIN_PASSWORD`: en az 10 karakter, güçlü benzersiz şifre. `SESSION_SECRET`: en az 24 karakter, rastgele gizli anahtar. Gizli değerleri GitHub'a eklemeyin.
- İlk Supabase kurulumunda `supabase.sql` çalıştırılır; `SUPABASE_URL` ve `SUPABASE_SERVICE_ROLE_KEY` birlikte ayarlanır. Mevcut tablo çalışıyorsa yeniden SQL gerekmez. RLS'yi kapatmayın.
- Supabase yoksa yerel JSON kullanılır. Render ücretsiz servisinin diski geçicidir; kalıcı disk varsa `DATA_DIR` ile bağlama yolu belirlenebilir. Yerel veriden Supabase'e otomatik aktarım yoktur.
- Dağıtımdan önce kod ve verileri güvenli şekilde yedekleyin. JSON depolama ve stok kuyruğu tek sunucu örneği içindir; çoklu sunucu için atomik veritabanı işlemleri gerekir.

## Yönetim ve güvenlik

- Varsayılan yönetim yolu `/admin`; özel yönetim adresi `ADMIN_PATH` ile belirlenir. Tek parça, 3–64 harf/rakam/tire/alt çizgi; ayrılmış yollar kullanılmamalı. Adres gizliliği tek başına güvenlik sağlamaz.
- İsteğe bağlı TOTP: Authenticator ile eşleşen Base32 anahtarını `ADMIN_TOTP_SECRET` olarak Render'a ekleyin. Anahtarı güvenli saklayın. Telefon kaybında Render üzerinden anahtarı kaldırıp `SESSION_SECRET` yenileyin.
- Admin PWA: yönetim adresini HTTPS üzerinden açın, uygulamayı yükleyin, bildirimleri açın ve test edin. Adres değişirse eski abonelikleri kapatıp yeni adresten yeniden yükleyin. İsteğe bağlı `PUSH_SUBJECT` iletişim URL'si veya mailto adresidir.
- Resend: doğrulanmış gönderici alan adı, `RESEND_API_KEY` ve `RESET_FROM` (ör. doğrulanmış alan adındaki destek adresi) gerekir. [Alan adı doğrulaması](https://resend.com/domains) için verilen DNS kayıtlarını ekleyin; mevcut site kayıtlarını bozmayın. E-posta doğrulama, şifre sıfırlama ve ödeme sonucu bildirimi için gerçek gönderim testi yapın.
- Admin'de ürünler, kampanyalar, siparişler, üyeler, yorumlar, mesajlar, özel tasarımlar, mağaza ayarları ve ödeme yöntemleri yönetilir. Bakım modu ziyaretçilere 503 döndürür; admin erişimi korunur.

## Satışa başlama

1. Ürünleri gerçek görsel, fiyat ve satış durumuyla kaydedin; satış haklarını kontrol edin. İsteğe bağlı stok adedi, malzeme, ölçü, kart kapasitesi, hazırlık süresi ve ek fotoğraflar girilebilir. Stok boşsa siparişe göre üretim devam eder. Fiziksel satılabilir stoku esas alın.
2. Sistem > Yasal metinler: gerçek satıcı/iletişim/iade bilgilerini ve veri aktarım koşullarını doldurun; KVKK, mesafeli satış, ön bilgilendirme, iade, iletişim, üyelik ve çerez metinlerini inceleyip yayınlayın. Taslak satış metinleri yeni siparişleri, eksik üyelik metni yeni kayıtları engelleyebilir. Metinler hukuki taslaktır; işletmeye uygunluk, aktarım ve saklama yükümlülüklerini uzmanla değerlendirin.
3. Mağaza ayarlarından sipariş alımını açın ve kargo ücretini belirleyin. Ödeme yöntemleri bölümünde banka adı, hesap sahibi ve geçerli IBAN girin; uygun tahsilat hesabını kullanın. IBAN kontrol basamakları sahipliği doğrulamaz.
4. Kampanyaları ve kuponları kontrol edin. Ürün indirimi ve sepet kampanyaları sunucuda hesaplanır; fiyat/kargo koşulları sipariş öncesinde doğrulanır.
5. Müşteri sepet > adres > onay > havale adımlarıyla sipariş oluşturur. Ürünler, tutarlar, banka bilgileri ve yasal onaylar sipariş anındaki halleriyle saklanır. IBAN değişikliği eski siparişleri değiştirmez. Müşteri ve admin yasal onay kayıtlarını indirebilir.
6. Müşteri PDF/JPG/PNG/WebP (en fazla 3 MB) dekont yükleyebilir. Admin gerçek banka hareketini, tutarı ve açıklamayı kontrol edip ödemeyi onaylar veya gerekçeyle reddeder. Dekont tek başına tahsilat kanıtı değildir. Kartla ödeme, otomatik banka doğrulaması, otomatik iade ve kargo API entegrasyonu yoktur.
7. Sipariş durumunu hazırlık, kargo ve teslimat aşamalarında güncelleyin. 48 saat filtresi otomatik iptal değildir. Ödemesiz ve dekontsuz sipariş müşteri tarafından iptal edilebilir; diğer iptal/iade talepleri admin incelemesi gerektirir. İptal para iadesi değildir. Tamamlanmış/iptal edilmiş siparişler arşivlenebilir; ticari kayıtları koruyun.

## Depolama ve gizlilik

- Supabase `threedee_store` JSONB kayıtları katalog, destek, siparişler, yorum, analitik, push, tasarım ve diğer kayıtları tutar. Veri anahtarlarını veya mevcut kayıtları temizlik amacıyla silmeyin.
- Ürün görselleri `threedee-products` özel Storage bucket'ında ve `/media/...` yollarıyla sunulabilir. Eski fotoğrafları taşıma işlemi öncesinde katalog yedeği alın; eski medya yollarını desteklemeyen kodlara dönmeyin. Yüklemeler otomatik silinmez. Depolama kotasını izleyin.
- Hesabım sayfasında profil, adres, sipariş, favori, özel tasarım, mesaj ve güvenlik işlemleri bulunur. Sepet tarayıcıda saklanır. Açık siparişi olan üyelerin silinmesi engellenir; geçmiş ticari kayıtlar saklama yükümlülüklerine göre yönetilir.
- Yorumlar yönetici onayıyla yayınlanır; doğrulanmış alışveriş yorumu olarak varsayılmamalıdır. Sohbet ekleri ilgili üye/admin erişimine açıktır; antivirüs taraması yoktur.
- Çerez tercihi 180 gün hatırlanır; analitik izinle çalışır. Canlı sayaç analitikten bağımsız, geçici sayfa kimliğiyle çalışır ve kayıt yaklaşık 20 saniye içinde sona erer. Çoklu sekmeler ayrı sayılabilir. Pazarlama izni isteğe bağlıdır; reklam gönderimi/İYS entegrasyonu yoktur.
- Render, Supabase, Resend ve tasarım servisi dahil gerçek veri işleme/aktarım koşullarını doğrulayın. KVKK ve ticari kayıt saklama yükümlülükleri yazılımdan bağımsızdır. [KVKK aydınlatma](https://www.kvkk.gov.tr/Icerik/2033/Aydinlatma-Yukumlulugu-) · [Yurt dışına aktarım](https://www.kvkk.gov.tr/Icerik/2053/Yurtdisina-Aktarim) · [Mesafeli sözleşmeler rehberi](https://tuketici.ticaret.gov.tr/yayinlar/tuketici-bilgi-rehberi/mesafeli-sozlesmeler-hakkinda-bilgilendirme).

## Kartlık tasarım ve 3MF

- `/tasarla` üye girişi gerektirir; 600×900 çizim alanı, minimum 1 mm kalem/silgi, PNG ve tasarım gönderme. Admin özel tasarımları görüntüler, düzenler ve üretim stüdyosuna geçer.
- Üretim stüdyosu yönetim adresinin `/studio` alt yolunda çalışır. Müşteri orijinali korunur. Dört renkli üretim haritası ve 3MF dışa aktarımı ayrı işlemdir.
- 3MF için mevcut [Kartlık Studio](https://kartlik-studio.onrender.com/) servisi ve [kaynak deposu](https://github.com/threedeetr/ThreeDee-Kartlik-Studio) kullanılır. Servisin çalışması gerekir; şablon lisansına ve gerçek baskı kontrollerine dikkat edin.

## SEO ve kontroller

- Ana alan adı https://threedee.site; `/sitemap.xml`, `/robots.txt`, `/urun/:id` ürün adresleri. Search Console'da sitemap gönderilebilir; indeksleme garanti değildir.
- `npm run check` temel JavaScript sözdizimi kontrolüdür. Dağıtım sonrası ürün paneli, sepet, üyelik, sipariş, dekont onayı, admin ve tasarım/3MF akışlarını gerçek cihazda test edin.
- Önceki sürümlerin kurulum notları Git geçmişinde saklıdır. Bu README güncel kurulum özeti olarak birleştirilmiştir. Dosya adlarındaki sürüm numarası, modülün kullanılmadığı anlamına gelmez.

## Duyurular (V52)
Admin > Duyurular: bilgilendirme, kampanya veya yenilik oluşturma, önizleme, düzenleme, silme, etkinlik ve Türkiye saatiyle yayın aralığı. İlk havale duyurusu yalnızca havale ve site sipariş alımı açıkken gösterilir; düzenlenebilir veya silinebilir. Aynı anda birden çok duyuru varsa ana sayfaya her girişte en yeni kapatılmamış duyuru gösterilir. Ürün/sepet/çerez pencereleri önceliklidir. Duyuru kapatıldığında `td-announcement-seen-v52` tarayıcı depolamasında sadece duyuru kimliği ve sürümü saklanır (en fazla 100 kayıt, 180 gün); sunucuya gönderilmez ve analitik/üye kimliği ile ilişkilendirilmez. Tarayıcı depolaması temizlenirse tekrar görülebilir. Duyuruyu düzenlerken yeniden göster seçilmedikçe sürüm korunur. Çerez politikasına bu tercih depolamasını işletme bilgilerine uygun şekilde ekleyip inceleyin; mevcut yayınlanmış yasal metinler otomatik değiştirilmez. Yeni SQL veya ortam değişkeni gerekmez.

## Müşteri bildirimleri (V53)
Hesabım > Duyurular güncel V52 yayınlarını (açılış penceresi kapatılmış olsa bile) listeler. Hesabım > Bildirimler, adminin site içi gönderimlerini ve okundu durumunu gösterir. Admin > Müşteri bildirimleri, aktif üyelerin tamamına veya tek üyeye gönderir. Alıcılar gönderim anında belirlenir, yeni üyeler geçmiş toplu gönderileri almaz. Okundu bilgisi üye hesabında saklanır; bildirimler 180 gün görünür, en fazla 200 aktif gönderi tutulur. Eski kayıtlar yeni gönderim/geri çekme işlemlerinde temizlenir. Üye silinince alıcı bağlantısı kaldırılır. Geri çekme, daha önce okunan içeriği geri alamaz. SMS, e-posta, müşteri Web Push ve otomatik sipariş bildirimi eklenmemiştir. Mevcut admin Web Push değişmez. KVKK bilgilendirmesinde bildirim içeriği, alıcı/okundu kayıtları ve saklama süresini işletmeye uygun şekilde açıklayın. Yeni SQL veya ortam değişkeni gerekmez.

## V54 — Veri bütünlüğü ve otomatik denetim
Mevcut Supabase `updated_at` alanı üzerinden koşullu kayıt yazma kullanılır; eski sürümle yapılan yazma reddedilir. Katalog, üyelik/sipariş, yorum, analitik, admin push ve TOTP kayıtları bağımsız sürüm kontrolü kullanır. Dosya kayıtları değişmez kimliklerle tutulur; tasarım güncellemeleri kuyrukta güncel kaydı yükler. Katalog ve sipariş yazmaları aynı süreçte ortak kuyruğa alınır. Sürüm çakışmasında süreç güvenli şekilde 503 döndürür; Render sağlık kontrolü de 503 alır, otomatik toparlanmazsa tek örneği yeniden başlatın. Bu mekanizma tam dağıtık işlem desteği değildir: birden fazla sunucu örneği çalıştırmayın; katalog ve sipariş arasında atomik veritabanı işlemleri için ayrı şema/migrasyon gerekir. Eski V53 süreçleri sürüm kontrolü yapmadığından eski/yeni süreçlerin örtüştüğü dağıtım anında yazmaları durdurmak en güvenlisidir. Yeni SQL veya ortam değişkeni gerekmez. `npm run check` tüm JS/MJS kaynaklarını, `npm test` izole sahte depolama ve üye verileriyle güvenlik/işlem mantığını kontrol eder. `npm start` öncesinde ikisi de çalışır; başarısızlık başlatmayı engeller. Gerçek müşteriye mesaj gönderilmez. Mobil Hesabım menüsü seçim alanına dönüştürülmüştür. SEO açıklaması sadeleştirilmiştir.
Yönetici oturumları süreç içinde kaydedilir ve çıkışta sunucu tarafında iptal edilir; V54 dağıtımında ve her sunucu yeniden başlatmasında yöneticinin yeniden giriş yapması gerekir. En fazla 20 yönetici oturumu tutulur. Müşteri oturumları mevcut depolamada korunur. Tasarım gönderimi üye başına 10 dakikada 5 ile sınırlıdır. HSTS ve Permissions-Policy eklenmiştir. HTTP testleri yalnızca geçici yerel veri dizini ve sahte hesaplar kullanır.

## V55 — Sepet ve ödeme akışı düzeltmeleri
Sepet işlemleri aynı tarayıcı ve origin içindeki IndexedDB işlem kuyruğunda sıralanır; eski localStorage sepeti bir kez taşınır. BroadcastChannel ve storage olayları diğer sekmeleri yeniler. Eski sürümle açık sekmeleri yenileyin. Sepet kaydı değişirse onay ekranı güncel sepete döner; sipariş gönderilirken değişen sepet sessizce silinmez. Sipariş öncesi fiyatlandırma yalnızca ödeme yöntemini ve genel koşulları içerir; banka/hesap sahibi/IBAN yalnızca oluşturulmuş sipariş kaydında ve yetkili yönetimde bulunur (elle yazılmış yasal metinler değiştirilmez). Kupon uyarısı son fiyatlandırma sonucuna göre temizlenir. Ürün paneli Escape ile kapanır, yazılmakta olan yorum korunur; diğer formlar değişmez. Özel Sipariş düğmesine dokunulmadı.
