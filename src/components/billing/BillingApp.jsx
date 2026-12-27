'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { LogoMark } from '../Logo';
import { api } from '../admin/api';
import { billing, billPlans } from '@/config/billing';

// ---------- helpers ----------
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso(new Date());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
function expiryFor(start, months) {
  if (!start || !months) return '';
  const d = parse(start);
  const day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + months);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  d.setDate(d.getDate() - 1);
  return iso(d);
}
const dmy = s => (s ? s.split('-').reverse().join('-') : '—');
const num = v => { const n = Number(String(v ?? '').replace(/[,₹\s]/g, '')); return Number.isFinite(n) ? n : 0; };
const rs = n => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const calc = b => {
  const total = b.items.reduce((s, it) => s + num(it.amount), 0);
  const sub = Math.max(0, total - num(b.discount));
  return { total, sub, due: Math.max(0, Math.round((sub - num(b.paid)) * 100) / 100) };
};
const digits = p => String(p || '').replace(/\D/g, '');
const waPhone = p => { const d = digits(p); return d.length === 10 ? '91' + d : d; };

const blankItem = () => ({ plan: '', desc: '', start: '', expiry: '', amount: '' });
function blankBill(prefill = {}) {
  const t = today();
  return { memberId: '', name: '', phone: '', address: '', invoiceDate: t, discount: '', paid: '', method: '', paidDate: t, notes: '',
    items: [{ ...blankItem(), start: t }], ...prefill };
}

export default function BillingApp() {
  const [me, setMe] = useState(undefined);
  const [bills, setBills] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState({ name: 'list' }); // list | form | bill
  const [msg, setMsg] = useState('');
  const t = useRef();

  const toast = m => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(''), 3200); };
  const authErr = e => { if (e.status === 401) { setMe(null); toast('Your session expired. Please sign in again.'); return true; } return false; };
  const load = async () => {
    try { setBills((await api('/api/bills')).bills || []); setLoaded(true); }
    catch (e) { if (!authErr(e)) toast(e.message); setLoaded(true); }
  };

  useEffect(() => { api('/api/me').then(d => setMe(d.user || null)).catch(() => setMe(null)); }, []);
  useEffect(() => { if (me) load(); }, [me]);
  useEffect(() => { window.scrollTo(0, 0); }, [view]);

  async function logout() {
    setMsg('Signing out…');
    try { await fetch('/api/logout', { method: 'POST', credentials: 'same-origin', cache: 'no-store' }); } catch {}
    window.location.replace('/billing');  // full reload so nothing from the old session stays on screen
  }

  if (me === undefined) return <div className="adm-load">Loading…</div>;
  if (!me) return <Login onIn={setMe} msg={msg} />;

  const open = b => setView({ name: 'bill', id: b.id });
  const current = view.id ? bills.find(b => b.id === view.id) : null;

  return (
    <div className="adm bl">
      <header className="adm-top">
        <div className="adm-wrap">
          <button className="adm-brand bl-brand" onClick={() => setView({ name: 'list' })}><LogoMark size={36} /> Billing</button>
          <nav>
            <button className="abtn pri sm" onClick={() => setView({ name: 'form' })}>+ New bill</button>
            <button className="abtn ghost sm" type="button" onClick={logout}>Sign out</button>
          </nav>
        </div>
      </header>
      <main className="adm-wrap adm-main">
        {view.name === 'list' && <List bills={bills} loaded={loaded} onOpen={open} onNew={p => setView({ name: 'form', prefill: p })} />}
        {view.name === 'form' && (
          <BillForm key={view.id || 'new' + JSON.stringify(view.prefill || {})} bill={current} prefill={view.prefill} bills={bills}
            onCancel={() => setView(current ? { name: 'bill', id: current.id } : { name: 'list' })}
            onSaved={async b => { await load(); toast(current ? 'Bill updated' : `Bill ${b.invoiceNo} saved`); setView({ name: 'bill', id: b.id }); }}
            authErr={authErr} toast={toast} />
        )}
        {view.name === 'bill' && current && (
          <BillView b={current} bills={bills} toast={toast}
            onEdit={() => setView({ name: 'form', id: current.id })}
            onRenew={p => setView({ name: 'form', prefill: p })}
            onBack={() => setView({ name: 'list' })}
            onDeleted={async () => { await load(); toast('Bill deleted'); setView({ name: 'list' }); }}
            authErr={authErr} />
        )}
        {view.name === 'bill' && !current && <p className="adm-mut">Bill not found. <button className="abtn sm" onClick={() => setView({ name: 'list' })}>Back to bills</button></p>}
      </main>
      <div className={`adm-toast ${msg ? 'on' : ''}`} role="status">{msg}</div>
    </div>
  );
}

// ---------- login ----------
function Login({ onIn, msg }) {
  const [u, setU] = useState(''), [p, setP] = useState(''), [show, setShow] = useState(false);
  const [err, setErr] = useState(msg || ''), [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (!u.trim() || !p) { setErr('Please enter your login ID and password.'); return; }
    setBusy(true); setErr('');
    try { const d = await api('/api/login', { method: 'POST', body: { username: u.trim(), password: p } }); onIn(d.user); }
    catch (e2) { setErr(e2.message); }
    finally { setBusy(false); }
  }
  return (
    <div className="adm-login">
      <form onSubmit={submit} noValidate>
        <LogoMark size={44} />
        <h1>Billing portal</h1>
        <p className="adm-mut">Sign in to create and download member bills for {billing.company}.</p>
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

// ---------- list / dashboard ----------
function latestByMember(bills) {
  const m = new Map();
  for (const b of bills) {
    const exp = b.items.map(i => i.expiry).filter(Boolean).sort().pop();
    if (!exp) continue;
    const k = b.memberId.toLowerCase();
    if (!m.has(k) || m.get(k).exp < exp) m.set(k, { exp, bill: b });
  }
  return m;
}

function List({ bills, loaded, onOpen, onNew }) {
  const [q, setQ] = useState('');
  const month = today().slice(0, 7);

  const stats = useMemo(() => {
    const s = { total: 0, cash: 0, card: 0, count: 0 };
    for (const b of bills) {
      if (b.paidDate?.slice(0, 7) === month) {
        s.total += b.paid; s.count++;
        if (b.method === 'Cash') s.cash += b.paid; else s.card += b.paid;
      }
    }
    return s;
  }, [bills, month]);

  const latest = useMemo(() => latestByMember(bills), [bills]);
  const soon = useMemo(() => {
    const t = today(), lim = addDays(t, 7);
    return [...latest.values()].filter(x => x.exp >= addDays(t, -15) && x.exp <= lim).sort((a, b) => a.exp.localeCompare(b.exp));
  }, [latest]);

  const needle = q.trim().toLowerCase();
  const list = bills.filter(b => !needle || [b.invoiceNo, b.memberId, b.name, b.phone].some(v => String(v || '').toLowerCase().includes(needle)));

  function exportCsv() {
    const head = ['Invoice No', 'Invoice Date', 'Member ID', 'Name', 'Phone', 'Address', 'Plan', 'Start', 'Expiry', 'Amount', 'Discount', 'Paid', 'Method', 'Payment Date', 'Note'];
    const esc = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const rows = bills.slice().reverse().map(b => [b.invoiceNo, dmy(b.invoiceDate), b.memberId, b.name, b.phone, b.address, b.items[0]?.desc,
      dmy(b.items[0]?.start), dmy(b.items[0]?.expiry), calc(b).total, b.discount, b.paid, b.method, dmy(b.paidDate), b.notes]);
    const csv = '\ufeff' + [head, ...rows].map(r => r.map(esc).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `fitvolt-bills-${today()}.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  return (
    <>
      <div className="adm-head">
        <div><h1>Member bills</h1><p className="adm-mut">Every bill is saved online. Open any bill again, any time, from any device.</p></div>
        {bills.length > 0 && <button className="abtn sm" onClick={exportCsv}>Export to Excel (CSV)</button>}
      </div>

      <div className="bl-stats">
        <div className="hl"><span>Collected this month</span><b>{rs(stats.total)}</b><small>{stats.count} bill{stats.count === 1 ? '' : 's'}</small></div>
        <div><span>Cash</span><b>{rs(stats.cash)}</b></div>
        <div><span>Card</span><b>{rs(stats.card)}</b></div>
      </div>

      {soon.length > 0 && (
        <section className="bl-soon">
          <h2>Renewals due <small>(expired in last 15 days or expiring in next 7)</small></h2>
          <ul>
            {soon.map(({ exp, bill }) => (
              <li key={bill.memberId}>
                <span><b>{bill.name}</b> · ID {bill.memberId} · {exp < today() ? 'expired' : 'expires'} {dmy(exp)}</span>
                <span className="bl-row-act">
                  {bill.phone && <a className="abtn sm" target="_blank" rel="noopener noreferrer" href={`https://api.whatsapp.com/send?phone=${waPhone(bill.phone)}&text=${encodeURIComponent(`Hi ${bill.name}, your ${billing.company} membership ${exp < today() ? 'expired' : 'expires'} on ${dmy(exp)}. Renew now to keep your progress going. Reply here or visit the front desk. See you at the gym!`)}`}>Remind</a>}
                  <button className="abtn sm" onClick={() => onNew(renewPrefill(bill, exp))}>Renew</button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="bl-tools">
        <input type="search" placeholder="Search bill no, member ID, name or phone" value={q} onChange={e => setQ(e.target.value)} aria-label="Search bills" />
      </div>

      {!loaded ? <p className="adm-mut">Loading bills…</p> : list.length === 0 ? (
        <div className="bl-empty">
          <p>{bills.length ? 'No bills match your search.' : 'No bills yet. Create your first member bill.'}</p>
          {!bills.length && <button className="abtn pri" onClick={() => onNew()}>+ New bill</button>}
        </div>
      ) : (
        <div className="bl-list">
          {list.map(b => (
            <button key={b.id} className="bl-card" onClick={() => onOpen(b)}>
              <span className="no">{b.invoiceNo}<small>{dmy(b.invoiceDate)}</small></span>
              <span className="who"><b>{b.name}</b><small>ID {b.memberId}{b.phone ? ' · ' + b.phone : ''}</small></span>
              <span className="what">{b.items[0]?.desc}<small>{b.items[0]?.expiry ? 'till ' + dmy(b.items[0].expiry) : ''}</small></span>
              <span className="amt"><b>{rs(b.paid)}</b><small className="ok">Paid · {b.method}</small></span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}

function renewPrefill(b, lastExpiry) {
  const start = lastExpiry && lastExpiry >= today() ? addDays(lastExpiry, 1) : today();
  return { memberId: b.memberId, name: b.name, phone: b.phone, address: b.address, items: [{ ...blankItem(), start }] };
}

// ---------- form ----------
function BillForm({ bill, prefill, bills, onCancel, onSaved, authErr, toast }) {
  const [f, setF] = useState(() => bill ? {
    ...bill, discount: bill.discount || '', paid: bill.paid,
    items: bill.items.map(it => ({ ...it, plan: billPlans.find(p => p.label === it.desc)?.id || '' })),
  } : blankBill(prefill));
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const c = calc(f);
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  useEffect(() => { setF(x => ({ ...x, paid: String(calc(x).sub) })); }, [c.sub]); // always paid in full

  const setItem = (i, patch) => setF(x => ({ ...x, items: x.items.map((it, j) => j === i ? { ...it, ...patch } : it) }));
  function pickPlan(i, id) {
    const p = billPlans.find(x => x.id === id);
    if (!p) { setItem(i, { plan: '', desc: '', expiry: '', amount: '' }); set('discount', ''); return; }
    const start = f.items[i].start || today();
    setItem(i, { plan: id, desc: p.label, start, expiry: expiryFor(start, p.months), amount: String(p.regular) });
    if (i === 0) set('discount', String(p.regular - p.price));
  }
  function setStart(i, v) {
    const p = billPlans.find(x => x.id === f.items[i].plan);
    setItem(i, p && v ? { start: v, expiry: expiryFor(v, p.months) } : { start: v });
  }

  // Returning member: fill details from their last bill
  function lookup() {
    const id = f.memberId.trim().toLowerCase();
    if (!id || bill) { setNote(''); return; }
    const prev = bills.find(b => b.memberId.toLowerCase() === id);
    if (!prev) { setNote(''); return; }
    setF(x => ({ ...x, name: x.name || prev.name, phone: x.phone || prev.phone, address: x.address || prev.address }));
    setNote(`Returning member: ${prev.name}. Last bill ${prev.invoiceNo} on ${dmy(prev.invoiceDate)}. Details filled in.`);
  }

  function validate() {
    const e = {};
    if (!f.memberId.trim()) e.memberId = 'Enter the member ID';
    if (!f.name.trim()) e.name = 'Enter the member name';
    if (f.phone && digits(f.phone).length < 10) e.phone = 'Enter a 10-digit mobile number';
    if (!f.invoiceDate) e.invoiceDate = 'Pick the bill date';
    f.items.forEach((it, i) => {
      if (!it.plan) e['p' + i] = 'Choose the membership plan';
      if (it.amount === '' || num(it.amount) < 0) e['a' + i] = 'Enter the amount';
      if (it.start && it.expiry && it.expiry < it.start) e['x' + i] = 'Expiry is before start';
    });
    if (num(f.discount) > c.total) e.discount = 'Discount is more than the total';
    if (!f.method) e.method = 'Choose Cash or Card';
    return e;
  }

  async function submit(ev) {
    ev.preventDefault();
    const e = validate(); setErrs(e);
    if (Object.keys(e).length) {
      toast('Please fix the highlighted fields');
      setTimeout(() => { const el = document.querySelector('.bl-form .bad input, .bl-form .bad select, .bl-form .bad button'); el?.scrollIntoView({ block: 'center' }); el?.focus({ preventScroll: true }); }, 0);
      return;
    }
    setBusy(true);
    try {
      const body = { ...f, items: f.items.map(({ plan, ...it }) => it) };
      const { bill: saved } = await api(bill ? `/api/bills/${bill.id}` : '/api/bills', { method: bill ? 'PUT' : 'POST', body });
      onSaved(saved);
    } catch (e2) { if (!authErr(e2)) toast(e2.message); }
    finally { setBusy(false); }
  }

  const F = ({ k, label, children, hint, wide }) => (
    <label className={`bl-f ${errs[k] ? 'bad' : ''} ${wide ? 'wide' : ''}`}>{label}{children}{errs[k] ? <em>{errs[k]}</em> : hint ? <small>{hint}</small> : null}</label>
  );

  return (
    <form className="bl-form" onSubmit={submit} noValidate>
      <div className="adm-head"><div><h1>{bill ? `Edit ${bill.invoiceNo}` : 'New bill'}</h1>
        <p className="adm-mut">{bill ? 'Changes are saved to the same bill number.' : 'The bill number is created automatically when you save.'}</p></div></div>

      <section className="bl-sec">
        <h2>Member</h2>
        <div className="bl-grid">
          {F({ k: 'memberId', label: 'Member ID *', hint: 'You decide the ID, e.g. 101 or FV101', children:
            <input value={f.memberId} onChange={e => set('memberId', e.target.value)} onBlur={lookup} maxLength={40} autoFocus={!bill && !prefill} /> })}
          {F({ k: 'name', label: 'Full name *', children: <input value={f.name} onChange={e => set('name', e.target.value)} maxLength={80} autoComplete="off" /> })}
          {F({ k: 'phone', label: 'Mobile number', children: <input value={f.phone} onChange={e => set('phone', e.target.value)} inputMode="tel" maxLength={15} autoComplete="off" /> })}
          {F({ k: 'address', label: 'Address / area', children: <input value={f.address} onChange={e => set('address', e.target.value)} maxLength={160} autoComplete="off" /> })}
        </div>
        {note && <p className="bl-note">{note}</p>}
      </section>

      <section className="bl-sec">
        <h2>Membership</h2>
        {f.items.map((it, i) => (
          <div className="bl-item" key={i}>
            <div className="bl-grid">
              {F({ k: 'p' + i, label: 'Membership plan *', hint: 'Fills the price and expiry for you', children:
                <select value={it.plan} onChange={e => pickPlan(i, e.target.value)}>
                  <option value="">Choose a plan</option>
                  {billPlans.map(p => <option key={p.id} value={p.id}>{p.label} ({rs(p.price)})</option>)}
                </select> })}
              {F({ k: 's' + i, label: 'Start date', children: <input type="date" value={it.start} onChange={e => setStart(i, e.target.value)} /> })}
              {F({ k: 'x' + i, label: 'Expiry date', children: <input type="date" value={it.expiry} onChange={e => setItem(i, { expiry: e.target.value })} /> })}
              {F({ k: 'a' + i, label: 'Amount (₹) *', hint: it.plan ? 'Regular price. Launch discount is added below.' : null, children:
                <input value={it.amount} onChange={e => setItem(i, { amount: e.target.value.replace(/[^\d.]/g, '') })} inputMode="decimal" /> })}
            </div>
          </div>
        ))}
      </section>

      <section className="bl-sec">
        <h2>Payment</h2>
        <div className="bl-grid">
          {F({ k: 'discount', label: 'Discount (₹)', children: <input value={f.discount} onChange={e => set('discount', e.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" placeholder="0" /> })}
          {F({ k: 'method', label: 'Payment method *', children:
            <span className="bl-seg" role="radiogroup">
              {billing.methods.map(m => <button type="button" key={m} role="radio" aria-checked={f.method === m} onClick={() => set('method', m)}>{m}</button>)}
            </span> })}
          {F({ k: 'paidDate', label: 'Payment date', children: <input type="date" value={f.paidDate} onChange={e => set('paidDate', e.target.value)} /> })}
          {F({ k: 'invoiceDate', label: 'Bill date *', children: <input type="date" value={f.invoiceDate} onChange={e => set('invoiceDate', e.target.value)} /> })}
          {F({ k: 'notes', label: 'Note on bill (optional)', children: <input value={f.notes} onChange={e => set('notes', e.target.value)} maxLength={300} placeholder="e.g. Includes 2 free PT sessions" /> })}
        </div>
      </section>

      <div className="bl-sum">
        <div><span>Total</span><b>{rs(c.total)}</b></div>
        <div><span>Discount</span><b>-{rs(num(f.discount))}</b></div>
        <div><span>Sub total</span><b>{rs(c.sub)}</b></div>
        <div className="big"><span>Amount to collect{f.method ? ` (${f.method})` : ''}</span><b>{rs(c.sub)}</b></div>
      </div>

      <div className="adm-bar">
        <button className="abtn pri" disabled={busy}>{busy ? 'Saving…' : bill ? 'Save changes' : 'Save bill'}</button>
        <button type="button" className="abtn ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

// ---------- single bill ----------
function BillView({ b, bills, onEdit, onRenew, onBack, onDeleted, authErr, toast }) {
  const c = calc(b);
  const [wide, setWide] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { const m = window.matchMedia('(min-width: 900px)'); setWide(m.matches); }, []);
  const share = typeof window !== 'undefined' ? `${window.location.origin}/bill/${b.token}` : '';
  const pdf = `/api/bills/${b.id}/pdf`;
  const history = bills.filter(x => x.memberId.toLowerCase() === b.memberId.toLowerCase() && x.id !== b.id);
  const lastExp = [b, ...history].flatMap(x => x.items.map(i => i.expiry)).filter(Boolean).sort().pop();
  const wa = `https://api.whatsapp.com/send?phone=${waPhone(b.phone)}&text=${encodeURIComponent(
    `Hi ${b.name}, welcome to ${billing.company}!\n\nHere is your bill ${b.invoiceNo} (Member ID ${b.memberId}):\n${share}\n\nPaid: ${rs(b.paid)} (${b.method})\n\nThank you, see you at the gym!`)}`;

  async function copy() {
    try { await navigator.clipboard.writeText(share); toast('Bill link copied'); }
    catch { window.prompt('Copy this link:', share); }
  }
  async function del() {
    if (!window.confirm(`Delete bill ${b.invoiceNo} for ${b.name}? This cannot be undone.`)) return;
    setBusy(true);
    try { await api(`/api/bills/${b.id}`, { method: 'DELETE' }); onDeleted(); }
    catch (e) { if (!authErr(e)) toast(e.message); setBusy(false); }
  }

  return (
    <>
      <button className="abtn ghost sm" onClick={onBack} style={{ marginBottom: 8 }}>← All bills</button>
      <div className="adm-head">
        <div><h1>{b.invoiceNo}</h1><p className="adm-mut">{b.name} · Member ID {b.memberId} · {dmy(b.invoiceDate)}</p></div>
        <span className="bl-badge ok">Paid in full</span>
      </div>

      <div className="bl-actions">
        <a className="abtn pri" href={pdf + '?download=1'}>Download PDF</a>
        <a className="abtn" href={pdf} target="_blank" rel="noopener noreferrer">Open / print</a>
        {b.phone && <a className="abtn wa" href={wa} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>}
        <button className="abtn" onClick={copy}>Copy bill link</button>
        <button className="abtn" onClick={onEdit}>Edit</button>
        <button className="abtn" onClick={() => onRenew(renewPrefill(b, lastExp))}>Renew / new bill</button>
        <button className="abtn ghost danger" onClick={del} disabled={busy}>Delete</button>
      </div>

      <div className="bl-detail">
        <div className="bl-facts">
          <dl>
            <dt>Mobile</dt><dd>{b.phone || '—'}</dd>
            <dt>Address</dt><dd>{b.address || '—'}</dd>
            {b.items.map((it, i) => (<FragmentRow key={i} it={it} />))}
            <dt>Total</dt><dd>{rs(c.total)}</dd>
            {b.discount ? <><dt>Discount</dt><dd>-{rs(b.discount)}</dd></> : null}
            <dt>Paid</dt><dd>{rs(b.paid)} · {b.method} · {dmy(b.paidDate)}</dd>
            {b.notes ? <><dt>Note</dt><dd>{b.notes}</dd></> : null}
          </dl>
          <p className="adm-mut bl-linknote">Bill link (works any time, no login needed): <br /><code>{share}</code></p>
          {history.length > 0 && (
            <div className="bl-hist"><h3>Other bills for this member</h3>
              {history.map(h => <p key={h.id}>{h.invoiceNo} · {dmy(h.invoiceDate)} · {h.items[0]?.desc} · {rs(h.paid)}</p>)}
            </div>
          )}
        </div>
        {wide && <iframe className="bl-pdf" src={pdf} title={`Bill ${b.invoiceNo}`} />}
      </div>
    </>
  );
}
function FragmentRow({ it }) {
  return <><dt>{it.desc}</dt><dd>{rs(it.amount)}{it.start ? ` · ${dmy(it.start)} to ${dmy(it.expiry)}` : ''}</dd></>;
}
