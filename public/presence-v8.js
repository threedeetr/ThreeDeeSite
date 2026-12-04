import {visitorId} from './community-v7.js?v=38';
import {analyticsEnabled} from './cookie-v38.js?v=38';
const tab=crypto.randomUUID();let sequence=0,productId=null,latest=null,started=false,lastSuccess=0,pageActive=true;
const interval=5000;
export function paintPresence(){
 const allowed=analyticsEnabled();const fresh=allowed&&latest&&Date.now()-lastSuccess<15000;
 const site=document.querySelector('#sitePresence');if(site){site.classList.toggle('is-live',!!fresh);document.querySelector('#sitePresenceText').textContent=fresh?`${latest.total} kişi aktif`:(allowed?'Canlı sayı bekleniyor…':'Canlı sayaç kapalı');}
 for(const el of document.querySelectorAll('[data-live-product]')){const n=fresh?Number(latest.products[el.dataset.liveProduct]||0):null;el.classList.toggle('has-viewers',n>0);const dot=document.createElement('span');dot.className='presence-dot';dot.setAttribute('aria-hidden','true');el.replaceChildren(dot,document.createTextNode(n===null?(allowed?'Canlı sayı bekleniyor…':'Canlı sayaç kapalı'):`${n} kişi inceliyor`));}
}
function send(visible){const visitor=visitorId();if(!visitor){latest=null;paintPresence();return;}const seq=++sequence;const payload={visitor,tab,seq,visible,productId:visible?productId:null};
 fetch('/api/community/presence',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),keepalive:true,...(visible?{signal:AbortSignal.timeout(4500)}:{})}).then(async r=>{if(!r.ok)throw Error('presence');const data=await r.json();if(seq!==sequence||!visible||document.hidden||!pageActive)return;latest=data;lastSuccess=Date.now();paintPresence();}).catch(()=>{if(seq===sequence&&visible)paintPresence();});
}
function refresh(){if(pageActive&&!document.hidden)send(true);}
export function setViewedProduct(id){if(productId===id)return;productId=id;refresh();}
export function startPresence(){if(started)return;started=true;document.addEventListener('td-cookie-choice',()=>{latest=null;paintPresence();refresh();});paintPresence();refresh();setInterval(refresh,interval);document.addEventListener('visibilitychange',()=>{if(document.hidden){send(false);latest=null;}else refresh();});window.addEventListener('pagehide',()=>{pageActive=false;send(false);latest=null;});window.addEventListener('pageshow',()=>{pageActive=true;refresh();});}
