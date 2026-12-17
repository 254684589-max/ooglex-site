"""Build skinned duellists. Blender +Y is the character's forward axis."""
import bpy as b, os, math
from math import sin,cos,pi
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)

def build(name,red):
    b.ops.wm.read_factory_settings(use_empty=True)
    data=b.data.armatures.new(name)
    arm=b.data.objects.new(name,data)
    b.context.collection.objects.link(arm)
    b.context.view_layer.objects.active=arm
    arm.select_set(True)
    b.ops.object.mode_set(mode='EDIT')
    def bone(n,p,parent=None):
        k=data.edit_bones.new(n)
        k.head=p
        k.tail=Vector(p)+Vector((0,0,.09))
        if parent:k.parent=data.edit_bones[parent]
    bone('Root',(0,0,0))
    bone('Hip',(0,0,.91),'Root')
    bone('Chest',(0,0,1.04),'Hip')
    bone('Head',(0,0,1.56),'Chest')
    for d,s in [(-1,'L'),(1,'R')]:
        bone('Arm'+s,(d*.244,0,1.445),'Chest')
        bone('Elbow'+s,(d*.244,0,1.125),'Arm'+s)
        bone('Hand'+s,(d*.244,0,.838),'Elbow'+s)
        bone('Leg'+s,(d*.119,0,.921),'Hip')
        bone('Knee'+s,(d*.119,0,.501),'Leg'+s)
        bone('Foot'+s,(d*.119,0,.1),'Knee'+s)
        bone('Coat'+s,(d*.128,-.06,1.02),'Hip')
        bone('Sash'+s,(d*.034,-.16,1.516),'Chest')
        bone('End'+s,(d*.034,-.24,1.096),'Sash'+s)
    bone('Sword',(.244,.017,.771),'HandR')
    b.ops.object.mode_set(mode='OBJECT')
    verts=[]; polys=[]; materials=[]; weights=[]
    palette=[]
    def mat(label,col,metal=0):
        m=b.data.materials.new(label)
        m.diffuse_color=(*col,1)
        m.metallic=metal;m.roughness=.55-metal*.43
        palette.append(m)
        return len(palette)-1
    ink=mat('Ink',(.012,.016,.025))
    cloth=mat('Brocade',(.24,.03,.018) if red else (.017,.085,.106))
    trim=mat('Brass',(.69,.36,.115),.5)
    iron=mat('Iron',(.084,.103,.13),.61)
    hide=mat('Leather',(.09,.029,.017))
    silk=mat('Silk',(.067,.036,.022) if red else (.54,.026,.016))
    skin=mat('Skin',(.54,.236,.122))
    edge=mat('Steel',(.81,.88,.9),.64)
    # Elliptical cross sections with wave folds, a centre line and two-bone skin blends.
    def loft(key,m,rows,x=0,n=24,fold=0,blend=None):
        start=len(verts)
        for i,row in enumerate(rows):
            z,a,c,*rest=row
            y=rest[0] if rest else 0
            dx=rest[1] if len(rest)>1 else 0
            mix=0 if not blend else max(0,min(1,(blend[1]-z)/blend[2]+.5))
            for j in range(n):
                u=2*pi*j/n
                f=1+fold*(cos(7*u+z*2)+.41*sin(11*u-z*3))
                verts.append((x+dx+a*cos(u)*f,y+c*sin(u)*f,z))
                weights.append({key:1-mix,**({blend[0]:mix} if blend else {})})
                if i:
                    q=start+i*n+j;r=start+i*n+(j+1)%n
                    polys.append((q-n,r-n,r,q));materials.append(m)
        polys.extend([tuple(reversed(range(start,start+n))),tuple(range(len(verts)-n,len(verts)))])
        materials.extend([m,m])
    def band(k,m,z,a,c,h,x=0,y=0):
        loft(k,m,[(z-h/2,a,c,y),(z+h/2,a,c,y)],x)
    loft('Chest',cloth,[(.91,.21,.154),(.99,.19,.148),(1.08,.18,.143),(1.24,.196,.154),(1.39,.242,.169),(1.47,.248,.137),(1.537,.123,.114)],fold=.034,blend=('Hip',1.056,.16))
    for i in range(4):band('Hip',hide if i%2 else ink,.966+.028*i,.232,.181,.032)
    for z in [.949,1.064]:band('Hip',trim,z,.235,.183,.009)
    band('Hip',trim,1.009,.053,.017,.082,0,.181)
    loft('Head',skin,[(1.55,.053,.059,.027),(1.604,.088,.084,.021),(1.676,.113,.102,.017),(1.74,.111,.104,.012),(1.809,.088,.075)],n=32)
    loft('Head',ink,[(1.529,.078,.105,.012),(1.598,.103,.124,.011),(1.641,.118,.116,.013),(1.664,.112,.124,.012)],fold=.024)
    loft('Head',ink,[(1.697,.121,.119,.01),(1.767,.122,.116),(1.836,.085,.094),(1.85,.033,.04)])
    for i in range(5):
        loft('Chest',silk,[(1.467+i*.022,.162-i*.01,.166-i*.01),(1.511+i*.022,.172-i*.011,.162-i*.011)],fold=.061)
    if red:
        loft('Head',iron,[(1.715,.169,.179),(1.785,.145,.158),(1.84,.122,.139),(1.904,.043,.051),(1.956,.021,.021)])
        for i in range(3):band('Head',trim,1.718+i*.018,.17-i*.006,.181-i*.006,.009)
        loft('Head',cloth,[(1.92,.02,.03),(1.99,.045,.064,-.055),(2.032,.016,.066,-.154),(2.054,.002,.01,-.26)])
        for i in range(4):band('Head',trim,1.588+i*.017,.039,.009,.006,0,.14)
    for d,s in [(-1,'L'),(1,'R')]:
        band('Head',ink,1.68,.034,.009,.011,d*.048,.112)
        band('Head',edge,1.681,.005,.005,.005,d*.042,.122)
        band('Head',ink,1.695,.043,.012,.009,d*.055,.108)
        x=d*.244
        k='Arm'+s;e='Elbow'+s;h='Hand'+s
        loft(k,cloth,[(.994,.068,.083),(1.08,.092,.106),(1.10,.104,.111),(1.153,.086,.103),(1.21,.103,.114),(1.28,.088,.094),(1.381,.108,.119),(1.474,.112,.132),(1.496,.085,.09)],x,32,.052,(e,1.125,.164))
        for i in range(5 if red else 4):
            z=1.295+i*.049
            a=.114+.015*sin(i*1.1)
            loft(k,iron,[(z,a,.144,0,d*.026),(z+.045,a-.007,.131,0,d*.021),(z+.079,a-.036,.103,0,d*.014)],x)
            band(k,trim,z,a+.002,.147,.009,x+d*.026)
        loft(e,hide,[(.834,.051,.059),(.88,.06,.063),(1.015,.079,.083),(1.088,.076,.083)],x)
        for i in range(9):
            a=.061+i*.003
            band(e,trim if i in (0,7) else iron,.855+i*.024,a,a+.006,.014,x)
        loft(h,ink,[(.703,.032,.041,.022),(.731,.049,.06,.017),(.794,.053,.066,.013),(.85,.049,.05)],x)
        for i in range(4):band(h,hide,.729+i*.022,.034,.043,.018,x-d*.029,.047)
        k='Leg'+s;e='Knee'+s;x=d*.119
        loft(k,ink,[(.376,.076,.086),(.465,.089,.097),(.503,.1,.103),(.56,.114,.131),(.689,.125,.134),(.824,.123,.149),(.991,.119,.134)],x,32,.058,(e,.5,.183))
        loft(e,hide,[(.077,.061,.083),(.185,.061,.073),(.322,.078,.099),(.461,.089,.096)],x)
        for i in range(11):
            a=.065+i*.0029
            band(e,trim if i in (1,10) else iron,.159+i*.028,a,a+.018,.019,x)
        loft('Foot'+s,ink,[(.006,.084,.157,.058),(.037,.087,.164,.059),(.092,.081,.161,.06),(.127,.073,.096,.012),(.163,.065,.08)],x)
        band('Foot'+s,hide,.023,.088,.167,.017,x,.058)
        # Split riding coat and layered piping.
        k='Coat'+s
        def skirt(z):
            t=(1.02-z)/.7
            return (z,.113+.056*t,.14+.055*t,-.028-.113*t,d*(.115+t*.092))
        loft(k,cloth,[skirt(.32+i*.05) for i in range(15)],n=40,fold=.083,blend=('Leg'+s,.63,.75))
        for z,m in [(.326,ink),(.36,trim),(.381,hide),(.406,trim)]:
            loft(k,m,[tuple(v*1.013 if i in [1,2] else v for i,v in enumerate(skirt(t))) for t in (z,z+.012)],n=40,fold=.083,blend=('Leg'+s,.63,.75))
        loft('Sash'+s,silk,[(z,.047,.012,-.16-(1.52-z)*.2,d*(.026+.053*(1.52-z))) for z in [.53+d*.091,.75,.93,1.01,1.09,1.15,1.24,1.52]],n=12,blend=('End'+s,1.096,.26))
    # Blade runs along +Z in bind pose. Guard and grip share the wrist's child bone.
    x=.244
    band('Sword',hide,.77,.019,.02,.41,x,.017)
    for i in range(13):band('Sword',trim if i in [0,12] else ink,.581+i*.03,.022,.022,.009,x,.017)
    band('Sword',trim,.923,.091,.072,.026,x,.017)
    loft('Sword',edge,[(.94,.009,.031,.017),(1.76,.008,.027,-.006),(1.931,.006,.022,-.036),(2.04,.001,.001,-.089)],x,6)
    mesh=b.data.meshes.new(name+'Skin')
    mesh.from_pydata(verts,[],polys);mesh.update()
    obj=b.data.objects.new('Outfit',mesh)
    b.context.collection.objects.link(obj)
    for m in palette:mesh.materials.append(m)
    for p,i in zip(mesh.polygons,materials):p.material_index=i;p.use_smooth=len(p.vertices)==4
    groups={k.name:obj.vertex_groups.new(name=k.name) for k in data.bones}
    for i,row in enumerate(weights):
        assert abs(sum(row.values())-1)<.001
        for k,v in row.items():
            if v>0:groups[k].add([i],v,'REPLACE')
    obj.parent=arm
    obj.modifiers.new('Deform','ARMATURE').object=arm
    b.context.preferences.filepaths.save_version=0
    b.ops.wm.save_as_mainfile(filepath=os.path.abspath(name+'.blend'))
    b.ops.export_scene.gltf(filepath=os.path.abspath('../godot/'+name+'.glb'),export_format='GLB',export_animations=False)
    print('TIDE',name,len(data.bones),'bones',len(verts),'weighted vertices',sum(len([w for w in row.values() if w>0])>1 for row in weights),'blended')
build('Shen',False)
build('Warden',True)
