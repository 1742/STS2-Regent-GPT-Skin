extends Node2D
## Standalone player. All displayed damage is synthetic unless a host supplies a live array.
signal finished
const CASES = [
	{ "zh":"君王之剑", "en":"Sovereign Blade", "key":"sovereign_blade", "damage":156, "hits":1, "overkill":71, "turn":9 },
	{ "zh":"七星+", "en":"Seven Stars+", "key":"seven_stars", "damage":112, "hits":7, "overkill":18, "turn":3 },
	{ "zh":"月面射击", "en":"Lunar Blast", "key":"lunar_blast", "damage":78, "hits":1, "overkill":26, "turn":5 },
	{ "zh":"超质量体+", "en":"Supermassive+", "key":"supermassive", "damage":248, "hits":1, "overkill":107, "turn":6 },
	{ "zh":"天穹之力+", "en":"Celestial Might+", "key":"celestial_might", "damage":96, "hits":4, "overkill":11, "turn":4 }
]
const RATE:=24.
const AUTO_AT:=542
var assets:=ProjectSettings.globalize_path("res://../../../../assets/").simplify_path()
var base:=assets.path_join("character/execution/dawn")
var reader:=preload("res://reader.gd").new()
var panel:=preload("res://broadside.gd").new()
var exit_press:=preload("res://fold.gd").new()
var prize:=Sprite2D.new()
var picture:=Sprite2D.new()
var projection:=ShaderMaterial.new()
var props:Dictionary={}
var selected:=0
var elapsed:=0.
var offset:=0
var previous:=0
var cursor:=Vector2.ZERO
var number:=-1
var done:=false
var busy:=false
var stay:=true
var manual:=false
var ready_ok:=false
var pause:=false
var latency:=.0
var external_clock:=true
var last_change:=0
var flags:=PackedStringArray()
var folder:="v222/press"
var guide:=true
var stage_sound:="v223/chimes/exit.wav"
var benchmark:=false
var trace:FileAccess

func illustration(path:String,mip:=true) -> ImageTexture:
	var im:=Image.load_from_file(path)
	if im==null or im.is_empty():
		reader.bad("Cannot open "+path)
		return null
	if mip:im.generate_mipmaps()
	return ImageTexture.create_from_image(im)
func audio(path:String) -> AudioStreamWAV:
	if manual or "--silent" in flags:return null
	return AudioStreamWAV.load_from_file(base.path_join(path))

func setup() -> bool:
	if not reader.load_reel(base,folder):return false
	var battlefield:=illustration(base.path_join("v011/guide/forest.png"),false)
	var subject:=illustration(base.path_join("v017/press/subject.png"),false)
	var card_end:=illustration(assets.path_join("character/execution/echo/v001/rewards.png"),false)
	var die:=illustration(base.path_join(reader.manifest.blade))
	for c in CASES:
		props[c.key]=illustration(assets.path_join("cards/game/%s.big.webp"%c.key))
	if not reader.issues.is_empty():return false
	prize.centered=false
	prize.texture=card_end
	prize.scale=Vector2(1280.,720.)/card_end.get_size()
	var field:=ShaderMaterial.new()
	field.shader=preload("res://margin.gdshader")
	field.set_shader_parameter("forest",battlefield)
	prize.material=field
	add_child(prize)
	picture.centered=false
	picture.scale=Vector2.ONE*(2./3.)
	projection.shader=preload("res://reproject.gdshader")
	projection.set_shader_parameter("battle",battlefield)
	projection.set_shader_parameter("subject",subject)
	picture.material=projection
	add_child(picture)
	add_child(panel)
	panel.prepare(die,reader.zone)
	add_child(exit_press)
	exit_press.prepare(audio(reader.manifest.track),audio(stage_sound))
	exit_press.completed.connect(completed)
	if "--mute" in flags:
		exit_press.gain=0.
		exit_press.volume()
	if not (manual or "--silent" in flags) and (not exit_press.main.stream or not exit_press.tail.stream):
		return reader.bad("Incomplete audio")
	return true

func switch_to(index:int):
	selected=wrapi(index,0,CASES.size())
	var c:Dictionary=CASES[selected]
	panel.bind_play([c.zh,c.en,c.damage,c.hits,c.overkill,c.turn],props[c.key])
	title()
func bind_play(live:Array, art:Texture2D, battle:Texture2D=null, subject:Texture2D=null) -> bool:
	if not panel.bind_play(live,art):return false
	if battle:projection.set_shader_parameter("battle",battle)
	if subject:projection.set_shader_parameter("subject",subject)
	title()
	return true
func title():
	if manual or not is_inside_tree():return
	var en:=panel.english
	var action:="← → Cards    Tab EN/中    R Replay    I Impact    L Finale    H Hold    F Fullscreen    Q Quit" if en else "← → 换牌　Tab 中英　R 重播　I 命中　L 回眸　H 停留　F 全屏　Q 退出"
	var state:=("  [Hold]" if en else "  [停留]") if stay else ""
	if done:state=("   R to replay" if en else "   按 R 重播")
	if pause:state+="  Ⅱ"
	get_window().title="Lord · 碎星开天   /   %s%s    |    %s"%[panel.card_name(),state,action]

func _ready():
	if not manual:
		flags=OS.get_cmdline_user_args()
		get_viewport().oversampling_override=2.
	benchmark="--benchmark" in flags
	stay=not "--auto" in flags
	panel.english="--en" in flags
	for item in flags:
		var value:=item.get_slice("=",1)
		if item.begins_with("--card="):selected=value.to_int()
		elif item.begins_with("--print="):panel.design=clampi(value.to_int(),0,2)
		elif item.begins_with("--exit=") and value.is_valid_int():stage_sound="v%d/chimes/exit.wav"%value.to_int()
		elif item.begins_with("--path=") and value.is_valid_int():folder="v%d/press"%value.to_int()
		elif benchmark and item.begins_with("--log=") and value.is_valid_filename():
			var note:=assets.get_base_dir().path_join(".godot/rift/bench_"+value+".csv")
			if not FileAccess.file_exists(note):
				trace=FileAccess.open(note,FileAccess.WRITE)
				if trace:trace.store_line("usec,frame,process_us,playing,audio_s,elapsed_s,stage,zoom,driver_s")
	ready_ok=setup()
	if not ready_ok:
		push_error("Incomplete reel")
		if not manual:get_tree().quit(1)
		return
	switch_to(selected)
	if manual:
		set_process(false)
		set_process_input(false)
		return
	var start:=reader.turn if "--end" in flags else (reader.impact if "--ink" in flags else 0)
	replay(start)
func replay(n:int=0):
	offset=n
	number=-1
	elapsed=n/RATE
	done=false
	busy=false
	pause=false
	exit_press.main.stream_paused=false
	cursor=Vector2.ZERO if manual or benchmark else get_viewport().get_mouse_position()
	panel.reset()
	title()
	if not show_frame(n,0.):
		ready_ok=false
		return
	latency=maxf(0.,AudioServer.get_output_latency())
	external_clock=latency>.0001
	if benchmark:print("Timing / device latency ms=",snappedf(latency*1000.,.01),"   external clock=",external_clock)
	previous=Time.get_ticks_usec()
	exit_press.reset(elapsed)
	last_change=0
func show_frame(f:int,dt:float) -> bool:
	if f!=number:
		if not reader.display(f,picture,projection,panel):return false
		number=f
	if f>=reader.turn:panel.advance(elapsed-reader.turn/RATE,dt,cursor)
	else:panel.hide()
	return true
func leave():
	if elapsed<.35 or done or busy:return
	pause=false
	exit_press.main.stream_paused=false
	busy=true
	exit_press.start(panel)
	print("FOLD start F",number,"   ",exit_press.focus,"  held=",exit_press.held,"   zoom=",snappedf(panel.zoom,.01))
func completed():
	done=true
	title()
	print("FOLD covered=",exit_press.covered,"  completion=",exit_press.completions)
	finished.emit()

func _input(e:InputEvent):
	if not manual and ready_ok and not benchmark:handle(e)
func handle(e:InputEvent):
	if busy and not done:return
	if e is InputEventMouseMotion:
		cursor=e.position
	elif e is InputEventMouseButton and e.pressed:
		match e.button_index:
			MOUSE_BUTTON_LEFT:leave()
			MOUSE_BUTTON_WHEEL_UP:switch_to(selected-1)
			MOUSE_BUTTON_WHEEL_DOWN:switch_to(selected+1)
	elif e is InputEventKey and e.pressed and not e.echo:
		match e.keycode:
			KEY_ESCAPE,KEY_SPACE,KEY_ENTER,KEY_KP_ENTER:leave()
			KEY_UP,KEY_DOWN:
				exit_press.gain=clampf(exit_press.gain+(.05 if e.keycode==KEY_UP else -.05),0.,1.)
				exit_press.volume()
			KEY_F:
				get_window().mode=Window.MODE_WINDOWED if get_window().mode==Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
			KEY_H:stay=not stay
			KEY_LEFT:switch_to(selected-1)
			KEY_RIGHT:switch_to(selected+1)
			KEY_TAB:panel.english=not panel.english
			KEY_Q:get_tree().quit()
			KEY_R:replay()
			KEY_I:replay(reader.impact)
			KEY_L:replay(reader.turn)
			KEY_P:
				if not done:
					pause=not pause
					exit_press.main.stream_paused=pause
					previous=Time.get_ticks_usec()
			KEY_1,KEY_2,KEY_3:panel.design=e.keycode-KEY_1
		title()
	elif e is InputEventJoypadButton and e.pressed and e.button_index in [JOY_BUTTON_A,JOY_BUTTON_B]:leave()

func audition(t:int,p:Vector2,step:=1./RATE) -> bool:
	if busy and not done:
		exit_press.step(step,panel,picture)
		return true
	if done:return true
	cursor=p
	elapsed=t/RATE
	return show_frame(t,step)

func soundtrack_delta(dt:float) -> float:
	var estimate:=elapsed+dt
	var ref:=estimate
	var deck:=exit_press.main
	if deck.playing and external_clock:
		var mixed:=deck.get_playback_position()
		if mixed>offset/RATE+.0001:
			ref=mixed+AudioServer.get_time_since_last_mix()-latency
			var allowance:=minf(.0016,.092*dt)
			estimate+=clampf(ref-estimate,-allowance,allowance)
	# Absorb a late refresh, but still recover from a suspended window.
	if floori(estimate*RATE+.00001)>number+1 and ref*RATE<number+3.5:
		estimate=(number+1.51)/RATE
	return estimate
func _process(_dt:float):
	if manual or not ready_ok:return
	var now:=Time.get_ticks_usec()
	var dt:=maxf(.0,(now-previous)*.000001)
	previous=now
	if pause:return
	if busy and not done:exit_press.step(dt,panel,picture)
	elif not done:
		elapsed=soundtrack_delta(dt)
		if benchmark:
			var k:=elapsed*RATE-reader.hold
			if k>=24. and k<86.:cursor=Vector2(170.,373.) if k<33. else Vector2(307.+214.*cos(k*.267),297.+157.*sin(k*.231))
			else:cursor=Vector2.ZERO
		var f:=maxi(0,floori(elapsed*RATE+.00001))
		if not show_frame(f,dt):
			get_tree().quit(1)
			return
		if f>=AUTO_AT and not stay:leave()
	if trace:
		trace.store_line("%d,%d,%d,%d,%.5f,%.5f,%.3f,%.3f,%.5f"%[now,number,Time.get_ticks_usec()-now,int(exit_press.main.playing),exit_press.main.get_playback_position(),elapsed,exit_press.frame,panel.zoom,AudioServer.get_time_since_last_mix()-latency])
	if benchmark and done:get_tree().quit()
func _exit_tree():
	if trace:trace.close()
	if ready_ok:exit_press.release()
	reader.close()
	print("CLOSED tasks=",reader.tasks," wait ms=",snappedf(reader.waiting,.1)," peak ms=",snappedf(reader.maximum_wait,.1)," issues=",reader.issues.size())
