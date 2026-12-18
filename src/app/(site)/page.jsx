import Link from 'next/link';
import Icon from '@/components/Icon';
import HeroSlider from '@/components/HeroSlider';
import BmiCalculator from '@/components/BmiCalculator';
import Coaches from '@/components/Coaches';
import { SectionHead, CtaBand, Marquee, Faq, PostCard } from '@/components/ui';
import { site, whatsappLink, callLink } from '@/config/site';
import { services } from '@/data/services';
import { plans, reasons, faqs } from '@/data/content';
import { safeListPosts } from '@/lib/db';
import { readMinutes } from '@/lib/sanitize';

export const revalidate = 60;

export default async function Home() {
  const { posts } = await safeListPosts({ limit: 3 });

  return (
    <>
      {/* HERO: auto-scrolling photo banner (edit slides in src/data/banners.js) */}
      <HeroSlider />
      <div className="wrap">
        <div className="hero-facts under-slider">
          <div><Icon name="clock" /><p className="m0"><b>Open 7 days</b><span>{site.hours[0].time}</span></p></div>
          <div><Icon name="coach" /><p className="m0"><b>Coaches on the floor</b><span>Every hour we’re open</span></p></div>
          <div><Icon name="group" /><p className="m0"><b>{services.length} programs</b><span>Strength to yoga</span></p></div>
          <div><Icon name="flame" /><p className="m0"><b>First session free</b><span>Book on WhatsApp</span></p></div>
        </div>
      </div>
      <div style={{ height: 48 }} />

      <Marquee items={services.map(s => s.name)} />

      {/* PROGRAMS */}
      <section className="sec">
        <div className="wrap">
          <SectionHead kicker="What we offer" title="Programs for every goal" sub="Whether you want to lose fat, build muscle, move better or just feel fitter, there’s a coached program for you." />
          <div className="svc-grid">
            {services.map(s => (
              <Link key={s.slug} href={`/services/${s.slug}`} className="svc">
                <span className="svc-ico"><Icon name={s.icon} size={28} /></span>
                <h3>{s.name}</h3>
                <p>{s.short}</p>
                <span className="svc-more">Learn more <Icon name="arrow" size={16} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* WHY US */}
      <section className="sec light">
        <div className="wrap split">
          <div>
            <SectionHead kicker="Why train with us" title="Results come from coaching, not just equipment" light />
            <div className="why-list">
              {reasons.map(r => (
                <div className="why" key={r.title}>
                  <Icon name={r.icon} size={28} />
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="bigstat">
            <p className="display">Day one</p>
            <p>Every new member starts with a free assessment: movement, strength and goals. Then you get a plan made for you, not a printout.</p>
            <ul className="ticks">
              {['Body measurements & goal setting', 'Technique check on key movements', 'Your first 4-week plan', 'Simple nutrition starting points'].map(t => (
                <li key={t}><Icon name="check" size={18} />{t}</li>
              ))}
            </ul>
            <div className="row-btns" style={{ marginTop: 28 }}>
              <a className="btn btn-red" href={whatsappLink(`Hi ${site.name}! I'd like to book my free assessment.`)} target="_blank" rel="noopener">Book my assessment</a>
            </div>
          </div>
        </div>
      </section>

      {/* BMI */}
      <section className="sec char" id="bmi">
        <div className="wrap split">
          <SectionHead kicker="Quick check" title="Know your starting point" sub="Use our BMI calculator to get a rough idea of where you are today, then let a coach build the plan." />
          <BmiCalculator />
        </div>
      </section>

      {/* PRICING */}
      <section className="sec light">
        <div className="wrap">
          <SectionHead kicker="Memberships" title="Simple, honest pricing" sub="No joining fee. No hidden charges. Pick a plan, or ask us to tailor one." center light />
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
          <p style={{ textAlign: 'center', marginTop: 28 }}><Link href="/pricing" className="btn btn-outline-ink">See add-ons & personal training</Link></p>
        </div>
      </section>

      {/* TRAINERS */}
      <section className="sec">
        <div className="wrap">
          <div className="split" style={{ alignItems: 'end', marginBottom: 40 }}>
            <SectionHead kicker="Our team" title="Coaches who care about your progress" />
            <p className="lead" style={{ margin: 0 }}>Friendly, experienced and always on the floor. Meet the people who’ll help you get there.</p>
          </div>
          <Coaches />
        </div>
      </section>

      {/* BLOG */}
      {posts.length > 0 && (
        <section className="sec light">
          <div className="wrap">
            <div className="split" style={{ alignItems: 'end', marginBottom: 40 }}>
              <SectionHead kicker="From the blog" title="Tips from our coaches" light />
              <div style={{ justifySelf: 'end' }}><Link href="/blog" className="btn btn-outline-ink">All articles <Icon name="arrow" size={18} /></Link></div>
            </div>
            <div className="posts">{posts.map(p => <PostCard key={p.id} post={p} minutes={readMinutes(p.content)} />)}</div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className={`sec ${posts.length ? '' : 'light'}`} style={posts.length ? { background: 'var(--bone2)', color: 'var(--ink)' } : undefined}>
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div>
            <SectionHead kicker="FAQ" title="Questions? We’ve got answers" light />
            <p style={{ color: 'var(--mut-ink)' }}>Still unsure? Call us on <a href={callLink()}><b>{site.phone}</b></a> or send a WhatsApp message. We reply fast.</p>
          </div>
          <Faq items={faqs} />
        </div>
      </section>

      <CtaBand title="Start today. Thank yourself later." />
    </>
  );
}

