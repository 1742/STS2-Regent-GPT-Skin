extends SceneTree
func _initialize():
	for o in [root,SystemFont.new(),TextServerManager.get_primary_interface()]:
		print(o.get_class())
		for entry in o.get_property_list():
			if "samp" in entry.name or "msdf" in entry.name or "hint" in entry.name or "antialias" in entry.name:print(entry.name)
		for entry in o.get_method_list():
			if "oversamp" in entry.name:print(entry.name)
	print(TextServerManager.get_primary_interface().get_name())
	print(OS.get_system_font_path("SimSun",890))
	print(OS.get_system_font_path("Noto Serif SC",890))
	print(OS.get_system_font_path("Microsoft YaHei",760))
	quit()
