'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Logo from './Logo';
import Icon from './Icon';
import { NAV } from '@/config/nav';
import { whatsappLink, trialMessage, callLink, site, launchOffer } from '@/config/site';


export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 20);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  // Lock page scroll while the menu is open; always unlock on close.
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return;
    const esc = e => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('keydown', esc); document.documentElement.classList.remove('menu-open'); };
  }, [open]);

  // After moving to a new page: close the menu and start at the top.
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [path]);

  const close = () => { document.documentElement.classList.remove('menu-open'); setOpen(false); };
  const active = href => (href === '/' ? path === '/' : path?.startsWith(href));

  return (
    <>
      <header className={`hdr ${solid || open ? 'solid' : ''}`}>
        <Link href="/free-trial" className="topbar" onClick={close}>
          <span className="topbar-in">
            <Icon name="bolt" size={16} />
            {launchOffer.active
              ? <><b>{launchOffer.title}:</b><span className="tb-long">&nbsp;{launchOffer.text} · save up to {launchOffer.maxSave} ·</span>&nbsp;<u>Book your FREE trial</u></>
              : <><b>Free trial:</b>&nbsp;<u>book your first workout free</u></>}
            <Icon name="arrow" size={16} />
          </span>
        </Link>
        <div className="wrap hdr-in">
          <Logo />
          <nav className="nav" aria-label="Main">
            {NAV.slice(1, -1).map(([href, label]) => (
              <Link key={href} href={href} className={active(href) ? 'on' : ''}>{label}</Link>
            ))}
          </nav>
          <Link className="btn btn-red hdr-cta" href="/free-trial"><Icon name="ticket" size={18} /> Free trial</Link>
          <button type="button" className="burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-menu"
            onClick={() => setOpen(o => !o)}>
            <Icon name={open ? 'close' : 'menu'} size={26} />
          </button>
        </div>
      </header>

      {/* The mobile menu sits outside the header so it always covers the full screen (iPhone + Android). */}
      <div id="mobile-menu" className={`drawer ${open ? 'open' : ''}`} hidden={!open}>
        <nav className="wrap" aria-label="Mobile">
          {NAV.map(([href, label]) => href === '/'
            ? <a key={href} href="/" className={active(href) ? 'on' : ''}>{label}</a>
            : <Link key={href} href={href} className={active(href) ? 'on' : ''} onClick={close}>{label}</Link>)}
          <div className="drawer-cta">
            <a className="btn btn-wa" href={whatsappLink(trialMessage)} target="_blank" rel="noopener" onClick={close}><Icon name="whatsapp" size={20} /> Book free trial</a>
            <a className="btn btn-ghost" href={callLink()}><Icon name="phone" size={18} /> Call {site.phone}</a>
          </div>
        </nav>
      </div>
    </>
  );
}
