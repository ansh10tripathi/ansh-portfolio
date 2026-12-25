'use client';
import { useState } from 'react';
import { SKILLS } from '@/lib/constants';
import { SiPython, SiCplusplus, SiJavascript, SiTypescript, SiOpenjdk, SiC, SiNumpy, SiPandas, SiScikitlearn, SiJupyter, SiGooglecolab, SiReact, SiNextdotjs, SiTailwindcss, SiFlask, SiFastapi, SiHtml5, SiGit, SiGithub, SiPostgresql, SiLinux } from 'react-icons/si';
import { VscVscode } from 'react-icons/vsc';
import { LineChart } from 'lucide-react';
import type { IconType } from 'react-icons';

const logos: Record<string,IconType> = {
  python:SiPython, cplusplus:SiCplusplus, javascript:SiJavascript, typescript:SiTypescript,
  java:SiOpenjdk, c:SiC, numpy:SiNumpy, pandas:SiPandas, scikitlearn:SiScikitlearn,
  jupyter:SiJupyter, googlecolab:SiGooglecolab, react:SiReact, nextdotjs:SiNextdotjs,
  tailwindcss:SiTailwindcss, flask:SiFlask, fastapi:SiFastapi, html5:SiHtml5, git:SiGit,
  github:SiGithub, postgresql:SiPostgresql, vscode:VscVscode, linux:SiLinux
};
const groups = ['Languages','ML & data science','Web & frameworks','Tools & databases'];
const concepts = ['Data structures & algorithms','OOP','Operating systems','DBMS','REST APIs','Real-time systems','Discrete mathematics'];

export function Skills(){
  const [category,setCategory] = useState(0);
  return <section id="skills" className="band"><div className="frame">
    <p className="eyebrow">03 / Skills</p><h2>My toolkit</h2>
    <div className="choices" role="group" aria-label="Skill categories">
      {groups.map((label,i)=><button key={label} aria-pressed={category===i} onClick={()=>setCategory(i)}>{label}</button>)}
    </div>
    <ul className="logos" aria-live="polite">
      {Object.values(SKILLS)[category].map(skill=>{
        const Icon = logos[skill.icon] || LineChart;
        return <li key={skill.name}><Icon size={30} aria-hidden/>{skill.name}</li>;
      })}
    </ul>
    <h3>Core computer science</h3>
    <div className="tags">{concepts.map(c=><span key={c}>{c}</span>)}</div>
  </div></section>;
}
