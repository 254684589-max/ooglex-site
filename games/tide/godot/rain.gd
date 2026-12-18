extends MultiMeshInstance3D
func _ready():
	var rng=RandomNumberGenerator.new()
	rng.seed=41
	var mm=MultiMesh.new()
	mm.transform_format=MultiMesh.TRANSFORM_3D
	mm.use_custom_data=true
	mm.instance_count=2650
	var q=QuadMesh.new()
	q.size=Vector2(.008,.32)
	var m=ShaderMaterial.new()
	m.shader=preload("res://drizzle.gdshader")
	q.material=m
	mm.mesh=q
	for i in mm.instance_count:
		mm.set_instance_transform(i,Transform3D.IDENTITY)
		mm.set_instance_custom_data(i,Color(rng.randf(),rng.randf(),rng.randf(),1.))
	multimesh=mm
	custom_aabb=AABB(Vector3.ONE*-11.,Vector3.ONE*22.)
	cast_shadow=0
func _process(_dt):
	var cam=get_viewport().get_camera_3d()
	if cam:global_position=cam.global_position
