"""Tests exact E2 probe on offline, owned HTML; no real chat."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
PROBE = (ROOT / 'extension' / 'probe.js').read_text()
HTML = '''<form id="composer"><textarea id="prompt-textarea">Continúa</textarea><button id="composer-submit-button" type="submit">Send</button></form>
<script>window.received=[];document.querySelector('form').addEventListener('submit',e=>{e.preventDefault();received.push(document.querySelector('textarea').value);document.querySelector('textarea').value='';});</script>'''
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True, timeout=8000)
    context = browser.new_context(offline=True)
    context.route('**/*', lambda route: route.abort())
    def newpage():
        page = context.new_page()
        page.set_content(HTML)
        page.add_script_tag(content=PROBE)
        return page
    def arm(page, delay=1800):
        return page.evaluate('(delay)=>armProbe(location.href, delay)', delay)
    def received(page):
        return page.evaluate('received')
    page = newpage()
    assert arm(page,5000)=='ARMADO'
    page.wait_for_timeout(5300)
    assert received(page)==['Continúa'], page.locator('#chat-monitor-e2-status').inner_text()
    assert arm(page)=='ORDEN CONSUMIDA'
    print('PASS exact 5 s delivery and one attempt',flush=True)
    page.close()
    for expression in ["document.querySelector('textarea').value='otro borrador'", "document.querySelector('textarea').value=''", "document.querySelector('button').disabled=true", "document.querySelector('form').append(document.querySelector('button').cloneNode(true))", "document.body.insertAdjacentHTML('beforeend','<button data-testid=stop-button>Stop</button>')", "document.body.insertAdjacentHTML('beforeend','<div data-testid=tool-approval>Approval</div>')"]:
        page=newpage(); page.evaluate(expression)
        assert arm(page).startswith('BLOQUEADO') and received(page)==[], expression
        page.close()
    print('PASS 6 initial rejection cases',flush=True)
    page=newpage();assert arm(page)=='ARMADO'
    page.locator('textarea').fill('borrador nuevo')
    page.wait_for_timeout(1900)
    assert received(page)==[] and page.locator('textarea').input_value()=='borrador nuevo'
    print('PASS manual intervention preserves draft',flush=True);page.close()
    page=newpage();assert arm(page)=='ARMADO'
    page.evaluate("location.hash='other'")
    page.wait_for_timeout(1900)
    assert received(page)==[] and 'CANCELADO' in page.locator('#chat-monitor-e2-status').inner_text()
    print('PASS navigation cancellation',flush=True);page.close()
    page=newpage();page.evaluate("document.querySelector('form').addEventListener('submit',e=>e.stopImmediatePropagation(),true)")
    # An independent local fixture refuses the attempt, without retry.
    page.evaluate("document.querySelector('button').addEventListener('click',e=>e.preventDefault())")
    assert arm(page)=='ARMADO';page.wait_for_timeout(2000)
    assert received(page)==[] and 'Entrega no verificada' in page.locator('#chat-monitor-e2-status').inner_text() and arm(page)=='ORDEN CONSUMIDA'
    print('PASS rejection remains unverified and cannot retry',flush=True);page.close()
    print('Chromium',browser.version,'| 5/5 groups (10 individual cases)',flush=True)
    browser.close()
