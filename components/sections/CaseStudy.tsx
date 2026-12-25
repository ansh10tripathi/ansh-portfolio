'use client';

import { useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import Image from 'next/image';

const studies: Record<string, {
  challenge: string;
  outcome: string;
  image?: [string, string];
}> = {
  smartspend: {
    challenge: 'How can someone record a purchase without a connection and still see its effect on their budget?',
    outcome: 'The transaction stays on the device. Users can review a rolling year of spending and take their records with them as a CSV.',
  },
  researchmate: {
    challenge: 'When two papers reach different conclusions, readers need to check the evidence behind each claim.',
    outcome: 'Readers can compare methods, datasets and findings, then trace an answer to the specific passages used to generate it.',
  },
  smartgrid: {
    challenge: 'Static round-robin allocation can leave some nodes overloaded while others have capacity to spare.',
    outcome: 'In a 10-node simulation with 20 agents and 50 iterations, imbalance fell 35% and energy utilization improved 28% versus static round-robin. The chart shows a separate view of load over time.',
    image: ['grid-results.png', 'SmartGrid output showing load before and after optimization over time'],
  },
  'priority-inversion': {
    challenge: 'A high-priority task needs a lock held by a lower-priority task. Other work can delay the lock holder and keep the urgent task waiting.',
    outcome: 'In one eight-unit simulation, priority inheritance cut inversion time from five units to one. Total runtime stayed at eight units across all three configurations.',
    image: ['scheduler.png', 'Priority Inversion Simulator dashboard before a run'],
  },
  solubility: {
    challenge: 'Does a more complex model improve solubility predictions over a linear baseline?',
    outcome: 'The comparison uses MAE for typical absolute error and RMSE to give more weight to large misses. R² shows how much variation each model explains.',
  },
  bidwise: {
    challenge: 'A bidder must choose how much to spend on each impression without exhausting the campaign budget too early.',
    outcome: 'Across 1,000 simulated bid requests and 500 auction rounds, ROI reached 1.32× versus 1.0× for fixed bids, a 32% improvement in simulation.',
  },
  'productivity-hub': {
    challenge: 'A long task list makes it hard to find unfinished work and decide what to do next.',
    outcome: 'Users can filter by completion, search for a task and reorder priorities. The hosted app opens as TaskFlow Pro and requires sign-in.',
    image: ['taskflow.png', 'TaskFlow Pro sign-in screen'],
  },
};

function Example({ id }: { id: string }) {
  const [amount, setAmount] = useState(350);
  const [protocol, setProtocol] = useState(0);
  if (id === 'priority-inversion') return <div className="study-example">
    <label>Compare a recorded run
      <select className="form-input" value={protocol} onChange={e=>setProtocol(Number(e.target.value))}>
        <option value="0">No protocol</option><option value="1">Priority inheritance</option><option value="2">Priority ceiling</option>
      </select>
    </label>
    <progress max={8} value={protocol === 1 ? 1 : 5}/>
    <output>Inversion lasted {protocol === 1 ? '1 unit' : '5 units'} out of 8 · Average wait {protocol === 1 ? '1.67' : '2.67'} units</output>
  </div>;
  if (id !== 'smartspend' && id !== 'bidwise') return null;
  const budget = id === 'smartspend';
  const remaining = 5000 - 4500 - amount;
  return <div className="study-example">
    <label>{budget ? 'Sample budget · ₹4,500 spent of ₹5,000' : 'Sample second-price auction · Highest competing bid ₹500'}
      <input type="range" min="0" max="1000" step="25" value={amount} aria-label={budget?'Purchase in rupees':'Bid in rupees'} onChange={e=>setAmount(Number(e.target.value))}/>
    </label>
    <output>{budget
      ? `₹${amount} purchase · ₹${Math.abs(remaining)} ${remaining < 0 ? 'over budget' : 'left'}`
      : `₹${amount} bid · ${amount > 500 ? 'You win and pay ₹500' : amount === 500 ? 'Tie at ₹500' : 'You lose and pay nothing'}`}</output>
  </div>;
}

export function CaseStudy({id,title,approach}:{id:string;title:string;approach:string}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open,setOpen] = useState(false);
  const study = studies[id];
  return <>
    <button className="study-trigger" aria-haspopup="dialog" aria-label={`Read case study for ${title}`}
      onClick={()=>{setOpen(true);ref.current?.showModal()}}>Case study <ArrowUpRight size={15}/></button>
    <dialog ref={ref} className="study" aria-labelledby={`study-${id}`} onClose={()=>setOpen(false)}
      onClick={e=>{if(e.target===ref.current) ref.current.close()}}>
      <div>
        <header><span className="eyebrow">Case study</span><button aria-label="Close case study" onClick={()=>ref.current?.close()}><X size={20}/></button></header>
        <h3 id={`study-${id}`}>{title}</h3>
        <h4>Challenge</h4><p>{study.challenge}</p>
        <h4>Approach</h4><p>{approach}</p>
        <h4>Outcome</h4><p>{study.outcome}</p>
        {open && <Example id={id}/>}
        {open && study.image && <a className="study-image" href={'/images/'+study.image[0]} target="_blank" rel="noopener noreferrer">
          <Image unoptimized width={1200} height={750} src={'/images/'+study.image[0]} alt={study.image[1]}/>
          Open full image ↗
        </a>}
        {id==='productivity-hub' && <a className="action primary mt-4" href="https://productivity-hub-blue.vercel.app/" target="_blank" rel="noopener noreferrer">Open TaskFlow Pro <ArrowUpRight size={16}/></a>}
      </div>
    </dialog>
  </>;
}
