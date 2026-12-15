extends SceneTree
const D="character/execution/dawn/"
var assets:=ProjectSettings.globalize_path("res://../../../../assets/").simplify_path()
var edition:=preload("res://broadside.gd").new()
func _initialize():showcase.call_deferred()
func img(file:String,mip:=false):
	var im:=Image.load_from_file(assets.path_join(file))
	if mip:im.generate_mipmaps()
	return ImageTexture.create_from_image(im)
func showcase():
	var args:=OS.get_cmdline_user_args()
	var folder:=assets.get_base_dir().path_join(".godot/rift/"+args[0])
	if args[0].begins_with("v"):
		folder=assets.path_join(D+args[0]+"/types")
	if DirAccess.dir_exists_absolute(folder) and not DirAccess.get_files_at(folder).is_empty():
		quit(2)
		return
	DirAccess.make_dir_recursive_absolute(folder)
	var panel:=SubViewport.new()
	panel.size=Vector2i(1920,1080)
	panel.global_canvas_transform=Transform2D.IDENTITY.scaled(Vector2(1.5,1.5))
	panel.oversampling_override=2.
	panel.render_target_update_mode=SubViewport.UPDATE_ALWAYS
	root.add_child(panel)
	panel.add_child(edition)
	edition.prepare(img(D+"v211/keys/swordtype.png",true),Vector4(1200.,306.,396.,267.))
	var poses:=[0,11,19,30,36,9,1,26,8,33]
	var plays:=[
		["君王之剑","Sovereign Blade",156,1,71,9,"sovereign_blade"],
		["七星+","Seven Stars+",112,7,18,3,"seven_stars"],
		["超质量体+","Supermassive+",248,1,107,6,"supermassive"],
		["天穹之力+","Celestial Might+",96,4,11,4,"celestial_might"],
		["月面射击","Lunar Blast",78,1,26,5,"lunar_blast"]]
	for i in poses.size():
		var p:Array=plays[i%5]
		var live:Array=p.slice(0,6)
		if i==8:live=["超长的卡牌名称+","A Very Long Card Title+",987654,33,33333,999]
		edition.bind_play(live,img("cards/game/%s.big.webp"%p[6],true))
		edition.english=i in [3,4,6,8]
		edition.design=[0,1,2,0,0,0,2,1,0,0][i]
		edition.reset()
		var j:int=poses[i]
		var closed:=i==5
		edition.register_pose(36+j,img(D+"v217/plume/w%02d.png"%j),91 if closed else -1,img(D+"v216/folio/b2_09.png") if closed else null)
		var pos:=Vector2(580.,194.) if i==9 else Vector2(130,373)
		edition.advance(1.5+j/12.+17.5,.05,Vector2.ZERO)
		if i in [4,7,9]:
			for t in 24:
				edition.advance(1.5+j/12.+17.5,1./24.,Vector2(121.,379.) if t<7 else pos)
		for n in 3:await RenderingServer.frame_post_draw
		print(i," ",edition.card_name()," ",edition.zoom," ",edition.angle)
		panel.get_texture().get_image().save_png(folder.path_join("%02d.png"%i))
	quit()
