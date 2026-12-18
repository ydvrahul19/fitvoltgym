import Link from 'next/link';
import Icon from '@/components/Icon';
import { PageHero, CtaBand } from '@/components/ui';
import { services } from '@/data/services';

export const metadata = { title: 'Programs', description: 'Strength training, personal training, weight loss, HIIT, yoga, Zumba, nutrition coaching and group classes.' };

export default function Services() {
  return (
    <>
      <PageHero title="Programs" sub="Coached programs for every goal and every level. Pick one, or mix them. Your coach will help you decide." />
      <section className="sec">
        <div className="wrap">
          <div className="svc-grid">
            {services.map(s => (
              <Link key={s.slug} href={`/services/${s.slug}`} className="svc">
                <span className="svc-ico"><Icon name={s.icon} size={28} /></span>
                <h3>{s.name}</h3>
                <p>{s.short}</p>
                <span className="svc-more">{s.duration} · Details <Icon name="arrow" size={16} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <CtaBand title="Not sure where to start?" text="Tell us your goal on WhatsApp and a coach will recommend the right program." />
    </>
  );
}
