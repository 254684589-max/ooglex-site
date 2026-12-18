extends SceneTree
func _initialize():
	var g=load("res://main.tscn").instantiate()
	root.add_child.call_deferred(g)
	await process_frame
	g.set_process(false)
	assert(g.hero.rig.get_bone_count()==23 and g.guard.rig.get_bone_count()==23)
	g.stage.set_economy(true)
	assert(not g.stage.key_light.shadow_enabled)
	assert(not g.stage.rain.visible and not g.stage.banks[0].visible)
	g.stage.set_economy(false)
	assert(g.stage.rain.visible and g.stage.banks[0].visible)
	var roofs=0
	for node in g.stage.find_children("*","MeshInstance3D",true,false):
		if node.mesh and node.mesh.get_surface_count()>0 and node.get_surface_override_material(0)==g.stage.mats.slate:roofs+=1
	print("P3 weathered roofs ",roofs)
	assert(roofs==14)
	g.advance()
	var event=InputEventKey.new()
	event.keycode=KEY_W
	event.pressed=true
	Input.parse_input_event(event)
	await process_frame
	assert(g.hero.position.y>15)
	var last=g.hero.position.y
	for i in 2400:
		g._process(.02)
		assert(absf(g.hero.position.y-last)<.18)
		last=g.hero.position.y
		if g.phase=="talk":break
	event.pressed=false
	Input.parse_input_event(event)
	await process_frame
	assert(g.phase=="talk")
	g.advance()
	g.pause_toggle()
	var left=g.timeout
	g._process(.06)
	assert(g.timeout==left)
	g.pause_toggle()
	var start=g.hero.position
	g.hero.position=g.guard.position+Vector3.BACK*1.7
	for style in range(1,5):
		g.hero.style=style
		assert(g.hero.contact(g.guard)!=null)
	g.hero.position=start
	assert(g.hero.contact(g.guard)==null)
	g.act(0)
	assert(g.boss==155 and g.impact>0)
	for i in 11:g._process(.02)
	assert(g.boss==155)
	g.act(0)
	assert(g.queued==0)
	for i in 940:
		g._process(.02)
		if g.phase=="lost":break
	assert(g.phase=="lost")
	g.advance()
	g.advance()
	assert(g.hp==100 and g.phase=="duel")
	for i in 2200:
		if g.phase!="duel":break
		if g.timeout<.21:g.act(2 if g.red() else 1)
		elif g.opening>0 and g.timeout>.72:g.act(3 if g.tide==2 else 0)
		g._process(.02)
	print("Battle ",g.phase," hp ",g.hp," boss ",g.boss)
	assert(g.phase=="key" and g.hp==100)
	g.hero.position=g.guard.position+Vector3.BACK*1.6
	g.advance()
	assert(g.phase=="gate" and g.has_key)
	g.hero.position=Vector3(0,0,-13)
	g._process(.02)
	assert(g.phase=="reveal")
	for i in 110:g._process(.075)
	assert(g.phase=="end")
	g.advance()
	assert(g.phase=="title" and not g.has_key)
	for audio in g.sounds.values():audio.stop()
	check_quay(g)
	g.queue_free()
	await process_frame
	await create_timer(.65).timeout

	print("PASS story")
	quit()

func check_quay(g):
	var q=g.Quay
	for h in q.HALLS:
		var p=Vector3(4*h[1],0,h[0])
		var step=Vector3(.1*h[1],0,0)
		if h[0]<0:assert(q.slide(p,p+step*2,false)==p)
		for i in 55:p=q.slide(p,p+step,true)
		assert(absf(p.x)>9.)
		g.hero.position=p
		assert(g.inspect_hall() and g.notice==h[3])
		for i in 50:p=q.slide(p,p+Vector3.BACK*.1,true)
		assert(p.z<h[0]+3.4)
		for i in 40:p=q.slide(p,p-step,true)
		assert(absf(p.x)>6.5)
	var pos=Vector3(4,0,56)
	for dest in [Vector3(15,0,56),Vector3(15,0,32),Vector3(4,0,32),Vector3(15,0,32),Vector3(15,0,56),Vector3(4,0,56)]:
		for i in 260:
			var target=Vector3(dest.x,pos.y,dest.z)
			var next=q.slide(pos,pos.move_toward(target,.1),false)
			assert(absf(next.y-pos.y)<.07)
			pos=next
		assert(pos.distance_to(dest)<.01)
	print("PASS halls, walls, key and two-way gallery")
