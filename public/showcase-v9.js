// The showcase consumes the existing active catalogue; never changes customer data.
const $=id=>document.getElementById(id);
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
const wrap=(n,size)=>(n%size+size)%size;
let cleanup=()=>{};
export function showcaseUnavailable(){cleanup();const root=$('showcaseCards');if(!root)return;const p=document.createElement('p');p.className='showcase-empty';p.textContent='Vitrin yüklenemedi.';root.replaceChildren(p);$('showcasePrev').hidden=$('showcaseNext').hidden=$('showcaseControls').hidden=true;$('showcaseLabel').disabled=true;}
export function mountShowcase(products,onOpen){
 cleanup();
 const art=$('heroArt'), stage=$('showcaseCards'), prev=$('showcasePrev'), next=$('showcaseNext'), controls=$('showcaseControls'), pause=$('showcasePause'), dots=$('showcaseDots'), label=$('showcaseLabel');
 const rows=products.filter(p=>p&&p.image&&p.id);const n=rows.length;
 let index=0,slots=[],timer=0,paused=motion.matches,visible=true,hover=false,down=null,suppressUntil=0,disposed=false;
 const listeners=[],removals=new Set();
 function listen(node,type,fn,opts){node.addEventListener(type,fn,opts);listeners.push(()=>node.removeEventListener(type,fn,opts));}
 function role(node,r){node.dataset.role=r;}
 function make(i,r){const p=rows[i],b=document.createElement('button'),face=document.createElement('span'),img=document.createElement('img');b.type='button';b.className='showcase-slot';b.dataset.product=p.id;b.setAttribute('aria-label',p.name+' — ürünü incele');role(b,r);face.className='showcase-face';img.alt=p.name;img.draggable=false;img.decoding='async';img.fetchPriority=r==='center'?'auto':'low';const fit=()=>img.classList.toggle('landscape',img.naturalWidth>img.naturalHeight);img.addEventListener('load',fit);img.src=p.image;if(img.complete)fit();face.append(img);b.append(face);b.addEventListener('click',()=>{if(Date.now()<suppressUntil)return;if(typeof onOpen==='function')onOpen(p);});stage.append(b);return b;}
 function remove(node,direction){node.tabIndex=-1;node.disabled=true;node.setAttribute('aria-hidden','true');role(node,direction);if(motion.matches){node.remove();return;}const id=setTimeout(()=>{node.remove();removals.delete(id)},680);removals.add(id);}
 function newSlot(i,r,from){const b=make(i,from);if(from!==r){b.getBoundingClientRect();role(b,r);}return b;}
 function update(){label.textContent=rows[index].name.toLocaleUpperCase('tr-TR');for(let i=0;i<dots.children.length;i++)dots.children[i].classList.toggle('active',i===index);}
 function step(dir){if(n<2||disposed)return;const nextIndex=wrap(index+dir,n);if(n===2){const old=slots;slots=[];old.forEach(b=>remove(b,dir>0?'out-left':'out-right'));slots=[newSlot(nextIndex,'center',dir>0?'out-right':'out-left'),newSlot(wrap(nextIndex+1,n),'right','out-right')];}else if(dir>0){remove(slots.shift(),'out-left');role(slots[0],'left');role(slots[1],'center');slots.push(newSlot(wrap(nextIndex+1,n),'right','out-right'));}else{remove(slots.pop(),'out-right');role(slots[1],'right');role(slots[0],'center');slots.unshift(newSlot(wrap(nextIndex-1,n),'left','out-left'));}index=nextIndex;update();}
 function tick(){if(!paused&&!document.hidden&&visible&&!hover&&!art.querySelector(':focus-visible')&&!document.querySelector('dialog[open]')&&!down)step(1);}
 function restart(){clearInterval(timer);if(n>1&&!paused)timer=setInterval(tick,5500);}
 function paintPause(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-pressed',String(paused));pause.setAttribute('aria-label',paused?'Otomatik geçişi başlat':'Otomatik geçişi durdur');}
 stage.replaceChildren();dots.replaceChildren();prev.hidden=next.hidden=controls.hidden=n<2;label.disabled=!n;
 if(!n){const p=document.createElement('p');p.className='showcase-empty';p.textContent='Henüz vitrinde kartlık yok.';stage.append(p);label.textContent='Kartlık koleksiyonu';return;}
 if(n>=3)slots=[make(n-1,'left'),make(0,'center'),make(1,'right')];else if(n===2)slots=[make(0,'center'),make(1,'right')];else slots=[make(0,'center')];
 // Limit visual pagination for unusually large catalogues; label shows the product name.
 if(n<=15){for(let i=0;i<n;i++){const d=document.createElement('span');d.className='showcase-dot';dots.append(d);}}
 update();paintPause();restart();
 listen(label,'click',()=>{if(!disposed&&typeof onOpen==='function')onOpen(rows[index]);});
 listen(prev,'click',()=>{step(-1);restart()});listen(next,'click',()=>{step(1);restart()});listen(pause,'click',()=>{paused=!paused;paintPause();restart()});
 listen(art,'pointerenter',e=>{if(e.pointerType==='mouse')hover=true});listen(art,'pointerleave',()=>{hover=false});
 listen(art,'keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);restart();}});
 listen(stage,'pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;down={x:e.clientX,y:e.clientY,id:e.pointerId};});
 listen(window,'pointerup',e=>{if(!down||e.pointerId!==down.id)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;if(n>1&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3){suppressUntil=Date.now()+500;step(dx<0?1:-1);restart();}});
 listen(window,'pointercancel',()=>{down=null});
 listen(motion,'change',e=>{if(e.matches){paused=true;paintPause();restart();}});
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:.15}):null;observer?.observe(art);
 cleanup=()=>{disposed=true;clearInterval(timer);for(const id of removals)clearTimeout(id);removals.clear();listeners.forEach(fn=>fn());observer?.disconnect();};
}
