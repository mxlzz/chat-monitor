# E7 — ensayo sobre formularios propios, no ChatGPT
Reutiliza el servidor local E6 sin Python (experiments/edge-e6-browser/iniciar-sin-python.cmd). No cambiar 0.1.8. Cargar extension de E7 como extensión aparte, deshabilitar E6.
1. Iniciar el servidor; abrir A y B (http://127.0.0.1:18761/A y /B) en dos pestañas. Abrir E7 en cada una y registrar. El registro agrega un formulario sintético con contador de entregas, sin conexión.
2. Abrir C (http://127.0.0.1:18761/C). En E7 elegir A, escribir E7-A y pulsar Enviar una orden local; guardar el resultado. Sin salir de C, repetir para B con E7-B. Se espera ACUSE LOCAL 1 / OCULTA y C CONSERVADO en ambos.
3. Sin conciliar A, intentar otra orden A: debe indicar CONCILIACIÓN PENDIENTE; no hay clic. Verificar manualmente A y B: una entrega por formulario, textos correspondientes. Desde C, elegir cada destino y conciliar únicamente después de verificarlo.
4. Navegar A a /A2, cerrar B, volver a C. Probar una orden por destino: ambos deben rechazarse sin escritura. No volver a registrar A2 ni B.
5. Compartir únicamente resultados sintéticos. Deshabilitar E7 y cerrar servidor al terminar.
No usar textos privados. Sin reintentos automáticos, sin cambios de foco programáticos, sin ampliación de permisos. El estado de sesión no sobrevive reinicio de navegador ni actualización: no reanudar pruebas no conciliadas tras reiniciar.
