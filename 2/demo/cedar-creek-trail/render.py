"""Render actual fictional terrain triangles and canonical bridge boxes.
No stock imagery, engineering drawings, surveyed data or real photos.
See data.js and trail-scene-model.js; model data JSON exported by node.
"""
import json,sys,math
from pathlib import Path
import numpy as np
from PIL import Image
D=json.load(open(sys.argv[1]));model=D['elements'];stage=D['activity'];out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
def local(p):return [p[0],-p[2],p[1]]
def unpack(m):
 v=np.array(m['positions']).reshape(-1,3);v=v[:,[0,2,1]];v[:,1]*=-1;return v,np.array(m['indices']).reshape(-1,3)
terrain,tri=unpack(D['mesh']['terrain']);water,wet=unpack(D['mesh']['water']);terrainCol=np.array(D['mesh']['terrain']['colors']).reshape(-1,3)
sun=np.array([-.55,-.35, .93]);sun/=np.linalg.norm(sun)
def colour(s):s=s.lstrip('#');return np.array([int(s[i:i+2],16) for i in (0,2,4)],float)
def vertices(b):return np.array([[b[0],b[2],b[4]],[b[1],b[2],b[4]],[b[1],b[3],b[4]],[b[0],b[3],b[4]],[b[0],b[2],b[5]],[b[1],b[2],b[5]],[b[1],b[3],b[5]],[b[0],b[3],b[5]]],float)
faces=[([0,1,5,4],[0,-1,0]),([1,2,6,5],[1,0,0]),([2,3,7,6],[0,1,0]),([3,0,4,7],[-1,0,0]),([4,5,6,7],[0,0,1])]
def render(name,day,design,focus=None,span=86):
 W,H=1800,1000;rgb=np.empty((H,W,3),np.uint8);rgb[:]=[216,228,220];depth=np.full((H,W),-np.inf,np.float32)
 direction=np.array([.64,-.80,.72]);direction/=np.linalg.norm(direction);right=np.cross([0,0,1],direction);right/=np.linalg.norm(right);up=np.cross(direction,right);centre=np.array(focus or [0,0,1.7]);scale=min((W-100)/span,(H-110)/(span*.7));ox=W*.5;oy=H*.5+15
 def convert(v):
  q=np.array(v)-centre;return np.stack([q@right*scale+ox,-q@up*scale+oy,q@direction],axis=1)
 def draw(q,col):
  x0=max(0,int(math.floor(q[:,0].min())));x1=min(W,int(math.ceil(q[:,0].max()))+1);y0=max(0,int(math.floor(q[:,1].min())));y1=min(H,int(math.ceil(q[:,1].max()))+1)
  if x0>=x1 or y0>=y1:return
  a,b,c=q;den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
  if abs(den)<1e-8:return
  y,x=np.ogrid[y0:y1,x0:x1];x=x+.5;y=y+.5;u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/den;v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/den;w=1-u-v;z=u*a[2]+v*b[2]+w*c[2];local=depth[y0:y1,x0:x1];ok=(u>=-1e-6)&(v>=-1e-6)&(w>=-1e-6)&(z>local);local[ok]=z[ok];rgb[y0:y1,x0:x1][ok]=np.clip(col,0,255).astype(np.uint8)
 tv=convert(terrain)
 for ix in tri:
  points=terrain[ix];n=np.cross(points[1]-points[0],points[2]-points[0]);n/=max(np.linalg.norm(n),1e-9)
  base=terrainCol[ix].mean(0)*255;col=base*(.74+.40*max(0,np.dot(n,sun)));draw(tv[ix],col)
 wv=convert(water)
 for ix in wet:draw(wv[ix],np.array([66,132,157]))
 for e in model:
  if design and e.get('temporary'):continue
  a=stage[e['component']];actual=bool(a.get('actual-finish')) and a['actual-finish']<=day
  partial=(a.get('pct',0)>0 and a.get('pct',0)<100 and a.get('actual-start','9999')<=day)
  if not design and not(actual or partial):continue
  base=colour(e['colour']) if actual or design else np.array([190,163,93])
  for b in e['shapes']:
   vv=convert(vertices(b))
   for ix,n in faces:
    if np.dot(n,direction)<=0:continue
    shade=.72+.40*max(0,np.dot(n,sun));q=vv[ix];draw(q[[0,1,2]],base*shade);draw(q[[0,2,3]],base*shade)
 im=Image.fromarray(rgb).resize((1200,650) if name=='trail-overall' else (900,500),Image.Resampling.LANCZOS);im.save(out/(name+'.webp'),format='WEBP',quality=86,method=6)
render('trail-overall','2027-05-28',True,None,90)
render('trail-before','2027-05-03',False,None,76)
render('trail-access','2027-05-06',False,[-15,0,1.8],43)
render('trail-west','2027-05-12',False,[-8.8,0,1.8],27)
render('trail-east','2027-05-14',False,[8.8,0,1.8],27)
render('trail-delivery','2027-05-14',True,[0,0,2.5],36)
