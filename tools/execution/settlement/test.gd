# Run with --headless --script res://test.gd
extends SceneTree

func press(scene: Node, code: Key):
	var input := InputEventKey.new()
	input.keycode = code
	input.pressed = true
	scene._input(input)

func _initialize():
	call_deferred("check")

func check():
	var scene = load("res://preview.tscn").instantiate()
	root.add_child(scene)
	scene.set_process(false)
	for i in 140:
		scene.show_frame(i/24.)
		assert(scene.last_frame == (i if i<32 else 32+(i-32)%54))
	var blinks := []
	for lap in 10:
		if not scene.hold_eyes(46+54*lap): blinks.append(lap+1)
	assert(blinks == [2,4,7,9])
	assert(not scene.hold_eyes(39) and scene.hold_eyes(40))
	assert(scene.hold_eyes(53) and not scene.hold_eyes(54))
	var check_pic := Image.new()
	var err := check_pic.load_jpg_from_buffer(scene.frames[46])
	assert(err == OK)
	var before := check_pic.get_region(Rect2i(1024,284,378,212))
	scene.gaze_layer.apply(check_pic)
	for eye in [Vector2i(125,149),Vector2i(264,149)]:
		assert(absf(before.get_pixelv(eye).b-check_pic.get_pixelv(Vector2i(1024,284)+eye).b) > .15)
	assert(before.get_pixel(210,146) == check_pic.get_pixel(1234,430))
	scene.timer = 46./24.
	scene.show_frame(scene.timer)
	assert(scene.last_hold)
	press(scene,KEY_B)
	assert(scene.active_version() == 2 and scene.last_frame == 46 and not scene.last_hold)
	press(scene,KEY_B)
	assert(scene.active_version() == 3 and scene.last_frame == 46 and scene.last_hold)
	if "--sheet" in OS.get_cmdline_user_args():
		var sheet := Image.create_empty(378*4,212*4,false,Image.FORMAT_RGB8)
		for i in 16:
			var pic := Image.new()
			pic.load_jpg_from_buffer(scene.frames[39+i])
			if scene.hold_eyes(39+i): scene.gaze_layer.apply(pic)
			sheet.blit_rect(pic,Rect2i(1024,284,378,212),Vector2i(378*(i%4),212*floori(i/4.)))
		sheet.save_png(ProjectSettings.globalize_path("res://../../../.godot/astra-gaze.png"))
	for i in scene.CASES.size():
		assert(scene.number == i)
		var art: Texture2D = scene.shader.get_shader_parameter("art")
		assert(art.get_width() == 1000 and art.get_height() == 760)
		press(scene,KEY_RIGHT)
	assert(scene.number == 0)
	press(scene,KEY_LEFT)
	assert(scene.number == 4)
	press(scene,KEY_R)
	assert(scene.last_frame==0)
	press(scene,KEY_P)
	scene._process(1.6)
	assert(scene.corner and scene.layout==1.)
	press(scene,KEY_H)
	assert(scene.help)
	press(scene,KEY_H)
	press(scene,KEY_ENTER)
	scene._process(.4)
	assert(scene.number == 0 and scene.timer==0. and not scene.leaving)
	press(scene,KEY_TAB)
	scene._process(.6)
	assert(not scene.corner and scene.layout==0.)
	print("OK: blink laps ", blinks, ", 32 landing + 2 x 54 loop, same-frame comparison, 5 cards, layout, navigation, replay and continue")
	quit()
