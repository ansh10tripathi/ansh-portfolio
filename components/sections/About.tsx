import { ACTIVITIES, PERSONAL } from '@/lib/constants';

import Image from 'next/image';
import { Terminal } from './Terminal';

export function About(){
  return <section id="about" className="band"><div className="frame bio">
    <div>
      <div className="about-heading">
        <span className="about-portrait"><Image src="/images/og-image.jpg" alt="Ansh Tripathi" width={1200} height={630} sizes="320px"/></span>
        <div><p className="eyebrow">02 / About me</p>
        <h2>Beyond the code</h2></div>
      </div>
      <p>I’m Ansh, a computer science student specializing in AI and machine learning at Lovely Professional University in Punjab.</p>
      <p>I like problems where timing matters. What happens when a low-priority thread holds a lock? How much should a bidder spend in a split-second auction? I build simulations to explore those questions.</p>
      <p>Outside engineering, I’ve competed at district level in shot put, javelin, volleyball and football.</p>
    </div>
    <div className="profile-tools">
      <Terminal/>
      <div className="numbers"><div><strong>7</strong>Projects showcased</div><div><strong>4</strong>Hackathons</div><div><strong>30%</strong>Tuition waiver</div></div>
    </div>
    <div className="record">
      <h3>Education &amp; activities</h3>
      <div><strong>B.Tech in Computer Science · AI/ML</strong><p>Lovely Professional University · 2024–present</p><p>CGPA {PERSONAL.cgpa} · LPUNEST Category 1 scholarship (30%)</p></div>
      {ACTIVITIES.map(a=><div key={a.role}><strong>{a.role}</strong><p>{a.year} · {a.description}</p></div>)}

    </div>
  </div></section>;
}
