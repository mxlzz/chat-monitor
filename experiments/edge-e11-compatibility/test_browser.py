from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).with_name('popup.js').read_text().split("\nconst out=")[0]
url='https://chatgpt.com/c/synthetic-fixture'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--disable-gpu','--disable-background-networking'],timeout=8000)
 page=b.new_page()
 page.set_content('''<html lang="es"><main><textarea id="prompt-textarea">secret draft</textarea><button type="submit" aria-label="Enviar">Enviar</button><button aria-label="Detener">Detener</button></main><article data-turn="assistant" data-testid="conversation-turn-private"><div data-message-author-role="assistant" class="markdown"><p id="target">[[CM:READY:SYNTH00000099]]</p></div><button data-testid="copy-turn-action-button">Copy</button></article><div id="custom" aria-label="private label" data-testid="private-id">test</div><iframe srcdoc="<p>isolated</p>"></iframe></html>''')
 page.evaluate('([s,u])=>{window.run=new Function("location",s+"\\nreturn inspect;")({href:u,origin:"https://chatgpt.com",pathname:"/c/synthetic-fixture"})}',[p,url])
 ask=lambda a,k='marker',u=url:page.evaluate('([a,k,u])=>run(a,k,u)',[a,k,u])
 n=0
 def check(x):
  global n
  assert x
  n+=1
 r=ask('scan');check(r['status']=='DIAGNÓSTICO');check(r['lang']=='es');check(r['mainTotal']==1);check(r['frames']==1);check(r['document']['roleAssistant']['total']==1);check(r['main']['roleAssistant']['total']==0);check(r['main']['composer']['total']==1);check(r['main']['send']['total']==1);check(r['main']['stop']['total']==1);check(r['document']['copy']['total']==1);check('secret' not in str(r));check('private' not in str(r));check(ask('scan',u=url+'x')['status']=='DESTINO NO ADMITIDO')
 check(ask('arm')['status']=='SELECCIÓN ACTIVADA');check(ask('read')['status']=='ESPERANDO SELECCIÓN');page.locator('#target').hover();page.keyboard.press('Alt+Shift+K');r=ask('read');check(r['status']=='SELECCIÓN CAPTURADA');check(r['root']=='document');check(not r['inMain']);check(r['ancestors'][0]['tag']=='p');check(any(x['role']=='assistant' for x in r['ancestors']));check(any(x['turnTestId'] for x in r['ancestors']));check('SYNTH00000099' not in str(r));check('conversation-turn-private' not in str(r));check(not r['maySend']);check(ask('cancel')['status']=='CANCELADO');check(ask('read')['status']=='SIN SELECCIÓN O CADUCADA')
 check(ask('arm','send')['status']=='SELECCIÓN ACTIVADA');page.locator('button[aria-label=Enviar]').hover();page.keyboard.press('Alt+Shift+K');r=ask('read','send');check(r['ancestors'][0]['label']=='Enviar');check(r['inMain']);check(r['ancestors'][0]['type']=='submit');check(ask('arm')['status']=='SELECCIÓN ACTIVADA');page.locator('#custom').hover();page.keyboard.press('Alt+Shift+K');r=ask('read');check(r['ancestors'][0]['label']=='other');check(r['ancestors'][0]['testid']=='other');check('private' not in str(r));check(ask('arm')['status']=='SELECCIÓN ACTIVADA');page.evaluate('globalThis.__cm042.expires=0');check(ask('read')['status']=='SIN SELECCIÓN O CADUCADA');check(ask('scan','bad')['status']=='DESTINO NO ADMITIDO');b.close()
 print(f'{n} assertions passed in native Chromium')
