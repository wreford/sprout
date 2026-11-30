#!/usr/bin/env python3
# TaskIAP on the local network: serves the site from this folder, and a small mailbox for planning rooms, so phones on the
# same Wi-Fi can join a room on this computer. The mailbox speaks the same protocol as ntfy.sh (post to a topic; poll it
# with /<topic>/json?poll=1&since=...), so the planning room uses one piece of code for both.
#   python3 offline/relay.py [port]     (from the folder above offline/, or anywhere: it serves its parent folder)
# Nothing leaves this network. Messages are kept in memory, the last 200 per topic, for an hour.
import http.server, json, os, re, socket, sys, threading, time, urllib.parse

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8642
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEEP, PER_TOPIC, MAX_BODY = 3600, 200, 4_000_000
# a topic is a room's random name and a suffix: letters, digits, dashes and underscores, never a path
TOPIC = re.compile(r"^[A-Za-z0-9_-]{1,80}$")
# ids go on from where the clock is when the relay starts, so a phone still polling "since" an id from before a
# restart is not left waiting for numbers the new relay won't reach for an hour
boxes, lock, seq, swept = {}, threading.Lock(), [int(time.time() * 1000)], [0.0]

def lan_ips():
    ips = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.connect(("10.255.255.255", 1)); ips.add(s.getsockname()[0]); s.close()
    except OSError: pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET): ips.add(info[4][0])
    except OSError: pass
    return sorted(ip for ip in ips if not ip.startswith("127."))

def sweep(now):
    # topics nobody posts to or polls any more (rooms closed hours ago) are let go, so a relay left running for a week
    # doesn't keep every room it ever carried. Called with the lock held, at most once a minute
    if now - swept[0] < 60: return
    swept[0] = now
    for t in [t for t, msgs in boxes.items() if not msgs or now - msgs[-1]["time"] >= KEEP]: del boxes[t]

def pick(msgs, since, now):
    # since is what ntfy.sh takes: "all", a time (seconds since 1970), a duration ("10s", "5m", "1h": counted back on this
    # computer's clock, so a phone whose clock is off still hears what came after it asked), or the id of the last
    # message seen. An id newer than any this relay has given out means the relay restarted: everything kept is new
    m = re.fullmatch(r"(\d+)([smh])", since or "")
    if m: return [x for x in msgs if x["time"] >= now - int(m.group(1)) * {"s": 1, "m": 60, "h": 3600}[m.group(2)]]
    if not since or not since.isdigit(): return msgs
    n = int(since)
    if n < 10**11: return [x for x in msgs if x["time"] >= n]                     # a time
    if n > seq[0]: return msgs                                                    # an id from before a restart
    return [x for x in msgs if int(x["id"]) > n]                                  # an id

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
            # the planning room learns it is on the relay from a line in its page, so it never asks a plain host. The file
            # is found as the server finds any file (inside this folder only: no ../ out of it)
            if u.path.endswith("/plan.html"):
                f = self.translate_path(u.path)
                if os.path.isfile(f) and os.path.realpath(f).startswith(os.path.realpath(ROOT) + os.sep):
                    with open(f, encoding="utf-8") as fh: html = fh.read().replace("<head>", '<head><meta name="taskiap-relay" content="1">', 1)
                    return self.reply(200, html, "text/html; charset=utf-8")
            return super().do_GET()
        if parts[1:2] == ["ping"]: return self.reply(200, json.dumps({"relay": "taskiap", "ips": lan_ips(), "port": PORT, "time": int(time.time())}))
        if len(parts) == 3 and parts[2] == "json":
            if not TOPIC.match(parts[1]): return self.reply(400, '{"error":"not a topic"}')
            since = urllib.parse.parse_qs(u.query).get("since", ["all"])[0]; now = time.time()
            with lock:
                msgs = [m for m in boxes.get(parts[1], []) if now - m["time"] < KEEP]
                if msgs: boxes[parts[1]] = msgs
                else: boxes.pop(parts[1], None)
                msgs = pick(msgs, since, now); sweep(now)
            return self.reply(200, "".join(json.dumps(m) + "\n" for m in msgs), "application/x-ndjson")
        return self.reply(404, '{"error":"not found"}')
    def do_POST(self):
        parts = [p for p in urllib.parse.urlparse(self.path).path.split("/") if p]
        if parts[:1] != ["relay"] or len(parts) != 2: return self.reply(404, '{"error":"not found"}')
        if not TOPIC.match(parts[1]): return self.reply(400, '{"error":"not a topic"}')
        try: n = int(self.headers.get("Content-Length") or 0)
        except ValueError: n = -1
        if n < 0: return self.reply(400, '{"error":"no length"}')
        # too big is refused, and said so, rather than cut short into a message nobody can read
        if n > MAX_BODY: self.close_connection = True; return self.reply(413, '{"error":"too big"}')
        text = self.rfile.read(n).decode("utf-8", "replace")
        with lock:
            seq[0] += 1; now = time.time(); m = {"id": str(seq[0]), "time": int(now), "event": "message", "topic": parts[1], "message": text}
            boxes.setdefault(parts[1], []).append(m); boxes[parts[1]] = boxes[parts[1]][-PER_TOPIC:]; sweep(now)
        return self.reply(200, json.dumps(m))

if __name__ == "__main__":
    try: server = http.server.ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    except OSError as e:
        # most often another relay (or another program) already has the port: say what to do instead of a traceback
        print(f"TaskIAP couldn't use port {PORT} ({e.strerror or e}). Is it already running? Or choose another port: python3 offline/relay.py {PORT + 1}")
        sys.exit(1)
    server.daemon_threads = True   # a phone that walks away mid-request doesn't keep the relay from closing
    ips = lan_ips()
    print(f"TaskIAP is at http://localhost:{PORT}/" + "".join(f"  and, for phones on this network, http://{ip}:{PORT}/" for ip in ips))
    print("Close this window (or press Ctrl+C) to stop it.")
    try: server.serve_forever()
    except KeyboardInterrupt: pass
