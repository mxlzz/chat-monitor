"""Owned synthetic pages; normal Chromium background scheduling, no external network."""
from pathlib import Path
import time
from playwright.sync_api import sync_playwright

PROBE = (Path(__file__).parent / 'extension/probe.js').read_text()
HTML = '''<textarea id="prompt-textarea">Texto de prueba</textarea><button data-testid="send-button">Send</button>
<script>window.received=[];document.querySelector('button').addEventListener('click',()=>received.push({text:document.querySelector('textarea').value,visibility:document.visibilityState,focus:document.hasFocus(),elapsed:performance.now()-window.started}));</script>'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/chromium', headless=False, timeout=10000,
        ignore_default_args=['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    ctx = b.new_context()
    ctx.route('**/*', lambda route: route.abort())
    def setup(delay=5000):
        target=ctx.new_page(); target.set_content(HTML); target.add_script_tag(content=PROBE)
        with target.expect_popup() as popup:
            target.evaluate("window.open('about:blank','_blank')")
        other=popup.value; other.set_content('<textarea id="other">otro borrador</textarea>'); target.bring_to_front()
        time.sleep(.25)
        assert target.evaluate('document.visibilityState')=='visible'
        assert target.evaluate('(delay)=>{window.started=performance.now();return armProbe(location.href,delay)}', delay)=='ARMADO'
        return target,other
    def state(page):
        return page.evaluate('({received, status:document.querySelector("#chat-monitor-e2-status").textContent})')
    target,other=setup(); other.bring_to_front(); other.locator('#other').fill('trabajo independiente'); time.sleep(.3)
    assert target.evaluate('document.visibilityState')=='hidden', 'not actually hidden'
    assert other.evaluate('document.visibilityState')=='visible'
    time.sleep(7)
    result=state(target); assert len(result['received'])==1, result
    row=result['received'][0]; assert row['visibility']=='hidden' and not row['focus'] and row['text']=='Texto de prueba', result
    assert other.evaluate('document.visibilityState')=='visible' and other.locator('#other').input_value()=='trabajo independiente'
    print('PASS delivery in hidden tab; other tab remains visible; elapsed ms:', round(row['elapsed']),flush=True)
    assert target.evaluate('armProbe(location.href)')=='ORDEN CONSUMIDA'
    print('PASS no second attempt',flush=True); target.close(); other.close()
    for name,change in [('draft changed',"document.querySelector('textarea').value='otro texto'"),('navigation',"location.hash='different'"),('freeze',"document.dispatchEvent(new Event('freeze'))"),('offline',"window.dispatchEvent(new Event('offline'))"),('approval',"document.body.insertAdjacentHTML('beforeend','<div data-testid=tool-approval>Pending</div>')")]:
        target,other=setup(2000);other.bring_to_front(); time.sleep(.3); assert target.evaluate('document.visibilityState')=='hidden';target.evaluate(change);time.sleep(3.7)
        result=state(target);assert result['received']==[] and result['status'].startswith('CANCELADO'),(name,result)
        print('PASS cancellation:',name,flush=True);target.close();other.close()
    print('Chromium',b.version,'| 7 cases passed (freeze/offline events synthetic)',flush=True);b.close()
