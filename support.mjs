import {delivery,orderStatuses} from './commerce-v35.mjs';
import {randomUUID,randomBytes,createHash,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
const derive=promisify(scrypt), hash=s=>createHash('sha256').update(s).digest('hex');
export async function createSupport({load,save,json,body,fail,auth,secure,files,products=()=>[],quoteCart,orderLegal,membershipAcceptance,sendResetMail=async()=>{},resetMailReady=()=>false,sendVerifyMail=async()=>{},removeReviews=async()=>{},onCustomerMessage=async()=>{}}){
 let data=await load()||{users:[],sessions:[],messages:[]}; let queue=Promise.resolve();
 function update(fn){const p=queue.then(async()=>{const next=structuredClone(data);next.sessions=next.sessions.filter(s=>s.exp>Date.now());const result=fn(next);await save(next);data=next;return result;});queue=p.catch(()=>{});return p;}
 const limits=new Map();setInterval(()=>{for(const [k,v] of limits)if(v.until<Date.now())limits.delete(k);},60000).unref();
 function limit(k,n,ms){let a=limits.get(k);if(!a||a.until<Date.now())a={count:0,until:Date.now()+ms};if(a.count>=n)fail('Çok fazla işlem. Biraz sonra tekrar dene.',429);a.count++;limits.set(k,a);}
 const cookie=(req,t,age)=>`td_customer=${t}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${secure(req)?'; Secure':''}`;
 const token=req=>(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('td_customer='))?.slice(12)||'';
 function customer(req){const t=token(req);if(!/^[a-f0-9]{64}$/.test(t))return null;const session=data.sessions.find(s=>s.hash===hash(t)&&s.exp>Date.now());return session?data.users.find(u=>u.id===session.uid&&!u.blocked)||null:null;}
 const view=u=>({id:u.id,name:u.name,email:u.email,phone:u.phone||'',emailVerified:!!u.emailVerified,verificationAvailable:resetMailReady(),verificationRequired:!!u.verificationRequired&&resetMailReady(),membership:u.membership?{revision:u.membership.revision,acceptedAt:u.membership.acceptedAt,marketing:u.membership.marketing?.allowed===true}:null});
 const orderImage=(id,snapshot)=>snapshot||products().find(p=>p.id===id)?.image||'';
 const accountView=u=>({user:view(u),favorites:u.favorites||[],webOrders:(data.webOrders||[]).filter(o=>o.uid===u.id).map(({uid,key,email,adminNote,archivedAt,...o})=>({...o,lines:o.lines.map(l=>({...l,image:orderImage(l.id,l.image)}))})).reverse(),orders:(data.orders||[]).filter(o=>o.uid===u.id).map(({uid,archivedAt,...o})=>({...o,image:orderImage(o.productId,o.image)})).reverse()});
 const validPassword=p=>typeof p==='string'&&p.length>=10&&p.length<=128;
 const validEmail=e=>e.length<=254&&/^\S+@[^\s@]+\.[^\s@]+$/.test(e);
 function session(d,u,t){if(u.blocked)fail('Hesap erişimi askıya alınmış.',403);d.sessions.push({hash:hash(t),uid:u.id,exp:Date.now()+7*86400000});const ss=d.sessions.filter(s=>s.uid===u.id);if(ss.length>10)d.sessions=d.sessions.filter(s=>s.uid!==u.id||ss.slice(-10).includes(s));}
 const text=v=>{if(typeof v!=='string'||!v.trim()||v.trim().length>2000)fail('Mesaj 1–2000 karakter olmalı.');return v.trim();};
 async function makeMessage(b,u,from){const value=typeof b.text==='string'?b.text.trim():'';if(value.length>2000||(!value&&!b.file))fail('Mesaj veya dosya gerekli (en fazla 2000 karakter).');const file=b.file?await files.put(b.file):null;return {id:randomUUID(),uid:u.id,from,text:value,file,at:new Date().toISOString(),read:false};}
 async function addMessage(msg){try{await update(d=>{if(!d.users.some(x=>x.id===msg.uid&&(msg.from==='admin'||!x.blocked)))fail('Üye bulunamadı.',404);d.messages.push(msg);});}catch(e){if(msg.file)await files.remove(msg.file).catch(()=>{});throw e;}}
 async function verifyMail(u){const t=randomBytes(32).toString('hex');await update(d=>{if(!d.users.some(x=>x.id===u.id))fail('Üye bulunamadı.',404);d.verifications=(d.verifications||[]).filter(x=>x.exp>Date.now()&&x.uid!==u.id);d.verifications.push({uid:u.id,hash:hash(t),exp:Date.now()+86400000});});await sendVerifyMail(u.email,t);}
 async function handle(req,res,p,m){
 if(!p.startsWith('/api/support/'))return false;
 const attachment=p.match(/^\/api\/support\/file\/([a-f0-9-]{36})$/);
 if(attachment&&m==='GET'){const msg=data.messages.find(x=>x.file?.id===attachment[1]);if(!msg||(!auth(req)&&customer(req)?.id!==msg.uid))fail('Dosya bulunamadı.',404);await files.send(res,msg.file,new URL(req.url,'http://localhost').searchParams.has('download'));return true;}
 const ip=req.socket.remoteAddress||'unknown';const reply=(s,v,h)=>{json(res,s,v,h);return true;};
 if(p==='/api/support/register'&&m==='POST'){
  limit('reg:'+ip,15,3600000);const b=await body(req);const name=String(b.name||'').trim(),email=String(b.email||'').trim().toLowerCase(),password=b.password;
  if(!name||name.length>80||email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||typeof password!=='string'||password.length<10||password.length>128)fail('Ad, geçerli e-posta ve 10–128 karakterli şifre gerekli.');
  const salt=randomBytes(16).toString('hex');const digest=(await derive(password,salt,64)).toString('hex');const u={id:randomUUID(),name,email,salt,digest,created:new Date().toISOString(),emailVerified:false,verificationRequired:resetMailReady()};const t=randomBytes(32).toString('hex');
  await update(d=>{u.membership=membershipAcceptance(b);if(d.users.some(x=>x.email===email))fail('Bu e-posta ile kayıt var. Giriş yap.',409);d.users.push(u);session(d,u,t);});if(resetMailReady()){try{await verifyMail(u);}catch{console.warn('Doğrulama e-postası gönderilemedi.');}}return reply(201,{user:view(u)},{'Set-Cookie':cookie(req,t,604800)});
 }
 if(p==='/api/support/login'&&m==='POST'){
  const b=await body(req);const email=String(b.email||'').trim().toLowerCase();limit('login:'+ip,60,600000);limit('email:'+email.slice(0,254),8,600000);const u=data.users.find(x=>x.email===email);if(typeof b.password!=='string'||b.password.length>128)fail('E-posta veya şifre yanlış.',401);
  const digest=await derive(b.password,u?.salt||'dummy-salt-for-timing',64);if(!u||!timingSafeEqual(digest,Buffer.from(u.digest,'hex')))fail('E-posta veya şifre yanlış.',401);const t=randomBytes(32).toString('hex');await update(d=>{const current=d.users.find(x=>x.id===u.id);if(!current||current.digest!==u.digest)fail('Tekrar giriş yap.',401);session(d,current,t);});return reply(200,{user:view(u)},{'Set-Cookie':cookie(req,t,604800)});
 }
 if(p==='/api/support/logout'&&m==='POST'){const t=token(req);if(customer(req))await update(d=>{d.sessions=d.sessions.filter(s=>s.hash!==hash(t));});return reply(200,{ok:true},{'Set-Cookie':cookie(req,'',0)});}
 if(p==='/api/support/me'&&m==='GET'){const u=customer(req);return reply(200,{user:u?view(u):null});}
 if(p==='/api/support/reset-request'&&m==='POST'){
  if(!resetMailReady())fail('Şifre sıfırlama e-posta hizmeti henüz etkin değil.',503);
  const b=await body(req),email=String(b.email||'').trim().toLowerCase();if(!validEmail(email))fail('Geçerli bir e-posta gir.');
  limit('reset-ip:'+ip,20,3600000);limit('reset-email:'+email,3,3600000);
  const u=data.users.find(x=>x.email===email);const t=randomBytes(32).toString('hex');
  if(u){await update(d=>{d.resets=(d.resets||[]).filter(r=>r.exp>Date.now()&&r.uid!==u.id);d.resets.push({uid:u.id,hash:hash(t),exp:Date.now()+1800000});});try{await sendResetMail(email,t);}catch{console.warn('Şifre sıfırlama e-postası gönderilemedi.');}}
  return reply(200,{ok:true,message:'Bu e-posta ile bir hesap varsa şifre yenileme bağlantısı gönderilir.'});
 }
 if(p==='/api/support/reset-password'&&m==='POST'){
  limit('reset-use:'+ip,30,600000);const b=await body(req);if(!validPassword(b.password))fail('Şifre 10–128 karakter olmalı.');if(typeof b.token!=='string'||!/^[a-f0-9]{64}$/.test(b.token))fail('Bağlantı geçersiz veya süresi dolmuş.');
  const h=hash(b.token),salt=randomBytes(16).toString('hex');const digest=(await derive(b.password,salt,64)).toString('hex');
  await update(d=>{const r=(d.resets||[]).find(x=>x.hash===h&&x.exp>Date.now());const u=r&&d.users.find(x=>x.id===r.uid);if(!u)fail('Bağlantı geçersiz veya süresi dolmuş.');u.salt=salt;u.digest=digest;u.emailVerified=true;d.verifications=(d.verifications||[]).filter(x=>x.uid!==u.id);d.resets=(d.resets||[]).filter(x=>x.uid!==u.id&&x.exp>Date.now());d.sessions=d.sessions.filter(x=>x.uid!==u.id);});
  return reply(200,{ok:true},{'Set-Cookie':cookie(req,'',0)});
 }
 if(p==='/api/support/verify-email'&&m==='POST'){
  limit('verify-use:'+ip,30,600000);const b=await body(req);if(typeof b.token!=='string'||! /^[a-f0-9]{64}$/.test(b.token))fail('Doğrulama bağlantısı geçersiz.');const h=hash(b.token);await update(d=>{const v=(d.verifications||[]).find(x=>x.hash===h&&x.exp>Date.now()),x=v&&d.users.find(u=>u.id===v.uid);if(!x)fail('Doğrulama bağlantısı geçersiz veya süresi dolmuş.');x.emailVerified=true;d.verifications=(d.verifications||[]).filter(r=>r.uid!==x.id&&r.exp>Date.now());});return reply(200,{ok:true});
 }
 if(p.startsWith('/api/support/admin/')){
  if(!auth(req))fail('Yönetici girişi gerekli.',401);
  if(p==='/api/support/admin/members'&&m==='GET')return reply(200,{members:data.users.map(u=>({...view(u),blocked:!!u.blocked,created:u.created||'',favoritesCount:(u.favorites||[]).length,ordersCount:[...(data.orders||[]),...(data.webOrders||[])].filter(o=>o.uid===u.id&&o.status!=='cancelled').length,messagesCount:data.messages.filter(x=>x.uid===u.id).length})).reverse()});
  const memberReceipt=p.match(/^\/api\/support\/admin\/members\/([a-f0-9-]{36})\/membership$/);if(memberReceipt&&m==='GET'){const x=data.users.find(u=>u.id===memberReceipt[1]);if(!x)fail('Üye bulunamadı.',404);return reply(200,{membership:x.membership||null});}
  const memberMatch=p.match(/^\/api\/support\/admin\/members\/([a-f0-9-]{36})$/);
  if(memberMatch&&m==='PUT'){const b=await body(req);if(!['block','unblock','revoke','profile'].includes(b.action))fail('İşlem geçersiz.');await update(d=>{const u=d.users.find(x=>x.id===memberMatch[1]);if(!u)fail('Üye bulunamadı.',404);if(b.action==='profile'){const name=String(b.name||'').trim(),phone=String(b.phone||'').trim();if(!name||name.length>80||phone.length>30||!/^[-+() .0-9]*$/.test(phone))fail('Ad veya telefon geçersiz.');u.name=name;u.phone=phone;}else if(b.action==='block'||b.action==='unblock'){u.blocked=b.action==='block';}if(b.action==='block'||b.action==='revoke'){d.sessions=d.sessions.filter(s=>s.uid!==u.id);}});return reply(200,{ok:true});}
  if(memberMatch&&m==='DELETE'){
   const b=await body(req);if(b.confirm!=='SİL')fail('Silme onayı gerekli.');const uid=memberMatch[1];
   const removed=await update(d=>{if(!d.users.some(u=>u.id===uid))fail('Üye bulunamadı.',404);if((d.webOrders||[]).some(o=>o.uid===uid&&!['delivered','cancelled'].includes(o.status))||(d.orders||[]).some(o=>o.uid===uid&&!['delivered','cancelled'].includes(o.status)))fail('Üyenin açık siparişleri var. Önce siparişleri tamamla veya uygun şekilde iptal et.',409);const messages=d.messages.filter(m=>m.uid===uid);d.messages=d.messages.filter(m=>m.uid!==uid);d.users=d.users.filter(u=>u.id!==uid);d.sessions=d.sessions.filter(s=>s.uid!==uid);d.resets=(d.resets||[]).filter(x=>x.uid!==uid);d.verifications=(d.verifications||[]).filter(x=>x.uid!==uid);return messages;});let cleanup=true;try{await removeReviews(uid);}catch{cleanup=false;}for(const msg of removed)if(msg.file)try{await files.remove(msg.file);}catch{cleanup=false;}return reply(200,{ok:true,cleanup});
  }
  if(p==='/api/support/admin/web-orders'&&m==='GET')return reply(200,{orders:(data.webOrders||[]).slice().reverse()});
  const webMatch=p.match(/^\/api\/support\/admin\/web-orders\/([a-f0-9-]{36})$/);
  if(webMatch&&m==='DELETE'){await update(d=>{const o=(d.webOrders||[]).find(o=>o.id===webMatch[1]);if(!o)fail('Sipariş bulunamadı.',404);if(!['delivered','cancelled'].includes(o.status))fail('Önce siparişi tamamla veya iptal et.',409);o.archivedAt=new Date().toISOString();});return reply(200,{ok:true});}
  if(webMatch&&m==='PUT'){const b=await body(req);if(b.restore===true){await update(d=>{const o=(d.webOrders||[]).find(o=>o.id===webMatch[1]);if(!o)fail('Sipariş bulunamadı.',404);delete o.archivedAt;});return reply(200,{ok:true});}if(!orderStatuses.includes(b.status))fail('Durum geçersiz.');await update(d=>{const o=(d.webOrders||[]).find(o=>o.id===webMatch[1]);if(!o)fail('Sipariş bulunamadı.',404);const allowed={pending:['paid','cancelled'],paid:['preparing','shipped','cancelled'],preparing:['shipped','cancelled'],shipped:['delivered'],delivered:[],cancelled:[]};if(b.status!==o.status&&!allowed[o.status]?.includes(b.status))fail('Bu durum geçişi yapılamaz.');o.status=b.status;o.tracking=String(b.tracking||'').trim().slice(0,120);o.adminNote=String(b.adminNote||'').trim().slice(0,500);o.updatedAt=new Date().toISOString();});return reply(200,{ok:true});}
  if(p==='/api/support/admin/orders'&&m==='GET')return reply(200,{users:data.users.map(view),orders:(data.orders||[]).slice().reverse()});
  if(p==='/api/support/admin/orders'&&m==='POST'){
   const b=await body(req),u=data.users.find(x=>x.id===b.uid),product=products().find(x=>x.id===b.productId),quantity=Number(b.quantity),reference=String(b.reference||'').trim(),amount=b.amount===''||b.amount==null?null:Number(b.amount),status=b.status;
   if(!u||!product||!reference||reference.length>100||!Number.isInteger(quantity)||quantity<1||quantity>1000||!['paid','shipped','delivered','cancelled'].includes(status)||amount!==null&&(!Number.isFinite(amount)||amount<0||amount>1e8))fail('Sipariş bilgileri geçersiz.');
   const date=String(b.date||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)fail('Geçerli tarih gir.');
   const order={id:randomUUID(),uid:u.id,productId:product.id,productName:product.name,image:typeof product.image==='string'&&product.image.startsWith('/')?product.image:'',quantity,reference,amount,status,date};
   await update(d=>{d.orders??=[];if(d.orders.some(x=>x.reference===reference&&x.uid===u.id&&x.productId===product.id))fail('Bu sipariş ve ürün zaten kayıtlı.',409);d.orders.push(order);});return reply(201,{order});
  }
  const orderMatch=p.match(/^\/api\/support\/admin\/orders\/([a-f0-9-]{36})$/);
  if(orderMatch&&m==='PUT'){const b=await body(req);if(b.restore===true){await update(d=>{const o=(d.orders||[]).find(o=>o.id===orderMatch[1]);if(!o)fail('Sipariş bulunamadı.',404);delete o.archivedAt;});return reply(200,{ok:true});}if(!['paid','shipped','delivered','cancelled'].includes(b.status))fail('Durum geçersiz.');await update(d=>{const o=(d.orders||[]).find(x=>x.id===orderMatch[1]);if(!o)fail('Sipariş bulunamadı.',404);o.status=b.status;});return reply(200,{ok:true});}
  if(orderMatch&&m==='DELETE'){await update(d=>{const o=(d.orders||[]).find(x=>x.id===orderMatch[1]);if(!o)fail('Sipariş bulunamadı.',404);if(!['delivered','cancelled'].includes(o.status))fail('Önce siparişi tamamla veya iptal et.',409);o.archivedAt=new Date().toISOString();});return reply(200,{ok:true});}
  if(p==='/api/support/admin/inbox'&&m==='GET'){const rows=data.users.map(u=>{const messages=data.messages.filter(x=>x.uid===u.id);const last=messages.at(-1);return {...view(u),last:last?.text||last?.file?.name||'',at:last?.at||'',unread:messages.filter(x=>x.from==='customer'&&!x.read).length};}).filter(x=>x.at).sort((a,b)=>b.at.localeCompare(a.at));return reply(200,{conversations:rows});}
  const match=p.match(/^\/api\/support\/admin\/thread\/([a-f0-9-]+)$/);if(match){const u=data.users.find(x=>x.id===match[1]);if(!u)fail('Üye bulunamadı.',404);if(m==='DELETE'){const removed=await update(d=>{const old=d.messages.filter(x=>x.uid===u.id);d.messages=d.messages.filter(x=>x.uid!==u.id);return old;});let cleanup=true;for(const msg of removed){if(msg.file)try{await files.remove(msg.file);}catch{cleanup=false;}}return reply(200,{ok:true,cleanup});}if(m==='GET')return reply(200,{user:view(u),messages:data.messages.filter(x=>x.uid===u.id)});if(m==='POST'){const b=await body(req);if(b.read===true){if(data.messages.some(x=>x.uid===u.id&&x.from==='customer'&&!x.read))await update(d=>{d.messages.forEach(x=>{if(x.uid===u.id&&x.from==='customer')x.read=true;});});return reply(200,{ok:true});}const msg=await makeMessage(b,u,'admin');await addMessage(msg);return reply(201,{message:msg});}}
  fail('Bulunamadı.',404);
 }
 const u=customer(req);if(!u)fail('Mesaj için üye girişi gerekli.',401);
 if(p==='/api/support/verify-request'&&m==='POST'){if(!resetMailReady())fail('E-posta hizmeti henüz etkin değil.',503);if(u.emailVerified)return reply(200,{ok:true,message:'E-posta zaten doğrulandı.'});limit('verify-send:'+u.id,3,3600000);limit('verify-ip:'+ip,20,3600000);try{await verifyMail(u);}catch{fail('E-posta gönderilemedi. Daha sonra tekrar dene.',502);}return reply(200,{ok:true,message:'Doğrulama bağlantısı gönderildi.'});}
 if(p==='/api/support/delete-account'&&m==='POST'){
  limit('delete:'+u.id,5,600000);const b=await body(req);if(b.confirm!=='SİL'||!validPassword(b.password))fail('Şifreni ve SİL onayını gir.');const digest=await derive(b.password,u.salt,64);if(!timingSafeEqual(digest,Buffer.from(u.digest,'hex')))fail('Şifre yanlış.',401);
  const removed=await update(d=>{const x=d.users.find(x=>x.id===u.id);if(!x||x.digest!==u.digest)fail('Tekrar giriş yap.',401);if((d.webOrders||[]).some(o=>o.uid===u.id&&!['delivered','cancelled'].includes(o.status)))fail('Açık siparişlerin varken hesabını silemezsin. Mağazayla iletişime geç.',409);/* Preserve transaction evidence after account removal. */const messages=d.messages.filter(m=>m.uid===u.id);d.messages=d.messages.filter(m=>m.uid!==u.id);d.users=d.users.filter(x=>x.id!==u.id);d.sessions=d.sessions.filter(x=>x.uid!==u.id);d.resets=(d.resets||[]).filter(x=>x.uid!==u.id);d.verifications=(d.verifications||[]).filter(x=>x.uid!==u.id);return messages;});let cleanup=true;try{await removeReviews(u.id);}catch{cleanup=false;}for(const msg of removed)if(msg.file)try{await files.remove(msg.file);}catch{cleanup=false;}return reply(200,{ok:true,cleanup},{'Set-Cookie':cookie(req,'',0)});
 }
 if(p==='/api/support/web-orders'&&m==='POST'){
  const b=await body(req);if(typeof b.key!=='string'||!/^[a-f0-9-]{36}$/.test(b.key))fail('Sipariş anahtarı geçersiz.');
  const existing=(data.webOrders||[]).find(o=>o.uid===u.id&&o.key===b.key);if(existing)return reply(200,{order:existing});
  limit('weborder:'+u.id,10,600000);if(u.verificationRequired&&resetMailReady()&&!u.emailVerified)fail('Sipariş oluşturmak için e-postanı doğrula.',403);
  const ship=delivery(b.delivery,fail);if(b.confirm!==true)fail('Sipariş talebini onayla.');
  const order=await update(d=>{const prev=(d.webOrders||[]).find(o=>o.uid===u.id&&o.key===b.key);if(prev)return prev;if(!d.users.some(x=>x.id===u.id&&!x.blocked))fail('Tekrar giriş yap.',401);const q=quoteCart(b);if(!q.ready)fail('Sipariş alımı şu anda kapalı.',503);if(b.expectedTotal!==q.total)fail('Sepet tutarı değişti. Güncel tutarı kontrol et.',409);const legal=orderLegal(b,q,u,ship);const id=randomUUID();const o={id,legal,key:b.key,uid:u.id,email:u.email,reference:'TD-'+id.slice(0,8).toUpperCase(),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),status:'pending',paymentMethod:'manual',delivery:ship,...q,tracking:'',adminNote:''};d.webOrders??=[];d.webOrders.push(o);return o;});return reply(201,{order});
 }
 if(p==='/api/support/account'&&m==='GET')return reply(200,accountView(u));
 if(p==='/api/support/membership'&&m==='GET')return reply(200,{membership:u.membership||null});
 if(p==='/api/support/marketing'&&m==='PUT'){const b=await body(req);if(b.allowed!==false)fail('Bu işlem yalnızca izni geri almak içindir.');await update(d=>{const x=d.users.find(x=>x.id===u.id&&!x.blocked);if(!x)fail('Tekrar giriş yap.',401);if(x.membership?.marketing?.allowed){x.membership.marketing={...x.membership.marketing,allowed:false,withdrawnAt:new Date().toISOString()};}});return reply(200,{ok:true});}

 if(p==='/api/support/account'&&m==='PUT'){
  const b=await body(req),name=String(b.name||'').trim(),phone=String(b.phone||'').trim();if(!name||name.length>80||phone.length>30||!/^[-+() .0-9]*$/.test(phone))fail('Ad veya telefon geçersiz.');
  const updated=await update(d=>{const x=d.users.find(x=>x.id===u.id);x.name=name;x.phone=phone;return view(x);});return reply(200,{user:updated});
 }
 if(p==='/api/support/favorites'&&m==='PUT'){
  const b=await body(req);if(typeof b.id!=='string'||typeof b.selected!=='boolean'||!products().some(x=>x.id===b.id&&x.active))fail('Ürün bulunamadı.',404);
  const favorites=await update(d=>{const x=d.users.find(x=>x.id===u.id),set=new Set(x.favorites||[]);if(b.selected)set.add(b.id);else set.delete(b.id);if(set.size>1000)fail('Favori sınırına ulaşıldı.');return x.favorites=[...set];});return reply(200,{favorites});
 }
 if(p==='/api/support/change-password'&&m==='POST'){
  limit('password:'+u.id,8,600000);const b=await body(req);if(typeof b.current!=='string'||b.current.length>128||!validPassword(b.password))fail('Şifre 10–128 karakter olmalı.');const old=await derive(b.current,u.salt,64);if(!timingSafeEqual(old,Buffer.from(u.digest,'hex')))fail('Mevcut şifre yanlış.',400);const salt=randomBytes(16).toString('hex'),digest=(await derive(b.password,salt,64)).toString('hex'),t=randomBytes(32).toString('hex');await update(d=>{const x=d.users.find(x=>x.id===u.id);if(x.digest!==u.digest)fail('Tekrar giriş yap.',401);x.salt=salt;x.digest=digest;d.sessions=d.sessions.filter(s=>s.uid!==u.id);d.resets=(d.resets||[]).filter(r=>r.uid!==u.id);session(d,x,t);});return reply(200,{ok:true},{'Set-Cookie':cookie(req,t,604800)});
 }
 if(p==='/api/support/messages'&&m==='GET')return reply(200,{messages:data.messages.filter(x=>x.uid===u.id)});
 if(p==='/api/support/messages'&&m==='POST'){const b=await body(req);if(b.read===true){if(data.messages.some(x=>x.uid===u.id&&x.from==='admin'&&!x.read))await update(d=>{d.messages.forEach(x=>{if(x.uid===u.id&&x.from==='admin')x.read=true;});});return reply(200,{ok:true});}if(u.verificationRequired&&resetMailReady()&&!u.emailVerified)fail('Mesaj göndermek için Hesabım bölümünden e-postanı doğrula.',403);limit('send:'+u.id,12,60000);const msg=await makeMessage(b,u,'customer');await addMessage(msg);const sent=reply(201,{message:msg});try{await onCustomerMessage(msg);}catch{console.warn('Mesaj kaydedildi; bildirim gönderilemedi.');}return sent;}
 fail('Bulunamadı.',404);
 }
 handle.salesCounts=()=>{const result=Object.create(null);for(const o of data.orders||[]){if(products().some(p=>p.active&&p.id===o.productId)&&['paid','shipped','delivered'].includes(o.status)&&Number.isInteger(o.quantity)&&o.quantity>0)result[o.productId]=(result[o.productId]||0)+o.quantity;}for(const o of data.webOrders||[])if(['paid','preparing','shipped','delivered'].includes(o.status))for(const l of o.lines)result[l.id]=(result[l.id]||0)+l.quantity;return result;};handle.customer=customer;handle.canViewOrderImage=(req,p)=>{const u=customer(req);return !!u&&((data.webOrders||[]).some(o=>o.uid===u.id&&o.lines.some(l=>orderImage(l.id,l.image)===p))||(data.orders||[]).some(o=>o.uid===u.id&&orderImage(o.productId,o.image)===p));};handle.needsVerification=u=>!!(u.verificationRequired&&resetMailReady()&&!u.emailVerified);handle.counts=()=>({members:data.users.length,conversations:new Set(data.messages.map(x=>x.uid)).size,unread:data.messages.filter(x=>x.from==='customer'&&!x.read).length});return handle;
}
