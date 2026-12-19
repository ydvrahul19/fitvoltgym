import Icon from './Icon';
import Benefits from './Benefits';
import { plans } from '@/data/content';
import { site, whatsappLink, launchOffer } from '@/config/site';

export default function Plans({ showIncluded = true }) {
  return (
    <>
      {launchOffer.active && (
        <div className="offer-hero">
          <div className="offer-bolt" aria-hidden="true"><Icon name="bolt" size={44} stroke={2.4} /></div>
          <div className="offer-copy">
            <span className="offer-tag"><Icon name="bolt" size={16} /> {launchOffer.title}</span>
            <h3 className="display">First 50 members only</h3>
            <p>Join now and lock in the launch price. <b>Once 50 members have joined, regular prices apply.</b></p>
          </div>
          <div className="offer-max"><small>Save up to</small><b>{launchOffer.maxSave}</b></div>
        </div>
      )}
      <div className="plans4">
        {plans.map(p => (
          <div key={p.name} className={`plan ${p.best ? 'hot' : ''}`}>
            <div className="plan-top">
              {launchOffer.active && <span className="chip50"><Icon name="bolt" size={14} /> First 50 members</span>}
              {p.best && <span className="badge">Best value</span>}
            </div>
            <h3>{p.name}</h3>
            <p className="lp-label">{launchOffer.active ? 'Launch price' : 'Price'}</p>
            <div className="price"><b>{launchOffer.active ? p.price : p.regular}</b></div>
            {p.perMonth && launchOffer.active && <p className="per">{p.perMonth}</p>}
            {launchOffer.active && (
              <>
                <span className="save-pill">You save {p.save}</span>
                <p className="reg">Regular price <small>(after first 50 members)</small> <s>{p.regular}</s></p>
              </>
            )}
            <a className={`btn ${p.best ? 'btn-red' : 'btn-outline-ink'} btn-block`} target="_blank" rel="noopener"
              href={whatsappLink(launchOffer.active
                ? `Hi ${site.name}! I'd like the ${p.name} launch offer (${p.price} instead of ${p.regular}). Is a spot still available in the first 50?`
                : `Hi ${site.name}! I'd like to join the ${p.name} membership (${p.regular}).`)}>
              <Icon name="whatsapp" size={18} /> {launchOffer.active ? 'Claim launch price' : 'Join now'}
            </a>
          </div>
        ))}
      </div>
      {launchOffer.active && <p className="offer-foot"><Icon name="clock" size={16} /> Launch prices end when the first 50 spots are filled. Message us to check how many are left.</p>}
      {showIncluded && <Benefits />}
    </>
  );
}
