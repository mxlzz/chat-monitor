// Injected only in the top-level document, in the browser's isolated world.
function armProbe() {
  const label = 'Continúa E1-7K4';
  const key = '__chatMonitorE1';
  const initial = location.href;
  if (location.origin !== 'https://chatgpt.com' || !/^\/(?:g\/[^/]+\/)?c\/[^/]+\/?$/.test(location.pathname)) return 'DESTINO NO ADMITIDO';
  if (globalThis[key]) return 'ESTA INSTANCIA YA FUE ARMADA';
  const matches = () => [...document.querySelectorAll('button')].filter(b =>
    b.textContent.trim() === label && (!b.getAttribute('aria-label') || b.getAttribute('aria-label') === label));
  const candidates = matches();
  if (candidates.length !== 1) return 'BOTÓN AUSENTE O AMBIGUO';
  const target = candidates[0];
  function eligible() {
    if (!target.isConnected || target.disabled || target.form || target.closest('[inert],[hidden],[aria-hidden="true"],[aria-disabled="true"]')) return false;
    const r = target.getBoundingClientRect(), s = getComputedStyle(target);
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (r.width <= 0 || r.height <= 0 || x < 0 || y < 0 || x >= innerWidth || y >= innerHeight || s.visibility !== 'visible' || s.display === 'none' || s.pointerEvents === 'none') return false;
    return target.contains(document.elementFromPoint(x, y));
  }
  if (document.visibilityState !== 'visible' || !eligible()) return 'BOTÓN NO DISPONIBLE';
  const panel = document.createElement('div');
  panel.setAttribute('role', 'status');
  panel.style.cssText = 'position:fixed;top:12px;right:12px;z-index:2147483647;background:#162536;color:white;padding:12px;border-radius:8px;max-width:300px;font:14px system-ui;pointer-events:none';
  document.body.append(panel);
  globalThis[key] = true; // one attempt per document, even on cancellation
  let running = true, timer;
  const started = performance.now(), wall = Date.now();
  let last = started;
  const actions = ['pointerdown', 'keydown', 'input', 'click'];
  function stop(message) {
    if (!running) return;
    running = false;
    clearInterval(timer);
    for (const event of actions) document.removeEventListener(event, human, true);
    document.removeEventListener('visibilitychange', visibility);
    window.removeEventListener('pagehide', leave);
    panel.textContent = message;
  }
  function human() { stop('CANCELADO: intervención en la página'); }
  function visibility() { if (document.visibilityState !== 'visible') stop('CANCELADO: pestaña no visible'); }
  function leave() { stop('CANCELADO: navegación'); }
  for (const event of actions) document.addEventListener(event, human, true);
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', leave);
  panel.textContent = 'E1 armado: 30 s. Escape o cualquier clic cancela.';
  timer = setInterval(() => {
    const now = performance.now(), elapsed = now - started;
    if (now - last > 2000 || Math.abs(Date.now() - wall - elapsed) > 2000) return stop('CANCELADO: suspensión o reloj irregular');
    last = now;
    if (location.href !== initial || document.visibilityState !== 'visible' || !eligible()) return stop('CANCELADO: destino o botón cambió');
    if (elapsed >= 2000 && !document.hasFocus()) return stop('CANCELADO: ventana sin foco');
    if (elapsed < 30000) {
      panel.textContent = `E1: ${Math.ceil((30000 - elapsed) / 1000)} s. Escape cancela.`;
      return;
    }
    const current = matches();
    if (elapsed > 31500 || current.length !== 1 || current[0] !== target || !document.hasFocus()) return stop('CANCELADO: vencimiento tardío o botón ambiguo');
    stop('CLIC INTENTADO UNA VEZ. Comprobá si llegó el mensaje; no hay reintento.');
    try { target.click(); } catch { panel.textContent = 'ERROR DE CLIC. Sin reintento.'; }
  }, 250);
  return 'ARMADO';
}

if (typeof chrome !== 'undefined' && chrome.scripting) {
  const confirm = document.getElementById('confirm'), arm = document.getElementById('arm'), status = document.getElementById('status');
  confirm.addEventListener('change', () => { arm.disabled = !confirm.checked; });
  arm.addEventListener('click', async () => {
    if (!confirm.checked) return;
    arm.disabled = true; confirm.disabled = true;
    try {
      const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
      if (!tab?.id) { status.textContent = 'Sin pestaña activa'; return; }
      const [injection] = await chrome.scripting.executeScript({target:{tabId:tab.id}, world:'ISOLATED', func:armProbe});
      status.textContent = injection?.result || 'Resultado desconocido. No reintentar.';
      if (injection?.result === 'ARMADO') window.close();
    } catch { status.textContent = 'Acceso no disponible. No reintentar por otra vía.'; }
  });
}
