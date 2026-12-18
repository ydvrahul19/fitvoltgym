import Link from 'next/link';
import { site } from '@/config/site';

// FitVolt logo: hexagon + lightning bolt mark with the gym name. Swap in your own logo file any time.
export function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 2l16 9v18l-16 9-16-9V11z" fill="#ff3d2e" />
      <path d="M22.5 8L12 22.5h7l-2 9.5 11-15h-7.2z" fill="#0e0e10" />
    </svg>
  );
}

export default function Logo({ onClick }) {
  const [first, ...rest] = site.name.split(' ');
  return (
    <Link href="/" className="logo" onClick={onClick} aria-label={`${site.name} home`}>
      <LogoMark />
      <span className="logo-text"><b>{first}</b>{rest.length > 0 && <small>{rest.join(' ')}</small>}</span>
    </Link>
  );
}
