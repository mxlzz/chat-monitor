# E6.BROWSER — prueba voluntaria e inocua
No accede a ChatGPT, no envía mensajes, no amplía los permisos de 0.1.8. Es una extensión separada: dejar la funcional intacta. No requiere instalar Python: se puede utilizar Windows PowerShell 5.1 incluido en Windows. Alternativamente, usar Python 3 si ya está instalado.

1. Ejecutar iniciar-sin-python.cmd en Windows (alternativa si Python ya está instalado: iniciar.cmd o python server.py). Mantener la ventana abierta.
2. En edge://extensions, modo desarrollador, cargar la carpeta extension de este experimento.
3. Abrir http://127.0.0.1:18761/A y http://127.0.0.1:18761/B en pestañas distintas. En cada una abrir el icono de E6 y pulsar Registrar pestaña A o B.
4. Abrir http://127.0.0.1:18761/C en una tercera pestaña, abrir el icono E6 y pulsar Comprobar A y B. Anotar ambos resultados y el foco. Se espera A y B OK OCULTA y C CONSERVADO.
5. Navegar la pestaña A a http://127.0.0.1:18761/A2. Volver a C, comprobar. Se espera rechazo de documento antiguo (o identidad cambió) y por pestaña DOCUMENTO/URL CAMBIÓ. B permanece OK.
6. Navegar A a http://127.0.0.1:18762/A3. Volver a C, comprobar. Se espera acceso rechazado incluso por pestaña. Cerrar B y comprobar desde C: se espera rechazo de B. No activar E6 en A2/A3.
7. Compartir solo los textos del diagnóstico. Deshabilitar E6 y cerrar servidor al terminar.

Si un resultado difiere, conservarlo: no modificar permisos ni repetir por aproximación.
