// Local-only inference worker. No network listener or shared conversation history.
import { getLlama, LlamaChatSession } from '../.anxo/node_modules/node-llama-cpp/dist/index.js';
import { fileURLToPath } from 'node:url';

const llama = await getLlama({gpu:false, build:'never'});
const model = await llama.loadModel({modelPath:fileURLToPath(new URL('../.anxo/qwen.gguf',import.meta.url))});
const context = await model.createContext({contextSize:4096, threads:5});
const sequence = context.getSequence();
let idle;
process.on('disconnect',()=>process.exit(0));
process.on('message',async ({system,prompt})=>{
  clearTimeout(idle);
  const session=new LlamaChatSession({contextSequence:sequence,systemPrompt:system});
  try {
    const text=await session.prompt(prompt,{maxTokens:8,temperature:0});
    process.send({text});
  } catch {
    process.send({text:''});
  } finally {
    session.dispose({disposeSequence:false});
    idle=setTimeout(()=>process.exit(0),180000);
  }
});
process.send({ready:true});
