extends SceneTree
func _initialize():
    capture.call_deferred()

func capture():
    var scene = load("res://scene.tscn").instantiate()
    var viewport = SubViewport.new()
    viewport.size = Vector2i(1920,1080)
    viewport.render_target_update_mode = SubViewport.UPDATE_ALWAYS
    root.add_child(viewport)
    viewport.add_child(scene)
    DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path("res://output"))
    await RenderingServer.frame_post_draw
    var first
    for i in range(361):
        scene.material.set_shader_parameter("preview_time", i / 30.0)
        await RenderingServer.frame_post_draw
        var img = viewport.get_texture().get_image()
        if i == 0:
            first = img.get_data()
        if i == 360:
            print("Exact loop: ", first == img.get_data())
        else:
            assert(img.save_jpg("res://output/%04d.jpg" % i, 0.97) == OK)
    quit()
