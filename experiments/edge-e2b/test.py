from pathlib import Path
from playwright.sync_api import sync_playwright

PROBE = (Path(__file__).parent / 'extension/probe.js').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True, timeout=8000)
    ctx = b.new_context(offline=True)
    ctx.route('**/*', lambda route: route.abort())
    def page(html):
        pg = ctx.new_page()
        pg.set_content(html + '''<script>window.received=[];document.querySelector('button').addEventListener('click',e=>{e.preventDefault();const el=document.querySelector('textarea,[contenteditable]');received.push(el.value??el.innerText);});</script>''')
        pg.add_script_tag(content=PROBE)
        return pg
    def arm(pg, delay=400):
        return pg.evaluate('(delay)=>armProbe(location.href,delay)', delay)
    def received(pg):
        return pg.evaluate('received')
    for html, expected, delay in [
        ('<form><textarea id="prompt-textarea">Hola, mundo</textarea><button data-testid="send-button">Send</button></form>', 'Hola, mundo', 5000),
        ('<div><div contenteditable="true" data-composer-markdown role="textbox">Otra prueba</div><button data-composer-submit>Send</button></div>', 'Otra prueba', 400),
        ('<div><textarea class="wm-composer-textarea">Línea 1\nLínea 2</textarea><button aria-label="Send message">Send</button></div>', 'Línea 1\nLínea 2', 400),
    ]:
        pg = page(html); assert arm(pg,delay)=='ARMADO'; pg.wait_for_timeout(delay+200)
        assert received(pg)==[expected], pg.locator('#chat-monitor-e2-status').inner_text()
        assert arm(pg)=='ORDEN CONSUMIDA'; pg.close()
    print('PASS 3 composer layouts, arbitrary text, multiline, single attempt', flush=True)
    base = '<textarea id="prompt-textarea">texto</textarea><button data-testid="send-button">Send</button>'
    for mutation in ["document.querySelector('textarea').value=''", "document.body.append(document.querySelector('textarea').cloneNode(true))", "document.body.append(document.querySelector('button').cloneNode(true))", "document.querySelector('button').disabled=true", "document.body.insertAdjacentHTML('beforeend','<div data-testid=tool-approval>Pending</div>')"]:
        pg=page(base); pg.evaluate(mutation); assert arm(pg).startswith('NO ARMADO:'); assert received(pg)==[]; pg.close()
    print('PASS 5 definite preflight rejections', flush=True)
    pg=page(base); assert arm(pg)=='ARMADO'; pg.locator('textarea').fill('changed'); pg.wait_for_timeout(650); assert received(pg)==[] and pg.locator('textarea').input_value()=='changed';pg.close()
    print('PASS edited draft preserved', flush=True)
    pg=page(base); pg.evaluate("document.querySelector('button').addEventListener('click',e=>e.stopImmediatePropagation(),true)"); assert arm(pg)=='ARMADO'; pg.wait_for_timeout(650); assert received(pg)==[] and arm(pg)=='ORDEN CONSUMIDA'; pg.close()
    print('PASS rejection without retry', flush=True)
    print('Chromium',b.version,'| 10 cases passed',flush=True); b.close()
