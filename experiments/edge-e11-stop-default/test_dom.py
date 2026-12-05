from pathlib import Path
from playwright.sync_api import sync_playwright
import json
base=Path(__file__).resolve().parent.parent/'chat-monitor-0.4.8'
if not base.exists(): base=Path(__file__).resolve().parent
src=(base/'profiles.js').read_text()+(base/'engine.js').read_text()
n=0

def ok(v,desc):
 global n
 if not v: raise AssertionError(desc)
 n+=1
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--disable-gpu','--disable-background-networking'],timeout=8000)
 ctx=b.new_context();p=ctx.new_page();p.set_default_timeout(5000);p.set_content('<main></main>')
 p.evaluate('''s=>{window.mem={};window.loc={href:'https://chatgpt.com/c/fixture'};window.clock=0;window.chrome={storage:{local:{get:async k=>({[k]:mem[k]}),set:async x=>Object.assign(mem,structuredClone(x))}}};new Function('location','performance','navigator','setInterval','clearInterval',s)(loc,{now:()=>clock},{onLine:true},()=>1,()=>{});window.clicks=0;}''',src)
 cfg={'base':'auto','editorId':'','sendTestId':'','stopTestId':'','paragraphComponent':''};nonce='SYNTH0123456789ABCDEF';oid='OBS0123456789ABCDEF';url='https://chatgpt.com/c/fixture'
 def ask(a='read',mode='observe',expected='READY',c=cfg,id=oid,u=url):return p.evaluate('([a,u,t])=>CM46Engine.run(a,u,t)',[a,u,{'id':id,'challenge':nonce,'expected':expected,'mode':mode,'cfg':c}])
 def reset(html='',editor='',form=True,u=url):
  p.evaluate('''([h,e,f,u])=>{loc.href=u;clock=0;clicks=0;mem={};document.body.innerHTML='<main>'+h+'</main>'+(f?'<form><textarea id="prompt-textarea"></textarea><button type="submit" aria-label="Enviar">Enviar</button></form>':'');if(f){document.querySelector('textarea').value=e;document.querySelector('form').addEventListener('submit',ev=>{ev.preventDefault();clicks++;document.querySelector('textarea').value='';document.querySelector('form').insertAdjacentHTML('beforeend','<button type="button" aria-label="Detener" id="stop">Stop</button>');});}}''',[html,editor,form,u])
 def add(html):p.evaluate('h=>document.querySelector("main").insertAdjacentHTML("beforeend",h)',html)
 def gen():p.evaluate('()=>document.querySelector("form").insertAdjacentHTML("beforeend",\'<button type="button" aria-label="Detener" id="stop">Stop</button>\')')
 def end():p.evaluate('()=>document.querySelector("#stop")?.remove()')
 def mark(s='READY',legacy=False):add((f'<article data-turn="assistant"><p>[[CM:{s}:{nonce}]]</p><button data-testid="copy-turn-action-button">Copy</button></article>' if legacy else f'<p data-d-component="paragraph"><span>[[CM:{s}:{nonce}]]</span></p>'))
 def tick(ms=350,**kw):p.evaluate('t=>clock+=t',ms);return ask(**kw)
 def start(**kw):return ask('start',**kw)
 def stop(**kw):return ask('stop',**kw)
 # Full send + observation using actual form submit, no human copy/paste.
 reset();r=start(mode='send');ok(p.evaluate('clicks')==1,'one click');ok(r['observedGeneration'],'generation');ok(r['delivery']=='GENERATION_OBSERVED','delivery apparent');ok(r['active'],'observer active');ok(start(mode='send')['status']=='OBSERVACIÓN YA ACTIVA','double start rejected');ok(p.evaluate('clicks')==1,'no duplicate');mark();end();r=tick();ok(r['match'] and r['state']=='READY','ready');ok(r['observedStopDisappearance'],'stop disappeared');r=tick(2000);ok(not r['active'] and r['status']=='RESULTADO GUARDADO','auto capture');ok(r['captured']['correlationCandidate'],'sequence candidate');ok(r['terminal']=='UNKNOWN' and not r['maySend'],'no terminal claim');p.wait_for_timeout(100);ok(p.evaluate(f'mem["cm046-report-{oid}"].captured.state')=='READY','persisted');r=tick(5000);ok(r['captured']['state']=='READY' and not r['active'],'late access preserves capture');
 # Five audited defects, explicitly.
 reset();start();gen();tick();mark('WAITING');r=tick();ok(r['state']=='WAITING' and r['match'] and not r['expectedMatch'],'unexpected state retained');end();tick();r=tick(2000);ok(r['captured']['state']=='WAITING','unexpected state archived');
 reset();start();gen();tick();mark();end();r=stop();ok(r['state']=='READY' and r['observedStopDisappearance'],'final sample on stop');
 reset();start();mark();r=tick();ok(r['earlyMarker'],'early marker noted');gen();tick();end();tick();r=tick(2000);ok(not r['captured']['correlationCandidate'],'early marker not correlated');
 reset('<p data-d-component="paragraph"><span id="reuse">old</span></p>');start();gen();tick();p.evaluate(f'document.querySelector("#reuse").textContent="[[CM:READY:{nonce}]]"');r=tick();ok(r['state']=='READY','reused node');end();tick();r=tick(2000);ok(r['captured']['state']=='READY','reused node captured');
 reset();start();gen();tick();mark();end();tick();r=tick(4000);ok(r['gaps']>0 and r['captured']['state']=='READY','gap preserves marker');ok(r['captured']['continuityUncertain'] and not r['captured']['correlationCandidate'],'gap uncertainty separate');
 for s in ['READY','WAITING','AUDIT_REQUIRED','BLOCKED','ERROR','COMPLETED']:
  reset();mark(s);r=ask('check',mode='manual');ok(r['state']==s and r['match'] and r['expectedMatch']==(s=='READY'),s)
 # Manual checks, profile alternatives and rules.
 reset();mark(legacy=True);r=ask('check',c={**cfg,'base':'legacy'});ok(r['profile']=='legacy' and r['match'],'legacy')
 reset();mark();r=ask('check',c={**cfg,'base':'component','paragraphComponent':'paragraph'});ok(r['match'],'custom paragraph');ok(not ask('check',c={**cfg,'paragraphComponent':'other'})['match'],'custom restriction');
 reset();mark();mark(legacy=True);ok(ask('check')['ambiguous'],'ambiguous profile')
 reset('<blockquote><p data-d-component="paragraph"><span>[[CM:READY:'+nonce+']]</span></p></blockquote>');ok(not ask('check')['match'],'quote excluded')
 reset('<p data-d-component="paragraph"><span>[[CM:READY:wrong]]</span></p>');ok(not ask('check')['match'],'wrong nonce')
 reset();mark();add('<p data-d-component="paragraph">later</p>');ok(not ask('check')['match'],'latest only');
 reset();mark();add('<p data-d-component="paragraph" hidden>hidden</p>');ok(ask('check')['match'],'hidden excluded')
 # Preflight blocks and no draft mutation.
 reset(editor='my existing draft');r=start(mode='send');ok(r['delivery']=='NOT_SENT' and p.evaluate('clicks')==0,'draft protected');ok(p.locator('textarea').input_value()=='my existing draft','draft unchanged')
 reset();gen();r=start(mode='send');ok(r['delivery']=='NOT_SENT' and p.evaluate('clicks')==0,'busy protected')
 reset();p.evaluate('document.querySelector("form").insertAdjacentHTML("beforeend",\'<button type="submit" aria-label="Enviar">other</button>\')');r=start(mode='send');ok(r['delivery']=='NOT_SENT','duplicate send')
 reset(form=False);r=start(mode='send');ok(r['delivery']=='NOT_SENT','missing composer')
 reset();p.evaluate(f'mem["cm046-cancel-{oid}"]=true');r=start(mode='send');ok(r['delivery']=='NOT_SENT' and p.evaluate('clicks')==0,'cancel before draft')
 reset();p.evaluate('document.querySelector("form").addEventListener("input",()=>loc.href="https://chatgpt.com/c/other")');r=start(mode='send');ok(r['delivery']=='NOT_SENT' and p.evaluate('clicks')==0,'changed destination')
 reset();p.evaluate('document.querySelector("form").addEventListener("submit",()=>document.querySelector("#stop").remove())');r=start(mode='send');ok(r['delivery']=='ATTEMPTED','uncertain no generation');r=stop();ok(r['delivery']=='UNCERTAIN','uncertain requires review');ok(p.evaluate('clicks')==1,'no retry')
 # Blank chat same-document navigation. No send after route changes.
 blank='https://chatgpt.com/';reset(u=blank);r=start(mode='send',u=blank);ok(p.evaluate('clicks')==1,'blank one click');p.evaluate('loc.href="https://chatgpt.com/c/new"');mark();end();r=tick(u='https://chatgpt.com/c/new');ok(any(x['event']=='CHAT NUEVO ASOCIADO' for x in r['trace']),'new chat associated');r=tick(2000,u='https://chatgpt.com/c/new');ok(r['captured']['state']=='READY','new chat capture');
 reset();start();gen();tick();p.locator('#stop').click();r=tick();ok(r['interrupted'],'manual stop observed');end();mark();tick();r=tick(2000);ok(not r['captured']['correlationCandidate'],'cancel no correlation');
 reset();start();gen();tick();add('<div data-testid="tool-approval">approval</div>');r=tick();ok(r['status']=='BLOQUEO VISIBLE' and not r['active'],'block')
 # Remove only extension-owned draft if no click was attempted, and allow repeating.
 reset();p.evaluate('''()=>{document.querySelector('button[type=submit]').remove();document.querySelector('textarea').addEventListener('input',()=>setTimeout(()=>clock+=9000,100),{once:true});}''');r=start(mode='send');ok(r['delivery']=='NOT_SENT' and p.evaluate('clicks')==0,'missing send button no click');ok(p.locator('textarea').input_value()=='','own failed draft removed');reset();r=start(mode='send');ok(p.evaluate('clicks')==1,'repeat after failed send');stop()
 # Custom root and labels retain scoped transport; unsafe custom control does not click.
 reset();p.evaluate('''()=>{const form=document.querySelector('form');form.id='custom-composer';document.querySelector('button').setAttribute('aria-label','Envoyer');}''');r=start(mode='send',c={**cfg,'composerId':'custom-composer','sendLabel':'Envoyer'});ok(p.evaluate('clicks')==1,'custom send label');stop()
 reset(form=False);start();mark();tick();r=tick(2000);ok(r['captured']['state']=='READY' and not r['captured']['correlationCandidate'],'manual observation without composer can capture only marker')
 # 0.4.7: receipt is distinct from observing generation and terminal success.
 def no_stop():p.evaluate('document.querySelector("form").addEventListener("submit",()=>document.querySelector("#stop").remove())')
 reset();no_stop();r=start(mode='send');ok(r['delivery']=='ATTEMPTED' and not r['observedGeneration'],'click without known stop');mark();r=tick();ok(r['receipt']=='MARKER_RECEIVED' and r['delivery']=='ATTEMPTED','receipt before stable capture');r=tick(2000);ok(r['delivery']=='MARKER_RECEIVED' and not r['active'],'stable receipt releases order');ok(r['captured']['receipt']=='MARKER_RECEIVED' and not r['captured']['correlationCandidate'],'receipt does not prove generation');ok(r['terminal']=='UNKNOWN' and not r['maySend'],'receipt not terminal');ok(p.evaluate('clicks')==1,'one explicit click only');p.wait_for_timeout(100);ok(p.evaluate(f'mem["cm046-report-{oid}"].delivery')=='MARKER_RECEIVED','receipt persisted');
 reset();no_stop();start(mode='send');mark('WAITING');tick();r=tick(2000);ok(r['delivery']=='MARKER_RECEIVED' and not r['expectedMatch'] and r['state']=='WAITING','unexpected state still receipt');ok(not r['maySend'],'waiting never continuation');
 reset();no_stop();start(mode='send');add('<p data-d-component="paragraph">[[CM:READY:SYNTHFFFFFFFFFFFFFFFF]]</p>');tick();r=stop();ok(r['delivery']=='UNCERTAIN' and r['receipt']=='UNKNOWN','wrong challenge no receipt');
 reset();mark();r=start(mode='send');ok(r['delivery']=='NOT_SENT' and p.evaluate('clicks')==0,'preexisting marker no click');ok(r['receipt']=='UNKNOWN','preexisting no receipt');
 reset();no_stop();start(mode='send');mark();tick();r=tick(4000);ok(r['receipt']=='MARKER_RECEIVED' and r['delivery']=='UNCERTAIN' and r['gaps']>0,'gap retains receipt but not release');
 reset();no_stop();start(mode='send');mark();tick();p.locator('textarea').fill('manual edit');r=tick(2000);ok(r['interrupted'] and r['delivery']=='UNCERTAIN','manual intervention after click without generation');
 reset();start(mode='send');end();r=stop();ok(r['observedGeneration'] and r['delivery']=='UNCERTAIN' and r['receipt']=='UNKNOWN','generation alone no receipt');
 reset();start();gen();tick();mark();end();tick();r=tick(2000);ok(r['delivery']=='MANUAL' and r['receipt']=='UNKNOWN','manual observation not a send receipt');
 # Inventory scoped to compositor; safe technical values only, no text or unrelated control metadata.
 reset();p.evaluate('''()=>{document.querySelector('form').insertAdjacentHTML('beforeend','<button aria-label="Stop responding" data-testid="composer-stop-streaming" type="button" title="PRIVATE-TITLE-42"><svg><rect width="10" height="10"/></svg>PRIVATE-BODY-42</button><button aria-label="PRIVATE-LABEL-42" id="PRIVATE-ID-42" type="button">Private</button><button aria-label="Detener" hidden type="button">Hidden</button>');document.querySelector('main').insertAdjacentHTML('beforeend','<button aria-label="Detener" type="button">Outside</button><button aria-label="PRIVATE-OUTSIDE-42" type="button">Private</button>');}''');r=ask('scan');inv=r['controlInventory'];ok(inv['stopTotal']==2 and inv['stopHidden']==1 and inv['stopOutside']==1 and inv['stopScoped']==0,'known stop location breakdown');ok(inv['buttonCount']==4,'scope only');q=next(b for b in inv['buttons'] if b['label']=='Stop responding');ok(q['testid']=='composer-stop-streaming' and q['square'] and q['title']=='other' and not q['knownStop'],'unknown candidate technical evidence');ok('PRIVATE' not in json.dumps(r),'no arbitrary metadata or text');
 reset();start();p.evaluate('''document.querySelector("form").insertAdjacentHTML("beforeend",'<button type="button" aria-label="Detener" disabled id="stop">Stop</button>')''');r=tick();ok(r['controlTrace'][-1]['stopScoped']==1 and r['controlTrace'][-1]['stopScopedEnabled']==0,'disabled stop inventoried');ok(not r['observedGeneration'],'disabled not generation');p.evaluate('document.querySelector("#stop").disabled=false');r=tick();ok(r['observedGeneration'],'enabled stop recognized');end();stop();
 reset();start();p.evaluate('''document.querySelector("form").insertAdjacentHTML("beforeend",'<button type="button" aria-label="Stop responding" id="stop">Stop</button>')''');p.wait_for_timeout(20);p.evaluate('document.querySelector("#stop").remove()');p.wait_for_timeout(20);r=ask();ok(any(any(b['label']=='Stop responding' for b in x['buttons']) for x in r['controlTrace']),'mutation inventory captures brief unknown control');ok(not r['observedGeneration'],'unknown never automatically recognized');stop();
 reset();start(c={**cfg,'stopLabel':'Stop responding'});p.evaluate('''document.querySelector("form").insertAdjacentHTML("beforeend",'<button type="button" aria-label="Stop responding" id="stop">Stop</button>')''');r=tick(c={**cfg,'stopLabel':'Stop responding'});ok(r['observedGeneration'],'explicit calibrated stop');end();stop(c={**cfg,'stopLabel':'Stop responding'});
 reset();start();p.evaluate('''document.querySelector("form").insertAdjacentHTML("beforeend",'<button type="button" id="stop" aria-label="Detener">Stop</button>')''');p.wait_for_timeout(20);p.evaluate('document.querySelector("#stop").remove()');p.wait_for_timeout(20);r=ask();ok(r['observedGeneration'] and r['observedStopDisappearance'],'immediate mutation sample captures brief known stop');stop();
 # 0.4.8: exact English Stop control from the observed interface.
 reset();start(c={'base':'component'});p.evaluate('''document.querySelector("form").insertAdjacentHTML("beforeend",'<button type="button" aria-label="Stop" aria-busy="true" disabled id="stop">Stop</button>')''');r=tick(c={'base':'component'});ok(r['controlTrace'][-1]['stopScoped']==1,'exact Stop recognized while disabled');ok(not r['observedGeneration'],'disabled Stop not evidence of enabled generation');p.evaluate('()=>{const e=document.querySelector("#stop");e.disabled=false;e.removeAttribute("aria-busy")}');r=tick(c={'base':'component'});ok(r['observedGeneration'],'exact Stop enabled generation');ok(r['controlTrace'][-1]['stopScopedEnabled']==1,'exact Stop scoped enabled');mark();end();r=tick(c={'base':'component'});ok(r['observedStopDisappearance'],'exact Stop disappearance');r=tick(2000,c={'base':'component'});ok(r['captured']['correlationCandidate'] and r['state']=='READY','exact Stop sequence');ok(r['terminal']=='UNKNOWN' and not r['maySend'],'terminal not certified');
 reset();p.evaluate('''document.querySelector("form").insertAdjacentHTML("beforeend",'<button type="button" aria-label="STOP" id="stop">Stop</button>')''');r=start(mode='send');ok(r['delivery']=='NOT_SENT' and p.evaluate('clicks')==0,'English Stop prevents sending while generating');end();
 reset();p.evaluate('''document.querySelector("form").insertAdjacentHTML("beforeend",'<button type="button" aria-label="Stop sharing" id="stop">Stop sharing</button>')''');r=ask('scan');ok(r['controlInventory']['stopTotal']==0,'not a substring selector');
 # Config validation and route.
 ok(p.evaluate('CM46.route("https://chatgpt.com/").chat===null'),'blank route');ok(p.evaluate('CM46.route("https://chatgpt.com/g/g-synthetic/c/abc").chat==="abc"'),'project route');ok(p.evaluate('CM46.route("https://example.com/")===null'),'external reject');ok(p.evaluate('(()=>{try{CM46.config({sendTestId:"x],body"});return false}catch{return true}})()'),'unsafe config reject')
 b.close()
print(n,'native Chromium DOM assertions passed; host location, storage and clock mocked')
