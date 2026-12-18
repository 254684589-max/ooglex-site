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
	g.ttl=0
	for z in [172.,153.,135.,96.,65.,38.,13.]:
		g.hero.position=g.Trail.limit(Vector3(0,0,z))
		g.seconds=0.
		g._process(.05)
		await snap("trail"+str(int(z)))
	for view in [[-9.,120.,PI/2,"inn"],[3.,56.,-PI/2,"temple"],[14.9,44.,0.,"gallery"],[0.,46.,0.,"pagoda"]]:
		g.hero.position=Vector3(view[0],0,view[1])
		g.hero.rotation.y=view[2]
		g.yaw=view[2]
		g.pitch=-.21 if view[3]=="pagoda" else .1
		g.seconds=0.
		g._process(.05)
		await snap(view[3])
	g.yaw=0.
	g.hero.position=Vector3(0,0,-1.8)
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
	g.change("gate")
	g.has_key=true
	g.hero.position=Vector3(-9.,0,-10.)
	g.yaw=PI/2
	g.hero.rotation.y=PI/2
	g.seconds=0
	g._process(.05)
	await snap("archive")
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
