from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent; src=(base/'marker.js').read_text(); core=src.split('\nconst $=')[0]
n=0
def check(x,msg):
 global n
 assert x,msg
 n+=1
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--disable-gpu','--disable-background-networking'],timeout=8000)
 ctx=b.new_context();p=ctx.new_page();p.set_content('<main></main>')
 p.evaluate(r's=>{window.run=new Function("location",s+"\nreturn {route,markerProbe};")({href:"https://chatgpt.com/c/synthetic",origin:"https://chatgpt.com"})}',core)
 def route(u):return p.evaluate('u=>run.route(u)',u)
 for suffix in ['/','/?temporary-chat=true','/g/g-fixture','/g/g-fixture/project','/c/abc','/g/g-fixture/c/abc']:
  check(route('https://chatgpt.com'+suffix) is not None,suffix)
 for u in ['https://example.com/','https://chatgpt.com/backend-api/','https://chatgpt.com/settings']:
  check(route(u) is None,u)
 def probe(html,profile='auto',state='READY'):
  p.evaluate('h=>document.body.innerHTML=h',html)
  return p.evaluate('([pr,s])=>run.markerProbe("https://chatgpt.com/c/synthetic",{challenge:"SYNTH0123456789ABCDEF",expectedState:s},pr)',[profile,state])
 marker='[[CM:READY:SYNTH0123456789ABCDEF]]'
 component=f'<main><p data-d-component="paragraph"><span>{marker}</span></p></main>'
 legacy=f'<main><article data-turn="assistant"><div class="markdown"><p>{marker}</p></div></article></main>'
 for _ in range(3):check(probe(component)['match'],'repeat component')
 check(probe(component,'component')['profile']=='component','component profile');check(not probe(component,'legacy')['match'],'legacy only')
 check(probe(legacy)['profile']=='legacy','legacy auto');check(probe(legacy,'legacy')['match'],'legacy explicit');check(not probe(legacy,'component')['match'],'component only')
 check(probe(component.replace('READY','WAITING'),state='WAITING')['state']=='WAITING','waiting')
 check(probe(component.replace('READY','WAITING'))['status']=='ESTADO DISTINTO AL SOLICITADO','state mismatch')
 for html in ['<main></main>',component.replace('ABCDEF','ABCDFF'),component.replace(marker,marker+'x'),component.replace('<p ','<p hidden '),component.replace('<p ','<blockquote><p ').replace('</p>','</p></blockquote>'),component.replace('<main>','<main data-turn="user">')]:check(not probe(html)['match'],'reject')
 check(probe(component.replace('</main>','<p data-d-component="paragraph">later text</p></main>'))['match']==False,'latest only')
 check(probe(component.replace('<main>','<main hidden></main><main>'))['match'],'multiple main')
 check(probe(component)['author']=='UNKNOWN' and probe(component)['terminal']=='UNKNOWN' and not probe(component)['maySend'],'passive')
 # UI test: real popup DOM, mock browser APIs and storage; close/reopen simulated by a new page.
 store={};tab={'id':7,'url':'https://chatgpt.com/'}
 def open_popup():
  page=ctx.new_page();page.expose_function('mockGet',lambda key:{key:store[key]} if key in store else {});page.expose_function('mockSet',lambda obj:store.update(obj));page.expose_function('mockRemove',lambda key:store.pop(key,None) and None);page.expose_function('mockTab',lambda:tab.copy());
  page.set_content((base/'popup.html').read_text().replace('<script src="popup.js"></script><script src="marker.js"></script><script src="observer.js"></script><script src="observer-ui.js"></script>',''))
  page.evaluate('''()=>{window.chrome={storage:{local:{get:mockGet,set:mockSet,remove:mockRemove}},tabs:{query:async()=>[await mockTab()],get:mockTab},scripting:{executeScript:async()=>[{frameId:0,documentId:'synthetic',result:{status:'MARCADOR DETECTADO',match:true,state:document.getElementById('cmState').value,maySend:false}}]}}}''')
  page.add_script_tag(content=src);page.wait_for_timeout(150);return page
 q=open_popup();q.click('#cm-prepare');q.wait_for_function("document.getElementById('cmPrompt').value.includes('SYNTH')");first=store['cm044-trial-7']['challenge'];check(store['cm044-trial-7']['chat'] is None,'prepare blank')
 q.click('#cm-prepare');q.wait_for_timeout(150);check(store['cm044-trial-7']['challenge']!=first,'new nonce repeat');q.close();tab['url']='https://chatgpt.com/c/new-chat'
 q=open_popup();check('SYNTH' in q.locator('#cmPrompt').input_value(),'restore prompt');q.click('#cm-check');q.wait_for_function("document.getElementById('cmNotice').textContent.includes('guardado')");check(len(store['cm044History'])==1,'history saved');check(store['cm044-trial-7']['chat']=='new-chat','bind new chat');q.close()
 q=open_popup();check('MARCADOR DETECTADO' in q.locator('#cmOut').input_value(),'restore result');q.click('#cm-check');q.wait_for_function("document.getElementById('cmNotice').textContent.includes('guardado')");check(len(store['cm044History'])==2,'repeat check saved');q.select_option('#cmProfile','legacy');q.wait_for_timeout(100);check(store['cm044Profile']=='legacy','profile persisted');q.close()
 q=open_popup();check(q.locator('#cmProfile').input_value()=='legacy','profile restored');q.click('#cm-cancel');q.wait_for_timeout(100);check('cm044-trial-7' not in store and len(store['cm044History'])==2,'cancel preserves history');q.close();b.close()
print(n,'assertions passed; native DOM + popup with mocked extension APIs')
