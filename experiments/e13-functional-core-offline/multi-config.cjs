// Fixture-only adapter for the existing continuation policy. No browser or transport.
function createMultiConfig({policy,validAlias}){
 const rows=new Map(),names=new Map();
 const good=c=>typeof c?.message==='string'&&c.message.trim().length>0&&Number.isSafeInteger(c.delayMs)&&c.delayMs>=0&&c.delayMs<=2147483647&&Number.isSafeInteger(c.limit)&&c.limit>0&&Number.isSafeInteger(c.preflightMaxAgeMs)&&c.preflightMaxAgeMs>=0;
 const copy=c=>({message:c.message,delayMs:c.delayMs,limit:c.limit,preflightMaxAgeMs:c.preflightMaxAgeMs});
 const row=(chat)=>rows.get(chat);
 const event=e=>({...e,alias:e.chat});
 function register({chat,document,alias,cfg},explicit){
  if(explicit!==true||!validAlias(alias)||names.has(alias)||rows.has(chat)||!good(cfg))return false;
  if(!policy.register({alias:chat,chat,document}))return false;
  rows.set(chat,{chat,alias,document,cfg:copy(cfg)});names.set(alias,chat);return true;
 }
 function rename(chat,alias,explicit){
  const r=row(chat);if(explicit!==true||!r||!validAlias(alias)||(names.has(alias)&&names.get(alias)!==chat))return false;
  names.delete(r.alias);r.alias=alias;names.set(alias,chat);return true;
 }
 function configure(chat,cfg,explicit){
  const r=row(chat);if(explicit!==true||!r||!good(cfg))return false;
  // Editing settings never silently changes a running session or its reservation.
  policy.pause(chat);r.cfg=copy(cfg);return true;
 }
 function arm(chat,explicit){const r=row(chat);return !!r&&policy.arm(chat,r.cfg,explicit);}
 function rebind(e,explicit){const r=row(e.chat);if(!r||!policy.rebind(event(e),explicit))return false;r.document=e.document;return true;}
 function view(chat){const r=row(chat);return r?{...policy.view(chat),chat,alias:r.alias,document:r.document,cfg:copy(r.cfg)}:null;}
 return {register,rename,configure,arm,rebind,view,begin:e=>policy.begin(event(e)),observe:e=>policy.observe(event(e)),terminal:e=>policy.terminal(event(e)),reserve:(chat,e)=>policy.reserve(chat,event(e)),settle:(...a)=>policy.settle(...a),reconcile:(...a)=>policy.reconcile(...a),pause:chat=>policy.pause(chat),pauseAll:()=>policy.pauseAll(),resumeAll:()=>policy.resumeAll(),disconnect:chat=>policy.disconnect(chat),restart:()=>policy.restart()};
}
module.exports={createMultiConfig};
