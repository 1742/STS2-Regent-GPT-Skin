extends RefCounted
## A strip of gold leaf on the verso, designed in 250 x 34 logical points.
## Every seam in the guard, hole and blade remains visible at 720p.
var page: Node2D
var plate: Node2D

func setup(host: Node2D) -> void:
	page = host
	plate = host.type_layer

func surface(vertices: Array, col: Color) -> void:
	if col.a < .006: return
	var p := PackedVector2Array()
	for i in range(0, vertices.size(), 2):
		p.push_back(Vector2(vertices[i], vertices[i+1]))
	plate.draw_colored_polygon(p, col)
	p.push_back(p[0])
	plate.draw_polyline(p, Color(col, col.a*.68), .79, true)

func shard(order: int, f: float, corner: Array, ridge: Array, c: Color, floor_c: Color) -> void:
	var u := smoothstep(22.+order*3., 28.+order*3., f)
	if u < .001: return
	var d := 1.-u
	var dx := 14.*d
	var dy := 4.*d*(-1. if order%2 == 1 else 1.)
	var verts := corner.duplicate()
	var shaded := ridge.duplicate()
	for a in [verts, shaded]:
		for i in range(0, a.size(), 2):
			a[i] += dx
			a[i+1] += dy
	var color := Color(c, u*c.a)
	surface(verts, color)
	surface(shaded, Color(c.lerp(floor_c,.38),.87*color.a))

func blade(f: float, c: Color, base: Color, hot: Color) -> void:
	var h := smoothstep(19., 26., f)
	var hilite := Color(hot, h*c.a)
	var gold := Color(c, h*c.a)
	surface([0,0,4,-4.2,8,0,4,4.2], gold)
	page.line(Vector2(7,0),Vector2(33,0),gold,1.65)
	for i in 4:
		var x := 11.+3.1*i
		page.line(Vector2(x+1,-1.9),Vector2(x,1.9),gold,.8)
	shard(0, f, [41,0,50,-3,54,-6.9,62,-4.4,126,-3.3,119,3.35,62,4.4,54,6.9,50,3],
		[53,0,121.6,0,118.6,2.95,62,3.85,54,6], c, base)
	shard(1, f, [130,-3.3,181,-2.55,175.4,2.55,123,3.35],
		[126.95,0,177.9,0,175,2.16,124.,2.9], c, base)
	shard(2, f, [185,-2.5,233,-1.65,250.,0.,233,1.65,179.4,2.5],
		[182.6,0,245.,0,232.4,1.3,180.2,2.13], c, base)
	surface([24,0,37,-2.9,40,-16.8,43,-2.9,49,0,43,2.9,40,16.8,37,2.9],gold)
	surface([29,0,38.35,-1.5,40,-10.,41.65,-1.5,46,0,41.65,1.5,40,10.,38.35,1.5],Color(base,gold.a))
	page.star(Vector2(55.5,0),6.65,Color(base,smoothstep(23.,28.,f)*c.a),0.,.73)
	var s := smoothstep(30.,48.,f)
	var radius := 4.2*pow(maxf(sin(s*PI),0.),.78)
	if radius > .6:
		page.star(Vector2(lerpf(54.,250.,s),0.),radius,hilite,.0,1.48)

func legend(f: float, c: Color) -> void:
	var t := smoothstep(21.,33.,f)
	var mid := Vector2(31.,0)
	var ink := Color(c,c.a*t)
	plate.draw_arc(mid, 10.4, PI, PI + PI*t, 32, ink, 1.12, true)
	plate.draw_arc(mid, 7.1, PI, PI + PI*t, 32, ink, 1.12, true)
	page.star(mid+Vector2(0,-10.4),3.2,ink,.12,1.65)
	page.line(Vector2(0,0),Vector2(63*t,0),ink)
	page.line(Vector2(10,4),Vector2(52*t,4),ink,.88)
	page.line(Vector2(23,8),Vector2(39*t,8),ink,.85)
	var right: float = page.lettering(Vector2(79.,5.),"DAYBREAK",15,ink,page.book,5.)
	page.line(Vector2(right+12.,0),Vector2(248,0),ink,.94)
	page.star(Vector2(248,0),4.,ink,0.,1.46)

func draw(mode: int, origin: Vector2, f: float, c: Color, base: Color, hot: Color) -> void:
	var span := 438. - origin.x
	plate.draw_set_transform(origin, 0., Vector2(span/250.,1.))
	if mode == 1: blade(f,c,base,hot)
	else: legend(f,c)
	plate.draw_set_transform(Vector2.ZERO)
