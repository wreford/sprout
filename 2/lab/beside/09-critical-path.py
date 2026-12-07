from datetime import date, timedelta
from graphlib import TopologicalSorter

acts = [
    {"id": "excavate", "days": 5, "after": []},
    {"id": "footings", "days": 4, "after": ["excavate"]},
    {"id": "underground", "days": 2, "after": ["excavate"]},
    {"id": "slab", "days": 3, "after": ["footings", "underground"]},
]
start = date(2027, 4, 12)


def add_working_days(d, n):
    while n > 0:
        d += timedelta(days=1)
        if d.weekday() < 5:
            n -= 1
    return d


by_id = {a["id"]: a for a in acts}
order = list(TopologicalSorter({a["id"]: a["after"] for a in acts}).static_order())
early = {}
for i in order:
    early[i] = max((early[p] + by_id[p]["days"] for p in by_id[i]["after"]), default=0)
end = max(early[i] + by_id[i]["days"] for i in order)
late = {}
for i in reversed(order):
    after_it = [b["id"] for b in acts if i in b["after"]]
    late[i] = min((late[b] for b in after_it), default=end) - by_id[i]["days"]
finish = add_working_days(start, end - 1)
print([finish.isoformat(), [f"{a['id']} {late[a['id']] - early[a['id']]}" for a in acts]])
