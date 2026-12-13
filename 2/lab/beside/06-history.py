from datetime import datetime

versions = [
    {"id": "rfi-018", "status": "Open", "due": "", "logged": "2027-04-12 09:30", "logged-by": "Aiko Tanaka"},
    {"id": "rfi-018", "status": "Answered", "due": "2027-04-26", "logged": "2027-04-16 14:05", "logged-by": "Rui Costa"},
]


def shown(v):
    if v in (None, ""):
        return "—"
    try:
        return datetime.strptime(v, "%Y-%m-%d").strftime("%d%b%Y").upper()
    except ValueError:
        return v


def changed_fields(a, b):
    return [f"{k.capitalize()}: {shown(a.get(k))} → {shown(b[k])}"
            for k in sorted(b) if k not in ("logged", "logged-by") and a.get(k) != b[k]]


def history_of(versions):
    out = []
    for i, v in enumerate(versions):
        when = datetime.strptime(v["logged"], "%Y-%m-%d %H:%M").strftime("%d%b%Y %H:%M").upper()
        what = ["Added"] if i == 0 else changed_fields(versions[i - 1], v)
        out.append({"when": when, "who": v["logged-by"], "what": what})
    return out[::-1]


print(history_of(versions))
