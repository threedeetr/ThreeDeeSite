
const $=s=>document.querySelector(s);
const canvas=$('#designerCanvas');
const ctx=canvas.getContext('2d',{willReadFrequently:true});
const preview=$('#processedPreview');
const submitStatus=$('#submitStatus');
const statusText=$('#statusText');
const colorCountText=$('#previewColorCount');
const paletteStatus=$('#paletteStatus');
const paletteGrid=$('#paletteGrid');
const paletteEditor=$('#paletteEditor');

const state={
  tool:'pen',
  brush:10,
  drawing:false,
  colorIndex:0,
  palette:['#111111','#ffffff','#ff4d4d','#f0d530'],
  history:[],
  redo:[],
  lastImage:null,
  processedDataUrl:''
};

function setStatus(msg){statusText.textContent=msg;}
function pushHistory(){
  try{state.history.push(canvas.toDataURL('image/png')); if(state.history.length>20) state.history.shift(); state.redo.length=0;}catch{}
}
function restoreFrom(url,target='history'){if(!url)return; const img=new Image(); img.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height); ctx.drawImage(img,0,0,canvas.width,canvas.height); updatePreview(); if(target==='history') setStatus('Geri alındı.');}; img.src=url;}
function resetCanvas(){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);updatePreview();}
function hexToRgb(hex){const x=hex.replace('#',''); return [parseInt(x.slice(0,2),16),parseInt(x.slice(2,4),16),parseInt(x.slice(4,6),16)];}
function rgbToHex(r,g,b){return '#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');}
function nearestPalette(r,g,b,palette){let best=palette[0],min=1e12; for(const c of palette){const [cr,cg,cb]=hexToRgb(c); const d=(r-cr)**2+(g-cg)**2+(b-cb)**2; if(d<min){min=d; best=c;}} return best;}
function renderPalette(){
  paletteGrid.replaceChildren();
  paletteEditor.replaceChildren();
  state.palette.forEach((color,index)=>{
    const sw=document.createElement('button'); sw.type='button'; sw.className='palette-swatch'+(state.colorIndex===index?' active':''); sw.style.background=color; sw.innerHTML=`<b>${index+1}</b>`; sw.onclick=()=>{state.colorIndex=index; renderPalette(); setStatus('Renk seçildi.');}; paletteGrid.append(sw);
    const label=document.createElement('label'); label.innerHTML=`Renk ${index+1}<input type="color" value="${color}">`;
    label.querySelector('input').oninput=e=>{state.palette[index]=e.target.value; renderPalette(); updatePreview();};
    paletteEditor.append(label);
  });
  paletteStatus.textContent=`${state.palette.length} renk modu açık.`;
  colorCountText.textContent=String(state.palette.length);
}
function pointerPosition(ev){const rect=canvas.getBoundingClientRect(); return {x:(ev.clientX-rect.left)*(canvas.width/rect.width), y:(ev.clientY-rect.top)*(canvas.height/rect.height)};}
function brushColor(){ return state.tool==='eraser' ? '#ffffff' : state.palette[state.colorIndex]; }
function drawPoint(x,y){ctx.fillStyle=brushColor(); ctx.beginPath(); ctx.arc(x,y,state.brush/2,0,Math.PI*2); ctx.fill();}
function drawLine(from,to){ctx.strokeStyle=brushColor(); ctx.lineCap='round'; ctx.lineJoin='round'; ctx.lineWidth=state.brush; ctx.beginPath(); ctx.moveTo(from.x,from.y); ctx.lineTo(to.x,to.y); ctx.stroke();}
function floodFill(startX,startY,fill){const imageData=ctx.getImageData(0,0,canvas.width,canvas.height); const data=imageData.data; const width=canvas.width; const idx=(startY*width+startX)*4; const target=[data[idx],data[idx+1],data[idx+2],data[idx+3]]; const replacement=[...hexToRgb(fill),255]; if(target.every((v,i)=>v===replacement[i])) return; const stack=[[startX,startY]]; const matches=i=> data[i]===target[0]&&data[i+1]===target[1]&&data[i+2]===target[2]&&data[i+3]===target[3]; while(stack.length){const [x,y]=stack.pop(); if(x<0||y<0||x>=canvas.width||y>=canvas.height) continue; const i=(y*width+x)*4; if(!matches(i)) continue; data[i]=replacement[0];data[i+1]=replacement[1];data[i+2]=replacement[2];data[i+3]=255; stack.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);} ctx.putImageData(imageData,0,0);}

let lastPoint=null;
canvas.addEventListener('pointerdown',ev=>{canvas.setPointerCapture(ev.pointerId); const p=pointerPosition(ev); pushHistory(); state.drawing=true; if(state.tool==='fill'){floodFill(Math.floor(p.x),Math.floor(p.y),state.palette[state.colorIndex]); updatePreview(); setStatus('Alan boyandı.'); state.drawing=false; return;} drawPoint(p.x,p.y); lastPoint=p; updatePreview();});
canvas.addEventListener('pointermove',ev=>{if(!state.drawing) return; const p=pointerPosition(ev); drawLine(lastPoint,p); lastPoint=p; updatePreview(false);});
['pointerup','pointercancel','pointerleave'].forEach(type=>canvas.addEventListener(type,()=>{if(state.drawing){state.drawing=false; lastPoint=null; updatePreview();}}));

document.querySelectorAll('[data-tool]').forEach(btn=>btn.onclick=()=>{document.querySelectorAll('[data-tool]').forEach(x=>x.classList.remove('active')); btn.classList.add('active'); state.tool=btn.dataset.tool; setStatus(btn.textContent+' seçildi.');});
document.querySelectorAll('.brush-btn').forEach(btn=>btn.onclick=()=>{document.querySelectorAll('.brush-btn').forEach(x=>x.classList.remove('active')); btn.classList.add('active'); state.brush=Number(btn.dataset.size||10); setStatus('Kalınlık güncellendi.');});
$('#undoBtn').onclick=()=>{const previous=state.history.pop(); if(!previous) return; state.redo.push(canvas.toDataURL('image/png')); restoreFrom(previous);};
$('#redoBtn').onclick=()=>{const next=state.redo.pop(); if(!next) return; state.history.push(canvas.toDataURL('image/png')); restoreFrom(next,'redo');};
$('#clearBtn').onclick=()=>{pushHistory(); resetCanvas(); setStatus('Şablon temizlendi.');};
$('#downloadBtn').onclick=()=>{const a=document.createElement('a'); a.href=state.processedDataUrl||canvas.toDataURL('image/png'); a.download='threedee-kartlik-tasarim.png'; a.click();};

function imageToCanvas(img){
  const scale=Math.max(canvas.width/img.width,canvas.height/img.height);
  const w=img.width*scale,h=img.height*scale;
  const x=(canvas.width-w)/2,y=(canvas.height-h)/2;
  ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.drawImage(img,x,y,w,h); updatePreview();
}
$('#imageUpload').onchange=e=>{const file=e.target.files?.[0]; if(!file) return; const reader=new FileReader(); reader.onload=()=>{const img=new Image(); img.onload=()=>{pushHistory(); state.lastImage=img; imageToCanvas(img); setStatus('Görsel şablona yerleştirildi.');}; img.src=reader.result;}; reader.readAsDataURL(file);};
$('#fitImage').onclick=()=>{if(!state.lastImage) return setStatus('Önce bir görsel yükle.'); pushHistory(); imageToCanvas(state.lastImage); setStatus('Görsel yeniden oturtuldu.');};

function applyPrintFriendly(){
  const temp=document.createElement('canvas'); temp.width=150; temp.height=225; const t=temp.getContext('2d',{willReadFrequently:true});
  t.imageSmoothingEnabled=true; t.drawImage(canvas,0,0,temp.width,temp.height);
  let image=t.getImageData(0,0,temp.width,temp.height); let d=image.data;
  const palette=state.palette.slice(0,4);
  for(let i=0;i<d.length;i+=4){ const best=nearestPalette(d[i],d[i+1],d[i+2],palette); const [r,g,b]=hexToRgb(best); d[i]=r; d[i+1]=g; d[i+2]=b; d[i+3]=255; }
  t.putImageData(image,0,0);
  const up=document.createElement('canvas'); up.width=canvas.width; up.height=canvas.height; const u=up.getContext('2d',{willReadFrequently:true});
  u.imageSmoothingEnabled=false; u.drawImage(temp,0,0,up.width,up.height);
  const out=u.getImageData(0,0,up.width,up.height); const o=out.data;
  // slight cleanup: merge isolated pixels
  for(let y=1;y<up.height-1;y+=2){for(let x=1;x<up.width-1;x+=2){const i=(y*up.width+x)*4; const current=rgbToHex(o[i],o[i+1],o[i+2]); const neighbors=[]; [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const j=((y+dy)*up.width+(x+dx))*4; neighbors.push(rgbToHex(o[j],o[j+1],o[j+2]));}); const counts=neighbors.reduce((a,c)=>(a[c]=(a[c]||0)+1,a),{}); let best=current,bestCount=0; for(const [k,v] of Object.entries(counts)){ if(v>bestCount){bestCount=v; best=k; }} if(best!==current&&bestCount>=3){const [r,g,b]=hexToRgb(best); o[i]=r;o[i+1]=g;o[i+2]=b;} }}
  u.putImageData(out,0,0);
  ctx.clearRect(0,0,canvas.width,canvas.height); ctx.drawImage(up,0,0); state.processedDataUrl=canvas.toDataURL('image/png'); preview.src=state.processedDataUrl; setStatus('Tasarım 0.4 nozzle baskıya göre sadeleştirildi.');
}
function updatePreview(process=true){ if(process){ const snapshot=canvas.toDataURL('image/png'); preview.src=snapshot; state.processedDataUrl=snapshot; } }
$('#applyPrintMode').onclick=()=>{pushHistory(); applyPrintFriendly();};
$('#processImage').onclick=()=>{pushHistory(); applyPrintFriendly();};

async function submitDesign(ev){
  ev.preventDefault();
  submitStatus.textContent='Gönderiliyor…';
  try{
    if(!state.processedDataUrl) updatePreview();
    const formData=Object.fromEntries(new FormData(ev.target));
    const payload={
      name:formData.name?.trim(),
      email:formData.email?.trim(),
      phone:formData.phone?.trim(),
      title:formData.title?.trim(),
      note:formData.note?.trim(),
      palette:state.palette,
      sourceImage:canvas.toDataURL('image/png'),
      processedImage:state.processedDataUrl||canvas.toDataURL('image/png')
    };
    const res=await fetch('/api/custom-designs/public',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const json=await res.json();
    if(!res.ok) throw Error(json.error||'Gönderim başarısız');
    submitStatus.textContent='Tasarım başarıyla gönderildi. Referans no: '+json.id;
    setStatus('Tasarım admine gönderildi.');
    ev.target.reset();
  }catch(err){ submitStatus.textContent=err.message; }
}
$('#submitForm').addEventListener('submit',submitDesign);

renderPalette();
resetCanvas();
updatePreview();
setStatus('Çizime başlayabilirsin.');
