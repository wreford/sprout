#note : "Bloom's drops: what a person drops into the sea in the sandbox. A drop is a cell, as a gene is: what it does where it lands, in plain fields the host reads. radius: how far it reaches. plankton: food scattered there. kill: the share of creatures in reach that die (0 to 1). feed: energy given to those in reach. cook: energy taken. push: a current, out from where it lands. heat: the sea warmed (or cooled, below 0) for a while; turns: how long. mutate: the share in reach that mutate at once. founders: genes for a few new creatures, released there, marked as yours. gives: a gene carried into the lineages in reach. young: the share in reach made young again. unlock: what in your seas unlocks it (none: there from the start). Your own drops are checked as genes are: they read, compile, send no effect and use only these fields."

#bloom : "a burst of plankton. Example: bloom plankton gives 400"
bloom : [radius : 140, plankton : 400, unlock : "none"]
#current : "a current, out from where it lands, that carries everything with it for a while. Example: current push gives 3"
current : [radius : 260, push : 3, unlock : "none"]
#warm-water : "warm water: everything quicker, and hungrier. Example: warm-water heat gives 1"
warm-water : [radius : 0, heat : 1, turns : 600, unlock : "none"]
#cold-water : "cold water: slow, and costly for the small and the bare; armour and size keep warm. Example: cold-water heat gives -1"
cold-water : [radius : 0, heat : -1, turns : 600, unlock : "none"]
#reef : "a rock reef: shelter and food for a while, plankton thick around it. Example: reef feed gives 0.3"
reef : [radius : 90, plankton : 250, feed : 0.3, unlock : "none"]
#founders : "a few founders of a gene mix, a colony of their own. Example: founders founders gives [\"forages\", \"swarms\", \"courts\"]"
founders : [radius : 40, founders : ["forages", "swarms", "courts"], unlock : "none"]

#apex : "an apex predator: three giants with jaws and plates. Example: apex founders 1 gives \"giant\""
apex : [radius : 30, founders : ["giant", "hunts", "armoured", "courts"], count : 3, unlock : "a sea lives 50 generations"]
#meteor : "a meteor: everything near it dies, and the crater blooms. Example: meteor kill gives 1"
meteor : [radius : 120, kill : 1, plankton : 600, unlock : "a wild gene takes over a designer's lineages"]
#mutagen-cloud : "a cloud that changes a gene in half of what it touches. Example: mutagen-cloud mutate gives 0.5"
mutagen-cloud : [radius : 160, mutate : 0.5, unlock : "1,000 mutations seen"]
#vent : "a volcano vent: feeds what is near it, cooks what is too near. Example: vent cook gives 0.6"
vent : [radius : 110, feed : 0.25, cook : 0.6, plankton : 150, unlock : "a lineage of 30 generations"]
#virus : "a virus that carries a gene into every lineage it touches. Example: virus gives gives \"regrows\""
virus : [radius : 150, gives : "regrows", unlock : "a gene went extinct and came back"]
#ice-age : "an ice age: the whole sea cold for a long time. Example: ice-age turns gives 1800"
ice-age : [radius : 0, heat : -2, turns : 1800, unlock : "lineages come through cold water"]
#hive-queen : "a hive queen and her court: armoured, courting, a queen's mind. Example: hive-queen count gives 6"
hive-queen : [radius : 30, founders : ["queen", "armoured", "courts", "forages"], count : 6, unlock : "a working wild combination"]
#rewind-pool : "a pool that makes what it touches young again, as at generation one, with all it has now. Example: rewind-pool young gives 1"
rewind-pool : [radius : 100, young : 1, feed : 0.5, unlock : "three challenges with a star"]

#drops : "every drop, in the order the tray shows them"
drops : ["bloom", "current", "warm-water", "cold-water", "reef", "founders", "apex", "meteor", "mutagen-cloud", "vent", "virus", "ice-age", "hive-queen", "rewind-pool"]
#tray : "the drops, by name, as one cell"
tray : [bloom : bloom, current : current, warm-water : warm-water, cold-water : cold-water, reef : reef, founders : founders, apex : apex, meteor : meteor, mutagen-cloud : mutagen-cloud, vent : vent, virus : virus, ice-age : ice-age, hive-queen : hive-queen, rewind-pool : rewind-pool]
#drop : "a drop's cell by its name. Example: drop \"meteor\" radius gives 120"
drop : [name | tray get name]

#challenges : "goals with a twist, each judged by the game against its own stars, never against another player. sea: a drop made at the start (or none). banned: genes not allowed. need: genes one of which you must use. rival: the rival strategy's founders, in the same sea. measure: what the stars count. stars: one, two, three. Example: challenges 1 measure gives \"alive\""
challenges : [
  [id : "ice-age-bare", goal : "Survive the ice age with no armour", sea : "ice-age", banned : ["armoured", "chitin", "thick-hide", "stout", "burrows"], need : [], rival : ["forages", "armoured", "courts"], measure : "alive", stars : [50, 300, 1000]]
  [id : "wild-by-30", goal : "Make a wild gene take over your lineages by generation 30", sea : "none", banned : [], need : [], rival : ["forages", "swarms", "courts"], measure : "wild-takeover", stars : [30, 20, 12]]
  [id : "krill-orcas", goal : "Krill beat the orcas: small creatures against giants", sea : "none", banned : ["large", "giant"], need : ["tiny", "small"], rival : ["giant", "hunts", "armoured", "courts"], measure : "margin", stars : [1, 2, 4]]
  [id : "steady-only", goal : "Win using only steady genes", sea : "none", banned : ["wild"], need : [], rival : ["hunts", "spines", "splits-when-fed"], measure : "margin", stars : [1, 1.5, 3]]
  [id : "unfound", goal : "Design a working wild combination random mutation never found", sea : "none", banned : [], need : [], rival : ["forages", "swarms", "courts"], measure : "unfound-wild", stars : [20, 100, 300]]
]
