extends SceneTree
func _initialize():
    var pack = PCKPacker.new()
    var base = "res://gpt_regent/regent-study"
    var config = ConfigFile.new()
    assert(config.load(base + ".png.import") == OK)
    var texture = config.get_value("remap","path")
    assert(pack.pck_start(OS.get_cmdline_user_args()[0]) == OK)
    for path in [base+".atlas",base+".spine-json",base+".png.import",texture]:
        assert(pack.add_file(path, ProjectSettings.globalize_path(path)) == OK)
    for name in ["guard_back","guard_front","launch","star","impact","death0","death1","death2"]:
        var sheet = "res://gpt_regent/" + name + ".sheet"
        assert(pack.add_file(sheet, ProjectSettings.globalize_path(sheet)) == OK)
    assert(pack.flush() == OK)
    print("GPTRegent packed")
    quit()
