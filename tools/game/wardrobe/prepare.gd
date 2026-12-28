extends SceneTree
func _init():
    var folder = OS.get_cmdline_user_args()[0]
    var count = 0
    for f in DirAccess.get_files_at(folder):
        if not f.ends_with(".png"): continue
        var im = Image.new()
        if im.load_png_from_buffer(FileAccess.get_file_as_bytes(folder+"/"+f)) != OK:
            quit(2)
            return
        im.convert(Image.FORMAT_RGBA8)
        im.fix_alpha_edges()
        im.generate_mipmaps()
        var out = FileAccess.open(folder+"/"+f.get_basename()+".mip",FileAccess.WRITE)
        out.store_32(im.get_width())
        out.store_32(im.get_height())
        out.store_buffer(im.get_data())
        out.close()
        count += 1
    print("baked ",count)
    quit(0 if count==120 else 3)
