import Link from 'next/link';
import Icon from '@/components/Icon';
import HeroSlider from '@/components/HeroSlider';
import BmiCalculator from '@/components/BmiCalculator';
import Coaches from '@/components/Coaches';
import Plans from '@/components/Plans';
import Benefits from '@/components/Benefits';
import TrialPass from '@/components/TrialPass';
import MapBlock from '@/components/MapBlock';
import { SectionHead, CtaBand, Marquee, Faq, PostCard } from '@/components/ui';
import { site, whatsappLink, callLink } from '@/config/site';
import { services } from '@/data/services';
import { reasons, faqs } from '@/data/content';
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
          <div><Icon name="clock" /><p className="m0"><b>Open Mon – Sat</b><span>{site.hours[0].time}</span></p></div>
          <div><Icon name="coach" /><p className="m0"><b>Coaches on the floor</b><span>Every hour we’re open</span></p></div>
          <div><Icon name="snow" /><p className="m0"><b>Steam &amp; ice bath</b><span>Recovery built in</span></p></div>
          <Link href="/free-trial" className="fact-link"><Icon name="ticket" /><p className="m0"><b>First session free</b><span>Claim your trial pass →</span></p></Link>
        </div>
      </div>
      <div style={{ height: 48 }} />

      <Marquee items={['Free trial session', 'Viva Fitness equipment', 'Steam bath', 'Ice bath', 'Buddy Program', 'Trekking', 'Box cricket', ...services.map(s => s.name)]} />

      {/* FREE TRIAL PASS */}
      <section className="sec trial-sec">
        <div className="wrap">
          <TrialPass />
        </div>
      </section>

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

      {/* BENEFITS */}
      <section className="sec char">
        <div className="wrap">
          <SectionHead kicker="The FitVolt experience" title="More than a gym floor" sub="Premium imported equipment, real recovery and a community that gets you out of the house too." />
          <Benefits title="What every member gets" sub="Included with every membership, whichever plan you pick." />
        </div>
      </section>

      {/* WHY US */}
      <section className="sec light">
        <div className="wrap split">
          <div>
            <SectionHead kicker="Why FitVolt" title="Power, strength and proper recovery" light />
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
            <p className="display">Day one is free</p>
            <p>Not sure yet? Come in for a free trial. Train with a coach, try the equipment and see the steam &amp; ice bath before you pay anything.</p>
            <ul className="ticks">
              {['Coached workout at your level', 'Tour of the gym and recovery area', 'Goal chat with a coach', 'Launch-offer prices explained'].map(t => (
                <li key={t}><Icon name="check" size={18} />{t}</li>
              ))}
            </ul>
            <div className="row-btns" style={{ marginTop: 28 }}>
              <Link className="btn btn-red" href="/free-trial"><Icon name="ticket" size={18} /> Book my free trial</Link>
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
          <SectionHead kicker="Memberships" title="Launch offer prices" sub="Special prices for our first 50 members only. No hidden charges." center light />
          <Plans showIncluded={false} />
          <p style={{ textAlign: 'center', marginTop: 28 }}><Link href="/pricing" className="btn btn-outline-ink">Full pricing &amp; benefits</Link></p>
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

      {/* FIND US */}
      <section className="sec">
        <div className="wrap">
          <SectionHead kicker="Find us" title="Visit FitVolt in Kanakpura" />
          <MapBlock />
        </div>
      </section>

      <CtaBand title="Start today. Thank yourself later." />
    </>
  );
}

