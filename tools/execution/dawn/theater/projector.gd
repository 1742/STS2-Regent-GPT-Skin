extends Node
## Display measurements are deliberately independent of the OS window decorations during export.
var stage := preload("res://stage.gd").new()

func _ready() -> void:
	var args := OS.get_cmdline_user_args()
	var width := 0
	for arg in args:
		if arg.begins_with("--canvas=") and "--record" in args:
			width = arg.get_slice("=",1).to_int()
	if width >= 640 and width <= 3840 and width % 16 == 0:
		var screen := SubViewport.new()
		screen.size = Vector2i(width, width * 9 / 16)
		screen.size_2d_override = Vector2i(1280,720)
		screen.size_2d_override_stretch = true
		screen.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		add_child(screen)
		screen.add_child(stage)
		print("OFFSCREEN ",screen.size)
	else:
		add_child(stage)
