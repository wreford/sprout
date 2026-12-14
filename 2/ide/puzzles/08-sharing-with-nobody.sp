title : "Sharing with nobody"
goal : "share fails when there are no friends, since nothing can be divided by 0. Make safe-share catch the failure with try: the share when it works, 0 when it doesn't."
hint : "try [ … ] gives [ok : value] when its steps work and [error : …] when they fail. Name what it gives, ask whether it has \"ok\", and pick with if."
begin : "share : [sweets friends | sweets / friends]
safe-share : [sweets friends | share [sweets, friends]]
with-four : safe-share [12, 4]"
solution : "share : [sweets friends | sweets / friends]
safe-share : [sweets friends | tried : try [share [sweets, friends]], if (tried has \"ok\") [tried ok, 0]]
with-four : safe-share [12, 4]"
check : [page text | page safe-share [12, 4] = 3 and (page safe-share [12, 0] = 0) and (page safe-share [9, 2] = 4.5) and (text includes "try")]
