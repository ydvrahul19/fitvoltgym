import Coaches from '@/components/Coaches';
import { PageHero, CtaBand } from '@/components/ui';
import { site } from '@/config/site';
import { messages } from '@/config/messages';

export const metadata = { title: 'Trainers', description: `Meet the coaching team at ${site.name}.` };

export default function Trainers() {
  return (
    <>
      <PageHero title="Our coaches" crumb="Trainers" sub="Experienced, friendly and always on the gym floor. They’ll teach you, plan for you and keep you accountable." />
      <section className="sec">
        <div className="wrap">
          <Coaches />
          <p className="meta" style={{ marginTop: 24 }}>Sample team: add your coaches, roles and photos in <code>src/data/content.js</code>.</p>
        </div>
      </section>
      <CtaBand title="Train with a coach" text="Ask about one-to-one personal training or join a coached group class." message={messages.personalTraining} />
    </>
  );
}
