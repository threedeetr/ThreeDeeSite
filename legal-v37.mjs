import {createHash,randomUUID} from 'node:crypto';
export const pages={kvkk:'KVKK Aydınlatma Metni',satis:'Mesafeli Satış Sözleşmesi',onbilgi:'Ön Bilgilendirme Formu',iade:'İptal ve İade Koşulları',iletisim:'İletişim Bilgileri'};
export const paths={kvkk:'/kvkk',satis:'/mesafeli-satis-sozlesmesi',onbilgi:'/on-bilgilendirme-formu',iade:'/iade-kosullari',iletisim:'/iletisim'};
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
Tarih: … (kâğıt üzerinde gönderiliyorsa imza).`,iletisim:`Sipariş, kargo, özel tasarım, iade ve kişisel verilerle ilgili başvurularınız için aşağıdaki iletişim bilgilerini kullanabilirsiniz. Mağazanın Özel Sipariş mesajlaşma bölümünden de bize ulaşabilirsiniz.`};
const fields=['seller','address','email','phone','registry','returnAddress','carrier','deliveryDays','transfer'];
export function legalState(db){const s=db.legalV37||{};return {revision:s.revision||'draft',updatedAt:s.updatedAt||null,published:s.published===true,info:Object.fromEntries(fields.map(k=>[k,s.info?.[k]||''])),texts:{...defaults,...s.texts}};}
export function validateLegal(b,fail){if(!b||typeof b!=='object')fail('Geçersiz metin.');const info={};for(const k of fields){const v=b.info?.[k];if(typeof v!=='string'||v.length>(k==='transfer'?3000:500))fail('İşletme bilgilerini kontrol et.');info[k]=v.trim();}const texts={};for(const k of Object.keys(pages)){const v=b.texts?.[k];if(typeof v!=='string'||!v.trim()||v.length>16000)fail('Her metin 1–16000 karakter olmalı.');texts[k]=v.trim();}const published=b.published===true;if(published){if(b.reviewed!==true)fail('Metinleri ve işletme bilgilerini doğruladığını onayla.');for(const k of ['seller','address','email','phone','returnAddress','carrier','deliveryDays','transfer'])if(!info[k])fail('Yayınlamadan önce tüm zorunlu işletme bilgilerini doldur.');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email)||!/^\+?[\d ()-]{10,30}$/.test(info.phone))fail('Geçerli e-posta ve telefon gir.');const n=Number(info.deliveryDays);if(!Number.isInteger(n)||n<1||n>30)fail('Standart teslimat süresi 1–30 gün olmalı.');}return {revision:randomUUID(),updatedAt:new Date().toISOString(),published,info,texts};}
export function infoText(s,key){const i=s.info;const a=[['Satıcı / veri sorumlusu',i.seller],['İşletme adresi',i.address],['E-posta',i.email],['Telefon',i.phone],['Sicil / MERSİS / ilgili işletme bilgileri (varsa)',i.registry]];if(['satis','onbilgi','iade','iletisim'].includes(key))a.push(['İade adresi',i.returnAddress],['İade taşıyıcısı',i.carrier],['Standart teslimat süresi',i.deliveryDays?i.deliveryDays+' gün':'']);if(key==='kvkk')a.push(['Yurt dışı aktarımı ve dayanağı',i.transfer]);return a.filter(([,v])=>v).map(([k,v])=>k+': '+v).join('\n');}
export function legalPublic(db){const state=legalState(db),s=state.published?state:{...state,info:{},texts:defaults};return {revision:s.revision,updatedAt:s.updatedAt,published:s.published,documents:Object.fromEntries(Object.keys(pages).map(k=>[k,{title:pages[k],path:paths[k],text:s.texts[k]+'\n\n'+infoText(s,k)}]))};}
export function legalToken(q,revision){return createHash('sha256').update(JSON.stringify({revision,lines:q.lines.map(l=>[l.id,l.name,l.description,l.quantity,l.unit,l.line]),subtotal:q.subtotal,discount:q.discount,shipping:q.shipping,total:q.total,code:q.code})).digest('hex');}
export function orderLegal(db,b,q,u,ship,fail){const s=legalPublic(db);if(!s.published)fail('Yasal metinler henüz yayınlanmadı. Mağazayla iletişime geç.',503);if(b.legalRevision!==s.revision||b.legalToken!==legalToken(q,s.revision))fail('Sipariş veya yasal metinler güncellendi. Tekrar kontrol et.',409);if(b.preInfo!==true||b.saleTerms!==true)fail('Ön bilgilendirme ve satış koşullarını ayrı ayrı onayla.');return {revision:s.revision,acceptedAt:new Date().toISOString(),documents:s.documents,buyer:{name:u.name,email:u.email,delivery:ship},amounts:{lines:q.lines.map(({image,...l})=>l),subtotal:q.subtotal,discount:q.discount,shipping:q.shipping,total:q.total},type:'manual-order-request'};}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function legalHtml(db,key){const s=legalPublic(db),doc=s.documents[key];return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(doc.title)} | ThreeDee</title>${s.published?'':'<meta name="robots" content="noindex">'}<link rel="stylesheet" href="/legal-v37.css?v=37"></head><body class="legal-page"><header><a href="/" class="legal-brand"><img src="/images/brand-logo.webp" alt="">ThreeDee<span>.</span></a><a href="/">← Mağazaya dön</a></header><main><nav aria-label="Yasal bilgiler">${Object.keys(pages).map(k=>`<a href="${paths[k]}" ${key===k?'aria-current="page"':''}>${pages[k]}</a>`).join('')}</nav><article><h1>${esc(doc.title)}</h1>${s.published?`<p class="legal-muted">Güncelleme: ${esc(s.updatedAt?.slice(0,10))}</p>`:'<p class="legal-warning">Taslak — işletme bilgileri ve metinler henüz doğrulanıp yayınlanmadı. Sipariş alımı bu işlem tamamlanana kadar kapalıdır.</p>'}<div class="legal-text">${esc(doc.text)}</div>${['satis','onbilgi'].includes(key)?'<p class="legal-muted">Siparişe özel tutarlar, ürünler ve alıcı bilgileri sipariş aşamasında gösterilir.</p>':''}<button type="button" class="legal-print" id="legalPrint">Yazdır / PDF olarak kaydet</button></article></main><script src="/legal-print-v37.js" defer></script></body></html>`;}
