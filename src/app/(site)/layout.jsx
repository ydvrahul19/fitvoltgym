import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingContact from '@/components/FloatingContact';
import TrialPopup from '@/components/TrialPopup';
import Analytics from '@/components/Analytics';
import { site } from '@/config/site';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ExerciseGym',
  name: site.name,
  description: site.description,
  telephone: site.phone,
  ...(site.email ? { email: site.email } : {}),
  openingHours: 'Mo-Sa 05:00-23:00',
  image: '/images/logo.png',
  hasMap: site.address.mapLink,
  address: { '@type': 'PostalAddress', streetAddress: site.address.line1, addressLocality: site.address.city, addressRegion: site.address.region, postalCode: site.address.pin, addressCountry: 'IN' },
};

export default function SiteLayout({ children }) {
  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <FloatingContact />
      <TrialPopup />
      <Analytics />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </>
  );
}
