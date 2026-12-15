extends RefCounted
## Six exposures in flight at most. File reads and decoding are private to
## each job. Updating textures and changing materials belongs to the main thread.
const AHEAD := 5
var masks := {}
var turn := 0
var loop := 0
var impact := 0
var arrival := 0
var last := -1
var picture: ImageTexture
var field: ImageTexture
var source := ""
var folder := ""
var errors := PackedStringArray()
var queue := {}
var indexed := preload("res://indexed.gd").new()
var packed := false

class Exposure extends RefCounted:
	var art := Image.new()
	var map: Image
	var task := -1
	var error := ""

	func develop_blob(rgb: PackedByteArray, mask: PackedByteArray, mapped: bool, n: int) -> void:
		var status: Error
		if rgb.size() > 12 and rgb.decode_u32(0) == 0x46464952 and rgb.decode_u32(8) == 0x50424557:
			status = art.load_webp_from_buffer(rgb)
		else:
			status = art.load_jpg_from_buffer(rgb)
		if status != OK:
			error = "Picture #"+str(n)
			return
		if not mapped: return
		map = Image.new()
		if map.load_png_from_buffer(mask) != OK:
			error = "Map #"+str(n)
			return
		map.convert(Image.FORMAT_RGBA8)

	func develop(rgb: String, mask: String) -> void:
		if art.load_jpg_from_buffer(FileAccess.get_file_as_bytes(rgb)) != OK:
			error = rgb
			return
		if mask.is_empty(): return
		map = Image.new()
		if map.load_png_from_buffer(FileAccess.get_file_as_bytes(mask)) != OK:
			error = mask
			return
		map.convert(Image.FORMAT_RGBA8)

func check(path: String, count: int) -> void:
	folder = path
	var files := DirAccess.get_files_at(path)
	for i in count:
		var name := "%03d.jpg" % i
		if not name in files: errors.append(path.path_join(name))

func trial(path: String, pose: String) -> void:
	turn = 36 if pose.begins_with("daylight") else 0
	loop = 72 if turn > 0 else 55
	source = path
	check(path.path_join("v017/choices/%s/frames" % pose), turn+loop)

func index(k: int) -> int:
	var period := arrival+turn
	return k if k < period else period+posmod(k-period,loop)

func load_reel(path: String) -> void:
	source = path
	var file := path.path_join("reel.json")
	if not FileAccess.file_exists(file):
		errors.append(file)
		return
	var manifest: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(file))
	impact = int(manifest.impact)
	arrival = int(manifest.arrival)
	loop = int(manifest.loop)
	turn = int(manifest.turn)
	if int(manifest.count) != arrival + turn + loop or loop < 1 or int(manifest.fps) != 24:
		errors.append(file)
		return
	packed = manifest.has("stream")
	if packed:
		if not indexed.prepare(path,manifest):
			errors.append(indexed.why)
			return
		for key in manifest.maps: masks[int(key)] = int(manifest.maps[key])
		return
	check(path.path_join("rgb"),int(manifest.count))
	var maps := DirAccess.get_files_at(path.path_join("map"))
	for key in manifest.maps:
		var n := int(key)
		var name := "%03d.png" % n
		if not name in maps: errors.append(path.path_join("map").path_join(name))
		masks[n] = int(manifest.maps[key])

func discard() -> void:
	for item in queue.values(): WorkerThreadPool.wait_for_task_completion(item.task)
	queue.clear()

func request(k: int) -> void:
	if queue.has(k): return
	var n := index(k)
	var job := Exposure.new()
	queue[k] = job
	if packed:
		var image: PackedByteArray = indexed.read_blob(indexed.video[n])
		var field_data: PackedByteArray = indexed.read_blob(indexed.mask[n])
		job.task = WorkerThreadPool.add_task(job.develop_blob.bind(image,field_data,masks.has(n),n))
	else:
		var rgb := folder.path_join("%03d.jpg" % n)
		var mask := source.path_join("map/%03d.png" % n) if masks.has(n) else ""
		job.task = WorkerThreadPool.add_task(job.develop.bind(rgb,mask))

func prepare(k: int) -> void:
	for old in queue.keys():
		if old >= k and old <= k+AHEAD: continue
		WorkerThreadPool.wait_for_task_completion(queue[old].task)
		queue.erase(old)
	for i in range(k,k+AHEAD+1): request(i)

func update_or_make(tex: ImageTexture, data: Image) -> ImageTexture:
	if tex == null or tex.get_size() != Vector2(data.get_size()) or tex.get_format() != data.get_format():
		return ImageTexture.create_from_image(data)
	tex.update(data)
	return tex

func decode(k: int) -> ImageTexture:
	if k == last: return picture
	prepare(k)
	var job: Exposure = queue[k]
	WorkerThreadPool.wait_for_task_completion(job.task)
	queue.erase(k)
	if not job.error.is_empty():
		errors.append(job.error)
		push_error("Cannot decode "+job.error)
		return null
	picture = update_or_make(picture,job.art)
	if job.map: field = update_or_make(field,job.map)
	last = k
	return picture

func project(projection: ShaderMaterial, k: int) -> void:
	var n := index(k)
	if masks.has(n): projection.set_shader_parameter("field", field)
	projection.set_shader_parameter("pass_kind", masks.get(n,0))
