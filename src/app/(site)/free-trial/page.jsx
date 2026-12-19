import Icon from '@/components/Icon';
import TrialForm from '@/components/TrialForm';
import Plans from '@/components/Plans';
import MapBlock from '@/components/MapBlock';
import { LogoMark } from '@/components/Logo';
import { SectionHead, Faq } from '@/components/ui';
import { site, callLink, whatsappLink, trialMessage, launchOffer } from '@/config/site';

export const metadata = {
  title: 'Free trial session',
  description: `Book a free trial at ${site.name}, Kanakpura, Jaipur: coached workout, gym tour, steam & ice bath. Book in 30 seconds on WhatsApp.`,
};

const steps = [
  ['ticket', 'Book in 30 seconds', 'Fill the form or tap WhatsApp. Pick any day Monday to Saturday, between 5 AM and 11 PM.'],
  ['coach', 'Meet your coach', 'A short chat about your goal, fitness level and any past injuries.'],
  ['barbell', 'Train for real', 'A coached workout on our Viva Fitness Premium equipment, scaled to your level.'],
  ['snow', 'Recover & decide', 'See the steam bath and ice bath, get a plan suggestion, then join only if you love it.'],
];
const bring = ['Comfortable workout clothes', 'Clean indoor sports shoes', 'Water bottle & small towel', 'A friend, if you like (Buddy Program)'];
const trialFaqs = [
  ['Is the trial really free?', 'Yes. No payment and no obligation to join. We just want you to experience FitVolt first.'],
  ['I’m a complete beginner. Is that okay?', 'Perfect, actually. Your coach starts at your level and teaches every movement.'],
  ['Can I bring a friend?', 'Yes! Tick “I’ll bring a friend” in the form and we’ll plan for both of you.'],
  ['What happens after the trial?', 'If you enjoy it, you can join at the launch-offer price. If not, no pressure at all.'],
];

export default function FreeTrial() {
  return (
    <>
      <section className="trial-hero">
        <div className="wrap trial-hero-in">
          <div>
            <p className="kicker">Free trial · {site.address.city}</p>
            <h1 className="display">Your first<br />workout is <span className="red">on us.</span></h1>
            <p className="lead">Come in, train with a coach, explore the gym and try the recovery zone. Pay nothing until you’re sure.</p>
            <ul className="trial-badges">
              <li><Icon name="check" size={18} /> No payment</li>
              <li><Icon name="check" size={18} /> No pressure</li>
              <li><Icon name="check" size={18} /> Mon – Sat, 5 AM – 11 PM</li>
            </ul>
            <div className="row-btns">
              <a className="btn btn-wa btn-lg" href={whatsappLink(trialMessage)} target="_blank" rel="noopener"><Icon name="whatsapp" size={22} /> Quick book on WhatsApp</a>
              <a className="btn btn-ghost btn-lg" href={callLink()}><Icon name="phone" size={20} /> {site.phone}</a>
            </div>
          </div>
          <div className="trial-card" id="book">
            <div className="trial-card-head"><LogoMark size={64} /><div><b>Book your free trial</b><span>Takes about 30 seconds</span></div></div>
            <TrialForm />
          </div>
        </div>
      </section>

      <section className="sec light">
        <div className="wrap">
          <SectionHead kicker="How it works" title="What happens at your trial" center light />
          <ol className="steps">
            {steps.map(([icon, t, d]) => <li key={t}><span className="step-ico"><Icon name={icon} size={28} /></span><h3>{t}</h3><p>{d}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="sec char">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div>
            <SectionHead kicker="Bring along" title="What to bring" />
            <ul className="ticks big">{bring.map(b => <li key={b}><Icon name="check" size={20} />{b}</li>)}</ul>
          </div>
          <div className="buddy-card">
            <Icon name="buddy" size={40} />
            <h3 className="display">Better with a buddy</h3>
            <p>Training with a friend keeps you consistent. Bring someone to your trial and ask about our Buddy Program.</p>
            <a className="btn btn-red" target="_blank" rel="noopener" href={whatsappLink(`Hi ${site.name}! I'd like to book a FREE trial for 2 people (Buddy Program).`)}><Icon name="whatsapp" size={18} /> Book a trial for two</a>
          </div>
        </div>
      </section>

      {launchOffer.active && (
        <section className="sec light">
          <div className="wrap">
            <SectionHead kicker="After your trial" title="Join at launch prices" center light />
            <Plans />
          </div>
        </section>
      )}

      <section className="sec" style={{ background: 'var(--bone2)', color: 'var(--ink)' }}>
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <SectionHead kicker="Trial FAQ" title="Good to know" light />
          <Faq items={trialFaqs} />
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead kicker="Find us" title="See you at FitVolt" />
          <MapBlock />
        </div>
      </section>
    </>
  );
}
