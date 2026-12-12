# Auditoría diferencial y replanteo de consolidación 1.0 — 2026-12-11
Base: 9fe82fef0aa36c94b9d3fe4ae145c5765d549c57. Referencia anterior a integración: release 0.18.2, experiments/edge-e13-local-release-0182/. Último paquete RC4: fuente exacta 84ea5d503b790bb495f438b5c441099196a9f755. Candidata actual experiments/edge-e13-consolidation-100/. Titular informa inicio silencioso recurrente, Mini Monitor no visible, pérdida de utilidad de observación sin sesión y funciones ausentes. Sin datos privados, prueba instalada ni identificación de versión efectiva.
## Dictamen
Rechazar aceptación operativa de consolidación: no supera criterio de paridad. Las suites verdes no contradicen el resultado negativo de uso. Usar 0.18.2 como referencia y opción de rollback manual, no afirmar que es infalible ni revertir automáticamente. Conservar mejoras verificables posteriores; comparar recuperación de componentes previos vs reparación mediante diffs pequeños. Sin paquete ni cambios runtime.
## Inventario estructural
Comparados manifest, monitor HTML/JS, popup HTML/JS, worker, profiles, engine; contraste CSS y auditorías RC1–RC4. Monitor: 60 botones estáticos vs 73; 40 campos/details con ID vs 51; ninguno de los 40 IDs retirado. Se eliminaron advanced/advancedSettings. Popup avanzado anterior tenía 32 botones y ahora es enlace de compatibilidad. Inventario lexical de m.type === literal no muestra rutas antiguas eliminadas; añade diagnosticExport, diagnosticUI, listOpenChats, openCatalogTab, inspectCatalogTab, quickReviewOpen. No equivale a prueba conductual de dispatch. Manifest mantiene permisos previos más host opcional aprobado. Engine: 186 líneas en ambas fuentes, seis distintas (persistencia, cierre, acuse countdown, stop/read, envío inicial). No atribuir incidentes a estos cambios sin prueba ni revertir garantías de persistencia por correlación temporal. Worker, profiles y UI cambiaron ampliamente.
RC4 contiene floatOpen y handler openFloating verificados en fuente del paquete. LEEME histórico menciona RC3. La vista rápida oculta cabecera, popup/lateral derivan al panel completo; sólo panel completo ejecuta requestWindow bajo gesto. CSS ordinario no elimina el botón. Falta prueba física; no atribuir ausencia a API/CSS/versión específica. Mini Monitor no estaba en 0.18.2, incorporado RC3.
## Matriz de equivalencias del popup avanzado retirado
| Control anterior | Destino | Evaluación |
|---|---|---|
| openPanel | openPanel/expandSide | equivalente estructural, verificar foco |
| register | registro contextual/catálogo | equivalente ampliado |
| open | Abrir/detailOpen | verificar pestaña exacta |
| refresh | refresh + diagStatus | semántica dividida: snapshot no es consulta viva |
| rename | rename | equivalente estructural |
| addProtocol, seedProtocol | diagPreview + planSession | sin edición explícita equivalente, instrucción fija |
| send | sendOnce/diagExact | dos semánticas, verificar edición/confirmación |
| pilotStart | start | incidente real no resuelto |
| pilotPause, pilotPauseAll | pause/pauseAll | rutas conservadas, probar carreras |
| observe, stop | diagObserve/diagStop | accesibilidad y proyección degradadas |
| reconcile | reconcile | preservar guardas de entrega |
| restoreSaved | restoreSaved | restaura chat, no plantilla |
| save | save | verificar persistencia |
| latest, copy | diagLatest/diagCopy | trasladados a diagnóstico |
| forget | remove | revisar efectos en preferencias/historial |
| enableNotifications, disableNotifications | notifications | toggle, permiso opcional |
| ackAlerts, ackNews | ackActivity | verificar alcance de selección |
| overviewRefresh, generalNews | refresh/actividad | proyección local, no actividad externa |
| reconnectAll | reconnectAll | recuperación ampliada, aceptación pendiente |
| createProject | createProject/newProject | equivalente estructural |
| historyPreview, historyExport, historyDelete, historyFinish, historySavePolicy | mismos IDs | verificar filtros/carreras |
Trazabilidad estructural, no equivalencia conductual de todas las acciones. Cruzar con inventario previo de 124 controles/25 familias dinámicas/5 acciones externas y requisitos.
## Reproducciones V8
| Estado sintético | 0.18.2 | actual |
|---|---|---|
| registrado sin sesión ni informe | idle | idle |
| observación manual activa, delivery MANUAL | running / Observación registrada | attention / Observación sin confirmar + resume |
| observación manual terminada READY, delivery MANUAL | idle | idle |
| envío único pendiente con generación observada | running | attention / Revisar entrega + resume bloqueado |
| COMPLETED correlacionado después de LIMIT | paused | finished (mejora) |
| READY correlacionado después de WAITING_ESCALATED | attention | paused / Resolución recibida + resume (mejora) |
P0: monitorSnapshot proyecta último informe local, omite modo del job, no verifica observador vivo; checkedAt es fecha de snapshot. Ambas alertList requieren pilot/job y excluyen observación independiente sin piloto. observeTarget existe en ambas: trabajo explícito sin envío, no suscripción persistente a cualquier respuesta manual. RC3 degradó también observaciones legítimas al corregir huérfanas. Separar conexión/binding, observación (inactiva/local/viva confirmada/desconocida/terminada) y sesión (inactiva/activa/pausa/intervención). No activar piloto para monitorear, ni inferir actividad viva de almacenamiento. Distinguir final de turno de final del trabajo. No ampliar extracción/observación real sin permiso aplicable; alternativa nativa de notificaciones parcial.
P0: readDefaults histórico acepta texto legado con marcador personalizado y auto válido; reusableDefaults impone withProtocolV2 y captura excepción con fallback. Repro sintética 17 continuaciones: 0.18.2 devuelve texto/17; actual devuelve Continuá/50/periódico 10. planSession con allowCustomLegacy:true acepta texto como versión 1. Regresión de compatibilidad, no pérdida acreditada de almacenamiento. Preservar valores válidos y mostrar rechazo específico donde no aplicable; no sustituir silenciosamente. No atribuir incidencia real sin evidencia.
P0: inicio silencioso sigue reportado; RC4 distribuido antecede diagnóstico pre-handler, feedback y liberación pending posteriores. Revisar botón visible/oculto/deshabilitado, pending local, borrador/revisión, crédito, conexión, modal, guarda y rechazo worker. No afirmar reparación no distribuida. Sin reintentos de entrega incierta ni borrado.
P1: plantilla compartida corregida después de RC4, test de transferencia simulado, CI 48900875052 sobre base figura success, falta instalación. Modos completo/mínimo/desactivado y múltiples reglas discutidos antes de integración pero no implementados en 0.18.2: requisitos pendientes, no regresiones probadas de ese release. PiP mock de layout reemplaza API en panel; prueba nativa previa usa extensión fixture. Falta gesto físico, popup/lateral, anchura/zoom, ausencia API, segundo panel, foco/cierre origen/reinicio. Lectura en voz alta no implementada: alerta sonora no equivale a TTS. No acreditada API autorizada de lectura remota.
## Recuperación y criterios
1. Grupos P0: proyección y controles de observación independiente con datos existentes/fixtures, compatibilidad de defaults, diagnóstico de inicio visible. Mantener pausa, identidad y entrega. Solicitar versión y captura saneada sólo si necesaria, no repetir export sin evento.
2. Equivalencia de controles y experiencia Mini Monitor en tres superficies; foco, navegación, reconexión, relevo, registro lateral, reanudación/WAITING/pausa, avisos/actividad/historial. Contrastar con 0.18.2 y fuente RC4; pruebas agrupadas de estados y actualización.
3. Modos de instrucciones y reglas múltiples bajo contrato explícito de datos/correlación; defaults 50/10 sólo configuración nueva/elegida, no sobreescribir existentes; sin envíos extra por colisión.
4. Puerta de paquete: trazabilidad de acciones históricas y requisitos; evidencia negativa y positiva por familia; CI candidata exacta, upgrade/rollback sin pérdida ni inicio implícito, prueba física aislada Edge/Windows cuando proceda, limitaciones visibles. No sumar pruebas de código histórico a cobertura de candidata. No nuevo ZIP hasta criterio y autorización aplicable.
Fixture diferencial audits/fixtures/check-e13-100-parity.cjs reproduce matriz y pérdida de defaults; falla mientras regresiones presentes. No integrada en CI todavía. Sintaxis comprobada; funciones reales extraídas ejecutadas en V8, no fichero Node completo. Tras corregir, ejecutar y convertir en guardia de release.
Autoauditoría: comparación estructural y semántica dirigida de módulos principales, controles e historial; no prueba exhaustiva de cada combinación ni diagnóstico causal físico. Dictamen negativo sustentado por reporte y reproducciones.

## Recuperación P0 — observación explícita y plantillas legadas (2026-12-12)
Base 886080949a591d1e3c8a30bc414fc6970a5c3d1e. Proyección de observación explícita separada de sesión mediante modo de job y fallback MANUAL legado; informe almacenado no acredita actividad viva. Controles observar/comprobar/detener fuera de diagnóstico, sin ruta nueva de host ni piloto implícito; inicio de observación independiente del texto habitual, revalidación de destino y no reemplazo de entrega pendiente/sesión activa. Se preservan prioridades de entrega incierta, estado terminal y WAITING. Plantillas: reutilización acepta mensaje legado sin exigir v2 al leer/guardar; validación de inicio permanece en planSession/worker. Fábrica 50/10 sólo si falta clave; plantilla inválida informa error, nuevo registro no recibe sustitución silenciosa y registro existente con ajustes propios no depende de plantilla. Guardado explícito puede reemplazar plantilla inválida. Sin cambios engine/manifest ni ampliación de observación real. V8 con mocks: 5/5 prueba diferencial, 700 aserciones de política y 644 core (incluyendo comparación upgrade/rollback); TextEncoder sintético UTF-8 para compatibilidad del entorno de ejecución. Catálogo recalculado y sintaxis positiva. Fixture UI de observación accesible y sin texto habitual añadida, Chromium/CI pendiente. No prueba instalada ni monitoreo persistente de respuestas manuales. Incidencia real de inicio/PiP aún no diagnosticada. Sin paquete.
