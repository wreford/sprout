title : "Odds of cake"
goal : "The cake bakes and cools for an uncertain number of minutes, and the guests arrive in 40. Make answer the odds that the cake is ready by then."
hint : "An uncertain number can't be compared with <, but it can be asked its odds: odds-under takes a number and gives the share of its samples under it, from 0 to 1."
begin : "bake : tri [20, 25, 40]
cool : (10 ± 2)
ready : (bake + cool)
answer : ready p50"
solution : "bake : tri [20, 25, 40]
cool : (10 ± 2)
ready : (bake + cool)
answer : (ready odds-under 40)"
check : [page text | page answer = (page ready odds-under 40) and (text includes "odds-under")]
