#about : "Deep paths: changes through project packages 3 items 2 …, by :=, by a method sent through a path, and with a place chosen at run time"
item : [n | [id : "it-{n}", qty : (n * 10), status : "open", close : [status := "closed"], set-qty : [q | qty := q]]]
package : [p | [id : "cwp-0{p}", items : (5 times [n | item (p * 10 + n)])]]
project : [id : "synthetic-station", packages : (4 times package)]
before : project
#by-path : ":= through four levels"
project packages 3 items 2 qty := 999
#by-method : "a method sent through a path: its change goes back to project packages 3 items 4"
project packages 3 items 4 close
project packages 1 items 1 set-qty 7
#chosen-at-run-time : "a place chosen by a name: reading works (project packages p), but := takes p as a field's name"
p : 2
read-it : (project packages p items 1 id)
tried : "project packages p items 1 qty := 5 would change a field named p"
#by-rebuilding : "to change a place chosen at run time, the cells along the path are rebuilt with each"
set-at : [pr pk it q | pr .. [packages := (pr packages each [k | if (k id = "cwp-0{pk}") [k .. [items := (k items each [x | if (x id = "it-{pk * 10 + it}") [x .. [qty := q], x]])], k]])]]
project := set-at [project, p, 3, 55]
#by-a-method-at-a-run-time-place : "yet a method sent through the same place does go back to project packages 2 items 4: the message's path follows the numbers it was sent"
project packages p items 4 set-qty 66
[p3-i2 : (project packages 3 items 2 qty), p3-i4 : (project packages 3 items 4 status), p1-i1 : (project packages 1 items 1 qty), read-it : read-it, p2-i3 : (project packages 2 items 3 qty), p2-i4 : (project packages 2 items 4 qty), before-unchanged : (before packages 3 items 2 qty)]
