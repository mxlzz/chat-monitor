"use strict";
const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),http=require("node:http"),{spawn}=require("node:child_process");
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"cm-assisted-")),profile=path.join(tmp,"profile");
const files=new Set(["assisted.html","assisted.js","assisted-ui.js"]);
const server=http.createServer((req,res)=>{const file=req.url.split("?")[0].slice(1);if(!files.has(file)){res.writeHead(404).end();return;}res.writeHead(200,{"Content-Type":file.endsWith(".html")?"text/html; charset=utf-8":"application/javascript; charset=utf-8","Cache-Control":"no-store"});res.end(fs.readFileSync(path.join(__dirname,file)));});
const delay=ms=>new Promise(r=>setTimeout(r,ms));let browser;
async function until(fn,label,ms=10000){const end=Date.now()+ms;let last;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch(e){last=e;}await delay(100);}throw Error("Timeout: "+label+(last?" · "+last.message:""));}
async function client(url){const ws=new WebSocket(url);await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});let n=0;const pending=new Map();ws.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}});return {call(method,params={}){return new Promise((resolve,reject)=>{const id=++n;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});},close:()=>ws.close()};}
async function main(){await new Promise(r=>server.listen(0,"127.0.0.1",r));const url="http://127.0.0.1:"+server.address().port+"/assisted.html";
 browser=spawn(process.env.CHROMIUM_BIN||"chromium",["--headless=new","--no-sandbox","--disable-dev-shm-usage","--disable-background-networking","--no-first-run","--disable-default-apps","--disable-sync","--remote-debugging-address=127.0.0.1","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:["ignore","ignore","pipe"]});
 let errors="";browser.stderr.on("data",b=>{errors=(errors+b.toString()).slice(-3000);});browser.on("error",e=>{errors=e.message;});
 let port;try{port=await until(()=>{if(browser.exitCode!==null)throw Error("Browser exited "+browser.exitCode);const f=path.join(profile,"DevToolsActivePort");return fs.existsSync(f)&&Number(fs.readFileSync(f,"utf8").split("\n")[0]);},"DevTools",45000);}catch(e){throw Error(e.message+" · Chromium stderr: "+errors);}
 const clients=[];
 async function page(){const target=await (await fetch("http://127.0.0.1:"+port+"/json/new?about:blank",{method:"PUT"})).json(),c=await client(target.webSocketDebuggerUrl);clients.push(c);await c.call("Page.enable");await c.call("Page.addScriptToEvaluateOnNewDocument",{source:"window.confirm=()=>true;"});await c.call("Page.navigate",{url});return {c,eval:async expression=>{const r=await c.call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error("Evaluation failed: "+expression);return r.result.value;}};}
 let n=0;const check=(v,m)=>{if(!v)throw Error(m);n++;};
 try{const a=await page(),b=await page();const ready=p=>until(()=>p.eval("document.getElementById('summary')?.textContent.includes('chat-A')"),"boot");
 await Promise.all([ready(a),ready(b)]);
 const click=(p,id)=>p.eval("document.getElementById("+JSON.stringify(id)+").click();true");
 const text=(p,id)=>p.eval("document.getElementById("+JSON.stringify(id)+").textContent");
 const waitText=(p,id,s)=>until(async()=>String(await text(p,id)).includes(s),id+" "+s);
 const value=(p,id,v)=>p.eval("document.getElementById("+JSON.stringify(id)+").value="+JSON.stringify(v));
 const checked=(p,id)=>p.eval("document.getElementById("+JSON.stringify(id)+").checked=true");
 await Promise.all([click(a,"prepare"),click(b,"prepare")]);await until(async()=>String(await text(a,"operation")).includes("handoff")&&String(await text(b,"operation")).includes("handoff"),"both see reservation");
 check([await text(a,"error"),await text(b,"error")].filter(x=>x.includes("Stale")).length===1,"stale concurrent view");
 await click(a,"refresh");await click(b,"refresh");await delay(150);
 await click(a,"seedIntent");await waitText(a,"operation","manual-seed-uncertain");await waitText(a,"summary","5 turnos");check(true,"intent persisted");
 await a.c.call("Page.reload");await waitText(a,"operation","manual-seed-uncertain");check(String(await text(a,"summary")).includes("5 turnos"),"reload retains intent");
 await checked(a,"verifiedSuccessor");await value(a,"successor","https://chatgpt.com/g/other/c/chat-B");await click(a,"attach");await waitText(a,"error","Successor not established");check(String(await text(a,"summary")).includes("chat-A"),"wrong project");
 await value(a,"successor","https://chatgpt.com/g/project-A/c/chat-B");await click(a,"attach");await waitText(a,"summary","chat-B");check(String(await text(a,"history")).includes("chat-A")&&String(await text(a,"summary")).includes("5 turnos"),"handoff no double budget");
 await click(b,"refresh");await waitText(b,"summary","chat-B");check(true,"other view reflects successor");
 await click(a,"import");await waitText(a,"requests","Preparar aprobación");await a.eval("document.querySelector('#requests button').click();true");await waitText(a,"operation","decision");
 await click(a,"intent");await waitText(a,"operation","manual-delivery-uncertain");await waitText(a,"summary","4 turnos");await checked(a,"verifiedDelivery");await click(a,"ack");await waitText(a,"requests","operator-confirmed");check(String(await text(a,"summary")).includes("4 turnos"),"manual decision");
 await click(a,"repoImport");await waitText(a,"repoView","synthetic/repo");check(String(await text(a,"operation")).includes("Sin operación"),"repo information only");
 console.log(n+" actual isolated browser assertions passed");
 }finally{clients.forEach(c=>c.close());}}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{browser?.kill();server.close();setTimeout(()=>{try{fs.rmSync(tmp,{recursive:true,force:true});}catch{}},500);});
