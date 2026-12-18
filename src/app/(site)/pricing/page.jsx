import Icon from '@/components/Icon';
import { PageHero, SectionHead, CtaBand, Faq } from '@/components/ui';
import { plans, addOns, faqs } from '@/data/content';
import { site, whatsappLink } from '@/config/site';

export const metadata = { title: 'Pricing', description: `Membership plans, personal training and add-ons at ${site.name}.` };

export default function Pricing() {
  return (
    <>
      <PageHero title="Pricing" sub="Straightforward plans with no joining fee. Every plan starts with a free assessment." />
      <section className="sec light">
        <div className="wrap">
          <div className="plans">
            {plans.map(p => (
              <div key={p.name} className={`plan ${p.featured ? 'hot' : ''}`}>
                {p.featured && <span className="badge">Most popular</span>}
                <h3>{p.name}</h3>
                <p className="note">{p.note}</p>
                <div className="price"><b>{p.price}</b><span>{p.period}</span></div>
                <ul>{p.features.map(f => <li key={f}><Icon name="check" size={18} />{f}</li>)}</ul>
                <a className={`btn ${p.featured ? 'btn-red' : 'btn-outline-ink'} btn-block`} target="_blank" rel="noopener"
                  href={whatsappLink(`Hi ${site.name}! I'm interested in the ${p.name} membership (${p.price} ${p.period}).`)}>Join {p.name}</a>
              </div>
            ))}
          </div>
          <h2 className="sd-h" style={{ marginTop: 64 }}>Add-ons</h2>
          <div className="addons" style={{ marginTop: 0 }}>
            {addOns.map(a => (
              <a key={a.name} className="addon" style={{ textDecoration: 'none' }} target="_blank" rel="noopener"
                href={whatsappLink(`Hi ${site.name}! I'd like to know more about ${a.name} (${a.price}).`)}>
                <div><b>{a.name}</b><span>{a.detail}</span></div><strong>{a.price}</strong>
              </a>
            ))}
          </div>
          <p style={{ color: 'var(--mut-ink)', fontSize: 14, marginTop: 24 }}>Student and couple discounts available. Ask us on WhatsApp.</p>
        </div>
      </section>
      <section className="sec" style={{ background: 'var(--bone2)', color: 'var(--ink)' }}>
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <SectionHead kicker="FAQ" title="Membership questions" light />
          <Faq items={faqs} />
        </div>
      </section>
      <CtaBand title="Try before you join" />
    </>
  );
}
