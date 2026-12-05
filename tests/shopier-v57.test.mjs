import test from 'node:test';
import assert from 'node:assert/strict';
import {compareCatalog,shopierAccess,shopierCatalogue} from '../shopier-v57.mjs';
const env={SHOPIER_PAT:'fake'},p={id:'a',name:'Kartlık',active:true,stock:'available',price:100,stockTotal:3},r={id:'123',title:'Kartlık',url:'https://www.shopier.com/123',stockQuantity:2};
test('exact name suggests but never applies a match',()=>{const [x]=compareCatalog([p],[r]);assert.equal(x.action,'candidate');assert.equal(x.candidates[0].id,'123');assert.equal(p.shopUrl,undefined);});
test('duplicate remote links are flagged',()=>{const a={...p,shopUrl:r.url};assert.deepEqual(compareCatalog([a,{...a,id:'b'}],[r]).map(x=>x.action),['duplicate-link','duplicate-link']);});
test('product and order access checked independently without leaking records',async()=>{const out=await shopierAccess({env,fetchImpl:async(url,opts)=>{assert.equal(opts.method,'GET');return url.includes('/products')?new Response('secret',{status:403}):new Response(JSON.stringify([{private:'data'}]),{status:200});}});assert.deepEqual(out,{products:'forbidden',orders:'ok'});});
test('catalogue read blocked by 403 returns no rows',async()=>{assert.deepEqual(await shopierCatalogue([p],{},{env,fetchImpl:async()=>new Response('private',{status:403})}),{reason:'forbidden',complete:false,rows:[]});});
test('catalogue preview reads a bounded page',async()=>{const out=await shopierCatalogue([p],{a:1},{env,fetchImpl:async(url,opts)=>{assert.equal(opts.method,'GET');assert.match(url,/limit=50&page=1$/);return new Response(JSON.stringify([r]));}});assert.equal(out.complete,true);assert.equal(out.rows[0].remaining,2);});
