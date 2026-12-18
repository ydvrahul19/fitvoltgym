import ScheduleTable from '@/components/ScheduleTable';
import { PageHero, CtaBand } from '@/components/ui';
import { site } from '@/config/site';

export const metadata = { title: 'Class schedule', description: `Weekly group class timetable at ${site.name}.` };

export default function Schedule() {
  return (
    <>
      <PageHero title="Schedule" sub="Coached group classes every day. Tap a day, then reserve your spot on WhatsApp." />
      <section className="sec">
        <div className="wrap">
          <ScheduleTable />
          <div className="hero-facts" style={{ marginTop: 32 }}>
            {site.hours.map(h => <div key={h.days}><p className="m0"><b>{h.days}</b><span>{h.time}</span></p></div>)}
            <div><p className="m0"><b>Open gym</b><span>Train anytime during hours</span></p></div>
            <div><p className="m0"><b>Class size</b><span>Small groups, coach-led</span></p></div>
            <div><p className="m0"><b>First session</b><span>Free · book on WhatsApp</span></p></div>
          </div>
        </div>
      </section>
      <CtaBand title="Save your spot" />
    </>
  );
}
