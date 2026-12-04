# ThreeDee V37 — Yasal metinler ve iletişim

V36 üzerine ZIP içindeki değişen dosyaları aynı yollarla yükleyin. Render deploy ve mevcut Supabase bağlantısı dışında yeni SQL veya ortam değişkeni gerekmez. Paket canlı sisteme yüklenmemiştir.

## Yönetim ve yayın
1. Admin > Sistem > Yasal metinler.
2. Gerçek satıcı/veri sorumlusu adı veya unvanı, işletme adresi, telefon, e-posta, varsa sicil/MERSİS bilgisi, iade adresi, iade kargo firması ve teslimat süresini doldurun. Kamuya açık olması gerekmeyen kimlik numarası ve gizli bilgi girmeyin.
3. Render, Supabase, varsa Resend ve Kartlık Studio dahil hizmet sağlayıcıların veri işleme/aktarım akışlarını, alıcılarını, ülkelerini ve gerçek aktarım dayanaklarını doğrulayın. KVKK madde 9 kapsamındaki yurt dışı aktarım yükümlülüklerinin yerine getirilmesi ayrıca gerekir; metin tek başına bunu sağlamaz. Saklama/imha sürelerini gerçek faaliyetlere göre belirleyin. Bir avukat/uzmanla metinleri işletmeye uyarlayın. Vergi muafiyet belgesi ticari kimlik veya izinlerin yerine geçtiği varsayılmamıştır.
4. Beş metni ayrı ayrı düzenleyin, kontrol kutusunu işaretleyin ve Kaydet ve yayınla'yı seçin. Taslak kaydetme mevcut yayını kaldırır ve yeni site siparişlerini durdurur. Taslak alanlarına girilen kişisel bilgiler halka gösterilmez.
5. Mağaza ayarlarında sipariş alımı ve kargo ücreti de etkin olmalıdır. Yayın öncesi yeni sipariş oluşturulamaz. Üyelik ve mevcut siparişler korunur.

## Sayfalar
/kvkk, /mesafeli-satis-sozlesmesi, /on-bilgilendirme-formu, /iade-kosullari, /iletisim. Alt bilgi bağlantıları, üyelik ve sipariş ekranı bağlantıları eklendi. Sayfalar yazdırılabilir.

## Sipariş
Sepet özeti ve metinler müşteriye sipariş talebi aşamasında gösterilir; ön bilgilendirme ve satış koşulları ayrı onaylanır. Sunucu fiyatı, metin sürümünü ve onayları kontrol eder. Siparişle metinlerin bir kopyası, tarih, alıcı, tutar ve ürün bilgileri saklanır. Hesabım ve admin siparişler sayfasından TXT kopyası indirilebilir. Eski siparişlerde geriye dönük onay kaydı üretilmez. Hesap silme artık mevcut satış kayıtlarını silmez; yasal saklama süresi sonrasında imha süreci işletme tarafından yönetilmelidir.

Mevcut sistem manuel sipariş talebidir; ödeme almaz. Bu aşamadaki kayıt, tamamlanmış ödeme veya kesin sözleşme kabulü değildir. Gerçek sanal POS eklenirken nihai ödeme yükümlülüğü, siparişe özel ön bilgilendirme/sözleşme, kalıcı veri saklayıcısı ile müşteriye iletim (ör. e-posta), ödeme teyidi, sağlayıcı veri aktarımı ve yasal metinler yeniden kontrol edilmelidir. PayTR onayı veya hukukî uygunluk garanti edilmez.

## Kaynaklar
- KVKK Aydınlatma Yükümlülüğü: https://www.kvkk.gov.tr/Icerik/2033/Aydinlatma-Yukumlulugu-
- KVKK Yurt Dışına Aktarım: https://www.kvkk.gov.tr/Icerik/2053/Yurtdisina-Aktarim
- Ticaret Bakanlığı mesafeli sözleşmeler bilgi rehberi: https://tuketici.ticaret.gov.tr/yayinlar/tuketici-bilgi-rehberi/mesafeli-sozlesmeler-hakkinda-bilgilendirme
- 1 Ocak 2026 yürürlük tarihli değişiklik: https://www.lexpera.com.tr/resmi-gazete/metin/mesafeli-sozlesmeler-yonetmeliginde-degisiklik-yapilmasina-dair-yonetmelik-32909
