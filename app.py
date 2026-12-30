"""Serve only the public UI on loopback. All key operations run in the browser."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser
import sys

ROOT = Path(__file__).resolve().parent / 'static'
FILES = {'index.html':'text/html; charset=utf-8','app.js':'text/javascript',
         'styles.css':'text/css','logo-diskal.png':'image/png','favicon.png':'image/png'}

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        name = self.path.split('?')[0][1:] or 'index.html'
        if name not in FILES:
            return self.send_error(404)
        body = (ROOT/name).read_bytes()
        self.send_response(200)
        self.send_header('Content-Type',FILES[name])
        self.send_header('Content-Length',str(len(body)))
        self.send_header('Content-Security-Policy',"default-src 'self'; connect-src 'none'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'")
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(body)

if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 8787),Handler) as server:
        url = f'http://127.0.0.1:{server.server_port}/'
        print(url, flush=True)
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
