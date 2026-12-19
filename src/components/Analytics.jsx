'use client';
import Script from 'next/script';
import { useEffect } from 'react';

// Google Analytics 4. Turned on by setting NEXT_PUBLIC_GA_ID (e.g. G-ABC123XYZ) in Vercel.
// Also records WhatsApp clicks, call clicks and directions clicks as events.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export function track(name, params = {}) {
  try { if (window.gtag) window.gtag('event', name, params); } catch {}
}

export default function Analytics() {
  useEffect(() => {
    if (!GA_ID) return;
    const onClick = e => {
      const a = e.target.closest?.('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      const label = ((a.textContent || '').trim() || a.getAttribute('aria-label') || '').slice(0, 60);
      const page = location.pathname;
      if (href.includes('wa.me/')) track('whatsapp_click', { button: label, page });
      else if (href.startsWith('tel:')) track('call_click', { button: label, page });
      else if (href.includes('maps.app.goo.gl') || href.includes('google.com/maps')) track('directions_click', { button: label, page });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  if (!GA_ID) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
    </>
  );
}
