#note : "Sprout's extended library (ring 2): general extras. It runs inside the standard library's cell (lib.sp), so it sees every name there and nothing above; ring 3 (batteries.sp) runs inside this file's cell. Each word's #note ends with an example and what it gives, and the suite runs every one."

#units : "A small example of units (after Frink): a quantity is an amount in metres and its power (1 a length, 2 an area). Sending a unit multiplies by it, so 3.6 m * 2.4 m (read left to right: (3.6 m * 2.4) m) is an area. Adding different powers is an error."
#measure : "measure [amount, power]: a quantity of that amount in metres to that power. Example: (measure [2, 1] + (3 m)) amount gives 5"
measure : [amount power |
  [
    #kind : "quantity"
    amount : amount
    power : power
    ~m : measure [amount, power + 1]
    ~cm : measure [amount / 100, power + 1]
    ~mm : measure [amount / 1000, power + 1]
    * : [b | measure [amount * (b amount), power + (b power)]]
    + : [b | if (b power = power) [measure [amount + (b amount), power], fail "can't add {b amount} (power {b power}) to {amount} (power {power})"]]
  ]
]
#quantity : "quantity [number, scale]: a length of number times scale metres. Example: quantity [3, 0.01] amount gives 0.03"
quantity : [number scale | measure [number * scale, 1]]

literal-number : literal-number .. [
  #amount : "a plain number is its own amount, so it multiplies a quantity. Example: (2 m * 3) amount gives 6"
  ~amount : number
  #power : "a plain number has power 0. Example: 5 power gives 0"
  power : 0
  #m : "metres: a length. Example: (3 m * 2 m) power gives 2"
  ~m : quantity [number, 1]
  #cm : "centimetres. Example: 250 cm amount gives 2.5"
  ~cm : quantity [number, 0.01]
  #mm : "millimetres. Example: 200 mm amount gives 0.2"
  ~mm : quantity [number, 0.001]
]

literal-cell : literal-cell .. [
  #group : "group f: f is sent each item once, in order; one field per key, in the order keys first appear, holding the items with that key. Example: [1, 2, 3, 4] group [x | x mod 2 match [0, \"even\", any, \"odd\"]] gives [odd : [1, 3], even : [2, 4]]"
  group : [f |
    ks : cell each f
    ids : ks fold [[], [seen k | if (seen keep [s | s = k] #count > 0) [seen, seen .. [k]]]]
    ids each [k | [k, spread [1, cell #count, [i | if (ks i = k) [[cell i], []]]]]] from-pairs
  ]
]
