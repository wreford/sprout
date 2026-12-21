"""Original concept geometry. Dimensions illustrative; no construction/maintenance authorization."""
import bpy,math,os
from mathutils import Vector
from pathlib import Path
OUT=Path(os.getenv('MOCKUP_OUT','/tmp/taskiap-digital-mockup'));OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=12;S.cycles.use_denoising=False;S.cycles.max_bounces=3;S.render.resolution_x=1280;S.render.resolution_y=720;S.render.resolution_percentage=100;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGB';S.render.threads_mode='FIXED';S.render.threads=8;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=-.55;S.world.color=(.13,.15,.16)
def mat(n,c,metal=0,rough=.5,emit=0,noise=False):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if emit:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emit
 if noise:
  tex=m.node_tree.nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=32;tex.inputs['Detail'].default_value=2;r=m.node_tree.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(*(x*.65 for x in c),1);r.color_ramp.elements[1].color=(*(min(1,x*1.15) for x in c),1);m.node_tree.links.new(tex.outputs['Fac'],r.inputs[0]);m.node_tree.links.new(r.outputs['Color'],p.inputs['Base Color'])
 return m
con=mat('Concrete',(.39,.41,.41),rough=.86,noise=True);floor=mat('Slab',(.25,.28,.29),rough=.8,noise=True);joint=mat('Joint',(.075,.08,.085),rough=.9);steel=mat('Galvanized',(.42,.48,.51),.7,.42);dark=mat('Powdercoat',(.04,.06,.075),.3,.49);pipe=mat('Service pipe',(.09,.31,.36),.35,.37);drain=mat('Drain',(.22,.32,.35),.55,.45);blue=mat('Actuator',(.045,.16,.23),.22,.36);cable=mat('Cable',(.025,.03,.035),0,.62);yellow=mat('Hi vis',(.88,.55,.04));orange=mat('Hi vis orange',(.87,.21,.035));white=mat('White',(.77,.80,.80));navy=mat('Coveralls',(.035,.09,.13),rough=.8);skin=mat('Skin',(.31,.14,.08),rough=.6);skin2=mat('Skin 2',(.56,.31,.17),rough=.6);boot=mat('Boot',(.055,.045,.033));lamp=mat('LED',(.8,.9,1),emit=2);amber=mat('Conflict',(1,.21,.015),emit=2);cyan=mat('Alternative',(.02,.85,.77),emit=2)
def transparent(n,c):
 m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;N.clear();o=N.new('ShaderNodeOutputMaterial');a=N.new('ShaderNodeBsdfTransparent');p=N.new('ShaderNodeBsdfPrincipled');p.inputs['Base Color'].default_value=(*c,1);f=N.new('ShaderNodeMixShader');f.inputs[0].default_value=.08;m.node_tree.links.new(a.outputs[0],f.inputs[1]);m.node_tree.links.new(p.outputs[0],f.inputs[2]);m.node_tree.links.new(f.outputs[0],o.inputs[0]);return m
amf=transparent('Clash volume',(1,.24,.015));cyf=transparent('Proposed volume',(0,.8,.76));C={}
def coll(n):
 if n not in C:C[n]=bpy.data.collections.new(n);S.collection.children.link(C[n])
 return C[n]
def add(o,m,c):
 o.data.materials.append(m)
 for cc in list(o.users_collection):cc.objects.unlink(o)
 coll(c).objects.link(o);return o
def box(n,loc,dim,m,c='fixed',b=.009):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);add(o,m,c)
 if b:q=o.modifiers.new('Fabricated edges','BEVEL');q.width=b;q.segments=2;o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def rod(n,a,b,r,m,c='fixed',v=24):
 a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=d.length,location=(a+b)/2);o=bpy.context.object;o.name=n;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();add(o,m,c)
 for p in o.data.polygons:p.use_smooth=True
 return o
def ell(n,l,scale,m,c='fixed'):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=l);o=bpy.context.object;o.name=n;o.scale=scale;add(o,m,c)
 for p in o.data.polygons:p.use_smooth=True
 return o
def line(n,pts,r,m,c='fixed'):
 q=bpy.data.curves.new(n,'CURVE');q.dimensions='3D';q.bevel_depth=r;q.bevel_resolution=1;s=q.splines.new('POLY');s.points.add(len(pts)-1)
 for p,v in zip(s.points,pts):p.co=(*v,1)
 o=bpy.data.objects.new(n,q);coll(c).objects.link(o);q.materials.append(m);return o
def text(n,t,l,size,m,rt=(math.pi/2,0,0),c='fixed'):
 q=bpy.data.curves.new(n,'FONT');q.body=t;q.align_x='CENTER';q.align_y='CENTER';q.size=size;o=bpy.data.objects.new(n,q);coll(c).objects.link(o);o.location=l;o.rotation_euler=rt;q.materials.append(m)
box('Concrete slab',(0,0,-.13),(4.5,12.4,.26),floor,b=.03)
for y in [-4,-2,0,2,4]:box('Slab joint',(0,y,.001),(4.1,.012,.006),joint,b=0)
for group,x in [('east',2.1),('west',-2.1)]:
 box('Formed wall',(x,0,1.65),(.20,12.2,3.3),con,group)
 for y in [-4.8,-2.4,0,2.4,4.8]:box('Panel joint',(math.copysign(1.994,x),y,1.65),(.012,.012,3.26),joint,group,0)
 for y in [-5,-3,-1,1,3,5]:
  for z in [.5,1.6,2.65]:rod('Form tie',(math.copysign(1.985,x),y,z),(math.copysign(2.005,x),y,z),.018,joint,group,12)
box('Soffit',(0,0,3.42),(4.4,12.2,.24),con,'roof');box('Far wall',(0,6.03,1.65),(4.3,.2,3.3),con)
for x in [-1.75,-.47]:box('Walkway marking',(x,0,.008),(.027,10.9,.012),yellow,b=0)
box('Door frame',(-.92,5.89,1.08),(1.22,.13,2.16),dark);box('Service door',(-.92,5.8,1.08),(1.10,.11,2.05),steel);box('Handle',(-.52,5.70,1.03),(.18,.08,.04),dark);box('Door sign',(-.92,5.73,2.41),(1.18,.035,.24),dark);text('Door tag','SERVICE ACCESS',(-.92,5.705,2.41),.10,white)
for y in [-4.6,-2.1,.4,2.9,5.15]:box('Linear luminaire',(-1.12,y,3.2),(.18,1.10,.09),steel,'roof');box('Diffuser',(-1.12,y,3.14),(.15,1.04,.025),lamp,'roof')
for y in [-4.7,-2.35,2.35,4.7]:
 for z,x in [(1.15,.88),(.69,1.48)]:
  box('Rail',(1.91,y,z+.12),(.075,.09,.55),steel,'supports');box('Bracket',((1.92+x)/2,y,z),(1.92-x,.082,.085),steel,'supports');rod('Brace',(1.88,y,z-.18),(x+.12,y,z),.022,steel,'supports',12)
  for zz in [z-.05,z+.27]:rod('Anchor',(1.86,y,zz),(1.96,y,zz),.025,steel,'supports',8)
for a,b in [(-5.8,-.36),(.36,5.8)]:rod('Main service pipe',(1.05,a,1.34),(1.05,b,1.34),.112,pipe,'pipes',36)
rod('Drain',(1.54,-5.8,.8),(1.54,5.8,.8),.074,drain,'pipes',32)
for y in [-4.7,-2.35,2.35,4.7]:
 for x,z,r in [(1.05,1.34,.118),(1.54,.8,.08)]:rod('Clamp',(x,y-.047,z),(x,y+.047,z),r,steel,'pipes',32)
for y in [-.30,.30]:
 rod('Flange',(1.05,y-.045,1.34),(1.05,y+.045,1.34),.184,steel,'pipes',36)
 for i in range(8):
  a=i*math.pi/4;x=1.05+.153*math.cos(a);z=1.34+.153*math.sin(a);rod('Bolt',(x,y-.061,z),(x,y+.061,z),.015,steel,'pipes',6)
ell('Valve body',(1.05,0,1.35),(.19,.24,.195),pipe,'pipes');rod('Bonnet',(1.05,0,1.49),(1.05,0,1.73),.072,steel,'pipes');rod('Bonnet flange',(1.05,0,1.55),(1.05,0,1.60),.125,steel,'pipes');box('Removable actuator',(1.05,0,1.82),(.43,.36,.24),blue,'actuator',.028);box('Actuator top',(1.05,0,1.96),(.36,.30,.045),steel,'actuator');rod('Manual override',(1.05,-.19,1.83),(1.05,-.26,1.83),.065,dark,'actuator');rod('Spindle',(1.05,-.26,1.83),(1.05,-.29,1.83),.022,steel,'actuator');box('Asset tag',(1.05,-.184,1.82),(.18,.013,.07),white,'actuator');text('Tag','V-071',(1.05,-.195,1.82),.043,dark,c='actuator');rod('Instrument branch',(1.05,-1.16,1.43),(1.05,-1.16,1.66),.031,steel,'pipes');rod('Gauge',(1.05,-1.21,1.68),(1.05,-1.14,1.68),.061,dark,'pipes');rod('Gauge face',(1.05,-1.225,1.68),(1.05,-1.218,1.68),.052,white,'pipes')
def tray(x,z,c):
 for dx in [-.215,.215]:box('Tray rail',(x+dx,0,z),(.035,11.5,.1),steel,c)
 for i in range(-20,21):box('Rung',(x,i*.28,z-.045),(.43,.043,.029),steel,c)
 for dx in [-.15,-.093,-.036,.021,.078,.135]:rod('Cable',(x+dx,-5.7,z+.015),(x+dx,5.7,z+.015),.023,cable,c,12)
 for y in [-4.7,-2.35,2.35,4.7]:box('Wall hanger',(1.93,y,z-.075),(.07,.10,.48),steel,c);box('Tray bracket',((1.97+x-.215)/2,y,z-.13),(1.97-x+.215,.064,.08),steel,c);rod('Gusset',(1.9,y,z-.32),(x-.145,y,z-.13),.022,steel,c,12)
tray(1.05,2.36,'old');tray(1.66,2.52,'new');rod('High conduit',(1.83,-5.7,2.96),(1.83,5.7,2.96),.038,drain,'supports',20)
def envelope(c,m,f):
 x0,x1=.73,1.37;y0,y1=-.27,.27;z0,z1=1.98,2.78;box('Removal swept volume',(1.05,0,2.38),(.64,.54,.80),f,c,0);pts=[(x,y,z) for z in [z0,z1] for y in [y0,y1] for x in [x0,x1]]
 for i,p in enumerate(pts):
  for j,q in enumerate(pts):
   if j>i and sum(a!=b for a,b in zip(p,q))==1:line('Envelope edge',[p,q],.009,m,c)
 for z in [2.12,2.32,2.63]:line('Lift chevron',[(.72,-.28,z-.045),(.77,-.28,z+.035),(.82,-.28,z-.045)],.008,m,c)
envelope('clash',amber,amf);envelope('clear',cyan,cyf)
def human(n,x,y,sk,vest,angle,tablet):
 cos,sin=math.cos(angle),math.sin(angle);P=lambda p: (x+p[0]*cos-p[1]*sin,y+p[0]*sin+p[1]*cos,p[2]);c='people'
 def limb(n,a,b,r,m):return rod(n,P(a),P(b),r,m,c,18)
 def er(n,p,s,m):o=ell(n,P(p),s,m,c);o.rotation_euler.z=angle;return o
 def br(n,p,s,m):o=box(n,P(p),s,m,c,.015);o.rotation_euler.z=angle;return o
 for dx in [-.105,.105]:limb('Thigh',(dx,0,.44),(dx,0,.89),.087,navy);limb('Lower leg',(dx,0,.12),(dx,0,.47),.072,navy);br('Boot',(dx,-.055,.081),(.15,.28,.16),boot)
 er('Hips',(0,0,.92),(.19,.12,.15),navy);er('Torso',(0,0,1.2),(.22,.14,.30),vest);br('Reflective waist',(0,0,1.05),(.37,.25,.046),white)
 for dx in [-.11,.11]:br('Reflective stripe',(dx,-.126,1.24),(.04,.022,.33),white)
 limb('Neck',(0,0,1.44),(0,0,1.51),.063,sk);er('Head',(0,-.005,1.58),(.099,.09,.126),sk);er('Hardhat',(0,-.005,1.67),(.132,.118,.095),white);br('Brim',(0,-.063,1.657),(.275,.27,.021),white)
 for dx in [-.23,.23]:
  if tablet:limb('Sleeve',(dx,0,1.38),(dx,-.06,1.20),.066,navy);limb('Forearm',(dx,-.06,1.20),(dx*.57,-.25,1.16),.057,navy);er('Hand',(dx*.57,-.25,1.16),(.046,.05,.055),sk)
  else:limb('Sleeve',(dx,0,1.38),(dx*1.22,-.015,1.13),.066,navy);limb('Forearm',(dx*1.22,-.015,1.13),(dx*1.1,-.025,.95),.052,navy);er('Hand',(dx*1.1,-.025,.92),(.045,.043,.060),sk)
 if tablet:br('Rugged tablet',(0,-.28,1.16),(.31,.039,.23),dark);br('Screen',(0,-.304,1.16),(.275,.01,.185),pipe)
human('Coordinator',-.9,-.9,skin,yellow,math.pi*.62,True);human('Mechanical reviewer',-1.1,2.3,skin2,orange,math.pi*.22,False)
def light(loc,target,power,size,color):
 l=bpy.data.lights.new('Softbox','AREA');l.energy=power;l.color=color;l.shape='DISK';l.size=size;o=bpy.data.objects.new('Softbox',l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
for y in [-4.4,-1.8,.8,3.4,5.15]:light((-.65,y,3.17),(.15,y,0),230,1,(.87,.93,1))
light((-.25,-6.3,2.55),(.45,.2,1.5),390,3,(.9,.93,1));light((-2.8,-.5,2.3),(1.05,0,1.7),140,2.1,(.78,.89,1));light((.8,5.6,2.7),(0,1,1.3),95,1.2,(1,.83,.65));light((-4,-5,6),(0,0,1.2),520,4.2,(.86,.93,1))
cam=bpy.data.cameras.new('Review camera');co=bpy.data.objects.new('Review camera',cam);S.collection.objects.link(co);S.camera=co
def shot(n,l,t,lens,visible):
 for k,c in C.items():c.hide_render=k not in visible
 co.location=l;co.rotation_euler=(Vector(t)-co.location).to_track_quat('-Z','Y').to_euler();cam.lens=lens;S.render.filepath=str(OUT/(n+'.png'));bpy.ops.render.render(write_still=True)
base=['fixed','east','west','roof','supports','pipes','actuator','old','people'];cut=['fixed','east','supports','pipes','actuator','old','people'];alt=[x if x!='old' else 'new' for x in base];acut=[x if x!='old' else 'new' for x in cut]
shot('01-entry',(-.76,-5.75,1.62),(.28,1.1,1.62),25,base);shot('02-review',(-1.55,-2.50,1.85),(.99,.04,1.83),28,base);shot('03-conflict',(-.6,-2.34,2.08),(1.03,.04,2.04),34,[*base,'clash']);shot('04-cutaway',(-5.5,-4.4,4.4),(.5,.1,1.5),42,[*cut,'clash']);shot('05-alternative',(-.6,-2.34,2.08),(1.03,.04,2.04),34,[*alt,'clear']);shot('06-stage-support',(-5.5,-4.4,4.4),(.5,.1,1.5),42,['fixed','east','supports','people']);shot('07-stage-pipe',(-5.5,-4.4,4.4),(.5,.1,1.5),42,['fixed','east','supports','pipes','actuator','people']);shot('08-stage-tray',(-5.5,-4.4,4.4),(.5,.1,1.5),42,[*acut,'clear']);shot('09-review-end',(-1.55,-2.50,1.85),(.99,.04,1.83),28,alt)
