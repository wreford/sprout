today : "2027-04-19"
rfi : [id : "rfi-018", status : "Open", due : "2027-04-12"]
punch : [id : "punch-07", trade : "Painting", status : "Done", due : "2027-04-02"]
photo : [id : "photo-31", status : "Open"]
print ([rfi, punch] keep [r | r is-late today] each [r | r id])
photo is-late today
