import {createShopierClient,shopierReady,shopierProductId,cataloguePreview} from './shopier-v56.mjs';
function failure(e){return e.status===401?'unauthorized':e.status===403?'forbidden':e.status===429?'rate_limited':'unavailable';}
async function probe(fn){try{return Array.isArray(await fn())?'ok':'unexpected_response';}catch(e){return failure(e);}}
export async function shopierAccess({env=process.env,fetchImpl=globalThis.fetch}={}){
 if(!shopierReady(env))return {products:'not_configured',orders:'not_configured'};
 const c=createShopierClient({token:env.SHOPIER_PAT,fetchImpl});
 const [products,orders]=await Promise.all([probe(c.probeProducts),probe(c.probeOrders)]);
 return {products,orders};
}
const norm=s=>String(s??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('tr');
export function compareCatalog(local,remote,usage={}){
 const rows=cataloguePreview(local,usage),byId=new Map(),byTitle=new Map(),localLinks=new Map(),localNames=new Map();
 for(const r of remote){const id=shopierProductId(r?.url);if(!id||String(r.id)!==id)continue;const item={id,title:String(r.title??'').slice(0,150),url:'https://www.shopier.com/'+id,stock:Number.isInteger(r.stockQuantity)?r.stockQuantity:null};byId.set(id,item);const key=norm(item.title);if(key)byTitle.set(key,[...(byTitle.get(key)||[]),item]);}
 for(const r of rows){if(r.shopierId)localLinks.set(r.shopierId,(localLinks.get(r.shopierId)||0)+1);const k=norm(r.name);localNames.set(k,(localNames.get(k)||0)+1);}
 return rows.map(r=>{if(r.action==='skip')return r;if(r.shopierId){const match=byId.get(r.shopierId);return {...r,match:match||null,action:localLinks.get(r.shopierId)>1?'duplicate-link':match?'linked':'link-not-found'};}const matches=byTitle.get(norm(r.name))||[];return {...r,candidates:matches.slice(0,5),action:r.action==='manual-match'?'manual-match':matches.length===1&&localNames.get(norm(r.name))===1&&!localLinks.has(matches[0].id)?'candidate':matches.length?'ambiguous':'needs-match'};});
}
export async function shopierCatalogue(local,usage,{env=process.env,fetchImpl=globalThis.fetch}={}){
 if(!shopierReady(env))return {reason:'not_configured',complete:false,rows:[]};
 const c=createShopierClient({token:env.SHOPIER_PAT,fetchImpl}),remote=[],ids=new Set();
 try{for(let page=1;page<=10;page++){const batch=await c.productPage(page);if(!Array.isArray(batch)||batch.length>50)return {reason:'unexpected_response',complete:false,rows:[]};for(const item of batch){const id=String(item?.id??'');if(!id||ids.has(id))return {reason:'pagination_conflict',complete:false,rows:[]};ids.add(id);remote.push(item);}if(batch.length<50)return {reason:'ok',complete:true,remoteCount:remote.length,rows:compareCatalog(local,remote,usage)};}
 return {reason:'catalogue_limit',complete:false,rows:[]};}catch(e){return {reason:failure(e),complete:false,rows:[]};}
}
