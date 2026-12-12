# RC5 — paquete consolidado de recuperación de paridad (2026-12-12)
Autorización explícita del titular: empaquetar candidata consolidada sin incorporar funcionalidades nuevas. Fuente de código aprobada a69b78b0f4da0f7bf31952f2b2aab8a196350a05, CI 48979988323 success; desde allí sólo documentación, version/version_name del manifiesto y LEEME de instalación y compatibilidad. Revisión exacta de distribución 0e5679da1f7bf068d66b7bbcecf78927c2e1af96, manifest 1.0.0.5; permisos y lógica sin cambios respecto a la aprobada. CI final 48983102224 / job 150660296924 completed/success, logs leídos. 694 core, 700 política, 368 UI, 288 integración sintética, 113 consolidación, 11 diferenciales, restantes suites positivas. No se contabiliza popup histórico como candidata.
ZIP STORE `candidates/Chat-Monitor-1.0.0-rc5.zip`, blob 79502ce4f7aa1f3b9535c53e16346014bd6c50a4, 422028 bytes, CRC32 ca102c51, 21 entradas. Construcción a partir de RC4 (blob verificado 0a666b2531061e7fb101d6e396d332fb374eb194) y siete archivos de fuente exacta, 14 reutilizados tras comparación Git de revisiones y verificación de hashes. Primera extracción de tabla histórica no reconoció hash de icon128; se comprobó directamente su blob fuente y bytes de RC4, no se alteró el icono. Cada CRC local y central, offsets, EOCD y hashes de contenido comprobados al construir y releer localmente; SHA Git calculado coincidió con blob devuelto al crear. No datos reales, fixtures ni historial. Se mantienen paquetes anteriores. No se instala ni se prueba en chats reales.
Aceptación técnica del paquete, no aceptación operativa. Primera prueba: perfil separado Windows/Edge, carga, panel completo, lateral, popup, Mini Monitor, preferencias, cierre, persistencia UI y exportación diagnóstica sintética; no enviar a chats reales sin autorización aplicable. Para actualizar instalación habitual luego de aceptación, pausar todo, conservar carpeta y respaldo; no desinstalar, reemplazar misma carpeta y recargar. Exportación no guarda créditos, plantilla global, borradores, historial ni sesiones. No editar ajustes avanzados en versión anterior. Incidencia física de inicio y PiP sin causa demostrada; monitoreo pasivo persistente/audio remoto bloqueados por ausencia de vía autorizada, R5 diferido. Próximo H0.12.E13.100.RC5.ACCEPTANCE: titular comprueba instalación aislada o reporta fallo saneado. No release estable ni nuevas funciones.

| Archivo | Bytes | SHA-1 Git |
|---|---:|---|
| `alert-audio.js` | 3257 | `d9f4b7c9ff2a0369f5626fa6cc101af11d1e0604` |
| `alert-tone.html` | 140 | `e082b531d175830a82dda10c99e9f0e6b64b3bb7` |
| `alert-tone.js` | 1649 | `c8dec0afbdf155939b1faab9ea0a45d237ee8b4d` |
| `engine.js` | 35266 | `71b3327fe850c4c1c8d67b175f909578e7def081` |
| `icons/icon128.png` | 49348 | `971138933aff261f34e270d8e4e4a3cad93f35ef` |
| `icons/icon16.png` | 852 | `b9284e2717d09ef379678e3bd3b7581663159ee5` |
| `icons/icon32.png` | 3172 | `1869b097c540a760379fc8cdc16bbb04bf1bbcc0` |
| `icons/icon48.png` | 7028 | `ee88f80ee2e707dbea89db1e6823562f422f232a` |
| `LEEME.txt` | 10239 | `b8d1ccf6b88c5f1087439c49c347f0f90db73722` |
| `lineage-contract.js` | 9663 | `3e255539b7f21ba9eb508d8dae3c077853bcb7a8` |
| `lineage-storage.js` | 8448 | `09714b099ff9d4ecf0f88f1f180582bc5f32b930` |
| `manifest.json` | 1334 | `d83e3766accbd3234342e01f35e94589471da2c6` |
| `monitor.css` | 16615 | `75b35f72bb8aaf1fe57652e073e5b89027eda546` |
| `monitor.html` | 20138 | `ddf8e90a598248487c25f7eb05d673a13a01bc5a` |
| `monitor.js` | 90846 | `29159ede8d010e457447bdd985bf33d573a553ee` |
| `popup.html` | 481 | `661386bccda2d034122e585c67708d556eceae1f` |
| `popup.js` | 315 | `86a558bec7e4ff0ce23c42b90c1af421cbb4fe42` |
| `profiles.js` | 43740 | `c49e38bd649d292b171bbf319a96add5416c876d` |
| `session-authority.js` | 1372 | `4ba2a491e66d260ba16cc4588ac5c74dd1348dfb` |
| `tab-catalog.js` | 4573 | `9bf816b2dbe59df5bfa46cb437c60f33d0ec84c9` |
| `worker.js` | 111374 | `da90788c838e2980d33dda839198b5dc00f7e068` |
