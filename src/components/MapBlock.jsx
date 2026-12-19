import Icon from './Icon';
import { site, callLink, whatsappLink } from '@/config/site';

export default function MapBlock() {
  const a = site.address;
  return (
    <div className="mapblock">
      <iframe className="map" src={a.mapEmbed} title={`Map to ${site.name}`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
      <div className="mapcard">
        <h3>{site.name}</h3>
        <p><Icon name="pin" size={18} /> <span>{a.line1}<br />{a.line2}</span></p>
        {site.hours.map(h => <p key={h.days}><Icon name="clock" size={18} /> <span>{h.days}: <b>{h.time}</b></span></p>)}
        <p><Icon name="phone" size={18} /> <a href={callLink()}>{site.phone}</a></p>
        <div className="row-btns">
          <a className="btn btn-red" href={a.mapLink} target="_blank" rel="noopener"><Icon name="pin" size={18} /> Get directions</a>
          <a className="btn btn-ghost" href={whatsappLink(`Hi ${site.name}! I'm planning to visit. What's a good time to come?`)} target="_blank" rel="noopener"><Icon name="whatsapp" size={18} /> Ask before visiting</a>
        </div>
      </div>
    </div>
  );
}
