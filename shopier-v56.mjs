// Server-side Shopier REST client. Never import from browser code.
const base='https://api.shopier.com/v1';
export function shopierReady(env=process.env){return typeof env.SHOPIER_PAT==='string'&&env.SHOPIER_PAT.trim().length>0;}
function id(value){const s=String(value??'');if(!/^[0-9]{1,30}$/.test(s))throw new Error('Geçersiz Shopier kimliği.');return s;}
export function shopierProductId(value){try{const u=new URL(value);if(u.protocol!=='https:'||!['shopier.com','www.shopier.com'].includes(u.hostname)||u.username||u.password||u.port)return null;const match=u.pathname.match(/^\/([0-9]{1,30})\/?$/);return match?match[1]:null;}catch{return null;}}
export function createShopierClient({token=process.env.SHOPIER_PAT,fetchImpl=globalThis.fetch,timeoutMs=10000}={}){
 if(typeof token!=='string'||!token.trim()||/[\r\n]/.test(token))throw new Error('Shopier erişim anahtarı yapılandırılmadı.');
 async function request(method,path,payload){
  let response;
  try{response=await fetchImpl(base+path,{method,redirect:'error',signal:AbortSignal.timeout(timeoutMs),headers:{Authorization:'Bearer '+token.trim(),Accept:'application/json',...(payload===undefined?{}:{'Content-Type':'application/json'})},...(payload===undefined?{}:{body:JSON.stringify(payload)})});}catch{throw new Error('Shopier bağlantısı kurulamadı. İşlem sonucunu yeniden kontrol et.');}
  if(!response.ok){const error=new Error('Shopier API isteği başarısız (HTTP '+response.status+').');error.status=response.status;throw error;}
  if(response.status===204)return null;
  try{return await response.json();}catch{throw new Error('Shopier geçersiz yanıt döndürdü.');}
 }
 return Object.freeze({
  listProducts:()=>request('GET','/products'),
  getProduct:value=>request('GET','/products/'+id(value)),
  createProduct:payload=>request('POST','/products',payload),
  updateProduct:(value,payload)=>request('PUT','/products/'+id(value),payload),
  listOrders:()=>request('GET','/orders'),
  getOrder:value=>request('GET','/orders/'+id(value))
 });
}
// Existing manually linked products must be checked before creating duplicates.
export function cataloguePreview(products,usage={}){
 return products.map(p=>({localId:p.id,name:p.name,shopierId:shopierProductId(p.shopUrl),price:p.price,remaining:p.stockTotal==null?null:Math.max(0,p.stockTotal-(usage[p.id]||0)),action:!p.active||p.stock==='preview'||!Number.isFinite(p.price)||p.price<=0?'skip':shopierProductId(p.shopUrl)?'verify-existing':p.shopUrl?'manual-match':'needs-match'}));
}
