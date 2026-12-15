extends RefCounted
## Optional, measures real-time playback independently from the fixed-step review.
## The internal master bus only contains our two procedural cues. The profiling
## command uses Dummy or muted, process-local WASAPI. No audio input.
var enabled := false
var began := 0
var last := -1
var gap := 0
var items := 0
var tap := AudioEffectCapture.new()
var track: FileAccess
var ledger: FileAccess
var folder := ""
var release := -1
var hover := -1
var finish_at := -1
var mixed := 0
var rate := 0
var requested := false

func prepare(args: PackedStringArray, root: String) -> void:
	var name := ""
	for option in args:
		if option.begins_with("--profile="): name = option.get_slice("=",1)
		if option.begins_with("--exit-at="): release = option.get_slice("=",1).to_int()
		if option.begins_with("--hover-at="): hover = option.get_slice("=",1).to_int()
	if name == "": return
	if not name.is_valid_filename() or name == "." or name == "..":
		push_error("Invalid performance run name")
		return
	folder = root.path_join(".godot/lord/tests").path_join(name)
	if DirAccess.dir_exists_absolute(folder):
		push_error("Previous profile exists at "+folder)
		return
	if DirAccess.make_dir_recursive_absolute(folder) != OK:
		push_error("Cannot open "+folder)
		return
	ledger = FileAccess.open(folder.path_join("present.csv"),FileAccess.WRITE)
	track = FileAccess.open(folder.path_join("mix.f32le"),FileAccess.WRITE)
	if not ledger or not track:
		push_error("Cannot write profile")
		return
	tap.buffer_length = 2.0
	rate = int(AudioServer.get_mix_rate())
	ledger.store_line("us,elapsed,cell,ui_tick,draw_us,position,samples,exit_clock,hover,zoom,video,static")
	enabled = true

func start() -> void:
	if not enabled: return
	# Measure only the playback interval. An idle ring filled at startup
	# would count the silence while the assets were opening as lost audio.
	AudioServer.add_bus_effect(0,tap)
	began = Time.get_ticks_usec()
	print("STARTUP ms=",began/1000," mix=",rate," output=",AudioServer.get_output_latency())

func tick_for(stage) -> void:
	if not enabled or stage.lock or stage.stopped: return
	var now := floori(stage.elapsed * 24.)
	if hover >= 0 and now >= hover: stage.pointer = Vector2(385,352)
	if release >= 0 and now >= release and not requested:
		requested = true
		stage.leave()

func flush() -> void:
	var count := tap.get_frames_available()
	if count <= 0: return
	var buf := tap.get_buffer(count)
	mixed += buf.size()
	track.store_buffer(buf.to_byte_array())

func log_frame(stage, spent: int) -> void:
	if not enabled: return
	var now := Time.get_ticks_usec()
	flush()
	var out := float(stage.parting.frame)
	var cell := floori(stage.elapsed*24.+.00001)
	if last >= 0 and cell > last+1: gap += cell-last-1
	if last != cell:
		last = cell
		items += 1
	var position := float(stage.parting.main.get_playback_position())
	if stage.parting.main.playing: position += AudioServer.get_time_since_last_mix()
	var gpu := int(Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED)) if stage.tick%30 == 0 else 0
	var system := OS.get_static_memory_usage() if stage.tick%30 == 0 else 0
	ledger.store_line("%d,%.6f,%d,%d,%d,%.6f,%d,%.4f,%d,%.4f,%d,%d" %
		[now-began,stage.elapsed,cell,stage.tick,spent,position,mixed,out,
		int(stage.edition.hover),stage.edition.zoom,gpu,system])
	if stage.stopped and finish_at < 0: finish_at = now + 250000
	if (finish_at > 0 and now > finish_at) or now-began > 33000000: stage.get_tree().quit()

func finish() -> void:
	if not enabled: return
	flush()
	for n in AudioServer.get_bus_effect_count(0):
		if AudioServer.get_bus_effect(0,n) == tap:
			AudioServer.remove_bus_effect(0,n)
			break
	var data := {"ready_us":began,"samples":mixed,"hz":rate,"missed":gap,
		"drawn":items,"audio_lost":tap.get_discarded_frames(),"last":last}
	ledger.close()
	track.close()
	var out := FileAccess.open(folder.path_join("profile.json"),FileAccess.WRITE)
	out.store_string(JSON.stringify(data,"\t"))
	out.close()
	print("REAL TIME ",JSON.stringify(data))
	enabled = false
