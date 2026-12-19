import '@fontsource/anton/400.css';
import '@fontsource-variable/inter';
import './globals.css';
import { site } from '@/config/site';

const url = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

export const metadata = {
  metadataBase: new URL(url),
  title: { default: `${site.name} | Gym, Personal Training & Group Classes`, template: `%s | ${site.name}` },
  description: site.description,
  // Optional: Google Search Console HTML-tag verification (the DNS method needs nothing here)
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } } : {}),
  openGraph: { title: site.name, description: site.description, type: 'website', siteName: site.name },
};

export const viewport = { themeColor: '#0e0e10', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
