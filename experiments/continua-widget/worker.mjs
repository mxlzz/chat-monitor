const resourceUri = 'ui://widget/continua.html';
const mimeType = 'text/html;profile=mcp-app';
const toolName = 'mostrar_boton_continua';

const widget = `<!doctype html>
<html lang="es">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  :root { color-scheme: light dark; }
  body { font: 1rem system-ui; margin: 0; padding: .5rem; }
  button { font: inherit; min-height: 44px; padding: .5rem 1rem; cursor: pointer; }
  p { margin: .5rem 0 0; }
  p:empty { display: none; }
</style>
<button id="continue" type="button">Continúa</button>
<p id="status" role="status"></p>
<script>
  const button = document.getElementById('continue');
  const status = document.getElementById('status');

  button.addEventListener('click', async () => {
    const host = window.openai;
    if (typeof host?.sendFollowUpMessage !== 'function') {
      status.textContent = 'ChatGPT no habilitó el envío en este componente.';
      return;
    }

    button.disabled = true;
    try {
      const result = await host.sendFollowUpMessage({ prompt: 'Continúa' });
      if (result?.isError) {
        status.textContent = 'ChatGPT rechazó el envío.';
      }
    } catch {
      status.textContent = 'No se pudo confirmar el envío. Revisá el chat.';
    }
  });
</script>`;

const serverInfo = { name: 'continua-ensayo', version: '0.1.0' };
const capabilities = { tools: {}, resources: {} };
const resource = { uri: resourceUri, name: 'Continúa', mimeType };
const tool = {
  name: toolName,
  title: 'Mostrar botón Continúa',
  description: 'Muestra el botón de prueba. Abrir el botón no envía un mensaje.',
  inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  annotations: { readOnlyHint: true, openWorldHint: false },
  _meta: { ui: { resourceUri } },
};

const timerUri = 'ui://widget/timer-probe.html';
const timerResource = { uri: timerUri, name: 'Diagnóstico de temporizador', mimeType };
const timerTool = {
  name: 'mostrar_temporizador_prueba',
  title: 'Mostrar temporizador de prueba',
  description: 'Abre un diagnóstico visual del temporizador que empieza por interacción manual.',
  inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  annotations: { readOnlyHint: true, openWorldHint: false },
  _meta: { ui: { resourceUri: timerUri } },
};
const timerWidget = "<!doctype html>\n" +
  "<html lang=\"es\">\n" +
  "<meta charset=\"utf-8\">\n" +
  "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n" +
  "<style>\n" +
  ":root { color-scheme: light dark; }\n" +
  "body { font: 1rem system-ui; margin: .65rem; }\n" +
  "button,select { font: inherit; padding: .45rem; margin: .2rem; }\n" +
  "output { display:block; font-size:1.2rem; font-weight:600; margin:.5rem 0; }\n" +
  "pre { white-space:pre-wrap; font: .8rem monospace; }\n" +
  "</style>\n" +
  "<h3>Continúa — diagnóstico de temporizador</h3>\n" +
  "<p>Solo prueba visual. No envía mensajes ni consulta el chat.</p>\n" +
  "<label>Demora <select id=\"delay\"><option value=\"5\">5 s (control)</option><option value=\"30\" selected>30 s</option><option value=\"300\">5 min</option></select></label>\n" +
  "<button id=\"start\" type=\"button\">Iniciar prueba</button>\n" +
  "<button id=\"cancel\" type=\"button\" disabled>Cancelar</button>\n" +
  "<output id=\"status\" aria-live=\"polite\">SIN INICIAR</output>\n" +
  "<pre id=\"log\"></pre>\n" +
  "<script>\n" +
  "(() => {\n" +
  "  const el = id => document.getElementById(id);\n" +
  "  const start = el('start'), cancel = el('cancel'), delay = el('delay');\n" +
  "  const status = el('status'), log = el('log');\n" +
  "  let phase = 'idle', started = 0, deadline = 0, job = null;\n" +
  "  const add = message => {\n" +
  "    const elapsed = Math.round(performance.now() - started);\n" +
  "    log.textContent += `${elapsed} ms | ${message} | ${document.visibilityState}\\n" +
  "`;\n" +
  "  };\n" +
  "  function stopJob() { if (job !== null) clearTimeout(job); job = null; }\n" +
  "  function finish(next, message) {\n" +
  "    if (phase !== 'running') return;\n" +
  "    phase = next; stopJob(); start.disabled = true; delay.disabled = true;\n" +
  "    cancel.disabled = true; status.textContent = message; add(message);\n" +
  "  }\n" +
  "  function tick() {\n" +
  "    if (phase !== 'running') return;\n" +
  "    const remaining = deadline - performance.now();\n" +
  "    if (remaining <= 0) {\n" +
  "      finish('expired', 'TEMPORIZADOR_VENCIDO');\n" +
  "      log.textContent += `Retraso del callback: ${Math.round(-remaining)} ms\\n" +
  "`;\n" +
  "      return;\n" +
  "    }\n" +
  "    status.textContent = `Restan ${Math.ceil(remaining / 1000)} s`;\n" +
  "    job = setTimeout(tick, Math.min(1000, remaining));\n" +
  "  }\n" +
  "  start.addEventListener('click', () => {\n" +
  "    if (phase !== 'idle') return;\n" +
  "    const seconds = Number(delay.value);\n" +
  "    if (![5, 30, 300].includes(seconds)) return;\n" +
  "    phase = 'running'; started = performance.now(); deadline = started + seconds * 1000;\n" +
  "    start.disabled = true; delay.disabled = true; cancel.disabled = false;\n" +
  "    log.textContent = ''; add(`INICIO ${seconds} s`); tick();\n" +
  "  });\n" +
  "  cancel.addEventListener('click', () => finish('cancelled', 'CANCELADO'));\n" +
  "  document.addEventListener('visibilitychange', () => {\n" +
  "    if (phase !== 'idle') add('CAMBIO_VISIBILIDAD');\n" +
  "  });\n" +
  "  window.addEventListener('pagehide', () => finish('stopped', 'PAGINA_CERRADA'));\n" +
  "})();\n" +
  "</script>\n" +
  "</html>\n" +
  "";

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/' && request.method === 'GET') {
      return new Response('Abrí el plugin Continúa desde el chat de prueba.', {
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    }
    if (url.pathname !== '/mcp') return new Response(null, { status: 404 });
    if (request.method !== 'POST') {
      return new Response(null, { status: 405, headers: { allow: 'POST' } });
    }
    let message;
    try {
      message = await request.json();
    } catch {
      return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    }
    if (message?.jsonrpc !== '2.0' || typeof message.method !== 'string') {
      return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid request' } });
    }
    const { id, method, params } = message;
    if (id === undefined) return new Response(null, { status: 202 });

    const success = (result) => Response.json({ jsonrpc: '2.0', id, result });
    const fail = (code, message) => Response.json({ jsonrpc: '2.0', id, error: { code, message } });
    switch (method) {
      case 'server/discover':
        return success({ supportedVersions: ['2026-07-28'], capabilities, serverInfo });
      case 'initialize':
        return success({ protocolVersion: '2025-11-25', capabilities, serverInfo });
      case 'ping':
        return success({});
      case 'tools/list':
        return success({ tools: [tool, timerTool] });
      case 'tools/call':
        if (params?.name === timerTool.name) {
          return success({ content: [{ type: 'text', text: 'Se solicitó mostrar el diagnóstico de temporizador.' }] });
        }
        if (params?.name !== toolName) return fail(-32602, 'Unknown tool');
        return success({ content: [{ type: 'text', text: 'Se solicitó mostrar el botón de prueba.' }] });
      case 'resources/list':
        return success({ resources: [resource, timerResource] });
      case 'resources/read':
        if (params?.uri === timerUri) {
          return success({ contents: [{ ...timerResource, text: timerWidget }] });
        }
        if (params?.uri !== resourceUri) return fail(-32602, 'Unknown resource');
        return success({ contents: [{ ...resource, text: widget }] });
      default:
        return fail(-32601, 'Method not found');
    }
  },
};
