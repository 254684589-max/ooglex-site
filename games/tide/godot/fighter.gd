extends Node3D
var rig:Skeleton3D
var foe=false
var beat=0.
var age=0.
var style=1
var duration=.36
var tip=Vector3.ZERO
var grip=Vector3.ZERO
var trail=[]
var ribbon=ImmediateMesh.new()
var blade_mat=StandardMaterial3D.new()
var bones={}
var chestplate
var hat
var speed=0.
var contact_segments={}
var parry=0.

func create(enemy):
	foe=enemy
	var model=(preload("res://Warden.glb") if enemy else preload("res://Shen.glb")).instantiate()
	add_child(model)
	rig=model.find_children("*","Skeleton3D",true,false)[0]
	for i in rig.get_bone_count():bones[rig.get_bone_name(i)]=i
	chestplate=preload("res://RiverMail.glb").instantiate()
	add_child(chestplate)
	if not foe:
		hat=preload("res://ReedHat.glb").instantiate()
		add_child(hat)
	var mesh=MeshInstance3D.new()
	mesh.mesh=ribbon
	mesh.cast_shadow=0
	add_child(mesh)
	mesh.top_level=true
	blade_mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
	blade_mat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
	blade_mat.cull_mode=BaseMaterial3D.CULL_DISABLED
	blade_mat.vertex_color_use_as_albedo=true
	blade_mat.blend_mode=BaseMaterial3D.BLEND_MODE_ADD
	var shadow=MeshInstance3D.new()
	shadow.mesh=PlaneMesh.new()
	shadow.mesh.size=Vector2(1.62,1.11)
	var tex=GradientTexture2D.new()
	tex.fill=GradientTexture2D.FILL_RADIAL
	tex.fill_from=Vector2(.5,.5)
	tex.fill_to=Vector2(.98,.5)
	tex.gradient=Gradient.new()
	tex.gradient.colors=PackedColorArray([Color("010611ef"),Color("00030900")])
	var mat=StandardMaterial3D.new()
	mat.albedo_texture=tex
	mat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
	shadow.material_override=mat
	shadow.position.y=.009
	add_child(shadow)

func turn(n,x,y=0.,z=0.):
	rig.set_bone_pose_rotation(bones[n],Quaternion.from_euler(Vector3(x,y,z)))

func streak(active):
	ribbon.clear_surfaces()
	if not active:
		trail.clear()
		return
	trail.append([global_transform*grip.lerp(tip,.42),global_transform*tip])
	if trail.size()>6:trail.pop_front()
	if trail.size()<2:return
	ribbon.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP,blade_mat)
	var color=Color("ff904d" if foe else ("ffe09b" if style==4 else "9cefff"))
	for i in trail.size():
		for j in 2:
			color.a=float(j)*.61*pow(float(i+1)/trail.size(),2)
			ribbon.surface_set_color(color)
			ribbon.surface_add_vertex(trail[i][j])
	ribbon.surface_end()

func pose(dt,movement,swing,block,dodge,hit,wind,down):
	age+=dt
	speed=move_toward(speed,movement,dt*8)
	beat+=dt*speed*12.8
	parry=move_toward(parry,block,dt*14)
	var progress=1.-swing/duration if swing>0 else 0.
	var prep=smoothstep(0.,.26,progress)*(1.-smoothstep(.26,.49,progress))
	var cut=smoothstep(.24,.58,progress)
	var follow=cut*(1.-smoothstep(.6,1.,progress))
	var side=-1. if style==2 else 1.
	var power=1.3 if style==4 else 1.
	var load_arm=maxf(prep,wind*(1.-cut))
	var sweep=side*(load_arm-follow)*power
	var breath=sin(age*2.5)*.014
	var stride=sin(beat)*speed
	var crouch=.24*dodge+.06*load_arm+.052*follow+.034*hit
	var height=.866-crouch-.038*abs(stride)
	rig.set_bone_pose_position(bones.Hip,Vector3(.028*stride,height,0))
	turn("Hip",0,.14*stride-.27*sweep)
	turn("Chest",-.13-.21*speed-.18*follow+hit*.28+breath,.17-.62*sweep-.3*stride,-.15*sweep+.24*dodge)
	turn("Head",.12+.14*speed-.18*hit,-.14+.54*sweep+.14*stride)
	for i in 2:
		var s="L" if i==0 else "R"
		var d=2*i-1
		# Two-link leg solution. Keep planted sole horizontal while the pelvis drops.
		var reach=d*(.146+.236*stride-.112*speed)
		var lift=maxf(0.,-d*cos(beat))*speed*.146
		var y=height-.105-lift
		var knee=acos(clampf((reach*reach+y*y-.42*.42-.401*.401)/(.84*.401),-1.,1.))
		var thigh=atan2(reach,y)+atan2(.401*sin(knee),.42+.401*cos(knee))
		turn("Leg"+s,thigh,0,d*(.121+.18*dodge))
		turn("Knee"+s,-knee)
		turn("Foot"+s,knee-thigh,d*-.13,-d*.11)
		turn("Coat"+s,minf(-.14,thigh-.47)-speed*.26+.056*sin(age*5+d),0,d*(.196+.08*follow))
		turn("Sash"+s,-.18-speed*.48+.064*sin(age*4+d),0,d*.18+.19*sin(age*2))
		turn("End"+s,.084*sin(age*6+d)+.16*stride,0,.28*sin(age*3+d)+.24*sweep)
	var extent=sin(PI*clampf((progress-.23)/.59,0.,1.))
	turn("ArmL",.44+.29*stride+.25*parry-.4*follow,.1,-.26-.38*follow)
	turn("ElbowL",.88+.33*parry,-.46,-.36)
	turn("ArmR",.48-.3*stride+1.28*load_arm+extent*.95+.4*parry,0,.24+.45*load_arm-.35*follow)
	turn("ElbowR",.92-.61*extent+.22*parry,.14,0)
	turn("HandR",.06,0,0)
	# Aim the blade in actor space, then transform into the wrist bone's space.
	var axis=Vector3(.79,.1 if not foe else .51,-.71).normalized()
	if swing>0:
		var a=lerpf(1.46,-1.52,cut)*side
		var slope=sin(a)*.47 if style!=3 else (.41-progress)*5.2
		var target=Vector3(sin(a)-(.46 if style==2 else 0.),slope,-cos(a)).normalized()
		if foe:axis=Vector3(.62,.74,.32).normalized()
		axis=axis.slerp(target,smoothstep(.0,.23,progress)*(1.-smoothstep(.68,1.,progress)))
	elif wind>0:axis=axis.slerp(Vector3(.62,.74,.32).normalized(),wind)
	axis=axis.slerp(Vector3(-.82,.58,-.1).normalized(),parry)
	var wrist=rig.get_bone_global_pose(bones.HandR)
	var q=Quaternion(Vector3.UP,axis)
	rig.set_bone_pose_rotation(bones.Sword,wrist.basis.get_rotation_quaternion().inverse()*q)
	var sword=rig.get_bone_global_pose(bones.Sword)
	grip=sword.origin
	tip=sword*Vector3(0,1.269,.106)
	streak(swing>0 and progress>.18 and progress<.78)
	chestplate.transform=rig.get_bone_global_pose(bones.Chest)*Transform3D(Basis.IDENTITY,Vector3.DOWN*1.04)
	if hat:hat.transform=rig.get_bone_global_pose(bones.Head)*Transform3D(Basis.IDENTITY,Vector3.UP*.172)
	rotation.x=down*1.48
	position.y=down*.18

# Sample the bound blade during the contact interval, independent of display FPS.
func sample_cuts():
	for move in range(1,5):
		style=move
		var samples=[]
		for t in [.375,.393,.41,.425,.445]:
			pose(0.,0.,duration*(1.-t),0.,0.,0.,0.,0.)
			samples.append([grip,tip])
		contact_segments[move]=samples
	style=1
	pose(0.,0.,0.,0.,0.,0.,0.,0.)

func contact(target):
	var centre=to_local(target.global_position)
	var best=.34
	var point=null
	for segment in contact_segments[style]:
		var pair=Geometry3D.get_closest_points_between_segments(segment[0],segment[1],centre+Vector3.UP*.38,centre+Vector3.UP*1.58)
		var gap=pair[0].distance_to(pair[1])
		if gap<best:
			best=gap
			point=to_global(pair[0])
	return point
