import { CERTIFICATIONS } from '@/lib/constants';
import { Award } from 'lucide-react';

export function Certifications(){
  return <section className="band" id="certifications"><div className="frame">
    <p className="eyebrow">06 / Credentials</p><h2>Certifications</h2>
    <div className="credentials">{CERTIFICATIONS.map(c=><article key={c.title}>
      <Award/><h3>{c.title}</h3><p>{c.issuer}</p><small>{c.duration}</small>
    </article>)}</div>
  </div></section>;
}
