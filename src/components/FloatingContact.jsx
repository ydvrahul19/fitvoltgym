'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Icon from './Icon';
import { whatsappLink, callLink, site } from '@/config/site';

// Always-visible WhatsApp + Call buttons (bottom right). They step aside while a form is on screen,
// so they never cover the form's own buttons on phones.
export default function FloatingContact() {
  const path = usePathname();
  const [hide, setHide] = useState(false);
  useEffect(() => {
    setHide(false);
    const forms = document.querySelectorAll('.cform');
    if (!forms.length || !('IntersectionObserver' in window)) return;
    const seen = new Set();
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setHide(seen.size > 0);
    }, { threshold: 0.15 });
    forms.forEach(f => io.observe(f));
    return () => io.disconnect();
  }, [path]);
  return (
    <div className={`fab ${hide ? 'fab-away' : ''}`}>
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
