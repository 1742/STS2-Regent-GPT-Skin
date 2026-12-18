extends SceneTree

# Open the finished PCK in a separate process, using the same API as the mod.
func _initialize():
    var args = OS.get_cmdline_user_args()
    assert(ProjectSettings.load_resource_pack(args[0]))
    var checks = FileAccess.get_file_as_string(args[1]).split("\n", false)
    assert(not checks.is_empty())
    var file: FileAccess
    var bank = ""
    for line in checks:
        var row = line.split("\t")
        assert(row.size() == 4)
        if bank != row[0]:
            bank = row[0]
            file = FileAccess.open_compressed("res://gpt_regent/" + bank, FileAccess.READ, FileAccess.COMPRESSION_ZSTD)
        assert(file != null and file.get_length() >= int(row[1]) + int(row[2]), line)
        file.seek(int(row[1]))
        var bytes = file.get_buffer(int(row[2]))
        var h = HashingContext.new()
        h.start(HashingContext.HASH_SHA256)
        h.update(bytes)
        assert(h.finish().hex_encode() == row[3], line)
    print("GPTRegent BC7 verified ", checks.size())
    quit()
