from pathlib import Path
from playwright.sync_api import sync_playwright
import json
base=Path(__file__).resolve().parent
src=(base/'observer.js').read_text()
n=0
def ok(x,m):
 global n
 if not x: raise AssertionError(m)
 n+=1
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--disable-gpu','--disable-background-networking'],timeout=8000)
 ctx=b.new_context();p=ctx.new_page();p.set_content('<main></main>')
 p.evaluate('''s=>{window.saved={};window.loc={href:'https://chatgpt.com/c/synthetic',origin:'https://chatgpt.com'};window.now=0;window.chrome={storage:{local:{set:async x=>Object.assign(saved,x)}}};window.run=new Function('location','performance','Date','setInterval','clearInterval',s+'\\nreturn observe045;')(loc,{now:()=>now},{now:()=>now},()=>1,()=>{});}''',src)
 nonce='SYNTH0123456789ABCDEF'; oid='OBS0123456789ABCDEF'; url='https://chatgpt.com/c/synthetic'
 def ask(a='read',pr='auto',state='READY',ident=oid):return p.evaluate('([a,u,t,pr,i])=>run(a,u,t,pr,i)',[a,url,{'challenge':nonce,'expectedState':state},pr,ident])
 def setpage(body=''):
  p.evaluate('h=>{globalThis.__cm045Observation?.stop("RESET");delete globalThis.__cm045Observation;window.now=0;loc.href="https://chatgpt.com/c/synthetic";document.body.innerHTML=`<main>${h}</main><form><textarea id="prompt-textarea"></textarea><button type="submit" aria-label="Enviar">Enviar</button></form>`}',body)
 def gen():p.evaluate('()=>document.querySelector("form").insertAdjacentHTML("beforeend",\'<button type="button" aria-label="Detener" id="stop">Stop</button>\')')
 def end():p.evaluate('()=>document.querySelector("#stop").remove()')
 def add(s):p.evaluate('s=>document.querySelector("main").insertAdjacentHTML("beforeend",s)',s)
 def mark(state='READY',legacy=False):
  marker=f'[[CM:{state}:{nonce}]]'
  add(f'<article data-turn="assistant"><p>{marker}</p><button data-testid="copy-turn-action-button">Copy</button></article>' if legacy else f'<p data-d-component="paragraph"><span>{marker}</span></p>')
 def tick(ms=350):p.evaluate('t=>window.now+=t',ms);return ask()
 def start(pr='auto',state='READY',ident=oid):return ask('start',pr,state,ident)
 setpage('<p data-d-component="paragraph"><span>prior</span></p>');r=start();ok(r['active'],'start');ok(not r['observedGeneration'],'idle');ok(r['marker']=='UNKNOWN','baseline');gen();r=tick();ok(r['observedGeneration'],'generation');mark();r=tick();ok(r['marker']=='READY' and not r['stableMarkerWithoutStop'],'during generation');end();r=tick();ok(r['observedStopDisappearance'],'stop disappeared');ok(not r['stableMarkerWithoutStop'],'not yet stable');r=tick(2000);ok(r['stableMarkerWithoutStop'],'stable');ok(not r['maySend'] and r['author']=='UNKNOWN' and r['terminal']=='UNKNOWN','no certified end');r=ask('stop');ok(not r['active'],'stop');p.wait_for_timeout(50);ok(p.evaluate('saved["cm045-report-OBS0123456789ABCDEF"].active')==False,'persisted stop')
 setpage();start();mark();r=tick();ok(r['marker']=='UNKNOWN','no start no reading');gen();tick();ok(tick()['marker']=='READY','new candidate after observed generation, not proof author');ask('stop')
 setpage(f'<p data-d-component="paragraph">[[CM:READY:{nonce}]]</p>');start();gen();r=tick();ok(r['marker']=='UNKNOWN','old candidate excluded');end();ok(not tick(2000)['stableMarkerWithoutStop'],'old candidate not stable');ask('stop')
 setpage();start(state='WAITING');gen();tick();mark('WAITING');end();r=tick();ok(r['marker']=='WAITING','waiting');ok(not r['maySend'],'waiting never sends');ask('stop')
 setpage();start();gen();tick();mark();p.locator('#stop').click();r=ask();ok(r['invalidated'],'trusted cancel');end();tick();r=tick(2000);ok(not r['stableMarkerWithoutStop'],'cancel invalidates');ok(any(t['event']=='DETENER MANUAL' for t in r['trace']),'cancel event');ask('stop')
 setpage();start();gen();tick();mark();end();tick();r=tick(4000);ok(r['gaps']==1 and r['invalidated'] and not r['stableMarkerWithoutStop'],'gap invalidates');ask('stop')
 setpage();start();gen();tick();mark();end();tick();r=tick(2000);ok(r['stableMarkerWithoutStop'],'stable before reopen');gen();r=tick();ok(r['invalidated'] and not r['stableMarkerWithoutStop'],'reopen');ask('stop')
 setpage();start();gen();tick();mark();add('<p data-d-component="paragraph">after</p>');r=tick();ok(r['marker']=='UNKNOWN','later paragraph');ask('stop')
 setpage('<article data-turn="assistant"><p>old</p><button data-testid="copy-turn-action-button">Copy</button></article>');start('legacy');gen();tick();mark(legacy=True);r=tick();ok(r['marker']=='READY','legacy');last=r['trace'][-1];ok(last['copyNew']==1 and last['copySameTurn']==1,'copy new scoped');ask('stop')
 setpage('<article data-turn="assistant"><p>old</p><button data-testid="copy-turn-action-button">Copy</button></article>');start();gen();tick();mark();r=tick();ok(r['trace'][-1]['copyNew']==0 and r['trace'][-1]['copySameTurn']==0,'old copy excluded');ask('stop')
 setpage();start();gen();tick();mark();p.locator('#prompt-textarea').fill('manual');r=ask();ok(r['invalidated'],'manual editor input');ask('stop')
 setpage();start();gen();tick();mark();add('<div data-testid="tool-approval">Approval</div>');r=tick();ok(r['invalidated'],'block');ask('stop')
 setpage();start();gen();tick();p.evaluate('loc.href="https://chatgpt.com/c/other"');p.evaluate('globalThis.__cm045Observation.sample()');r=p.evaluate('globalThis.__cm045Observation.report()');ok(not r['active'] and r['invalidated'],'navigation')
 setpage();start();r=start(ident='OBS1123456789ABCDEF');ok(r['active'],'restart');p.wait_for_timeout(50);ok(p.evaluate('saved["cm045-report-OBS0123456789ABCDEF"].status')=='REEMPLAZADA POR NUEVA PRUEBA','previous saved');ok(ask('read')['status']=='SIN OBSERVACIÓN VIVA','old session rejected');ask('stop',ident='OBS1123456789ABCDEF');b.close()
print(n,'observer native DOM assertions passed (clock/location/storage mocked)')
