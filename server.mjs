import {requestedWidth,resizedImage} from './image-variants-v68.mjs';
import {validImageDataUrl} from './image-safety-v64.mjs';
import {publicResponse,visibleCatalogue,isPageRequest} from './http-performance-v62.mjs';
import {lowStockRows,lowStockCrossings,LOW_STOCK} from './order-notices-v61.mjs';
import {auditAction,createAudit,backupKey,createBackup,CORE_RECORDS} from './security-v60.mjs';
import {bankSettings,validateBank,preOrderPaymentTerms} from './payment-v45.mjs';
import {makeSerial,createVersionedStore} from './integrity-v54.mjs';
import {announcementList,publicAnnouncements,adminAnnouncements,validateAnnouncement} from './announcements-v52.mjs';
import {legalState,validateLegal,legalPublic,legalToken,orderLegal,legalHtml,membershipAcceptance,analyticsAllowed,paths as legalPaths} from './legal-v37.mjs';
import {quoteCart} from './commerce-v35.mjs';
import {createCampaignHandler,publicCatalogue} from './campaigns-v25.mjs';
import http from 'node:http';
import {readFile,writeFile,mkdir,rename,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHmac,timingSafeEqual,randomUUID,randomBytes} from 'node:crypto';
import seed from './seed.mjs';
import {sitemap,robots,storefront,maintenancePage,errorPage} from './seo-v21.mjs';
import {createMedia,mediaPattern} from './media-v20.mjs';
import {matchCode} from './totp-v20.mjs';
import {sendResetMail,resetMailReady,sendVerifyMail,sendPaymentMail,sendOrderMail} from './account-mail-v14.mjs';
import {createSupport} from './support.mjs';
import {createPush} from './push.mjs';
import {createFiles} from './files-v7.mjs';
import {createCommunity} from './community-v7.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
// A single URL segment, not an API, product, media or static directory.
const adminSlug=(process.env.ADMIN_PATH||'admin').trim().replace(/^\/+|\/+$/g,'');
if(!/^[a-zA-Z0-9][a-zA-Z0-9_-]{2,63}$/.test(adminSlug)||['api','urun','images','health','media','tasarla','hesabim','kvkk','mesafeli-satis-sozlesmesi','on-bilgilendirme-formu','iade-kosullari','iletisim','uyelik-sozlesmesi','cerez-politikasi'].includes(adminSlug.toLowerCase()))throw Error('ADMIN_PATH tek bir geçerli adres parçası olmalı (ör. /td-panel-7294).');
const adminPath='/'+adminSlug;
const adminManifest=adminPath+'/manifest.webmanifest';
const adminWorker=adminPath+'/sw.js';
const dir=path.resolve(process.env.DATA_DIR||path.join(root,'data')); const file=path.join(dir,'store.json');
const pass=process.env.ADMIN_PASSWORD||''; const secret=process.env.SESSION_SECRET||randomBytes(32).toString('hex');
const adminEnabled=pass.length>=10 && (!process.env.RENDER || (process.env.SESSION_SECRET||'').length>=24);
const sb=(process.env.SUPABASE_URL||'').replace(/\/$/,''); const key=process.env.SUPABASE_SERVICE_ROLE_KEY||''; const remote=!!(sb&&key);
if(!!sb!==!!key) throw Error('Supabase için iki ortam değişkeni de gerekli.');
const endpoint=sb+'/rest/v1/threedee_store';
const headers={apikey:key,...(key.startsWith('sb_secret_')?{}:{Authorization:'Bearer '+key}),'Content-Type':'application/json'};
async function sbreq(url,opts={}){const r=await fetch(url,{...opts,headers:{...headers,...opts.headers},signal:AbortSignal.timeout(15000)});if(!r.ok){const e=Error('Supabase HTTP '+r.status);e.httpStatus=r.status;throw e;}return r;}
// Cached records reject stale writes. Fail closed after a conflict rather than serve stale account state.
let storageStale=false;
const versions=remote?createVersionedStore({request:sbreq,endpoint,onConflict:id=>{storageStale=true;console.error('Depolama sürüm çakışması; güvenli yeniden başlatma gerekli:',id);}}):null;
const catalogRecord=versions?.record('catalog');
// Auxiliary security records must not invalidate the commerce store on a conflict.
const securityVersions=remote?createVersionedStore({request:sbreq,endpoint}):null;
const serializeCommerce=makeSerial();
async function atomicLocal(dest,payload){const tmp=dest+'.'+randomUUID()+'.tmp';await writeFile(tmp,JSON.stringify(payload),{mode:0o600});await rename(tmp,dest);}
let db;if(remote){const stored=await catalogRecord.load();db=stored??structuredClone(seed);if(stored===null)await catalogRecord.save(db);}else{await mkdir(dir,{recursive:true});try{db=JSON.parse(await readFile(file,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;db=structuredClone(seed);await atomicLocal(file,db);}}
// Drop obsolete external storefront fields from loaded catalogue. Next normal save persists the cleanup.
import {stripExternalStoreFields} from './catalog-cleanup-v58.mjs';
stripExternalStoreFields(db);
function assertStorage(){if(storageStale)fail('Depolama çakışması nedeniyle mağaza geçici olarak durduruldu. Lütfen daha sonra tekrar dene.',503);}
async function save(next){assertStorage();if(remote)await catalogRecord.save(next);else await atomicLocal(file,next);}
function mutate(fn){return serializeCommerce(async()=>{assertStorage();const next=structuredClone(db);const result=fn(next);await save(next);db=next;return result;});}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon','.webmanifest':'application/manifest+json; charset=utf-8'};
const totpSecret=(process.env.ADMIN_TOTP_SECRET||'').trim().toUpperCase();
if(totpSecret&&!/^[A-Z2-7]{32}$/.test(totpSecret))throw Error('ADMIN_TOTP_SECRET 32 karakter Base32 olmalı.');
let lastTotp=-1,totpQueue=Promise.resolve();
const hmac=s=>createHmac('sha256',secret).update(s).digest('hex');function safe(a,b){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
const adminSessions=new Map();
const adminToken=req=>(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('td_session='))?.slice(11)||'';
function auth(req){const t=adminToken(req),[exp,nonce,sig,...extra]=t.split('.');return adminEnabled&&extra.length===0&&Number(exp)>Date.now()&&adminSessions.get(t)===Number(exp)&&!!nonce&&!!sig&&safe(hmac(exp+'.'+nonce+(totpSecret?'.'+totpSecret:'')),sig);}
const secure=req=>process.env.RENDER||req.socket.encrypted||req.headers['x-forwarded-proto']==='https';
function cookie(req,value,age){return `td_session=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${secure(req)?'; Secure':''}`;}
function pageError(req,res,status){res.setHeader('X-Robots-Tag','noindex, nofollow');if(status===503)res.setHeader('Retry-After','600');res.writeHead(status,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});return res.end(req.method==='HEAD'?undefined:errorPage(status));}
function json(res,status,data,extra={}){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...extra});res.end(JSON.stringify(data));}
async function body(req){let chunks=[],size=0;for await(const c of req){size+=c.length;if(size>7_100_000){let e=Error('Dosya çok büyük.');e.status=413;throw e;}chunks.push(c);}try{return JSON.parse(Buffer.concat(chunks).toString()||'{}');}catch{let e=Error('Geçersiz JSON.');e.status=400;throw e;}}
function fail(msg,status=400){let e=Error(msg);e.status=status;throw e;}
function str(v,max=200){return String(v??'').trim().slice(0,max);}
function link(v){if(!v)return '';try{let u=new URL(v);if(u.protocol!=='https:'||u.username||u.password)throw 0;return u.href;}catch{fail('Geçerli HTTPS bağlantısı gir.');}}
function product(v,old){let name=str(v.name,100);if(!name)fail('Ürün adı gerekli.');let price=v.price===''||v.price==null?null:Number(v.price);if(price!==null&&(!Number.isFinite(price)||price<=0||price>1e7))fail('Fiyat geçersiz.');let image=str(v.image,1_500_000);if(!/^\/images\/[a-z0-9-]+\.webp$/.test(image)&&!mediaPattern.test(image)&&!/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(image))fail('Ürün görseli gerekli.');let stock=['preview','available','soldout'].includes(v.stock)?v.stock:'preview';if(stock==='available'&&price===null)fail('Satışta ürün için fiyat gerekli.');const stockTotal=v.stockRemaining!==undefined?(v.stockRemaining===''||v.stockRemaining===null?null:Number(v.stockRemaining)+(old?support.stockUsage()[old.id]||0:0)):v.stockTotal===undefined?old?.stockTotal??null:v.stockTotal===''||v.stockTotal===null?null:Number(v.stockTotal);if(v.stockRemaining!==undefined&&v.stockRemaining!==''&&v.stockRemaining!==null&&(!Number.isInteger(Number(v.stockRemaining))||Number(v.stockRemaining)<0)||stockTotal!==null&&(!Number.isInteger(stockTotal)||stockTotal<0||stockTotal>1000000))fail('Stok toplamı geçersiz.');return {id:old?.id||randomUUID(),stockTotal,gallery:old?.gallery||[],material:str(v.material??old?.material,100),capacity:str(v.capacity??old?.capacity,100),dimensions:str(v.dimensions??old?.dimensions,100),dispatch:str(v.dispatch??old?.dispatch,100),name,category:str(v.category,50)||'Diğer',description:str(v.description,1500),color:str(v.color,80),price,stock,image,active:!!v.active,featured:!!v.featured};}
const attempts=new Map(),designLimits=new Map();setInterval(()=>{for(const map of [attempts,designLimits])for(const [k,v] of map)if(v.until<Date.now())map.delete(k);},60000).unref();
// Separate read-only access from writer versions.
function cachedRecord(id){const record=versions?.record(id),dest=path.join(dir,id+'.json');return {load:async()=>{if(remote)return record.load();try{return JSON.parse(await readFile(dest,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;return null;}},save:async payload=>{assertStorage();if(remote)await record.save(payload);else await atomicLocal(dest,payload);}};}
async function readSecurity(id){if(remote)return securityVersions.read(id);try{return JSON.parse(await readFile(path.join(dir,id+'.json'),'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;return null;}}
async function writeSecurity(id,payload){if(remote){const rec=securityVersions.record(id);await rec.load();await rec.save(payload);}else await atomicLocal(path.join(dir,id+'.json'),payload);}
const audit=createAudit({read:()=>readSecurity('admin-audit-v60'),mutate:async fn=>{const id='admin-audit-v60';if(remote){for(let i=0;i<3;i++){const rec=securityVersions.record(id);const old=await rec.load();try{await rec.save(fn(old));return;}catch(e){if(e.status!==503||i===2)throw e;}}}else await writeSecurity(id,fn(await readSecurity(id)));}});
const bk=backupKey(process.env.BACKUP_ENCRYPTION_KEY);const backup=createBackup({key:bk,enabled:remote,readSlot:i=>readSecurity('backup-v60-'+i),writeSlot:(i,p)=>writeSecurity('backup-v60-'+i,p),readCore:async()=>{const read=async()=>{const ids=CORE_RECORDS.map(encodeURIComponent).join(',');const r=await sbreq(endpoint+'?id=in.('+ids+')&select=id,payload,updated_at');const rows=await r.json();if(!Array.isArray(rows))throw Error('backup_failed');return rows.sort((a,b)=>a.id.localeCompare(b.id));};const first=await read(),second=await read();if(JSON.stringify(first.map(x=>[x.id,x.updated_at]))!==JSON.stringify(second.map(x=>[x.id,x.updated_at])))throw Error('backup_inconsistent');return Object.fromEntries(second.map(x=>[x.id,x.payload]));}});
const pushRecord=cachedRecord('push-v3');
const push=await createPush({json,body,fail,auth,load:pushRecord.load,save:pushRecord.save});
async function loadV7(id){if(remote)return versions.read(id);try{return JSON.parse(await readFile(path.join(dir,id+'.json'),'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;return null;}}
async function saveV7(id,payload){assertStorage();const record=cachedRecord(id);await record.load();await record.save(payload);}
const communityRecords=new Map();function communityRecord(id){if(!communityRecords.has(id))communityRecords.set(id,cachedRecord(id));return communityRecords.get(id);}
const media=createMedia({sb,key,headers,dir,fail});
let community;
const files=createFiles({load:loadV7,save:saveV7,fail});
const supportRecord=cachedRecord('support-v2');
const support=await createSupport({json,body,fail,auth,secure,files,products:()=>db.products,quoteCart:(b,usage,ctx)=>quoteCart(db,b,fail,usage,ctx),orderLegal:(b,q,u,ship)=>orderLegal(db,b,q,u,ship,fail),membershipAcceptance:b=>membershipAcceptance(db,b,fail),sendResetMail,resetMailReady,sendVerifyMail,sendPaymentMail,removeReviews:uid=>community.removeUserReviews(uid),onCustomerMessage:push.notifyMessage,onOrderEvents:async events=>{for(const e of events){if(e.admin)await push.notifyEvent(e.kind);if(e.emailAddress)try{await sendOrderMail(e.emailAddress,e);}catch{console.warn('Sipariş e-postası gönderilemedi.');}}},onLowStock:()=>push.notifyEvent('low_stock'),
 load:supportRecord.load,save:supportRecord.save,serialize:serializeCommerce,assertStorage
});
community=await createCommunity({load:id=>communityRecord(id).load(),save:(id,payload)=>communityRecord(id).save(payload),files,json,body,fail,auth,customer:support.customer,needsVerification:support.needsVerification,counts:support.counts,products:()=>db.products});
const totpRecord=cachedRecord('admin-totp-v20');
if(totpSecret){const row=await totpRecord.load();if(row?.last!=null&&row.key===hmac(totpSecret))lastTotp=row.last;}
async function consumeTotp(code){const p=totpQueue.then(async()=>{const step=matchCode(totpSecret,code);if(step===null||step<=lastTotp)return false;await totpRecord.save({key:hmac(totpSecret),last:step});lastTotp=step;return true;});totpQueue=p.catch(()=>{});return p;}
const campaignHandler=createCampaignHandler({getDb:()=>db,mutate,json,body,fail});
async function loadCustomDesigns(){return await loadV7('custom-designs-v26')||{items:[]};}
const designRecord=cachedRecord('custom-designs-v26');
async function saveCustomDesigns(payload){await designRecord.save(payload);}
let designQueue=Promise.resolve();function changeDesigns(fn){const task=designQueue.then(async()=>{assertStorage();const store=await designRecord.load()||{items:[]};const result=fn(store);await saveCustomDesigns(store);return result;});designQueue=task.catch(()=>{});return task;}
function imageDataUrl(v,field='Görsel'){const s=String(v??'');if(s.length>3_000_000)fail(field+' çok büyük.',413);if(!validImageDataUrl(s))fail(field+' geçersiz, bozuk veya çözünürlüğü çok yüksek.');return s;}
function paletteValue(v){const arr=Array.isArray(v)?v.slice(0,4):[]; if(!arr.length) return ['#111111','#ffffff','#ff4d4d','#f0d530']; return arr.map(x=>{const s=String(x||'').trim(); if(!/^#[0-9a-fA-F]{6}$/.test(s)) fail('Renk paleti geçersiz.'); return s.toLowerCase();});}

const server=http.createServer(async(req,res)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');if(secure(req))res.setHeader('Strict-Transport-Security','max-age=31536000');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Frame-Options','DENY');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
try{let u=new URL(req.url,'http://localhost'), p=u.pathname,m=req.method;assertStorage();
const maintenance=db.settings.maintenanceMode===true;
const isAdmin=auth(req);const action=auditAction(p,m,isAdmin);if(action)res.once('finish',()=>{void audit.append(action,m,res.statusCode);});
if(p==='/robots.txt'||p==='/sitemap.xml'){const content=p==='/robots.txt'?robots:sitemap(db.products);res.writeHead(200,{'Content-Type':p==='/robots.txt'?'text/plain; charset=utf-8':'application/xml; charset=utf-8','Cache-Control':'no-cache'});return res.end(m==='HEAD'?undefined:content);}
if(p==='/api/maintenance-status'&&m==='GET')return json(res,200,{active:maintenance&&!isAdmin});
const adminPage=p===adminPath||p===adminPath+'/';
const studioPage=p===adminPath+'/studio';
if(studioPage&&!isAdmin)fail('Yönetici girişi gerekli.',401);
const manifestPage=p===adminManifest||(adminPath==='/admin'&&p==='/admin.webmanifest');
const workerPage=p===adminWorker||(adminPath==='/admin'&&p==='/admin-sw.js');
if(adminPage||studioPage||manifestPage||workerPage||p.startsWith('/api/'))res.setHeader('X-Robots-Tag','noindex, nofollow');
// Keep admin HTML and PWA templates inaccessible as ordinary static files.
if(adminPath!=='/admin'&&(p==='/admin'||p==='/admin/'||p.startsWith('/admin/')||p==='/admin.html'||p==='/admin.webmanifest'||p==='/admin-sw.js'))return json(res,404,{error:'Sayfa bulunamadı.'});
if(maintenance&&!isAdmin){if(p.startsWith('/api/')&&!['/api/login','/api/login-options','/api/logout'].includes(p))return json(res,503,{error:'Mağaza geçici olarak bakımda.'},{'Retry-After':'600'});if(p==='/'||decodeURIComponent(p)==='/index.html'||p.startsWith('/urun/')||p==='/tasarla'||p==='/tasarla/'||decodeURIComponent(p)==='/customizer.html'){res.writeHead(503,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Retry-After':'600'});return res.end(m==='HEAD'?undefined:maintenancePage(db.settings.maintenanceMessage));}}
if(mediaPattern.test(p)&&['GET','HEAD'].includes(m)){const visible=db.products.some(x=>x.active&&(x.image===p||(x.gallery||[]).includes(p)));if(!visible&&!auth(req)&&!support.canViewOrderImage(req,p))fail('Görsel bulunamadı.',404);return await media.serve(req,res,p,visible,requestedWidth(u.searchParams));}
if(p==='/health')return json(res,200,{ok:true});
if(p.startsWith('/api/')){
if(!['GET','HEAD'].includes(m)){if(req.headers['sec-fetch-site']==='cross-site')fail('İstek reddedildi.',403);if(req.headers.origin){let origin;try{origin=new URL(req.headers.origin);}catch{fail('İstek reddedildi.',403);}if(origin.host!==req.headers.host||origin.protocol!==(secure(req)?'https:':'http:'))fail('İstek reddedildi.',403);}if(!String(req.headers['content-type']||'').includes('application/json'))fail('JSON gerekli.',415);}
if(m==='POST'&&p==='/api/community/event'&&!analyticsAllowed(db,req))return json(res,403,{error:'Analitik izni gerekli.'});
if(await community(req,res,p,m))return;
if(await push.handle(req,res,p,m))return;
if(await support(req,res,p,m))return;
if(p==='/api/announcements'&&m==='GET')return json(res,200,{items:publicAnnouncements(db)});
if(p==='/api/legal'&&m==='GET')return json(res,200,legalPublic(db));
if(p==='/api/cart/quote'&&m==='POST'){const q=quoteCart(db,await body(req),fail,support.stockUsage(),support.campaignContext(req)),l=legalState(db);const {payment,paymentTerms,...publicQuote}=q;return json(res,200,{...publicQuote,payment:payment?{method:payment.method}:null,paymentTerms:preOrderPaymentTerms(payment),legalReady:l.published,ready:q.ready&&l.published,legalRevision:l.revision,legalToken:legalToken(q,l.revision)});}
if(p==='/api/catalog'&&m==='GET'){const pub=visibleCatalogue(publicCatalogue(db),support.stockUsage());const payload={settings:db.settings,products:pub.products.map(({stockTotal,...p})=>p),campaigns:pub.publicCampaigns,salesCounts:support.salesCounts(),ratings:community.ratings()};return await publicResponse(req,res,JSON.stringify(payload),{type:'application/json; charset=utf-8',cache:'no-store'});}
if(p==='/api/login-options'&&m==='GET')return json(res,200,{totp:!!totpSecret});
if(p==='/api/custom-designs/mine'&&m==='GET'){const u=support.customer(req);if(!u)fail('Giriş yap.',401);const store=await loadCustomDesigns();return json(res,200,{items:(store.items||[]).filter(x=>x.uid===u.id).map(({id,title,status,createdAt,updatedAt})=>({id,title,status,createdAt,updatedAt}))});}
if(p==='/api/custom-designs/public'&&m==='POST'){if(!support.customer(req))fail('Tasarım göndermek için hesabına giriş yap.',401);const b=await body(req);const member=support.customer(req);if(!member)fail('Oturumun sona erdi. Tekrar giriş yap.',401); const record={uid:member.id,id:randomUUID().slice(0,8).toUpperCase(),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),status:'new',name:str(member.name,80),email:str(member.email,254),phone:str(member.phone,30),title:str(b.title,120)||'Özel kartlık tasarımı',note:str(b.note,1200),palette:paletteValue(b.palette),sourceImage:imageDataUrl(b.sourceImage,'Kaynak görsel'),processedImage:imageDataUrl(b.processedImage,'İşlenmiş önizleme'),adminNote:''}; if(!record.name) fail('Ad soyad gerekli.'); if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) fail('Geçerli e-posta gir.'); await changeDesigns(store=>{if(support.customer(req)?.id!==member.id)fail('Oturumun sona erdi. Tekrar giriş yap.',401);let rate=designLimits.get(member.id);if(!rate||rate.until<Date.now())rate={count:0,until:Date.now()+600000};if(rate.count>=5)fail('10 dakikada en fazla 5 tasarım gönderebilirsin.',429);rate.count++;designLimits.set(member.id,rate);store.items.unshift(record);}); return json(res,201,{ok:true,id:record.id});}
if(p==='/api/login'&&m==='POST'){if(!adminEnabled)fail('Admin ortam değişkenleri ayarlanmamış.',503);const ip=req.socket.remoteAddress||'unknown';let a=attempts.get(ip)||{count:0,until:Date.now()+600000};if(a.until<Date.now())a={count:0,until:Date.now()+600000};if(a.count>=8)fail('Çok fazla giriş denemesi. 10 dakika sonra tekrar dene.',429);let b=await body(req);if(!safe(hmac(String(b.password||'')),hmac(pass))){a.count++;attempts.set(ip,a);fail('Şifre yanlış.',401);}if(totpSecret&&!(await consumeTotp(b.otp))){a.count++;attempts.set(ip,a);fail('Doğrulama kodu yanlış veya kullanılmış.',401);}attempts.delete(ip);const exp=Date.now()+8*3600000,base=exp+'.'+randomBytes(12).toString('hex'),token=base+'.'+hmac(base+(totpSecret?'.'+totpSecret:''));for(const [t,until] of adminSessions)if(until<=Date.now())adminSessions.delete(t);while(adminSessions.size>=20)adminSessions.delete(adminSessions.keys().next().value);adminSessions.set(token,exp);return json(res,200,{ok:true},{'Set-Cookie':cookie(req,token,28800)});}
if(p==='/api/logout'&&m==='POST'){adminSessions.delete(adminToken(req));return json(res,200,{ok:true},{'Set-Cookie':cookie(req,'',0)});}
if(!auth(req))fail('Giriş yapmalısın.',401);
if(p==='/api/admin/low-stock'&&m==='GET')return json(res,200,{threshold:LOW_STOCK,items:lowStockRows(db.products,support.stockUsage())});
if(p==='/api/admin/security/status'&&m==='GET'){const [history,backups]=await Promise.all([audit.list(),backup.status()]);return json(res,200,{totp:!!totpSecret,history,backups,remote});}
if(p==='/api/admin/security/backup'&&m==='POST'){const result=await backup.run();return json(res,result.ok?200:503,result);}
const backupDownload=p.match(/^\/api\/admin\/security\/backup\/([0-6])$/);if(backupDownload&&m==='GET'){const row=await backup.download(Number(backupDownload[1]));if(!row)fail('Yedek bulunamadı.',404);res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="threedee-core-'+row.day+'.encrypted.json"','Cache-Control':'no-store'});return res.end(JSON.stringify(row));}
if(p==='/api/admin/announcements'&&m==='GET')return json(res,200,{items:adminAnnouncements(db)});
if(p==='/api/admin/announcements'&&m==='POST'){const b=await body(req);const id=randomUUID();await mutate(d=>{const items=announcementList(d);if(items.length>=50)fail('En fazla 50 duyuru saklanabilir. Eskilerini sil.');d.announcementsV52=[validateAnnouncement(b,null,id,fail),...items];});return json(res,201,{items:adminAnnouncements(db)});}
const announcementMatch=p.match(/^\/api\/admin\/announcements\/([a-zA-Z0-9-]{1,80})$/);
if(announcementMatch&&['PUT','DELETE'].includes(m)){const b=await body(req);await mutate(d=>{const items=announcementList(d),i=items.findIndex(a=>a.id===announcementMatch[1]);if(i<0)fail('Duyuru bulunamadı.',404);if(m==='DELETE')d.announcementsV52=items.filter((_,j)=>j!==i);else d.announcementsV52=items.map((a,j)=>j===i?validateAnnouncement(b,a,a.id,fail):a);});return json(res,200,{items:adminAnnouncements(db)});}
if(p==='/api/admin/payment'&&m==='GET')return json(res,200,bankSettings(db));
if(p==='/api/admin/payment'&&m==='PUT'){const next=validateBank(await body(req),fail);await mutate(d=>{d.paymentV45=next;});return json(res,200,bankSettings(db));}
if(p==='/api/admin/legal'&&m==='GET')return json(res,200,legalState(db));
if(p==='/api/admin/legal'&&m==='PUT'){const next=validateLegal(await body(req),fail);await mutate(d=>{d.legalV37=next;});return json(res,200,legalState(db));}
if(await campaignHandler(req,res,p,m))return;
if(p==='/api/custom-designs'&&m==='GET'){const store=await loadCustomDesigns(); return json(res,200,{items:store.items||[]});}
if(p==='/api/custom-designs/studio-link'&&m==='GET')return json(res,200,{path:adminPath+'/studio',adminPath});
let customMatch=p.match(/^\/api\/custom-designs\/([A-Z0-9-]+)$/);
if(customMatch&&m==='GET'){const store=await loadCustomDesigns();const item=store.items.find(x=>x.id===customMatch[1]);if(!item)fail('Tasarım kaydı bulunamadı.',404);return json(res,200,{item,adminPath,studioPath:adminPath+'/studio'});}
if(customMatch&&m==='PUT'){const b=await body(req); const status=['new','review','quoted','approved','production','done','rejected'].includes(String(b.status||''))?String(b.status):'new'; const adminNote=str(b.adminNote,2000); await changeDesigns(store=>{const item=store.items.find(x=>x.id===customMatch[1]);if(!item)fail('Tasarım kaydı bulunamadı.',404);item.status=status;item.adminNote=adminNote;item.updatedAt=new Date().toISOString();});return json(res,200,{ok:true});}
let customDesignMatch=p.match(/^\/api\/custom-designs\/([A-Z0-9-]+)\/design$/);
if(customDesignMatch&&m==='PUT'){const b=await body(req); await changeDesigns(store=>{const item=store.items.find(x=>x.id===customDesignMatch[1]); if(!item) fail('Tasarım kaydı bulunamadı.',404); const revised=imageDataUrl(b.sourceImage,'Düzenlenmiş görsel'); const revisedPalette=paletteValue(b.palette); item.adminImage=revised;item.adminPalette=revisedPalette; if(b.title!==undefined) item.title=str(b.title,120)||item.title; item.updatedAt=new Date().toISOString();});return json(res,200,{ok:true});}
if(customMatch&&m==='DELETE'){await changeDesigns(store=>{const before=store.items.length;store.items=store.items.filter(x=>x.id!==customMatch[1]);if(store.items.length===before)fail('Tasarım kaydı bulunamadı.',404);}); return json(res,200,{ok:true});}
if(p==='/api/custom-designs/export'&&m==='POST'){
const b=await body(req), colors=Array.isArray(b.colors)?b.colors.map(c=>String(c).toLowerCase()):[];
if(colors.length!==4||new Set(colors).size!==4||colors.some(c=>!/^#[0-9a-f]{6}$/.test(c)))fail('Dört farklı filament rengi seç.');
if(typeof b.image!=='string'||b.image.length>2_700_000||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(b.image))fail('Geçerli PNG renk haritası gerekli.');
const name=str(b.name,60)||'Kartlik';let result;
try{result=await fetch('https://kartlik-studio.onrender.com/api/export',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image:b.image,colors,name}),redirect:'error',signal:AbortSignal.timeout(180000)});}catch{fail('Kartlık Studio sunucusuna ulaşılamadı. Hizmet uyku modunda olabilir; tekrar dene.',502);}
if(!result.ok){let message='Kartlık Studio HTTP '+result.status;try{const e=await result.json();if(typeof e.detail==='string')message=e.detail.slice(0,500);}catch{}fail(message,result.status===503?503:422);}
if(!(result.headers.get('content-type')||'').includes('model/3mf'))fail('Kartlık Studio geçerli 3MF döndürmedi.',502);
const reader=result.body.getReader();let chunks=[],size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>32_000_000){await reader.cancel();fail('3MF dosyası çok büyük. Detay seviyesini azalt.',502);}chunks.push(Buffer.from(value));}const output=Buffer.concat(chunks);if(output.length<22||output.readUInt32LE(0)!==0x04034b50)fail('3MF paketi geçersiz.',502);
res.writeHead(200,{'Content-Type':'model/3mf','Content-Disposition':'attachment; filename="kartlik.3mf"','Cache-Control':'no-store','Content-Length':output.length});return res.end(output);
}
if(p==='/api/admin'&&m==='GET')return json(res,200,{...db,stockUsage:support.stockUsage(),storage:remote?'Supabase':'Yerel dosya'});
if(p==='/api/media-migrate'&&m==='POST'){const target=db.products.find(x=>x.image.startsWith('data:image/'));if(!target)return json(res,200,{remaining:0});const old=target.image,newImage=await media.put(old);await mutate(d=>{const x=d.products.find(x=>x.id===target.id);if(x?.image===old)x.image=newImage;});return json(res,200,{remaining:db.products.filter(x=>x.image.startsWith('data:image/')).length});}
async function galleryFor(b,old){if(b.gallery===undefined)return old?.gallery||[];if(!Array.isArray(b.gallery)||b.gallery.length>4)fail('En fazla 4 ek fotoğraf.');const result=[];for(const image of b.gallery){if(typeof image!=='string'||image.length>1200000)fail('Ek fotoğraf geçersiz.');if((old?.gallery||[]).includes(image)){result.push(image);continue;}if(!/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(image))fail('Ek fotoğraf yükle.');result.push(await media.put(image));}return result;}
if(p==='/api/products'&&m==='POST'){let b=await body(req);let x=product(b);x.image=await media.put(x.image);x.gallery=await galleryFor(b);if(mediaPattern.test(b.image)&&!db.products.some(y=>y.image===b.image))fail('Görsel bulunamadı.');const before=lowStockRows(db.products,support.stockUsage());await mutate(d=>{d.products.unshift(x);});if(lowStockCrossings(before,lowStockRows(db.products,support.stockUsage())).length)void push.notifyEvent('low_stock').catch(()=>{});return json(res,201,x);}
let match=p.match(/^\/api\/products\/([a-z0-9-]+)$/);if(match&&m==='PUT'){let b=await body(req);const old=db.products.find(y=>y.id===match[1]);if(!old)fail('Ürün bulunamadı.',404);const candidate=product(b,old);candidate.image=await media.put(candidate.image);candidate.gallery=await galleryFor(b,old);if(mediaPattern.test(b.image)&&!db.products.some(y=>y.image===b.image))fail('Görsel bulunamadı.');const before=lowStockRows(db.products,support.stockUsage());let x=await mutate(d=>{let i=d.products.findIndex(y=>y.id===match[1]);if(i<0)fail('Ürün bulunamadı.',404);if(JSON.stringify(d.products[i])!==JSON.stringify(old))fail('Ürün başka bir işlemde güncellendi. Yenileyip tekrar dene.',409);candidate.stockTotal=product(b,d.products[i]).stockTotal;return d.products[i]=candidate;});if(lowStockCrossings(before,lowStockRows(db.products,support.stockUsage())).length)void push.notifyEvent('low_stock').catch(()=>{});return json(res,200,x);}
if(match&&m==='DELETE'){await mutate(d=>{d.products=d.products.filter(x=>x.id!==match[1]);});return json(res,200,{ok:true});}
if(p==='/api/settings'&&m==='PUT'){let b=await body(req);let x={brand:str(b.brand,40)||'ThreeDee',headline:str(b.headline,100),subtitle:str(b.subtitle,300),announcement:str(b.announcement,100),instagram:link(b.instagram),contact:str(b.contact,150)};await mutate(d=>{const id=b.posProductId===undefined?String(d.settings.posProductId||''):str(b.posProductId,100);if(id && !d.products.some(p=>p.id===id&&p.active)){if(b.posProductId!==undefined)fail('POS için mağazada görünür bir kartlık seç.');x.posProductId='';}else x.posProductId=id;if(b.maintenanceMode!==undefined)x.maintenanceMode=b.maintenanceMode===true||b.maintenanceMode==='true';if(b.maintenanceMessage!==undefined)x.maintenanceMessage=str(b.maintenanceMessage,300);if(b.shippingFee!==undefined){const fee=b.shippingFee===''?null:Number(b.shippingFee);if(fee!==null&&(!Number.isFinite(fee)||fee<0||fee>10000))fail('Kargo ücreti geçersiz.');x.shippingFee=fee;}if(b.nativeOrdersEnabled!==undefined)x.nativeOrdersEnabled=b.nativeOrdersEnabled===true||b.nativeOrdersEnabled==='true';if((x.nativeOrdersEnabled??d.settings.nativeOrdersEnabled)===true&&(Object.hasOwn(x,'shippingFee')?x.shippingFee:d.settings.shippingFee)==null)fail('Siparişleri açmadan kargo ücretini belirle.');d.settings={...d.settings,...x};});return json(res,200,db.settings);}
return json(res,404,{error:'Bulunamadı.'});}
if(m!=='GET'&&m!=='HEAD')return json(res,405,{error:'İzin yok.'});
const legalKey=Object.keys(legalPaths).find(k=>legalPaths[k]===p.replace(/\/$/,''));if(legalKey){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});return res.end(m==='HEAD'?undefined:legalHtml(db,legalKey));}
const productPage=p.match(/^\/urun\/([a-z0-9-]+)\/?$/);if(p.startsWith('/urun/')&&(!productPage||!db.products.some(x=>x.active&&x.id===productPage[1])))return pageError(req,res,404);
if(manifestPage){const manifest=JSON.parse(await readFile(path.join(root,'public','admin.webmanifest'),'utf8'));manifest.id=adminPath;manifest.start_url=adminPath;manifest.scope=adminPath;res.writeHead(200,{'Content-Type':'application/manifest+json; charset=utf-8','Cache-Control':'no-store'});return res.end(m==='HEAD'?undefined:JSON.stringify(manifest));}
if(workerPage){const worker=await readFile(path.join(root,'public','admin-sw.js'),'utf8');res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store','Service-Worker-Allowed':adminPath});return res.end(m==='HEAD'?undefined:worker);}
const accountPage=p==='/hesabim'||p==='/hesabim/';
const customizerPage=p==='/tasarla'||p==='/tasarla/';
let name=p==='/'||productPage||accountPage?'index.html':adminPage?'admin.html':studioPage?'production-v30.html':customizerPage?'customizer.html':decodeURIComponent(p).slice(1);let publicRoot=path.join(root,'public'),target=path.resolve(publicRoot,name);if(!target.startsWith(publicRoot+path.sep))fail('İzin yok.',403);if(target===path.join(publicRoot,'customizer.html')){if(maintenance&&!isAdmin){res.writeHead(503,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Retry-After':'600'});return res.end(m==='HEAD'?undefined:maintenancePage(db.settings.maintenanceMessage));}if(u.searchParams.has('adminEdit')&&!isAdmin)fail('Yönetici girişi gerekli.',401);if(!isAdmin&&!support.customer(req)){res.writeHead(302,{'Location':'/?tasarim=1','Cache-Control':'no-store'});return res.end();}res.setHeader('X-Robots-Tag','noindex, nofollow');}if(target===path.join(publicRoot,'production-v30.html')&&!studioPage)fail('Sayfa bulunamadı.',404);if(['admin.html','admin.webmanifest','admin-sw.js'].some(f=>target===path.join(publicRoot,f))&&!adminPage)return json(res,404,{error:'Sayfa bulunamadı.'});try{let s=await stat(target);if(!s.isFile())fail('Sayfa bulunamadı.',404);let data=await readFile(target);if(adminPage){data=Buffer.from(data.toString().replace('href="/admin.webmanifest"','href="'+adminManifest+'"'));}if(target===path.join(publicRoot,'index.html')){if(maintenance&&!isAdmin){res.writeHead(503,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Retry-After':'600'});return res.end(m==='HEAD'?undefined:maintenancePage(db.settings.maintenanceMessage));}await support.sweepReservations();const pub=visibleCatalogue(publicCatalogue(db),support.stockUsage());const pr=productPage?pub.products.find(x=>x.id===productPage[1]):null;let html=storefront(data.toString(),pub,pr,community.ratings());if(productPage)html=html.replace('<body>','<body class="td-product-page">').replace(/href="#(collection|about|siteReviews)"/g,'href="/#$1"');if(accountPage){res.setHeader('X-Robots-Tag','noindex, nofollow');html=html.replace('<body>','<body class="td-account-page">').replace(/<title>[^<]*<\/title>/,'<title>Hesabım | ThreeDee</title>').replace(/<dialog id="accountPanel"[^>]*>([\s\S]*?)<\/dialog>/, '<section id="accountPanel" class="account-page" aria-label="Hesabım" hidden>$1</section>').replace(/href="#(collection|about|siteReviews)"/g,'href="/#$1"').replace('id="accountClose" aria-label="Kapat"','id="accountClose" aria-label="Mağazaya dön"').replace(/<link rel="canonical"[^>]*>/,'<link rel="canonical" href="https://threedee.site/hesabim">');}data=Buffer.from(html);}const privatePage=adminPage||studioPage||customizerPage||accountPage||name==='admin.html'||name==='production-v30.html'||name==='customizer.html';let type=mime[path.extname(target)]||'application/octet-stream';if(name.startsWith('images/')&&/^images\/[a-zA-Z0-9_-]+\.(webp|png|jpe?g)$/.test(name)){const variant=await resizedImage(data,type,requestedWidth(u.searchParams));data=variant.bytes;type=variant.type;}if(privatePage){res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});return res.end(m==='HEAD'?undefined:data);}return await publicResponse(req,res,data,{type,cache:name.startsWith('images/')?'public, max-age=86400':'no-cache',etag:name!=='index.html'});}catch(e){if(e.code==='ENOENT'||e.code==='ENOTDIR'||e.status===404){if(isPageRequest(req,p))return pageError(req,res,404);return json(res,404,{error:'Sayfa bulunamadı.'});}throw e;}
}catch(e){if(!e.status)console.error(e);if(!res.headersSent){const status=e.status||500;let pathname='';try{pathname=new URL(req.url,'http://localhost').pathname;}catch{}if([404,500,503].includes(status)&&isPageRequest(req,pathname))return pageError(req,res,status);return json(res,status,{error:e.status?e.message:'Sunucu işlemi tamamlanamadı.'});}else res.end();}});
if(remote&&bk){const run=()=>void backup.run().then(r=>{if(!r.ok)console.warn('Şifreli yedek alınamadı:',r.reason);});setTimeout(run,15000).unref();setInterval(run,3600000).unref();}
const reservationTimer=setInterval(()=>void support.sweepReservations().catch(()=>console.warn('Rezervasyon denetimi başarısız.')),60000);reservationTimer.unref();
server.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('ThreeDee hazır. Port:',server.address().port,'Depolama:',remote?'Supabase':'yerel','Admin:',adminEnabled?'aktif':'kapalı'));

