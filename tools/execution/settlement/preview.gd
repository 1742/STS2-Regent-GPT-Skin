extends "res://panel.gd"

# Preview data only. Names, portraits and combat totals are supplied together.
const CASES = [
	["月面射击", "lunar_blast", 78, 1, 26, 5],
	["七星+", "seven_stars", 112, 7, 18, 3],
	["君王之剑", "sovereign_blade", 156, 1, 71, 9],
	["超质量体+", "supermassive", 248, 1, 107, 6],
	["天穹之力+", "celestial_might", 96, 4, 11, 4]
]
var data: String
var frames: Array[PackedByteArray] = []
const Gaze = preload("res://gaze.gd")
var gaze_layer: Gaze
var version := 3
var compare := false
var last_hold := false
var hold_demo := false
var screen: ImageTexture
var last_frame := -1
var art := {}
var number := 0
var demo := false
var elapsed := 0.0

func _ready():
	data = ProjectSettings.globalize_path("res://").path_join("../../../assets").simplify_path() + "/"
	demo = "--demo" in OS.get_cmdline_user_args()
	if "--original" in OS.get_cmdline_user_args(): version = 1
	elif "--stable" in OS.get_cmdline_user_args(): version = 2
	hold_demo = "--hold" in OS.get_cmdline_user_args()
	load_frames()
	show_frame(0)
	var background := Sprite2D.new()
	background.centered = false
	background.texture = screen
	background.scale = Vector2.ONE * 1280./screen.get_width()
	add_child(background)
	setup(preload("res://foil.gdshader"),image("character/execution/settlement/v001/frame.png"),image("character/execution/settlement/v001/foil.png"))
	restart()

func image(path: String) -> Texture2D:
	var pic := Image.load_from_file(data + path)
	assert(pic != null and not pic.is_empty(), path)
	pic.generate_mipmaps()
	return ImageTexture.create_from_image(pic)

func active_version() -> int:
	if not compare: return version
	return 2 if version != 2 else 1

func load_frames():
	var folder := "v001" if active_version() == 1 else "v002"
	frames.clear()
	for i in 86:
		frames.append(FileAccess.get_file_as_bytes(data+"character/execution/settlement/%s/frames/%02d.jpg" % [folder,i]))
	if version == 3: gaze_layer = Gaze.new(frames)
	last_frame = -1

func show_frame(t: float):
	# One clock for the 32-frame landing and 54-frame loop, even on a dropped frame.
	var index := floori(t*24.+.000001)
	var hold := hold_eyes(index)
	if index >= 32: index = 32+(index-32)%54
	if index == last_frame and hold == last_hold: return
	var pic := Image.new()
	var err := pic.load_jpg_from_buffer(frames[index])
	assert(err == OK, "Missing or damaged background frame %d" % index)
	if hold: gaze_layer.apply(pic)
	if not screen: screen = ImageTexture.create_from_image(pic)
	else: screen.update(pic)
	last_frame = index
	last_hold = hold

func select(index: int):
	number = wrapi(index,0,CASES.size())
	result = CASES[number]
	var key: String = result[1]
	if not art.has(key):
		art[key] = image("cards/game/" + key + ".big.webp")
	shader.set_shader_parameter("art",art[key])
	var mode := ["v001 原片", "v002 每轮眨眼", "v003 间隔眨眼"][active_version()-1] as String
	get_window().title = "Astra  ·  %s   /   %s   /   %s     |     B 对比    P 换位置    ← → 换牌    R 重播    F 全屏    H 帮助" % [CASES[number][0], "右下角" if corner else "掌心", mode]

func restart():
	leaving = false
	fade = 0.0
	timer = 0.0
	zoom = 0.0
	hovering = false
	gaze = Vector2.ZERO
	show_frame(0.)
	select(number)

func _input(event):
	if event is InputEventKey and event.pressed and not event.echo:
		match event.keycode:
			KEY_B:
				compare = not compare
				if version != 3: load_frames()
				show_frame(timer)
				select(number)
			KEY_P, KEY_TAB:
				corner = not corner
				hovering = false
				select(number)
			KEY_RIGHT: select(number+1)
			KEY_LEFT: select(number-1)
			KEY_R, KEY_SPACE: restart()
			KEY_H: help = not help
			KEY_F, KEY_F11:
				var w := get_window()
				w.mode = Window.MODE_WINDOWED if w.mode == Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
			KEY_ESCAPE:
				if help: help = false
				elif get_window().mode == Window.MODE_FULLSCREEN: get_window().mode = Window.MODE_WINDOWED
				else: get_tree().quit()
			KEY_ENTER: leaving = timer > 1.35
	if event is InputEventMouseButton and event.pressed:
		if event.button_index == MOUSE_BUTTON_LEFT:
			if help: help = false
			elif timer > 1.35 and not hovering: leaving = true
		elif event.button_index == MOUSE_BUTTON_RIGHT:
			corner = not corner
			hovering = false
			select(number)
		elif event.button_index == MOUSE_BUTTON_WHEEL_UP: select(number-1)
		elif event.button_index == MOUSE_BUTTON_WHEEL_DOWN: select(number+1)

func _process(dt):
	elapsed += dt
	show_frame(timer)
	timer += dt
	if leaving:
		fade = minf(1.,fade+dt*2.7)
		if fade >= 1.:
			select(number+1)
			restart()
	var pointer := Vector2.ZERO if hold_demo else get_local_mouse_position()
	if demo:
		pointer = demonstration()
	advance(dt,pointer)

func demonstration() -> Vector2:
	if elapsed >= 4.3 and not corner:
		corner = true
		select(1)
	if elapsed >= 7.8 and number == 1: select(3)
	if elapsed >= 2.15 and elapsed < 3.77:
		var u := elapsed-2.15
		return Vector2(1090,209).lerp(Vector2(1032+128*sin(4.*u),365-167*cos(3.6*u)),smoothstep(0.,.5,u))
	if elapsed >= 5.52 and elapsed < 7.1:
		var u := elapsed-5.52
		return Vector2(1148,515).lerp(Vector2(1040+116*cos(4.8*u),371+176*cos(2.9*u)),smoothstep(0.,.45,u))
	return Vector2(75,456)

func draw_result():
	super.draw_result()
	if timer*24. <= 17.: return
	if help:
		overlay.draw_rect(Rect2(24,107,429,141),Color(INK,.96))
		line(Vector2(24,107),Vector2(453,107),GOLD,3.)
		text(Vector2(46,145),"结算预览   /   数值为演示数据",21,GOLD)
		text(Vector2(46,180),"悬停看牌    P 换位置    ← → 换牌    R 重播",17,PAPER)
		text(Vector2(46,214),"点击空白进入下一例    F 全屏    H 收起",17,PAPER)
