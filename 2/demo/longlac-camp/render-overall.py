"""Complete-design model preview for the Boreal project choice, no stock imagery.
Actual canonical leaf boxes at true model proportions. Decorative spruce-toned
site context outside the modeled workfaces is illustrative (not surveyed).
Run with the same scenes.json exported for render-reference.py.
"""
import json,sys,math,random
import numpy as np
from PIL import Image,ImageDraw
from pathlib import Path
data=json.load(open(sys.argv[1]));model=data['model'];parents={e['detailOf'] for e in model if e.get('detailOf')}
leaves=[e for e in model if e['id'] not in parents];boxes=[(b,e['colour']) for e in leaves for b in e.get('shapes',[e['box']])]
def xyz(b):return np.array([[b[0],b[2],b[4]],[b[1],b[2],b[4]],[b[1],b[3],b[4]],[b[0],b[3],b[4]],[b[0],b[2],b[5]],[b[1],b[2],b[5]],[b[1],b[3],b[5]],[b[0],b[3],b[5]]],float)
def color(s,f=1):s=s.lstrip('#');return tuple(max(0,min(255,round(int(s[i:i+2],16)*f))) for i in (0,2,4))
W,H=2400,1300;im=Image.new('RGB',(W,H),'#d7e3de');draw=ImageDraw.Draw(im)
# Bottom/right camera vector in site coordinates (metres), orthographic with
# flattened perspective only; no vertical or horizontal dimension exaggeration.
scene=np.concatenate([xyz(b) for b,c in boxes]);centre=(scene.min(0)+scene.max(0))/2;dep=np.array([.25,-.88,.64]);dep/=np.linalg.norm(dep);right=np.cross([0,0,1],dep);right/=np.linalg.norm(right);up=np.cross(dep,right)
def uv(v):
 q=np.array(v)-centre;return np.stack([q@right,-q@up,q@dep],axis=1)
p=uv(scene);span=np.ptp(p[:,:2],axis=0);scale=min((W-360)/span[0],(H-320)/span[1]);mid=(p.min(0)+p.max(0))/2;ox=W/2-mid[0]*scale;oy=H/2-mid[1]*scale+10
def proj(v):return [(float(x*scale+ox),float(y*scale+oy)) for x,y,_ in uv(v)]
# Scenic ground gradient bands are purely graphical; site position and
# structures remain exact. Ground plane sits below canonical workface solids.
x0,y0,_=scene.min(0);x1,y1,_=scene.max(0);pad=170
ground=[[x0-pad,y0-pad,-.3],[x1+pad,y0-pad,-.3],[x1+pad,y1+pad,-.3],[x0-pad,y1+pad,-.3]]
draw.polygon(proj(ground),fill='#8da597',outline='#708e81',width=3)
# Flattened grading rectangle within the overall model footprint; not a survey.
draw.polygon(proj([[x0-25,y0-25,0],[x1+25,y0-25,0],[x1+25,y1+25,0],[x0-25,y1+25,0]]),fill='#c5c4ad')
rng=random.Random(27)
# Stylised cast footprints under actual model boxes, to help the scale read.
for b,_ in boxes:
 x0b,x1b,y0b,y1b,z0b,z1b=b;dx=(z1b-z0b)*.45;dy=(z1b-z0b)*.35
 draw.polygon(proj([[x0b+dx,y0b+dy,.01],[x1b+dx,y0b+dy,.01],[x1b+dx,y1b+dy,.01],[x0b+dx,y1b+dy,.01]]),fill='#a9ab9a')
# Stylised spruce silhouettes at true metre scale outside site extent only.
# Draw trees as modeled polygons alongside actual box faces, with depth sort.
faces=[]
for _ in range(240):
 x=rng.uniform(x0-pad+10,x1+pad-10);y=rng.uniform(y0-pad+10,y1+pad-10)
 if x0-45<x<x1+45 and y0-45<y<y1+45:continue
 h=rng.uniform(9,16);rad=rng.uniform(2.2,3.6)
 for level,f in [(0.18,1),(0.45,.75),(0.68,.48)]:
  z=h*level;tip=[x,y,min(h,z+h*.34)];base=[[x+rad*f*math.cos(i*math.tau/5),y+rad*f*math.sin(i*math.tau/5),z] for i in range(5)]
  for i in range(5):
   tri=[base[i],base[(i+1)%5],tip];faces.append((tri,color('#456d58',.84+.1*(i%3))))
F=[([0,1,5,4],np.array([0,-1,0]),.87),([1,2,6,5],np.array([1,0,0]),.76),([2,3,7,6],np.array([0,1,0]),.82),([3,0,4,7],np.array([-1,0,0]),.92),([4,5,6,7],np.array([0,0,1]),1.04)]
for b,col in boxes:
 v=xyz(b);q=uv(v)
 for ids,n,f in F:
  if np.dot(n,dep)<=0:continue
  faces.append((v[ids],color(col,f)))
# Orthographic raster depth buffer. Long roofs and foreground walls are
# resolved by interpolated depth at each pixel, not by face centre sorting.
rgb=np.array(im);depth=np.full((H,W),-np.inf,np.float32)
def triangle(points,col):
 q=uv(points);q[:,0]=q[:,0]*scale+ox;q[:,1]=q[:,1]*scale+oy
 x0=max(0,int(math.floor(q[:,0].min())));x1=min(W,int(math.ceil(q[:,0].max()))+1)
 y0=max(0,int(math.floor(q[:,1].min())));y1=min(H,int(math.ceil(q[:,1].max()))+1)
 if x0>=x1 or y0>=y1:return
 a,b,c=q;den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
 if abs(den)<1e-7:return
 y,x=np.ogrid[y0:y1,x0:x1];px=x+.5;py=y+.5
 u=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/den
 v=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/den
 w=1-u-v;z=u*a[2]+v*b[2]+w*c[2]
 d=depth[y0:y1,x0:x1];inside=(u>=-1e-6)&(v>=-1e-6)&(w>=-1e-6)&(z>d)
 d[inside]=z[inside];rgb[y0:y1,x0:x1][inside]=col
for pts,col in faces:
 triangle(np.asarray(pts)[[0,1,2]],col)
 if len(pts)==4:triangle(np.asarray(pts)[[0,2,3]],col)
im=Image.fromarray(rgb)
im=im.resize((1200,650),Image.Resampling.LANCZOS)
im.save(sys.argv[2],format='WEBP',quality=91,method=6)
