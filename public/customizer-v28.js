const $ = (s) => document.querySelector(s);
const canvas = $('#designerCanvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const W = 600, H = 900;

const state = {
  tool: 'pen',
  brush: 10,
  palette: ['#111111', '#ffffff', '#ff4d4d', '#f0d530'],
  color: 0,
  history: [],
  redo: [],
  pointer: null,
  last: null,
  adminEdit: null
};

const status = (s) => { $('#statusText').textContent = s; };
const mmText = (px) => (px / 10).toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' mm';
const snapshot = () => ctx.getImageData(0, 0, W, H);
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function reset() {
  ctx.fillStyle = state.palette[1];
  ctx.fillRect(0, 0, W, H);
}

function historyButtons() {
  $('#undoBtn').disabled = !state.history.length;
  $('#redoBtn').disabled = !state.redo.length;
}

function remember() {
  state.history.push(snapshot());
  if (state.history.length > 20) state.history.shift();
  state.redo = [];
  historyButtons();
}

function renderPalette() {
  const grid = $('#paletteGrid');
  grid.replaceChildren();
  state.palette.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'palette-swatch' + (i === state.color ? ' active' : '');
    b.style.background = c;
    b.title = `Renk ${i + 1}: ${c}`;
    b.setAttribute('aria-label', b.title);
    b.setAttribute('aria-pressed', String(i === state.color));
    b.onclick = () => {
      state.color = i;
      renderPalette();
    };
    grid.appendChild(b);
  });
}

function point(e, el = canvas) {
  const r = el.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) * el.width) / r.width,
    y: ((e.clientY - r.top) * el.height) / r.height
  };
}

function drawStroke(a, b) {
  const color = state.tool === 'eraser' ? state.palette[1] : state.palette[state.color];
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = state.brush;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(b.x, b.y, state.brush / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function flood(x, y) {
  x = Math.max(0, Math.min(W - 1, Math.floor(x)));
  y = Math.max(0, Math.min(H - 1, Math.floor(y)));
  const im = snapshot();
  const d = im.data;
  const p = y * W + x;
  const old = [d[p * 4], d[p * 4 + 1], d[p * 4 + 2]];
  const next = rgb(state.palette[state.color]);
  if (old.every((v, i) => v === next[i])) return;
  const visited = new Uint8Array(W * H);
  const q = new Int32Array(W * H);
  let head = 0, tail = 0;

  function add(i) {
    if (visited[i]) return;
    visited[i] = 1;
    const j = i * 4;
    if (Math.max(...old.map((v, k) => Math.abs(v - d[j + k]))) > 20) return;
    q[tail++] = i;
    d[j] = next[0];
    d[j + 1] = next[1];
    d[j + 2] = next[2];
    d[j + 3] = 255;
  }

  add(p);
  while (head < tail) {
    const i = q[head++];
    const cx = i % W;
    if (cx > 0) add(i - 1);
    if (cx < W - 1) add(i + 1);
    if (i >= W) add(i - W);
    if (i < W * (H - 1)) add(i + W);
  }
  ctx.putImageData(im, 0, 0);
}

canvas.addEventListener('pointerdown', (e) => {
  if (state.pointer !== null || e.button !== 0) return;
  e.preventDefault();
  remember();
  const p = point(e);
  if (state.tool === 'fill') {
    flood(p.x, p.y);
    status('Alan boyandı.');
    return;
  }
  state.pointer = e.pointerId;
  canvas.setPointerCapture(e.pointerId);
  state.last = p;
  drawStroke(p, p);
});

canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId !== state.pointer) return;
  const events = e.getCoalescedEvents?.();
  const list = events && events.length ? events : [e];
  for (const ev of list) {
    const p = point(ev);
    drawStroke(state.last, p);
    state.last = p;
  }
});

for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(name, (e) => {
    if (e.pointerId === state.pointer) {
      state.pointer = null;
      state.last = null;
    }
  });
}

document.querySelectorAll('[data-tool]').forEach((btn) => {
  btn.onclick = () => {
    state.tool = btn.dataset.tool;
    document.querySelectorAll('[data-tool]').forEach((x) => {
      x.classList.toggle('active', x === btn);
      x.setAttribute('aria-pressed', String(x === btn));
    });
    status(btn.title + ' seçildi.');
  };
});

$('#brushSize').oninput = (e) => {
  state.brush = Number(e.target.value);
  $('#brushValue').textContent = mmText(state.brush);
};
$('#brushValue').textContent = mmText(state.brush);

$('#undoBtn').onclick = () => {
  if (!state.history.length) return;
  state.redo.push(snapshot());
  ctx.putImageData(state.history.pop(), 0, 0);
  historyButtons();
  status('Geri alındı.');
};

$('#redoBtn').onclick = () => {
  if (!state.redo.length) return;
  state.history.push(snapshot());
  ctx.putImageData(state.redo.pop(), 0, 0);
  historyButtons();
  status('İleri alındı.');
};

$('#clearBtn').onclick = () => {
  if (!confirm('Çizim temizlensin mi?')) return;
  remember();
  reset();
  status('Şablon temizlendi.');
};

function openDialog(id) { $(id).showModal(); }
document.querySelectorAll('[data-close]').forEach((b) => b.onclick = () => b.closest('dialog').close());
$('#helpBtn').onclick = () => openDialog('#helpDialog');

$('#paletteBtn').onclick = () => {
  const editor = $('#paletteEditor');
  editor.replaceChildren();
  state.palette.forEach((c, i) => {
    const label = document.createElement('label');
    label.textContent = 'Renk ' + (i + 1);
    const input = document.createElement('input');
    input.type = 'color';
    input.value = c;
    input.oninput = () => {
      state.palette[i] = input.value.toLowerCase();
      renderPalette();
    };
    label.appendChild(input);
    editor.appendChild(label);
  });
  openDialog('#paletteDialog');
};

const ic = $('#imagePreview');
const ix = ic.getContext('2d');
let imageAsset = null;
let fit = true;
let angle = 0;
let zoom = 1;
let offset = { x: 0, y: 0 };
let drag = null;
let loadToken = 0;

function renderImagePlacement() {
  if (!imageAsset) return;
  ix.save();
  ix.imageSmoothingEnabled = true;
  ix.fillStyle = state.palette[1];
  ix.fillRect(0, 0, W, H);
  const rotated = angle % 180 !== 0;
  const w = rotated ? imageAsset.height : imageAsset.width;
  const h = rotated ? imageAsset.width : imageAsset.height;
  const scale = (fit ? Math.min(W / w, H / h) : Math.max(W / w, H / h)) * zoom;
  ix.translate(W / 2 + offset.x, H / 2 + offset.y);
  ix.rotate((angle * Math.PI) / 180);
  ix.drawImage(imageAsset, -imageAsset.width * scale / 2, -imageAsset.height * scale / 2, imageAsset.width * scale, imageAsset.height * scale);
  ix.restore();
}

function resetPlacement() {
  zoom = 1;
  offset = { x: 0, y: 0 };
  $('#imageZoom').value = '1';
  renderImagePlacement();
}

$('#imageBtn').onclick = () => openDialog('#imageDialog');
$('#imageUpload').onchange = async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  const token = ++loadToken;
  $('#imageStatus').textContent = '';
  if (file.size > 15 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    $('#imageStatus').textContent = 'PNG, JPG veya WEBP (en fazla 15 MB) seç.';
    return;
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (token !== loadToken) return;
    imageAsset = img;
    angle = 0;
    fit = true;
    $('#imageControls').hidden = false;
    resetPlacement();
  } catch {
    $('#imageStatus').textContent = 'Görsel açılamadı.';
  } finally {
    URL.revokeObjectURL(url);
  }
};

$('#fitImage').onclick = () => { fit = !fit; resetPlacement(); };
$('#rotateImage').onclick = () => { angle = (angle + 90) % 360; resetPlacement(); };
$('#imageZoom').oninput = (e) => { zoom = Number(e.target.value); renderImagePlacement(); };

ic.onpointerdown = (e) => {
  if (!imageAsset || drag) return;
  ic.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, p: point(e, ic), x: offset.x, y: offset.y };
};
ic.onpointermove = (e) => {
  if (drag?.id !== e.pointerId) return;
  const p = point(e, ic);
  offset = { x: drag.x + p.x - drag.p.x, y: drag.y + p.y - drag.p.y };
  renderImagePlacement();
};
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  ic.addEventListener(name, () => drag = null);
}

$('#insertImage').onclick = () => {
  if (!imageAsset) return;
  remember();
  ctx.drawImage(ic, 0, 0);
  $('#imageDialog').close();
  status('Görsel yerleştirildi.');
};

function cloneCurrentDesign() {
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ox = out.getContext('2d');
  ox.imageSmoothingEnabled = true;
  ox.drawImage(canvas, 0, 0);
  return out;
}

function getProcessedCanvas() {
  return cloneCurrentDesign();
}

$('#previewBtn').onclick = () => {
  $('#processedPreview').src = getProcessedCanvas().toDataURL('image/png');
  openDialog('#previewDialog');
};

$('#applyPrintMode').onclick = () => {
  $('#previewDialog').close();
};

$('#downloadBtn').onclick = () => {
  const a = document.createElement('a');
  a.href = getProcessedCanvas().toDataURL('image/png');
  a.download = 'threedee-kartlik-tasarim.png';
  a.click();
};

let sendBusyV71=false,sendCompletedV71=false;
$('#sendBtn').onclick = () => openDialog('#sendDialog');

$('#submitForm').onsubmit = async (e) => {
  e.preventDefault();
  if(sendBusyV71||sendCompletedV71)return;
  sendBusyV71=true;
  const form = e.target;
  const button = form.querySelector('[type=submit]');
  button.disabled = true;
  $('#submitStatus').textContent = 'Gönderiliyor…';
  try {
    const data = Object.fromEntries(new FormData(form));
    const payload = {
      title: data.title || '',
      note: data.note || '',
      palette: state.palette,
      sourceImage: canvas.toDataURL('image/png'),
      processedImage: getProcessedCanvas().toDataURL('image/png')
    };
    const r = await fetch('/api/custom-designs/public', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await r.json();
    if (!r.ok) throw Error(r.status===401?'Oturumun sona erdi. Çizimini kaybetmemek için önce PNG indir, ardından hesabına tekrar giriş yap.':(result.error || 'Gönderilemedi.'));
    sendCompletedV71=true;
    status('Tasarım gönderildi: ' + result.id);
    form.reset();
    form.hidden=true;
    $('#sendIntroV71').hidden=true;
    $('#sendDialog .dialog-head h2').textContent='Tasarım gönderildi';
    $('#sendReferenceV71').textContent='Referans: #'+result.id;
    $('#sendSuccessV71').hidden=false;
    if($('#sendDialog').open)$('#goMyDesignsV71').focus();
  } catch (err) {
    $('#submitStatus').textContent = err.message;
  } finally {
    sendBusyV71=false;
    button.disabled = sendCompletedV71;
  }
};

async function loadDesignFromDataUrl(dataUrl, palette = null) {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  remember();
  ctx.save();
  if (palette?.[1]) {
    ctx.fillStyle = palette[1];
    ctx.fillRect(0, 0, W, H);
  } else {
    reset();
  }
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(img, 0, 0, W, H);
  ctx.restore();
}

async function bootstrapAdminEdit() {
  const params = new URLSearchParams(location.search);
  if (!params.has('adminEdit')) return;
  const id=params.get('adminEdit');
  if(!/^[A-Z0-9-]+$/.test(id||''))return status('Geçersiz tasarım kaydı.');
  $('#sendBtn').hidden=true;
  $('#saveAdminBtn').disabled=true;
  try {
    const response=await fetch('/api/custom-designs/'+encodeURIComponent(id),{cache:'no-store'});
    const result=await response.json();if(!response.ok)throw Error(result.error||'Tasarım açılamadı.');
    const item=result.item;
    item.palette=item.adminPalette||item.palette;item.sourceImage=item.adminImage||item.sourceImage;
    document.querySelector('.back').href=result.adminPath+'?section=custom-designs';
    document.querySelector('.studio-brand').href=result.adminPath+'?section=custom-designs';
    if (!item?.id || !(item.sourceImage || item.processedImage)) return;
    state.adminEdit = item;
    if (Array.isArray(item.palette) && item.palette.length) {
      state.palette = item.palette.slice(0, 4).map((x) => String(x).toLowerCase());
      if (state.palette.length < 4) {
        while (state.palette.length < 4) state.palette.push('#ffffff');
      }
      renderPalette();
    }
    await loadDesignFromDataUrl(item.sourceImage || item.processedImage, item.palette);
    $('#saveAdminBtn').hidden = false;
    $('#saveAdminBtn').disabled=false;
    status('Yönetici düzenleme modu açıldı: ' + (item.title || item.id));
  } catch (err) {
    status(err.message||'Tasarım açılamadı.');
  }
}

$('#saveAdminBtn').onclick = async () => {
  if (!state.adminEdit?.id) return;
  const btn = $('#saveAdminBtn');
  const oldText = btn.querySelector('span')?.textContent || '';
  btn.disabled = true;
  if (btn.querySelector('span')) btn.querySelector('span').textContent = 'Kaydediliyor';
  status('Yönetici kaydı güncelleniyor…');
  try {
    const payload = {
      palette: state.palette,
      sourceImage: canvas.toDataURL('image/png'),
      processedImage: getProcessedCanvas().toDataURL('image/png')
    };
    const r = await fetch('/api/custom-designs/' + encodeURIComponent(state.adminEdit.id) + '/design', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await r.json();
    if (!r.ok) throw Error(result.error || 'Güncelleme yapılamadı.');
    status('Yönetici kaydı güncellendi.');
    status('Yönetici kaydı güncellendi.');
  } catch (err) {
    status(err.message || 'Güncelleme yapılamadı.');
  } finally {
    btn.disabled = false;
    if (btn.querySelector('span')) btn.querySelector('span').textContent = oldText || 'Adminde kaydet';
  }
};

renderPalette();
reset();
historyButtons();
bootstrapAdminEdit();
