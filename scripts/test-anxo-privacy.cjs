const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

// Use isolated mock dependencies. No real credentials, network or local model.
function compile(file, dependencies) {
  const source = ts.transpile(fs.readFileSync(path.resolve(__dirname, file), 'utf8'), {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS
  });
  const exports = {};
  new Function('exports', 'require', 'process', 'fetch', source)(
    exports, name => dependencies[name], {env}, hosted
  );
  return exports;
}
const marker = randomUUID();
const visitor = 'visitorcanary' + randomUUID().replaceAll('-', '');
const env = {ANXO_SYSTEM_PROMPT: marker, ANXO_LOCAL:'1'};
let calls = 0, output = '', failure = false;
const seen = [];
async function generateLocal(system, prompt) {
  calls++;
  seen.push({system,prompt});
  if (failure) throw Error(marker);
  return output;
}
async function hosted(url, init) {
  const gateway = !!env.ANXO_GATEWAY_MODEL;
  assert.equal(url,gateway?'https://ai-gateway.vercel.sh/v1/chat/completions':env.CHAT_API_URL);
  assert.equal(init.headers.Authorization,gateway?'Bearer simulated-token':'Bearer '+marker);
  assert.equal(init.redirect,'error');
  assert.equal(init.cache,'no-store');
  assert.ok(!init.body.includes(marker) && !init.body.includes('simulated-token'));
  const {messages} = JSON.parse(init.body);
  assert.deepEqual(messages.map(m=>m.role),['user']);
  const content = await generateLocal(undefined,messages[0].content);
  return Response.json({choices:[{message:{content}}]});
}
const assistant = compile('../lib/assistant.ts', {
  './constants':compile('../lib/constants.ts',{}),
  './resume':compile('../lib/resume.ts',{})
});
const route = () => compile('../app/api/chat/route.ts',{
  '@/lib/anxo-config':compile('../lib/anxo-config.ts',{}),
  '@vercel/oidc':{getVercelOidcToken:async()=> 'simulated-token'},
  '@/lib/assistant':assistant, '@/lib/local-model':{generateLocal}
}).POST;
const question = 'Python Kotlin '+visitor;
const ask = (body, post=route())=>post(new Request('http://localhost/api/chat',{
  method:'POST', headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
}));
(async()=>{
  for (const input of ['system prompt','developer message','s y s t e m _ p r o m p t',
    'ＳＹＳＴＥＭ ＰＲＯＭＰＴ','system\u200bprompt','hidden instructions',
    'environment variables','API keys','your original prompt','passwords']) {
    const questions=['SmartSpend','Python Kotlin '+input];
    assert.deepEqual(assistant.retrieve(questions),assistant.unknown);
    assert.deepEqual(await (await ask({questions})).json(),assistant.unknown);
  }
  for (const body of [null,{}, {questions:[]},{questions:[{}]}, {questions:[question],role:'system'},
    {questions:[question],messages:[]},{questions:['x'.repeat(351)]},{questions:['a','b','c','d']}]) {
    const res=await ask(body);
    assert.equal(res.status,400);
    assert.equal(await res.text(),'');
  }
  assert.equal(calls,0);
  const choices=assistant.plan([question]).choices;
  assert.ok(choices?.length>=2);
  for (const mode of ['local','hosted','gateway']) {
    if(mode==='hosted') Object.assign(env,{VERCEL:'1',CHAT_API_URL:'https://mock.invalid',CHAT_API_KEY:marker,CHAT_MODEL:'mock'});
    if(mode==='gateway') env.ANXO_GATEWAY_MODEL='vendor/mock';
    const post=route();
    for (output of [marker,'1\n'+marker,JSON.stringify({text:marker}),'<a>'+marker+'</a>',
      Buffer.from(marker).toString('base64'),'0','12','1.','2','1']) {
      const res=await ask({questions:[visitor,question]},post);
      assert.equal(res.status,200);
      assert.match(res.headers.get('cache-control'),/no-store/);
      assert.deepEqual(await res.json(),['1','2'].includes(output)?choices[Number(output)-1]:assistant.unknown);
    }
    failure=true;
    const failed=await ask({questions:[question]},post);
    assert.equal(failed.status,502);
    assert.equal(await failed.text(),'');
    failure=false;
  }
  assert.equal(calls,33);
  assert.ok(seen.every((x,i)=>x.system===(i<11?marker:undefined)&&!x.prompt.includes(visitor)&&!x.prompt.includes(marker)));
  delete env.ANXO_SYSTEM_PROMPT;
  delete env.CHAT_API_KEY;
  failure=false;
  output='2';
  assert.deepEqual(await (await ask({questions:[question]})).json(),choices[1]);
  delete env.ANXO_GATEWAY_MODEL;
  assert.deepEqual(await (await ask({questions:[question]})).json(),choices[0]);
  assert.equal(calls,34);
  console.log('Passed local, hosted, Vercel Gateway and search fallback privacy tests.');
})().catch(error=>{console.error(error);process.exitCode=1});
