import {openModal,closeModal} from './modal.js';
const labels={info:'BİLGİLENDİRME',campaign:'KAMPANYA',news:'YENİLİK'};
const actions={collection:['Ürünleri keşfet','/#collection'],design:['Kartlığını tasarla','/tasarla']};
const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};
export function showAnnouncement(a,{onDismiss=()=>{},preview=false}={}){
 const d=node('dialog','td-ann-dialog');d.setAttribute('aria-labelledby','tdAnnHeadingV52');d.dataset.kind=Object.hasOwn(labels,a.kind)?a.kind:'info';
 const top=node('div','td-ann-top');const brand=node('div','td-ann-brand');const img=node('img');img.src='/images/brand-logo.webp';img.alt='';brand.append(img,node('span','','ThreeDee.'));const x=node('button','td-ann-x','×');x.type='button';x.setAttribute('aria-label',preview?'Önizlemeyi kapat':'Kapat, tekrar gösterme');top.append(brand,x);
 const icon=node('div','td-ann-symbol',a.kind==='campaign'?'%':a.kind==='news'?'✦':'i');icon.setAttribute('aria-hidden','true');
 const kicker=node('div','td-ann-kicker',labels[a.kind]||labels.info),h=node('h2','',a.title);h.id='tdAnnHeadingV52';
 const msg=node('p','td-ann-message',a.message);const footer=node('div','td-ann-footer');let dismissed=false;
 function finish(){if(dismissed)return;dismissed=true;if(!preview)onDismiss();closeModal(d);d.remove();}
 const ok=node('button','td-ann-ok',preview?'Önizlemeyi kapat':'Anladım, tekrar gösterme');ok.type='button';ok.onclick=finish;x.onclick=finish;
 if(Object.hasOwn(actions,a.action)){const [label,href]=actions[a.action],cta=node('button','td-ann-link',label+' ↗');cta.type='button';cta.onclick=()=>{if(preview)return;finish();location.assign(href)};if(preview)cta.disabled=true;footer.append(cta)}
 footer.append(ok);d.append(top,icon,kicker,h,msg,footer);document.body.append(d);openModal(d);return d;
}
