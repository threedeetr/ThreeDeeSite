# ThreeDee — Kartlık mağazası

Mobil uyumlu vitrin, animasyonlu kartlar, kategori ve arama, yerel favoriler, ürün detayları ve şifreli yönetim paneli. Node.js 22+; harici npm paketi gerekmez.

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
Node.js 22+ yüklü olmalı. Terminalde proje klasörüne gir. Linux/macOS örneği: `ADMIN_PASSWORD='uzun-benzersiz-sifre' SESSION_SECRET='rastgele-uzun-gizli-anahtar-olustur' npm start`. Windows PowerShell'de önce `$env:ADMIN_PASSWORD='uzun-benzersiz-sifre'` ve `$env:SESSION_SECRET='rastgele-uzun-gizli-anahtar-olustur'`, sonra `npm start`.
`http://localhost:3000` ve `http://localhost:3000/admin` adreslerini aç.
`.env.example` yalnızca örnektir, otomatik okunmaz. Node ile `.env` kullanmak istersen `node --env-file=.env server.mjs` komutunu çalıştır.

## Test durumu
JavaScript sözdizimi ve yerel HTTP API testleri geçti: giriş/çıkış, yetkilendirme, ürün ekleme/düzenleme/silme, görsel kaydı, görünürlük, Shopier URL doğrulaması ve ayarlar. Bu ortamın tarayıcı erişim kısıtlaması nedeniyle etkileşimli tarayıcı testi tamamlanamadı. Canlı Render, Supabase ve gerçek Shopier ödemesi kullanıcı hesabı ve bağlantıları olmadan test edilmedi.
