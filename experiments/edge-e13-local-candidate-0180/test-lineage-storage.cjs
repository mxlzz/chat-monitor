async function run(C,A){
 let count=0;const ok=(v,m)=>{if(!v)throw Error(m);count++;};
 const {adapter,K}=A,clone=x=>JSON.parse(JSON.stringify(x));
 function area(data,fault){
  return {data:clone(data),async get(keys){const ks=Array.isArray(keys)?keys:[keys],out={};for(const k of ks)if(Object.hasOwn(this.data,k))out[k]=clone(this.data[k]);return out;},
   async set(values){if(fault?.('set','before',values))throw Error('cut');Object.assign(this.data,clone(values));if(fault?.('set','after',values))throw Error('cut');},
   async remove(key){if(fault?.('remove','before',key))throw Error('cut');delete this.data[key];if(fault?.('remove','after',key))throw Error('cut');}};
 }
 const pref=chat=>({chat,url:'https://fixture.invalid/c/'+chat,message:'Continue',auto:{limit:3,delayMs:10},cfg:{},expected:'READY'});
 const bind=(chat,tabId)=>({chat,tabId,documentId:'DOC_'+chat,url:'https://fixture.invalid/c/'+chat});
 const projects={version:1,projects:[],links:[]},p={Research:pref('A'),Next:pref('B'),Other:pref('C')},b={Research:bind('A',1),Next:bind('B',2),Other:bind('C',3)};
 const input={oldAlias:'Research',newAlias:'Next',oldChat:'A',newChat:'B',transaction:'TX1',confirmed:true,stopped:true,pending:false,projectCompatible:true};
 for(const [where,op,when] of [['none','',''],['local','set','before'],['local','set','after'],['session','set','before'],['session','set','after'],['local','remove','before'],['local','remove','after']]){
  let fired=false;const fault=(o,w)=>{if(!fired&&o===op&&w===when){fired=true;return true;}return false;};
  const l=area({[K.prefs]:p,[K.projects]:projects,unrelated:'preserved'},where==='local'?fault:null),s=area({[K.bindings]:b},where==='session'?fault:null);
  let a=adapter(C,l,s);try{await a.stage(input,projects,async()=>true);}catch(e){ok(e.message==='cut','expected cut');}
  a=adapter(C,l,s);const mid=await a.snapshot();
  if(where==='local'&&op==='set'&&when==='before'){
   ok(mid.prefs.Research.chat==='A'&&!mid.journal&&mid.bindings.Next.chat==='B','failed local write changes nothing');
   await a.stage(input,projects,async()=>true);
  }else{
   ok(mid.prefs.Research.chat==='B','local-first survives cut');
   if(mid.journal&&mid.bindings.Research.chat==='A'){
    const no=await a.finish();ok(no.status==='reconnect'&&!no.maySend,'no implicit repair');
    ok((await a.snapshot()).bindings.Research.chat==='A','no unverified binding change');
   }
   const out=await a.finish(async()=>true);ok(!out.maySend,'recovery grants no sending authority');
  }
  const end=await a.snapshot();
  ok(end.prefs.Research.chat==='B'&&!end.prefs.Next&&!end.journal,'one durable successor');
  ok(end.lineage.lines.find(x=>x.alias==='Research').chats.join(',')==='A,B','stable lineage');
  ok(end.bindings.Research.chat==='B'&&!end.bindings.Next&&end.bindings.Other.chat==='C','binding and unrelated target preserved');
  ok(l.data.unrelated==='preserved'&&end.prefs.Other.chat==='C','unrelated local data preserved');
  ok((await a.finish()).status==='clean','idempotent finish');
 }
 // A new or conflicting binding, or absent authority, is never overwritten.
 let cut=true;const l=area({[K.prefs]:p,[K.projects]:projects}),s=area({[K.bindings]:b},(o,w)=>{if(cut&&o==='set'&&w==='before'){cut=false;return true;}return false;});
 const a=adapter(C,l,s);try{await a.stage(input,projects,async()=>true);}catch(e){ok(e.message==='cut','session failure');}
 s.data[K.bindings].Research=bind('D',4);ok((await a.finish(async()=>true)).status==='review','conflicting alias review');ok(s.data[K.bindings].Research.chat==='D','conflict preserved');
 s.data[K.bindings]=clone(b);ok((await a.finish(async()=>false)).status==='reconnect','revocation safe');
 s.data[K.bindings].Next=bind('B',99);ok((await a.finish(async()=>true)).status==='review','changed successor document review');
 s.data[K.bindings]=clone(b);ok((await a.finish(async()=>true)).status==='complete','repair restored exact binding');
 const l2=area({[K.prefs]:p,[K.projects]:projects}),s2=area({[K.bindings]:b}),a2=adapter(C,l2,s2);
 try{await a2.stage(input,projects,async()=>false);throw Error('unexpected');}catch(e){ok(e.message==='binding not verified','verification before commit');}
 ok((await a2.snapshot()).prefs.Research.chat==='A','no unverified durable change');
 // Repeat a recovery after a new verified document and a second interruption.
 for(const alias of ['Research','Next']){
  let phase='stage';const l=area({[K.prefs]:p,[K.projects]:projects},(op,when)=>phase==='clear'&&op==='remove'&&when==='before'),s=area({[K.bindings]:b},(op,when)=>phase==='stage'&&op==='set'&&when==='before');
  const nextPrefs={Other:p.Other,[alias]:p.Next},nextBindings={Other:b.Other,[alias]:b.Next},j={id:'TX2',oldAlias:'Research',newAlias:'Next',finalAlias:alias,oldChat:'A',newChat:'B',binding:b.Next};
  let a=adapter(C,l,s);try{await a.stageReplacement({before:{prefs:p,projects,bindings:b},prefs:nextPrefs,projects,bindings:nextBindings,journal:j},async()=>true);}catch(e){ok(e.message==='cut','replacement initial cut');}
  phase='clear';const doc2={...b.Next,documentId:'DOC_B2'};
  try{await a.finishReplacement(async()=>true,doc2);}catch(e){ok(e.message==='cut','second cut after verified new document');}
  a=adapter(C,l,s);const mid=await a.snapshot();
  ok(mid.journal.repairBinding.documentId==='DOC_B2'&&mid.bindings[alias].documentId==='DOC_B2','new binding recorded durably');
  ok((await a.finishReplacement(async()=>false)).status==='reconnect','stale committed document does not authorize repair');
  phase='done';const doc3={...doc2,documentId:'DOC_B3'};
  ok((await a.finishReplacement(async x=>x.documentId==='DOC_B3',doc3)).status==='complete','third document recovers exact verified target');
  const end=await a.snapshot();ok(!end.journal&&end.bindings[alias].documentId==='DOC_B3'&&end.bindings.Other.chat==='C','unrelated binding preserved');
  ok(C.membership(end.lineage,'A').lineId===C.membership(end.lineage,'B').lineId,'lineage preserved through repeated cuts');
 }
 return count;
}
if(typeof module!=='undefined')module.exports=run;
if(typeof require!=='undefined'&&require.main===module)run(require('./lineage-contract.cjs'),require('./lineage-storage.cjs')).then(n=>console.log(n+' lineage storage assertions passed')).catch(e=>{console.error(e);process.exitCode=1;});
