import { PageHero } from '@/components/ui';
import ReportTool from '@/components/ReportTool';

export const metadata = {
  title: 'Body report',
  description: 'Get your smart scale weight report in FitVolt Gym format.',
  robots: { index: false, follow: false },
};

export default function BodyReport() {
  return (
    <>
      <PageHero title="Your body report" crumb="Body report" sub="Upload your smart scale report and download it in FitVolt Gym format. It is converted on your own phone or computer and is never uploaded or saved." />
      <section className="sec light">
        <div className="wrap"><ReportTool /></div>
      </section>
    </>
  );
}
