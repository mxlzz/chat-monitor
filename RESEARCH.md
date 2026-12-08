# Antecedentes y cuestiones abiertas
Preselección del diseño, no auditoría de código ni prueba realizada. Las afirmaciones de capacidades proceden de descripciones previas; confirmar existencia, revisión, licencia, mantenimiento, código y condiciones actuales antes de adoptar.

| Candidato | Utilidad potencial | Brecha / riesgo |
|---|---|---|
| [MultiChat Monitor](https://github.com/JoelMomo/chatgpt-multichat-monitor) | Monitor de pestañas y estados, referencia de interfaz | Verificar licencia MIT reportada, permisos, alcance y si tiene acceso remoto; no asumir autorización de extracción |
| [ChatGPT WebUI Bridge](https://github.com/OLmatter/chatgpt-bridge) | Referencia de puente local | Verificar funcionamiento y permiso para interacciones; no adoptar automatización no autorizada |
| [ChatCmd](https://github.com/int04/ChatCmd) | Puente y gestión de tareas descritos | Complejidad y permisos; auditar antes de ejecutar |
| [Chat Alert](https://github.com/dawidstruzik/chat-alert) | Referencia de avisos de finalización | No demuestra envío ni autorización |
| [RustDesk](https://github.com/rustdesk/rustdesk) | Acceso remoto manual a sesión normal | No ofrece dashboard estructurado ni continuación automática por sí solo |
| [Tailscale Serve](https://tailscale.com/kb/1242/tailscale-serve) | Acceso privado a servicio local HTTPS | Verificar plan, compatibilidad iOS/Windows, autenticación y límites |
| [Términos OpenAI](https://openai.com/policies/terms-of-use/) y [Centro de ayuda](https://help.openai.com/) | Fuente primaria para restricciones y mecanismos disponibles | Revisar versión, jurisdicción y permiso específico de lectura y envío automático; permiso no inferido de viabilidad técnica |
| API de conversaciones y MCP Events/Work | Alternativas examinadas en diseño | Excluidas como sustitutos de chats normales |

Preguntas: ¿hay mecanismo oficialmente permitido para leer el último mensaje, detectar fin y enviar a un chat normal existente? ¿se permite la continuación automática? ¿cómo garantizar identidad, accesibilidad remota y control? ¿qué puede resolverse con soluciones existentes, sin desarrollar? No afirmar exhaustividad ni inventar capacidades. H0.01 documenta primero fuentes oficiales y permisos; H0.02 audita repositorios a nivel de lectura sin instalar; H0.03 compara alternativas y decide.

## Resultado H0.01
Ver [matriz y fuentes oficiales](evidence/H0.01.md). No hay permiso establecido para integración completa. Candidatos adicionales parciales a contrastar: publicación deliberada de estado mínimo mediante herramienta autorizada en destino privado (no extracción de conversaciones), tareas nativas dentro de su alcance y enlaces originales manuales. No se elige stack ni se modifica el objetivo. Auditoría de candidatos pendiente.

## 2026-11-25 — seguimiento H0.01: publicación y reactivación separadas
El usuario considera favorable explorar publicación voluntaria de resúmenes por los agentes; pregunta por triggers y copy/paste. Se aprueba explorar esa hipótesis, no sustituir el objetivo completo ni activar automatizaciones.
- https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt (consulta 2026-11-25): tareas de Chat programables, recurrencia hasta una vez por hora en planes pagos elegibles, cinco tareas activas para Plus según documentación, tareas asociadas a conversaciones; permite crearlas en proyectos pero no acceden a archivos almacenados/subidos al proyecto. Comprobar en un chat de prueba designado si mantiene identidad, contexto y herramientas del chat existente; no asumir que replica un mensaje humano ni que permite disparar tras cada respuesta. No crear tareas sin autorización específica.
- https://developers.openai.com/plugins/build/mcp-events (consulta 2026-11-25): eventos externos entregados a chat suscrito, disponibles en Work y dots; no acredita trigger en chats normales. No se encontró webhook oficial de finalización de respuesta normal.
- https://help.openai.com/en/articles/20001256-plugins-in-chatgpt y https://help.openai.com/en/articles/20001547-hosting-a-plugin-with-chatgpt-sites (consulta 2026-11-25): plugins con apps alojadas en Sites disponibles según acceso a Sites y permisos; la documentación indica que pueden crearse en cualquier plan. Contrastar posibilidad de escritura de estados mínimos desde chat normal de proyecto, privacidad, confirmaciones, coste y acceso al dashboard. Diferenciar de MCP remoto personalizado cuyo soporte completo tiene otras restricciones (https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt). Alternativas: conectores existentes de Notion o Google Drive/Sheets; evaluar permisos actuales, no publicar datos reales hasta designar destino privado.
- Copy/paste: distinguir botón de dashboard que copia texto y abre URL registrada por usuario, con pegado/envío humano, de script que manipula interfaz y envía sin intervención. AutoHotkey y Power Automate Desktop como candidatos de asistencia local; factibilidad conceptual no prueba permiso ni robustez. Envío automatizado externo permanece sin autorización establecida; no probar, ni leer DOM/OCR automáticamente. Considerar envío equivocado, foco, navegación, generación pendiente, estado obsoleto, duplicados y límites. No equiparar reporte READY publicado antes de finalizar turno a confirmación de fin de transporte.
- Añadir a comparación H0.02/H0.03: publicación deliberada con alias de agente, ID de ejecución no sensible, resumen, estado, siguiente acción y fecha; enlace original registrado por usuario solo en destino privado. Botón abrir/copiar y enviar manualmente. Evaluar tareas nativas como candidato a continuidad autónoma limitada. No se selecciona stack, no se cambia alcance, no se realiza prueba real.

## Anexo Sites
[Evaluación y prueba mínima propuesta](evidence/H0.02-sites.md). Candidato preferente provisional para publicación voluntaria y dashboard privado; MCP Events no se aplica a chats normales. No adoptar arquitectura ni ejecutar pruebas sin cerrar puerta de viabilidad y aprobar alcance parcial.

## Anexo de envío local
[ChatCMD Bridge, ChatSequel, Atajos, Edge y Tailscale](evidence/H0.02-local-send.md). Separar publicación voluntaria de resúmenes y continuación. No confundir licencia de código, capacidad de extensión o gesto remoto del usuario con autorización del servicio. Comparar apertura/copia manual y acceso remoto humano; envío programático sigue sin permiso establecido.

## Brechas e inspección ChatCMD
[Anexo](evidence/H0.02-gap-analysis.md): código confirma registro de turnos nativos por captura, soporte de identidad y proyectos; alta manual por URL no confirmada. Túneles oficiales Sites documentados para Enterprise elegible, no asumir en Plus. Tailscale Serve no une automáticamente Site cloud con PC. Comparación preliminar R1–R6; no se autoriza envío automatizado.

## Cierre H0
[Revisión consolidada](evidence/H0.02.md), [comparación y decisión](evidence/H0.03.md), [autoevaluación](audits/A-H0.md). Integración completa bloqueada. Prototipo parcial Sites + plugin + apertura/copia manual recomendado, pendiente de aprobación. No se adopta extensión ni se ejecuta prueba real.

[H0.04](evidence/H0.04.md): MultiChat no tiene envío ni remoto; atención heurística lee respuestas. Consultar autorización específica.

[H0.05](evidence/H0.05.md): reportes deliberados publicados por agentes en GitHub, no extraer respuestas. 13 pruebas sintéticas pasaron; no transporte real.

Prioridad confirmada por usuario: el mecanismo de envío es condición previa. Diferir contrato de reportes y dashboard; no repetir búsquedas equivalentes ni pruebas sintéticas ajenas a esta condición. Ver PLAN y STATE.

[H0.04 — Contrato oficial](evidence/H0.04-official-send.md): ui/message formalmente admite active/new; thread entrypoint es instancia por conversación abierta manualmente. Explorar solo si se puede probar transporte por vía documentada; no asumir remoto/desatendido.

[H0.07](evidence/H0.07-mcp-events.md): MCP Events documenta suscripción y callback que activa Work; Sites aloja MCP, combinación de emisión/recepción aún no acreditada. Work a pedido observado; navegador en ejecución por evento no probado. E1 es prueba prioritaria.

[H0.08](evidence/H0.08-widget-probe.md): señal selectiva a widget por instancia, no copiar botón ni leer conversaciones. Fixture 9/9; recepción real y duración de instancia pendientes. No implica permiso para enviar.

[H0.09](evidence/H0.09-timer-probe.md): temporizador visual sin backend compartido. Ensayo local no acredita ciclo de vida del host ni envío.

[H0.10](evidence/H0.10-external-script.md): script externo y reloj de extensión; aceptación del clic y permiso no establecidos. No inferir capacidad de envío.

H0.10: reconsulta de términos y documentación el 2026-11-28; comentario comunitario favorable a clics en editor GPT no acredita autorización de autoenvío en chats normales. Ver anexo actualizado. Consulta oficial pendiente.

H0.10: usuario comunica respuesta favorable específica para extensión local de uso personal bajo límites consultados. E1 candidato MV3 de permisos temporales, prueba sintética 10/10. Falta host real, no permiso general ni extracción.

[H0.12.A](evidence/H0.12-queue-audit.md): auditoría de AI Chat Queue v0.1.0 fijada; candidato de cola local, no adopción íntegra. Confirmación de entrega lee historial; permiso real y compatibilidad de fondo pendientes. ChatCMD referencia MIT, sin captura ni control de máquina. No se ejecutaron dependencias.

[H0.12.FIXTURE](evidence/H0.12-fixture.md): modelo de entrega 13/13, registro y exclusión en memoria; navegador no validado. No instalar ni enviar hasta permiso aplicable.

H0.12: respuesta favorable comunicada por propietario para modalidad personal acotada, sin permiso general ni verificación independiente. Prueba de formulario propio 5/5 en Chromium offline; no acredita adaptador real. Preparar candidato mínimo sin dependencias externas ni historial; detener ante restricciones.

[H0.12.E2.PREP](evidence/H0.12-e2.md): candidato propio sin dependencias, mínimo y de una sola orden preencolada. Pruebas aisladas aprobadas; entrega real pendiente. No extrapolar al fondo ni adoptar stack definitivo.

[H0.12.E2b](evidence/H0.12-e2b.md): resultado positivo de entrega reportado por el propietario en Chat normal; transporte local candidato, no validación independiente ni de fondo. E3.PREP es siguiente unidad.

[H0.12.E3](evidence/H0.12-e3.md): candidato de entrega en pestaña inactiva, 22 casos aislados; sin verificación de ocultamiento real. No impedir suspensión ni ampliar permisos; prueba del propietario pendiente.

E3: resultado positivo reportado en ensayo de pestaña inactiva, evidencia favorable de viabilidad puntual. No extrapolar a suspensión prolongada, ventanas minimizadas o R4. Siguiente E4.PREP, introducción de texto autorizado sin reemplazar borradores.

Reevaluación E1/E3: mismo clic estándar sobre distintos controles. No hay evidencia de que mejoras de E3 resuelvan activación del botón de respuesta. Conservar reporte voluntario READY y transporte E4 como candidatos.

[H0.12.E4](evidence/H0.12-e4.md): candidato de escritura de texto explícitamente elegido en compositor vacío; 25 casos/grupos aislados aprobados. No valida aceptación por ChatGPT ni fondo real. Mantener E3 y probar E4 primero en pestaña visible.

E4: resultado real positivo reportado por propietario en escritura y envío. Falta ensayo combinado en pestaña inactiva, estabilidad y condiciones R4; E5.PREP es siguiente unidad. No confundir texto preencolado por usuario con autorización de ciclos autónomos.

[H0.12.E5](evidence/H0.12-e5.md): copia de E4 con diagnóstico de visibilidad al envío. 8/8 casos aislados; visibilidad simulada, ensayo real pendiente. Mantener separación entre entrega y finalización.

[F7 — Auditoría UI y marcadores](audits/A-E13-011-product-ui-marker-review.md): referencias NN/g, Linear, Carbon, Primer, WCAG y Chrome; lista comparable, divulgación progresiva, estado legible y popup compacto. No dependencia nueva; diseño conceptual, sin inspección de sesión real.

[F9 — Propuesta de recuperación e intervenciones](audits/A-E13-0121-approval-and-recovery-proposal.md): separar aviso y pérdida, autorización predelegada, payload opcional y límites de extracción. Pendiente decisión y permiso; no implementar integración real.

[Auditoría Antigravity 1.0.0](audits/A-E13-ANTIGRAVITY-100-comparison.md): modularidad y diseño aprovechables, panel lateral, backup, proyectos; regresiones de protocolo, espera, retención, exactitud y privacidad. Reutilización selectiva, no sustituir motor 0.12.x.

[F10 — Integración selectiva Antigravity](evidence/H0.12-e13-f10-antigravity-ui.md): panel lateral nativo, offscreen audio opcional y revocable contrastado en MV3 real aislado, sin acceso host. Integración compatible cerrada en 0.13.0; aceptación real pendiente.

[F12 — Relevo dentro de proyecto](evidence/H0.12-e13-f12-project-handoff.md): nuevo chat nativo conserva contexto de proyecto, no garantía de estado exacto; activeTab ligado a pestaña, agrupación local no acredita proyecto nativo, sucesión actual solo transfiere configuración. Fixture y autorización específica pendientes.

F9/F12 contraste conjunto: entrada asistida primero; posible canal privado de publicación voluntaria con lector autenticado propio, no extracción de DOM ni repositorio público. 99 aserciones de contrato puro; sin prueba host. Ver evidencias F9 y F12.

Alternativa F9 adicional: lectura informativa de STATE.json público existente, sin token ni publicaciones nuevas, permiso de red y cuota por contrastar; no inferir autorización o identidad de chat. Ver auditoría F9.

F12/F9: prototipo asistido HTML/journal aislado preparado; mantener operación manual explícita y proyección de repo separada de autorización. Ver evidencia F12.

F9/F12: modelo interoperable de saldo y sobre voluntario privado, fuentes oficiales de permisos/terms reconsultadas. Ver evidencia F12 y auditoría F9; no autorización de extracción ni creación automática establecida.

F9: nueva comprobación de términos OpenAI y permisos finos GitHub; canal privado voluntario preferido, no configurado. Bandeja local con importación explícita como siguiente unidad verificable sin nuevas credenciales. Ver auditoría F9.


## C2 — Adapter de almacenamiento aislado (2026-12-07)
Se añadió lineage-storage.cjs y test-lineage-storage.cjs a la candidata 0180; 66 aserciones ejecutadas en V8 con el contrato real de lineage leído desde HEAD. Escritura local única de prefs/proyectos/lineage/journal antes de sesión; cortes antes/después de escritura local, escritura de sesión y limpieza; relectura, reparación explícitamente verificada, conflicto de alias/documento y ausencia de autoridad. Conserva ajustes y registros ajenos; no concede permiso de envío ni modifica almacenamiento real. El adapter exige serialización externa, proyección de proyecto calculada por el worker y confirmaciones ya comprobadas. Alcance: relevo conservando alias e inherencia, no runtime ni otros flujos (renombrar, eliminar, restaurar backup, cambios de borrador, presupuesto independiente); no se afirma que C2 esté cerrado. Próximo: integrar en worker y contrastar todos los flujos existentes y MV3, incluir prueba en CI. No publicar candidata parcial.


## C2 — Integración runtime del journal de relevo (2026-12-07)
Se reutilizó el adapter de almacenamiento en lineage-storage.js (wrapper CJS mantiene tests), conectando replaceProjectChat a commit local-first de prefs/proyecto/intent y finalización de vínculo session. Conserva las dos variantes previas de alias, herencia y cálculo de receipt del worker; no cambia permisos ni despacho. Al cortar tras persistencia local, el journal sobrevive al reinicio, el sucesor figura desconectado y la reconexión explícita finaliza sin enviar; registro explícito también admite nuevo documento verificado. Se bloquea otra sustitución mientras exista el único journal, no envíos de chats ajenos; renombre, retiro o importación que podrían invalidar el journal se difieren hasta resolución. La recuperación no otorga lease. Fixture core real con APIs sintéticas: 320 aserciones; adapter previo 66 aserciones; sintaxis positiva. CI actual preparada, aún no contrastada; no prueba MV3 real. Alcance parcial: lineId estable persistido, revisión de borradores, backup de identidad, saldo independiente y prueba específica de nuevo documento pendiente. No publicar 0.18.0 parcial.


## C2 — Identidad lógica persistente y respaldo compatible (2026-12-07)
CI 47895905494 del commit 14ea720: 23/23 jobs, 320 core +66 storage +23 lineage +108 consolidación +14 audio +35 history +97 popup +272 native confirmados en log. C2 integra contrato local CMLineage en runtime: conserva lineId bajo registro, cambio de alias, retiro y re-registro, relevo con cualquiera de los alias, importación/exportación opcional compatible con respaldo v1. Identidad y journal se guardan con prefs/proyecto en una sola escritura; no se transfiere autoridad de envío. La inscripción de chat histórico sigue permitida y no retrocede la línea. Si origen histórico o sucesor con cadena propia, no fusionar/relevar implícitamente; requiere revisión de identidad. Legacy con enlace ambiguo conserva singleton marcado review, no inventa parentesco; conflictos de backup se informan sin sobrescribir. Historial visible por línea, borradores y presupuesto independiente todavía pendientes. 322 aserciones core y 13 registry, 23 contrato y 66 almacenamiento positivas en V8; CI nueva pendiente, no validación host/MV3. No publicar parcial.


## C2 — Historial de línea y revisión de borradores (2026-12-07)
CI 47896642944 commit bea69b5: 23/23 jobs success. Se conectó operationalNews con el registro de identidad: novedades individuales incluyen predecesores, general agrupa por lineId (sin alterar IDs de informes/acuse), actividad filtra investigación y marca chat histórico; no cambia retención ni extrae contenido. En panel y popup los borradores conservan revisión de base basada en identidad y ajustes exactos; se preservan borradores al quitar registro y relevar, se solicita confirmación solo si revisión difiere o es legacy sin base y se compara revisión esperada bajo indexTxn antes de guardar. Cancelación conserva borrador y no despacha; guardar con éxito actualiza base. Tokens locales no son credenciales ni autoridad. 325 core y 97 popup positivas en V8; sintaxis positiva. Falta CI nueva y navegador, elección explícita de nuevo presupuesto, protección receipt/seed, prueba MV3 y opción de recuperar ajustes guardados sin editar manualmente. No publicar parcial.


## C2 — Presupuesto independiente y conservación de reserva (2026-12-07)
CI 47898286189 commit c166ef5: 23/23 jobs success. Panel y popup permiten seleccionar explícitamente nuevo presupuesto o usar saldo disponible (por defecto se conserva comportamiento anterior); respuesta+reanudar usa misma selección, botón saldo sigue explícito. Nuevo piloto no sobrescribe journal si hay orden activa/incierta; comprobación serializada previa y validación de receipt. Si reserva previa recuperable por NOT_SENT y seed exacto, guarda prueba mínima del seed junto con journal nuevo, sin modificar saldo ni conceder nueva autoridad. Recuperación explícita sigue requiriendo informe NOT_SENT no ambiguo y monto exacto. Pruebas core 327 y popup 99 positivas en V8; sintaxis positiva. Primeras ejecuciones detectaron contador histórico del fixture que no contemplaba envío sintético adicional y refresh popup que no recargaba datos de destino; corregidos y repetidos. Falta CI nueva, prueba de UI conflictos de borrador, reconexión documento cambiado/MV3, y definición de relevo cuando coexisten saldo anterior y sesión independiente posterior (no se suman automáticamente); no afirmar C2 cerrado. No publicar parcial.


## C2 — Recuperación tras cambio de documento y borrador (2026-12-07)
CI 47899463713 commit 2212fdd: 22/23 jobs; candidata falla en native prebusy, después de 327 core +99 popup positivas. El nuevo startPilot lee db.get(null), pero el fixture native solo implementaba claves escalares/arrays: devolvía objeto sin prefs. Se corrige mock para lectura completa y se añade aserción de contrato, sin relajar prueba de arranque ocupado ni modificar worker. Nuevo core contrasta interrupción de relevo tras escritura local, pérdida de bindings, documento sucesor cambiado, reconexión antigua rechazada y registro explícito con documento nuevo que conserva lineId sin envío. UI añade recuperación de ajustes guardados con copia local del borrador previo, sin guardar ni enviar al recuperar; popup prueba cancelación de conflicto y recuperación. 332 core y 101 popup positivas V8. CI native/monitor nueva pendiente, no prueba MV3 real. La copia anterior local es única por chat, no historial ilimitado ni interfaz de restauración de versiones. Queda resolver convivencia de presupuestos al relevar, prueba MV3 y cierre C2; no publicar parcial.


## C2 — Reintento de recuperación interrumpido y fixture MV3 (2026-12-07)
CI 47900222285, a60fe03: startup_failure, 0 jobs. No evidencia de fallo de producto ni de éxito; causa de arranque no determinada. Se detectó un corte adicional: reparar con documento nuevo, escribir session y caer antes de limpiar journal dejaba el vínculo fuera de la intención durable. Se registra el documento verificado y los vínculos exactos inmediatamente anteriores antes de mutar session; revalidación incluso al limpiar journal; no se añade autoridad. Adapter prueba ambos alias, segundo corte, tercer documento verificado, identidad y no envío: 80 assertions; core 332 positivas V8. Se reutiliza runner MV3 histórico (nuevo test storage-only con APIs reales y reinicio completo de navegador), sin acceso host, sin permisos adicionales del producto. La ejecución MV3 y CI aún no verificadas; no se afirma cierre C2. Política de saldos múltiples pendiente; no publicar parcial.


## C3 — Bandeja local voluntaria, primera unidad (2026-12-07)
CI 47903681734 commit 3c18b27: 22/23 jobs; candidata confirma 108 consolidación, 23 contrato, 13 registry, 80 storage, 332 core, 14 audio, 35 history, 101 popup, 273 native y 88 layout. MV3 falla antes de ejecutar aserciones: Chrome bloquea navegación a extensión de fixture ERR_BLOCKED_BY_CLIENT; no asumir causa definitiva ni producto defectuoso. C3 reutiliza alertList y actividad, añade job correlacionado y registro local de solicitudes introducidas voluntariamente (summary, reply, gravedad declarada), ligado a chat, lineId, job y firma vigente. Candidatos exigen último job guardado terminado y alerta de atención; lectura de aviso no resuelve solicitud. Duplicado exacto no crea registro, turno distinto vuelve histórica la solicitud sin borrarla. No transporte, extracción, aprobación ni despacho automático; UI permite abrir chat y consultar texto local. 340 core positivas V8; sintaxis positiva. Falta validación browser UI, respuesta explícita enlazada a solicitud vigente con reserva/conciliación, política de notificación/gravedad, saldos múltiples y MV3. No publicar parcial.


## C3 — Respuesta única vinculada a solicitud local (2026-12-07)
CI 47906152586 commit 9fbd7e6: 22/23 jobs; confirma 340 core, 273 native, 88 layout y demás suites; MV3 vuelve a fallar al abrir fixture ERR_BLOCKED_BY_CLIENT, antes de aserciones. C3 permite previsualizar y confirmar respuesta exacta de una solicitud local vigente; revalida chat, job/firma, texto y ausencia de respuesta previa dentro de la misma transacción de reserva que el job de envío. Estado proyectado desde informe: pendiente, en curso, correlacionado, no enviado, conciliado o incierto; no reintento automático ni afirmar aprobación ejecutada. No modifica mensaje habitual. Pruebas core 350 positivas en V8; fixture UI añade vista, cancelación y solicitud exacta, CI pendiente. Limitación: no enlaza aún respuesta+reanudar; recuperación de NOT_SENT y retención de evidencia de respuesta requieren diseño; no se valida turno nativo fuera del registro del monitor, se exige revisión humana. Saldos múltiples y MV3 siguen pendientes. No publicar parcial.


## C3 — Respuesta y reanudación correlacionadas (2026-12-07)
CI 47906911306 a808009: 22/23 jobs; 350 core, 273 native y 100 layout (15/28/28/29) positivas; MV3 sigue ERR_BLOCKED_BY_CLIENT antes de aserciones. C3 reutiliza planSession desde bandeja con ajustes guardados y saldo transferido por defecto, confirmación previa del presupuesto y texto; no altera borradores ni ajustes. El nuevo piloto conserva prueba local de la solicitud previa mientras no existe seed, revalida último job, informe exacto y lineId; la reserva del seed y respuesta comparten escritura durable, se elimina prueba transitoria del piloto al reservar. Se protege job origen y respuesta del borrado de historial mientras exista solicitud local; falta gestión explícita de archivo/borrado de solicitudes para evitar acumulación. 358 core positivas V8 con TextEncoder sintético solo para el cálculo de bytes (primera ejecución sin esa API no completó); UI cancelación y reanudación añadidas al fixture, pendiente CI. Limitaciones: sin autoaprobación, sin transporte, no comprobación de turno host fuera del monitor; filtro gravedad y elección explícita de presupuesto nuevo desde bandeja aún pendientes; pruebas de corte antes de seed y saldo coexistente/MV3 pendientes. No publicar parcial.


## C3 — Prioridad de notificaciones (2026-12-07)
CI 47908138878 12df9ac: 22/23 jobs; 358 core, 273 native y 106 layout (15/30/30/31) positivas; MV3 sigue ERR_BLOCKED_BY_CLIENT antes de aserciones. Se añade preferencia global explícita y durable all/critical (default all). Filtra avisos nativos y audio solo para intervención normal declarada localmente con chat, job y firma exactos; clasificación desconocida/mixta, escalada WAITING y todos los estados operativos siguen notificando. Badge y bandeja conservan todo. No confundir filtro con autorización: no modifica permisos, no autoaprueba, no cambia envío. 381 core positivas V8 con TextEncoder sintético para bytes; UI fixture ampliado, CI pendiente. Limitación: gravedad manual no recupera automáticamente el texto del chat, aviso inicial puede preceder clasificación; no se revocan avisos ya emitidos. Próximo: gestión de solicitudes, reanudación presupuesto explícito, recuperación NOT_SENT/antes del seed y C2 saldos múltiples; C4 runner MV3 y CI. No publicar parcial.


## C2 — Nombres de sucesores legibles (2026-12-07)
Pedido explícito del titular: reemplazar alias provisional basado en identificador interno por nombre anterior más número. CI 47910135897 59f935a: 22/23 jobs; 381 core, 273 native, 112 layout (15/32/32/33) positivas; MV3 sigue ERR_BLOCKED_BY_CLIENT. El relevo rápido propone nombre anterior (2), luego (3), salta colisiones y conserva números naturales del nombre; la vista previa informa el alias. Si es el sucesor nuevo numerado, queda como alias final sin cambiar lineId ni el contrato de journal, proyecto y saldo. Reutilización de sucesor con alias personalizado conserva comportamiento anterior; no se renombra automáticamente un chat nativo de ChatGPT ni se migran alias existentes. Pruebas de dos relevos y lineId estable sin envíos; 392 core positivas V8 con TextEncoder sintético para bytes; fixture UI actualizado, pendiente CI. C3 gestión de solicitudes, selección de presupuesto y recuperación; C2 coexistencia saldos; C4 runner y CI pendientes. No publicar parcial. Sin datos privados.


## C3 — Gestión local y elección de presupuesto (2026-12-07)
CI 47913775783 cf80f81: 22/23 jobs; 392 core, 273 native, 112 layout positivas incluyendo nombre numerado; MV3 ERR_BLOCKED_BY_CLIENT antes de aserciones. Bandeja añade archivo/restauración explícitos, vistas no archivadas/archivadas/todas; sin eliminar registros ni resolver alertas; archivo no autoriza envío, no oculta alerta viva por clasificación archivada y se impide durante entrega activa/incierta. Reanudar ofrece saldo transferido disponible (por defecto) o nueva sesión independiente, con previsualización existente; expectedRemaining se verifica en arranque/reserva para no aumentar presupuesto tras confirmación. 399 core positivas V8 con TextEncoder sintético para bytes; UI fixture ampliado, pendiente CI; falta prueba directa UI con saldo y carrera de saldo, recuperación NOT_SENT y corte antes de seed, coexistencia de saldos en relevo, C4 runner/CI. Archivo no libera almacenamiento, no hay eliminación automática de solicitudes. No publicar parcial.


## C2 — Actualizar destino de la misma investigación (2026-12-08)
Decisión solicitada por el titular: flujo cotidiano único, desde el chat sucesor ya abierto y con «Continuá» enviado manualmente, abrir extensión, elegir investigación anterior y pulsar Actualizar chat; poder editar nombre sin perder seguimiento. El nombre permanece por defecto (numeración opcional), no hay segunda fila activa ni registro manual separado; el chat anterior sale de seguimiento activo y conserva evidencia histórica local, no se borra ni se modifica el chat nativo. La dirección/identidad de conversación es propiedad mutable de una investigación de lineId estable. Reutilizar el relevo asistido y su journal en lugar de otro subsistema; evitar alias provisional persistente si es viable y conservar recuperación tras corte. Mantener exactamente mensaje, demora, regla periódica, estado opt-in y saldo no duplicado, sin reiniciar presupuesto implícitamente. Un clic explícito identifica y autoriza el nuevo destino y continuidad de la sesión previamente autorizada dentro de su alcance; verificar documento, identidad, proyecto, orden anterior y vigencia, sin diálogos redundantes cuando estos hechos sean comprobables. La reanudación no debe reenviar el «Continuá» ya enviado por el usuario: distinguir respuesta manual en generación, terminada y desconocida; evaluar primero si observación/adopción de turno manual puede producir evidencia suficiente (el engine actual requiere clickReturned y marcador correlacionado para MARKER_RECEIVED; observeTarget no habilita continuación), no fabricar recibo ni READY. Si falta evidencia suficiente, actualizar destino y mostrar estado real, sin enviar automáticamente por mera inactividad; identificar la intervención mínima necesaria. No prometer recuperación automática hasta validar fixture y permiso aplicable. Criterios: una fila/lineId, alias editable, nuevo destino exacto, ajustes intactos, origen histórico, sin envío duplicado, pausa conservada si estaba pausado, reanudar si la evidencia lo permite, fallo/reintento recuperables, sin nuevo permiso ni coste. Esta activación cambia prioridad de diseño y verifica CI previa, no modifica código ni publica versión.
CI 47917711665 b957f83: 22/23 jobs; 399 core, 273 native, 121 layout (15/35/35/36), demás suites positivas; MV3 bloqueado antes de aserciones ERR_BLOCKED_BY_CLIENT. Próximo: prototipo directo de actualización y adopción de turno manual en fixture, contrastar límites y reutilización, antes de más opciones de bandeja. C3 recuperación y C4 quedan pendientes, no cancelados.
