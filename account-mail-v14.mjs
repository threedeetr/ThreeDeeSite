import {randomUUID,createHash} from 'node:crypto';
import {postEmail} from './delivery-retry-v64.mjs';
export const resetMailReady=()=>Boolean(process.env.RESEND_API_KEY&&process.env.RESET_FROM);
export function accountMailKey(kind,email,token){return 'account/'+kind+'/'+createHash('sha256').update(JSON.stringify([email,token])).digest('hex');}
export async function accountMail(url,options,transport=postEmail,log=console){try{const response=await transport(url,options);log.info('Hesap e-postası sağlayıcı tarafından kabul edildi.');return response;}catch(e){log.warn('Hesap e-postası gönderimi başarısız.');throw e;}}
export async function sendResetMail(email,token){
 const url='https://threedee.site/#reset='+encodeURIComponent(token);
 const r=await accountMail('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','User-Agent':'ThreeDee/68','Idempotency-Key':accountMailKey('reset',email,token)},body:JSON.stringify({from:process.env.RESET_FROM,to:[email],subject:'ThreeDee — Şifre sıfırlama',text:`Şifreni yenilemek için bu bağlantıyı aç:\n${url}\nBağlantı 30 dakika geçerlidir ve yalnızca bir kez kullanılabilir. Bu isteği sen yapmadıysan e-postayı yok say.`}),signal:AbortSignal.timeout(10000)});
 
}
export async function sendVerifyMail(email,token){
 const url='https://threedee.site/#verify='+encodeURIComponent(token);
 const r=await accountMail('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','User-Agent':'ThreeDee/68','Idempotency-Key':accountMailKey('verify',email,token)},body:JSON.stringify({from:process.env.RESET_FROM,to:[email],subject:'ThreeDee — E-posta doğrulama',text:`E-posta adresini doğrulamak için bağlantıyı aç:\n${url}\nBağlantı 24 saat geçerli ve tek kullanımlıktır. Hesap açmadıysan yok say.`}),signal:AbortSignal.timeout(10000)});
}
export async function sendPaymentMail(email,reference,approved,late=false){
 if(!resetMailReady())return false;
 const r=await postEmail('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','User-Agent':'ThreeDee/64','Idempotency-Key':'payment/'+randomUUID()},body:JSON.stringify({from:process.env.RESET_FROM,to:[email],subject:'ThreeDee — '+reference+' ödeme bildirimi',text:`${reference} numaralı siparişinin ödeme bildirimi ${approved?(late?'doğrulandı; ancak sipariş iptal durumundadır. Yeni sipariş açılmadı; banka iadesi için mağazayla iletişime geç.':'onaylandı.'):'doğrulanamadı.'} Güncel bilgileri ve varsa ret açıklamasını https://threedee.site/hesabim?bolum=orders adresinden kontrol edebilirsin. Bu e-posta bir banka dekontu değildir.`}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('E-posta sağlayıcısı HTTP '+r.status);return true;
}

export async function sendOrderMail(email,event){if(!resetMailReady()||!email||!event?.email)return false;const r=await postEmail('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','User-Agent':'ThreeDee/64','Idempotency-Key':'order/'+randomUUID()},body:JSON.stringify({from:process.env.RESET_FROM,to:[email],subject:'ThreeDee — '+event.title,text:event.message+'\n\nSiparişlerini https://threedee.site/hesabim?bolum=orders adresinden takip edebilirsin. Bu e-posta ödeme kanıtı değildir.'}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('Sipariş e-posta HTTP '+r.status);return true;}
