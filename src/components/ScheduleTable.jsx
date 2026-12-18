'use client';
import { useState } from 'react';
import { days, schedule } from '@/data/content';
import { whatsappLink, site } from '@/config/site';

const toMin = t => { const [hm, ap] = t.split(' '); let [h, m] = hm.split(':').map(Number); if (ap === 'PM' && h !== 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return h * 60 + m; };

export default function ScheduleTable() {
  const [day, setDay] = useState(() => (new Date().getDay() + 6) % 7);
  const rows = schedule.filter(r => r[3].includes(day)).sort((a, b) => toMin(a[0]) - toMin(b[0]));
  return (
    <div className="sched">
      <div className="sched-days" role="tablist" aria-label="Day">
        {days.map((d, i) => (
          <button key={d} role="tab" aria-selected={i === day} onClick={() => setDay(i)}>
            <span className="full">{d}</span><span className="short">{d.slice(0, 3)}</span>
          </button>
        ))}
      </div>
      <ul className="sched-list">
        {rows.length ? rows.map(([time, name, coach]) => (
          <li key={time + name}>
            <span className="sched-time">{time}</span>
            <span className="sched-name">{name}<small>with {coach}</small></span>
            <a className="btn btn-ghost btn-sm" target="_blank" rel="noopener"
              href={whatsappLink(`Hi ${site.name}! I'd like to join ${name} on ${days[day]} at ${time}.`)}>Reserve</a>
          </li>
        )) : <li className="sched-empty">No classes scheduled. Open gym hours apply.</li>}
      </ul>
    </div>
  );
}
