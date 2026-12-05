from pathlib import Path
from playwright.sync_api import sync_playwright
src=Path(__file__).with_name('marker.js').read_text().split('\nconst cmOut=')[0]
url='https://chatgpt.com/c/synthetic-test'
n=0
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--disable-gpu','--disable-background-networking'],timeout=8000)
    p=b.new_page()
    p.set_content('<main></main>')
    p.evaluate('([s,u])=>window.check=new Function("location",s+"\\nreturn componentMarker;")({href:u,origin:"https://chatgpt.com",pathname:"/c/synthetic-test"})',[src,url])
    def ask(a,state='READY',u=url):return p.evaluate('([a,u,s])=>check(a,u,s)',[a,u,state])
    def ok(x,desc):
        global n
        if not x:raise AssertionError(desc)
        n+=1
    def setup():
        p.evaluate('()=>{delete globalThis.__cm043;document.body.innerHTML=\'<main hidden><p data-d-component="paragraph">hidden</p></main><main><div><p data-d-component="paragraph"><span>old reply</span></p></div></main>\'}')
    def begin(state='READY'):
        setup();a=ask('prepare',state);ok(a['status']=='PRUEBA PREPARADA','prepared');c=p.evaluate('globalThis.__cm043.challenge');ok(c.startswith('SYNTH') and len(c)==21,'challenge');ok('[[CM:' not in a['instruction'],'prompt does not reproduce literal');return c
    def add(s):p.evaluate('s=>document.querySelector("main:not([hidden])").insertAdjacentHTML("beforeend",s)',s)
    def marker(c,state='READY',extra=''):add(f'<div><p data-d-component="paragraph"><span>[[CM:{state}:{c}]]</span>{extra}</p></div>')
    c=begin();ok(ask('check')['status']=='SIN PÁRRAFO NUEVO AL FINAL','no new paragraph');marker(c);a=ask('check');ok(a['match'] and a['state']=='READY','READY');ok(a['author']=='UNKNOWN' and a['terminal']=='UNKNOWN' and not a['maySend'],'no sending');ok(c not in str(a),'no export nonce');ok(a['diagnostic']['mainVisible']==1,'one visible main')
    c=begin('WAITING');marker(c,'WAITING');ok(ask('check')['state']=='WAITING','WAITING');ok(ask('instruction')['instruction'].find(c)>=0,'recover instruction')
    c=begin();marker(c,'WAITING');ok(ask('check')['status']=='ESTADO DISTINTO AL SOLICITADO','unexpected state')
    c=begin();marker('SYNTH0000000000000000');ok(ask('check')['state']=='UNKNOWN','wrong challenge')
    c=begin();add(f'<div><p data-d-component="paragraph"><span>[[CM:</span><span>READY:{c}]]</span></p></div>');ok(ask('check')['match'],'fragmented span')
    c=begin();marker(c,extra='extra');ok(not ask('check')['match'],'extra text')
    c=begin();add(f'<blockquote><p data-d-component="paragraph"><span>[[CM:READY:{c}]]</span></p></blockquote>');ok(not ask('check')['match'],'quote')
    c=begin();marker(c);add('<p data-d-component="paragraph">later paragraph</p>');ok(not ask('check')['match'],'not final candidate')
    c=begin();marker(c);p.evaluate('globalThis.__cm043.tail.remove()');ok(not ask('check')['match'],'baseline disconnected')
    c=begin();marker(c);p.evaluate('globalThis.__cm043.expires=0');ok(not ask('check')['match'],'expired')
    c=begin();marker(c);ask('cancel');ok(not ask('check')['match'],'cancel')
    c=begin();marker(c);ok(ask('check',u=url+'2')['status']=='DESTINO NO ADMITIDO','url mismatch')
    c=begin();marker(c);add('<p data-d-component="paragraph" hidden>private</p>');ok(ask('check')['match'],'hidden paragraph ignored')
    c=begin();add(f'<p data-d-component="paragraph"><b>[[CM:READY:{c}]]</b></p>');ok(not ask('check')['match'],'formatted node')
    c=begin();marker(c);p.evaluate('document.body.insertAdjacentHTML("beforeend","<main>other</main>")');ok(ask('check')['status']=='ÁMBITO PRINCIPAL AMBIGUO','ambiguous main')
    setup();p.evaluate('document.querySelector("main:not([hidden])").replaceChildren()');ok(ask('prepare')['status']=='SIN PÁRRAFOS DEL PERFIL','no candidates')
    b.close()
print(n,'native browser assertions passed')
