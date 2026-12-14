// Shared restricted compatibility schema. No arbitrary CSS or executable rules.
globalThis.CMF4=(()=>{
 const states=['READY','WAITING','AUDIT_REQUIRED','BLOCKED','ERROR','COMPLETED'];
 const legacyV2States=['CONTINUAR','WAITING','INTERVENCION','FINALIZADO'];
 const interventionStates=['INTERVENCION','INTERVENCION_NORMAL','INTERVENCION_CRITICA'];
 const v2States=[...legacyV2States,'INTERVENCION_NORMAL','INTERVENCION_CRITICA'];
 const interventionSeverity=s=>s==='INTERVENCION_NORMAL'?'normal':s==='INTERVENCION_CRITICA'?'critical':'unknown';
 const canonical=s=>({CONTINUAR:'READY',FINALIZADO:'COMPLETED'})[s]||s;
 const knownState=s=>states.includes(s)||interventionStates.includes(s);
 const suffixV1='\n\nAl finalizar tu respuesta, incluí exactamente uno de los siguientes marcadores en un párrafo independiente de texto plano, sin formato ni texto posterior. Elegí READY solo si podés continuar sin intervención humana; WAITING si necesitás una decisión o intervención; AUDIT_REQUIRED si hace falta auditoría; BLOCKED si no podés avanzar; ERROR si hubo un error; COMPLETED si el trabajo terminó. No inventes avance ni uses READY si no corresponde.\n'+states.map(s=>'[[CM:'+s+':{{CM_NONCE}}]]').join('\n');
 const suffixV2Old='\n\nAl finalizar tu respuesta, incluí exactamente uno de estos marcadores en un párrafo independiente de texto plano, sin formato ni texto posterior. CONTINUAR: hay trabajo útil que podés ejecutar sin intervención humana. WAITING: existe una condición temporal que podrás volver a comprobar al recibir otro mensaje, sin necesitar una decisión humana; el monitor esperará 1 minuto, luego 5 minutos y al tercer WAITING consecutivo se detendrá. INTERVENCION: necesitás una decisión, autorización, auditoría, resolver un error o bloqueo, o hay incertidumbre; no uses WAITING para cuota, permisos ni intervención humana. FINALIZADO: el trabajo solicitado terminó. No inventes avances.\n' +legacyV2States.map(s=>'[[CM:'+s+':{{CM_NONCE}}]]').join('\n');
 const suffixV2=suffixV2Old.replace('el monitor esperará 1 minuto, luego 5 minutos y al tercer WAITING consecutivo se detendrá.','al primer WAITING el monitor esperará 1 minuto y enviará el mensaje de continuación; al segundo consecutivo esperará 5 minutos y volverá a enviarlo; al tercero consecutivo se detendrá y pedirá intervención. CONTINUAR reinicia la racha.');
 // Same v2 wire semantics; only the instruction envelope varies.
 const bootstrapSuffix='\n\nChat Monitor: si tu proyecto ya usa AGENTS.md u otro archivo operativo que consultás habitualmente, verificá si las reglas generales de cierre que siguen ya están registradas. Si faltan o están desactualizadas, actualizá únicamente ese apartado si ya tenés acceso y autorización para modificarlo. No crees archivos innecesarios, no dupliques reglas, no guardes el identificador de turno ni modifiques reglas ajenas. Si no hay un archivo adecuado o permiso, aplicá el protocolo en este chat sin detener el trabajo por eso.'+suffixV2;
 const shortSuffix='\n\nCM: cerrá con [[CM:ESTADO:{{CM_NONCE}}]], reemplazá ESTADO por CONTINUAR, WAITING, INTERVENCION o FINALIZADO. Último párrafo independiente, texto plano, sin texto posterior.';
 const bootstrapSuffixOld=bootstrapSuffix.replace(suffixV2,suffixV2Old);
 // Instruction revisions are independent of the four-state wire protocol.
 const compactV2='\n\nCM: CONTINUAR=podés avanzar sin intervención humana; WAITING=condición temporal comprobable en otro turno sin intervención (no cuota, permiso ni bloqueo); INTERVENCION=acción o decisión humana necesaria; FINALIZADO=objetivo cumplido. No inventes avances. Cerrá con [[CM:ESTADO:{{CM_NONCE}}]] sustituyendo ESTADO; último párrafo independiente, texto plano, sin texto posterior.';
 const minimalV2=shortSuffix.replace('CM: cerrá','CM: protocolo mínimo; cerrá');
 const compactClassified=compactV2.replace('INTERVENCION=acción o decisión humana necesaria;','INTERVENCION_NORMAL=consulta rutinaria dentro de delegación vigente; INTERVENCION_CRITICA=decisión humana, nuevo permiso, riesgo, bloqueo o duda; si ya podés continuar, usá CONTINUAR;');
 const minimalClassified=minimalV2.replace('INTERVENCION o FINALIZADO','INTERVENCION_NORMAL, INTERVENCION_CRITICA o FINALIZADO').replace('Último párrafo','NORMAL solo dentro de delegación vigente; duda o nueva autorización=CRITICA. Último párrafo');
 const envelopes=[
  {suffix:minimalClassified,version:2,revision:'minimal-explicit',full:true},
  {suffix:compactClassified,version:2,revision:'compact-self-contained',full:true},
  {suffix:minimalV2,version:2,revision:'minimal-explicit',full:true},
  {suffix:bootstrapSuffix,version:2,revision:'bootstrap-legacy',full:true},
  {suffix:bootstrapSuffixOld,version:2,revision:'bootstrap-old',full:true},
  {suffix:suffixV2,version:2,revision:'long-legacy',full:true},
  {suffix:suffixV2Old,version:2,revision:'long-old',full:true},
  {suffix:compactV2,version:2,revision:'compact-self-contained',full:true},
  {suffix:shortSuffix,version:2,revision:'short-legacy',full:false},
  {suffix:suffixV1,version:1,revision:'v1-generated',full:true}
 ];
 function templateInfo(text){if(typeof text!=='string')throw Error('Mensaje inválido');const e=envelopes.find(x=>text.endsWith(x.suffix));return e?{version:e.version,revision:e.revision,full:e.full,message:text.slice(0,-e.suffix.length)}:{version:1,revision:'custom',full:false,message:text};}
 function cleanMessage(text){return templateInfo(text).message;}
 function withProtocolV2(text,mode='full'){if(!['full','minimal'].includes(mode))throw Error('Modo de instrucciones inválido');const clean=cleanMessage(text);if(!clean.trim())throw Error('Ingresá un mensaje primero.');if(clean.includes('[[CM:')||clean.includes('{{CM_NONCE}}'))throw Error('El mensaje contiene un protocolo personalizado; revisalo antes de iniciar.');return clean+(mode==='minimal'?minimalClassified:compactClassified);}
 function protocolVersion(text){return typeof text==='string'?templateInfo(text).version:1;}
 function fullV2Template(text){if(typeof text!=='string')return false;const v=templateInfo(text);return v.version===2&&v.full&&!!v.message.trim();}
 function sessionMessage(template,attempt){if(!fullV2Template(template))return template;if(!Number.isSafeInteger(attempt)||attempt<0)throw Error('Turno inválido');return templateInfo(template).revision==='minimal-explicit'?template:withProtocolV2(template);}
 // Pure planning only. The worker still validates current destination, receipt,
 // lease, outstanding orders and consent before dispatch; no authority in this object.
 function planSession({text,seed='',auto,balance=null,mode='auto',allowCustomLegacy=false}){
  if(typeof text!=='string'||typeof seed!=='string'||!['auto','new','balance'].includes(mode))throw Error('Ajustes de sesión inválidos');
  const instructions=auto?.instructionMode??'full';if(instructions==='off')throw Error('Instrucciones desactivadas: usá Enviar una vez. No se inicia una sesión automática sin protocolo verificable.');if(!['full','minimal'].includes(instructions))throw Error('Modo de instrucciones inválido');
  const clean=cleanMessage(text),custom=clean.includes('[[CM:')||clean.includes('{{CM_NONCE}}');
  if(custom&&instructions==='minimal')throw Error('El mensaje contiene un protocolo personalizado; quitá sus marcadores antes de elegir instrucciones mínimas.');
  const recurring=allowCustomLegacy&&custom&&text.includes('[[CM:READY:{{CM_NONCE}}]]')?text:withProtocolV2(text,instructions);
  const version=protocolVersion(recurring),initial=seed.trim()?(version===1?withContinuationProtocol(seed):withProtocolV2(seed,instructions)):undefined;
  if(initial&&protocolVersion(initial)!==version)throw Error('La respuesta inicial y el mensaje habitual deben usar el mismo protocolo.');
  const available=balance?.status==='available'&&typeof balance.id==='string'&&balance.id&&Number.isSafeInteger(balance.remaining)&&balance.remaining>0;
  const use=mode==='balance'||mode==='auto'&&available;if(use&&!available)throw Error('Saldo no disponible');
  if(use&&balance.remaining===1)return {kind:'sendTarget',budget:'balance',total:1,version,first:initial??recurring,recurring,fields:{text:initial??recurring,handoffId:balance.id}};
  if(!validAuto(auto))throw Error('Revisá demora, cantidad de continuaciones y mensaje periódico.');
  const planned=copyAuto({...auto,limit:use?balance.remaining-1:auto.limit});
  return {kind:'pilotStart',budget:use?'balance':'new',total:planned.limit+1,version,first:initial??recurring,recurring,fields:{text:recurring,auto:planned,supervised:true,...(initial?{seedText:initial}:{}),...(use?{handoffId:balance.id}:{})}};
 }
 const validWaitDelays=v=>Array.isArray(v)&&v.length<=50&&v.every(ms=>Number.isSafeInteger(ms)&&ms>=1000&&ms<=2147483647);
 const waitDelays=p=>p?.waitDelays===undefined?[60000,300000]:p.waitDelays;
 function nextPolicy(p,state){const streak=p?.waitStreak??0,delays=waitDelays(p);if(!validWaitDelays(delays)||!Number.isSafeInteger(streak)||streak<0||streak>delays.length)return {allow:false,reason:'INVALID_WAIT_STREAK'};if(state==='READY')return {allow:true,delayMs:p.delayMs,streak:0};if(state==='WAITING'&&p.protocolVersion===2){const next=streak+1;return streak===delays.length?{allow:false,reason:'WAITING_ESCALATED',streak:next}:{allow:true,delayMs:delays[streak],streak:next};}return {allow:false,reason:state==='COMPLETED'?'COMPLETED':'INTERVENTION'};}
 // Stored observation is not a lease or evidence of live generation.
 function observationView(row){const r=row.report||{},manual=r.mode==='observe'||r.mode===undefined&&r.delivery==='MANUAL';if(!manual)return {kind:'none',label:'Sin observación independiente',detail:'No hay un informe de observación explícita.'};if(!row.registered)return {kind:'disconnected',label:'Observación anterior',detail:'Sin vínculo registrado; actividad actual desconocida.'};if(r.storedActive)return {kind:'stored',label:'Observación registrada',detail:'Sin continuación automática por esta observación; actividad en vivo no comprobada.'};return {kind:'ended',label:'Observación local terminada',detail:'Informe local guardado; no certifica el estado actual del chat.'};}
 function connectionLost(s={}){const reason=(s.reason||'').replace(/^CONTINUATION_/,'');return !s.active&&(s.status?.includes('SESIÓN PERDIDA')||['PAGEHIDE','OFFLINE','FREEZE','DESTINATION_LOST','SESSION_LOST','JOB_CHANGED','SIN CONEXIÓN','SUSPENSIÓN','DOCUMENTO O CHAT CAMBIÓ'].includes(reason));}
 function presentation(row,now=Date.now()){
 const s=row.session||{},r=row.report||{},reason=s.reason||'',state=r.match&&!r.ambiguous&&!r.storedActive&&r.correlated&&r.delivery==='MARKER_RECEIVED'?r.state:null;
 const out=(key,label,detail)=>({key,label,detail});
 const remaining=()=>{if(!Number.isFinite(s.estimatedDueAt))return s.status?.toLowerCase()||'espera programada';const sec=Math.max(0,Math.ceil((s.estimatedDueAt-now)/1000));return sec===0?'demora cumplida; comprobación pendiente':'restan aprox. '+(sec>=60?Math.floor(sec/60)+' min ':'')+(sec%60)+' s';};
 if(s.active){if(s.status==='CONTINUACIÓN VENCIDA SIN CONFIRMAR')return out('running','Continuación sin confirmar','La demora venció y el navegador no confirmó la continuación; podés pausar y revisar.');if(s.status==='CIERRE GUARDADO; LEASE SIN CONFIRMAR')return out('running','Cierre guardado','Falta confirmar la continuación · '+remaining());if(s.status==='VERIFICANDO CONTINUIDAD')return out('running','Verificando continuidad','Controles temporalmente no disponibles; sin envío ni intervención requerida.');if(s.status==='RECUPERANDO CONEXIÓN')return out('running','Recuperando conexión',Number.isFinite(s.connectionPendingSince)&&now-s.connectionPendingSince>=1800000?'Más de 30 min sin confirmar; continúa comprobando':'Esperando confirmación del navegador');if(s.status==='ESPERANDO BOTÓN ENVIAR')return out('running','Esperando control de envío','Texto preparado; todavía no se envió');if(s.status==='ESPERANDO FIN DE GENERACIÓN')return out('running','Esperando generación previa','Orden reservada; aún no se confirmó el envío. Último estado guardado');if(s.status==='ESPERANDO CONTROL DE CIERRE'||s.status==='ESPERANDO MARCADOR O CIERRE')return out('running','Esperando confirmación de cierre',s.status==='ESPERANDO CONTROL DE CIERRE'?'Falta confirmar el cierre del turno':'Falta confirmar marcador o cierre del turno');if(s.temporaryWait)return out('running','Espera temporal','WAITING '+s.waitStreak+'/'+(s.waitTotal??3)+' · Próximo envío: '+remaining());if(s.status?.startsWith('ESPERA DE'))return out('running','Continuación programada',remaining()+' · sesión habilitada');if(r.storedActive&&r.observedGeneration)return out('running','En curso','Última observación: generando');return out('running','Sesión habilitada','Comprobación o respuesta en curso');}
 if(row.pending)return out('attention','Revisar entrega',r.storedActive?'Hay una observación guardada sin sesión activa. Revisá el chat original y conciliá si corresponde.':'No está confirmada; revisá el chat original');
 if(state==='COMPLETED')return out('finished','Finalizado','El agente informó que terminó');
 if(connectionLost(s))return out('attention','Revisar conexión','Sesión detenida o sin confirmar');
 if(reason==='RECONNECTED'&&(!state||state==='READY'||state==='WAITING'))return out('paused','Reconectado','Conexión verificada; podés reanudar la sesión anterior');
 if(reason==='WAITING_ESCALATED'&&state==='READY'&&row.registered)return out('paused','Resolución recibida','Última respuesta confirmada; podés reanudar');
 if(reason==='WAITING_ESCALATED')return out('attention','Necesita intervención',Number.isSafeInteger(s.waitTotal)&&s.waitTotal>0?'WAITING '+s.waitTotal+'/'+s.waitTotal+' · Secuencia de esperas agotada':'Secuencia de esperas WAITING agotada');
 if(reason.startsWith('CONTINUATION_')||reason==='DUE_UNCONFIRMED'){const code=reason.replace(/^CONTINUATION_/,'');const labels={HUMAN:'Intervención manual',STOP:'Pausa o revocación local',PAGEHIDE:'Documento cerrado',OFFLINE:'Sin conexión',FREEZE:'Documento suspendido',MARKER_CHANGED:'Marcador modificado',STRUCTURE_CHANGED:'Cambio material del turno o bloqueo',CONTROL_CHANGED:'Control de generación o bloqueo',PREFLIGHT:'No se confirmó identidad o estado del turno',GAP:'Reloj no válido',STORAGE_ERROR:'Error de almacenamiento',DUE_UNCONFIRMED:'Controlador sin confirmación',NOT_CONFIRMED:'Arranque siguiente no confirmado'};if(code==='HUMAN'||code==='STOP')return out('paused','Pausado',labels[code]);return out('attention','Continuación detenida',(labels[code]||'No se confirmó la continuidad')+'; respuesta anterior guardada.');}
 if(reason==='LIMIT')return out('paused','Límite alcanzado','Sesión detenida; podés iniciar otra');
 if(state==='INTERVENCION_NORMAL')return out('attention','Intervención normal','Declarada rutinaria por el agente; requiere revisión');
 if(state==='INTERVENCION_CRITICA')return out('attention','Intervención crítica','El agente solicita una decisión humana');
 if(['WAITING','INTERVENCION','AUDIT_REQUIRED','BLOCKED','ERROR'].includes(state))return out('attention','Necesita intervención','El agente solicitó atención');
 if(!row.registered)return out('attention','Reconectar','Acceso de sesión no registrado');
 if(['PAGEHIDE','OFFLINE','FREEZE','DESTINATION_LOST','SESSION_LOST','PREFLIGHT','JOB_CHANGED','STORAGE_ERROR','SIN CONEXIÓN','SUSPENSIÓN','DOCUMENTO O CHAT CAMBIÓ'].includes(reason)||s.status?.includes('SESIÓN PERDIDA'))return out('attention','Revisar conexión','Sesión detenida o sin confirmar');
 if(row.handoffResume?.wasEnabled&&!row.report)return out('attention','Chat actualizado','Continuación anterior conservada; falta verificar el turno manual');
 const observation=observationView(row);if(observation.kind==='stored')return out('running',observation.label,observation.detail);if(r.storedActive)return out('attention','Observación sin confirmar','Último dato guardado; no hay confirmación de actividad en vivo');
 if(['PAUSED','PAUSE_DURING_START','PILOTO PAUSADO','HUMAN','STOP','CANCELADA POR USUARIO','CANCELADA POR INTERVENCIÓN'].includes(reason)||s.status?.includes('PAUSADO'))return out('paused','Pausado','Sin continuación automática');
 if(reason&&reason!=='RESULTADO GUARDADO')return out('attention','Revisar sesión','El monitor detuvo la sesión');
 return out('idle','Sin sesión activa',state==='READY'?'Última respuesta permite continuar':'Elegí iniciar o enviar un mensaje');
 }
 function rowActions(row){const s=presentation(row),r=row.report||{},ready=r.match&&!r.ambiguous&&!r.storedActive&&r.correlated&&r.delivery==='MARKER_RECEIVED'&&r.state==='READY';const action=row.session?.active?'pause':!row.pending&&observationView(row).kind==='stored'?null:s.key==='attention'||s.key==='paused'||s.key==='idle'&&ready?'resume':null;return {action,resolve:action==='resume'&&['Necesita intervención','Intervención normal','Intervención crítica'].includes(s.label)&&row.registered===true&&!row.pending,block:action==='resume'?startBlock(row):''};}
 const defaults={base:'auto',editorId:'',composerId:'',sendTestId:'',sendLabel:'',stopTestId:'',stopLabel:'',paragraphComponent:''};
 function config(v){if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!Object.hasOwn(defaults,k)))throw Error('Perfil inválido');const c={...defaults,...v};if(!['auto','component','legacy'].includes(c.base))throw Error('Base inválida');for(const k of Object.keys(defaults).filter(k=>k!=='base'))if(typeof c[k]!=='string'||(c[k]&&!(k.endsWith('Label')?/^[\p{L}][\p{L}\p{N} ._-]{0,60}$/u:/^[A-Za-z][A-Za-z0-9_-]{0,79}$/).test(c[k])))throw Error('Atributo técnico inválido: '+k);return c;}
 // Only existing conversations on the normal user interface, never a new-chat route.
 function route(raw){if(typeof raw!=='string')return null;const m=raw.match(/^https:\/\/chatgpt\.com\/(?:g\/[A-Za-z0-9_-]+\/)?c\/([A-Za-z0-9_-]+)\/?(?:[?#][^\s]*)?$/);return m?{chat:m[1]}:null;}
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
 function validPeriodic(v){return v==null||typeof v==='object'&&Number.isSafeInteger(v.every)&&v.every>0&&typeof v.message==='string'&&!!v.message.trim()&&!v.message.includes('[[CM:')&&!v.message.includes('{{CM_NONCE}}');}
 function periodicFields(every,message){return String(every).trim()===''?null:{every:Number(every),message};}
 function validAuto(a){return !!a&&Number.isSafeInteger(a.delayMs)&&a.delayMs>=0&&a.delayMs<=2147483647&&Number.isSafeInteger(a.limit)&&a.limit>0&&validPeriodic(a.periodic)&&(a.waitDelays===undefined||validWaitDelays(a.waitDelays))&&(a.instructionMode===undefined||['full','minimal','off'].includes(a.instructionMode))&&(a.periodicRules===undefined||Array.isArray(a.periodicRules)&&(!a.periodicRules.length||!!a.periodic)&&a.periodicRules.every(v=>!!v&&validPeriodic(v)));}
 function reusableDefaults(v){if(!v||typeof v.message!=='string'||!v.message.trim()||!validAuto(v.auto))throw Error('Valores iniciales inválidos');const message=cleanMessage(v.message);if(!message.trim())throw Error('Mensaje inicial vacío');const out={message,auto:copyAuto(v.auto)};if(v.cfg!==undefined)out.cfg=config(v.cfg);if(v.expected!==undefined){if(!states.includes(v.expected))throw Error('Estado esperado inválido');out.expected=v.expected;}return out;}
 function startBlock(row,locked=false){return locked?'Operación en curso.':row.pending>0?'Revisá la entrega anterior antes de iniciar.':!row.registered?'Reconectá este chat antes de iniciar.':row.session?.active?'La sesión ya está activa.':'';}
 function copyAuto(a){if(!validAuto(a))throw Error('Ajustes automáticos inválidos');return {delayMs:a.delayMs,limit:a.limit,...(a.waitDelays!==undefined?{waitDelays:[...a.waitDelays]}:{}),...(a.periodic?{periodic:{every:a.periodic.every,message:a.periodic.message}}:{}),...(a.periodicRules?.length?{periodicRules:a.periodicRules.map(v=>({every:v.every,message:v.message}))}:{}),...(a.instructionMode&&a.instructionMode!=='full'?{instructionMode:a.instructionMode}:{})};}
 function continuation(p,state,attempt){
  const rules=p.periodic?[p.periodic,...(p.periodicRules??[])]:[],last=[p.lastPeriodicAttempt??0,...(p.lastPeriodicRules??(p.periodicRules??[]).map(()=>0))],at=attempt+(p.periodicOffset??0);
  if(rules.length&&(!rules.every(v=>v&&validPeriodic(v))||last.length!==rules.length||last.some(v=>!Number.isSafeInteger(v)||v<0)||!Number.isSafeInteger(at)))throw Error('Fase periódica inválida');
  const due=rules.map((rule,i)=>state==='READY'&&Number.isSafeInteger(attempt)&&attempt>0&&at-last[i]>=rule.every);
  const periodic=due.some(Boolean),message=rules.filter((_,i)=>due[i]).map(v=>v.message).join('\n\n');
  const template=periodic?(p.protocolVersion===2?withProtocolV2(message,templateInfo(p.message).revision==='minimal-explicit'?'minimal':'full'):withContinuationProtocol(message)):p.message;
  const patch={...(due[0]?{lastPeriodicAttempt:at}:{}),...(p.periodicRules?.length&&periodic?{lastPeriodicRules:last.slice(1).map((v,i)=>due[i+1]?at:v)}:{})};
  return {text:sessionMessage(template,attempt),periodic,patch};
 }
 function matchesReplyProtocol(text,reply){return ['full','minimal'].some(mode=>text===withProtocolV2(reply,mode))||text===reply+compactV2||text===reply+minimalV2;}
 function validAlias(a){return typeof a==='string'&&a.length>=1&&a.trim()===a&&!/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(a);}
 const projects=(()=>{
const clone=x=>JSON.parse(JSON.stringify(x));
const fail=m=>{throw Error(m);};
const validId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]+$/.test(x);
const validName=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&!/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(x);
const empty=()=>({version:1,projects:[],links:[]});
function project(state,id){return state.projects.find(x=>x.id===id)||fail('Proyecto inexistente');}
function linked(state,chat){return state.links.find(x=>x.chat===chat);}
function addProject(state,id,name){if(!validId(id)||!validName(name)||state.projects.some(p=>p.id===id))fail('Proyecto inválido o duplicado');const next=clone(state);next.projects.push({id,name});return next;}
function renameProject(state,id,name){project(state,id);if(!validName(name))fail('Nombre inválido');const next=clone(state);next.projects.find(x=>x.id===id).name=name;return next;}
function archiveProject(state,id,archived){project(state,id);if(typeof archived!=='boolean')fail('Acción inválida');const next=clone(state);next.projects.find(x=>x.id===id).archived=archived;return next;}
function attach(state,projectId,chat,registered){project(state,projectId);if(!validId(chat)||!registered.includes(chat)||linked(state,chat))fail('Chat no registrado o ya vinculado');const next=clone(state);next.links.push({projectId,chat,previous:null,archived:false});return next;}
function move(state,chat,projectId,registered){
 if(!validId(chat)||!registered.includes(chat))fail('Chat no registrado');if(projectId!==null)project(state,projectId);
 const old=linked(state,chat);if(old?.archived)fail('Chat histórico; revisá la sucesión');
 const next=clone(state),link=next.links.find(x=>x.chat===chat);
 if(projectId===null){if(!link)return next;if(link.previous)fail('La conversación tiene una sucesión histórica; mové la agrupación en lugar de desvincular');next.links=next.links.filter(x=>x.chat!==chat);return next;}
 if(link)link.projectId=projectId;else next.links.push({projectId,chat,previous:null,archived:false});return next;
}
function replace(state,oldChat,newChat,registered,confirmed,oldStopped){
 const previous=linked(state,oldChat);if(confirmed!==true||oldStopped!==true||!previous||previous.archived||oldChat===newChat||!validId(newChat)||!registered.includes(newChat)||linked(state,newChat))fail('Reemplazo no confirmado, activo o inválido');
 const next=clone(state);next.links.find(x=>x.chat===oldChat).archived=true;next.links.push({projectId:previous.projectId,chat:newChat,previous:oldChat,archived:false});return next;
}
function inheritedSettings(old){
 if(!old||typeof old.message!=='string'||!old.message.trim()||!validAuto(old.auto))fail('Ajustes inválidos');
 return {message:old.message,auto:copyAuto(old.auto)};
}
function groups(state,rows){
 const byChat=new Map(rows.map(x=>[x.chat,x]));
 const projects=state.projects.map(p=>({...p,active:[],historical:[]}));
 for(const link of state.links){const p=projects.find(x=>x.id===link.projectId);if(!p)continue;const info={chat:link.chat,previous:link.previous,registered:byChat.has(link.chat),row:byChat.get(link.chat)||null};(link.archived||!info.registered?p.historical:p.active).push(info);}
 return {projects,ungrouped:rows.filter(x=>!linked(state,x.chat))};
}

return {empty,addProject,renameProject,archiveProject,attach,move,replace,inheritedSettings,groups};})();

 const backup=(()=>{
 function exportConfig(prefs,projects){const advanced=Object.values(prefs).some(v=>v.auto?.periodicRules?.length||v.auto?.instructionMode&&v.auto.instructionMode!=='full');return {format:'chat-monitor-config',version:Object.values(prefs).some(v=>v.auto?.waitDelays!==undefined)?3:advanced?2:1,targets:Object.entries(prefs).map(([alias,v])=>({alias,chat:v.chat,url:v.url,message:v.message,expected:v.expected,cfg:v.cfg,auto:v.auto})),projects:JSON.parse(JSON.stringify(projects))};}
 function plan(data,prefs,state){
  if(!data||data.format!=='chat-monitor-config'||![1,2,3].includes(data.version)||!Array.isArray(data.targets)||data.projects?.version!==1||!Array.isArray(data.projects.projects)||!Array.isArray(data.projects.links))throw Error('RESPALDO NO COMPATIBLE');
  const nextPrefs={...prefs},nextState=JSON.parse(JSON.stringify(state)),skipped=[],added=[],addedProjects=[],seenAlias=new Set(),seenChat=new Set(),known=new Set(),incomingProjects=new Set(),incomingLinks=new Set();
  for(const x of data.targets){
   if(!validAlias(x?.alias)||route(x.url)?.chat!==x.chat||!x.chat||typeof x.message!=='string'||!x.message.trim()||!states.includes(x.expected)||!validAuto(x.auto)||seenAlias.has(x.alias)||seenChat.has(x.chat))throw Error('DESTINO INVÁLIDO O DUPLICADO EN RESPALDO');
   const cfg=config(x.cfg||{});seenAlias.add(x.alias);seenChat.add(x.chat);
   if(Object.hasOwn(prefs,x.alias)||Object.values(prefs).some(v=>v.chat===x.chat)){skipped.push(x.alias);continue;}
   Object.defineProperty(nextPrefs,x.alias,{value:{chat:x.chat,url:x.url,message:x.message,expected:x.expected,cfg,auto:copyAuto(x.auto)},enumerable:true,writable:true,configurable:true});added.push(x.alias);known.add(x.chat);
  }
  for(const x of data.projects.projects){if(typeof x?.id!=='string'||!/^PRJ[A-Za-z0-9_-]+$/.test(x.id)||!validAlias(x.name)||incomingProjects.has(x.id))throw Error('PROYECTO INVÁLIDO O DUPLICADO');incomingProjects.add(x.id);const old=nextState.projects.find(y=>y.id===x.id);if(old){if(old.name!==x.name)skipped.push('Proyecto: '+x.name);continue;}if(x.archived!==undefined&&typeof x.archived!=='boolean')throw Error('ESTADO DE PROYECTO INVÁLIDO');nextState.projects.push({id:x.id,name:x.name,...(x.archived===true?{archived:true}:{})});addedProjects.push(x.name);}
  for(const l of data.projects.links){if(typeof l?.chat!=='string'||!/^[A-Za-z0-9_-]+$/.test(l.chat)||!incomingProjects.has(l.projectId)||typeof l.archived!=='boolean'||!(l.previous===null||typeof l.previous==='string'&&/^[A-Za-z0-9_-]+$/.test(l.previous))||incomingLinks.has(l.chat))throw Error('VÍNCULO INVÁLIDO O DUPLICADO');incomingLinks.add(l.chat);}
  // A configuration import never moves existing chats or overwrites their project links.
  // Preserve only links whose project identity matches and whose new chat was added, and historical chains that do not conflict.
  const candidates=data.projects.links.filter(l=>!nextState.links.some(x=>x.chat===l.chat)&&nextState.projects.some(x=>x.id===l.projectId&&x.name===data.projects.projects.find(y=>y.id===l.projectId).name)&&(known.has(l.chat)||l.archived&&!Object.values(prefs).some(x=>x.chat===l.chat)));
  for(const l of candidates){if(l.previous!==null&&!candidates.some(x=>x.chat===l.previous)&&!nextState.links.some(x=>x.chat===l.previous))continue;nextState.links.push({projectId:l.projectId,chat:l.chat,previous:l.previous,archived:l.archived,...(typeof l.label==='string'&&validAlias(l.label)?{label:l.label}:{})});}
  const summary={added,addedProjects,skipped};return {prefs:nextPrefs,projects:nextState,summary,signature:JSON.stringify([prefs,state,data])};
 }
 return {exportConfig,plan};
 })();
 const history=(()=>{
 const index='cm046Index',journal='cmF8HistoryCleanup',readKey='cmF8NewsRead',policyKey='cmF8HistoryPolicy';
 const terminal=new Set(['MARKER_RECEIVED','NOT_SENT','RECONCILED','MANUAL']);
 const idOk=id=>typeof id==='string'&&/^OBS[A-F0-9]+$/.test(id);
 const jk=id=>'cm046-job-'+id,rk=id=>'cm046-report-'+id,ck=id=>'cm046-cancel-'+id;
 function references(data){
  const refs=new Set();
  for(const q of Array.isArray(data.cmC3LocalInbox)?data.cmC3LocalInbox:[]){if(q?.job)refs.add(q.job);if(q?.responseJob)refs.add(q.responseJob);for(const id of q?.responseHistory||[])refs.add(id);}
  for(const v of Object.values(data.cmF4Preferences||{})){for(const h of [v?.handoffBalance,v?.handoffResume,...(v?.handoffResumeParked||[])])if(h?.status==='reserved'&&h.job)refs.add(h.job);}
  for(const [k,v] of Object.entries(data)){
   if(k.startsWith('cm046-tab-')||k.startsWith('cm046-latch-')){if(typeof v==='string')refs.add(v);}
   if(k.startsWith('cmF7Pilot-')&&v&&typeof v==='object'){if(v.job)refs.add(v.job);if(v.source)refs.add(v.source);}
  }
  return refs;
 }
 function entries(data,scope={}){
  const idx=data[index]||[],refs=references(data),prefs=data.cmF4Preferences||{},projects=data.cmF8Projects||{links:[],projects:[]};
  if(!Array.isArray(idx))throw Error('ÍNDICE NO DISPONIBLE');
  const seen=new Set(),duplicates=new Set();for(const item of idx){if(seen.has(item?.id))duplicates.add(item.id);seen.add(item?.id);}
  return idx.slice().reverse().flatMap(item=>{
   const id=item?.id;if(!idOk(id))return [];
   const job=data[jk(id)],report=data[rk(id)],chat=job?.chat||null;
   const alias=Object.entries(prefs).find(([,p])=>p?.chat===chat)?.[0],link=projects.links?.find(l=>l.chat===chat),project=projects.projects?.find(p=>p.id===link?.projectId);
   if(scope.chat&&chat!==scope.chat||scope.project&&link?.projectId!==scope.project||scope.before&&!(Date.parse(item.date)<Date.parse(scope.before)))return [];
   const why=duplicates.has(id)?'ÍNDICE DUPLICADO':!job||job.id!==id||!report||!chat?'REGISTRO INCOMPLETO':refs.has(id)?'REFERENCIA OPERATIVA':report.active!==false?'OBSERVACIÓN ACTIVA O DESCONOCIDA':!terminal.has(report.delivery)?'ENTREGA NO RESUELTA':null;
   const signature=JSON.stringify([id,chat,item.date,report?.status,report?.delivery,report?.active]);
   return [{id,chat,alias:alias||link?.label||'Conversación histórica',project:project?.id||null,projectName:project?.name||'Sin proyecto',date:item.date,status:report?.status||'SIN INFORME',delivery:report?.delivery||'UNKNOWN',bytes:new TextEncoder().encode(JSON.stringify({job,report,item})).length,eligible:!why,reason:why,signature}];
  });
 }
 function selection(data,items){
  if(!Array.isArray(items)||!items.length||new Set(items.map(x=>x?.id)).size!==items.length)throw Error('SELECCIÓN INVÁLIDA');
  const map=new Map(entries(data).map(x=>[x.id,x]));
  return items.map(x=>{const actual=map.get(x?.id);if(!actual?.eligible||actual.signature!==x.signature)throw Error('HISTORIAL CAMBIÓ O ESTÁ PROTEGIDO; ACTUALIZÁ');return actual;});
 }
 function exportEntries(data,scope){return {format:1,records:entries(data,scope).map(x=>({meta:x,job:data[jk(x.id)]||null,report:data[rk(x.id)]||null}))};}
 function plan(data,items){
  if(data[journal])throw Error('LIMPIEZA PENDIENTE; REVISÁ Y FINALIZÁ');
  const ids=selection(data,items).map(x=>x.id),set=new Set(ids),read={...data[readKey]||{}};
  for(const id of ids)delete read[id];
  return {write:{[index]:(data[index]||[]).filter(x=>!set.has(x.id)),[readKey]:read,[journal]:{version:1,ids}},ids};
 }
 function cleanup(data){
  const p=data[journal];if(!p||p.version!==1||!Array.isArray(p.ids)||!p.ids.length||new Set(p.ids).size!==p.ids.length||p.ids.some(id=>!idOk(id)))throw Error('REGISTRO DE LIMPIEZA NO VÁLIDO');
  const refs=references(data),idx=data[index]||[];
  if(!Array.isArray(idx)||p.ids.some(id=>refs.has(id)||idx.some(x=>x.id===id)||data[rk(id)]&&(data[rk(id)].active!==false||!terminal.has(data[rk(id)].delivery))))throw Error('LIMPIEZA PROTEGIDA; REVISÁ');
  return p.ids.flatMap(id=>[jk(id),rk(id),ck(id)]);
 }
 function policy(data){const p=data[policyKey];return p?.enabled===true&&Number.isSafeInteger(p.keepPerChat)&&p.keepPerChat>0?{enabled:true,keepPerChat:p.keepPerChat}:{enabled:false,keepPerChat:Number.isSafeInteger(p?.keepPerChat)&&p.keepPerChat>0?p.keepPerChat:null};}
 function retention(data){
  const p=policy(data);if(!p.enabled||data[journal])return [];
  const counts=new Map(),result=[];
  for(const x of entries(data)){if(!x.chat)continue;const count=(counts.get(x.chat)||0)+1;counts.set(x.chat,count);if(count>p.keepPerChat&&x.eligible)result.push({id:x.id,signature:x.signature});}
  return result;
 }
 return {entries,selection,exportEntries,plan,cleanup,journal,policyKey,policy,retention};
 })();
 // Settings fingerprints are local revision tokens, not hashes or authorization.
 // Notification policy is informational, never authority for dispatch.
 function notificationMode(v){return v==='critical'?'critical':'all';}
 function notificationEntries(entries,records,mode){
  if(notificationMode(mode)==='all')return entries;
  return entries.filter(a=>{
   if(!['INTERVENCION','INTERVENCION_NORMAL','WAITING'].includes(a.kind)||a.reason==='WAITING_ESCALATED'||!a.job)return true;
   const requests=records.filter(q=>q.chat===a.chat&&q.job===a.job&&q.signature===a.signature&&q.source==='manual-local'&&q.archived!==true);
   // Missing, mixed or unknown severity is not silently treated as normal.
   return !requests.length||requests.some(q=>q.severity!=='normal');
  });
 }
 // Human-readable successor names; chat identity stays separate.
 function successorAlias(alias,occupied=[]){
  if(!validAlias(alias))throw Error('NOMBRE NO ADMITIDO');
  const match=alias.match(/^(.+) \(([0-9]+)\)$/),n=match?Number(match[2]):0;
  const numbered=match&&Number.isSafeInteger(n)&&n>=2&&n<Number.MAX_SAFE_INTEGER-occupied.length-2;
  const base=numbered?match[1]:alias,used=new Set(occupied);
  let i=numbered?n+1:2;
  while(used.has(base+' ('+i+')'))i++;
  return base+' ('+i+')';
 }
 function settingsRevision(row){
  return JSON.stringify([row.chat,row.lineId??null,row.message??null,row.expected??null,row.cfg??null,row.auto??null]);
 }
 function draftNeedsReview(draft,row){return !!draft&&typeof row?.revision==='string'&&draft.baseRevision!==row.revision;}

 // Local technical log; never serialize arbitrary input, text, URLs, or errors.
 const diagnostic=(()=>{
  const actions=['uiStart','uiBlocked','uiCancel','uiError','pilotStart','resumeDestination','sendTarget','saveTarget','reconnectTarget','reconnectAll','registerTarget','pilotPause','pilotPauseAll','pilotDue','pilotCaptured','pilotEnded','sessionStopped','reconcileTarget','updateDestination','reportTransition'];
  const codes=['REQUEST','BLOCKED_CONNECTION','BLOCKED_PENDING','CANCELED','EXCEPTION','ACTIVE','NOT_SENT','UNCERTAIN','MARKER_RECEIVED','WAIT_GENERATION','WAIT_SEND','WAITING_ESCALATED','CONNECTION','PENDING','INVALID','BUSY','REJECTED','ACCEPTED','PAUSED','SAVED','UNKNOWN'];
  const stateSet=['READY','WAITING','AUDIT_REQUIRED','BLOCKED','ERROR','COMPLETED',...interventionStates,'CONTINUAR','FINALIZADO'];
  const deliverySet=['RESERVED','ATTEMPTED','UNCERTAIN','GENERATION_OBSERVED','MARKER_RECEIVED','NOT_SENT','RECONCILED','MANUAL'];
  const max=1000;
  const reasonCodes=['WAIT_PREVIOUS_GENERATION','WAIT_SEND_CONTROL','WAIT_CLOSE_CONTROL','WAIT_MARKER','COMPOSER_UNAVAILABLE','TEXT_NOT_ACCEPTED','CONTROL_CHANGED','MARKER_PRESENT','LEASE_INVALID','DOCUMENT_CHANGED','DOCUMENT_TIMEOUT','NO_ACCESS','TAB_MISSING','TAB_DISCARDED','DUPLICATE_CHAT','PENDING_DELIVERY','PROJECT_MISMATCH','HUMAN_CANCEL','PAUSE','STORAGE_ERROR','NO_MARKER','OBSERVATION_ERROR','OBSERVATION_INTERRUPTED','LIMIT','WAITING_ESCALATED','CONNECTION_VERIFIED','RECONNECTED','CLOSED','OTHER'];
  function reasonCode(o){const r=o?.report||o||{},raw=[r.reason,r.status,r.continuationFailure,...(Array.isArray(r.trace)?r.trace.filter(e=>['NO ENVIADO','FIN','CONTINUACIÓN DETENIDA'].includes(e.event)).map(e=>e.reason):[])].filter(s=>typeof s==='string');const patterns=[['WAIT_PREVIOUS_GENERATION',/^ESPERANDO FIN DE GENERACIÓN$/],['WAIT_SEND_CONTROL',/^ESPERANDO BOTÓN ENVIAR$/],['WAIT_CLOSE_CONTROL',/^ESPERANDO CONTROL DE CIERRE$/],['WAIT_MARKER',/^ESPERANDO MARCADOR O CIERRE$/],['COMPOSER_UNAVAILABLE',/^COMPOSITOR OCUPADO, BORRADOR O ÁMBITO AMBIGUO$/],['TEXT_NOT_ACCEPTED',/^TEXTO NO ACEPTADO$/],['CONTROL_CHANGED',/^(DESTINO, BORRADOR O CONTROL CAMBIÓ|CONTROL CAMBIÓ ANTES DEL CLIC|CONTROL_CHANGED|DOM_CHANGED|STRUCTURE_CHANGED|MARKER_CHANGED)$/],['MARKER_PRESENT',/^MARCADOR YA PRESENTE ANTES DEL CLIC$/],['LEASE_INVALID',/^(LEASE PILOTO NO VIGENTE|PILOTO NO AUTORIZADO)$/],['DOCUMENT_CHANGED',/^(DOCUMENTO O CHAT CAMBIÓ|DOCUMENTO CAMBIÓ|DESTINO CAMBIÓ|CHAT CAMBIÓ)(;.*)?$/],['DOCUMENT_TIMEOUT',/^(DOCUMENT_TIMEOUT|COMPROBACIÓN PENDIENTE; EL DOCUMENTO NO RESPONDIÓ A TIEMPO, SESIÓN SIN CAMBIOS)$/],['NO_ACCESS',/^(ABRÍ EL CHAT ORIGINAL Y PULSÁ REGISTRAR \/ RECONECTAR|ACCESO NO CONFIRMADO; ABRÍ EL CHAT ORIGINAL Y RECONECTÁ|NO SE PUDO CONFIRMAR EL ACCESO; ABRÍ EL CHAT ORIGINAL)$/],['TAB_MISSING',/^PESTAÑA NO LOCALIZADA;/],['TAB_DISCARDED',/^PESTAÑA DESCARGADA/],['DUPLICATE_CHAT',/^(DESTINO DUPLICADO|EL NUEVO CHAT O NOMBRE YA ESTÁ REGISTRADO|HAY VARIAS PESTAÑAS DEL MISMO CHAT)/],['PENDING_DELIVERY',/^(REVISÁ LA ENTREGA ANTERIOR ANTES DE ACTUALIZAR|ESTE CHAT YA TIENE UNA PRUEBA ACTIVA O INCIERTA|OBSERVACIÓN ACTIVA)/],['PROJECT_MISMATCH',/^(LOS CHATS NO CORRESPONDEN AL MISMO PROYECTO NATIVO|CONFIRMÁ QUE ES LA MISMA INVESTIGACIÓN)$/],['HUMAN_CANCEL',/^(HUMAN|CANCELADA POR INTERVENCIÓN|CANCELADA POR USUARIO)$/],['PAUSE',/^(PAUSED|PILOTO PAUSADO|PAUSE_DURING_START)$/],['STORAGE_ERROR',/^STORAGE_ERROR$/],['NO_MARKER',/^FIN APARENTE SIN MARCADOR$/],['OBSERVATION_ERROR',/^ERROR DE OBSERVACIÓN$/],['OBSERVATION_INTERRUPTED',/^OBSERVACIÓN INTERRUMPIDA$/],['LIMIT',/^LIMIT$/],['WAITING_ESCALATED',/^WAITING_ESCALATED$/],['CONNECTION_VERIFIED',/^CONEXIÓN VERIFICADA$/],['RECONNECTED',/^RECONECTADO;/],['CLOSED',/^(PAGEHIDE|DOCUMENTO ABANDONADO|FREEZE|OFFLINE|SUSPENSIÓN|SIN CONEXIÓN)$/]];for(const [code,re] of patterns)if(raw.some(s=>re.test(s)))return code;return raw.length?'OTHER':undefined;}
  const tracked=a=>actions.includes(a);
  function result(o){
   const r=o?.report||o||{},s=typeof r.status==='string'?r.status:'';
   if(r.delivery==='UNCERTAIN'||/NO SE PUDO CONFIRMAR|ENTREGA INCIERTA/.test(s))return 'UNCERTAIN';
   if(r.delivery==='NOT_SENT'||s==='NO ENVIADO')return 'NOT_SENT';
   if(r.delivery==='MARKER_RECEIVED')return 'MARKER_RECEIVED';
   if(s==='ESPERANDO FIN DE GENERACIÓN')return 'WAIT_GENERATION';
   if(s==='ESPERANDO BOTÓN ENVIAR')return 'WAIT_SEND';if(s==='ESPERANDO CONTROL DE CIERRE'||s==='ESPERANDO MARCADOR O CIERRE'||s==='OBSERVACIÓN NO CONFIRMADA; COMPROBÁ CONEXIÓN')return 'PENDING';
   if(r.active===true)return 'ACTIVE';
   if(/NO REGISTRAD|ACCESO REVOCADO|DESTINO CAMBIÓ|SIN CONEXIÓN|SUSPENSIÓN|NO SE PUDO REGISTRAR|DOCUMENTO NO RESPONDE/.test(s))return 'CONNECTION';
   if(s==='ENTREGA CONCILIADA')return 'SAVED';if(/PENDIENTE|INCIERTA|CONCILI/.test(s))return 'PENDING';
   if(/INVÁLID|NO AUTORIZADO|FALTA MARCADOR|NO ADMITID/.test(s))return 'INVALID';
   if(/OPERACIÓN EN CURSO|YA HAY UN PILOTO/.test(s))return 'BUSY';
   if(/PAUSAD/.test(s))return 'PAUSED';
   if(/ERROR DE OPERACIÓN/.test(s))return 'EXCEPTION';
   if(s==='CONEXIÓN VERIFICADA'||/^RECONECTADO;/.test(s))return 'SAVED';if(/GUARDAD|REGISTRADA|RECONECTAD/.test(s))return 'SAVED';
   return o?.accepted===true?'ACCEPTED':o?.accepted===false?'REJECTED':s?'REJECTED':'UNKNOWN';
  }
  function event(a,code,chat,now,elapsed,report){
   if(!tracked(a)||!codes.includes(code)||!Number.isSafeInteger(now)||now<0)return null;
   return {at:now,action:a,code,...(typeof chat==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(chat)?{chat}:{}),...(Number.isSafeInteger(elapsed)&&elapsed>=0?{elapsedMs:elapsed}:{}),...(stateSet.includes(report?.state)?{state:report.state}:{}),...(deliverySet.includes(report?.delivery)?{delivery:report.delivery}:{}),...(reasonCodes.includes(report?.reasonCode)?{reasonCode:report.reasonCode}:reasonCode(report)?{reasonCode:reasonCode(report)}:{})};
  }
  function append(old,e){const raw=Array.isArray(old?.events)?old.events:[],events=raw.slice(-(max-1));if(e)events.push(e);return {version:1,dropped:(Number.isSafeInteger(old?.dropped)&&old.dropped>=0?old.dropped:0)+Math.max(0,raw.length-events.length+(e?1:0)),events};}
  function exportLog(old,{now,hours=24,failures=false,version='',browser='',writeFailures=0}){
   const events=Array.isArray(old?.events)?old.events:[],safe=[],map=new Map(),bad=new Set(['BLOCKED_CONNECTION','BLOCKED_PENDING','EXCEPTION','NOT_SENT','UNCERTAIN','WAITING_ESCALATED','CONNECTION','PENDING','INVALID','BUSY','REJECTED','UNKNOWN']);
   const lower=now-(hours===0?Infinity:hours*3600000);
   for(const e of events){const v=event(e?.action,e?.code,e?.chat,e?.at,e?.elapsedMs,e);if(!v||v.at<lower||v.at>now||failures&&!bad.has(v.code))continue;const {chat,at,...rest}=v;if(chat&&!map.has(chat))map.set(chat,'Chat '+(map.size+1));safe.push({msBeforeExport:now-at,...rest,...(chat?{chat:map.get(chat)}:{})});}
   const counts={};for(const e of safe)counts[e.code]=(counts[e.code]||0)+1;
   return {format:'chat-monitor-diagnostic',version:1,extensionVersion:typeof version==='string'&&/^\d+(?:\.\d+){1,3}$/.test(version)?version:'unknown',browser:typeof browser==='string'&&/^(Edge|Chrome) \d{1,4}$/.test(browser)?browser:'unknown',hours,failures,capacity:max,dropped:Number.isSafeInteger(old?.dropped)&&old.dropped>=0?old.dropped:0,writeFailures:Number.isSafeInteger(writeFailures)&&writeFailures>=0?writeFailures:0,counts,events:safe};
  }
  function transition(before,after){if(!after||before&&['status','active','delivery','state'].every(k=>before[k]===after[k]))return null;const code=result(after);return ['WAIT_SEND','WAIT_GENERATION','PENDING','NOT_SENT','UNCERTAIN','MARKER_RECEIVED','REJECTED','CONNECTION'].includes(code)?code:null;}
  return {tracked,result,event,append,exportLog,transition};
 })();
 function floatingPrefs(value){const v=value&&typeof value==='object'?value:{};return {header:v.header!==false,counts:v.counts===true,chats:v.chats!==false,states:v.states!==false,details:v.details===true,actions:v.actions===true,filter:['all','running','attention'].includes(v.filter)?v.filter:'all'};}
 return {floatingPrefs,matchesReplyProtocol,observationView,rowActions,connectionLost,diagnostic,reusableDefaults,startBlock,successorAlias,notificationMode,notificationEntries,settingsRevision,draftNeedsReview,backup,history,compactReport,projects,states,v2States,interventionStates,interventionSeverity,canonical,knownState,templateInfo,planSession,cleanMessage,withProtocolV2,protocolVersion,fullV2Template,sessionMessage,nextPolicy,waitDelays,validWaitDelays,presentation,defaults,config,route,sameChat,selectors,id,prompt,endCandidate,validAlias,validAuto,validPeriodic,periodicFields,copyAuto,continuation,withContinuationProtocol};
})();
