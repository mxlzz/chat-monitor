# RC4 — paquete de estabilización (2026-12-10)
Autorización explícita del titular: empaquetar candidata consolidada sin incorporar nuevas funcionalidades. Base de código a1e6a78317529728f8d6cb2fc53b5e32aaf07ee1, CI 48641605612 success. Revisión 84ea5d503b790bb495f438b5c441099196a9f755 cambia exclusivamente dos campos de metadatos del manifiesto a version 1.0.0.4 y version_name 1.0.0 RC4 — estabilización; JSON restante idéntico. LEEME.txt se conserva idéntico al de RC3, por lo que su encabezado histórico no representa número de esta candidata.
CI final [48642265839](https://github.com/mxlzz/chat-monitor/actions/runs/48642265839) success job 149494742658: 43 catálogo, 16 autoridad, 636 core, 108 consolidación, 23 contrato linaje, 13 registro, 80 almacenamiento linaje, 14 audio de aviso, 35 historial, 101 popup histórico, 288 integración sintética, 254 layout (41 popup, 70 panel ancho, 70 panel estrecho, 66 lateral, 7 review), 10 MV3 linaje. No se cuenta integración sintética como aceptación real.
ZIP STORE `candidates/Chat-Monitor-1.0.0-rc4.zip`, blob 0a666b2531061e7fb101d6e396d332fb374eb194, 400307 bytes, CRC32 329b63de. Se reutilizan 15 entradas de RC3 comprobadas contra hashes de fuente, 5 archivos corregidos y manifiesto con identificación nueva, sin dependencias nuevas. Se verificó RC3 original por blob, cada entrada con hash Git, CRC de entrada, directorio central y EOCD; se releyó ZIP generado y se confirmó hash devuelto al crear blob. No se incluyen registros, datos privados ni fixtures en paquete. RC3 y anteriores permanecen intactos. No se instala ni se prueba en chats reales.
Criterio: paquete con 21 archivos idénticos a fuente de CI positiva, sin cambios funcionales nuevos, preservación de versiones previas. Aceptación técnica de paquete, no operativa. Falta prueba en Edge/Windows, especialmente generación/cierre y recuperación; el diagnóstico causal del atasco real no se acreditó. Recomendación: conservar copia previa y usar perfil aislado para verificar UI/instalación sin automatización real no autorizada. No importar datos reales al repositorio. Cualquier prueba real requiere permiso aplicable y alcance definido. Próximo H0.12.E13.100.RC4.ACCEPTANCE: aceptación o reporte saneado de un fallo reproducible. No desarrollo especulativo ni nuevas funciones.

| Archivo | Bytes | SHA-1 Git |
|---|---:|---|
| `alert-audio.js` | 3257 | `d9f4b7c9ff2a0369f5626fa6cc101af11d1e0604` |
| `alert-tone.html` | 140 | `e082b531d175830a82dda10c99e9f0e6b64b3bb7` |
| `alert-tone.js` | 1649 | `c8dec0afbdf155939b1faab9ea0a45d237ee8b4d` |
| `engine.js` | 35266 | `71b3327fe850c4c1c8d67b175f909578e7def081` |
| `icons/icon128.png` | 49348 | `971138933aff261f34e270d8e4a3cad93f35ef` |
| `icons/icon16.png` | 852 | `b9284e2717d09ef379678e3bd3b7581663159ee5` |
| `icons/icon32.png` | 3172 | `1869b097c540a760379fc8cdc16bbb04bf1bbcc0` |
| `icons/icon48.png` | 7028 | `ee88f80ee2e707dbea89db1e6823562f422f232a` |
| `LEEME.txt` | 8741 | `39b7ade26e5e86d09a43ac2039aefed070da9b94` |
| `lineage-contract.js` | 9663 | `3e255539b7f21ba9eb508d8dae3c077853bcb7a8` |
| `lineage-storage.js` | 8448 | `09714b099ff9d4ecf0f88f1f180582bc5f32b930` |
| `manifest.json` | 1325 | `c94dbb30cdb7c3eb9a4532d673ae3babe2e53603` |
| `monitor.css` | 16532 | `6d752a94284217d024fd6d7d566883e0089292bf` |
| `monitor.html` | 18136 | `eeed7ea3686003bc29030306f785fa6ac1f9587c` |
| `monitor.js` | 78714 | `001aecaf849cd0f87caf4ca66d335a77371d33a0` |
| `popup.html` | 481 | `661386bccda2d034122e585c67708d556eceae1f` |
| `popup.js` | 315 | `86a558bec7e4ff0ce23c42b90c1af421cbb4fe42` |
| `profiles.js` | 39956 | `b34c83a0f1db261be0d0864fcd79fc10f94f455d` |
| `session-authority.js` | 1372 | `4ba2a491e66d260ba16cc4588ac5c74dd1348dfb` |
| `tab-catalog.js` | 4573 | `9bf816b2dbe59df5bfa46cb437c60f33d0ec84c9` |
| `worker.js` | 109161 | `c55e79a02b296d1b6067f0ee9348839d85862c7a` |
