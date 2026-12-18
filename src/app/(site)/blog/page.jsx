import Link from 'next/link';
import { PageHero, PostCard, CtaBand } from '@/components/ui';
import { safeListPosts } from '@/lib/db';
import { readMinutes } from '@/lib/sanitize';
import { site } from '@/config/site';

export const metadata = { title: 'Blog', description: `Training, nutrition and fitness tips from the coaches at ${site.name}.` };
export const dynamic = 'force-dynamic';

export default async function Blog({ searchParams }) {
  const { cat = 'All' } = await searchParams;
  const { posts, error } = await safeListPosts();
  const cats = ['All', ...new Set(posts.map(p => p.category))];
  const list = cat === 'All' ? posts : posts.filter(p => p.category === cat);
  return (
    <>
      <PageHero title="Blog" sub="Training tips, nutrition advice and gym news from our coaches." />
      <section className="sec light">
        <div className="wrap">
          {error && <p className="notice">{error}</p>}
          {cats.length > 2 && (
            <div className="chips">
              {cats.map(c => <Link key={c} className={`chip ${c === cat ? 'on' : ''}`} href={c === 'All' ? '/blog' : `/blog?cat=${encodeURIComponent(c)}`}>{c}</Link>)}
            </div>
          )}
          {list.length ? (
            <div className="posts">{list.map(p => <PostCard key={p.id} post={p} minutes={readMinutes(p.content)} />)}</div>
          ) : !error && <p className="notice">No articles yet. Check back soon.</p>}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
