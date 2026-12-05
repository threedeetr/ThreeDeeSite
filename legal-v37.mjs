import {preOrderPaymentTerms} from './payment-v45.mjs';
import {createHash,randomUUID} from 'node:crypto';
export const pages={kvkk:'KVKK Aydınlatma Metni',satis:'Mesafeli Satış Sözleşmesi',onbilgi:'Ön Bilgilendirme Formu',iade:'İptal ve İade Koşulları',iletisim:'İletişim Bilgileri',uyelik:'Üyelik Sözleşmesi',cerez:'Çerez Politikası'};
export const paths={kvkk:'/kvkk',satis:'/mesafeli-satis-sozlesmesi',onbilgi:'/on-bilgilendirme-formu',iade:'/iade-kosullari',iletisim:'/iletisim',uyelik:'/uyelik-sozlesmesi',cerez:'/cerez-politikasi'};
const liveNotice='Canlı sayaç: Analitik tercihinden bağımsız olarak açık sayfalara ait rastgele, geçici sayfa kimlikleri ve incelenen ürün bilgisi yalnızca sunucu belleğinde anlık toplamları hesaplamak için kullanılır. Kimlik çerez veya yerel depolamada saklanmaz; sayfa kapandığında sayaçtan çıkar, son iletişimden yaklaşık 20 saniye sonra bellek kaydı sona erer. Bu veriler geçmiş analitik istatistiklerine veya üye hesabına bağlanmaz. Sayım açık sayfaları esas aldığından aynı kişinin birden fazla sekmesi ayrı sayılabilir. Bağlantı ve güvenlik için gerekli ağ işlemleri ayrıca gerçekleşebilir.';
const updateCookieText=text=>text.replace('Kimlik, ziyaret/ürün görüntüleme sayımı ve aktif ziyaretçi sayacı için kullanılır.','Kimlik, geçmiş ziyaret ve ürün görüntüleme istatistikleri için kullanılır.').replace("Canlı oturum bilgisi kısa süreli bellekte kalır. ","");
const withLiveNotice=text=>{const updated=updateCookieText(text);return updated.includes(liveNotice)?updated:updated+"\n\n"+liveNotice;};
export const defaults={kvkk:`1. Veri sorumlusu
Kimlik ve başvuru bilgileri aşağıdaki işletme bilgileri bölümündedir. ThreeDee, internet mağazası kapsamında kişisel verileri işler.

2. İşlenen veriler ve amaçları
Ad, e-posta, telefon, üyelik ve oturum bilgileri; hesap açma, kimlik doğrulama ve müşteri hizmetleri için; teslimat adresi, ürün, sipariş ve ödeme durum bilgileri siparişin yürütülmesi ve teslimat için; müşteri mesajları, yüklenen tasarımlar, yorumlar ve ekleri taleplerin karşılanması için; IP, güvenlik ve ziyaret kayıtları sistem güvenliği, kötüye kullanımın önlenmesi ve mağaza performansının ölçümü için işlenebilir. Kart numarası ve CVV bu sürümde alınmaz.

3. Toplama yöntemi ve hukuki sebepler
Veriler elektronik ortamda üyelik, sepet, sipariş, destek, tasarım ve yorum formları ile oturum ve işlem kayıtlarından elde edilir. Sözleşmenin kurulması veya ifasıyla doğrudan ilgili gerekli veriler Kanun m.5/2-c; kanuni yükümlülükler m.5/2-ç; bir hakkın tesisi, kullanılması veya korunması m.5/2-e; temel haklara zarar vermemek kaydıyla güvenlik ve hizmetin yürütülmesine ilişkin meşru menfaat m.5/2-f kapsamında işlenir. Aydınlatma metni açık rıza değildir.

4. Aktarım
Teslimat için kargo hizmeti sağlayıcılarına, teknik hizmet için barındırma, veri tabanı, e-posta ve tasarım işleme hizmeti sağlayıcılarına; yasal zorunluluk halinde yetkili kurumlara amaçla sınırlı aktarım yapılabilir. Yurt dışı aktarımının varlığı ve hukuki mekanizması işletme tarafından aşağıda açıklanır.

5. Saklama ve haklar
Veriler ilgili mevzuatta öngörülen veya işleme amacı için gerekli süre boyunca saklanır. 6698 sayılı Kanun m.11 uyarınca verilerin işlenip işlenmediğini öğrenme, bilgi isteme, amacı ve amaca uygun kullanımı öğrenme, aktarılan üçüncü kişileri bilme, düzeltme, koşulları varsa silme veya yok etme, bu işlemlerin alıcılara bildirilmesini isteme, münhasıran otomatik analiz sonucu aleyhe çıkan sonuca itiraz ve hukuka aykırı işleme nedeniyle zararın giderilmesini talep etme hakları vardır. Başvurular veri sorumlusunun aşağıdaki iletişim bilgileri üzerinden ilgili başvuru usullerine uygun yapılabilir; en geç 30 gün içinde sonuçlandırılır.`,satis:`1. Taraflar ve konu
Satıcı aşağıda belirtilen işletmedir. Alıcı, sipariş sırasında bilgilerini sağlayan tüketicidir. Sözleşmenin konusu siparişte belirtilen kartlıkların satışı ve teslimidir. Siparişe özgü ürün, adet, fiyat, indirim, kargo, toplam bedel ve alıcı bilgileri sipariş özetiyle birlikte değerlendirilir.

2. Bedel ve ödeme
Gösterilen fiyatlar uygulanabilir vergiler dahil nihai ürün fiyatlarıdır. Kargo ve indirimler siparişten önce ayrıca gösterilir. Mevcut sistem kartla ödeme almaz; müşteri sipariş talebi iletir, mağaza ödeme koşullarını ayrıca bildirir. Bu aşamadaki talep kendi başına ödeme işlemi veya bağlayıcı satış kabulü değildir. Ödeme yükümlülüğü doğuran satış kurulmadan önce nihai koşullar tüketiciye bildirilir ve onayı alınır.

3. Teslimat
Satıcı, kabul edilen siparişi bildirilen süre içinde, alıcının belirttiği adrese teslim eder. Kişiselleştirilmemiş mallarda yasal azami süre 30 gündür. Kişiye özel ürünlerde üretim ve teslim süresi önceden ayrıca belirlenir. İfanın imkânsızlaşması halinde tüketiciye mevzuattaki süre içinde bilgi verilir ve alınan bedel yasal sürede iade edilir.

4. Cayma, iade ve ayıplı mal
Standart ürünlerde tüketici teslimden itibaren 14 gün içinde gerekçe göstermeden cayabilir; teslimden önce de cayma bildirimi yapılabilir. İade koşulları ve taşıyıcı bilgisi aşağıdaki bilgiler ve İptal ve İade Koşulları sayfasında açıklanır. Tüketicinin isteğine göre özel olarak hazırlanan ürünlerde yasal cayma istisnası uygulanabilir; yalnızca 3D baskı ile üretilmiş olmak bu istisna için yeterli değildir. Ayıplı maldan doğan kanuni seçimlik haklar saklıdır.

5. Uyuşmazlıklar ve kayıt
Tüketici, geçerli parasal sınırlar ve görev kuralları çerçevesinde tüketici hakem heyetine veya tüketici mahkemesine başvurabilir; gerekli hallerde dava şartı arabuluculuk uygulanır. Kanundan doğan haklar bu metinle sınırlandırılmaz. Siparişe ait onaylanan metinler ve işlem kayıtları saklanır.`,onbilgi:`Satıcı kimliği, iletişim, teslimat süresi ve iade taşıyıcısı aşağıda yer alır.

Ürünün temel nitelikleri ürün açıklamasında, ürün adı, miktar, birim fiyat, indirim, kargo ve vergiler dahil toplam bedel sipariş özetinde gösterilir. Siparişten önce teslimat adresi ve toplam tutar kontrol edilebilir.

Ödeme yöntemi: Şu an internet üzerinden kart ödemesi alınmaz; sipariş talebinden sonra satıcı ödeme koşullarını bildirir. Bağlayıcı ödeme yükümlülüğü oluşmadan nihai koşullar ayrıca onaylanmalıdır.

Teslimat: Bildirilen süre içinde yapılır; standart mallarda yasal üst sınır 30 gündür. Kişiye özel işlerde süre ve tasarım önceden netleştirilir.

Cayma: Standart ürünlerde teslimden itibaren 14 gün içinde (teslim öncesi de dahil) yazılı veya kalıcı veri saklayıcısı ile cayma bildirilebilir. İade için belirlenen taşıyıcıyla gönderim ücretsizdir. Kişisel ihtiyaçlara göre hazırlanan mallarda mevzuattaki istisna geçerli olabilir. Ayıplı mal hakları saklıdır. İade ve örnek cayma bildirimi için İptal ve İade Koşulları sayfasını inceleyin.

Şikâyetler iletişim kanallarına iletilebilir; görevli tüketici hakem heyeti veya tüketici mahkemesine kanuni usullere göre başvurulabilir.`,iade:`Standart kartlıklar
Teslim tarihinden itibaren 14 gün içinde gerekçe belirtmeden cayma hakkınızı kullanabilirsiniz. Teslim öncesinde de bildiriminizi yapabilirsiniz. Cayma bildiriminizi e-posta veya diğer kalıcı veri saklayıcısı ile aşağıdaki satıcıya yöneltin. Bildirimden sonra ürünü mevzuattaki süre içinde (14 gün) iade edin. Belirtilen taşıyıcıyla iadede ücret tüketiciye yüklenmez. Taşıyıcının bulunduğunuz yerde şubesi yoksa satıcı ürünü ek masraf olmadan aldırır. Yasal koşullara uygun iadede tahsil edilen bedeller, varsa teslimat masrafı dahil, ilgili yasal başlangıç tarihinden itibaren 14 gün içinde kullanılan ödeme aracına uygun şekilde iade edilir.

Kişiye özel tasarımlar
Tüketicinin isteğine veya kişisel ihtiyacına göre gerçekten özelleştirilen mallar yasal cayma istisnası kapsamında olabilir. Standart katalog ürünü sırf sipariş üzerine basıldığı için otomatik olarak iade dışı sayılmaz. Hatalı, ayıplı veya sözleşmeye uygun olmayan ürünlerde yasal haklar devam eder.

İptal ve destek
Ödeme yapılmamış sipariş talebini iletişim kanallarından iptal edebilirsiniz. Ödeme yapılmış işlemlerde kanuni haklarınız geçerlidir. İade adresi ve taşıyıcı aşağıda belirtilmiştir.

Örnek cayma bildirimi (kullanılması zorunlu değildir)
Kime: Satıcı adı ve adresi / e-posta
İşbu bildirimle aşağıdaki malın satışına ilişkin sözleşmeden caydığımı bildiririm.
Sipariş numarası / mal: …
Sipariş ve teslim tarihi: …
Tüketicinin adı ve adresi: …
Tarih: … (kâğıt üzerinde gönderiliyorsa imza).`,iletisim:`Sipariş, kargo, özel tasarım, iade ve kişisel verilerle ilgili başvurularınız için aşağıdaki iletişim bilgilerini kullanabilirsiniz. Mağazanın Özel Sipariş mesajlaşma bölümünden de bize ulaşabilirsiniz.`,uyelik:`1. Taraflar ve kapsam
Bu sözleşme, aşağıda kimliği açıklanan ThreeDee işletmesi ile ücretsiz hesap oluşturan üye arasındaki internet mağazası üyeliğini düzenler. Üyelik tek başına satın alma veya ödeme yükümlülüğü doğurmaz. Satış işlemlerinde ilgili ön bilgilendirme, mesafeli satış ve tüketici mevzuatı uygulanır.

2. Hesap ve güvenlik
Üye doğru ve güncel bilgiler sağlar; hesabının güvenliğini korur, başkasının hesabını izinsiz kullanmaz. Yetkisiz erişim şüphesini iletişim kanallarına bildirir. Mağaza, makul teknik ve idari güvenlik tedbirlerini uygular.

3. Tasarımlar ve içerikler
Üye yalnızca kullanım hakkına sahip olduğu görselleri ve içerikleri yüklemelidir. Üçüncü kişilerin fikri mülkiyet ve kişilik haklarını ihlal eden, hukuka aykırı, tehdit veya taciz içeren içerikler gönderilemez. Üyenin yüklediği tasarımların hakları kendisine veya ilgili hak sahibine aittir. Mağaza, yalnızca talebin incelenmesi, düzenlenmesi, tekliflendirilmesi ve kabul edilen üretimin gerçekleştirilmesi için gerekli ölçüde içeriği kullanabilir. Reklamda veya herkese açık ürün kataloğunda kullanım için ayrıca uygun izin alınır. Yorum ve yorum fotoğrafları, üyeye bildirilen şekilde moderasyon sonrası yayımlanabilir.

4. Hizmet ve içerik yönetimi
Mağaza, somut güvenlik riski, dolandırıcılık veya hukuka aykırı kullanım halinde gerekli ve ölçülü olarak içeriği kaldırabilir veya hesabı askıya alabilir. Uygun olduğu hallerde üye bilgilendirilir ve iletişim kanallarından itiraz edebilir. Mevcut siparişler, ödemeler ve kanuni tüketici hakları saklıdır.

5. Üyeliğin sona ermesi
Üye Hesabım bölümünden hesabını silebilir veya işletmeyle iletişime geçebilir. Açık siparişler tamamlanmadan hesap silme işleminin teknik olarak durdurulması, üyeliği sona erdirme veya kişisel verilerin silinmesini isteme hakkını ortadan kaldırmaz. Kanuni saklama yükümlülüklerine ve hakların korunmasına tabi kayıtlar ilgili süre boyunca saklanabilir.

6. Kişisel veriler ve iletişim
KVKK Aydınlatma Metni ve Çerez Politikası veri işleme faaliyetlerini açıklar. Üyelik sözleşmesi kabulü, reklam izni veya genel kişisel veri açık rızası değildir. Pazarlama iletileri için ayrı ve isteğe bağlı izin alınır; izin vermemek üyeliği engellemez. Sipariş ve hesap güvenliği bildirimleri ayrıdır.

7. Değişiklikler ve uyuşmazlıklar
Esaslı değişiklikler üyelere uygun şekilde bildirilir; geçmişe etkili hak kaybı doğurmaz. Gerektiğinde yeni kabul alınır. Türk hukuku uygulanır. Tüketici, ilgili parasal sınırlar ve görev kurallarına göre tüketici hakem heyetine veya tüketici mahkemesine başvurabilir. Emredici yasal haklar saklıdır.`,cerez:`1. Amaç ve kapsam
ThreeDee, oturum, sepet ve tercihler için birinci taraf çerezler ve tarayıcı depolaması kullanır. Çerez dışındaki benzer depolama teknolojileri de bu açıklama kapsamındadır. Veri sorumlusu ve iletişim bilgileri aşağıdadır; ayrıntılı kişisel veri bilgileri KVKK Aydınlatma Metni'ndedir.

2. Kesinlikle gerekli teknolojiler
• td_customer (çerez): müşteri oturumu ve hesap güvenliği; 7 gün. Oturum kapatıldığında temizlenir. Sözleşmenin ifası ve güvenlik amaçlı gerekli işlemler için kullanılır.
• td_session (çerez): yönetici oturumu ve güvenliği; 8 saat. Yalnızca yönetim paneli oturumu içindir.
• td-cart-v35 (yerel depolama): müşterinin seçtiği ürünler, adet ve sipariş tekrarını önleyen anahtar; sepet tamamlanana, temizlenene veya tarayıcı depolaması silinene kadar saklanabilir.
• td-favorites (eski yerel depolama): varsa eski favorilerin hesaba aktarılması için okunur; tarayıcı temizlenene kadar kalabilir.
• td_cookie_v38 (çerez): analitik tercihini, politika sürümünü ve tercih zamanını hatırlar; en fazla 180 gün. Tercih yönetimi için gereklidir.
Gerekli teknolojiler talep edilen hizmetin çalışması ve güvenliği amacıyla kullanılır; analitik onayına bağlı değildir.

3. İsteğe bağlı analitik
• td-visitor-v7 (yerel depolama): rastgele ziyaretçi kimliği; analitik izni verildiğinde oluşturulur, izin geri alındığında veya sona erdiğinde sonraki sayfa kullanımında kaldırılır. Kimlik, ziyaret/ürün görüntüleme sayımı ve aktif ziyaretçi sayacı için kullanılır. Sunucu istatistiklerinde kimliğin özet değeri tutulur; son 30 günlük istatistikler gösterilir ve eski kayıtlar yeni istatistik yazılırken temizlenir. Canlı oturum bilgisi kısa süreli bellekte kalır. Analitik varsayılan olarak kapalıdır; yalnızca açık seçimle çalışır. Bu sürümde reklam veya üçüncü taraf takip çerezi eklenmemiştir.

4. Tercih yönetimi ve aktarım
Zorunlu olmayan analitiği kabul edebilir veya reddedebilirsiniz; her iki durumda da mağazayı kullanabilirsiniz. Alt bölümdeki Çerez tercihleri bağlantısından tercihinizi istediğiniz zaman değiştirebilirsiniz. Geri alma, önceki hukuka uygun işlemleri geriye dönük etkilemez. Tarayıcı ayarlarından da depolama ve çerezleri temizleyebilirsiniz. Barındırma/veri tabanı sağlayıcılarına ilişkin aktarım bilgileri KVKK Aydınlatma Metni'nde açıklanır. Kanuni başvuru haklarınızı aşağıdaki işletmeye iletebilirsiniz.`};
const fields=['seller','address','email','phone','registry','returnAddress','carrier','deliveryDays','transfer'];
export function legalState(db){const s=db.legalV37||{};return {revision:s.revision||'draft',updatedAt:s.updatedAt||null,published:s.published===true,membershipReady:s.published===true&&typeof s.texts?.uyelik==='string'&&!!s.texts.uyelik.trim(),cookieReady:s.published===true&&typeof s.texts?.cerez==='string'&&!!s.texts.cerez.trim(),info:Object.fromEntries(fields.map(k=>[k,s.info?.[k]||''])),texts:{...defaults,...s.texts,cerez:withLiveNotice(s.texts?.cerez||defaults.cerez)}};}
const fieldLabels={seller:'Satıcı / veri sorumlusu',address:'İşletme adresi',email:'E-posta',phone:'İletişim telefonu',registry:'Sicil / MERSİS',returnAddress:'İade adresi',carrier:'İade kargo firması',deliveryDays:'Teslimat süresi',transfer:'Yurt dışı veri aktarımı'};
export function validateLegal(b,fail){
  if(!b||typeof b!=='object')fail('Geçersiz metin.');
  const info={},texts={};
  for(const k of fields){const v=b.info?.[k];if(typeof v!=='string'||v.length>(k==='transfer'?3000:500))fail(fieldLabels[k]+': alanı veya karakter sınırını kontrol et.');info[k]=v.trim();}
  for(const k of Object.keys(pages)){const v=b.texts?.[k];if(typeof v!=='string'||!v.trim()||v.length>16000)fail(pages[k]+': metin boş olamaz ve en fazla 16000 karakter olabilir.');texts[k]=v.trim();}
  const published=b.published===true;
  if(published){
    const errors=[];
    for(const k of ['seller','address','email','phone','returnAddress','carrier','deliveryDays','transfer'])if(!info[k])errors.push(fieldLabels[k]+' zorunludur.');
    if(info.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email))errors.push('E-posta adresi geçersiz.');
    // Accept common pasted phone separators, without relaxing digit validation.
    if(info.phone){const phone=info.phone.replace(/[\s().\-–—]/g,'');if(!/^\+?\d{10,15}$/.test(phone))errors.push('Telefon numarası 10–15 rakam içermeli (ör. +90 555 123 45 67).');}
    if(info.deliveryDays){const n=Number(info.deliveryDays);if(!Number.isInteger(n)||n<1||n>30)errors.push('Teslimat süresi 1–30 arasında tam sayı olmalı.');}
    if(b.reviewed!==true)errors.push('En alttaki işletme bilgileri ve metinleri kontrol ettim kutusunu işaretle.');
    if(errors.length)fail(errors.join('\n'));
  }
  return {revision:randomUUID(),updatedAt:new Date().toISOString(),published,info,texts};
}
export function infoText(s,key){const i=s.info;const a=[['Satıcı / veri sorumlusu',i.seller],['İşletme adresi',i.address],['E-posta',i.email],['Telefon',i.phone],['Sicil / MERSİS / ilgili işletme bilgileri (varsa)',i.registry]];if(['satis','onbilgi','iade','iletisim'].includes(key))a.push(['İade adresi',i.returnAddress],['İade taşıyıcısı',i.carrier],['Standart teslimat süresi',i.deliveryDays?i.deliveryDays+' gün':'']);if(key==='kvkk')a.push(['Yurt dışı aktarımı ve dayanağı',i.transfer]);return a.filter(([,v])=>v).map(([k,v])=>k+': '+v).join('\n');}
export const marketingText='ThreeDee tarafından e-posta ile kampanya, ürün ve fırsat duyuruları almak istiyorum. İznimi Hesabım bölümünden geri alabilirim. İzin vermek üyelik şartı değildir.';
export function legalPublic(db){const state=legalState(db),s=state.published?state:{...state,info:{},texts:{...defaults,cerez:withLiveNotice(defaults.cerez)}};const documents=Object.fromEntries(Object.keys(pages).map(k=>{const published=s.published&&(k!=='uyelik'||s.membershipReady)&&(k!=='cerez'||s.cookieReady);return [k,{title:pages[k],path:paths[k],published,text:(published?s.texts[k]:(k==='cerez'?withLiveNotice(defaults.cerez):defaults[k]))+'\n\n'+(published?infoText(s,k):'')}];}));const digest=(...v)=>createHash('sha256').update(JSON.stringify(v)).digest('hex');return {revision:s.revision,updatedAt:s.updatedAt,published:s.published,membershipReady:s.membershipReady,cookieReady:s.cookieReady,membershipRevision:digest(documents.uyelik.text,documents.kvkk.text,marketingText),cookieRevision:digest(documents.cerez.text,documents.kvkk.text),marketingText,documents};}
export function membershipAcceptance(db,b,fail){const s=legalPublic(db);if(!s.membershipReady)fail('Üyelik sözleşmesi henüz yayınlanmadı. Daha sonra tekrar dene.',503);if(b.membershipRevision!==s.membershipRevision)fail('Üyelik metinleri güncellendi. Yeniden okuyup onayla.',409);if(b.membershipAccepted!==true)fail('Üyelik sözleşmesini kabul etmelisin.');const at=new Date().toISOString();return {revision:s.membershipRevision,acceptedAt:at,agreement:s.documents.uyelik,notice:s.documents.kvkk,marketing:{allowed:b.marketing===true,initialAllowed:b.marketing===true,at,text:s.marketingText,channel:'email'}};}
export function analyticsAllowed(db,req){const s=legalPublic(db);if(!s.cookieReady)return false;const raw=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('td_cookie_v38='))?.slice(14)||'';const [choice,revision,at]=raw.split('.');const t=Number(at);return choice==='yes'&&revision===s.cookieRevision&&Number.isSafeInteger(t)&&t<=Date.now()&&t>Date.now()-180*86400000;}

export function legalToken(q,revision){return createHash('sha256').update(JSON.stringify({revision,paymentPolicy:'v59-24h-48h',lines:q.lines.map(l=>[l.id,l.name,l.description,l.quantity,l.unit,l.line,...(l.designId?[l.designId,l.quoteRevision]:[])]),subtotal:q.subtotal,discount:q.discount,discountCampaignId:q.discountCampaignId||null,shipping:q.shipping,total:q.total,code:q.code,payment:q.payment})).digest('hex');}
export function orderLegal(db,b,q,u,ship,fail){const s=legalPublic(db);if(!s.published)fail('Yasal metinler henüz yayınlanmadı. Mağazayla iletişime geç.',503);if(b.legalRevision!==s.revision||b.legalToken!==legalToken(q,s.revision))fail('Sipariş veya yasal metinler güncellendi. Tekrar kontrol et.',409);if(b.preInfo!==true||b.saleTerms!==true)fail('Ön bilgilendirme ve satış koşullarını ayrı ayrı onayla.');return {revision:s.revision,acceptedAt:new Date().toISOString(),documents:Object.fromEntries(['kvkk','satis','onbilgi','iade','iletisim'].map(k=>[k,['satis','onbilgi'].includes(k)&&q.payment?{...s.documents[k],text:s.documents[k].text+'\n\n'+preOrderPaymentTerms(q.payment)}:s.documents[k]])),buyer:{name:u.name,email:u.email,delivery:ship},amounts:{lines:q.lines.map(({image,...l})=>l),subtotal:q.subtotal,discount:q.discount,shipping:q.shipping,total:q.total},type:'manual-order-request'};}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function legalHtml(db,key){const s=legalPublic(db),doc=s.documents[key];return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(doc.title)} | ThreeDee</title>${doc.published?'':'<meta name="robots" content="noindex">'}<link rel="stylesheet" href="/legal-v37.css?v=38"></head><body class="legal-page"><header><a href="/" class="legal-brand"><img src="/images/brand-logo.webp" alt="">ThreeDee<span>.</span></a><a href="/">← Mağazaya dön</a></header><main><nav aria-label="Yasal bilgiler">${Object.keys(pages).map(k=>`<a href="${paths[k]}" ${key===k?'aria-current="page"':''}>${pages[k]}</a>`).join('')}</nav><article><h1>${esc(doc.title)}</h1>${doc.published?`<p class="legal-muted">Güncelleme: ${esc(s.updatedAt?.slice(0,10))}</p>`:'<p class="legal-warning">Taslak — işletme bilgileri ve metinler henüz doğrulanıp yayınlanmadı. Bu metin yayınlanana kadar ilgili işlem etkin değildir.</p>'}<div class="legal-text">${esc(doc.text)}</div>${['satis','onbilgi'].includes(key)?'<p class="legal-muted">Siparişe özel tutarlar, ürünler ve alıcı bilgileri sipariş aşamasında gösterilir.</p>':''}<button type="button" class="legal-print" id="legalPrint">Yazdır / PDF olarak kaydet</button></article></main><button type="button" class="legal-print cookie-page-settings" data-cookie-settings>Çerez tercihleri</button><script src="/legal-print-v37.js" defer></script><script type="module" src="/cookie-v38.js?v=40"></script></body></html>`;}
