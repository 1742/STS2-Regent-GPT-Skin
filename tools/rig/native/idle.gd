# Load the actual release PCK with the game's Spine runtime in an isolated project.
extends SceneTree

func _initialize():
    run.call_deferred()

func run():
    if not ProjectSettings.load_resource_pack(OS.get_cmdline_user_args()[0]):
        quit(1)
        return
    var base = "res://gpt_regent/regent-study"
    var atlas = SpineAtlasResource.new()
    atlas.load_from_atlas_file(base + ".atlas")
    var file = SpineSkeletonFileResource.new()
    file.load_from_file(base + ".spine-json")
    var data = SpineSkeletonDataResource.new()
    data.set_atlas_res(atlas)
    data.set_skeleton_file_res(file)
    if not data.is_skeleton_data_loaded():
        quit(2)
        return
    var sprite = SpineSprite.new()
    root.add_child(sprite)
    sprite.set_skeleton_data_res(data)
    sprite.get_animation_state().set_animation("idle_loop", true, 0)
    var eyes = {}
    var low = INF
    var high = -INF
    for i in range(750):
        sprite.update_skeleton(1.0 / 30.0)
        var sk = sprite.get_skeleton()
        var attachment = sk.find_slot("blink").get_attachment()
        var name = "open" if attachment == null else attachment.get_attachment_name()
        eyes[name] = eyes.get(name, 0) + 1
        var x = sk.find_bone("hair4").get_world_x()
        low = min(low,x)
        high = max(high,x)
    print("Native idle: ",eyes," hair span ",high-low)
    if eyes.has("open") and eyes.has("half") and eyes.has("shut") and high-low > 1:
        print("750 idle frames passed")
        quit(0)
    else:
        quit(3)
