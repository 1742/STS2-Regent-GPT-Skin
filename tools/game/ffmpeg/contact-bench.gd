extends SceneTree
# Decode with the exact API and RGBA conversion used by Execution/player.gd.
func _initialize():
	var args = OS.get_cmdline_user_args()
	for pass_id in 4:
		if pass_id % 2: args.reverse()
		for dir in args:
			var names = DirAccess.get_files_at(dir)
			var times = []
			for file in names:
				if not file.ends_with(".dat"): continue
				var bytes = FileAccess.get_file_as_bytes(dir.path_join(file))
				var im = Image.new()
				var webp = bytes[0]==82
				var t = Time.get_ticks_usec()
				var err = im.load_webp_from_buffer(bytes) if webp else im.load_jpg_from_buffer(bytes)
				if err!=OK or im.get_size()!=Vector2i(1920,1080):
					printerr(file)
					quit(1)
					return
				im.convert(Image.FORMAT_RGBA8)
				times.append(Time.get_ticks_usec()-t)
			if times.size()!=43:
				printerr("Expected 43 contacts in ",dir)
				quit(1)
				return
			times.sort()
			print(dir.get_file()," pass=",pass_id," total_ms=",times.reduce(func(a,b):return a+b)/1000.0,
				" p95_ms=",times[40]/1000.0," max_ms=",times[-1]/1000.0)
	quit()
