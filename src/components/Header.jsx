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
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

  const active = href => (href === '/' ? path === '/' : path?.startsWith(href));

  return (
    <header className={`hdr ${solid || open ? 'solid' : ''}`}>
      <Link href="/free-trial" className="topbar">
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
        <button className="burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(o => !o)}>
          <Icon name={open ? 'close' : 'menu'} size={26} />
        </button>
      </div>
      <div className={`drawer ${open ? 'open' : ''}`} hidden={!open}>
        <nav className="wrap" aria-label="Mobile">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className={active(href) ? 'on' : ''}>{label}</Link>
          ))}
          <div className="drawer-cta">
            <a className="btn btn-wa" href={whatsappLink(trialMessage)} target="_blank" rel="noopener"><Icon name="whatsapp" size={20} /> Book free trial</a>
            <a className="btn btn-ghost" href={callLink()}><Icon name="phone" size={18} /> Call {site.phone}</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
