import test from 'node:test';import assert from 'node:assert/strict';
test('Escape dismisses product details, restores focus and keeps dirty forms protected',async()=>{
 const props=new Map();let focused=0,locked=false,scrollRestored=0;
 const trigger={isConnected:true,focus:()=>focused++};
 const style={getPropertyValue:p=>props.get(p)||'',getPropertyPriority:()=>'',setProperty:(p,v)=>props.set(p,v),removeProperty:p=>props.delete(p)};
 globalThis.document={documentElement:{classList:{add:()=>locked=true,remove:()=>locked=false}},body:{style},activeElement:trigger};
 globalThis.window={scrollX:0,scrollY:12,scrollTo:()=>scrollRestored++};
 const {openModal,closeModal}=await import('../public/modal.js');
 function dialog(id,dirty=false){const events={};return {id,open:false,addEventListener:(n,fn)=>events[n]=fn,showModal(){this.open=true;},close(){this.open=false;events.close?.();},querySelector:s=>s==='.review-form'&&dirty?{querySelector:q=>q==='textarea'?{value:'Unsaved review'}:null}:null,escape(){events.cancel?.({preventDefault(){}});}}}
 const product=dialog('detail');openModal(product);assert.equal(locked,true);product.escape();assert.equal(product.open,false);assert.equal(locked,false);assert.equal(focused,1);assert.equal(scrollRestored,1);
 const dirty=dialog('detail',true);openModal(dirty);dirty.escape();assert.equal(dirty.open,true);closeModal(dirty);
 const editor=dialog('editor');openModal(editor);editor.escape();assert.equal(editor.open,true);closeModal(editor);
});
