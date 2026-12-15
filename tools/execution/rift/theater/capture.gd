extends SceneTree
## Offscreen proof of the same scene at a physical resolution. Timings are integers at 24 Hz.
const Player=preload("res://stage.gd")
var player:=Player.new()
var screen:=SubViewport.new()
var out:FileAccess
var path:=""
var image_count:=0
var data:FileAccess

func _initialize():run.call_deferred()

func folder(tag:String) -> bool:
	if tag=="." or tag==".." or not tag.is_valid_filename():return false
	path=ProjectSettings.globalize_path("res://../../../../.godot/rift/tests/").simplify_path().path_join(tag)
	if DirAccess.dir_exists_absolute(path):return false
	if DirAccess.make_dir_recursive_absolute(path)!=OK:return false
	data=FileAccess.open(path.path_join("exposure.csv"),FileAccess.WRITE)
	if not data:return false
	data.store_line("out,film,hero,blink,pointer_x,pointer_y,height,zoom,tilt_x,tilt_y,hover,art_id,language,exit,hidden,done")
	return true

func snap(i:int,raw:bool) -> bool:
	var im:=screen.get_texture().get_image()
	if raw:
		if not out:
			out=FileAccess.open(path.path_join("%dx%d.rgb"%[im.get_width(),im.get_height()]),FileAccess.WRITE)
			if not out:return false
		im.convert(Image.FORMAT_RGB8)
		if not out.store_buffer(im.get_data()):return false
	elif im.save_png(path.path_join("%04d.png"%i))!=OK:return false
	image_count+=1
	return true
func move(p:Vector2):
	var e:=InputEventMouseMotion.new()
	e.position=p
	player.handle(e)
func key(code:int):
	var e:=InputEventKey.new()
	e.pressed=true
	e.keycode=code
	player.handle(e)
func press(action:String):
	match action:
		"click":
			var e:=InputEventMouseButton.new()
			e.pressed=true
			e.position=player.cursor
			e.button_index=MOUSE_BUTTON_LEFT
			player.handle(e)
		"pad":
			var e:=InputEventJoypadButton.new()
			e.pressed=true
			e.button_index=JOY_BUTTON_A
			player.handle(e)
		"esc":key(KEY_ESCAPE)
		"enter":key(KEY_ENTER)
		"space":key(KEY_SPACE)
		"next":key(KEY_RIGHT)
		"prev":key(KEY_LEFT)
		"lang":key(KEY_TAB)
		"replay":key(KEY_R)
		"ink":key(KEY_I)
		"end":key(KEY_L)
		"1":key(KEY_1)
		"2":key(KEY_2)
		"3":key(KEY_3)
		_:printerr("Unknown action ",action)

func run():
	var args:=OS.get_cmdline_user_args()
	if args.size()<4 or not folder(args[0]):
		printerr("Provide a fresh proof name, width, starting frame and duration")
		quit(2)
		return
	var w:=int(args[1])
	var start:=int(args[2])
	var n:=int(args[3])
	var actions:Dictionary={}
	var stills:Dictionary={}
	var raw:="--raw" in args
	var hover:=-1
	var release:=-1
	var left:=0
	for item in args:
		var token:=item.get_slice("=",1)
		if item.begins_with("--events="):
			for v in token.split(",",false):actions[int(v.get_slice(":",0))]=v.get_slice(":",1)
		elif item.begins_with("--frames="):
			for v in token.split(",",false):stills[int(v)]=true
		elif item.begins_with("--hover="):hover=int(token)
		elif item.begins_with("--release="):release=int(token)
	screen.size=Vector2i(w,int(w*9./16.))
	screen.global_canvas_transform=Transform2D.IDENTITY.scaled(Vector2.ONE*(w/1280.))
	screen.oversampling_override=clampf(w/960.,1.5,3.)
	screen.render_target_update_mode=SubViewport.UPDATE_ALWAYS
	root.add_child(screen)
	player.manual=true
	player.flags=args
	screen.add_child(player)
	if not player.ready_ok:
		printerr(player.reader.issues)
		quit(3)
		return
	player.replay(start)
	var cursor:=Vector2.ZERO
	for j in 3:await RenderingServer.frame_post_draw
	for i in n:
		var f:=start+i-left
		if (i>=hover and hover>=0) and (release<0 or i<release):
			var time:=(i-hover)/24.
			cursor=Vector2(172.,369.) if time<.333 else Vector2(304.+207.*cos(2.69*time+1.71),279.+151.*sin(2.79*time+.83))
		else:cursor=Vector2.ZERO
		move(cursor)
		if not player.audition(f,cursor):
			printerr(player.reader.issues)
			quit(4)
			return
		if actions.has(i):
			press(actions[i])
			if actions[i] in ["replay","ink","end"]:
				left=start+i-player.offset
		var p=player.panel
		data.store_line("%d,%d,%d,%d,%.2f,%.2f,%.2f,%.3f,%.4f,%.4f,%d,%d,%d,%.2f,%d,%d"%[
			i,player.number,p.pass_id,p.pass_blink,cursor.x,cursor.y,p.height,p.zoom,p.angle.x,p.angle.y,int(p.hover),player.selected,int(p.english),player.exit_press.frame,int(player.exit_press.covered),int(player.done)])
		await RenderingServer.frame_post_draw
		if (raw or stills.has(i)) and not snap(i,raw):
			printerr("Proof failure at ",i)
			quit(5)
			return
		if i%120==0:print("PROOF ",i,"   F",f)
	if out:out.close()
	data.close()
	print("PROOF complete ",image_count," type=",("raw" if raw else "still")," from=",start," frames=",n)
	quit(0)
