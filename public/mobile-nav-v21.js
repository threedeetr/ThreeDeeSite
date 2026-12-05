const nav=document.querySelector('.mobile-nav-v21');
const input=document.getElementById('search');
const done=document.getElementById('searchDone');
const root=document.documentElement,accountPage=document.body.classList.contains('td-account-page');
const mobile=matchMedia('(max-width:850px)');
const mark=name=>nav.querySelectorAll('[data-mobile-nav]').forEach(b=>{if(b.dataset.mobileNav===name)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');});
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function go(id){document.getElementById(id)?.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});}
// The keyboard changes the visual viewport, not necessarily the layout viewport.
// Reveal the actual search field rather than scrolling to the collection heading.
let raf=0, settling=[], baseline=window.visualViewport?.height||window.innerHeight, keyboardSeen=false;
function revealSearch(force=false){
 if(!mobile.matches||document.activeElement!==input||document.querySelector('dialog[open]'))return;
 const vv=window.visualViewport;
 const top=vv?.offsetTop||0, height=vv?.height||window.innerHeight;
 const header=document.querySelector('body>header.nav');
 const headerBottom=header?.getBoundingClientRect().bottom||0;
 const upper=Math.max(top,headerBottom)+10,lower=top+height-12;
 const r=input.closest('.search').getBoundingClientRect();
 if(lower-upper<r.height)return;
 if(force||r.top<upper||r.bottom>lower){
   const target=upper+Math.min(24,Math.max(0,(lower-upper-r.height)/3));
   window.scrollBy({top:r.top-target,behavior:'instant'});
 }
}
function scheduleReveal(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>revealSearch());}
function clearSettling(){for(const id of settling)clearTimeout(id);settling=[];cancelAnimationFrame(raf);}
function syncSearch(){
 const active=mobile.matches&&document.activeElement===input;
 root.classList.toggle('td-search-active',active);
 if(done)done.hidden=!active;
 if(active){mark('products');scheduleReveal();}else {clearSettling();keyboardSeen=false;baseline=window.visualViewport?.height||window.innerHeight;}
}
function startSearch(){
 // Scroll and focus synchronously from the tap, so Android/iOS can open the IME.
 if(mobile.matches)input.closest('.search').scrollIntoView({block:'center',behavior:'instant'});
 input.focus({preventScroll:true});syncSearch();revealSearch(true);
 clearSettling();settling=[100,250,500].map(ms=>setTimeout(()=>revealSearch(),ms));
}
input.addEventListener('focus',()=>{syncSearch();clearSettling();settling=[100,250,500].map(ms=>setTimeout(()=>revealSearch(),ms));});
input.addEventListener('blur',()=>{syncSearch();if(nav.querySelector('[data-mobile-nav="search"][aria-current]'))mark('products');});
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();input.blur();}});
// Prevent the Done button from taking focus before its click can run.
done?.addEventListener('pointerdown',e=>e.preventDefault());
done?.addEventListener('click',()=>input.blur());
mobile.addEventListener('change',syncSearch);
function viewportChanged(){
 const height=window.visualViewport?.height||window.innerHeight;
 if(document.activeElement!==input||!mobile.matches){baseline=height;keyboardSeen=false;return;}
 const drop=baseline-height;
 if(drop>110)keyboardSeen=true;
 if(keyboardSeen&&drop<60){input.blur();return;}
 scheduleReveal();
}
window.addEventListener('resize',viewportChanged,{passive:true});
window.visualViewport?.addEventListener('resize',viewportChanged,{passive:true});
document.addEventListener('td-nav-intent',e=>mark(e.detail));nav.addEventListener('click',e=>{const b=e.target.closest('[data-mobile-nav]');if(!b)return;const key=b.dataset.mobileNav;root.dataset.tdNavIntent=key;mark(key);if(key==='designer')return;if(accountPage||document.body.classList.contains('td-product-page')){if(key==='home')location.assign('/');else if(key==='products')location.assign('/#collection');else if(key==='account')document.getElementById('accountToggle').click();return;}if(key==='home'){window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'});}else if(key==='products')go('collection');else if(key==='account')document.getElementById('accountToggle').click();});
const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting&&!['account','designer'].includes(root.dataset.tdNavIntent)&&!document.querySelector('dialog[open]')&&document.activeElement!==input)mark(e.target.id==='collection'?'products':'home');},{rootMargin:'-25% 0px -45% 0px'});if(root.dataset.tdNavIntent)mark(root.dataset.tdNavIntent);else if(accountPage)mark('account');else if(document.body.classList.contains('td-product-page'))mark('products');else if(new URLSearchParams(location.search).get('ara')==='1'){requestAnimationFrame(()=>{input.closest('.search').scrollIntoView({block:'center'});input.focus({preventScroll:true});mark('products');});}for(const id of accountPage?[]:['paymentIntro','hero','collection']){const el=document.getElementById(id);if(el)observer.observe(el);}
async function maintenanceCheck(){if(document.hidden)return;try{const r=await fetch('/api/maintenance-status',{cache:'no-store'});if(r.ok&&(await r.json()).active)location.reload();}catch{}}
setInterval(maintenanceCheck,15000);document.addEventListener('visibilitychange',maintenanceCheck);maintenanceCheck();
