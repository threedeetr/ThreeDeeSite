const $=s=>document.querySelector(s);
const status=$('#pwaStatus'),help=$('#pwaHelp'),enable=$('#enablePush'),disable=$('#disablePush'),test=$('#testPush'),install=$('#installAdmin');
const supported=window.isSecureContext&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
let installPrompt,regPromise,config,active=false,busy=false,loggedIn=false;
const setStatus=t=>status.textContent=t;
function hint(t){help.textContent=t;help.hidden=!t;}
async function api(name,method='GET',data){const r=await fetch('/api/push/'+name,{method,cache:'no-store',credentials:'same-origin',headers:data===undefined?{}:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});const d=await r.json();if(!r.ok)throw Error(d.error||'Bildirim işlemi başarısız.');return d;}
function bytes(key){return Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-key.length%4)%4)),c=>c.charCodeAt(0));}
function ui(){enable.disabled=busy||!loggedIn||!supported||!config||active||Notification.permission==='denied';disable.hidden=!active;test.hidden=!active;disable.disabled=test.disabled=busy;}
const adminPath=location.pathname.replace(/\/+$/,'');
function registration(){if(!regPromise){regPromise=navigator.serviceWorker.register(adminPath+'/sw.js',{scope:adminPath,updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).catch(e=>{regPromise=null;throw e;});}return regPromise;}
// Register on the login screen too, so install works before login.
if(window.isSecureContext&&'serviceWorker' in navigator)registration().catch(()=>{});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
window.addEventListener('appinstalled',()=>{installPrompt=null;install.hidden=true;hint('Uygulama yüklendi. Ana ekranından açabilirsin.');});
if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone)install.hidden=true;
install.onclick=async()=>{if(installPrompt){const p=installPrompt;installPrompt=null;try{await p.prompt();const result=await p.userChoice;if(result.outcome==='accepted')hint('Yükleme onaylandı. Ana ekranını kontrol et.');}catch{hint('Chrome menüsü → Ana ekrana ekle / Uygulamayı yükle.');}}else hint('Android Chrome’da sağ üstteki ⋮ menüsüne dokun → Ana ekrana ekle veya Uygulamayı yükle.');};
async function refresh(){if(!loggedIn||busy)return;if(!supported){setStatus('Bildirim için HTTPS ve destekleyen bir tarayıcı gerekli. Android Chrome kullan.');ui();return;}busy=true;ui();try{config=await api('config');const reg=await registration(),sub=await reg.pushManager.getSubscription();active=Notification.permission==='granted'&&!!sub&&(await api('status','POST',{endpoint:sub.endpoint})).enabled;setStatus(active?'Bu cihazda bildirimler açık.':Notification.permission==='denied'?'Bildirim izni engellenmiş. Chrome site ayarlarından izin ver.':'Bu cihazda bildirimler kapalı.');}catch(e){config=null;active=false;setStatus(e.message);}finally{busy=false;ui();}}
enable.onclick=async()=>{if(busy||!config)return;busy=true;ui();hint('');try{const permission=await Notification.requestPermission();if(permission!=='granted')throw Error('Bildirim izni verilmedi. Chrome site ayarlarını kontrol et.');const reg=await registration();let sub=await reg.pushManager.getSubscription();const key=bytes(config.publicKey);if(sub){const old=sub.options.applicationServerKey;if(!old||new Uint8Array(old).some((v,i)=>v!==key[i])||old.byteLength!==key.byteLength){await sub.unsubscribe();sub=null;}}if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});await api('subscribe','POST',sub.toJSON());active=true;setStatus('Bildirimler açık. Test bildirimi göndererek kontrol et.');}catch(e){setStatus(e.message);}finally{busy=false;ui();}};
async function unsubscribe(){if(!supported)return;const reg=await registration(),sub=await reg.pushManager.getSubscription();if(!sub){active=false;return;}let error;try{await api('unsubscribe','POST',{endpoint:sub.endpoint});}catch(e){error=e;}try{await sub.unsubscribe();}catch(e){error=error||e;}active=false;if(error)throw error;}
disable.onclick=async()=>{if(busy)return;busy=true;ui();try{await unsubscribe();setStatus('Bu cihazda bildirimler kapatıldı.');}catch(e){setStatus('Kapatma işlemini doğrulayamadık: '+e.message);}finally{busy=false;ui();}};
test.onclick=async()=>{if(busy)return;busy=true;ui();try{const reg=await registration(),sub=await reg.pushManager.getSubscription();if(!sub)throw Error('Bildirimleri yeniden aç.');await api('test','POST',{endpoint:sub.endpoint});setStatus('Test isteği bildirim servisine iletildi. Telefon bildirimlerini kontrol et.');}catch(e){setStatus(e.message);}finally{busy=false;ui();}};
// Explicit logout disables push on this device. Natural session expiry does not.
export async function disableOnLogout(){try{await unsubscribe();}catch{hint('Bildirim aboneliği kaldırılamadıysa telefon ayarlarından bildirimi kapatabilirsin.');}}
document.addEventListener('td-admin-ready',()=>{loggedIn=true;refresh();});
document.addEventListener('td-admin-logout',()=>{loggedIn=false;config=null;active=false;ui();});
window.addEventListener('focus',()=>{if(loggedIn)refresh();});
if(!$('#dashboard').hidden){loggedIn=true;refresh();}else ui();
