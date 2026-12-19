import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="nf">
      <div className="wrap">
        <p className="display">404</p>
        <h1 style={{ marginTop: 0 }}>This page skipped leg day.</h1>
        <p className="lead" style={{ marginInline: 'auto' }}>The page you’re looking for doesn’t exist or has moved.</p>
        <div className="row-btns" style={{ justifyContent: 'center', marginTop: 24 }}>
          <Link className="btn btn-red btn-lg" href="/">Back to home</Link>
          <Link className="btn btn-ghost btn-lg" href="/free-trial">Book a free trial</Link>
        </div>
      </div>
    </section>
  );
}
