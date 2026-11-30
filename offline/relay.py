#!/usr/bin/env python3
# TaskIAP on the local network: serves the site from this folder, and a small mailbox for planning rooms, so phones on the
# same Wi-Fi can join a room on this computer. The mailbox speaks the same protocol as ntfy.sh (post to a topic; poll it
# with /<topic>/json?poll=1&since=...), so the planning room uses one piece of code for both.
#   python3 offline/relay.py [port]     (from the folder above offline/, or anywhere: it serves its parent folder)
# Nothing leaves this network. Messages are kept in memory, the last 200 per topic, for an hour.
import http.server, json, os, socket, sys, threading, time, urllib.parse

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8642
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
boxes, lock, seq = {}, threading.Lock(), [0]

def lan_ips():
    ips = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.connect(("10.255.255.255", 1)); ips.add(s.getsockname()[0]); s.close()
    except OSError: pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET): ips.add(info[4][0])
    except OSError: pass
    return sorted(ip for ip in ips if not ip.startswith("127."))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*"); self.send_header("Access-Control-Allow-Headers", "*")
        if self.path.startswith("/relay"): self.send_header("Cache-Control", "no-store")
        super().end_headers()
    def do_OPTIONS(self): self.send_response(204); self.end_headers()
    def reply(self, code, body, kind="application/json"):
        data = body.encode(); self.send_response(code); self.send_header("Content-Type", kind); self.send_header("Content-Length", str(len(data))); self.end_headers(); self.wfile.write(data)
    def do_GET(self):
        u = urllib.parse.urlparse(self.path); parts = [p for p in u.path.split("/") if p]
        if parts[:1] != ["relay"]:
            # the planning room learns it is on the relay from a line in its page, so it never asks a plain host
            if u.path.endswith("/plan.html"):
                f = os.path.join(ROOT, u.path.lstrip("/"))
                if os.path.isfile(f):
                    html = open(f, encoding="utf-8").read().replace("<head>", '<head><meta name="taskiap-relay" content="1">', 1)
                    return self.reply(200, html, "text/html; charset=utf-8")
            return super().do_GET()
        if parts[1:2] == ["ping"]: return self.reply(200, json.dumps({"relay": "taskiap", "ips": lan_ips(), "port": PORT}))
        if len(parts) == 3 and parts[2] == "json":
            since = urllib.parse.parse_qs(u.query).get("since", ["all"])[0]; now = time.time()
            with lock:
                msgs = [m for m in boxes.get(parts[1], []) if now - m["time"] < 3600]; boxes[parts[1]] = msgs
                if since.isdigit() and int(since) > 10**9: msgs = [m for m in msgs if m["time"] >= int(since)]   # a time
                elif since.isdigit(): msgs = [m for m in msgs if int(m["id"]) > int(since)]                       # an id
            return self.reply(200, "".join(json.dumps(m) + "\n" for m in msgs), "application/x-ndjson")
        return self.reply(404, '{"error":"not found"}')
    def do_POST(self):
        parts = [p for p in urllib.parse.urlparse(self.path).path.split("/") if p]
        if parts[:1] != ["relay"] or len(parts) != 2: return self.reply(404, '{"error":"not found"}')
        n = int(self.headers.get("Content-Length") or 0); text = self.rfile.read(min(n, 4_000_000)).decode("utf-8", "replace")
        with lock:
            seq[0] += 1; m = {"id": str(seq[0]), "time": int(time.time()), "event": "message", "topic": parts[1], "message": text}
            boxes.setdefault(parts[1], []).append(m); boxes[parts[1]] = boxes[parts[1]][-200:]
        return self.reply(200, json.dumps(m))

if __name__ == "__main__":
    server = http.server.ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    ips = lan_ips()
    print(f"TaskIAP is at http://localhost:{PORT}/" + "".join(f"  and, for phones on this network, http://{ip}:{PORT}/" for ip in ips))
    print("Close this window (or press Ctrl+C) to stop it.")
    try: server.serve_forever()
    except KeyboardInterrupt: pass
