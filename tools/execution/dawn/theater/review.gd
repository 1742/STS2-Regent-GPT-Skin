extends RefCounted
## Viewport QA. Synthetic motion uses the same miniature-card hit region as normal input.
var capture := false
var number := 0
var from := 0
var click := -1
var hover := -1
var release := -1
var action := "mouse"
var requested := PackedInt32Array()
var output := ""
var sequence := false
var cycle := false
var raw := false
var written := 0
var stream: FileAccess

func options(args: PackedStringArray, root: String) -> void:
	capture = "--record" in args
	if not capture: return
	for s in args:
		var key := s.get_slice("=",0)
		var value := s.get_slice("=",1)
		match key:
			"--at": from = value.to_int()
			"--click": click = value.to_int()
			"--hover": hover = value.to_int()
			"--release": release = value.to_int()
			"--action": action = value
			"--sequence": sequence = true
			"--cycle": cycle = true
			"--raw": raw = true
			"--proof":
				if value.is_valid_filename() and value != "." and value != "..":
					output = root.path_join(".godot/lord/tests").path_join(value)
					if DirAccess.dir_exists_absolute(output):
						push_error("A proof already exists at "+output)
						output = ""
					else:
						DirAccess.make_dir_recursive_absolute(output)
			"--frames":
				for frame in value.split(",",false): requested.append(frame.to_int())

func location() -> Vector2:
	if hover < 0 or number < hover or (release >= 0 and number >= release): return Vector2.ZERO
	var t := (number-hover)/24.
	if t < .25: return Vector2(382,355)
	return Vector2(274,358)+Vector2(127*cos(t*5.42),161*sin(t*4.7))

func save(viewport: Viewport) -> void:
	if output == "" or (not sequence and not number in requested): return
	var plate := viewport.get_texture().get_image()
	if raw and sequence:
		# A single lossless stream, tightly packed, same pixel origin as the PNGs.
		if stream == null:
			var path := output.path_join("%dx%d.rgb" % [plate.get_width(),plate.get_height()])
			stream = FileAccess.open(path,FileAccess.WRITE)
			assert(stream != null)
		if number != written:
			push_error("Missing exposure at "+str(written))
			return
		plate.convert(Image.FORMAT_RGB8)
		stream.store_buffer(plate.get_data())
		written += 1
		return
	var err := plate.save_png(output.path_join("%04d.png"%number))
	written += 1
	if err != OK: push_error("Frame write failed "+str(err))

func close() -> void:
	if stream:
		stream.close()
	if capture: print("PROOF ", written, " frames")

func press(stage) -> void:
	if action == "mouse":
		var e := InputEventMouseButton.new()
		e.pressed = true
		e.position = location()
		e.button_index = MOUSE_BUTTON_LEFT
		stage.handle(e)
	elif action == "pad":
		var b := InputEventJoypadButton.new()
		b.pressed = true
		b.button_index = JOY_BUTTON_A
		stage.handle(b)
	else:
		var key := InputEventKey.new()
		key.pressed = true
		key.keycode = KEY_SPACE if action == "space" else (KEY_ENTER if action == "enter" else KEY_ESCAPE)
		stage.handle(key)
