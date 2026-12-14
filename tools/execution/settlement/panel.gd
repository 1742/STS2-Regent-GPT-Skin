extends Node2D

# Shared by the standalone review and the game's victory layer.
const INK = Color("16102e")
const PAPER = Color("fff8e7")
const GOLD = Color("ffc366")
const VIOLET = Color("5844bb")
var card: ColorRect
var shader: ShaderMaterial
var overlay: Node2D
var sans := SystemFont.new()
var serif := SystemFont.new()
var timer := 0.0
var fade := 0.0
var leaving := false
var corner := false
var layout := 0.0
var hovering := false
var zoom := 0.0
var gaze := Vector2.ZERO
var center := Vector2.ZERO
var height := 0.0
var help := false
var result: Array
var english := false

func setup(foil_shader: Shader, ink: Texture2D, foil: Texture2D):
	sans.font_names = PackedStringArray(["Microsoft YaHei", "Noto Sans CJK SC"])
	sans.font_weight = 700
	serif.font_names = PackedStringArray(["Times New Roman", "Georgia"])
	serif.font_weight = 700
	overlay = Node2D.new()
	add_child(overlay)
	overlay.draw.connect(draw_result)
	card = ColorRect.new()
	card.mouse_filter = Control.MOUSE_FILTER_IGNORE
	shader = ShaderMaterial.new()
	shader.shader = foil_shader
	shader.set_shader_parameter("ink", ink)
	shader.set_shader_parameter("foil", foil)
	card.material = shader
	add_child(card)

func active_version() -> int:
	return 3

func hold_eyes(f: int) -> bool:
	if active_version() != 3 or f < 32: return false
	var local := (f-32)%54
	# Every five laps, blink on laps 2 and 4. Only the eyelids change.
	@warning_ignore("integer_division")
	var lap := ((f-32)/54)%5
	return lap != 1 and lap != 3 and local >= 8 and local <= 21

func advance(dt: float, pointer: Vector2):
	layout = move_toward(layout,1. if corner else 0.,dt*2.65)
	var blend := smoothstep(0.,1.,layout)
	var dock := Vector2(1090,216).lerp(Vector2(1153,537),blend)
	dock.y += 3.6*sin(timer*2.5)
	var small := lerpf(199.,207.,blend)
	var up := Vector2(1069,371)
	var big := 449.
	var resting := (pointer-dock).abs()/small
	var inspecting := (pointer-up).abs()/big
	var near := resting.x < .39 and resting.y < .52
	var over := inspecting.x < .39 and inspecting.y < .53
	hovering = timer > 1.41 and not leaving and not help and (near or (hovering and over))
	zoom = move_toward(zoom,1. if hovering else 0.,dt*4.6)
	var e := smoothstep(0.,1.,zoom)
	var appear := smoothstep(.82,1.39,timer)
	var travel := 1.-pow(1.-appear,2.)
	center = Vector2(1113,308).lerp(dock,travel).lerp(up,e)
	height = lerpf(small,big,e)*travel*(1.+.046*sin(appear*PI))
	var wanted := ((pointer-up)/(Vector2(.36,.5)*big)).clamp(Vector2(-1,-1),Vector2.ONE)
	gaze = gaze.lerp(wanted,1.-exp(-dt*13.))
	var tilt := Vector2(-.26+.105*sin(timer*1.74),.11*cos(timer*1.33)).lerp(Vector2(-gaze.x*.42,gaze.y*.36),e)
	tilt.x += .97*(1.-travel)
	card.visible = appear > 0.
	card.size = Vector2.ONE*height*1.45
	card.pivot_offset = card.size*.5
	card.position = center-card.pivot_offset
	card.rotation = lerpf(-.102,.113,blend)*(1.-e)+.43*(1.-travel)
	shader.set_shader_parameter("seconds",timer)
	shader.set_shader_parameter("tilt",tilt)
	shader.set_shader_parameter("reveal",appear)
	modulate = Color(Color.WHITE,1.-smoothstep(0.,1.,fade))
	overlay.queue_redraw()

func polygon(points: Array, color: Color):
	overlay.draw_colored_polygon(PackedVector2Array(points),color)
	overlay.draw_polyline(PackedVector2Array(points+[points[0]]),color,1.,true)

func line(a: Vector2,b: Vector2,color: Color,width=1.5):
	overlay.draw_line(a,b,color,width,true)

func star(at: Vector2, radius: float, color: Color, angle:=0.):
	if radius < .65: return
	var points := PackedVector2Array()
	for i in 8:
		points.append(at + Vector2.from_angle(angle+PI*i/4.)*radius*(1. if i%2==0 else .225))
	overlay.draw_colored_polygon(points,color)

func text(at: Vector2, value: String, size: int, color: Color, face: Font=sans):
	overlay.draw_string(face,at,value,HORIZONTAL_ALIGNMENT_LEFT,-1,size,color)

func draw_result():
	var s = result
	var k := timer*24.
	var appear := smoothstep(17.,31.,k)
	if appear <= 0.: return
	# The first glint comes off the thumb; two glints linger outside the frame.
	var light := smoothstep(17.,21.,k)*(1.-smoothstep(21.,29.,k))
	if light > 0.:
		var pt := Vector2(1125,314).lerp(center,smoothstep(18.,24.,k))
		star(pt,light*54.,Color(GOLD,light),.7*timer)
		star(pt,light*37.,PAPER)
	for i in 2:
		var pulse := pow(.5+.5*sin(3.8*timer+i*PI),4.) * (1.-zoom)*smoothstep(27.,36.,k)
		var pt := center + Vector2(-.47,.21).rotated(i*PI)*height
		star(pt,10.*pulse,Color(GOLD,pulse))
		star(pt,6.*pulse,PAPER)
	# Match the rising diagonal of the background and leave space for live titles.
	overlay.draw_set_transform(Vector2(-508*(1.-appear),571+124*(1.-appear)),-.253)
	for layer in [[435,60,VIOLET],[424,53,PAPER],[418,48,INK]]:
		var w = layer[0]
		var h = layer[1]
		polygon([Vector2(-80,-h),Vector2(w,-h),Vector2(w-68,h),Vector2(-80,h)],layer[2])
	polygon([Vector2(72,-48),Vector2(101,-85),Vector2(216,-85),Vector2(188,-48)],GOLD)
	text(Vector2(113,-56),"FINISH" if english else "斩  杀",20 if english else 24,INK)
	for i in 7:
		var x := 209+18*i
		polygon([Vector2(x,-58),Vector2(x+15,-78),Vector2(x+23,-78),Vector2(x+8,-58)],GOLD if i==6 else PAPER)
	var at := Vector2(54,0)
	overlay.draw_arc(at,24,0,TAU,80,PAPER,1.6,true)
	star(at,29,GOLD,.785+timer*.27)
	star(at,40,PAPER,timer*.27)
	overlay.draw_circle(at,5,GOLD)
	line(Vector2(100,-26),Vector2(100,26),GOLD)
	var title: String = s[0]
	var font_size := 47
	while sans.get_string_size(title,HORIZONTAL_ALIGNMENT_LEFT,-1,font_size).x > 226 and font_size > 18: font_size-=1
	var space := minf(10.,(225.-sans.get_string_size(title,HORIZONTAL_ALIGNMENT_LEFT,-1,font_size).x)/maxi(1,title.length()-1))
	var pen := 120.
	if space < 0.:
		overlay.draw_set_transform(Vector2(-508*(1.-appear),571+124*(1.-appear))+Vector2(pen,0).rotated(-.253),-.253,Vector2(225./sans.get_string_size(title,HORIZONTAL_ALIGNMENT_LEFT,-1,font_size).x,1.))
		text(Vector2(0,font_size*.38),title,font_size,PAPER)
		overlay.draw_set_transform(Vector2(-508*(1.-appear),571+124*(1.-appear)),-.253)
		title = ""
	for ch in title:
		text(Vector2(pen,font_size*.38),ch,font_size,GOLD if ch=="+" else PAPER)
		pen+=sans.get_string_size(ch,HORIZONTAL_ALIGNMENT_LEFT,-1,font_size).x+space
	star(Vector2(378,-29),9,GOLD)
	line(Vector2(202,65),Vector2(334,65),GOLD,2.)
	star(Vector2(336,65),10,PAPER)
	overlay.draw_set_transform(Vector2.ZERO)
	var u := smoothstep(25.,36.,k)
	overlay.draw_set_transform(Vector2(-490*(1.-u),0))
	polygon([Vector2(0,647),Vector2(488,647),Vector2(445,720),Vector2(0,720)],INK)
	line(Vector2(0,647),Vector2(488,647),GOLD,3.)
	for i in 3:
		var x := 31+i*151
		var count := smoothstep(28+i*2,39+i*2,k)
		var n := roundi(s[[2,4,5][i]]*count)
		if i>0: line(Vector2(x-10,662),Vector2(x-22,703),VIOLET,2.)
		text(Vector2(x,675),["DMG","OVER","TURN"][i] if english else ["伤害","溢出","回合"][i],16,GOLD)
		var hits := " ×%d" % s[3] if s[3]>1 else ""
		text(Vector2(x,697),[hits,"",""][i] if english else ["DMG"+hits,"OVER","TURN"][i],12,PAPER,serif)
		text(Vector2(x+55,696),str(n),35,PAPER,serif)
	overlay.draw_set_transform(Vector2.ZERO)
	if timer > 1.45:
		var alpha := .84+.14*sin(3.2*timer)
		overlay.draw_set_transform(Vector2(1139,685))
		polygon([Vector2(-95,-20),Vector2(118,-20),Vector2(95,20),Vector2(-118,20)],Color(INK,.89))
		star(Vector2(-73,0),10,GOLD,timer*.6)
		text(Vector2(-48,7),"Continue" if english else "点击继续",19,Color(PAPER,alpha))
		line(Vector2(53,-6),Vector2(59,0),GOLD,2.)
		line(Vector2(59,0),Vector2(53,6),GOLD,2.)
		overlay.draw_set_transform(Vector2.ZERO)
