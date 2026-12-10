"""Serve repeatable gzip assets and count actual response bytes on loopback."""
from collections import Counter
import gzip
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import threading
from urllib.parse import urlsplit

counts = Counter()
sizes = Counter()
guard = threading.Lock()
compressible = (".html", ".json", ".js", ".mjs", ".css")


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/__spot_qa_count":
            with guard:
                payload = json.dumps({"counts": counts, "bytes": sizes}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return
        target = self.translate_path(path)
        if os.path.isdir(target) and path.endswith("/"):
            target = os.path.join(target, "index.html")
        if not os.path.isfile(target):
            return super().do_GET()
        with open(target, "rb") as file:
            data = file.read()
        compress = target.endswith(compressible) and "gzip" in self.headers.get("Accept-Encoding", "")
        if compress:
            data = gzip.compress(data, compresslevel=6, mtime=0)
        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(target))
        self.send_header("Cache-Control", "max-age=600")
        if compress:
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Vary", "Accept-Encoding")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)
        with guard:
            counts[path] += 1
            sizes[path] += len(data)


if __name__ == "__main__":
    import sys
    os.chdir(sys.argv[2])
    ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), Handler).serve_forever()
