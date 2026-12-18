'use client';
import { useState } from 'react';
import Icon from './Icon';
import { whatsappLink, site } from '@/config/site';

const BANDS = [
  { max: 18.5, label: 'Underweight', tip: 'Focus on strength training and eating enough to build healthy weight.' },
  { max: 25, label: 'Healthy range', tip: 'Great base. Strength and conditioning will help you get fitter and stronger.' },
  { max: 30, label: 'Overweight', tip: 'Our Weight Loss Program combines training and simple habits for steady results.' },
  { max: Infinity, label: 'Obese range', tip: 'Start gently with coached sessions. Please check with your doctor before intense exercise.' },
];

export default function BmiCalculator() {
  const [h, setH] = useState('170');
  const [w, setW] = useState('70');
  const hm = Number(h) / 100, kg = Number(w);
  const valid = hm > 0.9 && hm < 2.5 && kg > 20 && kg < 300;
  const bmi = valid ? kg / (hm * hm) : null;
  const band = bmi ? BANDS.find(b => bmi < b.max) : null;
  const pos = bmi ? Math.min(100, Math.max(0, ((bmi - 14) / (40 - 14)) * 100)) : 0;
  const msg = bmi ? `Hi ${site.name}! My BMI is ${bmi.toFixed(1)} (${band.label}). I'd like help with a training plan.` : undefined;

  return (
    <div className="bmi">
      <div className="bmi-in">
        <label>Height (cm)
          <input id="bmi-h" inputMode="decimal" type="number" min="90" max="250" value={h} onChange={e => setH(e.target.value)} />
        </label>
        <label>Weight (kg)
          <input id="bmi-w" inputMode="decimal" type="number" min="20" max="300" value={w} onChange={e => setW(e.target.value)} />
        </label>
      </div>
      <div className="bmi-out" aria-live="polite">
        {bmi ? (
          <>
            <div className="bmi-num"><b>{bmi.toFixed(1)}</b><span>{band.label}</span></div>
            <div className="bmi-scale"><i style={{ left: `${pos}%` }} /></div>
            <div className="bmi-legend"><span>18.5</span><span>25</span><span>30</span></div>
            <p>{band.tip}</p>
            <a className="btn btn-red" href={whatsappLink(msg)} target="_blank" rel="noopener"><Icon name="whatsapp" size={20} /> Get a plan for my goal</a>
          </>
        ) : <p>Enter a height between 90–250 cm and weight between 20–300 kg.</p>}
        <small>BMI is a rough guide only and doesn’t account for muscle mass.</small>
      </div>
    </div>
  );
}
