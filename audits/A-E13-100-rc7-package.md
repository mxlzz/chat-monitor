# RC7 — candidata de estabilización y cierre sintético (2026-12-13)
Titular solicita cerrar candidata sin ampliar funciones. Código validado 065524ed6c829a5169dd96075c56fd98fae8dca0, CI 49128879164 success, job 151127011684; 782 core, 499 integración, 407 UI. Revisión exacta de distribución 3dbe91fc855415e3235e981c5ba4ff96d234592f, CI 49128970064 / job 151127300576 completed/success, logs inspeccionados. 782 core, 700 política, 407 UI (59/119/119/101/9), 499 integración sintética, 113 consolidación, 11 diferenciales; restantes suites positivas. No contar popup histórico como candidata. Sólo manifest version/version_name y LEEME modificados desde revisión funcional. Permisos intactos. Autoauditoría: cobertura de 48 continuaciones incluyendo nueve WAITING, pérdidas de solicitud y ACK, controles transitorios y reinicio de worker, contador persistente y finalización; intervención contextual, reconexión exacta, relevos directos/registrados y presupuestos independientes. Última unidad recuperable sólo si NOT_SENT inequívoco; no replay. Caso excepcional de dos saldos legacy distintos sin semántica compatible: no reemplazar ni perder los dos registros. No regresión observada en suites ejecutadas, no equivalencia a prueba real.
ZIP STORE `candidates/Chat-Monitor-1.0.0-rc7.zip`, blob d1f4cd32bd6f39ec950a448edeac0922ec7988ba, 442295 bytes, CRC32 83e2017b, 21 entradas. Se verificó blob RC6 ad119e61cb437688dc5486688d82b1e58ee7b0f7, se reutilizaron 14 archivos con hash idéntico y se obtuvieron siete de la revisión exacta. Cada hash Git y longitud coincide con árbol fuente; CRC local/central, offsets y EOCD comprobados al releer ZIP; hash Git calculado coincide con blob creado. No datos reales, fixtures ni historial. Se preservan versiones previas. Sin instalación ni uso de chats reales. Causa física original no acreditada, corrección de debilidades reproducidas sintéticamente, no garantía universal ante suspensión del navegador. Aceptación aislada Windows/Edge pendiente; pausar sesiones y preservar carpeta/ajustes antes de recargar, no desinstalar. Respaldo de ajustes no equivale a respaldo completo del historial, sesiones, créditos, borradores ni plantilla. R5 diferido; monitoreo pasivo y lectura remota bloqueados.

| Archivo | Bytes | SHA-1 Git |
|---|---:|---|
| `alert-audio.js` | 3257 | `d9f4b7c9ff2a0369f5626fa6cc101af11d1e0604` |
| `alert-tone.html` | 140 | `e082b531d175830a82dda10c99e9f0e6b64b3bb7` |
| `alert-tone.js` | 1649 | `c8dec0afbdf155939b1faab9ea0a45d237ee8b4d` |
| `engine.js` | 37085 | `f627c5c93eb3bc1d8c0557089878b148ad955254` |
| `icons/icon128.png` | 49348 | `971138933aff261f34e270d8e4e4a3cad93f35ef` |
| `icons/icon16.png` | 852 | `b9284e2717d09ef379678e3bd3b7581663159ee5` |
| `icons/icon32.png` | 3172 | `1869b097c540a760379fc8cdc16bbb04bf1bbcc0` |
| `icons/icon48.png` | 7028 | `ee88f80ee2e707dbea89db1e6823562f422f232a` |
| `LEEME.txt` | 10901 | `48f3e430e4264eced61d28c99cb2c7378e97e9eb` |
| `lineage-contract.js` | 9663 | `3e255539b7f21ba9eb508d8dae3c077853bcb7a8` |
| `lineage-storage.js` | 8448 | `09714b099ff9d4ecf0f88f1f180582bc5f32b930` |
| `manifest.json` | 1340 | `17eb826a5a2ccdea8b693f1165ef406a313f8104` |
| `monitor.css` | 16985 | `3168fab3c81d5077e3d53bcbcf2857599c5eca73` |
| `monitor.html` | 20164 | `da70d57f3a840749f1e6ba19a8718c4b57e64bcc` |
| `monitor.js` | 96119 | `05aa17f9a433b711e2406a85118e273d68a8ebf1` |
| `popup.html` | 481 | `661386bccda2d034122e585c67708d556eceae1f` |
| `popup.js` | 315 | `86a558bec7e4ff0ce23c42b90c1af421cbb4fe42` |
| `profiles.js` | 45602 | `871c5ec679b53ca644c89e1657dca3dbf069bd43` |
| `session-authority.js` | 1372 | `4ba2a491e66d260ba16cc4588ac5c74dd1348dfb` |
| `tab-catalog.js` | 4573 | `9bf816b2dbe59df5bfa46cb437c60f33d0ec84c9` |
| `worker.js` | 121623 | `42cbdb4e9a3eb0bf5bb47752fa8e7693d3c278c9` |
