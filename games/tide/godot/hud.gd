extends Control
var game
var font=preload("res://type.otf")
const GOLD=Color("f7d89d")
const WHITE=Color("fff4d9")
const RED=Color("ff6a42")
const INK=Color("05121ce8")
func words(t,x,y,n=25,col=WHITE):
	var w=font.get_string_size(t,HORIZONTAL_ALIGNMENT_LEFT,-1,n).x
	var p=Vector2(x-w*.5,y)
	draw_string_outline(font,p,t,HORIZONTAL_ALIGNMENT_LEFT,-1,n,5,Color("06131bce"))
	draw_string(font,p,t,HORIZONTAL_ALIGNMENT_LEFT,-1,n,col)
func panel(x,y,w,h,c=INK):draw_rect(Rect2(x,y,w,h),c)
func rule(x,y,w):draw_line(Vector2(x,y),Vector2(x+w,y),GOLD,1.)
func button_pos(i):return Vector2(size.x-370+i*99,size.y-82)
func _draw():
	if not game:return
	var w=size.x
	var h=size.y
	var c=w/2.
	var mode=game.phase
	for i in 185:
		var y=fposmod(i*137+game.time*(740+i%6*57),h)
		var p=Vector2(fposmod(i*229-y*.235,w),y)
		draw_line(p,p+Vector2(-4,17),Color(.77,.89,1,.19),1.)
	for i in 42:
		var a=(1.-i/42.)*.039
		draw_rect(Rect2(i*3,i*2,w-i*6,h-i*4),Color(0,.036,.072,a),false,6)
	if mode=="title" or mode=="end":
		panel(0,0,w,44)
		panel(0,h-44,w,44)
		var x=c*1.45
			
		if mode=="title":
			for i in 34:panel(x-145-i*3,h*.23-i*2,290+i*6,h*.33+i*4,Color(0,.035,.065,.023))
			words("听 潮 录",x,h*.38,76)
			rule(x-122,h*.43,244)
			words("序  章     ·     三 更 水",x,h*.51,27,GOLD)
			panel(x-115,h*.68,230,58,Color("78251be0"))
			words("踏 上 断 潮 桥",x,h*.68+39,25)
			words("点 击 进 入    /    ENTER",x,h*.68+95,17)
		else:
			panel(0,0,w,h,Color("030e19b9"))
			words("序 章 终",c,h*.32,54,GOLD)
			words("十年前的封闸令上，落款竟是沈砚自己的名字。",c,h*.47,30)
			words("第一章　纸上之人　·　待续",c,h*.61,23,GOLD)
			words("点击返回",c,h*.8,21)
		return
	if mode=="talk" or mode=="reveal":
		panel(0,0,w,56)
		panel(0,h-166,w,166)
		words("守 闸 人" if mode=="talk" else "闸 后 的 孩 子",c,h-120,24,GOLD)
		words("你要开闸？下城两千户，谁替他们偿命？" if mode=="talk" else "沈大哥，你怎么又来了？娘说，十年前也是你锁的门。",c,h-71,29)
		words("点击继续   /   E",c,h-23,19,GOLD)
		return
	if mode=="lost" or game.frozen:
		panel(0,0,w,h,Color("03101bbc"))
		words("潮 声 暂 歇" if game.frozen else "沉 江",c,h*.47,58)
		words("点击继续" if game.frozen else "点击从桥头对决重试",c,h*.63,25,GOLD)
		return
	words("沈 砚",83,55,23)
	panel(48,70,264,8)
	panel(48,70,maxf(0,game.hp*2.64),8,Color("ba4836"))
	for j in 2:draw_circle(Vector2(56+j*26,96),7,GOLD if game.tide>j else INK)
	words("||",w-53,59,29)
	if mode=="duel":
		words("守 闸 人",c,50,25)
		panel(c-186,65,372,8)
		panel(c-186,65,game.boss*2.4,8,GOLD)
		if game.timeout<.97:
			var p=game.cam.unproject_position(game.guard.position+Vector3.UP*2.44)
			p.y=maxf(155,p.y)
			var col=RED if game.red() else GOLD
			draw_circle(p,37,INK)
			draw_arc(p,37+game.timeout*46,0,TAU,64,col,3.)
			if game.timeout<.38:draw_circle(p,37,col,false,6.)
			words("闪" if game.red() else "架",p.x,p.y+12,34,col)
		elif game.opening>0:words("破 势",c,121,26,GOLD)
		for i in 4:
			var p=button_pos(i)
			draw_circle(p,42,INK)
			draw_circle(p,42,GOLD if i!=3 or game.tide==2 else Color.GRAY,false,1.6)
			words(["斩","架","闪","潮"][i],p.x,p.y+5,27)
			words(["J","K","L","I"][i],p.x,p.y+30,17,GOLD)
		words("金架红闪　·　圈合时出手　·　化解两次可用潮",c,h-18,18,GOLD)
	else:
		var objective={"walk":"循 声 上 桥","key":"靠 近 守 闸 人","gate":"持 铜 钥 前 往 闸 门"}
		words(objective.get(mode,""),c,61,26,GOLD)
		words("WASD 移动    /    右键拖动环视    /    E 交互    /    M 声音    /    P 暂停",c,h-24,18)
	if game.ttl>0:
		var y=h-164 if mode=="duel" else h-103
		panel(c-352,y-36,704,55,Color("04131bb8"))
		words(game.notice,c,y,24)
	if game.hurt>.1:draw_rect(Rect2(0,0,w,h),Color(.8,.08,.01,game.hurt*.5),false,49)
	if game.finger>=0 or DisplayServer.is_touchscreen_available():
		var start=game.origin if game.finger>=0 else Vector2(142,h-134)
		draw_circle(start,71,Color("0a1b2388"))
		draw_circle(start+game.stick*59,29,Color("e3cf9999"))
