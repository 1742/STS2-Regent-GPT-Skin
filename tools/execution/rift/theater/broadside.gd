extends Node2D
## The moving print is independent of any scene. advance() expects time from the first turn frame.
const Broadsheet=preload("res://type.gd")
const GATE:=Vector2(1280.,720.)
const REST:=Vector2(173.,368.)
const PICK:=Vector2(314.,277.)
const SEAT:=211.
const FULL:=402.
const GUIDE:=Vector2(646.,557.)
const CUT:=36.
const HOURS:=588.
const RATE:=24.
const ORN:=Color("ffc269")
const WARM:=Color("fffaf0")
const INK:=Color("090616")
var sky:=ColorRect.new()
var dome:=ShaderMaterial.new()
var mast:=Broadsheet.new()
var script_title:=ColorRect.new()
var gild:=ShaderMaterial.new()
var actor:=ColorRect.new()
var stage:=ShaderMaterial.new()
var front:=Node2D.new()
var badge:=Broadsheet.new()
var score:=Broadsheet.new()
var cue:=Broadsheet.new()
var card:=ColorRect.new()
var foil:=ShaderMaterial.new()
var stats:Array=[]
var english:=false
var design:=0
var cycle:=0.
var center:=REST
var height:=.0
var angle:=Vector2.ZERO
var steer:=Vector2.ZERO
var zoom:=.0
var launch:=.0
var width_ratio:=1.207
var hover:=false
var lead:=.0
var time:=0.
var lit:=0.
var active:=false
var art: Texture2D
var pass_id:=-1
var pass_blink:=-1
var last_frame:=0
var lock:=false

func rectangle(item:ColorRect, ink:ShaderMaterial, shader:Shader):
	ink.shader=shader
	item.size=GATE
	item.material=ink
	item.mouse_filter=Control.MOUSE_FILTER_IGNORE
	add_child(item)

func prepare(die:Texture2D, zone:Vector4):
	rectangle(sky,dome,preload("res://zenith.gdshader"))
	mast.setup(0)
	add_child(mast)
	rectangle(script_title,gild,preload("res://letter.gdshader"))
	gild.set_shader_parameter("etching",die)
	gild.set_shader_parameter("gold",ORN)
	gild.set_shader_parameter("ivory",WARM)
	gild.set_shader_parameter("cast",Color(INK,.93))
	measure_title()
	rectangle(actor,stage,preload("res://portrait.gdshader"))
	stage.set_shader_parameter("zone",zone)
	add_child(front)
	badge.setup(1)
	score.setup(2)
	cue.setup(3)
	front.add_child(badge)
	front.add_child(score)
	front.add_child(cue)
	rectangle(card,foil,preload("res://prism.gdshader"))
	foil.set_shader_parameter("ratio",width_ratio)
	foil.set_shader_parameter("warm",1.)
	reset()

func measure_title():
	var w:=473.
	var h:=226.
	var anchor:=Vector2(22.,38.)
	script_title.rotation=-.094
	script_title.size=Vector2(1.53*w,1.27*h)
	script_title.pivot_offset=Vector2(.11*w,.116*h)
	script_title.position=anchor-script_title.pivot_offset
	gild.set_shader_parameter("shift",Vector2(53./w,3./h))

func bind_play(live:Array, picture:Texture2D) -> bool:
	# Keep a reference to the caller's live slot array. The stats can still change after the ink lands.
	if live.size()!=6 or picture==null or str(live[0]).strip_edges().is_empty():return false
	for i in range(2,6):
		if typeof(live[i])!=TYPE_INT or int(live[i])<0:return false
	if picture is AtlasTexture:
		var part:=picture.get_image()
		if part==null or part.is_empty():return false
		if not part.has_mipmaps():part.generate_mipmaps()
		picture=ImageTexture.create_from_image(part)
	if picture.get_width()<1 or picture.get_height()<1:return false
	stats=live
	for p in [mast,badge,score,cue]:
		p.live=live
		p.queue_redraw()
	art=picture
	foil.set_shader_parameter("image_h",clampf(float(art.get_height())/art.get_width(),.696,.768))
	foil.set_shader_parameter("art",art)
	return true

func card_name() -> String:
	if stats.is_empty():return ""
	if english and str(stats[1])!="":return str(stats[1])
	return str(stats[0])

func reset():
	zoom=0.
	launch=0.
	height=0.
	steer=Vector2.ZERO
	hover=false
	lit=0.
	lock=false
	pass_id=-1
	pass_blink=-2
	stage.set_shader_parameter("close_eye",false)
	card.scale=Vector2.ONE
	card.modulate=Color.WHITE
	front.modulate=Color.WHITE
	modulate=Color.WHITE
	active=false
	hide()

func register_pose(j:int, pose:Texture2D, k:int, blink:Texture2D):
	if pose==null:
		actor.hide()
		pass_id=-1
		return
	if pass_id!=j:
		stage.set_shader_parameter("cel",pose)
		pass_id=j
	if pass_blink!=k:
		stage.set_shader_parameter("close_eye",blink!=null)
		if blink:stage.set_shader_parameter("eyelid",blink)
		pass_blink=k
	actor.show()

func aim(f:float,dt:float,pointer:Vector2,phi:float):
	var dock:=REST+Vector2(1.83*sin(phi),2.8*sin(2.*phi-.76))
	var within:=touches(pointer,1.03) if card.visible else false
	var idle_area:=(pointer-dock).rotated(.12).abs()/SEAT
	var whole:=(pointer-PICK).abs()/FULL
	var over:=idle_area.x<.607 and idle_area.y<.504
	var keep:=whole.x<.698 and whole.y<.582
	var near:=f>35. and (within or over or (hover and keep))
	hover=near and not lock
	zoom=move_toward(zoom,1. if hover else 0.,dt*(4.37 if hover else 4.98))
	var m:=smoothstep(.0,1.,zoom)
	var u:=smoothstep(21.93,35.37,f)
	launch=u
	# Trace the first inch along the long facet. Release into the sky after the flash.
	var path:=GUIDE.bezier_interpolate(Vector2(430.,616.),Vector2(344.,305.),dock,u)
	center=path.lerp(PICK,m)
	var turn:=smoothstep(21.38,34.1,f)
	height=lerpf(SEAT,FULL,m)*turn*(1.+.215*sin(PI*turn))
	var focus:=((pointer-PICK)/Vector2(233.,191.)).clamp(-Vector2.ONE,Vector2.ONE)
	steer=steer.lerp(focus,1.-exp(-dt*14.85))
	var idle:=Vector2(.11+.09*sin(phi+.31),-.068-.071*cos(phi*2.+.245))
	angle=idle.lerp(Vector2(-.357*steer.x,.378*steer.y),m)
	angle.x-=1.211*(1.-turn)
	card.visible=height>1.
	card.size=Vector2.ONE*height*1.92
	card.pivot_offset=card.size*.5
	card.position=center-card.pivot_offset
	card.rotation=(-.119+.009*sin(phi*2.-.13))*(1.-m)-.639*(1.-u)
	foil.set_shader_parameter("reveal",turn+.15*(1.-turn))
	foil.set_shader_parameter("phase",phi+.636)
	foil.set_shader_parameter("tilt",angle)
	foil.set_shader_parameter("zoom",m)
	foil.set_shader_parameter("flare",.52*exp(-pow((f-34.88)/2.41,2.))+3.265*exp(-pow((f-24.27)/2.22,2.)))
	active=f>34. and pointer.y>647. and pointer.x>(1010. if english else 1046.) and pointer.y<708.
	lit=move_toward(lit,float(active),dt*6.5)
	lead=m

func touches(p:Vector2, margin:=1.) -> bool:
	if height<1.:return false
	var uv:=(p-center).rotated(-card.rotation)/height
	var em:=Vector3(0.,0.,2.84)
	var ray:=Vector3(uv.x,uv.y,-em.z)
	var a:=angle.x
	var b:=angle.y
	var axis:=Vector3(cos(a),0.,-sin(a))
	var vertical:=Vector3(sin(a)*sin(b),cos(b),cos(a)*sin(b))
	var normal:=axis.cross(vertical)
	if absf(ray.dot(normal))<.001:return false
	var point:=em-ray*(em.dot(normal)/ray.dot(normal))
	return absf(point.dot(axis))<.5*margin*width_ratio and absf(point.dot(vertical))<.5*margin

func advance(local:float,dt:float,pointer:Vector2):
	time=local
	var f:=local*RATE
	var age:=f-CUT
	var q:=fposmod(age,HOURS)/HOURS
	last_frame=floori(f+.00001)
	cycle=q
	var phase:=q*3.
	var glyph:=smoothstep(18.,31.,f)
	var open:=smoothstep(11.,24.,f)
	if f<10.:
		hide()
		return
	show()
	aim(f,dt,pointer,TAU*phase)
	dome.set_shader_parameter("phase",q*2.)
	dome.set_shader_parameter("drift",q)
	dome.set_shader_parameter("exposure",f)
	dome.set_shader_parameter("fold",open)
	dome.set_shader_parameter("throb",.48)
	dome.set_shader_parameter("varnish",fposmod(phase+.396,1.))
	dome.set_shader_parameter("accent",.56 if design==0 else (.0 if design==1 else 1.))
	dome.set_shader_parameter("print_kind",float(design))
	stage.set_shader_parameter("exposure",f)
	stage.set_shader_parameter("shadow",smoothstep(16.,24.,f))
	stage.set_shader_parameter("blend",smoothstep(10.,13.55,f))
	stage.set_shader_parameter("depth",lead)
	var jewel:=Vector2(590.,586.).lerp(GUIDE,smoothstep(18.65,20.78,f)).lerp(Vector2(632.,542.),smoothstep(21.,28.,f))
	stage.set_shader_parameter("jewel",jewel)
	var glint:=pow(.5+.5*sin(TAU*phase),5.)
	var tone:=1.-smoothstep(.0,.82,lead)
	mast.step(f,glint,lead,lit,english,design)
	mast.modulate.a*=tone
	script_title.visible=glyph>.001
	script_title.modulate.a=tone
	gild.set_shader_parameter("travel",glyph)
	gild.set_shader_parameter("pulse",smoothstep(25.,43.,f))
	for item in [badge,score,cue]:
		item.step(f,glint,lead,lit,english,design)
