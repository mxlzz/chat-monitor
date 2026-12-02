// Only synthetic DOM controls, event listeners and clock. Never contacts ChatGPT.
function runTests(source){
  let checks=0;const assert=(v,m)=>{if(!v)throw Error(m);checks++};
  function setup(){
    let clock=0,wall=100000,timer=null,reads=0;
    const g={},location={href:"http://127.0.0.1:18761/A"},navigator={onLine:true};
    const listeners=new Map(),wins=new Map(),nodes={};
    const el=(opts={})=>({isConnected:true,disabled:false,getClientRects:()=>opts.hidden?[]:[1],
      closest:s=>s.startsWith("button[data-testid")&&opts.stop?{}:null,
      matches:()=>!!opts.disabled,getAttribute:()=>opts.ariaDisabled?"true":null,...opts});
    const selectorGroup=s=>s.startsWith('button[data-testid="stop-button"]')?"stop":
      s.startsWith("button#composer")?"send":s.startsWith("#prompt-textarea")?"editor":
      s.startsWith('[data-testid="pause-button"]')?"pause":
      s.startsWith('[data-testid="tool-approval"]')?"approval":
      s.startsWith('[data-testid="conversation-turn-error-message"]')?"error":
      s.startsWith('[data-testid="composer-follow-up"]')?"followup":
      s.startsWith('[aria-busy')?"busy":s.startsWith('[data-logged-out]')?"loggedout":
      s.startsWith('button[data-testid="continue-generating-button"]')?"resume":null;
    const document={visibilityState:"visible",querySelectorAll:s=>{reads++;const group=selectorGroup(s);if(!group)throw Error("unexpected selector");return nodes[group]||[]},
      addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:(name,fn)=>{if(listeners.get(name)===fn)listeners.delete(name)}};
    const window={addEventListener:(name,fn)=>wins.set(name,fn),removeEventListener:(name,fn)=>{if(wins.get(name)===fn)wins.delete(name)}};
    const observe=new Function("globalThis","location","navigator","document","window","Date","performance","getComputedStyle","setInterval","clearInterval",source+"\nreturn observe;")(g,location,navigator,document,window,{now:()=>wall},{now:()=>clock},()=>({visibility:"visible"}),fn=>{timer=fn;return 1},()=>{timer=null});
    nodes.editor=[el()];nodes.send=[el({disabled:true})];
    return {nodes,el,location,navigator,document,listeners,wins,run:(a,u=location.href)=>observe(a,u),
      tick:(ms)=>{clock+=ms;wall+=ms;timer?.()},jumpWall:ms=>{wall+=ms},getReads:()=>reads,hasTimer:()=>!!timer};
  }
  let f=setup();
  assert(f.run("read").error.includes("SIN OBSERVACIÓN"),"read before consent");
  assert(f.run("start","https://example.invalid/c/a").error,"wrong origin");
  f.document.visibilityState="hidden";assert(f.run("start").error,"explicit visible start");f.document.visibilityState="visible";
  let result=f.run("start");assert(result.active&&result.trace.length===1,"initial sample");
  assert(result.conclusion.includes("UNKNOWN"),"no completion inference");
  assert(result.trace[0].sendEnabled===0&&result.trace[0].editor===1,"disabled send");
  assert(f.run("start").error.includes("YA ACTIVA"),"duplicate start");
  f.tick(400);assert(f.run("read").trace.length===1,"dedup");
  f.nodes.stop=[f.el({stop:true})];f.nodes.send=[];f.tick(400);
  result=f.run("read");assert(result.trace.at(-1).observation==="GENERACIÓN_APARENTE","generation evidence");
  f.document.visibilityState="hidden";f.listeners.get("visibilitychange")();assert(f.run("read").trace.at(-1).visibility==="OCULTA","hidden");
  f.listeners.get("click")({isTrusted:false,target:f.nodes.stop[0]});assert(!f.run("read").trace.some(x=>x.kind==="DETENER_MANUAL"),"synthetic click ignored");
  f.listeners.get("click")({isTrusted:true,target:f.nodes.stop[0]});assert(f.run("read").trace.at(-1).kind==="DETENER_MANUAL","manual stop marker");
  f.nodes.stop=[];f.nodes.send=[f.el({ariaDisabled:true})];f.tick(400);
  result=f.run("read");assert(result.trace.at(-1).observation==="SIN_DETENER"&&result.trace.at(-1).sendEnabled===0&&result.conclusion.includes("UNKNOWN"),"idle not completion");
  f.nodes.error=[f.el()];f.tick(400);assert(f.run("read").trace.at(-1).observation==="BLOQUEO_VISIBLE","error");
  f.nodes.error=[];f.nodes.approval=[f.el()];f.tick(400);assert(f.run("read").trace.at(-1).approval===1,"approval");
  f.nodes.approval=[];f.nodes.pause=[f.el()];f.tick(400);assert(f.run("read").trace.at(-1).observation==="BLOQUEO_VISIBLE","pause");
  f.nodes.pause=[];f.nodes.busy=[f.el()];f.tick(400);assert(f.run("read").trace.at(-1).observation==="INDETERMINADO","busy");
  f.nodes.busy=[];f.nodes.stop=[f.el({hidden:true})];f.tick(400);assert(f.run("read").trace.at(-1).stop===0,"hidden stop excluded");
  f.tick(3000);assert(f.run("read").gaps===1&&f.run("read").trace.some(x=>x.kind==="GAP"),"gap recorded");
  const before=f.getReads();result=f.run("stop");assert(!result.active&&!f.hasTimer()&&f.listeners.size===0&&f.wins.size===0,"explicit stop cleanup");
  f.tick(400);f.run("read");assert(f.getReads()===before,"no sampling after stop");
  assert(result.trace.every(x=>!Object.hasOwn(x,"url")&&!Object.hasOwn(x,"text")),"no content in trace");
  f.document.visibilityState="visible";assert(f.run("start").active,"explicit fresh session");
  f.location.href="http://127.0.0.1:18761/B";f.tick(400);assert(!f.hasTimer(),"route change stops");
  f=setup();f.run("start");f.wins.get("pagehide")();assert(f.run("read").reason==="DOCUMENTO ABANDONADO","pagehide");
  f=setup();f.run("start");f.listeners.get("freeze")();assert(f.run("read").reason==="SUSPENSIÓN","freeze");
  f=setup();f.run("start");f.navigator.onLine=false;f.wins.get("offline")();assert(f.run("read").reason==="SIN CONEXIÓN","offline");
  f=setup();f.run("start");f.tick(180000);assert(f.run("read").reason==="PLAZO TERMINADO","bounded lifetime");
  f=setup();f.run("start");for(let i=0;i<170;i++){f.nodes.stop=i%2?[f.el()]:[];f.tick(400)}
  assert(f.run("read").reason==="LÍMITE DE REGISTRO"&&f.run("read").trace.length===160,"bounded trace");
  f=setup();f.location.href="https://chatgpt.com/g/project-fixture/c/chat-fixture";assert(f.run("start").active,"project route");
  f=setup();f.location.href="https://chatgpt.com.evil.invalid/c/test";assert(f.run("start").error,"reject lookalike");
  return checks;
}

if(typeof module!=="undefined"&&require.main===module){const fs=require('node:fs'),path=require('node:path');console.log(runTests(fs.readFileSync(path.join(__dirname,'extension/probe.js'),'utf8'))+' assertions passed');}
