import {showAnnouncement} from './announcement-view-v52.js';
const key='td-announcement-seen-v52',ttl=180*86400000;let tried=false,items=null,deadline=0;const memory={};
function read(){let data={};try{const v=JSON.parse(localStorage.getItem(key)||'{}');if(v&&typeof v==='object'&&!Array.isArray(v))data=v;}catch{}const now=Date.now();return Object.fromEntries(Object.entries({...data,...memory}).filter(([k,t])=>/^[a-zA-Z0-9-]{1,80}:\d+$/.test(k)&&Number.isFinite(t)&&t<=now&&t>now-ttl).sort((a,b)=>b[1]-a[1]).slice(0,100));}
function dismiss(a){const k=a.id+':'+a.revision;memory[k]=Date.now();const data=read();try{localStorage.setItem(key,JSON.stringify(data))}catch{}}
function blocked(){return document.hidden||!!document.querySelector('dialog[open],.cookie-choice:not([hidden])');}
function attempt(){if(tried||!items)return;if(Date.now()>deadline)return;if(blocked()){setTimeout(attempt,450);return;}const seen=read(),a=items.find(x=>!seen[x.id+':'+x.revision]&&(!x.end||Date.parse(x.end)>Date.now()));if(!a)return;tried=true;try{showAnnouncement(a,{onDismiss:()=>dismiss(a)});}catch(e){console.warn('Duyuru açılamadı',e);}}
async function start(){if(!['/','/index.html'].includes(location.pathname)||['tasarim','duyuru'].some(k=>new URLSearchParams(location.search).has(k)))return;try{const r=await fetch('/api/announcements',{cache:'no-store'});if(!r.ok)return;const d=await r.json();if(!Array.isArray(d.items))return;items=d.items;deadline=Date.now()+60000;setTimeout(attempt,1200);}catch{}}
start();
