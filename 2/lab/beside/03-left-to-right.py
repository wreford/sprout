rfis = [
    {"id": "rfi-016", "status": "Open", "due": "2027-04-21"},
    {"id": "rfi-017", "status": "Closed", "due": "2027-04-09"},
    {"id": "rfi-018", "status": "Open", "due": "2027-04-12"},
    {"id": "rfi-019", "status": "Open", "due": "2027-04-30"},
]
open_rfis = sorted((r for r in rfis if r["status"] == "Open"), key=lambda r: r["due"])
print([r["id"] for r in open_rfis[:2]])
