// Scroll only drives SVG transforms; never resize the stage on scroll or call scrollTo except on explicit arrow activation.
const root=document.querySelector('#paymentIntro');
const stage=root.querySelector('.pay-stage');
const nav=document.querySelector('.nav');
const card=root.querySelector('#paymentCard');
const arrow=root.querySelector('#scrollButton');
const next=root.querySelector('#posContinue');
const status=root.querySelector('#stageStatus');
const bar=root.querySelector('#progress');
const glow=root.querySelector('#tapGlow');
const lamp=root.querySelector('#statusLight');
const screens=['ready','processing','success'].map(k=>root.querySelector('#'+k+'Screen'));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
let pending=false,lastState=-1;
// Select once per page load; scrolling never changes the selected product.
export function choosePaymentProduct(products,settings={},random=Math.random){
 const visible=products.filter(p=>p.active&&p.image);
 return visible.find(p=>p.id===settings.posProductId)||visible[Math.floor(random()*visible.length)]||null;
}
let imageGeneration=0,clearImageListeners=()=>{};
export function setPaymentProduct(products,settings){
 const product=choosePaymentProduct(products,settings);
 const image=root.querySelector('#posProductImage');
 const fallback=root.querySelector('#posFallback');
 const svg=root.querySelector('.pos-canvas svg');
 const generation=++imageGeneration;
 clearImageListeners();
 // Keep the local artwork visible until the actual product has loaded.
 image.setAttribute('visibility','hidden');
 fallback.setAttribute('visibility','visible');
 image.removeAttribute('href');
 svg.setAttribute('aria-label','POS cihazı ve Yetersiz Bakiye kartlığı');
 if(product){
  const probe=new Image();
  probe.onload=()=>{
   if(generation!==imageGeneration)return;
   const landscape=probe.naturalWidth>probe.naturalHeight;
   // Rotate horizontal artwork without distorting its aspect ratio.
   image.setAttribute('x',landscape?'-84':'-56');
   image.setAttribute('y',landscape?'-56':'-84');
   image.setAttribute('width',landscape?'168':'112');
   image.setAttribute('height',landscape?'112':'168');
   image.setAttribute('transform',landscape?'rotate(90)':'');
   const ready=()=>{if(generation!==imageGeneration)return;cleanup();image.setAttribute('visibility','visible');fallback.setAttribute('visibility','hidden');svg.setAttribute('aria-label','POS cihazı ve '+product.name+' kartlığı');};
   const failed=()=>{if(generation!==imageGeneration)return;cleanup();image.removeAttribute('href');};
   const cleanup=()=>{image.removeEventListener('load',ready);image.removeEventListener('error',failed);};
   clearImageListeners=cleanup;
   image.addEventListener('load',ready);image.addEventListener('error',failed);
   image.setAttribute('href',product.image);
  };
  probe.src=product.image;
 }
 return product;
}
let cachedMetrics=null;function measureStage(){cachedMetrics={top:parseFloat(getComputedStyle(stage).top)||0,travel:Math.max(1,root.offsetHeight-stage.offsetHeight)};}function metrics(){if(!cachedMetrics||!('ResizeObserver' in window))measureStage();return cachedMetrics;}
function update(){
 pending=false;
 // Read geometry before writing presentation. Stable svh avoids mobile URL-bar resize jumps.
 const {top,travel}=metrics();const p=clamp((top-root.getBoundingClientRect().top)/travel);
 const t=clamp(p/.72);const ease=reduce.matches?(p>=.72?1:0):t*t*(3-2*t);
 card.setAttribute('transform',`translate(200 ${470-90*ease}) rotate(${-8+8*ease}) scale(${1-.07*ease})`);
 const state=p>=.8?2:p>=.69?1:0;
 if(state!==lastState){screens.forEach((s,i)=>{s.style.opacity=String(i===state?1:0);s.setAttribute('aria-hidden',String(i!==state));});lamp.setAttribute('fill',state===2?'#d8ff35':'#94a17a');status.textContent=['Ödeme anını görmek için aşağı kaydır','Temassız işlem yapılıyor…','Ödeme tamamlandı · Koleksiyonu keşfet'][state];next.hidden=state!==2;lastState=state;}
 glow.style.opacity=String(clamp((p-.64)*8)*.7);bar.style.transform=`scaleX(${p})`;
 arrow.style.opacity=String(1-clamp(p/.18));arrow.disabled=p>.14;
}
function schedule(){if(document.body.classList.contains('td-product-page')||document.body.classList.contains('td-account-page'))return;if(!pending){pending=true;requestAnimationFrame(update);}}
function measureHeader(){const h=Math.ceil(nav.getBoundingClientRect().height);if(h>0)document.documentElement.style.setProperty('--pos-nav',`${h}px`);measureStage();schedule();}
if('ResizeObserver' in window){const observer=new ResizeObserver(measureHeader);observer.observe(nav);observer.observe(root);observer.observe(stage);}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',measureHeader,{passive:true});addEventListener('pageshow',schedule);reduce.addEventListener('change',schedule);
arrow.addEventListener('click',()=>{const {top,travel}=metrics();window.scrollTo({top:window.scrollY+root.getBoundingClientRect().top-top+travel*.86,behavior:reduce.matches?'instant':'smooth'});});
next.addEventListener('click',()=>document.querySelector('#hero').scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'}));
measureHeader();if(!document.body.classList.contains('td-product-page')&&!document.body.classList.contains('td-account-page'))update();
