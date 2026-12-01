"""Synthetic visibility and lifecycle events on owned about:blank HTML only."""
from pathlib import Path
from playwright.sync_api import sync_playwright

PROBE = (Path(__file__).parent / 'extension/probe.js').read_text()
HTML = '''<textarea id="prompt-textarea">Texto de prueba</textarea><button data-testid="send-button">Send</button>
<script>window.received=[];window.syntheticVisibility='visible';Object.defineProperty(document,'visibilityState',{get:()=>window.syntheticVisibility});document.querySelector('button').addEventListener('click',()=>received.push(document.querySelector('textarea').value));</script>'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,timeout=8000)
    c=b.new_context(); c.route('**/*',lambda route:route.abort())
    def page():
        a=c.new_page(); a.set_content(HTML);a.add_script_tag(content=PROBE);return a
    def arm(a,delay=800):
        assert a.evaluate('(delay)=>armProbe(location.href,delay)',delay)=='ARMADO'
        a.evaluate("window.syntheticVisibility='hidden';document.dispatchEvent(new Event('visibilitychange'))")
    a=page();arm(a,5000);a.wait_for_timeout(5300)
    assert a.evaluate('received')==['Texto de prueba']; assert a.evaluate('armProbe(location.href)')=='ORDEN CONSUMIDA'
    print('PASS synthetic visibility transition and one delivery',flush=True);a.close()
    a=page();a.evaluate("window.syntheticVisibility='hidden'");assert a.evaluate('armProbe(location.href)').startswith('NO ARMADO:');assert a.evaluate('received')==[];a.close()
    print('PASS explicit activation must start visible',flush=True)
    for name,change in [('draft changed',"document.querySelector('textarea').value='otro texto'"),('navigation',"location.hash='different'"),('freeze event',"document.dispatchEvent(new Event('freeze'))"),('offline event',"window.dispatchEvent(new Event('offline'))"),('approval',"document.body.insertAdjacentHTML('beforeend','<div data-testid=tool-approval>Pending</div>')"),('input event',"document.querySelector('textarea').dispatchEvent(new Event('input',{bubbles:true}))")]:
        a=page();arm(a);a.evaluate(change);a.wait_for_timeout(1100)
        assert a.evaluate('received')==[] and 'CANCELADO' in a.locator('#chat-monitor-e2-status').inner_text(), name
        print('PASS cancellation:',name,flush=True);a.close()
    print('Chromium',b.version,'| 8 synthetic cases passed',flush=True);b.close()
