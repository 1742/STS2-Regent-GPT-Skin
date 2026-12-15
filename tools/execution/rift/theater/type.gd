extends Node2D
## Vector type for three planes. Logical canvas 1280 x 720, physical fonts supersampled.
const INK := Color("0a0718")
const BLACK := Color("060419")
const GOLD := Color("ffc36a")
const IVORY := Color("fffaec")
const BONE := Color("fff5dd")
const RED := Color("ef562e")
var han := face(["Noto Serif SC","Source Han Serif SC","SimSun"],860)
var hei := face(["Microsoft YaHei","Noto Sans SC"],770)
var sans := face(["Arial","Segoe UI"],820)
var serif := face(["Times New Roman","Georgia"],800)
var clock := 0.
var mode := 0
var en := false
var live: Array = []
var progress := 0.
var charge := 0.
var press := 0.
var eye := 0.
var length_limit := 0.
var last := 0
var chosen := 0

func face(families: Array, weight: int) -> SystemFont:
	var f:=SystemFont.new()
	f.font_names=PackedStringArray(families)
	f.font_weight=weight
	f.subpixel_positioning=TextServer.SUBPIXEL_POSITIONING_DISABLED
	f.hinting=TextServer.HINTING_NONE
	return f

func setup(k:int):
	mode=k

func step(f:float, glow:float, m:float, active:float, language:bool, selection:int):
	clock=f
	eye=glow
	charge=m
	press=active
	en=language
	chosen=selection
	var mark:int=hash(live)+int(en)*17+chosen*103
	if mode==0:
		progress=smoothstep(16.,27.,f)
	elif mode==1:
		progress=smoothstep(26.7,35.5,f)
	elif mode==2:
		progress=smoothstep(28.7,38.,f)
	else:
		progress=smoothstep(34.,46.,f)
	visible=progress>.0001
	modulate.a=smoothstep(.0,.61,progress)
	if visible and (f<42. or mark!=last or mode==3 or mode==1 or mode==0):
		last=mark
		queue_redraw()

func poly(a:Array,c:Color) -> void:
	var points:=PackedVector2Array()
	for i in range(0,a.size(),2):points.append(Vector2(a[i],a[i+1]))
	draw_colored_polygon(points,c)
	draw_polyline(points+PackedVector2Array([points[0]]),c,.69,true)
func rule(x:float,y:float,u:float,v:float,c:Color,w:=1.) -> void:
	draw_line(Vector2(x,y),Vector2(u,v),c,w,true)
func star(x:float,y:float,r:float,col:Color,angle:=.0,tall:=1.,waist:=.219) -> void:
	if r<.2:return
	var pts:=PackedVector2Array()
	for i in 8:
		var v:=(Vector2.from_angle(i*PI*.25)*Vector2(1.,tall)).rotated(angle)
		pts.append(Vector2(x,y)+r*v*(1. if i%2==0 else waist))
	draw_colored_polygon(pts,col)
	draw_polyline(pts+PackedVector2Array([pts[0]]),col,.56,true)

func put(font:Font, words:String, at:Vector2, rot:float, pt:int, ink:Color, spacing:=0., width:=0., italic:=0.):
	var pen:=0.
	var widths:=PackedFloat32Array()
	for ch in words:
		var w:=font.get_string_size(ch,HORIZONTAL_ALIGNMENT_LEFT,-1,pt).x
		widths.append(w)
		pen+=w+spacing
	pen=maxf(1.,pen-spacing)
	var scale_x:=1. if width==0. else (width/pen if width>0. else minf(1.,-width/pen))
	var mat:=Transform2D(Vector2(scale_x,0.),Vector2(-italic,1.),Vector2.ZERO).rotated(rot)
	mat.origin=at
	draw_set_transform_matrix(mat)
	pen=0.
	for i in words.length():
		draw_string(font,Vector2(pen,0.),words[i],HORIZONTAL_ALIGNMENT_LEFT,-1,pt,ink)
		pen+=widths[i]+spacing
	draw_set_transform(Vector2.ZERO)

func masthead() -> void:
	var u:=progress
	var x:=394.+65.*(1.-u)
	var y:=62.-21.*(1.-u)
	put(serif,"LORD",Vector2(x,y),-.077,59,BONE,-2.2,165.)
	rule(x+1.,y+12.,x+166.,y-.7,Color(GOLD,.91),1.32)
	put(sans,"THE  REGENT",Vector2(x+16.,y+32.),-.077,12,GOLD,2.61)
	star(66.,199.,(9.+2.*eye)*u,BONE,-.21,1.37,.182)
	star(94.,193.,4.*u,GOLD,-.21,1.21,.197)

func logotype(text:String) -> void:
	draw_set_transform(Vector2(300.,66.),-.1)
	poly([-226.,-50.,211.,-50.,201.,-29.,-226.,-29.],GOLD)
	draw_set_transform(Vector2.ZERO)
	put(sans,text,Vector2(67.,62.),-.1,12,INK,2.9)

func title() -> String:
	return str(live[1]) if en and not str(live[1]).is_empty() else str(live[0])

func finisher() -> void:
	var a:=lerpf(-.264,-.057,charge)
	var r:=progress
	var x:=37.-254.*(1.-r)+22.*charge
	var y:=621.+62.*(1.-r)+8.*charge
	var origin:=Vector2(x,y)
	var box:=383.+(17. if en else 0.)+151.*charge
	var other:=GOLD if chosen!=4 else RED
	draw_set_transform(origin,a)
	poly([-104,-74,box,-74,box-31,8,-114,8],INK)
	poly([box+6.,-74,box+16.,-74,box-15.,8,box-25.,8],other)
	var lo:=171. if en else 96.
	poly([4.,-74.,lo,-74.,lo+13.,-104.,17.,-104.],GOLD)
	rule(-205.,12.,box-31.,12.,GOLD,1.72)
	var t:=Vector2(33.,-33.)
	star(t.x,t.y,31.*r,GOLD,0.,1.23,.283)
	star(t.x,t.y,15.*r,INK,.0,1.22,.225)
	draw_set_transform(Vector2.ZERO)
	var label_at:=origin+Vector2(22. if en else 25.,-82.).rotated(a)
	if en:put(sans,"FINISHING BLOW",label_at,a,15,INK,1.27,141.)
	else:put(hei,"斩杀",label_at,a,19,INK,8.1)
	var name:=title()
	var english:=en and name.length()>0 and name[0].unicode_at(0)<256
	var length:=name.length()
	var scale_px:=48 if english else (54 if length<=5 else 47)
	if length>17 and english:scale_px=40
	var asked:=minf(268.,minf(250.,length*66.) if not english else length*29.)
	var pressed_width:=lerpf(asked,minf(391.,asked*1.278),charge)
	var pos:=origin+Vector2(75.+(477.-pressed_width)*.36*charge,-15. if not english else -19.).rotated(a)
	put(serif if english else han,name,pos,a,scale_px,BONE,.16 if english else 4.,pressed_width,.048 if english else 0.)

func footer() -> void:
	var o:=Vector2(294.,711.)+Vector2(-70.,107.)*(1.-progress)
	draw_set_transform(o)
	poly([4.,-62.,524.,-62.,469.,58.,-56.,54.],INK)
	poly([531.,-62.,539.,-62.,490.,52.,482.,52.],GOLD)
	rule(4.,-63.,525.,-63.,GOLD,1.46)
	draw_set_transform(Vector2.ZERO)
	var count:=int(live[3])
	var vals:=[str(live[2]),str(live[4]),str(live[5])]
	var labels:=["DMG","OVER","TURN"]
	var long_labels:=["DAMAGE","OVERKILL","TURN"]
	for i in 3:
		var u:float=18.+[0.,179.,342.][i]
		var ww:float=[75.,64.,51.][i]
		var before:=Vector2(u,-30.)
		if not en:
			put(hei,["伤害","溢出","回合"][i],o+before,.0,15,GOLD,3.)
			var unit:String=labels[i]
			if i==0 and count>1:unit+=" ×"+str(count)
			put(sans,unit,o+Vector2(u,-11.),.0,10,IVORY,1.22,-52.)
		else:
			var en_word:String=long_labels[i]
			if i==0 and count>1:
				put(sans,en_word,o+Vector2(u,-31.),.0,13,GOLD,.37,-53.)
				put(sans,"×"+str(count),o+Vector2(u,-11.),.0,14,IVORY,.82,-49.)
			else:put(sans,en_word,o+Vector2(u,-23.),.0,14,GOLD,.42,-55.)
		var label_width:=minf(ww-(8. if en else 1.),24.8*len(vals[i]))
		var size:=46 if len(vals[i])<5 else 39
		put(serif,vals[i],o+Vector2(u+(64. if en else 56.),-10.),.0,size,IVORY,-1.2,label_width)
		if i<2:
			var mark:float=o.x+u+[163.,151.][i]
			rule(mark,o.y-48.,mark-17.,o.y-8.,GOLD,1.52)

func cue() -> void:
	var off:=Vector2((1.-progress)*179.-press*8.,0.)
	draw_set_transform(off)
	var x0:=1060. if not en else 1018.
	poly([x0,655.,1310.,655.,1310.,701.,x0-22.,701.],INK.lerp(Color("3f2463"),press))
	poly([x0-16.,655.,x0-10.,655.,x0-32.,701.,x0-38.,701.],GOLD)
	star(1204.,678.,7.6+eye*1.8+press*2.,GOLD.lerp(IVORY,press),.0,1.22,.231)
	draw_set_transform(Vector2.ZERO)
	if en:put(sans,"CONTINUE",off+Vector2(1056.,685.),.0,18,IVORY,3.)
	else:put(hei,"点击继续",off+Vector2(1091.,684.),.0,16,IVORY,4.)

func _draw():
	if progress<=0. or live.is_empty():return
	match mode:
		0:masthead()
		1:finisher()
		2:footer()
		3:cue()
