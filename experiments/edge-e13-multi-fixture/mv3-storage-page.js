// Actual local/session storage on the owned extension page; no real tab access,
// scripting or document transport. The exact fixture coordinator runs with synthetic adapters.
(async()=>{
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++;};
 const local=chrome.storage.local,session=chrome.storage.session;
 const get=async(area,k)=>(await area.get(k))[k];
 const tabs=new Map([[1,{id:1,url:'https://fixture.invalid/c/MA',doc:'D-A'}],[2,{id:2,url:'https://fixture.invalid/g/P/c/MB',doc:'D-B'}]]);
 let listener,starts=[];
 const mock={storage:{local,session},tabs:{get:async id=>{const t=tabs.get(id);if(!t)throw Error('no synthetic tab');return {...t};}},runtime:{getURL:p=>'chrome-extension://fixture/'+p,onMessage:{addListener:f=>listener=f}},scripting:{executeScript:async spec=>{
  const t=tabs.get(spec.target.tabId);if(!t||spec.target.documentIds&&!spec.target.documentIds.includes(t.doc))throw Error('stale document');
  const ret=result=>[{documentId:t.doc,frameId:0,result}];
  if(spec.files)return ret(true);
  if(spec.args.length===1)return ret(spec.args[0]===t.url);
  const [act,url,j]=spec.args;if(url!==t.url)throw Error('wrong synthetic origin');
  if(act==='start'){const key='cm046-report-'+j.id,r=await get(local,key);ok(r?.delivery==='RESERVED','native durable reservation before synthetic injection');starts.push({tab:t.id,id:j.id});const out={...r,status:'OBSERVANDO',active:true,delivery:'GENERATION_OBSERVED'};await local.set({[key]:out});return ret(out);}
  if(act==='pilotStop'||act==='stop'){return ret({active:false,status:'PILOTO DETENIDO'});}
  if(act==='read')return ret(await get(local,'cm046-report-'+j.id)||{active:false,status:'SIN OBSERVACIÓN VIVA'});
  throw Error('unexpected synthetic action '+act);
 }}};
 let dispatch=fixtureBoot(mock);
 const reg=(alias,id)=>dispatch({type:'registerTarget',alias,tabId:id,url:tabs.get(id).url,explicit:true});
 const status=chat=>dispatch({type:'pilotStatus',chat});
 const cfgA={delayMs:4000,limit:1},cfgB={delayMs:7000,limit:2},message='Test [[CM:READY:{{CM_NONCE}}]]';
 const save=(alias,chat,auto)=>dispatch({type:'saveTarget',alias,chat,text:message,expected:'READY',cfg:{},auto,explicit:true});
 const start=(alias,chat,auto)=>dispatch({type:'pilotStart',alias,chat,text:message,explicit:true,supervised:true,auto});
 if(location.hash==='#restart'){
  const a=await get(local,'cmF7Pilot-MA'),b=await get(local,'cmF7Pilot-MB');
  ok(a?.token&&b?.token&&a.token!==b.token,'two independent durable journals after browser restart');
  ok(await get(local,'cmF6PilotCancel-'+a.token)===true,'durable individual cancellation survives');
  ok(!await get(session,'cmF7Session-MA')&&!await get(session,'cmF7Session-MB'),'session capability cleared by browser restart');
  ok(!(await status('MA')).active&&!(await status('MB')).active,'both sessions inactive after restart');
  const r=await dispatch({type:'listTargets'});ok(r.targets.length===2&&r.targets.every(t=>!t.registered),'registrations require reconnect');
  ok(r.targets.find(t=>t.chat==='MB').auto.delayMs===7000&&r.targets.find(t=>t.chat==='MB').auto.limit===2,'per-chat settings persisted');
  ok((await reg('Study B',2)).status==='REGISTRADA','explicit reconnect exact chat');
  const blocked=await dispatch({type:'sendTarget',alias:'Study B',chat:'MB',text:'No replay',explicit:true});ok(/OBSERVACIÓN ACTIVA|INCIERTA|PRUEBA ACTIVA/.test(blocked.status),'unsettled prior job is not replayed');
  ok(starts.length===0,'no synthetic injection or catch-up after restart');
  window.result={n};return;
 }
 await local.clear();await session.clear();
 ok((await reg('Study A',1)).status==='REGISTRADA'&&(await reg('Study B',2)).status==='REGISTRADA','two registrations');
 ok((await save('Study A','MA',cfgA)).status==='AJUSTES GUARDADOS'&&(await save('Study B','MB',cfgB)).status==='AJUSTES GUARDADOS','two stored configs');
 const [a,b]=await Promise.all([start('Study A','MA',cfgA),start('Study B','MB',cfgB)]);
 ok(a.report?.active&&b.report?.active&&starts.length===2,'two explicit seeds in synthetic transport');
 ok((await status('MA')).active&&(await status('MB')).active,'both native session capabilities active');
 dispatch=fixtureBoot(mock);
 ok((await status('MA')).active&&(await status('MB')).active,'recreated coordinator retains native capabilities in same browser');
 await dispatch({type:'pilotPause',chat:'MA',explicit:true});
 ok(!(await status('MA')).active&&(await status('MB')).active,'pause isolates session storage');
 const ja=await get(local,'cmF7Pilot-MA'),jb=await get(local,'cmF7Pilot-MB');
 ok(ja.job===a.job.id&&jb.job===b.job.id&&ja.token!==jb.token,'journals isolated');
 ok(await get(local,'cmF6PilotCancel-'+ja.token)===true&&!await get(local,'cmF6PilotCancel-'+jb.token),'only selected token cancelled');
 ok((await get(local,'cm046-report-'+jb.job)).delivery==='GENERATION_OBSERVED','other pending report durable');
 window.result={n};
})().catch(e=>{window.result={error:e.stack||String(e)};});
