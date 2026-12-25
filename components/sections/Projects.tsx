import { FeaturedPreview } from './FeaturedPreview';
import { CaseStudy } from './CaseStudy';
import { Preview } from './Preview';
import { ArrowUpRight, Github, ListChecks, Timer, LineChart } from 'lucide-react';
import { FileText } from 'lucide-react';
import { FEATURED_REPOS, PROJECTS } from '@/lib/constants';

function Diagram({grid}: {grid:boolean}) {
  return <svg className="diagram" viewBox="0 0 520 220" aria-hidden="true">
    {grid ? Array.from({length:36},(_,i)=>{
      const path = Array.from({length:101},(_,j)=>{
        const x = j*5.2;
        const peak = (c:number,w:number)=>Math.exp(-(((x-c)/w)**2));
        const y = 114+i*2.6-peak(130+i*3,60)*85-peak(390-i,47)*55+16*Math.sin(j*.1+i*.14);
        return (j?'L':'M')+x+' '+y.toFixed(1);
      }).join('');
      return <path key={i} d={path} fill="none" stroke="currentColor" opacity={1-i*.021}/>;
    }) : <>
      {Array.from({length:13},(_,i)=><path key={i} d={'M'+(68+i*32)+' 30v160'} stroke="currentColor" opacity=".16" strokeDasharray="3 4"/>)}
      {[[0,0,3],[7,0,2],[11,0,1],[3,1,2],[9,1,2],[5,2,2]].map(([x,y,w])=>
        <rect key={x} x={68+32*x} y={45+50*y} width={32*w} height={30} rx={5} fill="currentColor" opacity={1-y*.26}/>)}
      {[0,1,2].map(i=><text key={i} x="26" y={65+50*i} fill="currentColor" fontFamily="monospace">T{i+1}</text>)}
    </>}
  </svg>;
}

const featured = [
  {
    id:'smartspend', title:'SmartSpend', category:'Android', date:'Aug - Nov 2026',
    summary:'I built an offline expense tracker for Android that lets people log transactions, set monthly budgets and see how their spending changes over time.',
    description:'Room stores transactions locally in SQLite. Users can customize categories and payment methods, review 12 months of budget history and export transactions as CSV.',
    tech:['Kotlin','Jetpack Compose','Room','Android SDK'], github:FEATURED_REPOS.smartspend
  },
  {
    id:'researchmate', title:'ResearchMate', category:'Generative AI', date:'Jun - Aug 2026',
    summary:'I built a research assistant that compares multiple papers, identifies gaps and links each answer to the passages that support it.',
    description:'LangChain splits PDFs into passages and generates embeddings. ChromaDB stores them for semantic search. The assistant retrieves relevant passages for the language model and compares methods, datasets and results.',
    tech:['Python','LangChain','ChromaDB','Streamlit','RAG'], github:FEATURED_REPOS.researchmate
  }
];

const work = [
  ['smartgrid','SmartGrid Optimizer','I used the Grasshopper Optimization Algorithm to redistribute power across simulated grid nodes and reduce load imbalance.'],
  ['priority-inversion','Real-Time OS Simulator','I simulated threads competing for a shared lock to compare how priority inheritance and priority ceilings handle scheduling conflicts.'],
  ['solubility','Molecular Solubility Predictor','Compared linear regression and random forests for predicting LogS using R², RMSE and MAE.'],
  ['bidwise','BidWise','Simulated second-price ad auctions with bids that adapt to conversion probability and the remaining budget.'],
  ['productivity-hub','Productivity Hub','Built a task manager with drag-and-drop sorting, filters and priority levels.'],
];

const cards = [...featured, ...work.map(([id,title,summary])=>({
  ...PROJECTS.find(item=>item.id===id)!, title, summary
}))];

export function Projects(){
  return <section id="projects" className="band"><div className="frame">
    <p className="eyebrow">01 / Portfolio</p><h2>Selected work</h2>
    <div className="work">
      {cards.map((p,i)=>{
        const {id,title:name,summary:description}=p;
        const Icon=[LineChart,Timer,ListChecks][i-4];
        return <article className="project" key={id}>
          {i<2 ? <FeaturedPreview spending={id==="smartspend"}/> : i<4 ? <Diagram grid={id==="smartgrid"}/> : <Preview id={id}/>}
          <div className="copy">
            <div className="project-meta"><div className="eyebrow flex items-center gap-2">{Icon && <Icon size={18}/>}{p.category}</div><small>{p.date}</small></div>
            <h3>{name}</h3><p>{description}</p>
            <div className="tags">{p.tech.map(t=><span key={t}>{t}</span>)}</div>
            <div className="project-actions"><CaseStudy id={id} title={name} approach={p.description}/>
            {p.github ? <a href={p.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold"><Github size={16}/>View code <ArrowUpRight size={16}/></a> : <a href="/resume/Ansh_Tripathi_Resume.pdf" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold"><FileText size={16}/>View resume <ArrowUpRight size={16}/></a>}</div>
          </div>
        </article>;
      })}
    </div>
  </div></section>;
}
