#note : "Bloom's genes. A creature is a cell with genes joined on: [] .. forages .. swarms. A gene is a small cell: the body slot it takes (mouth, skin, tail, heart, gut, temper, brain, size or mind), and a cell of its own name saying what it does (its family, steady or wild, and its strengths, each a number the host reads: graze, bite, acid, armour, speed, cost, life, fertile and the rest). A gene that steers has a -pull beside it, sent a creature's view along one axis: f toward food, k toward kin, t toward the nearest stranger, d how far that stranger is (0 close to 1 far), n how full it is (0 to 1); the pulls of a creature's genes are added. Two genes that take the same slot clash: joining them is Sprout's own error, and that is the rule of the game. Steady genes go with most others and help a little; wild genes need a partner (needs) and without it cost their carrier dearly: random mutation rarely finds the partner, a designer can."

#slot-mouth : "Mouths: one each"
#forages : "a filter mouth: drifts to the plankton, harder the hungrier it is. Example: gene \"forages\" forages graze gives 1"
forages : [mouth : "filter", eats : "plankton", forages : [family : "steady", upkeep : 0.07, build : 0.021, graze : 1]]
forages-pull : [e | e f * (2.2 - (e n))]
#sieves : "a fine sieve: eats less a mouthful, but is cheap to run. Example: gene \"sieves\" sieves graze gives 0.7"
sieves : [mouth : "sieve", eats : "plankton", sieves : [family : "steady", upkeep : 0.06, build : 0.019, graze : 0.7, cost : -0.2]]
sieves-pull : [e | e f * 1.2]
#gulper : "a great gulping mouth: eats the most, swims heavy. Example: gene \"gulper\" gulper graze gives 1.4"
gulper : [mouth : "gulp", eats : "plankton", gulper : [family : "steady", upkeep : 0.08, build : 0.022, graze : 1.4, speed : -0.2, cost : 0.2]]
gulper-pull : [e | e f * 2.4]
#fans : "feathery fans that wave plankton in, and catch an eye. Example: gene \"fans\" fans graze gives 0.8"
fans : [mouth : "fan", eats : "plankton", fans : [family : "steady", upkeep : 0.11, build : 0.026, graze : 0.8, lure : 0.3]]
fans-pull : [e | e f * 1.4]
#suckers : "a sucker mouth: plankton, and a little of what died. Example: gene \"suckers\" suckers graze gives 0.5"
suckers : [mouth : "sucker", eats : "plankton", suckers : [family : "steady", upkeep : 0.06, build : 0.018, graze : 0.5, carrion : 0.6]]
suckers-pull : [e | e f * 1.3]
#hunts : "jaws: chases strangers and bites them; eats what it kills. Example: gene \"hunts\" hunts bite gives 3"
hunts : [mouth : "jaws", eats : "prey", hunts : [family : "steady", upkeep : 0.22, build : 0.043, bite : 3]]
hunts-pull : [e | e t * (1.4 - (e n)) * 1.6]
#spits-acid : "an acid gland: spits at strangers from a few lengths off and keeps them there; acid eats armour. Example: gene \"spits-acid\" spits-acid acid gives 2"
spits-acid : [mouth : "acid", eats : "prey", spits-acid : [family : "steady", upkeep : 0.28, build : 0.052, acid : 2]]
spits-acid-pull : [e | e t * (e d - 0.35) * 3]
#beak : "a hard beak: bites strangers, nibbles plankton between. Example: gene \"beak\" beak bite gives 2"
beak : [mouth : "beak", eats : "prey", beak : [family : "steady", upkeep : 0.17, build : 0.036, bite : 2, graze : 0.4]]
beak-pull : [e | e t * 1.1 + (e f * 0.6)]
#stinger : "a stinger: a small bite that poisons. Example: gene \"stinger\" stinger bite gives 1"
stinger : [mouth : "sting", eats : "prey", stinger : [family : "steady", upkeep : 0.18, build : 0.037, bite : 1, toxin : 1]]
stinger-pull : [e | e t * 1.3]
#fangs : "long fangs: the worst bite in the sea, but only a sprinter can catch enough to feed them. Example: gene \"fangs\" fangs bite gives 5"
fangs : [mouth : "fangs", eats : "prey", fangs : [family : "wild", upkeep : 0.34, build : 0.061, bite : 5, cost : 0.9, needs : "sprints"]]
fangs-pull : [e | e t * 2.2]

#slot-skin : "Skins: one each"
#armoured : "plates: bites do half, but they are heavy: slow, costly to carry, and acid goes through. Example: gene \"armoured\" armoured armour gives 0.5"
armoured : [skin : "plates", armoured : [family : "steady", upkeep : 0.24, build : 0.046, armour : 0.5, speed : -0.4, cost : 0.3]]
#spines : "spines: costly to grow; what bites it is bitten back, and when crowded they prick its own kin too. Example: gene \"spines\" spines prick gives 2"
spines : [skin : "spines", spines : [family : "steady", upkeep : 0.2, build : 0.04, prick : 2, cost : 0.15]]
#glows : "a lantern skin: costs energy to shine; plankton and mates come to the light, and so do hunters. Example: gene \"glows\" glows lure gives 1"
glows : [skin : "lantern", glows : [family : "steady", upkeep : 0.19, build : 0.038, lure : 1, cost : 0.15]]
#mimics : "a stranger's colour: hunters of the other colony take it for one of their own. Example: gene \"mimics\" mimics disguise gives 1"
mimics : [skin : "mimic", mimics : [family : "steady", upkeep : 0.04, build : 0.016, disguise : 1]]
#camouflage : "a mottled skin: hunters see it late. Example: gene \"camouflage\" camouflage lure gives -0.6"
camouflage : [skin : "mottled", camouflage : [family : "steady", upkeep : 0.04, build : 0.016, lure : -0.6]]
#slime : "a slick of slime: bites slide off, water slides by. Example: gene \"slime\" slime armour gives 0.2"
slime : [skin : "slime", slime : [family : "steady", upkeep : 0.16, build : 0.034, armour : 0.2, speed : 0.1]]
#chitin : "a light shell: a fair guard, cheap. Example: gene \"chitin\" chitin armour gives 0.35"
chitin : [skin : "chitin", chitin : [family : "steady", upkeep : 0.18, build : 0.037, armour : 0.35, cost : 0.1]]
#thick-hide : "a thick hide: a little guard, a longer life. Example: gene \"thick-hide\" thick-hide armour gives 0.25"
thick-hide : [skin : "hide", thick-hide : [family : "steady", upkeep : 0.14, build : 0.031, armour : 0.25, life : 0.2]]
#warning-stripes : "bright stripes that say keep away, and mostly mean it. Example: gene \"warning-stripes\" warning-stripes prick gives 0.6"
warning-stripes : [skin : "stripes", warning-stripes : [family : "steady", upkeep : 0.13, build : 0.03, prick : 0.6, lure : 0.3]]
#mirror-skin : "a skin of mirrors: nearly invisible, ruinous to keep unless it barely moves. Example: gene \"mirror-skin\" mirror-skin disguise gives 1"
mirror-skin : [skin : "mirror", mirror-skin : [family : "wild", upkeep : 0.04, build : 0.016, disguise : 1, lure : -1, cost : 1.2, needs : "drifts"]]
mirror-skin-pull : [e | 0 - (e t)]

#slot-tail : "Tails: one each"
#sprints : "a whip tail: fast, and it burns fuel fast. Example: gene \"sprints\" sprints speed gives 0.8"
sprints : [tail : "whip", sprints : [family : "steady", upkeep : 0.36, build : 0.064, speed : 0.8, cost : 0.7]]
#drifts : "no tail: rides the current, nearly free to keep. Example: gene \"drifts\" drifts speed gives -0.5"
drifts : [tail : "none", drifts : [family : "steady", upkeep : 0.04, build : 0.016, speed : -0.5, cost : -0.6, current : 1]]
#fins : "fins: a little faster, a little hungrier. Example: gene \"fins\" fins speed gives 0.3"
fins : [tail : "fins", fins : [family : "steady", upkeep : 0.16, build : 0.034, speed : 0.3, cost : 0.1]]
#paddles : "paddles: steady, cheap. Example: gene \"paddles\" paddles speed gives 0.15"
paddles : [tail : "paddles", paddles : [family : "steady", upkeep : 0.1, build : 0.025, speed : 0.15, cost : 0.02]]
#jet : "a water jet: the fastest thing here, at a price. Example: gene \"jet\" jet speed gives 1"
jet : [tail : "jet", jet : [family : "steady", upkeep : 0.44, build : 0.076, speed : 1, cost : 0.9]]
#long-tail : "a long tail: smooth, and it lasts. Example: gene \"long-tail\" long-tail speed gives 0.2"
long-tail : [tail : "long", long-tail : [family : "steady", upkeep : 0.12, build : 0.028, speed : 0.2, life : 0.1]]
#rudder : "a rudder: it wastes less turning. Example: gene \"rudder\" rudder speed gives 0.1"
rudder : [tail : "rudder", rudder : [family : "steady", upkeep : 0.08, build : 0.022, speed : 0.1, cost : -0.05]]

#slot-heart : "Hearts: one each"
#courts : "a courting heart: when full, goes looking for a mate of its own colony. Example: gene \"courts\" courts fertile gives 0.1"
courts : [heart : "courts", courts : [family : "steady", upkeep : 0.04, build : 0.016, fertile : 0.1]]
courts-pull : [e | e k * (e n) * 1.6]
#splits-when-fed : "a splitting heart: no mate needed; when full it splits in two, both a little small. Example: gene \"splits-when-fed\" heart gives \"splits\""
splits-when-fed : [heart : "splits", splits-when-fed : [family : "steady", upkeep : 0.04, build : 0.016]]
#quick-breeder : "a quick heart: breeds young and often, dies sooner. Example: gene \"quick-breeder\" quick-breeder fertile gives 0.25"
quick-breeder : [heart : "quick", quick-breeder : [family : "steady", upkeep : 0.04, build : 0.016, fertile : 0.25, life : -0.3]]
quick-breeder-pull : [e | e k * 0.8]
#slow-heart : "a slow heart: lives long on little. Example: gene \"slow-heart\" slow-heart life gives 0.5"
slow-heart : [heart : "slow", slow-heart : [family : "steady", upkeep : 0.04, build : 0.016, life : 0.5, cost : -0.15, speed : -0.1]]
#twins : "a heart for twins: often two at a birth. Example: gene \"twins\" twins litter gives 0.4"
twins : [heart : "twins", twins : [family : "steady", upkeep : 0.04, build : 0.016, litter : 0.4, cost : 0.1]]
twins-pull : [e | e k * (e n)]
#budding : "buds: splits when fed, and sometimes buds two. Example: gene \"budding\" budding litter gives 0.2"
budding : [heart : "buds", budding : [family : "steady", upkeep : 0.04, build : 0.016, litter : 0.2, fertile : 0.1]]

#slot-gut : "Guts: one each"
#scavenges : "a gut for carrion: eats what dies nearby, of any colony. Example: gene \"scavenges\" scavenges carrion gives 1"
scavenges : [gut : "carrion", scraps : true, scavenges : [family : "steady", upkeep : 0.04, build : 0.016, carrion : 1]]
scavenges-pull : [e | e f * 0.6]
#poisonous : "a poison gut: expensive to make; whatever bites it to death is poisoned, and a hunter that was poisoned once leaves that species alone after. Example: gene \"poisonous\" poisonous toxin gives 3"
poisonous : [gut : "toxin", poisonous : [family : "steady", upkeep : 0.28, build : 0.052, toxin : 3]]
#ferments : "a slow gut: gets more from less. Example: gene \"ferments\" ferments cost gives -0.25"
ferments : [gut : "ferment", ferments : [family : "steady", upkeep : 0.03, build : 0.015, cost : -0.25, graze : -0.2]]
#iron-gut : "an iron gut: carrion, and a bit of a guard. Example: gene \"iron-gut\" iron-gut carrion gives 0.5"
iron-gut : [gut : "iron", scraps : true, iron-gut : [family : "steady", upkeep : 0.06, build : 0.019, carrion : 0.5, armour : 0.05]]
#stores-fat : "fat stores: holds half again as much food for the lean times, and the weight slows it. Example: gene \"stores-fat\" stores-fat life gives 0.3"
stores-fat : [gut : "fat", stores-fat : [family : "steady", upkeep : 0.04, build : 0.016, life : 0.3, fat : 0.6, speed : -0.15]]

#slot-size : "Body size: one each"
#tiny : "krill-sized: grows up fast, breeds fast, dies fast, so its line changes many times a minute. Example: gene \"tiny\" tiny size gives 0.45"
tiny : [size : "tiny", tiny : [family : "steady", upkeep : 0.04, build : 0.016, size : 0.45]]
#small : "small: quick to breed, quick to go. Example: gene \"small\" small size gives 0.7"
small : [size : "small", small : [family : "steady", upkeep : 0.04, build : 0.016, size : 0.7]]
#large : "large: lives long, eats a lot, breeds slowly, wins its fights. Example: gene \"large\" large size gives 1.6"
large : [size : "large", large : [family : "steady", upkeep : 0.04, build : 0.016, size : 1.6]]
#giant : "an orca of a thing: an apex that outlives everything and breeds once in a long while. Example: gene \"giant\" giant size gives 2.6"
giant : [size : "giant", giant : [family : "steady", upkeep : 0.04, build : 0.016, size : 2.6]]

#slot-free : "No slot: any number"
#photosynthesis : "a leafy skin that makes food from light: cheap and steady, but slow, and only in the shallows near the edge of the sea (or the surface, in 3D). Example: gene \"photosynthesis\" photosynthesis light gives 1"
photosynthesis : [skin : "leaves", photosynthesis : [family : "steady", upkeep : 0.02, build : 0.02, light : 1, speed : -0.3]]
#rasps-algae : "a rasping mouth for the algae that grow on reefs; little use for anything else. Example: gene \"rasps-algae\" rasps-algae algae gives 1"
rasps-algae : [mouth : "rasp", eats : "plankton", rasps-algae : [family : "steady", upkeep : 0.05, build : 0.02, algae : 1, graze : 0.15]]
rasps-algae-pull : [e | e f * 1.5]
#browses-moss : "a gut for the moss on land: worth nothing in the water, a feast for a walker. Example: gene \"browses-moss\" browses-moss moss gives 1"
browses-moss : [gut : "moss", browses-moss : [family : "steady", upkeep : 0.04, build : 0.02, moss : 1]]
#sifts-detritus : "a sifting mouth for the dead stuff that settles on the floor: poor food, but there is always some. Example: gene \"sifts-detritus\" sifts-detritus detritus gives 1"
sifts-detritus : [mouth : "sifter", eats : "plankton", sifts-detritus : [family : "steady", upkeep : 0.03, build : 0.015, detritus : 1, graze : 0.2]]
sifts-detritus-pull : [e | e f * 1.2]
#big-brain : "a bigger brain: thinks every turn instead of every few, the most expensive organ there is. Example: gene \"big-brain\" big-brain brain gives 1"
big-brain : [brain : "big", big-brain : [family : "steady", upkeep : 0.45, build : 0.09, brain : 1]]
#hibernates : "sleeps through the cold: burns little when the water is cold, but barely moves or eats while it lasts. Example: gene \"hibernates\" hibernates hibernate gives 1"
hibernates : [hibernates : [family : "steady", upkeep : 0.03, build : 0.015, hibernate : 1]]
#kin-helper : "shares food with nearby kin, more the more genes they have in common: kin selection. Example: gene \"kin-helper\" kin-helper altruism gives 1"
kin-helper : [kin-helper : [family : "steady", upkeep : 0.04, build : 0.016, altruism : 1]]
#hawk : "fights for food: takes it from a dove, risks a costly fight with a hawk. Example: gene \"hawk\" temper gives \"hawk\""
hawk : [temper : "hawk", hawk : [family : "steady", upkeep : 0.04, build : 0.016]]
#dove : "shares food with a dove, gives it up to a hawk, never fights. Example: gene \"dove\" temper gives \"dove\""
dove : [temper : "dove", dove : [family : "steady", upkeep : 0.04, build : 0.016]]
#builds-reefs : "when well fed, builds a reef that grows plankton long after the builder dies. Example: gene \"builds-reefs\" builds-reefs reefs gives 1"
builds-reefs : [builds-reefs : [family : "steady", upkeep : 0.04, build : 0.016, reefs : 1]]
#lays-traps : "when well fed, lays a trap that wears down strangers near it, long after the builder dies. Example: gene \"lays-traps\" lays-traps traps gives 1"
lays-traps : [lays-traps : [family : "steady", upkeep : 0.04, build : 0.016, traps : 1]]
#ambushes : "lies still and hard to see, then lunges at a stranger that comes close. Example: gene \"ambushes\" ambushes lure gives -0.5"
ambushes : [ambushes : [family : "steady", upkeep : 0.1, build : 0.025, lure : -0.5, bite : 1, speed : -0.1]]
ambushes-pull : [e | if (e d < 0.3) [e t * 3, 0]]
#wanders : "roams away from its kin to find food no one else has found. Example: gene \"wanders\" wanders cost gives 0.05"
wanders : [wanders : [family : "steady", upkeep : 0.04, build : 0.016, cost : 0.05]]
wanders-pull : [e | e f * 0.4 - (e k * 0.5)]
#hungry-schooler : "schools when fed, scatters for food when hungry. Example: gene \"hungry-schooler\" hungry-schooler flock gives 0.4"
hungry-schooler : [hungry-schooler : [family : "steady", upkeep : 0.05, build : 0.018, flock : 0.4]]
hungry-schooler-pull : [e | e k * (e n) + (e f * (1 - (e n)))]
#walks : "legs: it walks out of the water and over the land, slowly, where swimmers can't follow (in 3D, where there is land). Example: gene \"walks\" walks walk gives 1"
walks : [walks : [family : "steady", upkeep : 0.04, build : 0.016, walk : 1, speed : -0.15]]
#swarms : "stays close to its own: a swarm shares the hurt of a bite. Example: gene \"swarms\" swarms flock gives 1.2"
swarms : [swarms : [family : "steady", upkeep : 0.08, build : 0.021, flock : 1.2]]
swarms-pull : [e | e k * 0.7]
#flees : "a startle reflex: bolts from strangers that come close. Example: gene \"flees\" flees startle gives 1"
flees : [flees : [family : "steady", upkeep : 0.04, build : 0.016, startle : 1]]
flees-pull : [e | 0 - (e t * (1 - (e d)) * 2.4)]
#schools : "schools loosely: a little safety, a little speed. Example: gene \"schools\" schools flock gives 0.6"
schools : [schools : [family : "steady", upkeep : 0.08, build : 0.022, flock : 0.6, speed : 0.05]]
schools-pull : [e | e k * 0.45]
#burrows : "digs into the sand when still: harder to bite. Example: gene \"burrows\" burrows armour gives 0.15"
burrows : [burrows : [family : "steady", upkeep : 0.1, build : 0.025, armour : 0.15, speed : -0.1]]
#long-lived : "lives longer. Example: gene \"long-lived\" long-lived life gives 0.4"
long-lived : [long-lived : [family : "steady", upkeep : 0.04, build : 0.016, life : 0.4]]
#hardy : "heals its wounds slowly. Example: gene \"hardy\" hardy regen gives 0.3"
hardy : [hardy : [family : "steady", upkeep : 0.07, build : 0.021, regen : 0.3]]
#regrows : "grows back what was bitten off. Example: gene \"regrows\" regrows regen gives 0.6"
regrows : [regrows : [family : "steady", upkeep : 0.1, build : 0.025, regen : 0.6, cost : 0.1]]
#keen-eyes : "keen eyes: sees food and strangers a little sooner. Example: gene \"keen-eyes\" keen-eyes cost gives 0.05"
keen-eyes : [keen-eyes : [family : "steady", upkeep : 0.04, build : 0.016, cost : 0.05]]
keen-eyes-pull : [e | e f * 0.6 + (e t * 0.2)]
#homebody : "keeps near home. Example: gene \"homebody\" homebody cost gives -0.05"
homebody : [homebody : [family : "steady", upkeep : 0.04, build : 0.016, cost : -0.05]]
homebody-pull : [e | e k * 0.3]
#shy : "keeps away from strangers. Example: gene \"shy\" shy family gives \"steady\""
shy : [shy : [family : "steady", upkeep : 0.04, build : 0.016]]
shy-pull : [e | 0 - (e t * 0.8)]
#bold : "goes up to strangers, and nips. Example: gene \"bold\" bold bite gives 0.5"
bold : [bold : [family : "steady", upkeep : 0.07, build : 0.021, bite : 0.5]]
bold-pull : [e | e t * 0.6]
#clingy : "never far from a friend. Example: gene \"clingy\" clingy flock gives 0.3"
clingy : [clingy : [family : "steady", upkeep : 0.05, build : 0.017, flock : 0.3]]
clingy-pull : [e | e k * 0.9]
#loner : "keeps its own company, and eats alone. Example: gene \"loner\" loner cost gives -0.1"
loner : [loner : [family : "steady", upkeep : 0.04, build : 0.016, cost : -0.1]]
loner-pull : [e | 0 - (e k * 0.4)]
#nimble : "quick to turn. Example: gene \"nimble\" nimble speed gives 0.15"
nimble : [nimble : [family : "steady", upkeep : 0.1, build : 0.025, speed : 0.15]]
#stout : "stout: a little guard. Example: gene \"stout\" stout armour gives 0.1"
stout : [stout : [family : "steady", upkeep : 0.08, build : 0.022, armour : 0.1, speed : -0.05]]
#patient : "waits rather than chases. Example: gene \"patient\" patient cost gives -0.1"
patient : [patient : [family : "steady", upkeep : 0.04, build : 0.016, cost : -0.1, speed : -0.1]]
#restless : "never still. Example: gene \"restless\" restless speed gives 0.2"
restless : [restless : [family : "steady", upkeep : 0.12, build : 0.028, speed : 0.2, cost : 0.1]]
#lucky : "a little luck in everything. Example: gene \"lucky\" lucky life gives 0.1"
lucky : [lucky : [family : "steady", upkeep : 0.04, build : 0.016, life : 0.1, fertile : 0.1]]

#slot-mind : "Minds (wild genes): one each"
#kin-feast : "its dead are food for its own kin only: a colony that eats its fallen. Example: gene \"kin-feast\" kin-feast kin-carrion gives 1"
kin-feast : [mind : "feast", kin-feast : [family : "wild", upkeep : 0.04, build : 0.016, kin-carrion : 1, needs : "scavenges"]]
#hive-mind : "one mind across a lineage: its kind share their food; costly, and lost without a swarm. Example: gene \"hive-mind\" hive-mind hive gives 1"
hive-mind : [mind : "hive", hive-mind : [family : "wild", upkeep : 0.04, build : 0.016, hive : 1, cost : 0.5, needs : "swarms"]]
hive-mind-pull : [e | e k * 1.2]
#copycat : "copies a gene from the nearest stranger into its young. Example: gene \"copycat\" copycat copycat gives 1"
copycat : [mind : "copy", copycat : [family : "wild", upkeep : 0.04, build : 0.016, copycat : 1, needs : "mimics"]]
#time-bomb : "when it dies, strangers near it can not breed for a long while. Example: gene \"time-bomb\" time-bomb sterilise gives 1"
time-bomb : [mind : "bomb", time-bomb : [family : "wild", upkeep : 0.04, build : 0.016, sterilise : 1, life : -0.4, needs : "poisonous"]]
#symbiont : "lives off strangers peacefully: feeds when one is near, and they feed too. Example: gene \"symbiont\" symbiont symbiosis gives 1"
symbiont : [mind : "symbiont", symbiont : [family : "wild", upkeep : 0.04, build : 0.016, symbiosis : 1, needs : "drifts"]]
symbiont-pull : [e | e t * 0.5]
#self-tuning : "rewrites the strength of one of its genes in each young. Example: gene \"self-tuning\" self-tuning self-tune gives 1"
self-tuning : [mind : "tune", self-tuning : [family : "wild", upkeep : 0.04, build : 0.016, self-tune : 1, needs : "courts"]]
#seeder : "a gardener: when it eats, plankton blooms where it was. Example: gene \"seeder\" seeder seeds gives 1"
seeder : [mind : "seeder", seeder : [family : "wild", upkeep : 0.04, build : 0.016, seeds : 1, needs : "glows"]]
#phoenix : "when it dies well fed, it is born again. Example: gene \"phoenix\" phoenix phoenix gives 1"
phoenix : [mind : "phoenix", phoenix : [family : "wild", upkeep : 0.04, build : 0.016, phoenix : 1, needs : "splits-when-fed"]]
#martyr : "when it dies, its kin nearby are fed. Example: gene \"martyr\" martyr martyr gives 1"
martyr : [mind : "martyr", martyr : [family : "wild", upkeep : 0.04, build : 0.016, martyr : 1, needs : "swarms"]]
#parasite : "sidles up to strangers and drinks from them. Example: gene \"parasite\" parasite parasite gives 1"
parasite : [mind : "parasite", parasite : [family : "wild", upkeep : 0.04, build : 0.016, parasite : 1, needs : "mimics"]]
parasite-pull : [e | e t * 0.9]
#queen : "a queen: young by the dozen, if armour keeps her alive. Example: gene \"queen\" queen fertile gives 0.6"
queen : [mind : "queen", queen : [family : "wild", upkeep : 0.04, build : 0.016, fertile : 0.6, litter : 1, cost : 0.8, needs : "armoured"]]
queen-pull : [e | e k * 0.5]
#berserker : "rage: a bite like a shark that tears itself apart unless it grows back. Example: gene \"berserker\" berserker bite gives 6"
berserker : [mind : "berserk", berserker : [family : "wild", upkeep : 0.32, build : 0.058, bite : 6, regen : -0.8, needs : "regrows"]]
berserker-pull : [e | e t * 2.5]
#tide-caller : "calls the plankton to it from far off. Example: gene \"tide-caller\" tide-caller tide gives 1"
tide-caller : [mind : "tide", tide-caller : [family : "wild", upkeep : 0.04, build : 0.016, tide : 1, cost : 0.4, needs : "drifts"]]

#genes : "every gene, by name, in the order the splicer shows them"
genes : ["forages", "sieves", "gulper", "fans", "suckers", "hunts", "spits-acid", "beak", "stinger", "fangs", "armoured", "spines", "glows", "mimics", "camouflage", "slime", "chitin", "thick-hide", "warning-stripes", "mirror-skin", "sprints", "drifts", "fins", "paddles", "jet", "long-tail", "rudder", "courts", "splits-when-fed", "quick-breeder", "slow-heart", "twins", "budding", "scavenges", "poisonous", "ferments", "iron-gut", "stores-fat", "tiny", "small", "large", "giant", "photosynthesis", "rasps-algae", "browses-moss", "sifts-detritus", "big-brain", "hibernates", "kin-helper", "hawk", "dove", "builds-reefs", "lays-traps", "ambushes", "wanders", "hungry-schooler", "walks", "swarms", "flees", "schools", "burrows", "long-lived", "hardy", "regrows", "keen-eyes", "homebody", "shy", "bold", "clingy", "loner", "nimble", "stout", "patient", "restless", "lucky", "kin-feast", "hive-mind", "copycat", "time-bomb", "symbiont", "self-tuning", "seeder", "phoenix", "martyr", "parasite", "queen", "berserker", "tide-caller"]
#pool : "the genes, by name, as one cell (the splicer reads it)"
pool : [forages : forages, sieves : sieves, gulper : gulper, fans : fans, suckers : suckers, hunts : hunts, spits-acid : spits-acid, beak : beak, stinger : stinger, fangs : fangs, armoured : armoured, spines : spines, glows : glows, mimics : mimics, camouflage : camouflage, slime : slime, chitin : chitin, thick-hide : thick-hide, warning-stripes : warning-stripes, mirror-skin : mirror-skin, sprints : sprints, drifts : drifts, fins : fins, paddles : paddles, jet : jet, long-tail : long-tail, rudder : rudder, courts : courts, splits-when-fed : splits-when-fed, quick-breeder : quick-breeder, slow-heart : slow-heart, twins : twins, budding : budding, scavenges : scavenges, poisonous : poisonous, ferments : ferments, iron-gut : iron-gut, stores-fat : stores-fat, tiny : tiny, small : small, large : large, giant : giant, photosynthesis : photosynthesis, rasps-algae : rasps-algae, browses-moss : browses-moss, sifts-detritus : sifts-detritus, big-brain : big-brain, hibernates : hibernates, kin-helper : kin-helper, hawk : hawk, dove : dove, builds-reefs : builds-reefs, lays-traps : lays-traps, ambushes : ambushes, wanders : wanders, hungry-schooler : hungry-schooler, walks : walks, swarms : swarms, flees : flees, schools : schools, burrows : burrows, long-lived : long-lived, hardy : hardy, regrows : regrows, keen-eyes : keen-eyes, homebody : homebody, shy : shy, bold : bold, clingy : clingy, loner : loner, nimble : nimble, stout : stout, patient : patient, restless : restless, lucky : lucky, kin-feast : kin-feast, hive-mind : hive-mind, copycat : copycat, time-bomb : time-bomb, symbiont : symbiont, self-tuning : self-tuning, seeder : seeder, phoenix : phoenix, martyr : martyr, parasite : parasite, queen : queen, berserker : berserker, tide-caller : tide-caller]
#gene : "a gene's cell by its name. Example: gene \"swarms\" swarms flock gives 1.2"
gene : [name | pool get name]
#splice : "a founder: the genes joined on, left to right; two in one slot is Sprout's own error, kept as the reason. Example: splice [\"forages\", \"swarms\"] mouth gives \"filter\""
splice : [names | join-genes (names each [name | gene name])]
#join-genes : "gene cells joined on, left to right (the host's way in, for genes made during the game and genes at a dose). Example: join-genes [forages, swarms] mouth gives \"filter\""
join-genes : [cells | cells fold [[], [c g | c .. g]]]

#scaled : "a gene's field at a dose: a number scaled, a cell scaled inside, anything else as it is (a duplicated gene is stronger; a mutation can tune one up or down)"
literal-number : literal-number .. [scaled : [k | number * k]]
literal-text : literal-text .. [scaled : [k | text]]
literal-boolean : literal-boolean .. [scaled : [k | boolean]]
literal-cell : literal-cell .. [scaled : [k | cell pairs each [p | [p 1, p 2 scaled k]] from-pairs]]
#dosed : "a gene at a dose: every number in it scaled. Example: dosed [hunts, 1.5] hunts bite gives 4.5"
dosed : [g k | g pairs each [p | [p 1, p 2 scaled k]] from-pairs]

#life : "a creature's life, a little program: what it waits for, and what it does when that comes, again and again. It waits for all of them at once, and the first to come wakes it. The host keeps who waits for what in an index and asks only those, so no creature is stepped while it waits. Example: life (splice [\"forages\"]) 1 wait gives \"food-in-reach\""
life : [g |
  hunter : (g get "eats" = "prey")
  meal : (if (hunter) [[[wait : "prey-in-reach", do : "attack"]], [[wait : "food-in-reach", do : "eat"]]])
  scraps : (if (g has "scraps") [[[wait : "carrion-in-reach", do : "scavenge"]], []])
  heart : (g get "heart")
  young : (if (heart = "splits" or (heart = "buds")) [[[wait : "full", do : "split"]], [[wait : "mate", do : "breed"]]])
  meal .. scraps .. young
]

#counter : "what the rival splices against a gene it saw win: a plain strategy, one answer each. Example: counter \"hunts\" gives \"spines\""
counter : [g | g match ["hunts", "spines", "spits-acid", "sprints", "swarms", "spits-acid", "forages", "hunts", "armoured", "spits-acid", "spines", "spits-acid", "glows", "hunts", "flees", "swarms", "splits-when-fed", "poisonous", "sprints", "armoured", "mimics", "glows", "drifts", "hunts", "poisonous", "spits-acid", any, "forages"]]
#rival : "the rival's founders: an answer to each of the player's last genes, then a way to eat, four at most, in that order (the host drops any that clash with one before it, as the splicer would refuse it). Example: rival [\"hunts\", \"swarms\"] gives [\"spines\", \"spits-acid\", \"forages\", \"splits-when-fed\"]"
rival : [seen | (seen each [g | counter g] .. ["forages", "splits-when-fed", "swarms"]) unique take 4]
