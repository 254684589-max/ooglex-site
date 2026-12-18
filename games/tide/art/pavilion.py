"""Reusable P.2 roof, masonry arch ring and capstan chain. Blender Z up."""
import bpy, math
from math import pi, sin, cos
from mathutils import Vector
from pathlib import Path
out=Path(__file__).resolve().parent
bpy.context.preferences.filepaths.save_version=0

def begin():
    global verts,faces,ids
    bpy.ops.wm.read_factory_settings(use_empty=True)
    verts,faces,ids=[],[],[]
def panel(a,b,c,d,k):
    i=len(verts)
    verts.extend([a,b,c,d])
    faces.append((i,i+1,i+2,i+3))
    ids.append(k)
def rail(a,b,r,k,n=6):
    a,b=Vector(a),Vector(b)
    v=(b-a).normalized()
    x=v.orthogonal().normalized()*r
    y=v.cross(x)
    ring=[x*cos(i*2*pi/n)+y*sin(i*2*pi/n) for i in range(n)]
    for i,p in enumerate(ring):
        q=ring[i-1]
        panel(a+q,a+p,b+p,b+q,k)
    for center,sign in [(a,-1),(b,1)]:
        start=len(verts)
        verts.extend([center+p for p in ring])
        faces.append(tuple(range(start,start+n))[::sign])
        ids.append(k)
def save(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    assert not mesh.validate()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    for key,rgb in [('Slate',(.036,.075,.105)),('Glaze',(.075,.135,.16)),('Gilt',(.65,.32,.085)),('Timber',(.26,.046,.018)),('Iron',(.13,.105,.082)),('Stone',(.26,.31,.34))]:
        m=bpy.data.materials.new(key)
        m.diffuse_color=(*rgb,1)
        m.metallic=.65 if key in ['Gilt','Iron'] else .1
        m.roughness=.34
        m.use_backface_culling=False
        mesh.materials.append(m)
    for poly,i in zip(mesh.polygons,ids):poly.material_index=i
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=.00001)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    mesh.calc_loop_triangles()
    print('TIDE',name,len(mesh.loop_triangles),'triangles',tuple(round(x,2) for x in obj.dimensions))
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')))
    bpy.ops.export_scene.gltf(filepath=str(out.parent/'godot'/(name+'.glb')),export_format='GLB')
begin()
# Hipped roof. Four draped skirts share raised corner ridges.
for side in range(4):
    def point(u,t):
        x,y=([(5*u,-5),(5,5*u),(-5*u,5),(-5,-5*u)][side])
        crest=[2*u,2,-2*u,-2][side]
        return Vector((x*(1-t)+crest*t,y*(1-t),2.55*t**1.65+.9*abs(u)**4*(1-t)**2))
    for i in range(32):
        u=i/16-1
        for j in range(7):
            t=j/7
            a,b,c,d=point(u,t),point(u+.0625,t),point(u+.0625,t+1/7),point(u,t+1/7)
            if (c-d).length<.001:
                k=len(verts);verts.extend([a,b,c]);faces.append((k,k+1,k+2));ids.append(0)
            else:panel(a,b,c,d,0)
            if i%2==0:rail(a,d,.098 if i==0 else .047,2 if i==0 else 1)
            if j==0:
                rail(a,b,.115,3,8)
                rail(a+Vector((0,0,.097)),b+Vector((0,0,.097)),.035,2)
    p=point(-1,0)
    for j in range(5):
        q=p+Vector((p.x*.017,p.y*.017,.07+j*.052))
        rail(p,q,.125-j*.019,2);p=q
rail((-2.42,0,2.55),(2.42,0,2.55),.16,2,10)
save('CloudEaves')
begin()
for j in range(19):
    a,b=(j+.014)*pi/19,(j+.986)*pi/19
    def edge(y):
        return [Vector((cos(t)*r,y,sin(t)*r*.54)) for t,r in [(a,5.6),(b,5.6),(b,4.82),(a,4.82)]]
    front,back=edge(-.28),edge(.28)
    panel(*front,5);panel(*back,5)
    for i in range(4):panel(front[i-1],front[i],back[i],back[i-1],5)
save('ArchRing')
begin()
for i in range(18):
    points=[Vector((.135*cos(t)*(1-i%2),.135*cos(t)*(i%2),i*.39+.27*sin(t))) for t in [j*pi/8 for j in range(16)]]
    for j,p in enumerate(points):rail(points[j-1],p,.041,4)
save('WinchChain')
