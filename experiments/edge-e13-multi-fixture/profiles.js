// Shared restricted compatibility schema. No arbitrary CSS or executable rules.
globalThis.CMF4=(()=>{
 const states=['READY','WAITING','AUDIT_REQUIRED','BLOCKED','ERROR','COMPLETED'];
 const defaults={base:'auto',editorId:'',composerId:'',sendTestId:'',sendLabel:'',stopTestId:'',stopLabel:'',paragraphComponent:''};
 function config(v){if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!Object.hasOwn(defaults,k)))throw Error('Perfil inválido');const c={...defaults,...v};if(!['auto','component','legacy'].includes(c.base))throw Error('Base inválida');for(const k of Object.keys(defaults).filter(k=>k!=='base'))if(typeof c[k]!=='string'||(c[k]&&!(k.endsWith('Label')?/^[\p{L}][\p{L}\p{N} ._-]{0,60}$/u:/^[A-Za-z][A-Za-z0-9_-]{0,79}$/).test(c[k])))throw Error('Atributo técnico inválido: '+k);return c;}
 // Only existing conversations on the normal user interface, never a new-chat route.
 function route(raw){if(typeof raw!=='string')return null;const m=raw.match(/^https:\/\/fixture\.invalid\/(?:g\/[A-Za-z0-9_-]+\/)?c\/([A-Za-z0-9_-]+)\/?(?:[?#][^\s]*)?$/);return m?{chat:m[1]}:null;}
 function sameChat(a,b){const x=route(a),y=route(b);return !!x&&!!y&&x.chat===y.chat;}
 function selectors(v){const c=config(v),add=(s,k,a)=>c[k]?s+',['+a+'="'+c[k]+'"]':s;return {root:add('form,[data-testid="composer"],[data-testid="composer-container"],[data-testid="chat-input"],#composer','composerId','id'),editor:add('#prompt-textarea,textarea[data-testid="prompt-textarea"],#mobile-composer-prompt,textarea.wm-composer-textarea,[data-composer-markdown][contenteditable="true"][role="textbox"],[contenteditable="true"][role="textbox"],textarea[role="textbox"]','editorId','id'),send:add(add('button#composer-submit-button,button[data-testid="send-button"],button[data-testid="composer-send-button"],button[data-testid="composer-submit-button"],button[data-composer-submit],button[type="submit"][aria-label="Enviar" i],button[type="submit"][aria-label="Send" i],button[aria-label="Send prompt" i],button[aria-label="Enviar mensaje" i]','sendTestId','data-testid'),'sendLabel','aria-label'),stop:add(add('button[data-testid="stop-button"],button[data-testid="composer-stop-button"],button[aria-label="Detener" i],button[aria-label="Stop" i],button[aria-label="Stop generating" i],button[aria-label="Stop streaming" i],button[aria-label="Detener generación" i],button[aria-label="Detener respuesta" i],button[aria-label="Parar geração" i]','stopTestId','data-testid'),'stopLabel','aria-label'),component:c.paragraphComponent?'p[data-d-component="'+c.paragraphComponent+'"]':'p[data-d-component]',role:'article[data-turn="assistant"],section[data-turn="assistant"],[data-message-author-role="assistant"]',copy:'button[data-testid="copy-turn-action-button"]',block:'[data-testid="pause-button"],[data-testid="tool-approval"],[data-testid="approve-tool-call"],[data-testid="tool-call-approval"],[data-testid="conversation-turn-error-message"],[data-testid="composer-follow-up"],[data-logged-out],button[data-testid="continue-generating-button"],button[aria-label="Continue generating" i],button[aria-label="Continuar generando" i]'};}
 function id(prefix){return prefix+Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();}
 function prompt(t){if(typeof t?.text!=='string'||!t.text.trim())throw Error('TEXTO VACÍO');return t.text.replaceAll('{{CM_NONCE}}',t.challenge);}
 function compactReport(r){
 if(r.diagnosticFormat===2)return r;
 const counts=new Map();for(const item of r.trace||[]){let entry=counts.get(item.event);if(!entry){entry={event:item.event,count:0,firstMs:item.ms};counts.set(item.event,entry);}entry.count++;entry.ms=item.ms;if(typeof item.reason==='string')entry.reason=item.reason;if(Number.isFinite(item.msGap))entry.msGap=item.msGap;}
 const control=(r.controlTrace||[]).at(-1);const {buttons,...controlSummary}=control||{};
 return {...r,diagnosticFormat:2,trace:[...counts.values()],controlTrace:control?[controlSummary]:[],diagnosticEvents:(r.trace||[]).length,diagnosticControlSamples:(r.controlTrace||[]).length};
}
 function endCandidate(c,m,seen,disappeared){return !!c.scope&&c.stop===0&&c.block===0&&c.busy===0&&(m.match===true||(seen&&disappeared));}
 // Explicitly chosen UI helper: the message is visible and editable before any send.
 function withContinuationProtocol(text){
  if(typeof text!=='string'||!text.trim())throw Error('Ingresá un mensaje primero.');
  if(text.includes('[[CM:READY:{{CM_NONCE}}]]'))return text;
  if(text.includes('[[CM:')||text.includes('{{CM_NONCE}}'))throw Error('El mensaje ya contiene un marcador; revisalo manualmente.');
  return text+'\n\nAl finalizar tu respuesta, incluí exactamente uno de los siguientes marcadores en un párrafo independiente de texto plano, sin formato ni texto posterior. Elegí READY solo si podés continuar sin intervención humana; WAITING si necesitás una decisión o intervención; AUDIT_REQUIRED si hace falta auditoría; BLOCKED si no podés avanzar; ERROR si hubo un error; COMPLETED si el trabajo terminó. No inventes avance ni uses READY si no corresponde.\n'+states.map(s=>'[[CM:'+s+':{{CM_NONCE}}]]').join('\n');
 }
 function validAuto(a){return !!a&&Number.isSafeInteger(a.delayMs)&&a.delayMs>=0&&a.delayMs<=2147483647&&Number.isSafeInteger(a.limit)&&a.limit>0;}
 function validAlias(a){return typeof a==='string'&&a.length>=1&&a.length<=120&&a.trim()===a&&!/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(a);}
 const projects=(()=>{
const clone=x=>JSON.parse(JSON.stringify(x));
const fail=m=>{throw Error(m);};
const validId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]+$/.test(x);
const validName=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=120&&!/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(x);
const empty=()=>({version:1,projects:[],links:[]});
function project(state,id){return state.projects.find(x=>x.id===id)||fail('Proyecto inexistente');}
function linked(state,chat){return state.links.find(x=>x.chat===chat);}
function addProject(state,id,name){if(!validId(id)||!validName(name)||state.projects.some(p=>p.id===id))fail('Proyecto inválido o duplicado');const next=clone(state);next.projects.push({id,name});return next;}
function renameProject(state,id,name){project(state,id);if(!validName(name))fail('Nombre inválido');const next=clone(state);next.projects.find(x=>x.id===id).name=name;return next;}
function attach(state,projectId,chat,registered){project(state,projectId);if(!validId(chat)||!registered.includes(chat)||linked(state,chat))fail('Chat no registrado o ya vinculado');const next=clone(state);next.links.push({projectId,chat,previous:null,archived:false});return next;}
function replace(state,oldChat,newChat,registered,confirmed,oldStopped){
 const previous=linked(state,oldChat);if(confirmed!==true||oldStopped!==true||!previous||previous.archived||oldChat===newChat||!validId(newChat)||!registered.includes(newChat)||linked(state,newChat))fail('Reemplazo no confirmado, activo o inválido');
 const next=clone(state);next.links.find(x=>x.chat===oldChat).archived=true;next.links.push({projectId:previous.projectId,chat:newChat,previous:oldChat,archived:false});return next;
}
function inheritedSettings(old){
 if(!old||typeof old.message!=='string'||!old.message.trim()||!old.auto||!Number.isSafeInteger(old.auto.delayMs)||old.auto.delayMs<0||old.auto.delayMs>2147483647||!Number.isSafeInteger(old.auto.limit)||old.auto.limit<1)fail('Ajustes inválidos');
 return {message:old.message,auto:{delayMs:old.auto.delayMs,limit:old.auto.limit}};
}
function groups(state,rows){
 const byChat=new Map(rows.map(x=>[x.chat,x]));
 const projects=state.projects.map(p=>({...p,active:[],historical:[]}));
 for(const link of state.links){const p=projects.find(x=>x.id===link.projectId);if(!p)continue;const info={chat:link.chat,previous:link.previous,registered:byChat.has(link.chat),row:byChat.get(link.chat)||null};(link.archived||!info.registered?p.historical:p.active).push(info);}
 return {projects,ungrouped:rows.filter(x=>!linked(state,x.chat))};
}

return {empty,addProject,renameProject,attach,replace,inheritedSettings,groups};})();
 return {compactReport,projects,states,defaults,config,route,sameChat,selectors,id,prompt,endCandidate,validAlias,validAuto,withContinuationProtocol};
})();
