# RC3 — candidata local consolidada para aceptación aislada (2026-12-09)
Base inicial ace486f3c9c2cf7027f643c380e26e0bc6d8765d. El titular pidió agrupar avances compatibles hasta candidata o intervención. Cierre técnico de RC2 y RC3 sin instalar ni probar conversaciones reales, sin gastos nuevos, sin permisos adicionales, sin ampliar extracción de respuestas. R5 sigue diferido. Candidata no release estable.
## Resultados
- CI [48342062801](https://github.com/mxlzz/chat-monitor/actions/runs/48342062801) success, job 148438938001, código ace486f3c9c2cf7027f643c380e26e0bc6d8765d: 578 core, 232 layout (incluye 7 ruta review), 273 native, 10 MV3 linaje, demás suites positivas. Ventana de revisión exacta, cancelación sin envío y estado obsoleto visible; registro técnico integrado.
- d8e8ec072e7af0b9197a83ea1c233b40e6333137: Document PiP desde pestaña propia del panel completo, gesto explícito, preferencias persistentes locales cmFloatingPrefsV1 para recuento, lista, estados, detalles/temporizadores y acciones Abrir/Resolver independientes; filtro todos/en curso/atención. Por defecto lista y estados, sin recuento. Reutiliza snapshot y presentación, no nuevo motor, no nuevo acceso a chats. Cierre no modifica sesiones. Popup/lateral conducen a panel, sin intentar transferir activación. Si API no disponible, informa; no simula always-on-top ni instala PowerToys. CI 48362750710 success, 578 core, 254 layout; prueba PiP simulada de 11 aserciones por tamaño de panel (abrir, personalizar, persistir, ocultar estado, acción Resolver a ventana existente, no enviar, no duplicar, cierre, rechazo y reapertura).
- 8c4a40caf84d14df0dad4f628e9b6ba96e276261: mejora pista de apertura PiP desde popup/lateral con panel existente; versión manifest 1.0.0.3 para distinguir diagnóstico; review verifica último job y reporte local exacto en apertura, consulta y reserva de envío, incluyendo preparación de reanudación, evita una intervención antigua si el piloto anterior aún figura como alerta. Añade 2 pruebas de reporte modificado y job posterior. No certifica cambios manuales no observados; revisión humana del chat sigue necesaria. No cambia motor engine.js ni claves históricas.
- CI final [48363236149](https://github.com/mxlzz/chat-monitor/actions/runs/48363236149), job 148515178393, success exacto 8c4a40caf84d14df0dad4f628e9b6ba96e276261: 43 catálogo, 16 autoridad, 580 core, 108 protocolo, 23 linaje, 13 registry, 80 storage, 14 audio de aviso, 35 historial, 101 popup histórico baseline, 273 native integración aislada, 254 layout (41 popup/70 panel ancho/70 panel estrecho/66 lateral/7 review), 10 MV3 linaje. Prueba nativa adicional en extensión MV3 propia: Document PiP capability {"supported":true,"ownedContent":true}, con gesto sintético CDP en página de prueba local; no se prueba encima de aplicaciones Windows ni Edge real, suspensión del origen o comportamiento de la barra del sistema. No se cuenta el audio de aviso como lectura de respuestas ni MV3 linaje como durabilidad física del log.
## Fuentes y limitaciones
Document PiP oficial: https://developer.chrome.com/docs/web-platform/document-picture-in-picture y https://developer.mozilla.org/en-US/docs/Web/API/DocumentPictureInPicture/requestWindow. Restricción de activación y documento visible; https://github.com/w3c/webextensions/issues/848. Alternativa manual https://learn.microsoft.com/en-us/windows/powertoys/always-on-top. Ventana PiP depende de pestaña origen, el navegador gobierna ubicación/cierre; no se garantiza sobre pantalla exclusiva ni después de cerrar navegador. Sin software adicional ni permisos nuevos.
R2 seguimiento pasivo y lectura de última respuesta: no se acreditó señal/API autorizada para respuestas manuales de chats normales ni control remoto de Read Aloud; no ampliar lectura, no utilizar endpoint privado ni prometer. Notificaciones de ChatGPT donde existan son alternativa parcial y lectura nativa manual permanece; TTS local de texto aportado sería parcial, no se agrega permiso/función que no cumpla objetivo. No activar sesiones al registrar/abrir/mostrar.
## Paquete y aceptación
ZIP STORE candidates/Chat-Monitor-1.0.0-rc3.zip, blob ef5efc95a4145cf140c49b409d7a400d3fc9ceb7, 387616 bytes, CRC32 7c3f65be. 21 entradas, hashes Git exactos de revisión 8c4a40caf84d14df0dad4f628e9b6ba96e276261; CRC local y central y EOCD verificados al construir, 14 archivos idénticos a RC1 comprobados en fuente exacta. RC1 y 0.18.2 no reemplazados. No hay prueba de actualización física, notificación Windows o real DOM. Candidata de validación aislada: titular puede comprobar UI sin chats reales, perfil separado, mini monitor desde panel, controles visibles, persistencia de preferencias, cierre, posición por usuario y visibilidad al cambiar a otras apps/minimizar. No usar sobre investigaciones reales ni enviar mensajes sin autorización aplicable. Si falla, informar versión navegador y diagnóstico saneado, sin datos privados. Para pruebas reales exigir alcance autorizado y chat de prueba designado. No nueva investigación especulativa de audio/pasivo sin evidencia de vía permitida.
Próxima unidad H0.12.E13.100.RC3.ACCEPTANCE: intervención del titular para validar PiP y UI de la candidata aislada (sin envío), después corregir hallazgos concretos; cualquier integración real adicional requiere autorización aplicable. No se declara objetivo global cumplido.

| Archivo | Bytes | SHA-1 Git |
|---|---:|---|
| `alert-audio.js` | 3257 | `d9f4b7c9ff2a0369f5626fa6cc101af11d1e0604` |
| `alert-tone.html` | 140 | `e082b531d175830a82dda10c99e9f0e6b64b3bb7` |
| `alert-tone.js` | 1649 | `c8dec0afbdf155939b1faab9ea0a45d237ee8b4d` |
| `engine.js` | 34668 | `cada3fce1f4f5ca414b08a53af66a2586c6a52df` |
| `icons/icon128.png` | 49348 | `971138933aff261f34e270d8e4e4a3cad93f35ef` |
| `icons/icon16.png` | 852 | `b9284e2717d09ef379678e3bd3b7581663159ee5` |
| `icons/icon32.png` | 3172 | `1869b097c540a760379fc8cdc16bbb04bf1bbcc0` |
| `icons/icon48.png` | 7028 | `ee88f80ee2e707dbea89db1e6823562f422f232a` |
| `LEEME.txt` | 8741 | `39b7ade26e5e86d09a43ac2039aefed070da9b94` |
| `lineage-contract.js` | 9663 | `3e255539b7f21ba9eb508d8dae3c077853bcb7a8` |
| `lineage-storage.js` | 8448 | `09714b099ff9d4ecf0f88f1f180582bc5f32b930` |
| `manifest.json` | 1329 | `405eb2180b0e531fdb30e8bb55c497f27f50a787` |
| `monitor.css` | 16532 | `6d752a94284217d024fd6d7d566883e0089292bf` |
| `monitor.html` | 18065 | `46c5c46934623bf88e929505fad6ea7532492c72` |
| `monitor.js` | 78392 | `9ee2fd50e23222a412ea6fd8f34bf79ec886f423` |
| `popup.html` | 481 | `661386bccda2d034122e585c67708d556eceae1f` |
| `popup.js` | 315 | `86a558bec7e4ff0ce23c42b90c1af421cbb4fe42` |
| `profiles.js` | 35764 | `499e44fd7827cf85bfdf65b65e9d26e3d2abe260` |
| `session-authority.js` | 1372 | `4ba2a491e66d260ba16cc4588ac5c74dd1348dfb` |
| `tab-catalog.js` | 4573 | `9bf816b2dbe59df5bfa46cb437c60f33d0ec84c9` |
| `worker.js` | 101649 | `727050b2c91bb91c468d82c992e07887f27575a5` |
