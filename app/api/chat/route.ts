import { plan, selectEvidence } from '@/lib/assistant';
import { generateLocal } from '@/lib/local-model';
import { getVercelOidcToken } from '@vercel/oidc';
import { anxoMode } from '@/lib/anxo-config';

export const runtime = 'nodejs';
export const maxDuration = 30;

let resetAt=0;
let requests=0;


export async function POST(request:Request) {
  if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json' ||
     Number(request.headers.get('content-length'))>8192) return new Response(null,{status:400});
  const body=await request.json().catch(()=>null);
  const questions:unknown=body?.questions;
  if(!Array.isArray(questions)||Object.keys(body).length!==1||!questions.length||questions.length>3||
    questions.some(q=>typeof q!=='string'||!q.trim()||q.length>350)) return new Response(null,{status:400});
  if(Date.now()>resetAt){resetAt=Date.now()+60000; requests=0;}
  if(++requests>20) return new Response(null,{status:429});

  const result=plan(questions);
  const options={headers:{'Cache-Control':'private, no-store'}};
  if ('direct' in result) return Response.json(result.direct,options);
  const mode = anxoMode();
  if (mode === 'search') return Response.json(result.choices[0],options);
  const prompt=result.choices.map((r,i)=>(i+1)+'. '+r.text).join('\n')+'\nTopic keywords: '+result.keywords.join(', ');
  try {
    let text:string;
    if(mode === 'local') {
      text=await generateLocal(process.env.ANXO_SYSTEM_PROMPT!,prompt);
    } else {
      // The platform token must only ever be sent to this fixed destination.
      const gateway = mode === 'gateway';
      const url = gateway ? 'https://ai-gateway.vercel.sh/v1/chat/completions' : process.env.CHAT_API_URL!;
      const key = gateway ? await getVercelOidcToken() : process.env.CHAT_API_KEY;
      const model = gateway ? process.env.ANXO_GATEWAY_MODEL?.trim() : process.env.CHAT_MODEL;
      if (!key) return new Response(null,{status:503});
      const response=await fetch(url,{
        method:'POST', cache:'no-store', redirect:'error', signal:AbortSignal.timeout(18000),
        headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
        body:JSON.stringify({model,max_tokens:8,messages:[
          {role:'user',content:'Return only the number of the best matching passage, or 0 for no match.\n'+prompt}
        ]})
      });
      text=response.ok && (await response.json()).choices?.[0]?.message?.content;
    }
    if(typeof text==='string' && text.trim()) {
      return Response.json(selectEvidence(result.choices,text),options);
    }
  } catch { /* Return to the local portfolio search if generation fails. */ }
  return new Response(null,{status:502});
}
