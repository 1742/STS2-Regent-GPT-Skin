# Export raw BC7 blocks. Only the compressed files listed by storage.cjs go in the PCK.
extends SceneTree

const ROOT = "res://gpt_regent/"
const EFFECTS = ["blade", "breath", "dot", "hammer", "lance", "landing", "lunar",
    "mass", "meteor", "comet", "bombard", "particlewall", "bulwark", "invincible", "cosmic", "dome", "pulse", "rain", "rift", "seven", "star", "alternate/caster"]

func bake(sheet: String, size: Vector2i) -> bool:
    var image = Image.new()
    assert(image.load_png_from_buffer(FileAccess.get_file_as_bytes(ROOT + sheet)) == OK, sheet)
    assert(image.get_size() == size, sheet)
    assert(image.compress(Image.COMPRESS_BPTC) == OK, sheet)
    assert(image.get_format() == Image.FORMAT_BPTC_RGBA, sheet)
    var file = FileAccess.open(ROOT + sheet + ".raw", FileAccess.WRITE)
    assert(file != null, sheet)
    file.store_buffer(image.get_data())
    assert(file.get_error() == OK, sheet)
    file.close()
    return true

func _initialize():
    var sources = PackedStringArray()
    var preview = EFFECTS.any(func(effect): return OS.get_cmdline_user_args().has("--" + effect))
    for effect in EFFECTS:
        if preview and not OS.get_cmdline_user_args().has("--" + effect): continue
        var index: String = effect + ".tsv"
        var lines = FileAccess.get_file_as_string(ROOT + index).split("\n", false)
        assert(not lines.is_empty(), index)
        for line in lines:
            var a = line.split("\t")
            assert(a.size() == 9, line)
            var folder = index.get_base_dir()
            assert(bake(folder.path_join(a[2]), Vector2i(int(a[7]), int(a[8]))), line)
        sources.append(index)
    for folder in ["", "alternate/"]:
        if preview: break
        var pages = {}
        for line in FileAccess.get_file_as_string(ROOT + folder + "motion.tsv").split("\n", false):
            pages[line.split("\t")[2]] = true
        assert(not pages.is_empty())
        for page in pages:
            var sheet: String = folder + "motion" + page + ".sheet"
            assert(bake(sheet, Vector2i(2048, 2048)), sheet)
            sources.append(sheet)
    var list = FileAccess.open(OS.get_cmdline_user_args()[0], FileAccess.WRITE)
    assert(list != null)
    list.store_string("\n".join(sources) + "\n")
    list.close()
    print("GPTRegent BC7 ready")
    quit()
