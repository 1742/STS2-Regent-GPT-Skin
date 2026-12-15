extends RefCounted
## Little-endian lengths followed by raw image records. All offsets are
## relative to the zero byte of this one file. Only the main thread seeks.
var seq: FileAccess
var bytes := PackedInt64Array()
var count := PackedInt32Array()
var video := PackedInt32Array()
var mask := PackedInt32Array()
var die := -1
var leaf := -1
var why := ""

func fail(reason: String) -> bool:
	why = reason
	close()
	return false

func prepare(path: String, info: Dictionary) -> bool:
	var meta: Dictionary = info.stream
	var n := int(info.count)
	var k: int = n + info.maps.size() + 2
	if meta.filename != "lord.bin" or int(meta.chunks) != k or n < 1 or n > 4096:
		return fail("Invalid header")
	seq = FileAccess.open(path.path_join("lord.bin"), FileAccess.READ)
	if not seq: return fail("Missing indexed reel")
	var size := seq.get_length()
	if int(meta.size) != size or size <= 4*k: return fail("Incorrect reel size")
	var pos := 4*k
	for j in k:
		var chunk := seq.get_32()
		if chunk < 8 or chunk > 33554432 or pos + chunk > size: return fail("Invalid record "+str(j))
		bytes.append(pos)
		count.append(chunk)
		pos += chunk
	if pos != size: return fail("Trailing bytes")
	var cur := 0
	for i in n:
		video.append(cur)
		cur += 1
		if info.maps.has(str(i)):
			mask.append(cur)
			cur += 1
		else:
			mask.append(-1)
	if cur != k-2: return fail("Bad frame map")
	die = cur
	leaf = cur+1
	return true

func read_blob(id: int) -> PackedByteArray:
	if id < 0 or id >= count.size(): return PackedByteArray()
	if seq.get_position() != bytes[id]: seq.seek(bytes[id])
	return seq.get_buffer(count[id])

func printing_plate(id: int) -> Texture2D:
	var image := Image.new()
	if image.load_png_from_buffer(read_blob(id)) != OK:
		push_error("Invalid decoration "+str(id))
		return null
	image.generate_mipmaps()
	return ImageTexture.create_from_image(image)

func close() -> void:
	if seq: seq.close()
	seq = null
