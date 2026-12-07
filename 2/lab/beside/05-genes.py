CLOSED = {"Closed", "Done", "Answered", "Validated", "Approved", "Approved as noted", "Rejected", "Resolved", "Issued", "Met"}


def is_late(r, today):
    return r["due"] != "" and r["due"] < today and r["status"] not in CLOSED


today = "2027-04-19"
rfi = {"id": "rfi-018", "status": "Open", "due": "2027-04-12"}
punch = {"id": "punch-07", "trade": "Painting", "status": "Done", "due": "2027-04-02"}
photo = {"id": "photo-31", "status": "Open"}
print([r["id"] for r in [rfi, punch] if is_late(r, today)])
print(is_late(photo, today))
