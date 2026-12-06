const $=id=>document.getElementById(id),db=chrome.storage.local;
let rows=[],busy=false,chosen='',drafts=new Map();
const tell=s=>$('notice').textContent=s||'';
const call=(type,extra={})=>chrome.runtime.sendMessage({type,...(extra.alias&&type!=='registerTarget'?{chat:rows.find(r=>r.alias===extra.alias)?.chat}:{}),...extra});
const selected=()=>rows.find(r=>r.alias===chosen);
function renderReport(x){const r=x?.report||x;if(!r)return;$('report').value=JSON.stringify(r,null,2);if(x?.job?.challenge)$('challenge').value=x.job.challenge;const c=r.captured||r;const hist=r.archived?'Informe histórico · ':'';$('summary').textContent=hist+(r.status||'SIN RESULTADO')+'\nGeneración: '+(r.active?(r.observedGeneration?'observada':'observando'):'no certificada en vivo')+'\nMarcador: '+(c.state||'UNKNOWN')+'\nEntrega: '+(r.delivery||'—')+'\nFinalización: no certificada'+(c.closeSignal?'\nControl de cierre nuevo: '+(c.closeSignal.candidate?'CANDIDATO':'no confirmado'):'');tell(r.status);}
function keep(){if(chosen)drafts.set(chosen,{message:$('message').value,expected:$('expected').value,cfg:$('cfg').value});}
function choose(alias){chosen=alias;const r=selected(),d=drafts.get(alias);$('target').value=alias;$('message').value=d?.message??r?.message??'Continuá';$('expected').value=d?.expected??r?.expected??'READY';$('cfg').value=d?.cfg??JSON.stringify(r?.cfg||CMF4.defaults,null,2);$('challenge').value='';$('report').value='';$('summary').textContent=r?(r.registered?'Destino registrado en esta sesión; actualizá para verificar.':'Reconectá desde la pestaña original.'):'Sin destino seleccionado.';}
async function load(preferred=chosen){const r=await call('listTargets');rows=r.targets||[];$('target').replaceChildren();for(const row of rows){const o=document.createElement('option');o.value=row.alias;o.textContent=row.alias+(row.registered?'':' · reconectar');$('target').append(o);}choose(rows.some(r=>r.alias===preferred)?preferred:rows[0]?.alias||'');}
function lock(fn){return async()=>{if(busy)return;busy=true;for(const b of document.querySelectorAll('button'))b.disabled=true;$('target').disabled=true;try{await fn();}catch(e){tell(e.message||'Operación no disponible');}finally{busy=false;for(const b of document.querySelectorAll('button'))b.disabled=false;$('target').disabled=false;}};}
function settings(){return {alias:chosen,text:$('message').value,expected:$('expected').value,cfg:CMF4.config(JSON.parse($('cfg').value)),explicit:true};}
function requireTarget(){if(!selected())throw Error('Seleccioná un destino.');return chosen;}
$('target').onchange=lock(async()=>{keep();choose($('target').value);if(chosen)renderReport(await call('statusTarget',{alias:chosen}));});
$('register').onclick=lock(async()=>{keep();const alias=$('alias').value.trim();const [tab]=await chrome.tabs.query({active:true,currentWindow:true});if(!tab||!CMF4.route(tab.url))throw Error('Abrí un chat existente de ChatGPT.');const r=await call('registerTarget',{alias,tabId:tab.id,url:tab.url,explicit:true});tell(r.status);if(r.status==='REGISTRADA'){await load(alias);tell('Destino registrado.');}});
$('send').onclick=lock(async()=>{requireTarget();keep();const v=settings();const saved=await call('saveTarget',v);if(saved.status!=='AJUSTES GUARDADOS')return renderReport(saved);renderReport(await call('sendTarget',v));});
$('observe').onclick=lock(async()=>{requireTarget();keep();const v=settings();renderReport(await call('observeTarget',{alias:chosen,expected:v.expected,cfg:v.cfg,explicit:true}));});
$('refresh').onclick=lock(async()=>{requireTarget();renderReport(await call('statusTarget',{alias:chosen}));});
$('stop').onclick=lock(async()=>{requireTarget();renderReport(await call('stopTarget',{alias:chosen}));});
$('reconcile').onclick=lock(async()=>{requireTarget();if(confirm('Confirmá que revisaste el chat original y que no hay un envío en curso. Esto no reenvía nada.'))renderReport(await call('reconcileTarget',{alias:chosen,humanVerified:true}));});
$('save').onclick=lock(async()=>{requireTarget();keep();const r=await call('saveTarget',settings());tell(r.status);});
$('forget').onclick=lock(async()=>{requireTarget();if(!confirm('¿Quitar este acceso? Los informes y entregas inciertas se conservan.'))return;const r=await call('forgetTarget',{alias:chosen,explicit:true});if(r.status==='ACCESO RETIRADO'){drafts.delete(chosen);await load('');}tell(r.status);});
$('open').onclick=lock(async()=>{const r=selected();if(!r||!CMF4.route(r.url))throw Error('Sin enlace válido.');await chrome.tabs.create({url:r.url});});
$('latest').onclick=lock(async()=>{requireTarget();renderReport(await call('latestTarget',{alias:chosen}));});
$('copy').onclick=lock(async()=>{const v=$('report');v.focus();v.select();try{await navigator.clipboard.writeText(v.value);tell('Informe copiado.');}catch{tell('Texto seleccionado: Ctrl+C.');}});
(async()=>{await load();if(chosen)renderReport(await call('statusTarget',{alias:chosen}));})().catch(e=>tell(e.message));
