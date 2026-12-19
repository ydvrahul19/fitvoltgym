'use client';
import { useState } from 'react';
import Icon from './Icon';
import { track } from './Analytics';
import { site, whatsappLink } from '@/config/site';

const DAYS = ['Today', 'Tomorrow', 'Pick a date'];
const SLOTS = ['Early morning (5–8 AM)', 'Morning (8 AM–12 PM)', 'Afternoon (12–5 PM)', 'Evening (5–8 PM)', 'Night (8–11 PM)'];
const GOALS = ['Lose weight', 'Build muscle', 'Get fit / stamina', 'Strength', 'Just exploring'];

// Free-trial booking: collects a few details, then opens WhatsApp with them typed in.
export default function TrialForm() {
  const [f, setF] = useState({ name: '', phone: '', day: 'Tomorrow', date: '', slot: '', goal: '', buddy: false });
  const [err, setErr] = useState({});
  const [link, setLink] = useState('');
  const set = (k, v) => { setF(x => ({ ...x, [k]: v })); setErr(x => ({ ...x, [k]: '' })); };

  function submit(e) {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Please enter your name.';
    if (f.phone.replace(/\D/g, '').length < 10) er.phone = 'Please enter a valid 10-digit number.';
    if (!f.slot) er.slot = 'Pick a time that suits you.';
    if (f.day === 'Pick a date' && !f.date) er.date = 'Choose a date.';
    const chosen = f.day === 'Today' ? new Date() : f.day === 'Tomorrow' ? new Date(Date.now() + 864e5) : f.date ? new Date(f.date + 'T00:00') : null;
    if (chosen && chosen.getDay() === 0) er[f.day === 'Pick a date' ? 'date' : 'day'] = 'We’re closed on Sundays. Please pick Monday to Saturday.';
    setErr(er);
    if (Object.keys(er).length) return;
    const when = f.day === 'Pick a date' ? new Date(f.date + 'T00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' }) : f.day;
    const msg = [
      `Hi ${site.name}! 👋`,
      `I'd like to book my *FREE TRIAL* ⚡`,
      '',
      `👤 Name: *${f.name.trim()}*`,
      `📞 Phone: *${f.phone.trim()}*`,
      `📅 Day: *${when}*`,
      `🕒 Time: *${f.slot}*`,
      f.goal ? `🎯 Goal: *${f.goal}*` : null,
      f.buddy ? `👯 I'm bringing a buddy too (Buddy Program)` : null,
      '',
      'Please confirm my slot. See you soon! 💪',
    ].filter(x => x !== null).join('\n');
    const url = whatsappLink(msg);
    setLink(url);
    track('generate_lead', { form: 'free_trial', slot: f.slot, buddy: f.buddy ? 'yes' : 'no' });
    window.location.href = url;
  }

  if (link) {
    return (
      <div className="form-done">
        <Icon name="whatsapp" size={48} />
        <h3>Almost done!</h3>
        <p>WhatsApp is opening with your trial request typed in. Press <b>Send</b> and we’ll confirm your slot.</p>
        <a className="btn btn-wa" href={link} target="_blank" rel="noopener">WhatsApp didn’t open? Tap here</a>
        <button className="btn btn-ghost" onClick={() => setLink('')}>Change details</button>
      </div>
    );
  }

  const today = new Date(); const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return (
    <form className="cform tform" onSubmit={submit} noValidate>
      <div className="cform-grid">
        <label className={`fld ${err.name ? 'bad' : ''}`}><span>Your name *</span>
          <input id="tf-name" autoComplete="name" value={f.name} onChange={e => set('name', e.target.value)} placeholder="Full name" />{err.name && <em>{err.name}</em>}</label>
        <label className={`fld ${err.phone ? 'bad' : ''}`}><span>Phone *</span>
          <input id="tf-phone" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={e => set('phone', e.target.value)} placeholder="10-digit mobile" />{err.phone && <em>{err.phone}</em>}</label>
      </div>
      <fieldset className={`chipset ${err.day ? 'bad' : ''}`}><legend>When do you want to come? <small>(Mon – Sat)</small></legend>
        {DAYS.map(d => <button type="button" key={d} aria-pressed={f.day === d} onClick={() => { set('day', d); setErr(x => ({ ...x, day: '' })); }}>{d}</button>)}
        {err.day && <em>{err.day}</em>}
        {f.day === 'Pick a date' && <label className={`fld ${err.date ? 'bad' : ''}`} style={{ flexBasis: '100%' }}><span className="sr">Date</span>
          <input id="tf-date" type="date" min={iso(today)} value={f.date} onChange={e => set('date', e.target.value)} />{err.date && <em>{err.date}</em>}</label>}
      </fieldset>
      <fieldset className={`chipset ${err.slot ? 'bad' : ''}`}><legend>Preferred time *</legend>
        {SLOTS.map(s => <button type="button" key={s} aria-pressed={f.slot === s} onClick={() => set('slot', s)}>{s}</button>)}
        {err.slot && <em>{err.slot}</em>}
      </fieldset>
      <fieldset className="chipset"><legend>Main goal (optional)</legend>
        {GOALS.map(g => <button type="button" key={g} aria-pressed={f.goal === g} onClick={() => set('goal', f.goal === g ? '' : g)}>{g}</button>)}
      </fieldset>
      <label className="check"><input id="tf-buddy" type="checkbox" checked={f.buddy} onChange={e => set('buddy', e.target.checked)} /> <span>I’ll bring a friend (Buddy Program)</span></label>
      <button className="btn btn-wa btn-lg btn-block" type="submit"><Icon name="whatsapp" size={22} /> Book my free trial</button>
      <p className="form-note">Opens WhatsApp with your details filled in. No payment, no commitment.</p>
    </form>
  );
}
