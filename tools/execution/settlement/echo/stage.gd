extends Node2D
const Preview=preload("res://preview.gd")
const Exit=preload("res://echo/departure.gd")
const EFFECT=preload("res://echo/fold.gdshader")
const FPS=24.
var panel := Preview.new()
var exit := Exit.new()
var picture: Sprite2D
var reward := Sprite2D.new()
var lead: Array[PackedByteArray] = []
var surface: ImageTexture
var idx := -1
var elapsed := 0.
var demo_start := 0
var sample := 0
var auto_click := -1
var capture := false
var enlarged := false
var reviewed := false
var synthetic := false
var pointer := Vector2.ZERO
var folder := ProjectSettings.globalize_path("res://").path_join("../../../assets/execution/astra/v015/audio/").simplify_path()+"/"

func _ready():
	reward.centered = false
	reward.texture = ImageTexture.create_from_image(Image.load_from_file(folder+"rewards.png"))
	reward.scale = Vector2(1280,720)/reward.texture.get_size()
	add_child(reward)
	add_child(panel)
	panel.set_process(false)
	panel.set_process_input(false)
	picture = panel.get_child(0)
	picture.reparent(self,false)
	move_child(picture,1)
	panel.select(1)
	panel.result = ["七星+","seven_stars",14,2,4,1]
	for n in 208: lead.append(FileAccess.get_file_as_bytes(ProjectSettings.globalize_path("res://").path_join("../../../build/astra-echo/lead/%03d.jpg"%n).simplify_path()))
	add_child(exit)
	exit.setup(AudioStreamWAV.load_from_file(folder+"sky.wav"),AudioStreamWAV.load_from_file(folder+"return.wav"),EFFECT)
	exit.finished.connect(done)
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--at="): demo_start=int(arg.get_slice("=",1))
		if arg.begins_with("--click="): auto_click=int(arg.get_slice("=",1))
		if arg=="--record": capture=true
		if arg=="--hover": enlarged=true
	restart(demo_start)

func restart(start: int):
	elapsed = start/FPS
	demo_start=start
	sample=0
	reviewed=false
	panel.zoom=0.
	panel.hovering=false
	panel.gaze=Vector2.ZERO
	panel.card.scale=Vector2.ONE
	panel.last_frame=-1
	idx=-1
	picture.show()
	pointer=Vector2.ZERO
	present(0.)
	exit.reset(elapsed)
	title()

func title():
	get_window().title="Astra  ·  回星    |    单击 / Esc 退出    R 重播    L 掌心    I 命中    ↑ ↓ 音量 %d%%    F 全屏    Q 关闭"%roundi(exit.gain*100)

func present(dt):
	var frame := floori(elapsed*FPS+.0001)
	panel.visible = frame >= 208
	if frame < 208:
		if frame == idx: return
		idx=frame
		var im := Image.new()
		if im.load_jpg_from_buffer(lead[frame]) != OK:
			push_error("Missing preview frame "+str(frame))
			return
		if surface==null: surface=ImageTexture.create_from_image(im)
		else: surface.update(im)
		picture.texture=surface
	else:
		panel.timer=elapsed-208./FPS
		panel.show_frame(panel.timer)
		picture.texture=panel.screen
		panel.advance(dt,pointer)
	picture.scale=Vector2(1280,720)/picture.texture.get_size()

func leave():
	if elapsed < .35 or exit.phase >= 0.: return
	exit.begin(panel,panel.visible)
	print("OUT ",roundi(elapsed*FPS)," zoom ",panel.zoom," origin ",exit.focus)

func done():
	reviewed=true
	print("REWARD ",sample," starts ",exit.begins," completions ",exit.handoffs)

func _input(e):
	if capture and not synthetic: return
	if e is InputEventMouseMotion:
		pointer=e.position
		return
	get_viewport().set_input_as_handled()
	if e is InputEventKey and e.pressed and not e.echo:
		match e.keycode:
			KEY_Q: get_tree().quit()
			KEY_F:
				get_window().mode=Window.MODE_WINDOWED if get_window().mode==Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
			KEY_DOWN,KEY_UP:
				exit.gain=clampf(exit.gain+(.05 if e.keycode==KEY_UP else -.05),0.,1.)
				exit.levels()
				title()
			KEY_ESCAPE,KEY_ENTER,KEY_SPACE: leave()
			KEY_R,KEY_L,KEY_I:
				if exit.phase<0. or reviewed:
					restart(0 if e.keycode==KEY_R else (240 if e.keycode==KEY_L else 146))
	elif e is InputEventMouseButton and e.pressed and e.button_index==MOUSE_BUTTON_LEFT: leave()
	elif e is InputEventJoypadButton and e.pressed and e.button_index in [JOY_BUTTON_A,JOY_BUTTON_B]: leave()

func actuate(escape: bool):
	synthetic=true
	if escape:
		var event := InputEventKey.new()
		event.keycode = KEY_ESCAPE
		event.pressed = true
		_input(event)
	else:
		var mouse := InputEventMouseButton.new()
		mouse.pressed=true
		mouse.button_index=MOUSE_BUTTON_LEFT
		_input(mouse)
	synthetic=false

func _process(dt):
	if reviewed: return
	if exit.phase>=0.:
		if capture: actuate(sample%2==0)
		exit.step(dt,panel,picture)
	else:
		if capture:
			elapsed=(demo_start+sample)/FPS
			pointer=Vector2(1090,206) if (enlarged and elapsed>=10.5) or (demo_start==0 and elapsed>11.7 and elapsed<13.25) else Vector2.ZERO
		elif sample>0: elapsed+=dt
		present(dt)
		if elapsed>=22.: leave()
		elif capture and sample==auto_click: actuate(elapsed<10.)
	sample+=1
