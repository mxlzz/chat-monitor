# Plan por hitos
El objetivo estable está en OBJECTIVE.md. No comenzar integración real hasta pasar H0. No dedicar esfuerzo a interfaz definitiva sin H1. Cada hito exige auditoría registrada en audits/; los ajustes de tareas se justifican en LOG.md. Aprobación necesaria para cambios de objetivo, gastos, permisos sensibles y despliegue público.

| Hito | Dependencia | Resultado / criterio de aceptación y auditoría |
|---|---|---|
| H0 Viabilidad | ninguna | Matriz con evidencia de permisos, capacidades, licencias, alternativas y brechas R1–R6. Seleccionar vía permitida o declarar bloqueo y proponer alcance parcial. Auditoría A-H0 comprueba fuentes y evita confundir posibilidad con permiso. |
| H1 Integración | H0 aprobado | Prueba autorizada con dos chats de prueba, uno de proyecto: identidad, lectura, finalización, envío y recepción. Verificar cada capacidad por separado; si no hay permiso, no ejecutar. A-H1 revisa resultados, riesgos y repetibilidad. |
| H2 Diseño y dashboard | H1 | Seleccionar stack mínimo; dashboard con selector, última respuesta, estados y enlaces; arquitectura, amenazas, costes y persistencia documentados. A-H2 contrasta R1/R2/R5/R6. |
| H3 Continuidad | H2 | Envío manual y máquina de estados/temporizador opt-in. Pruebas sintéticas previas a cualquier envío autorizado real; casos de carrera, cuota, error, bloqueo y duplicado. A-H3 contrasta R3/R4 y permiso. |
| H4 Acceso remoto | H3 | PWA o web privada accesible desde Windows e iPhone, prueba de autenticación y revocación; sin exposición pública por defecto. A-H4 comprueba R5. |
| H5 Robustez | H4 | Pruebas reinicio, pérdida de red, sesión caducada, estado incierto, pausa y privacidad. A-H5 comprueba todos los requisitos y problemas abiertos. |
| H6 Entrega | H5 | Instalación reproducible Windows, guía iPhone, operación, desinstalación, limitaciones y evidencias. A-H6 decide aceptación final frente a R1–R6. |

## Primer tramo
- H0.01 (actual): revisar documentación oficial y términos aplicables a chats normales; registrar URL, fecha, cita breve, interpretación y alcance de permisos por lectura manual, lectura programática, envío manual y automático. Resultado evidence/H0.01.md. Aceptación: matriz de cuatro operaciones con permitido/prohibido/no establecido y fundamento; no ejecutar automatizaciones reales. Si falta permiso, marcar como no establecido.
- H0.02: revisar los candidatos de RESEARCH.md; registrar revisión/commit, licencia, actividad, arquitectura, permisos, datos tratados, riesgos y pruebas declaradas. Resultado evidence/H0.02.md. Aceptación: evidencia de fuente primaria por candidato o constancia de inaccesibilidad; distinguir documentación de implementación.
- H0.03: comparación por R1–R6, coste, complejidad, mantenimiento, seguridad y permiso; decisión adoptar/adaptar/combinar/desarrollar o bloquear, con criterios de descarte. Resultado evidence/H0.03.md; auditoría audits/A-H0.md. No continuar H1 si la vía no está autorizada.
Los hitos posteriores se desglosan al cerrar el anterior. Si una línea resulta improductiva, registrar y cortar; no ampliar indefinidamente búsquedas.

## H0.04 — Reapertura focalizada
Usuario rechaza alcance parcial. Inspección MultiChat y aclaración oficial de permisos de envío a pedido y automático sin extracción. Reevaluar A-H0 antes de H1; no iniciar integración real sin permiso.

## H0.05–06 — Verificación sintética acotada
Usuario autoriza avanzar, sin extracción, con reportes GitHub. H0.05: probar política de continuación en tres chats ficticios. H0.06: contrato de reportes GitHub y correlación sintética de identidad/turno; transporte separado. No H1 ni pruebas reales sin permiso aplicable; H0.04.PERMISSION permanece abierta.

## Prioridad de envío (2026-11-25)
Decisión explícita del usuario: suspender H0.06, dashboard y desarrollo de componentes secundarios hasta resolver envío directo y automático. Conservar H0.05 como evidencia sintética, no confundirla con transporte validado. Retomar H0.04.PERMISSION, sin relajar puerta de autorización de OBJECTIVE/METHODOLOGY. Una vez establecida autorización aplicable y reevaluada A-H0, verificar secuencialmente (1) envío local a pedido, (2) envío remoto desde iPhone, (3) continuación automática opt-in tras finalización confirmada, con chats de prueba existentes designados y sin extracción; no iniciar paso siguiente si falla el previo. Validar identidad, entrega única, ausencia de interferencia con borradores y detención ante error, respetar límites. No seleccionar stack antes de evidencia. Si no se establece permiso, mantener bloqueo y no avanzar en otros componentes.

## H0.07 — Activación de Work desde Sites (2026-11-26)
Nueva hipótesis solicitada: Work como controlador de conversaciones originales (sin migrarlas). Tras envío a pedido observado, priorizar E1 Site → evento MCP → Work con marcador sintético; E2 navegador en ejecución por evento; E3 envío único solo con permiso y autorización específica. Ver evidence/H0.07-mcp-events.md. No adoptar arquitectura ni iniciar dashboard; no crear/pasar por tareas de otros proyectos. H0.06 diferida.

## H0.08 — Widget por conversación (2026-11-28)
Usuario autoriza explorar registro de botones. Ensayo de señal inocua selectiva a dos widgets antes de evaluar envío. Mantener H0.07 como línea bloqueada y no repetir navegación rechazada. P1 exige plugin existente y no genera mensajes; P2 solo con permiso comprobado. No dashboard.

## H0.09 — Temporizador propio del widget (2026-11-28)
Usuario aprueba aislar ciclo de vida con temporizador local sin servidor común. H0.08.P1 diferida; conservar evidencia de plugin stdio identificado. T1 control y ausencia, sin red ni envío; no valida R4. H1/dashboard suspendidos.

## H0.10 — Script externo (2026-11-28)
Usuario retoma detección y activación del botón Continúa por script. Priorizar extensión Edge como hipótesis, sin lectura de respuestas ni elusión. H0.09 diferida; H0.10.PERMISSION precede prueba de entrega única en host. No dashboard ni nuevo simulador de reloj.

### Retoma H0.10 tras T1
H0.09 bloqueada antes del montaje en Chat normal, se suspende conservando publicación y evidencia. H0.10 candidato botón nativo de respuesta; aclaración oficial previa a prueba. No eludir gesto requerido, no instalar ni repetir ensayos sin evidencia nueva.

### H0.10 — E1 habilitado de forma acotada
Respuesta favorable específica comunicada por usuario; ensayo mínimo autorizado dentro de límites documentados. Fixture y paquete listos; probar solo una entrega en chat descartable visible y enfocado. No validar R4 ni H1 global a partir de E1; no dashboard. Reevaluar A-H0 tras ensayo real.

## H0.12 — Replanteo aprobado: cola de mensajes y compositor normal (2026-11-30)
Se mantiene OBJECTIVE.md. AI Chat Queue candidato condicionado; ChatCMD referencia de arquitectura. Requisito operativo: no usar ratón/teclado físico ni robar foco; PC encendida admisible, sin depender de Work, coste cero. H0.04.CLOUD diferida por cuota, no reintentar entrega incierta. Secuencia:
1. H0.12.A auditoría focalizada, H0.12.FIXTURE prueba aislada, revisión de dependencias y puerta de permiso del nuevo mecanismo. Solo tras superar ambas puertas, un envío en chat normal descartable autorizado y luego prueba de pestaña inactiva. Aceptar exclusivamente turno nuevo único y comienzo de respuesta, destino correcto, borrador intacto, sin interferencia ni elusión. Fase eliminatoria.
2. H1 motor de supervisión: registro de chats (incluido proyecto), reportes voluntarios correlacionados con turno, colas independientes; verificar tres chats sin confusión. No extracción de respuestas.
3. H2 continuación automática opt-in: demora y texto configurables, READY vigente + final confirmado, límite finito, cancelación humana, pausa y conciliación. Tres chats independientes; simular carreras y fallos antes de ensayos reales autorizados.
4. H3 panel: alta/agrupación, reportes, envío a pedido, enlace original y ajustes. Validar identidad y autorización por destino.
5. H4 remoto: PWA privada, Tailscale candidato, autenticación/cifrado/revocación, Safari iPhone y Windows. Sin publicar puertos; no ampliar permisos sin autorización.
6. H5 robustez: recuperación, errores y cuotas, validación prolongada acotada, instalación reproducible. Node.js/SQLite/React/TypeScript y GPL-compatible candidatos, no stack o cambio de licencia aprobado. No iniciar fases posteriores si falla la puerta de envío.

### H0.12.E2 — Ensayo mínimo autorizado acotadamente
Primera entrega con texto introducido y confirmado por el propietario en compositor normal, una orden consumida por instalación, demora de 5 s, pestaña visible y foco sin modificar, no lectura de historial. Se elige alcance mínimo para aislar aceptación del envío, no se prueba aún generación de texto ni modo desatendido en fondo. Ver evidencia H0.12.E2. Solo tras entrega y nueva respuesta observadas evaluar siguiente ensayo; detener ante rechazo.

### H0.12.E4
Tras E2b y E3 positivos reportados, aislar escritura autorizada en compositor vacío: primero pestaña visible, luego fondo si corresponde. Mantener un solo intento, detener ante negativa o entrega incierta; no habilitar ciclos hasta confirmar READY, finalización y transporte. Ver evidencia H0.12-e4.

### H0.12.E5c — decisión operativa 2026-12-02
Por instrucción explícita del propietario, las versiones futuras no limitarán el uso a una orden por instalación. Cada nueva orden manual requiere pulsación explícita, exclusión mientras exista una pendiente y conciliación del resultado anterior; sin reintentos automáticos ni ciclos. No amplía permisos ni modifica R4. Ver evidence/H0.12-e5c.md.

### 2026-12-02 — Prioridad local y acceso remoto diferido
Por decisión explícita del propietario, diferir H0.12.E9.REMOTE.REVIEW y H4/R5 hasta nueva decisión. El primer prototipo útil será de uso local Windows, preferentemente reutilizando extensión de navegador; no requiere iPhone, servidor remoto ni Tailscale. Se mantiene objetivo final de OBJECTIVE.md, R5 pendiente, no eliminado ni satisfecho. Esta decisión modifica el orden anterior (remoto antes de continuidad), no amplía autorizaciones. Tras E8 positivo reportado, siguiente H0.12.E10.LOCAL.SIGNAL.REVIEW: estudiar señal de fin confirmado y READY por turno sin extracción, revisar alternativas y permiso; después ensayos sintéticos de continuidad local y, solo con autorización aplicable, ensayo real acotado. Preservar 0.1.9 y no habilitar ciclos todavía. Panel local mínimo después de validar transporte y señal; no dashboard definitivo prematuro.

## 2026-12-02 — Configuración y recalibración de compatibilidad (requisito de entrega R6)
Por solicitud explícita del propietario, incorporar a la versión final un modo Configuración > Diagnóstico y calibración, para ajustar reconocimiento de controles al cambiar de PC, navegador, idioma o versión de interfaz de ChatGPT, sin editar el código ni reinstalar la extensión por cada ajuste. Se integra al panel local H3 y se valida en H5/H6; no adelantar el dashboard ni interrumpir E11.
- Autodiagnóstico por chat de prueba: disponibilidad de permisos temporales, identidad documental, compositor, control de envío, Detener/generación, indicadores de bloqueo/error, marcadores deliberados READY/WAITING y demás estados aprobados. Mostrar coincidencias, ausencia, ambigüedad y versión/idioma del perfil; distinguir diagnóstico de evidencia de finalización. No inspeccionar cuerpo de mensajes ni ampliar alcance autorizado.
- Asistente visual de calibración, iniciado explícitamente y en modo exclusivamente pasivo: seleccionar el control señalado por el usuario, obtener solo atributos técnicos admitidos y etiqueta visible cuando corresponda al alcance autorizado; proponer reglas acotadas al tipo de control y ámbito permitido. Configuración avanzada editable mediante campos estructurados y alternativas de selectores restringidas, no ejecución de JavaScript arbitrario ni reglas que lean contenido de respuestas. No accionar el control durante selección/prueba. Proteger borradores e identidad.
- Perfiles locales de compatibilidad, versionados, con valores conocidos por defecto, copia de seguridad, restauración y exportación/importación opcional de reglas técnicas sin datos de chats, identificadores privados, credenciales o registros. Validar esquema y alcance antes de aplicar perfiles importados. No exportar datos de ejecución ni ampliar permisos.
- Prueba previa obligatoria para cambios: comprobar identificación única, visibilidad/habilitación, rechazo de controles ajenos y duplicados, y contraste READY/WAITING. Pausar automatización y cancelar órdenes pendientes al modificar perfil o detectar incompatibilidad; no permitir que la configuración desactive las puertas de autorización, correlación, finalización, límites, pausa o cancelación. Si falla, estado UNKNOWN y revalidación explícita. Restauración del perfil anterior no rearma automáticamente.
- Aceptación H5/H6: simular cambio de atributos/idioma y perfiles incompatibles en fixtures, recuperar reconocimiento con asistente sin editar código, probar importación inválida, ambigüedad y restauración; luego validar instalación limpia y recalibración voluntaria en otro entorno disponible, sin acceso remoto obligatorio. Documentar si no hay segunda PC disponible. No declarar compatibilidad universal. Coste cero y mínimos permisos.
Este requisito no altera el objetivo ni autoriza nuevas operaciones; implementación queda pendiente de las puertas vigentes. La prueba E11 de etiquetas 0.3.1 sigue pendiente.

## 2026-12-02 — Agrupar avances verificables y entregas
Por solicitud del propietario, encadenar unidades dependientes que puedan completarse y verificarse en una activación, agrupando adaptación, regresiones y paquete; detenerse cuando falte evidencia real, permiso o intervención. No agrupar ensayos reales de forma que se ignore un resultado negativo ni eliminar puertas R4. Entregar solamente carpeta/ZIP de la versión correspondiente, contrastada con fuentes publicadas, sin descargar el repositorio completo.

## 2026-12-03 — Adelanto focalizado del diagnóstico R6
Por solicitud del propietario tras cambio de PC, adelantar el núcleo pasivo de compatibilidad a H0/E11 para localizar la estructura real de interfaz y evitar parches sucesivos. No adelantar panel operativo ni automatización. Comparar informes sanitizados de documento/main y calibración guiada, sin código arbitrario ni ampliar permisos. Aplicación de perfiles, restauración y pruebas de compatibilidad en H3/H5/H6 siguen pendientes. Las dos PC pueden compararse con la misma versión cuando estén disponibles; no presumir que el cambio de PC implica cambio de DOM.

## 2026-12-05 — Repetibilidad y perfiles de compatibilidad
Por instrucción del propietario, conservar perfiles de interfaces anteriores, no eliminar variantes funcionales al añadir otras. En diagnóstico pasivo, permitir repetir pruebas sin límite de ejecuciones, sin reinstalar, también desde chat vacío; persistir resultados localmente y permitir recuperarlos independientemente del clipboard. Evitar caducidad y condiciones de correlación innecesarias para comprobar una coincidencia manual. Distinguir coincidencia diagnóstica de autorización de envío: no relajar condiciones de destino, intervención humana, finalización y duplicados de R4. Guardado local de diagnóstico sin cuerpos de conversación; preferencia de perfil persistente por instalación. Exportación/importación de perfiles personalizados prevista en R6, no implementada todavía.

## 2026-12-05 — Criterio de usabilidad y reutilización tras A-E11-045
Por solicitud explícita del propietario se implementa flujo de prueba de una orden explícita en un clic, separado de R4. Evaluar fricción humana, reutilización de funciones existentes y justificación de cada restricción antes de entregar; probar recorridos completos, no solamente aserciones aisladas. Evitar caducidad arbitraria de diagnóstico, confirmaciones repetitivas, copiar/pegar obligatorio, reinstalación y pérdida de informes. Preservar restricciones necesarias de identidad, compositor/borrador, órdenes duplicadas, cancelación, límites, permisos y conciliación de entrega incierta. Los resultados positivos previos no se vuelven a exigir sin razón experimental. No cambiar objetivo, presupuesto, alcance de permisos ni puertas R4.

## 2026-12-05 — Paralelización selectiva aprobada (E12)
El propietario aprueba líneas A y B en paralelo. A: prototipo local parcial, registro/estado histórico, avisos, apertura y copia manual, reutilización de 0.4.8 y transporte E8 sujeto a alcance aplicable; validar UI y entrega aislada. B: investigar fuente terminal fiable y permiso de R4, empezando por señal nativa de finalización; no repetir selectores. R4 no bloquea funciones independientes, pero sí cualquier ciclo autónomo; no declarar H0/H1 global superados. Conservar objetivos y prioridad local. Cerrar unidades con evidencia y agrupar avances; si una línea requiere intervención, seguir otra si es ejecutable. No ampliar permisos ni acceso real. Integración final solo tras sus dependencias verificadas.

## 2026-12-05 — E13 cierre funcional antes de interfaz
Por instrucción del propietario se congela 0.5.0 y toda mejora de UI/remoto hasta cerrar funcionamiento. Sustituir secuencia de diagnósticos por ruta crítica F1–F5 definida en evidence/H0.12-e13-functional-route.md. Reutilizar E8 y 0.4.8; agrupar en núcleo único, validar integración en fixture propio, cerrar finalización fiable y permiso antes de ciclos, una prueba de aceptación agrupada autorizada y paquete mínimo; luego interfaz. No repetir positivos ni exigir perfección no comprobable, pero no relajar R4/OBJECTIVE ni ampliar permiso. Paralelización selectiva continúa solo para tareas funcionales independientes. No prometer cierre hoy si faltan pruebas o autorización.

### E13 — Paralelización de núcleo independiente F3
Adelantar únicamente módulo puro de política de continuación en fixture, sin transporte ni autoridad terminal, en paralelo con F2. Esta preparación no depende de permiso de operación real ni permite activarla. F1 nativa se cierra con CI; F3 integración real, persistencia y carrera de envío siguen sujetos a F2. No duplicar ensayos sintéticos ya positivos, congelar UI.

### 2026-12-06 — Reanudación funcional independiente tras confirmación del alcance
Con procedencia atestiguada por propietario se cierra solicitud de aclaración personal específica. No confundir con autorización general. El bloqueo técnico F2 afecta R4, no la preparación de una integración candidata de R3 explícito ya aprobada en E12. Priorizar candidato único E13, sin autoenvío, permisos nuevos ni rediseño, agrupar aceptación y no repetir positivos. R4 sigue pendiente de evidencia discriminante; no alterar OBJECTIVE ni declarar producto terminado.

### E13 — Propuesta de piloto supervisado (pendiente de decisión)
Tras 0.6.1 positiva local, ciclo fixture y MV3 propio verificados, considerar una única prueba supervisada en chat descartable, dos continuaciones máximas y demora propuesta 10 s, con criterio de cierre observable correlacionado, sin certificar éxito interno. Requiere aceptación específica del titular del riesgo residual, integración/CI del coordinador entre worker/documento y paquete único; sin nuevo permiso ni ejecución por agente en cuenta real. No cambiar R4 definitivo, no imponer límites de piloto como límites de producto.

### E13 — Piloto supervisado aprobado 2026-12-06
Titular aprueba criterio observable y residual, 2 continuaciones/10 s en chat descartable. Integrar/validar candidata única, conservar manual y permisos, no ejecutar desde agente. R4 definitivo pendiente.

### E13 — Paso de piloto a automatización configurable
Registro 0.7.5 positivo informado y dos continuaciones 0.7.3 positivas en alcance ensayado. Nombres con espacios implementados, sin ZIP intermedio. Preparar una sola candidata multidestino con sesiones por chat, demora/límite configurables, pausa individual/global, aislamiento y visibilidad del estado; considerar renombrado seguro. Probar en fixture y agrupar aceptación real específica antes de ampliar alcance del piloto. No repetir pruebas positivas. Acceso remoto iPhone después de estabilizar operación local.

### E13 — Piloto multidestino aprobado
Titular aprueba dos chats descartables, 4 s/1 y 7 s/2 continuaciones; aceptación agrupada de 0.8.0, no uso general ni límites de producto. R4 definitivo y remoto pendientes.

### E13 — Piloto multidestino positivo informado
0.8.0 aceptada globalmente por titular en alcance del ensayo. No repetir. F5 revisión de cierre funcional local, configuración de uso cotidiano con autorización aplicable y conservación de guardias; retomar acceso remoto privado después de estabilizar uso local. Sin cambio del objetivo ni autorización general implícita.

### E13 F5 — Convergencia local
Reutilizar popup y layout 0.5.0 como página propia con registro único, resumen histórico y sesión, protocolo de marcador visible voluntario. Preparar fixture y CI, luego candidata única de alcance personal explícito; no trasladar límites numéricos de ensayo ni cambiar guardias materiales. R5 tras local.

### E13 F5 — Panel validado, candidata local 0.9.0
CI 47657757734 positiva. Propuesta de candidata única con motor intacto, panel compartido y configuración finita libre de topes de ensayo; alcance personal local supervisado sujeto a decisión explícita, sin permisos nuevos ni remoto. No repetir piloto. Después de aceptación local focalizada, evaluar acceso privado iPhone. No cambiar OBJECTIVE.

### E13 F5 — Uso local personal supervisado aprobado
0.9.0 empaquetada con configuración finita libre de restricciones de ensayo, panel/protocolo y guardias existentes. Aceptación focalizada en nuevas capacidades, no repetir A/B; luego evaluar R5. No autorización desatendida general ni cambio de objetivo.

### E13 F6 — Prioridad local y pausa R5 (2026-12-06)
Por decisión del titular se pausa iPhone/remoto sin eliminar R5 del objetivo. Avanzar gestión por tarjeta, contrato de proyectos y reemplazo de conversación, novedades individuales y generales, avisos Windows. Reutilizar registro y guardias; separar eventos operativos de informes sustantivos, no ampliar extracción; permiso notifications sujeto a aprobación antes de activar. Agrupar una sola candidata, aceptación F5 independiente pendiente.

### E13 F6 — Reanudación explícita
Ante no READY, preparar sin enviar, revisar intervención y nueva sesión con respuesta inicial opcional distinta de recurrencia. Nunca convertir marcador anterior a READY ni reanudar lease/presupuesto anterior automáticamente. Agrupar contrato de proyectos/sucesión, novedades operativas y avisos; continuar sin reabrir remoto.

### E13 F6 — Proyectos y novedades operativas
Agrupación local y proyección de informes guardados en fixture; sin nueva extracción. General muestra último evento guardado por conversación agrupado por proyecto; individual historial operativo. Sucesión real de registros y cursor de lectura pendientes. Informes sustantivos separados, no atribuirlos a estos metadatos.

### E13 F6 — Sucesión integrada en fixture
Registrar sucesor independientemente, vincular al mismo proyecto y retirar anterior sin borrar historial; heredar solo ajustes autorizados y no sesión. Contrastar fallos de storage/carreras y CI; luego avisos y novedades. Sin remoto.

### E13 F6 — Avisos locales y novedades revisables
Badge y panel a partir de metadatos existentes, acuse explícito de versión exacta. Notificaciones Windows opcionales después de aprobación del permiso específico; resumen sustantivo no inferido. Verificar CI y agrupar candidata.

### E13 F6 — Prioridad recuperación
Reconexión individual/masiva explícita con permiso vigente, mantener ajustes, informes y guardias; no reanudar lease anterior. Notificaciones opcionales aprobadas; verificar CI y candidata. iPhone pausado, resúmenes sustantivos diferidos.

### E13 F6 — Candidata local 0.10.0
Entrega agrupada de gestión, reanudación, proyectos/sucesión, novedades operativas, avisos y reconexión; permiso notifications opcional aprobado. Validación funcional positiva y limitación CI de infraestructura registrada; aceptación focalizada de nueva versión. iPhone y resúmenes sustantivos diferidos.

### F6 — Navegación a chat existente
Priorizar pestaña registrada y coincidencia visible, enfocar ventana; crear solo si no identificable. Agrupar en siguiente candidata sin permisos nuevos.

### F6 — Auditoría de restricciones y bloqueo de publicación
Inventario integral A01–A30 en audits/A-E13-010-restrictions.md. Priorizar eliminación de vetos temporales injustificados con contraste de continuidad semántica, sincronización de sesión, reconexión inconclusa y fricción. No ampliar alcance, no empaquetar antes de contraste, no repetir ensayos positivos innecesarios.

### F6 — Contraste y prioridades complementarias
Continuidad y almacenamiento críticos en paralelo selectivo: journal de entrega no confundido con diagnóstico; medir cuota, compactar sin pérdida de datos, no imponer topes de uso. Editor multilínea e identidad por chat/documento, rendimiento y limpieza incremental; diferir tienda y permisos nuevos. Véase adenda en auditoría integral.

### F6 — Correcciones críticas en fixture
Retardo no invalida por sí solo, conservar eventos materiales y cierre; compactar nuevos informes y persistir cambios semánticos, sin eliminación histórica. Contrastar CI y reconexión inconclusa antes de entrega.

### F6 — Reconexión e identidad
Distinguir probe inconcluso de pérdida verificada; preservar misma identidad lógica y documento, sin tiempo fijo de veto en probe de transporte vivo. Continuar editor/UX/indicador.

### F6 — Compatibilidad y UX
Setter nativo, intervención material, latch por chat, conciliación contextual, uso storage, nombres libres y código muerto; revisar CI y candidata agrupada.

### F6 — Cierre pendiente y CI aislada
No expirar un cierre READY plausible por falta temporal de footer; no autorizar sin evidencia; marcador exacto sin cap arbitrario, fases e inventario, CI MV3 independiente. Revisión final y entrega si validada.

### F6 — Candidata corregida 0.10.1
CI integral de fixture positiva, paquete agrupado después de auditorías. Aceptación real focalizada; límites residuales y almacenamiento histórico explícitos. Sin permisos nuevos ni borrado, iPhone pausado.

### F6 — Mejoras selectivas 0.11.0
Gestión explícita de historial, exportación y protección referencial en candidata separada; validar UI, concurrencia y MV3 antes de publicar. Retención configurable opt-in y editor rico después de contraste; no límites arbitrarios ni permisos nuevos. Aceptación 0.10.1 independiente.

### F6 — Candidata instalable 0.11.0
Cinco suites CI positivas; ZIP y fuentes verificados. Aceptación focalizada única sobre versión actual; retención opt-in, editor rico conservador, mínimo Chrome 106 documentado. R5 pausado.

### F7 — Simplificación de marcadores y rediseño de interfaz
Titular solicita tres decisiones visibles y reducción de controles experimentales. Auditoría A-E13-011-product-ui-marker-review: contrato compatible, proyección de estados separada, popup rápido y panel lista+detalle, actividad/configuración/diagnóstico. Prototipo reversible con fixtures primero; integración y candidata agrupada solo tras contraste. Aceptación real 0.11.0 independiente, R5 diferido.

### F7 — Aprobación de rediseño y WAITING temporal
Titular aprueba implementación agrupada. Cuatro marcadores v2; WAITING 60s/300s/tercero intervención. Navegación prioritaria sin duplicar, interfaz propuesta aprobada. Candidata 0.12.0 separada. Integrar UI y pruebas DOM/MV3 antes de empaquetar.

### F7 — Candidata integrada 0.12.0
Nuevo monitor principal, panel, historial y actividad; herramientas anteriores avanzadas; CI y contraste real pendientes. No publicar todavía.

### F7 — Publicación agrupada 0.12.0
CI 7/7 y ZIP 14/14 verificados. WAITING v2 temporal, rediseño, navegación no duplicante y valores iniciales. Aceptación real focalizada sobre versión actual, R5 diferido.

### F8 — Correcciones de uso real y protocolo compacto
Titular reporta popup estrecho y arranque durante generación; solicita protocolo inicial, verificación de reglas persistentes si autorizado y recordatorio cada diez. Candidata 0.12.1 separada, protocolo preparado; integrar popup y espera previa antes de CI/publicación.

F8: incorporar tolerancia de 30 min a comprobaciones de conexión inconclusas, no a duración de generación ni a pérdida demostrada del documento/permiso. No mantener un único probe pendiente durante 30 min; contrastar recuperación y autorización.

### Incorporación selectiva Antigravity aprobada
Priorizar F8 e integrar sin regresiones ni nuevos permisos: estética, progreso, alias accesible, proyectos, backup; modularidad incremental. Evaluar panel lateral, avisos sonoros y permisos por separado. F9 no aprobado por esta decisión.

### F8 — Publicación agrupada 0.12.1
CI 9/9, ZIP 14/14, espera previa, protocolo compacto, recuperación parcial de probe, popup corregido y mejoras de estilo/progreso/proyectos/respaldo. Aceptación real pendiente. F10: contrastar panel lateral y sonido, modularidad selectiva; host persistente y F9 separados.

### F10 — Candidata 0.13.0
Panel lateral y audio opcional con API oficial, gestión reversible de proyectos, confirmaciones y modularidad incremental. CI y aceptación pendientes. Host y extracción fuera de alcance.

### F10 — Publicación agrupada 0.13.0
CI 12/12, 727 comprobaciones de candidata, ZIP 17/17. Panel lateral, sonido opcional, gestión reversible, confirmaciones y módulo de audio/lectura conjunta. Incorporación compatible concluida; aceptación focalizada pendiente. Host persistente y F9 requieren evaluación/autorización aparte; no añadir presupuesto temporal ni refactor masivo sin necesidad.

### F11 — Retorno rápido al panel
0.13.0 aceptación inicial positiva del titular. Candidata 0.13.1 con comando nativo Ctrl+Shift+Y reasignable y navegación compartida. CI y paquete pendientes. F9 investigación de transporte y decisiones próxima propuesta; host persistente y remoto separados.

### F11 — Publicación 0.13.1
CI 15/15; ZIP 17/17 verificado y publicado. Atajo nativo, aceptación real focalizada pendiente.
### F12 — Relevo de conversación dentro del mismo proyecto
Solicitado por titular. Evaluación inicial y contrato en evidence/H0.12-e13-f12-project-handoff.md. Fixture de sucesión/identidad, checkpoint durable, presupuesto restante y creación idempotente; contrastar autorización para creación automática y señal de longitud. Preferir misma pestaña y alternativa asistida, no eludir cuota ni añadir permisos por defecto. F9 independiente y R5 diferido.

### F12/F9 — Fixture conjunto validado
99 aserciones aisladas; conservar exclusión por tarjeta, registro de intención antes de efectos, conciliación y presupuesto. Próxima unidad: integración asistida local aislada con UI y persistencia, invalidación de solicitudes al cambiar de turno/chat, prueba de flujo de sucesión reutilizando código existente; no habilitar creación automática, extracción ni autoaprobación real sin permiso. F9 canal privado condicionado; R5 diferido.

F9/F12: añadir lectura informativa de estado de repo público ya publicado al prototipo asistido, como opción independiente sin convertirlo en autorización; proyección histórica validada.

### F12/F9 — Prototipo asistido preparado
60 aserciones de journal/estado; UI offline con persistencia local por Web Locks, pendiente contraste navegador y reutilización de sucesión del worker. No publicar hasta CI y cierre de límites de datos/identidad.

F12/F9: reserva previa del seed asistido y corrección caché por binding; CI aislada preparada, contrastar resultado exacto antes de integrar.

F12/F9: CI contrato 199 positivas, UI native fallo arranque; corregido fixture. Candidata 0.14.0 asistida preparada con alias estable y respuesta manual explícita, contrastar CI exacta antes de publicar y resolver presupuesto/creación/canal de solicitudes por separado.

F12/F9: 0.14.0 asistida publicada, CI de producto 16/16; prototipo separado boot segunda vista pendiente. Continuar contrato saldo/seed y transporte voluntario; aceptación real de versión en paralelo.

F12/F9: contrato de saldo compatible con semántica 0.14.0 y transporte voluntario privado contrastados; siguiente adapter asistido local, canal privado automatizado condicionado a decisión/permisos.

F12: candidata 0.15.0 transfiere saldo explícito por journal y reserva receipt con job; validar casos límite y conciliación antes de publicar. F9 transporte privado condicionado a autorización.

F12: incidencia de misma pestaña priorizada en 0.15.0, corregir binding obsoleto y relevo explícito popup; contrastar CI y aceptación real, preservar entrega e historial.

F12: 0.15.0 publicada con corrección misma pestaña y transferencia asistida de saldo; CI 17/17, ZIP 17/17. Aceptación real focalizada; continuar conciliación y casos límite del saldo y F9 canal voluntario sin ampliar permisos.

F7: coherencia WAITING v2 entre paneles; candidata 0.15.1 y CI exacta pendiente. Retomar F12/F9 tras verificar.

F7: 0.15.1 publicada, CI 18/18 y ZIP 17/17. Semántica WAITING explícita en ambos paneles, aceptación real pendiente. Retomar F12/F9.

### F13 — Mensaje periódico configurable
0.16.0 publicada, CI 19/19 y ZIP 17/17; sustitución cada N continuaciones con prioridad WAITING, por chat, aplicada a próxima sesión. Aceptación real pendiente. Retomar F12/F9.

F7/F9: sustituir Revisar duplicado por Reanudar; candidata 0.16.1 pendiente CI, retomar F12/F9.

F7/F9: 0.16.1 publicada, Reanudar sustituye Revisar; CI 20/20, ZIP 17/17. Retomar F12/F9.

F12/F9: 0.17.0 candidata recuperación explícita NOT_SENT, sucesiones de saldo y respuesta+reanudar en un flujo. CI pendiente, canal privado todavía no autorizado/configurado.

F12/F9: 0.17.0 publicada, CI 21/21 y ZIP 17/17. Recuperación NOT_SENT, saldo sucesivo, respuesta+reanudar. F9: bandeja local de solicitudes voluntarias primero; transporte privado y permisos requieren decisión. F12: pruebas focalizadas de respuesta+saldo y conciliación posterior al seed, no automatizar creación nativa sin permiso.

F12: candidata 0.17.1 corrige recuperación del flujo de relevo cuando falta binding o sucesor ya registrado; CI y aceptación pendientes.

F12: 0.17.1 publicada, CI 22/22, ZIP 17/17; selector explícito de origen y recuperación de intento parcial. Aceptación real pendiente; retomar bandeja local F9/F12.

## Consolidación 0.18.x (propuesta; auditoría 2026-12-07)
Ver audits/A-E13-0171-consolidation.md. C1 protocolo/estado y acciones; C2 identidad lógica, reanudación y relevo recuperable; C3 bandeja e historial/cadencia; C4 rendimiento medido y CI canónica. Priorizar contratos y compatibilidad, no reescritura ni microversiones. F9/F12.LOCAL_INBOX continúa en C3. 

## C1 — Candidata integrada 0.18.0 (2026-12-07)
Base 363177ad4392608aad2b1db79e6c940a730239b1. Un único sobre autosuficiente (386 caracteres, 43 palabras incluyendo Continuá y placeholder; no tokens), sin modificación de AGENTS ni temporizador en prompt. Wire v2 y nonce exactos; tabla de revisiones conocidas permite migrar sufijos previos y conserva v1 personalizado. Mismo nextPolicy y motor. planSession puro para presupuesto nuevo o receipt, seed separado, 1 envío si saldo 1; panel fila/detalle/respuesta y popup avanzado usan mismo plan y guardan configuración habitual antes de despacho; controles del worker no se relajan. Se conserva opción explícita nueva sesión en contrato, UI por defecto saldo disponible; detalle de elegir presupuesto independiente pendiente de C2. CI preparada con contrato de migración de los envelopes anteriores y comparación nextPolicy, más suites históricas sin recorte. Sintaxis V8 positiva; falta CI, no publicar. No se implementó identidad lógica todavía, ni bandeja; permiso de canal y creación real no establecido.

C2: contrato puro de lineId, migración y journal local-first preparado en 0180; CI pendiente, adapter no integrado. 

C1 candidata verificada; C2 contrato puro 23/23; CI global 23/23. Siguiente adapter C2 y elección explícita de presupuesto, conservar 0.17.1 estable hasta cierre conjunto.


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


## C2 — Actualización directa del destino, primera unidad (2026-12-08)
Se añade updateDestination para chat abierto no registrado: elige investigación y nombre editable (por defecto igual), una acción sin diálogo redundante si proyecto nativo coincide; si no consta, confirmación de pertenencia. Verifica documento, colisiones, historia, proyecto y órdenes pendientes; misma fila/lineId, ajustes intactos, no alta provisional. Reutiliza journal replacement-v1 mediante stageDirect y rebindRegistry, incluidos nombre idéntico y distinto, recuperación tras fallo local/session. Conserva recibo de saldo y snapshot de sesión anterior por separado, sin consumir, fusionar ni iniciar presupuesto; la presentación indica pendiente de verificar el turno manual si había sesión habilitada. Pausa anterior si habilitada; todavía NO adopta la respuesta manual ni reanuda automáticamente. Sucesor ya registrado conserva flujo anterior explícito. Copia borrador local si no existe otro, sujeto a revisión de revisión. 409 core positivas V8 con TextEncoder sintético; fixture interfaz ampliado, pendiente CI. Próximo: revisar cancelación/estado previo, reanudar desde turno manual en fixture sin fabricar entrega, probar saldo y recuperación; C3/C4 pendientes. No publicar parcial.


## C2 — Conservación de sesión y contrato de adopción manual (2026-12-08)
CI 48062383222 469998f: 22/23 jobs; 409 core, 273 native, 121 layout (15/35/35/36) positivas incluyendo actualización directa; MV3 ERR_BLOCKED_BY_CLIENT antes de aserciones. Se corrige la captura de estado: lease terminal, agotado o pausado no equivale a sesión habilitada; snapshot conserva límite, intento, fase periódica, protocolo, cfg y motivo. Revocación de lease anterior atómica con prefs/lineage/journal; fallo local no revoca sesión previa. Revalida epochs, token, estado del piloto y colas antes del commit; limpieza de sesión anterior posterior. Se añade contrato sintético manualAdoption (no conectado a DOM, dispatch ni permisos): exige prueba de turno manual vinculada a chat/lineId/documento, último asistente inequívoco, finalización, decisión explícita, sin intervención/bloqueo/borrador; conserva presupuesto y política WAITING, devuelve candidato sin autoridad maySend:false. Un «Continuá» manual sin marcador correlacionado no produce esa prueba en el engine actual; no se fabrica MARKER_RECEIVED ni se activa autoenvío. 431 core positivas V8 con TextEncoder sintético; CI pendiente. Falta prueba directa de revocación con sesión activa y fallos y un productor autorizado de prueba manual; próximo: fixtures de turno/lease y caso sin marcador, resolver runner MV3, C3 recuperación. No publicar parcial.


## C2/C4 — Pruebas de relevo con sesión activa y runner MV3 (2026-12-08)
CI 48067070593 c6311a2: 22/23 jobs; 431 core, 273 native, 121 layout, demás suites positivas; MV3 ERR_BLOCKED_BY_CLIENT antes de aserciones. Confirmada retirada de --load-extension en Chrome comercial desde 137: https://groups.google.com/a/chromium.org/g/chromium-extensions/c/1-g8EFx2BBY/m/S0ET5wPjCAAJ ; runner Ubuntu incluye Chromium (https://github.com/actions/runner-images/blob/main/images/ubuntu/scripts/build/install-google-chrome.sh). Causa probable, no comprobada hasta nueva CI. Usar Chromium preinstalado solo en fixture MV3, sin descargas, acciones nuevas ni cambio de producto. Se capturan epochs al inicio de updateDestination para no perder pausa concurrente previa a inspección. Pruebas del worker con sesión activa y reporte terminal correlacionado: fallo local conserva lease; fallo de escritura session revoca anterior junto al commit y permite recuperar nueva dirección, conserva presupuesto y regla periódica, sin crear envío/lease nuevo. Sesión pausada conserva saldo y pausa. 445 core positivas V8 (TextEncoder sintético para bytes). No se integra productor de prueba de turno manual: sigue pendiente autorización/evidencia, un texto manual sin marcador no equivale a READY. Alternativa a evaluar: usar arranque ya autorizado del monitor desde el sucesor, en vez de mandar Continuá manual y duplicarlo; no implica ampliación de permisos. Próximo: verificar MV3, resolver recuperación y elección de saldo/arranque explícito sin reinicio, rendimiento. No publicar parcial.


## C2 — Actualizar y continuar con un solo clic (2026-12-08)
CI 48068307309 cb5e31a: 445 core, 273 native y 121 layout positivas; Chromium inicia fixture MV3, ahora falla aserción de corte durable (causa interna por confirmar). Comparación estructural canónica en storage evita discrepancias por orden de claves, diagnóstico de excepción real ampliado. Nueva acción explícita Actualizar y continuar para sesión activa, desde chat sucesor existente: NO mandar Continuá manualmente además. Actualizar chat sigue siendo cambio sin envío. Reutiliza journal, startPilot y reserva de saldo; crédito separado handoffResume, consume una vez al reservar seed, no añade mensajes, offset de cadencia preservado. Si queda un mensaje, envío único. No adopta turno manual sin prueba, no se prueba host real, no añade permisos. 455 core positivas V8 con TextEncoder sintético; CI/UI pendientes. Limitación: requiere chat con identidad existente; no crea chat nativo ni asume turno previo, no hay recuperación específica de crédito NOT_SENT ni botón de reintento tras fallo previo al seed. Próximo: recuperar crédito y presentar reanudación desde fila ya actualizada, verificar CI/MV3, rendimiento. No publicar parcial.


## C2/C4 — CI integral y recuperación MV3 confirmadas (2026-12-08)
CI [48072576208](https://github.com/mxlzz/chat-monitor/actions/runs/48072576208) del commit `88becbf4e11705b2ac40e1891f3de1d2ce5aaa82`: 23/23 jobs success, contrastados los logs de candidate-0180 y multidestination MV3. 108 consolidación, 23 contrato, 13 registry, 80 lineage storage, 455 core, 14 audio, 35 history, 101 popup, 273 native y 121 layout (15/35/35/36) positivas; 10 aserciones MV3 de lineage (4 iniciales, 6 tras reinicio) y 20 de almacenamiento multidestino. Fixture MV3 usa extensión propia y documentos sintéticos, no ChatGPT. Confirma journal durable, pérdida de session, rechazo de reconexión no verificada, reparación explícita y lineId estable; no confirma integración host real. Se cierra bloqueo CI previo, no C2 completo.
Revisión estática worker.js (líneas 95–135, 688–802): handoffResume disponible antes de reservar, queda reserved con remaining=0 y reservedMessages al escribir el job; resumeDestination solo acepta available y startPilot conserva seedProof únicamente para handoffBalance. Falta recuperación específica NOT_SENT del crédito de reanudación y acceso desde fila actualizada. Un corte antes de reservar puede dejar crédito disponible y piloto STARTING; verificar ausencia de job/entrega y revocar lease anterior antes de reintentar explícitamente. Para reserva existente, exigir prueba exacta de NOT_SENT sin ambigüedad, identidad, job/token y monto, restaurar una vez en transacción, sin despacho al recuperar; un informe activo/incierto no habilita recuperación. Contrastar también relevo posterior con recibo independiente coexistente, sin sumar presupuestos. Reutilizar recuperación de saldo existente cuando corresponda; no implementar aún ni ampliar permisos. Próxima unidad: fixture y recuperación explícita, con casos pre-seed, NOT_SENT, incertidumbre, repetición y UI desde fila actualizada. No publicar parcial; sin costes ni pruebas reales.

 
## C2/C3/C4 — Candidata consolidada y paquete local 0.18.0 (2026-12-08)
Petición del titular: agrupar correcciones, pruebas y empaquetado en una sola activación hasta disponer de versión instalable o impedimento real. Se mantuvo el objetivo, alcance local supervisado, permisos del manifest 0.17.1 (activeTab, scripting, storage, sidePanel; notifications/offscreen opcionales), engine idéntico y sin acceso a chats reales, coste ni nueva integración. No se adopta el turno manual ya enviado ni se autoaprueba; se distingue Actualizar chat (sin envío) de Actualizar y continuar (arranque explícito con crédito anterior, sin enviar también a mano). El acceso iPhone continúa diferido.
- `4c95ff6459b55201b4f695aa3ee41c66fe395e4c`: recuperación explícita de handoffResume antes de seed y NOT_SENT, protección de recibo/historial, proyección de crédito y reanudación desde detalle, revalidación de identidad/estado y preservación de seedProof. 463 core; CI 48076079247, 23/23 success.
- `deb3355e6d5d33019453f31eca8269e8f2ee0e4e`: recuperación de solicitud local cuyo último job exacto fue NOT_SENT sin evidencia de generación, ambigüedad ni cambios del informe origen; conserva historial, requiere orden explícita separada para responder. Recuperar no despacha. Créditos de sesión distintos se conservan por separado, seleccionables sin suma; presupuesto independiente no consume el anterior. 479 core; CI 48076673039, 23/23 success.
- `7ead091fc010bda5c6138fb46e02e66fbf37ca82`: proyección del panel a partir de una lectura local y una session por actualización, reutiliza registro de identidad y función de estado, no cambia autoridad de despacho. Fixture 1/10/30 chats: dos lecturas en cada escala, estado equivalente a consulta individual, sin envío. Primera ejecución no completó porque faltaban chats de fixture; se agregaron destinos sintéticos, no se redujo criterio. No es benchmark de latencia/CPU real; la lectura completa del historial y avisos aún pueden escalar con volumen. Se prueban corte pre-seed de bandeja, cambio de informe origen y UI de crédito/selección/recuperación de solicitud. LEEME actualizado. V8 529 core, TextEncoder sintético solo para longitud de bytes; CI exacta [48077333429](https://github.com/mxlzz/chat-monitor/actions/runs/48077333429) 23/23 jobs success; candidata 529 core, 23 lineage, 13 registry, 80 storage, 14 audio, 35 history, 101 popup, 273 native, 145 layout (15/43/43/44), 10 actual MV3 lineage storage, demás suites positivas.
Autoevaluación de entrega: criterio de candidata local cumplido en fixtures, identidad estable, journal recuperable, ajustes y saldo sin suma, intervención explícita, regresiones positivas. No se declara aceptación en DOM de ChatGPT real, soporte universal, permiso nuevo ni cierre de R1–R6. Adopción de mensaje manual y autoaprobación no implementadas; el filtro de gravedad no concede autorización. R5 diferido. Se entrega la candidata como paquete local 0.18.0 para aceptación del titular.
Artefacto `releases/Chat-Monitor-0.18.0.zip`: blob Git `8c836f3b5720881e123328209d98682c9d309d4b`, 372816 bytes, CRC32 95968cac, 19 archivos runtime sin fixtures, ZIP STORE. Se reutilizaron 9 archivos de 0.17.1 únicamente si su hash Git coincide con el blob de la candidata; 19/19 verificados por SHA-1 Git de cada contenido, CRC32 local/central y EOCD antes de crear blob; hash del blob devuelto coincide. Fuentes de release copiadas por los mismos SHA de candidata a `experiments/edge-e13-local-release-0180/`. Verificar de nuevo HEAD, archivos y ZIP después del commit. No modificar releases históricos. Siguiente: aceptación operativa focalizada por titular instalando sobre misma carpeta, pausa y backup previos; comprobar relevo a sucesor existente sin segunda fila, configuración y nueva respuesta sin duplicados, recuperación si aplica. Mantener 0.17.1 como rollback.


## Estabilización 0.18.0 — incidencia de reanudación y discusión de configuración (2026-12-08)
El titular confirma uso de 0.18.0 y reporta dos casos de tercer WAITING consecutivo con reanudación manual sin efecto. No se dispone de registros privados ni reproducción del caso exacto; aceptación de relevo no confirmada. Revisión de release 0.18.0 en 7e7d5ec: monitor.js:57 resumeRow retorna sin informar si handoffResume disponible habilitado o recuperable; es una ruta de fallo de UX confirmada por inspección, no causa confirmada de los dos casos. startPilot (worker.js:817–850) inicia waitStreak=0; conserva validaciones de identidad y entrega. Reproducir escalado 3 WAITING con y sin crédito y desde popup/panel/detalle; unificar reanudar, conservar ajustes, explicitar crédito/impedimento, reiniciar racha al reanudar explícitamente, no repetir entrega incierta. Prioridad antes de ampliaciones. No se modifica código ni publica paquete en esta revisión.
Titular expresa acuerdo con etapa de simplificación/optimización y pide discutir (no aprobación de implementación) catálogo configurable de tags con palabra/significado, modos de instrucciones completas/reducidas/desactivadas/automáticas, y múltiples reglas periódicas aditivas por frecuencia de respuestas automáticas (ejemplos 5/10/30, no valores predeterminados aprobados). Base actual: profiles.js:15,30 usa compacto autosuficiente para cada turno v2; variantes anteriores se reconocen por compatibilidad. profiles.js:87–94 admite una sola regla periódica sustitutiva. Diseño por evaluar: protocolo declarativo con alias/significado/acción operativa, nonce y correlación; separar instrucción de cierre de automatización, modo sin protocolo no acredita continuación automática; reglas aditivas sin envíos adicionales, composición determinista si coinciden, diferir en WAITING y preservar contador por investigación, migrar regla sustitutiva sin alterar comportamiento existente. Configuración global heredable y excepción por chat, previsualización. Estas son propuestas de diseño, no decisiones aprobadas. R5 sigue diferido. Agrupar próxima corrección de estabilidad e interfaz en una entrega verificable, no reabrir microetapas; registrar propuestas sin implementarlas hasta acuerdo.


## Estabilización 0.18.1 — reanudación y registro desde panel lateral (2026-12-08)
Titular autorizó corregir la reanudación tras tercer WAITING e incorporar registro de pestaña activa desde panel lateral, manteniendo en discusión las nuevas funciones de protocolo y automatizaciones. Base candidata 0.18.0 y release verificada. Revisión documental oficial: https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/chrome-extensions/references/extensions/side-panel.md y https://developer.chrome.com/docs/extensions/develop/concepts/activeTab — un clic dentro de un panel lateral persistente no otorga activeTab; la invocación de un comando de teclado sí es una vía documentada. No se añade host_permission ni permiso sensible; se reutilizan registro, verificación de destino y gesto explícito. Si falta acceso, se informa y se ofrece Ctrl+Mayús+U (configurable; posible conflicto de atajo) o icono. El comando no registra ni envía por sí solo. Registro lateral reconsulta pestaña activa y rechaza contexto obsoleto; permite también el flujo de actualización existente. No hay prueba física del atajo en Edge del titular ni se garantiza que cualquier pestaña sea registrable sin otorgar acceso.
Commit de candidata `c530313423a3e2e8ad89195693761792127580bf`: se elimina retorno silencioso de resumeRow con crédito previo; acción de reanudación común para fila/detalle con crédito, recuperación sin envío y aviso para nuevo clic, bloqueo con motivo visible; popup reanuda directamente con ajustes guardados y confirmación, sin abrir otra pestaña. Panel conserva edición de borrador en flujo normal; inicio de nueva sesión mantiene confirmación de presupuesto y waitStreak=0. Se conserva conciliación ante entrega incierta y controles de identidad, concurrencia, presupuesto y permiso. No se afirma que el defecto inspeccionado sea la causa única de la incidencia real. Fixture usa tres informes WAITING correlacionados, dos transiciones pilotDue y pilotEnded al tercero, verifica ausencia de cuarto envío automático, reanudación explícita, configuración y racha reiniciada, sin duplicado. UI prueba cancelación y reanudación directa en popup, crédito desde fila, registro lateral exacto, ausencia de acceso y cambio de pestaña. Sin integración real ni coste.
CI exacta [48093284665](https://github.com/mxlzz/chat-monitor/actions/runs/48093284665): 24/24 jobs success. 108 consolidación, 23 contrato, 13 registry, 80 storage, 541 core (también V8), 14 audio, 35 history, 101 popup, 273 native, 154 layout (17/44/44/49), 10 actual MV3 lineage storage. Fixtures aislados, no ChatGPT real. Autoevaluación: criterio de estabilización en pruebas cumplido; aceptación local del titular pendiente. El nuevo job se ejecutó por cambio de workflow; añadir patrón de ruta de candidata nueva al próximo cambio de workflow (no es fallo de este run). No implementar aún editor de tags, modos de instrucciones ni automatizaciones múltiples. R5 diferido.
Paquete `releases/Chat-Monitor-0.18.1.zip`, blob `d1405df88a08719d9335d4828849c0257b1ce538`, 377346 bytes, CRC32 c0c424d1, 19 entradas runtime ZIP STORE, verificación SHA-1 Git de cada fuente, CRC local/central, directorio y EOCD; 13 archivos reutilizados de 0.18.0 solo cuando coincide hash. Fuentes release `experiments/edge-e13-local-release-0181/` copian los blobs exactos de candidata. Siguiente: instalar sobre misma carpeta previa con pausa/respaldo, comprobar reanudación de los dos chats afectados y registro lateral (con/sin acceso). No iniciar nueva versión por defecto; agrupar incidencias reales y mantener propuestas 0.19.0 sujetas a acuerdo.


## 0.18.2 — corrección de regresiones de navegación (2026-12-08)
Titular reportó que nombre y Abrir abrían configuración. [Auditoría A-E13-0182](audits/A-E13-0182-navigation-regression.md) identifica rutas incorrectas, foco de pestaña no verificable, consumo compartido de solicitud, duplicación de panel avanzado y carreras de registro; corrige en candidata 50bad53a7ea781c38ddc24a4a3fedff88b0b9b94. Nombre/Abrir abren solo chat; Ajustes separado; Reanudar usa ajustes guardados sin navegar; recuperación previa explícita, reanudación tras WAITING conserva política, confirmación y no duplicación. Fallback apertura nueva solo con confirmación; acceso temporal insuficiente puede impedir localizar un chat existente. Registro lateral y reconexión revalidados, no permisos nuevos; ninguna acción real ejecutada. CI 48196420474 25/25, 541 core, 178 layout, 273 native, 10 MV3 linaje, demás suites positivas. Inventario 19 archivos, sintaxis 9 JS, ID directos sin faltantes; auditoría de cambios y rutas, no garantía integral del host real. ZIP `releases/Chat-Monitor-0.18.2.zip` blob a8c4a2eae10a8aabc2b6cac21e8eb695f575914b, 379859 bytes, CRC32 418c7bab, 19/19 hashes. Próximo: aceptación titular de navegación, WAITING y registro; no iniciar 0.19.0 hasta estabilidad.

## Consolidación 1.0 aprobada (2026-12-09)
El titular autoriza ampliación del acceso de navegador y plan de consolidación. Plan activo [CONSOLIDATION-100.md](CONSOLIDATION-100.md); auditoría [A-E13-100](audits/A-E13-100-consolidation-access.md). Primera unidad implementada en candidata aislada `experiments/edge-e13-consolidation-100/`, permiso host opcional limitado a chatgpt.com, catálogo de metadatos locales y foco explícito, sin nueva lectura de respuestas ni envío/registro automático. El permiso de navegador no establece autorización del servicio. Base 0.18.2 intacta y no se distribuye candidata parcial. V8 36 catálogo y 541 core; CI 48228060877 falló por fixture historial sin módulo, corregido en 82203449f60de9f1e7eab38d470d9980d3f1b0af; CI 48228161384 success con 194 layout, 273 native, 10 MV3 y suites restantes positivas. Próxima unidad: consolidar navegación/registro/reconexión e interfaz única con paridad funcional; preservar autoridad de sesión y datos. R5 diferido. No aprobación de semántica pendiente de tags/modos/reglas múltiples.

## Consolidación 1.0 RC1 — candidata funcional aislada (2026-12-09)
[A-E13-100 RC1](audits/A-E13-100-rc1-consolidation.md): agrupadas navegación exacta, registro por selección explícita, popup/lateral/completo con mismos ajustes, diagnóstico integrado y retirada de UI avanzada duplicada; coordinación de sesiones modular, revocación de host pausa, datos sin migración destructiva y rollback simulado con worker 0.18.2. Código final 9b0528c0d60ca8c9db721f4e87ccf43e75b6abde, CI 48300031956 success (43 catálogo, 16 autoridad, 553 core, 213 layout, 273 native, 10 MV3 linaje; 101 popup histórico baseline). Fallo side 48298570251 corregido y registrado. Reducción UI 27.7% vs 0.18.2, runtime 6.3%, motor/protocolo/linaje intactos. RC1 separado `candidates/Chat-Monitor-1.0.0-rc1.zip`, blob 61eb3c85167b313f3295080b2e66d0ee34226dad, 356258 bytes, 21 entradas, CRC32 13a22e7. No release estable ni nueva automatización real autorizada: pendiente aceptación aislada del titular y autorización aplicable para ampliar interacción real. 0.18.2 se mantiene disponible, R5 diferido. No declarar producto final.

### RC2 — correcciones solicitadas 2026-12-09
H0.12.E13.100.RC2.START_PRESETS: agrupar arranque visible, nombre no interactivo y configuración predeterminada reutilizable según [contrato](audits/A-E13-100-next-start-presets.md). RC1 permanece aislada y pendiente de aceptación; no ampliar alcance real.

## Aprobación de diagnóstico y mini monitor configurable — 2026-12-09
Titular aprueba diagnóstico exportable RC2 y mini monitor PiP RC3. El mini monitor permitirá activar/desactivar independientemente recuento, lista de chats, estados y detalles (incluido próximo envío); preferencia persistente local, sin cambios a sesiones. Mantener opción chats + estados sin recuento; evitar vista vacía con acceso a ajustes. Reusar snapshot y funciones existentes, verificar compatibilidad Edge/Chrome y dependencia del origen antes de empaquetar. No instalar PowerToys ni ampliar permisos automáticamente. Diagnóstico: exportación compartible por lista positiva, eventos propios previos al job, buffer acotado y sin telemetría, conforme auditoría de propuesta. RC2 primero; RC3 después de regresiones RC2.

## RC2 — primer corte de código (2026-12-09)
Se modifica candidata aislada (no ZIP) para hacer nombre no interactivo, presentar causa de inicio bloqueado y resultado de cancelación, y reutilizar defaults incluyendo periodicidad, perfil y estado esperado. Cargar afecta borrador, guardar separado; no altera sesión activa, créditos, identificadores ni mensajes puntuales. Defaults legados compatibles. Aceptación real y pruebas de UI/worker pendientes; no declarar reparación de incidencia específica. Siguiente: diagnóstico exportable y regresiones agrupadas. [Evidencia](audits/A-E13-100-rc2-start-presets-stage.md).

## RC2 — corrección de fixture, intervención directa y seguimiento pasivo (2026-12-09)
Titular solicita estados y aviso de fin aunque no inicie sesión, y resolver intervención desde popup. Separar observación sin envío de sesión automática, no inferir finalización por carga de pestaña, ni ampliar lectura/interacción real sin permiso aplicable. ChatGPT ofrece notificaciones nativas de respuestas y actividad; alternativa parcial preferida donde disponible. Contrato de seguimiento pasivo y notificación interactiva en [auditoría](audits/A-E13-100-rc2-review-passive.md); diseño/fixtures aislados antes de operación real. En RC2 se añade Resolver a fila de intervención que abre respuesta manual en misma UI, no envía ni reanuda por sí solo. CI 48333291497 falló test-monitor por selector obsoleto del nombre; 553 core y 273 native positivos. Código a3841cebf4d1b36cc0778c38a3961b0d6558a26c actualiza pruebas a nombre informativo, foco en Ajustes, acción Resolver y separa sessionStopped de pilotEnded. CI 48337115037 pendiente al registrar; no paquete nuevo. Continuar regresiones y empaquetado RC2 tras positivo, luego PiP RC3; seguimiento pasivo condicionado a permiso y evidencia, no retrasar correcciones independientes.
