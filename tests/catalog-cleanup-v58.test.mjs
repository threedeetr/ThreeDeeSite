import test from 'node:test';
import assert from 'node:assert/strict';
import {stripExternalStoreFields} from '../catalog-cleanup-v58.mjs';
test('obsolete links removed; product and native payment settings preserved',()=>{
 const db={settings:{shopUrl:'https://example.com',multiUrl:'https://example.com',nativeOrdersEnabled:true,shippingFee:50},products:[{id:'a',name:'Kartlık',stockTotal:10,price:100,shopUrl:'https://example.com'}],paymentV45:{enabled:true,iban:'test'},campaigns:[{id:'c'}]};
 const expected={settings:{nativeOrdersEnabled:true,shippingFee:50},products:[{id:'a',name:'Kartlık',stockTotal:10,price:100}],paymentV45:{enabled:true,iban:'test'},campaigns:[{id:'c'}]};
 assert.deepEqual(stripExternalStoreFields(db),expected);assert.deepEqual(stripExternalStoreFields(db),expected);
});
