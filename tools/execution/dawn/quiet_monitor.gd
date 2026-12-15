extends SceneTree
## A separate review process only. The capture effect is part of the local bus,
## before its application-only mute. No microphone or system mixer access.
func _initialize() -> void:
	AudioServer.set_bus_mute(0, true)
	if not AudioServer.is_bus_mute(0):
		quit(1)
		return
	if AudioServer.has_method("get_driver_name"):
		print("DRIVER ", AudioServer.call("get_driver_name"))
	print("LOCAL MAIN BUS MUTED ", AudioServer.is_bus_mute(0))
	var stage = load("res://stage.tscn").instantiate()
	root.add_child.call_deferred(stage)
