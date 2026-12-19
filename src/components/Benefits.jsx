import Icon from './Icon';
import { benefits } from '@/data/content';

// Big benefit tiles: what every FitVolt member gets.
export default function Benefits({ title = 'Every membership includes', sub = 'Whichever plan you choose, you get all of this.' }) {
  return (
    <div className="benefits">
      <div className="benefits-head">
        <h3 className="display">{title}</h3>
        {sub && <p>{sub}</p>}
      </div>
      <ul className="benefit-grid">
        {benefits.map(b => (
          <li key={b.title}>
            <span className="b-ico"><Icon name={b.icon} size={28} /></span>
            <b>{b.title}</b>
            <span>{b.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
