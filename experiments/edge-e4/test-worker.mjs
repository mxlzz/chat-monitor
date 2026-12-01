import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const code=readFileSync(new URL('./extension/worker.js',import.meta.url),'utf8');
function instance(store,result='ARMADO'){
  let calls=0, payload, listener;
  const ctx=vm.createContext({URL,importScripts(){},armProbe(){},chrome:{
    storage:{local:{async get(){return {...store}},async set(v){Object.assign(store,v)},async remove(k){delete store[k]}}},
    tabs:{async query(){return [{id:1,url:'https://chatgpt.com/c/synthetic-test'}]}},
    scripting:{async executeScript(v){calls++;payload=v.args;if(result==='throw')throw Error('fixture');return [{result}]}},
    runtime:{getURL(p){return 'chrome-extension://fake/'+p},onMessage:{addListener(fn){listener=fn}}}
  }});vm.runInContext(code,ctx);
  return {arm:(text='Texto de prueba')=>{ctx.text=text;return vm.runInContext('armOnce(text)',ctx)},calls:()=>calls,payload:()=>payload,listener:()=>listener};
}
const store={};const reject=instance(store,'NO ARMADO: hay un borrador existente');assert.match((await reject.arm()).status,/NO ARMADO/);assert.equal(store.consumed,undefined);
const good=instance(store);const r=await Promise.all([good.arm('Mensaje A'),good.arm('Mensaje B')]);assert.equal(r.filter(x=>x.status==='ARMADO').length,1);assert.equal(good.calls(),1);assert.equal(good.payload()[2],'Mensaje A');assert.deepEqual(store,{consumed:true});assert.equal((await instance(store).arm()).status,'ORDEN CONSUMIDA');
const failed={};assert.match((await instance(failed,'throw').arm()).status,/INCERTIDUMBRE/);assert.equal((await instance(failed).arm()).status,'ORDEN CONSUMIDA');
const empty=instance({});assert.match((await empty.arm(' ')).status,/NO ARMADO/);assert.equal(empty.calls(),0);
assert.equal(empty.listener()({type:'arm-once',confirmed:true,text:'x'},{url:'https://example.invalid'},()=>{}),false);
console.log('PASS preflight release, concurrent order and exact payload, durable reservation, uncertain injection, empty text, invalid sender (6 groups)');
