extends CanvasLayer

const CODA := 208
const FPS := 24
var lord := false
var marquee := false
var lord_intro := 420
var poster_start := CODA
var stream: Callable
var video: Callable
var panel
var gaze
var picture := Sprite2D.new()
var background := ColorRect.new()
var film: ImageTexture
var mask: ImageTexture
var projection := ShaderMaterial.new()
var capture: SubViewport
var current := -1
var elapsed := 0.
var exiting := false
var departure
var running := false
var cropped := false
var pointer := Vector2.ZERO
var parts: Array

# Each worker owns its Images. Textures and scene nodes stay on the render client.
class Frame:
	var art: Image
	var plate: Image
	var task: int
	var ok := false

	func decode(jpeg: PackedByteArray, coords: PackedByteArray):
		if not jpeg.is_empty():
			art = Image.new()
			if art.load_jpg_from_buffer(jpeg) != OK: return
			art.convert(Image.FORMAT_RGBA8)
		if not coords.is_empty():
			plate = Image.new()
			if plate.load_png_from_buffer(coords) != OK: return
		ok = true

const AHEAD := 5
var queue := {}

func request(f: int):
	if queue.has(f): return
	var frame := f if f<CODA+86 else CODA+32+(f-CODA-32)%54
	var offset := frame+mini(27,frame)+clampi(frame-159,0,30)
	var coords := PackedByteArray()
	if marquee:
		# 243 intro + 96 loop slots, then the live arena and enemy maps.
		if f < 51: coords = stream.call(339+f)
		elif f >= 154 and f < 200: coords = stream.call(390+f-154)
	elif lord:
		if f < 19: coords = stream.call(588+f)
		elif f >= 302 and f < 344: coords = stream.call(607+f-302)
	elif frame<13 or (frame>=159 and frame<189): coords = stream.call(offset+1)
	# Loop JPEG slots 304 and 319 are reserved for the Astra gaze compositor.
	var jpeg := PackedByteArray()
	if lord and f < lord_intro: jpeg = stream.call(f)
	elif not lord and f < 240: jpeg = stream.call(offset)
	var item := Frame.new()
	queue[f] = item
	if coords.is_empty() and jpeg.is_empty():
		item.ok = true
		item.task = -1
	else:
		item.task = WorkerThreadPool.add_task(item.decode.bind(jpeg,coords))

func discard():
	for item in queue.values():
		if item.task >= 0: WorkerThreadPool.wait_for_task_completion(item.task)
	queue.clear()

func _exit_tree():
	discard()

func png(n: int, mipmaps := false) -> Image:
	var im := Image.new()
	if im.load_png_from_buffer(stream.call(n)) != OK: return null
	if mipmaps: im.generate_mipmaps()
	return im

func prepare(read_frame: Callable, movie: Callable, poster: GDScript, eye: GDScript, foil: String, project: String,
		outro: GDScript, fold: String, main_wav: PackedByteArray, exit_wav: PackedByteArray, daybreak: bool, intro: int = 420) -> bool:
	lord = daybreak
	lord_intro = intro
	marquee = lord and intro == 243
	poster_start = 391 if lord else CODA
	if marquee: poster_start = 230
	stream = read_frame
	video = movie
	for i in AHEAD: request(i)
	layer = 115
	process_mode = Node.PROCESS_MODE_ALWAYS
	background.color = Color.BLACK
	background.mouse_filter = Control.MOUSE_FILTER_STOP
	add_child(background)
	picture.centered = false
	picture.scale = Vector2.ONE * (1280./1920.)
	add_child(picture)
	panel = poster.new()
	add_child(panel)
	panel.visible = false
	var foil_shader := Shader.new()
	foil_shader.code = foil
	if lord:
		panel.setup(foil_shader)
	else:
		panel.setup(foil_shader,ImageTexture.create_from_image(png(351,true)),ImageTexture.create_from_image(png(352,true)))
		var samples: Array[PackedByteArray] = []
		samples.resize(55)
		for n in [39,54]: samples[n] = stream.call(265+n)
		gaze = eye.new(samples)
	projection.shader = Shader.new()
	projection.shader.code = project
	if marquee: projection.set_shader_parameter("marquee",true)
	var song := AudioStreamWAV.load_from_buffer(main_wav)
	var tail := AudioStreamWAV.load_from_buffer(exit_wav)
	if song == null or tail == null: return false
	var effect := Shader.new()
	effect.code = fold
	departure = outro.new()
	add_child(departure)
	departure.setup(song,tail,effect)
	departure.score.bus = &"SFX"
	departure.answer.bus = &"SFX"
	return true

func begin(stats: Array, face: Texture2D, english: bool, layers: Array) -> bool:
	if not expose(0): return false
	var arena := get_viewport().get_texture().get_image()
	if arena == null or arena.is_empty(): return false
	projection.set_shader_parameter("arena",ImageTexture.create_from_image(arena))
	panel.english = english
	panel.result = stats
	if face is AtlasTexture: face = ImageTexture.create_from_image(face.get_image())
	panel.shader.set_shader_parameter("art",face)
	parts = layers
	resize()
	pointer = get_viewport().get_mouse_position()
	departure.reset()
	running = true
	return true

func pose() -> bool:
	# Only a new SpineSprite is drawn here. The enemy's game node is untouched.
	capture = SubViewport.new()
	capture.size = Vector2i(512,512)
	capture.transparent_bg = true
	capture.disable_3d = true
	capture.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(capture)
	for part in parts:
		var actor = ClassDB.instantiate("SpineSprite")
		if actor == null: return false
		capture.add_child(actor)
		actor.set_skeleton_data_res(part[0])
		if part[1] != null:
			actor.get_skeleton().set_skin(part[1])
			actor.get_skeleton().set_slots_to_setup_pose()
		actor.transform = part[2]
		if part[3] != "":
			actor.get_animation_state().set_animation(part[3],true,0)
	parts.clear()
	return true

func resize():
	var view := get_viewport().get_visible_rect().size
	var k := minf(view.x/1280.,view.y/720.)
	var origin := .5*(view-Vector2(1280,720)*k)
	transform = Transform2D(0.,Vector2.ONE*k,0.,origin)
	background.position = -origin/k
	background.size = view/k

func develop():
	var im := capture.get_texture().get_image()
	if im == null or im.is_empty(): return false
	# Remove the translucent contact shadow before measuring the silhouette.
	im.convert(Image.FORMAT_RGBA8)
	var pixels := im.get_data()
	for i in range(3,pixels.size(),4):
		if pixels[i]<161: pixels[i]=0
	im.set_data(512,512,false,Image.FORMAT_RGBA8,pixels)
	var area := im.get_used_rect()
	if area.size.x < 8 or area.size.y < 8: return false
	var side := maxi(area.size.x,area.size.y)
	var pad := ceili(side*.06)
	var square := Image.create_empty(side+2*pad,side+2*pad,false,im.get_format())
	square.blit_rect(im,area,(square.get_size()-area.size)/2)
	projection.set_shader_parameter("subject",ImageTexture.create_from_image(square))
	print("[GPTRegent] execution silhouette ",area)
	capture.queue_free()
	cropped = true
	return true

func expose(f: int) -> bool:
	for n in queue.keys():
		if n<f:
			if queue[n].task >= 0: WorkerThreadPool.wait_for_task_completion(queue[n].task)
			queue.erase(n)
	for n in range(f,f+AHEAD+1): request(n)
	var item: Frame = queue[f]
	queue.erase(f)
	if item.task >= 0: WorkerThreadPool.wait_for_task_completion(item.task)
	if not item.ok: return false
	var frame: Variant = item.art
	if frame == null: frame = video.call(f)
	if frame == null: return false
	var hold: bool = not lord and f >= CODA and panel.hold_eyes(f-CODA)
	if frame is Texture2D and not hold:
		picture.texture = frame
	else:
		var im: Image = frame.get_image() if frame is Texture2D else frame
		if im == null: return false
		if hold: gaze.apply(im)
		if film == null: film = ImageTexture.create_from_image(im)
		else: film.update(im)
		if picture.texture != film: picture.texture = film
	if item.plate != null:
		var coords := item.plate
		if mask == null or mask.get_size() != Vector2(coords.get_size()) or mask.get_format() != coords.get_format():
			mask = ImageTexture.create_from_image(coords)
			projection.set_shader_parameter("plate",mask)
		else: mask.update(coords)
		projection.set_shader_parameter("exposure",f)
		picture.material = projection
	else:
		picture.material = null
	current = f
	return true

func _input(event):
	if not running: return
	if event is InputEventMouseMotion:
		pointer = event.position
		return
	if event is InputEventJoypadMotion: return
	get_viewport().set_input_as_handled()
	if exiting or elapsed < .35: return
	if event is InputEventKey and event.pressed and not event.echo and event.keycode in [KEY_ESCAPE,KEY_ENTER,KEY_SPACE]:
		exiting = true
	elif event is InputEventJoypadButton and event.pressed and event.button_index in [JOY_BUTTON_A,JOY_BUTTON_B]:
		exiting = true
	elif event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		exiting = true

func _process(dt):
	if not running: return
	resize()
	# The first delta may include the time spent capturing the arena before frame 0.
	elapsed += minf(dt,1./FPS) if current<12 else dt
	if exiting or elapsed >= (30.0 if lord else 22.0):
		exiting = true
		if departure.phase < 0.:
			# Let the last quarter-second ring out after input and music return.
			var tail: AudioStreamPlayer = departure.answer
			tail.reparent(get_tree().root,false)
			tail.process_mode = Node.PROCESS_MODE_ALWAYS
			get_tree().create_timer(2.).timeout.connect(tail.queue_free)
			departure.begin(panel,panel.visible)
		else:
			departure.step(dt,panel,picture)
			if departure.phase >= departure.COVER: background.hide()
			if departure.phase >= departure.TOTAL:
				running = false
				print("[GPTRegent] execution complete ",current)
				queue_free()
		return
	var f := floori(elapsed*FPS)
	# The enemy is first visible at F159. Stay out of the opening wipe.
	if not cropped and f>=32:
		if capture==null:
			if not pose():
				queue_free()
				return
		elif f>=36 and not develop() and f>=56:
			push_warning("[GPTRegent] empty execution silhouette")
			queue_free()
			return
	if f != current and not expose(f):
		push_warning("[GPTRegent] bad execution frame ",f)
		queue_free()
		return
	if f>=poster_start:
		panel.visible = true
		panel.timer = elapsed-poster_start/float(FPS)
		panel.advance(dt,transform.affine_inverse()*pointer)
