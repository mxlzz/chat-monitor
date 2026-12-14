// Popup behavior with DOM/browser mocks, no real host.
async function verifyPopup(profileSource,popupSource){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
 class El{constructor(tag){this.tagName=tag;this.children=[];this.value="";this.textContent="";this.disabled=false;}append(x){this.children.push(x);if(this.children.length===1)this.value=x.value;}replaceChildren(){this.children=[];}focus(){}select(){}}
 const ids=["alias","target","open","refresh","message","send","summary","notice","observe","stop","reconcile","expected","cfg","save","restoreSaved","challenge","report","copy","forget","register","latest","pilotStart","budgetMode","pilotPause","pilotStatus","pilotPauseAll","delay","limit","rename","renameName","openPanel","addProtocol","overviewRefresh","overviewCount","overviewCards","seedMessage","periodEvery","periodMessage","seedProtocol","generalNews","newsTitle","newsReport","projectName","createProject","projectHistory","ackNews","alertsCount","alertsList","ackAlerts","reconnectAll","enableNotifications","disableNotifications","storageUsage","historyChat","historyProject","historyBefore","historyPreview","historyRows","historySummary","historyExport","historyDelete","historyFinish","historyAuto","historyKeep","historySavePolicy"];const els=Object.fromEntries(ids.map(k=>[k,new El(k)]));
 const descendants=e=>[e,...e.children.flatMap(descendants)];const document={getElementById:k=>els[k],createElement:k=>new El(k),createTextNode:s=>{const n=new El("#text");n.textContent=s;return n;},querySelectorAll:()=>Object.values(els).flatMap(descendants)};for(const [id,el] of Object.entries(els))el.id=id;
 const g={};new Function("globalThis",profileSource)(g);
 let tab={id:1,url:"https://fixture.invalid/c/A"};const rows=[],calls=[],opened=[];let projectState=g.CMF4.projects.empty(),newsRead=false,alertRead=false,permissionRequests=0,permissionRemovals=0,reviewPending=1;let clip="",confirmed=true,registerReply="normal",blockOpen=null;let historyPending=true,historyPolicy={enabled:false,keepPerChat:null};const historyRows=[{id:"OBS01",chat:"A",alias:"Chat A",project:"P",projectName:"Project",date:"2026-01-01T00:00:00Z",delivery:"MARKER_RECEIVED",bytes:1500,eligible:true,signature:"one"},{id:"OBS02",chat:"B",alias:"Chat B",project:null,projectName:"Sin proyecto",date:"2026-01-02T00:00:00Z",delivery:"UNCERTAIN",bytes:500,eligible:false,reason:"ENTREGA NO RESUELTA",signature:"two"}];
 const chrome={permissions:{request:async p=>{permissionRequests++;return p.permissions[0]==='notifications';},remove:async()=>{permissionRemovals++;return true;}},storage:{local:{QUOTA_BYTES:10485760,getBytesInUse:async()=>2097152}},tabs:{query:async()=>[tab],create:async x=>{opened.push(x.url);if(blockOpen)await blockOpen;}},runtime:{getURL:p=>'chrome-extension://fixture/'+p,sendMessage:async m=>{calls.push(m);if(m.type==="listTargets")return {targets:rows.map(r=>({...r}))};
 if(m.type==='historyPreview')return {entries:historyRows.filter(x=>(!m.chat||x.chat===m.chat)&&(!m.project||x.project===m.project)&&(!m.before||Date.parse(x.date)<Date.parse(m.before))),pending:historyPending,policy:historyPolicy};
 if(m.type==='historyExport')return {export:{format:1,records:historyRows.filter(x=>!m.chat||x.chat===m.chat)}};
 if(m.type==='historyDelete'){for(const x of m.items){const i=historyRows.findIndex(y=>y.id===x.id&&y.signature===x.signature&&y.eligible);if(i>=0)historyRows.splice(i,1);}return {status:'HISTORIAL ELIMINADO'};}
 if(m.type==='historyFinishCleanup'){historyPending=false;return {status:'HISTORIAL ELIMINADO'};}
 if(m.type==='historySavePolicy'){historyPolicy={enabled:m.enabled,keepPerChat:m.keepPerChat||historyPolicy.keepPerChat};return {status:'POLÍTICA GUARDADA'};}
 const row=rows.find(r=>r.alias===m.alias);
 if(m.type==='reconnectTarget')return {status:'RECONECTADO; REVISÁ EL CHAT ANTES DE REANUDAR'};
 if(m.type==='reconnectAll')return {results:rows.map(x=>({chat:x.chat,alias:x.alias,status:'CONEXIÓN VERIFICADA'}))};
 if(m.type==='focusPanel'){opened.push('chrome-extension://fixture/monitor.html?panel=1');if(blockOpen)await blockOpen;return {ok:true,status:'PANEL ABIERTO'};}if(m.type==='openTarget'){if(row)opened.push(row.url);return {status:'PESTAÑA EXISTENTE ABIERTA'};}
 if(m.type==='reviewState')return {pending:reviewPending,sessionActive:false};
 if(m.type==='reconcileTarget'){reviewPending=0;return {status:'ENTREGA CONCILIADA'};}
 if(m.type==='listProjects')return {projects:projectState};
 if(m.type==='listAlerts')return {entries:rows.filter(x=>x.chat==='F').map(x=>({chat:x.chat,alias:x.alias,kind:'WAITING',reason:'RESULTADO GUARDADO',signature:'test-alert',read:alertRead}))};
 if(m.type==='ackAlerts'){alertRead=true;return {status:'AVISOS REVISADOS'};}
 if(m.type==='ackNews'){newsRead=true;return {status:'NOVEDADES REVISADAS'};}
 if(m.type==='createProject'){projectState=g.CMF4.projects.addProject(projectState,'P',m.name);return {status:'PROYECTO CREADO'};}
 if(m.type==='replaceProjectChat'){const next=rows.find(x=>x.chat===m.newChat);projectState=g.CMF4.projects.replace(projectState,m.chat,m.newChat,rows.map(x=>x.chat),true,true);projectState.links.find(x=>x.chat===m.chat).label=row.alias;Object.assign(next,g.CMF4.projects.inheritedSettings({...row,auto:row.auto||{delayMs:10000,limit:2}}));rows.splice(rows.indexOf(row),1);return {status:'CONVERSACIÓN REEMPLAZADA'};}
 if(m.type==='attachProject'){projectState=g.CMF4.projects.attach(projectState,m.projectId,m.chat,rows.map(x=>x.chat));return {status:'CONVERSACIÓN VINCULADA'};}
 if(m.type==='targetNews'||m.type==='generalNews'){const scope=m.type==='targetNews'?[row]:rows;return {entries:scope.map(x=>{const link=projectState.links.find(l=>l.chat===x.chat),p=projectState.projects.find(p=>p.id===link?.projectId);return {id:'job-'+x.chat,signature:'test-news',read:newsRead,chat:x.chat,alias:x.alias,projectId:p?.id||null,projectName:p?.name||'Sin proyecto',date:'2026-01-01T00:00:00Z',marker:'WAITING',status:'RESULTADO GUARDADO',delivery:'MARKER_RECEIVED'};})};}

 if(m.type==="registerTarget"){if(registerReply==="missing")return undefined;if(registerReply==="denied")return {status:"DESTINO NO DISPONIBLE"};if(row)return {status:"REGISTRADA"};rows.push({alias:m.alias,url:m.url,chat:m.url.split("/").at(-1),message:"Continuá",expected:"READY",cfg:{base:"auto"},registered:true});return {status:"REGISTRADA"};}
 if(m.type==="saveTarget"){Object.assign(row,{message:m.text,expected:m.expected,cfg:m.cfg,...(m.auto?{auto:m.auto}:{})});return {status:"AJUSTES GUARDADOS"};}
 if(m.type==='renameTarget'){row.alias=m.name;return {status:'NOMBRE ACTUALIZADO'};}if(m.type==='pilotStatus')return {sessions:rows.filter(r=>r.chat==='F').map(r=>({chat:r.chat,alias:r.alias,status:'WATCHING',active:true,attempt:1,limit:7}))};
 if(m.type==="pilotStart"||m.type==="sendTarget"||m.type==="observeTarget")return {job:{challenge:"SYNTH0000000000000000"},report:{status:"OBSERVANDO",active:true,observedGeneration:true,delivery:"GENERATION_OBSERVED",terminal:"UNKNOWN",maySend:false}};
 if(m.type==="latestTarget")return {job:{date:'2026-01-01T00:00:00Z'},report:{status:"RESULTADO GUARDADO",archived:true,active:false,state:"WAITING",terminal:"UNKNOWN"}};
 if(m.type==="forgetTarget"){rows.splice(rows.indexOf(row),1);return {status:"ACCESO RETIRADO"};}
 return {status:m.type,active:false,terminal:"UNKNOWN"};}}};
 const navigator={clipboard:{writeText:async s=>{clip=s;}}};
 const savedDrafts=new Map(),localStorage={getItem:k=>savedDrafts.get(k)??null,setItem:(k,v)=>savedDrafts.set(k,String(v)),removeItem:k=>savedDrafts.delete(k)};
 const downloads=[];const fixtureUrl={createObjectURL:b=>{downloads.push(b);return "blob:fixture";},revokeObjectURL(){}};class FixtureBlob{constructor(parts){this.parts=parts;}};El.prototype.click=function(){};const reopen=()=>new Function("chrome","document","navigator","confirm","CMF4","localStorage","URL","Blob","setTimeout",popupSource)(chrome,document,navigator,()=>confirmed,g.CMF4,localStorage,fixtureUrl,FixtureBlob,()=>0);reopen();
 for(let i=0;i<12;i++)await Promise.resolve();
 ok(calls[0].type==="listTargets"&&!calls.some(x=>x.type==="sendTarget"),"no automatic action");
 els.alias.value="A";registerReply="missing";await els.register.onclick();ok(els.notice.textContent.includes("no respondió")&&rows.length===0,"missing worker reply visible");
 registerReply="denied";await els.register.onclick();ok(els.notice.textContent==="DESTINO NO DISPONIBLE","registration failure visible");
 registerReply="normal";await els.register.onclick();ok(rows[0].alias==="A"&&els.target.value==="A","register A");
 els.alias.value="";await els.register.onclick();ok(els.alias.value==="A"&&rows.length===1&&els.notice.textContent==="Destino registrado: A","blank alias reconnects exact chat");
 els.alias.value="B";await els.register.onclick();ok(els.notice.textContent.includes("ya tiene el alias A")&&rows.length===1,"existing alias feedback");
 tab={id:2,url:"https://fixture.invalid/g/P/c/B"};els.alias.value="B";await els.register.onclick();ok(rows.length===2&&els.target.value==="B","register project B");
 els.target.value="A";await els.target.onchange();els.message.value="  texto A\\n";els.expected.value="WAITING";
 const sendCount=calls.filter(x=>x.type==="sendTarget").length;
 await els.send.onclick();const sent=calls.filter(x=>x.type==="sendTarget");
 ok(sent.length===sendCount+1&&sent.at(-1).alias==="A"&&sent.at(-1).chat==="A"&&sent.at(-1).text==="  texto A\\n"&&sent.at(-1).explicit===true,"explicit exact destination and text");
 ok(opened.length===0,"send does not open or focus");
 ok(els.summary.textContent.includes("Finalización: no certificada"),"unknown terminal displayed");
 await els.target.onchange();await els.latest.onclick();ok(els.summary.textContent.startsWith("Informe histórico"),"history display");
 await els.copy.onclick();ok(JSON.parse(clip).archived===true,"copy historical report");
 await els.observe.onclick();ok(calls.at(-1).type==="observeTarget","observe without send");
 await els.stop.onclick();ok(calls.at(-1).type==="stopTarget","stop observer");
 confirmed=false;let before=calls.length;await els.reconcile.onclick();ok(calls.length===before,"reconcile canceled");
 confirmed=true;await els.reconcile.onclick();ok(calls.some(x=>x.type==="reconcileTarget"&&x.humanVerified),"explicit reconcile");ok(els.reconcile.hidden===true,"resolved reconciliation hidden");ok(els.storageUsage.textContent.includes("20%"),"real storage usage shown");
 await els.open.onclick();ok(opened.at(-1)==="https://fixture.invalid/c/A"&&calls.at(-1).type==="openTarget"&&calls.at(-1).explicit,"explicit open routed through shared worker");
 await els.forget.onclick();ok(rows.length===1&&rows[0].alias==="B","remove access only");
 ok(calls.filter(x=>x.type==="sendTarget").length===1,"no auto send");
 els.message.value="Test [[CM:READY:{{CM_NONCE}}]]";els.periodEvery.value='3';els.periodMessage.value='Audit fixture';els.periodEvery.oninput();confirmed=false;let pcount=calls.filter(x=>x.type==="pilotStart").length;
 await els.pilotStart.onclick();ok(calls.filter(x=>x.type==="pilotStart").length===pcount,"pilot confirmation required");
 confirmed=true;await els.pilotStart.onclick();const start=calls.findLast(x=>x.type==="pilotStart");ok(start?.supervised===true&&start.explicit===true&&start.alias==="B"&&start.auto.delayMs===10000&&start.auto.limit===2&&start.auto.periodic.every===3&&start.auto.periodic.message==="Audit fixture","explicit supervised start with periodic replacement");
 rows.find(x=>x.chat==='B').handoffBalance={id:'SYNTH_BALANCE',remaining:4,status:'available'};await els.refresh.onclick();els.budgetMode.value='new';await els.pilotStart.onclick();const independent=calls.findLast(x=>x.type==='pilotStart');ok(!independent.handoffId&&independent.auto.limit===2,'popup explicit independent budget');
 els.budgetMode.value='auto';await els.pilotStart.onclick();const transferred=calls.findLast(x=>x.type==='pilotStart');ok(transferred.handoffId==='SYNTH_BALANCE'&&transferred.auto.limit===3,'popup transferred budget still available');delete rows.find(x=>x.chat==='B').handoffBalance;await els.refresh.onclick();
 await els.pilotPause.onclick();ok(calls.some(x=>x.type==="pilotPause"&&x.explicit===true&&x.chat==='B'),"explicit pause B");await els.pilotPauseAll.onclick();ok(calls.some(x=>x.type==='pilotPauseAll'&&x.explicit===true),'explicit pause all');
 els.message.value="  Borrador sin enviar  ";els.message.oninput();els.message.value="Continuá";reopen();for(let i=0;i<30;i++)await Promise.resolve();ok(els.target.value==="B"&&els.message.value==="  Borrador sin enviar  ","draft and selection survive popup recreation");
 els.message.value="";els.message.oninput();reopen();for(let i=0;i<30;i++)await Promise.resolve();ok(els.message.value==="","empty draft stays empty");
 const changed=rows.find(x=>x.chat==='B');changed.revision='rev-new';changed.message='Stored elsewhere';await els.refresh.onclick();els.message.value='Retained draft';els.message.oninput();let savedCount=calls.filter(x=>x.type==='saveTarget').length;confirmed=false;await els.save.onclick();ok(calls.filter(x=>x.type==='saveTarget').length===savedCount&&els.message.value==='Retained draft','stale draft cancellation preserves edit');
 confirmed=true;await els.restoreSaved.onclick();ok(els.message.value==='Stored elsewhere'&&calls.filter(x=>x.type==='saveTarget').length===savedCount,'restore current stored settings without send or write');delete changed.revision;
 tab={id:6,url:"https://fixture.invalid/c/F"};els.alias.value="  Investigación de prueba (2)  ";await els.register.onclick();
 ok(els.target.value==="Investigación de prueba (2)"&&rows.at(-1).chat==="F","popup accepts spaced accented name");
 els.alias.value="";await els.register.onclick();ok(els.alias.value==="Investigación de prueba (2)"&&rows.length===2,"reconnect preserves name");
 els.delay.value='4.5';els.limit.value='7';els.delay.oninput();await els.save.onclick();ok(rows.at(-1).auto.delayMs===4500&&rows.at(-1).auto.limit===7,'save configurable values');
 els.renameName.value='Proyecto Renombrado';await els.rename.onclick();ok(els.target.value==='Proyecto Renombrado'&&els.delay.value==='4.5'&&els.limit.value==='7','rename retains draft settings by identity');
 els.limit.value='0';const beforeInvalid=calls.length;await els.pilotStart.onclick();ok(!calls.slice(beforeInvalid).some(x=>x.type==='pilotStart'),'invalid config blocks start');
 els.message.value='  Continuá  ';const prevSend=calls.filter(x=>x.type==='sendTarget'||x.type==='pilotStart').length;await els.addProtocol.onclick();
 ok(els.message.value.startsWith('  Continuá  \n\n')&&['CONTINUAR','WAITING','INTERVENCION','INTERVENCION_CRITICA','FINALIZADO'].every(s=>els.message.value.includes(s+'='))&&!els.message.value.includes('INTERVENCION_NORMAL')&&els.message.value.includes('[[CM:ESTADO:{{CM_NONCE}}]]')&&g.CMF4.fullV2Template(els.message.value),'visible explicit protocol v2');
 const composed=els.message.value;await els.addProtocol.onclick();ok(els.message.value===composed,'protocol addition idempotent');
 ok(calls.filter(x=>x.type==='sendTarget'||x.type==='pilotStart').length===prevSend,'protocol insertion does not send');
 els.message.value='Broken [[CM:WAITING:{{CM_NONCE}}]]';await els.addProtocol.onclick();ok(els.message.value==='Broken [[CM:WAITING:{{CM_NONCE}}]]'&&els.notice.textContent.includes('revisalo'),'custom marker not overwritten');
 await els.openPanel.onclick();ok(opened.at(-1)==='chrome-extension://fixture/monitor.html?panel=1'&&calls.at(-1).type==='focusPanel'&&calls.at(-1).explicit,'advanced page routes through shared panel focus');
 await els.overviewRefresh.onclick();ok(els.overviewCount.textContent==='2 destinos · 1 sesiones habilitadas'&&els.overviewCards.children.length===2,'one shared registry and status per destination');
 const card=els.overviewCards.children.find(c=>c.children[0].textContent==='Proyecto Renombrado');ok(card.children.some(c=>c.textContent.includes('Último informe final'))&&card.children.some(c=>c.textContent.includes('Inicio de la última orden')),'historical report and date labeled');
 const lastActions=card.children.at(-1);await lastActions.children[1].onclick();ok(calls.some(x=>x.type==='pilotPause'&&x.chat==='F'&&x.explicit),'card pause uses stable chat identity');
 await lastActions.children[0].onclick();ok(els.target.value==='Proyecto Renombrado','card selects correct existing target');
 ok(calls.filter(x=>x.type==='sendTarget'||x.type==='pilotStart').length===prevSend,'overview no sends');
 const liveCard=els.overviewCards.children.find(c=>c.children[0].textContent==='Proyecto Renombrado'),idleCard=els.overviewCards.children.find(c=>c!==liveCard);
 const livePause=liveCard.children.at(-1).children[1],idlePause=idleCard.children.at(-1).children[1];
 let release;blockOpen=new Promise(resolve=>release=resolve);const opening=els.openPanel.onclick();
 ok(!livePause.disabled&&idlePause.disabled&&!els.pilotPauseAll.disabled,'busy UI keeps available pauses and inactive pause disabled');
 release();await opening;blockOpen=null;
 ok(!livePause.disabled&&idlePause.disabled,'unlock preserves prior disabled state');
 const getCard=name=>els.overviewCards.children.find(c=>c.children[0].textContent===name);
 const manage=c=>c.children.at(-2);
 const menu=manage(getCard('B'));menu.open=true;menu.ontoggle();menu.children[1].value='Nombre nuevo B';menu.children[1].oninput();
 await els.overviewRefresh.onclick();const refreshed=manage(getCard('B'));
 ok(refreshed.open&&refreshed.children[1].value==='Nombre nuevo B','preserve card rename draft and expanded state');
 const oldSelection=els.target.value;await refreshed.children[2].onclick();
 ok(rows.some(r=>r.chat==='B'&&r.alias==='Nombre nuevo B')&&els.target.value===oldSelection,'rename nonselected exact chat without switching selected target');
 ok(calls.some(m=>m.type==='renameTarget'&&m.chat==='B'&&m.alias==='B'&&m.name==='Nombre nuevo B'),'card rename stable identity');
 confirmed=false;const countBefore=calls.length;await manage(getCard('Nombre nuevo B')).children[3].onclick();
 ok(calls.length===countBefore&&rows.some(r=>r.chat==='B'),'remove canceled');
 confirmed=true;await manage(getCard('Nombre nuevo B')).children[3].onclick();
 ok(!rows.some(r=>r.chat==='B')&&rows.some(r=>r.chat==='F'),'card remove exact target only');
 ok(calls.some(m=>m.type==='forgetTarget'&&m.chat==='B'&&m.alias==='Nombre nuevo B'&&m.explicit),'card removal uses existing confirmed path');
 ok(calls.filter(x=>x.type==='sendTarget'||x.type==='pilotStart').length===prevSend,'management does not send');
 // Select a stopped destination and prepare a one-off intervention without sending.
 tab={id:8,url:'https://fixture.invalid/c/H'};els.alias.value='H';await els.register.onclick();
 const hCard=getCard('H'),beforeResume=calls.filter(x=>x.type==='pilotStart'||x.type==='sendTarget').length;
 await hCard.children.at(-1).children[2].onclick();
 ok(els.target.value==='H'&&els.notice.textContent.includes('decisión'),'WAITING resume guidance selects correct chat');
 ok(calls.filter(x=>x.type==='pilotStart'||x.type==='sendTarget').length===beforeResume,'preparing resume does not send');
 els.message.value=g.CMF4.withContinuationProtocol('Continuá');els.message.oninput();
 els.seedMessage.value='Apruebo la propuesta.';els.seedMessage.oninput();
 const previousCount=calls.filter(x=>x.type==='pilotStart').length;
 confirmed=false;await els.pilotStart.onclick();ok(calls.filter(x=>x.type==='pilotStart').length===previousCount,'plain seed still requires confirmation');confirmed=true;
 await els.seedProtocol.onclick();const first=els.seedMessage.value;
 confirmed=false;await els.pilotStart.onclick();ok(calls.filter(x=>x.type==='pilotStart').length===previousCount,'explicit resume confirmation required');
 confirmed=true;await els.pilotStart.onclick();const restarted=calls.filter(x=>x.type==='pilotStart').at(-1);
 ok(restarted.chat==='H'&&restarted.seedText===first&&restarted.text===g.CMF4.withProtocolV2('Continuá')&&g.CMF4.protocolVersion(restarted.seedText)===2,'one-off approval separated from recurrence');
 ok(els.seedMessage.value===''&&els.message.value===restarted.text,'successful start clears only seed');
 const beforeNews=calls.filter(x=>x.type==='pilotStart'||x.type==='sendTarget').length;
 els.projectName.value='Investigaciones';await els.createProject.onclick();
 ok(projectState.projects[0].name==='Investigaciones','explicit project creation');
 const hMenu=manage(getCard('H'));hMenu.children[4].value='P';await hMenu.children[5].onclick();
 ok(projectState.links.some(x=>x.chat==='H'&&x.projectId==='P'),'link exact chat');
 ok(getCard('H').children.some(x=>x.textContent==='Proyecto: Investigaciones'),'project label shown');
 await getCard('H').children.at(-1).children[3].onclick();
 ok(els.newsTitle.textContent==='Novedades operativas · H'&&els.newsReport.value.includes('WAITING')&&!els.newsReport.value.includes('Proyecto Renombrado'),'individual history scoped');
 await els.generalNews.onclick();ok(els.newsReport.value.includes('Investigaciones')&&els.newsReport.value.includes('Sin proyecto')&&els.newsReport.value.includes('Proyecto Renombrado'),'general history groups projects');
 ok(calls.filter(x=>x.type==='pilotStart'||x.type==='sendTarget').length===beforeNews,'project and news controls no sends');
 const hSettings=rows.find(x=>x.chat==='H').message;
 tab={id:9,url:'https://fixture.invalid/c/I'};els.alias.value='Sucesor';await els.register.onclick();
 const replacement=manage(getCard('H'));replacement.children[4].value='I';
 confirmed=false;const oldCalls=calls.length;await replacement.children[5].onclick();
 ok(calls.length===oldCalls&&rows.some(x=>x.chat==='H'),'cancel replacement');
 confirmed=true;await replacement.children[5].onclick();
 ok(!rows.some(x=>x.chat==='H')&&rows.find(x=>x.chat==='I').message===hSettings&&els.target.value==='Sucesor','explicit successor and copied settings');
 ok(els.projectHistory.textContent.includes('H · reemplazada'),'historical label visible');
 ok(calls.filter(x=>x.type==='pilotStart'||x.type==='sendTarget').length===beforeNews,'replacement does not send');
 const beforeAck=calls.filter(x=>x.type==='sendTarget'||x.type==='pilotStart').length;
 await els.generalNews.onclick();ok(els.newsReport.value.includes('Nuevo')&&!els.ackNews.disabled,'unread news shown');
 await els.ackNews.onclick();ok(els.newsReport.value.includes('Revisado')&&els.ackNews.disabled,'explicit news acknowledgment');
 ok(els.alertsCount.textContent==='1 avisos sin revisar'&&els.alertsList.children.length===1,'attention list shown');
 await els.alertsList.children[0].children[0].onclick();ok(opened.at(-1)==='https://fixture.invalid/c/F'&&calls.at(-1).type==='openTarget'&&calls.at(-1).chat==='F','alert opens exact registered chat via worker');
 await els.ackAlerts.onclick();ok(els.alertsCount.textContent==='0 avisos sin revisar'&&els.ackAlerts.disabled,'explicit alert acknowledgment');
 ok(calls.filter(x=>x.type==='sendTarget'||x.type==='pilotStart').length===beforeAck,'ack and alert open do not send');
 const beforeReconnect=calls.filter(x=>x.type==='pilotStart'||x.type==='sendTarget').length;
 await getCard('Sucesor').children.at(-1).children[4].onclick();
 ok(calls.some(x=>x.type==='reconnectTarget'&&x.chat==='I'&&x.explicit)&&els.notice.textContent.includes('RECONECTADO'),'exact reconnect from card');
 await els.reconnectAll.onclick();ok(calls.some(x=>x.type==='reconnectAll'&&x.explicit)&&els.notice.textContent.includes('CONEXIÓN VERIFICADA'),'batch reconnect');
 ok(permissionRequests===0,'no permission requested automatically');await els.enableNotifications.onclick();ok(permissionRequests===1,'optional permission via gesture');await els.disableNotifications.onclick();ok(permissionRemovals===1,'permission revocable');
 ok(calls.filter(x=>x.type==='pilotStart'||x.type==='sendTarget').length===beforeReconnect,'reconnect and permission controls no sends');
 reviewPending=1;await els.overviewRefresh.onclick();ok(els.reconcile.hidden===false,'unresolved reconciliation visible');reviewPending=0;await els.overviewRefresh.onclick();ok(els.reconcile.hidden===true,'no unnecessary reconcile button');

 const priorHistoryCalls=calls.filter(x=>x.type==='historyDelete').length;
 ok(priorHistoryCalls===0,'no implicit history removal');
 await els.historyPreview.onclick();ok(els.historyRows.children.length===2,'preview two entries');
 ok(els.historyRows.children[0].children[0].disabled===false&&els.historyRows.children[1].children[0].disabled===true,'protected disabled');
 ok(els.historySummary.textContent.includes('2 informes')&&els.historyFinish.hidden===false,'summary and pending');
 els.historyRows.children[0].children[0].checked=true;confirmed=false;await els.historyDelete.onclick();ok(calls.filter(x=>x.type==='historyDelete').length===priorHistoryCalls,'cancel no delete');
 confirmed=true;els.historyChat.value='B';await els.historyDelete.onclick();ok(calls.filter(x=>x.type==='historyDelete').length===priorHistoryCalls,'changed scope requires refresh');
 await els.historyPreview.onclick();ok(els.historyRows.children.length===1&&els.historyRows.children[0].children[0].disabled,'chat filter');
 await els.historyExport.onclick();ok(downloads.length===1&&JSON.parse(downloads[0].parts[0]).records[0].id==='OBS02','local filtered export');
 els.historyChat.value='A';await els.historyPreview.onclick();els.historyRows.children[0].children[0].checked=true;await els.historyDelete.onclick();ok(calls.findLast(x=>x.type==='historyDelete').items[0].signature==='one'&&historyRows.length===1,'confirmed exact selection');
 await els.historyFinish.onclick();ok(historyPending===false&&els.historyFinish.hidden===true,'explicit cleanup finalization');
 ok(!els.historyAuto.checked,'retention off default');els.historyAuto.checked=true;els.historyKeep.value='';await els.historySavePolicy.onclick();ok(!calls.some(x=>x.type==='historySavePolicy'),'no implicit limit');
 els.historyKeep.value='250';confirmed=false;await els.historySavePolicy.onclick();ok(!calls.some(x=>x.type==='historySavePolicy'),'policy cancel');
 confirmed=true;await els.historySavePolicy.onclick();ok(historyPolicy.enabled&&historyPolicy.keepPerChat===250,'user chosen count');
 els.historyAuto.checked=false;await els.historySavePolicy.onclick();ok(!historyPolicy.enabled,'revocable');
 ok(calls.filter(x=>x.type==='pilotStart'||x.type==='sendTarget').length===beforeReconnect,'history operations do not send');
 return n;
}
const fs=require('node:fs'),path=require('node:path');const get=n=>fs.readFileSync(path.join(__dirname,n),'utf8');verifyPopup(get('profiles.js').replace(" function route(raw){if(typeof raw!=='string')return null;const m=raw.match(/^https:\\/\\/chatgpt\\.com\\/(?:g\\/[A-Za-z0-9_-]+\\/)?c\\/([A-Za-z0-9_-]+)\\/?(?:[?#][^\\s]*)?$/);return m?{chat:m[1]}:null;}"," function route(raw){if(typeof raw!=='string')return null;const m=raw.match(/^https:\\/\\/fixture\\.invalid\\/(?:g\\/[A-Za-z0-9_-]+\\/)?c\\/([A-Za-z0-9_-]+)\\/?(?:[?#][^\\s]*)?$/);return m?{chat:m[1]}:null;}"),fs.readFileSync(path.join(__dirname,'../edge-e13-local-release-0182/popup.js'),'utf8')).then(n=>console.log(n+' legacy baseline popup assertions passed')).catch(e=>{console.error(e);process.exitCode=1;});
