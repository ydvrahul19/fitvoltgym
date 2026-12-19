import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import { CtaBand, PostCard, formatDate } from '@/components/ui';
import TrialPass from '@/components/TrialPass';
import { getPost, safeListPosts } from '@/lib/db';
import { cleanHtml, readMinutes } from '@/lib/sanitize';
import { site, whatsappLink } from '@/config/site';

export const dynamic = 'force-dynamic';

async function load(params) {
  const { id } = await params;
  if (!/^[\w-]{1,64}$/.test(id)) return null;
  try {
    const p = await getPost(id);
    return p && p.status === 'published' ? p : null;
  } catch { return null; }
}

export async function generateMetadata({ params }) {
  const p = await load(params);
  if (!p) return { title: 'Article not found' };
  return { title: p.title, description: p.excerpt, openGraph: { title: p.title, description: p.excerpt, type: 'article', images: p.cover?.startsWith('https') ? [p.cover] : undefined } };
}

export default async function Article({ params }) {
  const p = await load(params);
  if (!p) notFound();
  const { posts } = await safeListPosts({ limit: 4 });
  const more = posts.filter(x => x.id !== p.id).slice(0, 3);
  return (
    <>
      <section className="art-hero">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/blog">Blog</Link></nav>
          <span className="tag">{p.category}</span>
          <h1 className="display">{p.title}</h1>
          {p.excerpt && <p className="lead">{p.excerpt}</p>}
          <p className="meta" style={{ marginBottom: 32 }}>By {p.author} · {formatDate(p.date)} · {readMinutes(p.content)} min read</p>
        </div>
        {p.cover && <div className="art-cover"><img src={p.cover} alt="" /></div>}
      </section>
      <section className="art-body" style={p.cover ? undefined : { marginTop: 0, paddingTop: 60 }}>
        <div className="wrap">
          <div className="prose" dangerouslySetInnerHTML={{ __html: cleanHtml(p.content) }} />
          <div className="art-share">
            <Link href="/blog" className="btn btn-outline-ink">← All articles</Link>
            <a className="btn btn-wa" target="_blank" rel="noopener" href={whatsappLink(`Hi ${site.name}! I read "${p.title}" on your website and have a question.`)}>
              <Icon name="whatsapp" size={20} /> Ask a coach
            </a>
          </div>
        </div>
      </section>
      <section className="sec trial-sec" style={{ paddingTop: 48, paddingBottom: 48 }}><div className="wrap"><TrialPass compact /></div></section>
      {more.length > 0 && (
        <section className="sec light" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <h2 className="sd-h">Keep reading</h2>
            <div className="posts">{more.map(x => <PostCard key={x.id} post={x} minutes={readMinutes(x.content)} />)}</div>
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}
