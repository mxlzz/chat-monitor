async function runTests(w,p,URLCtor) {
let checks=0; const assert=(v,msg)=>{if(!v)throw Error(msg);checks++};
let t=100000, lease=0, injections=[], outcome="ARMADO", tab={id:1,url:"https://chatgpt.com/c/example"};
const chrome={tabs:{query:async()=>[tab]},storage:{session:{get:async()=>({leaseUntil:lease}),set:async x=>{lease=x.leaseUntil},remove:async()=>{lease=0}}},scripting:{executeScript:async x=>{injections.push(x);return [{result:outcome}]}},runtime:{onMessage:{addListener(){}}}};
const make=()=>new Function("chrome","Date","URL","importScripts","armProbe",w+"\nreturn armOnce;")(chrome,{now:()=>t},URLCtor,()=>{},()=>{});
let run=make();assert((await run("primero")).status==="ARMADO","first");assert(injections.length===1&&injections[0].args[3]===107500,"deadline");assert((await run("segundo")).status.startsWith("NO ARMADO:"),"overlap");run=make();assert((await run("reinicio")).status.startsWith("NO ARMADO:"),"worker restart");t+=10001;assert((await run("segundo")).status==="ARMADO"&&injections.length===2,"reuse");t+=10001;outcome="NO ARMADO: hay un borrador existente";assert((await run("tercero")).status.startsWith("NO ARMADO:")&&lease===0,"definite rejection releases");outcome="ARMADO";assert((await run("cuarto")).status==="ARMADO","reuse after rejection");t+=10001;tab={id:1,url:"https://example.com/"};assert((await run("otro")).status.startsWith("NO ARMADO:")&&injections.length===4,"origin");tab={id:1,url:"https://chatgpt.com/c/example"};outcome=undefined;assert((await run("incierto")).status.includes("INCIERTO")&&lease>t,"uncertain protected");assert((await run("otro")).status.startsWith("NO ARMADO:"),"uncertain no overlap");assert((await run(" ")).status.startsWith("NO ARMADO:"),"empty");
for (const mode of ["missing","hidden","disabled","aria","form","enabled"]) {
let now=0, cb=null, panel=null, clicks=0;const win={addEventListener(){},removeEventListener(){}},g={},form={},other={};
class Textarea {constructor(){this.value="";this.isConnected=true;}getClientRects(){return [1]}closest(s){return s==="form"?form:null}querySelector(){return null}dispatchEvent(){}}
const ed=new Textarea();
const btn={isConnected:true,disabled:mode==="disabled",getClientRects:()=>mode==="hidden"?[]:[1],closest:s=>s==="form"?(mode==="form"?other:form):null,matches:()=>false,getAttribute:()=>mode==="aria"?"true":null,click:()=>{clicks++;ed.value=""}};
const doc={visibilityState:"visible",querySelectorAll:s=>s.startsWith("#prompt-textarea")?[ed]:s.startsWith("button#composer")?(mode==="missing"?[]:[btn]):[],createElement:()=>({style:{},setAttribute(){},remove(){}}),body:{append:x=>{panel=x}},getElementById:()=>panel,addEventListener(){},removeEventListener(){}};
const loc={href:"https://chatgpt.com/c/test"},nav={onLine:true};
const arm=new Function("document","location","navigator","HTMLTextAreaElement","getComputedStyle","Event","window","globalThis","Date","performance","setInterval","clearInterval",p+"\nreturn armProbe;")(doc,loc,nav,Textarea,()=>({visibility:"visible"}),class {},win,g,{now:()=>100000+now},{now:()=>now},fn=>{cb=fn;return 1},()=>{cb=null});
assert(arm(loc.href,500,"A",102000)==="ARMADO",mode+" arm");assert(arm(loc.href,500,"B",102000)==="ORDEN EN CURSO",mode+" overlapping");now=500;cb();
const expected={missing:"ningún botón",hidden:"no visible",disabled:"disabled",aria:"aria-disabled",form:"otro formulario",enabled:"INTENTO ÚNICO"}[mode];assert(panel.textContent.includes(expected)&&clicks===(mode==="enabled"?1:0),mode+" result");ed.value="";assert(arm(loc.href,500,"B",102000)==="ARMADO",mode+" repeat");now=1000;cb();assert(clicks===(mode==="enabled"?2:0),mode+" repeat result");
}
return checks;
}
const fs=require("node:fs"),path=require("node:path");
runTests(fs.readFileSync(path.join(__dirname,"extension/worker.js"),"utf8"),fs.readFileSync(path.join(__dirname,"extension/probe.js"),"utf8"),URL).then(n=>console.log(n+" assertions passed")).catch(e=>{console.error(e);process.exitCode=1});
