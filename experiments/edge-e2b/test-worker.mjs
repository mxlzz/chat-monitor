import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const code = readFileSync(new URL('./extension/worker.js',import.meta.url),'utf8');
function instance(store, result='ARMADO') {
  let calls=0;
  const ctx=vm.createContext({URL,importScripts(){},armProbe(){},chrome:{
    storage:{local:{async get(){return {...store}},async set(v){Object.assign(store,v)},async remove(k){delete store[k]}}},
    tabs:{async query(){return [{id:1,url:'https://chatgpt.com/c/synthetic-test'}]}},
    scripting:{async executeScript(){calls++; if(result==='throw')throw Error('fixture'); return [{result}]}},
    runtime:{getURL(p){return 'chrome-extension://fake/'+p},onMessage:{addListener(){}}}
  }});
  vm.runInContext(code,ctx);
  return {arm:()=>vm.runInContext('armOnce()',ctx),calls:()=>calls};
}
const a={}; const reject=instance(a,'NO ARMADO: borrador vacío'); assert.match((await reject.arm()).status,/NO ARMADO/);assert.equal(a.consumed,undefined);
const ok=instance(a);const r=await Promise.all([ok.arm(),ok.arm()]);assert.equal(r.filter(x=>x.status==='ARMADO').length,1);assert.equal(ok.calls(),1);assert.equal((await instance(a).arm()).status,'ORDEN CONSUMIDA');
const c={};assert.match((await instance(c,'throw').arm()).status,/INCERTIDUMBRE/);assert.equal((await instance(c).arm()).status,'ORDEN CONSUMIDA');
console.log('PASS preflight release, concurrent arm, durable consumption, uncertain injection (4 cases)');
