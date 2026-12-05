// One shared cart per browser origin. IndexedDB readwrite transactions serialize all tabs.
export function normalizeCart(raw){
 const items=[],seen=new Set();
 for(const x of Array.isArray(raw?.items)?raw.items:[]){if(items.length>=50)break;if(!x||typeof x.id!=='string'||!x.id||seen.has(x.id)||!Number.isInteger(x.quantity)||x.quantity<1||x.quantity>99)continue;seen.add(x.id);items.push({id:x.id,quantity:x.quantity});}
 return {items,code:typeof raw?.code==='string'?raw.code.slice(0,30):'',key:typeof raw?.key==='string'&&/^[a-f0-9-]{36}$/.test(raw.key)?raw.key:null,rev:Number.isSafeInteger(raw?.rev)&&raw.rev>=0?raw.rev:0};
}
export function editCart(raw,op){
 const s=normalizeCart(raw),item=s.items.find(x=>x.id===op.id);
 if(op.type==='reserve'){if(s.rev!==op.rev){const e=Error('Sepet başka sekmede değişti. Sepeti yeniden kontrol et.');e.status=409;throw e;}return {...s,key:s.key||op.key};}
 if(op.type==='consume'){if(s.rev!==op.rev||s.key!==op.key)return s;return {items:[],code:'',key:null,rev:s.rev+1};}
 if(op.type==='coupon'){const code=op.code.trim().slice(0,30);if(code===s.code)return s;s.code=code;}
 else if(op.type==='remove'){if(!item)return s;s.items=s.items.filter(x=>x.id!==op.id);}
 else if(op.type==='delta'||op.type==='add'){
  if(!Number.isInteger(op.delta)||!op.delta||Math.abs(op.delta)>99)throw Error('Geçerli bir adet seç.');
  if(op.type==='delta'&&!item)return s;
  const before=item?.quantity||0,after=before+op.delta,max=Math.max(0,Math.min(99,Number.isInteger(op.max)?op.max:99));
  if(op.delta>0&&after>max)throw Error('Stok sınırına ulaşıldı.');
  if(after<=0)s.items=s.items.filter(x=>x.id!==op.id);
  else if(item)item.quantity=after;
  else{if(s.items.length>=50)throw Error('Sepet ürün sınırına ulaşıldı.');s.items.push({id:op.id,quantity:after});}
 }else throw Error('Geçersiz sepet işlemi.');
 return {...s,key:null,rev:s.rev+1};
}
export function createCartStore({indexedDB,legacy=()=>null,notify=()=>{}}){
 let opening;
 function connect(){if(!opening)opening=new Promise((resolve,reject)=>{
  if(!indexedDB){reject(Error('Tarayıcı sepet depolamasına izin vermiyor.'));return;}
  const req=indexedDB.open('td-cart-v55',1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('cart'))req.result.createObjectStore('cart');};
  req.onerror=()=>reject(req.error||Error('Sepet açılamadı.'));
  req.onblocked=()=>reject(Error('Eski sekmeleri kapatıp sepeti yeniden aç.'));
  req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();opening=null;};resolve(db);};
 }).catch(e=>{opening=null;throw e;});return opening;}
 async function transact(op){const db=await connect();return new Promise((resolve,reject)=>{
  const tx=db.transaction('cart','readwrite'),table=tx.objectStore('cart'),req=table.get('current');let result,error,changed=false;
  req.onsuccess=()=>{try{const before=normalizeCart(req.result===undefined?legacy():req.result);result=op?editCart(before,op):before;changed=req.result===undefined||JSON.stringify(before)!==JSON.stringify(result);if(changed)table.put(result,'current');}catch(e){error=e;tx.abort();}};
  tx.oncomplete=()=>{if(changed)try{notify();}catch{}resolve(result);};
  tx.onabort=()=>reject(error||tx.error||Error('Sepet kaydedilemedi.'));tx.onerror=()=>{};
 });}
 return {read:()=>transact(),change:op=>transact(op)};
}
export function quoteNotice(q,code){
 if(!q.ready)return q.legalReady===false?'Yasal metinler henüz yayınlanmadı. Mağazayla iletişime geçebilirsin.':!q.payment?'Havale / FAST henüz etkin değil. Mağaza ile iletişime geçebilirsin.':'Sipariş alımı henüz etkin değil. Mağaza ile iletişime geçebilirsin.';
 return code&&!q.couponValid?'Kod bu sepette geçerli değil.':'';
}
