"""Only synthetic local fixtures, no external connections or user data."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread, Event

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        marker = self.path.strip("/")
        if marker not in {"A", "B", "C", "A2", "A3"}:
            self.send_error(404)
            return
        html = f'<!doctype html><meta charset="utf-8"><title>Fixture {marker}</title><body data-fixture="{marker}"><h1>Prueba E6 — {marker}</h1><p>Página local sintética; no contiene datos de ChatGPT.</p></body>'
        body = html.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == "__main__":
    servers = []
    try:
        for port in (18761, 18762):
            server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
            servers.append(server)
            Thread(target=server.serve_forever, daemon=True).start()
        print("Prueba E6 activa. Abrí en Edge:", flush=True)
        for marker in ("A", "B", "C"):
            print(f"http://127.0.0.1:18761/{marker}", flush=True)
        print("Cerrar esta ventana para detener.", flush=True)
        Event().wait()
    except KeyboardInterrupt:
        pass
    finally:
        for server in servers:
            server.shutdown()
            server.server_close()
