'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, RotateCcw, X } from 'lucide-react';
import { ChatBot } from './ChatBot';
import { plan, unknown, type Reply } from '@/lib/assistant';

type Turn = {question:string; answer?:Reply};
const starters=['Who is Ansh?', 'What is ResearchMate?', 'SmartSpend', 'Download Resume', 'Contact Ansh'];

export function Chat({mode}:{mode:'local'|'hosted'|'search'}) {
  const connected=mode!=='search';
  const [open,setOpen]=useState(false);
  const [draft,setDraft]=useState('');
  const [turns,setTurns]=useState<Turn[]>([]);
  const [offline,setOffline]=useState(false);
  const trigger=useRef<HTMLButtonElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const log=useRef<HTMLDivElement>(null);
  const busy=!!turns.length&&!turns[turns.length-1].answer;

  function close(){setOpen(false);trigger.current?.focus();}
  useEffect(()=>{
    if(open) input.current?.focus({preventScroll:true});
  },[open]);
  useEffect(()=>{
    if(log.current) log.current.scrollTop=log.current.scrollHeight;
  },[turns,open]);

  async function ask(value:string) {
    const question=value.trim();
    if(!question||busy) return;
    setDraft('');
    input.current?.focus({preventScroll:true});
    const history=turns.slice(-19);
    const questions=[...history.slice(-2).map(t=>t.question),question];
    const result=plan(questions);
    const local='direct' in result ? result.direct : result.choices[0];
    let answer=local;
    if(connected && 'choices' in result){
      setTurns([...history,{question}]);
      try {
        const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({questions}),signal:AbortSignal.timeout(mode==='local'?60000:20000)});
        if(!res.ok) throw Error();
        const response=await res.json();
        // Render our own reviewed object, never arbitrary response text or URLs.
        answer=result.choices.find(item=>item.text===response?.text) ?? unknown;
        setOffline(false);
      } catch {setOffline(true); answer={...local,text:'Portfolio search: '+local.text};}
    }
    setTurns([...history,{question,answer}]);
  }

  return <div className="chat" onKeyDown={e=>{if(e.key==='Escape'&&open)close();}}>
    <button ref={trigger} aria-expanded={open} aria-controls="portfolio-chat" className="chat-toggle"
      aria-label={open?'Close ANXO chat':'Ask ANXO about Ansh'} onClick={()=>open?close():setOpen(true)}>
      {open?<X/>:<><ChatBot/><span className="bot-hint" aria-hidden="true">Hey, I’m ANXO! 👋</span></>}
    </button>
    {open && <section id="portfolio-chat" role="dialog" aria-label="Chat with ANXO">
      <header><ChatBot/><div><strong>ANXO</strong>
        <small>{!connected||offline?'Portfolio search':mode==='local'?'Local AI':'AI assistant'}</small></div>
        <button aria-label="Clear chat" disabled={busy} onClick={()=>{setTurns([]);setDraft('');input.current?.focus();}}><RotateCcw size={16}/></button>
        <button aria-label="Close chat" onClick={close}><X size={19}/></button>
      </header>
      <div ref={log} className="chat-log" role="log" aria-live="polite">
        <p>Hey there! I’m ANXO, Ansh’s digital sidekick. Curious about his projects, skills or journey? Ask away!</p>
        {turns.map(({question,answer},i)=><div key={i}>
          <p className="chat-question">{question}</p>
          <p>{answer?.text || 'Thinking…'}
            {answer?.href && <a href={answer.href} onClick={()=>{if(answer.href?.startsWith('#'))setOpen(false);}}
              target={answer.href.startsWith('#')?'_self':'_blank'} rel="noopener noreferrer">{answer.label}<ArrowUpRight size={15}/></a>}
          </p>
        </div>)}
      </div>
      <div className="chat-prompts">{starters.map(s=><button key={s} disabled={busy} onClick={()=>ask(s)}>{s}</button>)}</div>
      {mode==='hosted'&&<small className="px-4">AI matches portfolio keywords to reviewed answers. Avoid sensitive details.</small>}
      <form onSubmit={e=>{e.preventDefault();ask(draft);}}>
        <input ref={input} value={draft} onChange={e=>setDraft(e.target.value)} maxLength={350} aria-label="Ask a question" placeholder="Ask a question…" />
        <button disabled={busy||!draft.trim()} aria-label="Send question"><ArrowUp size={19}/></button>
      </form>
    </section>}
  </div>;
}
