// One explicit draft, no history, no network, no keyboard/focus simulation.
function armProbe(expectedUrl, delayMs = 5000, text = "", deadline = Date.now() + delayMs + 1500) {
  const key = '__chatMonitorE8Active';
  if (globalThis[key]) return 'ORDEN EN CURSO';
  if (Date.now() + delayMs > deadline) return 'NO ARMADO: orden vencida';
  if (!expectedUrl.startsWith('https://chatgpt.com/') || location.href !== expectedUrl || document.visibilityState !== 'hidden' || !navigator.onLine) return 'NO ARMADO: destino no disponible';
  const editorSelector = '#prompt-textarea,textarea[data-testid="prompt-textarea"],#mobile-composer-prompt,textarea.wm-composer-textarea,[data-composer-markdown][contenteditable="true"][role="textbox"],[contenteditable="true"][data-testid="prompt-textarea"]';
  const sendSelector = 'button#composer-submit-button,button[data-testid="send-button"],button[data-testid="composer-submit-button"],button[data-testid="composer-send-button"],button[data-composer-submit],button[aria-label="Send prompt"],button[aria-label="Send message"],button[type="submit"][aria-label="Send"],button[type="submit"][aria-label="Enviar"],button[aria-label="Enviar mensaje" i],button[aria-label="Enviar mensagem" i]';
  const blockers = '[data-testid="stop-button"],[data-testid="pause-button"],[data-testid="tool-approval"],[data-testid="approve-tool-call"],[data-testid="tool-call-approval"],[data-testid="composer-follow-up"],[data-testid="conversation-turn-error-message"],[aria-busy="true"],button[aria-label="Stop generating" i],button[aria-label="Pause generating" i],[data-logged-out]';
  const visible = el => !!el && el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible' && !el.closest('[inert],[hidden],[aria-hidden="true"]');
  const matches = (selector) => [...document.querySelectorAll(selector)].filter(visible);
  const editors = () => matches(editorSelector).filter(el => el instanceof HTMLTextAreaElement || el.isContentEditable);
  const candidates = editors();
  if (candidates.length !== 1) return 'NO ARMADO: editores visibles reconocidos: ' + candidates.length;
  const editor = candidates[0];
  const draft = () => editor instanceof HTMLTextAreaElement ? editor.value : editor.innerText;
  if (typeof text !== 'string' || !text.trim()) return 'NO ARMADO: mensaje vacío';
  if (editor instanceof HTMLTextAreaElement ? draft() !== '' : draft().replace(/\n/g, '') !== '') return 'NO ARMADO: hay un borrador existente';
  if (editor.querySelector('img,video,audio,iframe,[contenteditable="false"]')) return 'NO ARMADO: contenido no textual';
  if (editor.disabled || editor.readOnly || matches(blockers).length) return 'NO ARMADO: chat ocupado o editor deshabilitado';
  if (matches(sendSelector).length > 1) return 'NO ARMADO: botones ambiguos';
  if (location.href !== expectedUrl || document.visibilityState !== 'hidden' || !navigator.onLine) return 'NO ARMADO: identidad cambió';
  globalThis[key] = true;
  // Normal DOM input notification, never a trusted event or keyboard simulation.
  // A refusal or unexpected result terminates the attempt, with no alternative path.
  try {
    if (editor instanceof HTMLTextAreaElement) editor.value = text;
    else editor.innerText = text;
    editor.dispatchEvent(new Event('input', {bubbles:true}));
  } catch { delete globalThis[key]; return 'ERROR AL INTRODUCIR TEXTO. Revisá el borrador.'; }
  if (draft() !== text) { delete globalThis[key]; return 'TEXTO NO ACEPTADO. Revisá el borrador.'; }
  let send = null;
  function stable() {
    const es = editors();
    return location.href === expectedUrl && document.visibilityState === 'hidden' && navigator.onLine && es.length === 1 && es[0] === editor && draft() === text && !editor.disabled && !editor.readOnly && !matches(blockers).length;
  }
  function buttonState() {
    const all = [...document.querySelectorAll(sendSelector)];
    const bs = all.filter(visible);
    if (!bs.length) return {button:null,reason:all.length ? 'botón reconocido pero no visible' : 'ningún botón de envío reconocido'};
    if (bs.length !== 1) return {button:null,reason:'botones ambiguos'};
    const b = bs[0];
    if (b.disabled || b.matches(':disabled')) return {button:null,reason:'botón deshabilitado (disabled)'};
    if (b.getAttribute('aria-disabled') === 'true') return {button:null,reason:'botón deshabilitado (aria-disabled)'};
    if (editor.closest('form') && b.closest('form') && editor.closest('form') !== b.closest('form')) return {button:null,reason:'botón pertenece a otro formulario'};
    return {button:b,reason:'disponible'};
  }
  function availableButton() { return buttonState().button; }
  const panel = document.createElement('div');
  panel.id = 'chat-monitor-e8-status';
  panel.setAttribute('role', 'status');
  panel.style.cssText = 'position:fixed;top:10px;right:10px;z-index:2147483647;background:#1b2938;color:white;font:14px system-ui;padding:10px;border-radius:6px;pointer-events:none';
  document.getElementById(panel.id)?.remove();
  document.body.append(panel);
  let active = true, timer;
  const started = performance.now(), wall = Date.now();
  let last = started;
  const events = ['pointerdown','keydown','beforeinput','input','click'];
  function stop(reason) {
    if (!active) return;
    active = false; clearInterval(timer); delete globalThis[key];
    for (const event of events) document.removeEventListener(event, cancel, true);
    document.removeEventListener('freeze', suspend);
    window.removeEventListener('offline', disconnect);
    window.removeEventListener('pagehide', leave);
    panel.textContent = reason;
  }
  function cancel() { stop('CANCELADO: intervención. No reintentar.'); }
  function suspend() { stop('CANCELADO: suspensión.'); }
  function disconnect() { stop('CANCELADO: desconexión.'); }
  function leave() { stop('CANCELADO: navegación.'); }
  for (const event of events) document.addEventListener(event, cancel, true);
  document.addEventListener('freeze', suspend);
  window.addEventListener('offline', disconnect);
  window.addEventListener('pagehide', leave);
  panel.textContent = 'Armado desde otra pestaña.';
  timer = setInterval(() => {
    const now = performance.now(), elapsed = now - started;
    if (Date.now() > deadline) return stop('CANCELADO: orden vencida.');
    if (now-last > 1800 || Math.abs(Date.now()-wall-elapsed) > 1200) return stop('CANCELADO: suspensión.');
    last = now;
    if (!stable()) return stop('CANCELADO: cambió chat, texto o estado.');
    if (matches(sendSelector).length > 1) return stop('CANCELADO: botones ambiguos.');
    const current = availableButton();
    if (send && current !== send) return stop('CANCELADO: cambió el botón de envío.');
    if (!send && current) send = current;
    if (elapsed < delayMs) { panel.textContent = `Envío en ${Math.ceil((delayMs-elapsed)/1000)} s. Volver al chat cancela.`; return; }
    if (elapsed > delayMs+1500) return stop('CANCELADO: vencimiento tardío.');
    if (!send || availableButton() !== send) return stop('CANCELADO: ' + buttonState().reason + '. Revisá el borrador.');
    const atSend = document.visibilityState === 'hidden' ? 'OCULTA' : 'VISIBLE';
    stop('INTENTO ÚNICO — pestaña ' + atSend + '. Entrega no verificada. No reintentar.');
    try { send.click(); } catch { panel.textContent = 'ERROR DE INTENTO. No reintentar.'; }
  },100);
  return 'ARMADO';
}
