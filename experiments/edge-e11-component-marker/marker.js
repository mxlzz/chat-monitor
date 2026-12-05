// Passive marker-acquisition experiment for the observed p[data-d-component] > span shape.
// No sender. A new candidate is not proof of authorship, finality, or permission to continue.
function componentMarker(action, expectedUrl, expectedState) {
  const key='__cm043', states=['READY','WAITING','AUDIT_REQUIRED','BLOCKED','ERROR','COMPLETED'];
  const stats={mainVisible:0,baseline:0,candidates:0,newCandidates:0,matchingLength:false};
  const result=(status,extra={})=>({status,state:'UNKNOWN',match:false,author:'UNKNOWN',terminal:'UNKNOWN',maySend:false,diagnostic:stats,...extra});
  if(!['prepare','instruction','check','cancel'].includes(action)||!states.includes(expectedState)||location.href!==expectedUrl||!/^https:\/\/chatgpt\.com\/(?:g\/[^/?#]+\/)?c\/[A-Za-z0-9_-]+\/?$/.test(location.origin+location.pathname))return result('DESTINO NO ADMITIDO');
  if(action==='cancel'){delete globalThis[key];return result('CANCELADO');}
  if(document.visibilityState!=='visible')return result('PESTAÑA NO VISIBLE');
  const shown=e=>e.isConnected&&e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'&&!e.closest('[hidden],[inert],[aria-hidden="true"]');
  const roots=[...document.querySelectorAll('main')].filter(shown);stats.mainVisible=roots.length;
  if(roots.length!==1)return result('ÁMBITO PRINCIPAL AMBIGUO');
  const root=roots[0];
  const candidates=[...root.querySelectorAll('p[data-d-component]')].filter(p=>shown(p)&&!p.closest('blockquote,pre,code,li,table,nav,header,footer,aside,button,[contenteditable="true"]'));
  stats.candidates=candidates.length;
  const instruction=s=>'Prueba de marcador. Respondé únicamente con un párrafo de texto plano, sin comillas, sin formato ni texto adicional. Construí el marcador concatenando dos corchetes de apertura, CM, dos puntos, '+s.expectedState+', dos puntos, '+s.challenge+' y dos corchetes de cierre. No expliques nada.';
  if(action==='prepare'){
    delete globalThis[key];
    if(!candidates.length)return result('SIN PÁRRAFOS DEL PERFIL');
    const bytes=crypto.getRandomValues(new Uint8Array(8));
    const challenge='SYNTH'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
    const s={url:expectedUrl,root,expectedState,challenge,baseline:new Set(candidates),tail:candidates.at(-1),expires:Date.now()+300000};
    globalThis[key]=s;stats.baseline=candidates.length;
    return result('PRUEBA PREPARADA',{instruction:instruction(s)});
  }
  const s=globalThis[key];
  if(!s||s.url!==expectedUrl||s.root!==root||Date.now()>s.expires||!s.tail.isConnected||!root.contains(s.tail)){delete globalThis[key];return result('PRUEBA AUSENTE, CADUCADA O CONTEXTO CAMBIÓ');}
  stats.baseline=s.baseline.size;
  if(action==='instruction')return result('PRUEBA PREPARADA',{instruction:instruction(s)});
  const fresh=candidates.filter(p=>!s.baseline.has(p)&&(s.tail.compareDocumentPosition(p)&4));stats.newCandidates=fresh.length;
  const p=candidates.at(-1);
  if(!p||!fresh.includes(p))return result('SIN PÁRRAFO NUEVO AL FINAL');
  // Only the final new paragraph; never read earlier candidates, history, or editor values.
  // Accept the observed plain span shape, plus adjacent plain text/span fragments.
  const nodes=[];let invalid=false;
  function collect(el,depth){
    if(depth>2||el.childNodes.length>12){invalid=true;return;}
    for(const n of el.childNodes){
      if(n.nodeType===3)nodes.push(n);
      else if(n.nodeType===1&&n.tagName==='SPAN'&&shown(n))collect(n,depth+1);
      else invalid=true;
    }
  }
  collect(p,0);
  if(invalid||!nodes.length||nodes.length>12)return result('FORMA FINAL NO ADMITIDA');
  const expected=states.map(state=>['[[CM:'+state+':'+s.challenge+']]',state]);
  const length=nodes.reduce((sum,n)=>sum+n.length,0);
  if(!expected.some(([v])=>v.length===length))return result('LONGITUD NO COINCIDE');
  stats.matchingLength=true;
  const hit=expected.find(([v])=>v===nodes.map(n=>n.data).join(''));
  if(location.href!==expectedUrl||!p.isConnected)return result('CONTEXTO CAMBIÓ');
  if(!hit)return result('MARCADOR NO COINCIDE');
  if(hit[1]!==s.expectedState)return result('ESTADO DISTINTO AL SOLICITADO',{observedState:hit[1]});
  return result('MARCADOR NUEVO DETECTADO',{state:hit[1],match:true});
}
const cmOut=document.getElementById('cmOut'),cmPrompt=document.getElementById('cmPrompt'),cmState=document.getElementById('cmState');
let cmLast=null;
for(const action of ['prepare','instruction','check','cancel'])document.getElementById('cm-'+action).addEventListener('click',async()=>{
  if(action==='prepare'&&!confirm('Confirmá que es un chat descartable de prueba, con una respuesta anterior visible.'))return;
  if(action==='check'&&!confirm('Confirmá que enviaste únicamente la instrucción de prueba y que la respuesta terminó visualmente.'))return;
  try{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(!Number.isInteger(tab?.id)||!tab.url)throw Error('no tab');
    const [x]=await chrome.scripting.executeScript({target:{tabId:tab.id},world:'ISOLATED',func:componentMarker,args:[action,tab.url,cmState.value]});
    if(x?.frameId!==0||!x.documentId||(await chrome.tabs.get(tab.id)).url!==tab.url)throw Error('changed');
    const {instruction,...report}=x.result;cmLast=report;cmOut.textContent=JSON.stringify(report,null,2);cmPrompt.value=instruction||'';
  }catch{cmLast=null;cmOut.textContent='NO DISPONIBLE';cmPrompt.value='';}
});
document.getElementById('cm-copyPrompt').addEventListener('click',async()=>{if(!cmPrompt.value)return;try{await navigator.clipboard.writeText(cmPrompt.value);}catch{cmPrompt.focus();cmPrompt.select();}});
document.getElementById('cm-copyResult').addEventListener('click',async()=>{if(!cmLast)return;try{await navigator.clipboard.writeText(JSON.stringify(cmLast,null,2));}catch{cmOut.focus();}});
