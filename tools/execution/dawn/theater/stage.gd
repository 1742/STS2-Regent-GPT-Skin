extends Node2D
## Isolated projection booth. These numbers are illustrative only.
const CASES = [
	{ "zh":"君王之剑", "en":"Sovereign Blade", "key":"sovereign_blade", "damage":156, "hits":1, "overkill":71, "turn":9 },
	{ "zh":"七星+", "en":"Seven Stars+", "key":"seven_stars", "damage":112, "hits":7, "overkill":18, "turn":3 },
	{ "zh":"月面射击", "en":"Lunar Blast", "key":"lunar_blast", "damage":78, "hits":1, "overkill":26, "turn":5 },
	{ "zh":"超质量体+", "en":"Supermassive+", "key":"supermassive", "damage":248, "hits":1, "overkill":107, "turn":6 },
	{ "zh":"天穹之力+", "en":"Celestial Might+", "key":"celestial_might", "damage":96, "hits":4, "overkill":11, "turn":4 }
]
const FPS := 24.
var assets := ProjectSettings.globalize_path("res://").path_join("../../../../assets").simplify_path()
var base := assets.path_join("character/execution/dawn")
var library := preload("res://paper.gd").new()
var edition := preload("res://edition.gd").new()
var test := preload("res://review.gd").new()
var stopwatch := preload("res://stopwatch.gd").new()
var parting := preload("res://return.gd").new()
var screen := Sprite2D.new()
var prize := Sprite2D.new()
var projection := ShaderMaterial.new()
var trial := false
var directory := "v156/exhibit"
var art := {}
var selected := 0
var offset := 0
var elapsed := 0.
var audio_latency := 0.
var previous_us := 0
var tick := 0
var pointer := Vector2.ZERO
var pose := "daylight-1"
var stopped := false
var lock := false
var stay := false

func illustration(path: String, mip := true) -> ImageTexture:
	var image := Image.load_from_file(path)
	if image == null or image.is_empty():
		push_error("Image missing "+path)
		return null
	if mip: image.generate_mipmaps()
	return ImageTexture.create_from_image(image)

func track(name: String) -> AudioStreamWAV:
	# Fixed-step proofs are dubbed offline. Never spawn an asynchronous
	# audio track while the renderer is advancing on the capture clock.
	if trial or test.capture: return null
	var path := base.path_join(directory).path_join(name+".wav")
	if not FileAccess.file_exists(path): return null
	return AudioStreamWAV.load_from_file(path)

func _ready() -> void:
	var args := OS.get_cmdline_user_args()
	test.options(args, assets.get_base_dir())
	if not test.capture: stopwatch.prepare(args, assets.get_base_dir())
	var seal_override := -1
	for opt in args:
		if opt.begins_with("--pose="):
			pose = opt.get_slice("=",1)
			trial = true
		if opt.begins_with("--reel="):
			var label := opt.get_slice("=",1)
			if label.is_valid_filename() and label.begins_with("v"): directory = label + "/exhibit"
		if opt.begins_with("--card="): selected = opt.get_slice("=",1).to_int()
		if opt.begins_with("--seal="): seal_override = clampi(opt.get_slice("=",1).to_int(),0,2)
	var release_no := directory.get_slice("/",0).substr(1).to_int()
	edition.seal = (1 if release_no >= 152 and not trial else 0) if seal_override < 0 else seal_override
	edition.english = "--en" in args
	if "--stream" in args: directory = directory.get_base_dir().path_join("stream")
	stay = "--stay" in args
	edition.day = pose.ends_with("-2")
	prize.texture = illustration(assets.path_join("character/execution/echo/v001/rewards.png"), false)
	prize.centered = false
	var margin := ShaderMaterial.new()
	margin.shader = preload("res://margin.gdshader")
	margin.set_shader_parameter("forest", illustration(base.path_join("v011/guide/forest.png"),false))
	prize.material = margin
	prize.scale = Vector2(1280,720)/prize.texture.get_size()
	add_child(prize)
	screen.centered = false
	add_child(screen)
	add_child(edition)
	for entry in CASES:
		art[entry.key] = illustration(assets.path_join("cards/game/%s.big.webp" % entry.key))
	if trial:
		library.trial(base, pose)
	else:
		library.load_reel(base.path_join(directory))
		projection.shader = preload("res://reproject.gdshader")
		projection.set_shader_parameter("subject", illustration(base.path_join("v017/press/subject.png"),false))
		projection.set_shader_parameter("battle", illustration(base.path_join("v011/guide/forest.png"),false))
		screen.material = projection
	if not library.errors.is_empty():
		push_error("Missing %s and %d other frames" % [library.errors[0], library.errors.size()-1])
		get_tree().quit(1)
		return
	if library.packed:
		var book = library.indexed
		var die: Texture2D = book.printing_plate(book.die)
		var leaf: Texture2D = book.printing_plate(book.leaf)
		if not die or not leaf:
			get_tree().quit(1)
			return
		edition.prepare(die,leaf)
	else:
		edition.prepare(illustration(base.path_join("v017/card/die.png")), illustration(base.path_join("v017/card/leaf.png")))
	choose(selected)
	add_child(parting)
	parting.setup("--straight" in args, track("dawn"), track("parting"))
	if "--mute" in args: parting.gain = 0.
	parting.completed.connect(done)
	var chapter: int = library.impact if "--ink" in args else (library.arrival if "--end" in args else 0)
	replay(test.from if test.capture else chapter)
	if test.capture and test.output != "": RenderingServer.frame_post_draw.connect(capture)

func choose(index: int) -> void:
	selected = wrapi(index,0,CASES.size())
	var entry: Dictionary = CASES[selected]
	edition.select(entry, art[entry.key])
	title()

func title() -> void:
	var guide := "← → Card    Tab 中英    R Replay    I Impact    L Finale    H Hold    F Fullscreen    Q Quit" if edition.english else "左右换牌    Tab 中英    R 重播    I 命中    L 回眸    H 停留    F 全屏    Q 关闭"
	var hold := ("   [Hold]" if edition.english else "   [结算停留]") if stay else ""
	get_window().title = "Lord · 碎星开天  /  %s%s    |    %s" % [edition.card_name(), hold, guide]

func replay(start: int) -> void:
	offset = start
	tick = 0
	elapsed = start/FPS
	stopped = false
	lock = false
	pointer = Vector2.ZERO if test.capture or stopwatch.enabled else get_viewport().get_mouse_position()
	screen.show()
	edition.reset()
	edition.type_layer.modulate.a = 1.
	display(0.)
	stopwatch.start()
	audio_latency = maxf(0., AudioServer.get_output_latency())
	previous_us = Time.get_ticks_usec()
	parting.reset(elapsed)

func display(dt: float) -> void:
	var k := maxi(0,floori(elapsed*FPS+.00001))
	screen.texture = library.decode(k)
	if not screen.texture:
		get_tree().quit(1)
		return
	if not trial: library.project(projection,k)
	screen.scale = Vector2(1280,720)/screen.texture.get_size()
	edition.visible = k >= library.arrival
	if edition.visible:
		var clock := elapsed-library.arrival/FPS
		if library.turn == 0: clock += 36./FPS
		edition.advance(clock,dt,pointer)

func leave() -> void:
	if elapsed < .35 or stopped or lock: return
	lock = true
	parting.begin(edition, Vector2(641.,362.))
	print("OUT %d f=%d %s zoom=%.2f base=%s" % [tick,roundi(elapsed*FPS),parting.focus,edition.zoom,parting.held])

func done() -> void:
	stopped = true
	print("END %d starts=%d complete=%d replaced=%s" % [tick,parting.begins,parting.handoffs,parting.covered])

func _input(event: InputEvent) -> void:
	if test.capture or stopwatch.enabled: return
	handle(event)

func handle(e: InputEvent) -> void:
	if lock and not stopped: return
	if e is InputEventMouseMotion:
		pointer = e.position
		return
	if e is InputEventKey and e.pressed and not e.echo:
		match e.keycode:
			KEY_UP, KEY_DOWN:
				parting.gain = clampf(parting.gain+(.05 if e.keycode==KEY_UP else -.05),0.,1.)
				parting.levels()
				title()
			KEY_Q: get_tree().quit()
			KEY_F:
				get_window().mode = Window.MODE_WINDOWED if get_window().mode==Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
			KEY_ESCAPE, KEY_ENTER, KEY_KP_ENTER, KEY_SPACE: leave()
			KEY_R: replay(0)
			KEY_I: replay(library.impact)
			KEY_L: replay(library.arrival)
			KEY_H:
				stay = not stay
				title()
			KEY_TAB:
				edition.english = not edition.english
				title()
			KEY_LEFT: choose(selected-1)
			KEY_RIGHT: choose(selected+1)
	elif e is InputEventMouseButton and e.pressed:
		match e.button_index:
			MOUSE_BUTTON_LEFT: leave()
			MOUSE_BUTTON_WHEEL_UP: choose(selected-1)
			MOUSE_BUTTON_WHEEL_DOWN: choose(selected+1)
	elif e is InputEventJoypadButton and e.pressed and e.button_index in [JOY_BUTTON_A, JOY_BUTTON_B]: leave()

func capture() -> void:
	if tick > 0: test.save(get_viewport())

func _exit_tree() -> void:
	parting.release_streams()
	library.discard()
	library.indexed.close()
	stopwatch.finish()
	test.close()

func real_delta(now: int) -> float:
	# The first engine delta can include shader compilation or work done
	# before play(). Only the portion since this replay belongs to the film.
	var actual := maxf(0.,(now - previous_us)*0.000001)
	previous_us = now
	return actual

func cadence(target: float, reference: float) -> float:
	# Give a single missed pose at least half its exposure after a late UI
	# refresh. A suspended window or sustained overload must catch up.
	var last := floori(elapsed*FPS+.00001)
	if floori(target*FPS+.00001) > last+1 and reference*FPS < last+3.5:
		return (last+1.50)/FPS
	return target

func playback(dt: float) -> float:
	var est := elapsed+dt
	if not parting.main.playing: return est
	# Interpolate the coarse cursor between mixes, follow slow drift without
	# stepping backwards or jumping over a pose on a delayed callback.
	var mixed := parting.main.get_playback_position()
	if mixed <= offset/FPS+0.0001: return cadence(est,est)
	var heard := mixed + AudioServer.get_time_since_last_mix() - audio_latency
	var limit := minf(0.00225,0.2*dt)
	return cadence(est + clampf(heard-est, -limit,limit),heard)

func _process(dt: float) -> void:
	var start := Time.get_ticks_usec() if stopwatch.enabled else 0
	test.number = tick
	if lock and not stopped:
		parting.step(1./FPS if test.capture else dt,edition,screen)
	elif not stopped:
		if test.capture:
			elapsed = (offset+tick)/FPS
			pointer = test.location()
			dt = 1./FPS
		elif tick > 0:
			dt = real_delta(Time.get_ticks_usec())
			elapsed = playback(dt)
		display(dt)
		if elapsed >= 22. and not (test.cycle or stay): leave()
		elif test.capture and tick == test.click: test.press(self)
	if stopwatch.enabled:
		stopwatch.tick_for(self)
		stopwatch.log_frame(self,Time.get_ticks_usec()-start)
	tick += 1
