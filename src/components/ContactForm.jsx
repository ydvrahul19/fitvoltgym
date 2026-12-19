'use client';
import { useState } from 'react';
import Icon from './Icon';
import { track } from './Analytics';
import { scrollToError } from './formUtils';
import { site, whatsappLink } from '@/config/site';
import { services } from '@/data/services';

const GOALS = ['Lose weight', 'Build muscle', 'Get fitter / more stamina', 'Improve flexibility', 'Sports performance', 'Other'];
const TIMES = ['Early morning (5–8 AM)', 'Morning (8–12)', 'Afternoon (12–5 PM)', 'Evening (5–11 PM)'];

export default function ContactForm() {
  const [f, setF] = useState({ name: '', phone: '', email: '', program: '', goal: '', time: '', message: '' });
  const [err, setErr] = useState({});
  const [link, setLink] = useState('');
  const set = k => e => { setF(v => ({ ...v, [k]: e.target.value })); setErr(x => ({ ...x, [k]: '' })); };

  function submit(e) {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Please enter your name.';
    if (f.phone.replace(/\D/g, '').length < 10) er.phone = 'Please enter a valid 10-digit phone number.';
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Please enter a valid email or leave it empty.';
    setErr(er);
    if (Object.keys(er).length) { scrollToError(e.currentTarget); return; }

    const row = (label, v) => (v ? `${label}: *${v}*` : null);
    const lines = [
      `Hi ${site.name}!`,
      `I'm interested in joining and filled the enquiry form on your website`,
      '',
      row('Name', f.name.trim()),
      row('Phone', f.phone.trim()),
      row('Email', f.email.trim()),
      row('Interested in', f.program),
      row('Goal', f.goal),
      row('Preferred time', f.time),
      f.message.trim() ? `${f.message.trim()}` : null,
      '',
      'Please share the details and the launch offer. Looking forward to your reply!',
    ].filter(x => x !== null);
    const url = whatsappLink(lines.join('\n'));
    setLink(url);
    track('generate_lead', { form: 'contact', program: f.program || 'none' });
    window.location.href = url; // opens the WhatsApp app on phones, WhatsApp Web on computers
  }

  if (link) {
    return (
      <div className="form-done">
        <Icon name="whatsapp" size={48} />
        <h3>Opening WhatsApp…</h3>
        <p>Your details are typed into the chat. Just press <b>Send</b> in WhatsApp and we’ll reply shortly.</p>
        <a className="btn btn-wa" href={link} target="_blank" rel="noopener">WhatsApp didn’t open? Tap here</a>
        <button className="btn btn-ghost" onClick={() => setLink('')}>Edit my details</button>
      </div>
    );
  }

  const field = (k, label, props = {}) => (
    <label className={`fld ${err[k] ? 'bad' : ''}`}>
      <span>{label}</span>
      <input id={`cf-${k}`} value={f[k]} onChange={set(k)} {...props} />
      {err[k] && <em>{err[k]}</em>}
    </label>
  );
  const select = (k, label, opts) => (
    <label className="fld">
      <span>{label}</span>
      <select id={`cf-${k}`} value={f[k]} onChange={set(k)}>
        <option value="">Select…</option>
        {opts.map(o => <option key={o}>{o}</option>)}
      </select>
    </label>
  );

  return (
    <form className="cform" onSubmit={submit} noValidate>
      <div className="cform-grid">
        {field('name', 'Full name *', { autoComplete: 'name', placeholder: 'Your name' })}
        {field('phone', 'Phone number *', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: '10-digit mobile number' })}
        {field('email', 'Email (optional)', { type: 'email', autoComplete: 'email', placeholder: 'you@example.com' })}
        {select('program', 'Interested in', [...services.map(s => s.name), 'Membership only', 'Not sure yet'])}
        {select('goal', 'Your main goal', GOALS)}
        {select('time', 'Preferred time', TIMES)}
      </div>
      <label className="fld">
        <span>Message (optional)</span>
        <textarea id="cf-message" rows={4} value={f.message} onChange={set('message')} placeholder="Anything we should know? Past injuries, questions about plans…" />
      </label>
      <button className="btn btn-wa btn-lg btn-block" type="submit"><Icon name="whatsapp" size={22} /> Send on WhatsApp</button>
      <p className="form-note">Pressing send opens WhatsApp with your details filled in. Nothing is stored on this website.</p>
    </form>
  );
}
