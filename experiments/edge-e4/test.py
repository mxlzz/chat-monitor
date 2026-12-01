"""Owned HTML only. All requests aborted; visibility events are synthetic."""
from pathlib import Path
from playwright.sync_api import sync_playwright
PROBE = (Path(__file__).parent/'extension/probe.js').read_text()
TEXT = 'Continúa — prueba\nSegunda línea'
HTML = '''<div id="container">EDITOR<button data-testid="send-button" disabled>Send</button></div>
<script>
const editor=document.querySelector('#prompt-textarea'), button=document.querySelector('button');
window.received=[];window.inputs=0;
window.readDraft=()=>editor.value??editor.innerText;
editor.addEventListener('input',()=>{inputs++;button.disabled=!readDraft().trim();});
button.addEventListener('click',()=>{received.push(readDraft());});
</script>'''
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,timeout=10000)
    ctx=browser.new_context();ctx.route('**/*',lambda route:route.abort())
    def page(editor='<textarea id="prompt-textarea"></textarea>'):
        pg=ctx.new_page();pg.set_content(HTML.replace('EDITOR',editor));pg.add_script_tag(content=PROBE);return pg
    def arm(pg,text=TEXT,delay=350):
        return pg.evaluate('([text,delay])=>armProbe(location.href,delay,text)',[text,delay])
    def check_delivery(pg,text=TEXT,delay=350):
        assert arm(pg,text,delay)=='ARMADO';pg.wait_for_timeout(delay+350)
        assert pg.evaluate('received')==[text],pg.locator('#chat-monitor-e2-status').inner_text()
        assert pg.evaluate('inputs')==1 and arm(pg)=='ORDEN CONSUMIDA'
        pg.close()
    check_delivery(page(),delay=5000);print('PASS textarea, multiline, real 5 s, one attempt',flush=True)
    check_delivery(page('<div id="prompt-textarea" contenteditable="true" style="min-height:24px"><p><br></p></div>'));print('PASS contenteditable, multiline',flush=True)
    pg=page();pg.evaluate("button.remove();editor.addEventListener('input',()=>{document.querySelector('#container').append(button);})");check_delivery(pg);print('PASS button appears after input',flush=True)
    for html in ['<textarea id="prompt-textarea">existing</textarea>','<textarea id="prompt-textarea"> </textarea>','<div id="prompt-textarea" contenteditable="true">existing</div>']:
        pg=page(html);before=pg.evaluate('readDraft()');assert arm(pg).startswith('NO ARMADO:') and pg.evaluate('readDraft()')==before and pg.evaluate('inputs')==0;pg.close()
    print('PASS 3 existing drafts preserved',flush=True)
    pg=page();assert arm(pg,' ').startswith('NO ARMADO:');assert pg.evaluate('inputs')==0;pg.close();print('PASS empty requested text',flush=True)
    pg=page();pg.evaluate("document.body.insertAdjacentHTML('beforeend','<div data-testid=tool-approval>Pending</div>')");assert arm(pg).startswith('NO ARMADO:') and pg.evaluate('inputs')==0;pg.close();print('PASS busy preflight',flush=True)
    pg=page();pg.evaluate("editor.addEventListener('input',()=>{editor.value=''})");assert arm(pg).startswith('TEXTO NO ACEPTADO') and pg.evaluate('received')==[] and arm(pg)=='ORDEN CONSUMIDA';pg.close();print('PASS host rejects text, no retry',flush=True)
    for name,mutation in [('draft changed',"editor.value='user edit'"),('navigation',"location.hash='different'"),('freeze',"document.dispatchEvent(new Event('freeze'))"),('offline',"window.dispatchEvent(new Event('offline'))"),('approval',"document.body.insertAdjacentHTML('beforeend','<div data-testid=tool-approval>Pending</div>')"),('input event',"editor.dispatchEvent(new Event('input',{bubbles:true}))"),('ambiguous buttons',"document.body.append(button.cloneNode(true))"),('disabled button',"button.disabled=true")]:
        pg=page();assert arm(pg,delay=650)=='ARMADO';pg.wait_for_timeout(160);pg.evaluate(mutation);pg.wait_for_timeout(800)
        assert pg.evaluate('received')==[] and pg.locator('#chat-monitor-e2-status').inner_text().startswith('CANCELADO'),name
        if name=='draft changed':assert pg.evaluate('readDraft()')=='user edit'
        pg.close();print('PASS cancellation:',name,flush=True)
    pg=page();pg.evaluate("editor.addEventListener('input',()=>{button.disabled=true})");assert arm(pg)=='ARMADO';pg.wait_for_timeout(700);assert pg.evaluate('received')==[];pg.close();print('PASS button unavailable, no retry',flush=True)
    pg=page();pg.evaluate("window.visibility='visible';Object.defineProperty(document,'visibilityState',{get:()=>window.visibility});");assert arm(pg)=='ARMADO';pg.evaluate("window.visibility='hidden';document.dispatchEvent(new Event('visibilitychange'))");pg.wait_for_timeout(700);assert pg.evaluate('received')==[TEXT];pg.close();print('PASS synthetic hidden state',flush=True)
    print('Chromium',browser.version,'| 19 cases passed',flush=True);browser.close()
