extends Node3D
var mats={}
var batches={}
var glow_texture
var rng=RandomNumberGenerator.new()
func mat(key,col,texture=null,scale_uv=1.0,lit=true):
	var m=StandardMaterial3D.new()
	m.albedo_color=Color(col)
	m.cull_mode=BaseMaterial3D.CULL_DISABLED
	if texture:
		m.albedo_texture=texture
		m.uv1_triplanar=true
		m.uv1_world_triplanar=true
		m.uv1_scale=Vector3.ONE*scale_uv
	if not lit: m.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
	mats[key]=m
	return m

func piece(k,p,s,r=Vector3.ZERO,shape="box"):
	var id=k+":"+shape
	if not batches.has(id): batches[id]=[]
	batches[id].append(Transform3D(Basis.from_euler(r)*Basis.from_scale(s),p))

func rod(k,a,b,w):
	var v=b-a
	var q=Quaternion(Vector3.UP,v.normalized())
	var id=k+":box"
	if not batches.has(id): batches[id]=[]
	batches[id].append(Transform3D(Basis(q)*Basis.from_scale(Vector3(w,v.length(),w)),(a+b)/2))

func bake():
	for id in batches:
		var mesh
		match id.split(":")[1]:
			"orb":
				mesh=SphereMesh.new()
				mesh.radial_segments=14
				mesh.rings=7
			"cone":
				mesh=CylinderMesh.new()
				mesh.radial_segments=12
				mesh.top_radius=0
				mesh.height=1
			_:
				mesh=BoxMesh.new()
		mesh.material=mats[id.split(":")[0]]
		var mm=MultiMesh.new()
		mm.transform_format=MultiMesh.TRANSFORM_3D
		mm.mesh=mesh
		mm.instance_count=batches[id].size()
		for i in mm.instance_count: mm.set_instance_transform(i,batches[id][i])
		var n=MultiMeshInstance3D.new()
		n.multimesh=mm
		add_child(n)
	batches.clear()

func halo(p,s,tint):
	var n=Sprite3D.new()
	n.texture=glow_texture
	n.pixel_size=s/128.
	n.modulate=Color(tint)
	n.billboard=BaseMaterial3D.BILLBOARD_ENABLED
	n.position=p
	n.transparent=true
	n.cast_shadow=0
	add_child(n)

func lamp(p,light=false):
	piece("lamp",p,Vector3(.48,.72,.48),Vector3.ZERO,"orb")
	for i in range(-3,4):
		var w=.465-.019*i*i
		piece("brass",p+Vector3.UP*i*.094,Vector3(w,.016,w),Vector3.ZERO,"orb")
	for d in [-1,1]:
		piece("trim",p+Vector3.UP*d*.35,Vector3(.245,.08,.245))
	piece("silk",p-Vector3.UP*.56,Vector3(.055,.37,.055))
	halo(p+Vector3(0,0,.26),2.4,"ff75288f")
	if light and abs(p.z)<10:
		var l=OmniLight3D.new()
		l.position=p
		l.light_color=Color("ff8745")
		l.light_energy=4.6
		l.omni_range=5.5
		add_child(l)

# Segmented hip roof with rising corners, gold ridge caps and tiled ribs.
func roof(x,y,z,w,h):
	var base=Vector3(x,y,z)
	for d in [-1,1]:
		for i in range(-8,8):
			var a=i/8.
			var b=(i+1)/8.
			var p=base+Vector3(a*w,h*.46*pow(abs(a),5),d*w*.57)
			var q=base+Vector3(b*w,h*.46*pow(abs(b),5),d*w*.57)
			var u=base+Vector3(a*w*.59,h,0)
			var v=base+Vector3(b*w*.59,h,0)
			rod("trim",p,q,.15)
			rod("gold",p+Vector3.UP*.09,q+Vector3.UP*.09,.045)
			rod("tile",p,u,.085)
			var mid=(p+q+u+v)*.25
			var axis=(u-p).normalized()
			var right=(q-p).normalized()
			var normal=axis.cross(right).normalized()
			var basis=Basis(right,normal,axis)
			batches.get_or_add("tile:box",[]).append(Transform3D(basis*Basis.from_scale(Vector3(w*.136,.1,p.distance_to(u)+.14)),mid))
		for e in [-1,1]:
			var corner=base+Vector3(e*w,h*.46,d*w*.57)
			rod("gold",corner,base+Vector3(e*w*.59,h+.12,0),.13)
			rod("trim",corner,corner+Vector3(e*.24,.45,d*.19),.12)
		piece("trim",base+Vector3(0,h+.06,0),Vector3(1.24*w,.2,.2))
	for d in [-1,1]:
		piece("wood",base+Vector3(d*.62*w,.25*h,0),Vector3(.2,h*.66,w*.81))

func tower(x,z,y,levels,w):
	if x!=0:piece("wall",Vector3(x,y-5,z),Vector3(w*1.48,10,w))
	for i in levels:
		var h=w*.62
		piece("wood",Vector3(x,y+h*.49,z),Vector3(w*1.26,h,w*.82))
		for j in range(-4,5):
			for d in [-1,1]:
				if rng.randf()>.28: piece("window",Vector3(x+w*j*.135,y+h*.53,z+d*w*.415),Vector3(.069*w,h*.42,.08))
				piece("trim",Vector3(x+w*j*.139,y+h*.46,z+d*w*.44),Vector3(.07,h,.09))
		roof(x,y+h,z,w,h*.56)
		y+=h*1.31
		w*=.88
	piece("gold",Vector3(x,y+.7,z),Vector3(.16,2.2,.16))

func create():
	rng.seed=593
	var env=Environment.new()
	env.background_mode=Environment.BG_SKY
	env.sky=Sky.new()
	var sky=ProceduralSkyMaterial.new()
	sky.sky_top_color=Color("071226")
	sky.sky_horizon_color=Color("668ca6")
	sky.sky_curve=.19
	sky.ground_horizon_color=Color("7aa5ae")
	sky.ground_bottom_color=Color("132d3c")
	sky.sun_angle_max=0
	env.sky.sky_material=sky
	env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color=Color("9dc4e6")
	env.ambient_light_energy=.68
	env.fog_enabled=true
	env.fog_light_color=Color("41647d")
	env.fog_density=.018
	env.fog_sky_affect=.18
	var we=WorldEnvironment.new()
	we.environment=env
	add_child(we)
	var sun=DirectionalLight3D.new()
	sun.rotation_degrees=Vector3(-38,-145,0)
	sun.light_color=Color("b5dfff")
	sun.light_energy=1.02
	sun.shadow_enabled=false
	sun.directional_shadow_max_distance=29
	sun.directional_shadow_mode=DirectionalLight3D.SHADOW_ORTHOGONAL
	add_child(sun)
	glow_texture=GradientTexture2D.new()
	glow_texture.width=128
	glow_texture.height=128
	glow_texture.fill=GradientTexture2D.FILL_RADIAL
	glow_texture.fill_from=Vector2(.5,.5)
	glow_texture.fill_to=Vector2(1,.5)
	glow_texture.gradient=Gradient.new()
	glow_texture.gradient.offsets=PackedFloat32Array([0,.27,1])
	glow_texture.gradient.colors=PackedColorArray([Color.WHITE,Color(1,1,1,.38),Color(1,1,1,0)])
	mat("trim","502320")
	mat("silk","b52917")
	mat("tile","142733")
	mat("gold","ac8050")
	mat("brass","8f4123")
	mat("window","df9353",null,1,false)
	mat("lamp","ffbd69",null,1,false)
	mat("wood","97766a",preload("res://rough_wood.jpg"),.48)
	mat("wall","a4b1bb",preload("res://rock_wall_02.jpg"),.25)
	mat("mount","1e3a4a")
	mat("leaf","102b32")
	mat("water","214657").roughness=.14
	var moon=mat("moon","fff4d2",null,1,false)
	moon.disable_fog=true
	piece("moon",Vector3(21,21,-69),Vector3.ONE*10,Vector3.ZERO,"orb")
	halo(Vector3(20,20,-64),34,"dbfaff44")
	for j in 58:
		var a=j*TAU/58
		var p=Vector3(cos(a),0,sin(a))*rng.randf_range(42,78)
		p.y=-9
		piece("mount",p,Vector3(rng.randf_range(13,31),rng.randf_range(23,52),20),Vector3(0,0,rng.randf_range(-.34,.34)),"orb")
	piece("water",Vector3(0,-3,0),Vector3(150,.1,150))
	piece("wall",Vector3(0,-2,1),Vector3(10,3.92,39))
	var wet=ShaderMaterial.new()
	wet.shader=preload("res://wet.gdshader")
	wet.set_shader_parameter("stone",preload("res://stone_tiles_03.jpg"))
	mats["wet"]=wet
	piece("wet",Vector3(0,-.06,1),Vector3(9.98,.12,39))
	for d in [-1,1]:
		for z in range(-17,21,2):
			var p=Vector3(4.8*d,0,z)
			piece("wall",p+Vector3.UP*.46,Vector3(.34,.96,.34))
			piece("tile",p+Vector3.UP*.99,Vector3(.42,.12,.42))
			piece("wall",p+Vector3(0,.16,1),Vector3(.31,.31,2))
			for y in [.45,.79]: piece("trim",p+Vector3(0,y,1),Vector3(.19,.14,2))
			if (z+13)%6==0:
				piece("wood",p+Vector3.UP*1.92,Vector3(.16,2.4,.16))
				piece("trim",p+Vector3(-d*.39,3,0),Vector3(1.28,.12,.14))
				rod("gold",p+Vector3(0,2.45,0),p+Vector3(-d*.58,3,0),.085)
				lamp(p+Vector3(-d*.78,2.56,0),true)
				piece("silk",p+Vector3(d*.16,1.96,0),Vector3(.035,1.8,.52))
		for j in 4:
			tower(d*rng.randf_range(17,29),j*16-29,-2,rng.randi_range(1,4),rng.randf_range(4,7))
		for i in 18:
			var p=Vector3(d*rng.randf_range(10,17),-3,rng.randf_range(-30,25))
			var h=rng.randf_range(4,15)
			piece("wood",p+Vector3.UP*h*.37,Vector3(.23,h*.74,.23))
			for j in 4:
				piece("leaf",p+Vector3.UP*h*(.5+j*.079),Vector3(3-j*.55,h*.2,2.86-j*.5),Vector3(.1,0,.21),"orb")
				for side in [-1,1]:
					var branch=p+Vector3.UP*h*(.50+j*.083)
					var tip=branch+Vector3(side*rng.randf_range(.63,2.54),.52,rng.randf_range(-1.,1.))
					rod("wood",branch,tip,.092)
					piece("leaf",tip,Vector3(2.36,.97,1.87),Vector3(0,.6,side*.24),"orb")
		piece("wall",Vector3(d*5,2,-17),Vector3(6,6,4))
		piece("trim",Vector3(d*2,2.6,-14.8),Vector3(.56,5.2,.56))
		for y in [.4,3.9,4.35]:piece("gold",Vector3(d*2,y,-14.8),Vector3(.62,.12,.62))
		lamp(Vector3(d*2.9,3.65,-14.1),true)
		for j in 4:
			for k in 6:
				piece("gold",Vector3(d*(.24+j*.47),.55+k*.62,-15.72),Vector3.ONE*.095,Vector3.ZERO,"orb")
	tower(0,-17,5,3,6.8)
	roof(0,4.65,-16.6,6.9,2)
	piece("wood",Vector3(0,2.35,-16),Vector3(4,4.7,.46))
	piece("gold",Vector3(0,2.35,-15.72),Vector3(.044,4.7,.05))
	piece("trim",Vector3(0,4.6,-14.85),Vector3(12,.42,.46))
	bake()
