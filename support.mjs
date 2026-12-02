import {randomUUID,randomBytes,createHash,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
const derive=promisify(scrypt), hash=s=>createHash('sha256').update(s).digest('hex');
export async function createSupport({load,save,json,body,fail,auth,secure,files,onCustomerMessage=async()=>{}}){
 let data=await load()||{users:[],sessions:[],messages:[]}; let queue=Promise.resolve();
 function update(fn){const p=queue.then(async()=>{const next=structuredClone(data);next.sessions=next.sessions.filter(s=>s.exp>Date.now());const result=fn(next);await save(next);data=next;return result;});queue=p.catch(()=>{});return p;}
 const limits=new Map();setInterval(()=>{for(const [k,v] of limits)if(v.until<Date.now())limits.delete(k);},60000).unref();
 function limit(k,n,ms){let a=limits.get(k);if(!a||a.until<Date.now())a={count:0,until:Date.now()+ms};if(a.count>=n)fail('Çok fazla işlem. Biraz sonra tekrar dene.',429);a.count++;limits.set(k,a);}
 const cookie=(req,t,age)=>`td_customer=${t}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${secure(req)?'; Secure':''}`;
 const token=req=>(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('td_customer='))?.slice(12)||'';
 function customer(req){const t=token(req);if(!/^[a-f0-9]{64}$/.test(t))return null;const session=data.sessions.find(s=>s.hash===hash(t)&&s.exp>Date.now());return session?data.users.find(u=>u.id===session.uid)||null:null;}
 const view=u=>({id:u.id,name:u.name,email:u.email});
 function session(d,u,t){d.sessions.push({hash:hash(t),uid:u.id,exp:Date.now()+7*86400000});const ss=d.sessions.filter(s=>s.uid===u.id);if(ss.length>10)d.sessions=d.sessions.filter(s=>s.uid!==u.id||ss.slice(-10).includes(s));}
 const text=v=>{if(typeof v!=='string'||!v.trim()||v.trim().length>2000)fail('Mesaj 1–2000 karakter olmalı.');return v.trim();};
 async function makeMessage(b,u,from){const value=typeof b.text==='string'?b.text.trim():'';if(value.length>2000||(!value&&!b.file))fail('Mesaj veya dosya gerekli (en fazla 2000 karakter).');const file=b.file?await files.put(b.file):null;return {id:randomUUID(),uid:u.id,from,text:value,file,at:new Date().toISOString(),read:false};}
 async function addMessage(msg){try{await update(d=>d.messages.push(msg));}catch(e){if(msg.file)await files.remove(msg.file).catch(()=>{});throw e;}}
 async function handle(req,res,p,m){
 if(!p.startsWith('/api/support/'))return false;
 const attachment=p.match(/^\/api\/support\/file\/([a-f0-9-]{36})$/);
 if(attachment&&m==='GET'){const msg=data.messages.find(x=>x.file?.id===attachment[1]);if(!msg||(!auth(req)&&customer(req)?.id!==msg.uid))fail('Dosya bulunamadı.',404);await files.send(res,msg.file,new URL(req.url,'http://localhost').searchParams.has('download'));return true;}
 const ip=req.socket.remoteAddress||'unknown';const reply=(s,v,h)=>{json(res,s,v,h);return true;};
 if(p==='/api/support/register'&&m==='POST'){
  limit('reg:'+ip,15,3600000);const b=await body(req);const name=String(b.name||'').trim(),email=String(b.email||'').trim().toLowerCase(),password=b.password;
  if(!name||name.length>80||email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||typeof password!=='string'||password.length<10||password.length>128)fail('Ad, geçerli e-posta ve 10–128 karakterli şifre gerekli.');
  const salt=randomBytes(16).toString('hex');const digest=(await derive(password,salt,64)).toString('hex');const u={id:randomUUID(),name,email,salt,digest,created:new Date().toISOString()};const t=randomBytes(32).toString('hex');
  await update(d=>{if(d.users.some(x=>x.email===email))fail('Bu e-posta ile kayıt var. Giriş yap.',409);d.users.push(u);session(d,u,t);});return reply(201,{user:view(u)},{'Set-Cookie':cookie(req,t,604800)});
 }
 if(p==='/api/support/login'&&m==='POST'){
  const b=await body(req);const email=String(b.email||'').trim().toLowerCase();limit('login:'+ip,60,600000);limit('email:'+email.slice(0,254),8,600000);const u=data.users.find(x=>x.email===email);if(typeof b.password!=='string'||b.password.length>128)fail('E-posta veya şifre yanlış.',401);
  const digest=await derive(b.password,u?.salt||'dummy-salt-for-timing',64);if(!u||!timingSafeEqual(digest,Buffer.from(u.digest,'hex')))fail('E-posta veya şifre yanlış.',401);const t=randomBytes(32).toString('hex');await update(d=>session(d,u,t));return reply(200,{user:view(u)},{'Set-Cookie':cookie(req,t,604800)});
 }
 if(p==='/api/support/logout'&&m==='POST'){const t=token(req);if(customer(req))await update(d=>{d.sessions=d.sessions.filter(s=>s.hash!==hash(t));});return reply(200,{ok:true},{'Set-Cookie':cookie(req,'',0)});}
 if(p==='/api/support/me'&&m==='GET'){const u=customer(req);return reply(200,{user:u?view(u):null});}
 if(p.startsWith('/api/support/admin/')){
  if(!auth(req))fail('Yönetici girişi gerekli.',401);
  if(p==='/api/support/admin/inbox'&&m==='GET'){const rows=data.users.map(u=>{const messages=data.messages.filter(x=>x.uid===u.id);const last=messages.at(-1);return {...view(u),last:last?.text||last?.file?.name||'',at:last?.at||'',unread:messages.filter(x=>x.from==='customer'&&!x.read).length};}).filter(x=>x.at).sort((a,b)=>b.at.localeCompare(a.at));return reply(200,{conversations:rows});}
  const match=p.match(/^\/api\/support\/admin\/thread\/([a-f0-9-]+)$/);if(match){const u=data.users.find(x=>x.id===match[1]);if(!u)fail('Üye bulunamadı.',404);if(m==='DELETE'){const removed=await update(d=>{const old=d.messages.filter(x=>x.uid===u.id);d.messages=d.messages.filter(x=>x.uid!==u.id);return old;});let cleanup=true;for(const msg of removed){if(msg.file)try{await files.remove(msg.file);}catch{cleanup=false;}}return reply(200,{ok:true,cleanup});}if(m==='GET')return reply(200,{user:view(u),messages:data.messages.filter(x=>x.uid===u.id)});if(m==='POST'){const b=await body(req);if(b.read===true){if(data.messages.some(x=>x.uid===u.id&&x.from==='customer'&&!x.read))await update(d=>{d.messages.forEach(x=>{if(x.uid===u.id&&x.from==='customer')x.read=true;});});return reply(200,{ok:true});}const msg=await makeMessage(b,u,'admin');await addMessage(msg);return reply(201,{message:msg});}}
  fail('Bulunamadı.',404);
 }
 const u=customer(req);if(!u)fail('Mesaj için üye girişi gerekli.',401);
 if(p==='/api/support/messages'&&m==='GET')return reply(200,{messages:data.messages.filter(x=>x.uid===u.id)});
 if(p==='/api/support/messages'&&m==='POST'){const b=await body(req);if(b.read===true){if(data.messages.some(x=>x.uid===u.id&&x.from==='admin'&&!x.read))await update(d=>{d.messages.forEach(x=>{if(x.uid===u.id&&x.from==='admin')x.read=true;});});return reply(200,{ok:true});}limit('send:'+u.id,12,60000);const msg=await makeMessage(b,u,'customer');await addMessage(msg);const sent=reply(201,{message:msg});try{await onCustomerMessage(msg);}catch{console.warn('Mesaj kaydedildi; bildirim gönderilemedi.');}return sent;}
 fail('Bulunamadı.',404);
 }
 handle.customer=customer;handle.counts=()=>({members:data.users.length,conversations:new Set(data.messages.map(x=>x.uid)).size,unread:data.messages.filter(x=>x.from==='customer'&&!x.read).length});return handle;
}
