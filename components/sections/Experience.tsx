'use client';
import { useState } from 'react';
import { TIMELINE_ENTRIES } from '@/lib/constants';

export function Experience(){
  const [year,setYear]=useState('All');
  return <section id="experience" className="band"><div className="frame">
    <p className="eyebrow">05 / Journey</p><h2>My timeline</h2>
    <div role="group" aria-label="Filter timeline by year" className="choices">
      {['All','2026','2025','2024'].map(y=><button key={y} aria-pressed={year===y} onClick={()=>setYear(y)}>{y}</button>)}
    </div>
    <ol className="journey" aria-live="polite">
      {TIMELINE_ENTRIES.filter(e=>year==='All'||e.year===year).map(e=><li key={e.title}>
        <span>{e.date}</span>
        <details><summary>{e.title.replaceAll('-',' ')}</summary>
          <p>{e.org} · {e.type}</p><p>{e.subtitle}</p><p>{e.description}</p>
        </details>
      </li>)}
    </ol>
  </div></section>;
}
