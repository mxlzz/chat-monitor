"""E5: owned HTML only; visibility is simulated, not actual browser backgrounding."""
from pathlib import Path
from playwright.sync_api import sync_playwright
PROBE=(Path(__file__).parent/'extension/probe.js').read_text()
HTML='''<textarea id="prompt-textarea"></textarea><button data-testid="send-button" disabled>Send</button>
<script>
window.received=[];window.vis='visible';Object.defineProperty(document,'visibilityState',{get:()=>window.vis});
const editor=document.querySelector('textarea'),button=document.querySelector('button');
editor.addEventListener('input',()=>button.disabled=!editor.value.trim());
button.addEventListener('click',()=>received.push({text:editor.value,visibility:document.visibilityState}));
</script>'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,timeout=10000)
    c=b.new_context();c.route('**/*',lambda route:route.abort())
    def page():
        a=c.new_page();a.set_content(HTML);a.add_script_tag(content=PROBE);return a
    def arm(a,delay=500):
        return a.evaluate('(delay)=>armProbe(location.href,delay,"Nuevo mensaje E5")',delay)
    for visibility,marker,delay in [('hidden','OCULTA',5000),('visible','VISIBLE',500)]:
        a=page();assert arm(a,delay)=='ARMADO';assert a.locator('textarea').input_value()=='Nuevo mensaje E5'
        a.evaluate('(v)=>{window.vis=v;document.dispatchEvent(new Event("visibilitychange"))}',visibility)
        a.wait_for_timeout(delay+300)
        assert a.evaluate('received')==[{'text':'Nuevo mensaje E5','visibility':visibility}]
        assert marker in a.locator('#chat-monitor-e2-status').inner_text()
        assert arm(a)=='ORDEN CONSUMIDA';print('PASS',visibility, 'one delivery and correct marker',flush=True);a.close()
    for name,change in [('draft changed',"editor.value='manual edit'"),('navigation',"location.hash='other'"),('freeze',"document.dispatchEvent(new Event('freeze'))"),('offline',"window.dispatchEvent(new Event('offline'))"),('approval',"document.body.insertAdjacentHTML('beforeend','<div data-testid=tool-approval>Pending</div>')")]:
        a=page();assert arm(a)=='ARMADO';a.evaluate("window.vis='hidden'");a.evaluate(change);a.wait_for_timeout(800)
        assert a.evaluate('received')==[] and 'CANCELADO' in a.locator('#chat-monitor-e2-status').inner_text(),name
        print('PASS cancellation',name,flush=True);a.close()
    a=page();a.locator('textarea').fill('existing');assert arm(a).startswith('NO ARMADO:');assert a.locator('textarea').input_value()=='existing' and a.evaluate('received')==[];a.close();print('PASS existing draft preserved',flush=True)
    print('Chromium',b.version,'| 8/8 synthetic cases',flush=True);b.close()
