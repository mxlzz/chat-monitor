// Document-local lease. No transport or terminal authority.
// Attach synchronously at stable capture, before disconnecting the generation observer.
function createPilotHold({doc,win,scope,root,inspect,now=()=>performance.now(),wall=()=>Date.now(),gapMs=2500,onInvalid=()=>{}}){
 let valid=true,reason='LIVE',writing=false,last=now(),lastWall=wall();
 const subscribers=new Set();
 const invalidate=why=>{if(!valid)return;valid=false;reason=why;observer.disconnect();clearInterval(timer);for(const e of events)doc.removeEventListener(e,human,true);win.removeEventListener('pagehide',leave);win.removeEventListener('offline',offline);doc.removeEventListener('freeze',freeze);onInvalid(why);for(const fn of [...subscribers])fn(why);subscribers.clear();};
 const human=e=>{if(e.isTrusted)invalidate('HUMAN');};
 const leave=()=>invalidate('PAGEHIDE'),offline=()=>invalidate('OFFLINE'),freeze=()=>invalidate('FREEZE');
 const events=['click','input','keydown','submit','pointerdown'];
 const touches=(n,target)=>n===target||target.contains(n)||n.nodeType===1&&n.contains(target);
 function mutations(records){if(!valid)return;for(const r of records){if(root.contains(r.target)||(!writing&&scope.contains(r.target))||[...r.addedNodes,...r.removedNodes].some(n=>touches(n,root)||(!writing&&touches(n,scope)))){invalidate('DOM_CHANGED');return;}}}
 const observer=new win.MutationObserver(mutations);
 observer.observe(doc.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});
 for(const e of events)doc.addEventListener(e,human,true);
 win.addEventListener('pagehide',leave);win.addEventListener('offline',offline);doc.addEventListener('freeze',freeze);
 function check(){if(!valid)return false;const t=now(),w=wall();if(!Number.isFinite(t)||!Number.isFinite(w)||t<last||w<lastWall||t-last>gapMs||w-lastWall>gapMs){invalidate('GAP');return false;}last=t;lastWall=w;mutations(observer.takeRecords());if(!valid)return false;try{if(!root.isConnected||!scope.isConnected||!inspect(writing)){invalidate('PREFLIGHT');return false;}}catch{invalidate('PREFLIGHT');return false;}return true;}
 const timer=setInterval(check,250);
 function beginWrite(){if(writing||!check())return false;writing=true;return true;}
 function consume(){if(!writing||!check())return false;invalidate('CONSUMED');return true;}
 function watch(fn){if(!valid){fn(reason);return ()=>{};}subscribers.add(fn);return ()=>subscribers.delete(fn);}
 return {check,beginWrite,consume,watch,stop:()=>invalidate('STOP'),view:()=>({valid,reason,writing})};
}
