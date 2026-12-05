// Run node test-panel.cjs; no host or browser.
function panelModel(){
 const states=new Set(["READY","WAITING","AUDIT_REQUIRED","BLOCKED","ERROR","COMPLETED"]);
 function parse(raw){if(typeof raw!=="string")return null;const m=raw.trim().match(/^https:\/\/chatgpt\.com(\/(?:g\/[A-Za-z0-9_-]+\/)?c\/([A-Za-z0-9_-]+))\/?(?:[?#][^\s]*)?$/);return m?{chat:m[2],url:"https://chatgpt.com"+m[1]}:null;}
 function add(rows,name,url,message="Continuá"){const dest=parse(url);name=String(name).trim();if(!dest||!name||name.length>120||typeof message!=="string")throw Error("Indicá un nombre y la URL de un chat existente.");if(rows.some(r=>r.chat===dest.chat))throw Error("Ese chat ya está registrado.");return [...rows,{...dest,name,message}];}
 function update(rows,id,fields){if(!rows.some(r=>r.chat===id))throw Error("Chat no registrado.");const name=String(fields.name).trim();if(!name||name.length>120||typeof fields.message!=="string")throw Error("Nombre o mensaje inválido.");return rows.map(r=>r.chat===id?{...r,name,message:fields.message}:r);}
 function summarize(row,jobs){const list=jobs.filter(j=>j?.job?.chat===row.chat&&j.job.id===j.id).sort((a,b)=>{const time=v=>Number.isFinite(Date.parse(v))?Date.parse(v):-Infinity;return time(b.job.date)-time(a.job.date);});const latest=list[0],r=latest?.report,cap=r?.captured;const clean=r&&r.ambiguous===false&&r.interrupted===false&&r.gaps===0&&r.storageError===false&&!r.archived;const marker=r&&r.match===true&&r.ambiguous===false&&states.has(r.state)?r.state:"UNKNOWN";const stable=clean&&r.active===false&&r.status==="RESULTADO GUARDADO"&&cap?.match===true&&cap.ambiguous===false&&cap.state===marker&&cap.scope===true&&cap.stop===0&&cap.busy===0&&cap.block===0&&cap.correlationCandidate===true&&cap.continuityUncertain===false&&r.observedGeneration===true&&r.observedStopDisappearance===true;
 const pending=list.some(j=>j.job.mode==="send"&&(!j.report||j.report.active===true||["RESERVED","ATTEMPTED","UNCERTAIN","GENERATION_OBSERVED"].includes(j.report.delivery)));
 return {status:"UNKNOWN",last:stable?"FIN_APARENTE":r?.observedGeneration===true?"GENERACIÓN OBSERVADA":r?"SIN FIN CONFIRMADO":"SIN INFORMES",marker,receipt:r?.receipt==="MARKER_RECEIVED"?"MARKER_RECEIVED":"UNKNOWN",date:latest?.job.date||null,pending,notice:clean&&["WAITING","AUDIT_REQUIRED","BLOCKED","ERROR"].includes(marker),terminal:"UNKNOWN",autoEligible:false};}
 return {parse,add,update,summarize};
}
function testPanel(model){
 let n=0;const check=(v,m)=>{if(!v)throw Error(m);n++};const {parse,add,update,summarize}=model;
 const a="https://chatgpt.com/c/SYNTH-A",b="https://chatgpt.com/g/SYNTH-G/c/SYNTH-B";
 check(parse(a).chat==="SYNTH-A","normal");check(parse(b).chat==="SYNTH-B","project");check(parse(a+"?x=1#z").url===a,"canonical");
 for(const u of ["http://chatgpt.com/c/A","https://chatgpt.com.evil/c/A","https://evil@chatgpt.com/c/A","https://chatgpt.com/share/A","https://chatgpt.com/","javascript:alert(1)","https://chatgpt.com/c/A/other","https://chatgpt.com/c/A\nx"])check(parse(u)===null,"reject "+u);
 let rows=add([], "A",a);rows=add(rows,"B",b,"Otro mensaje");check(rows.length===2&&rows[0].message==="Continuá","add");
 try{add(rows,"duplicate",a+"?x");throw Error("not rejected")}catch(e){check(e.message.includes("registrado"),"duplicate");}
 rows=update(rows,"SYNTH-A",{name:"A2",message:"Continuar investigación"});check(rows[0].name==="A2"&&rows[1].message==="Otro mensaje","edit isolation");
 const r={active:false,status:"RESULTADO GUARDADO",match:true,state:"READY",ambiguous:false,interrupted:false,gaps:0,storageError:false,observedGeneration:true,observedStopDisappearance:true,receipt:"MARKER_RECEIVED",delivery:"MARKER_RECEIVED",captured:{state:"READY",match:true,ambiguous:false,scope:true,stop:0,busy:0,block:0,correlationCandidate:true,continuityUncertain:false}};
 const j=(chat,id,date,report)=>({id,job:{chat,id,date,mode:"send"},report});
 const ja=j("SYNTH-A","J1","2026-12-01T00:00:00Z",r),jb=j("SYNTH-B","J2","2026-12-02T00:00:00Z",{...r,state:"WAITING",captured:{...r.captured,state:"WAITING"}});
 let v=summarize(rows[0],[ja,jb]);check(v.last==="FIN_APARENTE"&&v.marker==="READY"&&v.status==="UNKNOWN"&&v.terminal==="UNKNOWN"&&!v.autoEligible,"historical not live");
 v=summarize(rows[1],[ja,jb]);check(v.notice&&v.marker==="WAITING","intervention isolated");check(!summarize(rows[0],[jb]).notice&&summarize(rows[0],[jb]).last==="SIN INFORMES","no cross chat");
 const pending=j("SYNTH-A","J3","2026-12-03T00:00:00Z",{active:true,delivery:"ATTEMPTED"});v=summarize(rows[0],[ja,pending]);check(v.pending&&v.marker==="UNKNOWN"&&v.last!=="FIN_APARENTE","new pending takes priority");
 check(summarize(rows[0],[pending,ja]).pending,"latch");
 check(summarize(rows[0],[j("SYNTH-A","J4","2026-12-04T00:00:00Z",null)]).pending,"missing report");
 for(const patch of [{archived:true},{gaps:1},{interrupted:true},{storageError:true},{ambiguous:true},{active:true},{captured:{...r.captured,continuityUncertain:true}}])check(summarize(rows[0],[j("SYNTH-A","J5","2026-12-05T00:00:00Z",{...r,...patch})]).last!=="FIN_APARENTE","uncertainty");
 check(!summarize(rows[0],[j("SYNTH-B","J5","2026-12-05T00:00:00Z",{...r,terminal:"SUCCESS",maySend:true})]).autoEligible,"no auto");
 return n;
}
console.log(testPanel(panelModel())+' assertions passed');
