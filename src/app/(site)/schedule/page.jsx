import ActivityWeek from '@/components/ActivityWeek';
import TrialPass from '@/components/TrialPass';
import { PageHero, CtaBand } from '@/components/ui';
import { site } from '@/config/site';

export const metadata = { title: 'Schedule & activities', description: `Activities at ${site.name}: Monday to Saturday with flexible timing. Gym open every day, 5 AM – 11 PM.` };

export default function Schedule() {
  return (
    <>
      <PageHero title="Schedule" sub="Activities run Monday to Saturday with flexible timing. The gym is open every day, including Sunday, 5 AM – 11 PM." />
      <section className="sec">
        <div className="wrap"><ActivityWeek /></div>
      </section>
      <section className="sec trial-sec" style={{ paddingTop: 0 }}>
        <div className="wrap"><TrialPass compact /></div>
      </section>
      <CtaBand title="Tell us when you’ll come" text="Message us on WhatsApp with a time that suits you and we’ll have a coach ready." />
    </>
  );
}
