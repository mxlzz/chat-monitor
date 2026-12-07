# Bitácora
## 2026-11-25 — inicialización
Diseño aprobado por el usuario: chats normales de ChatGPT y de proyectos, dashboard web desde iPhone y otros dispositivos, botón manual, respuestas personalizadas y continuación automática por demora configurable. PC encendida aceptable. Work/Codex/API como sustitutos excluidos.
Decisiones de diseño del agente: PWA/local como hipótesis, red privada, estados explícitos, opt-in y parada segura, límite finito, evidencia sintética. Se conservó .gitignore de Node y el commit inicial ba4e45c3a6aa55c8d2934f38bb662dda58bdb14d; README original actualizado. Repositorio público sin cambio de visibilidad. No se ha seleccionado stack ni licencia.
Antecedentes preliminares en RESEARCH.md; no auditados ni ejecutados. H0.01 pendiente. No hay integración o automatización activa. El diseño incluye una puerta de autorización previa a pruebas reales; si no existe vía permitida, reportar bloqueo.

## 2026-11-25 — H0.01
HEAD inicial verificado, documentos consistentes. Revisión oficial completada: extracción programática externa no autorizada prohibida expresamente; envío automático externo no establecido; uso humano normal permitido bajo términos. Exportación, enlaces, OAuth y tareas nativas no acreditan integración completa. Evidencia: [H0.01](evidence/H0.01.md). Decisión: no probar integración real; mantener objetivo, evaluar candidatos y vías parciales en H0.02/H0.03. Hipótesis nueva (no decisión de arquitectura): publicación deliberada de estados mínimos a destino privado autorizado por agentes, complementada con apertura manual del chat. Sin cambios de permisos, gastos o instalación. Criterio H0.01 cumplido; A-H0 pendiente hasta H0.03.

## 2026-11-25 — publicación y reactivación
Usuario favorable a explorar publicación voluntaria de resúmenes. Consulta por triggers y copy/paste; revisión oficial adicional registrada en RESEARCH.md. Se incorporan Sites/plugins, conectores existentes y tareas nativas en proyectos como candidatos, y apertura/copia con envío humano. No se autoriza integración automática externa, no se instala ni se crea tarea, no se sustituye objetivo. H0.02 sigue pendiente.

## 2026-11-25 — H0.02 anexo Sites
A petición del usuario, revisión oficial de Sites y MCP alojado. Viabilidad documental de dashboard privado y publicación voluntaria de estados desde chats; soporte concreto, permisos y dispositivos no probados. Continuación automática desde Site no establecida; tareas nativas candidatas limitadas. Evidencia [H0.02-sites](evidence/H0.02-sites.md). No se creó Site ni se cambió objetivo; H0.02 sigue pendiente.

## 2026-11-25 — intento de prueba nativa
A petición del usuario se intentó programar una prueba sintética única de recuperación de contexto. Rechazada por límite de tareas activas; sin tarea creada ni ejecución. Ver anexo Sites. No se modificaron tareas existentes. H0.02 documental puede continuar.

## 2026-11-25 — envío directo desde Sites
El usuario descarta prueba con automatizaciones: requiere envío directo a chats monitoreados. Se revisaron contratos oficiales de Sites, MCP Events y MCP UI; seguimiento embebido en conversación anfitriona es candidato parcial, no se documenta envío a otro chat normal arbitrario. Sin prueba real ni modificación de tareas. Ver anexo Sites.

## 2026-11-25 — contraste de investigación desde Sites
Usuario aportó revisión documental externa a esta conversación: no hay mecanismo oficial identificado de envío directo a chat normal por URL/ID; no hubo prototipo ni envío. Contraste con documentación primaria en anexo Sites. Se mantiene bloqueo de envío y se preserva Sites como candidato parcial. H0.02 pendiente.

## 2026-11-25 — alternativas de envío local
Se contrastó propuesta aportada por usuario de panel privado + extensión Edge. Verificados README, MIT y manifest de ChatCMD a revisión fijada; incluye extracción de contenido, no adoptar íntegramente. Ficha de ChatSequel, capacidades de Atajos y Tailscale verificadas documentalmente. [Evidencia](evidence/H0.02-local-send.md). No se ha establecido permiso de envío externo ni comprobado funcionamiento; no se instaló nada ni cambió objetivo. H0.02 global pendiente.

## 2026-11-25 — inspección y brechas de alternativas
Inspección estática fijada de ChatCMD confirma registro por captura nativa y pruebas declaradas en código; no se ejecutaron. Comparación focalizada de ChatCMD, ChatSequel, Atajos, Sites y escritorio remoto. Documentación de túneles Sites limita disponibilidad a Enterprise elegible. [Evidencia](evidence/H0.02-gap-analysis.md). Mantener bloqueo de envío externo, no adoptar stack ni instalar. H0.02 global pendiente.

## 2026-11-25 — cierre H0
Aprobada la continuación del análisis, se completó revisión documental de candidatos restantes y evaluación H0.03. Autoevaluación A-H0 acepta cierre de investigación con resultado negativo para integración completa; no acredita permiso ni ensayo funcional. Recomendación parcial Sites + publicación voluntaria + apertura/copia manual; R3 directo y R4 sin resolver. No cambiar objetivo ni iniciar H1 sin aprobación de rama parcial. Estado WAITING, H0.DECISION. No se instalaron herramientas, activaron automatizaciones ni enviaron mensajes.

## 2026-11-25 — rechazo de prototipo parcial
Usuario prioriza envío directo y automático. H0.04 inspección focalizada, sin pruebas reales. Siguiente: aclaración oficial de permisos; no se contactó soporte. H1 bloqueado. Objetivo intacto.

## 2026-11-25 — alcance de envío y ensayo
Usuario reafirma no extracción, avances vía GitHub y objetivo de reducir fricción de tres chats sin incremento previsto de mensajes. Autoriza proceder; autorización del servicio no establecida. Se recupera commit H0.04 como ancestro, se añade H0.05 (13/13 pruebas sintéticas). No se contactó ni automatizó ChatGPT. Próxima H0.06; H1 real bloqueado.

## 2026-11-25 — envío como condición previa
Usuario considera indispensable resolver mecanismo de envío antes de cualquier otro desarrollo. Se suspende H0.06 (no iniciada) y se retorna a H0.04.PERMISSION; se conserva H0.05 como ensayo sintético. Orden de pruebas condicionado a permiso del servicio: envío local a pedido, envío remoto, continuación automática. No se hicieron pruebas reales ni instalaciones. Objetivo original intacto. Estado BLOCKED por permiso de envío no establecido; no avanzar en tareas secundarias.

## 2026-11-25 — exploración focalizada de envío
Usuario autoriza exploración y observa ausencia de prohibición explícita de envío. Reconsulta de términos y especificación oficial MCP confirma destino active/new, instancias de plugin por conversación y límites de plataforma; sin selector arbitrario ni autorización de envío externo/desatendido establecida. Ver anexo oficial. No prueba real, instalación ni contacto a soporte. Se conserva bloqueo y prioridad exclusiva de envío.

## 2026-11-25 — entorno de pruebas GitHub
Se verifica disponibilidad y límites de GitHub Actions para pruebas aisladas. Runner alojado no tiene sesión del usuario; runner propio en repositorio público desaconsejado por GitHub. No se crea workflow ni se ejecuta otro simulador; próxima evidencia útil exige host ChatGPT de prueba. Ver anexo oficial. H1 continúa bloqueado; objetivo intacto.

## 2026-11-25 — widget privado de envío
Se implementó la invocación oficial desde un botón de un solo uso en un recurso MCP y se publicó su servidor en Sites, con acceso exclusivo del propietario. Pasaron comprobaciones locales de recurso y sintaxis. La conexión no entregó identificador de plugin para instalar desde este entorno y la vista de Plugins del navegador no tenía sesión. El envío real queda pendiente de la conexión y pulsación en un chat normal de prueba existente. [Evidencia](evidence/H0.04-private-widget.md).

## 2026-11-26 — Continúa no aparece en la cuenta
El usuario reportó ausencia en Creados por vos. Republicación privada exitosa y MCP habilitado. La conexión del Site sigue sin identificador de plugin y el listado personal disponible está vacío. Queda por comprobar el flujo de instalación desde Desktop. [Evidencia](evidence/H0.04-private-widget.md#2026-11-26--instalación-del-plugin).

## 2026-11-26 — ZIP para instalación manual
Entregado complemento local. Verificado el archivo y su servidor MCP en ejecución fuera de ChatGPT. Queda pendiente instalarlo y medir el envío real. [Evidencia](evidence/H0.04-private-widget.md).

## 2026-11-26 — Work/Codex como origen
Revisión de envío a otro chat normal y restricciones reportadas de Browser Use. [Evidencia](evidence/H0.04-work-browser.md). Sin envío real.

## 2026-11-26 — entrega manual verificada desde Work

Una única acción de envío en el navegador de Work produjo el mensaje esperado en el chat existente designado. La autorización puntual quedó utilizada. El ensayo del complemento sigue pendiente. [Evidencia](evidence/H0.04-work-browser.md#ensayo-de-envío-a-pedido-desde-work).

## 2026-11-26 — confirmación y reducción de fricción
Usuario confirma envío desde Work. Propuesta de controlador dedicado por alias, sesión persistente documentada, prueba agrupada pendiente de autorización. Sin nuevo envío, sin automatización ni cambio de objetivo. Ver evidencia de Work. Priorizar transporte ya observado antes de retomar complemento.

## 2026-11-26 — investigación de activación de Work por eventos
Verificado contrato oficial MCP Events, requisitos de callback y ciclo de suscripción. No se halló garantía específica de emisión desde Sites ni de uso de Cloud Browser en ejecución por evento. Consulta de fuentes de eventos en este entorno devolvió 404 antes de invocar acción. Definidas pruebas E1–E3 con aceptación separada; no Site creado, no suscripción, tarea ni mensaje. E1 requiere entorno de autoría de Sites/Work. Objetivo intacto. Estado WAITING.

## 2026-11-26 — E1 publicado en privado

Se verificaron publicación, habilitación MCP y tabla de suscripciones del Site. El directorio personal web no mostró el plugin del experimento y Sites no entregó su identificador. Sin suscripción, callback ni respuesta de Work verificados. [Evidencia](evidence/H0.07-mcp-events.md#e1--site-publicado-y-suscripción-pendiente).

## 2026-11-28 — Pulsación de E1 sin destino

El botón respondió que no había suscripción. Se comprobó que la tabla seguía vacía y que Sites aún no devolvía identificador del plugin. [Evidencia](evidence/H0.07-mcp-events.md#2026-11-28--pulsación-real-sin-suscripción).

## 2026-11-28 — Confirmación del botón de Continúa

El usuario confirmó el envío en el chat anfitrión. Se contrastó el límite de destino de ui/message. [Evidencia](evidence/H0.04-official-send.md#2026-11-28--confirmación-del-botón-en-su-conversación).

## Ensayo de envío a dos chats

La política de navegación del navegador conectado rechazó el acceso a ambos destinos antes de cualquier envío. [Evidencia](evidence/H0.04-work-browser.md#ensayo-de-dos-destinos-existentes).

## 2026-11-28 — Revisión de continuidad
Inventario personal privado vacío y directorio sin coincidencia para Chat Monitor Test; alcance limitado. E1 pendiente de configuración del Site existente en Desktop, sin nuevas publicaciones ni envíos. Mantener bloqueo de navegación y suspender desarrollo secundario.

## 2026-11-28 — señal selectiva a widgets
Usuario propone capturar botones y autoriza prueba. Especificaciones fijadas confirman aislamiento, instancia por hilo y ciclo de vida no garantizado. Fixture 9/9 en JS, sin host real. Inventario y búsqueda sin plugin editable; no se modificó la instalación. P1 real requiere entorno autor. [Evidencia](evidence/H0.08-widget-probe.md).

## 2026-11-28 — temporizador de diagnóstico
Usuario aprueba temporizador propio antes de script externo. HTML separado listo; Node PASS con DOM sintético y temporizadores reales. Chromium denegó archivo; no se eludió. HEAD cambió durante trabajo y se preservaron hallazgos de plugin stdio localizado. Este inventario editable vacío; sin edición del plugin ni mensajes. T1 pendiente en entorno autor; H0.08 diferida. Ver evidencia H0.09.

## 2026-11-28 — Retorno a script externo
Usuario decide retomar scripts tras limitación del temporizador en respuesta. Contraste Chrome alarms y MDN: reloj independiente no garantiza activación humana; clic sintético distinguible. Preferencia provisional extensión Edge; no autorización de servicio acreditada ni ensayo real. H0.09 diferida. Ver evidencia H0.10.

## 2026-11-28 — H0.09 reactivada y actualización publicada

El usuario solicitó retomar T1. Continúa 0.1.1 publicada en el plugin privado existente, verificada por lectura de los seis archivos y en la ficha de ChatGPT. El ensayo stdio confirmó las dos herramientas y la equivalencia del botón original. Chat web no ofreció Continúa en el selector probado y venció la solicitud de acceso a Desktop. T1 espera acceso al host para medir los casos del protocolo. Sin envío. Se conserva H0.10.PERMISSION como línea paralela bloqueada. [Evidencia](evidence/H0.09-timer-probe.md).

## 2026-11-28 — Intento T1 en ChatGPT Desktop

Desktop mostró Continúa 0.1.1 y el servidor `continua` en el gestor MCP. En un chat nuevo en modo Chat, la invocación explícita con mención del plugin no abrió el diagnóstico. Bloqueo previo al montaje, sin mediciones, sin activación del botón original. Se descarta la falta de acceso a Desktop como causa del bloqueo actual. [Evidencia](evidence/H0.09-timer-probe.md).

## 2026-11-28 — H0.10 retomada tras T1 bloqueado
Usuario autoriza retomar script externo. Se preserva H0.09.PUBLISH y el resultado negativo previo al montaje en modo Chat; H0.09 suspendida. Candidato ahora botón nativo de respuesta sin MCP. Reconsulta términos vigentes, documentación y discusión comunitaria no acredita permiso específico de autoenvío; se requiere aclaración oficial. Sin nuevos ensayos, instalaciones, mensajes ni permisos. [Evidencia](evidence/H0.10-external-script.md).

## 2026-11-28 — Respuesta de permiso reportada
Propietario informa respuesta favorable condicionada a uso personal. Registrar como testimonio, no verificación directa. Se acota E1 a control nativo registrado, prueba única, permiso mínimo y detención ante rechazo. Pendiente confirmar alcance de contestación original; sin instalación, lectura de conversaciones ni envío. [Evidencia](evidence/H0.10-external-script.md).

## 2026-11-28 — H0.10 E1 preparado
El propietario aporta respuesta favorable específica para uso personal y control local. Se registra alcance limitado, sin certificación independiente de fuente. Se crea extensión experimental MV3 activeTab/scripting, prueba única de botón nativo y 30 s visibles. 10/10 pruebas de DOM sintético; empaquetado local. No instalado ni envío real. E1 espera intervención del propietario. Ver evidencia H0.10.

## 2026-11-30 — E1 Chrome sin entrega
El propietario informa aviso de clic intentado al vencimiento sin mensaje nuevo. Aviso previo a la llamada DOM, no acredita envío. E1 no supera aceptación; control manual pendiente, sin reintentar automatización ni eludir restricciones. Ver evidencia H0.10.

## 2026-11-30 — Control manual positivo
El propietario confirma entrega manual del botón, no por extensión. Se diferencia activación sin identificar causa interna. Script DOM básico no cambia mecanismo; no simular gestos exigidos. H0.10.DIAGNOSIS bloqueada hasta evidencia adicional. Ver evidencia H0.10.

## 2026-11-30 — Continúa remoto por MCP Apps

Publicación privada verificada. Sites devolvió el plugin remoto y se comprobó su instalación. Entrega manual en chat normal y permiso del anfitrión para temporizador siguen pendientes. [Evidencia](evidence/H0.11-hosted-mcp-app.md).

## 2026-11-30 — Corrección de carga del widget remoto

La herramienta respondía y el chat mostraba un error al abrir el widget. Se publicó una corrección privada de protocolo y del recurso del widget. Se verificó la respuesta remota actualizada y queda pendiente comprobar la apertura real. [Evidencia](evidence/H0.11-hosted-mcp-app.md).

## 2026-11-30 — Control visual de carga del componente

El error persistió con la versión 3. Se publicó un control HTML estático y se habilitó registro mínimo de llamadas y lecturas. Falta observar el control en ChatGPT normal. [Evidencia](evidence/H0.11-hosted-mcp-app.md).

## 2026-11-30 — Control ausente del catálogo de ChatGPT

El artefacto de la versión 4 incluye el control, pero ChatGPT sigue exponiendo dos herramientas. La prueba visual se detuvo antes de invocar el control. [Evidencia](evidence/H0.11-hosted-mcp-app.md).

## 2026-11-30 — Control visual a través de la herramienta existente

Se publicó en privado la versión 5 en el mismo plugin. El control estático se sirve en la página del Site y temporalmente mediante la herramienta MCP Apps ya disponible. La llamada remota devolvió el texto actualizado. Sigue pendiente observar la tarjeta en un chat normal. [Evidencia](evidence/H0.11-hosted-mcp-app.md).

## 2026-11-30 — Cierre del control estático y prueba de entrega directa

El propietario observó el error de apertura del diagnóstico de la versión 5 dentro del chat normal. Se cierra la línea de la tarjeta y se retoma el envío por el cuadro normal con Cloud Browser, que ya registró una entrega a pedido. Queda pendiente observar un turno nuevo y el inicio de su respuesta en un chat de prueba autorizado. [Fallo de apertura](evidence/H0.11-hosted-mcp-app.md) · [Ensayo de entrega](evidence/H0.04-work-browser.md).

## 2026-11-30 — Plan de cola aprobado y auditoría inicial
Propietario aprueba plan de seis fases. AI Chat Queue candidato y ChatCMD referencia, sin interferencia con PC. H0.12.A completada por revisión estática; inspección del historial incompatible sin autorización específica; no prueba real. H0.04.CLOUD diferida por cuota, entrega reciente no conciliada. Próxima unidad sintética H0.12.FIXTURE. [Evidencia](evidence/H0.12-queue-audit.md).

## 2026-11-30 — Contrato sintético de entrega H0.12
Modelo de entrega única: 13/13 pruebas ejecutadas en V8 aislado. Control local de Chromium agotó plazo; no prueba de página ni envío real. Se conserva la puerta de permiso específica del compositor y no se amplía el alcance. [Evidencia](evidence/H0.12-fixture.md).

## 2026-11-30 — Permiso acotado y recuperación de navegador
Respuesta favorable comunicada por propietario para envío preencolado mediante compositor normal, bajo límites consultados; no autenticación independiente. Chromium headless ejecutó formulario propio offline: 5/5 grupos; no extensión ni entrega real. H0.12.E2.PREP siguiente, sin extracción, elusión, gasto ni permisos ampliados. [Auditoría](evidence/H0.12-queue-audit.md) · [Fixture](evidence/H0.12-fixture.md).

## 2026-11-30 — E2 preparado y validado aisladamente
Extensión experimental de una orden preencolada sin modificación de borrador ni historial. Probe ejecutado en Chromium offline: 5/5 grupos; worker simulado 4/4; ZIP verificado. No se instaló ni accedió a ChatGPT. Próximo ensayo único voluntario; no reintentar ante rechazo. [Evidencia](evidence/H0.12-e2.md).

## 2026-11-30 — E2: rechazo previo al armado
Chat temporal rechazado por el filtro propio de destino antes de consumo o inyección. Sin intento de envío. Mantener extensión y realizar ensayo en chat normal descartable. [Evidencia](evidence/H0.12-e2.md).

## E2b — corrección de compositor y texto libre
E2 no reconoció compositor antes de armar. Propietario pide texto libre. E2b v0.1.1, selectores ampliados sin form obligatorio, autorización por un botón, no consumir rechazo inequívoco previo. Pruebas Chromium propias 10/10 y worker simulado 4/4; ZIP contrastado. Sin entrega real ni ampliación de permiso. [Evidencia](evidence/H0.12-e2b.md).

## 2026-12-01 — Primer resultado positivo de E2b
El propietario comunica éxito del ensayo E2b en ChatGPT. Resultado reportado, sin observación independiente ni mediciones separadas. Se preserva evidencia negativa previa y se prepara prueba de pestaña inactiva H0.12.E3.PREP. No avanzar a dashboard ni autoenvío general. [Evidencia](evidence/H0.12-e2b.md).

## 2026-12-01 — E3 candidato para pestaña inactiva
Se conserva E2b y se permite ocultar destino tras armado. 22 casos aislados aprobados; prueba de pestaña realmente oculta no superada por visibilidad instrumental. Navegación data: denegada, no se repite. ZIP íntegro y fuentes contrastadas. PREP parcial; ensayo real de propietario pendiente. [Evidencia](evidence/H0.12-e3.md).

## 2026-12-01 — E3 positivo comunicado
El propietario confirma funcionamiento tras protocolo de cambio de pestaña. Evidencia reportada, sin mediciones independientes. Se conserva E3 y se pasa a preparar E4 (introducción autorizada de texto en compositor vacío), sin ciclos ni dashboard. [Evidencia](evidence/H0.12-e3.md).

## 2026-12-01 — Reevaluación del botón de respuesta tras E3
Comparación directa E1/E3 confirma el mismo método DOM de clic, con controles distintos. E3 positivo no resuelve E1 negativo; sin nueva vía autorizada, no reintentar el botón de respuesta. E4.PREP sigue pendiente; reportes READY deliberados más fin confirmado como señal de continuación. [Evidencia](evidence/H0.10-external-script.md).

## 2026-12-01 — E4 preparado
Campo de texto elegido en popup, compositor inicialmente vacío, una entrega temporizada por mecanismo E3. Pruebas reales en HTML propio 19/19 y worker mock 6/6, paquete y fuentes contrastados. Sin nuevos permisos ni acceso a ChatGPT. Interpretación acotada del permiso comunicado: texto explícitamente preencolado, no generación autónoma. Ensayo real voluntario pendiente. [Evidencia](evidence/H0.12-e4.md).

## 2026-12-01 — E4 positivo comunicado
El propietario confirma funcionamiento tras instrucciones de escritura y envío en chat normal. Resultado reportado, sin medición independiente. Se conserva E4 y se prepara E5: ensayo combinado con cambio de pestaña; posteriormente verificar fin de generación, READY correlacionado y tres chats. No habilitar ciclos ni dashboard todavía. [Evidencia](evidence/H0.12-e4.md).

## 2026-12-01 — E5 preparado
Variante mínima de E4 para una orden nueva, con indicador de visibilidad justo antes del clic. Ocho casos aislados aprobados, paquete íntegro, blobs contrastados. Escritura al armar en pestaña visible, envío posterior con pestaña oculta pendiente de prueba voluntaria. Sin permisos nuevos. [Evidencia](evidence/H0.12-e5.md).

## 2026-12-02 — E5 rechazo de destino previo al armado
Propietario reporta DESTINO NO ADMITIDO. Worker E4/E5 idéntico, filtro propio previo a reserva e inyección, causa concreta desconocida. No se modifica código ni se declara entrega. Ensayo pendiente y diagnóstico anonimizado si persiste. [Evidencia](evidence/H0.12-e5.md).

## 2026-12-02 — E5b escritura positiva, envío cancelado
Resultado reportado en otra PC; cancelación previa al clic. Diagnóstico de habilitación pendiente. Sin cambios de código ni reintento. [Evidencia](evidence/H0.12-e5b.md).

## 2026-12-02 — E5c reutilizable
El propietario reporta repetición del fallo E5b y elimina el requisito experimental de una orden por instalación. E5c conserva controles y permite nuevas órdenes explícitas; 41 aserciones mock verificadas, causa de envío real no confirmada. Publicación interrumpida por límite de llamadas y recuperada por HEAD y lectura. [Evidencia](evidence/H0.12-e5c.md).

## 2026-12-02 — E5c 0.1.7
Diagnóstico real reportado: ningún botón reconocido. Revisión de alternativas identifica data-testid composer-send-button ausente del código. Parche focalizado, regresión reproducida en mock y 51 aserciones positivas. Validación real pendiente. [Evidencia](evidence/H0.12-e5c.md).

## 2026-12-02 — 0.1.7 negativa reportada
La corrección del selector no resuelve el fallo comunicado. Diagnóstico del botón real pendiente; se suspenden parches por aproximación. [Evidencia](evidence/H0.12-e5c.md).

## 2026-12-02 — E5c 0.1.8
El propietario aporta atributos genéricos del botón real: type=submit, aria-label=Enviar, sin identificadores anteriores. Parche focalizado; 61 aserciones mock, regresión anterior reproducida. Pendiente entrega real. [Evidencia](evidence/H0.12-e5c.md).

## 2026-12-02 — 0.1.8 positiva reportada
El propietario confirma funcionamiento tras incorporar el selector observado. Se conserva versión 0.1.8 como referencia funcional reportada. Falta validar reutilización y envío con pestaña oculta, sin nueva instalación ni cambios de código. [Evidencia](evidence/H0.12-e5c.md).

## 2026-12-02 — E5c envío en segundo plano confirmado por propietario
El propietario aclara que la prueba positiva de 0.1.8 ya incluía cambio de pestaña después del armado y envío en segundo plano. Se corrige la interpretación anterior; no repetir el ensayo. E6.PREP siguiente: contrato y pruebas sintéticas para destinos múltiples, sin ampliar permisos ni modificar la versión funcional. [Evidencia](evidence/H0.12-e5c.md).

## 2026-12-02 — E6.PREP aprobado en modelo
Revisión de documentación Chrome confirma el carácter temporal de activeTab y la identificación de documentos. Preferencia experimental: registro explícito por pestaña, sin ampliar permisos. Worker 0.1.8 sigue limitado a pestaña activa y reserva global. Registro sintético: 44/44 comprobaciones, repetidas desde archivo publicado. No prueba permisos simultáneos, identidad canónica real, persistencia ni transporte. E6.BROWSER siguiente con páginas propias, sin acceder a ChatGPT. [Evidencia](evidence/H0.12-e6.md).

## 2026-12-02 — E6.BROWSER: diagnóstico preparado, ejecución interactiva pendiente
El entorno no permitió completar el arranque del navegador gráfico virtual; no se obtuvo evidencia de permisos simultáneos. Extensión experimental separada, servidor local y protocolo manual publicados en experiments/edge-e6-browser. Lógica del popup verificada con 8/8 comprobaciones simuladas; no prueba navegador real. 0.1.8 intacta, sin acceso a ChatGPT ni permisos nuevos. Esperar resultados del propietario en páginas A/B/C. [Evidencia](evidence/H0.12-e6.md).

## 2026-12-02 — E6 sin dependencia de Python
Propietario informa ausencia de Python. Se añade lanzador nativo Windows PowerShell para las mismas páginas locales, sin cambiar extensión ni protocolo. Ejecución Windows y permisos reales pendientes. [Evidencia](evidence/H0.12-e6.md).

## 2026-12-02 — E6.BROWSER acceso multidestino positivo
Propietario reporta acceso a A/B ocultas con mismo documento y foco C conservado, en páginas locales y sin Python. Se registra como resultado real reportado; pendientes controles de navegación y cierre antes de cerrar E6.BROWSER. No modificar extensión funcional. [Evidencia](evidence/H0.12-e6.md).

## 2026-12-02 — E6.BROWSER controles finales reportados
A2 y A3 detectados como identidad cambiada; B accesible mientras registrada y rechazada al cerrarla; foco C conservado. Cambio de puerto no impide acceso diagnóstico, negativo específico de revocación. E6.BROWSER se cierra con limitación documentada, sin extrapolar a otro host ni a envío real. E7.FIXTURE siguiente: combinar registro y orden explícita en páginas propias, sin ampliar permisos. [Evidencia](evidence/H0.12-e6.md).

## 2026-12-02 — E7.FIXTURE preparado
Extensión separada, formularios locales y selección manual desde C; comprobación exacta de identidad, reserva por destino y conciliación. 22/22 pruebas mock repetidas tras lectura, corregido diagnóstico HIDDEN/OCULTA. No prueba Chromium real, no acceso a ChatGPT, 0.1.8 intacta. E7.BROWSER pendiente de ensayo del propietario. [Evidencia](evidence/H0.12-e7.md).

## 2026-12-02 — E7.BROWSER entrega positiva reportada
El propietario confirma envío correcto a ambas pestañas de prueba. Se conserva resultado positivo; faltan controles negativos y conciliación. No repetir pruebas positivas ni extrapolar a ChatGPT. [Evidencia](evidence/H0.12-e7.md).

## 2026-12-02 — E7.BROWSER controles finales positivos reportados
Propietario confirma conciliación pendiente, rechazo de pestaña cambiada y cerrada. E7.BROWSER cerrado para alcance local, con limitaciones de evidencia reportada; no repetir. Próxima unidad E8.PERMISSION, revisión de alcance antes de adaptar a ChatGPT real. [Evidencia](evidence/H0.12-e7.md).

## 2026-12-02 — E8.PERMISSION revisión concluida
Términos vigentes reconsultados; no autorización expresa multidestino hallada. Se delimita ensayo a dos órdenes explícitas secuenciales, análogas al alcance personal preencolado reportado. No inferir permiso general; falta confirmación de alcance y consentimiento específico del propietario antes de adaptar. Sin implementación ni acceso real. [Evidencia](evidence/H0.12-e8-permission.md).

## 2026-12-02 — E8 consentimiento y preparación
Propietario confirma alcance y dos órdenes independientes. Extensión 0.1.9 separada, sin Python/servidor, permisos originales, identidad por documento y URL, reserva durable previa y conciliación. 89/89 aserciones mock repetidas tras lectura; no ensayo ChatGPT desde entorno del agente. E8.REAL pendiente de prueba personal secuencial A y B. 0.1.8 intacta. [Evidencia](evidence/H0.12-e8.md).

## 2026-12-02 — E8 multidestino positivo reportado
Propietario confirma éxito del ensayo en ChatGPT. Recepción y respuesta de un marcador sintético observadas; no hay medición independiente de ambos acuses, foco, multiplicidad o conciliación. Se conserva 0.1.9, sin repetir ni ampliar alcance. Próxima revisión E9.REMOTE.REVIEW según prioridad de PLAN: control manual privado desde iPhone, alternativas y permisos. [Evidencia](evidence/H0.12-e8.md).

## 2026-12-02 — Prioridad local y acceso remoto diferido
Propietario solicita posponer control iPhone; el producto local PC ya le resulta útil. E9.REMOTE.REVIEW diferida, R5 permanece pendiente. Siguiente E10.LOCAL.SIGNAL.REVIEW: señal fiable de finalización y READY, autorización y prueba sintética antes de continuación automática. Se conserva 0.1.9 y objetivo completo. [Plan](PLAN.md).

## 2026-12-02 — E10 revisión de señales locales
Se distingue READY del agente y fin de transporte; tab.status no detecta respuesta, GitHub no acredita fin, controles UI candidatos heurísticos sin permiso específico de observación continua. Reutilizar reportes deliberados cuando sea posible, correlación por turno y rechazo ante incertidumbre. No extraer texto ni activar ciclos. Próxima unidad E10.SIGNAL.FIXTURE sobre páginas propias, sin envío. [Evidencia](evidence/H0.12-e10-signal.md).

## 2026-12-02 — E10 prueba de correlación y ambigüedad
38 escenarios en V8 y repetición de archivo publicado: heurístico 3 FP, estricto 0 FP y 1 FN conservador. Cuatro trazas idénticas de observación con distintas verdades; no extrapolar a UI real. Modelo en memoria, no navegador; la fuente terminal independiente es ficticia. No repetir simulaciones equivalentes ni habilitar ciclos. Próxima E10.OBSERVATION.PERMISSION, aclarar alcance de diagnóstico pasivo sin extracción ni envío. [Evidencia](evidence/H0.12-e10-fixture.md).

## 2026-12-02 — E10 aclaración de permisos comunicada
Propietario aporta respuesta favorable sobre observación automatizada de controles visibles y continuación automática preconfigurada bajo condiciones READY, demora, límites y cancelación. Se registra alcance comunicado sin verificación independiente de procedencia. Se habilita preparación de diagnóstico pasivo separado, sin extracción ni envío. Autoenvío real condicionado a fiabilidad y consentimiento específico; 0.1.9 intacta. [Evidencia](evidence/H0.12-e10-observation-permission.md).

## 2026-12-02 — E10 observador pasivo preparado
Extensión 0.2.0 separada, sin nuevos permisos, red, extracción ni envío. Registra transiciones de controles, clic manual de detener/reanudar y gaps, siempre UNKNOWN. 31/31 aserciones DOM/reloj simulados repetidas desde GitHub; Chromium headless no arrancó correctamente, fixture HTML no ejecutado. E10.OBSERVATION.REAL pendiente de dos observaciones voluntarias con referencia humana. 0.1.9 intacta. [Evidencia](evidence/H0.12-e10-observation.md).

## 2026-12-02 — E10 observaciones reales reportadas
Dos registros aportados por propietario, normal e interrumpida. Observador registra cambios, no gaps detectados, stop=0 en ambas, sin marca manual; busy transitorio en segunda. No se confirma causa ni fin fiable. Resultado parcial negativo para reconocimiento de generación. Siguiente diagnóstico focalizado de controles, sin extracción ni envío, no repetir versión previa. [Evidencia](evidence/H0.12-e10-observation.md).

## 2026-12-02 — E10 diagnóstico focalizado 0.2.1
Variante separada, inventario acotado al compositor y atributos sanitizados; 17/17 aserciones mock repetidas desde GitHub. Publicación interrumpida por límite y recuperada; fixture corregido por fallo del mock. Sin validación de navegador real ni envío. Próximo ensayo voluntario único para identificar control de generación. [Evidencia](evidence/H0.12-e10-control-diag.md).

## 2026-12-02 — E10 identificación de control positiva reportada
Diagnóstico 0.2.1 identifica botón visible de compositor con etiqueta normalizada detener y type=button, sin id/testid. Registra clic humano; transición posterior con detener deshabilitado y busy, desaparición y recuperación de controles. Contador anterior stop=0 por selector incompleto. Se cumple identificación reportada, no se certifica fin. Próxima E10.STOP.SELECTOR.PREP; no repetir diagnóstico ni habilitar autoenvío. [Evidencia](evidence/H0.12-e10-control-diag.md).

## 2026-12-02 — E10 corrección de selector 0.2.2
Selector observado de Detener acotado al compositor, total/habilitados, marca persistente de invalidación y transición sin certificar fin. 25/25 mocks repetidos; corregida expectativa inicial del test. No validación real de variante ni envío. Próximo contraste de finalización normal, sin repetir identificación/cancelación previa. [Evidencia](evidence/H0.12-e10-stop-selector.md).

## 2026-12-02 — E10 contraste normal positivo reportado
0.2.2 reconoce transición stop=0/0 → 1/1 → 0/0, sin gaps registrados ni invalidación. Contraste con cancelación previa favorable; no certifica éxito ni ausencia de fallos silenciosos, ni fondo real. No repetir ensayos visibles. Próximo E11.REPORT.CONTRACT (retoma H0.06): READY deliberado y correlación de turno, sin activar ciclos. [Evidencia](evidence/H0.12-e10-stop-selector.md).

## 2026-12-02 — E11 contrato de READY y marcador local
Propietario plantea tag generado por respuesta. Se prioriza investigar control deliberado de etiqueta exacta por turno, sin lectura de output ni clic; GitHub queda alternativa si correlación explícita. 26 escenarios, 52/52 aserciones sintéticas repetidas desde archivo publicado. No se acredita atributo real, autorización de extracción textual ni fin certificado. Próximo E11.MARKER.OBSERVATION.PREP. [Evidencia](evidence/H0.12-e11-report-contract.md).

## 2026-12-02 — Distinción solicitada entre continuar y aprobar
Propietario plantea diferenciar botones de continuación y aprobación con aviso humano. Se incorpora al diagnóstico E11: estados explícitos READY/WAITING/AUDIT_REQUIRED y demás existentes, abstención ante duda, nunca aprobar automáticamente, aviso deduplicado. Notificación de escritorio pendiente de consentimiento y permiso si corresponde; sin cambios de código ni automatización. [Contrato](evidence/H0.12-e11-report-contract.md).

## 2026-12-02 — E11 adquisición de marcadores preparada
28/28 aserciones fixture y 5/5 comprobaciones mock de exposición. Variante 0.3.0 consulta solo dos atributos aria-label exactos sintéticos, no contenido, clic de chat, red ni permisos nuevos. HTML propio no ejecutado en navegador. WAITING comprobación voluntaria de dos botones reales en chat descartable. No confundir exposición con estado ni fin certificado. [Evidencia](evidence/H0.12-e11-marker.md).

## 2026-12-02 — E11 atributos exactos sin coincidencias
Propietario aporta diagnóstico cero para READY y WAITING. Falta confirmar renderizado visual; no inferir inexistencia general. No ampliar extracción ni repetir instalación. Siguiente E11.MARKER.VISUAL.CONFIRM, WAITING. [Evidencia](evidence/H0.12-e11-marker.md).

## 2026-12-02 — E11 estructura real de marcador aportada
Propietario inspecciona un botón WAITING regenerado: data-d-component genérico, sin aria-label, etiqueta en span. Explica el negativo de la vía de atributo para esta estructura; no verifica ambos botones anteriores. Sin repetir inspección. Próximo E11.MARKER.LABEL.PERMISSION, aclaración específica para etiqueta deliberada; sin implementación real ni envío. [Evidencia](evidence/H0.12-e11-marker.md).

## 2026-12-02 — E11 aclaración de alcance de etiqueta
Propietario comunica aclaración favorable para lectura exclusiva de etiquetas de controles deliberados. Sin verificación independiente ni autorización general. Próximo E11.MARKER.LABEL.PREP: fixture y diagnóstico acotado, sin lectura del resto de respuesta, envío ni nuevos permisos. [Evidencia](evidence/H0.12-e11-marker.md).

## 2026-12-02 — E11 diagnóstico de etiquetas 0.3.1
Variante separada, compara etiquetas visibles de controles de estructura aportada, descarta valores no coincidentes localmente; solo conteos, sin lectura de cuerpo, envío ni permisos nuevos. 13/13 mocks repetidos, no navegador real. WAITING comprobación puntual reutilizando botones sintéticos existentes. [Evidencia](evidence/H0.12-e11-marker-label.md).

## 2026-12-02 — Calibración de compatibilidad solicitada
Propietario solicita configuración para inspeccionar y corregir reconocimiento de controles al cambiar de PC. Se incorpora a PLAN como requisito de entrega R6, modo pasivo guiado, reglas restringidas, perfiles locales, prueba previa, restauración y pausa ante incompatibilidad. Implementación H3 y validación H5/H6; no adelantar panel, no ampliar permisos ni lectura, no desactivar puertas R4. E11 0.3.1 sigue WAITING.

## 2026-12-02 — E11 etiquetas reales sin coincidencias
0.3.1 devuelve SIN MARCADORES y UNKNOWN para ambos estados según propietario. Criterio de adquisición real no alcanzado; causa indeterminada. No repetir ni adivinar selector. Próximo E11.MARKER.PIPELINE.DIAG.PREP con conteos por filtros y revisión de contexto documental permitido, reutilizable en calibración futura. [Evidencia](evidence/H0.12-e11-marker-label.md).

## 2026-12-02 — Revisión de causa y alternativas E11
Documentación Chrome/MDN/OpenAI revisada: documento principal frente a contextos separados es hipótesis prioritaria, no confirmada para botones de respuesta. Proponer diagnóstico dirigido del elemento sintético y fallback de reporte deliberado externo si aislamiento impide acceso permitido. Sin código ni permisos nuevos; tarea de diagnóstico permanece READY. [Evidencia](evidence/H0.12-e11-marker-label.md).

## 2026-12-02 — Prioridad de marcador textual deliberado
Propietario propone simplificar señal de estado mediante texto. Se prioriza alternativa condicionada a aclaración específica de permiso, se difiere diagnóstico de botones, se mantiene calibración de controles y todas las puertas R4. E11.TEXT.MARKER.PERMISSION, WAITING. Sin código ni ampliación de permisos. [Contrato](evidence/H0.12-e11-report-contract.md).

## 2026-12-02 — E11 aclaración de alcance de marcador textual
Propietario comunica respuesta favorable específica para detección de marcador de estado deliberado al final de respuesta, sin almacenar conversación ni extraer historial. Sin verificación independiente ni autorización general. Próximo E11.TEXT.MARKER.PREP, fixture y diagnóstico mínimo acotado; no enviar, no ampliar permisos ni modificar otros repos. [Contrato](evidence/H0.12-e11-report-contract.md).

## 2026-12-02 — E11 marcador textual 0.4.0
Variante separada, limita adquisición a nodo de texto final de último rol assistant y comparación de longitud/estado/desafío sintético. 25/25 mocks repetidos; sin navegador real. Diagnóstico no detecta duplicados en párrafos previos ni certifica fin; maySend=false. WAITING prueba voluntaria READY/WAITING en chat descartable. Sin cambios de permisos ni envío. [Evidencia](evidence/H0.12-e11-text-marker.md).

## 2026-12-02 — E11 fallo textual y revisión de implementaciones
Ambas pruebas 0.4.0 fallan en selección de rol. Inspección de código de cinco proyectos en commits fijados identifica estrategias de selección assistant/turno, baseline, acciones completadas y protocolo de estado. No adoptar extensiones enteras ni sus extracciones/privilegios. Siguiente adaptador multivariantes basado en evidencia, sin autoenvío. Usuario solicita ZIP solo de carpeta de versión en adelante. [Revisión](evidence/H0.12-e11-upstream-review.md).

## 2026-12-02 — E11 adaptador 0.4.1, preparación y pruebas agrupadas
Se implementan perfiles de turno basados en código existente, baseline de nuevo turno, marcador final y conteos de Copiar/Detener. 59/59 aserciones con Chromium/Playwright en HTML sintético local (location simulado), dos ejecuciones positivas; no acceso a ChatGPT ni prueba de APIs reales. Archivos verificados por blob, ZIP aislado de versión. Sin nuevos permisos ni autoenvío. WAITING ensayo de dos estados en una instalación. [Evidencia](evidence/H0.12-e11-upstream-adapter.md).

## 2026-12-03 — E11 0.4.1 adquisición real negativa
Diagnóstico aportado: un main y un iframe, cero roles/turnos dentro de main, retorno previo a lectura del marcador. No demuestra ubicación en iframe. Suspender iteraciones de selector, solicitar referencia estructural puntual sobre marcador seleccionado en DevTools, sin reinstalar, datos privados ni eludir aislamiento. E11.DOM.REFERENCE, WAITING. [Evidencia](evidence/H0.12-e11-upstream-adapter.md).

## 2026-12-03 — Diagnóstico de compatibilidad adelantado
Propietario cambia de PC y solicita diagnóstico de interfaz/configuración. 0.4.2 compara documento/main y ofrece selección guiada pasiva de atributos sanitizados sin DevTools, mismo permiso, sin envío. 37/37 aserciones en Chromium sintético, ZIP aislado y fuentes verificadas. No demuestra diferencia entre PC; falta informe real y aplicación de perfiles. WAITING. [Evidencia](evidence/H0.12-e11-compatibility.md).

## 2026-12-03 — E11 diagnóstico de compatibilidad recibido
0.4.2 reconoce compositor, pero cero selectores de turno/rol/contenido en documento completo. Dos main, uno visible; iframe único no demuestra ubicación de respuestas. Sin comparación equivalente de otra PC. Siguiente selección guiada del marcador sintético con la misma extensión, sin nueva instalación ni envío. WAITING. [Evidencia](evidence/H0.12-e11-compatibility.md).

## 2026-12-05 — Calibración positiva y adaptación 0.4.3 agrupadas
Propietario aporta selección del marcador en documento principal, main, span/p con data-d-component; sin atributos de autor conocidos en ancestros. Variante de diagnóstico con baseline estructural, desafío local y último párrafo candidato nuevo, conserva calibración 0.4.2. 66/66 aserciones Chromium sintético repetidas, ZIP aislado y fuentes contrastadas. Autor y fin UNKNOWN, maySend=false. WAITING prueba READY/WAITING manual agrupada. [Evidencia](evidence/H0.12-e11-component-marker.md).

## 2026-12-05 — 0.4.4: repetición y recuperación local
Propietario reporta primer acierto 0.4.3 sin informe recuperable y posteriores errores de sesión/DOM/caducidad y chat vacío. Se eliminan restricciones innecesarias del diagnóstico, se conserva perfil anterior y actual con opción automática, se agrega historial y pruebas persistentes locales mediante storage. 38/38 aserciones Chromium DOM + APIs de extensión simuladas repetidas; fuentes y ZIP aislado contrastados. Sin autor/fin certificado ni envío. WAITING prueba real libremente repetible. [Evidencia](evidence/H0.12-e11-repeatable.md).

## 2026-12-05 — 0.4.4 reconocimiento real positivo
Propietario aporta resultados READY y WAITING con coincidencia exacta en perfil component. Se cierra adquisición puntual en alcance reportado; no repetir pruebas exitosas. Persistencia real, perfil legacy, autoría/correlación y fin aún no acreditados independientemente. Siguiente E11.LOCAL.OBSERVER.PREP: integrar reconocimiento y observación pasiva con regresiones agrupadas, sin autoenvío. [Evidencia](evidence/H0.12-e11-repeatable.md).

## 2026-12-05 — 0.4.5 observación integrada, regresiones y paquete
Se conserva 0.4.4 y se agrupa lector de marcador fresco, controles E10, observación temporal y recuperación local. 85/85 aserciones en Chromium sintético y APIs/reloj simulados (38 manuales, 33 observador, 14 panel). ZIP aislado y fuentes/tests contrastados. Sin permisos nuevos ni envío, autor/fin UNKNOWN. WAITING un ciclo real observado sin repetir reconocimiento manual. [Evidencia](evidence/H0.12-e11-local-observer.md).

## 2026-12-05 — Autoauditoría de 0.4.5 y simplificación
Propietario solicita explicar por qué no se envía el prompt y revisar restricciones. ZIP completo auditado, contraste 0.1.9; 5/5 defectos reproducidos en Chromium sintético. Separar orden explícita de continuación autónoma, corregir pérdida de estado/resultado, identidad DOM y ciclo de vida; priorizar flujo de un clic con historial y perfiles. No se modifica código ni se exige repetir 0.4.5 antes de corregir. Próximo E11.USABILITY.INTEGRATION.PREP, sujeto a permisos/consentimiento aplicables para ensayo real. [Auditoría](audits/A-E11-045.md).

## 2026-12-05 — 0.4.6 integración de auditoría
Se implementa prueba de un clic con transporte explícito y observación unificados, seis estados/expectedMatch, captura automática, perfiles por base editables y exportables, historial previo y borrador propio recuperable. 119/119 aserciones (61 DOM, 37 worker mock, 21 panel mock); intento de MV3 real local sin arranque de service worker, no acreditado. Sin nuevos permisos ni ciclos autónomos; 0.4.4/0.4.5/0.1.9 preservadas. WAITING un ensayo real de un clic, no repetir 0.4.5. [Evidencia](evidence/H0.12-e11-usability-integration.md).

## 2026-12-05 — 0.4.6: dos resultados positivos de un clic, generación no reconocida
Dos informes READY aportados por propietario: clic y marcador fresco coincidente, captura automática y resultado guardado. Stop y acciones Copiar no reconocidos; entrega etiquetada UNCERTAIN por dependencia de detector de generación. No se acredita unicidad de entrega ni autoría/fin. Siguiente E11.GENERATION.COMPATIBILITY.PREP: separar recepción de generación/fin, inventario pasivo acotado y calibración, conservar perfiles y evitar repetir ensayos exitosos. [Evidencia](evidence/H0.12-e11-usability-integration.md).

## 2026-12-05 — 0.4.7: recepción separada y diagnóstico automático de generación
Variante focalizada conserva transporte/perfiles de 0.4.6, distingue recepción del desafío tras clic y generación, evita conciliación redundante ante captura estable sin incidencias, conserva UNCERTAIN si falta evidencia. Inventario sanitizado de controles y cambios por mutación, sin promover selectores no confirmados. 147/147 aserciones (88 DOM, 38 worker mock, 21 panel mock), ZIP aislado y blobs contrastados. Sin permisos nuevos ni continuación autónoma; autor y fin UNKNOWN. WAITING ensayo de un clic que aporte inventario real. [Evidencia](evidence/H0.12-e11-generation-compatibility.md).

## 2026-12-05 — 0.4.7 identifica control Stop
Informe del propietario: aria-label=Stop dentro del compositor, visible, pasa de disabled/busy a habilitado; selector predeterminado no lo reconoce. Diagnóstico aporta discriminante técnico. Observación termina por cambio de contexto antes del marcador, recepción desconocida. Usar ajuste Etiqueta de Detener=Stop existente, conservar perfiles, conciliar solo tras revisar entrega, ensayo en chat de prueba ya existente. Sin nueva instalación ni ampliación de permisos. [Evidencia](evidence/H0.12-e11-generation-compatibility.md).

## 2026-12-05 — Recepción real positiva y Stop predeterminado 0.4.8
Nuevo informe del propietario: MARKER_RECEIVED, READY guardado, Stop visible aparece y desaparece en inventario, pero no reconocido por selector operativo. Configuración aplicada desconocida. Añadir Stop exacto al selector existente sin cambiar transporte, motor, permisos, almacenamiento ni perfiles; 156/156 aserciones sintéticas (147+9). WAITING un ensayo integrado con 0.4.8. Autor/fin UNKNOWN, sin continuación autónoma. [Evidencia](evidence/H0.12-e11-generation-compatibility.md).

## 2026-12-05 — 0.4.8 ciclo integrado positivo
Informe del propietario acredita en alcance reportado aparición/habilitación de Stop, READY fresco, desaparición de Stop y captura estable guardada; recepción positiva, sin incidencias reportadas. Se cierra corrección de compatibilidad, no repetir adquisiciones. author/terminal UNKNOWN y sin continuación autónoma. Siguiente revisión focalizada de puerta terminal/R4 y ruta de entrega local mínima, reutilizando evidencias y política existente. [Evidencia](evidence/H0.12-e11-generation-compatibility.md).

## 2026-12-05 — Revisión de puerta terminal E11
0.4.8 conserva adquisición positiva reportada; comparación con H0.05/E10/E11 y código confirma que READY + Stop desaparecido no acredita terminal independiente. Reconsulta términos y documentación no establece permiso nuevo. R4 real bloqueado; no repetir selectores, no nueva versión ni panel operativo. Próximo adaptador sintético de snapshots y registro multidestino reutilizando contratos y transporte de referencia, sin envío ni acceso real. Panel parcial requiere decisión del propietario. [Evidencia](evidence/H0.12-e11-terminal-gate.md).

## 2026-12-05 — Adaptador local sintético y punto de decisión
81/81 aserciones V8 de integración de contratos 0.4.8/E8, aislamiento, antigüedad, estados, avisos, reserva humana ficticia y conciliación; terminal UNKNOWN, autoEligible=false. Sin host, transporte ni persistencia real. No se crea versión de extensión. WAITING aprobación de alcance parcial o priorización exclusiva de puerta terminal; no más fixtures redundantes. [Evidencia](evidence/H0.12-e11-local-adapter.md).

## 2026-12-05 — Paralelización selectiva E12 y preparación de dos líneas
Propietario aprueba A+B. Se formaliza en PLAN/METHODOLOGY, R4 sigue pendiente. A: 0.5.0 panel local parcial preparado, 28/28 aserciones V8 y sintaxis JS; conserva motor/perfiles/worker 0.4.8. Registro manual, informes históricos, abrir/copiar; no nuevo envío ni permisos. B: señal de notificación de fin documentada macOS, no acreditada fuente programática Windows/web ni permiso; revisión focalizada sin repetir selectores. READY validación UI/paquete y evaluación terminal nativa. [Alcance](evidence/H0.12-e11-local-scope.md), [A](evidence/H0.12-e12-local-panel.md), [B](evidence/H0.12-e12-notification.md).

## 2026-12-05 — E12 validación agrupada y paquete parcial 0.5.0
A: 28/28 modelo repetido y 11/11 UI simulada; filtro nulo y actualización automática preservando borradores. Motor y permisos intactos. ZIP aislado 10 archivos, byte a byte y SHA Git verificado al crear blob; relectura binaria no disponible (UTF-8). Publicado en releases/Chat-Monitor-0.5.0.zip sin datos privados. Sin Chromium/MV3 real por acceso local fallido; pendiente contraste voluntario de panel sin repetir envíos. B: APIs Chrome/MDN limitadas a propia extensión/origen; no contrato Windows/web, se cierra subhipótesis de notificaciones. Continúa investigación de señal independiente. A WAITING, B READY; R4 bloqueado. [A](evidence/H0.12-e12-local-panel-validation.md), [B](evidence/H0.12-e12-terminal-native.md).

## 2026-12-05 — E13 convergencia funcional
Propietario prioriza funcionamiento y cierre antes de interfaz. Se congela 0.5.0, se contrasta informe positivo con E11 sin subir traza ni duplicar prueba. Auditoría de brechas: E8 multidestino/entrada libre, 0.4.8 prompt fijo/activo/observador de un turno y ausencia de cierre sin marcador. Ruta F1–F5 en evidencia; no rebajar R4. F1 núcleo integrado restringido a fixture.invalid, 41/41 aserciones de worker/perfiles reales con APIs simuladas, sin host/manifest ni autoenvío, falta prueba navegador. F2 sin nuevo discriminante en documentación, mantener bloqueo y no repetir búsquedas. READY F1.NATIVE. [Ruta](evidence/H0.12-e13-functional-route.md), [F1](evidence/H0.12-e13-f1-offline.md).

## 2026-12-05 — E13 F1 preparación nativa sin intervención
Acceso directo local a fuentes fallido por DNS; se prepara harness Chrome con DOM real, worker/engine publicados, APIs MV3 simuladas y runner estándar gratuito del repo público, sin secretos, artefactos, permisos ni cron. Pendiente resultado CI; no se declara prueba aprobada. [Evidencia](evidence/H0.12-e13-f1-native.md).

## 2026-12-05 — E13 F1 nativa positiva y F3 núcleo independiente
Run 47579161692 / job 145859383866 success, 41/41 worker/perfiles y 28/28 DOM nativo Chrome; APIs MV3/reloj/identidad simuladas, no host real. Cierra F1 en fixture. Se adelanta módulo puro de política F3, 99/99 aserciones V8, sin transportes o verificador terminal real; CI de regresión pendiente. Revisión de procedencia no acredita autorización oficial, F2 sigue bloqueada para integración real. No repetir pruebas aisladas ni diseñar UI. [F1](evidence/H0.12-e13-f1-native.md), [F3](evidence/H0.12-e13-f3-policy.md).

## 2026-12-05 — Cierre de regresión F3
CI previa 47579503303 / job 145860469312 success: 41+99+28. Autoauditoría corrige replay del mismo job tras invalidación y rearme, seis aserciones nuevas, 105 continuation policy assertions passed en V8. Pendiente confirmar regresión final. Sin host ni transporte real.

## 2026-12-05 — E13 cierre de preparación funcional
CI final run 47579590641 / job 145860739189 success; 41+105+28 aserciones, fuente exacta c87b466cd1a24be337cb28b90b99cf739da4e8ef. Autoauditoría A-E13: F1/F3 offline cerrados, R4 sigue bloqueado por permiso verificable y terminal discriminante; no integrar host ni hacer otra UI/fixture redundante. WAITING intervención mínima de aclaración oficial. [Auditoría](audits/A-E13-functional.md).

## 2026-12-05 — E13 F2 consulta oficial preparada
Se verifica canal de soporte y términos vigentes; no nueva evidencia de permiso o evento terminal. Consulta acotada preparada, no enviada ni caso abierto. No repetir pruebas ni interfaz. WAITING intervención del titular. [Evidencia](evidence/H0.12-e13-f2-authority-terminal.md).

## 2026-12-05 — E13 F2 respuesta favorable comunicada
Propietario comunica aclaración favorable para uso personal sobre la consulta previa; procedencia/contexto no verificados, no publicar correspondencia. Preparado contraste de cancelación visible con 0.4.8 reutilizando positivo previo, condicionado a alcance y consentimiento específico; no acredita fallos silenciosos ni habilita autoenvío. Sin código, instalación, UI ni nuevos ensayos. WAITING verificación de procedencia. [Evidencia](evidence/H0.12-e13-f2-authority-terminal.md).

## 2026-12-05 — E13 F2 captura de aclaración revisada
El cuerpo de la captura confirma alcance favorable personal y afirma ausencia de mecanismo oficial; origen no visible. No subir captura. Se concreta contraste manual de cancelación con observador 0.4.8, reutilizando positivo previo, condicionado a permiso aplicable y decisión del propietario. Sin autoenvío ni nuevo código. WAITING. [Evidencia](evidence/H0.12-e13-f2-authority-terminal.md).

## 2026-12-06 — E13 F2 recuperación de informe
Resultado puntual de marcador ausente no contiene traza de cancelación. El código conserva informe de observación separado; indicar recuperación desde Actualizar/historial, sin repetir ensayo ni instalar. WAITING. [Evidencia](evidence/H0.12-e13-f2-authority-terminal.md).

## 2026-12-06 — E13 F2 contraste negativo satisfactorio
Informe completo revisado: generación y detención manual reconocidas, interrupción registrada, sin habilitar envío. Observador seguía activo sin marcador; no acredita éxito terminal ni cobertura de fallos silenciosos. Criterio específico satisfecho, no repetir. Sin código ni datos de ejecución publicados. WAITING procedencia y suficiencia terminal. [Evidencia](evidence/H0.12-e13-f2-authority-terminal.md).

## 2026-12-06 — E13 corrección de cierre de cancelación
Se incorpora cierre explícito CANCELADA POR USUARIO y cierre interrumpido sin éxito al núcleo offline, con contraste de READY antes de cancelar y ausencia de marcador en harness nativo (callback confiable simulado). Sin manifest/host real ni UI. Sintaxis verificada, CI pendiente. Suficiencia residual: cancelación visible no descarta interrupción silenciosa indistinguible. Procedencia aún pendiente. [Evidencia](evidence/H0.12-e13-f2-authority-terminal.md).

## 2026-12-06 — E13 regresión de cierre aprobada
Run 47634299912 / job 146033749290 success: 41+105+40, 12 nuevas aserciones nativas con callback humano simulado. Cierre de cancelación offline aceptado. No nueva versión ni cambios de UI. F2 sigue sin discriminar fallos silenciosos y sin procedencia acreditada; WAITING, no repetir diagnósticos. [Evidencia](evidence/H0.12-e13-f2-authority-terminal.md).

## 2026-12-06 — E13 alcance personal confirmado y reanudación independiente
Titular confirma procedencia del soporte de aclaración favorable; se acepta atestación específica, sin autenticación independiente ni publicación de correspondencia. No pedir nueva consulta. R4 mantiene bloqueo técnico de finalización; se retoma R3 explícito conforme paralelización aprobada, núcleo E13 y permisos existentes, sin UI nueva ni ciclos. READY F4.EXPLICIT.CANDIDATE. [Evidencia](evidence/H0.12-e13-f2-authority-terminal.md).

## 2026-12-06 — E13 F4 candidato explícito 0.6.0
Se adapta núcleo E13 corregido, permisos idénticos, registro/reconexión por alias y documento, popup mínimo, texto elegido, informes y conciliación, sin R4. 41 aserciones de modelo y siete rutas reales puras; CI nativa pendiente y paquete no publicado. No acceso real desde agente. [Evidencia](evidence/H0.12-e13-f4-explicit-candidate.md).

## 2026-12-06 — E13 revisión previa a paquete
Se añade último informe histórico por destino y refuerza correlación de acuse (sin certificar terminal). 51 aserciones worker y 15 popup con mocks, persistencia/reconexión y no envío automático. CI pendiente, no entregar hasta comprobar.

## 2026-12-06 — E13 cierre de revisión de identidad y retirada
CI 47635206676 positiva (292 comprobaciones incluyendo regresiones). Se corrigen alias obsoleto y retiro con observación activa; 57 worker + 15 popup V8. CI final pendiente antes de ZIP. No ampliar alcance.

## 2026-12-06 — E13 F4 paquete explícito 0.6.0
Run 47635381569/job 146037199765 success, 298/298 incluyendo 112 de candidata y 186 regresiones. ZIP 7 archivos, 50073 bytes, fuentes/CRC/directorio/SHA Git verificados; blob 3d6e57221f6f969822be29b1a4f009fd11dab75b. Publicación releases/Chat-Monitor-0.6.0.zip sin datos privados. No host real, R4 ni permisos nuevos. WAITING única aceptación agrupada de dos destinos por propietario. [Evidencia](evidence/H0.12-e13-f4-explicit-candidate.md).

## 2026-12-06 — E13 F4 aceptación local comunicada
Propietario confirma dos pruebas satisfactorias de envío en 0.6.0. No repetir. No desglosa foco, proyecto, duplicados e informes. Registro de chat vacío rechazado por diseño (falta identidad existente); no modificar. R4 continúa bloqueado técnicamente; READY decisión focalizada. [Evidencia](evidence/H0.12-e13-f4-explicit-candidate.md).

## 2026-12-06 — E13 nueva pista terminal de rollout
Fuentes públicas recientes describen formas DOM y barra de acciones nuevas; no prueba API oficial ni éxito universal. Candidato 0.6.1 conserva R3 y permisos, candidato de cierre estructural, sin autoridad de envío. Sintaxis verificada; CI pendiente. [Evidencia](evidence/H0.12-e13-f2-rollout-terminal.md).

## 2026-12-06 — E13 F2 nuevo observable y paquete 0.6.1
Run 47637205412/job 146043041596 success, 420 comprobaciones acumuladas con suites superpuestas; 10 aserciones DOM nuevas. ZIP 7 archivos, 54136 bytes, fuente/CRC/directorio/SHA verificados, blob 50a1df125060126fc0d72f72e8b08e38c9df5d78. Conserva R3, no R4, no permisos nuevos. WAITING contraste focalizado en un chat de prueba; no repetir multidestino/cancelación. [Evidencia](evidence/H0.12-e13-f2-rollout-terminal.md).

## 2026-12-06 — E13 señal de cierre nueva adquirida
Informe local 0.6.1 satisface criterio de adquisición estructural: READY nuevo durante Stop sin footer, posterior muestra sin Stop y con Copiar nuevo del turno correcto, captura estable y sin incidencias registradas. No repetir. No certifica discriminación universal ni habilita autoenvío real. READY F3.CYCLE.FIXTURE para integrar ciclo de vida, temporizador, persistencia y preflight; piloto posterior sujeto a suficiencia y consentimiento específico. [Evidencia](evidence/H0.12-e13-f2-rollout-terminal.md).

## 2026-12-06 — E13 integración ciclo en fixture
Controlador de ciclo exclusivo fixture, política original, transporte y DOM del harness 0.6.1, guardia justo antes de clic y reserva persistente simulada. No host real ni versión instalada. Sintaxis verificada, CI pendiente. [Evidencia](evidence/H0.12-e13-f3-cycle-fixture.md).

## 2026-12-06 — E13 revisión de ciclo
CI inicial 47638251823 success: 420 regresiones + 100 ciclo. Autoauditoría agrega vigilancia por eventos durante demora, conciliación explícita sin replay y armado solo vivo; CI final pendiente. No host real ni nueva versión.

## 2026-12-06 — E13 ciclo completo en fixture verificado
Run 47638468929/job 146047076004 success: 420 regresiones + 123 ciclo, total 543. Cierre F3.CYCLE.FIXTURE, incluye cambios transitorios y conciliación. No R4 real: oráculo/tiempo/storage simulados y vigilancia posterior a captura; siguiente adaptación de lifecycle continua, persistencia y guardia sin host. READY preparación piloto, consentimiento específico posterior. [Evidencia](evidence/H0.12-e13-f3-cycle-fixture.md).

## 2026-12-06 — E13 preparación adaptador piloto
Lease continuo desde captura, vigilancia y consumo previo a clic en fixture propio. Reserva mediante interfaz storage simulada. Intento MV3 local no obtuvo service worker, no declarar éxito ni cambiar restricciones. CI pendiente. [Evidencia](evidence/H0.12-e13-f3-pilot-adapter.md).

## 2026-12-06 — E13 handoff y ensayo MV3 propio
CI 47639230504 success, 677 aserciones. Se añade ensayo de extensión propia storage/temporizador real y reinicio con Chromium de runner preinstalado; entorno local bloqueó chrome://extensions/, no sortear. Sin host real, CI pendiente.

## 2026-12-06 — E13 ensayo MV3 inconcluso
Run 47639581634: 677 regresiones positivas, timeout de harness MV3 sin resultado. Ajuste de arranque y diagnóstico de página propia, CI pendiente. No declarar persistencia real.

## 2026-12-06 — E13 preparación piloto y MV3 verificados
Run 47639776187/job 146051253313 success, 677 regresiones + 11 MV3 propias = 688. Dos continuaciones con tiempo/storage reales y reinicio con orden pendiente sin replay; no host real, no worker productivo ni certificación terminal. Se cierra preparación del adaptador y se solicita decisión específica sobre piloto supervisado de dos continuaciones/10 s con criterio observable y residual explícito. Sin nueva consulta soporte ni ZIP intermedio. WAITING. [Evidencia](evidence/H0.12-e13-f3-pilot-adapter.md).

## 2026-12-06 — E13 piloto 0.7.0 autorizado e integrado
Titular aprueba piloto supervisado 2 continuaciones/10 s y criterio observable residual. Candidato en commit e3715a0b084988b105f56dc159b406282d2656f5, pruebas de coordinador y corrección de mutaciones propias. CI y paquete pendientes; no host real ni permisos nuevos. [Evidencia](evidence/H0.12-e13-f3-pilot-real-candidate.md).

## 2026-12-06 — E13 CI inicial 0.7.0 positiva
Run 47641044227/job 146055269378: 841 aserciones incluyendo 153 de candidata. Corrección de pausa en inicio encolado y reserva, motivos de detención fijos; CI final pendiente antes de ZIP. Sin host real.

## 2026-12-06 — E13 paquete piloto 0.7.0
Run 47641224400: primer intento timeout arranque Chromium de regresión MV3, sin ejecutar pruebas candidatas; reejecución exacta job 146056119211 success, 847 aserciones (688 regresiones +159 candidata). ZIP 7 archivos, 70002 bytes, CRC/SHA fuente verificados, blob 7fb4742f7927e17a794f489b7e55b049cbe230fc. Sin nuevos permisos, no host real por agente. WAITING piloto local consentido, 2 continuaciones/10 s; residual aceptado, no R4 definitivo. [Evidencia](evidence/H0.12-e13-f3-pilot-real-candidate.md).

## 2026-12-06 — E13 incidencia local registro 0.7.0
Titular reporta imposibilidad de registro. Comparación con 0.6.1: función y perfil de rutas intactos; envoltorio del piloto, filtro de sender y engine son nuevos. Causa no determinada; solicitar solo aviso exacto, no reinstalar ni iniciar piloto. WAITING diagnóstico focalizado. [Evidencia](evidence/H0.12-e13-f3-pilot-real-candidate.md).

## 2026-12-06 — E13 corrección registro 0.7.1
Titular informa que no sucede nada. Defectos concretos de interfaz (aviso desplazado), respuesta vacía no explícita y filtro más restrictivo de popup propio corregidos; causa local no confirmada. Reconexión por alias existente sin borrar historial. Sin cambiar motor, permisos ni alcance piloto; CI pendiente.

## 2026-12-06 — E13 paquete correctivo 0.7.1
Run 47642414587/job 146059560827 success: 854 aserciones (7 nuevas). ZIP 71124 bytes, blob dd0badaae7253b6a661983a9e2c68093d8cd7471, fuentes y CRC verificados. Corrección de feedback/compatibilidad; causa local no confirmada. WAITING registro local antes de piloto. Sin nuevos permisos.

## 2026-12-06 — E13 0.7.2 protocolo y borradores
Registro parcial; seed no iniciada. Hipótesis null omitido Chromium, sentinelas string y fixture de frontera. Diagnósticos separados y persistencia automática local. V8 63+24; CI pendiente.

## 2026-12-06 — E13 paquete 0.7.2
Run 47643694095 primer intento timeout de Chromium previo a candidata; reejecución exacta job 146063903484 success, 859 aserciones (688+63+84+24). ZIP 72488 bytes, blob 0306cc5077f0aa0e16805699772be74ac795bdaf, fuente/CRC/directorio verificados. Protocolo sin null, borradores y diagnósticos; causa local no confirmada. Sin permisos nuevos ni modificación de límites. WAITING prueba local.

## 2026-12-06 — E13 primer envío piloto real positivo
Titular confirma seed 0.7.2 enviada, ninguna continuación. Avance respecto de rechazo previo, no R4 completo. WAITING estado/motivo del intento existente, sin repetición ni ZIP por hipótesis. [Evidencia](evidence/H0.12-e13-f3-pilot-real-candidate.md).

## 2026-12-06 — E13 veto de espera localizado
Informe local 0.7.2 confirma cierre observable positivo, DOM_CHANGED durante demora. Corrección 0.7.3 de alcance semántico, cambios visuales benignos y vetos materiales; CI pendiente. Sin ampliar permisos ni límites.

## 2026-12-06 — E13 paquete 0.7.3
Run 47645388164/job 146069024004 success: 872 aserciones (688+63+97+24). Corrección de vigilancia semántica, 13 nuevas comprobaciones. ZIP 75134 bytes, blob a4c50d735807c2b7a057019f760c7262e58f945a, fuente/CRC/directorio verificados. Sin nuevos permisos ni cambio de límites. WAITING aceptación local.

## 2026-12-06 — E13 dos continuaciones reales positivas
Titular confirma tres mensajes en chat de prueba; último marcador incorrecto por asistente, estado terminal final no acreditado. No repetir transporte positivo. Registro falso inactivo: eliminar dos vetos redundantes de active, mantener permiso real/identidad. Worker fixture 64 positivo; CI pendiente. Lección metodológica sobre restricciones propias.

## 2026-12-06 — E13 paquete focalizado 0.7.4
Run 47646881517 dos fallos de arranque Chromium en regresión MV3 anterior; 677 aserciones previas positivas, no CI integral. Worker específico 64/64 V8, engine/profiles/popup.js SHA idénticos a 0.7.3. Se publica parche focalizado 75250 bytes, blob b3e10f3416f8c3482a32b5dbdaf73c303b7d05ef, fuentes/CRC verificados. WAITING registro local únicamente, no repetir transporte positivo. [Evidencia](evidence/H0.12-e13-f3-pilot-real-candidate.md).

## 2026-12-06 — E13 corrección suspensión 0.7.5
Aviso suspensión reportado, flag concreto desconocido. Prueba pasiva acotada del documento en lugar de veto frozen; descarte real y falta de respuesta siguen bloqueados. Worker fixture 66 positivo. Sin despertar pestañas ni cambios de permisos. CI pendiente.

## 2026-12-06 — E13 paquete 0.7.5
Run 47648590067 timeout Chromium de regresión antigua. Reordenamiento sin omitir pruebas; run 47648726805/job 146079621157 success, 875 aserciones (677+66+97+24+11). ZIP 76542 bytes, blob c3febaec42e164bfcd685dc962552cfc6781d9a3, SHA/CRC verificados. Motor y permisos intactos. WAITING registro local, no repetir ciclo positivo.

## 2026-12-06 — E13 registro aceptado, nombres legibles
Titular confirma registro 0.7.5 positivo. Se implementa alias con espacios y tildes, validación común; 74+26 comprobaciones V8 positivas. No nueva versión instalable intermedia; agrupar en siguiente candidata multidestino configurable. READY preparación en fixture; piloto real ampliado pendiente de consentimiento.

## 2026-12-06 — E13 contrato de configuración multidestino
45 aserciones V8 positivas sobre política existente, configuración y alias independientes de identidad. Renombrado conserva estado/reserva; editar pausa; no transporte, permisos nuevos ni ZIP. Integración coordinador/DOM siguiente. READY. [Evidencia](evidence/H0.12-e13-f3-multidestination.md).

## 2026-12-06 — E13 coordinador multidestino fixture
Copia aislada por chat, demora/límite configurables, cancelación y renombrado; 74 worker V8 positivas. Pruebas específicas, DOM y UI pendientes; sin manifest ni ZIP. [Evidencia](evidence/H0.12-e13-f3-multidestination.md).

## 2026-12-06 — E13 suite DOM multidestino preparada
Se agrupan regresiones anteriores y nuevos recorridos aislados en CI; 74 worker V8 positivas, CI pendiente. Renombrado con contraste de identidad y recuperación explícita ante fallo parcial. Sin host real ni ZIP.

## 2026-12-06 — E13 interfaz mínima multidestino fixture
30 aserciones popup V8 positivas; UI de operación/configuración integrada solo en fixture. CI exacta y pruebas DOM/lifecycle pendientes. No manifest ni ZIP.

## 2026-12-06 — E13 CI multidestino inicial negativa
Run 47652172526/job 146090491487: regresiones previas positivas, DOM nuevo falla por null.limit al cerrar orden manual. Se corrige condición nula y veto durante pausa en curso; 74 worker V8 positivas; CI exacta pendiente. No ZIP.

## 2026-12-06 — E13 CI multidestino positiva y recuperación focalizada
Run 47652374298/job 146091128391 success, 215 de copia multidestino (74 worker+111 DOM+30 popup), 45 contrato; MV3 anterior 11. 87 worker V8 tras añadir fallos de storage/renombrado; nuevas carreras DOM pendientes de CI. Sin host real ni ZIP. [Evidencia](evidence/H0.12-e13-f3-multidestination.md).

## 2026-12-06 — E13 storage MV3 multidestino preparado
Harness propio, storage local/session reales y reinicio navegador, coordinador exacto con transporte simulado; CI pendiente. Sin permisos productivos ni host real.

## 2026-12-06 — E13 recuperación multidestino verificada
Run 47652748233/job 146092248385 success: 87 worker, 129 DOM, 30 popup; 1176 acumuladas. Carreras de pausa, fallo parcial de renombrado y pérdida aislada positivos. Run storage 47652874396 completed/success. WAITING. Sin host real ni ZIP.

## 2026-12-06 — E13 piloto multidestino aprobado y paquete 0.8.0
Titular aprueba 4/7 s y 1/2 continuaciones en dos descartables. Fuente fixture validada; guardia de alcance y slot de piloto, 97 worker + 30 popup V8, sin nuevos permisos; ZIP 82731 bytes, blob 66d0dd1938ef1f3f22d36427a544685ca21b16e0, CRC/directorio verificados. CI integral previa del fixture, no CI exacta de nueva guardia. WAITING prueba local. [Evidencia](evidence/H0.12-e13-f3-multidestination.md).

## 2026-12-06 — E13 piloto multidestino 0.8.0 positivo comunicado
Titular: «anduvo perfecto». Aceptación global reportada, sin conteos/estados desglosados; no repetir. F5 revisión de cierre local y alcance antes de uso general, remoto posterior. READY. [Evidencia](evidence/H0.12-e13-f3-multidestination.md).

## 2026-12-06 — E13 F5 panel local unificado en fixture
Revisión de brechas R1–R6, reutilización popup y layout 0.5.0 sin registro duplicado. Protocolo visible opt-in y tarjetas históricas/estado de sesión; 40 popup y 87 worker V8 positivas. CI pendiente; 0.8.0 intacta. [Evidencia](evidence/H0.12-e13-f5-local-release.md). READY.

## 2026-12-06 — F5 pausa accesible durante operación de panel
Se mantiene disponible pausa de tarjeta y global mientras controles ordinarios están bloqueados por una orden; se conserva estado disabled previo. 42 popup V8 positivas. CI pendiente, sin host real.

## 2026-12-06 — F5 panel validado y decisión de alcance
Run 47657630279/job 146107611076 falla en arranque Chromium de regresión anterior tras funcionales positivas. Run 47657757734/job 146108018199 success: 1208 acumuladas, 42 popup, 87 worker, 129 DOM, 20 storage MV3 multidestino. Motor idéntico 0.8.0. Preparación local convergente lista, WAITING consentimiento para uso personal local supervisado configurable fuera de piloto. Sin ZIP ni cambio de permisos. [Evidencia](evidence/H0.12-e13-f5-local-release.md).

## 2026-12-06 — F5 uso personal local aprobado y paquete 0.9.0
Titular aprueba configuración libre finita y uso supervisado. Motor y worker fixture intactos, sin permisos nuevos; 107 worker + 42 popup V8, CI base 1208 aserciones, sin CI exacta nueva. ZIP 89173 bytes, blob c80463c1fdcb69e09bc6560d6e0196ecae42b704, CRC/directorio verificados. WAITING aceptación focalizada. [Evidencia](evidence/H0.12-e13-f5-local-release.md).

## 2026-12-06 — F6 prioridad local, iPhone pausado
Titular pide novedades individual/general, gestión de destinos y pausa R5. Tarjetas Administrar reutilizan renombrado/retirada, 49 popup V8 positivas, CI pendiente. Contrato proyecto/sucesión siguiente; novedades sustantivas requieren alcance de lectura, avisos Windows permiso opcional pendiente. 0.9.0 intacta, aceptación F5 no comunicada. [Evidencia](evidence/H0.12-e13-f6-local-management.md). READY.

## 2026-12-06 — F6 reanudación y contrato de proyectos
Titular pide reanudar estados no READY y agrupar avances. Fixture: reanudación nueva sesión explícita, respuesta inicial única y recurrencia separada; 55 popup, 93 worker V8. Contrato puro proyecto/sucesión 21 pruebas. CI exacta y persistencia/UI de proyectos pendientes. Sin permisos nuevos, 0.9.0 intacta, iPhone pausado. READY.

## 2026-12-06 — F6 reanudación CI positiva, proyectos y novedades operativas
Run 47666607308/job 146135901420 success: 133 DOM (incluye WAITING/reinicio explícito/seed único/recurrencia/límite), 93 worker, 55 popup, 21 contrato, 20 storage MV3, regresiones. Se integra agrupación persistente local y proyección read-only de informes operativos individuales/generales; 61 popup, 105 worker, 21 contrato V8. CI exacta pendiente, sin host real, 0.9.0 intacta. READY sucesión.

## 2026-12-06 — F6 sucesión integrada
CI 47666951990 funcionales positivas, MV3 previo timeout de arranque; 65 popup y 117 worker V8 para reemplazo explícito, histórico y guardias. CI nueva pendiente, 0.9.0 intacta. READY avisos/cursor.

## 2026-12-06 — F6 avisos y revisión de novedades
71 popup y 129 worker V8; badge local sin permiso, avisos por detención y acuse de versión exacta; recuperación de sucesión tras fallo local. CI pendiente, no notificación nativa, no extracción. READY CI.

## 2026-12-06 — F6 reconexión y notificaciones
Titular aprueba permiso notifications opcional y prioriza reconexión. 77 popup y 143 worker V8. Recuperación mismo tab/documento con acceso vigente sin reenvío; avisos opt-in, dedup y revocación. CI y paquete pendientes. READY.

## 2026-12-06 — F6 candidata 0.10.0
CI exacta 47668696189 funcionales positivas (143 worker,77 popup,133 DOM,21 contrato); viejo MV3 falla arranque Chromium. Candidata con 163 worker + 77 popup V8, permiso notifications opcional aprobado, motor intacto. ZIP 122912 bytes, blob ac87e7852925c2fbaf0bb2294bd91822ca9313ec, CRC y directorio verificados. WAITING aceptación local focalizada.

## 2026-12-06 — F6 abrir pestaña existente
Titular pide enfocar chat existente. 151 worker, 77 popup fixture. Sin permisos nuevos ni cambios de sesión; 0.10.0 intacta. READY siguiente candidata.

## 2026-12-06 — F6 auditoría integral 0.10.0
Titular exige auditoría. ZIP relectura binaria completa, 7/7, CRC y central válidos; inventario A01–A30. Retirados vetos redundantes de atraso, guardado no pausa, estado huérfano/IPC corregido en fixture; 160 worker, 77 popup V8. Continuidad, CI y paquete pendientes. [Auditoría](audits/A-E13-010-restrictions.md). READY.

## 2026-12-06 — Contraste segunda auditoría
Revisión aportada por titular contrastada con código y docs Chrome; almacenamiento crítico junto con continuidad; editor y rendimiento riesgos a probar. Rechazados topes arbitrarios 70s/50/5s; alarmas versión-dependientes, host permissions no aprobadas. Sin código modificado ni borrado. READY.

## 2026-12-06 — F6 continuidad y almacenamiento
## Correcciones agrupadas: continuidad y almacenamiento — 2026-12-06
Base ba88f49d3d955005bd6874969fe83252829868c7. Run anterior 47684783351/job 146193751046: 160 worker, 77 popup, 139 DOM, 21 contrato, regresiones positivas; fallo antiguo MV3 DevToolsActivePort ENOENT, no CI integral. A01/A03: se elimina veto por mera duración del intervalo en hold y observación; se conserva reloj monotónico válido, diagnóstico GAP (2500 solo indicador no veto), identidad y preflight, observación de mutaciones, freeze/pagehide/offline, no READY sin cierre observable y reserva única. No se impone umbral 70s ni se modifica delay elegido. No se cambia guardia de Stop reaparición ni interacción humana en esta unidad. Nuevos escenarios DOM 3/60/180s durante generación y cuenta regresiva y freeze negativo, pendientes CI. A24: nueva proyección compactReport en módulo compartido, conserva todo campo semántico/entrega/captura, agrega conteos de eventos del buffer existente y último inventario sin botones; detalle live conserva trazas existentes. Persistencia por cambios semánticos, excluye historial diagnóstico del criterio de escritura; reserva ATTEMPTED y fin siguen escritos, error de storage conserva veto. Worker archive compacta nuevos informes, no migra ni borra los anteriores. Medición JSON sintético ASCII: 177044 → 314 bytes, reducción 99.82%; no extrapolar a todas las corridas ni a cuota total. Índice/journal aún crecen, falta indicador y estrategia de retención autorizada. 163 worker, 77 popup V8, sintaxis positiva. No pruebas reales ni nuevos permisos. CI nueva pendiente y candidata no publicada. READY.

## Validación de continuidad e identidad/reconexión — 2026-12-06
CI 47686278856/job 146198397230 checkout 362de1d143c3c14f543fb251eda4e877e116fbb4: 163 worker, 161 DOM (incluye gaps 3/60/180s y freeze), 77 popup, 21 contrato; regresiones funcionales positivas. Antiguo MV3 DevToolsActivePort ENOENT, CI integral no certificada. A04/A15/A20: misma identidad por ruta admitida y chat id, no igualdad literal query/hash/proyecto; todos los accesos siguen vinculados a frame/documentId/tab/token. Probe ejecutado en frame principal compara origen y chat id; comprobación explícita no cancela por respuesta lenta o acceso inconcluso; solo cancela al comprobar documento diferente, pestaña cerrada/descargada o chat diferente. En envío automático autorizado, probe espera respuesta efectiva de API sin veto 2,5s; no envía sin confirmación, no reintenta ni elimina cancelación durable, si API/worker pierde operación permanece incertidumbre. UI mantiene timeout de diagnóstico, no implica desconexión. Compactación idempotente. 172 worker/77 popup V8 positivos; escenarios nativos cambio query/route durante generación/cuenta agregados y CI pendiente. No ampliar host, no ejecución real, no borrar informes, no paquete nuevo. READY editor/UX/storage.

## Correcciones agrupadas: editor, intervención, identidad de entrega y UX — 2026-12-06
CI 47686504287 checkout eb2b6b28f0dba47cb620c1ba8966039674be537d, 172 worker, 165 DOM (query/fragmento y ruta proyecto), 77 popup, 21 contrato positivos; antiguo MV3 DevToolsActivePort ENOENT, no CI integral. A07/A12: textarea con setter nativo y evento input estándar, contenteditable conserva mecanismo existente y comparación exacta (sin normalización silenciosa ni paste/retry); pruebas nativas multilínea de textarea controlado y contenteditable añadidas, no se afirma compatibilidad ProseMirror real. Lease cancela por input/submit/Enter relevantes o controles del compositor/edición/regeneración/stop, no lectura/copia/clic genérico; mantiene mutaciones materiales y preflight. A17: sin máximo arbitrario de 120 para alias/proyecto, conserva nombre no vacío y printable. A22: latch de pestaña solo veta si job pertenece al chat actual o identidad desconocida, historial incierto de otro chat se preserva; conciliación no borra latch de otro chat. A28: reviewState consulta entregas pendientes y muestra Conciliar cuando no hay sesión habilitada; backend conserva revisión humana y rechazo de observación activa; distingue observación guardada de estado vivo. A24: indicador real getBytesInUse/QUOTA_BYTES sin retención destructiva. A26: retiradas cuatro ramas inalcanzables worker y acciones scan/calibrate/check del motor, sin habilitar borrado; conserva diagnóstico utilizado. Primera comprobación UI falló por literal histórico obsoleto de prueba, se actualizó expectativa al texto más preciso. 180 worker/81 popup V8, sintaxis positiva; casos DOM nuevos pendientes. No cambios a 0.10.0, no permisos nuevos, no publicación, no borrado real. READY revisión candidata.

## Cierre pendiente, marcador y rendimiento — 2026-12-06
Run 47687056637/job 146200853162 exacto 6f1f3eaca43f1d46dc04888eb341c6afc0002554: 180 worker, 176 DOM (setter y contenteditable multilínea, lectura/copia, intervención material), 81 popup, 21 contrato; antiguo MV3 no inició (DevToolsActivePort ENOENT, mensajes DBus), multidestino no se ejecutó. A05: marcador READY fresco, owner/turn/final paragraph correctos sin footer todavía, pasa a ESPERANDO CONTROL DE CIERRE sin plazo fijo; ningún envío hasta evidencia completa. En piloto, ausencia de marcador y cierre estructural fresco tras stop pasa a ESPERANDO MARCADOR O CIERRE, sin equiparar idle a final. Se conserva 2s como comprobación de estabilidad mínima, no plazo de expiración, y el timeout pre-clic de disponibilidad como retorno seguro NOT_SENT si el compositor todavía no ofrece control verificable; no rechazo si callback tarda pero control está listo. Reaparición Stop antes de evidencia final registra fase nueva y no cancela por sí sola; se conservan intervención, bloqueo, footer durante generación, autoría, nonces, lease y reserva. No se afirma Deep Research real. A10: recorrido iterativo exclusivamente del párrafo candidato, solo spans visibles/texto, corta si longitud excede la del marcador permitido, sin límites de profundidad/hijos ni extracción de cuerpos. A08/A24: inventario diagnóstico solo ante cambio de control o mutación relevante, check sin doble preflight en batch vacío, coalescencia de avisos. UI muestra causa de NO_ENVIADO. Nuevas pruebas DOM: footer ausente 3 minutos sin envío y posterior footer genuino, fragmentación, fases; pendiente CI. 181 worker/81 popup V8 positivas. A23: se separan suites CI en jobs independientes con fail-fast false para no perder prueba de storage por fallo anterior; startup DevTools 45s solo en fixtures de CI, no límite de extensión; no ocultar fallo. Sin cambio de permisos, sin retención destructiva, sin ZIP todavía. READY revisión final.

## Candidata agrupada 0.10.1 — 2026-12-06
CI exacta 47687529005 checkout e89f57aaff025dff983cc2f35be12554b6dca04a, success en los tres jobs: 146202346772 (181 worker,185 DOM,81 popup,21 contrato y regresiones), 146202346643 (20 MV3 storage/restart), 146202346893 (11 MV3 anterior). Los fallos de arranque anteriores no se ocultaron: jobs aislados y presupuesto de arranque de fixture permitieron ejecutar ambas pruebas, sin modificar aserciones. Candidata conserva engine exacto, profiles cambia únicamente ruta permitida, worker conserva registro de clic de notificaciones de 0.10.0 y usa icono equivalente como archivo y enfoca pestaña mediante openTarget; popup conserva confirmación de retirada de permiso y etiquetas, HTML con head/body, manifest nombre/descripción/iconos locales, misma lista de permisos y sin mínimo de navegador inventado. V8 candidata con ruta aislada: 201 worker (incluye 20 regresiones previas de configuración), 81 popup. Rutas, sintaxis y permisos contrastados. ZIP 11 archivos, 185996 bytes, CRC32 9943b9dc, blob 4f02df27a60ae8197442fed4431ffd3f94fcafb4; comprobación local byte a byte y directorio central. Se mantiene 0.10.0 intacta. No ejecución contra ChatGPT real, no ampliar extracción/host ni remoto, no eliminación de datos. Límites restantes justificados o abiertos: 2s estabilidad mínima no expiración; 8s disponibilidad pre-clic devuelve NOT_SENT si control ausente, no cancela cuando callback tarda y control válido; no garantía universal de cierre ni soporte ProseMirror/Deep Research; compactación nuevos informes no elimina crecimiento de índice ni historias viejas, indicador disponible, futura retención/exportación requiere consentimiento antes de eliminar; aún pueden existir casos de renderización/materiales ambiguos o falta de permiso tras reinicio. No afirmar auditoría dinámica exhaustiva ni todos los A01–A30 cerrados. WAITING aceptación real focalizada; no repetir pruebas anteriores.

## 2026-12-06 — Contraste de candidata externa 0.11.0
Auditoría estática y pruebas puras focalizadas: [A-E13-CLAUDE-011-comparison](audits/A-E13-CLAUDE-011-comparison.md). Mantener 0.10.1; estudiar gestión explícita de historial, adaptador de editor rico y agrupación de diagnóstico. No adoptar límites fijos, borrado automático por defecto ni regresiones de continuidad/identidad. No se publica código externo ni se altera producto, permisos o aceptación pendiente. STATE referencia auditoría. WAITING aceptación real focalizada de 0.10.1.

## 2026-12-06 — Candidata 0.11.0: gestión de historial
2026-12-06. Base b9d0b7cc32041760cacd69ad40402ea73714bdc7. Titular aprueba mejoras selectivas. Candidata separada experiments/edge-e13-local-candidate-0110/; 0.10.1 y ZIP intactos. Modelo CMF4.history y worker/panel: filtros chat/proyecto/fecha, estimación JSON UTF-8, exportación local JSON, selección explícita, referencias tab/latch/pilot job/source y entregas activas/inciertas protegidas. Borrado en dos fases: índice/cursor/journal en una escritura, luego claves job/report/cancel; fallo de limpieza permite finalizar explícitamente, revalida referencias e incertidumbre. No toca chats, permisos, sesiones ni historia legada. Sin retención automática. Pruebas V8: 26 aserciones modelo/worker (incluye cuota, eliminación interrumpida y reanudación), 201 regresiones worker, 81 popup anteriores; sintaxis cuatro scripts. Primer intento sin TextEncoder en V8 no llegó a persistir; se inyectó sustituto solo en fixture, navegador usa API nativa. Falta prueba de nuevos controles popup, concurrencia y MV3; no afirmar aceptación real. Siguiente: completar pruebas integradas, revisar retención opt-in y editor rico. Aceptación real 0.10.1 independiente, pendiente.

## Retención opt-in y editor rico — 2026-12-06
Candidata: retención por cantidad de informes elegida por titular desde panel, deshabilitada por defecto, sin máximo fijo; requiere confirmación, revocable y se aplica tras cierre de observación o reinicio, no al guardar. Protege registros y no continúa limpieza incompleta automáticamente. Worker usa mismo journal e indexTxn. Pruebas V8 35 historial (incluye dos eliminaciones concurrentes y retención), 97 panel (incluye confirmaciones, filtros, exportación, opt-in/revocación), 201 regresiones worker. Editor rico: se conserva setter y método primario, fallback paste sintético local solo si el editor enriquecido sigue vacío, identidad/control revalidados, sin foco ni portapapeles del SO, sin normalización, sin borrar texto parcial; se descarta execCommand por necesidad potencial de foco. Se agregan pruebas DOM nativas de exactitud y parcial a harness aislado fixture.invalid; CI nueva pendiente. No declarar probado en ChatGPT real. Se agrega job candidato independiente. No cambia manifest ni permisos, ni se instala o empaqueta aún.

## Contraste CI y corrección de fixture — 2026-12-06
Run 47690395714, checkout 92d8a8e90536c6b309be4af4363b6800b59f145b: tres jobs previos success (native-fixture y ambas suites MV3 anteriores), candidata job 146211300646 falla en aserción rich fallback exact text después de 201 worker,35 historia,97 popup positivos. Hipótesis contrastable: innerText de div con white-space normal colapsa espacios; el fixture positivo no tenía pre-wrap. Se explicita pre-wrap en editor que conserva formato, se mantiene caso negativo con white-space normal y añade diagnóstico sintético si falla. No se modifica la exactitud ni el motor. Se añade ensayo MV3 con storage real en extensión propia y transporte sintético, interrupción de remove y reanudación explícita después de reiniciar navegador, y protección de latch/pilot/entrega incierta. Nuevos ensayos pendientes de CI. No afirmar solución confirmada. La limpieza todavía puede fallar si cuota no permite journal; no borrar por fuera del protocolo. Titular pide botón manual Continuá al final de respuestas; se registra en AGENTS sin automatizar ni cambiar extensión.

## Cierre de candidata y paquete 0.11.0 — 2026-12-06
CI 47691039062 exacta 385d780ad6decce0cc6de005b89fe35717adba82: 5/5 jobs success. Candidata: 201 worker,35 history,97 popup,191 native DOM; MV3 historial 8 inicial +9 reinicio. Suites previas: native-fixture, MV3 11 y 20 positivas. Contraste rich pre-wrap, rechazo por colapso de espacios y parcial positivos en fixture, no validación de ProseMirror real. Código JS/HTML e iconos publicados idénticos a candidata CI; manifiesto actualizado 0.11.0, mínimo Chrome 106 documentado para documentId (https://developer.chrome.com/docs/extensions/reference/api/scripting y https://developer.chrome.com/docs/extensions/reference/api/runtime); Edge actualizado recomendado, sin certificación de todas las versiones. Permisos sin cambios, no se añade debounce diagnóstico (compactación semántica existente; no alterar persistencia crítica sin evidencia). README actualizado. Commit paquete 1339dbb0a9c93e501a1636558d26a97e49363035; releases/Chat-Monitor-0.11.0.zip, 200354 bytes, CRC32 484d3368, blob beb0ccff89f73aeaa66563f0edac7837dfe48c30. Relectura independiente del ZIP en GitHub: directorio central, CRC de las 11 entradas y comparación byte a byte 11/11 contra fuentes de publicación. Sintaxis JS positiva. Retención off por defecto; no tocar chats reales ni datos. No instalar por agente. Limitaciones: cuota llena puede impedir journal de limpieza, no recuperación destructiva por fuera del protocolo; editor y continuidad de ChatGPT real no certificados. Aceptación focalizada ahora sobre 0.11.0 en uso normal, no exigir instalación 0.10.1 por separado ni repetir pruebas previas. iPhone sigue diferido. WAITING titular actualiza misma carpeta y comunica resultado o incidencia concreta.

## 2026-12-06 — Auditoría de producto F7
audits/A-E13-011-product-ui-marker-review.md: auditoría estática publicada 0.11.0, 16 hallazgos y referencias UX, contrato propuesto CONTINUAR/INTERVENCION/FINALIZADO con compatibilidad y guardias, separación popup/panel y detalle, actividad/configuración, criterios de prueba. Sin modificación del release, permisos ni datos. READY prototipo reversible; aceptación 0.11.0 independiente.

# F7 — Contrato WAITING y navegación (candidata 0.12.0)
2026-12-06. Titular aprueba rediseño y solicita cuatro decisiones con WAITING temporal: primer WAITING 60s, segundo 300s, tercero intervención; CONTINUAR restaura demora habitual y reinicia racha. INTERVENCION inmediata y FINALIZADO detiene. WAITING antiguo no reintenta (su semántica era intervención); solo plantilla v2 exacta. Cuenta por sesión/chat, presupuesto autorizado vigente, sin ampliar cuota ni recuperar sesiones. Racha se actualiza al reservar siguiente orden tras informe válido y lease vivo; detector conserva nonce, autoría, cierre y estabilidad. Se conserva canonical READY/COMPLETED por compatibilidad, INTERVENCION nueva. No se certifica integración todavía. 
Navegación: la ruta anterior creaba pestaña ante ausencia de URL visible, aun cuando existía otra. Documentación Chrome: https://developer.chrome.com/docs/extensions/reference/api/tabs y https://developer.chrome.com/docs/extensions/develop/concepts/activeTab ; tabs/host permiten URL sensible, activeTab temporal. Se elimina creación implícita, se prioriza registro/URL visible, se permite enfocar ID de sesión registrado sin URL solo como navegación explícita no verificada, sin envío/rebinding. Abrir nueva requiere confirmNew explícito y acción separada. No solicitar permisos adicionales. Tras reinicio sin URL ni vínculo no se puede certificar identidad, requiere reconectar. 
Candidata separada de release. Tests puros y core ampliados, sintaxis V8; CI y pruebas DOM de WAITING pendientes, UI todavía sin integrar. No publicar ZIP. 

## Integración de interfaz — 2026-12-06
Candidata: monitor.html / monitor.css / monitor.js, dos modos popup y panel por query interna. Registro contextual, lista agrupada y filtrable, indicadores, pausa, detalle con mensaje limpio y protocolo v2 adjuntado al despacho, respuesta inicial, ajustes, menús de administración, actividad e historial/configuración; herramientas anteriores accesibles solo desde diagnóstico. Proyección distingue estado de agente, límite y último dato no vivo; snapshot usa una lectura del índice y consultas O(1) por chat, lista keyed preserva nodos y edición, operaciones por chat y pausa independiente. Tema claro/oscuro/sistema sin CDN. No nuevos permisos. 216 comprobaciones core V8 pasan, incluyendo política/legado/navegación/proyección y snapshot. Tests DOM WAITING y UI nativa añadidos, CI pendiente. No afirmar accesibilidad completa o aceptación real. La navegación a ID de registro sin URL muestra explícitamente identidad no verificada y no reenvía; sin vínculo o URL visible requiere reconexión o apertura nueva explícita. 

Revisión previa a CI: selección de destino durante una operación asíncrona conserva el borrador de otro chat; limpieza de seed solo si coincide chat y valor usado; reemplazo/retirada solo cierra el detalle correspondiente. Fixture DOM usa identidad por alias, no índice de orden. Corrección de encabezado responsivo y registro propio en snapshot. Prueba de carrera añadida; CI pendiente.

CI 47695495070: seis jobs previos/MV3 positivos; 216 core,35 historial,97 popup,212 DOM (WAITING incluido) y popup 380 positivo; fixture panel falla por elegir fila por índice. CI 47695600201: seis jobs previos/MV3 positivos, mismas 560 aserciones base, popup 5 y panel ancho 12 positivos; panel estrecho falla por intentar enfocar fila oculta cuando detalle ocupa la vista. Se ajusta prueba al foco de detalle, transición de foco/retorno accesible, restauración de foco al mover fila. Se añaden valores iniciales opt-in de nuevos chats (no reescribir existentes), temporizador estimado solo de presentación (no autoridad de envío), y envío único no exige ajustes automáticos ni seed válidos. Nuevas regresiones core positivas; CI pendiente.

## Cierre de candidata y publicación 0.12.0 — 2026-12-06
CI exacta 47695945283, checkout b82526f61e3feb1de5bd71517907a44bfcf7d833: 7/7 jobs success. 222 worker/proyección, 35 historial, 97 UI avanzada, 212 DOM del motor, 5 popup compacto, 14 panel ancho +14 panel estrecho, 17 MV3 historial (8 inicial/9 reinicio): 616 comprobaciones de candidata, más suites anteriores positivas. Dos resultados negativos de UI registrados arriba, corregidos sin suprimir pruebas. Confirmados en DOM sintético WAITING 60s/300s/tercero intervención, reinicio racha, pausa durante espera, compatibilidad v1, finalizado e intervención. Navegación comprobada en worker mock: enfocar chat existente y ventana, identificar por ruta/proyecto, no crear silenciosamente si no visible, enfocar registro sin URL con aviso, apertura nueva explícita. UI confirmada en Chromium sintético (selección, foco, borradores, concurrencia, defaults y retención). No inspección visual exhaustiva, lector de pantalla, zoom ni aceptación real; no afirmar conformidad WCAG. 
Paquete b8cc0eaabf0f8f95e81217fc52a5014bafbd02f5, releases/Chat-Monitor-0.12.0.zip, 253439 bytes, CRC32 be3119ad, blob b4774cd29bca6755214747c84ea370d768ce3176. ZIP releído de GitHub, directorio central y CRC de 14 entradas correctos, 14/14 byte a byte contra fuentes publicadas. JS/CSS/HTML e iconos idénticos a candidata validada; manifest conserva Chrome 106 previo y mismos permisos, README actualizado. Sin nueva extracción ni cambio de permisos ni datos. Límite de activeTab: si se perdió el vínculo de sesión y URL no visible no puede garantizarse localización del original; no se abre nuevo por defecto, reconectar manualmente o elegir apertura nueva. Cuenta regresiva estimada no es autoridad de envío; WAITING comparte presupuesto finito y no permite reintentos de cuota/error/bloqueo. Versión anterior preservada. Próxima aceptación focalizada en uso cotidiano de 0.12.0, especialmente Abrir chat en pestaña existente y el flujo de intervención. No exigir instalar 0.11.0 aparte. R5 diferido.

# F8 — Protocolo compacto y ajustes reportados por titular
2026-12-06. Base 6b122985a60106b929e321416b314777d9b1a11a. Titular solicita optimizar protocolo repetido, verificar AGENTS.md u otro archivo operativo y registrar reglas generales si faltan; recordatorio cada diez mensajes. También reportó popup demasiado estrecho/alto mediante captura y arranque durante generación tratado como error. No se descartan estos dos defectos por abrir línea independiente.
## Contrato
Conservar v2 wire y correlación nonce fresca por orden; no extraer cuerpos ni incorporar permisos nuevos. Plantilla completa al inicio de cada sesión nueva, con instrucción de verificar archivo operativo existente y actualizar solo apartado de reglas generales si ya tiene permiso; no crear archivo innecesario, no duplicar, no guardar nonce, no convertir ausencia de archivo/permiso en intervención. No afirmar que el agente guardó o verificó un archivo por haber enviado el mensaje; Chat Monitor no lee ni edita repositorios de otras conversaciones. Continuaciones 1–9 compactas, décima completa, luego cada diez; sin verificar archivo repetidamente. Exacto sufijo generado v1/v2 conocido se separa del mensaje, mensaje personalizado y seed se conservan. No usar marcador previo, no reenviar ante falta de señal. Compatibilidad v1 intacta, semántica WAITING 60/300/tercero intacta. Envío manual con seguimiento conserva protocolo completo. No iniciar con plantilla compacta sola. 
## Implementación y contraste
Candidata separada 0.12.1: profiles.sessionMessage(template,attempt), reconocimiento de tres envolventes v2, mismo protocolo de detección, worker compone al despachar seed/continuación. El contador es el intento autorizado por sesión, no mensajes humanos ni WAITING previos de otra sesión. Para “Continuá”, longitud JS del mensaje antes de sustituir nonce: 807 actual, 183 compacto, 1330 inicial con verificación opcional; reducción 77.3% en turnos compactos (no equivale a tokens facturados). Pruebas core ejecutadas en V8, 230 aserciones, y sintaxis; fixture DOM 11 continuaciones y WAITING compacto añadido, CI aún no lanzada. Primer intento de prueba tuvo colisión de nombre local boot en fixture, corregida antes de guardar. Sin ZIP nuevo, 0.12.0 preservada.
## Pendientes agrupados
Popup: corregir ancho efectivo (captura operador, no prueba de causa CSS), layout Chrome real; prueba de extensión unpacked o medición de viewport, no solo ventana file://. Arranque en generación: espera previa document-local, sin timeout arbitrario por duración de respuesta; distinguir WAITING v2, observar cierre/idle y controles, reservar autorización sin enviar hasta habilitación, pausa/identidad/documento/intervención material/cuota/bloqueo y sin reenvío incierto. Agrupar estas correcciones y protocolo, CI y publicación posterior. No requerir intervención antes de implementar fixture.

## Tolerancia de conexión — solicitud titular 2026-12-06
Contraste estático de release 0.12.0 y candidata 0.12.1: worker.boundedProbe usa timeout local 2500 ms en registro/reconexión y verifyTarget con bounded=true. reconnectTarget devuelve comprobación pendiente sin cambiar sesión ante timeout, pero verifyTarget colapsa fallos a null en otros flujos. pilotDue llama verifyTarget(t,false) y puede detener inmediatamente ante rechazo; engine registra gaps >2500 ms sin invalidar por duración; no hay timeout general de generación ni inactividad. SESSION_LOST surge al faltar coincidencia de capability storage.session (token, documento, pestaña, chat), no por cronómetro; PAGEHIDE/FREEZE/OFFLINE invalidan lease. Usuario pide aumentar a 30 min cualquier restricción temporal autoimpuesta que provoque pérdida prematura. Criterio para candidata agrupada: gracia de hasta 30 min ante comprobaciones transitorias no concluyentes, estado recuperando/conexión pendiente y revalidación del mismo documento y autorización, sin enviar mientras no verificado. No sostener una llamada MV3 abierta 30 min ni equiparar una consulta de 2.5 s a pérdida confirmada; distinguir timeout de destrucción/cambio real de documento, revocación, cancelación, sesión de navegador perdida y entrega incierta. No reactivar o reenviar automáticamente sin lease válido. No limitar generación a 30 min. Implementación pendiente, no afirmar modificación instalada. Añadir fixtures de recuperación transitoria y frontera 30 min, pausa y ausencia de duplicación, en la unidad F8 ya abierta.

2026-12-06 — Evaluación exploratoria F9: audits/A-E13-0121-approval-and-recovery-proposal.md. Se recomienda 30 min como aviso, no pérdida automática; solicitudes estructuradas, autorización predelegada y novedades independientes. Sin cambio de código, permisos ni nuevo alcance confirmado. F8 sigue READY.

2026-12-06 — Auditoría Antigravity 1.0.0: audits/A-E13-ANTIGRAVITY-100-comparison.md. ZIP íntegro, sintaxis JS positiva, 13 propiedades contrastadas con mocks y render sintético; intento MV3 aislado no concluyente. No se adopta ZIP ni cambian código/permisos. F8 READY, reutilización selectiva pendiente de aprobación.

## Incorporación selectiva aprobada — primera integración F8
Titular aprueba aprovechar mejoras Antigravity sin regresiones. Se mantiene motor y claves propios, sin copiar módulos externos ni incorporar permisos. Candidata 0.12.1: estilo oscuro inspirado en Antigravity, barra de progreso por sesión, alias sugerido del título accesible, popup con ancho intrínseco 440px y altura máxima 600px, scroll interno; panel y borradores intactos. Espera previa en el documento al iniciar piloto con generación visible, sin bloquear llamada de worker ni contar generación anterior; pausa y borrador/identidad conservados. Retirado timeout fijo de 8s del botón de envío; se espera mientras controles y texto sigan válidos. Recuperación parcial: comprobación transitoria fallida al vencer lease devuelve pending, conserva lease y reintenta comprobación cada 5s, solo antes de despacho; aviso a 30min sin cancelar. No recupera automáticamente lease destruido, offline/freeze material ni documento cambiado; no reintenta envío incierto. Pruebas V8 core positivas; fixtures DOM nuevos y CI pendiente. Panel lateral/host persistente no incorporados aún, necesitan contraste de permisos. Respaldo/proyectos/avisos sonoros pendientes. Sin ZIP nuevo.

## Segunda unidad compatible — proyectos y respaldo
CI 47702397992 de primera integración: candidata 230 core, 35 history, 97 popup legado, 251 native engine, popup 440 7, panel 1100 y 380 14+14, MV3 historial positivo. Se evita retener una llamada MV3 durante espera de botón Enviar devolviendo estado pendiente, el documento mantiene control de texto/identidad/pausa, sin plazo arbitrario. Reconexión descartada o probe de pestaña inconcluso no cancela por sí mismo. Gestión de proyecto permite mover y desvincular vínculo ordinario (sucesión histórica se conserva, no se borra por desvinculación). Respaldo de configuración exporta/importa preferencias y agrupación, no permisos, sesiones, historial ni defaults; preview y confirmación, conflictos se omiten, validación URL/chat y valores exactos, commit de prefs/proyectos conjunto. Nuevo diseño mantiene permisos y motor. No se incorpora licencia/código externo, panel lateral/sonidos y modularidad restante siguen pendientes. Nueva CI por ejecutar.

## Publicación agrupada 0.12.1 — 2026-12-06
CI exacta 47702680462, checkout 3ad761aca0f0d242126346e6a62347c63d4818c2: 9/9 jobs success. Candidata 239 core,35 history,97 popup avanzado,254 integración DOM motor,7 popup 440,14 panel 1100,14 panel 380,17 MV3 historial (8 inicial+9 reinicio): 677 comprobaciones. Primer CI 47702397992 también positiva en candidata. Confirmación sintética de espera previa mientras genera durante >30 min, cancelación antes de enviar, protocolo compacto y refresco décimo, recuperación de comprobación transitoria en lease original antes de despacho, aviso a 30 min sin cancelar, control de envío tardío sin llamada worker pendiente, backup con preview y no clamp, movimiento y desvinculación de agrupación ordinaria sin tocar sesiones. No se certifica recuperación de documento destruido, offline/freeze material ni popup nativo real; este se comprobó como documento Chromium con ancho intrínseco 440px y altura 600px. Conserva permisos, claves y motor propios; sin extracción nueva. ZIP releases/Chat-Monitor-0.12.1.zip, 267911 bytes, CRC32 7efcd430, blob 62ed41db7b7e313671034435139d88a9b92b12f0, commit paquete 6bd3fbbad160ad7d8200be5de281e2a4971b8d61. Relectura independiente: 14/14 entradas byte a byte contra fuentes publicadas, CRC local y central y directorio válidos. Manifest, JS/HTML/CSS e iconos idénticos a CI. LEEME actualizado. Aceptación real focalizada en 0.12.1, sin exigir 0.12.0 por separado. Pendientes independientes: investigar y contrastar panel lateral nativo Chrome/Edge, avisos sonoros opt-in, gestión de agrupaciones y modularidad incremental sin reescritura; host persistente requiere evaluación y autorización específica, no incorporar por esta aprobación. F9 centro decisiones sigue propuesta, sin extracción ni aprobación automática no autorizadas. iPhone diferido. READY para siguiente unidad independiente, aceptación operativa espera titular.

# F10 — Integración selectiva de Antigravity
2026-12-06. Base e93c930a277968dbffe1e4ae0272628e02b4247d. Titular solicita incorporar todas las mejoras compatibles; no incorporar regresiones, acceso host ni extracción. Fuentes oficiales: https://developer.chrome.com/docs/extensions/reference/api/sidePanel (Chrome114, open116 gesto del usuario), https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/sidebar (Edge); https://developer.chrome.com/docs/extensions/reference/api/offscreen (Chrome109, AUDIO_PLAYBACK cierra a 30s de inactividad, runtime único), https://developer.chrome.com/docs/extensions/reference/api/permissions (permiso opcional), https://developer.chrome.com/docs/extensions/reference/permissions-list (sidePanel y offscreen sin advertencia de acceso a sitios), https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/api-support (offscreen). 
Candidata 0.13.0 separada. Panel lateral reusa monitor y acciones, apertura por gesto directo y windowId preparado, fallback manual sin pestaña duplicada, sender exacto. Permiso sidePanel de UI no concede host; mantiene popup y mínimo previo, feature detection en código, no afirmar compatibilidad instalación antigua. offscreen opcional solicitado solo al activar sonido, audio sintetizado propio, sin red, captura ni texto de chat, deduplicación persistente, no reproducir avisos históricos al habilitar, test explícito y revocación. No utilizar como keepalive. Navegador puede bloquear sonido; estado y prueba visibles. No se solicita ningún permiso en la sesión real del titular. 
Gestión de proyectos: renombrar, archivar/restaurar agrupaciones desde configuración; no eliminar chats, registros, vínculos de sucesión ni detener sesiones. Backup preserva archivo de agrupación. Confirmación propia con cancelación inicial, fallback nativo; progreso y popup previos conservados. Modularidad incremental: audio separado, lectura de actividad en snapshot coherente en vez de N consultas. No refactor masivo del motor. engine.js idéntico al 0.12.1. Sin cambios host ni restricciones temporales ni límites de cantidad. F9 separado. CI nueva y prueba real de superficie lateral/offscreen pendientes; tests unitarios ejecutados en V8; no ZIP nuevo.

Primera CI 47704331389: 247 core,14 audio,35 historial,97 popup legado,254 DOM motor y popup 440 (8) positivos; panel ancho falla por fixture que cierra dialog mediante close() y no resuelve a tiempo en headless. No se omite prueba: confirmación resuelve por submit/cancel real, se añade caso cancelar sin despacho. Se corrige disponibilidad de audio antes de conceder permiso opcional (API puede no estar expuesta), y aislamiento de errores de avisos nativos/sonoros. Añadido fixture MV3 real con manifiesto candidato, origen aislado, getOptions de sidePanel, solicitud opcional con gesto CDP de página propia, documento offscreen/reproducción confirmada por play() y revocación. No prueba visual del panel nativo ni audición humana. CI nueva pendiente.

CI 47704501322: 11/12 jobs positivos, candidata completa 247 core,14 audio,35 historial,97 popup legado,254 DOM motor,8 popup,15+15 panel,16 lateral en documento,17 MV3 historial. Único fallo: fixture MV3 UI timeout durante preparación antes de observar resultado (se hizo clic inmediatamente después de Page.navigate sin esperar booted). Se incorpora espera del estado listo y diagnóstico por fase, sin cambiar producto ni omitir prueba. No atribuir el timeout a la API hasta observar resultado.

CI 47704642737: fixture real llegó a getOptions y opt-in offscreen, pero falló la comprobación de reproducción. Diagnóstico anterior insuficiente. Se limita receptor de audio al emisor de la propia extensión sin tab ni documentId (worker, no páginas), admitiendo URL de origen propio en lugar de presumir una representación concreta de URL del worker. Se devuelve causa categórica de rechazo play() y se añade diagnóstico en fixture. Sin cambiar política del navegador ni conceder permisos externos. Próxima CI debe confirmar reproducción o documentar bloqueo.

CI 47704754778: tras ajuste de sender, el fixture real informó result.status=REPRODUCCIÓN INICIADA y audioStatus enabled=true,lastError vacío, pero la aserción textual reportó fallo con valor aparentemente idéntico (codepoints inspeccionados coinciden; causa no confirmada). No se declara suite positiva. Se añade resultado booleano played derivado exclusivamente del ACK de play() y prueba de ese contrato más estado sin error; no se altera ejecución ni política. Falta comprobar documento único, desactivación y revocación al completar fixture.

## Cierre y publicación 0.13.0 — 2026-12-06
CI exacta 47704881275, checkout a6ef99677c6f197f64b090baee73f9fedb3a3827: 12/12 jobs success, 727 comprobaciones de candidata (247 core,14 audio,35 historial,97 UI avanzada,254 integración DOM motor,8 popup 440,15 panel ancho,15 estrecho,16 lateral simulado,17 MV3 historial,9 MV3 manifiesto/audio). En extensión unpacked Chromium aislada, manifiesto side_panel, ausencia inicial de permiso offscreen, concesión opcional por gesto explícito de página propia, habilitación, ACK real de play(), documento único, deshabilitación y revocación positivas. No audición humana ni apertura visual nativa probada; UI lateral se comprobó como documento Chromium. Correcciones intermedias y negativos registrados arriba. Se añade confirmación booleana de reproducción, sin cambiar política del navegador. engine.js conserva exactamente blob cada3fce1f4f5ca414b08a53af66a2586c6a52df de release 0.12.1. Sin límites nuevos, host, captura de contenido o extracción; nuevos permisos únicamente sidePanel para UI y offscreen opcional al habilitar sonido. Archivar agrupación reversible, no borra chats ni historial ni altera sesiones. El refactor fue incremental: módulo audio separado y lectura de actividad conjunta, no reescritura. No se copia código externo. ZIP releases/Chat-Monitor-0.13.0.zip, 281519 bytes, CRC32 9d2a7a15, blob 5084b4e9231215053744532a4fb47d78aec7841f, commit paquete c47d4109e423a43cad50135de3eb78649a08b4ad. Límite de llamadas interrumpió ensamblado tras crear árbol; se verificó HEAD y blob y completó commit sin sobrescritura. Relectura independiente 17/17 archivos byte a byte contra fuentes publicadas y CRC local/central/directorio válidos. Fuentes y manifest idénticos a CI, LEEME actualizado. Aceptación real focalizada solo sobre 0.13.0; no exigir versiones anteriores por separado. Incorporación selectiva compatible concluida para alcance aprobado. Descubrimiento sin permiso host solo usa URL/título ya accesibles y registro explícito; acceso persistente global al origen, contenido de respuestas y aprobaciones automáticas requieren evaluación/autorización específicas (F9 propuesta), no incorporados. Presupuesto temporal opcional no implementado: no hay necesidad operativa confirmada y se evita agregar otra condición de corte. Modularización integral no justificada por evidencia ni requerida para uso, conservar motor probado. R5 diferido. WAITING: titular instala y contrasta popup, apertura existente, panel lateral y prueba de sonido en su equipo; reporta incidencias concretas.

# F11 — Atajo de retorno al panel
2026-12-06. Base 01232c0ab0d742310aeaee22504646c3a95ef981. Titular informa "viene funcionando bien hasta ahora" respecto de 0.13.0; aceptación operativa inicial favorable reportada, no prueba desglosada de todas las funciones ni certificación universal. No exigir repetir ensayos. Solicita atajo rápido para regresar al panel y pregunta próximo avance.
Fuente: https://developer.chrome.com/docs/extensions/reference/api/commands y https://developer.chrome.com/docs/extensions/reference/api/runtime#method-getContexts ; https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/api-support . Commands nativo, sugerencia Ctrl+Shift+Y reasignable (posible conflicto); no global por defecto ni escucha de teclado de página. Candidata 0.13.1 separada, mismo motor y permisos de 0.13.0. Una ruta serializada de worker para popup, lateral y comando: busca contextos TAB propios por URL exacta (si API existe) y pestañas visibles con URL exacta, enfoca ventana, crea solo si no encuentra y consulta no falló. No activa un chat, no inyecta ni envía; no usa acceso activeTab incidental. No cierra pestañas. Fallback sin getContexts limitado a URLs visibles. Muestra atajo actual en Configuración. Pruebas core 253 positivas en V8: foco, contextos con URL oculta, fallo consulta sin duplicar, concurrencia y comando ajeno. CI nueva pendiente; registro real del comando en fixture MV3 añadido. No afirma pulsación física ni ausencia universal de duplicados en versiones que ocultan URL propia.
Próxima dirección propuesta: F9 centro de decisiones y novedades, comenzar por verificar transporte autorizado de payload mínimo, contrato y prototipo sintético; no ampliar extracción ni autoaprobación sin autorización. Recuperación persistente host separada; R5 sigue diferido. No publicar hasta CI.

# F11 — Publicación 0.13.1

## Cierre 0.13.1 — 2026-12-06
CI 47708406099: 15/15 jobs success, candidata 253 core,14 audio,35 history,97 popup,254 DOM,8 popup 440,15+15 panel,16 lateral,10 MV3 UI y MV3 history positivo. El manifiesto agrega commands, sin permisos nuevos; engine blob cada3fce1f4f5ca414b08a53af66a2586c6a52df conserva 0.13.0. ZIP releases/Chat-Monitor-0.13.1.zip, 284102 bytes, CRC32 098f0704, blob 55bd050212e26935f27dc9af8718d52ff3664db9, commit de paquete 37d0b3de55e85dff072d09597a9beb9e34edc748. Fetch binario directo del blob fue rechazado por conector UTF-8; se recuperó por path base64 en commit aún no publicado, se verificaron CRC local y central, EOCD y 17/17 entradas byte a byte contra fuentes publicadas, y se avanzó main sin force. Aceptación operativa del atajo pendiente, no se afirma pulsación física. No tocar 0.13.0. F9 y F12 independientes.

# F12 — Relevo de chats
Titular solicita continuar en conversación nueva del mismo proyecto cuando se agota longitud. Evaluación inicial y contrato en evidence/H0.12-e13-f12-project-handoff.md: reutilizar sucesión existente, comprobar proyecto nativo (agrupación local insuficiente), priorizar nuevo chat en misma pestaña, no copiar transcript, conservar presupuesto restante y checkpoint GitHub. No hay automatización real implementada ni autorización adicional verificada. No confundir longitud con cuota. F9 sigue abierto; agrupar fixtures compatibles. 

# F12/F9 — Contratos aislados agrupados

## Contraste agrupado F12/F9 — 2026-12-06
Base ef9e476014fcc34b7545c83391543ac5f6873e99. Fixture puro experiments/e13-handoff-decisions-fixture/model.cjs y test.cjs, sin APIs ni ejecución host. 99 aserciones positivas ejecutadas en V8 mediante las mismas funciones que se serializan en el test reproducible `node experiments/e13-handoff-decisions-fixture/test.cjs`. Relevo: identidad nativa suministrada como evidencia externa (no se deduce de agrupación), checkpoint verificado, origen detenido, opt-in o gesto explícito, reserva exclusiva, intención persistible antes de crear/seed, borrador sin ID de chat, nuevo documento, nonce fresco, acuse correlacionado y registro, presupuesto decrementado una sola vez por intento reservado, misma tarjeta e historial. JSON round-trip simula reinicio, no acredita atomicidad MV3 real. Rechaza cuota, gate nativo, generación, entrega incierta, proyecto equivocado, checkpoint no verificado, falta de permiso, señal no establecida, duplicado y cancelación posterior a efecto incierto. Acuse puede conciliar operación ya enviada aun con pausa, nunca ordena nuevo envío. F9 comparte exclusión por tarjeta; no modifica marcador wire ni producto. No se ha ejecutado Chromium, no hay prueba de selector, permisos, entrega ni persistencia real. Autoevaluación: criterio de contrato sintético satisfecho; sigue pendiente reconciliación de cancelación con borrador abandonado y fallo de commit de storage, pruebas nativas aisladas y ruta asistida. No ampliar scope.

F9: comparación transporte manual / canal privado voluntario / plugin / DOM, contrato de intervención y noticias probado en mismo fixture. Sin autorización adicional ni extracción. Priorizar entrada asistida y políticas de delegación del proyecto, luego canal privado si se valida. No se crea versión nueva ni se toca 0.13.1.

## F9/F12 — Reutilización de STATE.json público y proyección de solicitudes
2026-12-06, base b478e7e3f5c17fb2c9e4090a4092cd1e511508da. Alternativa adicional más simple para investigaciones cuyos agentes ya publican estado operativo no sensible en repos públicos: leer únicamente STATE.json existente, por repo/ref vinculados localmente a tarjeta. No escribir nuevos datos públicos, no inferir que waiting equivale a intervención crítica ni que next_action es una orden o aprobación. Informar estado, tarea, último cambio y próxima acción como datos de repo; fuente y revisión visibles, separar del estado vivo. Consultas REST públicas sin token: https://docs.github.com/en/rest/repos/contents y https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api (60/h por IP sin autenticar); agrupar por repo, ajustar frecuencia a presupuesto global y respetar Retry-After/rate limits, no prometer frescura inmediata. 304 no consume cuota solo bajo las condiciones documentadas de autenticación: https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api. Fetch cross-origin en extensión requiere evaluar permiso host opcional limitado a API GitHub, https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions y https://developer.chrome.com/docs/extensions/develop/security-privacy/stay-secure; no se modifica ni concede aquí. Privados requieren canal autenticado separado; no pedir token ni publicar información de chat. No utilizar este mecanismo para enviar aprobación sin correlación/consentimiento: la publicación pública no acredita autoridad. Si varios hilos comparten repo, estado de repo no demuestra identidad del chat ni de la unidad; vinculación local explícita y futuras claves de tarea/línea para decisiones específicas. 
Fixture experiments/e13-handoff-decisions-fixture/projection.cjs y test-projection.cjs: 23 aserciones V8 positivas, deduplicación por revisión, invalidación de caché de otra tarjeta, 304 sin base, cuota/fallo y conservación de último snapshot, origen/ref/path exactos, opt-in, dato no interpretado como autorización; vista de solicitudes de chat/turno previo pasa a histórico por revisar y deshabilita acciones, conserva acuses; pausa u operación bloquean acción. Aplicación de proyección pura al STATE.json real de ESTE repo (obtenido por conector a base fijada, sin fetch directo de extensión): OBSERVED, estado ready y tarea H0.12.E13.F12.F9.ASSISTED.FIXTURE. No acredita transporte navegador, actualización periódica, privacidad de repos ajenos ni escritura. Limitación: la proyección no persiste invalidación ni resuelve solicitud de antecesor; decisión vigente debe vincularse de nuevo al sucesor. Próxima unidad: UI asistida local y prueba de persistencia aislada, incluyendo estado de repo en panel como lectura separada, sin pedir permiso GitHub todavía.

## F12/F9 — Prototipo asistido local, journal y vista — 2026-12-06
Base ef77871320fe9c33eec6bb70650c51118bdf93d0. experiments/e13-handoff-decisions-fixture/assisted.js, assisted.html, assisted-ui.js y test-assisted.cjs. Contrato independiente de host: ruta sintética de proyecto explícita (solo forma g/.../c/... ya conocida, no verifica membresía nativa), alias lógico estable, revisión y checkpoint, importación manual de solicitud/snapshot, preparación y confirmación manual de sucesor registrado y primer mensaje recibido, presupuesto decrementado una sola vez, archivo de solicitudes de chat/turno previo, decisión con preview exacto, intención registrada antes de entrega manual, conciliación no automática, cancelación solo si operador confirma ausencia de efectos, pausa. No extrae ni despacha, no accede a ChatGPT, ni GitHub desde la página. UI HTML con Web Locks/localStorage en localhost, sin dependencia externa; solo identidades sintéticas. Journal exclusivo por clave con revisión y relectura, error de escritura no confirma, acuse perdido obliga a releer. 60 aserciones ejecutadas en V8 (misma función serializada a test-assisted.cjs) incluyendo dos vistas concurrentes, reinicio por relectura, error antes de escritura, acuse perdido tras escritura, dedupe y presupuesto, proyecto distinto, historial e invalidación de turno. No se ha comprobado todavía UI real Chromium ni almacenamiento Web Locks real; no se sustituye journal del worker por localStorage. Reutilización contrastada por lectura del release 0.13.1: replaceProjectChat guarda prefs/proyectos juntos y revoca autoridad vieja primero, inheritedSettings copia límite completo, no conserva alias lógico ni restante; adaptar ese camino tras fixture, no duplicar motor. No se usa el modelo simulado para probar autorización. Límite: el fixture asistido confía en confirmación humana explícita, no prueba envío ni checkpoint real; el relevo asistido de chat nuevo se registra tras recepción manual, no es creación automática. No integra aún con motor 0.13.1. Próxima unidad: probar HTML en Chromium aislado con dos vistas y reload, reutilizar tests de sucesión del worker, y resolver cache de proyección entre bindings antes de candidata. No nuevo permiso, ZIP ni cambios de release.

### Corrección previa a prueba nativa
Detectado por revisión del prototipo: la reserva del seed de relevo ocurría al registrar el sucesor, no antes del primer mensaje manual. Añadida fase manual-seed-uncertain, cargo de presupuesto antes del efecto, conciliación posterior sin segundo cargo y veto de cancelación si efecto incierto. El prototipo sigue sin emitir mensajes. Corregida también proyección de snapshot: un fallo de red/origen no puede mostrar caché de otra tarjeta/repo/ref, opt-out limpia proyección. Pruebas ampliadas; pendiente ejecución exacta en CI. El entorno local no resolvió github.com para descargar fuentes; se prepara suite Chromium CDP con servidor loopback y dos páginas reales, carrera de revisión, reload, proyecto distinto, sucesor, intervención y estado informativo, más regresiones de modelos anteriores. Workflow independiente sin permisos ni secretos, no toca CI de releases. No afirmar resultado native ni total de aserciones nuevas hasta comprobar ejecución.

## F12/F9 — Primer contraste CI y candidata asistida 0.14.0
Run 47711950352, checkout e2b657688ae42e51f5a41f3be8f92524505baf9d, 99 + 28 + 72 = 199 aserciones de contrato positivas. Único fallo: Timeout DevTools antes de ejecutar UI; stderr no capturado, causa exacta no confirmada. Se usa perfil separado, flags de arranque ya contrastados en CI MV3, espera de arranque de fixture de 45s, stderr acotado. No cambia producto ni aserciones native. Se prepara candidata separada 0.14.0 a partir de 0.13.1 (sin ZIP ni nuevos permisos). Reutiliza replaceProjectChat con keepAlias explícito, compara rutas de proyecto cuando ambas contienen segmento nativo, mueve autoridad al alias anterior y mantiene historial. El reemplazo ordinario existente queda disponible sin nuevas restricciones. Mismo nombre no demuestra creación automática ni verificación de membresía más allá de rutas visibles; exige sucesor ya registrado y confirmación. Para F9 se añade respuesta manual exacta con vista previa y envío único explícito por sendTarget existente, sin modificar recurrencia ni autoaprobar, sin recuperar contenido. Se limpia el borrador al cambiar de chat. Presupuesto de piloto existente cuenta continuaciones aparte del seed; no se transfiere automáticamente ni se reinicia sesión en este paso, pendiente diseñar equivalencia con journal de relevo. No se traslada modelo sintético a producción ni se amplían permisos. Nuevas pruebas de worker/UI preparadas, CI exacta pendiente. Sin pruebas reales contra ChatGPT.

## 0.14.0 — Publicación asistida verificada
Run 47712399661, checkout ae943e3cf2477320280303973f744a85902d689d: 16/16 jobs success. Candidata 0140: 259 core, 14 audio, 35 history, 97 popup, 254 native, 8+17+17+18 UI = 719 aserciones. Motor idéntico a 0.13.1. Run separado 47712399755: 99+28+72=199 contratos positivos, Chromium inició pero falló boot segunda vista; causa no confirmada, no se declara éxito de persistencia real del prototipo. No se incluye ese prototipo en extensión; su fallo no invalida suites de producto. Se acepta cierre parcial de 0140 por autoevaluación, no cumplimiento de automatización completa. Paquete releases/Chat-Monitor-0.14.0.zip, blob 181759a3b8c79094b700919824ee57b6df88c808, 284654 bytes, CRC32 3cffd2a1, 17/17 contenidos verificados por relectura base64 del commit a6769529b4fcd8237d91f0066abc75ff28912793 contra fuentes release, CRC por entrada y directorio central/EOCD. LEEME actualizado, archivos ejecutables idénticos a CI. Publicado sin force, permisos sin cambios. Relevo asistido conserva alias, exige sucesor registrado y rutas compatibles, no reinicia piloto. Respuesta asistida explícita no cambia recurrencia. Aceptación real focalizada pendiente, no exigir repetir pruebas antiguas. No hay creación automática, transferencia automática del saldo, extracción de solicitudes ni autoaprobación. El piloto cuenta seed aparte de continuaciones; saldo de sesión anterior = limit-attempt cuando journal válido y entrega reconciliada. Reusar saldo no implica iniciar nuevo seed gratis. Próximo: contrastar modo de continuación desde sucesor ya iniciado sin doble seed, diseño de transferencia del saldo y alternativa de delegación durable/canal voluntario; no ampliar host o permisos. Para prototipo separado, diagnóstico de boot y página foreground/locks, no reiterar pruebas sin información nueva. No bloquear uso de versión publicada por fixture que no se distribuye. R5 diferido.

## F12/F9 — Presupuesto interoperable y canal voluntario (2026-12-06)
Base dd7509a1a95ad0ed016ba60d88b1841352491bf3. Lectura del worker/engine 0.14.0: startPilot siempre envía seed intento 0; pilotReservation debita intentos de continuación antes de efecto; goodPilotReport y pilotEvent requieren correlación y lease del propio documento; no se puede adoptar un marcador preexistente como prueba de un envío propio. No modificar validAuto para permitir cero en todos los pilotos: si queda un mensaje, usar envío único supervisado ya existente; si quedan dos o más, reservar saldo y lanzar nuevo piloto con límite restante menos uno, contabilizando ese mensaje inicial como siguiente continuación distinta (no repetir bootstrap manual). Si R=limit-attempt, B=0/1 bootstrap manual explícito, saldo=R-B; 0 no autoriza nuevo envío automático, 1 envío único, >=2 seed de seguimiento + saldo-1 continuaciones. Un nuevo ciclo autorizado por usuario es distinto de transferir saldo. Reserva previa de todo saldo con ID/turno/checkpoint, conciliación: solo restaura si se demuestra ausencia de efecto; no volver a usar token antiguo ni aceptar marcador sin correlación. El modelo es sintético, no integra dispatch ni mide efectos reales. 
F9: OpenAI Terms https://platform.openai.com/policies/terms-of-use/ siguen restringiendo extracción programática de salida. Canal voluntario candidato: repo GitHub privado dedicado, separado de repos públicos, agente publica solo petición explícita y metadatos necesarios con autorización de escritura existente; lector de extensión requeriría acceso de solo lectura por recurso, revocable (fine-grained PAT o GitHub App: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens); permiso opcional por origen API GitHub si corresponde https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions . No crear repo, token, permiso ni escribir datos privados; no asumir que GitHub plugin del agente puede escribir en ese repo antes de validar. Alternativa sin token nuevo: estado público ya existente, únicamente informativo; no usar como cola privada ni decisión. Un contrato de autorización durable en AGENTS de cada investigación elimina solicitudes ya delegadas de rutina; el titular debe definir categorías/alcance antes de modificar repos ajenos. No confundir política de avisos con autoridad. La recepción de una solicitud exige fuente privada autorizada verificada independientemente, identidad lógica de línea, chat/turno/checkpoint y dedupe; contenido externo no ejecutable. Etiqueta normal no concede permiso: regla específica vigente y operación verificada, sin consecuencias fuera de contrato ni gate nativo. Resultado already-delegated no despacha por sí mismo.
68 aserciones ejecutadas V8 de experiments/e13-handoff-decisions-fixture/budget-transport.cjs/test-budget-transport.cjs: aritmética, seed contabilizado, reserva/reinicio/acuse, restauración solo sin efecto, canal errado/no privado, petición obsoleta, duplicados, delegación revocada/crítica y no autoenvío. Autoevaluación: contrato aislado satisface criterio de tarea; falta adapter real, registro durable y UX de integración. No probar host real, no modificar release 0.14.0. Próxima unidad: integrar proyección del saldo y recepción voluntaria manual con identidad local; preparar candidato de transferencia asistida sobre worker con reserva atómica y elección de modo sin alterar sesiones existentes. Canal privado automatizado y creación nativa automática requieren autorización aplicable y decisión de infraestructura.

## F12 — Adapter de saldo candidato 0.15.0 (no publicado)
Base ec912dd925028e63155d1415e96cf4aed3a0cbc2. Se conserva reemplazo ordinario y relevo 0.14.0. Opción independiente explícita Relevar transfiriendo saldo exige sucesor registrado mismo proyecto, sin piloto previo del sucesor, checkpoint y bootstrap único confirmados por operador; deriva limit-attempt-1 del journal viejo conciliado; prefs guardan receipt junto a sucesión. Botón Continuar con saldo transferido usa siguiente mensaje habitual, no texto bootstrap. Saldo 1 usa sendTarget existente; >=2 startPilot existente limit=saldo-1 y sin seedText alternativo. Se valida ID/destino/saldo y se reserva receipt en misma operación storage que reserva job/pilot/latch, no antes del preflight del worker; receipt reservado no se reutiliza. No auto inicio ni nueva extracción/permiso. Límite: receipt queda reservado si resultado incierto, conciliación y restauración tras NOT_SENT no implementadas todavía, no confundir con saldo recuperado. Nuevo ciclo independiente explícito sigue posible; no prohibir funciones previas. No se modifica engine. Datos de prueba sintéticos, nueva CI preparada, no ejecutar host real ni publicar aún. Pruebas de integración añadidas para sucesión con saldo, arranque computado, receipt y duplicado; revisar casos saldo 1, 0, fallos storage, concurrencia y siguiente relevo antes de publicar. F9 contrato anterior sin cambios; no introducir automatización de aprobaciones sin canal autorizado.

## F12 — Incidencia real: nuevo chat en misma pestaña (2026-12-06)
Titular informa que 0.14.0 (última publicada) devuelve DESTINO DUPLICADO al crear chat nuevo en misma pestaña, reconexión exige original y necesita pestaña nueva. Causa confirmada por lectura: registerTarget consideraba duplicado t.tabId===entry.tabId aun con chat distinto; reconnectTarget preserva identidad anterior y no sustituye. No es falta de permiso ni identidad duplicada real. CI previa 0.15.0 base 3478ed0787e3228c8fd4235815d4f921526f011d, run 47720128516, 17/17 jobs success, candidata 269+14+35+97+254+8+17+17+18=729 aserciones; saldo todavía no publicado. Corrección en misma candidata: comparar duplicado por chat, tras verificar nuevo documento/chat positivo cancelar piloto antiguo y desvincular solo binding session obsoleto; conservar prefs e informes/latches viejos, permitir registro nuevo con alias distinto; no desconectar por timeout. Revalidación de mismo alias conserva campos extras del receipt (antes se perdían). Nuevo control popup Relevar «alias» si snapshot muestra anterior en misma pestaña y chat nuevo aún no registrado; confirmar mismo proyecto nativo y checkpoint, registro temporal y sustitución por replaceProjectChat existente; no inicio ni envío. Si segunda etapa falla, informar que sucesor registrado y permitir completar desde Administrar. Permitir relevo explícito de chats sin grupo local si ambos tienen ruta del mismo proyecto nativo, sin crear grupo local implícito (historia de informes permanece; no hay enlace de proyecto local en ese caso). Reemplazo ordinario y verdadera duplicidad intactos. No relajar conciliación pendiente; no transferir saldo automáticamente desde control rápido todavía. Pruebas core añadidas para misma pestaña, rechazo de alias viejo, conservación prefs, relevo sin grupo, navegación repetida y duplicado real. Pendiente CI exacta y prueba real focalizada. No se publica sin contrastar; F9 en paralelo sigue canal privado pendiente.

CI exacta c48eca4 run 47723372649: 17/17 jobs success; candidata 278+14+35+97+254+8+17+17+18=738 aserciones. Relevo mismo tab y duplicidad real aprobados en core. Se añaden casos específicos popup (oferta, cancelar, registro seguido de sustitución sin envío), segundo cambio con documentId idéntico y reconexión conserva receipt; nueva CI pendiente. No se modifica código productivo en este commit. Aceptación real pendiente.

## 0.15.0 — Publicación de corrección de misma pestaña y saldo asistido
Run 47723511172, checkout f5717896bdedcfd8c186d12b76d46d644051e733: 17/17 jobs success. Candidata: 279 core +14 audio +35 history +97 popup +254 DOM +12 popup layout +17 panel amplio +17 panel estrecho +18 lateral =743 aserciones. Pruebas nuevas: reuso misma pestaña con documento distinto e idéntico (SPA), no duplicar mismo chat, retirar solo binding obsoleto, conservar prefs, relevar alias, conservar receipt al reconectar, popup ofrece sucesor, cancelación, secuencia registro/reemplazo sin envío. Saldo asistido probado para caso 5-2-1 y reserva durable con job, no auto inicio ni reuso. No se acredita aceptación del navegador del titular, creación automática, extracción de solicitudes ni autoaprobación. Relevo rápido conserva alias y ajustes; transferencia de saldo es opción separada en Administrar tras registrar sucesor, no automática. Saldo reservado en caso incierto no se restaura automáticamente; quedan casos límite 0/1, conciliación de fallo y siguiente relevo por contrastar. Historial no eliminado, no nuevos permisos ni bloqueo por pestaña distinta. ZIP releases/Chat-Monitor-0.15.0.zip, blob ba68a59a2647b5272af7aea82bdddd8d1099a16f, 292251 bytes, CRC32 5ec9d3a0, 17/17 entradas byte por byte contra fuentes release, CRC local y directorio central/EOCD comprobados mediante relectura base64 del commit 9c5890f73b1e0571cd72b4cd353833df361af587; LEEME actualizado. Publicado sin force. Autoevaluación: cierre parcial de producto y corrección reportada, aceptación real focalizada pendiente. No exigir ensayo de versiones anteriores. Próximo: F12 completar recuperación de saldo/continuidad y F9 decisión de infraestructura para canal voluntario; no bloquear corrección entregada ni ampliar permisos. R5 diferido.

## F7 — Aclaración titular y coherencia WAITING (2026-12-06)
Titular especifica reconsulta activa: primer WAITING espera 60 s y envía continuación, segundo consecutivo espera 300 s y vuelve a enviar, tercero solicita intervención sin envío. CONTINUAR reinicia racha. El motor 0.15.0 ya implementa nextPolicy/requestDue/pilotEvent y test-native BACKOFF comprueba 59999+1/299999+1, dos envíos y tercero sin envío; CI release run 47723511172 native 254 positivas. No hay evidencia de fallo real del temporizador en este turno. Defecto localizado: popup avanzado añadía protocolo v1 y exigía READY legado, incompatible con nuevo WAITING; panel principal v2. Candidata 0.15.1 unifica generación v2 de ambos paneles, migra envoltorios generados antiguos conservando texto exacto, mantiene protocolo personalizado READY legado explícito con advertencia y no cambia sesiones activas. Texto v2 e interfaz explicitan envíos, reconoce antiguo sufijo y bootstrap. Añadidas comprobaciones migración, popup y mensaje base exacto. Engine/worker sin cambios, sin nuevos permisos. CI exacta pendiente. AGENTS precisa regla sin duplicarla. F12/F9 retomar tarea anterior tras contrastar candidata; aceptación real pendiente.

## F7 — Publicación 0.15.1 (2026-12-06)
Run 47726308895, checkout 15da8d318222b0c55a2236aa4d35a9d943ed8349: 18/18 jobs success; candidata 281 core +14 audio +35 history +97 popup +254 DOM +12 popup layout +17 panel amplio +17 panel estrecho +18 lateral =745 aserciones. BACKOFF comprueba envíos efectivos con reloj virtual/DOM aislado tras 60 y 300 s, texto base exacto, tercero sin envío, reset con CONTINUAR y pausa. Popup avanzado migra envoltorios generados a v2; plantilla personalizada READY legado conserva semántica con advertencia explícita. Antiguo sufijo v2 reconocido. Engine/worker idénticos a 0.15.0. No nuevos permisos ni prueba de host real. ZIP releases/Chat-Monitor-0.15.1.zip, blob 5737f48254cc1141cec4b88a6fbabb11495a4306, 293936 bytes, CRC32 c67155e8, 17/17 archivos byte por byte contra fuentes release, CRC por entrada/directorio central/EOCD contrastados mediante relectura base64 del commit 0d35a94f562bb2897fefa10095555698a750d77d. Actualizar misma carpeta y recargar; iniciar explícitamente nueva sesión para aplicar protocolo actualizado. No afirmar que sesión previa adopta nueva semántica. Aceptación real focalizada pendiente; si el problema persiste, revisar informe del intento vencido para distinguir falta de lease/conexión, presupuesto y protocolo. Autoevaluación: criterio aislado positivo, no certificación de funcionamiento real. Retomar F12/F9.RECONCILIATION_CHANNEL, sin ampliar permisos ni automatizar host sin permiso aplicable.

## F13 — Mensaje periódico editable (2026-12-06)
Titular solicita sustituir mensaje cada X turnos, por ejemplo auditoría de alineación. Candidata 0.16.0 desde 38108b0ed398d2086a8fc978ffabe1876e92ac8c; regla opcional por chat auto.periodic={every,message}, frecuencia entera positiva, texto exacto; vaciar frecuencia desactiva. Ambos paneles editan y guardan; configuración persiste en backup/relevo, se toma snapshot al iniciar sesión, sin alterar sesión activa. El seed queda fuera de la cadencia. Cada N continuaciones sustituye un envío, no añade turnos ni aumenta presupuesto. WAITING reconsulta habitual y consume presupuesto; si vence regla, se pospone al siguiente READY y reinicia intervalo desde reemplazo reservado. Journal lastPeriodicAttempt se actualiza en la misma reserva que el intento; se reutiliza sessionMessage, mismo protocolo/nonce, controles y lease. Handoff copia regla, no fase de cadencia (sesión nueva). No se habilita una acción externa nueva ni se amplía permisos; ejemplos sintéticos solamente. Pruebas preparadas de validación, exactitud, WAITING en turno debido, límite, persistencia de ajustes y aislamiento de borradores. Pendiente CI exacta; no afirmar aceptación real. F12/F9 permanecen pendientes sin cambiar su objetivo.

## F13 — Publicación 0.16.0 (2026-12-06, hora Argentina)
Run 47729505612, checkout 1faa99f9dcacbdbcaad7aa6b2840b7c22a75df11: 19/19 jobs success; candidata 293 core +14 audio +35 history +97 popup +272 native +12 popup layout +19 panel amplio +19 panel estrecho +20 lateral =781 aserciones. Pruebas exactas de reemplazo cada N, validación y copia de parámetros, alternancia tras WAITING vencido, un envío por turno, presupuesto finito, texto exacto con nonce, UI y borrador independiente. Configuración por chat en auto.periodic, sin modificar sesiones activas; se conserva al relevar ajustes y respaldar, cadencia reinicia en sesión nueva. Se pospone reemplazo si WAITING: reconsulta habitual tiene precedencia, contador vuelve a comenzar desde reemplazo. Una regla periódica configurable, no múltiples reglas ni edición en vivo. Sin permisos nuevos ni prueba de host real. ZIP releases/Chat-Monitor-0.16.0.zip, blob bc93a74106c8627721061c1997795b53990e960f, 298285 bytes, CRC32 b0e6ecfe, 17/17 archivos byte por byte contra fuentes release, CRC por entrada/directorio central/EOCD contrastados mediante relectura base64 del commit fa097710926af484b0752b55898fc529eb75fa22. Autoevaluación: criterio aislado positivo; aceptación real focalizada pendiente. El error inicial de sustitución de etiqueta HTML no produjo escritura; corregido antes del commit candidato. Próxima unidad retomar saldo/canal F9 de F12/F9.RECONCILIATION_CHANNEL, sin ampliar permisos ni automatizar host real sin permiso aplicable.

## F7/F9 — Acción Reanudar en fila (2026-12-06)
Titular observa que Revisar duplica Abrir. Confirmado en rowNode: ambas acciones llamaban openChat. Candidata 0.16.1 desde d218f7681135c0a6f893379c6597e77243dddcfd: Reanudar selecciona ajustes del chat correcto y, si está registrado y no tiene entrega pendiente, ofrece confirmar primer mensaje exacto y nueva sesión mediante begin existente, sin abrir conversación. Si falta conexión o conciliación, presenta detalle para resolver; en popup compacto abre panel con destino seleccionado, sin envío implícito. Se corrige también consumo de selección pendiente de panel aun con detalle anterior abierto. La sesión nueva usa presupuesto configurado, no presume saldo de sesión anterior; respuesta inicial opcional mantiene separación del mensaje habitual. No autoaprobación de intervención ni permisos nuevos. Engine/worker intactos. Pruebas de UI preparadas: acción diferenciada, cancelación sin envío, selección, despacho explícito y compatibilidad de vista compacta; CI pendiente. Retomar F12/F9 tras contraste.

## F7/F9 — Publicación 0.16.1 (2026-12-06, hora Argentina)
Run 47730194963, checkout 2fd1aa38b63f354151a2649f82816ba1c3585eba: 20/20 jobs success; candidata 293 core +14 audio +35 history +97 popup +272 native +13 popup layout +22 panel amplio +22 panel estrecho +23 lateral =789 aserciones. Pruebas de fila Reanudar, cancelación sin envío/apertura, selección de destino, confirmación y despacho por ruta existente. Popup compacto ofrece acción que abre panel; no inicia automáticamente. Registro/conciliación faltantes llevan a detalle. Nueva sesión explícita con presupuesto configurado, no recuperación de saldo anterior. Motor/worker sin cambios, permisos iguales. ZIP releases/Chat-Monitor-0.16.1.zip, blob 9057b1e873757f75da12b71f0f8f696e0c994ac8, 299087 bytes, CRC32 fabf5fed, 17/17 archivos byte por byte contra fuentes release, CRC por entrada/directorio central/EOCD contrastados mediante relectura base64 del commit 379ee9705db3a71c5152bff36e400d4366c2d1e5. Autoevaluación criterio aislado positivo; aceptación real pendiente. Retomar F12/F9.RECONCILIATION_CHANNEL, sin ampliar permisos ni automatizar host real sin permiso aplicable.

## F12/F9 — Candidata integrada 0.17.0 (2026-12-06)
Base c81457122b04625792c7eac68363e560ff218198. Recuperación explícita de receipt reservado solo si informe durable del job exacto NOT_SENT, inactivo, sin evidencia de generación ni error storage; si fue piloto, journal del seed exacto con intento 0 y token coincide; importe reservado persistido en la transacción original, recibos antiguos derivan del mismo journal. No restore UNCERTAIN, RECONCILED o MARKER_RECEIVED. Corrige fallback de resultado sin delivery a UNCERTAIN. Protege job referenciado por receipt frente a retención. Permite sucesión de saldo disponible aún no utilizado y casos 1/0, debitando bootstrap manual una vez; no reinicia presupuesto. Reanudar fila usa saldo si disponible. Responder y reanudar permite respuesta inicial única explícita y mensaje recurrente separado, usa saldo transferido cuando disponible; si queda 1 envía una vez, si >=2 inicia piloto con saldo menos seed. Sin extracción, autoaprobación, creación automática ni permisos nuevos. UI presenta reserva/no enviado/asignado y no restaura automáticamente. Nuevas pruebas core y UI preparadas; CI pendiente, no publicar hasta contraste. Pendiente evaluar transporte privado y casos de nueva sesión independiente posterior a receipt, recuperación de una continuación posterior al seed y persistencia de cadencia periódica; no afirmar que el saldo total de una sesión previa se restaura tras cualquier detención.

CI run 47731622716, job candidate-0170 146342077370: perfiles/worker/monitor syntax positivos, test-core no ejecutado por declaración duplicada `single` en fixture. Corregido identificador local, sintaxis del fixture comprobada V8; no se cambió producto. Reejecutar CI exacta y conservar 0.16.1 publicada hasta resultado.
