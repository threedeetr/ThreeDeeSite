import test from 'node:test';
import assert from 'node:assert/strict';
import {createShopierClient,shopierProductId,cataloguePreview,shopierReady,shopierConnection} from '../shopier-v56.mjs';
test('Shopier credentials remain server-side; request uses fixed HTTPS endpoint',async()=>{
 let call;
 const client=createShopierClient({token:'test-token',fetchImpl:async(url,options)=>{call={url,options};return new Response(JSON.stringify({id:'123'}),{status:200});}});
 assert.deepEqual(await client.getProduct('123'),{id:'123'});
 assert.equal(call.url,'https://api.shopier.com/v1/products/123');
 assert.equal(call.options.headers.Authorization,'Bearer test-token');
 assert.equal(call.options.redirect,'error');
 assert.throws(()=>client.getProduct('../other'));
});
test('missing credentials fail closed',()=>{assert.equal(shopierReady({}),false);assert.throws(()=>createShopierClient({token:''}));});
test('remote error does not expose credentials or retry a write',async()=>{
 let n=0;const client=createShopierClient({token:'secret',fetchImpl:async()=>{n++;return new Response('secret',{status:503});}});
 await assert.rejects(client.createProduct({title:'x'}),e=>e.status===503&&!e.message.includes('secret'));assert.equal(n,1);
});
test('only genuine numeric Shopier product links are mapped',()=>{
 assert.equal(shopierProductId('https://www.shopier.com/123'),'123');
 for(const url of ['https://shopier.com.evil.test/123','https://shopier.com/threedee','http://shopier.com/123','https://user@shopier.com/123'])assert.equal(shopierProductId(url),null);
});
test('preview avoids duplicates and does not publish inactive products',()=>{
 const base={active:true,stock:'available',price:120,stockTotal:5};
 const items=cataloguePreview([{...base,id:'a',shopUrl:'https://shopier.com/123'},{...base,id:'b'},{...base,id:'c',active:false}],{a:3});
 assert.deepEqual(items.map(x=>x.action),['verify-existing','needs-match','skip']);assert.equal(items[0].remaining,2);
});

test('connection probe never writes and returns only safe status',async()=>{const result=await shopierConnection({env:{SHOPIER_PAT:'secret'},fetchImpl:async(url,options)=>{assert.equal(options.method,'GET');assert.equal(url,'https://api.shopier.com/v1/products?limit=1&page=1');return new Response(JSON.stringify([{id:'123',title:'private'}]),{status:200});}});assert.deepEqual(result,{configured:true,connected:true,reason:'ok'});});
test('invalid token and missing token fail closed',async()=>{assert.deepEqual(await shopierConnection({env:{}}),{configured:false,connected:false,reason:'not_configured'});assert.deepEqual(await shopierConnection({env:{SHOPIER_PAT:'secret'},fetchImpl:async()=>new Response('secret',{status:401})}),{configured:true,connected:false,reason:'unauthorized'});});
