'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { LogoMark } from '../Logo';
import Editor from './Editor';
import { api } from './api';
import { site } from '@/config/site';

const fmt = d => { const [y, m, day] = d.split('-').map(Number); return new Date(y, m - 1, day).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };

export default function AdminApp() {
  const [me, setMe] = useState(undefined);  // undefined = checking
  const [posts, setPosts] = useState([]);
  const [view, setView] = useState('list');  // list | edit
  const [current, setCurrent] = useState(null);
  const [tab, setTab] = useState('all');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const t = useRef();

  const toast = m => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(''), 2800); };
  const load = async () => { try { setPosts((await api('/api/posts')).posts || []); } catch (e) { toast(e.message); } };

  useEffect(() => { api('/api/me').then(d => setMe(d.user || null)).catch(() => setMe(null)); }, []);
  useEffect(() => { if (me) load(); }, [me]);

  const handleAuth = e => { if (e.status === 401) { setMe(null); toast('Your session expired. Please sign in again.'); return true; } return false; };

  async function save(data) {
    setSaving(data.status);
    try {
      const exists = !!current.id;
      const { post } = await api(exists ? `/api/posts/${encodeURIComponent(current.id)}` : '/api/posts', { method: exists ? 'PUT' : 'POST', body: data });
      setCurrent(post);
      await load();
      toast(data.status === 'published' ? (exists ? 'Post updated and live' : 'Post published') : 'Draft saved');
      if (data.status === 'published') setView('list');
      return true;
    } catch (e) { if (!handleAuth(e)) toast(e.message); return false; }
    finally { setSaving(false); }
  }

  async function remove(p) {
    if (!window.confirm(`Delete “${p.title}” permanently?`)) return;
    try { await api(`/api/posts/${encodeURIComponent(p.id)}`, { method: 'DELETE' }); toast('Post deleted'); load(); }
    catch (e) { if (!handleAuth(e)) toast(e.message); }
  }

  async function logout() {
    setMsg('Signing out…');
    try { await fetch('/api/logout', { method: 'POST', credentials: 'same-origin', cache: 'no-store' }); } catch {}
    window.location.replace('/admin');  // full reload so nothing from the old session stays on screen
  }

  if (me === undefined) return <div className="adm-load">Loading…</div>;
  if (!me) return <Login onIn={u => setMe(u)} msg={msg} />;

  const list = posts.filter(p => tab === 'all' || p.status === tab);
  const cats = [...new Set(posts.map(p => p.category))];

  return (
    <div className="adm">
      <header className="adm-top">
        <div className="adm-wrap">
          <Link href="/" className="adm-brand"><LogoMark size={30} /><span>{site.shortName} <small>Blog admin</small></span></Link>
          <nav>
            {view === 'edit' && <button className="abtn ghost" onClick={() => setView('list')}>← All posts</button>}
            <Link className="abtn ghost" href="/blog" target="_blank">View blog ↗</Link>
            <button className="abtn ghost" onClick={logout}>Log out</button>
          </nav>
        </div>
      </header>
      <main className="adm-wrap adm-main">
        {view === 'list' ? (
          <>
            <div className="adm-head">
              <div><h1>Blog posts</h1><p className="adm-mut">Signed in as {me}. Published posts appear on the website immediately.</p></div>
              <button className="abtn pri" onClick={() => { setCurrent({ author: site.name + ' Coaches' }); setView('edit'); }}>+ New post</button>
            </div>
            <div className="adm-tabs" role="tablist">
              {[['all', 'All'], ['published', 'Published'], ['draft', 'Drafts']].map(([k, l]) => (
                <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l} <span>{k === 'all' ? posts.length : posts.filter(p => p.status === k).length}</span></button>
              ))}
            </div>
            {list.length ? (
              <ul className="adm-list">
                {list.map(p => (
                  <li key={p.id}>
                    <div className="adm-thumb">{p.cover ? <img src={p.cover} alt="" /> : null}</div>
                    <div className="adm-info">
                      <b>{p.title}</b>
                      <span className="adm-mut">{p.category} · {fmt(p.date)} · <em className={p.status}>{p.status === 'published' ? 'Published' : 'Draft'}</em></span>
                    </div>
                    <div className="adm-acts">
                      {p.status === 'published' && <Link className="abtn ghost sm" href={`/blog/${p.id}`} target="_blank">View</Link>}
                      <button className="abtn sm" onClick={() => { setCurrent(p); setView('edit'); }}>Edit</button>
                      <button className="abtn sm danger" onClick={() => remove(p)}>Delete</button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="adm-empty">No posts here yet. Click “New post” to write one.</p>}
          </>
        ) : (
          <Editor key={current?.id || 'new'} post={current} categories={cats} onSave={save} onCancel={() => setView('list')} toast={toast} saving={saving} />
        )}
      </main>
      <div className={`adm-toast ${msg ? 'on' : ''}`} role="status">{msg}</div>
    </div>
  );
}

function Login({ onIn, msg }) {
  const [u, setU] = useState(''), [p, setP] = useState(''), [show, setShow] = useState(false);
  const [err, setErr] = useState(msg || ''), [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (!u.trim() || !p) { setErr('Please enter your login ID and password.'); return; }
    setBusy(true); setErr('');
    try { const d = await api('/api/login', { method: 'POST', body: { username: u.trim(), password: p } }); onIn(d.user); }
    catch (e2) { setErr(e2.message); }
    finally { setBusy(false); }
  }
  return (
    <div className="adm-login">
      <form onSubmit={submit} noValidate>
        <LogoMark size={44} />
        <h1>Blog admin</h1>
        <p className="adm-mut">Sign in to write and manage blog posts for {site.name}.</p>
        <label>Login ID<input id="adm-user" autoComplete="username" value={u} onChange={e => setU(e.target.value)} /></label>
        <label>Password
          <span className="adm-pw"><input type={show ? 'text' : 'password'} autoComplete="current-password" value={p} onChange={e => setP(e.target.value)} />
            <button type="button" onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'}</button></span>
        </label>
        <p className="adm-err" role="alert">{err}</p>
        <button className="abtn pri" style={{ width: '100%' }} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link href="/" className="adm-back">← Back to website</Link>
      </form>
    </div>
  );
}
