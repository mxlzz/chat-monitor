// Standalone function injected in the isolated world. No reading of history,
// no editing of the draft, no focus or keyboard simulation, no network calls.
function armProbe(expectedUrl, delayMs = 5000) {
  const message = 'Continúa';
  const key = '__chatMonitorE2Once';
  if (location.href !== expectedUrl || document.visibilityState !== 'visible') return 'DESTINO NO DISPONIBLE';
  if (globalThis[key]) return 'ORDEN CONSUMIDA';
  const blockers = '[data-testid="stop-button"],[data-testid="pause-button"],[data-testid="tool-approval"],[data-testid="approve-tool-call"],[data-testid="tool-call-approval"],[data-testid="composer-follow-up"],[data-testid="conversation-turn-error-message"],[aria-busy="true"],button[aria-label="Stop generating" i],button[aria-label="Pause generating" i],[data-logged-out]';
  const visible = el => !!el && el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible';
  const one = (root, selector) => { const a = [...root.querySelectorAll(selector)]; return a.length === 1 ? a[0] : null; };
  const editor = one(document, '#prompt-textarea');
  if (!editor || !(editor instanceof HTMLTextAreaElement || editor.isContentEditable)) return 'COMPOSITOR NO RECONOCIDO';
  const form = editor.closest('form');
  if (!form) return 'COMPOSITOR NO RECONOCIDO';
  const send = one(form, 'button#composer-submit-button,button[data-testid="send-button"],button[data-testid="composer-submit-button"]');
  const draft = () => editor instanceof HTMLTextAreaElement ? editor.value : editor.innerText;
  function eligible() {
    if (location.href !== expectedUrl || document.visibilityState !== 'visible' || !visible(editor) || !visible(send)) return false;
    if (one(document, '#prompt-textarea') !== editor || editor.closest('form') !== form || one(form, 'button#composer-submit-button,button[data-testid="send-button"],button[data-testid="composer-submit-button"]') !== send) return false;
    if (draft() !== message || send.disabled || send.getAttribute('aria-disabled') === 'true' || send.closest('[inert],[hidden],[aria-hidden="true"]')) return false;
    if ([...document.querySelectorAll(blockers)].some(visible)) return false;
    return true;
  }
  if (!eligible()) return 'BLOQUEADO: compositor, borrador o estado';
  globalThis[key] = true;
  const panel = document.createElement('div');
  panel.id = 'chat-monitor-e2-status';
  panel.setAttribute('role', 'status');
  panel.style.cssText = 'position:fixed;top:10px;right:10px;z-index:2147483647;background:#1b2938;color:white;font:14px system-ui;padding:10px;border-radius:6px;max-width:280px;pointer-events:none';
  document.body.append(panel);
  let active = true, timer;
  const started = performance.now(), wall = Date.now();
  let last = started;
  const events = ['pointerdown','keydown','beforeinput','input','click'];
  function stop(reason) {
    if (!active) return;
    active = false; clearInterval(timer);
    for (const event of events) document.removeEventListener(event, cancel, true);
    document.removeEventListener('visibilitychange', hidden);
    window.removeEventListener('pagehide', leave);
    panel.textContent = reason;
  }
  function cancel() { stop('CANCELADO: intervención. No reintentar.'); }
  function hidden() { if (document.visibilityState !== 'visible') stop('CANCELADO: pestaña no visible.'); }
  function leave() { stop('CANCELADO: navegación.'); }
  for (const event of events) document.addEventListener(event, cancel, true);
  document.addEventListener('visibilitychange', hidden);
  window.addEventListener('pagehide', leave);
  panel.textContent = 'E2 armado. Escape o cualquier intervención cancela.';
  timer = setInterval(() => {
    const now = performance.now(), elapsed = now - started;
    if (now-last > 1200 || Math.abs(Date.now()-wall-elapsed)>1200) return stop('CANCELADO: suspensión o reloj irregular.');
    last = now;
    if (!eligible()) return stop('CANCELADO: cambió destino, borrador o estado.');
    if (elapsed >= 1500 && !document.hasFocus()) return stop('CANCELADO: ventana sin foco.');
    if (elapsed < delayMs) { panel.textContent = `E2: ${Math.ceil((delayMs-elapsed)/1000)} s. Escape cancela.`; return; }
    if (elapsed > delayMs+600 || !document.hasFocus()) return stop('CANCELADO: vencimiento tardío o falta de foco.');
    stop('INTENTO ÚNICO. Entrega no verificada. No reintentar.');
    // Normal visible submit control only. If rejected, do not use another path.
    try { send.click(); } catch { panel.textContent = 'ERROR DE INTENTO. No reintentar.'; }
  },100);
  return 'ARMADO';
}
