extends SceneTree
# Run in an isolated Godot project. Pass an absolute folder containing four OGVs.
func _initialize():
	run.call_deferred()

func run():
	var args = OS.get_cmdline_user_args()
	var p = VideoStreamPlayer.new()
	root.add_child(p)
	p.visible = false
	p.expand = true
	await process_frame
	await process_frame
	var times = []
	var first = Time.get_ticks_usec()
	for section in ["astra.start","astra.loop","lord.start","lord.loop"]:
		var v = VideoStreamTheora.new()
		v.file = args[0].path_join(section+".ogv")
		p.stream = v
		p.play()
		p.set_process_internal(false)
		p.notification(Node.NOTIFICATION_INTERNAL_PROCESS)
		var count = roundi(p.get_stream_length()*24)
		for i in count:
			var t = Time.get_ticks_usec()
			if i>0:
				var target = (i+0.5)/24.
				p.speed_scale = (target-p.stream_position)/p.get_process_delta_time()
				p.notification(Node.NOTIFICATION_INTERNAL_PROCESS)
			times.append(Time.get_ticks_usec()-t)
			if not p.is_playing() or floori(p.stream_position*24+0.00001)!=i:
				printerr("Frame error ",section," ",i)
				quit(1)
				return
			if args.size()>1:
				# Read back only in a separate correctness run.
				var im=p.get_video_texture().get_image()
				if im==null:
					quit(2)
					return
				var samples = {"lord.start":[225,270,357],"astra.start":[126,171]}
				if section in samples and i in samples[section]:
					var key=section.get_slice(".",0)+"-"+args[0].get_file()+"-"+str(samples[section].find(i)+1)
					if im.save_png(args[1].path_join(key+".png"))!=OK:
						quit(3)
						return
				im.resize(64,36,Image.INTERPOLATE_NEAREST)
				var f=FileAccess.open(args[1].path_join(section+"-"+str(i)+".rgba"),FileAccess.WRITE)
				f.store_buffer(im.get_data())
				f.close()
		p.stop()
	times.sort()
	print("Theora frames=",times.size()," wall_ms=",(Time.get_ticks_usec()-first)/1000.0,
		" p95_ms=",times[int(times.size()*.95)]/1000.0," max_ms=",times[-1]/1000.0)
	quit(0 if times.size()==839 else 1)
