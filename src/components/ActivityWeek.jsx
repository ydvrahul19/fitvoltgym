'use client';
import { useEffect, useState } from 'react';
import Icon from './Icon';
import { days, ACTIVITY_DAYS, activities } from '@/data/content';
import { site, whatsappLink } from '@/config/site';
import { messages } from '@/config/messages';

// Week view: activities Mon–Sat; Sunday = open gym only (no activities).
export default function ActivityWeek() {
  const [today, setToday] = useState(-1);
  useEffect(() => setToday((new Date().getDay() + 6) % 7), []);
  return (
    <div className="aweek">
      <ol className="week">
        {days.map((d, i) => {
          const acts = ACTIVITY_DAYS.includes(i);
          return (
            <li key={d} className={`${acts ? 'open' : 'gymonly'} ${i === today ? 'today' : ''}`}>
              <b><span className="full">{d}</span><span className="short">{d.slice(0, 3)}</span></b>
              <span>{acts ? 'Activities' : 'Gym only'}</span>
              {i === today && <em>Today</em>}
            </li>
          );
        })}
      </ol>

      <div className="flex-note">
        <span className="flex-ico"><Icon name="clock" size={28} /></span>
        <div>
          <h3>No fixed timetable</h3>
          <p>Activities run <b>Monday to Saturday</b>. Timings aren’t fixed: sessions are arranged as members come in. Tell us when you’d like to come and a coach will plan your session. The gym is <b>open every day, 5 AM – 11 PM</b>; on Sunday it’s open gym only, with no activities.</p>
        </div>
        <a className="btn btn-wa" target="_blank" rel="noopener" href={whatsappLink(messages.planSession)}><Icon name="whatsapp" size={18} /> Plan my session</a>
      </div>

      <ul className="acts">
        {activities.map(a => (
          <li key={a.name}>
            <span className="svc-ico"><Icon name={a.icon} size={26} /></span>
            <h3>{a.name}</h3>
            <p>{a.text}</p>
            <span className="act-when"><Icon name="calendar" size={16} /> Mon – Sat · Flexible timing</span>
            <a className="btn btn-ghost btn-sm" target="_blank" rel="noopener"
              href={whatsappLink(messages.reserve(a.name))}>Reserve a slot</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
