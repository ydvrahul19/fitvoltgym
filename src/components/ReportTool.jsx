'use client';
import { useRef, useState } from 'react';
import { site } from '@/config/site';

// Everything happens in this browser tab. The PDF is not sent to our server and nothing is stored.
export default function ReportTool() {
  const input = useRef(null);
  const [drag, setDrag] = useState(false);
  const [items, setItems] = useState([]); // { id, file, status: 'work'|'done'|'error', url, name, error }

  const update = (id, patch) => setItems(list => list.map(x => (x.id === id ? { ...x, ...patch } : x)));

  async function handle(files) {
    const pdfs = [...files].filter(f => /\.pdf$/i.test(f.name) || f.type === 'application/pdf');
    if (!pdfs.length) { setItems(l => [{ id: Date.now(), name: files[0]?.name || 'File', status: 'error', error: 'Please choose a PDF file.' }, ...l]); return; }
    const { convertReport } = await import('@/lib/reportConvert');
    for (const file of pdfs) {
      const id = `${Date.now()}-${Math.random()}`;
      setItems(l => [{ id, name: file.name, status: 'work' }, ...l]);
      try {
        if (file.size > 25 * 1024 * 1024) throw new Error('This file is too large (over 25 MB).');
        const { blob, name } = await convertReport(file);
        const url = URL.createObjectURL(blob);
        update(id, { status: 'done', url, name, blob });
        const a = document.createElement('a');
        a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      } catch (e) {
        update(id, { status: 'error', error: /not a PDF|does not look like|too large/.test(e?.message || '') ? e.message : 'Could not read this PDF. Please check it is the smart scale report and try again.' });
      }
    }
  }

  // Share the PDF itself (phone share sheet → WhatsApp). Nothing is uploaded: the phone passes the file straight to the app.
  async function share(x) {
    const file = new File([x.blob], x.name, { type: 'application/pdf' });
    const text = `My FitVolt Gym body report. ${site.name}, Kanakpura, Jaipur - ${site.phone}`;
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'FitVolt Gym body report', text }); }
      catch (e) { if (e?.name !== 'AbortError') update(x.id, { note: 'Could not open sharing. Use Download and send the file on WhatsApp.' }); }
      return;
    }
    // Computers without file sharing: save the file and open WhatsApp so it can be attached.
    const a = document.createElement('a');
    a.href = x.url; a.download = x.name; document.body.appendChild(a); a.click(); a.remove();
    update(x.id, { note: 'The PDF is downloaded. In WhatsApp, open the chat and attach it with the 📎 button.' });
    window.open(`https://web.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }

  function clearAll() {
    items.forEach(x => x.url && URL.revokeObjectURL(x.url));
    setItems([]);
  }

  return (
    <div className="rpt">
      <div
        className={`rpt-drop ${drag ? 'on' : ''}`}
        onDragOver={e => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files); }}
      >
        <div className="rpt-ic" aria-hidden="true">PDF</div>
        <h2>Upload your report</h2>
        <p>Choose the smart scale report PDF. Your FitVolt report downloads straight away.</p>
        <button type="button" className="btn btn-red" onClick={() => input.current?.click()}>Choose PDF</button>
        <input ref={input} type="file" accept="application/pdf,.pdf" multiple hidden
          onChange={e => { handle(e.target.files); e.target.value = ''; }} />
        <small>You can pick several reports at once. Drag and drop works on a computer.</small>
      </div>

      {items.length > 0 && (
        <div className="rpt-list">
          {items.map(x => (
            <div key={x.id} className={`rpt-row ${x.status}`}>
              <div className="rpt-name">
                <b>{x.name}</b>
                <span>{x.status === 'work' ? 'Converting…' : x.status === 'done' ? (x.note || 'Ready. Download started.') : x.error}</span>
              </div>
              {x.status === 'done' && (
                <span className="rpt-act">
                  <a className="btn btn-red sm" href={x.url} download={x.name}>Download now</a>
                  <button type="button" className="btn btn-wa sm" onClick={() => share(x)}>Share on WhatsApp</button>
                  <a className="btn btn-ghost sm" href={x.url} target="_blank" rel="noopener">View</a>
                </span>
              )}
            </div>
          ))}
          <button type="button" className="rpt-clear" onClick={clearAll}>Clear list</button>
        </div>
      )}

      <p className="rpt-note"><b>Private:</b> your report is converted on this device. It is not uploaded to our website and nothing is saved. Closing this page removes it.</p>
    </div>
  );
}
