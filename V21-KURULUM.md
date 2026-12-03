# ThreeDee V21 — Mobil menü, sıralama, SEO, bakım modu
V20 üzerine kurulacak yama. ZIP içindeki dosyaları aynı yollarla GitHub'a yükleyin ve Render deploy edin. Yeni SQL, ortam değişkeni veya npm bağımlılığı gerekmez. Önce yedek alın. Canlıya doğrudan değişiklik yapılmadı.

## Mobil navigasyon
850 px ve altı ekranda Ana Sayfa, Ürünler, Ara, Hesabım düğmeleri. Üst menü, POS, vitrin, favori üyelik kuralı ve Özel Sipariş korunur. Özel Sipariş alt menünün üzerinde kalır. Masaüstünde alt menü gizlenir.

## Sıralama
Önerilen (mevcut katalog sırası), fiyat artan/azalan, en yüksek puan, çok satanlar. Fiyatı olmayan ürünler iki fiyat sıralamasında da sona kalır. Puan yalnızca onaylı yorumlardan gelir. Çok satanlar, yönetici tarafından kaydedilen paid/shipped/delivered siparişlerin ürün adetleri toplamıdır; iptaller hariçtir. Shopier otomatik sipariş bağlantısı hâlâ yoktur. Satış kaydı yoksa ürünler mevcut sırasını korur. Sıralama arama ve kategori filtreleriyle birlikte çalışır; yeni sayfa açılışında güncel veriler alınır.

## Google SEO
Canonical ana alan adı https://threedee.site. Dinamik /sitemap.xml ve /robots.txt, görünür ürünler için gerçek HTML bağlantıları, /urun/{id} adreslerinde sunucuda oluşturulan ürün bilgileri, başlık/açıklama, Open Graph ve Product JSON-LD eklenmiştir. Yalnızca mevcut ve onaylanmış gerçek puanlar; gerçek satış fiyatı ve Shopier bağlantısı varsa Offer verisi kullanılır. Fiyatı olmayan tasarımlar için fiyat uydurulmaz. Eski Base64 görsellerin arama sonuçlarındaki görsel desteği için V20'deki görsel taşıma işlemini tamamlayın. Google dizine ekleme ve zengin sonuçlar garanti değildir.
1. https://search.google.com/search-console adresinde Domain (Alan adı) mülkü olarak threedee.site ekleyin.
2. Google'ın verdiği TXT doğrulama kaydını GoDaddy DNS'e ekleyin (mevcut A/CNAME kayıtlarını değiştirmeyin).
3. Doğrulama sonrası Site Haritaları bölümüne sitemap.xml gönderin.
4. URL Denetimi ile ana sayfa ve önemli ürünlerin dizine eklenmesini isteyin. Google'ın tarama süresi değişebilir.

## Bakım modu
Admin > Mağaza Ayarları > Bakım modu: Mağaza açık / Bakım modu açık, isteğe bağlı mesaj, Ayarları kaydet. Ziyaretçilerin mağaza sayfaları 503 ve Retry-After: 600 döndürür. Yönetici oturumu, admin paneli, sağlık kontrolü ve site haritası erişilebilir. Açık mağaza sekmeleri görünürken yaklaşık 15 saniyede bir kontrol eder. Shopier'de daha önce açılmış harici ödeme sayfaları kapatılamaz. Bakım modunu kısa süreli kullanın; uzun süren 503 yanıtları indekslemeyi olumsuz etkileyebilir. Ayar mevcut katalog kaydında saklanır, yeni Supabase tablosu gerekmez.

## Testler
Yerel Node sunucusu HTTP testleri: sitemap, HTML bağlantıları, ürün canonical/JSON-LD, gizli/olmayan ürün adresi, bakım aç/kapat, admin erişimi ve ziyaretçi API engeli. Sıralama ve satış adetleri birim testleri. JavaScript sözdizimi kontrolleri. Tarayıcı navigasyonu ERR_BLOCKED_BY_ADMINISTRATOR nedeniyle tamamlanamadı. Gerçek Render, Supabase, Google Search Console ve telefon testi yapılmadı.
