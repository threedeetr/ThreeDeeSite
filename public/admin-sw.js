// No caching of admin data or API responses. Only public offline fallback.
const adminPath=new URL(self.registration.scope).pathname.replace(/\/+$/,'');
const isAdminPage=p=>p===adminPath||p===adminPath+'/';
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.mode==='navigate'&&url.origin===self.location.origin&&isAdminPage(url.pathname)){
    event.respondWith(fetch(event.request).catch(()=>new Response('<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ThreeDee Admin</title><body style="background:#10100f;color:white;font:18px system-ui;padding:32px"><h1>ThreeDee Admin</h1><p>İnternet bağlantısı yok. Bağlantını kontrol edip yeniden dene.</p><a style="color:#d8ff35" href="'+adminPath+'">Yeniden dene</a></body></html>',{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
  }
});
self.addEventListener('push',event=>{
  let d={};try{d=event.data?.json()||{};}catch{}
  const thread=/^[a-f0-9-]{36}$/.test(d.thread||'')?d.thread:null;
  const events={order_created:['Yeni sipariş','Yeni sipariş talebi geldi.','orders'],receipt:['Yeni dekont','Banka hareketini kontrol etmek için dokun.','orders'],request:['İptal / iade talebi','Yeni müşteri talebi var.','orders'],low_stock:['Stok uyarısı','Bir ürünün stoku azaldı veya tükendi.','products']};const notification=Object.hasOwn(events,d.kind)?events[d.kind]:null;const tag=d.test?'td-test':notification?'td-'+d.kind:thread?'td-message-'+thread:'td-message';
  event.waitUntil(self.registration.showNotification(d.test?'ThreeDee Admin':notification?'ThreeDee • '+notification[0]:'ThreeDee • Yeni mesaj',{
    body:d.test?'Test bildirimi — bildirim sistemin bağlı.':notification?notification[1]:'Bir müşteri sana mesaj gönderdi. Sohbeti açmak için dokun.',
    icon:'/images/admin-192.png',badge:'/images/admin-badge.png',tag,renotify:true,data:{thread,test:!!d.test,section:notification?.[2]}
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const thread=event.notification.data?.thread;
  const target=new URL(adminPath,self.location.origin);
  if(/^[a-f0-9-]{36}$/.test(thread||''))target.searchParams.set('thread',thread);const section=event.notification.data?.section;if(['orders','products'].includes(section))target.searchParams.set('section',section);
  event.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of windows){const url=new URL(client.url);if(url.origin===target.origin&&isAdminPage(url.pathname)){try{const navigated=await client.navigate(target.href);if(navigated){await navigated.focus();return;}}catch{}}}
    await self.clients.openWindow(target.href);
  })());
});
