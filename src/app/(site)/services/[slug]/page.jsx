import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import { PageHero, CtaBand } from '@/components/ui';
import { services, getService } from '@/data/services';
import { site, whatsappLink, callLink } from '@/config/site';

export const generateStaticParams = () => services.map(s => ({ slug: s.slug }));
export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const s = getService((await params).slug);
  return s ? { title: s.name, description: s.short } : {};
}

export default async function Service({ params }) {
  const s = getService((await params).slug);
  if (!s) notFound();
  const msg = `Hi ${site.name}! I'd like to know more about ${s.name}.`;
  return (
    <>
      <PageHero title={s.name} sub={s.short} crumb="Programs" />
      <section className="sec light">
        <div className="wrap sd-grid">
          <div>
            <p className="sd-big">{s.intro}</p>
            <h2 className="sd-h">What you get</h2>
            <ul className="ticks" style={{ fontSize: 17 }}>{s.benefits.map(b => <li key={b}><Icon name="check" size={20} />{b}</li>)}</ul>
            <h2 className="sd-h">Who it’s for</h2>
            <p style={{ fontSize: 17 }}>{s.who}</p>
            <h2 className="sd-h">Other programs</h2>
            <div className="pill-list">{services.filter(x => x.slug !== s.slug).map(x => <Link key={x.slug} href={`/services/${x.slug}`}>{x.name}</Link>)}</div>
          </div>
          <aside className="sd-card">
            <span className="svc-ico" style={{ background: 'var(--red)', color: '#fff' }}><Icon name={s.icon} size={30} /></span>
            <h2 className="display" style={{ fontSize: 40 }}>{s.name}</h2>
            <div className="row"><span>Format</span><b>{s.duration}</b></div>
            <div className="row"><span>First session</span><b>Free</b></div>
            <div className="row"><span>Level</span><b>All levels</b></div>
            <a className="btn btn-wa btn-lg btn-block" href={whatsappLink(msg)} target="_blank" rel="noopener"><Icon name="whatsapp" size={22} /> Ask on WhatsApp</a>
            <a className="btn btn-ghost btn-block" href={callLink()}><Icon name="phone" size={18} /> Call {site.phone}</a>
            <Link className="btn btn-ghost btn-block" href="/pricing">See membership prices</Link>
          </aside>
        </div>
      </section>
      <CtaBand title={`Try ${s.name} free`} message={`Hi ${site.name}! I'd like to book a free trial for ${s.name}.`} />
    </>
  );
}
