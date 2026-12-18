import Link from 'next/link';
import Icon from './Icon';
import { site, whatsappLink, callLink, trialMessage } from '@/config/site';

export function PageHero({ title, sub, crumb }) {
  return (
    <section className="phero">
      <div className="phero-bg" aria-hidden="true">{crumb || title}</div>
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>{crumb || title}</span></nav>
        <h1 className="display">{title}</h1>
        {sub && <p className="lead">{sub}</p>}
      </div>
    </section>
  );
}

export function SectionHead({ kicker, title, sub, light, center }) {
  return (
    <div className={`shead ${center ? 'center' : ''}`}>
      {kicker && <p className={`kicker ${light ? 'on-light' : ''}`}>{kicker}</p>}
      <h2 className="display">{title}</h2>
      {sub && <p className="lead">{sub}</p>}
    </div>
  );
}

export function CtaBand({ title = 'Ready to start?', text = 'Message us on WhatsApp and we’ll book your free trial session today.', message = trialMessage }) {
  return (
    <section className="cta">
      <div className="wrap cta-in">
        <div>
          <h2 className="display">{title}</h2>
          <p>{text}</p>
        </div>
        <div className="row-btns">
          <a className="btn btn-ink btn-lg" href={whatsappLink(message)} target="_blank" rel="noopener"><Icon name="whatsapp" size={22} /> WhatsApp us</a>
          <a className="btn btn-outline-ink btn-lg" href={callLink()}><Icon name="phone" size={20} /> {site.phone}</a>
        </div>
      </div>
    </section>
  );
}

export function Marquee({ items }) {
  const row = [...items, ...items];
  return (
    <div className="marquee-clip" aria-hidden="true"><div className="marquee">
      <div className="marquee-track">{row.map((t, i) => <span key={i}>{t}<i>✦</i></span>)}</div>
    </div></div>
  );
}

export function Faq({ items }) {
  return (
    <div className="faq">
      {items.map(([q, a]) => (
        <details key={q}>
          <summary>{q}<Icon name="arrow" size={20} /></summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

const fmt = d => { const [y, m, day] = d.split('-').map(Number); return new Date(y, m - 1, day).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
export { fmt as formatDate };

export function PostCard({ post, minutes }) {
  return (
    <Link href={`/blog/${post.id}`} className="pcard">
      <div className="pcard-img">{post.cover ? <img src={post.cover} alt="" loading="lazy" /> : <div className="pcard-ph" />}</div>
      <div className="pcard-bd">
        <span className="tag">{post.category}</span>
        <h3>{post.title}</h3>
        {post.excerpt && <p>{post.excerpt}</p>}
        <span className="meta">{fmt(post.date)} · {minutes} min read</span>
      </div>
    </Link>
  );
}
