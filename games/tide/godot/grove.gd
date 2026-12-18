extends RefCounted
const PathProfile=preload("res://approach.gd")
var rng=RandomNumberGenerator.new()
var blades=SurfaceTool.new()
var w
func vertex(p,col,flex):
	blades.set_color(col)
	blades.set_uv(Vector2(flex,0))
	blades.set_normal(Vector3.UP)
	blades.add_vertex(p)
func blade(base,v,width,c):
	var edge=Vector3(v.z,0,-v.x).normalized()*width
	var knee=base+v*.46+Vector3.UP*v.length()*.21
	vertex(base,c*.37,0.)
	vertex(knee-edge,c,.52)
	vertex(knee+edge,c,.52)
	vertex(knee+edge,c,.52)
	vertex(knee-edge,c,.52)
	vertex(base+v,c*1.36,1.)
func stem(origin,h):
	var tilt=Vector3(rng.randf_range(-.14,.14),1,rng.randf_range(-.1,.1))
	var prev=origin
	for j in range(1,12):
		var tip=origin+tilt*(h*j/11.)+Vector3.RIGHT*.16*pow(j/11.,2)
		w.rod("bamboo",prev,tip,.109-.005*j)
		w.piece("joint",tip,Vector3(.135-.005*j,.037,.135-.005*j))
		prev=tip
		if j<5 or rng.randf()<.38:continue
		var dir=Vector3.RIGHT.rotated(Vector3.UP,rng.randf()*TAU)
		var end=tip+dir*rng.randf_range(.5,1.55)+Vector3.UP*.61
		w.rod("bamboo",tip,end,.023)
		for i in 11:
			var a=dir.rotated(Vector3.UP,rng.randf_range(-1.42,1.42))
			blade(tip.lerp(end,.34+.066*i),a*rng.randf_range(.25,.76)+Vector3.UP*rng.randf_range(-.44,.17),.045,Color(.031,.116,.074)*rng.randf_range(.52,1.4))
func make(world):
	w=world
	rng.seed=6925
	w.mat("bamboo","344d3b")
	w.mat("joint","899565")
	blades.begin(Mesh.PRIMITIVE_TRIANGLES)
	for d in [-1,1]:
		for i in range(115):
			var z=134.5+i*.5
			var edge=PathProfile.width(z)+.47
			var p=Vector3(PathProfile.center(z)+d*edge,PathProfile.height(z),z)
			for j in 12:
				var root=p+Vector3(d*rng.randf_range(.0,.77),-.39,rng.randf_range(-.25,.25))
				blade(root,Vector3(rng.randf_range(-.39,.4),rng.randf_range(.47,1.13),rng.randf_range(-.33,.33)),.029,Color(.076,.14,.052)*rng.randf_range(.52,1.4))
			if i%21<7 and i>3:
				stem(p+Vector3(d*rng.randf_range(.83,3.6),-3.7,0),rng.randf_range(7.,13.))
		# Islands support the former floating tree trunks.
		for z in range(6,133,15):
			var island=Vector3(10.8*d,-3.49,z+1.6*d)
			w.piece("bank",island,Vector3(6.7,3.,6.4),Vector3(.18,0,.15),"orb")
			for j in 45:
				var a=Vector3.RIGHT.rotated(Vector3.UP,j*2.4)
				blade(island+a*2.89+Vector3.UP*.53,a*.42+Vector3.UP*rng.randf_range(.62,1.44),.045,Color(.092,.155,.067))
	var n=MeshInstance3D.new()
	n.mesh=blades.commit()
	var m=ShaderMaterial.new()
	m.shader=preload("res://breeze.gdshader")
	n.material_override=m
	n.cast_shadow=0
	w.add_child(n)
