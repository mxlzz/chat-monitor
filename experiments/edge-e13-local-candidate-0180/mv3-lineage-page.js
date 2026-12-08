// Native storage, synthetic documents. No navigation to any host, no sends.
(async()=>{
 const {K,adapter}=CMLineageStorage,C=CMLineage,local=chrome.storage.local,session=chrome.storage.session;
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++;};
 const bind=(chat,doc,tabId)=>({chat,documentId:doc,tabId,url:'https://fixture.invalid/c/'+chat});
 const a=bind('A','A1',1),b=bind('B','B1',2),other=bind('C','C1',3);
 const p={Research:{chat:'A'},Next:{chat:'B'},Other:{chat:'C'}},projects={version:1,projects:[],links:[]},bindings={Research:a,Next:b,Other:other};
 const nextPrefs={Research:p.Next,Other:p.Other},nextBindings={Research:b,Other:other},journal={id:'TX',oldAlias:'Research',newAlias:'Next',finalAlias:'Research',oldChat:'A',newChat:'B',binding:b};
 let failSession=true,failClear=false;
 const l={get:k=>local.get(k),set:v=>local.set(v),remove:k=>{if(failClear)throw Error('cut clear');return local.remove(k);}};
 const s={get:k=>session.get(k),set:v=>{if(failSession)throw Error('cut session');return session.set(v);}};
 const store=adapter(C,l,s);
 if(location.hash==='#restart'){
  const mid=await store.snapshot();ok(mid.prefs.Research.chat==='B'&&mid.journal?.repairBinding?.documentId==='B2','local journal and verified repair survive browser restart');
  ok(!Object.keys(mid.bindings).length,'session storage lost at browser restart');
  ok((await store.finishReplacement(async()=>false)).status==='reconnect','no unverified reconnect');
  failSession=false;const newer=bind('B','B3',22);
  const out=await store.finishReplacement(async x=>x.documentId==='B3',newer);
  ok(out.status==='complete'&&!out.maySend,'explicit verified document repairs durable intent');
  const end=await store.snapshot();ok(end.bindings.Research.documentId==='B3'&&!end.journal&&end.prefs.Other.chat==='C','exact repair with unrelated prefs retained');
  ok(C.membership(end.lineage,'A').lineId===C.membership(end.lineage,'B').lineId,'stable identity');
 }else{
  await local.clear();await session.clear();await local.set({[K.prefs]:p,[K.projects]:projects});await session.set({[K.bindings]:bindings});
  try{await store.stageReplacement({before:{prefs:p,projects,bindings},prefs:nextPrefs,projects,bindings:nextBindings,journal},async()=>true);throw Error('expected cut');}catch(e){ok(e.message==='cut session','cut after durable local commit: '+e.message);}
  const mid=await store.snapshot();ok(mid.prefs.Research.chat==='B'&&mid.bindings.Next.chat==='B','local-first ordering');
  failSession=false;failClear=true;
  try{await store.finishReplacement(async()=>true,bind('B','B2',2));throw Error('expected cut');}catch(e){ok(e.message==='cut clear','cut after new session binding: '+e.message);}
  const after=await store.snapshot();ok(after.journal.repairBinding.documentId==='B2'&&after.bindings.Research.documentId==='B2'&&after.bindings.Other.chat==='C','repair durable before session change');
 }
 window.result={n};
})().catch(e=>{window.result={error:e.stack||String(e)};});
