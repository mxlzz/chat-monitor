# Chat Monitor — E2, una entrega experimental

Prueba privada y limitada. No es una extensión de producción. No leer historial ni respuestas, no editar borrador, no activar otra ventana. El propietario introduce y autoriza exactamente una orden; solo se acciona el control normal de envío si se cumplen las condiciones estrictas del ensayo. El resultado se confirma manualmente. Si no funciona, detener; no evadir restricciones.

Ver [protocolo y límites](../../evidence/H0.12-e2.md). No usar en investigaciones activas. La instalación consume como máximo una orden de prueba, aun si se cancela; no rearmar. No usar en segundo plano.

## Reproducir pruebas aisladas
- `python test.py`: requiere Playwright y Chromium ya instalados, ruta /usr/bin/chromium (Linux); página propia offline.
- `node test-worker.mjs`: mocks de API de extensión.
No se ejecutan contra ChatGPT.
