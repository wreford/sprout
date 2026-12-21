"""Render six design-grounded illustrative camera/4D stage reference panels.
Run: node --input-type=module -e "...campData/CAMP_PHOTO_SCENES..." > scenes.json
     python render-reference.py scenes.json ./references
The photographs derived from these must be explicitly labelled synthetic.
"""
import json,sys,os,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
data=json.load(open(sys.argv[1]));out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
model=data['model']
def xyz(b):return np.array([[b[0],b[2],b[4]],[b[1],b[2],b[4]],[b[1],b[3],b[4]],[b[0],b[3],b[4]],[b[0],b[2],b[5]],[b[1],b[2],b[5]],[b[1],b[3],b[5]],[b[0],b[3],b[5]]],float)
def shade(c,f):
 c=c.lstrip('#');return tuple(max(0,min(255,round(int(c[i:i+2],16)*f))) for i in (0,2,4))
FACES=[([0,1,2,3],.7),([0,4,5,1],.82),([1,5,6,2],.68),([2,6,7,3],.9),([3,7,4,0],.9),([4,7,6,5],1.08)]
def boxes_for(sc):
 key=sc['key'];root='lc-el-'+key+'-'+sc['tag'];parent=next(e for e in model if e['id']==root)
 elems=[e for e in model if e.get('macroOf')==root]
 res=[(b,e['colour']) for e in elems for b in e.get('asOfShapes',[])]
 res.extend((v['box'],v['colour']) for v in parent.get('asOfStaging',[]))
 return parent,res
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
big=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
for sc in data['scenes']:
 parent,shapes=boxes_for(sc);W,H=1280,810;im=Image.new('RGB',(W,H),'#d8e0e1');d=ImageDraw.Draw(im)
 # Views are spatially complete enough for image generation, preserving
 # dimensions and placement. Elevated isometric camera makes the layout clear.
 allp=np.concatenate([xyz(b) for b,c in shapes]);centre=allp.mean(axis=0)
 dep=np.array([-.55,-.83,.52]);dep/=np.linalg.norm(dep);right=np.cross(dep,[0,0,1]);right/=np.linalg.norm(right);up=np.cross(right,dep)
 def coords(v):
  diff=v-centre;return np.stack([diff@right,-diff@up,diff@dep],axis=1)
 uv=coords(allp);xmin,xmax=uv[:,0].min(),uv[:,0].max();ymin,ymax=uv[:,1].min(),uv[:,1].max()
 scale=min(1100/max(1,xmax-xmin),575/max(1,ymax-ymin));ox=W/2-(xmin+xmax)/2*scale;oy=370-(ymin+ymax)/2*scale
 def proj(v):q=coords(np.array(v));return [(float(x*scale+ox),float(y*scale+oy)) for x,y,z in q]
 # site plane, overlaid subtle grid is useful for preserving distances.
 a,b,c,e=allp[:,0].min()-12,allp[:,0].max()+12,allp[:,1].min()-12,allp[:,1].max()+12
 d.polygon(proj([[a,c,0],[b,c,0],[b,e,0],[a,e,0]]),fill='#b4b0a1')
 for x in np.arange(math.floor(a/10)*10,b,10):d.line(proj([[x,c,0],[x,e,0]]),fill='#9f9f93',width=1)
 for y in np.arange(math.floor(c/10)*10,e,10):d.line(proj([[a,y,0],[b,y,0]]),fill='#9f9f93',width=1)
 faces=[]
 for b,col in shapes:
  v=xyz(b);u=coords(v)
  for ids,f in FACES:faces.append((float(u[ids,2].mean()),proj(v[ids]),shade(col,f)))
 for _,poly,cl in sorted(faces,key=lambda x:x[0]):d.polygon(poly,fill=cl,outline=shade('#536670',.77),width=1)
 d.rectangle([0,0,W,60],fill='#1d3138');d.text((22,17),'BOREAL RIDGE  |  '+sc['title'],font=big,fill='#edf5f1')
 d.rectangle([0,H-119,W,H],fill='#26363c');d.text((22,H-106),sc['status'],font=font,fill='#f2f6f5')
 d.text((22,H-76),'Fictional 4D stage reference · 19 Apr 2027 · model element '+parent['id'],font=small,fill='#c2d9dc')
 d.text((22,H-49),'Axis-aligned design geometry, selected staged components only. Not a surveyed photo or authorization.',font=small,fill='#c2d9dc')
 im.save(out/(sc['asset'].replace('.webp','-reference.png')))
