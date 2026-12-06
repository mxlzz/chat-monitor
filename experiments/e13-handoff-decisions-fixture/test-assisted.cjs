"use strict";
const {initialCard,assistedRoute,assistedTransition,assistedJournal,assistedView}=require("./assisted.js");
async function testAssisted(initialCard,assistedRoute,assistedTransition,assistedJournal,assistedView){
 let count=0;const a=(v,msg)=>{if(!v)throw Error(msg);count++};
 const init=()=>initialCard({id:"card-A",alias:"Research",url:"https://chatgpt.com/g/project-A/c/chat-A",remaining:3,checkpoint:"commit-A",turn:"turn-A"});
 const good={confirmed:true,chat:"chat-A",turn:"turn-A",quota:false,nativeGate:false,deliveryUncertain:false};
 const hand={...good,type:"prepare-handoff",id:"H",checkpoint:"commit-A",checkpointVerified:true,originStopped:true,seed:"Continue from repository"};
 const handIntent={...good,type:"mark-handoff-intent",id:"H",project:"project-A",checkpoint:"commit-A",checkpointVerified:true};
 const attach={type:"attach-successor",confirmed:true,id:"H",url:"https://chatgpt.com/g/project-A/c/chat-B",checkpoint:"commit-A",checkpointVerified:true,registered:true,seedDelivered:true,deliveryUncertain:false,newTurn:"turn-B"};
 const req={...good,type:"request",id:"R",summary:"Review synthetic test",reply:"Approve the bounded test",severity:"normal"};
 const go=(s,e)=>{const r=assistedTransition(s,e);a(r.ok,e.type+" "+r.reason);return r.card};
 const no=(s,e)=>{const before=JSON.stringify(s),r=assistedTransition(s,e);a(!r.ok&&JSON.stringify(r.card)===before&&JSON.stringify(s)===before,"must reject "+e.type)};
 for(const url of ["https://chatgpt.com/c/chat-A","https://evil.test/g/project-A/c/chat-A","https://chatgpt.com/g/project-A","https://chatgpt.com/g/project-A/c/chat-A/extra","https://chatgpt.com.evil.test/g/project-A/c/chat-A"])a(!assistedRoute(url),url);
 a(assistedRoute("https://chatgpt.com/g/project-A/c/chat-A?x=1").project==="project-A","project route");
 let s=init();s=go(s,req);no(s,req);no(s,{...hand,quota:true});no(s,{...hand,checkpointVerified:false});no(s,{...hand,deliveryUncertain:true});no(s,{...hand,originStopped:false});
 const h=go(s,hand);no(h,hand);no(h,{...attach,url:"https://chatgpt.com/g/other/c/chat-B"});no(h,{...attach,url:s.url});no(h,{...attach,seedDelivered:false});no(h,{...attach,registered:false});no(h,{...attach,deliveryUncertain:true});no(h,{...attach,checkpoint:"other"});
 no(h,attach);no(h,{...handIntent,project:"other"});no(h,{...handIntent,quota:true});const hs=go(h,handIntent);a(hs.remaining===2,"seed reservation once");no(hs,handIntent);no(hs,{type:"cancel",confirmed:true,id:"H",noExternalEffect:true});no(hs,{...attach,url:"https://chatgpt.com/g/other/c/chat-B"});no(hs,{...attach,seedDelivered:false});no(hs,{...attach,registered:false});no(hs,{...attach,deliveryUncertain:true});const next=go(hs,attach);a(next.id===s.id&&next.alias===s.alias&&next.chat==="chat-B"&&next.history[0].chat==="chat-A"&&next.remaining===2,"same card");a(next.requests[0].status==="historical"&&!assistedView(next).pending.length,"archive");no(next,attach);
 const t=go(s,{type:"observe-turn",confirmed:true,chat:s.chat,turn:"turn-A2"});a(t.requests[0].status==="historical","turn expiry");
 const decision={...good,type:"prepare-decision",id:"D",request:"R",choice:"approve",preview:JSON.stringify(s.requests[0]),reply:req.reply};
 no(s,{...decision,preview:"wrong"});no(s,{...decision,reply:"wrong"});no(t,decision);
 const d=go(s,decision);no(d,hand);no(d,{type:"cancel",confirmed:true,id:"D",noExternalEffect:false});
 const intent={...good,type:"mark-intent",id:"D",generating:false};
 no(d,{...intent,generating:true});no(d,{...intent,nativeGate:true});no(d,{...intent,quota:true});const u=go(d,intent);a(u.remaining===2,"budget charged once");no(u,intent);no(u,{type:"cancel",confirmed:true,id:"D",noExternalEffect:true});no(u,hand);
 const ack={type:"decision-confirmed",confirmed:true,id:"D",chat:"chat-A",reply:req.reply,delivered:true,deliveryUncertain:false};
 no(u,{...ack,reply:"wrong"});no(u,{...ack,deliveryUncertain:true});const done=go(u,ack);a(done.requests[0].status==="operator-confirmed"&&done.remaining===2,"confirmed manually");no(done,decision);
 const cancelled=go(d,{type:"cancel",confirmed:true,id:"D",noExternalEffect:true});a(cancelled.paused&&cancelled.remaining===3,"cancel");
 const resumed=go(cancelled,{type:"resume",confirmed:true});no(resumed,decision);
 const r=go(s,{type:"repo",confirmed:true,snapshot:{repo:"synthetic/repo",ref:"main",revision:"a".repeat(40),task:"T1",status:"waiting",change:"Synthetic change"}});
 a(r.repo.source==="manual"&&r.requests[0].status==="pending"&&!r.op,"information only");
 let disk=init(),queue=Promise.resolve(),fail=false,uncertain=false;
 const copy=v=>JSON.parse(JSON.stringify(v));
 const adapter={exclusive:(key,fn)=>{const p=queue.then(fn);queue=p.catch(()=>{});return p;},read:async()=>copy(disk),write:async(k,v)=>{if(fail)throw Error("write failure");disk=copy(v);if(uncertain)throw Error("ack lost");}};
 let journal=assistedJournal(adapter,"synthetic");const results=await Promise.all([journal.apply(0,hand),journal.apply(0,hand)]);a(results.filter(x=>x.ok).length===1,"single writer");a(disk.revision===1&&disk.op.id==="H","durable reservation");
 journal=assistedJournal(adapter,"synthetic");a((await journal.read()).op.id==="H","restart");
 a((await journal.apply(1,handIntent)).ok,"seed intent durable");fail=true;try{await journal.apply(2,attach);throw Error("expected failure");}catch(e){a(e.message==="write failure","storage failure");}
 a(disk.chat==="chat-A"&&disk.remaining===2&&disk.revision===2,"unchanged failed write");
 fail=false;uncertain=true;try{await journal.apply(2,attach);throw Error("expected lost ack");}catch(e){a(e.message==="ack lost","lost ack");}
 a(disk.chat==="chat-B"&&disk.revision===3&&disk.remaining===2,"commit may have succeeded");
 a(!(await journal.apply(2,attach)).ok,"no repeat after lost ack");a((await journal.read()).history.length===1,"one predecessor");
 return count;
}
testAssisted(initialCard,assistedRoute,assistedTransition,assistedJournal,assistedView).then(n=>console.log(n+" assisted assertions passed"),e=>{console.error(e);process.exitCode=1;});
