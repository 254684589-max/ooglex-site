extends Node3D
const Quay=preload("res://quay.gd")
const Trail=preload("res://approach.gd")
var stage=preload("res://world.gd").new()
var hero=preload("res://fighter.gd").new()
var guard=preload("res://fighter.gd").new()
var cam=Camera3D.new()
func _ready():
	add_child(stage)
	stage.create()
	lock=preload("res://TideLock.glb").instantiate()
	add_child(lock)
	lock.position=Vector3(0,2.32,-15.5)
	lock.rotation.x=PI*.5
	add_child(hero)
	hero.create(false)
	hero.position.z=13
	add_child(guard)
	guard.create(true)
	hero.sample_cuts()
	guard.sample_cuts()
	guard.position.z=-4
	guard.rotation.y=PI
	add_child(cam)
	cam.fov=60
	cam.position=Vector3(.68,1.77,16.5)
	cam.look_at(Vector3(.68,1.68,3))
	hero.pose(.1,0,0,0,0,0,0,0)
	guard.pose(.1,0,0,0,0,0,0,0)
	var layer=CanvasLayer.new()
	add_child(layer)
	layer.add_child(hud)
	hud.game=self
	hud.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	hud.mouse_filter=Control.MOUSE_FILTER_IGNORE
	for name in ["bell","rain","clang","cut"]:
		var audio=AudioStreamPlayer.new()
		audio.stream=load("res://"+name+".wav")
		add_child(audio)
		audio.volume_db=-4
		sounds[name]=audio
	sounds.rain.finished.connect(sounds.rain.play)
	reset()
	print("READY_TIDE")

var hud=preload("res://hud.gd").new()
var sounds={}
var phase="title"
var seconds=0.
var time=0.
var hp=100
var boss=155
var tide=0
var turn=0
var timeout=0.
var swing=0.
var strike=0.
var stun=0.
var hurt=0.
var opening=0.
var defend=0.
var dodge=0.
var cooldown=0.
var combo=0
var link=0.
var yaw=0.
var pitch=.1
var direction=Vector3.ZERO
var stick=Vector2.ZERO
var finger=-1
var origin=Vector2.ZERO
var frozen=false
var notice=""
var ttl=0.
var fall=0.
var has_key=false
var mute=false
var lock:Node3D
var rings=0


func change(next):
	phase=next
	if phase=="title":lock.rotation.z=0
	seconds=0.
	ttl=0.
	print("TIDE ",phase)
func reset():
	hp=100
	queued=-1
	impact=0
	stop=0
	flash=0
	recoil=0
	boss=155
	tide=0
	turn=0
	rings=0
	has_key=false
	hero.position=Trail.limit(Vector3(0,0,191))
	guard.position=Vector3(0,0,-4)
	hero.rotation=Vector3.ZERO
	guard.rotation=Vector3(0,PI,0)
	guard.show()
	hero.show()
	fall=0
	yaw=0
	pitch=.1
	cooldown=0
	swing=0
	strike=0
	hurt=0
	stun=0
	opening=0
	defend=0
	dodge=0
	combo=0
	link=0
	frozen=false
	stick=Vector2.ZERO
	finger=-1
	change("title")
func play(n):
	if not mute:sounds[n].play()
func speak(t,d=2.4):
	notice=t
	ttl=d
func inspect_hall():
	var h=Quay.room(hero.position)
	if hero.position.x>13.:
		speak("锤痕还新。十年了，这条水道一直有人修。")
	elif not h.is_empty() and absf(hero.position.x)>6.:
		speak(h[3],4.5)
	else:return false
	return true
func advance():
	if phase in ["walk","gate"] and inspect_hall():return
	match phase:
		"title":
			change("walk")
			if not sounds.rain.playing:sounds.rain.play()
			speak("沈砚　　十年没开过的闸，今夜怎么有了声响？",3.6)
		"talk":
			change("duel")
			timeout=2.1
			play("clang")
		"lost":
			reset()
			hero.position.z=.2
			change("talk")
		"key":
			if distance()<2.8:
				change("gate")
				has_key=true
				play("bell")
				speak("守闸人　　拿去。开闸之前，先数清楚水下有几盏灯。",4.5)
				yaw=0
			else:speak("靠近守闸人，取回铜钥")
		"gate":
			if hero.position.distance_to(Vector3(0,0,-14.2))<2.6:
				change("reveal")
				play("bell")
			else:speak("前往桥北的闸门")
		"reveal":
			change("end")
			play("cut")
		"end":reset()
func distance():
	return Vector2(hero.position.x-guard.position.x,hero.position.z-guard.position.z).length()
func red():
	return [false,true,false,false,true,true][turn%6]
func move_axis():
	var axis=Input.get_vector("ui_left","ui_right","ui_up","ui_down")
	axis+=Vector2(int(Input.is_key_pressed(KEY_D))-int(Input.is_key_pressed(KEY_A)),int(Input.is_key_pressed(KEY_S))-int(Input.is_key_pressed(KEY_W)))+stick
	return Vector3(axis.x,0,axis.y).limit_length(1.).rotated(Vector3.UP,yaw)
var queued=-1
var impact=0.
var stop=0.
var recoil=0.
var spark=Vector3.ZERO
var flash=0.

func clash(p:Vector3,heavy=false):
	spark=p
	flash=.21
	stop=.072 if heavy else .041
	recoil=.085 if heavy else .033

func act(i):
	if frozen or phase!="duel":return
	if cooldown>0:
		if cooldown<=.145:queued=i
		return
	queued=-1
	if i==1:
		defend=.38
		cooldown=.54
		play("cut")
	elif i==2:
		dodge=.38
		direction=move_axis()
		if direction.length()<.1:direction=Vector3.RIGHT.rotated(Vector3.UP,yaw)
		cooldown=.56
		play("cut")
	else:
		if i==3 and tide<2:
			speak("化解两次后可施展回潮",.9)
			return
		combo=combo%3+1 if link>0 else 1
		hero.style=4 if i==3 else combo
		hero.duration=[0.,.34,.33,.43,.57][hero.style]
		swing=hero.duration
		cooldown=swing
		impact=swing*.41
		link=.81
		play("cut")

func resolve_cut():
	var heavy=hero.style==4
	var point=hero.contact(guard)
	if point==null:
		speak("距离过远",.39)
		return
	var amount=46 if heavy else ([0,6,8,12][combo] if opening>0 else 2)
	if heavy:tide=0
	if opening>0 or heavy:stun=.26
	else:play("clang")
	boss-=amount
	clash(point,heavy)
	speak(("回潮" if heavy else ("连斩" if opening>0 else "格挡"))+"　-"+str(amount),.43)
	check()
func check():
	if hp<=0:change("lost")
	elif boss<=0:
		change("key")
		play("bell")
		speak("守闸人　　别杀我。那三声，是你师父教他们敲的。",4.)
func battle(dt):
	if cooldown<=0 and queued!=-1:
		var next=queued
		queued=-1
		act(next)
	if impact>0:
		var diff=guard.position-hero.position
		diff.y=0
		var limit=4.7 if hero.style==4 else 2.98
		if diff.length()<limit:
			hero.position+=diff.normalized()*minf(maxf(0.,diff.length()-1.57),dt*(14. if hero.style==4 else 6.))
		impact=maxf(0.,impact-dt)
		if impact==0:
			resolve_cut()
			if phase!="duel":return 0.
	timeout-=dt
	var to=hero.position-guard.position
	to.y=0
	to=to.normalized()
	guard.rotation.y=atan2(-to.x,-to.z)
	hero.rotation.y=atan2(to.x,to.z)
	var walking=distance()>1.84 and timeout>.09 and opening<=0
	if walking:guard.position+=to*minf(distance()-1.79,3.36*dt)
	if timeout<=.19 and strike<=0 and timeout>0:
		guard.style=2 if red() else 3
		guard.duration=.46
		strike=.46
	if timeout<=0:
		var contact=guard.contact(hero)
		var close=contact!=null
		var ok=(dodge>0 if red() else defend>0)
		if ok and (close or (red() and distance()<3.25)):
			clash((hero.position+guard.position)*.5+Vector3.UP*1.32,true)
			tide=mini(2,tide+1)
			boss-=8
			opening=1.16
			stun=.38
			play("clang")
			speak("破势　·　连斩",.68)
		elif close and dodge<=0:
			hp-=29 if red() else 21
			hurt=.33
			impact=0
			swing=0
			clash(contact)
			hero.position+=to*.31
			play("cut")
			speak("受创",.5)
		else:play("cut")
		turn+=1
		timeout=1.64 if boss<75 else 2.05
		check()
	if distance()<1.41:hero.position+=to*(1.41-distance())
	return float(walking)

func constrain(p):
	return Trail.limit(p)
func pause_toggle():
	if phase not in ["walk","duel","gate","key"]:return
	frozen=not frozen
	stick=Vector2.ZERO
	finger=-1
func _notification(what):
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and not frozen and phase in ["walk","duel","gate","key"]:pause_toggle()
func _input(e):
	if e is InputEventKey and e.pressed and not e.echo:
		match e.keycode:
			KEY_ESCAPE,KEY_P:pause_toggle()
			KEY_Q:
				stage.set_economy(not stage.economy)
				speak("轻量画质" if stage.economy else "标准画质",1.1)
			KEY_M:
				mute=not mute
				AudioServer.set_bus_mute(0,mute)
			KEY_E,KEY_ENTER,KEY_SPACE:
				if frozen:pause_toggle()
				else:advance()
			KEY_J:act(0)
			KEY_K:act(1)
			KEY_L:act(2)
			KEY_I:act(3)
	if e is InputEventMouseMotion and e.button_mask&2 and phase!="duel" and not frozen:
		yaw-=e.relative.x*.005
		pitch=clampf(pitch+e.relative.y*.003,-.24,.57)
	if e is InputEventScreenDrag:
		if e.index==finger:stick=((e.position-origin)/68.).limit_length()
		elif phase!="duel":yaw-=e.relative.x*.006
	if e is InputEventMouseButton and e.pressed and e.button_index==1 and e.device!=-1:
		press(e.position,-1)
	if e is InputEventScreenTouch:
		if e.pressed:press(e.position,e.index)
		elif finger==e.index:
			stick=Vector2.ZERO
			finger=-1
func press(p,idx):
	if frozen:
		pause_toggle()
		return
	if phase in ["title","lost","end","reveal","talk"]:
		advance()
		return
	if p.x>hud.size.x-202 and p.x<=hud.size.x-98 and p.y<90:
		stage.set_economy(not stage.economy)
		return
	if p.x>hud.size.x-98 and p.y<90:
		pause_toggle()
		return
	if idx>=0 and p.x<hud.size.x*.44:
		finger=idx
		origin=p
		return
	if phase=="duel":
		for i in 4:
			if p.distance_to(hud.button_pos(i))<53:
				act(i)
				return
		act(0)
	else:advance()

func _process(delta):
	if frozen:
		hud.queue_redraw()
		return
	if stop>0 and phase=="duel":
		stop-=delta
		return
	var dt=minf(.064,delta)
	flash=maxf(0.,flash-dt)
	recoil=move_toward(recoil,0.,dt*.48)
	seconds+=dt
	time+=dt
	stage.weather(time)
	ttl-=dt
	for property in ["cooldown","swing","strike","hurt","stun","opening","defend","dodge","link"]:
		set(property,maxf(0,get(property)-dt))
	var move=Vector3.ZERO
	var walk=0.
	if phase in ["walk","duel","gate","key"]:
		move=move_axis()
		if dodge>0:move=direction*1.35
		var next=hero.position+move*dt*(4.6 if phase!="duel" else 3.65)
		if phase in ["walk","gate"] and next.z<=134. and hero.position.z<=134.:
			hero.position=Quay.slide(hero.position,next,has_key)
		else:hero.position=constrain(next)
		if move.length()>.1 and phase!="duel":hero.rotation.y=lerp_angle(hero.rotation.y,atan2(-move.x,-move.z),minf(1,dt*13))
	if phase=="walk":
		if rings<3 and seconds>.5+.81*rings:
			rings+=1
			play("bell")
		if hero.position.z<7.4 and rings==3:
			rings+=1
			speak("桥下传来第三声。那是闸工报平安的暗号。")
		if distance()<5.1:
			change("talk")
			yaw=0
	elif phase=="duel":
		walk=battle(dt)
		hero.position=constrain(hero.position)
		var diff=hero.position-guard.position
		yaw=lerp_angle(yaw,atan2(diff.x,diff.z),minf(1,dt*9))
	elif phase=="key" or phase=="gate":
		fall=minf(1.,fall+dt*1.6)
		if phase=="key" and distance()<2.8 and ttl<=0:advance()
		if phase=="gate" and hero.position.distance_to(Vector3(0,0,-14.2))<2.1:advance()
	elif phase=="reveal":
		lock.rotation.z=smoothstep(.2,2.6,seconds)*PI*.667
		if seconds>7:advance()
	var ground=Trail.floor_at(hero.position.z)+Quay.depth(hero.position)
	hero.pose(dt,minf(1,move.length()),swing,float(defend>0),sin(dodge/.38*PI),hurt*3,0.,minf(seconds*2,1) if phase=="lost" else 0.)
	hero.position.y+=ground
	guard.pose(dt,walk,strike,0,0,stun*2.4,clampf((.98-timeout)*2,0,1) if phase=="duel" else 0.,fall)
	camera(dt)
	hud.queue_redraw()
func camera(dt):
	var pos=hero.position
	var forward=Vector3.FORWARD.rotated(Vector3.UP,yaw)
	var side=Vector3.RIGHT.rotated(Vector3.UP,yaw)
	var target=pos+Vector3.UP*1.56+forward*3.6+side*.68
	var eye=pos-forward*3.61+side*.68+Vector3.UP*(1.68+pitch*5)
	if phase=="walk" and pitch<0.:target.y-=pitch*5.
	match phase:
		"title":
			eye=pos+Vector3(1.67+sin(time*.26)*.37,2.05,3.65)
			target=Vector3(2.1,14.,161.)
		"talk":
			target=guard.position+Vector3.UP*1.47
			eye=guard.position+Vector3(1.02,1.49,2.05)
		"duel","key","lost":
			var mid=(hero.position+guard.position)*.5
			target=mid+Vector3.UP*.99
			eye=pos-forward*3.1+side*2.42+Vector3.UP*2.26
		"reveal","end":
			eye=Vector3(1.2,1.5,-11.2-minf(seconds*.19,1.2))
			target=Vector3(0,2.4,-16)
	if phase=="duel" and absf(eye.x)>4.35:
		eye.y+=clampf((absf(eye.x)-4.35)*.63,0.,1.6)
	if phase in ["walk","gate"] and eye.z < -14.15:
		eye.y+=1.65
		target=pos+Vector3.UP*.97
	eye.z=maxf(-14.27,eye.z)
	if phase=="walk" and pos.z>131.:
		var amount=smoothstep(131.,138.,pos.z)
		target.y-=amount*.97
		eye.y=maxf(eye.y+amount*.43,Trail.height(eye.z)+1.21)
		eye.x=clampf(eye.x,Trail.center(eye.z)-Trail.width(eye.z),Trail.center(eye.z)+Trail.width(eye.z))
	elif phase in ["walk","gate"] and absf(pos.x)>4.:
		# Shorten the shoulder boom before it crosses door jambs or walls.
		var pivot=pos+Vector3.UP*1.62
		var desired=eye
		eye=pivot
		for i in range(1,25):
			var sample=pivot.lerp(desired,i/24.)
			if not Quay.allowed(sample,has_key):break
			eye=sample
		eye.y=clampf(eye.y,pos.y+1.35,pos.y+2.6)
		target=pivot+forward*3.+Vector3.DOWN*pitch*2.
		if eye.distance_to(pivot)<1.2:eye=pivot+forward*.34
	elif phase in ["duel","walk","gate","key"]:eye.x=clampf(eye.x,-4.38,4.38)
	cam.position=cam.position.lerp(eye,1.-exp(-dt*11.)) if seconds>.1 else eye
	hero.visible=not (phase in ["walk","gate"] and absf(pos.x)>4. and cam.position.distance_to(pos+Vector3.UP*1.62)<1.25)
	cam.look_at(target)
	var focus=52. if phase=="talk" else (56. if phase=="duel" else 60.)
	cam.fov=lerpf(cam.fov,focus-recoil*42.,1.-exp(-dt*8.))
	cam.position+=cam.basis.x*recoil*cos(time*87.)+cam.basis.y*(.013*sin(time*1.4)+recoil*sin(time*53.))
	if hurt>.08:cam.position.x+=randf_range(-.045,.045)
