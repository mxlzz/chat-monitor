// Passive diagnostic. A match is not proof of author, finality or permission to send.
function route(url){
  try{const u=new URL(url);if(u.origin!=='https://chatgpt.com')return null;
    const m=u.pathname.match(/^\/(?:g\/[^/]+\/)?c\/([A-Za-z0-9_-]+)\/?$/);
    if(m)return {chat:m[1]};
    if(/^\/(?:g\/[^/]+(?:\/project)?\/?|)?$/.test(u.pathname))return {chat:null};
  }catch{}return null;
}
function markerProbe(expectedUrl,trial,profile){
  const stats={component:0,legacy:0,profilesChecked:[]};
  const result=(status,extra={})=>({status,state:'UNKNOWN',match:false,author:'UNKNOWN',terminal:'UNKNOWN',maySend:false,diagnostic:stats,...extra});
  if(location.href!==expectedUrl||location.origin!=='https://chatgpt.com')return result('DESTINO CAMBIÓ');
  if(!/^SYNTH[A-F0-9]{16}$/.test(trial.challenge)||!['READY','WAITING'].includes(trial.expectedState))return result('PRUEBA NO VÁLIDA');
  const shown=e=>e.isConnected&&e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'&&!e.closest('[hidden],[inert],[aria-hidden="true"]');
  const permitted=p=>shown(p)&&!p.closest('blockquote,pre,code,li,table,nav,header,footer,aside,button,[contenteditable="true"],[data-message-author-role="user"],[data-turn="user"]');
  const roots=[...document.querySelectorAll('main')].filter(shown);
  const component=[...document.querySelectorAll('main p[data-d-component]')].filter(p=>roots.some(r=>r.contains(p))&&permitted(p));
  stats.component=component.length;
  const turns=[...document.querySelectorAll('article[data-turn="assistant"],section[data-turn="assistant"],[data-message-author-role="assistant"]')].filter(shown);
  const last=turns.at(-1);const legacy=last?[...last.querySelectorAll('p')].filter(permitted):[];
  stats.legacy=legacy.length;
  const targets=new Map();
  if(profile!=='legacy'&&component.length)targets.set(component.at(-1),'component');
  if(profile!=='component'&&legacy.length&&!targets.has(legacy.at(-1)))targets.set(legacy.at(-1),'legacy');
  if(!targets.size)return result('SIN PÁRRAFO CANDIDATO');
  const expected=['READY','WAITING','AUDIT_REQUIRED','BLOCKED','ERROR','COMPLETED'].map(s=>['[[CM:'+s+':'+trial.challenge+']]',s]);
  const hits=[];
  for(const [p,kind] of targets){
    stats.profilesChecked.push(kind);
    const nodes=[];let invalid=false;
    function visit(e,depth){if(depth>3||e.childNodes.length>32){invalid=true;return;}for(const n of e.childNodes){if(n.nodeType===3)nodes.push(n);else if(n.nodeType===1&&n.tagName==='SPAN'&&shown(n))visit(n,depth+1);else invalid=true;}}
    visit(p,0);if(invalid||!nodes.length)continue;
    const len=nodes.reduce((n,t)=>n+t.length,0);
    if(!expected.some(([v])=>v.length===len))continue;
    const value=nodes.map(n=>n.data).join('');const hit=expected.find(([v])=>v===value);
    if(hit)hits.push({state:hit[1],profile:kind});
  }
  if(hits.length>1)return result('MARCADORES AMBIGUOS');
  if(!hits.length)return result('MARCADOR NO ENCONTRADO');
  const hit=hits[0];if(hit.state!==trial.expectedState)return result('ESTADO DISTINTO AL SOLICITADO',{observedState:hit.state,profile:hit.profile});
  return result('MARCADOR DETECTADO',{state:hit.state,match:true,profile:hit.profile});
}
const $=id=>document.getElementById(id), storage=chrome.storage.local;
const cmOut=$('cmOut'),cmPrompt=$('cmPrompt'),cmState=$('cmState'),cmProfile=$('cmProfile'),historySelect=$('cmHistory');
const notice=s=>$('cmNotice').textContent=s;
let working=false;
async function tabInfo(){const [tab]=await chrome.tabs.query({active:true,currentWindow:true});if(!Number.isInteger(tab?.id)||!route(tab.url))throw Error('Abrí ChatGPT en una conversación o en un chat nuevo.');return tab;}
const trialKey=tab=>'cm044-trial-'+tab.id;
const instruction=t=>'Prueba de marcador. '+(t.observe?'Escribí ocho oraciones breves sobre un tema de prueba, y terminá con un párrafo independiente de texto plano, sin formato ni texto posterior. ':'Respondé únicamente con un párrafo de texto plano, sin comillas ni texto adicional. ')+'Construí el marcador concatenando dos corchetes de apertura, CM, dos puntos, '+t.expectedState+', dos puntos, '+t.challenge+' y dos corchetes de cierre.';
async function refreshHistory(selected){const {cm044History:h=[]}=await storage.get('cm044History');historySelect.replaceChildren();for(let i=h.length-1;i>=0;i--){const o=document.createElement('option');o.value=String(i);o.textContent=h[i].date+' · '+h[i].report.status;historySelect.append(o);}if(selected!==undefined)historySelect.value=String(selected);return h;}
async function saveReport(report){cmOut.value=JSON.stringify(report,null,2);const {cm044History:h=[]}=await storage.get('cm044History');h.push({date:new Date().toLocaleString(),report});await storage.set({cm044History:h});await refreshHistory(h.length-1);notice('Resultado guardado localmente.');}
async function restore(){const {cm044Profile='auto'}=await storage.get('cm044Profile');cmProfile.value=cm044Profile;const h=await refreshHistory();if(h.length)cmOut.value=JSON.stringify(h.at(-1).report,null,2);try{const tab=await tabInfo();const t=(await storage.get(trialKey(tab)))[trialKey(tab)];if(t){cmPrompt.value=instruction(t);cmState.value=t.expectedState;}}catch{}}
function lock(fn){return async()=>{if(working)return;working=true;try{await fn();}catch(e){notice(e.message||'No disponible.');}finally{working=false;}};}
cmProfile.addEventListener('change',lock(()=>storage.set({cm044Profile:cmProfile.value})));
for(const action of ['prepare','instruction','check','cancel'])$('cm-'+action).addEventListener('click',lock(async()=>{
  const tab=await tabInfo(),key=trialKey(tab),current=route(tab.url);let t=(await storage.get(key))[key];
  if(action==='cancel'){await storage.remove(key);cmPrompt.value='';notice('Prueba cancelada. El historial se conserva.');return;}
  if(action==='prepare'){
    const challenge='SYNTH'+Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
    t={chat:current.chat,challenge,expectedState:cmState.value};await storage.set({[key]:t});cmPrompt.value=instruction(t);notice('Prueba preparada. Podés repetir o comprobar cuantas veces quieras.');return;
  }
  if(!t){notice('No hay prueba preparada en esta pestaña. Pulsá Preparar prueba.');return;}
  if(action==='instruction'){cmPrompt.value=instruction(t);notice('Instrucción recuperada.');return;}
  if(t.chat&&t.chat!==current.chat){notice('Esta pestaña cambió de conversación. Prepará una nueva prueba aquí.');return;}
  let report;
  try{
    const [x]=await chrome.scripting.executeScript({target:{tabId:tab.id},world:'ISOLATED',func:markerProbe,args:[tab.url,t,cmProfile.value]});
    if(x?.frameId!==0||!x.documentId||(await chrome.tabs.get(tab.id)).url!==tab.url)throw Error('La página cambió durante la comprobación.');
    if(x.result?.match&&!t.chat){t.chat=current.chat;await storage.set({[key]:t});}
    report=x.result||{status:'SIN RESULTADO',match:false,maySend:false};
  }catch(e){report={status:'ERROR DE COMPROBACIÓN',detail:e.message==='La página cambió durante la comprobación.'?e.message:'No se pudo consultar la página. Volvé a comprobar.',match:false,maySend:false};}
  try{await saveReport(report);}catch{notice('Resultado disponible en pantalla; no se pudo guardar. Copialo antes de cerrar.');}
}));
async function copy(field){field.focus();field.select();try{await navigator.clipboard.writeText(field.value);notice('Copiado al portapapeles.');}catch{notice('No se pudo copiar automáticamente. El texto está seleccionado: Ctrl+C.');}}
$('cm-copyPrompt').addEventListener('click',()=>copy(cmPrompt));$('cm-copyResult').addEventListener('click',()=>copy(cmOut));
$('cm-loadHistory').addEventListener('click',lock(async()=>{const {cm044History:h=[]}=await storage.get('cm044History');const row=h[Number(historySelect.value)];if(row)cmOut.value=JSON.stringify(row.report,null,2);}));
$('cm-clearHistory').addEventListener('click',lock(async()=>{if(confirm('¿Borrar todos los resultados guardados?')){await storage.remove('cm044History');await refreshHistory();cmOut.value='';notice('Historial borrado.');}}));
restore().catch(()=>notice('No se pudo recuperar el historial.'));
