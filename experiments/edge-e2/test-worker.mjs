// Test the worker's one-order contract with a mock extension API.
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const code = readFileSync(new URL('./extension/worker.js',import.meta.url),'utf8');
function instance(store, url='https://chatgpt.com/c/synthetic-test') {
  let listener, calls=0;
  const ctx=vm.createContext({URL,importScripts(){},armProbe(){},chrome:{
    storage:{local:{async get(){return {...store}},async set(value){Object.assign(store,value)}}},
    tabs:{async query(){return [{id:1,url}]}},
    scripting:{async executeScript(){calls++;return [{result:'ARMADO'}]}},
    runtime:{getURL(p){return 'chrome-extension://fake/'+p},onMessage:{addListener(fn){listener=fn}}}
  }});
  vm.runInContext(code,ctx);
  return {arm:()=>vm.runInContext('armOnce()',ctx),calls:()=>calls,listener:()=>listener};
}
const store={}; const a=instance(store);
const r=await Promise.all([a.arm(),a.arm()]);
assert.equal(r.filter(x=>x.status==='ARMADO').length,1);assert.equal(a.calls(),1);
const b=instance(store);assert.equal((await b.arm()).status,'ORDEN CONSUMIDA');assert.equal(b.calls(),0);
const c=instance({},'https://example.invalid/c/test');assert.equal((await c.arm()).status,'DESTINO NO ADMITIDO');assert.equal(c.calls(),0);
assert.equal(a.listener()({type:'arm-once',confirmed:true},{url:'https://example.invalid'},()=>{}),false);
console.log('PASS simultaneous orders, persistent consumption across worker instances, disallowed origin, invalid sender (4 cases)');
