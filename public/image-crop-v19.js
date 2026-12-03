// Client-side crop: the same 2:3 face used by the storefront and POS.
export function createCropEditor({onApply,onBusy,onError}){
 const $=s=>document.querySelector(s), panel=$('#imageCrop'), canvas=$('#cropCanvas'), ctx=canvas.getContext('2d',{alpha:false}), zoom=$('#cropZoom'), fit=$('#cropFit');
 const W=canvas.width,H=canvas.height;
 let source=null,angle=0,scale=1,dx=0,dy=0,contain=false,drag=null,sequence=0;
 function geometry(){const swapped=angle%180!==0;const w=swapped?source.naturalHeight:source.naturalWidth,h=swapped?source.naturalWidth:source.naturalHeight;const base=(contain?Math.min:Math.max)(W/w,H/h);return {w:w*base*scale,h:h*base*scale,factor:base*scale};}
 function paint(){if(!source)return;const g=geometry(),limitX=Math.max(0,(g.w-W)/2),limitY=Math.max(0,(g.h-H)/2);dx=Math.max(-limitX,Math.min(limitX,dx));dy=Math.max(-limitY,Math.min(limitY,dy));ctx.fillStyle='#10100f';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(W/2+dx,H/2+dy);ctx.rotate(angle*Math.PI/180);ctx.scale(g.factor,g.factor);ctx.drawImage(source,-source.naturalWidth/2,-source.naturalHeight/2);ctx.restore();$('#cropZoomValue').value='%'+Math.round(scale*100);zoom.value=scale;fit.textContent=contain?'Çerçeveyi doldur':'Tam sığdır';}
 function cancel(){sequence++;source=null;drag=null;panel.hidden=true;onBusy(false);}
 function load(url,revoke=false){const token=++sequence;source=null;drag=null;panel.hidden=true;onBusy(true);onError('');const img=new Image();img.onload=()=>{if(revoke)URL.revokeObjectURL(url);if(token!==sequence)return;source=img;angle=img.naturalWidth>img.naturalHeight?90:0;scale=1;dx=dy=0;contain=false;panel.hidden=false;paint();};img.onerror=()=>{if(revoke)URL.revokeObjectURL(url);if(token!==sequence)return;cancel();onError('Fotoğraf açılamadı. Başka bir JPG, PNG veya WebP seç.');};img.src=url;}
 function openFile(file){if(file.size>20_000_000||!['image/png','image/jpeg','image/webp'].includes(file.type)){onError('En fazla 20 MB boyutunda JPG, PNG veya WebP seç.');return;}load(URL.createObjectURL(file),true);}
 zoom.oninput=()=>{scale=Number(zoom.value);paint();};
 $('#cropRotate').onclick=()=>{angle=(angle+90)%360;dx=dy=0;paint();};
 fit.onclick=()=>{contain=!contain;scale=1;dx=dy=0;paint();};
 $('#cropReset').onclick=()=>{if(!source)return;angle=source.naturalWidth>source.naturalHeight?90:0;scale=1;dx=dy=0;contain=false;paint();};
 canvas.addEventListener('pointerdown',e=>{if(!source||drag||e.button!==0)return;canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx,dy};});
 canvas.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const r=canvas.getBoundingClientRect();dx=drag.dx+(e.clientX-drag.x)*W/r.width;dy=drag.dy+(e.clientY-drag.y)*H/r.height;paint();});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(drag?.id===e.pointerId)drag=null;});
 canvas.addEventListener('keydown',e=>{const moves={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]};if(!source||!moves[e.key])return;e.preventDefault();dx+=moves[e.key][0];dy+=moves[e.key][1];paint();});
 $('#cropCancel').onclick=()=>cancel();
 $('#cropApply').onclick=()=>{if(!source)return;try{paint();let quality=.9,result=canvas.toDataURL('image/webp',quality);while(result.length>1_450_000&&quality>.45){quality-=.1;result=canvas.toDataURL('image/webp',quality);}if(result.length>1_450_000)throw Error('Görsel çok büyük. Daha sade bir fotoğraf seç.');onApply(result);cancel();onError('');}catch(e){onError(e.message||'Fotoğraf kaydedilemedi.');}};
 return {openFile,openExisting:url=>load(url),cancel};
}
