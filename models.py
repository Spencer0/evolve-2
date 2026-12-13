# blender -b -t 4 -P models.py
import bpy as b, random as r, math, os, sys
from math import sin,cos,pi
from mathutils import Vector as V
r.seed(32)
U=r.uniform
C=r.choice
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=10
s.cycles.use_denoising=False
s.cycles.max_bounces=3
s.render.film_transparent=True
s.view_settings.view_transform='Khronos PBR Neutral'
s.world=b.data.worlds.new('sky')
s.world.color=(.57,.66,.82)
b.ops.object.camera_add(location=(0,-16,10))
cam=s.camera=b.context.object
cam.data.type='ORTHO'
def aim(o,p):
 o.rotation_euler=(V(p)-o.location).to_track_quat('-Z','Y').to_euler()
aim(cam,(0,0,0))
cam.data.shift_y=.25
for pos,power,color in [((-6,-5,10),5,(1,.88,.68)),((3,4,6),3,(1,1,.75))]:
 b.ops.object.light_add(type='SUN',location=pos)
 o=b.context.object
 o.data.energy=power
 o.data.color=color
 o.data.angle=.18
 aim(o,(0,0,0))
mats={}
def mat(h):
 if h not in mats:
  m=mats[h]=b.data.materials.new(h)
  m.diffuse_color=(*[(x/255)**2.2 for x in bytes.fromhex(h)],1)
  m.roughness=.85
  m.specular_intensity=.18
 return mats[h]
meshes={}
objects=[]
def shape(p,scale,h,k=1,top=1,n=10):
 key=(k,top,n,h)
 if key not in meshes:
  if k==0:b.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,radius=1)
  elif k==4:b.ops.mesh.primitive_cube_add(size=2)
  elif k==3:b.ops.mesh.primitive_cone_add(vertices=n,radius1=1,radius2=top,depth=2)
  else:b.ops.mesh.primitive_ico_sphere_add(subdivisions=k)
  obj=b.context.object
  meshes[key]=obj.data
  obj.data.materials.append(mat(h))
  if k==0:
   for a in obj.data.polygons:a.use_smooth=True
 else:
  obj=b.data.objects.new('part',meshes[key])
  s.collection.objects.link(obj)
 objects.append(obj)
 obj.location=p
 obj.scale=(scale,)*3 if type(scale)!=tuple else scale
 return obj
def rod(a,d,w,h,t=1,n=10):
 v=V(d)-V(a)
 o=shape(V(a)+v*.5,(w,w,v.length/2),h,3,t,n)
 o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
 return o
def render(name,size,res=360):
 cam.data.ortho_scale=size
 s.render.resolution_x=s.render.resolution_y=res
 s.render.filepath=os.path.abspath('art/'+name+'.png')
 if '--' not in sys.argv or name in sys.argv[sys.argv.index('--')+1:]:
  b.ops.render.render(write_still=True)
 b.data.batch_remove(objects)
 objects.clear()
brown='843f20'; bark='542617'; tan='dc8e40'; aqua='009e96';gold='ffbb35';ivory='ffe5a2';black='180e20'
def ball(p,d,h):return shape(p,d,h,0)
def leaf(p,a,length,w,h,up):
 verts=[];faces=[]
 for j in range(9):
  t=j/8
  for i in (-1,0,1):
   z=up*t+length*(.33*sin(t*pi)-abs(i)*.09*sin(t*pi))
   off=w*i*(sin(pi*t)**.65)*U(.82,1.12)
   verts.append((p[0]+cos(a)*length*t-sin(a)*off,p[1]+sin(a)*length*t+cos(a)*off,p[2]+z))
   k=len(verts)-1
   if j and i>-1:faces.append((k-4,k-1,k,k-3))
 mesh=b.data.meshes.new('leaf')
 mesh.from_pydata(verts,[],faces)
 mesh.materials.append(mat(h))
 ob=b.data.objects.new('leaf',mesh)
 s.collection.objects.link(ob)
 objects.append(ob)
def plant(p,d):
 for i in range(12):leaf(p,i*2.4,U(.48,1)*d,d*.18,C(['138335','43991d','9dc71b','02734a']),U(.05,.86)*d)
for v in range(3):
 sign=[1,-1,1][v]
 def pt(i):return (sign*(.74*sin(i*.18)+i*.018),0,i*.33)
 for i in range(12):rod(pt(i),pt(i+1),.34-i*.012,C([tan,'b4642b','b47036']),.78)
 p=pt(12)
 for i in range(18):
  a=i*2.4
  leaf(p,a,U(1.95,2.74) if i<12 else 1.65,.45,C(['057541','13842d','219e29'] if i<8 else ['56b513','9ac918','459e14']),-1.46+i*.133)
 for i in range(5):shape((p[0]+.33*cos(i*2),.34*sin(i*2),3.75),.32,C([brown,bark,tan]),2)
 plant((0,0,0),.84)
 render('palm'+str(v),8.45,480)
for v in range(3):
 rod((0,0,0),(0,0,3.2),.47,brown,.6)
 for i in range(7):
  a=2.4*i;x=cos(a);y=sin(a)
  rod((x*.8,y*.8,.04),(0,0,.95),.12,brown,2)
  rod((0,0,1.6),(x*1.4,y*1.4,2.9),.22,brown,.58)
  for j in range(3):
   f=1.42-j*.48
   shape((f*x,f*y,2.94+j*.77+U(-.25,.25)),(1.37,1.28,1.04),C([['007842','328f1d','117830'],['51a619','7fba13','188c2c'],['90c815','77bf13','60b21a']][j]),2)
  for j in range(6):
   shape((x*2+U(-.55,.55),y*2+U(-.55,.55),U(3.3,3.99)),(.4,.41,.24),C(['75b610','b3d91c','509e15']))
 plant((0,0,0),.94)
 render('tree'+str(v),7.95,420)
for v in range(5):
 if v<2:
  for i in range(21):
   a=i*2.4;f=U(.16,1.1)
   shape((cos(a)*f,sin(a)*f,1.2-f*.67),(.65,.63,.59),C(['087238','409716','84b91c','358c1c']),2)
  for i in range(12):
   a=i*2.4;f=U(.4,1.33)
   for j in range(3):
    ball((cos(a)*f+.16*cos(2*j),sin(a)*f+.12*sin(2*j),2-f*.68+.1*j),.18,C(['f21946','d50637','ff4135']))
  plant((0,0,0),1.85)
 else:
  for i in range(12):
   a=i*2.4;f=i*.13
   o=shape((cos(a)*f,sin(a)*f,.43),(.91-f*.38,.77-f*.29,1.47-f*.8),C(['76829b','98a0a8','636d82','abaeac']))
   o.rotation_euler=(U(-.3,.3),U(-.4,.4),a)
  if v==4:
   for i in range(6):rod((0,0,.5),(cos(i*2.4),sin(i*2.4),U(1.7,2.5)),.38,'41ffed',0,5)
 render(['berry0','berry1','rock0','rock1','gem'][v],4.35,240)
for v in range(4):
 plant((0,0,0),1)
 if v:
  for j in range(6):
   a=j*2.4
   x=.51*cos(a);y=.46*sin(a);z=U(.55,1.12)
   rod((x,y,0),(x,y,z),.03,'437511')
   for k in range(5):shape((x+.12*cos(k*1.26),y+.12*sin(k*1.26),z),(.114,.112,.106),['','ff5922','fffbe5','ff91ac'][v],2)
   ball((x,y,z+.08),.085,gold)
 render('fern'+str(v),2.65,120)
for v in range(12):
 fur=['e78525','a54a1d','323045','56211b','572219','74462c','302531','fcfbef','263256','ded0ff','ef6b0c','7d3341'][v]
 skin=['ffdc8a','ffb66c','817182','c96331','ea975f','c5814f','ab562a','368498','03dfdf','8854db','ffdeb3','fca574'][v]
 suit=[aqua,'b52c11',brown,'e6902e','29707f','794132','ea3a26','fffbea','172849','5832c9',fur,fur][v]
 animal=v<3 or v>=10
 big=v in (2,11)
 for i in (-1,1):
  ball((.29*i,-.13,.22),(.248,.34,.22),fur)
  ball((i*(.71 if big else .5),-.09,.65),(.34 if big else .17,.3,.57 if big else .33),fur if animal else suit)
  if not animal:ball((i*.5,-.13,.36),.17,skin)
 ball((0,0,.83),(.72 if big else .55,.44,.66),fur if animal else suit)
 ball((0,-.31,.82),(.37,.185,.43),skin if animal else gold)
 if v in (0,1,10):
  for i in range(23):
   a=i*.137
   ball((.2+.88*sin(a*.85),.38+.18*a,.36+.52*(1-cos(a*1.48))),.151+i*.003,fur if v==1 or i//4%2 else ivory if not v else black)
 ball((0,0,1.75),(.94,.79,.91),fur)
 for i in (-1,1):
  d=.44 if v in [0,1,11] else .28 if animal else .17
  x=i*.81;z=2.15 if animal else 1.74
  ball((x,0,z),(d,d*.58,d),fur)
  ball((x,-.1,z),(d*.78,d*.5,d*.76),'ec7e57' if animal else skin)
  ball((.33*i,-.49,1.8),(.53,.402,.59),skin)
  ball((.36*i,-.78,1.89),(.218,.16,.266),black)
  ball((.36*i-.035,-.925,2.02),.066,'fffaff')
  if v>=10 or big:
   ob=ball((.4*i,-.81,2.22),(.32,.091,.092),black)
   ob.rotation_euler.y=i*-.35
  if v>=10:
   for j in range(3):ball((i*.82,-.38,1.65+j*.18),(.16,.16,.07),black)
 ball((0,-.72,1.54),(.46,.32,.3),ivory if animal and not big else skin)
 if animal:ball((0,-1.02,1.69),(.143,.092,.09),black)
 ball((0,-1.02,1.5),(.093,.029,.048),bark)
 if v<3 or v==3:
  for j in range(3):rod((.21*j-.21,0,2.43),(.32*j-.09,.08,2.99-j*.14),.24,fur,0)
 if v<10:
  rod((0,0,1.08),(0,0,1.29),.59,aqua if v<4 else gold)
  ball((0,-.61,1.13),.137,gold)
 if v==4 or v==5:
  rod((0,0,2.27),(0,0,2.37),1.17,tan if v==4 else black,1,32)
  rod((0,0,2.37),(0,0,2.93),.74,brown if v==4 else black)
 if v>5 and v<10:
  ball((0,.02,2.35),(.94,.78,.51),suit)
  rod((0,-.74,2.4),(0,-.75,2.72),.12,gold,0)
 if v==9:
  for i in [-1,1]:rod((i*.65,0,1.74),(i*1.56,0,2.35),.33,skin,0)
 render('unit'+str(v),4.55,224)
# Camp, study, forge, tower, lodge, harbour, kiln, studio, garden
for v in range(9):
 col=[aqua,'2e75d3','d13d21','b63214','68a021','007989','da5c20','922198','94b610'][v]
 if v==8:
  for j in range(4):
   for i in range(5):
    x=i*.84-1.64;y=j*.86-1.36
    shape((x,y,.12),(.47,.44,.16),brown,4)
    plant((x,y,.28),.48)
    ball((x,y,.51),.26,'ff7312')
 elif v==5:
  for j in range(11):shape((0,j*.42-2,.32),(1.6,.2,.12),C([tan,brown]),4)
  for i in [-1,1]:
   for j in [-1,1]:rod((i*1.6,j*1.85,0),(i*1.6,j*1.85,1),.2,bark)
  rod((0,0,.38),(0,0,4.6),.084,brown)
  for j in range(14):rod((-1.41+j*.055,-.4*sin(j*.24),1.4+.2*j),(1.41-j*.055,-.4*sin(j*.24),1.4+.2*j),.133,ivory if j%5 else col)
 else:
  h=2 if v!=3 else 3.42
  for i in range(32):
   a=i*pi/16
   x=1.68*sin(a);y=-1.68*cos(a)
   rod((x,y,0),(x,y,h),.194,C([brown,'ac542a',tan]) if abs(a-pi)<2.62 else black)
   if i%4==0:
    rod((x*1.17,y*1.17,0),(x*1.17,y*1.17,h+.16),.155,bark)
    for z in [.25,.34,h-.42,h-.33]:rod((x*1.17,y*1.17,z),(x*1.17,y*1.17,z+.08),.174,ivory)
  for i in [-1,1]:
   rod((i*.74,-1.77,0),(i*.74,-1.77,h),.139,tan)
   rod((i*.74,-1.77,.8),(i*.74,-1.77,1.15),.16,col)
  for j in range(3):shape((0,-2.37+.26*j,.07+j*.11),(.94,.22,.088),tan,4)
  for j in range(4):
   z=h-.33+j*.56
   d=2.57-j*.54
   rod((0,0,z),(0,0,z+.83),d,'b46116',.61,32)
   for i in range(56):
    a=2*pi*i/56+j
    rod((d*sin(a),d*cos(a),z+U(-.21,.03)),((d-.77)*sin(a),(d-.77)*cos(a),z+.84),.112*d,C(['f6921a','e5810b','f49615','ffb836']) if j!=1 else col,.62,6)
  rod((0,0,h+1.95),(0,0,h+3.53),.088,bark)
  for i in range(15):rod((i*.092,0,h+2.61+.029*i),(i*.092,0,h+3.49-.029*i),.061,col)
  ball((0,0,h+3.53),.15,gold)
  plant((-1.61,-1.35,0),.85)
  plant((1.81,-1,0),.68)
  if v in (2,6):
   shape((1.32,.56,2.2),(.38,.39,2.24),'504046',4)
  if v==1:
   rod((0,-2.48,1.84),(0,-2.5,3.29),.55,'54faff',0,5)
 render('house'+str(v),10 if v==3 else 8.14,400)
for i in range(12):
 a=i*pi/6
 shape((cos(a),sin(a),.18),(.37,.33,.29),C(['666577','867776','59505a']),2)
 rod((.71*cos(a),.71*sin(a),.17),(0,0,.91),.144,bark)
render('fire',3.35,160)
for j in range(3):
 y=j*.35;z=.38+(j==2)*.51
 a=V((-.96,y+.65,z));d=V((.91,y-.68,z))
 rod(a,d,.39,brown)
 for i,h in enumerate([ivory,tan,ivory,brown]):rod(d,d+(d-a)*(.01+i*.01),.36-.091*i,h)
render('wood',3.4,144)
# Travel, treasures and architecture
for i in [-1,1]:
 for j in [-1,1]:rod((i*1.24,j*.63,.52),(i*1.24,j*.96,.52),.5,black)
shape((0,0,.79),(1.94,.8,.26),'086658',4)
shape((-1.15,0,1.58),(.68,.76,.6),aqua,4)
shape((-1.15,-.75,1.74),(.47,.051,.29),'a7ecfa',4)
shape((.72,0,1.27),(1.15,.72,.26),tan,4)
for i in range(4):ball((.21+i*.33,0,1.55),.41,'ff3947')
render('truck',5,220)
shape((0,0,.77),(2,.8,.18),'bd3126',4)
for i in [-1,0,1]:
 rod((i*1.28,-.71,.52),(i*1.28,-.95,.52),.5,black)
 rod((i*1.28,-.71,.52),(i*1.28,-.97,.52),.24,gold)
rod((-1.98,0,1.42),(1.1,0,1.42),.72,'194558',1,24)
rod((-1.36,0,1.42),(-1.36,0,2.89),.22,black,1.46)
shape((1.25,0,1.77),(.74,.74,.81),'cd3217',4)
shape((1.25,0,2.6),(.82,.84,.14),gold,4)
shape((1.25,-.71,2.02),(.45,.05,.32),black,4)
render('train',5.55,220)
shape((0,0,.46),(1.17,.78,.45),'8d3818',4)
rod((-1.17,0,.95),(1.17,0,.95),.79,brown)
for i in [-1,1]:
 rod((.76*i-.095,0,.95),(.76*i+.095,0,.95),.83,gold)
 shape((.76*i,0,.5),(.095,.82,.45),gold,4)
shape((0,-.8,.91),(.23,.11,.28),gold,4)
ball((0,-.92,.91),.11,black)
render('cache',3.55,160)
for i in [-1,1]:
 ball((-.54,i*.87,.66),(1.28,.28,.34),aqua)
 ball((-1.62,i*.87,.66),.28,'95ffff')
 rod((-.57,0,.8),(-1.42,i*1.71,.97),.46,'e3f7ff',.16)
ball((0,0,.93),(2.03,.68,.68),'d9ecfa')
ball((.34,-.19,1.23),(1.02,.53,.61),'0d87c7')
render('ship',5,240)
for j in range(3):
 col=['a55839','2975a7','6148ac'][j]
 rod((0,0,0),(0,0,.46),2.36,'5d6166',.94,24)
 rod((0,0,.45),(0,0,2.38),2.01,col,1,24)
 for i in range(16):
  a=i*pi/8
  shape((2*sin(a),2*cos(a),1.67),(.253,.098,.43),'ffdc81' if j==0 else '63ffff',4).rotation_euler.z=-a
 for z in [.46,2.27]:rod((0,0,z),(0,0,z+.18),2.15,ivory,1,24)
 shape((0,-2,.94),(.55,.28,.92),black,4)
 if j==0:
  rod((0,0,2.4),(0,0,3.9),2.51,'972e16',.31,24)
  for i in range(2):
   rod((1.2-i*.92,.9,2),(1.2-i*.92,.9,4.55),.29,'6f4832')
   rod((1.2-i*.92,.9,4.54),(1.2-i*.92,.9,4.75),.35,black)
 else:
  ball((0,0,2.48),(1.9,1.9,1.47),'4ac3eb')
  for i in range(4):
   a=i*1.57+.66
   rod((1.91*sin(a),1.91*cos(a),2.27),(0,0,4.25),.15,'e8fffd')
  rod((0,0,3.78),(0,0,5.46),.11,gold,.3)
  ball((0,0,5.42),.29,'35ffee')
  if j==2:
   for i in [-1,1]:
    rod((i*2,0,0),(i*2,0,3.79),.44,ivory,.64)
    rod((i*2,0,3.79),(i*2,0,4.91),.31,aqua,0)
 render('base'+str(j),8.3,385)

# Starter island shelters. The opening faces the camera and stays in deep shade.
for v in range(3):
 r.seed(470+v)
 stones=[['637082','586275','818a93'],['b37645','d1995c','8b5137'],['42665c','4b5d63','6e8378']][v]
 shape((0,.84,.03),(3.65,2.68,.31),'805931' if v!=1 else 'eebe72',2)
 shape((0,.95,1.4),(2.84,1.63,2.09),stones[0],2)
 shape((0,-.66,1.12),(1.85,.7,1.75),'090818',0)
 shape((0,-1.02,.23),(1.56,1.18,.13),'211429',2)
 for j in range(9):
  a=j*pi/8
  x=2.15*cos(a);z=.42+2.63*sin(a)
  o=shape((x,-.94,z),(.98,1.14,1.06),C(stones),1)
  o.rotation_euler=(U(-.2,.2),a,U(-.23,.23))
  if j in [1,3,4,6,7]:
   shape((x,-.71,z+.77),(.95,.88,.37),C(['659922','87ae28','3e8125']),2)
   plant((x,-.72,z+1),.72)
 for i in [-1,1]:
  for j in range(6):
   x=i*U(2.27,3.33);y=U(-1.7,1.54)
   shape((x,y,.48),(.91,.9,U(.62,1.54)),C(stones))
   plant((x,y-1,.23),U(.58,1.01))
  for j in range(4):
   x=i*U(1.61,2.79)
   shape((x,-2.04,.26),(.26,.28,.32),C(stones))
   if v!=1:
    rod((x,-2,.21),(x,-2,.68),.066,ivory)
    ball((x,-2,.68),(.24,.24,.15),'f56824')
  if v==2:
   rod((i*2.53,-1.61,.02),(i*.84,-1.56,3.31),.28,brown,.43)
   for j in range(6):leaf((i*1.23,-1.57,3.28),j*1.2,1.42,.42,'348e2d',-.2)
 for j in range(8):
  x=U(-1.97,1.97)
  rod((x,-1.83,3.61-x*x*.21),(x,-1.97,U(2.11,3)-x*x*.21),.074,'397424',.34)
 render('den'+str(v),9.65,400)
