from pathlib import Path
from playwright.sync_api import sync_playwright
import tempfile,shutil,json,threading,http.server,socketserver,time
base=Path(__file__).resolve().parent.parent/'chat-monitor-0.4.6'
if not base.exists():base=Path(__file__).resolve().parent
n=0
def ok(x,m):
 global n
 if not x:raise AssertionError(m)
 n+=1
# The fixture extension differs ONLY in allowed origin and a fixture-only host permission.
# No ChatGPT access, accounts, or production browser permission changes.
class Fixture(http.server.BaseHTTPRequestHandler):
 def do_GET(self):
  self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.end_headers();self.wfile.write(b'''<!doctype html><html><main><p data-d-component="paragraph">Prior synthetic message.</p></main><form><textarea id="prompt-textarea"></textarea><button type="submit" aria-label="Enviar">Enviar</button></form><script>window.submissions=0;document.querySelector('form').addEventListener('submit',e=>{e.preventDefault();submissions++;const text=document.querySelector('textarea').value;document.querySelector('textarea').value='';const state=text.match(/dos puntos, (READY|WAITING|AUDIT_REQUIRED|BLOCKED|ERROR|COMPLETED), dos puntos, (SYNTH[A-F0-9]{16})/);const stop=document.createElement('button');stop.type='button';stop.setAttribute('aria-label','Detener');stop.textContent='Stop';document.querySelector('form').append(stop);setTimeout(()=>{const p=document.createElement('p');p.dataset.dComponent='paragraph';const span=document.createElement('span');span.textContent='[[CM:'+state[1]+':'+state[2]+']]';p.append(span);document.querySelector('main').append(p);stop.remove();},500);});</script></html>''')
 def log_message(self,*args):pass
with socketserver.TCPServer(('127.0.0.1',0),Fixture) as server, tempfile.TemporaryDirectory() as td:
 threading.Thread(target=server.serve_forever,daemon=True).start();origin='http://127.0.0.1:'+str(server.server_address[1]);url=origin+'/c/fixture';root=Path(td)/'extension';root.mkdir()
 for name in ['manifest.json','profiles.js','engine.js','worker.js','popup.js','popup.html']:
  shutil.copy(base/name,root/name)
 p=root/'profiles.js';p.write_text(p.read_text().replace('https://chatgpt.com',origin))
 mf=json.loads((root/'manifest.json').read_text());mf['host_permissions']=[origin+'/*'];(root/'manifest.json').write_text(json.dumps(mf))
 with sync_playwright() as w:
  ctx=w.chromium.launch_persistent_context(str(Path(td)/'profile'),executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-extensions-except='+str(root),'--load-extension='+str(root),'--disable-background-networking'],timeout=10000)
  try:
   sw=ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event('serviceworker',timeout=8000);ext=sw.url.split('/')[2]
   page=ctx.pages[0];page.goto(url,wait_until='load',timeout=5000);pop=ctx.new_page();pop.goto('chrome-extension://'+ext+'/popup.html',wait_until='load',timeout=5000)
   page.bring_to_front();time.sleep(.3)
   info=pop.evaluate('(u)=>chrome.tabs.query({}).then(a=>a.find(t=>t.url===u))',url);ok(info is not None,'local fixture tab')
   # A real popup toolbar gesture is not available headlessly; bind the popup to the selected fixture tab.
   pop.evaluate('t=>{tab=t;}',info);ok(pop.evaluate('t=>chrome.tabs.get(t).then(x=>x.active)',info['id']),'fixture active')
   pop.evaluate('document.getElementById("run").click()');pop.wait_for_function("document.querySelector('#summary').textContent.includes('RESULTADO GUARDADO')",timeout=10000)
   ok(page.evaluate('submissions')==1,'exactly one actual form submission');ok('READY (reconocido)' in pop.locator('#summary').inner_text(),'live popup updated from storage');ok('no certificada' in pop.locator('#summary').inner_text(),'not certified')
   idx=pop.evaluate("chrome.storage.local.get('cm046Index').then(x=>x.cm046Index)");ok(len(idx)==1,'actual history index');saved=pop.evaluate("id=>chrome.storage.local.get('cm046-report-'+id).then(x=>x['cm046-report-'+id])",idx[0]['id']);ok(saved['captured']['state']=='READY' and not saved['active'],'actual stored capture')
   pop.close();pop=ctx.new_page();pop.goto('chrome-extension://'+ext+'/popup.html');page.bring_to_front();time.sleep(.2);pop.evaluate('t=>{tab=t;}',info);pop.evaluate('document.getElementById("refresh").click()');pop.wait_for_function("document.querySelector('#summary').textContent.includes('RESULTADO GUARDADO')",timeout=5000);ok('READY' in pop.locator('#summary').inner_text(),'reopened popup recovers')
   pop.select_option('#expected','WAITING');pop.evaluate('document.getElementById("run").click()');pop.wait_for_function("document.querySelector('#summary').textContent.includes('WAITING (reconocido)')&&document.querySelector('#summary').textContent.includes('RESULTADO GUARDADO')",timeout=10000);ok(page.evaluate('submissions')==2,'repeat one click');ok(pop.evaluate("chrome.storage.local.get('cm046Index').then(x=>x.cm046Index.length)")==2,'two reports')
  finally:ctx.close()
 server.shutdown()
print(n,'native Chromium MV3 extension assertions on local fixture (test-only host permission and origin)')
