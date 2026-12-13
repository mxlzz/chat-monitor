# Migración de instalación — implementación incremental


## Actualización de instalación — checkpoint origen (2026-12-13)
Titular autoriza implementar migración. RC8 ZIP intacto, aceptación física pendiente. Candidata de desarrollo: worker añade preparación explícita de actualización con cerrojo de operaciones/eventos, checkpoint local durable y revocación atómica de tokens, detención solicitada por chat, conservación del informe, saldo, racha y fase; separación de confirmación de detención y revocación. Una preparación en curso se puede repetir; sellada es idempotente. Bloquea nuevas órdenes mientras está preparada, incluso tras recarga. Cerrar preparación exige id exacto y no envía ni reactiva. No se introduce nuevo mecanismo de acceso al servicio; no hay migración entre instalaciones ni recuperación automática implementadas todavía. Prueba V8 core con mocks: 809 assertions passed. CI pendiente. Siguiente: validar checkpoint, agregar UI y recuperación por lote sin seed ciego, exportación/importación completa después; no empaquetar parcial.

## Limitaciones
Checkpoint de la misma identidad, no copia completa ni importador. Guarda referencias a trabajos y evidencia, no autoriza un lease nuevo. La generación de ChatGPT no se interrumpe por la pausa del monitor. Pendientes pruebas de carrera nativas y recuperación de una preparación interrumpida, UI, manejo de distintos IDs y autorización aplicable a cualquier nuevo mecanismo de observación. No utilizar como actualización distribuida todavía.
