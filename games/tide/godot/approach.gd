extends RefCounted
# Terrain and traversal share a height profile. The last tread joins the existing bridge at z=134.
const TOP=194.
const STEP=.5
const RISE=.165
static func center(z):
	var t=clampf((z-134.)/56.,0.,1.)
	return 3.9*sin(t*PI*2.)*sin(t*PI)
static func width(z):
	if z<134:return 4.12
	return 2.32+2.4*smoothstep(183.,190.,z)+1.8*(1.-smoothstep(134.,140.,z))
static func height(z):
	var n=clampf((z-134.)/STEP,0.,108.)
	return (n-minf(maxf(n-32.,0.),6.)-minf(maxf(n-76.,0.),6.))*RISE
static func floor_at(z):
	var t=(z-134.)/STEP
	return lerpf(height(134.+floor(t)*STEP),height(134.+ceil(t)*STEP),smoothstep(.0,.64,t-floor(t)))
static func limit(pos):
	pos.z=clampf(pos.z,-13.96,TOP)
	var x=center(pos.z)
	pos.x=clampf(pos.x,x-width(pos.z),x+width(pos.z))
	pos.y=floor_at(pos.z)
	return pos

var scene
var rng=RandomNumberGenerator.new()
func make(world):
	scene=world
	rng.seed=9673
	var stone=scene.mat("granite","75838c",preload("res://stone_tiles_03.jpg"),.37)
	stone.roughness=.58
	scene.mat("bank","67796a",preload("res://rock_wall_02.jpg"),.29)
	var river=ShaderMaterial.new()
	river.shader=preload("res://river.gdshader")
	river.set_shader_parameter("grain",scene.grain)
	scene.mats["river"]=river
	scene.piece("river",Vector3(0,-3.12,59),Vector3(254,.12,333))
	for j in range(123):
		var z=134.+STEP*(j+.5)
		var x=center(z)
		var w=width(z)+.47
		var y=height(z+.25)
		scene.piece("granite",Vector3(x,y-.2,z),Vector3(2*w,.4,.503))
		for d in [-1,1]:
			var p=Vector3(x+d*(w-.22),y,z)
			scene.piece("wall",p+Vector3.UP*.014,Vector3(.41,.34,.509))
			if j%8==0:
				scene.piece("wall",p+Vector3.UP*.51,Vector3(.35,1.14,.35))
				scene.piece("tile",p+Vector3.UP*1.12,Vector3(.5,.12,.5))
				if j%24==0:
					scene.lamp(p+Vector3.UP*1.61)
					scene.piece("trim",p+Vector3.UP*2.,Vector3(.53,.08,.53))
			if j>0:
				var prev=Vector3(center(z-STEP)+d*(width(z-STEP)+.25),height(z-.25),z-STEP)
				scene.rod("wood",prev+Vector3.UP*.82,p+Vector3.UP*.82,.105)
			if j%7==0:
				scene.piece("bank",p+Vector3(d*1.2,-2.6,0),Vector3(4.1,5.4,4.5),Vector3(0,rng.randf(),d*.23),"orb")
			if j%15==5 and (d<0 or j<30 or j==80):
				scene.tree(p+Vector3(d*rng.randf_range(5.5,6.5),-3.,0),rng.randf_range(5.4,8.2),true)
	ground()
	city()

func ground():
	var field=FastNoiseLite.new()
	field.seed=408
	field.frequency=.037
	field.fractal_octaves=5
	var st=SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for z in range(-95,230,2):
		for x in range(-122,123,2):
			var a=absf(x-center(z))
			var n=field.get_noise_2d(x,z)
			var ridge=smoothstep(43.,87.,absf(x)+maxf(-z-28.,0.)*.8)
			var crags=field.get_noise_2d(x*.82,z*.51)
			var teeth=pow(1.-absf(crags),3.)
			var y=-5.2+ridge*(19.+24.*n+teeth*7.)+n*2.7
			if z>=134:
				var edge=width(z)+.75
				var rise=height(z)-.36
				var drop=smoothstep(edge,edge+12.+4.*n,a)
				var bank=lerpf(rise-maxf(a-edge,0.)*.28,y,drop)
				y=bank+maxf(0.,z-196.)*.83
			st.add_vertex(Vector3(x,y,z))
			if x> -122 and z> -95:
				var i=int((z+95)/2)*123+int((x+122)/2)
				for idx in [i-124,i-123,i,i-124,i,i-1]:st.add_index(idx)
	st.generate_normals()
	var terrain=MeshInstance3D.new()
	terrain.mesh=st.commit()
	var cliffs=ShaderMaterial.new()
	cliffs.shader=preload("res://highlands.gdshader")
	cliffs.set_shader_parameter("grain",scene.grain)
	terrain.material_override=cliffs
	scene.add_child(terrain)

func city():
	# Stagger the skyline above the north quay, with watchtowers marking the nine sluices.
	for row in 3:
		for i in range(-13,14):
			var x=i*4.25+rng.randf_range(-1.,1.)
			var z=-29.-row*10.+rng.randf_range(-2.,2.)
			var h=rng.randf_range(4.,10.)+row*4.
			var w=rng.randf_range(3.6,5.)
			scene.piece("wall",Vector3(x,(h-4.)*.5,z),Vector3(w,h+4.,5.))
			for d in [-1,1]:
				scene.piece("tile",Vector3(x,h+.65,z+d*1.52),Vector3(w+1.,.26,3.72),Vector3(.46*d,0,0))
			for j in 5:
				if rng.randf()>.28:scene.piece("window",Vector3(x+(j-2)*.65,h-1.,z+2.53),Vector3(.36,1.03,.09))
	for i in range(-4,5):
		var x=i*12.
		scene.tower(x,-46.-absf(i),9.,6 if i==0 else 3,5.1)
	for d in [-1,1]:
		for k in 31:
			var p=Vector3(d*(24.+rng.randf_range(-4.,4.)),-2.,k*5.-12.)
			scene.piece("wall",p,Vector3(9.,6.,6.))
			if k%3==0:scene.tower(p.x,p.z,1.,2,4.1)
			for j in 3:scene.piece("window",p+Vector3(-d*4.53,1.86,j-1.),Vector3(.1,.52,.4))
