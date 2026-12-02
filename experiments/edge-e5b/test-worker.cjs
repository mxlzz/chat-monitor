const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'extension/worker.js'),'utf8');
function setup(tab, outcome='ARMADO') {
  let consumed=false, injections=[];
  const context = vm.createContext({URL, importScripts(){}, armProbe(){},chrome:{
    tabs:{query:async()=>tab?[tab]:[]}, storage:{local:{get:async()=>({consumed}),set:async()=>{consumed=true},remove:async()=>{consumed=false}}},
    scripting:{executeScript:async x=>{injections.push(x);return [{result:outcome}]}},runtime:{onMessage:{addListener(){}}}
  }});
  vm.runInContext(source,context);
  return {run:()=>vm.runInContext('armOnce("Mensaje de prueba")',context),injections,consumed:()=>consumed};
}
(async()=>{
  let count=0;
  for(const url of ['https://chatgpt.com/c/example','https://chatgpt.com/g/project/c/example?x=1#details','https://chatgpt.com/c/example?model=test','https://chatgpt.com/g/project/other-route','https://chatgpt.com/?temporary-chat=true']) {
    const t=setup({id:42,url}); assert.equal((await t.run()).status,'ARMADO');assert.equal(t.injections.length,1);assert.equal(t.injections[0].args[0],url);assert.equal(t.injections[0].target.tabId,42); assert.equal((await t.run()).status,'ORDEN CONSUMIDA');count++;
  }
  for(const tab of [undefined,{id:42,url:'https://example.com/c/example'},{id:42,url:'https://chatgpt.com.example.com/c/example'},{id:42,url:'not a url'},{id:42,url:'http://chatgpt.com/c/example'}]) {
    const t=setup(tab);assert.match((await t.run()).status,/^NO ARMADO:/);assert.equal(t.injections.length,0);assert.equal(t.consumed(),false);count++;
  }
  const t=setup({id:42,url:'https://chatgpt.com/c/example?x=1'},'NO ARMADO: editores visibles reconocidos: 0');assert.match((await t.run()).status,/^NO ARMADO:/);assert.equal(t.consumed(),false);count++;
  const uncertain=setup({id:42,url:'https://chatgpt.com/c/example'},null);assert.match((await uncertain.run()).status,/INCIERTO/);assert.equal(uncertain.consumed(),true);assert.equal((await uncertain.run()).status,'ORDEN CONSUMIDA');count++;
  console.log(`${count}/${count} worker synthetic cases`);
})().catch(e=>{console.error(e);process.exitCode=1});
