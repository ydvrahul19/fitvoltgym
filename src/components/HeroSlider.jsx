'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { banners } from '@/data/banners';
import { site, whatsappLink, trialMessage } from '@/config/site';
import { messages } from '@/config/messages';

const DELAY = 5500; // ms each slide stays on screen
const n = banners.length;

// Full-width banner that auto-scrolls through the photos, with arrows, dots and swipe.
export default function HeroSlider() {
  const [pos, setPos] = useState(0);          // 0..n (n = clone of the first slide, for a seamless loop)
  const [anim, setAnim] = useState(true);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [hidden, setHidden] = useState(false);
  const drag = useRef(null);
  const track = useRef(null);
  const active = pos % n;

  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(m.matches); on();
    m.addEventListener('change', on);
    const vis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', vis);
    return () => { m.removeEventListener('change', on); document.removeEventListener('visibilitychange', vis); };
  }, []);

  const go = useCallback(i => { setAnim(true); setPos(i); }, []);
  const next = useCallback(() => setPos(p => { setAnim(true); return p >= n ? 1 : p + 1; }), []);
  const prev = useCallback(() => {
    if (pos === 0) { setAnim(false); setPos(n); requestAnimationFrame(() => requestAnimationFrame(() => { setAnim(true); setPos(n - 1); })); }
    else go(pos - 1);
  }, [pos, go]);

  // autoplay
  useEffect(() => {
    if (paused || hidden || reduced) return;
    const t = setTimeout(next, DELAY);
    return () => clearTimeout(t);
  }, [pos, paused, hidden, reduced, next]);

  // after sliding onto the cloned first slide, jump back to the real first slide without animation
  const onEnd = () => { if (pos === n) { setAnim(false); setPos(0); } };

  const down = e => { drag.current = { x: e.clientX, y: e.clientY, dx: 0 }; };
  const move = e => {
    if (!drag.current) return;
    drag.current.dx = e.clientX - drag.current.x;
    if (Math.abs(drag.current.dx) > 8 && track.current) track.current.style.translate = `${drag.current.dx}px 0`;
  };
  const up = () => {
    const d = drag.current; drag.current = null;
    if (track.current) track.current.style.translate = '';
    if (!d) return;
    if (d.dx < -50) next(); else if (d.dx > 50) prev();
  };

  const slides = [...banners, banners[0]];
  return (
    <section className="slider" aria-roledescription="carousel" aria-label={`${site.name} highlights`}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onKeyDown={e => { if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); }}>
      <div className="slider-view" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => drag.current && up()}>
        <div ref={track} className="slider-track" onTransitionEnd={onEnd}
          style={{ transform: `translateX(-${pos * 100}%)`, transition: anim ? undefined : 'none' }}>
          {slides.map((b, i) => {
            const isClone = i === n;
            const on = i === pos;
            const msg = messages[b.cta.message] || trialMessage;
            return (
              <div key={i} className={`slide ${on ? 'on' : ''}`} role="group" aria-roledescription="slide"
                aria-label={`${(i % n) + 1} of ${n}`} aria-hidden={!on || isClone ? true : undefined} inert={!on || isClone ? true : undefined}>
                <img className="slide-img" src={b.src} srcSet={b.srcSet} sizes="100vw" alt={b.alt}
                  loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : undefined} draggable={false} />
                <div className="slide-shade" />
                <div className="wrap slide-copy">
                  <p className="kicker">{b.kicker}</p>
                  {i === 0 ? <h1 className="display">{b.lines[0]}<br /><span className="red">{b.lines[1]}</span></h1>
                    : <h2 className="display">{b.lines[0]}<br /><span className="red">{b.lines[1]}</span></h2>}
                  <p className="lead">{b.text}</p>
                  <div className="row-btns">
                    <a className="btn btn-red btn-lg" href={whatsappLink(msg)} target="_blank" rel="noopener"><Icon name="whatsapp" size={22} /> {b.cta.label}</a>
                    <Link className="btn btn-ghost btn-lg" href={b.link.href}>{b.link.label} <Icon name="arrow" size={20} /></Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="wrap slider-ui">
        <div className="slider-dots" role="tablist" aria-label="Choose slide">
          {banners.map((b, i) => (
            <button key={i} role="tab" aria-selected={i === active} aria-label={`Slide ${i + 1}: ${b.kicker}`} onClick={() => go(i)}>
              <span style={i === active && !paused && !reduced ? { animationDuration: `${DELAY}ms` } : undefined} className={i === active ? (paused || reduced ? 'full' : 'run') : ''} key={i === active ? pos : 'x'} />
            </button>
          ))}
        </div>
        <div className="slider-arrows">
          <button onClick={prev} aria-label="Previous slide"><Icon name="arrow" size={22} className="flip" /></button>
          <span className="slider-count">{String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
          <button onClick={next} aria-label="Next slide"><Icon name="arrow" size={22} /></button>
        </div>
      </div>
    </section>
  );
}
