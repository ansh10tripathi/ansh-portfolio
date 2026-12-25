'use client';
import { useState } from 'react';

const commands = {
  whoami: 'Ansh Tripathi · AI/ML & full-stack developer',
  status: 'Open to internships, collaborations and AI projects.',
  interests: 'Machine learning, systems programming, web development, data science, research and athletics.',
  location: 'Punjab, India',
  education: 'B.Tech CSE (AI/ML) · Lovely Professional University · LPUNEST Category 1 scholar',
  help: 'Try whoami, status, interests, education, location or clear.'
};

export function Terminal() {
  const [lines,setLines]=useState(['whoami','status','interests']);
  const [input,setInput]=useState('');
  function run(raw:string) {
    const command=raw.trim().toLowerCase();
    if(!command) return;
    setLines(prev=>command==='clear'?[]:[...prev.slice(-2),command]);
    setInput('');
  }
  return <div className="console">
    <div className="console-title"><i/><i/><i/>ansh@lpu ~ bash</div>
    <div className="console-body">
      <div aria-live="polite">{lines.map((line,i)=><div key={i}>
        <b>ansh@lpu:~$ {line}</b>
        <p>{Object.prototype.hasOwnProperty.call(commands,line)?commands[line as keyof typeof commands]:'Unknown command. Type help for options.'}</p>
      </div>)}</div>
      <form onSubmit={e=>{e.preventDefault();run(input)}}>
        <b>$</b><input aria-label="Portfolio terminal command" value={input} maxLength={36} autoComplete="off" spellCheck={false} placeholder="Type help" onChange={e=>setInput(e.target.value)}/>
        <button>Run ↵</button>
      </form>
      <div className="choices">{[...Object.keys(commands),'clear'].map(c=><button key={c} onClick={()=>run(c)}>{c}</button>)}</div>
    </div>
  </div>;
}
