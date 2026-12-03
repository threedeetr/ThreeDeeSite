const nav=document.querySelector('.mobile-nav-v21');
const mark=name=>nav.querySelectorAll('button').forEach(b=>{if(b.dataset.mobileNav===name)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');});
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function go(id){document.getElementById(id)?.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});}
nav.addEventListener('click',e=>{const b=e.target.closest('button[data-mobile-nav]');if(!b)return;const key=b.dataset.mobileNav;mark(key);if(key==='home'){window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'});}else if(key==='products')go('collection');else if(key==='search'){const input=document.getElementById('search');input.focus({preventScroll:true});go('collection');}else if(key==='account'){document.getElementById('accountToggle').click();}});
const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting&&!document.querySelector('dialog[open]')&&document.activeElement?.id!=='search')mark(e.target.id==='collection'?'products':'home');},{rootMargin:'-25% 0px -45% 0px'});for(const id of ['paymentIntro','hero','collection']){const el=document.getElementById(id);if(el)observer.observe(el);}
async function maintenanceCheck(){if(document.hidden)return;try{const r=await fetch('/api/maintenance-status',{cache:'no-store'});if(r.ok&&(await r.json()).active)location.reload();}catch{}}
setInterval(maintenanceCheck,15000);document.addEventListener('visibilitychange',maintenanceCheck);maintenanceCheck();
