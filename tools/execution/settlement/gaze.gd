extends RefCounted

# The two lashes pass behind different locks in zephyr. Use the clear view
# of each eye from the same stabilized take, feathering inside the hairline.
const ORIGIN := Vector2i(1024,284)
const AREA := Rect2i(34,98,300,85)
var eyes: Image

func _init(frames: Array[PackedByteArray]):
	var left := crop(frames[39])
	var right := crop(frames[54])
	eyes = Image.create_empty(AREA.size.x, AREA.size.y, false, Image.FORMAT_RGBA8)
	for j in AREA.size.y:
		for i in AREA.size.x:
			var x := i + AREA.position.x
			var y := j + AREA.position.y
			var a: float
			var c: Color
			if x < 200:
				c = left.get_pixel(i,j)
				# Taper away from the fringe at the inner corner.
				var end := minf(184., 167.+(y-112.)*.56)
				var start := 42.+maxf(0.,absf(y-142.)-8.)*1.24
				a = smoothstep(start,start+9.,x)*(1.-smoothstep(end-8.,end,x))
				a *= smoothstep(100.,113.,y)*(1.-smoothstep(163.,181.,y))
			else:
				c = right.get_pixel(i,j)
				var start := maxf(232., 247.-(y-113.)*.56)
				# Match the outer lash to the shaded temple as the pale
				# lock swings clear of the eye.
				c = c.lerp(left.get_pixel(i,j),smoothstep(281.,291.,x))
				var end := 322.-maxf(0.,absf(y-141.)-7.)*1.28
				a = smoothstep(start,start+5.,x)*(1.-smoothstep(end-8.,end,x))
				a *= smoothstep(102.,114.,y)*(1.-smoothstep(162.,171.,y))
			c.a = a
			eyes.set_pixel(i,j,c)

func crop(bytes: PackedByteArray) -> Image:
	var pic := Image.new()
	var err := pic.load_jpg_from_buffer(bytes)
	assert(err == OK and pic.get_size() == Vector2i(1920,1080))
	return pic.get_region(Rect2i(ORIGIN+AREA.position,AREA.size))

func apply(pic: Image):
	var region := pic.get_region(Rect2i(ORIGIN+AREA.position,AREA.size))
	var rect := Rect2i(Vector2i.ZERO,AREA.size)
	region.convert(Image.FORMAT_RGBA8)
	region.blend_rect(eyes,rect,Vector2i.ZERO)
	region.convert(pic.get_format())
	pic.blit_rect(region,rect,ORIGIN+AREA.position)
