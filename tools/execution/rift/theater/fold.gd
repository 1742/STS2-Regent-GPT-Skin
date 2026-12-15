extends Node2D
## Immutable origin on click. The borrowed screen and the live poster are hidden only under full cover.
signal completed
const RATE:=24.
const HANDOFF:=9.
const FINISH:=24.
var veil:=ColorRect.new()
var pass_ink:=ShaderMaterial.new()
var main:=AudioStreamPlayer.new()
var tail:=AudioStreamPlayer.new()
var gain:=.79
var frame:=-1.
var begins:=0
var completions:=0
var covered:=false
var held:=false
var focus:=Vector2.ZERO
var turn:=0.
var taper:=1.
var original_tilt:=Vector2.ZERO
func prepare(suite:AudioStream,exit_note:AudioStream):
	veil.size=Vector2(1280.,720.)
	veil.mouse_filter=Control.MOUSE_FILTER_IGNORE
	pass_ink.shader=preload("res://coda.gdshader")
	veil.material=pass_ink
	add_child(veil)
	veil.hide()
	add_child(main)
	add_child(tail)
	main.stream=suite
	tail.stream=exit_note
	volume()
func volume():
	main.volume_linear=gain*taper
	tail.volume_linear=gain
func stop():
	main.stop()
	tail.stop()
func release():
	stop()
	main.stream=null
	tail.stream=null
func reset(at:float):
	stop()
	taper=1.
	frame=-1.
	held=false
	covered=false
	veil.hide()
	volume()
	if main.stream and at<main.stream.get_length():main.play(at)
func start(panel):
	if frame>=0.:return
	begins+=1
	frame=0.
	panel.lock=true
	held=panel.visible and panel.card.visible and panel.height>14.
	focus=panel.center if held else Vector2(642.,365.)
	turn=panel.card.rotation
	original_tilt=panel.angle
	pass_ink.set_shader_parameter("origin",focus)
	pass_ink.set_shader_parameter("frame",frame)
	pass_ink.set_shader_parameter("holding",held)
	veil.show()
	if tail.stream:tail.play()
func step(by:float,panel,picture:CanvasItem):
	if frame<0. or frame>=FINISH:return
	frame=minf(FINISH,frame+by*RATE)
	taper=1.-smoothstep(.0,3.75,frame)
	volume()
	if main.playing and frame>=3.75:main.stop()
	if held:
		var f:=smoothstep(0.,5.3,frame)
		var point:=focus.lerp(Vector2(632.,542.),f)
		panel.card.position=point-panel.card.pivot_offset
		panel.card.rotation=turn-.46*f
		panel.card.scale=Vector2(1.-.998*f,1.-.98*f)
		panel.foil.set_shader_parameter("tilt",original_tilt.lerp(Vector2(1.34,-.26),f))
		panel.foil.set_shader_parameter("flare",smoothstep(.0,3.,frame))
	panel.front.modulate.a=1.-smoothstep(.0,5.71,frame)
	if frame>=HANDOFF and not covered:
		picture.hide()
		panel.hide()
		covered=true
	pass_ink.set_shader_parameter("frame",frame)
	if frame>=FINISH:
		veil.hide()
		completions+=1
		completed.emit()
