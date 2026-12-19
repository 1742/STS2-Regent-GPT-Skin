extends SceneTree

func _initialize():
    var args = OS.get_cmdline_user_args()
    var pack = PCKPacker.new()
    assert(pack.pck_start(args[0]) == OK)
    assert(add_icon(pack, "GPTRegentCards"))
    var ids = PackedStringArray()
    for file in DirAccess.get_files_at(args[1]):
        if file.ends_with(".big.webp"):
            var id = file.trim_suffix(".big.webp")
            ids.append(id)
            var root = "res://GPTRegentCards/"
            var mapping = "res://images/packed/card_portraits/regent/" + id + ".webp.import"
            var config = ConfigFile.new()
            assert(config.load(mapping) == OK)
            var texture = config.get_value("remap", "path")
            for path in [mapping, texture]:
                assert(pack.add_file(path, ProjectSettings.globalize_path(path)) == OK)
            assert(pack.add_file(root + "small/" + id + ".bin", args[1].path_join(id + ".small.webp")) == OK)
    assert(ids.size() == 95)
    var index = args[0] + ".txt"
    var output = FileAccess.open(index, FileAccess.WRITE)
    output.store_string("\n".join(ids))
    output.close()
    assert(pack.add_file("res://GPTRegentCards/ids.txt", index) == OK)
    assert(pack.flush() == OK)
    print("GPTRegentCards packed 95 pairs")
    quit()


func add_icon(pack: PCKPacker, id: String) -> bool:
    var path = "res://" + id + "/mod_image.png.import"
    var config = ConfigFile.new()
    assert(config.load(path) == OK)
    for file in [path, config.get_value("remap", "path")]:
        assert(pack.add_file(file, ProjectSettings.globalize_path(file)) == OK)
    return true
