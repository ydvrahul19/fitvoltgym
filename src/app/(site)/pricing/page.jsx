import Link from 'next/link';
import Icon from '@/components/Icon';
import Plans from '@/components/Plans';
import TrialPass from '@/components/TrialPass';
import { PageHero, SectionHead, CtaBand, Faq } from '@/components/ui';
import { faqs } from '@/data/content';
import { site, whatsappLink } from '@/config/site';

export const metadata = { title: 'Membership prices', description: `${site.name} launch offer: 1, 3, 6 and 12 month memberships. First 50 members save up to ₹4,000.` };

export default function Pricing() {
  return (
    <>
      <PageHero title="Pricing" sub="Launch prices for our first 50 members only. Regular prices apply after that. Try a free session first." />
      <section className="sec light">
        <div className="wrap">
          <Plans />
          <div className="pt-note">
            <div><b>Personal training &amp; diet plans</b><span>Ask about one-to-one coaching and diet guidance for your goal.</span></div>
            <a className="btn btn-outline-ink" target="_blank" rel="noopener" href={whatsappLink(`Hi ${site.name}! I'd like to know about personal training and diet plans.`)}><Icon name="whatsapp" size={18} /> Ask on WhatsApp</a>
          </div>
        </div>
      </section>
      <section className="sec trial-sec">
        <div className="wrap"><TrialPass compact /></div>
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
