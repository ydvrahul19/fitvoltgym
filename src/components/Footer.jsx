import Link from 'next/link';
import Logo from './Logo';
import Icon from './Icon';
import { NAV } from '@/config/nav';
import { site, whatsappLink, callLink, trialMessage } from '@/config/site';
import { services } from '@/data/services';

export default function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap ftr-top">
        <h2 className="display">Your first session is on us.</h2>
        <div className="row-btns">
          <a className="btn btn-wa btn-lg" href={whatsappLink(trialMessage)} target="_blank" rel="noopener"><Icon name="whatsapp" size={22} /> Book on WhatsApp</a>
          <a className="btn btn-ghost btn-lg" href={callLink()}><Icon name="phone" size={20} /> Call {site.phone}</a>
        </div>
      </div>
      <div className="wrap ftr-grid">
        <div>
          <Logo />
          <p className="ftr-tag">{site.tagline}</p>
          <div className="social">
            {Object.entries(site.social).map(([k, href]) => (
              <a key={k} href={href} target="_blank" rel="noopener" aria-label={k}><Icon name={k} size={20} /></a>
            ))}
          </div>
        </div>
        <div>
          <h3>Explore</h3>
          <ul>{NAV.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
        </div>
        <div>
          <h3>Programs</h3>
          <ul>{services.slice(0, 6).map(s => <li key={s.slug}><Link href={`/services/${s.slug}`}>{s.name}</Link></li>)}</ul>
        </div>
        <div>
          <h3>Visit us</h3>
          <p className="ftr-line"><Icon name="pin" size={18} /> <span>{site.address.line1}<br />{site.address.line2}</span></p>
          <p className="ftr-line"><Icon name="phone" size={18} /> <a href={callLink()}>{site.phone}</a></p>
          {site.email && <p className="ftr-line"><Icon name="mail" size={18} /> <a href={`mailto:${site.email}`}>{site.email}</a></p>}
          {site.hours.map(h => <p key={h.days} className="ftr-hours"><span>{h.days}</span><b>{h.time}</b></p>)}
        </div>
      </div>
      <div className="wrap ftr-bot">
        <span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span>
        <Link href="/admin" className="ftr-admin">Blog admin</Link>
      </div>
    </footer>
  );
}
