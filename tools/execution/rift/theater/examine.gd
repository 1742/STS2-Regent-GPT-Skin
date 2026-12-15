extends SceneTree
## Isolated input / replay and asset tests, runs headless. See capture.gd for rendered proofs.
var app:=preload("res://stage.gd").new()
var count:=0
var fails:=0
var signals:=0

func _initialize():run.call_deferred()
func expect(ok:bool,message:String):
	count+=1
	if not ok:
		fails+=1
		printerr("FAIL ",message)
func key(k:int):
	var e:=InputEventKey.new()
	e.keycode=k
	e.pressed=true
	app.handle(e)
func pad(n:int):
	var e:=InputEventJoypadButton.new()
	e.button_index=n
	e.pressed=true
	app.handle(e)
func mouse(n:int):
	var e:=InputEventMouseButton.new()
	e.button_index=n
	e.pressed=true
	app.handle(e)
func one(t:int,p:=Vector2.ZERO):
	expect(app.audition(t,p),"display "+str(t))
func through(i:int,j:int,p:=Vector2.ZERO):
	for n in range(i,j):one(n,p)
func turn():
	signals+=1
func tap(action:int):
	match action:
		0:mouse(MOUSE_BUTTON_LEFT)
		1:key(KEY_ESCAPE)
		2:key(KEY_SPACE)
		3:key(KEY_ENTER)
		4:pad(JOY_BUTTON_A)
		5:pad(JOY_BUTTON_B)
		6:key(KEY_KP_ENTER)

func run():
	app.manual=true
	app.flags=OS.get_cmdline_user_args()
	root.add_child(app)
	expect(app.ready_ok,"stage and streams")
	if not app.ready_ok:
		quit(1)
		return
	var p:=app.panel
	var fold:=app.exit_press
	var c:=app.reader
	app.finished.connect(turn)
	app.replay()
	expect(c.prepared and app.picture.visible and not p.visible,"first picture")
	expect(c.manifest.plates.size()==380,"plate count")
	expect(c.manifest.maps.size()==41,"41 mask frames")
	expect(c.eyes.size()>70 and c.period==1764,"gaze")
	var has:=0
	var bright:=0
	for t in c.period:
		var k:=c.need(c.hold+t,2)
		if k>=0:
			has+=1
			expect(c.need(c.hold+t,1)-36==k%100,"correct eye texture")
		if k>=200:bright+=1
	expect(has>=75 and bright>=35,"blinks")
	one(7)
	tap(0)
	expect(not app.busy,"inhibit accidental click during fracture")
	mouse(MOUSE_BUTTON_WHEEL_UP)
	expect(app.selected==4,"wheel back wraps")
	mouse(MOUSE_BUTTON_WHEEL_DOWN)
	expect(app.selected==0,"wheel forward wraps")
	key(KEY_LEFT)
	expect(app.selected==4,"left")
	key(KEY_RIGHT)
	expect(app.selected==0,"right")
	key(KEY_P)
	expect(app.pause,"pause")
	key(KEY_P)
	expect(not app.pause,"resume")
	key(KEY_TAB)
	expect(p.card_name()=="Sovereign Blade","English")
	key(KEY_H)
	expect(not app.stay,"timed")
	key(KEY_H)
	expect(app.stay,"hold")
	key(KEY_TAB)
	for i in app.CASES.size():
		app.switch_to(i)
		expect(app.selected==i and p.art!=null and p.card_name()==app.CASES[i].zh,"loaded art #"+str(i))
	app.switch_to(0)
	var art:Texture2D=p.art
	expect(not app.bind_play([],art),"empty")
	expect(not app.bind_play(["","ENG",1,1,0,1],art),"missing label")
	expect(not app.bind_play(["a","b",-99,2,1,1],art),"negative stats")
	expect(not app.bind_play(["a","b",8.1,2,1,1],art),"noninteger")
	var live:=["月宴","Feast",4,3,0,3]
	var atlas:=AtlasTexture.new()
	atlas.atlas=art
	atlas.region=Rect2(Vector2.ZERO,art.get_size())
	expect(app.bind_play(live,atlas),"atlas")
	live[2]=321
	expect(p.stats[2]==321 and p.card_name()=="月宴","live stats")
	app.switch_to(0)
	key(KEY_I)
	expect(app.number==c.impact,"jump to print")
	for n in c.manifest.maps.keys():
		one(int(n))
		expect(app.projection.get_shader_parameter("pass_kind")==int(c.manifest.maps[n][0]),"projection")
	key(KEY_L)
	expect(app.number==c.turn,"jump to turn")
	through(c.turn,c.turn+10)
	expect(not p.visible,"before type")
	through(c.turn+10,c.hold)
	expect(p.visible and not app.picture.visible and p.pass_id==35,"last turn cel")
	one(c.hold)
	expect(p.pass_id==36,"wind begins")
	one(c.hold+16)
	expect(p.pass_blink<0,"open")
	one(c.hold+17)
	expect(p.pass_blink==108,"half")
	one(c.hold+18)
	expect(p.pass_blink==209,"closed")
	one(c.hold+22)
	expect(p.pass_blink<0,"open again")
	expect(p.touches(p.center) and not p.touches(p.center+Vector2(137.,187.)),"rest hit test")
	through(c.hold+23,c.hold+32,p.center)
	expect(p.hover and p.zoom==1. and p.touches(p.center),"hover")
	through(c.hold+32,c.hold+39,Vector2(486.,174.))
	expect(p.angle.x<-.11 and p.angle.y<-.11 and p.zoom==1.,"follow cursor")
	through(c.hold+39,c.hold+48,Vector2(120.,421.))
	expect(p.angle.x>.08 and p.angle.y>.1,"tilt bottom")
	through(c.hold+48,c.hold+57,Vector2(1210.,687.))
	expect(not p.hover and p.zoom==0. and p.lit==1.,"release to cue")
	for j in range(1,4):
		key(KEY_1+j-1)
		expect(p.design==j-1,"palette "+str(j))
	key(KEY_1)
	for i in 7:
		var before:=signals
		var f:int=[517,28,183,300,355,374,1290][i]
		app.replay(f)
		expect(not app.busy and not app.done and not fold.covered and not fold.veil.visible,"fresh replay")
		if i==0:
			through(f,f+9,Vector2(175.,373.))
			expect(p.zoom==1.,"enlarged click")
		if i==6:key(KEY_P)
		tap(i)
		expect(app.busy and not app.pause and fold.frame==.0 and not app.done,"exit begins")
		expect(fold.held==(i==0 or i==6),"transport card")
		if i==0:expect(fold.focus==p.PICK,"hold click focus")
		var serial:int=fold.begins
		tap(i)
		key(KEY_R)
		expect(serial==fold.begins and app.busy,"double trigger guarded")
		through(1,9)
		expect(not fold.covered and fold.veil.visible,"old picture intact")
		one(9)
		expect(fold.covered and not app.picture.visible and not p.visible,"handoff")
		through(10,24)
		expect(not app.done and signals==before,"no early signal")
		one(24)
		one(25)
		expect(app.done and signals==before+1 and not fold.veil.visible,"one completion")
	key(KEY_R)
	expect(app.number==0 and not app.done and not app.busy and app.picture.visible,"rewind from done")
	expect(c.issues.is_empty(),"decode ok")
	print("TEST ",count-fails,"/",count,"  closed ",signals,"   lid frames ",has)
	quit(0 if fails==0 else 1)
