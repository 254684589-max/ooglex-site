extends SceneTree
func _initialize():
	var g=load("res://main.tscn").instantiate()
	root.add_child.call_deferred(g)
	await process_frame
	g.set_process(false)
	assert(g.hero.rig.get_bone_count()==23 and g.guard.rig.get_bone_count()==23)
	g.stage.set_economy(true)
	assert(not g.stage.key_light.shadow_enabled)
	g.stage.set_economy(false)
	g.advance()
	var event=InputEventKey.new()
	event.keycode=KEY_W
	event.pressed=true
	Input.parse_input_event(event)
	await process_frame
	assert(g.hero.position.y>15)
	var last=g.hero.position.y
	for i in 1000:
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
	g.queue_free()
	await process_frame
	await create_timer(.65).timeout
	print("PASS story")
	quit()
