"""Local, synthetic browser fixture; never connects to ChatGPT."""
from playwright.sync_api import sync_playwright

HTML = '''<!doctype html><meta charset="utf-8"><title>Local fixture</title>
<form><textarea id="draft"></textarea><button type="submit">Send fixture</button></form>
<output id="status"></output>
<script>
const form = document.querySelector('form');
const draft = document.querySelector('#draft');
const deliveries = [];
let phase = 'idle', attempted = false, revision = 0;
draft.addEventListener('input', () => revision++);
form.addEventListener('submit', event => {
  event.preventDefault();
  if (phase !== 'idle' || !draft.value) return;
  deliveries.push(draft.value);
  draft.value = '';
  phase = 'generating';
  document.querySelector('#status').textContent = 'synthetic accepted';
});
window.fixture = {
  prepare: () => ({revision}),
  deliver: order => {
    if (attempted || phase !== 'idle' || draft.value || order.revision !== revision) return 'blocked';
    attempted = true;
    draft.value = 'synthetic-message';
    form.requestSubmit();
    return 'attempted';
  },
  setPhase: value => {phase = value},
  state: () => ({deliveries: [...deliveries], draft: draft.value, phase, attempted})
};
</script>'''

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True, timeout=8000)
    context = browser.new_context(offline=True)
    context.route('**/*', lambda route: route.abort())
    def page():
        pg = context.new_page()
        pg.set_content(HTML, timeout=5000)
        return pg
    def state(pg):
        return pg.evaluate('fixture.state()')
    def deliver(pg):
        return pg.evaluate('fixture.deliver(fixture.prepare())')
    a = page()
    assert deliver(a) == 'attempted'
    assert state(a)['deliveries'] == ['synthetic-message'] and state(a)['phase'] == 'generating'
    print('PASS native synthetic form and observed receipt')
    a.evaluate("fixture.setPhase('idle')")
    assert deliver(a) == 'blocked' and len(state(a)['deliveries']) == 1
    print('PASS no second attempt')
    b = page()
    b.locator('#draft').fill('existing draft')
    assert deliver(b) == 'blocked' and state(b)['draft'] == 'existing draft' and not state(b)['deliveries']
    print('PASS existing draft preserved')
    c = page()
    c.evaluate('window.order = fixture.prepare()')
    c.locator('#draft').fill('intervention')
    c.locator('#draft').fill('')
    assert c.evaluate('fixture.deliver(order)') == 'blocked' and not state(c)['deliveries']
    print('PASS intervention even when draft cleared')
    for phase in ('generating', 'awaiting', 'error', 'quota', 'unknown'):
        d = page()
        d.evaluate('(phase) => fixture.setPhase(phase)', phase)
        assert deliver(d) == 'blocked' and not state(d)['deliveries']
        d.close()
    print('PASS non-idle states blocked')
    print('Chromium', browser.version, '| 5/5 groups passed')
    browser.close()
