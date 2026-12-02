// Read-only E11 diagnostic. No sender, storage API, network or response history text.
function probe(action, expectedUrl, challenge) {
  const key = '__cmE11_041';
  const stateNames = ['READY','WAITING','AUDIT_REQUIRED','BLOCKED','ERROR','COMPLETED'];
  const stats = {main:0,frames:0,turnAssistant:0,turnUser:0,roleAssistant:0,roleUser:0,content:0,copy:0,copyVisible:0,stop:0};
  const result = (status, state='UNKNOWN', match=false, newTurn=false) => ({status,state,match,newTurn,diagnostic:stats,terminal:'UNKNOWN',maySend:false});
  if (!['arm','check'].includes(action) || !['SYNTH00000005','SYNTH00000006'].includes(challenge)) return result('PRUEBA NO ADMITIDA');
  if (location.href!==expectedUrl || !/^https:\/\/chatgpt\.com\/(?:g\/[^/?#]+\/)?c\/[A-Za-z0-9_-]+\/?$/.test(location.origin+location.pathname)) return result('DESTINO NO ADMITIDO');
  if (document.visibilityState!=='visible') return result('PESTAÑA NO VISIBLE');
  const visible = e => e.isConnected && e.getClientRects().length>0 && getComputedStyle(e).visibility==='visible' && !e.closest('[hidden],[inert],[aria-hidden="true"]');
  if(action==='arm')delete globalThis[key];
  const mains = [...document.querySelectorAll('main')].filter(visible);
  stats.main=mains.length; stats.frames=document.querySelectorAll('iframe').length;
  if (mains.length>1) return result('ÁMBITO PRINCIPAL AMBIGUO');
  const root = mains[0] || document;
  const wrapSelector='article[data-turn="assistant"],section[data-turn="assistant"],article[data-turn="user"],section[data-turn="user"]';
  const roleSelector='[data-message-author-role="assistant"],[data-message-author-role="user"]';
  const wrappers=[...root.querySelectorAll(wrapSelector)], roles=[...root.querySelectorAll(roleSelector)];
  stats.turnAssistant=wrappers.filter(e=>e.getAttribute('data-turn')==='assistant').length;
  stats.turnUser=wrappers.length-stats.turnAssistant;
  stats.roleAssistant=roles.filter(e=>e.getAttribute('data-message-author-role')==='assistant').length;
  stats.roleUser=roles.length-stats.roleAssistant;
  const profile=wrappers.length?'turn':'role'; stats.profile=profile;
  const attr=profile==='turn'?'data-turn':'data-message-author-role';
  const raw=profile==='turn'?wrappers:roles;
  // Collapse nested representations of the same turn; reject mixed nested roles.
  if(raw.some(a=>raw.some(b=>a!==b&&a.contains(b)&&a.getAttribute(attr)!==b.getAttribute(attr)))) return result('ROLES ANIDADOS CONTRADICTORIOS');
  const turns=raw.filter(e=>!raw.some(a=>a!==e&&a.contains(e)));
  const last=turns.at(-1)||null;
  const user=turns.filter(e=>e.getAttribute(attr)==='user').at(-1)||null;
  const assistant=turns.filter(e=>e.getAttribute(attr)==='assistant').at(-1)||null;
  // A newer visible role outside a turn wrapper may mean the wrapper profile is incomplete.
  if(profile==='turn'&&last&&roles.some(e=>visible(e)&&!wrappers.some(w=>w.contains(e))&&(last.compareDocumentPosition(e)&4))) return result('PERFILES DE TURNO EN CONFLICTO');
  if(profile==='turn'&&last&&roles.some(e=>last.contains(e)&&e.getAttribute('data-message-author-role')!==last.getAttribute(attr))) return result('AUTOR EN CONFLICTO');
  if(action==='arm'){
    if(!last||!visible(last)||last!==assistant) return result('PREPARAR CON RESPUESTA ANTERIOR VISIBLE');
    globalThis[key]={url:expectedUrl,challenge,root,profile,last,user,assistant,count:turns.length,expires:Date.now()+300000};
    return result('PRUEBA PREPARADA');
  }
  if(!last||last!==assistant||!user||!visible(last)||!visible(user)||!(user.compareDocumentPosition(last)&4)) return result('TURNO ACTUAL NO IDENTIFICADO');
  const baseline=globalThis[key];
  const fresh=!!(baseline&&baseline.url===expectedUrl&&baseline.challenge===challenge&&baseline.root===root&&baseline.profile===profile&&Date.now()<=baseline.expires&&baseline.last.isConnected&&baseline.last!==last&&baseline.user!==user&&baseline.assistant!==assistant&&turns.length===baseline.count+2&&(baseline.last.compareDocumentPosition(user)&4));
  if(!fresh) return result('SIN TURNO NUEVO VINCULADO');
  let actionRoot=last;
  if(profile==='role'){
    const outer=last.closest('article,section');
    if(outer&&outer.querySelectorAll(roleSelector).length===1)actionRoot=outer;
  }
  const copy=[...actionRoot.querySelectorAll('button[data-testid="copy-turn-action-button"]')];
  stats.copy=copy.length; stats.copyVisible=copy.filter(visible).length;
  stats.stop=[...document.querySelectorAll('button[data-testid="stop-button"],button[data-testid="composer-stop-button"],button[aria-label="Detener" i],button[aria-label="Stop generating" i]')].filter(visible).length;
  // Upstream-informed content variants, only within the selected new assistant turn.
  const blocks=[...last.querySelectorAll('[data-message-content],.markdown,.prose')];
  stats.content=blocks.length;
  const leaves=blocks.filter(e=>!blocks.some(b=>b!==e&&e.contains(b)));
  const block=leaves.at(-1)||last;
  if(!visible(block)||block.closest('blockquote,pre,code,li,table'))return result('CONTENIDO FINAL NO ADMITIDO','UNKNOWN',false,true);
  let p=block.lastElementChild;
  // Allow ordinary wrappers around the final paragraph, not a broad paragraph scan.
  for(let i=0;i<4&&p&&['DIV','SECTION'].includes(p.tagName)&&p.children.length===1;i++)p=p.lastElementChild;
  if(!p||p.tagName!=='P'||!visible(p)||p.closest('blockquote,pre,code,li,table'))return result('PÁRRAFO FINAL NO ADMITIDO','UNKNOWN',false,true);
  let leaf=p;
  for(let i=0;i<3&&leaf.childNodes.length===1&&leaf.firstChild.nodeType===1&&leaf.firstChild.tagName==='SPAN';i++)leaf=leaf.firstChild;
  const n=leaf.firstChild;
  const expected=stateNames.map(s=>['[[CM:'+s+':'+challenge+']]',s]);
  if(!visible(leaf)||leaf.childNodes.length!==1||!n||n.nodeType!==3||!expected.some(([v])=>v.length===n.length))return result('FORMA FINAL NO COINCIDE','UNKNOWN',false,true);
  const hit=expected.find(([v])=>v===n.data);
  if(location.href!==expectedUrl||!last.isConnected)return result('CONTEXTO CAMBIÓ');
  return hit?result('MARCADOR DETECTADO',hit[1],true,true):result('MARCADOR NO COINCIDE','UNKNOWN',false,true);
}
