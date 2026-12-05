from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
store={};calls=[];tab={'id':7,'url':'https://chatgpt.com/c/synthetic'}
n=0
def ok(x,m):
 global n
 assert x,m
 n+=1
def inject(args):
 calls.append(args);action,url,t,profile,id=args['args'];k='cm045-report-'+id
 if action!='start' and args['target'].get('documentIds')!=['synthetic-doc']:raise ValueError('wrong document')
 report={'status':'OBSERVANDO' if action!='stop' else 'DETENIDA POR USUARIO','active':action!='stop','maySend':False,'marker':'UNKNOWN','terminal':'UNKNOWN'};store[k]=report
 return [{'frameId':0,'documentId':'synthetic-doc','result':report}]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--disable-gpu','--disable-background-networking'],timeout=8000);ctx=b.new_context()
 def open_popup():
  p=ctx.new_page();p.set_default_timeout(4000);p.expose_function('mockGet',lambda k:{k:store[k]} if k in store else {});p.expose_function('mockSet',lambda o:store.update(o));p.expose_function('mockRemove',lambda k:store.pop(k,None) and None);p.expose_function('mockTab',lambda:tab.copy());p.expose_function('mockInject',inject)
  p.set_content((base/'popup.html').read_text().split('<script src=')[0]);p.evaluate('''()=>{window.chrome={storage:{local:{get:mockGet,set:mockSet,remove:mockRemove}},tabs:{query:async()=>[await mockTab()],get:mockTab},scripting:{executeScript:async a=>mockInject({target:a.target,args:a.args})}}}''')
  for f in ['popup.js','marker.js','observer.js','observer-ui.js']:p.add_script_tag(content=(base/f).read_text())
  p.wait_for_timeout(150);return p
 p=open_popup();p.click('#obs-start');p.wait_for_function("document.querySelector('#obs-notice').textContent.startsWith('Observando.')")
 entry=store['cm045-tab-7'];first=entry['id'];ok(entry['documentId']=='synthetic-doc','document identity');ok(len(store['cm045History'])==1,'index');ok(store['cm044-trial-7']['observe'],'trial type');ok('ocho oraciones' in p.locator('#cmPrompt').input_value(),'long prompt');ok('[[CM:' not in p.locator('#cmPrompt').input_value(),'no literal');p.close()
 p=open_popup();ok('ocho oraciones' in p.locator('#cmPrompt').input_value(),'restore prompt');ok('OBSERVANDO' in p.locator('#obs-out').input_value(),'restore report');ok('no indica' in p.locator('#obs-notice').inner_text(),'saved vs live');p.click('#obs-stop');p.wait_for_function("document.querySelector('#obs-out').value.includes('DETENIDA POR USUARIO')");ok(calls[-1]['target']['documentIds']==['synthetic-doc'],'target exact document');p.close()
 p=open_popup();ok('DETENIDA POR USUARIO' in p.locator('#obs-out').input_value(),'restore stopped');p.select_option('#cmState','WAITING');p.click('#obs-start');p.wait_for_function("document.querySelector('#obs-notice').textContent.startsWith('Observando.')");ok(len(store['cm045History'])==2,'repeat');ok(store['cm045-tab-7']['id']!=first,'fresh id');ok(store['cm044-trial-7']['expectedState']=='WAITING','different state');p.locator('details').filter(has_text='Observaciones guardadas').locator('summary').click();p.select_option('#obs-history',first);p.click('#obs-load');p.wait_for_function("document.querySelector('#obs-out').value.includes('DETENIDA POR USUARIO')");ok('no indica' in p.locator('#obs-notice').inner_text(),'old report recoverable');p.close();b.close()
print(n,'observer popup assertions passed (extension APIs mocked)')
