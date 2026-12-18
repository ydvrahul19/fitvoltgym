import Icon from '@/components/Icon';
import { PageHero, SectionHead, CtaBand } from '@/components/ui';
import { facilities } from '@/data/content';
import { site } from '@/config/site';

export const metadata = { title: 'About us', description: `The story, values and facilities at ${site.name}.` };

const values = [
  ['Coach first', 'Every member gets real guidance. We’d rather teach you one lift properly than hand you ten you can’t do.'],
  ['Progress over perfection', 'Small wins every week add up. We track them so you can see how far you’ve come.'],
  ['Everyone belongs', 'First-timers, athletes, students and seniors all train side by side here. No egos, no judgement.'],
];

export default function About() {
  return (
    <>
      <PageHero title="About us" sub={`${site.name} is a coaching-first gym. Great equipment matters, but people get results when someone shows them how and keeps them going.`} />
      <section className="sec light">
        <div className="wrap split">
          <div>
            <SectionHead kicker="Our story" title="A gym built around coaching" light />
            <p className="lead" style={{ marginTop: 0 }}>We started {site.name} because too many people join a gym, feel lost, and quit within weeks. So we built a place where a coach is always on the floor, every member has a plan, and progress is tracked.</p>
            <p className="lead">Today we run strength, conditioning, yoga and dance classes from early morning to late evening, with personal training and nutrition support for anyone who wants extra help.</p>
            <p style={{ color: 'var(--mut-ink)', fontSize: 14 }}>Sample story: replace this text with your gym’s own story in <code>src/app/(site)/about/page.jsx</code>.</p>
          </div>
          <div className="about-art"><p className="display">Train<br />with<br />purpose</p></div>
        </div>
      </section>
      <section className="sec light" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="values">{values.map(([t, d]) => <div className="value" key={t}><h3>{t}</h3><p>{d}</p></div>)}</div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <SectionHead kicker="Facilities" title="Everything you need to train" sub="A well-equipped floor, kept clean and organised, with space to move." />
          <div className="fac">
            {facilities.map(f => <div key={f.title}><Icon name={f.icon} size={30} /><h3>{f.title}</h3><p>{f.text}</p></div>)}
          </div>
        </div>
      </section>
      <CtaBand title="Come see it for yourself" text="Book a free trial and get a tour of the gym with one of our coaches." />
    </>
  );
}
