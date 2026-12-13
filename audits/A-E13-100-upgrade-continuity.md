# Migración de instalación — implementación incremental


## Actualización de instalación — checkpoint origen (2026-12-13)
Titular autoriza implementar migración. RC8 ZIP intacto, aceptación física pendiente. Candidata de desarrollo: worker añade preparación explícita de actualización con cerrojo de operaciones/eventos, checkpoint local durable y revocación atómica de tokens, detención solicitada por chat, conservación del informe, saldo, racha y fase; separación de confirmación de detención y revocación. Una preparación en curso se puede repetir; sellada es idempotente. Bloquea nuevas órdenes mientras está preparada, incluso tras recarga. Cerrar preparación exige id exacto y no envía ni reactiva. No se introduce nuevo mecanismo de acceso al servicio; no hay migración entre instalaciones ni recuperación automática implementadas todavía. Prueba V8 core con mocks: 809 assertions passed. CI pendiente. Siguiente: validar checkpoint, agregar UI y recuperación por lote sin seed ciego, exportación/importación completa después; no empaquetar parcial.

## Limitaciones
Checkpoint de la misma identidad, no copia completa ni importador. Guarda referencias a trabajos y evidencia, no autoriza un lease nuevo. La generación de ChatGPT no se interrumpe por la pausa del monitor. Pendientes pruebas de carrera nativas y recuperación de una preparación interrumpida, UI, manejo de distintos IDs y autorización aplicable a cualquier nuevo mecanismo de observación. No utilizar como actualización distribuida todavía.


## Migración local e interfaz (2026-12-13)
CI 49160521038/job 151228077159 exacta 4318c5c positiva: 809 core, 503 native, 409 UI y restantes suites. Se añade transferencia local versionada con bloqueo EXPORTED, validación de registros/índice/revocación y claves, importación a destino vacío previa confirmación de origen desactivado, reimportación idempotente, preservación de diarios y UI/borradores, sin storage.session ni latches/bindings. Interfaz Preparar, Exportar y bloquear, Importar, Recuperar datos y créditos. Recuperación sin envío: sólo recibo READY coincidente y detención confirmada; demás revisión. Retención automática inhibida durante preparación. Primera ejecución V8 de variante previa: 824 positivas; escritura superó límite de llamadas, HEAD intacto; reconstrucción con ajustes menores de texto y campo opcional, verificar CI y pruebas locales de versión exacta. Exclusividad offline no demostrable frente a copias múltiples o rollback antiguo; exige origen desactivado y único destino. WAITING y generación no se reanudan automáticamente; no ampliar mecanismo de observación sin permiso aplicable. Pendientes pruebas de recibo READY, UI nativa, fallos, esquema y continuidad. RC8 ZIP intacto; no empaquetar parcial.


## Regresiones y ajuste de fixtures de migración (2026-12-13)
Commit ee608f2: V8 exacto 824 positivas. CI 49162004849/job 151232849838 falló después de catálogo positivo: test-config-races extrae bloque desde configCandidate hasta setTheme y absorbió handlers nuevos no presentes en mock. Se separa bloque sin recortar tests históricos. Ajustes: restaurar UI importada desde checkpoint antes de desbloquear si escritura previa se interrumpió, preservar fase/razón de pilotos ya inactivos, no duplicar recibo. Nuevas pruebas core: READY cerrado recupera saldo exacto, WAITING conserva tiempo y exige revisión, informe cambiado no promueve crédito, pausado/finalizado no reanudados, release repetido no duplica. Fixture browser: cancelar preparación, confirmar y recuperar sin seed. CI exacta pendiente. No prueba real ni empaquetado; sigue pendiente recuperación de turno en curso y prueba autorizada de reanudación sin seed adicional. No se afirma exclusividad entre copias independientes del archivo.


## Integridad de transferencia y reconexión por lote (2026-12-13)
CI exacta 51c5476 run 49162141276/job 151233278217 completed/success; logs inspeccionados: 842 core, 503 native, 418 UI (59/122/122/106/9), 700 política, 113 consolidación, 11 diferenciales, 10 MV3 y demás suites positivas. V8 exacto 842. Se añade SHA-256 nativo del contenido del archivo (detección de alteración accidental, no firma/autenticación), identidad de digest en reimportación, recuperación explícita de créditos READY de piloto huérfano no cancelado al actualizar RC8 (sin lease nuevo), drenaje de cola de índice previa a preparación, resultados persistidos y reconexión por lote mediante mecanismo existente sin solicitar permisos ni enviar. Tests nuevos de digest modificado, crédito huérfano y reconexión parcial. CI exacta pendiente. El flujo no puede restaurar automáticamente una generación o un countdown vivo perdido: falta evidencia actual de la respuesta y autorización aplicable para un nuevo adaptador; no afirmar reanudación automática. La reconexión restablece registro, no permiso ni sesión. No se empaqueta parcial.


## Recuperación de créditos de sesiones interrumpidas (2026-12-13)
CI exacta 9f06fe1 run 49162364738/job 151233992248 success: 847 core, 503 native, 421 UI (59/123/123/107/9), 700 política, 113 consolidación, 11 diferenciales, 10 MV3, restantes suites positivas. Se constata que engine pilotHold/DOM baseline son memoria viva: pilotStop destruye lease; no hay read/adopt persistente al recargar. No se simula evidencia ni se amplía interacción del servicio. Se reutilizan handoffSnapshot, resumeDestination, nextPolicy y conciliación existentes: recuperación de saldo READY/WAITING y reservas pendientes del mismo job, sin devolver crédito incierto; NOT_SENT comprobado puede recuperar unidad; informe cerrado modificado o terminal/escalado no se reactiva. Mantener tiempo restante congelado al recuperar WAITING/READY, racha WAITING, ajustes y contador; exigir revisión explícita del turno antes del envío existente (sin nueva interfaz), checks en reserva y arranque, pendiente de entrega sigue bloqueada por diario hasta conciliación existente. Recuperar datos no envía. Nuevos fixtures de importación, conciliación, consumo, espera, racha. No reanudación autónoma de observador perdido ni ejecución real; CI pendiente. RC8 ZIP intacto. 


## Corrección del fixture de espera restaurada (2026-12-13)
CI 49163494255/job 151237595338 sobre 1eaff45 falló en última aserción WAITING (catálogo, configuración, autoridad previas positivas; no se ejecutaron suites posteriores). El mock storage clona preferencias al registrar de nuevo: la prueba mutaba una referencia anterior a ese clonado, no el dato vigente. Se modifica exclusivamente fixture para avanzar el reloj de la fecha límite en el objeto vigente y mostrar resultado ante fallo. CI exacta pendiente; no declarar recuperación validada todavía.


## Importación en una sola operación (2026-12-13)
CI fda0808 run 49163571145/job 151237834167 completed/success, logs exactos: 857 core, 503 native, 421 UI (59/123/123/107/9), 700 acción, 113 consolidación, 11 diferencial, 10 MV3, resto positivo. Titular pide reanudar al importar sin botón extra. Se consolida confirmación de importación -> restauración UI -> liberación/checkpoint y recuperación de créditos -> reconexión existente por lote, sin segunda confirmación. Botón de recuperación sólo visible si checkpoint SEALED (misma identidad o interrupción); reimportación RELEASED no sobrescribe datos de UI ni repite reconexión. Pruebas de navegador nuevas: cancelar, confirmar una vez, secuencia exacta sin seed, ocultación control, repetir. No se sustituye la comprobación real del último turno por el consentimiento global: el observador previo fue invalidado, no existe todavía prueba vigente de continuidad ni autorización para un adaptador nuevo; por tanto no se afirma reanudación de envíos automática. Decisión: no usar humanVerified ficticio ni confiar en reporte histórico. Próximo validar CI y evaluar una recuperación de continuidad verificable en entorno sintético sin modificar permisos ni interactuar con el servicio real. RC8 ZIP intacto.


## WAITING configurable e importación — 2026-12-13
Titular autoriza secuencia de esperas configurable y pide reanudar al importar. CI 6582852 run 49165997199/job 151245548947 falla fixture UI de importación, núcleo y native previos positivos. Se cambia File.text del fixture a mock determinista (sin I/O bajo tiempo virtual) y se incluye secuencia en error. WAITING configurable por chat y valores iniciales: lista de minutos, defecto 1,5; ejemplo 1,5,10 -> cuarta intervención; lista vacía -> inmediata; validación finita, configuración congelada por piloto, propagación a transporte existente, recibo y restauración, contador según longitud. Sin cambio de protocolo/nonce ni permisos. CI pendiente. La continuidad automática de un observador invalidado sigue bloqueada por falta de prueba vigente/permiso aplicable; no se fabrican confirmaciones ni se prueba en servicio real. No empaquetar.


## Compatibilidad de respaldo WAITING (2026-12-13)
Se corrige el lector de configuración para formato 3 ya emitido por secuencias WAITING, preservando formatos 1/2; texto UI actualizado. Se añaden pruebas de roundtrip y plantilla entre chats. CI exacta pendiente; no declarar candidata integral.


## Compatibilidad de proyección WAITING (2026-12-13)
CI 8957f32 run 49169109609 falló en paridad de proyección 0.18.2: campo waitTotal aparecía también para pilotos sin configuración personalizada. Se emite sólo si la secuencia fue configurada, UI ya tiene fallback 3. CI exacta pendiente; corregir sin modificar fixture histórico. 


## Validación integral de WAITING y transferencia (2026-12-13)
CI exacta 5d33afe run 49169242700/job 151255918818 success, logs inspeccionados: 862 core, 503 native, 435 UI (61/127/127/111/9), 700 acción, 113 consolidación, 11 diferencial, 10 MV3 y suites restantes positivas. Se valida corrección del fixture de importación y paridad por defecto, y se agregan pruebas de integración sintética de secuencia 60/300/600 s con reloj virtual, reinicio worker durante tercer WAITING, escalada cuarta, lista vacía; transferencia entre instalaciones de ajustes y recibo de generación interrumpida, restauración de tercer WAITING con saldo, demora y racha. Criterio: cero envíos extra y no tocar el motor/autoridad. CI exacta de ampliación pendiente. No se simula permiso ni se declara reanudación autónoma de turno perdido. 


## Corrección de reloj sintético para tercer WAITING (2026-12-13)
CI 3657265 run 49170014455/job 151258382798 failure: 865 core positivas, incluida migración personalizada y tercera espera con racha 2/3; fallo native en envío al vencer la tercera demora. Causa identificada en fixtureSetTimeout: sólo reconoce 60/300 s, programaba 600 s en reloj real en vez de reloj virtual. Se añade 600000 ms a la lista, sin modificar runtime ni criterios. Nueva CI pendiente.


## Auditoría del STOP producido por la propia migración (2026-12-13)
CI exacta b6b7ea2 run 49170140766/job 151258779949 completed/success, 865 core, 518 native, 435 UI, 700 acción y suites restantes positivas. Se identifica en lectura de engine.js una discrepancia adicional: cancelHeld invalida lease con STOP y persiste continuationFailure/diagnóstico; release exigía JSON idéntico y rechazaba un cierre históricamente válido. Se permite sólo STOP de una detención confirmada con mismo job, informe anterior correlacionado y campos semánticos idénticos, excluyendo diagnóstico; conserva crédito y exige revisión vigente, no restituye lease ni envía. pilotStop espera persistencia del observador detenido. Añadida prueba real del motor DOM sintético de preparación, reporte STOP, recuperación sin envío y revocación. HUMAN u otra modificación material sigue sin promoverse. CI exacta pendiente. Esta mejora no constituye autorización de nueva observación ni adopción automática del turno perdido.


## Reanudación conjunta explícita de sesiones migradas (2026-12-13)
CI exacta f2ec99d run 49170311593/job 151259332008 success: 865 core, 524 native, 435 UI, 700 acción, 10 MV3 y restantes positivas. Titular pide botón Reanudar todas antes de RC9. Se implementa en cabecera del panel completo/lateral, visible únicamente si hay créditos de migración anteriormente habilitados; una confirmación lista destinos/saldos y exige revisión humana de los últimos turnos listados. Usa exclusivamente resumeDestination existente, no nueva observación ni vía de envío, comprobación de snapshot tras confirmación, recibo/identidad/revisión exactos, exclusión de pendientes, espera vigente, final/intervención y pausados antes de migrar; pausa durante confirmación invalida lote en esa vista; sin reintento. Informe individual de resultado. No inicia sesiones nuevas ni inventa humanVerified sin confirmación explícita. Pruebas UI de cancelación, lote de dos, exclusiones y visibilidad. CI pendiente. No se resuelve adopción automática del observador ni se prueba servicio real; empaquetar RC9 sólo tras CI positiva, como candidata parcial con recuperación conjunta explícita.


## Clasificación de acción conjunta (2026-12-13)
CI b15268d run 49172854989/job 151267465067 falló en catálogo estático: el control ya inventariado no estaba clasificado en familia session. Se corrige clasificación, sin cambiar runtime. Nueva CI pendiente.


## Validación de concurrencia del lote RC9 (2026-12-13)
288bd29 corrige catálogo, pero no genera run push por filtro de rutas. Se añade comparación del informe visible tras consentimiento y pruebas de cambio de informe y pausa durante confirmación conjunta. No cambia transporte ni permisos. CI del nuevo commit pendiente; no empaquetar hasta confirmar.
