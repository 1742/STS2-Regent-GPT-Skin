extends SceneTree
func _initialize():
    var pack = PCKPacker.new()
    var base = "res://gpt_regent/regent-study"
    var config = ConfigFile.new()
    assert(config.load(base + ".png.import") == OK)
    var texture = config.get_value("remap","path")
    assert(pack.pck_start(OS.get_cmdline_user_args()[0]) == OK)
    assert(add_icon(pack, "GPTRegent"))
    var destination = OS.get_cmdline_user_args()[0].get_base_dir()
    assert(pack_ui(destination))
    assert(pack_text(destination))
    var actor = "res://scenes/creature_visuals/regent.tscn"
    assert(pack.add_file(actor,ProjectSettings.globalize_path(actor)) == OK)
    var scene = "res://scenes/screens/char_select/char_select_bg_regent.tscn"
    assert(pack.add_file(scene,ProjectSettings.globalize_path(scene)) == OK)
    for name in DirAccess.get_files_at("res://gpt_regent/select"):
        if not name.ends_with(".png.import"): continue
        var remap = "res://gpt_regent/select/" + name
        var settings = ConfigFile.new()
        assert(settings.load(remap) == OK)
        for file in [remap,settings.get_value("remap","path")]:
            assert(pack.add_file(file,ProjectSettings.globalize_path(file)) == OK)
    for icon in ["ui/top_panel/character_icon_regent","ui/top_panel/character_icon_regent_outline","packed/map/icons/map_marker_regent","packed/character_select/char_select_regent","packed/character_select/char_select_regent_locked"]:
        var remap = "res://images/" + icon + ".png.import"
        var settings = ConfigFile.new()
        assert(settings.load(remap) == OK)
        for file in [remap,settings.get_value("remap","path")]:
            assert(pack.add_file(file,ProjectSettings.globalize_path(file)) == OK)
    for room in ["shop","rest"]:
        var rig = "res://gpt_regent/"+room+"/"+room
        var imported = ConfigFile.new()
        assert(imported.load(rig+".png.import")==OK)
        for path in [rig+".atlas",rig+".spine-json",rig+".png.import",imported.get_value("remap","path")]:
            assert(pack.add_file(path,ProjectSettings.globalize_path(path))==OK)
    for folder in ["hands","alternate/hands"]:
        for hand in ["point","rock","paper","scissors"]:
            var path = "res://gpt_regent/"+folder+"/"+hand+".sheet"
            assert(pack.add_file(path,ProjectSettings.globalize_path(path))==OK)
    for path in [base+".atlas",base+".spine-json",base+".png.import",texture]:
        assert(pack.add_file(path, ProjectSettings.globalize_path(path)) == OK)
    for name in ["guard_back","guard_front"]:
        var sheet = "res://gpt_regent/" + name + ".sheet"
        assert(pack.add_file(sheet, ProjectSettings.globalize_path(sheet)) == OK)
    var wings = "res://gpt_regent/wing.tsv"
    var wing_files = [wings,"res://gpt_regent/wing-star.sheet"]
    for row in FileAccess.get_file_as_string(wings).split("\n",false):
        var path = "res://gpt_regent/wing" + row.split("\t")[1] + ".sheet"
        if not wing_files.has(path):
            wing_files.append(path)
    for path in wing_files:
        assert(pack.add_file(path,ProjectSettings.globalize_path(path)) == OK)
    var stars = "res://gpt_regent/star-path.tsv"
    assert(pack.add_file(stars, ProjectSettings.globalize_path(stars)) == OK)
    var blades = "res://gpt_regent/blade-path.tsv"
    assert(pack.add_file(blades, ProjectSettings.globalize_path(blades)) == OK)
    for folder in ["res://gpt_regent/", "res://gpt_regent/alternate/"]:
        var motion = folder + "motion.tsv"
        assert(pack.add_file(motion, ProjectSettings.globalize_path(motion)) == OK)
    # Only include the current build's compressed frames and updated indexes.
    var storage = OS.get_cmdline_user_args()[1]
    var files = FileAccess.get_file_as_string(storage.path_join("files.txt")).split("\n",false)
    assert(not files.is_empty())
    for file in files:
        assert(pack.add_file("res://gpt_regent/" + file, storage.path_join(file)) == OK, file)
    assert(pack_alternate(pack))
    assert(pack.flush() == OK)
    print("GPTRegent packed")
    quit()

func pack_alternate(pack) -> bool:
    var folder = "res://gpt_regent/alternate/"
    for name in ["regent-study","shop/shop","rest/rest","select"]:
        var prefix = folder + name
        var conf = ConfigFile.new()
        assert(conf.load(prefix+".png.import") == OK)
        var files = [prefix+".png.import",conf.get_value("remap","path")]
        if name!="select":
            files.append_array([prefix+".atlas",prefix+".spine-json"])
        for file in files:
            assert(pack.add_file(file,ProjectSettings.globalize_path(file)) == OK)
    return true

func add_icon(pack: PCKPacker, id: String) -> bool:
    var path = "res://" + id + "/mod_image.png.import"
    var config = ConfigFile.new()
    assert(config.load(path) == OK)
    for file in [path, config.get_value("remap", "path")]:
        assert(pack.add_file(file, ProjectSettings.globalize_path(file)) == OK)
    return true

func pack_ui(folder: String) -> bool:
    var pack = PCKPacker.new()
    assert(pack.pck_start(folder.path_join("GPTRegentUI.pck")) == OK)
    assert(add_icon(pack, "GPTRegentUI"))
    for name in ["energy", "star"]:
        var remap = "res://gpt_regent/inline/" + name + ".png.import"
        var settings = ConfigFile.new()
        assert(settings.load(remap) == OK)
        for file in [remap, settings.get_value("remap", "path")]:
            assert(pack.add_file(file, ProjectSettings.globalize_path(file)) == OK)
    return pack.flush() == OK

func pack_text(folder: String) -> bool:
    var pack = PCKPacker.new()
    assert(pack.pck_start(folder.path_join("GPTRegentText.pck")) == OK)
    assert(add_icon(pack, "GPTRegentText"))
    for locale in ["eng", "zhs"]:
        for table in ["characters", "ancients"]:
            var path = "res://GPTRegentText/dialogue/" + locale + "/" + table + ".json"
            assert(pack.add_file(path, ProjectSettings.globalize_path(path)) == OK)
    return pack.flush() == OK
