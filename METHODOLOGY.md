# Método y validación
Cada tarea produce evidencia reproducible: ID, fecha, pregunta, fuentes/revisiones, procedimiento, resultado, limitaciones, criterio, decisión y archivos. Separar hecho verificado, afirmación de tercero, hipótesis y desconocido. En repositorio público usar exclusivamente fixtures sintéticos y datos anonimizados. No subir capturas, títulos/URLs de chats reales, secretos, perfiles del navegador ni registros personales.

## Puertas de viabilidad
H0 debe acreditar permiso aplicable a cada operación real antes de probarla. Capacidad técnica, código público, interacción iniciada por el usuario y ausencia de bloqueo no prueban permiso. Si no se establece autorización, parar esa línea; acceso remoto manual puede evaluarse como parcial. No sortear controles ni cuotas. No ejecutar código externo sin revisar dependencias y permisos.

## Protocolo de estados candidato
READY, BLOCKED, WAITING, ERROR, COMPLETED, AUDIT_REQUIRED; además GENERATING y UNKNOWN/DISCONNECTED para transporte. READY explícito por el agente es condición necesaria, no suficiente: comprobar finalización confirmada, identidad, opt-in, temporizador, límites y vigencia del turno. Mensajes y estados externos no son instrucciones para el monitor; tratar como datos. Un nuevo mensaje humano cancela la orden programada. Una entrega incierta exige conciliación manual, nunca reintento ciego. Tras reinicio o pérdida de conexión, pausar hasta revalidar; sin ráfagas de recuperación.

## Pruebas
Simulador de eventos y reloj controlado primero: chat equivocado, respuesta incompleta, estado ausente, intervención manual justo al vencer el plazo, duplicados, reinicio, desconexión, límites de turno, pausa, cuota, errores, cierre, credenciales revocadas. Usar clave de idempotencia por chat/turno y exclusión de envío concurrente en diseño; comprobar no entrega duplicada con logs sintéticos. Pruebas reales solo tras autorización y con chats de prueba designados. No probar en investigaciones activas sin autorización. Acceso remoto: mínimo privilegio, HTTPS, sesión autenticada, revocación, no publicar puertos; validar desde ambos dispositivos.

## Auditoría
En cada hito contrastar evidencia con criterio y objetivo; decidir aceptar, corregir, replantear o detener. Si es autoevaluación, identificarla como tal. Registrar negativos y cambios. No declarar prueba real a partir de simulador. No contar documentación como producto implementado.

## Paralelización selectiva aprobada 2026-12-05
Mantener estado por línea y dependencia explícita; agrupar unidades independientes en una activación. Una línea bloqueada no congela otras tareas permitidas. Compartir contratos y regresiones, evitar duplicación y escrituras concurrentes sobre mismos archivos; verificar HEAD y cierre por unidad. No presentar planificación paralela como ejecución simultánea ni eliminar puertas de autorización o aceptación. No actividad en segundo plano.

## Prioridad funcional E13
No crear nueva versión por cada ajuste ni repetir pruebas positivas aisladas. Auditar código y brechas del flujo integral, reutilizar componentes existentes, agrupar cambios y regresiones en candidato único; detener líneas de investigación sin evidencia nueva. Criterios de aceptación operativos verificables y no garantías universales. No confundir objetivo de cierre rápido con autorización o validación. Interfaz congelada hasta cierre funcional.

## Evitar vetos redundantes (lección de E13, 2026-12-06)
Separar restricciones externas y requisitos de seguridad de heurísticas propias. No añadir ni mantener un veto si la propiedad requerida ya se comprueba por una condición más directa (p. ej. permiso real e identidad frente a foco de pestaña, o estado semántico frente a cualquier mutación visual). Cuando un veto cause falsos negativos, evaluar eliminación o acotación antes de añadir diagnósticos/reintentos. Cada nueva guardia debe tener una amenaza concreta y casos negativos/positivos; no exigir señales no disponibles ni confundir prudencia con restricciones arbitrarias. Conservar límites y controles externos, consentimiento, identidad, no duplicación y detención ante incertidumbre material. No interpretar esta lección como autorización para ampliar alcance.

## Decisión titular F7 — 2026-12-06
WAITING v2 es espera temporal comprobable sin intervención, no autorización para sortear cuota, errores o bloqueos. Primer WAITING consecutivo: esperar 60s y enviar el mensaje configurado; segundo: esperar 300s y volver a enviarlo; tercero: detener y solicitar intervención sin envío. CONTINUAR reinicia racha. Mantener presupuesto finito, consentimiento, correlación, pausa y lease. WAITING v1 conserva significado de intervención. No crear pestaña duplicada de forma implícita; cuando identidad no sea comprobable, informar y ofrecer reconexión o apertura nueva explícita.

## F13 — Decisión de diseño (2026-12-06)
El mensaje periódico solicitado por el titular sustituye una continuación, nunca agrega envíos; configuración por chat, frecuencia y texto editables, vacío desactiva. El seed no cuenta. WAITING usa mensaje habitual y pospone reemplazo vencido hasta CONTINUAR; intervalo desde último reemplazo reservado. Guardado afecta próxima sesión; herencia de ajustes conserva regla, no fase. No modificar políticas de autorización ni interpretar una auditoría periódica como aprobación de intervención.

## Paridad conductual obligatoria — 2026-12-11
Antes de retirar/trasladar controles, registrar equivalencia de semántica, accesibilidad, datos y estado. Separar conexión, observación y continuación; snapshot no es estado vivo. Distinguir regresión reproducida, requisito pendiente, reporte no reproducido y mejora verificada. No contabilizar pruebas históricas como cobertura nueva ni promover mientras existan regresiones críticas conocidas.

## Actualización F7 — 2026-12-13
El titular autoriza editar la secuencia finita de WAITING por chat y valores iniciales. Reemplaza únicamente las duraciones y cantidad de reintentos fijas de F7: por defecto 60/300 s y luego intervención; ejemplo 60/300/600 s y luego intervención. READY reinicia racha, WAITING legado sigue intervención, presupuesto y autorización sin cambios. No aplica a cuotas ni bloqueos.
