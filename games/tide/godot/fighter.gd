extends Node3D
var body=Node3D.new()
var legs=[]
var arms=[]
var tails=[]
var steel
var blade
var arc
var foe=false
var fabric
var dark
var leather
var accent
var trim
var beat=0.
var edge=0.
var shade
func dye(hex,metal=0.):
	var m=StandardMaterial3D.new()
	m.albedo_color=Color(hex)
	m.metallic=metal
	m.roughness=.53-metal*.37
	m.cull_mode=BaseMaterial3D.CULL_DISABLED
	return m
func part(parent,p,size,m,ratio=1.,sides=16):
	var node=MeshInstance3D.new()
	var mesh=CylinderMesh.new()
	mesh.top_radius=.5*ratio
	mesh.bottom_radius=.5
	mesh.height=1
	mesh.radial_segments=sides
	node.mesh=mesh
	node.material_override=m
	parent.add_child(node)
	node.position=p
	node.scale=size
	return node
func joint(parent,p):
	var node=Node3D.new()
	parent.add_child(node)
	node.position=p
	return node
func band(pa,y,w,h,d,m,t=1.):
	return part(pa,Vector3.UP*y,Vector3(w,h,d),m,t)
func create(enemy):
	foe=enemy
	dark=dye("10151f")
	leather=dye("452923")
	fabric=dye("73261f" if foe else "183845")
	accent=dye("e04821" if foe else "ac2119")
	trim=dye("c49657",.45)
	steel=dye("cadde4",.66)
	var armor=dye("34434b",.49)
	var straw=dye("977047")
	straw.albedo_texture=preload("res://rough_wood.jpg")
	add_child(body)
	var cuirass=preload("res://RiverMail.glb").instantiate()
	body.add_child(cuirass)
	# Torso and overlapping collar.
	band(body,1.23,.36,.58,.28,fabric,1.43)
	band(body,1.08,.44,.135,.33,leather)
	for y in [1.02,1.134]:band(body,y,.452,.018,.34,trim)
	for d in [-1,1]:
		var lapel=part(body,Vector3(.064*d,1.37,-.157),Vector3(.115,.37,.066),dark)
		lapel.rotation.z=-d*.55
		for i in 3:
			part(body,Vector3(.13*d,1.22+i*.076,.153),Vector3(.032,.032,.033),trim)
		var thigh=joint(self,Vector3(.128*d,.923,0))
		var shin=joint(thigh,Vector3(0,-.42,0))
		legs.append([thigh,shin])
		band(thigh,-.2,.206,.48,.235,dark,1.22)
		band(shin,-.2,.133,.43,.168,leather,1.36)
		for i in 4:band(shin,-.12-.064*i,.18-.01*i,.032,.21-.01*i,armor)
		part(shin,Vector3(0,-.436,-.068),Vector3(.17,.132,.34),dark)
		var sleeve=joint(body,Vector3(.274*d,1.46,0))
		var elbow=joint(sleeve,Vector3(0,-.326,0))
		arms.append([sleeve,elbow])
		band(sleeve,-.19,.201,.39,.224,fabric,.94)
		for j in 4:
			band(sleeve,-.058*j,.29-j*.019,.074,.32-j*.016,armor,.78)
			band(sleeve,-.058*j-.035,.294-j*.019,.012,.322-j*.016,trim)
		band(elbow,-.167,.125,.35,.144,leather,1.44)
		for i in 5:band(elbow,-.079-i*.052,.17-i*.009,.024,.18-i*.008,trim if i%3==0 else dark)
		band(elbow,-.366,.119,.16,.138,dark)
		for f in 4:part(elbow,Vector3(-d*.033,-.318-.029*f,-.029),Vector3(.089,.023,.098),leather)
		var tail=joint(body,Vector3(.13*d,1.014,.092))
		tails.append(tail)
		band(tail,-.356,.428,.718,.169,fabric,.53)
		band(tail,-.69,.464,.03,.175,trim)
		band(tail,-.728,.465,.041,.177,dark)
	band(body,.925,.58,.22,.419,dark,.71)
	band(body,1.655,.268,.317,.29,dark,.95)
	band(body,1.685,.273,.047,.302,dye("bf8261"))
	for side in [-1,1]:
		part(body,Vector3(.052*side,1.683,-.144),Vector3(.048,.012,.011),dark)
		var brow=part(body,Vector3(.051*side,1.703,-.142),Vector3(.076,.013,.014),dark)
		brow.rotation.z=side*.19
	band(body,1.544,.391,.13,.385,accent,.91)
	if not foe:
		var hat=preload("res://ReedHat.glb").instantiate()
		body.add_child(hat)
		hat.position.y=1.736
	else:
		band(body,1.835,.42,.24,.43,armor,.14)
		band(body,1.733,.458,.035,.458,trim)
		band(body,2.012,.085,.246,.085,accent,.12)
	var scarf=joint(body,Vector3(0,1.521,.182))
	tails.append(scarf)
	band(scarf,-.412,.116,.84,.034,accent,.68)
	var scabbard=part(body,Vector3(-.31,1.05,.26),Vector3(.063,1.58,.078),leather)
	scabbard.rotation.x=-1.22
	for y in [-.46,-.32,.32,.46]:band(scabbard,y,1.12,.026,1.12,trim)
	blade=joint(arms[1][1],Vector3(0,-.362,0))
	band(blade,0,.048,.415,.048,leather)
	band(blade,.14,.18,.033,.15,trim)
	band(blade,.713,.081,1.117,.029,steel,.61)
	band(blade,1.35,.047,.162,.025,steel,0)
	var shine=dye("fff1c5")
	shine.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
	part(blade,Vector3(.029,.713,0),Vector3(.009,1.106,.026),shine)
	arc=MeshInstance3D.new()
	var ribbon=ImmediateMesh.new()
	var m=dye("ffd496" if foe else "a8f9ff")
	m.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
	m.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
	m.vertex_color_use_as_albedo=true
	ribbon.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP,m)
	for i in 32:
		var a=i*.083-1.28
		for j in 2:
			ribbon.surface_set_color(Color(1,1,1,(i/32.)*(.96 if j else .012)))
			ribbon.surface_add_vertex(Vector3(sin(a)*(1.46+.52*j),1.1+a*.32,-cos(a)*(1.46+.52*j)))
	ribbon.surface_end()
	arc.mesh=ribbon
	add_child(arc)
	arc.hide()
	shade=band(self,.012,.91,.006,.74,dye("050d16a5"))
	shade.material_override.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
	shade.material_override.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
func pose(dt,movement,swing,block,dodge,hit,wind,down):
	beat+=dt*movement*11.
	var gait=sin(beat)*movement
	var t=Time.get_ticks_msec()*.003
	body.position.y=.018*sin(t)-.065*abs(gait)-dodge*.28
	body.rotation.x=-.063-.17*movement-hit*.31
	body.rotation.y=.22+gait*.15+wind*.57-swing*1.31
	for i in 2:
		var d=i*2-1
		legs[i][0].rotation.x=.17+gait*d*.65+d*.16+dodge*.54
		legs[i][0].rotation.z=d*(.11+dodge*.24)
		legs[i][1].rotation.x=-.23-maxf(0,-cos(beat)*movement*d)*.83-dodge*.63
		arms[i][0].rotation.x=.23-gait*d*.3+(.51 if foe else 0.)+swing*.84+wind*1.46+block*.89
		arms[i][0].rotation.z=d*(.24+.28*wind+.44*swing)
		arms[i][1].rotation.x=.62+block*.36
		tails[i].rotation.x=-.25-.32*movement-.16*gait*d
		tails[i].rotation.z=d*.17
	tails[2].rotation.x=-.47-.44*movement+.136*sin(t*2)
	tails[2].rotation.z=-.36+.083*sin(t)
	blade.rotation.x=-2.18+block*.68+wind*.42
	blade.rotation.z=-.96+1.82*block+swing*1.61
	arc.visible=swing>.45
	arc.rotation.y=.75-swing
	rotation.x=down*1.48
	position.y=down*.18
