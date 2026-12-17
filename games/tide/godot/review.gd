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
	g.hero.position.z=-1.8
	g._process(.05)
	await snap("talk3")
	g.advance()
	g.timeout=.42
	g._process(.05)
	await snap("duel3")
	g.change("reveal")
	g._process(.05)
	await snap("door3")
	quit()
func snap(n):
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png("/tmp/"+n+".png")
