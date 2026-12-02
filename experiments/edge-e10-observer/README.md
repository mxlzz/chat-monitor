# E10 observador 0.2.0
Extensión separada, no requiere servidor, Python ni nuevos permisos. No tiene función de envío. Cargar extension como extensión descomprimida en Edge. Mantener 0.1.9 sin modificar, deshabilitarla temporalmente durante ensayo.

## Ensayo real voluntario
Solo una conversación descartable seleccionada manualmente, no investigaciones activas. Asegurar que no hay envío incierto pendiente de E8.
1. Desde el chat ya abierto, abrir E10 y pulsar Iniciar observación, confirmar. Cerrá popup.
2. Enviá manualmente una consulta inocua corta (por ejemplo, "Explicá qué es un triángulo en tres frases"). Dejá completar normalmente. Abrí E10, pulsá Detener y ver registro. Copiá exclusivamente el registro diagnóstico (no chat, títulos, URLs ni capturas). Identificalo como NORMAL y confirmá visualmente si terminó.
3. En el mismo chat, iniciá otra observación. Enviá manualmente una consulta inocua que genere varias frases (por ejemplo, "Explicá en diez párrafos la diferencia entre un cuadrado y un rectángulo"). Cuando veas el botón Detener, pulsaló manualmente una vez. Después de que la interfaz se estabilice, pulsá Detener y ver registro en E10. Identificalo como CANCELADO; compartí el registro diagnóstico. Si no llegaste a detenerlo, informá el resultado sin repetir innecesariamente.
4. Opcional solo si un error/pausa/aprobación sucede naturalmente durante esas consultas: identificarlo como tal. No provocar errores de cuota ni otros bloqueos. No intentar envíos adicionales.
El plazo es de 3 minutos por observación, 400 ms de muestreo nominal; registra transiciones, no cada muestra, y gaps mayores a 2,5 s. Si cambiás de pestaña pueden aparecer gaps; no representan fin. No hay captura de texto ni inspección de red. Todas las conclusiones son UNKNOWN hasta validar un discriminante. La marca DETENER_MANUAL representa clic humano observado en un control reconocido, no demuestra resultado de cancelación. Al cerrar o recargar la pestaña se pierde registro; deshabilitar observador al terminar.

## Fixture propio
fixture.html contiene controles propios de prueba. La versión de observe acepta también URL local exacta http://127.0.0.1:18761/A para pruebas aisladas. No usar servidor E6 sin reemplazar su página A por este fixture; no se requiere ejecutar este paso en la PC para ensayo real. test.cjs prueba la función con DOM/reloj simulados y no instala nada.
