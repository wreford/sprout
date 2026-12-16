#about : "A change order as a set of tag changes (each a cell joined onto an item, so its fields win), and the difference between the version before and after"
v1 : (200 times [i | [id : "el-{i}", area : "level-{i mod 5 + 1}", system : (if (i mod 3 = 0) ["mechanical", "structure"]), package : "cwp-0{i mod 4 + 1}", cost : (i * 113 mod 5000 + 1000)]])
co-17 : [
  id : "co-17"
  reason : "mechanical moved to its own package; level 3 slab thickened"
  changes : [
    [where : [it | it system = "mechanical"], set : [package : "cwp-05"]]
    [where : [it | it area = "level-3" and (it system = "structure")], set : [cost-add : 750]]
  ]
]
#apply : "each change, in order, to the items it picks; cost-add is applied by the change order, since a set can only change a field (with)"
apply-one : [items ch | items each [it | if (ch where it) [(ch set) pairs fold [it, [c p | c with [p 1, p 2]]], it]]]
applied : (co-17 changes fold [v1, apply-one])
v2 : (applied each [it | add : (it get "cost-add"), if (add = none or (add = 0)) [it, it .. [cost := (it cost + add)]]])
#diff : "no word lists a cell's fields, so the difference is taken over the tags named here"
tags : [[tag : "area", get : [c | c area]], [tag : "system", get : [c | c system]], [tag : "package", get : [c | c package]], [tag : "cost", get : [c | c cost]]]
diff : [a b | (a count) times [k | x : a k, y : b k, [id : x id, changed : ((tags keep [t | t get x != (t get y)]) each [t | [tag : t tag, was : (t get x), now : (t get y)]])]] keep [d | d changed count > 0]]
d : diff [v1, v2]
#whole-cell-compare : "= on whole items also sees the stray cost-add field the change order left behind"
stray : (v2 keep [it | (v1 keep [o | o id = (it id)]) 1 != it]) count
[changed-items : d count, first : (d take 2), cost-before : (v1 fold [0, [s it | s + (it cost)]]), cost-after : (v2 fold [0, [s it | s + (it cost)]]), differ-by-= : stray]
