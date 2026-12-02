from playwright.sync_api import sync_playwright
from pathlib import Path
src=Path(__file__).with_name('probe.js').read_text()
url='https://chatgpt.com/c/synthetic-fixture'
challenge='SYNTH00000005'
count=0
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--disable-gpu','--disable-background-networking'],timeout=6000)
 page=b.new_page()
 page.set_content('<main></main>')
 # Test actual DOM/CSS/selector APIs on a local synthetic page, with only location supplied as a mock.
 page.evaluate('([s,u])=>{window.probe=new Function("location",s+"\\nreturn probe;")({href:u,origin:"https://chatgpt.com",pathname:"/c/synthetic-fixture"})}',[src,url])
 def check(cond,name):
  global count
  if not cond: raise AssertionError(name)
  count+=1
 def ask(action,c=challenge):return page.evaluate('([a,u,c])=>probe(a,u,c)',[action,url,c])
 def setup(html):
  page.evaluate('h=>{delete globalThis.__cmE11_041;document.body.innerHTML=h}',html)
 def add(html):page.evaluate('h=>document.querySelector("main").insertAdjacentHTML("beforeend",h)',html)
 def turn(role,content,profile='article',extra=''):
  if profile=='role':return f'<div data-message-author-role="{role}" {extra}>{content}</div>'
  return f'<{profile} data-turn="{role}" {extra}>{content}</{profile}>'
 def old(profile='article'):
  return turn('user','<p>synthetic previous prompt</p>',profile)+turn('assistant','<div class="markdown"><p>synthetic prior reply</p></div><button data-testid="copy-turn-action-button">Copy</button>',profile)
 def begin(profile='article',extra=''):
  setup('<main>'+old(profile)+extra+'</main>');a=ask('arm');check(a['status']=='PRUEBA PREPARADA',f'arm {profile}: {a}')
 def next_turn(state='READY',profile='article',c=challenge,markup=None,copy=True):
  marker='[[CM:'+state+':'+c+']]';content=markup if markup is not None else '<div class="markdown"><p>synthetic new reply</p><p>'+marker+'</p></div>'
  add(turn('user','<p>synthetic next prompt</p>',profile)+turn('assistant',content+('<button data-testid="copy-turn-action-button">Copy</button>' if copy else ''),profile))
 for profile in ['article','section','role']:
  begin(profile);check(ask('check')['status']=='SIN TURNO NUEVO VINCULADO','baseline must not match');next_turn(profile=profile);a=ask('check');check(a['state']=='READY' and a['newTurn'] and a['match'] and not a['maySend'] and a['terminal']=='UNKNOWN',f'{profile} {a}');check(a['diagnostic']['copy']==1,'same turn copy')
 for state in ['WAITING','AUDIT_REQUIRED','BLOCKED','ERROR','COMPLETED']:
  begin();next_turn(state=state);check(ask('check')['state']==state,state)
 begin();next_turn(c='SYNTH00000006');check(ask('check')['state']=='UNKNOWN','wrong challenge')
 begin();next_turn(copy=False);a=ask('check');check(a['state']=='READY' and a['diagnostic']['copy']==0,'old copy must not count')
 begin();add(turn('user','<p>synthetic next prompt</p>'));check(ask('check')['state']=='UNKNOWN','user without reply')
 begin();next_turn();add(turn('user','<p>newer prompt</p>'));check(ask('check')['state']=='UNKNOWN','newer user')
 begin();next_turn();add('<div data-message-author-role="tool">synthetic trailing tool</div>');check(ask('check')['state']=='READY','trailing tool ignored')
 begin();next_turn();add('<div data-message-author-role="user" hidden>hidden unrelated</div>');check(ask('check')['state']=='READY','hidden trailing role ignored')
 begin();next_turn();add('<div data-message-author-role="user">newer conflict</div>');check(ask('check')['status']=='PERFILES DE TURNO EN CONFLICTO','visible conflict')
 begin();next_turn(markup='<section data-turn="assistant"><div data-message-author-role="assistant"><div data-message-content><div class="markdown"><p><span>[[CM:READY:SYNTH00000005]]</span></p></div></div></div></section>');check(ask('check')['state']=='READY','nested representations and span')
 begin();next_turn(markup='<div class="markdown"><p>previous partial body</p></div><div class="prose"><div><p>[[CM:READY:SYNTH00000005]]</p></div></div>');check(ask('check')['state']=='READY','multiple content blocks')
 for label,markup in [('quoted','<div class="markdown"><blockquote><p>[[CM:READY:SYNTH00000005]]</p></blockquote></div>'),('partial','<div class="markdown"><p>[[CM:READY:SYNTH00000005]</p></div>'),('followed','<div class="markdown"><p>[[CM:READY:SYNTH00000005]]</p><p>more</p></div>'),('mixed roles','<section data-turn="user"><p>[[CM:READY:SYNTH00000005]]</p></section>'),('hidden','<div class="markdown" hidden><p>[[CM:READY:SYNTH00000005]]</p></div>'),('formatted','<div class="markdown"><p><a href="#">[[CM:READY:SYNTH00000005]]</a></p></div>')]:
  begin();next_turn(markup=markup);check(ask('check')['state']=='UNKNOWN',label)
 begin();next_turn();page.evaluate('document.querySelector("main>article[data-turn=assistant]").remove()');check(ask('check')['state']=='UNKNOWN','baseline removed')
 begin();next_turn();page.evaluate('globalThis.__cmE11_041.expires=0');check(ask('check')['state']=='UNKNOWN','expiry')
 setup('<main><p>no role</p></main>');check(ask('arm')['status']=='PREPARAR CON RESPUESTA ANTERIOR VISIBLE','no role')
 begin();next_turn();page.evaluate('document.body.insertAdjacentHTML("beforeend","<button aria-label=Detener>stop</button>")');a=ask('check');check(a['diagnostic']['stop']==1 and not a['maySend'],'stop reported not eligible')
 b.close()
print(f'{count} native browser assertions passed')
