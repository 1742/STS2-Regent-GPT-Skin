extends Node2D
## Lithography tests. At 1280x720 logical points. Vectors are drawn at the output resolution.
const LEAF = preload("res://leaf.gdshader")
const INK := Color("100d20")
const COAL := Color("080718")
const MILK := Color("fff7e5")
const GOLD := Color("ffc453")
const SILK := Color("ffdb8d")
const CRIMSON := Color("ed452d")
const BLUE := Color("3f2c81")
var han := face(["Noto Serif SC","Source Han Serif SC","SimSun"], 890)
var hei := face(["Noto Sans SC","Microsoft YaHei"], 800)
var sans := face(["Arial","Segoe UI"], 800)
var sans2 := face(["Arial","Segoe UI"], 500)
var serif := face(["Times New Roman","Georgia"], 800)
var book := face(["Georgia","Times New Roman"], 400)
var italic := face(["Times New Roman","Georgia"], 800, true)
var pose: Texture2D
var art: Texture2D
var cards := ColorRect.new()
var previous := -1
var selection := 0
var ink := ShaderMaterial.new()
var title := "君王之剑"
var timer := 0.
var wide := false

func face(families:Array, weight:int, slant:=false) -> SystemFont:
	var f:=SystemFont.new()
	f.font_names=PackedStringArray(families)
	f.font_weight=weight
	f.font_italic=slant
	f.subpixel_positioning=TextServer.SUBPIXEL_POSITIONING_DISABLED
	return f

func setup():
	add_child(cards)
	ink.shader=LEAF
	cards.material=ink
	cards.mouse_filter=Control.MOUSE_FILTER_IGNORE
	ink.set_shader_parameter("art",art)
	ink.set_shader_parameter("phase",.77)
	ink.set_shader_parameter("tilt",Vector2(.087,-.104))
	queue_redraw()

func place_card(x:float,y:float,h:float,rot:float,aspect:float,d:=0.,warm:=1.):
	cards.size=Vector2.ONE*1.92*h
	cards.pivot_offset=cards.size*.5
	cards.position=Vector2(x,y)-cards.pivot_offset
	cards.rotation=rot
	ink.set_shader_parameter("ratio",aspect)
	ink.set_shader_parameter("design",d)
	ink.set_shader_parameter("warm",warm)

func print_actor(shadow:Color,dx:=0.,dy:=0.,bleed:=5.,crop:=1.):
	var box:=Rect2(Vector2(1280,720)*(1.-crop)+Vector2(dx,dy),Vector2(1280,720)*crop)
	if bleed!=0.:
		draw_texture_rect(pose,Rect2(box.position+Vector2(-bleed,bleed),box.size),false,shadow)
	draw_texture_rect(pose,box,false)

func star(x:float,y:float,r:float,col:Color,slope:=0.,tall:=1.,waist:=.22):
	var p:=PackedVector2Array()
	for i in 8:
		var ray:=(Vector2.from_angle(PI*.25*i)*Vector2(1.,tall)).rotated(slope)
		p.append(Vector2(x,y)+ray*r*(1.0 if i%2==0 else waist))
	draw_colored_polygon(p,col)

func poly(a:Array,c:Color):
	var p:=PackedVector2Array()
	for i in range(0,a.size(),2):
		p.append(Vector2(a[i],a[i+1]))
	draw_colored_polygon(p,c)
	draw_polyline(p+PackedVector2Array([p[0]]),c,.67,true)
func rule(x:float,y:float,x1:float,y1:float,c:Color,w:=1.):
	draw_line(Vector2(x,y),Vector2(x1,y1),c,w,true)
func solid(x:float,y:float,w:float,h:float,c:Color):
	draw_rect(Rect2(x,y,w,h),c)
func text(f:Font,s:String,x:float,y:float,pt:int,col:Color,tracking:=.0,forced_w:=.0,slant:=.0,angle:=.0,stroke:=0):
	var widths:=PackedFloat32Array()
	var w:float=-tracking
	for ch in s:
		var cw:float=f.get_string_size(ch,HORIZONTAL_ALIGNMENT_LEFT,-1,pt).x
		w+=cw+tracking
		widths.append(cw)
	var scale_x:=forced_w/w if forced_w>0 else 1.
	var xf:=Transform2D(Vector2(scale_x,0.),Vector2(-slant,1.),Vector2.ZERO).rotated(angle)
	xf.origin=Vector2(x,y)
	draw_set_transform_matrix(xf)
	var pen:=0.
	for i in s.length():
		if stroke>0:
			draw_string_outline(f,Vector2(pen,0.),s[i],HORIZONTAL_ALIGNMENT_LEFT,-1,pt,stroke,col)
		else:
			draw_string(f,Vector2(pen,0.),s[i],HORIZONTAL_ALIGNMENT_LEFT,-1,pt,col)
		pen+=widths[i]+tracking
	draw_set_transform(Vector2.ZERO)
	return w*scale_x

func arcs(cx:float,cy:float,r0:float,n:int,step0:float,tint:Color,section:=0.,span:=TAU):
	for i in n:
		draw_arc(Vector2(cx,cy),r0+i*step0,section,section+span,224,tint,2. if i%4==0 else 1.,true)

func grains(cx:float,cy:float,r:float,gap:float,color:Color):
	for y in range(floori((cy-r)/gap),ceili((cy+r)/gap)+1):
		for x in range(floori((cx-r)/gap),ceili((cx+r)/gap)+1):
			var p:=Vector2(x+y%2*.5,y)*gap
			if p.y<0. or p.x<0. or p.y>720. or p.x>1280.:continue
			var d:=p.distance_to(Vector2(cx,cy))/r
			if d>.93:continue
			draw_circle(p,gap*(.54-.51*d),color,true,-1,true)

func plate(x:float,y:float,angle:float,q:int):
	var reverse:=q==1
	var flat:=INK if reverse else MILK
	var serif0:=GOLD if reverse else INK
	var v:=Vector2.from_angle(angle)
	var d:=v.orthogonal()*-1.
	var start:=Vector2(x,y)
	var a:=start+Vector2(25.,-54.).rotated(angle)
	var b:=a+v*367.
	draw_set_transform(start,angle)
	poly([4,-68,369,-68,339,8,-22,8],flat)
	poly([41,-68,33,-68,4,8,12,8],GOLD)
	poly([61,-68,150,-68,164,-96,74,-96],GOLD)
	draw_set_transform(Vector2.ZERO)
	a=start+Vector2(85,-74).rotated(angle)
	text(hei,"斩杀",a.x,a.y,19,COAL,6.,0.,.0,angle)
	a=start+Vector2(56,-11).rotated(angle)
	text(han,title,a.x,a.y,52,serif0,6.,253.,.0,angle)
	a=start+Vector2(21,-21).rotated(angle)
	star(a.x,a.y,27.,GOLD,angle,1.37,.239)
	star(a.x,a.y,14.,COAL,angle,1.37,.239)
	a=start+Vector2(157,-73).rotated(angle)
	text(sans,"FINISHING  BLOW",a.x,a.y,12,MILK,2.,0.,0.,angle)

func numbers(x:float,y:float,q:int):
	var col:=MILK if q==0 else INK
	var accent:=GOLD if q==0 else BLUE
	for i in 3:
		var u:=x+i*151
		var tags:=["伤害","溢出","回合"]
		var en:=["DAMAGE","OVER","TURN"]
		text(hei,tags[i],u,y-18,16,accent,2.)
		text(sans,en[i],u,y-2,10,col,1.)
		text(serif,["156","71","9"][i],u+65,y,43,col,-1.)
		if i<2:rule(u+144,y-33,u+129,y+3,accent,1.)

func prompt(x:float,y:float,c:Color):
	text(hei,"点击继续",x,y,16,c,3.)
	star(x+91,y-5,8.,c,0.,1.,.32)

func litho():
	solid(0,0,1280,720,MILK)
	poly([0,720,0,452,792,71,1280,125,1280,720],INK)
	grains(119,277,284,7.,Color(GOLD,.71))
	text(serif,"LORD",14,275,349,INK,-23.,971.,.0,-.093)
	text(serif,"LORD",14,275,349,MILK,-23.,971.,.0,-.093,1)
	poly([0,290,684,157,668,193,0,414],GOLD)
	rule(0,423,685,193,MILK,2.)
	text(hei,"碎星开天",42,58,36,INK,5.)
	text(sans,"THE  REGENT",250,53,18,INK,4.)
	star(216,44,16,INK,-.28)
	draw_circle(Vector2(964,348),437,GOLD,true,-1,true)
	arcs(964,348,442,3,6.,SILK)
	poly([0,720,42,720,859,391,808,432,448,720],GOLD)
	arcs(986,401,538,8,10.,Color(GOLD,.4),PI*.87,1.2)
	grains(171,646,361,8.,Color(BLUE,.61))
	print_actor(INK,0,0,6.)
	plate(46,558,-.249,0)
	numbers(54,694,0)
	place_card(344,333,212.,-.139,1.234)
	prompt(1080,681,INK)

func zenith():
	solid(0,0,1280,720,INK)
	draw_circle(Vector2(304,288),321.,GOLD,true,-1,true)
	draw_circle(Vector2(415,169),313.,INK,true,-1,true)
	arcs(415,169,317,3,13.,SILK)
	grains(402,334,334,9.,Color(BLUE,.76))
	poly([0,618,589,46,720,0,0,704],MILK)
	star(380,340,511,GOLD,.169,.891,.157)
	star(380,340,450,COAL,.169,.891,.133)
	solid(0,0,1280,66,MILK)
	text(serif,"LORD",58,50,55,INK,-1.)
	star(30,33,21,INK,-.17,1.2)
	rule(218,12,199,52,INK,2.)
	text(sans,"THE REGENT",234,41,18,INK,2.)
	text(hei,"碎星开天",470,47,32,INK,7.)
	text(sans,"FINISHING BLOW",1022,42,19,INK,3.)
	poly([0,720,0,699,1034,419,1280,518,1280,720],MILK)
	poly([0,720,204,720,1244,411,1280,720],GOLD)
	print_actor(INK,0,0,-5.)
	place_card(326,304,283.,-.094,.832,2.)
	plate(18,636,-.258,1)
	poly([0,656,472,656,441,720,0,720],INK)
	numbers(18,705,0)
	prompt(1083,691,INK)

func twin():
	solid(0,0,1280,720,COAL)
	poly([0,0,613,0,292,720,0,720],GOLD)
	grains(121,43,551,8.,Color(CRIMSON,.42))
	draw_circle(Vector2(328,383),305,INK,true,-1,true)
	draw_circle(Vector2(361,369),287,COAL,true,-1,true)
	arcs(361,369,291,2,4.,SILK)
	poly([0,605,1280,8,1280,324,0,647],MILK)
	poly([0,658,1280,263,1280,297,0,668],GOLD)
	star(641,200,242,GOLD,-.272,1.49,.11)
	star(641,200,116,INK,-.272,1.17,.224)
	text(han,"碎星",31,219,192,MILK,-13.,393.,.167,-.217)
	text(han,"开天",237,348,184,GOLD,-11.,385.,.167,-.217)
	text(sans,"THE REGENT",190,242,17,SILK,3.,0.,.0,-.217)
	text(italic,"Lord",88,301,63,MILK,-1.,0.,0.,-.217)
	print_actor(COAL,0,0,6.,1.033)
	place_card(169,431,191.,-.181,1.237)
	poly([0,580,522,435,481,541,0,677],COAL)
	text(hei,"斩杀",58,624,19,GOLD,3.,.0,.0,-.277)
	text(sans,"FINISH",57,640,10,SILK,1.1,.0,.0,-.277)
	text(han,title,142,615,54,MILK,5.,294.,.0,-.277)
	star(480,520,31,GOLD,-.277)
	numbers(31,700,0)
	prompt(1090,682,INK)

func eclipse():
	solid(0,0,1280,720,INK)
	draw_circle(Vector2(422,341),312.,MILK,true,-1,true)
	draw_circle(Vector2(516,325),299.,COAL,true,-1,true)
	grains(338,274,327,5.6,Color(BLUE,.64))
	arcs(516,325,296,9,6.,Color(SILK,.54))
	poly([0,0,1280,0,1280,122,0,368],MILK)
	poly([0,309,931,170,1280,61,1280,109,0,393],GOLD)
	text(han,"碎星开天",17,234,141,INK,-9.,632.,.01,-.165)
	text(serif,"LORD",39,88,89,INK,-4.,0.,0.,-.165)
	text(sans,"THE REGENT",307,56,17,INK,4.,0.,0.,-.165)
	text(sans,"SHATTERED  STAR",48,296,27,COAL,4.,0.,0.,-.165)
	star(557,195,35,INK,-.165)
	poly([0,683,861,416,1280,577,1280,720,0,720],GOLD)
	poly([0,709,829,481,1000,720,0,720],MILK)
	print_actor(INK,0,0,7.)
	poly([0,406,356,347,327,475,0,518],INK)
	text(hei,"斩杀",42,428,20,GOLD,6.,.0,.0,-.165)
	text(han,title,32,491,54,MILK,2.,261.,.0,-.165)
	text(sans,"FINISHING BLOW",127,412,12,SILK,1.87,.0,.0,-.165)
	place_card(421,369,217.,.101,1.246)
	poly([0,648,484,648,447,720,0,720],INK)
	numbers(23,703,0)
	prompt(1090,684,INK)


const BONE:=Color("fff5dd")
const FOIL:=Color("efb657")
const RUST:=Color("aa4335")
const INK2:=Color("1d192f")

func signet(x:float,y:float,r:float,c:Color,base:Color,angle:=.0):
	star(x,y,r,c,angle,1.183,.349)
	star(x,y,r*.794,base,angle,1.14,.307)
	star(x,y,r*.606,c,angle,1.161,.282)
	star(x,y,r*.279,base,angle,1.231,.281)

func translated(x:float,y:float,d:float,dy:float,a:float) -> Vector2:
	return Vector2(x,y)+Vector2(d,dy).rotated(a)

func label(f:Font,s:String,x:float,y:float,dx:float,dy:float,angle:float,pt:int,c:Color,gap:=.0,maxw:=.0):
	var p:=translated(x,y,dx,dy,angle)
	text(f,s,p.x,p.y,pt,c,gap,maxw,0.,angle)

func three(x:float,y:float,a:=.0,large:=1.):
	draw_set_transform(Vector2(x,y),a)
	for i in 3:
		var u:=i*139.
		poly([u+21.,-51.,u+157.,-51.,u+134.,8.,u-2.,8.],INK)
		rule(u+21.,-52.,u+157.,-52.,SILK,2.)
	draw_set_transform(Vector2.ZERO)
	for i in 3:
		var u:=i*139.
		label(hei,["伤害","溢出","回合"][i],x,y,u+21.,-24.,a,15,SILK,3.)
		label(sans,["DAMAGE","OVER","TURN"][i],x,y,u+21.,-6.,a,9,MILK,1.)
		label(serif,["156","71","9"][i],x,y,u+69.,-7.,a,39,MILK,-2.)

func cutname(x:float,y:float,a:float,tone:=0):
	var hi:=INK if tone==0 else BONE
	var lo:=BONE if tone==0 else INK
	draw_set_transform(Vector2(x,y),a)
	poly([-64,-77,416,-77,371,9,-94,9],hi)
	poly([423,-77,430,-77,387,9,378,9],FOIL)
	poly([12,-76,110,-76,127,-109,29,-109],FOIL)
	draw_set_transform(Vector2.ZERO)
	label(hei,"斩杀",x,y,47.,-84.,a,21,INK,5.)
	label(sans,"FINISHING  BLOW",x,y,136.,-84.,a,12,BONE,2.15)
	label(han,title,x,y,81.,-13.,a,58,lo,6.,267.)
	var pos:=translated(x,y,24,-34,a)
	signet(pos.x,pos.y,42.,FOIL,hi,a)

func sliver():
	solid(0,0,1280,720,COAL)
	draw_circle(Vector2(308,323),358.,INK2,true,-1,true)
	poly([0,0,994,0,192,380,0,395],FOIL)
	grains(437,34,396,6.8,Color(RUST,.54))
	draw_circle(Vector2(393,394),325.,COAL,true,-1,true)
	arcs(394,396,333,2,5.,BONE)
	poly([0,634,0,597,1280,163,1280,416],BONE)
	poly([0,650,745,424,740,442,0,671],FOIL)
	star(508,334,404,FOIL,-.254,.73,.112)
	star(508,334,233,COAL,-.254,1.21,.156)
	text(han,"碎星",48,199,155,BONE,-5.,349.,.17,-.222)
	text(han,"开天",312,293,154,FOIL,-9.,312.,.17,-.222)
	text(italic,"Lord",85,253,64,BONE,0.,0.,0.,-.222)
	text(sans,"THE REGENT",214,223,14,BONE,1.9,0.,0.,-.222)
	poly([0,720,724,454,873,739],FOIL)
	grains(351,489,219,5.,Color(BLUE,.58))
	print_actor(COAL,0,0,5.)
	cutname(10,614,-.265)
	place_card(195,366,181.,-.117,1.221)
	three(142,711)
	prompt(1097,683,INK)

func scroll():
	solid(0,0,1280,720,BONE)
	poly([0,0,1280,0,1280,111,0,652],INK)
	draw_circle(Vector2(681,351),410.,FOIL,true,-1,true)
	grains(840,73,411,6.,Color(RUST,.67))
	draw_circle(Vector2(794,415),423.,COAL,true,-1,true)
	arcs(794,415,412,3,6.,BONE)
	solid(0,0,38,720,FOIL)
	solid(58,0,111,720,BONE)
	text(serif,"LORD",28,121,29,INK,.0,294.,.0,PI*.5)
	for i in 4:text(han,"碎星开天"[i],65,118+i*111,89,INK)
	signet(117,516,33,INK,BONE,-.27)
	text(sans,"THE REGENT",28,455,15,INK,3.,0.,0.,PI*.5)
	star(418,209,139,BONE,.056,2.1,.123)
	poly([0,645,0,607,956,293,930,353],INK)
	poly([0,682,709,476,718,492,0,698],FOIL)
	print_actor(INK,0,0,6.)
	place_card(363,260,297.,.137,.989,2.,1.)
	poly([172,425,547,425,515,519,148,519],INK)
	solid(193,406,76,28,FOIL)
	text(hei,"斩杀",208,427,19,INK,5.)
	text(sans,"FINISHING BLOW",285,437,12,FOIL,2.)
	text(han,title,195,501,53,BONE,10.,283.)
	three(18,699)
	prompt(1091,685,INK)

func page():
	solid(0,0,1280,720,BONE)
	poly([0,390,1280,40,1280,720,0,720],COAL)
	poly([0,562,1280,131,1280,168,0,639],FOIL)
	draw_circle(Vector2(987,212),493,FOIL,true,-1,true)
	grains(680,90,248,7.,Color(RUST,.41))
	arcs(987,212,503,4,6.,INK)
	poly([0,136,1290,1,1280,28,0,153],INK)
	text(serif,"LORD",26,126,146,INK,-6.,385.,.0,-.097)
	text(sans,"THE REGENT",436,85,17,INK,2.6,0.,.0,-.097)
	text(han,"碎星开天",29,339,191,INK,-8.,581.,.0,-.127)
	star(596,55,43,INK,-.258)
	rule(8,688,998,384,FOIL,2.8)
	star(541,448,307,FOIL,-.294,1.2,.169)
	print_actor(COAL,0,0,7.)
	poly([0,434,325,348,276,487,0,591],INK)
	text(han,title,27,535,52,BONE,4.,243.,0.,-.268)
	text(hei,"斩杀",31,467,21,FOIL,2.,0.,0.,-.268)
	text(sans,"FINISHING BLOW",96,449,12,SILK,1.53,0.,0.,-.268)
	place_card(445,403,195.,.062,1.213)
	three(45,701)
	prompt(1097,687,INK)

func sanctuary():
	solid(0,0,1280,720,COAL)
	grains(544,211,419,5.86,Color(BLUE,.62))
	draw_circle(Vector2(973,444),613.,INK2,true,-1,true)
	arcs(973,444,583,4,7.,Color(SILK,.67))
	poly([0,620,1280,-210,1280,69,0,666],GOLD)
	poly([0,691,1280,87,1280,96,0,695],BONE)
	poly([0,609,1280,179,1280,254,0,683],INK)
	draw_circle(Vector2(1000,233),463.,BONE,true,-1,true)
	draw_circle(Vector2(1106,134),428.,FOIL,true,-1,true)
	poly([0,634,771,406,825,470,0,740],INK)
	text(serif,"LORD",22,217,293,BONE,-21.,604.,.0,-.034)
	solid(0,235,530,51,COAL)
	rule(0,235,550,235,FOIL,1.3)
	text(hei,"碎星开天",32,270,27,FOIL,6.)
	text(sans,"THE    REGENT",212,266,16,BONE,2.6)
	star(188,261,14,FOIL,-.263)
	star(382,420,271,BONE,-.248,1.13,.15)
	print_actor(INK,0,0,7.)
	cutname(17,671,-.293,1)
	place_card(282,419,213.,-.168,1.24)
	three(81,706)
	prompt(1091,683,INK)


const LACQUER:=Color("140f21")
const CHALK:=Color("fffaec")
const OCHRE:=Color("ffc468")

func fracture(x:float,y:float,angle:float,f:=1.,k:=INK):
	var v:float=f
	draw_set_transform(Vector2(x,y),angle)
	poly([-325*v,0,0,-12*v,374*v,0,0,16*v],k)
	draw_set_transform(Vector2.ZERO)
	star(x,y,66*v,k,angle,.71,.213)

func proof(x:float,y:float,a:float,invert:=false,width:=422.):
	var stock:=LACQUER if not invert else CHALK
	var hue:=CHALK if not invert else INK
	draw_set_transform(Vector2(x,y),a)
	poly([-75,-73,width,-73,width-35.,8,-115,8],stock)
	poly([width+8,-73,width+19,-73,width-17,8,width-28,8],OCHRE)
	poly([17,-74,113,-74,130,-109,34,-109],OCHRE)
	rule(10,9,width-34.,9,OCHRE,1.41)
	draw_set_transform(Vector2.ZERO)
	label(hei,"斩杀",x,y,52,-83.,a,22,INK,5.)
	label(han,title,x,y,81.,-12.,a,56,hue,4.,width-139.)
	var v:=translated(x,y,26,-31,a)
	signet(v.x,v.y,45.,OCHRE,stock,a)

func flarepath(x:float,y:float,r:float,c:Color):
	for i in range(1,6):
		var z:=r+i*6.
		var offset:=sin(i*.6+1.81)
		var st:=PI*(.621+offset*.05)
		draw_arc(Vector2(x,y),z,st,st+1.66+.37*cos(i*3.77),152,c,2.1 if i==2 else 1.,true)
		var p:=Vector2(x,y)+Vector2.from_angle(st+.13*i)*z
		if i%2==1:star(p.x,p.y,12.-i,c,-.18)

func eclipse_type():
	solid(0,0,1280,720,INK)
	poly([0,0,780,0,0,377],OCHRE)
	grains(82,106,283,6.5,Color(RUST,.43))
	draw_circle(Vector2(387,339),353.,COAL,true,-1,true)
	flarepath(387,339,356,CHALK)
	poly([0,640,745,291,1280,41,1280,188,0,661],CHALK)
	poly([0,685,805,417,1280,431,1280,468,0,705],OCHRE)
	draw_circle(Vector2(1006,263),478,INK2,true,-1,true)
	arcs(1006,263,465,3,8.,OCHRE)
	grains(706,33,396,7.,Color(BLUE,.7))
	poly([193,720,955,455,1280,570,1280,720],OCHRE)
	draw_set_transform(Vector2(612,377),-.243)
	poly([-629,-5,381,-167,161,0,-603,85],OCHRE)
	draw_set_transform(Vector2.ZERO)
	star(618,212,141,OCHRE,-.22,1.78,.13)
	star(618,212,87,INK,-.22,1.62,.17)
	text(han,"碎星",61,187,151,CHALK,-4.,319.,.17,-.196)
	text(han,"开天",327,280,145,OCHRE,-11.,269.,.18,-.196)
	text(italic,"Lord",96,254,71,CHALK,0.,164.,.0,-.196)
	text(sans,"THE  REGENT",112,283,14,OCHRE,2.,0.,0.,-.196)
	print_actor(COAL,0,0,4.)
	proof(13,644,-.267)
	place_card(197,396,191.,-.13,1.217)
	three(126,702)
	prompt(1083,683,INK)

func crossing():
	solid(0,0,1280,720,COAL)
	draw_circle(Vector2(335,382),302.,OCHRE,true,-1,true)
	draw_circle(Vector2(462,462),354.,INK2,true,-1,true)
	grains(154,216,401,7.6,Color(BLUE,.71))
	flarepath(458,461,360,CHALK)
	poly([0,0,1280,0,1280,127,0,331],BONE)
	poly([0,316,1280,107,1280,126,0,344],OCHRE)
	poly([0,550,1280,171,1280,293,0,643],OCHRE)
	poly([0,620,1280,204,1280,312,0,680],COAL)
	rule(0,624,1091,266,BONE,3.)
	star(664,332,236,OCHRE,-.21,1.52,.129)
	star(664,332,141,INK,-.21,1.51,.207)
	poly([0,720,54,720,766,471,1280,684,1280,720],OCHRE)
	text(serif,"LORD",34,99,88,INK,-4.,196.,.0,-.155)
	text(sans,"THE REGENT",267,59,16,INK,2.,0.,0.,-.155)
	text(han,"碎星开天",34,264,147,INK,-11.,582.,.036,-.155)
	text(sans,"SHATTERED   STAR",52,299,20,INK,6.,0.,0.,-.155)
	signet(560,192,40,COAL,BONE,-.155)
	print_actor(INK,0,0,5.)
	poly([0,424,289,352,263,480,0,551],INK)
	rule(0,554,264,482,BONE,2.)
	text(hei,"斩杀",27,447,19,OCHRE,2.,0.,0.,-.267)
	text(sans,"FINISHING BLOW",92,431,12,SILK,1.4,0.,0.,-.267)
	text(han,title,23,518,47,BONE,3.,218.,0.,-.267)
	place_card(417,373,206.,.112,1.207)
	three(89,704)
	prompt(1087,681,INK)

func monument():
	solid(0,0,1280,720,COAL)
	draw_circle(Vector2(706,353),427,OCHRE,true,-1,true)
	draw_circle(Vector2(811,397),427,INK2,true,-1,true)
	arcs(811,397,422,3,8.,BONE)
	grains(593,371,403,7.,Color(BLUE,.66))
	poly([0,658,1280,193,1280,656,0,690],BONE)
	poly([0,717,1020,390,1280,471,0,724],OCHRE)
	poly([0,670,976,355,872,470,0,704],INK)
	poly([0,0,287,0,98,522,0,575],BONE)
	for i in 4:text(han,"碎星开天"[i],45,122+i*108,102,INK,0.,106.)
	rule(30,0,30,503,RUST,2.)
	rule(168,0,168,456,RUST,2.)
	text(serif,"LORD",315,118,112,CHALK,-2.,232.)
	text(sans,"THE REGENT",365,158,18,INK,2.3)
	star(585,91,49,INK,-.27)
	print_actor(INK,0,0,5.)
	place_card(328,310,243.,-.117,1.142)
	proof(31,599,-.27)
	three(126,701)
	prompt(1083,688,INK)

func lacuna():
	solid(0,0,1280,720,LACQUER)
	grains(474,73,337,5.8,Color(BLUE,.56))
	poly([0,610,823,207,1280,301,1280,720,0,720],OCHRE)
	poly([0,631,871,338,1280,283,1280,376,0,673],COAL)
	draw_circle(Vector2(1041,259),550.,OCHRE,true,-1,true)
	draw_circle(Vector2(1079,195),513.,LACQUER,true,-1,true)
	arcs(1079,195,482,2,6.,CHALK)
	arcs(1079,195,486,1,5.,OCHRE)
	poly([72,546,1280,51,1280,139,301,526],CHALK)
	draw_circle(Vector2(423,298),164.,COAL,true,-1,true)
	star(451,304,204,OCHRE,-.271,1.87,.223)
	star(451,304,169,LACQUER,-.271,1.96,.223)
	star(451,304,118,CHALK,-.271,2.31,.17)
	text(serif,"LORD",37,108,113,CHALK,-7.,278.,.0)
	text(sans,"THE  REGENT",59,139,13,OCHRE,5.4)
	rule(43,168,329,168,OCHRE,2.)
	text(han,"碎星开天",40,249,78,OCHRE,-5.,324.,.038,-.032)
	star(339,74,22,OCHRE,-.271,1.32)
	print_actor(INK,0,0,5.)
	place_card(222,395,238.,-.131,1.18)
	proof(18,621,-.27,false)
	three(88,699)
	prompt(1083,688,INK)


var dies:Array[Texture2D]=[]
var letters:=ColorRect.new()
var metal:=ShaderMaterial.new()

func title_die(brush:bool,x:float,y:float,w:float,h:float,angle:float,dx:float,dy:float,first:Color,second:Color,shadow:=Color(COAL,.9)):
	letters.visible=true
	if not letters.is_inside_tree():
		add_child(letters)
		move_child(letters,0)
		letters.mouse_filter=Control.MOUSE_FILTER_IGNORE
		metal.shader=preload("res://letter.gdshader")
		letters.material=metal
	letters.size=Vector2(w*1.53,h*1.27)
	letters.position=Vector2(x,y)-Vector2(.11*w,.116*h).rotated(angle)
	letters.rotation=angle
	metal.set_shader_parameter("etching",dies[1 if brush else 0])
	metal.set_shader_parameter("brush",float(brush))
	metal.set_shader_parameter("gold",second)
	metal.set_shader_parameter("ivory",first)
	metal.set_shader_parameter("cast",shadow)
	metal.set_shader_parameter("shift",Vector2(dx/w,dy/h))

func finisher(x:float,y:float,a:float,w:float,negative:=false):
	var base:=CHALK if negative else INK
	var other:=INK if negative else CHALK
	draw_set_transform(Vector2(x,y),a)
	poly([-128,-73,w,-73,w-33.,8,-138,8],base)
	poly([w+6,-73,w+16,-73,w-16,8,w-27,8],OCHRE)
	poly([2,-73,87,-73,101,-103,16,-103],OCHRE)
	rule(-195,11,w-33.,11,FOIL,2.)
	draw_set_transform(Vector2.ZERO)
	label(hei,"斩杀",x,y,28,-80.,a,19,INK,6.)
	label(han,title,x,y,78,-12.,a,55,other,5.,w-134.)
	var center:=translated(x,y,22,-32,a)
	signet(center.x,center.y,37,OCHRE,base,a)

func tokens(x:float,y:float):
	draw_set_transform(Vector2(x,y))
	poly([-146,-65,494,-65,459,19,-164,18],COAL)
	poly([497,-65,505,-65,473,17,465,17],OCHRE)
	rule(-202,-67,502,-67,OCHRE,2.)
	draw_set_transform(Vector2.ZERO)
	numbers(x,y-13.,0)

func seal(brush:bool,mode:int):
	solid(0,0,1280,720,COAL)
	grains(332,76,421,6.7,Color(BLUE,.49))
	draw_circle(Vector2(999,354),521.,INK2,true,-1,true)
	flarepath(999,354,522,SILK)
	poly([0,539,1280,-52,1280,151,0,642],OCHRE)
	poly([0,657,1280,152,1280,284,0,688],BONE)
	poly([0,666,1280,228,1280,415,0,736],INK)
	poly([0,726,1280,412,1280,780,0,785],FOIL)
	poly([0,533,1160,14,0,550],CHALK)
	if mode==0:
		draw_circle(Vector2(175,49),316.,INK2,true,-1,true)
		arcs(175,49,323,4,5.,Color(SILK,.47))
		grains(129,56,396,6.3,Color(BLUE,.73))
		star(655,271,165,OCHRE,-.258,1.83,.218)
		star(655,271,136,COAL,-.258,1.89,.178)
		text(serif,"LORD",446,68,58,BONE,-2.,158.,.0,-.09)
		text(sans,"THE REGENT",477,91,11,SILK,2.31,0.,.0,-.09)
		title_die(brush,28,52,534,314,-.097,74,0,CHALK,OCHRE)
	else:
		draw_circle(Vector2(177,49),387.,CHALK,true,-1,true)
		arcs(177,49,393,2,5.,Color(SILK,.81))
		grains(171,37,334,5.7,Color(OCHRE,.57))
		poly([0,315,587,123,663,308,0,497],INK)
		signet(525,113,54,OCHRE,INK,-.22)
		text(serif,"LORD",312,331,54,BONE,-2.,153.,.0,-.227)
		text(sans,"THE REGENT",336,347,10,SILK,2.,0.,.0,-.227)
		title_die(brush,12,69,522,267,-.16,48,24,INK,OCHRE,Color(INK,.0))
	print_actor(INK,0,0,4.)
	finisher(26,648,-.269,402.)
	place_card(167,382,198.,-.124,1.207)
	tokens(29,720)
	prompt(1083,684,INK)

func trims(x:float,y:float,a:float,st:=0):
	draw_set_transform(Vector2(x,y),a)
	poly([-96,-74,374,-74,346,9,-155,9],COAL)
	poly([378,-74,389,-74,361,9,350,9],OCHRE)
	poly([4,-74,97,-74,110,-103,16,-103],OCHRE)
	rule(-183,12,346,12,OCHRE,2.)
	draw_set_transform(Vector2.ZERO)
	label(hei,"斩杀",x,y,24,-81,a,20,INK,8.)
	label(han,title,x,y,74,-11,a,53,CHALK,6.,245.)
	var q:=translated(x,y,32,-33,a)
	star(q.x,q.y,32.,OCHRE,a,1.29,.29)
	star(q.x,q.y,14.,COAL,a,1.21,.21)
	if st==1:label(sans,"FINISHING    BLOW",x,y,138.,-84.,a,12,INK,2.)
func footer(f:=0):
	if f!=1:
		poly([-40,649,561,649,532,720,-40,720],COAL)
		poly([566,649,575,649,546,720,538,720],OCHRE)
		rule(0,648,561,648,SILK,1.45)
		numbers(41,702,0)
	else:
		poly([-40,643,557,643,528,720,-40,720],BONE)
		poly([561,643,571,643,541,720,533,720],OCHRE)
		numbers(41,699,1)
	poly([1047,651,1280,651,1280,699,1026,699],INK)
	prompt(1097,681,BONE)

func streaks(angle:=.0,clr:=OCHRE):
	draw_set_transform(Vector2(1003,316),angle)
	for i in 13:
		var r:=526+i*3.21+sin(.4*i)*8.7
		draw_arc(Vector2.ZERO,r,-3.14+i*.018,1.22,196,Color(clr,.64 if i%6==0 else .21),.68 if i%5>0 else 1.43,true)
	for k in 25:
		var theta:=1.57+.065*k
		var w:=13. if k%4==0 else 5.
		var v:=Vector2.from_angle(theta)
		draw_line(v*526,v*(526-w),Color(clr,.7),1.41,true)
	draw_set_transform(Vector2.ZERO)

func diagonals(q:int):
	solid(0,0,1280,720,COAL)
	draw_circle(Vector2(73,74),604.,Color("19142d"),true,-1,true)
	grains(98,27,584,6.3,Color(BLUE,.44))
	draw_circle(Vector2(1003,316),525.,INK,true,-1,true)
	streaks(.0,SILK)
	poly([-6,540,1280,-49,1280,132,0,622],OCHRE)
	poly([-6,526,1142,12,0,553],CHALK)
	poly([0,618,1280,130,1280,268,0,669],BONE)
	poly([0,624,1280,218,1280,408,0,746],INK)
	poly([0,723,1280,393,1280,780,0,783],FOIL)
	if q==0:
		star(671,279,148,OCHRE,-.247,1.51,.242)
		star(671,279,125,COAL,-.247,1.57,.188)
		title_die(false,29,37,522,268,-.077,53,0,CHALK,OCHRE)
		text(serif,"LORD",419,72,60,MILK,-3.,175.,.0,-.081)
		text(sans,"THE   REGENT",444,98,12,OCHRE,2.31,0.,.0,-.081)
		star(606,53,10,OCHRE,-.08,1.27,.289)
		star(75,204,11,CHALK,-.15,1.4)
		star(387,94,5.,OCHRE)
	if q==1:
		poly([0,0,675,0,692,91,0,299],BONE)
		poly([0,310,688,104,0,326],OCHRE)
		poly([0,0,423,0,393,49,0,89],COAL)
		text(serif,"LORD",30,67,60,BONE,-2.,164.,.0,-.1)
		text(sans,"THE   REGENT",231,42,16,OCHRE,2.6,0.,.0,-.1)
		star(214,41,10,OCHRE,-.1,1.6,.28)
		text(han,"碎星开天",25,236,123,COAL,-3.,557.,.0,-.238)
		star(604,63,51,COAL,-.234,1.18,.23)
		star(604,63,31,OCHRE,-.234,1.19,.26)
		text(sans,"SHATTERED  STAR",299,189,12,COAL,2.3,.0,.0,-.245)
		poly([295,217,737,87,756,137,296,273],INK)
		text(sans,"FINISHING   BLOW",355,236,23,OCHRE,4.,.0,.0,-.29)
		star(689,131,11,OCHRE,-.25,1.3)
	print_actor(INK,0,0,4.4)
	trims(35,626,-.267,1)
	place_card(177,361,205.,-.117,1.207)
	footer(0)

func sunblack():
	diagonals(0)

func daywhite():
	diagonals(1)

func lithosun():
	solid(0,0,1280,720,INK)
	draw_circle(Vector2(98,682),676.,OCHRE,true,-1.,true)
	grains(329,45,576,5.1,Color(CRIMSON,.374))
	draw_circle(Vector2(139,75),416.,COAL,true,-1.,true)
	grains(152,5,379,6.1,Color(BLUE,.49))
	arcs(139,75,422,2,6.2,INK)
	poly([0,205,808,78,815,92,0,284],CRIMSON)
	poly([0,296,1280,123,1280,374,0,532],BONE)
	poly([0,634,1280,209,1280,442,0,756],INK)
	poly([0,720,1280,396,1280,768,0,752],OCHRE)
	text(serif,"LORD",50,150,164,CHALK,-12.,447.,.0,-.123)
	rule(58,166,488,113,OCHRE,1.73)
	text(sans,"THE   REGENT",68,193,21,GOLD,5.,.0,.0,-.123)
	star(562,45,62,CHALK,-.271,1.83,.241)
	star(562,45,39,COAL,-.271,1.95,.186)
	text(han,"碎星开天",320,318,66,COAL,2.,306.,.0,-.146)
	text(sans,"S H A T T E R E D    S T A R",337,343,11,INK,1.93,.0,.0,-.146)
	print_actor(INK,0,0,5.)
	trims(35,626,-.267)
	place_card(172,365,204.,-.081,1.207)
	footer(1)

func afterimage():
	solid(0,0,1280,720,BONE)
	grains(302,30,581,7.1,Color(OCHRE,.7))
	draw_circle(Vector2(1002,321),546.,INK,true,-1.,true)
	arcs(1002,321,551,3,6.,INK,.0,TAU)
	poly([0,396,828,-10,1280,9,0,608],OCHRE)
	poly([-12,156,832,-18,902,189,-12,474],COAL)
	poly([0,613,1280,123,1280,424,0,753],INK)
	poly([0,719,1280,397,1280,752,0,760],FOIL)
	poly([0,164,594,29,0,147],CRIMSON)
	star(617,153,138,CRIMSON,-.227,1.92,.211)
	star(617,153,124,OCHRE,-.227,1.93,.193)
	grains(64,323,315,7.,Color(BLUE,.47))
	text(serif,"LORD",38,107,103,INK,-6.,271.,.0,-.142)
	text(sans,"THE   REGENT",341,49,13,INK,2.,.0,.0,-.142)
	title_die(false,26,141,510,208,-.197,36,-2,CHALK,OCHRE)
	print_actor(COAL,0,0,5.2)
	trims(35,626,-.267)
	place_card(178,387,192.,-.093,1.207)
	footer(0)

var trial_bg:=ColorRect.new()
var trial_mat:=ShaderMaterial.new()
func clear_foil(q:int):
	if not trial_bg.is_inside_tree():
		add_child(trial_bg)
		trial_bg.show_behind_parent=true
		trial_bg.mouse_filter=Control.MOUSE_FILTER_IGNORE
		trial_mat.shader=preload("res://altair.gdshader")
		trial_bg.material=trial_mat
		trial_bg.size=Vector2(1280,720)
	trial_bg.visible=true
	trial_mat.set_shader_parameter("model",float(q))
	trial_mat.set_shader_parameter("phase",.63)
func lancets():
	poly([-60,650,574,650,537,720,-60,720],COAL)
	poly([581,650,591,650,554,720,544,720],OCHRE)
	rule(0,649,575,649,OCHRE,1.58)
	for i in 3:
		var tx:=29.+170.*i
		text(hei,["伤害","溢出","回合"][i],tx,680,16,OCHRE,3.)
		text(sans,["DMG","OVER","TURN"][i],tx,700,11,BONE,1.8)
		text(serif,["156","71","9"][i],tx+59.,701,45,CHALK,-1.,[75.,54.,27.][i])
		if i<2:rule(tx+157,665,tx+143,701,OCHRE,1.45)
	poly([1062,655,1280,655,1280,701,1038,701],INK)
	poly([1047,655,1052,655,1029,701,1024,701],OCHRE)
	prompt(1105,684.,CHALK)
func tableau(q:int):
	clear_foil(q)
	var negative:=(q==2)
	var star_ink:=INK if negative else BONE
	var accent:=CRIMSON if q==3 else OCHRE
	if q==3:
		text(serif,"LORD",30,83,84,CHALK,-5.,221.,.0,-.114)
		text(sans,"THE   REGENT",291,46,14,OCHRE,2.4,.0,.0,-.114)
		rule(30,107,476,52,OCHRE,2.)
		title_die(false,28,118,513,187,-.139,36,-32,CHALK,OCHRE)
	else:
		text(serif,"LORD",414,70,62,star_ink,-3.,159.,.0,-.095)
		text(sans,"THE   REGENT",427,95,12,accent if not negative else INK,2.61,0.,.0,-.095)
		title_die(false,24,37,505,244,-.107,47,0,star_ink,OCHRE if not negative else INK,Color(COAL,.87 if not negative else .0))
		star(86,194,13,star_ink,-.217,1.4,.228)
		star(385,88,5.,OCHRE)
		if q==0:star(609,43,16,OCHRE,-.265,1.23,.25)
	print_actor(COAL,0,0,4.2)
	trims(37,628,-.27)
	place_card(171,365 if q!=3 else 377,215. if q!=3 else 208.,-.112,1.207)
	lancets()
func punch():
	tableau(0)
func coal():
	tableau(1)
func frost():
	tableau(2)
func fire():
	tableau(3)

func ribbon(x:float,y:float,mode:int):
	var angle:=-.247 if mode==1 else 0.
	draw_set_transform(Vector2(x,y),angle)
	poly([4,-62,518,-62,463,58,-56,54],COAL)
	poly([526,-62,533,-62,484,52,476,52],OCHRE)
	rule(4.,-63.,518.,-63.,SILK,1.36)
	draw_set_transform(Vector2.ZERO)
	for i in 3:
		var u:float=23.+[0.,166.,324.][i]
		label(hei,["伤害","溢出","回合"][i],x,y,u,-31,angle,15,OCHRE,4.)
		label(sans,["DMG","OVER","TURN"][i],x,y,u,-12,angle,10,BONE,2.)
		label(serif,["156","71","9"][i],x,y,u+52.,-9,angle,47,CHALK,-1.,[73.,51.,28.][i])
		if i<2:
			var k:=translated(x,y,u+[149.,134.][i],-48.,angle)
			var b:=translated(x,y,u+[131.,116.][i],-8.,angle)
			rule(k.x,k.y,b.x,b.y,OCHRE,1.4)
func firstlight(q:int):
	clear_foil(4+q)
	text(serif,"LORD",394.,68.,60,BONE,-2.2,167.,.0,-.077)
	rule(395.,81.,563.,68.,Color(OCHRE,.8),.93)
	text(sans,"THE   REGENT",414.,103.,13,OCHRE,2.7,0.,.0,-.077)
	star(67.,203.,9.,BONE,-.21,1.37,.196)
	star(93.,197.,4.,GOLD,-.21,1.27)
	star(384.,131.,4.,OCHRE)
	title_die(false,22,34,471,230,-.094,50,-4,CHALK,OCHRE)
	if q==1:
		ribbon(294,720,0)
	if q==3:
		ribbon(189,768,1)
	print_actor(COAL,0,0,4.4)
	trims(37,622,-.264)
	if q==0:
		ribbon(308,720,0)
	elif q==2:
		ribbon(90,722,0)
	place_card(174,367,209.,-.121,1.207)
	poly([1063,658,1280,658,1280,702,1044,702],INK)
	poly([1048,658,1053,658,1034,702,1029,702],OCHRE)
	prompt(1103,685,BONE)
func lapis():
	firstlight(0)
func garnet():
	firstlight(1)
func citrus():
	firstlight(2)
func sunspot():
	firstlight(3)

func _draw():
	if not pose:return
	letters.visible=false
	match selection:
		0:litho()
		1:zenith()
		2:twin()
		3:eclipse()
		4:sliver()
		5:scroll()
		6:page()
		7:sanctuary()
		8:eclipse_type()
		9:crossing()
		10:monument()
		11:lacuna()
		12,13,14,15:seal(selection%2==1,1 if selection>13 else 0)
		16:sunblack()
		17:daywhite()
		18:lithosun()
		19:afterimage()
		20:punch()
		21:coal()
		22:frost()
		23:fire()
		24:lapis()
		25:garnet()
		26:citrus()
		27:sunspot()
