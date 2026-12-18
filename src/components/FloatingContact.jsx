import Icon from './Icon';
import { whatsappLink, callLink, site } from '@/config/site';

// Always-visible WhatsApp + Call buttons (bottom right).
export default function FloatingContact() {
  return (
    <div className="fab">
      <a className="fab-call" href={callLink()} aria-label={`Call ${site.name}`} title={`Call ${site.phone}`}>
        <Icon name="phone" size={22} />
      </a>
      <a className="fab-wa" href={whatsappLink()} target="_blank" rel="noopener" aria-label="Chat on WhatsApp" title="Chat on WhatsApp">
        <Icon name="whatsapp" size={30} />
        <span>Chat with us</span>
      </a>
    </div>
  );
}
