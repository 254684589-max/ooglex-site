extends SceneTree
func _initialize():
	run.call_deferred()
func run():
	var g=load("res://main.tscn").instantiate()
	root.add_child(g)
	g.advance()
	g.set_process(false)
	for low in [false,true]:
		g.stage.set_economy(low)
		g.hero.position=Vector3(0,0,65)
		g.seconds=0
		var samples=[]
		var start=Time.get_ticks_usec()
		for i in 10:
			g._process(.03)
			await RenderingServer.frame_post_draw
			if i>=3:samples.append((Time.get_ticks_usec()-start)/1000.)
			start=Time.get_ticks_usec()
		samples.sort()
		print("BENCH viewport=",root.size," low=",low," median_ms=",samples[3]," calls=",Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)," primitives=",Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME))
	g.queue_free()
	await process_frame
	quit()
