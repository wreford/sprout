#note : "Bloom's genes. A creature is a cell with genes joined on: [] .. forages .. swarms. A gene is a small cell: the body slot it takes (mouth, skin, tail, heart or gut), what it gives, and how strongly it pulls the creature about (its -pull, sent a creature's view along one axis: f toward food, k toward kin, t toward the nearest stranger, d how far that stranger is, 0 close to 1 far, n how full it is, 0 to 1). Two genes that take the same slot clash: joining them is Sprout's own error, and that is the rule of the game."

#forages : "a filter mouth: drifts to the plankton, harder the hungrier it is. Example: ([] .. forages) mouth gives \"filter\""
forages : [mouth : "filter", grazes : 1]
forages-pull : [e | e f * (2.2 - (e n))]

#hunts : "jaws: chases strangers and bites them; eats what it kills. Example: ([] .. hunts) bite gives 3"
hunts : [mouth : "jaws", bite : 3]
hunts-pull : [e | e t * (1.4 - (e n)) * 1.6]

#spits-acid : "an acid gland: spits at strangers from a few lengths off, and keeps them there; the acid eats armour. Example: ([] .. spits-acid) acid gives 2"
spits-acid : [mouth : "acid", acid : 2]
spits-acid-pull : [e | e t * (e d - 0.35) * 3]

#swarms : "stays close to its own: a swarm shares the hurt of a bite. Example: ([] .. swarms) flock gives 1.2"
swarms : [flock : 1.2]
swarms-pull : [e | e k * 0.7]

#flees : "a startle reflex: bolts from strangers that come close. Example: ([] .. flees) startle gives 1"
flees : [startle : 1]
flees-pull : [e | 0 - (e t * (1 - (e d)) * 2.4)]

#courts : "a courting heart: when full, goes looking for a mate of its own colony. Example: ([] .. courts) heart gives \"courts\""
courts : [heart : "courts"]
courts-pull : [e | e k * (e n) * 1.6]

#splits-when-fed : "a splitting heart: no mate needed; when full it splits in two, both a little small. Example: ([] .. splits-when-fed) heart gives \"splits\""
splits-when-fed : [heart : "splits"]

#armoured : "plates: bites do half, but it is slow and acid goes through. Example: ([] .. armoured) plates gives 0.5"
armoured : [skin : "plates", plates : 0.5]

#spines : "spines: what bites it is bitten back. Example: ([] .. spines) prick gives 2"
spines : [skin : "spines", prick : 2]

#glows : "a lantern skin: plankton drifts toward the light, and so do hunters. Example: ([] .. glows) lure gives 1"
glows : [skin : "lantern", lure : 1]

#mimics : "a stranger's colour: hunters and spitters of the other colony take it for one of their own. Example: ([] .. mimics) disguise gives true"
mimics : [skin : "mimic", disguise : true]

#sprints : "a whip tail: fast, and hungry for it. Example: ([] .. sprints) burst gives 1.8"
sprints : [tail : "whip", burst : 1.8]

#drifts : "no tail: rides the current, nearly free to keep. Example: ([] .. drifts) thrift gives 0.4"
drifts : [tail : "none", thrift : 0.4]

#scavenges : "a gut for carrion: eats what dies nearby, of either colony. Example: ([] .. scavenges) gut gives \"carrion\""
scavenges : [gut : "carrion", carrion : 1]
scavenges-pull : [e | e f * 0.6]

#poisonous : "a poison gut: whatever kills it is poisoned. Example: ([] .. poisonous) toxin gives 3"
poisonous : [gut : "toxin", toxin : 3]

#genes : "every gene, by name, in the order the splicer shows them"
genes : ["forages", "hunts", "spits-acid", "swarms", "flees", "courts", "splits-when-fed", "armoured", "spines", "glows", "mimics", "sprints", "drifts", "scavenges", "poisonous"]
#pool : "the genes, by name, as one cell (the splicer reads it)"
pool : [forages : forages, hunts : hunts, spits-acid : spits-acid, swarms : swarms, flees : flees, courts : courts, splits-when-fed : splits-when-fed, armoured : armoured, spines : spines, glows : glows, mimics : mimics, sprints : sprints, drifts : drifts, scavenges : scavenges, poisonous : poisonous]
#gene : "a gene's cell by its name. Example: gene \"swarms\" flock gives 1.2"
gene : [name | pool get name]
#splice : "a founder: the genes joined on, left to right; two in one slot is Sprout's own error, kept as the reason. Example: splice [\"forages\", \"swarms\"] flock gives 1.2"
splice : [names | names fold [[], [c name | c .. (gene name)]]]

#life : "a creature's life, a little program: what it waits for, and what it does when that comes, again and again. It waits for all of them at once, and the first to come wakes it. The host keeps who waits for what in an index and asks only those, so no creature is stepped while it waits. Example: life (splice [\"forages\"]) 1 wait gives \"food-in-reach\""
life : [g |
  mouth : g get "mouth"
  meal : if (mouth = "jaws" or (mouth = "acid")) [[[wait : "prey-in-reach", do : "attack"]], [[wait : "food-in-reach", do : "eat"]]]
  scraps : if (g has "carrion") [[[wait : "carrion-in-reach", do : "scavenge"]], []]
  young : if (g get "heart" = "splits") [[[wait : "full", do : "split"]], [[wait : "mate", do : "breed"]]]
  meal .. scraps .. young
]

#counter : "what the rival splices against a gene it saw win: a plain strategy, one answer each. Example: counter \"hunts\" gives \"spines\""
counter : [g | g match ["hunts", "spines", "spits-acid", "sprints", "swarms", "spits-acid", "forages", "hunts", "armoured", "spits-acid", "spines", "spits-acid", "glows", "hunts", "flees", "swarms", "splits-when-fed", "poisonous", "sprints", "armoured", "mimics", "glows", "drifts", "hunts", "poisonous", "spits-acid", any, "forages"]]
#rival : "the rival's founders: an answer to each of the player's last genes, then a way to eat, four at most, in that order (the host drops any that clash with one before it, as the splicer would refuse it). Example: rival [\"hunts\", \"swarms\"] gives [\"spines\", \"spits-acid\", \"forages\", \"splits-when-fed\"]"
rival : [seen | (seen each [g | counter g] .. ["forages", "splits-when-fed", "swarms"]) unique take 4]
