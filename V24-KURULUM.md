# ThreeDee V24 – Yönetim adresi

V21 + V23 tabanı. V22 kullanılmadı.

1. Eski admin uygulamasında bildirimleri kapat (cihaz başına).
2. ZIP dosyalarını GitHub'daki aynı konumlara yükle.
3. Render > ThreeDee > Environment > Add Environment Variable: `ADMIN_PATH` = `/td-panel-7294` (örnektir, kendi adresini seç). Save Changes ve deploy.
4. Yeni adresten giriş yap. Eski `/admin` ve `/admin.html` özel adres seçildiğinde 404 döner. Değişken boş veya silinmişse `/admin` geri gelir. Geçerli değer: tek parça, 3–64 harf/rakam/tire/alt çizgi; API, urun, images, health ve media ayrılmıştır.
5. Eski PWA kısayolunu kaldır; yeni adresten yeniden yükle, bildirimleri aç ve test et. Adres değiştiğinde eski abonelikleri kullanmaya devam etme. Önceden gönderilmiş bildirimler eski adresi açabilir.

Supabase, admin şifresi, TOTP, üyelikler ve mağaza ayarları değişmez. Bakım modunda yönetici giriş yapınca mağazayı görebilir. V23 bakım ekranında yönetici bağlantısı yoktur. Özel URL bir güvenlik sınırı değildir; şifre ve varsa 2FA kullanılmalıdır.
