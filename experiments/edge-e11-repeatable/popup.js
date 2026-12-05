// Passive diagnostic only. No message text, network, clicking, or host changes.
function inspect(action, kind, expectedUrl){
  const key='__cm042';
  const types=['marker','send','stop','copy','composer'];
  const allowed=['scan','arm','read','cancel'];
  if(!allowed.includes(action)||!types.includes(kind)||location.href!==expectedUrl||!/^https:\/\/chatgpt\.com\/(?:g\/[^/?#]+\/)?c\/[A-Za-z0-9_-]+\/?$/.test(location.origin+location.pathname))return {status:'DESTINO NO ADMITIDO'};
  const visible=e=>e.isConnected&&e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'&&!e.closest('[hidden],[inert],[aria-hidden="true"]');
  const queries={turnAssistant:'article[data-turn="assistant"],section[data-turn="assistant"]',turnUser:'article[data-turn="user"],section[data-turn="user"]',roleAssistant:'[data-message-author-role="assistant"]',roleUser:'[data-message-author-role="user"]',markdown:'.markdown',prose:'.prose',messageContent:'[data-message-content]',send:'button[data-testid="send-button"],button[data-testid="composer-send-button"],button[type="submit"][aria-label="Enviar" i],button[type="submit"][aria-label="Send" i]',stop:'button[data-testid="stop-button"],button[data-testid="composer-stop-button"],button[aria-label="Detener" i],button[aria-label="Stop generating" i]',copy:'button[data-testid="copy-turn-action-button"]',composer:'#prompt-textarea,[contenteditable="true"][role="textbox"]',interactive:'button[data-d-component="button"]'};
  const count=root=>Object.fromEntries(Object.entries(queries).map(([k,s])=>{const a=[...root.querySelectorAll(s)];return [k,{total:a.length,visible:a.filter(visible).length}]}));
  const clean=(v,values)=>v===null?null:values.includes(v)?v:'other';
  function describe(e){
    if(!e||e.nodeType!==1)return null;
    const a=n=>e.getAttribute(n);
    return {tag:clean(e.tagName.toLowerCase(),['p','span','div','section','article','main','button','textarea','input','form','iframe','body','html','pre','code','blockquote','li','ul','ol','table','svg','path']),role:clean(a('data-message-author-role'),['assistant','user','tool','system']),turn:clean(a('data-turn'),['assistant','user','tool','system']),ariaRole:clean(a('role'),['button','textbox','main','article','group','region']),type:clean(a('type'),['button','submit','text']),testid:clean(a('data-testid'),['send-button','composer-send-button','stop-button','composer-stop-button','copy-turn-action-button']),turnTestId:/^conversation-turn-/.test(a('data-testid')||''),label:clean(a('aria-label'),['Enviar','Send','Detener','Stop generating','Stop','Copiar','Copy']),component:clean(a('data-d-component'),['button']),editorId:a('id')==='prompt-textarea',editable:clean(a('contenteditable'),['true','false','plaintext-only']),markdown:e.classList.contains('markdown'),prose:e.classList.contains('prose'),messageContent:e.hasAttribute('data-message-content'),visible:visible(e)};
  }
  function stop(){const s=globalThis[key];if(s?.cleanup)s.cleanup();delete globalThis[key];}
  if(action==='cancel'){stop();return {status:'CANCELADO'};}
  if(action==='scan'){
    const mains=[...document.querySelectorAll('main')];
    return {status:'DIAGNÓSTICO',schema:1,lang:clean(document.documentElement.getAttribute('lang'),['es','es-ES','es-AR','en','en-US','en-GB','pt','pt-BR']),documentVisible:document.visibilityState==='visible',mainTotal:mains.length,mainVisible:mains.filter(visible).length,frames:document.querySelectorAll('iframe').length,document:count(document),main:mains.length===1?count(mains[0]):null,maySend:false};
  }
  if(action==='read'){
    const s=globalThis[key];if(!s||s.url!==expectedUrl||Date.now()>s.expires){stop();return {status:'SIN SELECCIÓN O CADUCADA'};}
    return s.report||{status:'ESPERANDO SELECCIÓN',kind:s.kind};
  }
  stop();
  const s={url:expectedUrl,kind,expires:Date.now()+120000,report:null};let hovered=null;
  const move=e=>{hovered=e.target?.nodeType===1?e.target:null;};
  const finish=()=>{document.removeEventListener('pointermove',move,true);document.removeEventListener('keydown',press,true);clearTimeout(timer);};
  const press=e=>{
    if(!e.isTrusted||e.code!=='KeyK'||!e.altKey||!e.shiftKey||e.ctrlKey||e.metaKey)return;
    if(!hovered||!hovered.isConnected||location.href!==expectedUrl||Date.now()>s.expires)return;
    e.preventDefault();e.stopImmediatePropagation();
    const target=kind==='marker'?hovered:(kind==='composer'?hovered.closest('textarea,input,[contenteditable="true"]')||hovered:hovered.closest('button,[role="button"]')||hovered);
    const ancestors=[];for(let n=target;n&&ancestors.length<12;n=n.parentElement)ancestors.push(describe(n));
    s.report={status:'SELECCIÓN CAPTURADA',kind,root:target.getRootNode()===document?'document':'other',inMain:!!target.closest('main'),ancestors,maySend:false};
    hovered=null;finish();
  };
  const timer=setTimeout(()=>{if(globalThis[key]===s){finish();hovered=null;delete globalThis[key];}},120000);
  s.cleanup=finish;globalThis[key]=s;document.addEventListener('pointermove',move,true);document.addEventListener('keydown',press,true);
  return {status:'SELECCIÓN ACTIVADA',kind};
}
const out=document.getElementById('out'),kind=document.getElementById('kind');
let lastReport=null;
for(const action of ['scan','arm','read','cancel'])document.getElementById(action).addEventListener('click',async()=>{
  try{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(!Number.isInteger(tab?.id)||!tab.url){out.textContent='PESTAÑA NO DISPONIBLE';return;}
    const [x]=await chrome.scripting.executeScript({target:{tabId:tab.id},world:'ISOLATED',func:inspect,args:[action,kind.value,tab.url]});
    const current=await chrome.tabs.get(tab.id);
    if(x?.frameId!==0||!x.documentId||current.url!==tab.url){out.textContent='DESTINO CAMBIÓ O NO DISPONIBLE';return;}
    lastReport=x.result||{status:'UNKNOWN'};out.textContent=JSON.stringify(lastReport,null,2);
    if(action==='arm'&&lastReport.status==='SELECCIÓN ACTIVADA')window.close();
  }catch{out.textContent='NO DISPONIBLE';}
});
document.getElementById('copy').addEventListener('click',async()=>{try{if(lastReport)await navigator.clipboard.writeText(JSON.stringify(lastReport,null,2));}catch{out.focus();}});
