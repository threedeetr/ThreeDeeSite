// Ephemeral presence, one count per browser across its visible tabs.
// No database writes or customer identifiers in public responses.
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export function createPresence({activeProduct,fail,now=Date.now,ttl=20000,maxEntries=10000}){
 const tabs=new Map();
 function prune(t=now()){for(const [k,v] of tabs)if(t-v.at>=ttl)tabs.delete(k);}
 function snapshot(){const t=now();prune(t);const visitors=new Set(),products=new Map();for(const v of tabs.values()){
  if(!v.visible)continue;visitors.add(v.visitor);
  if(v.productId&&activeProduct(v.productId)){if(!products.has(v.productId))products.set(v.productId,new Set());products.get(v.productId).add(v.visitor);}
 }return {total:visitors.size,products:Object.fromEntries([...products].map(([k,v])=>[k,v.size]))};}
 function update(b){if(!b||typeof b.visitor!=='string'||!UUID.test(b.visitor)||typeof b.tab!=='string'||!UUID.test(b.tab)||!Number.isSafeInteger(b.seq)||b.seq<1||typeof b.visible!=='boolean'||!(b.productId===null||(typeof b.productId==='string'&&b.productId.length<=100)))fail('Geçersiz canlı ziyaretçi isteği.');
 const t=now();prune(t);const visitor=b.visitor.toLowerCase(),key=visitor+':'+b.tab.toLowerCase(),previous=tabs.get(key);
 if(!previous&&tabs.size>=maxEntries)fail('Canlı sayaç kapasitesi dolu.',503);
 if(!previous||b.seq>previous.seq)tabs.set(key,{visitor,seq:b.seq,at:t,visible:b.visible,productId:b.visible&&b.productId&&activeProduct(b.productId)?b.productId:null});
 return snapshot();}
 return {snapshot,update};
}
