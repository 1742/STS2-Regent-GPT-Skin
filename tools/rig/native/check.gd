# Run in a separate Godot project containing the Spine 4.2 extension and
# the imported v004 export files. No game scene, save or mod is modified.
extends SceneTree

func _initialize():
    run.call_deferred()

func actor(data):
    var sprite = SpineSprite.new()
    root.add_child(sprite)
    sprite.set_skeleton_data_res(data)
    sprite.get_animation_state().set_animation("idle_loop", true, 0)
    return sprite

func run():
    var atlas = SpineAtlasResource.new()
    atlas.load_from_atlas_file("res://regent-study.atlas")
    var file = SpineSkeletonFileResource.new()
    file.load_from_file("res://regent-study.spine-json")
    var data = SpineSkeletonDataResource.new()
    data.set_atlas_res(atlas)
    data.set_skeleton_file_res(file)
    if not data.is_skeleton_data_loaded():
        push_error("Cannot load skeleton")
        quit(1)
        return
    var idle = actor(data)
    var action = actor(data)
    var state = action.get_animation_state()
    var reach = 0.0
    var remaining = 0
    for frame in range(750):
        if frame in [35, 224, 335, 552, 654]:
            state.set_animation("play", false, 1)
            remaining = 72
        for sprite in [idle, action]:
            sprite.update_skeleton(1.0/30.0)
        var delta_x = abs(action.get_skeleton().find_bone("far_hand").get_world_x() - idle.get_skeleton().find_bone("far_hand").get_world_x())
        reach = max(reach, delta_x)
        if remaining > 0:
            remaining -= 1
            if remaining == 0:
                state.clear_track(1)
        if remaining == 0:
            var bones = idle.get_skeleton().get_bones()
            var others = action.get_skeleton().get_bones()
            for i in range(bones.size()):
                var b = bones[i]
                var other = others[i]
                if not b.get_global_transform().is_equal_approx(other.get_global_transform()):
                    push_error("Return mismatch at frame %s on %s" % [frame,i])
                    quit(2)
                    return
            for slot_name in ["far_hand", "far_fore", "cuff", "near_hand", "near_free", "eye_near", "eye_far"]:
                var expected = idle.get_skeleton().find_slot(slot_name).get_attachment()
                var actual = action.get_skeleton().find_slot(slot_name).get_attachment()
                if (expected == null) != (actual == null) or (expected != null and expected.get_attachment_name() != actual.get_attachment_name()):
                    push_error("Attachment mismatch on " + slot_name)
                    quit(4)
                    return
    print("750 frames, 5 plays, maximum hand displacement ",reach)
    quit(0 if reach > 300 else 3)
