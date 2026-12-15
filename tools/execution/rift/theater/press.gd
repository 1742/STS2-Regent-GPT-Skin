extends SceneTree
const BASE = "res://../../../../"
var plate = preload("res://layouts.gd").new()

func image(path:String) -> ImageTexture:
	var p:=ProjectSettings.globalize_path(BASE+path).simplify_path()
	var data:=Image.load_from_file(p)
	assert(data!=null,p)
	data.generate_mipmaps()
	return ImageTexture.create_from_image(data)

func _initialize():
	run.call_deferred()

func run():
	var args:=OS.get_cmdline_user_args()
	var folder:=ProjectSettings.globalize_path(BASE+"assets/character/execution/dawn/"+args[0]+"/prints/").simplify_path()
	if DirAccess.dir_exists_absolute(folder) and not DirAccess.get_files_at(folder).is_empty():
		printerr("Select a fresh directory")
		quit(2)
		return
	DirAccess.make_dir_recursive_absolute(folder)
	var screen_port:=SubViewport.new()
	screen_port.size=Vector2i(1920,1080)
	screen_port.global_canvas_transform=Transform2D.IDENTITY.scaled(Vector2(1.5,1.5))
	screen_port.render_target_update_mode=SubViewport.UPDATE_ALWAYS
	root.add_child(screen_port)
	screen_port.add_child(plate)
	var choice:=int(args[1])
	var cel:=(int(args[3]) if args.size()>3 else 0)
	var active:="v217/plume" if choice>=20 else "v216/folio"
	if args.size()>3 and choice>=16:active="v217/plume"
	plate.pose=image("assets/character/execution/dawn/%s/w%02d.png"%[active,cel] if choice>=16 else ".godot/rift/solace.png")
	plate.art=image("assets/cards/forge/v001/sovereign_blade.png")
	plate.dies.assign([image("assets/character/execution/dawn/v211/keys/swordtype.png"),image("assets/character/execution/dawn/v211/keys/inkfeather.png")])
	if choice>=24:
		screen_port.oversampling_override=2.
	plate.setup()
	for i in range(int(args[1]),int(args[2])):
		plate.selection=i
		plate.queue_redraw()
		for j in 4:await RenderingServer.frame_post_draw
		var screen:=screen_port.get_texture().get_image()
		if screen.save_png(folder.path_join("ink%d.png"%i))!=OK:
			quit(1)
			return
		print(i,"  ",screen.get_size())
	quit()
