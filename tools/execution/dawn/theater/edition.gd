extends Node2D
## A live print. All dimensions are logical points on a 1280 x 720 stage.
const PAPER := Color("fff4db")
const GOLD := Color("f6c778")
const INK := Color("15112f")
const MUTED := Color("63422d")
const REST := Vector2(385, 351)
const UP := Vector2(274, 361)
const LARGE := 503.0
const SMALL := 300.0
const STAR := Vector2(539, 605)
const CYCLE := TAU / 6.
const FOIL = preload("res://folio.gdshader")

var type_layer := Node2D.new()
var card := ColorRect.new()
var foil := ShaderMaterial.new()
var yahei := SystemFont.new()
var song := SystemFont.new()
var book := SystemFont.new()
var number := SystemFont.new()
var result := {}
var stats: Array = []
var english := false
var day := false
var age := 0.0
var hover := false
var zoom := 0.0
var steer := Vector2.ZERO
var height := 0.0
var center := REST
var launch := 0.0
var angle := Vector2.ZERO
var seal := 0
var engraving := preload("res://engraving.gd").new()

func prepare(die: Texture2D, leaf: Texture2D) -> void:
	engraving.setup(self)
	yahei.font_names = PackedStringArray(["Microsoft YaHei", "Noto Sans CJK SC"])
	yahei.font_weight = 500
	song.font_names = PackedStringArray(["Noto Serif SC", "Source Han Serif SC", "SimSun", "Georgia"])
	song.font_weight = 650
	book.font_names = PackedStringArray(["Georgia", "Times New Roman"])
	number.font_names = PackedStringArray(["Times New Roman", "Georgia"])
	number.font_weight = 500
	type_layer.draw.connect(write)
	add_child(type_layer)
	foil.shader = FOIL
	foil.set_shader_parameter("ink", die)
	foil.set_shader_parameter("foil", leaf)
	card.material = foil
	card.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(card)

func select(data: Dictionary, illustration: Texture2D) -> void:
	result = data
	bind_play([data.zh, data.en, data.damage, data.hits, data.overkill, data.turn], illustration)

# The title arrives already localized in slot 0. Slot 1 is reserved for a second
# label in the standalone booth. Keep the same Array while the play resolves.
func bind_play(live: Array, illustration: Texture2D) -> bool:
	if live.size() != 6 or illustration == null or str(live[0]).is_empty(): return false
	for i in range(2, 6):
		if typeof(live[i]) != TYPE_INT or int(live[i]) < 0: return false
	if illustration is AtlasTexture:
		var full := illustration.get_image()
		if full == null or full.is_empty(): return false
		full.generate_mipmaps()
		illustration = ImageTexture.create_from_image(full)
	stats = live
	foil.set_shader_parameter("art", illustration)
	type_layer.queue_redraw()
	return true

func card_name() -> String:
	return str(stats[1] if english and str(stats[1]) != "" else stats[0])

func reset() -> void:
	zoom = 0.0
	age = 0.0
	hover = false
	steer = Vector2.ZERO
	card.scale = Vector2.ONE
	modulate = Color.WHITE
	show()

func advance(local: float, dt: float, pointer: Vector2) -> void:
	age = local
	var f := local * 24.
	var phi := fposmod(local,6.) * CYCLE
	var dock := REST + Vector2(0, 3.5 * sin(phi * 2.))
	var near := (pointer - dock).rotated(-.071).abs() / SMALL
	var over := (pointer - UP).abs() / LARGE
	hover = f > 35. and ((near.x < .39 and near.y < .52) or (hover and over.x < .418 and over.y < .535))
	zoom = move_toward(zoom, 1. if hover else 0., dt * 4.65)
	var m := smoothstep(0., 1., zoom)
	var travel := smoothstep(22., 35., f)
	launch = travel
	var path := STAR.lerp(dock, 1.-pow(1.-travel, 2.))
	path.y -= 69. * sin(PI * travel)
	center = path.lerp(UP, m)
	height = lerpf(SMALL, LARGE, m) * travel * (1.+.134*sin(PI * travel))
	var aim := ((pointer - UP) / (Vector2(.36,.5) * LARGE)).clamp(-Vector2.ONE, Vector2.ONE)
	steer = steer.lerp(aim, 1.-exp(-dt * 15.))
	var idle := Vector2(.186+.115*sin(phi*2.-.58), .053+.071*cos(phi+.45))
	angle = idle.lerp(Vector2(-steer.x*.46, steer.y*.423), m)
	angle.x -= 1.486 * (1.-travel)
	card.visible = height > 1.
	card.size = Vector2.ONE * height * 1.45
	card.pivot_offset = card.size * .5
	card.position = center - card.pivot_offset
	card.rotation = (.076+.013*sin(phi*2.-.69)) * (1.-m) - .79*(1.-travel)
	foil.set_shader_parameter("tilt", angle)
	foil.set_shader_parameter("phase", phi)
	foil.set_shader_parameter("reveal", travel)
	type_layer.queue_redraw()

func line(a: Vector2, b: Vector2, col: Color, width := 1.3) -> void:
	type_layer.draw_line(a, b, col, width, true)

func star(at: Vector2, r: float, col: Color, turn := 0., aspect := 1.) -> void:
	if r < .6: return
	var points := PackedVector2Array()
	for i in 8:
		var arm := (Vector2.from_angle(PI*i/4.) * Vector2(1., aspect)).rotated(turn)
		points.append(at + arm * r * (1. if i%2==0 else .232))
	type_layer.draw_colored_polygon(points, col)

func lettering(at: Vector2, s: String, pt: int, col: Color, face: Font, tracking := 0.) -> float:
	var x := at.x
	for ch in s:
		type_layer.draw_string(face, Vector2(x, at.y), ch, HORIZONTAL_ALIGNMENT_LEFT, -1, pt, col)
		x += face.get_string_size(ch, HORIZONTAL_ALIGNMENT_LEFT, -1, pt).x + tracking
	return x - tracking

func fitted(at: Vector2, s: String, pt: int, col: Color, face: Font, width: float, tracking := 0.) -> void:
	var chars := maxi(s.length()-1, 0)
	var size := pt
	while size > 16 and face.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x + tracking*chars > width:
		size -= 1
	var w := 0.
	for ch in s: w += face.get_string_size(ch, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x
	var squeeze := minf(1., width/maxf(1., w + tracking*chars))
	type_layer.draw_set_transform(at, 0., Vector2(squeeze, 1.))
	lettering(Vector2.ZERO, s, size, col, face, tracking)
	type_layer.draw_set_transform(Vector2.ZERO)

func ornament(at: Vector2, color: Color) -> void:
	var a := .5 * age * CYCLE
	type_layer.draw_arc(at, 15., a, a+TAU, 96, color, 1.1, true)
	for i in 2:
		var phase := i*PI + a
		type_layer.draw_arc(at, 19.5, phase+.52, phase+PI-.35, 32, color, 1., true)
		star(at+Vector2.from_angle(phase)*19.5, 3.7, color, phase)
	star(at, 10.4, color, -.23, 1.7)
	star(at, 4., PAPER if day else INK, -.23, 1.7)

func write() -> void:
	if stats.is_empty() or age < .73: return
	var f := age*24.
	var fade := 1.-smoothstep(.04,.84,zoom)
	var halo := smoothstep(20.,24.,f) * (1.-smoothstep(24.,32.,f))
	if halo > 0.:
		star(center, 71. * halo, Color(GOLD, .81), -age, 1.6)
		star(center, 50. * halo, PAPER, -age, 1.6)
	if fade > 0.:
		var a := smoothstep(19.,32.,f) * fade
		var pen := INK if day else PAPER
		var accent := MUTED if day else GOLD
		var c := Color(accent,a)
		var dy := 13.*(1.-a)
		ornament(Vector2(88,79+dy), c)
		var heading := "FINISH" if english else "斩杀"
		var x := lettering(Vector2(121,86+dy), heading, 18 if english else 21, c, book if english else song, 5.5)
		var limit := lerpf(x+26.,436.,a)
		if seal == 0:
			line(Vector2(x+18.,79+dy), Vector2(limit,79+dy), c, 1.)
			star(Vector2(limit+3.,79+dy), 5., c)
		else:
			engraving.draw(seal,Vector2(x+18.,79+dy),f,c,PAPER if day else INK,pen)
		var title := card_name()
		var rise := smoothstep(22.,34.,f)*fade
		fitted(Vector2(64,164.+(1.-rise)*18.), title, 52 if english else 57, Color(pen,rise), book if english else song, 453., .1 if english else 2.5)
		var hits := int(stats[3])
		var labels := ["Damage", "Overkill", "Turn"] if english else ["伤害", "溢出", "回合"]
		if hits > 1:
			labels[0] = "Total · %d hits" % hits if english else "总伤害 · %d 段" % hits
		var values := [int(stats[2]), int(stats[4]), int(stats[5])]
		var baselines := [234.,375.,464.]
		for i in 3:
			var step := smoothstep(27.+3.*i, 39.+3.*i, f)
			var opacity := step * fade
			if opacity <= .001: continue
			var loc := Vector2(69, baselines[i]+(1.-step)*18.)
			fitted(loc, labels[i], 19, Color(accent,opacity), book if english else yahei, 162., 1. if english else 2.5)
			var up := roundi(values[i] * (1.-pow(1.-step, 2.5)))
			fitted(loc+Vector2(-2,73 if i==0 else 47), str(up), 78 if i==0 else 49, Color(pen,opacity), number, 159.)
			if i==0:
				line(Vector2(69,334), Vector2(226,334), Color(accent,opacity*.56), 1.)
				star(Vector2(69,334), 4., Color(accent,opacity))
	if f >= 42.:
		var strength := smoothstep(42.,55.,f) * (.87+.118*sin(age*3.*CYCLE))
		var move := smoothstep(.19,.8,zoom)
		if move < 1.: hint_at(Vector2(68,588), strength*(1.-move), day)
		if move > 0.:
			type_layer.draw_set_transform(Vector2(64.*(1.-move),0))
			type_layer.draw_colored_polygon(PackedVector2Array([Vector2(1030,701),Vector2(1056,653),Vector2(1280,653),Vector2(1280,701)]), Color(INK,.92*move))
			line(Vector2(1056,653),Vector2(1280,653),Color(GOLD,.88*move))
			hint_at(Vector2(1083,684),strength*move,false)
			type_layer.draw_set_transform(Vector2.ZERO)

func hint_at(at: Vector2, strength: float, light: bool) -> void:
	var col := Color(INK if light else PAPER, strength)
	var star_col := Color(MUTED if light else GOLD, strength)
	star(at+Vector2(6.,-6.), 10., star_col, .12*sin(age*2.*CYCLE), 1.2)
	var end := lettering(at+Vector2(28.,0.), "Continue" if english else "点击继续", 20 if english else 18, col, book if english else yahei, 1.5)
	line(Vector2(end+11.,at.y-6.), Vector2(end+41.,at.y-6.), star_col)
	line(Vector2(end+33.,at.y-12.), Vector2(end+41.,at.y-6.), star_col)
