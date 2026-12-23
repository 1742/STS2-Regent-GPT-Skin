extends Node2D

const IVORY := Color("fff2de")
const GOLD := Color("ffcd7a")
const INK := Color("0f091f")
const TURN := [16,17,17,18,19,20,20,21,22,22,23,24,25,25,26,27,27,28,29,29,30,31,31,32,33,33,34,35,35]
var card := ColorRect.new()
var shader := ShaderMaterial.new()
var font := SystemFont.new()
var result: Array
var english := false
var timer := 0.0
var zoom := 0.0
var center := Vector2.ZERO
var height := 0.0
var slide := 0.0

func setup(effect: Shader):
	font.font_names = PackedStringArray(["Times New Roman","SimSun","Noto Serif CJK SC","Microsoft YaHei"])
	font.font_weight = 700
	shader.shader = effect
	card.material = shader
	card.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(card)

func advance(dt: float, pointer: Vector2):
	var f := maxi(0, floori(timer*24.0))
	var j := float(TURN[f]) if f < TURN.size() else 36.0
	var phase := TAU*float(maxi(0,f-29)%168)/168.0
	var enter := smoothstep(18.,32.,j)
	slide = smoothstep(24.,35.,j)
	var dock := Vector2(200,220)
	var inspect := Vector2(321,359)
	var near := (pointer-dock).rotated(.118).abs()
	var enlarged := (pointer-inspect).abs()
	var hover := j >= 35. and ((near.x < 162 and near.y < 123) or (zoom>0. and enlarged.x<298 and enlarged.y<225))
	zoom = move_toward(zoom,1. if hover else 0.,dt*4.6)
	var z := smoothstep(0.,1.,zoom)
	center = (dock + Vector2(-361,81)*(1.-enter)).lerp(inspect,z)
	height = lerpf(247.,449.,z)
	card.visible = enter>0.
	card.modulate.a = enter
	card.size = Vector2(1.312,1.)*height
	card.pivot_offset = card.size*.5
	card.position = center-card.pivot_offset
	card.rotation = -(.118+.009*sin(phase)+.225*(1.-enter))*(1.-z)
	shader.set_shader_parameter("phase",phase)
	queue_redraw()

func label(at: Vector2, value: String, size: int, width: float, color: Color):
	var n := size
	while n>10 and font.get_string_size(value,HORIZONTAL_ALIGNMENT_LEFT,-1,n).x>width:
		n -= 1
	var p := at + Vector2(0,(font.get_ascent(n)-font.get_descent(n))*.5)
	draw_string_outline(font,p,value,HORIZONTAL_ALIGNMENT_CENTER,width,n,5,Color(INK,color.a))
	draw_string(font,p,value,HORIZONTAL_ALIGNMENT_CENTER,width,n,color)

func _draw():
	if slide<=0. or result.size()<6: return
	draw_set_transform(Vector2(193,459)+Vector2(-157,22)*(1.-slide)-position*.5,-.141)
	var white := Color(IVORY,slide)
	var gold := Color(GOLD,slide)
	var title := str(result[0])
	if not english and title.length()<=5:
		title = " ".join(title.split(""))
	label(Vector2(-158,-52),title,65,316,white)
	draw_line(Vector2(-150,0),Vector2(150,0),gold,1.6,true)
	for x in [-150,150]:
		draw_colored_polygon(PackedVector2Array([Vector2(x-7,0),Vector2(x,-8),Vector2(x+7,0),Vector2(x,8)]),gold)
	var words := ["DMG","Over","Turn"] if english else ["伤害","溢出","回合"]
	for i in 3:
		var x := -147.+i*105.
		label(Vector2(x,48),words[i],21,46,gold)
		label(Vector2(x+46,45),str(result[[2,4,5][i]]),40,58,white)
