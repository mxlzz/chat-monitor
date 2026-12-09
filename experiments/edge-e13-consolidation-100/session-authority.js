'use strict';
// In-memory coordination only; durable leases, tokens and delivery journals remain owned by worker.
// A new authority starts empty. Persisted records alone cannot re-enable a lease.
globalThis.CMSessionAuthority=(()=>{
 function create(){
  const queues=new Map(),epochs=new Map(),pausing=new Map();let globalEpoch=0,globalPausing=0;
  const epoch=chat=>[globalEpoch,epochs.get(chat)||0];
  const blocked=chat=>!!globalPausing||!!pausing.get(chat);
  const unchanged=(chat,e)=>!blocked(chat)&&e[0]===globalEpoch&&e[1]===(epochs.get(chat)||0);
  function txn(chat,fn){const p=(queues.get(chat)||Promise.resolve()).catch(()=>{}).then(fn);queues.set(chat,p);p.finally(()=>{if(queues.get(chat)===p)queues.delete(chat);}).catch(()=>{});return p;}
  function pause(chat){epochs.set(chat,(epochs.get(chat)||0)+1);pausing.set(chat,(pausing.get(chat)||0)+1);let done=false;return ()=>{if(done)return;done=true;const n=pausing.get(chat)-1;if(n)pausing.set(chat,n);else pausing.delete(chat);};}
  function pauseAll(){globalEpoch++;globalPausing++;let done=false;return ()=>{if(!done){done=true;globalPausing--;}};}
  return {epoch,unchanged,blocked,txn,busy:chat=>queues.has(chat),pause,pauseAll};
 }
 function leaseMatches(p,s){return !!p&&s?.token===p.token&&s?.documentId===p.documentId&&s?.tabId===p.tabId&&s?.chat===p.chat;}
 return {create,leaseMatches};
})();
