/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ['@react-pdf/renderer', 'exceljs'],
  // Fonts and logo used inside the bill PDFs
  outputFileTracingIncludes: {
    '/api/bills/[id]/pdf': ['./src/fonts/**'],
    '/bill/[token]': ['./src/fonts/**'],
  },
  async redirects() {
    return [{ source: '/trainers', destination: '/', permanent: true }];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      { source: '/admin', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/billing', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/enquiries', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
};
export default nextConfig;
