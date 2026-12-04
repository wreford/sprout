# Makes perf/demo.sqlite, the read-only file the performance tests fetch (whole, and 4 KB at a time with range requests):
#   python3 perf/make-demo.py
# 20,000 made-up items with an index on their code, in 4096-byte pages. Fictional data, the same every time.
import os, sqlite3
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "demo.sqlite")
if os.path.exists(path): os.remove(path)
db = sqlite3.connect(path)
db.executescript("pragma page_size = 4096; pragma journal_mode = delete; create table items(id integer primary key, code text not null, trade text, area real, cost real);")
trades = ["concrete", "steel", "electrical", "mechanical", "drywall", "roofing"]
db.executemany("insert into items values(?,?,?,?,?)", ((i, f"item-{i:05d}", trades[i % 6], i % 400 * 0.25, i * 3.75) for i in range(1, 20001)))
db.execute("create index items_code on items(code)"); db.commit(); db.execute("vacuum"); db.close()
print(path, os.path.getsize(path), "bytes")
