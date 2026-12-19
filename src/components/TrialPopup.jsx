'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { LogoMark } from './Logo';
import { whatsappLink, trialMessage, launchOffer } from '@/config/site';

const KEY = 'fv-trial-popup';
const SKIP = ['/free-trial', '/contact'];

// Shows a free-trial offer once per visitor: after 20 seconds, or when the mouse leaves the window (desktop).
export default function TrialPopup() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (SKIP.some(p => path?.startsWith(p))) return;
    let seen = false;
    try { seen = !!localStorage.getItem(KEY); } catch {}
    if (seen) return;
    const show = () => { setOpen(true); try { localStorage.setItem(KEY, String(Date.now())); } catch {} cleanup(); };
    const t = setTimeout(show, 20000);
    const leave = e => { if (e.clientY <= 0) show(); };
    document.addEventListener('mouseout', leave);
    function cleanup() { clearTimeout(t); document.removeEventListener('mouseout', leave); }
    return cleanup;
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const k = e => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', k);
    box.current?.querySelector('a,button')?.focus();
    return () => document.removeEventListener('keydown', k);
  }, [open]);

  if (!open) return null;
  return (
    <div className="pop" onClick={e => e.target === e.currentTarget && setOpen(false)}>
      <div className="pop-box" role="dialog" aria-modal="true" aria-labelledby="pop-title" ref={box}>
        <button className="pop-x" aria-label="Close" onClick={() => setOpen(false)}><Icon name="close" size={22} /></button>
        <LogoMark size={96} />
        <p className="kicker" style={{ justifyContent: 'center' }}>Before you go</p>
        <h2 id="pop-title" className="display">Try FitVolt free</h2>
        <p>Book a free trial session: coached workout, full gym tour, steam &amp; ice bath area. No payment, no pressure.</p>
        {launchOffer.active && <p className="pop-offer"><Icon name="bolt" size={18} /> {launchOffer.title}: save up to {launchOffer.maxSave}. {launchOffer.text}.</p>}
        <a className="btn btn-wa btn-lg btn-block" href={whatsappLink(trialMessage)} target="_blank" rel="noopener" onClick={() => setOpen(false)}><Icon name="whatsapp" size={22} /> Book free trial on WhatsApp</a>
        <Link className="btn btn-ghost btn-block" href="/free-trial" onClick={() => setOpen(false)}>See how it works</Link>
        <button className="pop-no" onClick={() => setOpen(false)}>No thanks</button>
      </div>
    </div>
  );
}
