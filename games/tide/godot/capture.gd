extends SceneTree
# Fixed-step gameplay capture for movement and combat review.
func _initialize():
	go.call_deferred()
func go():
	DirAccess.make_dir_recursive_absolute("/tmp/tidefilm")
	var g=load("res://main.tscn").instantiate()
	root.add_child(g)
	g.set_process(false)
	g.advance()
	g.stick=Vector2.UP
	var dialogue=0
	for i in 264:
		if g.phase=="talk":
			g.stick=Vector2.ZERO
			dialogue+=1
			if dialogue>38:g.advance()
		if g.phase=="duel":
			if g.timeout<.17:g.act(2 if g.red() else 1)
			elif g.opening>0 and g.timeout>.72:g.act(3 if g.tide==2 else 0)
		g._process(1./24.)
		await RenderingServer.frame_post_draw
		root.get_texture().get_image().save_jpg("/tmp/tidefilm/%04d.jpg"%i,.94)
	for audio in g.sounds.values():audio.stop()
	g.queue_free()
	await process_frame
	await create_timer(.65).timeout
	quit()
