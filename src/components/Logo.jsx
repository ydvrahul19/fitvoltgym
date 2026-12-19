import { site } from '@/config/site';

// FitVolt badge logo (public/images/logo-*.webp). Replace those files to change it.
export function LogoMark({ size = 48, priority = false }) {
  return (
    <img src={size > 128 ? '/images/logo-512.webp' : size > 64 ? '/images/logo-256.webp' : '/images/logo-128.webp'}
      width={size} height={size} alt="" className="logo-mark" loading={priority ? 'eager' : 'lazy'} decoding="async" />
  );
}

export default function Logo({ onClick }) {
  const [first, ...rest] = site.name.split(' ');
  return (
    // Plain <a> (not Next's Link) on purpose: clicking the logo always loads the home page fresh, even when already on it.
    <a href="/" className="logo" onClick={onClick} aria-label={`${site.name} home`}>
      <LogoMark size={52} priority />
      <span className="logo-text"><b>{first}</b>{rest.length > 0 && <small>{rest.join(' ')} · Power &amp; Strength</small>}</span>
    </a>
  );
}
