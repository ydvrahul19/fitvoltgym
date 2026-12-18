import { trainers } from '@/data/content';

export default function Coaches() {
  return (
    <div className="coaches">
      {trainers.map(t => (
        <div className="coach" key={t.name}>
          <div className="coach-img">
            {t.photo ? <img src={t.photo} alt={t.name} /> : <><span className="blob" style={{ background: t.color }} /><span className="ini">{t.initials}</span></>}
          </div>
          <div className="coach-bd">
            <span className="role">{t.role}</span>
            <h3>{t.name}</h3>
            <p>{t.focus}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
