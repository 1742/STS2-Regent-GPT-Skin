extends Node2D
## Remains a sibling of the plate and the live type until an opaque frame.
signal completed
const RATE := 24.
const REPLACE := 10.
const OUT := 24.
var overlay := ColorRect.new()
var exposure := ShaderMaterial.new()
var main := AudioStreamPlayer.new()
var tail := AudioStreamPlayer.new()
var gain := .73
var frame := -1.
var handoffs := 0
var begins := 0
var covered := false
var held := false
var focus := Vector2.ZERO
var rotation0 := 0.
var attenuation := 1.

func setup(straight: bool, score: AudioStream, bell: AudioStream) -> void:
	overlay.size = Vector2(1280,720)
	overlay.mouse_filter = Control.MOUSE_FILTER_IGNORE
	exposure.shader = preload("res://parting.gdshader")
	exposure.set_shader_parameter("cut",1. if straight else 0.)
	overlay.material = exposure
	add_child(overlay)
	add_child(main)
	add_child(tail)
	main.stream = score
	tail.stream = bell
	overlay.hide()

func levels() -> void:
	main.volume_linear = gain*attenuation
	tail.volume_linear = gain

func release_streams() -> void:
	main.stop()
	tail.stop()
	main.stream = null
	tail.stream = null

func reset(time: float) -> void:
	main.stop()
	tail.stop()
	attenuation = 1.
	frame = -1.
	covered = false
	held = false
	overlay.hide()
	levels()
	if main.stream and time < main.stream.get_length(): main.play(time)

func begin(panel, fallback: Vector2) -> void:
	if frame >= 0.: return
	begins += 1
	frame = 0.
	held = panel.visible and panel.card.visible and panel.height > 6.
	focus = panel.center if held else fallback
	rotation0 = panel.card.rotation
	exposure.set_shader_parameter("focus",focus)
	exposure.set_shader_parameter("clock",0.)
	overlay.show()
	attenuation = .38
	levels()
	if tail.stream: tail.play()

func step(dt: float, panel, picture: CanvasItem) -> void:
	if frame < 0. or frame >= OUT: return
	frame = minf(OUT, frame+dt*RATE)
	attenuation = .38*(1.-smoothstep(0.,2.64,frame))
	levels()
	if frame >= 2.64 and main.playing: main.stop()
	if held:
		var u := smoothstep(.12,5.6,frame)
		panel.card.rotation = rotation0 - .326*u
		panel.card.scale = Vector2(1.-.999*u, 1.-.985*u)
	panel.type_layer.modulate.a = 1.-smoothstep(0.,5.,frame)
	if frame >= REPLACE and not covered:
		panel.hide()
		picture.hide()
		covered = true
	exposure.set_shader_parameter("clock",frame)
	if frame >= OUT:
		overlay.hide()
		handoffs += 1
		completed.emit()
