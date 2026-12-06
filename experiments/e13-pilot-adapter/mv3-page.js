// Runs exclusively in the owned extension test page. The engine location and success
// oracle refer to the synthetic form; no production host or session is accessible.
(async()=>{
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++;};
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const until=async(fn,ms=16000)=>{const end=performance.now()+ms;while(performance.now()<end){if(await fn())return;await sleep(50);}throw Error('TIMEOUT '+JSON.stringify(view()));};
 const url='https://fixture.invalid/c/A',alias='A',doc='OWNED_FIXTURE_DOCUMENT';
 const ed=document.querySelector('textarea'),form=document.querySelector('form'),main=document.querySelector('main');
 let job=null,turn=null,rev=0,outcome='generating',continuous=true,holdNext=false;
 const submitted=[];
 const bind=j=>({alias,chat:alias,document:doc,url,job:j.id});
 const store={get:async k=>(await chrome.storage.local.get(k))[k],set:async(k,v)=>chrome.storage.local.set({[k]:v})};
 const key='cycle-fixture-A';
 const newJob=text=>({id:CMF4.id('OBS'),challenge:CMF4.id('SYNTH'),mode:'send',expected:'READY',cfg:CMF4.config({}),text});
 function snapshot(b,ownWrite=false){
  if(!job)return {connected:false};
  const held=globalThis.fixtureHold;
  if(held?.job===job.id&&!held.lease.check())continuous=false;
  const stable=!!turn&&turn.isConnected&&main.lastElementChild===turn&&!!turn.querySelector('.turn-action-controls button');
  return {binding:bind(job),connected:true,continuous,idle:!form.querySelector('#stop'),blocked:false,draftEmpty:ownWrite||ed.value==='',revision:stable?rev:-1,outcome};
 }
 function response(j){
  const t=document.createElement('div');t.setAttribute('data-turn-key','fixture');
  const u=document.createElement('div');u.setAttribute('data-content-search-unit-key','fixture');
  const h=document.createElement('h4');h.setAttribute('data-conversation-role','assistant');h.textContent='Synthetic role';
  const a=document.createElement('div');a.setAttribute('data-markdown-text-style','assistant-message');
  const p=document.createElement('p');p.setAttribute('data-d-component','paragraph');p.textContent='[[CM:READY:'+j.challenge+']]';
  a.append(p);u.append(h,a);t.append(u);main.append(t);turn=t;rev++;
  setTimeout(()=>{form.querySelector('#stop')?.remove();const bar=document.createElement('div');bar.className='turn-action-controls';const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Copy');b.textContent='Copy';bar.append(b);t.append(bar);outcome='success';},400);
 }
 let preparing=null;
 form.addEventListener('submit',e=>{
  e.preventDefault();submitted.push(ed.value);ed.value='';turn=null;outcome='generating';rev++;
  const stop=document.createElement('button');stop.type='button';stop.id='stop';stop.setAttribute('aria-label','Stop');stop.textContent='Stop';form.append(stop);
  const j=preparing;
  if(!holdNext)setTimeout(()=>response(j),300);
 });
 async function start(text,guard=null){
  const j=newJob(text);preparing=j;
  globalThis.fixtureBeforeClick=guard;
  try{const report=await CMF5Engine.run('start',url,j);job=j;continuous=true;return {binding:bind(j),report};}
  finally{globalThis.fixtureBeforeClick=null;preparing=null;}
 }
 const io={
  snapshot,
  async read(b){if(!job)return null;return {...snapshot(b),report:await CMF5Engine.run('read',url,job)};},
  watch(b,changed){const held=globalThis.fixtureHold;if(!held||held.job!==b.job||!held.lease.check()){changed();return ()=>{};}return held.lease.watch(why=>{if(why!=='CONSUMED')changed();});},
  send(r,guard){return start(r.message,guard);}
 };
 const make=()=>createFixtureCycle({clock:()=>performance.now(),timers:{set:(f,ms)=>setTimeout(f,ms),clear:id=>clearTimeout(id)},store,io,createPolicy:createContinuationPolicy});
 let ctl=make();const view=()=>({submitted:submitted.length,cycle:ctl.view(alias)});
 const cfg={message:'  Continuá {{CM_NONCE}}  ',delayMs:500,limit:2,preflightMaxAgeMs:20};
 if(location.hash==='#restart'){
  const saved=await store.get(key);ok(saved?.state==='AWAITING_RECEIPT','durable pending survives real browser restart');
  ok(!(await ctl.arm({alias,chat:alias,document:doc,url,job:saved.next},cfg,true)),'restart cannot replay pending');
  await sleep(600);ok(submitted.length===0&&ctl.view(alias)===null,'no background recovery');
  window.result={n,phase:'restart'};return;
 }
 await chrome.storage.local.clear();
 const seed=await start('seed {{CM_NONCE}}');
 ok(seed.report.active&&seed.report.observedGeneration,'native seed generation');
 ok(await ctl.arm(seed.binding,cfg,true),'explicit arm');
 await until(()=>ctl.view(alias)?.reason==='LIMIT');
 ok(submitted.length===3,'two continuations with real timers');
 ok((await store.get(key)).state==='SETTLED','settled in actual chrome.storage.local');
 ok(submitted.slice(1).every(x=>/^  Continuá SYNTH[A-F0-9]{16}  $/.test(x)),'exact template');
 ctl.shutdown();
 ctl=make();
 const newSeed=await start('second session {{CM_NONCE}}');
 ok(newSeed.report.active&&await ctl.arm(newSeed.binding,cfg,true),'fresh explicit session');
 holdNext=true;await until(async()=>(await store.get(key))?.state==='AWAITING_RECEIPT');
 ok(submitted.length===5,'one pending continuation');
 const pending=await store.get(key);ok(pending.next===job.id,'pending identity persisted');
 // Do not settle or resume; browser will be closed with a real durable pending record.
 window.result={n,phase:'initial'};
})().catch(e=>{window.result={error:e.stack||String(e)};});
