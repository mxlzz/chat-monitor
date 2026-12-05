// Reuse local storage and manual prompt workflow from 0.4.4.
const obsOut=$('obs-out'),obsHistory=$('obs-history');
const obsNotice=s=>$('obs-notice').textContent=s;
const obsKey=t=>'cm045-tab-'+t.id;
const obsReportKey=id=>'cm045-report-'+id;
const obsId=prefix=>prefix+Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
let obsWorking=false;
async function obsRefresh(){const {cm045History:h=[]}=await storage.get('cm045History');obsHistory.replaceChildren();for(const item of h.slice().reverse()){const o=document.createElement('option');o.value=item.id;o.textContent=item.date+' · '+item.state;obsHistory.append(o);}return h;}
function obsDisplay(report,live=false){obsOut.value=JSON.stringify(report,null,2);obsNotice(live?'Observación consultada en el documento actual.':'Informe guardado; no indica que la observación siga activa.');}
async function obsSaved(id){const k=obsReportKey(id),v=(await storage.get(k))[k];if(v)obsDisplay(v);else obsNotice('No hay informe guardado disponible.');}
async function obsCall(tab,entry,action,trial=null){const target=action==='start'?{tabId:tab.id}:{tabId:tab.id,documentIds:[entry.documentId]};const [x]=await chrome.scripting.executeScript({target,world:'ISOLATED',func:observe045,args:[action,tab.url,trial,entry.profile,entry.id]});if(!x?.documentId||x.frameId!==0||(await chrome.tabs.get(tab.id)).url!==tab.url||(action!=='start'&&x.documentId!==entry.documentId))throw Error('El documento cambió.');return x;}
function obsLock(f){return async()=>{if(obsWorking)return;obsWorking=true;try{await f();}catch(e){obsNotice(e.message||'Observación no disponible.');}finally{obsWorking=false;}};}
$('obs-start').addEventListener('click',obsLock(async()=>{
  const tab=await tabInfo(),r=route(tab.url);const trial={chat:r.chat,challenge:obsId('SYNTH'),expectedState:cmState.value,observe:true};const entry={id:obsId('OBS'),profile:cmProfile.value};
  await storage.set({[trialKey(tab)]:trial});cmPrompt.value=instruction(trial);
  const x=await obsCall(tab,entry,'start',trial);entry.documentId=x.documentId;
  if(!x.result?.active){obsDisplay(x.result,true);return;}
  const {cm045History:h=[]}=await storage.get('cm045History');h.push({id:entry.id,date:new Date().toLocaleString(),state:trial.expectedState});
  await storage.set({[obsKey(tab)]:entry,cm045History:h});await obsRefresh();obsDisplay(x.result,true);obsNotice('Observando. Copiá la instrucción y enviala manualmente.');
}));
for(const action of ['read','stop'])$('obs-'+action).addEventListener('click',obsLock(async()=>{const tab=await tabInfo(),k=obsKey(tab),entry=(await storage.get(k))[k];if(!entry){obsNotice('No hay observación en esta pestaña.');return;}try{const x=await obsCall(tab,entry,action);if(x.result?.status==='SIN OBSERVACIÓN VIVA')return await obsSaved(entry.id);obsDisplay(x.result,true);}catch{await obsSaved(entry.id);}}));
$('obs-load').addEventListener('click',obsLock(async()=>{if(obsHistory.value)await obsSaved(obsHistory.value);}));
$('obs-copy').addEventListener('click',async()=>{obsOut.focus();obsOut.select();try{await navigator.clipboard.writeText(obsOut.value);obsNotice('Copiado.');}catch{obsNotice('Texto seleccionado: Ctrl+C.');}});
(async()=>{await obsRefresh();try{const tab=await tabInfo(),k=obsKey(tab),entry=(await storage.get(k))[k];if(entry)await obsSaved(entry.id);}catch{}})().catch(()=>obsNotice('No se pudo recuperar el informe.'));
