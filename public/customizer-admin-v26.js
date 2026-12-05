import {openModal,closeModal} from './modal.js';
const $ = (s) => document.querySelector(s);
const panelSelector = '#customDesignsPanel';
let loaded = false, items = [];

async function api(url, method = 'GET', body) {
  const r = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  });
  const d = await r.json();
  if (!r.ok) {
    const e = Error(d.error || 'İşlem başarısız');
    e.status = r.status;
    throw e;
  }
  return d;
}

function esc(v) {
  return String(v ?? '').replace(/[&<>\"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
}
function fmtDate(v) { try { return new Date(v).toLocaleString('tr-TR'); } catch { return v || '-'; } }
function panel() { return document.querySelector(panelSelector); }
function labelStatus(status) { return ({ new: 'Yeni', review: 'İnceleniyor', quoted: 'Fiyat verildi', approved: 'Onaylandı', production: 'Üretimde', done: 'Tamamlandı', rejected: 'Reddedildi' }[status] || status || 'Yeni'); }
function statusOptions(current) {
  const opts = [['new', 'Yeni'], ['review', 'İnceleniyor'], ['quoted', 'Fiyat verildi'], ['approved', 'Onaylandı'], ['production', 'Üretimde'], ['done', 'Tamamlandı'], ['rejected', 'Reddedildi']];
  return opts.map(([v, l]) => `<option value="${v}" ${v === current ? 'selected' : ''}>${l}</option>`).join('');
}

function getViewer() {
  let dialog = document.querySelector('#customDesignViewer');
  if (dialog) return dialog;
  dialog = document.createElement('dialog');
  dialog.id = 'customDesignViewer';
  dialog.innerHTML = `
    <div class="dialog-head">
      <h2 id="customDesignViewerTitle">Tasarım önizleme</h2>
      <button type="button" class="icon-btn close-btn" data-close-viewer aria-label="Kapat">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
      </button>
    </div>
    <div style="display:grid;gap:12px">
      <img id="customDesignViewerProcessed" alt="İşlenmiş önizleme" style="display:block;max-width:100%;max-height:min(36dvh,330px);width:auto;height:auto;object-fit:contain;margin:0 auto;border-radius:12px;background:#fff">
      <img id="customDesignViewerSource" alt="Kaynak çizim" style="display:block;max-width:100%;max-height:min(36dvh,330px);width:auto;height:auto;object-fit:contain;margin:0 auto;border-radius:12px;background:#fff">
    </div>`;
  dialog.querySelector('[data-close-viewer]').onclick = () => closeModal(dialog);
  document.body.appendChild(dialog);
  return dialog;
}

function openViewer(item) {
  const dialog = getViewer();
  dialog.querySelector('#customDesignViewerTitle').textContent = item.title || 'Özel Tasarım';
  const processed = dialog.querySelector('#customDesignViewerProcessed');
  const source = dialog.querySelector('#customDesignViewerSource');
  processed.src = item.adminImage || item.sourceImage || item.processedImage || '';
  processed.hidden = !processed.src;
  source.src = item.sourceImage || item.processedImage || '';
  source.hidden = !source.src || source.src === processed.src;
  openModal(dialog);
}

function editInStudio(item) { location.href='/tasarla?adminEdit='+encodeURIComponent(item.id); }
async function production(item){const d=await api('/api/custom-designs/studio-link');location.href=d.path+'?id='+encodeURIComponent(item.id);}
function render() {
  const root = panel();
  if (!root) return;
  const list = root.querySelector('#customDesignList');
  const status = root.querySelector('#customDesignStatus');
  if (!list) return;
  list.replaceChildren();
  root.querySelector('#customDesignCount').textContent = `${items.length} tasarım kaydı`;
  if (!items.length) {
    list.innerHTML = '<div class="custom-design-empty">Henüz gönderilmiş özel tasarım yok.</div>';
    return;
  }
  items.forEach((item) => {
    const wrap = document.createElement('article');
    wrap.className = 'custom-design-card';
    wrap.innerHTML = `<img class="custom-design-thumb" src="${esc(item.adminImage || item.sourceImage || item.processedImage || '')}" alt="${esc(item.title || 'Özel tasarım')} önizleme"><div class="custom-design-meta"><div class="custom-design-head"><div><h3>${esc(item.title || 'Özel Tasarım')}</h3><small>${fmtDate(item.createdAt)}</small></div><div class="custom-design-status"><strong>${esc(labelStatus(item.status))}</strong></div></div><div class="custom-design-grid"><div><small>Müşteri</small>${esc(item.name || '-')}</div><div><small>E-posta</small>${esc(item.email || '-')}</div><div><small>Telefon</small>${esc(item.phone || '-')}</div><div><small>Palet</small>${(item.palette || []).map(c => `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${esc(c)};border:1px solid rgba(255,255,255,.15);margin-right:6px"></span>`).join('')}</div></div><div class="custom-design-note"><strong>Müşteri notu</strong><br>${esc(item.note || 'Not bırakılmadı.')}</div><div class="custom-design-actions"><textarea rows="3" data-admin-note>${esc(item.adminNote || '')}</textarea><select data-status>${statusOptions(item.status)}</select><label>Teklif fiyatı (TL)<input data-quote-price ${item.orderReference?'disabled':''} type="number" min="0.01" max="1000000" step="0.01" value="${Number.isSafeInteger(item.quotePrice)?esc((item.quotePrice/100).toFixed(2)):''}" placeholder="149,00"></label>${item.orderReference?'<p class="account-note">Sipariş: '+esc(item.orderReference)+' · Fiyat kilitli</p>':''}<div style="display:grid;gap:8px"><button type="button" class="primary" data-save>Kaydet</button><button type="button" class="mini" data-open>Görseli aç</button><button type="button" class="mini" data-edit>Düzenle</button><button type="button" class="mini" data-3mf>Kartlık Studio / 3MF</button><button type="button" class="mini danger" data-delete>Sil</button></div></div></div>`;
    wrap.querySelector('[data-save]').onclick = () => saveItem(item.id, wrap);
    wrap.querySelector('[data-delete]').onclick = () => removeItem(item.id);
    wrap.querySelector('[data-open]').onclick = () => openViewer(item);
    wrap.querySelector('[data-edit]').onclick = () => editInStudio(item);
    wrap.querySelector('[data-3mf]').onclick = ()=>production(item).catch(e=>panel().querySelector('#customDesignStatus').textContent=e.message);
    list.append(wrap);
  });
  status.textContent = '';
}

async function load() {
  const root = panel();
  if (!root) return;
  root.querySelector('#customDesignStatus').textContent = 'Yükleniyor…';
  try {
    const data = await api('/api/custom-designs');
    items = data.items || [];
    render();
    loaded = true;
  } catch (err) {
    root.querySelector('#customDesignStatus').textContent = err.message;
  }
}

async function saveItem(id, wrap) {
  const note = wrap.querySelector('[data-admin-note]').value.trim();
  const statusValue = wrap.querySelector('[data-status]').value;
  const root = panel();
  root.querySelector('#customDesignStatus').textContent = 'Kaydediliyor…';
  try {
    await api('/api/custom-designs/' + id, 'PUT', { adminNote: note, status: statusValue, quotePrice: wrap.querySelector('[data-quote-price]').value===''?null:Math.round(Number(wrap.querySelector('[data-quote-price]').value)*100) });
    await load();
    root.querySelector('#customDesignStatus').textContent = 'Güncellendi.';
  } catch (err) {
    root.querySelector('#customDesignStatus').textContent = err.message;
  }
}

async function removeItem(id) {
  if (!confirm('Tasarım kaydı silinsin mi?')) return;
  const root = panel();
  root.querySelector('#customDesignStatus').textContent = 'Siliniyor…';
  try {
    await api('/api/custom-designs/' + id, 'DELETE', {});
    await load();
    root.querySelector('#customDesignStatus').textContent = 'Silindi.';
  } catch (err) {
    root.querySelector('#customDesignStatus').textContent = err.message;
  }
}

document.addEventListener('td-tab', (ev) => { if (ev.detail === 'custom-designs') load(); });
document.addEventListener('td-admin-ready', () => { if (document.querySelector('#tabCustomDesigns')?.classList.contains('active')) load(); });
document.addEventListener('click', (ev) => { if (ev.target?.id === 'reloadCustomDesigns') load(); });

document.addEventListener('td-admin-logout',()=>{items=[];loaded=false;panel()?.querySelector('#customDesignList')?.replaceChildren();const d=document.querySelector('#customDesignViewer');if(d){closeModal(d);d.remove();}});
