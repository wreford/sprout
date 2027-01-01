"""Analyze registered image edges and authored facial feature dependencies.
This only measures image pixels; assets are supplied by the image generator.
"""
import json
from pathlib import Path
from PIL import Image
import numpy as np
C,R=8,16
names=['Relaxed','Excited','Surprised','Wink','Blink','Ah','Oo','Ee','Amused','Doubtful','Sad','Fierce']
W,H=887,1774
xs=[round(c*W/C) for c in range(C+1)];ys=[round(r*H/R) for r in range(R+1)]
def group(rows,cols):return [r*C+c for r in rows for c in cols]
# Viewer-left/right eyelids, and the mouth + lower cheek/chin move as units
# for distinct feature states, not for identically relaxed mouth poses.
groups=[
    dict(name='Left eye',tiles=group([5,6],[2,3]),states=[0,1,2,3,4,0,0,0,8,9,10,11]),
    dict(name='Right eye',tiles=group([5,6],[4,5]),states=[0,1,2,0,4,0,0,0,8,9,10,11]),
    dict(name='Mouth and cheeks',tiles=group([7,8,9],[2,3,4,5]),states=[0,1,2,3,0,5,6,7,8,9,10,11])
]
for avatar in ['android','cyborg','vale']:
 data=[]
 for name in names:
     im=Image.open(Path('.')/f'{avatar}-{name.lower()}.webp').convert('RGB')
     assert im.size==(887,1774)
     data.append(np.array(im,dtype=np.int16))
 edges=[]
 for row in range(R):
  for col in range(C):
   i=row*C+col
   for axis,j in [('v',i+1),('h',i+C)]:
    if axis=='v' and col==C-1 or axis=='h' and row==R-1:continue
    if axis=='v':
     x=xs[col+1];sl=np.s_[ys[row]:ys[row+1],max(0,x-5):min(W,x+5)]
    else:
     y=ys[row+1];sl=np.s_[max(0,y-5):min(H,y+5),xs[col]:xs[col+1]]
    between=[g for g in groups if i in g['tiles'] and j in g['tiles']]
    strips=[im[sl] for im in data]
    flags=[];scores=[]
    for a in range(len(names)):
     for b in range(len(names)):
       diff=np.abs(strips[a]-strips[b]).mean(axis=2)
       mean=float(diff.mean());p90=float(np.percentile(diff,90))
       # Pixel screen: strips 5px on each side, same coordinates, decoded WebP.
       pixel=(mean>12 or p90>30)
       semantic=any(g['states'][a]!=g['states'][b] for g in between)
       flags.append(int(pixel)+2*int(semantic))
       scores.append([round(mean,1),round(p90,1)])
    edges.append(dict(a=i,b=j,axis=axis,flags=flags,scores=scores,groups=[g['name'] for g in between]))
 result=dict(cols=C,rows=R,poses=names,source=[W,H],threshold=dict(mean=12,p90=30,band=5),groups=groups,edges=edges)
 Path(f'{avatar}-compatibility.json').write_text(json.dumps(result,separators=(',',':')))
 print(avatar,'edges',len(edges),'comparisons',len(edges)*len(names)**2,'blocked ordered pairs',sum(f!=0 for e in edges for f in e['flags']))
 print('pixel',sum(bool(f&1) for e in edges for f in e['flags']),'semantic',sum(bool(f&2) for e in edges for f in e['flags']))
