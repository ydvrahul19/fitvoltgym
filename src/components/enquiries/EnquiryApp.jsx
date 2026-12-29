'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { LogoMark } from '../Logo';
import { api } from '../admin/api';
import { columns, options, staffNames, alertStyle, followUpAlert, CLOSED } from '@/config/enquiries';

const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const dmy = s => (s ? s.split('-').reverse().join('-') : '');
const colorOf = (key, v) => options[key]?.find(o => o[0] === v);
const blank = () => ({ date: today(), name: '', phone: '', email: '', gender: '', age: '', leadSource: '', goal: '', plan: '', batch: '', staff: '', trial: 'No', nextFollowUp: '', status: 'New', notes: '' });
const fields = e => Object.fromEntries(Object.keys(blank()).map(k => [k, e[k] ?? '']));

export default function EnquiryApp() {
  const [session, setSession] = useState(undefined);
  const [rows, setRows] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState(null); // { existing?, focusFollow? }
  const t = useRef();
  const editing = useRef(false);

  const toast = m => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(''), 3500); };
  const authErr = e => { if (e.status === 401) { setSession(null); toast('Your session expired. Please sign in again.'); return true; } return false; };
  async function load(quiet) {
    try { const d = await api('/api/enquiries'); setRows(d.enquiries || []); setLoaded(true); }
    catch (e) { if (!authErr(e) && !quiet) toast(e.message); setLoaded(true); }
  }

  useEffect(() => { api('/api/me').then(d => setSession(d.session || null)).catch(() => setSession(null)); }, []);
  useEffect(() => {
    if (!session) return;
    load();
    // Keep the view fresh: refresh every minute and when the tab is opened again
    const iv = setInterval(() => { if (!editing.current && document.visibilityState === 'visible') load(true); }, 60000);
    const onFocus = () => { if (!editing.current) load(true); };
    window.addEventListener('focus', onFocus);
    return () => { clearInterval(iv); window.removeEventListener('focus', onFocus); };
  }, [session]);

  async function logout() {
    setMsg('Signing out…');
    try { await fetch('/api/logout', { method: 'POST', credentials: 'same-origin', cache: 'no-store' }); } catch {}
    window.location.replace('/enquiries');
  }

  if (session === undefined) return <div className="adm-load">Loading…</div>;
  if (!session) return <Login onIn={setSession} msg={msg} />;
  const admin = session.role === 'admin';

  async function save(row, patch) {
    const before = rows;
    const next = { ...row, ...patch };
    setRows(rs => rs.map(r => (r.id === row.id ? next : r)));
    try {
      const { enquiry } = await api(`/api/enquiries/${row.id}`, { method: 'PUT', body: fields(next) });
      setRows(rs => rs.map(r => (r.id === row.id ? enquiry : r)));
      return true;
    } catch (e) {
      setRows(before);
      if (!authErr(e)) toast(e.message);
      return false;
    }
  }
  async function importFile(file) {
    if (!file) return;
    toast('Importing…');
    const fd = new FormData(); fd.append('file', file);
    try {
      const res = await fetch('/api/enquiries/import', { method: 'POST', body: fd, credentials: 'same-origin' });
      const d = await res.json().catch(() => ({}));
      if (res.status === 401) { setSession(null); return; }
      if (!res.ok) { toast(d.error || 'Import failed.'); return; }
      await load(true);
      const parts = [`${d.added} added`];
      if (d.skipped) parts.push(`${d.skipped} already in the list`);
      if (d.errors?.length) parts.push(`${d.errors.length} with problems`);
      toast('Import done: ' + parts.join(', ') + '.');
      if (d.errors?.length) window.alert('These rows were not added:\n\n' + d.errors.slice(0, 30).join('\n'));
    } catch { toast('Import failed. Please check your connection.'); }
  }
  async function remove(row) {
    if (!window.confirm(`Delete enquiry ${row.enquiryId} (${row.name})? This cannot be undone.`)) return false;
    try { await api(`/api/enquiries/${row.id}`, { method: 'DELETE' }); setRows(rs => rs.filter(r => r.id !== row.id)); toast('Enquiry deleted'); return true; }
    catch (e) { if (!authErr(e)) toast(e.message); return false; }
  }

  return (
    <div className="adm enq">
      <header className="adm-top">
        <div className="adm-wrap">
          <span className="adm-brand"><LogoMark size={36} /> Enquiries <span className={`enq-role ${admin ? 'a' : 's'}`}>{admin ? 'Admin' : 'View only'}</span></span>
          <nav>
            <a className="abtn sm" href="/api/enquiries/export">Download Excel</a>
            <a className="abtn ghost sm hide-sm" href="/api/enquiries/export?format=csv">CSV</a>
            <button type="button" className="abtn ghost sm" onClick={logout}>Sign out</button>
          </nav>
        </div>
      </header>
      <main className="enq-main">
        <Sheet rows={rows} loaded={loaded} admin={admin} onSave={save} onDelete={remove} onAdd={() => setForm({})} onOpen={(e, focusFollow) => setForm({ existing: e, focusFollow })} onImport={importFile} editing={editing} />
      </main>
      {form && <EnquiryForm key={form.existing?.id || 'new'} existing={form.existing} readOnly={!admin} focusFollow={form.focusFollow} rows={rows} authErr={authErr}
        onClose={() => setForm(null)}
        onDelete={async e => { if (await remove(e)) setForm(null); }}
        onSaved={(e, edit) => { setRows(rs => edit ? rs.map(r => (r.id === e.id ? e : r)) : [...rs, e]); setForm(null); toast(edit ? `${e.enquiryId} saved` : `Enquiry ${e.enquiryId} added`); }} />}
      <div className={`adm-toast ${msg ? 'on' : ''}`} role="status">{msg}</div>
    </div>
  );
}

function Login({ onIn, msg }) {
  const [u, setU] = useState(''), [p, setP] = useState(''), [show, setShow] = useState(false);
  const [err, setErr] = useState(msg || ''), [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (!u.trim() || !p) { setErr('Please enter your login ID and password.'); return; }
    setBusy(true); setErr('');
    try { const d = await api('/api/login', { method: 'POST', body: { username: u.trim(), password: p, area: 'enquiries' } }); onIn(d.session); }
    catch (e2) { setErr(e2.message); }
    finally { setBusy(false); }
  }
  return (
    <div className="adm-login">
      <form onSubmit={submit} noValidate>
        <LogoMark size={44} />
        <h1>Enquiries</h1>
        <p className="adm-mut">FitVolt Gym enquiry management. Admin and staff sign in here.</p>
        <label>Login ID<input autoComplete="username" value={u} onChange={e => setU(e.target.value)} /></label>
        <label>Password
          <span className="adm-pw"><input type={show ? 'text' : 'password'} autoComplete="current-password" value={p} onChange={e => setP(e.target.value)} />
            <button type="button" onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'}</button></span>
        </label>
        <p className="adm-err" role="alert">{err}</p>
        <button className="abtn pri" style={{ width: '100%' }} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link href="/" className="adm-back">← Back to website</Link>
      </form>
    </div>
  );
}

// ---------- the sheet ----------
function Pill({ k, v }) {
  if (!v) return <span className="enq-empty">—</span>;
  const c = colorOf(k, v);
  return <span className="enq-pill" style={c ? { color: c[1], background: c[2] } : undefined}>{v}</span>;
}

function Sheet({ rows, loaded, admin, onSave, onDelete, onAdd, onOpen, onImport, editing }) {
  const fileRef = useRef(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [alert, setAlert] = useState('');
  const [staff, setStaff] = useState('');
  const t = today();

  const k = useMemo(() => {
    const total = rows.length;
    const conv = rows.filter(r => r.status === 'Converted').length;
    return {
      total, conv,
      open: rows.filter(r => !CLOSED.includes(r.status)).length,
      trials: rows.filter(r => r.trial === 'Yes' || r.trial === 'Completed').length,
      rate: total ? (conv / total) * 100 : 0,
      overdue: rows.filter(r => followUpAlert(r, t) === 'Overdue').length,
      due: rows.filter(r => followUpAlert(r, t) === 'Due Today').length,
    };
  }, [rows, t]);
  const staffList = useMemo(() => [...new Set([...staffNames, ...rows.map(r => r.staff).filter(Boolean)])], [rows]);

  const needle = q.trim().toLowerCase();
  const list = rows.filter(r =>
    (!needle || [r.enquiryId, r.name, r.phone, r.email, r.notes].some(v => String(v || '').toLowerCase().includes(needle))) &&
    (!status || r.status === status) && (!staff || r.staff === staff) && (!alert || followUpAlert(r, t) === alert));

  return (
    <>
      <div className="enq-title">
        <h1>FitVolt Gym — Enquiry Management</h1>
        {admin ? (
          <span className="enq-acts">
            <button className="abtn" onClick={() => fileRef.current?.click()} title="Add many enquiries from an Excel or CSV file">Import Excel / CSV</button>
            <input ref={fileRef} type="file" accept=".xlsx,.csv" hidden onChange={e => { onImport(e.target.files[0]); e.target.value = ''; }} />
            <button className="abtn pri" onClick={onAdd}>+ Add enquiry</button>
          </span>
        )
          : <p className="adm-mut">You can view enquiries. Tap an Enquiry ID to see all details. Only the admin can add or change them.</p>}
      </div>

      <div className="enq-kpis">
        <div><span>Total enquiries</span><b>{k.total}</b><small>All logged leads</small></div>
        <div><span>Open leads</span><b>{k.open}</b><small>Active pipeline</small></div>
        <div><span>Trials booked</span><b>{k.trials}</b><small>Scheduled & completed</small></div>
        <div><span>Converted members</span><b>{k.conv}</b><small>Joined FitVolt</small></div>
        <div><span>Conversion rate</span><b className="g">{k.rate.toFixed(1)}%</b><small>Converted / Total</small></div>
      </div>

      <div className="enq-tools">
        <input type="search" placeholder="Search name, phone, ID, notes" value={q} onChange={e => setQ(e.target.value)} aria-label="Search" />
        <select value={status} onChange={e => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>{options.status.map(o => <option key={o[0]}>{o[0]}</option>)}
        </select>
        <select value={alert} onChange={e => setAlert(e.target.value)} aria-label="Filter by follow-up">
          <option value="">All follow-ups</option>
          <option value="Overdue">Overdue ({k.overdue})</option>
          <option value="Due Today">Due today ({k.due})</option>
          <option value="Upcoming">Upcoming</option>
          <option value="Closed">Closed</option>
        </select>
        <select value={staff} onChange={e => setStaff(e.target.value)} aria-label="Filter by staff">
          <option value="">All staff</option>{staffList.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="enq-scroll">
        <table className="enq-table">
          <thead>
            <tr>
              {columns.map(c => <th key={c.key} style={{ minWidth: c.w }}>{c.label}{c.req ? ' *' : ''}</th>)}
              {admin && <th style={{ minWidth: 60 }} aria-label="Actions" />}
            </tr>
          </thead>
          <tbody>
            {!loaded ? <tr><td colSpan={columns.length + 1} className="enq-msg">Loading enquiries…</td></tr>
              : list.length === 0 ? <tr><td colSpan={columns.length + 1} className="enq-msg">{rows.length ? 'No enquiries match these filters.' : admin ? 'No enquiries yet. Click “+ Add enquiry” to add the first one.' : 'No enquiries yet.'}</td></tr>
              : list.map(r => <Row key={r.id} r={r} admin={admin} onSave={onSave} onDelete={onDelete} onOpen={onOpen} staffList={staffList} editing={editing} today={t} />)}
          </tbody>
        </table>
      </div>
      <p className="adm-mut enq-foot">{list.length} of {rows.length} enquiries shown. {admin ? 'Click an Enquiry ID to edit everything, or a Follow-up Alert to change the follow-up date. Changes in the table save automatically.' : 'This list refreshes every minute.'}</p>
    </>
  );
}

function Row({ r, admin, onSave, onDelete, onOpen, staffList, editing, today }) {
  const alert = followUpAlert(r, today);
  const [as, ab] = alertStyle[alert] || alertStyle[''];
  return (
    <tr>
      {columns.map(c => {
        if (c.key === 'enquiryId') return <td key={c.key} className="c id"><button type="button" className="enq-idbtn" onClick={() => onOpen(r)} title={admin ? 'Open and edit everything' : 'Open details'}>{r.enquiryId}</button></td>;
        if (c.key === 'alert') return <td key={c.key} className="c alert" style={{ color: as, background: ab }}>{admin
          ? <button type="button" className="enq-alertbtn" onClick={() => onOpen(r, true)} title="Change the follow-up date">{alert || 'Set date'}</button> : alert}</td>;
        if (!admin) {
          if (c.type === 'select') return <td key={c.key} className="c"><Pill k={c.key} v={r[c.key]} /></td>;
          if (c.type === 'date') return <td key={c.key} className="c">{dmy(r[c.key])}</td>;
          return <td key={c.key} className={c.type === 'number' ? 'c' : c.key === 'notes' ? 'notes' : ''}>{r[c.key]}</td>;
        }
        return <td key={c.key} className={c.type === 'select' || c.type === 'date' || c.type === 'number' ? 'c' : ''}><Cell c={c} r={r} onSave={onSave} staffList={staffList} editing={editing} /></td>;
      })}
      {admin && <td className="c"><button className="enq-del" title={`Delete ${r.enquiryId}`} aria-label={`Delete ${r.enquiryId}`} onClick={() => onDelete(r)}>✕</button></td>}
    </tr>
  );
}

// Inline editing for admin: dropdowns and dates save at once, text saves when you leave the box.
function Cell({ c, r, onSave, staffList, editing }) {
  const [v, setV] = useState(r[c.key] ?? '');
  useEffect(() => { setV(r[c.key] ?? ''); }, [r[c.key]]);
  const commit = async val => { editing.current = false; if (String(val) === String(r[c.key] ?? '')) return; const ok = await onSave(r, { [c.key]: val }); if (!ok) setV(r[c.key] ?? ''); };
  const focus = () => { editing.current = true; };

  if (c.type === 'select') {
    const col = colorOf(c.key, v);
    return (
      <select className="enq-sel" value={v} style={col ? { color: col[1], background: col[2] } : undefined}
        onChange={e => { setV(e.target.value); commit(e.target.value); }} aria-label={c.label}>
        {!c.req || !v ? <option value="">{c.req ? 'Choose…' : '—'}</option> : null}
        {options[c.key].map(o => <option key={o[0]} value={o[0]} style={{ color: '#14161a', background: '#fff' }}>{o[0]}</option>)}
      </select>
    );
  }
  if (c.type === 'date') return <input className="enq-in" type="date" value={v} onFocus={focus} onChange={e => setV(e.target.value)} onBlur={e => commit(e.target.value)} aria-label={c.label} />;
  if (c.type === 'staff') return (
    <>
      <input className="enq-in" list="enq-staff" value={v} onFocus={focus} onChange={e => setV(e.target.value)} onBlur={e => commit(e.target.value.trim())} aria-label={c.label} />
      <datalist id="enq-staff">{staffList.map(s => <option key={s} value={s} />)}</datalist>
    </>
  );
  return (
    <input className={`enq-in ${c.key === 'notes' ? 'wide' : ''}`} value={v} aria-label={c.label}
      type={c.type === 'number' ? 'number' : c.type === 'email' ? 'email' : c.type === 'phone' ? 'tel' : 'text'}
      onFocus={focus} onChange={e => setV(e.target.value)} onBlur={e => commit(e.target.value.trim())}
      onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') { setV(r[c.key] ?? ''); editing.current = false; } }} />
  );
}

// ---------- add / edit / view form ----------
const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); const t = new Date(y, m - 1, d + n); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; };

function EnquiryForm({ existing, readOnly, focusFollow, onClose, onSaved, onDelete, authErr, rows }) {
  const [f, setF] = useState(() => existing ? fields(existing) : blank());
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const followRef = useRef(null);
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  const edit = !!existing, ro = !!readOnly;
  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k); document.documentElement.classList.add('menu-open');
    if (focusFollow && !ro) setTimeout(() => { followRef.current?.scrollIntoView({ block: 'center' }); followRef.current?.focus(); }, 50);
    return () => { window.removeEventListener('keydown', k); document.documentElement.classList.remove('menu-open'); };
  }, []);

  const dup = !ro && f.phone.replace(/\D/g, '').length >= 10 && rows.find(r => r.id !== existing?.id && r.phone.replace(/\D/g, '').slice(-10) === f.phone.replace(/\D/g, '').slice(-10));
  const t = today();
  const alert = followUpAlert(f, t);

  async function submit(e) {
    e.preventDefault();
    if (ro) return;
    const x = {};
    if (!f.date) x.date = 'Pick a date';
    if (!f.name.trim()) x.name = 'Enter the name';
    if (f.phone.replace(/\D/g, '').length < 10) x.phone = 'Enter a 10-digit number';
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) x.email = 'Check the email';
    for (const k of ['leadSource', 'goal', 'plan']) if (!f[k]) x[k] = 'Choose one';
    setErrs(x);
    if (Object.keys(x).length) { setTimeout(() => document.querySelector('.enq-form .bad input, .enq-form .bad select')?.focus(), 0); return; }
    setBusy(true); setErr('');
    try {
      const { enquiry } = await api(edit ? `/api/enquiries/${existing.id}` : '/api/enquiries', { method: edit ? 'PUT' : 'POST', body: f });
      onSaved(enquiry, edit);
    } catch (e2) { if (!authErr(e2)) setErr(e2.message); }
    finally { setBusy(false); }
  }

  const L = (k, label, input, req) => <label className={`bl-f ${errs[k] ? 'bad' : ''}`}>{label}{req && !ro ? ' *' : ''}{input}{errs[k] && <em>{errs[k]}</em>}</label>;
  const S = (k, label, req) => L(k, label, <select value={f[k]} disabled={ro} onChange={e => set(k, e.target.value)}><option value="">{req ? 'Choose…' : '—'}</option>{options[k].map(o => <option key={o[0]}>{o[0]}</option>)}</select>, req);
  const I = (k, props = {}) => <input value={f[k]} readOnly={ro} onChange={e => set(k, e.target.value)} {...props} />;
  const title = ro ? `Enquiry ${existing.enquiryId}` : edit ? `Edit ${existing.enquiryId}` : 'Add enquiry';
  const [as, ab] = alertStyle[alert] || alertStyle[''];

  return (
    <div className="enq-modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form className={`enq-form bl ${ro ? 'ro' : ''}`} onSubmit={submit} noValidate>
        <div className="enq-form-h">
          <h2>{title}{edit && alert ? <span className="enq-alert-tag" style={{ color: as, background: ab }}>{alert}</span> : null}</h2>
          <button type="button" className="abtn ghost sm" onClick={onClose}>Close</button>
        </div>

        <div className={`enq-follow ${focusFollow ? 'hl' : ''}`}>
          {L('nextFollowUp', 'Next follow-up date', <input ref={followRef} type="date" value={f.nextFollowUp} readOnly={ro} onChange={e => set('nextFollowUp', e.target.value)} />)}
          {!ro && (
            <div className="enq-quick" aria-label="Quick follow-up dates">
              {[['Today', 0], ['Tomorrow', 1], ['+3 days', 3], ['+1 week', 7]].map(([l, n]) =>
                <button type="button" key={l} className={f.nextFollowUp === addDays(t, n) ? 'on' : ''} onClick={() => set('nextFollowUp', addDays(t, n))}>{l}</button>)}
              {f.nextFollowUp && <button type="button" onClick={() => set('nextFollowUp', '')}>Clear</button>}
            </div>
          )}
          {S('status', 'Enquiry status', true)}
          <p className="enq-follow-note">Follow-up alert: <b style={{ color: as === '#fff' ? ab : as }}>{alert || 'No date set'}</b>. It changes by itself from the date and status{CLOSED.includes(f.status) ? ' (Converted / Not Interested = Closed)' : ''}.</p>
        </div>

        <div className="bl-grid">
          {L('date', 'Enquiry date', <input type="date" value={f.date} readOnly={ro} onChange={e => set('date', e.target.value)} />, true)}
          {L('name', 'Full name', I('name', { maxLength: 80, autoFocus: !edit }), true)}
          {L('phone', 'Phone number', I('phone', { inputMode: 'tel', maxLength: 15 }), true)}
          {L('email', 'Email', I('email', { type: 'email', maxLength: 120 }))}
          {S('gender', 'Gender')}
          {L('age', 'Age', <input value={f.age} readOnly={ro} onChange={e => set('age', e.target.value.replace(/\D/g, '').slice(0, 3))} inputMode="numeric" />)}
          {S('leadSource', 'Lead source', true)}
          {S('goal', 'Fitness goal', true)}
          {S('plan', 'Interested plan', true)}
          {S('batch', 'Preferred batch')}
          {L('staff', 'Assigned staff', <>{I('staff', { list: 'enq-staff-add', maxLength: 40 })}<datalist id="enq-staff-add">{[...new Set([...staffNames, ...rows.map(r => r.staff).filter(Boolean)])].map(s => <option key={s} value={s} />)}</datalist></>)}
          {S('trial', 'Trial booked')}
        </div>
        {L('notes', 'Notes', <textarea rows={3} value={f.notes} readOnly={ro} onChange={e => set('notes', e.target.value)} maxLength={500} />)}
        {dup && <p className="bl-note warn">This phone number is already in the list as {dup.enquiryId} ({dup.name}).</p>}
        {edit && existing.updated ? <p className="adm-mut enq-upd">Last changed {new Date(existing.updated).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}{existing.updatedBy ? ` by ${existing.updatedBy}` : ''}.</p> : null}
        <p className="adm-err" role="alert">{err}</p>
        <div className="enq-form-f">
          {ro ? <button type="button" className="abtn pri" onClick={onClose}>Close</button> : <>
            <button className="abtn pri" disabled={busy}>{busy ? 'Saving…' : edit ? 'Save changes' : 'Add enquiry'}</button>
            <button type="button" className="abtn ghost" onClick={onClose}>Cancel</button>
            {edit && <button type="button" className="abtn ghost danger enq-form-del" onClick={() => onDelete(existing)}>Delete</button>}
          </>}
        </div>
      </form>
    </div>
  );
}
