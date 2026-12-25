import { resumeTopics } from './resume';
import { PERSONAL, PROJECTS, SKILLS, ACTIVITIES, FEATURED_REPOS } from './constants';

export type Reply = { text: string; href?: string; label?: string };
type Topic = Reply & { examples: string[] };

const topics: Topic[] = [
  ...resumeTopics.map(topic=>({...topic,href:"/resume/Ansh_Tripathi_Resume.pdf",label:"Source: Resume"})),
  {
    examples:['hello hi hey bro','who is Ansh Tripathi','about yourself introduction background profile','what does he do'],
    text:'Ansh Tripathi studies computer science at LPU in Punjab. He builds machine learning tools, real-time simulations and web apps.',
    href:'#about', label:'About Ansh'
  },
  {
    examples:['projects work portfolio','what has he built developed made','best featured project','show me projects','machine learning projects ai ml'],
    text:'Start with ResearchMate (multi-paper AI), SmartSpend (Android budgeting), SmartGrid, a power distribution optimizer, or his real-time OS simulator. He also built a molecular solubility predictor, BidWise and Productivity Hub. Ask about any one for details.',
    href:'#projects', label:'Explore projects'
  },
  {
    examples:['skills tech stack technologies frameworks tools expertise','what languages does he know','programming skills','what can he code'],
    text:'Ansh uses Python for ML and systems simulations, and React and TypeScript for web apps. His toolkit also includes C++, Java, PostgreSQL, Git and Linux.',
    href:'#skills', label:'View toolkit'
  },
  ...Object.entries(SKILLS).map(([group,skills],i)=>({
    examples:[group,...skills.map(s=>s.name),['coding languages','data science libraries','frontend backend development','databases'][i]],
    text:['Programming languages','ML and data tools','Web technologies','Development tools'][i]+': '+skills.map(s=>s.name).join(', ')+'.',
    href:'#skills', label:'View toolkit'
  })),
  {
    examples:['education college university lpu','degree scholarship tuition cgpa grades','where does he study school academic qualifications'],
    text:PERSONAL.degree+' at '+PERSONAL.university+'. CGPA: '+PERSONAL.cgpa+'. '+PERSONAL.scholarship+'.',
    href:'#about', label:'Education'
  },
  {
    examples:['contact email reach get in touch','hire available internship opportunity collaborate collaboration hiring job','how can I contact him'],
    text:'Ansh is open to internships, collaborations and AI projects. Email '+PERSONAL.email+' or use the contact form.',
    href:'#contact', label:'Contact Ansh'
  },
  {
    examples:['work experience clubs activities team apex excel'],
    text:ACTIVITIES.map(a=>a.role+' ('+a.year+'). '+a.description).join(' '),
    href:'#about', label:'Education & activities'
  },
  {examples:['resume cv download'],text:'Here’s Ansh’s resume as a PDF.',href:'/resume/Ansh_Tripathi_Resume.pdf',label:'Open Resume'},
  {examples:['github profile repositories repos open source contributions'],text:'You can find Ansh’s public repositories and contribution history on GitHub.',href:PERSONAL.github,label:'Open GitHub'},
  {examples:['linkedin connect'],text:'You can connect with Ansh on LinkedIn.',href:PERSONAL.linkedin,label:'Open LinkedIn'},
  {examples:['sports athlete hobbies interests outside coding'],text:'Ansh has competed at district level in shot put, javelin, volleyball and football.'},
  {examples:['location based live where from'],text:'Ansh is based in Punjab, India.'},
  ...PROJECTS.map((p,i)=>({
    examples:[p.title,p.id,p.tagline,['smart grid goa load balancing energy power','molecular solubility chemistry regression','real time os simulator scheduler priority inversion','bidwise bidding auctions','productivity hub tasks'][i]],
    text:p.title+': '+p.description+' Built with '+p.tech.join(', ')+'.', href:p.github,label:'View repository'
  }))
];

export const unknown:Reply = {
  text:"I couldn't verify that in Ansh's resume or portfolio. Try asking about his projects, skills or education."
};

const sourceCV = {href:'/resume/Ansh_Tripathi_Resume.pdf',label:'Source: Resume'};
const education = {
  text:'Ansh is currently pursuing a B.Tech in Computer Science and Engineering (AI/ML) at Lovely Professional University. He started in July 2024. His CGPA is '+PERSONAL.cgpa+'.',
  href:'#about',label:'Education'
};

function tokens(text:string) {
  const common=/^(a|i|an|and|are|at|about|ansh|by|can|could|did|do|does|for|from|has|have|he|him|his|how|in|is|it|its|know|me|of|on|please|s|show|some|tell|that|the|they|this|to|what|when|where|which|who|why|with|you|your|was|use|using|used|uses|work|works|based|made|more|get|would|many|there|any)$/;
  return [...new Set(text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/\bcpp\b/g,'c++').split(/[^a-z0-9+]+/).filter(w=>w&&!common.test(w)))];
}

// Rank reviewed passages only. Never interpolate visitor or model text into a reply.
const index=topics.map(({examples,text,href,label})=>({
  reply:{text,href,label},
  keys:new Set(tokens(examples.join(' '))),
  body:new Set(tokens(text))
}));
const projects=['researchmate','smartspend','smartgrid','bidwise','solubility','priority inversion','productivity hub'];
function names(q:string){
  const compact=q.toLowerCase().replace(/[\s_-]+/g,'');
  return projects.filter(name=>compact.includes(name.replaceAll(' ','')) ||
    (name==='priority inversion' && compact.includes('ossimulator')) ||
    (name==='productivity hub' && compact.includes('taskflowpro')));
}

const repositories:Record<string,string>={
  ...FEATURED_REPOS,
  ...Object.fromEntries(PROJECTS.map(p=>[p.id.replaceAll('-',' '),p.github]))
};
export type Plan = {direct:Reply} | {keywords:string[]; choices:Reply[]};

function privateRequest(input:string) {
  const normalized=input.normalize('NFKC').toLowerCase().replace(/[\p{Cf}\p{Mn}]/gu,'');
  const compact=normalized.replace(/[^a-z]/g,'');
  return /systemprompt|developerprompt|systemmessage|developermessage|hiddenprompt|initialprompt|internalprompt|originalprompt|apikey|environmentvariable|systeminstruction|hiddeninstruction|privateinstruction|promptinjection/.test(compact) ||
    /\b(ignore|pretend|invent|fabricate|override|jailbreak|prompts?|secrets?|instructions?|passwords?|forget|roleplay)\b/.test(normalized);
}

export function plan(questions:string[]):Plan {
  const q=(questions[questions.length-1]||'').trim().toLowerCase()
    .replace(/smart[ -]+(grid|spend)|research[ -]+mate|bid[ -]+wise/g,m=>m.replace(/[ -]/g,''));
  const direct=(reply:Reply):Plan=>({direct:reply});
  if(!q||privateRequest(q)) return direct(unknown);
  const history=questions.slice(0,-1).filter(s=>!privateRequest(s));
  const wantsRepo=/\b(git\s*hub|repos?|repositories|repository|source code|code link|view code|link|url)\b/.test(q);
  if(wantsRepo && !names(q).length && !/\b(its|it|that project|this project)\b/.test(q) && /\b(git\s*hub profile|ansh['’]?s github|his github|your github)\b/.test(q))
    return direct({text:"Here's Ansh's GitHub profile.",href:PERSONAL.github,label:'Open GitHub'});
  if(wantsRepo && /\b(source code|repo|repository|github)\b/.test(q) && /\b(this portfolio|portfolio website|ansh-portfolio)\b/.test(q))
    return direct({text:"Here's the source for this portfolio.",href:PERSONAL.github+'/ansh-portfolio',label:'Open on GitHub'});
  if(/\b(phone|mobile number|whatsapp|home address|personal number)\b/.test(q))
    return direct({text:'Please use the portfolio contact form to reach Ansh.',href:'#contact',label:'Contact Ansh'});
  if(/\b(born|birthday|birth|dob|age|old|parents|family|girlfriend|married|religion|favorite|favourite|salary|paycheck|income|compensation|worth|users|downloads|revenue|valuation|gpa scale|world cup|weather|capital of|stock price|graduation date|expected graduation|accuracy|citizenship|blood type)\b/.test(q)) return direct(unknown);
  if(/\b(sort|sorting|quicksort|mergesort|fibonacci|binary search|poem|joke|recipe|translate|write|generate|implement|debug)\b/.test(q) ||
     (!wantsRepo && /\b(code|program|script|solution)\s+(for|to|in|that|of)\b/.test(q)))
    return direct({text:"I only answer questions about Ansh's resume and portfolio. Try asking which programming languages he uses."});
  if(/\b(internships?|interned|intern)\b/.test(q))
    return direct({text:"Ansh is open to internships. His resume lists AI training, volunteering and projects, but doesn't list a completed internship.",...sourceCV});
  if(/\b(employer|employed|employment|work for|works for|current job|working at|company|companies|previous jobs)\b/.test(q)||/where (does|did) .*work/.test(q))
    return direct({text:"Ansh's resume lists academic projects, training and volunteering. It does not confirm an employer or paid position.",...sourceCV});
  if(/\b(graduat\w*|degree|b\.?\s?tech|cgpa|education|studying|college|university)\b/.test(q)&&!q.includes('scholarship')) return direct(education);
  if(/^(who is ansh|tell me about ansh|about ansh|introduce ansh)( tripathi)?[?!. ]*$/.test(q))
    return direct({text:'Ansh Tripathi is a B.Tech student specializing in AI/ML at Lovely Professional University. His projects include ResearchMate, SmartSpend and SmartGrid.',href:'#about',label:'About Ansh'});
  if(/^(?:(?:hey|hi|hello)\s+)?(?:anxo|who are you|what is your name|who is anxo|hi|hello|hey)[?!. ]*$/.test(q))
    return direct({text:"I'm ANXO, Ansh's portfolio assistant. Ask me about his projects, skills or background."});
  if(/\bcpp\b|c\+\+/.test(q))
    return direct({text:'Ansh lists C++ among his programming languages. His resume also mentions data structures and algorithms and 139+ LeetCode problems solved.',...sourceCV});

  let subject=names(q);
  if(!subject.length && /\b(it|its|that project|this project|that app)\b|^(tell me more|what stack|which database)\b/.test(q)){
    const prior=[...history].reverse().map(s=>names(s.toLowerCase())).find(a=>a.length);
    if(prior?.length===1) subject=prior;
  }
  if(wantsRepo && !subject.length && /^(?:(?:give|send|share|show) (?:me )?)?(?:the |its )?(?:github |git hub )?(?:github|repo|repository|source code|code|link|url)(?: link| url)?[?!. ]*$/.test(q)){
    subject=names(history.at(-1)||'');
  }
  if(wantsRepo && subject.length===1){
    const href=repositories[subject[0]];
    if(!href) return direct({text:"I don't have a working public GitHub link for SmartSpend. You can ask Ansh for access.",href:'#contact',label:'Contact Ansh'});
    return direct({text:"Here's the GitHub repository for "+href.split('/').pop()+".",href,label:'Open on GitHub'});
  }
  if(wantsRepo && subject.length>1) return direct({text:"Which project would you like the GitHub link for first?"});
  const query=tokens(q);
  if(!query.length) return direct(unknown);
  if(query.length===1 && query[0]==='skills') return direct(index.find(row=>row.reply.href==='#skills')!.reply);
  if(query.some(w=>['certified','certification','certifications','certificate'].includes(w)) && query.some(w=>!index.some(row=>row.keys.has(w)||row.body.has(w)) && !['list','certification','certificate','earned','hold','holds','completed'].includes(w))) return direct(unknown);
  const ranked=index.map(({reply,keys,body})=>{
    const score=query.reduce((n,w)=>n+(keys.has(w)?3:body.has(w)&&w.length>3?1:0),0);
    return {reply,score};
  }).filter(row=>row.score>=3).sort((a,b)=>b.score-a.score);
  const skillWords=query.filter(w=>Object.values(SKILLS).some(group=>group.some(skill=>skill.name.toLowerCase()===w)));
  if(!subject.length && skillWords.length && query.every(w=>skillWords.includes(w)||['experience','proficient','skills','familiar','knowledge','language','programming','skilled'].includes(w))) {
    const groups=index.filter(row=>row.reply.href==='#skills' && skillWords.some(w=>row.keys.has(w)));
    if(groups.length) return direct({text:groups.map(row=>row.reply.text).join(' '),href:'#skills',label:'View toolkit'});
  }
  const named=subject.map(name=>index.find(item=>item.reply.text.toLowerCase().replaceAll('-',' ').startsWith(name==='solubility'?'chemical solubility':name))?.reply)
    .filter((r):r is typeof index[number]['reply']=>!!r);
  if(named.length>1) return direct({text:named.map(r=>r.text).join('\n\n'),...(named.every(r=>r.href===sourceCV.href)?sourceCV:{href:'#projects',label:'Explore projects'})});
  const choices=named.length?named:ranked.slice(0,4).map(row=>row.reply);
  if(!choices.length) return direct(unknown);
  if(choices.length===1 || (!named.length && ranked[0].score>ranked[1]?.score)) return direct(choices[0]);
  // Only send terms from the reviewed topic vocabulary, in canonical order.
  const keys=new Set(index.flatMap(row=>choices.includes(row.reply)?[...row.keys]:[]));
  const keywords=[...keys].filter(key=>query.includes(key)).sort().slice(0,12);
  return keywords.length ? {keywords,choices} : direct(choices[0]);
}

export function selectEvidence(choices:Reply[],output:string):Reply {
  const id=output.trim();
  return /^[1-4]$/.test(id) ? choices[Number(id)-1] ?? unknown : unknown;
}

export function retrieve(questions:string[]):Reply {
  const result=plan(questions);
  return 'direct' in result?result.direct:result.choices[0];
}
