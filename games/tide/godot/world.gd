extends Node3D
var mats={}
var batches={}
var glow_texture
var key_light:DirectionalLight3D
var lamps=[]
var economy=false
var grain
var banks=[]
var rain=preload("res://rain.gd").new()
func weather_maps():
	var noise=FastNoiseLite.new()
	noise.seed=702
	noise.frequency=.018
	noise.fractal_octaves=6
	var data=noise.get_seamless_image(512,512)
	data.generate_mipmaps()
	grain=ImageTexture.create_from_image(data)
func mist():
	var m=ShaderMaterial.new()
	m.shader=preload("res://mist.gdshader")
	m.set_shader_parameter("grain",grain)
	for i in range(22):
		var n=MeshInstance3D.new()
		var q=QuadMesh.new()
		q.size=Vector2(58.,8.+i%3*4.)
		n.mesh=q
		n.material_override=m
		n.position=Vector3((1 if i%2 else -1)*(14.+i%4*6.),.6+i%5*.65,-35.+i*10.)
		n.rotation.y=.8 if i%2 else -.8
		n.cast_shadow=0
		add_child(n)
		banks.append(n)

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
		m.normal_enabled=true
		m.normal_scale=.69
		m.roughness=.81
		if key in ["wood","trim"]:
			m.normal_texture=preload("res://rough_wood_nor_gl_1k.jpg")
			m.roughness_texture=preload("res://rough_wood_rough_1k.jpg")
		elif key=="granite":
			m.normal_texture=preload("res://stone_tiles_03_nor_gl_1k.jpg")
			m.roughness_texture=preload("res://stone_tiles_03_rough_1k.jpg")
		else:
			m.normal_texture=preload("res://rock_wall_02_nor_gl_1k.jpg")
			m.roughness_texture=preload("res://rock_wall_02_rough_1k.jpg")
	if not lit: m.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
	mats[key]=m
	return m

func piece(k,p,s,r=Vector3.ZERO,shape="box"):
	var id=k+":"+shape+":"+str(floori(p.z/36.))
	if not batches.has(id): batches[id]=[]
	batches[id].append(Transform3D(Basis.from_euler(r)*Basis.from_scale(s),p))

func rod(k,a,b,w):
	var v=b-a
	var q=Quaternion(Vector3.UP,v.normalized())
	var id=k+":box:"+str(floori(a.z/36.))
	if not batches.has(id): batches[id]=[]
	batches[id].append(Transform3D(Basis(q)*Basis.from_scale(Vector3(w,v.length(),w)),(a+b)/2))

func bake():
	for id in batches:
		var mesh
		match id.split(":")[1]:
			"orb":
				mesh=SphereMesh.new()
				mesh.radial_segments=12 if id.begins_with("lamp:") else 8
				mesh.rings=4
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
		if id.split(":")[0] in ["lamp","brass","gold","window","joint","bamboo","silk"]:n.cast_shadow=0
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
	var additive=StandardMaterial3D.new()
	additive.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
	additive.blend_mode=BaseMaterial3D.BLEND_MODE_ADD
	additive.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
	additive.billboard_mode=BaseMaterial3D.BILLBOARD_ENABLED
	additive.billboard_keep_scale=true
	additive.albedo_texture=glow_texture
	additive.albedo_color=Color(tint)
	n.material_override=additive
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
	halo(p+Vector3(0,0,.26),2.4,"ff702cb0")
	if light:
		var l=OmniLight3D.new()
		l.position=p
		l.light_color=Color("ff8745")
		l.light_energy=4.85
		l.omni_range=4.72 if abs(p.x)>5. else 5.65
		l.distance_fade_enabled=true
		l.distance_fade_begin=13.
		l.distance_fade_length=9.
		add_child(l)
		lamps.append(l)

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
	if x!=0:piece("wall",Vector3(x,y-5,z),Vector3(w*1.25,10,w))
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
	weather_maps()
	add_child(rain)
	var slate=ShaderMaterial.new()
	slate.shader=preload("res://tiles.gdshader")
	slate.set_shader_parameter("grain",grain)
	slate.set_shader_parameter("wear",preload("res://rock_wall_02_rough_1k.jpg"))
	mats["slate"]=slate
	var sky=ShaderMaterial.new()
	sky.shader=preload("res://night.gdshader")
	sky.set_shader_parameter("grain",grain)
	env.sky.radiance_size=Sky.RADIANCE_SIZE_64
	env.sky.sky_material=sky
	env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color=Color("a0bed2")
	env.ambient_light_energy=.52
	env.fog_enabled=true
	env.fog_light_color=Color("335567")
	env.fog_density=.0085
	env.fog_sky_affect=.18
	var we=WorldEnvironment.new()
	we.environment=env
	add_child(we)
	var sun=DirectionalLight3D.new()
	key_light=sun
	sun.rotation_degrees=Vector3(-38,-145,0)
	sun.light_color=Color("bbdcf3")
	sun.light_energy=1.25
	sun.shadow_enabled=true
	sun.directional_shadow_max_distance=34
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
	mat("trim","ac5035",preload("res://rough_wood.jpg"),.76)
	mat("silk","b52917")
	mat("tile","314557",preload("res://rock_wall_02.jpg"),.8)
	mat("gold","ac8050").metallic=.48
	mats.gold.roughness=.38
	mat("brass","8f4123")
	mat("window","df9353",null,1,false)
	var paper=ShaderMaterial.new()
	paper.shader=preload("res://lantern.gdshader")
	mats["lamp"]=paper
	mat("wood","97766a",preload("res://rough_wood.jpg"),.48)
	mat("wall","a4b1bb",preload("res://rock_wall_02.jpg"),.25)
	mat("mount","1e3a4a")
	mat("leaf","102b32")
	mat("maple","a94320")
	mat("ochre","ac742a")
	var scatter=RandomNumberGenerator.new()
	scatter.seed=441
	for i in 58:
		var x=scatter.randf_range(2.5,4.54)*(-1 if i%2 else 1)
		var z=scatter.randf_range(-12.,132.)
		for j in 8:
			var p=Vector3(x+scatter.randf_range(-.49,.49),.009,z+scatter.randf_range(-1.3,1.3))
			var a=scatter.randf()*TAU
			for k in [-1,0,1]:
				var offset=Vector3(.0,.0,.045).rotated(Vector3.UP,a+k*.71)
				piece("maple" if i%3 else "ochre",p+offset,Vector3(.041,.008,.095),Vector3(.07,a+k*.71,0))
	mat("water","214657").roughness=.14
	mist()
	preload("res://grove.gd").new().make(self)
	preload("res://approach.gd").new().make(self)
	piece("wall",Vector3(0,-2,-14),Vector3(10,3.92,8))
	var wet=ShaderMaterial.new()
	wet.shader=preload("res://wet.gdshader")
	wet.set_shader_parameter("stone",preload("res://stone_tiles_03.jpg"))
	wet.set_shader_parameter("relief",preload("res://stone_tiles_03_nor_gl_1k.jpg"))
	wet.set_shader_parameter("rough",preload("res://stone_tiles_03_rough_1k.jpg"))
	wet.set_shader_parameter("grain",grain)
	mats["wet"]=wet
	piece("wet",Vector3(0,-.075,58),Vector3(9.98,.15,152))
	for d in [-1,1]:
		for z in range(-17,134,2):
			var entrance=preload("res://quay.gd").room(Vector3(4.8*d,0,z+1))
			if not entrance.is_empty() and absf(z+1-entrance[0])<2.:continue
			var p=Vector3(4.8*d,0,z)
			piece("wall",p+Vector3.UP*.46,Vector3(.34,.96,.34))
			piece("tile",p+Vector3.UP*.99,Vector3(.42,.12,.42))
			if (z+13)%6!=0:
				piece("wall",p+Vector3.UP*1.17,Vector3(.29,.36,.29),Vector3.ZERO,"orb")
				for i in 6:
					var a=i*TAU/6.
					piece("granite",p+Vector3(.13*sin(a),1.12,.13*cos(a)),Vector3(.125,.24,.125),Vector3(.36,a,0),"orb")
			piece("wall",p+Vector3(0,.16,1),Vector3(.31,.31,2))
			for j in 6:
				var off=p+Vector3(0,.55,.31+j*.28)
				piece("trim",off,Vector3(.081,.48,.081),Vector3(.57 if j%2 else -.57,0,0))
			for y in [.45,.79]: piece("trim",p+Vector3(0,y,1),Vector3(.19,.14,2))
			if (z+13)%6==0:
				piece("wood",p+Vector3.UP*1.92,Vector3(.16,2.4,.16))
				piece("trim",p+Vector3(-d*.39,3,0),Vector3(1.28,.12,.14))
				rod("gold",p+Vector3(0,2.45,0),p+Vector3(-d*.58,3,0),.085)
				lamp(p+Vector3(-d*.78,2.56,0),true)
				piece("silk",p+Vector3(d*.16,1.96,0),Vector3(.035,1.8,.52))
		for j in 4:
			tower(d*rng.randf_range(17,29),j*16-29,-2,rng.randi_range(1,4),rng.randf_range(4,7))
		for i in 8:
			var p=Vector3(d*rng.randf_range(21,23),-3,rng.randf_range(-30,25))
			tree(p,rng.randf_range(4,10),false)
		for z in range(6,133,15):
			var clear=true
			for hall in preload("res://quay.gd").HALLS:
				if d==hall[1] and absf(z+1.6*d-hall[0])<11.:clear=false
			if not clear or (d==1 and z>=21 and z<=66):continue
			tree(Vector3(10.8*d,-3,z+1.6*d),rng.randf_range(6.3,8.1),true)
		for j in 7:
			var p=Vector3(d*(2.55+j*.61),3.56,-14.76)
			piece("wood",p,Vector3(.19,2.19,.4))
			for k in 3:
				piece("trim",p+Vector3(0,k*.18+.34,k*.16+.12),Vector3(.25+k*.14,.154,.72+.12*k))
			piece("gold",p+Vector3(0,.22,.15),Vector3(.206,.082,.19))
		for k in 5:
			piece("gold",Vector3(d*4.46,1.16+.26*k,-14.93),Vector3(3.91,.035,.12))
		piece("wall",Vector3(d*5,2,-17),Vector3(6,6,4))
		piece("trim",Vector3(d*2,2.6,-14.8),Vector3(.56,5.2,.56))
		for y in [.4,3.9,4.35]:piece("gold",Vector3(d*2,y,-14.8),Vector3(.62,.12,.62))
		lamp(Vector3(d*2.9,3.65,-14.1),true)
		for j in 4:
			for k in 6:
				piece("gold",Vector3(d*(.24+j*.47),.55+k*.62,-15.72),Vector3.ONE*.095,Vector3.ZERO,"orb")
	preload("res://quay.gd").new().make(self)
	roof(0,4.65,-16.6,6.9,2)
	for i in range(-13,14):
		var x=i*.46
		piece("trim",Vector3(x,4.82+.72*pow(abs(x)/6.,5),-13.08),Vector3(.115,.128,.85))
		piece("gold",Vector3(x,4.82+.72*pow(abs(x)/6.,5),-12.65),Vector3(.12,.131,.05))
	piece("trim",Vector3(0,5.29,-12.59),Vector3(3.12,.92,.17))
	for y in [4.87,5.72]:piece("gold",Vector3(0,y,-12.47),Vector3(3.1,.036,.045))
	var sign=Label3D.new()
	sign.text="断  潮  闸"
	sign.font=preload("res://type.otf")
	sign.font_size=104
	sign.pixel_size=.0057
	sign.modulate=Color("edc38a")
	sign.position=Vector3(0,5.29,-12.46)
	add_child(sign)
	piece("wood",Vector3(0,2.35,-16),Vector3(4,4.7,.46))
	piece("gold",Vector3(0,2.35,-15.72),Vector3(.044,4.7,.05))
	piece("trim",Vector3(0,4.6,-14.85),Vector3(12,.42,.46))
	finish_leaves()
	bake()

var crown=SurfaceTool.new()
var leaf_count=0

func tree(origin,h,near_tree):
	var bend=Vector3(-signf(origin.x)*rng.randf_range(.44,1.46),0,rng.randf_range(-1.,1.))
	var prev=origin
	var warm=near_tree and (origin.z<9)
	for j in 6:
		var t=(j+1.)/6.
		var base=origin+Vector3.UP*h*t+bend*t+Vector3(sin(t*7.)*.34,0,0)
		rod("wood",prev,base,.39-.047*j)
		prev=base
		if j<2:continue
		for k in 3:
			var angle=TAU*(k/3.+j*.18)+rng.randf_range(-.27,.27)
			var axis=Vector3(cos(angle),0,sin(angle))
			var tip=base+axis*(3.4-.31*j)+Vector3.UP*rng.randf_range(.08,.77)
			rod("wood",base,tip,.125-.011*j)
			for l in [-1,1]:
				var twig=tip+axis.rotated(Vector3.UP,l*.61)*rng.randf_range(.58,1.47)+Vector3.UP*.47
				rod("wood",tip,twig,.054)
				leaves(twig,near_tree,warm)

func leaves(tip,near_tree,warm):
	if leaf_count==0:crown.begin(Mesh.PRIMITIVE_TRIANGLES)
	var tones=["50131a","912715","cc5420","75211a"] if warm else ["162e31","1c4041","325452","294238"]
	for i in (87 if near_tree else 20):
		var r=rng.randf_range(.08,1.28)
		var theta=rng.randf()*TAU
		var p=tip+Vector3(cos(theta)*r,rng.randf_range(-.4,.49)-r*.21,sin(theta)*r)
		var dir=Vector3(cos(theta),rng.randf_range(-.8,.54),sin(theta))
		var across=dir.cross(Vector3.UP)
		var size=rng.randf_range(.099,.257) if near_tree else .36
		var col=Color(tones[rng.randi()%4]).srgb_to_linear()
		for side in [-1,1]:
			crown.set_color(col)
			crown.set_normal(Vector3.UP)
			crown.set_uv(Vector2.ZERO)
			crown.add_vertex(p-dir*size*.56)
			crown.set_uv(Vector2(.45,1))
			crown.add_vertex(p+across*size*.57*side+Vector3.DOWN*.084)
			crown.set_uv(Vector2.RIGHT)
			crown.add_vertex(p+dir*size)
			leaf_count+=1

func finish_leaves():
	var mesh=MeshInstance3D.new()
	mesh.mesh=crown.commit()
	var shader=ShaderMaterial.new()
	shader.shader=preload("res://canopy.gdshader")
	mesh.material_override=shader
	mesh.cast_shadow=0
	add_child(mesh)


func set_economy(enabled):
	economy=enabled
	rain.visible=not enabled
	mats.wet.set_shader_parameter("economy",enabled)
	for b in banks:b.visible=not enabled
	key_light.shadow_enabled=not enabled
	for l in lamps:l.visible=not enabled or l.position.z < -12
	get_viewport().scaling_3d_scale=.7 if enabled else 1.

func weather(t):
	var gust=sin(t*.38)+.5*sin(t*1.73)
	key_light.light_energy=.94+.085*gust
	for l in lamps:
		l.light_energy=(2.68 if absf(l.position.x)>5. else 4.15)+.28*sin(t*6.3+l.position.x)+.23*cos(t*10.1+l.position.z)
