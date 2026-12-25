import { fork, type ChildProcess } from 'node:child_process';

// Reuse the model across requests, including development hot reloads.
const state = globalThis as typeof globalThis & { anxoWorker?:ChildProcess; anxoBusy?:boolean };

export async function generateLocal(system:string,prompt:string) {
  if(state.anxoBusy) throw new Error('Local model busy');
  state.anxoBusy=true;
  try {
    let worker=state.anxoWorker;
    const starting=!worker?.connected;
    if(!worker?.connected) {
      const {SystemRoot,PATH,TEMP,TMP,USERPROFILE,LOCALAPPDATA,APPDATA}=process.env;
      worker=fork('scripts/anxo.mjs',[],{
        execArgv:[],silent:true,
        env:{NODE_ENV:process.env.NODE_ENV,SystemRoot,PATH,TEMP,TMP,USERPROFILE,LOCALAPPDATA,APPDATA}
      });
      worker.stdout?.resume();
      worker.stderr?.resume();
      state.anxoWorker=worker;
    }
    const child=worker;
    return await new Promise<string>((resolve,reject)=>{
      const timer=setTimeout(fail,55000);
      function cleanup(){
        clearTimeout(timer);
        child.off('message',receive);
        child.off('exit',fail);
        child.off('error',fail);
      }
      function fail(){
        cleanup();
        child.kill();
        state.anxoWorker=undefined;
        reject(new Error('Local inference unavailable'));
      }
      function send(){child.send({system,prompt},err=>{if(err) fail();});}
      function receive(message:{ready?:boolean;text?:string}){
        if(message.ready) return send();
        cleanup();
        resolve(message.text||'');
      }
      child.on('message',receive);
      child.once('exit',fail);
      child.once('error',fail);
      if(!starting) send();
    });
  } finally {
    state.anxoBusy=false;
  }
}
