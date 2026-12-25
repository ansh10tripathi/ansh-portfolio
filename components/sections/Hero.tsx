import { ArrowDown, Github, Linkedin, Mail, MapPin } from 'lucide-react';
import { PERSONAL } from '@/lib/constants';
import { Sculpture } from './Sculpture';

export function Hero() {
  return <section id="hero">
    <div className="frame intro">
      <div className="hero-copy">
        <p className="eyebrow flex items-center gap-3"><span className="signal"/>AI/ML &amp; Full-stack developer</p>
        <h1>Ansh<br/><span>Tripathi</span></h1>
        <p className="lead">I build machine learning tools and real-time systems, from smart grid optimizers to bidding engines.</p>
        <div className="flex gap-3 flex-wrap">
          <a className="action primary" href="#projects">View projects <ArrowDown size={17}/></a>
          <a className="action" href="#contact">Get in touch <Mail size={17}/></a>
        </div>
        <div className="socials flex items-center gap-5">
          <a aria-label="GitHub" href={PERSONAL.github}><Github size={20}/></a>
          <a aria-label="LinkedIn" href={PERSONAL.linkedin}><Linkedin size={20}/></a>
          <span className="flex gap-2 items-center"><MapPin size={15}/>Punjab, India</span>
        </div>
      </div>
      <Sculpture />
    </div>
  </section>;
}
