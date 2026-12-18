export async function api(path, { method = 'GET', body } = {}) {
  let r;
  try {
    r = await fetch(path, { method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  } catch { throw new Error('Network error. Check your connection and try again.'); }
  let d = {};
  try { d = await r.json(); } catch {}
  if (!r.ok) throw Object.assign(new Error(d.error || `Request failed (${r.status})`), { status: r.status });
  return d;
}

// Browser-side cleaner for the editor preview and pasted content.
const OK = new Set('P BR B STRONG I EM U S STRIKE H2 H3 H4 BLOCKQUOTE UL OL LI A IMG PRE CODE FIGURE FIGCAPTION HR DIV SPAN'.split(' '));
const KILL = new Set('SCRIPT STYLE IFRAME OBJECT EMBED META LINK FORM INPUT BUTTON TEXTAREA SELECT SVG MATH NOSCRIPT TEMPLATE'.split(' '));
function walk(n) {
  [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) return;
    if (c.nodeType !== 1) { c.remove(); return; }
    const tag = c.tagName.toUpperCase();
    if (KILL.has(tag)) { c.remove(); return; }
    walk(c);
    if (tag === 'H1' || tag === 'H5' || tag === 'H6') { const h = document.createElement(tag === 'H1' ? 'h2' : 'h4'); h.append(...c.childNodes); c.replaceWith(h); return; }
    if (!OK.has(tag)) { c.replaceWith(...c.childNodes); return; }
    const al = (c.style && c.style.textAlign) || c.getAttribute('align') || '';
    [...c.attributes].forEach(a => {
      const k = a.name.toLowerCase(), v = a.value.trim();
      if (tag === 'A' && k === 'href' && /^(https?:|mailto:)/i.test(v)) return;
      if (tag === 'IMG' && k === 'src' && /^(https:\/\/|data:image\/(png|jpe?g|gif|webp|svg\+xml))/i.test(v)) return;
      if (tag === 'IMG' && k === 'alt') return;
      c.removeAttribute(a.name);
    });
    if (tag === 'IMG' && !c.getAttribute('src')) { c.remove(); return; }
    if (/^(left|center|right|justify)$/.test(al)) c.setAttribute('style', 'text-align:' + al);
    if (tag === 'A') { c.setAttribute('target', '_blank'); c.setAttribute('rel', 'noopener noreferrer'); }
  });
}
export function clean(html) { const t = document.createElement('template'); t.innerHTML = html || ''; walk(t.content); return t.innerHTML; }
export function wordCount(html) { const t = document.createElement('div'); t.innerHTML = html || ''; return (t.textContent || '').trim().split(/\s+/).filter(Boolean).length; }

export function compress(file, max = 1400, q = 0.82) {
  return new Promise((res, rej) => {
    if (!file || !/^image\//.test(file.type)) return rej(new Error('Please choose an image file.'));
    if (file.size > 10 * 1024 * 1024) return rej(new Error('That image is over 10 MB.'));
    const r = new FileReader();
    r.onerror = () => rej(new Error('Could not read the file.'));
    r.onload = () => {
      if (file.type === 'image/gif' && file.size < 1.5e6) return res(r.result);
      const img = new Image();
      img.onerror = () => rej(new Error('Could not open that image.'));
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
        let out = c.toDataURL('image/webp', q);
        if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', q);
        res(out);
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

export async function uploadImage(file, max) {
  const data = await compress(file, max);
  return (await api('/api/upload', { method: 'POST', body: { data } })).url;
}
