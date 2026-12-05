import {retryDelivery} from './delivery-retry-v64.mjs';
import webpush from 'web-push';
import { ECDH, randomUUID } from 'node:crypto';

// Admin-only subscriptions; never send requests to arbitrary URLs.
function endpoint(value) {
  if (typeof value !== 'string' || value.length > 4096) return null;
  try {
    const u = new URL(value), h = u.hostname;
    if (u.protocol !== 'https:' || u.username || u.password || u.port || u.hash) return null;
    if (!(h === 'fcm.googleapis.com' || h === 'updates.push.services.mozilla.com' || h.endsWith('.push.services.mozilla.com') || h === 'web.push.apple.com')) return null;
    return u.href;
  } catch { return null; }
}
function subscription(value) {
  const url = endpoint(value?.endpoint), p = value?.keys?.p256dh, a = value?.keys?.auth;
  if (!url || typeof p !== 'string' || typeof a !== 'string' || !/^[A-Za-z0-9_-]{87}$/.test(p) || !/^[A-Za-z0-9_-]{22}$/.test(a)) return null;
  try { ECDH.convertKey(Buffer.from(p,'base64url'),'prime256v1',undefined,undefined,'uncompressed'); } catch { return null; }
  return {endpoint:url,keys:{p256dh:p,auth:a}};
}
export async function createPush({load,save,json,body,fail,auth,transport=webpush}) {
  let data = await load();
  if (!data) {
    data={keys:transport.generateVAPIDKeys(),devices:[]};
    await save(data);
  }
  if (!data.keys?.publicKey || !data.keys?.privateKey || !Array.isArray(data.devices)) throw Error('Bildirim kaydı geçersiz; anahtarları silmeden onar.');
  const subject=process.env.PUSH_SUBJECT || process.env.RENDER_EXTERNAL_URL || 'https://threedee.site';
  const vapidDetails={subject,publicKey:data.keys.publicKey,privateKey:data.keys.privateKey};
  let queue=Promise.resolve();
  function update(fn) {
    const p=queue.then(async()=>{const next=structuredClone(data);const result=fn(next);await save(next);data=next;return result;});
    queue=p.catch(()=>{});return p;
  }
  async function deliver(device,payload) {
    try {
      await retryDelivery(async()=>{if(!data.devices.some(d=>d.endpoint===device.endpoint))return;return transport.sendNotification(device,JSON.stringify(payload),{vapidDetails,TTL:3600,urgency:'high',timeout:5000});});
      return true;
    } catch(e) {
      if ([404,410].includes(e.statusCode)) {
        try {await update(d=>{d.devices=d.devices.filter(x=>x.endpoint!==device.endpoint);});}catch{console.warn('Süresi dolmuş bildirim aboneliği kaldırılamadı.');}
      } else console.warn('Web Push gönderimi başarısız:',e.statusCode||e.code||'transport');
      return false;
    }
  }
  let lastTest=0;
  async function handle(req,res,p,m) {
    if(!p.startsWith('/api/push/'))return false;
    if(!auth(req))fail('Yönetici girişi gerekli.',401);
    const reply=(status,result)=>{json(res,status,result);return true;};
    if(p==='/api/push/config'&&m==='GET')return reply(200,{publicKey:data.keys.publicKey});
    if(m!=='POST')fail('Bulunamadı.',404);
    const b=await body(req), url=endpoint(b.endpoint);
    if(p==='/api/push/subscribe') {
      const sub=subscription(b);if(!sub)fail('Bu tarayıcının bildirim aboneliği desteklenmiyor veya geçersiz. Android Chrome ile dene.');
      await update(d=>{d.devices=d.devices.filter(x=>x.endpoint!==sub.endpoint);if(d.devices.length>=10)fail('En fazla 10 cihaz bağlanabilir. Eski bir cihazın bildirimini kapat.');d.devices.push(sub);});
      return reply(200,{ok:true});
    }
    if(!url)fail('Bildirim adresi geçersiz.');
    if(p==='/api/push/status')return reply(200,{enabled:data.devices.some(x=>x.endpoint===url)});
    if(p==='/api/push/unsubscribe'){await update(d=>{d.devices=d.devices.filter(x=>x.endpoint!==url);});return reply(200,{ok:true});}
    if(p==='/api/push/test'){
      const device=data.devices.find(x=>x.endpoint===url);if(!device)fail('Önce bildirimleri aç.');
      if(Date.now()-lastTest<5000)fail('Testi birkaç saniye sonra tekrar dene.',429);lastTest=Date.now();
      const accepted=await deliver(device,{title:'ThreeDee Admin',body:'Test bildirimi — bildirim sistemin bağlı.',test:true});
      if(!accepted)fail('Bildirim servisi isteği kabul etmedi. Bildirimleri kapatıp yeniden aç.',502);
      return reply(200,{ok:true});
    }
    fail('Bulunamadı.',404);
  }
  async function notifyMessage(msg){
    // Do not expose the customer's name, email or message on the lock screen.
    const payload={title:'ThreeDee • Yeni mesaj',body:'Bir müşteri sana mesaj gönderdi. Sohbeti açmak için dokun.',thread:msg.uid,messageId:msg.id};
    await Promise.allSettled(data.devices.map(d=>deliver(d,payload)));
  }
  async function notifyEvent(kind){if(!['order_created','receipt','request','low_stock'].includes(kind))return;await Promise.allSettled(data.devices.map(d=>deliver(d,{kind,eventId:randomUUID()})));}
  return {handle,notifyMessage,notifyEvent};
}
