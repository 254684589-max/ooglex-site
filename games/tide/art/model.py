import bpy as b, math
from math import sin,cos,pi
b.ops.wm.read_factory_settings(use_empty=True)
def material(name,c,m):
 a=b.data.materials.new(name)
 a.diffuse_color=(*c,1);a.metallic=m;a.roughness=.37
 return a
bronze=material('Old gold',(.62,.31,.079),.49)
black=material('Patinated iron',(.036,.074,.075),.38)
red=material('Cinnabar',(.39,.028,.013),.16)
straw=material('Bamboo',(.35,.168,.063),.12)
pale=material('Flax',(.59,.32,.114),.1)
def finish(m):
 obj=b.context.object;obj.data.materials.append(m)
 return obj
def ring(radius,thick,z,m,x=0,y=0,segments=64):
 b.ops.mesh.primitive_torus_add(major_radius=radius,minor_radius=thick,major_segments=segments,minor_segments=6,location=(x,y,z))
 return finish(m)
def disk(r,depth,z,m):
 b.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=depth,location=(0,0,z))
 finish(m)
def line(points,w,m):
 curve=b.data.curves.new('relief','CURVE');curve.dimensions='3D';curve.bevel_depth=w;curve.bevel_resolution=0
 spl=curve.splines.new('POLY');spl.points.add(len(points)-1)
 for p,v in zip(spl.points,points):p.co=(*v,1)
 o=b.data.objects.new('Filigree',curve);b.context.collection.objects.link(o);curve.materials.append(m)
def export(name):
 b.ops.object.select_all(action='SELECT')
 b.context.view_layer.objects.active=b.context.selected_objects[0]
 b.ops.object.convert(target='MESH')
 b.ops.object.join()
 b.ops.object.transform_apply(location=True,rotation=True,scale=True)
 o=b.context.object;o.name=name
 b.context.preferences.filepaths.save_version=0
 b.ops.wm.save_as_mainfile(filepath=b.path.abspath('//'+name+'.blend') if b.data.filepath else __import__('os').path.abspath(name+'.blend'))
 b.ops.export_scene.gltf(filepath=__import__('os').path.abspath('../godot/'+name+'.glb'),export_format='GLB',use_selection=True)
 print('TIDE',name,len(o.data.vertices),'vertices',len(o.data.polygons),'faces')
 b.ops.object.delete()
disk(1.07,.12,0,black)
for r,w in [(1.06,.038),(.982,.014),(.76,.026),(.44,.027),(.33,.017)]:ring(r,w,.074,bronze)
for j in range(24):
 a=j*pi/12
 def v(r,t,h=.09):return (r*cos(a+t),r*sin(a+t),h)
 line([v(.81,-.09),v(.936,-.09),v(.936,.09),v(.85,.09),v(.85,-.02)],.014,bronze)
 line([v(.46,0),v(.58,.092),v(.728,.12),v(.68,.012),v(.46,0)],.018,bronze if j%3 else red)
for j in range(3):
 a=j*2*pi/3
 line([v(.224-i*.0019,i*.085,.115) for i in range(78)],.013,bronze)
ring(.283,.039,.21,bronze,0,-.25)
disk(.091,.2,.124,red)
export('TideLock')
b.ops.mesh.primitive_cone_add(vertices=64,radius1=.481,radius2=.057,depth=.213,location=(0,0,.1065))
finish(straw)
for i in range(20):
 r=.48-i*.0218
 ring(r,.006 if i else .013,(.48-r)*.503,black if i%6==0 else pale)
for j in range(72):
 a=pi*j/36
 line([(r*cos(a),r*sin(a),(.48-r)*.51+.004) for r in [.057,.48]],.0032,black if j%4==0 else straw)
ring(.063,.012,.213,bronze)
export('ReedHat')
# Articulated torso accessory. Blender +Y maps to Godot -Z.
steel=material('Blued steel',(.052,.103,.127),.58)
def plate(points,m):
 mesh=b.data.meshes.new('Lamella')
 mesh.from_pydata(points,[],[tuple(range(len(points)))])
 obj=b.data.objects.new('Lamella',mesh)
 b.context.collection.objects.link(obj);mesh.materials.append(m)
def point(a,h,k=1):
 return (sin(a)*(.213+(h-1.1)*.124)*k,cos(a)*(.18+(h-1.1)*.03)*k,h)
for i in range(5):
 for j in range(28):
  a=(j+.5*(i%2))*pi/14
  h=1.146+i*.069
  coords=[point(a+da,h+dh,k) for da,dh,k in [(-.11,.073,1.03),(.11,.073,1.03),(.105,.012,1.09),(0,-.014,1.1),(-.105,.012,1.09)]]
  plate(coords,steel if (i+j)%3 else black)
  line(coords[2:]+coords[:1],.0026,bronze if i%2==0 else black)
  line([point(a-.045,h+.014,1.102),point(a+.045,h+.042,1.104)],.0035,red)
for i in range(3):
 h=1.035+i*.046
 line([point(t*pi/32,h,1.151) for t in range(65)],.012,bronze if i!=1 else red)
for side in (-1,1):
 for r in [.086,.069,.038]:
  line([(r*cos(t*pi/20),side*.219,1.335+r*sin(t*pi/20)) for t in range(41)],.005,bronze)
 for j in range(8):
  a=j*pi/4
  line([(r*cos(a+d),side*.22,1.335+r*sin(a+d)) for r,d in [(.02,0),(.055,.17),(.069,0)]],.0034,bronze)
export('RiverMail')
