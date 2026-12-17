extends SceneTree

func _initialize():
    var pack = PCKPacker.new()
    var base = "res://lord_study/regent-study" if "--lord" in OS.get_cmdline_user_args() else "res://astra_c/regent-study"
    var config = ConfigFile.new()
    if config.load(base+".png.import") != OK or pack.pck_start(OS.get_cmdline_user_args()[0]) != OK:
        quit(1)
        return
    for file in [base+".atlas", base+".spine-json", base+".png.import", config.get_value("remap","path")]:
        if pack.add_file(file, ProjectSettings.globalize_path(file)) != OK:
            quit(1)
            return
    quit(pack.flush())
