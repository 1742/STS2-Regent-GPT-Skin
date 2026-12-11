extends SceneTree
func _initialize():
    var pack = PCKPacker.new()
    var base = "res://gpt_regent/regent-study"
    var config = ConfigFile.new()
    assert(config.load(base + ".png.import") == OK)
    var texture = config.get_value("remap","path")
    assert(pack.pck_start(OS.get_cmdline_user_args()[0]) == OK)
    for locale in ["eng", "zhs"]:
        for table in ["characters", "ancients"]:
            var path = "res://GPTRegent/localization/" + locale + "/" + table + ".json"
            assert(pack.add_file(path, ProjectSettings.globalize_path(path)) == OK)
    var scene = "res://scenes/screens/char_select/char_select_bg_regent.tscn"
    assert(pack.add_file(scene,ProjectSettings.globalize_path(scene)) == OK)
    for name in ["energy", "star"]:
        var remap = "res://gpt_regent/inline/" + name + ".png.import"
        var settings = ConfigFile.new()
        assert(settings.load(remap) == OK)
        for file in [remap, settings.get_value("remap", "path")]:
            assert(pack.add_file(file, ProjectSettings.globalize_path(file)) == OK)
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
    for meteor in ["res://gpt_regent/mass.tsv","res://gpt_regent/lunar.tsv","res://gpt_regent/seven.tsv","res://gpt_regent/dot.tsv","res://gpt_regent/blade.tsv","res://gpt_regent/breath.tsv","res://gpt_regent/lance.tsv","res://gpt_regent/hammer.tsv","res://gpt_regent/pulse.tsv","res://gpt_regent/rift.tsv","res://gpt_regent/star.tsv","res://gpt_regent/meteor.tsv","res://gpt_regent/rain.tsv","res://gpt_regent/landing.tsv"]:
        assert(pack.add_file(meteor, ProjectSettings.globalize_path(meteor)) == OK)
        for line in FileAccess.get_file_as_string(meteor).split("\n",false):
            var src = "res://gpt_regent/" + line.split("\t")[2]
            var frame = Image.new()
            assert(frame.load_png_from_buffer(FileAccess.get_file_as_bytes(src)) == OK)
            assert(frame.compress(Image.COMPRESS_BPTC) == OK)
            var dest = src + ".bc7"
            var data = FileAccess.open_compressed(dest, FileAccess.WRITE, FileAccess.COMPRESSION_ZSTD)
            data.store_buffer(frame.get_data())
            data.close()
            assert(pack.add_file(dest, ProjectSettings.globalize_path(dest)) == OK)
    pack_motions(pack, "res://gpt_regent/")
    pack_alternate(pack)
    assert(pack.flush() == OK)
    print("GPTRegent packed")
    quit()

func pack_alternate(pack):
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
    var index=folder+"caster.tsv"
    assert(pack.add_file(index,ProjectSettings.globalize_path(index))==OK)
    for row in FileAccess.get_file_as_string(index).split("\n",false):
        var source=folder+row.split("\t")[2]
        var image=Image.new()
        assert(image.load_png_from_buffer(FileAccess.get_file_as_bytes(source))==OK)
        assert(image.compress(Image.COMPRESS_BPTC)==OK)
        var dest=source+".bc7"
        var stream=FileAccess.open_compressed(dest,FileAccess.WRITE,FileAccess.COMPRESSION_ZSTD)
        stream.store_buffer(image.get_data())
        stream.close()
        assert(pack.add_file(dest,ProjectSettings.globalize_path(dest))==OK)
    pack_motions(pack,folder)

func pack_motions(pack, folder):
    var index = folder+"motion.tsv"
    assert(pack.add_file(index, ProjectSettings.globalize_path(index)) == OK)
    var pages = {}
    for line in FileAccess.get_file_as_string(index).split("\n",false):
        pages[line.split("\t")[2]] = true
    for page in pages:
        var sheet = folder+"motion" + page + ".sheet"
        var image = Image.new()
        assert(image.load_png_from_buffer(FileAccess.get_file_as_bytes(sheet)) == OK)
        assert(image.get_size() == Vector2i(2048,2048))
        assert(image.compress(Image.COMPRESS_BPTC) == OK)
        assert(image.get_format() == Image.FORMAT_BPTC_RGBA)
        var packed = sheet + ".bc7"
        var stream = FileAccess.open_compressed(packed, FileAccess.WRITE, FileAccess.COMPRESSION_ZSTD)
        stream.store_buffer(image.get_data())
        stream.close()
        assert(pack.add_file(packed, ProjectSettings.globalize_path(packed)) == OK)
