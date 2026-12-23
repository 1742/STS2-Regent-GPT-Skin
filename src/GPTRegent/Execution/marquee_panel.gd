extends Node2D
# H-7 uses a 1600x900 layout over a 1280x720 game canvas. The first label enters at F230.
const INK := Color("180e30")
const GOLD := Color("ffbf1d")
const PAPER := Color("fff7de")
const SCALE := Vector2(.8,.8)
var card := ColorRect.new()
var shader := ShaderMaterial.new()
var font := SystemFont.new()
var result: Array
var english := false
var timer := 0.0
var zoom := 0.0
var center := Vector2.ZERO
var height := 0.0
var tick := 30.0

func setup(effect: Shader):
	font.font_names = PackedStringArray(["Arial","Microsoft YaHei","Noto Sans CJK SC"])
	font.font_weight = 900
	shader.shader = effect
	card.material = shader
	card.mouse_filter = Control.MOUSE_FILTER_IGNORE
	card.visible = false
	add_child(card)

func remaining(start: float, end: float) -> float:
	return pow(1.0-clampf((tick-start)/(end-start),0.,1.),3.)

func advance(dt: float, pointer: Vector2):
	tick = 30.0 + timer * 24.0
	var phase := TAU*(tick-43.)/96.
	var slide := remaining(32.,39.)
	var dock := Vector2(1370,427)*SCALE
	# The printed surround extends 108 units above the art and 142 below it.
	var inspect := Vector2(1054,365)
	var near := (pointer-dock).rotated(-.112).abs()
	var large := (pointer-inspect).abs()
	var hover := tick >= 39. and ((near.x < 118 and near.y < 128) or (zoom>0. and large.x<163 and large.y<126))
	zoom = move_toward(zoom,1. if hover else 0.,dt*4.6)
	var z := smoothstep(0.,1.,zoom)
	center = (dock + Vector2(474*slide,95*slide+4*sin(phase))*SCALE).lerp(inspect,z)
	height = lerpf(147.*(1.+.052*exp(-pow((tick-39.)/1.55,2.))),224.,z)
	card.visible = tick >= 32.
	card.size = Vector2(1.312,1.)*height
	card.pivot_offset = card.size*.5
	card.position = center-card.pivot_offset
	card.rotation = (.112+.23*slide+.008*sin(phase))*(1.-z)
	shader.set_shader_parameter("phase",phase)
	queue_redraw()

func label(x: float,y: float,value: String,size: int,width: float,color: Color):
	var n := size
	while n>10 and font.get_string_size(value,HORIZONTAL_ALIGNMENT_LEFT,-1,n).x>width:
		n -= 1
	draw_string(font,Vector2(x,y+(font.get_ascent(n)-font.get_descent(n))*.5),value,HORIZONTAL_ALIGNMENT_CENTER,width,n,color)

func _draw():
	if result.size()<6: return
	var slide := remaining(30.,39.)
	draw_set_transform(Vector2(55-555*slide,698+134*slide)*SCALE-position*.45,-.238,SCALE)
	draw_colored_polygon(PackedVector2Array([Vector2(-165,0),Vector2(397,0),Vector2(340,113),Vector2(-165,113)]),INK)
	draw_rect(Rect2(6,-33,115,37),GOLD)
	label(6,-15,"LETHAL" if english else "斩 杀",25,115,INK)
	draw_line(Vector2(120,0),Vector2(431,0),GOLD,3,true)
	label(0,54,str(result[0]),73,327,PAPER)
	draw_rect(Rect2(1,113,260,36),GOLD)
	label(1,131,"G R A N D   F I N A L E",19,260,INK)
	var dx := 570.*remaining(32.,40.)
	draw_set_transform(Vector2(1160+dx,78-dx*.045)*SCALE-position*.6,-.045,SCALE)
	draw_colored_polygon(PackedVector2Array([Vector2(-69,112),Vector2(10,-11),Vector2(550,-11),Vector2(550,130)]),GOLD)
	draw_colored_polygon(PackedVector2Array([Vector2(-87,130),Vector2(-6,-18),Vector2(551,-18),Vector2(551,118)]),INK)
	label(0,20,"DMG" if english else "伤害",22,60,GOLD)
	label(50,54,str(result[2]),110,151,PAPER)
	draw_line(Vector2(226,10),Vector2(201,92),GOLD,2,true)
	label(230,30,"Over" if english else "溢出",23,66,PAPER)
	label(223,86,"Turn" if english else "回合",23,66,PAPER)
	label(301,30,"+"+str(result[4]),36,94,GOLD)
	label(294,86,str(result[5]),36,94,GOLD)
	if not card.visible: return
	var s := height/147.
	draw_set_transform(center,card.rotation,Vector2.ONE*s)
	draw_rect(Rect2(-98,-94,218,236),GOLD)
	draw_rect(Rect2(-108,-108,216,236),INK)
	draw_rect(Rect2(-104,-104,208,228),PAPER)
	draw_set_transform(center,card.rotation,Vector2.ONE)
	label(-92*s,-87*s,"R E G E N T",roundi(14*s),89*s,INK)
	draw_set_transform(center,card.rotation,Vector2.ONE*s)
	draw_line(Vector2(-92,91),Vector2(92,91),INK,2,true)
	draw_circle(Vector2(0,91),14,PAPER)
	draw_arc(Vector2(0,91),12,0,TAU,32,INK,2,true)
