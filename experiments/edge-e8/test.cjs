async function runTests(w,p,URLCtor){
  let checks=0;const assert=(v,msg)=>{if(!v)throw Error(msg);checks++};
  let active=1,t=100000,reply="ARMADO",inject=[],fail=false;
  const local={},session={};
  const tabs=new Map([[1,{id:1,url:"https://chatgpt.com/c/test-a",doc:"docA"}],[2,{id:2,url:"https://chatgpt.com/g/project-test/c/test-b",doc:"docB"}],[3,{id:3,url:"https://example.invalid/",doc:"docC"}]]);
  const area=store=>({get:async k=>({[k]:store[k]}),set:async obj=>Object.assign(store,obj),remove:async k=>delete store[k]});
  const chrome={tabs:{query:async()=>[tabs.get(active)],get:async id=>{if(!tabs.has(id))throw Error("closed");return {...tabs.get(id),active:id===active}}},
    storage:{session:area(session),local:area(local)},
    scripting:{executeScript:async x=>{inject.push(x);const tab=tabs.get(x.target.tabId);
      if(!tab||x.target.documentIds&&!x.target.documentIds.includes(tab.doc)||fail)throw Error("rejected");
      return [{documentId:tab.doc,frameId:0,result:x.func.name==="inspectRegistration"?true:reply}];}},
    runtime:{onMessage:{addListener(){}}}};
  const make=()=>new Function("chrome","URL","Date","importScripts","armProbe",w+"\nreturn {dispatch,conversationId};")(chrome,URLCtor,{now:()=>t},()=>{},()=>{});
  let api=make();
  const reg=a=>api.dispatch({type:"register",alias:a});
  const send=(a,text="test",confirmed=true)=>api.dispatch({type:"send",alias:a,text,confirmed});
  const rec=(a,confirmed=true)=>api.dispatch({type:"reconcile",alias:a,confirmed});
  assert(api.conversationId("https://chatgpt.com/g/project-test/c/test-a?x=1")==="test-a","project path");
  assert(api.conversationId("https://chatgpt.com.evil.invalid/c/test-a")===null,"wrong origin");
  assert(api.conversationId("https://chatgpt.com/")===null,"new chat");
  assert(await reg("A")==="A: REGISTRADA","register A");
  assert((await reg("B")).includes("duplicada"),"duplicate tab rejected");
  active=2;assert(await reg("B")==="B: REGISTRADA","register B");
  assert((await reg("A")).includes("duplicada"),"duplicate identity rejected");
  assert((await send("A")).includes("tercera pestaña"),"require third tab");
  active=3;assert(await send("A","x",false)==="Orden inválida.","explicit authorization");
  assert((await send("A","E8-A")).includes("A: ARMADO | Foco: CONSERVADO"),"arm A");
  assert(inject.at(-1).target.tabId===1&&inject.at(-1).target.documentIds[0]==="docA"&&inject.at(-1).args[2]==="E8-A","exact target and text");
  assert(local.e8Pending.alias==="A"&&Object.keys(local.e8Pending).length===2,"durable minimal lock");
  let n=inject.length;assert(await send("B")==="CONCILIACIÓN PENDIENTE"&&inject.length===n,"sequential lock");
  api=make();assert(await send("A")==="CONCILIACIÓN PENDIENTE","worker restart lock");
  assert((await rec("A")).includes("Todavía"),"early reconciliation rejected");
  t+=10001;
  assert((await rec("B")).includes("No hay"),"wrong destination reconciliation");
  assert((await rec("A",false)).includes("No hay"),"unconfirmed reconciliation");
  assert((await rec("A")).includes("conciliado"),"explicit reconciliation");
  assert((await send("B","E8-B")).includes("B: ARMADO")&&inject.at(-1).target.tabId===2,"B distinct");
  t+=10001;await rec("B");
  reply="NO ARMADO: hay un borrador existente";
  assert((await send("A")).includes("NO ARMADO")&&!local.e8Pending,"definite preflight rejection");
  reply="ARMADO";tabs.get(1).url="https://chatgpt.com/c/changed";n=inject.length;
  assert((await send("A")).includes("DESTINO CAMBIÓ")&&inject.length===n,"URL change no injection");
  tabs.get(1).url="https://chatgpt.com/c/test-a";tabs.get(1).doc="newDoc";
  assert((await send("A")).includes("INCIERTO")&&local.e8Pending.alias==="A","document mismatch no fallback");
  assert(await send("A")==="CONCILIACIÓN PENDIENTE","no retry");
  // Browser restart loses session registry but must retain durable uncertainty.
  for(const k of Object.keys(session))delete session[k];
  api=make();assert(await send("B")==="CONCILIACIÓN PENDIENTE","browser restart uncertainty");
  active=2;assert(await reg("B")==="CONCILIACIÓN PENDIENTE","registration cannot bypass lock");
  t+=10001;await rec("A");
  assert(await reg("B")==="B: REGISTRADA","explicit registration after reconcile");
  active=1;assert(await reg("A")==="A: REGISTRADA","re-register A");
  active=3;tabs.delete(2);
  assert((await send("B")).includes("PESTAÑA CERRADA"),"closed target");
  assert(!local.e8Pending,"closed target no lock");

for (const mode of ["missing","hidden","disabled","aria","form","enabled","composer-send-button","new-disabled","enviar-submit","enviar-disabled"]) {
let now=0, cb=null, panel=null, clicks=0;const win={addEventListener(){},removeEventListener(){}},g={},form={},other={};
class Textarea {constructor(){this.value="";this.isConnected=true;}getClientRects(){return [1]}closest(s){return s==="form"?form:null}querySelector(){return null}dispatchEvent(){}}
const ed=new Textarea();
const btn={isConnected:true,disabled:mode==="disabled"||mode==="new-disabled"||mode==="enviar-disabled",getClientRects:()=>mode==="hidden"?[]:[1],closest:s=>s==="form"?(mode==="form"?other:form):null,matches:()=>false,getAttribute:()=>mode==="aria"?"true":null,click:()=>{clicks++;ed.value=""}};
const doc={visibilityState:"hidden",querySelectorAll:s=>s.startsWith("#prompt-textarea")?[ed]:s.startsWith("button#composer")?(mode==="missing"?[]:((mode==="composer-send-button"||mode==="new-disabled")&&!s.includes('button[data-testid="composer-send-button"]'))?[]:((mode==="enviar-submit"||mode==="enviar-disabled")&&!s.includes('button[type="submit"][aria-label="Enviar"]'))?[]:[btn]):[],createElement:()=>({style:{},setAttribute(){},remove(){}}),body:{append:x=>{panel=x}},getElementById:()=>panel,addEventListener(){},removeEventListener(){}};
const loc={href:"https://chatgpt.com/c/test"},nav={onLine:true};
const arm=new Function("document","location","navigator","HTMLTextAreaElement","getComputedStyle","Event","window","globalThis","Date","performance","setInterval","clearInterval",p+"\nreturn armProbe;")(doc,loc,nav,Textarea,()=>({visibility:"visible"}),class {},win,g,{now:()=>100000+now},{now:()=>now},fn=>{cb=fn;return 1},()=>{cb=null});
assert(arm(loc.href,500,"A",102000)==="ARMADO",mode+" arm");assert(arm(loc.href,500,"B",102000)==="ORDEN EN CURSO",mode+" overlapping");now=500;cb();
const expected={missing:"ningún botón",hidden:"no visible",disabled:"disabled",aria:"aria-disabled",form:"otro formulario",enabled:"INTENTO ÚNICO","composer-send-button":"INTENTO ÚNICO","new-disabled":"disabled","enviar-submit":"INTENTO ÚNICO","enviar-disabled":"disabled"}[mode];assert(panel.textContent.includes(expected)&&clicks===((mode==="enabled"||mode==="composer-send-button"||mode==="enviar-submit")?1:0),mode+" result");ed.value="";assert(arm(loc.href,500,"B",102000)==="ARMADO",mode+" repeat");now=1000;cb();assert(clicks===((mode==="enabled"||mode==="composer-send-button"||mode==="enviar-submit")?2:0),mode+" repeat result");
now=1500;doc.visibilityState="visible";ed.value="";assert(arm(loc.href,500,"C",104000).startsWith("NO ARMADO:"),mode+" visible rejects");
}
return checks;
}
const fs=require('node:fs'),path=require('node:path');
runTests(fs.readFileSync(path.join(__dirname,'extension/worker.js'),'utf8'),fs.readFileSync(path.join(__dirname,'extension/probe.js'),'utf8'),URL).then(n=>console.log(n+' assertions passed')).catch(e=>{console.error(e);process.exitCode=1});
