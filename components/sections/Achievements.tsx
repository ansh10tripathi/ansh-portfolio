import { ACHIEVEMENTS } from '@/lib/constants';
import { GraduationCap, Trophy, Github, Medal, BookOpen } from 'lucide-react';

export function Achievements(){
  return <section className="band" id="achievements"><div className="frame">
    <p className="eyebrow">07 / Achievements</p><h2>Milestones</h2>
    {ACHIEVEMENTS.map((a,i)=>{
      const Icon=[GraduationCap,Trophy,Github,Medal,BookOpen][i] || Medal;
      return <article className="milestone" key={a.title}><Icon/><h3>{a.title}</h3><p>{a.description}</p></article>;
    })}
  </div></section>;
}
