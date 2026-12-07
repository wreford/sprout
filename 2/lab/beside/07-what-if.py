from copy import deepcopy

plan = {"activities": [{"id": "pour", "days": 3}, {"id": "cure", "days": 7}]}
what_if = deepcopy(plan)
what_if["activities"][1]["days"] = 10
print([plan["activities"][1]["days"], what_if["activities"][1]["days"]])
