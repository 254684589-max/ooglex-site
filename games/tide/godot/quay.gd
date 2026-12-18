extends RefCounted
# z, side, name, evidence. Same measurements drive walls, entrances and navigation.
const HALLS=[
	[120.,-1,"驿站","半封密信　「今夜过桥者，验刀，不验人。」"],
	[88.,1,"茶铺","茶钱簿　末行是三碗热茶，落款竟是巡堤司。"],
	[56.,1,"水神庙","碑阴刻着三道锤痕。神龛后有风，通往检修道。"],
	[32.,1,"守桥居","值夜簿　「下城回了三声。照旧，报无生人。」"],
	[-10.,-1,"闸楼西库","名墙上，三万七千个名字刻到水线以下。"]]
const EAVES=preload("res://CloudEaves.glb")
const CHAIN=preload("res://WinchChain.glb")
const ARCH=preload("res://ArchRing.glb")
static func room(p):
	for h in HALLS:
		if absf(p.z-h[0])<4. and p.x*h[1]>4.:return h
	return []
static func depth(p):
	if p.x<13.:return 0.
	return -1.95*smoothstep(0.,5.,minf(p.z-32.,56.-p.z))
static func allowed(p,key):
	if p.z< -13.96 or p.z>134.:return false
	if absf(p.x)<=4.12:return true
	if p.x>=13.75 and p.x<=16.15 and p.z>=32. and p.z<=56.:return true
	var h=room(p)
	if h.is_empty() or (h[0]<0 and not key):return false
	var u=absf(p.x)
	var v=absf(p.z-h[0])
	if u<6.55:return v<1.25
	if u<=12.35:return v<3.38 and not (u>10.46 and v>1.44)
	return h[0] in [32.,56.] and u<=16.15 and v<1.12
static func slide(old,p,key):
	var a=old
	for axis in [0,2]:
		var b=a
		b[axis]=p[axis]
		if allowed(b,key):a=b
	a.y=depth(a)
	return a
static func hint(p,key):
	if p.x>13.:return "检修道　·　沿灯火穿行"
	for h in HALLS:
		if absf(p.z-h[0])<4.:
			if h[0]<0 and not key:return "西库落锁　·　需铜钥"
			if p.x*h[1]>6.:return h[2]+"　·　交互查验"
			return ("←  " if h[1]<0 else "")+h[2]+("  →" if h[1]>0 else "")
	return ""

var w
func asset(scene,pos,scale=Vector3.ONE,yaw=0.):
	var n=scene.instantiate()
	n.position=pos
	n.scale=scale
	n.rotation.y=yaw
	w.add_child(n)
	if scene==EAVES:
		for part in n.find_children("*","MeshInstance3D",true,false):
			for i in part.mesh.get_surface_count():
				var original=part.mesh.surface_get_material(i)
				if original and original.resource_name=="Slate":part.set_surface_override_material(i,w.mats.slate)
func plaque(t,p,angle):
	var label=Label3D.new()
	label.font=preload("res://type.otf")
	label.font_size=96
	label.pixel_size=.0048
	label.text=t
	label.modulate=Color("ffe19d")
	label.position=p
	label.rotation.y=angle
	w.add_child(label)
func brackets(p):
	for j in 4:
		w.piece("trim" if j%2 else "wood",p+Vector3.UP*.155*j,Vector3(.45+j*.29,.14,.38+j*.26))
		w.piece("gold",p+Vector3.UP*(.155*j+.063),Vector3(.47+j*.29,.025,.4+j*.26))
func hall(h):
	var z=h[0]
	var d=h[1]
	var base=Vector3(d*9.5,0,z)
	w.piece("wall",Vector3(d*9.05,-2,z),Vector3(8.3,3.9,8.6))
	w.piece("wood",Vector3(d*9.,-.07,z),Vector3(8.45,.14,8.2))
	asset(EAVES,base+Vector3.UP*4.55,Vector3(1.,.9,1.16),PI/2)
	w.piece("wood",base+Vector3.UP*4.36,Vector3(8.6,.22,9.4))
	for side in [-1,1]:
		w.piece("wood",base+Vector3(0,2,side*4),Vector3(7.,4.6,.22))
		for u in [6.,13.]:
			w.piece("wood",Vector3(d*u,2,z+side*2.84),Vector3(.23,4.42,2.34))
			for v in [1.72,3.88]:
				var p=Vector3(d*u,0,z+side*v)
				w.piece("trim",p+Vector3.UP*2.,Vector3(.36,4.,.36))
				for y in [.24,3.38]:w.piece("gold",p+Vector3.UP*y,Vector3(.4,.13,.4))
				brackets(p+Vector3.UP*3.66)
			for face in [-1,1]:
				var center=Vector3(d*u+face*.14,2.09,z+side*2.82)
				w.piece("window",center,Vector3(.04,1.72,1.7))
				for j in range(-4,5):
					w.piece("wood",center+Vector3(face*.06,0,.205*j),Vector3(.08,1.78,.046))
					if j%2==0:w.piece("wood",center+Vector3(face*.07,j*.21,0),Vector3(.09,.064,1.74))
		for u in [6.,9.5,13.]:
			w.piece("trim",Vector3(d*u,2.,z+side*3.88),Vector3(.33,4.,.33))
		w.lamp(Vector3(d*5.36,2.98,z+side*1.96),true)
		# Evidence desks and furnishings sit outside the navigable rectangle.
		var desk=base+Vector3(d*2.14,.88,side*2.43)
		w.piece("wood",desk,Vector3(1.53,.14,1.76))
		for a in [-1,1]:
			for b in [-1,1]:w.piece("trim",desk+Vector3(a*.62,-.46,b*.69),Vector3(.11,.92,.11))
		for j in 4:
			if z==88.:
				w.piece("gold",desk+Vector3(.38*(j%2),.17,.45*(j/2)),Vector3(.21,.18,.21),Vector3.ZERO,"orb")
			else:w.piece("paper",desk+Vector3(0,.12+.074*j,0),Vector3(.59,.07,.86),Vector3(0,.15*j,0))
		w.lamp(desk+Vector3(.4*d,1.62,0),true)
		if z==56.:
			for i in 3:
				w.piece("gold",desk+Vector3(0,.24+i*.18,0),Vector3(.74-.14*i,.16,.74-.14*i))
			for j in range(-2,3):
				w.piece("silk",desk+Vector3(0,1.,j*.086),Vector3(.024,.94,.024),Vector3(.1*j,0,0))
				w.piece("window",desk+Vector3(0,1.47,j*.132),Vector3.ONE*.046)
		if z==32.:
			for j in range(-2,3):
				w.piece("wood",desk+Vector3(.64,1.,.29*j),Vector3(.06,2.35,.06))
				w.piece("gold",desk+Vector3(.64,2.21,.29*j),Vector3(.14,.45,.14),Vector3.ZERO,"cone")
		if z<0 or z==56.:
			for j in range(-3,4):
				var tablet=Vector3(9.5*d+j*.78,1.85,z+side*3.8)
				w.piece("tile",tablet,Vector3(.74,3.4,.16))
				plaque(["江\n九","沈\n川","宋\n林","贺\n平","陆\n山","方\n水","陈\n石"][j+3],tablet+Vector3(0,.34,-side*.1),PI if side>0 else 0.)
	if z not in [32.,56.]:
		w.piece("wood",base+Vector3(3.5*d,2,0),Vector3(.27,4.6,3.5))
		var scroll=base+Vector3(3.32*d,2.24,0)
		w.piece("paper",scroll,Vector3(.06,2.78,1.18))
		for end in [-1,1]:w.piece("gold",scroll+Vector3.UP*end*1.38,Vector3(.12,.105,1.52))
		var title=Label3D.new()
		title.text="驿\n路\n平\n安" if z==120. else ("雨\n前\n新\n茶" if z==88. else "万\n人\n无\n名")
		title.font=preload("res://type.otf")
		title.font_size=94
		title.pixel_size=.004
		title.position=scroll+Vector3(-.065*d,0,0)
		title.rotation.y=-d*PI/2
		title.modulate=Color("241810")
		title.outline_size=0
		w.add_child(title)
	else:plaque("检 修 道",base+Vector3(3.29*d,3.49,0),-d*PI/2)
	for u in [6.,13.]:
		w.piece("trim",Vector3(d*u,3.84,z),Vector3(.53,1.,8.65))
	w.piece("tile",Vector3(d*5.67,3.74,z),Vector3(.2,.87,3.13))
	plaque(h[2],Vector3(d*5.54,3.74,z),-d*PI/2)
func make(world):
	w=world
	w.mat("paper","dfc598")
	for h in HALLS:hall(h)
	for i in range(12):
		var z=-4.+12*i
		w.piece("wall",Vector3(0,-2,z-6),Vector3(10,3.78,1.1))
		for d in [-1,1]:
			asset(ARCH,Vector3(d*4.81,-3.28,z),Vector3.ONE,PI/2)
		for j in range(-10,11):
			var y=-3.28+2.89*sqrt(1.-pow(j/11.,2))
			w.piece("wall",Vector3(0,y*.5-.08,z+.52*j),Vector3(9.4,-y,.53))
	# Sheltered gallery follows the outer edge of two neighbouring foundations.
	for i in range(53):
		var p=Vector3(14.86,0,31.+.5*i)
		p.y=depth(p)
		w.piece("granite",p-Vector3.UP*.17,Vector3(3.6,.34,.51))
		w.piece("tile",p+Vector3.UP*3.28,Vector3(4.,.36,.52))
		for d in [-1,1]:
			if d==-1 and (p.z>54.5 or p.z<33.5):continue
			var edge=p+Vector3(1.65*d,0,0)
			w.piece("wall",edge+Vector3.UP*.45,Vector3(.23,.9,.52))
			if i%4==0:
				w.piece("wood",edge+Vector3.UP*1.63,Vector3(.21,3.3,.21))
				if i%12==0 and d==1:w.lamp(edge+Vector3(-.32,2.34,0),true)
		if i%4==0:w.piece("trim",p+Vector3.UP*3.,Vector3(3.6,.23,.2))
	for z in [30.75,57.25]:w.piece("wall",Vector3(14.86,1.6,z),Vector3(3.6,3.3,.22))
	for i in 9:
		var y=5.+i*3.72
		var r=5.72-.34*i
		var p=Vector3(0,y,-19.)
		w.piece("wood",p+Vector3.UP*1.65,Vector3(r*2,3.7,r*1.45))
		for d in [-1,1]:
			for j in range(-3,4):
				var a=p+Vector3(r*j*.286,1.84,d*(r*.725+.08))
				w.piece("window",a,Vector3(r*.21,1.56,.1))
				for k in [-1,0,1]:w.piece("trim",a+Vector3(r*.06*k,0,d*.09),Vector3(.064,1.62,.12))
				w.piece("trim",a+Vector3(r*.138,0,d*.15),Vector3(.21,3.54,.28))
				brackets(a+Vector3(r*.138,1.,d*.21))
			w.piece("gold",p+Vector3(0,.8,d*(r*.725+.21)),Vector3(2*r,.084,.17))
		asset(EAVES,p+Vector3.UP*3.45,Vector3((r+1.55)/5.,.76,(r*.725+1.65)/5.))
	for d in [-1,1]:
		asset(CHAIN,Vector3(d*4.04,-.3,-13.55))
		w.piece("gold",Vector3(d*4.04,4.44,-13.92),Vector3(1.52,1.52,.5),Vector3.ZERO,"orb")
