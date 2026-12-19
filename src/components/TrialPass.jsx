import Link from 'next/link';
import Icon from './Icon';
import { LogoMark } from './Logo';
import { site, whatsappLink, trialMessage } from '@/config/site';

// "Ticket" style free-trial pass used on the home page and other pages.
export default function TrialPass({ compact = false }) {
  return (
    <div className={`pass ${compact ? 'compact' : ''}`}>
      <div className="pass-main">
        <LogoMark size={compact ? 72 : 110} />
        <div>
          <p className="pass-label"><Icon name="ticket" size={18} /> Free trial pass · Admit one</p>
          <h3 className="display">Your first workout is on us</h3>
          <ul className="pass-list">
            <li><Icon name="check" size={16} /> Coached workout at your level</li>
            <li><Icon name="check" size={16} /> Full tour: Viva equipment, steam &amp; ice bath</li>
            <li><Icon name="check" size={16} /> Goal chat + plan suggestion with a coach</li>
          </ul>
        </div>
      </div>
      <div className="pass-stub">
        <span className="pass-price">100% FREE</span>
        <a className="btn btn-red btn-lg btn-block" href={whatsappLink(trialMessage)} target="_blank" rel="noopener"><Icon name="whatsapp" size={20} /> Claim my pass</a>
        <Link className="pass-more" href="/free-trial">How the trial works →</Link>
        <small>New visitors · Open every day, {site.hours[0].time}</small>
      </div>
    </div>
  );
}
