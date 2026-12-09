# A-E13-0182 — Auditoría de regresiones y corrección (2026-12-08)
Base de entrega 0.18.1: 1f2d2d145ce19011865ea3998d371551ecd70eb3. Titular informa que Abrir y nombre de chat abren a veces configuración, y otros comportamientos raros; pide auditar integralmente y corregir. No se recogieron datos privados ni se reprodujo su sesión real. Esta es autoauditoría, no verificación independiente ni demostración exhaustiva de ausencia de bugs. Se inventariaron por hash y tamaño 19/19 archivos de distribución, se compararon con 0.18.0/0.18.1, y se inspeccionaron rutas de UI, navegación, permisos, registro, reanudación, avisos, almacenamiento y pruebas relevantes. Se verificó sintaxis con V8 de 9 JS, referencias estáticas de ID monitor (139) y popup avanzado (66), sin duplicados o referencias directas faltantes. No se realizó revisión semántica exhaustiva línea por línea de todos los módulos históricos ni evaluación física de todos los dispositivos. Las suites de motor, persistencia y linaje son regresiones, no certificación host real. No ampliar permisos ni nuevas funciones de 0.19.0.

## Fallos, correcciones y cobertura
1. `rowNode` vinculaba nombre a choose (ajustes), y `openChat` ante NO SE PUDO LOCALIZAR cambiaba a choose. Defecto determinista; no se afirma que explique todos los casos. Ambos nombre y Abrir usan openTarget; Ajustes usa choose separado, Pausar pausa y Reanudar usa sesión con ajustes guardados y confirmación sin navegar ni guardar borrador. Para URL no comprobable se ofrece nueva pestaña solo previa confirmación, no se cambia a ajustes. Al cancelar no se abre ninguna. El usuario puede configurar antes de reanudar; al reanudar desde el editor se conservan valores visibles y confirmación.
2. `openTarget` permitía enfocar tabId previo con URL desconocida y no pendingUrl; esto podía enfocar otra página (incluida configuración). Se elimina el fallback no comprobable, conserva preferencia por pestaña registrada cuya URL sí coincide, busca otras visibles exactas, rechaza navegación pendiente distinta. Limitación de activeTab: pestaña sin acceso puede ser imposible de identificar y ofrecer apertura explícita podría duplicarla. No se agregó tabs/host permission ni se elude acceso. Hay una carrera residual inherente a tabs.update entre comprobación y navegación externa; se vuelve a comprobar respuesta de navegador, no se envía ni registra nada durante apertura.
3. Solicitud `cm071-open-chat` consumida por panel lateral y completo indistintamente, incluso en otra sección. Ahora solo panel completo visible y con foco, solicitud con vencimiento, error de foco limpia solicitud, choose cambia explícitamente a Conversaciones. Panel avanzado abre el panel existente vía focusPanel en vez de crear tab siempre. En advanced, Reanudar era preparación sin envío; se rotula Preparar reanudación, se mantiene explícita la acción de inicio. Fallback apertura avanzada usa misma confirmación.
4. Registro lateral: consultas solapadas podían aplicar respuestas antiguas, y listener de comando cambiaba de sección incluso si no se pidió registro. Revision monotónica, listeners limitados a registro solicitado y pestaña pertinente, sin cambiar página al recibir comando, conserva alias del chat nuevo y opciones sin reconstrucción innecesaria. Captura alias antes de await, comprueba identidad actual; alias registrado solo lectura; mismo chat/tab registrado verifica documento mediante reconnectTarget (en lugar de no-op o pausa por reregistro); relevo revalida pestaña en popup y side y comprueba sesión activa del sucesor antes de pausar predecesor. Sin envío durante registro. Falta comprobar atajo y activeTab en Edge real.
5. Estilos: evita header lateral fijo y aviso inferior solapados con controles, ajusta acciones al ancho, agrega Ajustes con aria-label. UI fixtures comprueban elemento bajo centro del botón via elementFromPoint después de scroll, además de eventos y destino exacto; no son gestos físicos en Edge.
6. Contratos comprobados: tres WAITING y reanudación, saldo y recuperación sin duplicado, intervalo/estado, historial e inbox, ajustes y borrador, registro, no envío al abrir, permisos y pausa. Se corrigen expectativas de tests que aprobaban el defecto (nombre abría ajustes y pestaña sin URL se enfocaba); se mantiene cobertura de cancelación, scope y saldo.

## Evidencia
- Candidata inicial 7f73b8832e87f4a060dba8bbc9b24a3c3b448ee2, CI 48196098017 25/25 (176 layout).
- Candidata definitiva 50bad53a7ea781c38ddc24a4a3fedff88b0b9b94, CI [48196420474](https://github.com/mxlzz/chat-monitor/actions/runs/48196420474) 25/25 success, job 147937302369. 108 consolidación, 23 contrato linaje, 13 registry, 80 storage, 541 core (también V8), 14 audio, 35 historial, 101 popup avanzado, 273 native, 178 layout (18 popup / 51 wide / 51 narrow / 58 side), 10 MV3 linaje real aislado. El workflow agrega patrón 0181/0182 y nueva candidata. No se tocó engine, profiles, linaje ni audio. Se conserva manifest salvo version (y formato JSON), sin nuevos permisos.
- Distribución ZIP STORE, blob `a8c4a2eae10a8aabc2b6cac21e8eb695f575914b`, 379859 bytes, CRC32 418c7bab, 19/19 archivos verificados por SHA-1 Git y CRC local/central, EOCD. 13 archivos reutilizados de ZIP 0.18.1 solo si coincidía hash exacto. Verificación de hashes no equivale a prueba semántica.

| Archivo | Bytes | Frente a 0.18.1 | SHA-1 blob Git |
|---|---:|---|---|
| `LEEME.txt` | 5968 | Cambiado | `2ab6554448f1f47c50669e14fd4da10258cb393d` |
| `alert-audio.js` | 3257 | Igual | `d9f4b7c9ff2a0369f5626fa6cc101af11d1e0604` |
| `alert-tone.html` | 140 | Igual | `e082b531d175830a82dda10c99e9f0e6b64b3bb7` |
| `alert-tone.js` | 1649 | Igual | `c8dec0afbdf155939b1faab9ea0a45d237ee8b4d` |
| `engine.js` | 34668 | Igual | `cada3fce1f4f5ca414b08a53af66a2586c6a52df` |
| `icons/icon128.png` | 49348 | Igual | `971138933aff261f34e270d8e4e4a3cad93f35ef` |
| `icons/icon16.png` | 852 | Igual | `b9284e2717d09ef379678e3bd3b7581663159ee5` |
| `icons/icon32.png` | 3172 | Igual | `1869b097c540a760379fc8cdc16bbb04bf1bbcc0` |
| `icons/icon48.png` | 7028 | Igual | `ee88f80ee2e707dbea89db1e6823562f422f232a` |
| `lineage-contract.js` | 9663 | Igual | `3e255539b7f21ba9eb508d8dae3c077853bcb7a8` |
| `lineage-storage.js` | 8448 | Igual | `09714b099ff9d4ecf0f88f1f180582bc5f32b930` |
| `manifest.json` | 1207 | Cambiado | `2e11f6eda4563e21ab1e5564234500d5ee2de7b3` |
| `monitor.css` | 12638 | Cambiado | `67992ec0d7756a175b6f11aa066a1d0c5e28c2b0` |
| `monitor.html` | 14906 | Igual | `ff5b740a8b207cfac143d1f9721c76ad476b3519` |
| `monitor.js` | 58764 | Cambiado | `de98a32497709d259242b0ca87968227b1047354` |
| `popup.html` | 9740 | Igual | `5a522696d9fe77c0f85c01139f4287f08b0f626f` |
| `popup.js` | 31348 | Cambiado | `a66ba2b4ba7611fb964aa22f9a2235887deac4d8` |
| `profiles.js` | 30615 | Igual | `dbe94f80563ad58afff4192aa56a11315f6edd1c` |
| `worker.js` | 94490 | Cambiado | `74a9bc9efe89f4d05ce1ccc3d4dcf2230881fd2f` |

## Decisión
Candidata local 0.18.2 apta para aceptación operativa focalizada, no certificar resolución de todos los comportamientos reportados ni ausencia de otros defectos. Pausar antes de reemplazar archivos sobre carpeta actual; conservar configuración e historial; comprobar nombre/Abrir/Ajustes, reanudación tras WAITING, y registro/reconexión lateral. Si falla, mantener evidencia sintética/anonimizada y no añadir nuevas funciones. Rollback 0.18.1 o 0.18.0 si lo decide titular; reinicios no reanudan sesiones desatendidas. No tocar iPhone, protocolo configurable ni nuevas automatizaciones.
