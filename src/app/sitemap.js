import { services } from '@/data/services';
import { safeListPosts } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
  const { posts } = await safeListPosts();
  return [
    ...['', '/about', '/services', '/pricing', '/trainers', '/schedule', '/blog', '/contact', '/free-trial'].map(p => ({ url: base + p })),
    ...services.map(s => ({ url: `${base}/services/${s.slug}` })),
    ...posts.map(p => ({ url: `${base}/blog/${p.id}`, lastModified: new Date(p.date + 'T12:00:00+05:30') })),
  ];
}
