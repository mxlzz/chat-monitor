// Build ONLY an owned fixture from the exact 0.6.1 source. No production build.
function buildPilotEngine(original,holdSource){
 function edit(s,a,b){if(!s.includes(a))throw Error('Boundary missing: '+a.slice(0,100));return s.replace(a,b);}
 let s=original;
 // No real host accepted even if a production profile were accidentally supplied.
 s=edit(s,"if(location.href!==url||!route(url))","if(!/^https:\\/\\/fixture\\.invalid\\//.test(url)||location.href!==url||!route(url))");
 // A held source is replaced only by the next successful capture. The old hold
 // must remain in force throughout the new engine's async preparation.
 s=edit(s,"function begin(t,url,doSend){","function begin(t,url,doSend){\n  const sourceHold=globalThis.fixtureBeforeClick?globalThis.fixtureHold:null;\n  if(!sourceHold)globalThis.fixtureHold?.lease.stop();");
 s=edit(s,"record('CAPTURA ESTABLE');return finish",`if(captured.closeSignal?.candidate===true&&captured.state==='READY'&&delivery==='MARKER_RECEIVED'&&node&&c.scope&&c.editor){
    const scope=c.scope,editor=c.editor,root=node.closest('main'),fixed=node,turn=node.closest('[data-turn-key]');
    const lease=createPilotHold({doc:document,win:window,scope,root,now:()=>performance.now(),
     inspect:writing=>{const c2=controls(S),m2=detect(t,S,p=>!baseline.has(p)||dirty.has(p));return location.href===url&&navigator.onLine&&c2.scope===scope&&c2.editor===editor&&(!writing?empty(editor):true)&&c2.stop===0&&c2.block===0&&c2.busy===0&&m2.node===fixed&&m2.state==='READY'&&fixed.closest('[data-turn-key]')===turn&&metadata(fixed,baselineUnits,baselineActions,baselineTurns).eligible; }});
    globalThis.fixtureHold={job:t.id,lease};
   }record('CAPTURA ESTABLE');return finish`);
 s=edit(s,"writing=true;if(e instanceof HTMLTextAreaElement)","if(globalThis.fixtureBeforeClick&&(!sourceHold||!sourceHold.lease.beginWrite()))throw Error('FIXTURE HOLD INVALID');writing=true;if(e instanceof HTMLTextAreaElement)");
 s=edit(s,"attempted=true;c.send.click();","if(globalThis.fixtureBeforeClick&&(!sourceHold?.lease.check()||!globalThis.fixtureBeforeClick()||!sourceHold.lease.consume()))throw Error('FIXTURE GUARD');attempted=true;c.send.click();");
 // On a rejected order release the held source; no lingering timer can grant a click.
 s=edit(s,"finally{if(!attempted&&owned","finally{if(!attempted&&sourceHold)sourceHold.lease.stop();if(!attempted&&owned");
 return holdSource+'\n'+s;
}
module.exports={buildPilotEngine};
