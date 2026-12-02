function runTests(source){
let n=0;const ok=(x,m)=>{if(!x)throw Error(m);n++};
let now=0,timer,root,scopeReads=0,allQueries=[],listeners={},wlisteners={};
const location={href:"http://127.0.0.1:18761/A"},navigator={onLine:true},g={};
function node(attrs={},tag="BUTTON",hidden=false){
  const x={tagName:tag,isConnected:true,disabled:false,getClientRects:()=>hidden?[]:[1],
    getAttribute:k=>attrs[k]??null,matches:()=>false,closest:s=>s.startsWith("form,")?root:s==='button,[role="button"]'?x:null,
    get textContent(){throw Error("forbidden text read")},get innerHTML(){throw Error("forbidden HTML read")},get value(){throw Error("forbidden value read")}};
  return x;
}
const editor=node({},"TEXTAREA"),send=node({id:"composer-submit-button","aria-label":"Enviar",type:"submit"}),stop=node({id:"composer-stop-button","aria-label":"Detener",type:"button"}),privateNode=node({id:"personal-name-button","data-testid":"private-12345","aria-label":"PRIVATE MESSAGE"}),hidden=node({id:"stop-button"},"BUTTON",true);
let children=[send,privateNode,hidden],unsafe=false,none=false,extraEditor=false;
root=Object.assign(node({},"FORM"),{closest:()=>null,querySelector:()=>unsafe?{}:null,querySelectorAll:s=>{scopeReads++;if(s!=='button,[role="button"]')throw Error("unexpected scoped query");return children},contains:x=>children.includes(x)});
const doc={visibilityState:"visible",querySelectorAll:s=>{allQueries.push(s);if(s.startsWith("#prompt-textarea"))return none?[]:extraEditor?[editor,editor]:[editor];if(s.startsWith("button#composer"))return children.includes(send)?[send]:[];return []},addEventListener:(k,f)=>listeners[k]=f,removeEventListener:k=>delete listeners[k]};
const win={addEventListener:(k,f)=>wlisteners[k]=f,removeEventListener:k=>delete wlisteners[k]};
const obs=new Function("globalThis","location","navigator","document","window","Date","performance","getComputedStyle","setInterval","clearInterval",source+"\nreturn observe;")(g,location,navigator,doc,win,{now:()=>100000+now},{now:()=>now},()=>({visibility:"visible"}),fn=>{timer=fn;return 1},()=>{timer=null});
const run=a=>obs(a,location.href),tick=()=>{now+=200;timer?.()},last=()=>run("read").trace.filter(x=>x.kind==="CONTROLES").at(-1);
let result=run("start");ok(result.active,"start");let row=last();ok(row.scope==="COMPOSITOR"&&row.buttons.length===2,"scoped and visible");ok(row.buttons[0].id==="composer-submit-button"&&row.buttons[0].label==="enviar","known tokens");ok(row.buttons[1].id==="[otro]"&&row.buttons[1].testid==="[otro]"&&row.buttons[1].label==="[otro]","redaction");ok(!JSON.stringify(row).includes("PRIVATE")&&!JSON.stringify(row).includes("personal-name"),"no private attributes");
children=[stop,privateNode];tick();row=last();ok(row.buttons[0].id==="composer-stop-button"&&row.buttons[0].label==="detener","unknown stop selector discovered");ok(row.stop===0,"not falsely recognized");
const target={closest:s=>s==='button,[role="button"]'?stop:null};
listeners.click({isTrusted:false,target});ok(!run("read").trace.some(x=>x.kind==="CONTROL_MANUAL"),"synthetic ignored");
listeners.click({isTrusted:true,target});ok(run("read").trace.at(-1).kind==="CONTROL_MANUAL"&&run("read").trace.at(-1).control.id==="composer-stop-button","manual marker");
listeners.click({isTrusted:true,target:{closest:s=>s==='button,[role="button"]'?send:null}});ok(run("read").trace.filter(x=>x.kind==="CONTROL_MANUAL").length===1,"outside excluded");
unsafe=true;let before=scopeReads;tick();row=last();ok(row.scope==="NO_ACOTADO"&&row.buttons.length===0&&scopeReads===before,"unsafe root");unsafe=false;
extraEditor=true;tick();ok(last().scope==="NO_ACOTADO","ambiguous editor");extraEditor=false;none=true;tick();ok(last().scope==="NO_ACOTADO","missing editor");none=false;
children=Array(41).fill(send);tick();ok(last().scope==="EXCESO_DE_CONTROLES"&&last().buttons.length===0,"bounded");
ok(!allQueries.includes('button,[role="button"]'),"no global inventory");
result=run("stop");ok(!result.active&&!timer&&Object.keys(listeners).length===0,"cleanup");ok(result.conclusion.includes("UNKNOWN"),"no terminal inference");
return n;
}

if(typeof module!=="undefined"&&require.main===module){const fs=require('node:fs'),path=require('node:path');console.log(runTests(fs.readFileSync(path.join(__dirname,'extension/probe.js'),'utf8'))+' assertions passed');}
