extends SceneTree
## Exercise the same input handlers and the real poster against actual reel data.
var problems := PackedStringArray()
var count := 0
var stage := preload("res://stage.gd").new()

func _initialize() -> void:
	call_deferred("run")

func check(value: bool, name: String) -> void:
	count += 1
	if not value:
		problems.append(name)
		push_error(name)

func key(code: Key, echo := false) -> InputEventKey:
	var e := InputEventKey.new()
	e.keycode = code
	e.pressed = true
	e.echo = echo
	return e

func button(code: MouseButton) -> InputEventMouseButton:
	var e := InputEventMouseButton.new()
	e.button_index = code
	e.pressed = true
	return e

func pad(code: JoyButton) -> InputEventJoypadButton:
	var e := InputEventJoypadButton.new()
	e.button_index = code
	e.pressed = true
	return e

func settle() -> void:
	for i in 24: stage._process(1./24.)

func run() -> void:
	stage.set_process(false)
	stage.set_process_input(false)
	root.add_child(stage)
	if not stage.library.errors.is_empty():
		push_error("Missing test media")
		quit(1)
		return
	var paper = stage.library
	var edition = stage.edition
	var out = stage.parting
	check(paper.impact==280 and paper.arrival==341 and paper.loop==72, "chapter offsets")
	check(paper.index(376)==376 and paper.index(449)==377 and paper.index(592)==448, "wrap")
	check(stage.screen.visible and paper.last==0 and not edition.visible,"entry")
	check(stage.projection.get_shader_parameter("pass_kind") == 1, "battle coordinates")
	stage.previous_us = 1735785
	check(is_equal_approx(stage.real_delta(1745282),.009497), "exclude loading from first frame")
	check(is_equal_approx(stage.real_delta(1752525),.007243), "advance on monotonic deltas")
	stage.elapsed = 279.75/24.
	check(is_equal_approx(stage.cadence(281.1/24.,281./24.),280.5/24.),"keep first impact exposure")
	check(is_equal_approx(stage.cadence(280.8/24.,281./24.),280.8/24.),"leave clean exposures alone")
	check(is_equal_approx(stage.cadence(291.1/24.,291./24.),291.1/24.),"resync after suspension")
	stage.elapsed = .34
	stage.handle(button(MOUSE_BUTTON_LEFT))
	check(not stage.lock, "opening protection")
	stage.elapsed = .36
	stage.handle(key(KEY_SPACE,true))
	check(not stage.lock,"key repeat")
	stage.handle(key(KEY_SPACE))
	check(stage.lock and not out.held and out.focus==Vector2(641,362),"skip without poster")
	stage.handle(button(MOUSE_BUTTON_LEFT))
	stage.handle(key(KEY_R))
	check(out.begins==1 and stage.lock,"exit accepted once")
	for i in 9: stage._process(1./24.)
	check(stage.screen.visible and not out.covered, "retain last frame through tick 9")
	stage._process(1./24.)
	check(out.covered and not stage.screen.visible, "replace at tick 10")
	for i in 14: stage._process(1./24.)
	check(stage.stopped and out.handoffs==1 and not out.overlay.visible,"tail ends at 24")
	stage.handle(key(KEY_R))
	check(not stage.lock and not stage.stopped and stage.screen.visible and stage.elapsed==0., "replay")
	stage.handle(key(KEY_I))
	check(paper.last==paper.impact and not edition.visible, "ink")
	stage.replay(292)
	check(stage.projection.get_shader_parameter("pass_kind")==2, "subject coordinates")
	stage.handle(key(KEY_L))
	check(paper.last==341 and edition.visible and not edition.card.visible, "poster entrance")
	check(stage.projection.get_shader_parameter("pass_kind")==0,"clean frame")
	stage.pointer = edition.REST
	stage.elapsed = 368./24.
	stage.display(.25)
	check(not edition.hover,"no hover before landing")
	stage.elapsed = 420./24.
	stage.display(.25)
	check(edition.hover and edition.zoom==1. and edition.center==edition.UP, "enlarge")
	stage.pointer = edition.UP - Vector2(110,150)
	stage.display(.25)
	check(edition.hover and edition.angle.x>0. and edition.angle.y<0.,"tilt and sticky region")
	stage.pointer = Vector2(870,340)
	stage.display(.25)
	check(not edition.hover and edition.zoom==0.,"return")
	stage.handle(key(KEY_RIGHT))
	check(edition.result.hits==7 and stage.selected==1,"multihit")
	stage.handle(button(MOUSE_BUTTON_WHEEL_UP))
	check(stage.selected==0,"scroll back")
	stage.handle(key(KEY_LEFT))
	check(stage.selected==4, "negative wrap")
	stage.handle(button(MOUSE_BUTTON_WHEEL_DOWN))
	check(stage.selected==0,"positive wrap")
	var eng: bool = edition.english
	stage.handle(key(KEY_TAB))
	check(eng != edition.english, "language")
	for j in stage.CASES.size():
		stage.choose(j)
		check(edition.result==stage.CASES[j] and edition.foil.get_shader_parameter("art")==stage.art[edition.result.key], "illustration "+str(j))
		check(edition.card_name()==str(edition.result.en if edition.english else edition.result.zh),"localized label "+str(j))
	var live := ["单牌联动+", "", 0, 0, 0, 18]
	var face: Texture2D = stage.art[stage.CASES[0].key]
	check(not edition.bind_play([],face) and not edition.bind_play(live,null),"reject incomplete play")
	check(edition.bind_play(live, face) and edition.card_name()=="单牌联动+", "use prelocalized title")
	live[2]=19732
	live[3]=96
	live[4]=4
	check(edition.stats[2]==19732 and edition.stats[3]==96 and edition.stats[4]==4, "late damage accumulation")
	var atlas := AtlasTexture.new()
	atlas.atlas = face
	atlas.region = Rect2(Vector2.ZERO,Vector2(111,87))
	check(edition.bind_play(live,atlas) and edition.foil.get_shader_parameter("art").get_size()==Vector2(111,87),"atlas crop")
	stage.choose(0)
	var vol: float = out.gain
	stage.handle(key(KEY_UP))
	check(out.gain>vol,"volume")
	stage.handle(key(KEY_DOWN))
	check(is_equal_approx(out.gain,vol),"volume reset")
	var motion := InputEventMouseMotion.new()
	motion.position = edition.REST
	stage.handle(motion)
	stage.display(.25)
	stage.handle(button(MOUSE_BUTTON_LEFT))
	check(out.held and out.focus==edition.UP and stage.lock, "freeze pose at enlarged center")
	var original: int = paper.last
	settle()
	check(paper.last==original and out.handoffs==2,"frozen to handoff")
	for trigger in [key(KEY_ESCAPE),key(KEY_KP_ENTER),key(KEY_ENTER),pad(JOY_BUTTON_A),pad(JOY_BUTTON_B)]:
		stage.handle(key(KEY_I))
		var before: int = out.handoffs
		stage.handle(trigger)
		settle()
		check(out.handoffs==before+1 and stage.stopped,"one handoff "+trigger.as_text())
	stage.test.capture = true
	stage.handle(key(KEY_H))
	stage.replay(528)
	for i in 4: stage._process(1./24.)
	check(stage.stay and paper.last==531 and not stage.lock and edition.visible, "hold the moving poster")
	stage.handle(key(KEY_H))
	check(not stage.stay,"resume ordinary timeout")
	stage.replay(527)
	stage._process(1./24.)
	check(not stage.lock and paper.last==527,"timeout guard")
	stage._process(1./24.)
	check(stage.lock and out.held and paper.last==528, "timeout")
	settle()
	check(out.handoffs==out.begins and out.handoffs==8, "all exits")
	check(paper.queue.size()<=paper.AHEAD and paper.errors.is_empty(), "bounded decode")
	stage.test.capture = false
	stage.queue_free()
	await process_frame
	# A fast fixed-step test may free the player while the dummy mixer
	# still owns a queued WAV. Give it two real block boundaries.
	var start := Time.get_ticks_msec()
	var last := AudioServer.get_time_since_last_mix()
	var blocks := 0
	while blocks<2 and Time.get_ticks_msec()-start<500:
		await process_frame
		var now := AudioServer.get_time_since_last_mix()
		if now<last: blocks+=1
		last = now
	print("LORD TESTS ",count-problems.size(),"/",count)
	quit(0 if problems.is_empty() else 1)
