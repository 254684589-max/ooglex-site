extends SceneTree
func _initialize():
	go.call_deferred()
func go():
	var g=load("res://main.tscn").instantiate()
	root.add_child(g)
	await snap("title3")
	g.advance()
	g._process(.05)
	await snap("walk3")
	g.yaw=-.93
	g.pitch=.41
	g.seconds=0.
	g._process(.05)
	await snap("riverp")
	g.yaw=0.
	g.pitch=.1
	for z in [58.,39.,21.,13.]:
		g.hero.position=g.Trail.limit(Vector3(0,0,z))
		g.seconds=0.
		g._process(.05)
		await snap("trail"+str(int(z)))
	g.hero.position.z=-1.8
	g._process(.05)
	await snap("talk3")
	g.advance()
	g.timeout=.42
	g._process(.05)
	await snap("duel3")
	g.set_process(false)
	g.timeout=1.4
	g.opening=1.
	g.act(0)
	for i in 8:g._process(.02)
	await snap("strike3")
	g.change("reveal")
	g._process(.05)
	await snap("door3")
	for audio in g.sounds.values():audio.stop()
	g.queue_free()
	await process_frame
	await create_timer(.65).timeout
	quit()
func snap(n):
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("/tmp/"+n+".png")
