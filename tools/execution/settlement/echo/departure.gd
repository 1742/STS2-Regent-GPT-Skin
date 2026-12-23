extends Node2D
# Sibling above the entire 1280x720 execution plane. The layer underneath
# is the real game (an unmodified reward capture in the offline viewer).
signal finished
const TOTAL := 24.0
const COVER := 10.0
var paper := ColorRect.new()
var mat := ShaderMaterial.new()
var score := AudioStreamPlayer.new()
var answer := AudioStreamPlayer.new()
var phase := -1.0
var gain := .70
var focus := Vector2.ZERO
var old_scale := Vector2.ONE
var old_rotation := 0.0
var has_card := false
var begins := 0
var handoffs := 0
var voice := 1.0

func setup(sky: AudioStream, tail: AudioStream, effect: Shader):
	paper.size = Vector2(1280,720)
	paper.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mat.shader = effect
	paper.material = mat
	add_child(paper)
	paper.visible = false
	add_child(score)
	add_child(answer)
	score.stream = sky
	answer.stream = tail

func levels():
	score.volume_linear = gain * voice
	answer.volume_linear = gain

func reset(offset := 0.0):
	score.stop()
	answer.stop()
	voice = 1.0
	phase = -1.
	paper.hide()
	levels()
	if offset < score.stream.get_length(): score.play(offset)

func begin(panel, active: bool):
	if phase >= 0.: return
	phase = 0.
	begins += 1
	has_card = active and panel.card.visible and panel.height > 8.
	focus = panel.position + panel.center if has_card else Vector2(680,353)
	old_scale = panel.card.scale
	old_rotation = panel.card.rotation
	mat.set_shader_parameter("origin",focus)
	mat.set_shader_parameter("frame",0.)
	paper.show()
	# Attenuate the outgoing transient before the first audio mix of OUT.
	# Otherwise a skip just after F183 masks the chime for one render tick.
	voice = .24
	levels()
	answer.play()

func step(dt: float, panel, picture: CanvasItem):
	if phase < 0. or phase >= TOTAL: return
	phase = minf(TOTAL,phase+dt*24.)
	voice = .24*(1.-smoothstep(0.,1.8,phase))
	levels()
	if phase >= 1.8 and score.playing: score.stop()
	if has_card and phase < COVER:
		var t := smoothstep(0.,5.3,phase)
		panel.card.scale = old_scale*Vector2(1.-.997*t,1.-.96*t)
		panel.card.rotation = old_rotation-.22*t
	if phase >= COVER:
		panel.hide()
		picture.hide()
	mat.set_shader_parameter("frame",phase)
	if phase >= TOTAL:
		paper.hide()
		handoffs += 1
		finished.emit()
