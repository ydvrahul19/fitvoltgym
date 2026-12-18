import Icon from '@/components/Icon';
import ContactForm from '@/components/ContactForm';
import { PageHero, SectionHead } from '@/components/ui';
import { site, whatsappLink, callLink } from '@/config/site';

export const metadata = { title: 'Contact us', description: `Send an enquiry, call or WhatsApp ${site.name}.` };

export default function Contact() {
  const map = `https://www.google.com/maps?q=${encodeURIComponent(site.address.mapQuery)}&output=embed`;
  return (
    <>
      <PageHero title="Contact us" crumb="Contact" sub="Fill in the form and it goes straight to our WhatsApp. Or just call. We usually reply within minutes during opening hours." />
      <section className="sec light">
        <div className="wrap contact-grid">
          <div>
            <SectionHead kicker="Enquiry" title="Send us a message" light />
            <ContactForm />
          </div>
          <div className="cinfo">
            <a className="cinfo-card" href={whatsappLink()} target="_blank" rel="noopener">
              <span className="ic wa"><Icon name="whatsapp" size={26} /></span>
              <div><b>WhatsApp</b><span>{site.phone} · Tap to chat</span></div>
            </a>
            <a className="cinfo-card" href={callLink()}>
              <span className="ic red"><Icon name="phone" size={22} /></span>
              <div><b>Call us</b><span>{site.phone}</span></div>
            </a>
            {site.email && (
              <a className="cinfo-card" href={`mailto:${site.email}`}>
                <span className="ic"><Icon name="mail" size={22} /></span>
                <div><b>Email</b><span>{site.email}</span></div>
              </a>
            )}
            <div className="cinfo-card">
              <span className="ic"><Icon name="pin" size={22} /></span>
              <div><b>Address</b><span>{site.address.line1}<br />{site.address.line2}</span>
                <a className="dir-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address.mapQuery)}`} target="_blank" rel="noopener">Get directions →</a></div>
            </div>
            <div className="cinfo-card">
              <span className="ic"><Icon name="clock" size={22} /></span>
              <div><b>Opening hours</b>{site.hours.map(h => <span key={h.days} style={{ display: 'block' }}>{h.days}: {h.time}</span>)}</div>
            </div>
          </div>
        </div>
      </section>
      <section style={{ background: 'var(--bone)', paddingBottom: 'clamp(48px,7vw,96px)' }}>
        <div className="wrap">
          <iframe className="map" src={map} title={`Map to ${site.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </section>
    </>
  );
}
