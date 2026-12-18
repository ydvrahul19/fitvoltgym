'use client';
import { useEffect, useRef, useState } from 'react';
import { clean, wordCount, uploadImage } from './api';

const I = ({ d, children }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{d ? <path d={d} /> : children}</svg>
);

const TOOLS = [
  ['bold', 'Bold (Ctrl+B)', <b key="b">B</b>],
  ['italic', 'Italic (Ctrl+I)', <i key="i" style={{ fontFamily: 'Georgia,serif' }}>I</i>],
  ['underline', 'Underline (Ctrl+U)', <u key="u">U</u>],
  ['strikeThrough', 'Strikethrough', <s key="s">S</s>],
  ['code', 'Inline code', <I key="c" d="M8 7l-5 5 5 5M16 7l5 5-5 5" />],
  '|',
  ['insertUnorderedList', 'Bulleted list', <I key="ul"><path d="M9 6h12M9 12h12M9 18h12" /><circle cx="4" cy="6" r="1.2" fill="currentColor" /><circle cx="4" cy="12" r="1.2" fill="currentColor" /><circle cx="4" cy="18" r="1.2" fill="currentColor" /></I>],
  ['insertOrderedList', 'Numbered list', <I key="ol"><path d="M10 6h11M10 12h11M10 18h11" /><path d="M4 4v4M3 18h3l-3 3h3" strokeWidth="1.6" /></I>],
  '|',
  ['justifyLeft', 'Align left', <I key="al" d="M3 6h18M3 12h12M3 18h16" />],
  ['justifyCenter', 'Align centre', <I key="ac" d="M3 6h18M6 12h12M4 18h16" />],
  ['justifyRight', 'Align right', <I key="ar" d="M3 6h18M9 12h12M5 18h16" />],
  '|',
  ['link', 'Insert link (Ctrl+K)', <I key="ln" d="M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1" />],
  ['image', 'Upload photo', <I key="im"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></I>],
  ['insertHorizontalRule', 'Divider', <I key="hr" d="M3 12h18" />],
  ['removeFormat', 'Clear formatting', <I key="rf" d="M6 4h13M12 4l-4 16M4 20L20 4" />],
  '|',
  ['undo', 'Undo', <I key="un"><path d="M9 14L4 9l5-5" /><path d="M4 9h11a5 5 0 010 10h-3" /></I>],
  ['redo', 'Redo', <I key="re"><path d="M15 14l5-5-5-5" /><path d="M20 9H9a5 5 0 000 10h3" /></I>],
];
const STATEFUL = ['bold', 'italic', 'underline', 'strikeThrough', 'insertUnorderedList', 'insertOrderedList', 'justifyLeft', 'justifyCenter', 'justifyRight'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export default function Editor({ post, categories, onSave, onCancel, toast, saving }) {
  const ed = useRef(null), range = useRef(null), coverIn = useRef(null), inlineIn = useRef(null);
  const [f, setF] = useState({ title: post.title || '', excerpt: post.excerpt || '', category: post.category || '', author: post.author || '', cover: post.cover || '' });
  const [on, setOn] = useState({});
  const [block, setBlock] = useState('p');
  const [words, setWords] = useState(0);
  const [preview, setPreview] = useState(false);
  const [linkBox, setLinkBox] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [drag, setDrag] = useState(false);
  const html = useRef(post.content || '');

  useEffect(() => {
    try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch {}
    if (ed.current) { ed.current.innerHTML = clean(post.content || '') || '<p><br></p>'; setWords(wordCount(post.content)); }
  }, [post.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const warn = e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = k => e => { setF(v => ({ ...v, [k]: e.target.value })); setDirty(true); };
  const saveSel = () => { const s = getSelection(); if (s.rangeCount && ed.current?.contains(s.anchorNode)) range.current = s.getRangeAt(0).cloneRange(); };
  const restore = () => { ed.current.focus(); if (range.current) { const s = getSelection(); s.removeAllRanges(); s.addRange(range.current); } };
  const changed = () => { html.current = ed.current.innerHTML; setWords(wordCount(html.current)); setDirty(true); };
  const sync = () => {
    const st = {};
    STATEFUL.forEach(c => { try { st[c] = document.queryCommandState(c); } catch { st[c] = false; } });
    setOn(st);
    let v = 'p'; try { v = (document.queryCommandValue('formatBlock') || 'p').toLowerCase().replace(/[<>]/g, ''); } catch {}
    setBlock(['h2', 'h3', 'h4', 'blockquote', 'pre'].includes(v) ? v : 'p');
  };
  const exec = (c, v = null) => { restore(); document.execCommand(c, false, v); saveSel(); sync(); changed(); };
  // Puts a block (photo with caption) after the paragraph the cursor is in, then moves the cursor below it.
  const insertBlock = h => {
    const root = ed.current;
    let node = range.current && root.contains(range.current.startContainer) ? range.current.startContainer : null;
    while (node && node.parentNode !== root) node = node.parentNode;
    const tpl = document.createElement('template'); tpl.innerHTML = h;
    const last = tpl.content.lastChild;
    if (node) node.after(tpl.content); else root.append(tpl.content);
    if (node && node.nodeType === 3) { const p = document.createElement('p'); node.replaceWith(p); p.append(node); }
    const r = document.createRange(); r.setStart(last, 0); r.collapse(true);
    const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); range.current = r.cloneRange();
    root.focus(); changed();
  };
  const insert = h => { restore(); document.execCommand('insertHTML', false, h); saveSel(); changed(); };

  async function addInline(file) {
    try {
      toast('Uploading photo…');
      const sel = range.current;
      const src = await uploadImage(file, 1400);
      range.current = sel;
      const alt = esc(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
      insertBlock(`<figure><img src="${esc(src)}" alt="${alt}"><figcaption>${alt || 'Photo caption'}</figcaption></figure><p><br></p>`);
      toast('Photo added. Click the caption to edit it.');
    } catch (e) { toast(e.message); }
  }
  async function setCover(file) {
    try { toast('Uploading cover…'); const url = await uploadImage(file, 1600); setF(v => ({ ...v, cover: url })); setDirty(true); toast('Cover photo added'); }
    catch (e) { toast(e.message); }
  }

  function tool(c) {
    if (c === 'image') { saveSel(); inlineIn.current.click(); return; }
    if (c === 'link') { saveSel(); setLinkBox({ url: '', label: range.current ? range.current.toString() : '' }); return; }
    if (c === 'code') { restore(); const s = getSelection().toString(); insert(`<code>${esc(s || 'code')}</code>&#8203;`); return; }
    exec(c);
  }
  function addLink(e) {
    e.preventDefault();
    let url = linkBox.url.trim(); if (!url) { setLinkBox(null); return; }
    if (!/^(https?:|mailto:)/i.test(url)) url = 'https://' + url;
    const sel = range.current ? range.current.toString() : '';
    if (sel && (!linkBox.label || linkBox.label === sel)) exec('createLink', url);
    else insert(`<a href="${esc(url)}">${esc(linkBox.label || url)}</a>&nbsp;`);
    ed.current.innerHTML = clean(ed.current.innerHTML); changed();
    setLinkBox(null);
  }

  async function save(status) {
    const content = clean(ed.current ? ed.current.innerHTML : html.current);
    if (status === 'published' && !f.title.trim()) { toast('Add a title before publishing'); return; }
    if (status === 'published' && wordCount(content) < 3) { toast('Write a little more before publishing'); return; }
    const ok = await onSave({ ...f, content, status });
    if (ok) setDirty(false);
  }

  return (
    <div className="adm-ed">
      <div className="adm-ed-head">
        <h1>{post.id ? 'Edit post' : 'New post'}</h1>
        <span className="adm-mut">{words} words · {Math.max(1, Math.round(words / 200))} min read{dirty ? ' · Unsaved changes' : ''}</span>
      </div>

      <div hidden={preview}>
        <input ref={coverIn} type="file" accept="image/*" hidden onChange={e => { const x = e.target.files[0]; if (x) setCover(x); e.target.value = ''; }} />
        <input ref={inlineIn} type="file" accept="image/*" hidden onChange={e => { const x = e.target.files[0]; if (x) addInline(x); e.target.value = ''; }} />
        {f.cover ? (
          <div className="adm-cover">
            <img src={f.cover} alt="Cover" />
            <div><button type="button" onClick={() => coverIn.current.click()}>Change</button><button type="button" onClick={() => { setF(v => ({ ...v, cover: '' })); setDirty(true); }}>Remove</button></div>
          </div>
        ) : (
          <button type="button" className={`adm-drop ${drag ? 'over' : ''}`} onClick={() => coverIn.current.click()}
            onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
            onDrop={e => { e.preventDefault(); setDrag(false); const x = e.dataTransfer.files[0]; if (x) setCover(x); }}>
            <strong>Add a cover photo</strong><span>Click to upload or drop an image · JPG, PNG, WebP up to 10 MB</span>
          </button>
        )}

        <textarea className="adm-title" rows={1} placeholder="Post title" value={f.title} onChange={set('title')} aria-label="Title"
          onInput={e => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }} />
        <textarea className="adm-excerpt" rows={2} placeholder="One-line summary shown on blog cards (optional)" value={f.excerpt} onChange={set('excerpt')} aria-label="Summary" />
        <div className="adm-row2">
          <label>Category<input list="adm-cats" value={f.category} onChange={set('category')} placeholder="Training, Nutrition, News…" /><datalist id="adm-cats">{categories.map(c => <option key={c} value={c} />)}</datalist></label>
          <label>Author<input value={f.author} onChange={set('author')} placeholder="Coach name" /></label>
        </div>

        <div className="adm-tb" role="toolbar" aria-label="Formatting" onMouseDown={e => { if (e.target.closest('button')) e.preventDefault(); }}>
          <select aria-label="Text style" value={block} onChange={e => exec('formatBlock', `<${e.target.value}>`)}>
            <option value="p">Paragraph</option><option value="h2">Heading 2</option><option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option><option value="blockquote">Quote</option><option value="pre">Code block</option>
          </select>
          {TOOLS.map((t, i) => t === '|' ? <span key={i} className="sep" /> : (
            <button key={t[0]} type="button" title={t[1]} aria-label={t[1]} aria-pressed={!!on[t[0]]} onClick={() => tool(t[0])}>{t[2]}</button>
          ))}
        </div>
        <div ref={ed} className="adm-area prose" contentEditable suppressContentEditableWarning spellCheck
          data-ph="Write your article… Use the toolbar for headings, lists, quotes and photos."
          onInput={changed} onKeyUp={() => { saveSel(); sync(); }} onMouseUp={() => { saveSel(); sync(); }}
          onKeyDown={e => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); tool('link'); }
            const s = ed.current.querySelector('img.sel');
            if (s && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); (s.closest('figure') || s).remove(); changed(); }
          }}
          onClick={e => { ed.current.querySelectorAll('img.sel').forEach(i => i.classList.remove('sel')); if (e.target.tagName === 'IMG') e.target.classList.add('sel'); }}
          onPaste={e => {
            const img = [...e.clipboardData.files].find(x => /^image\//.test(x.type));
            if (img) { e.preventDefault(); saveSel(); addInline(img); return; }
            const h = e.clipboardData.getData('text/html');
            if (h) { e.preventDefault(); saveSel(); insert(clean(h)); }
          }}
          onDragOver={e => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); }}
          onDrop={e => {
            const x = [...e.dataTransfer.files].find(y => /^image\//.test(y.type)); if (!x) return;
            e.preventDefault();
            if (document.caretRangeFromPoint) range.current = document.caretRangeFromPoint(e.clientX, e.clientY);
            addInline(x);
          }} />
        <p className="adm-mut" style={{ marginTop: 10 }}>Tip: drag or paste a photo straight into the text. Click a photo and press Delete to remove it.</p>
      </div>

      {preview && (
        <div className="adm-preview">
          {f.cover && <img src={f.cover} alt="" className="adm-pv-cover" />}
          <span className="tag">{f.category || 'General'}</span>
          <h1 className="display" style={{ fontSize: 'clamp(36px,5vw,56px)', margin: '10px 0' }}>{f.title || 'Untitled'}</h1>
          {f.excerpt && <p className="adm-mut" style={{ fontSize: 18 }}>{f.excerpt}</p>}
          <div className="prose" dangerouslySetInnerHTML={{ __html: clean(html.current) || '<p>Nothing written yet.</p>' }} />
        </div>
      )}

      {linkBox && (
        <div className="adm-modal" onClick={e => e.target === e.currentTarget && setLinkBox(null)}>
          <form className="adm-modal-box" onSubmit={addLink}>
            <h2>Insert link</h2>
            <label>Link address<input autoFocus value={linkBox.url} onChange={e => setLinkBox(v => ({ ...v, url: e.target.value }))} placeholder="https://example.com" /></label>
            <label>Text to show (optional)<input value={linkBox.label} onChange={e => setLinkBox(v => ({ ...v, label: e.target.value }))} /></label>
            <div className="adm-actions"><button type="button" className="abtn" onClick={() => setLinkBox(null)}>Cancel</button><button className="abtn pri">Add link</button></div>
          </form>
        </div>
      )}

      <div className="adm-bar">
        <button className="abtn ghost" onClick={() => { if (!dirty || window.confirm('Discard unsaved changes?')) onCancel(); }}>Cancel</button>
        <span style={{ flex: 1 }} />
        <button className="abtn" onClick={() => { if (!preview) html.current = ed.current.innerHTML; setPreview(p => !p); }}>{preview ? 'Back to editing' : 'Preview'}</button>
        <button className="abtn" disabled={saving} onClick={() => save('draft')}>{saving === 'draft' ? 'Saving…' : 'Save draft'}</button>
        <button className="abtn pri" disabled={saving} onClick={() => save('published')}>{saving === 'published' ? 'Saving…' : post.status === 'published' ? 'Update' : 'Publish'}</button>
      </div>
    </div>
  );
}
