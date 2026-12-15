extends RefCounted
## Two read-only strips, one foreground and one gaze layer. File handles are owned by the
## main thread. Worker jobs have only their own byte buffers and seek-free decoders.
const LEAD:=5
var root: String
var manifest: Dictionary
var gaze: Dictionary
var strips: Array[FileAccess]=[]
var eyes: Dictionary={}
var period:=1764
var zone:=Vector4.ZERO
var drawing:=0
var turn:=355
var hold:=391
var impact:=294
var base_end:=380
var track: String
var issues:=PackedStringArray()
var spool: Dictionary={}
var cached:Dictionary={}
var prev:Dictionary={}
var waiting:=0.
var maximum_wait:=0.
var tasks:=0
var prepared:=false

class Shot extends RefCounted:
	var surface:=Image.new()
	var field: Image
	var task:=-1
	var fault:=""
	func process(rgb:PackedByteArray,map:PackedByteArray,expected:Vector2i,alpha:bool):
		var result:=surface.load_png_from_buffer(rgb) if alpha else surface.load_jpg_from_buffer(rgb)
		if result!=OK or surface.get_size()!=expected:
			fault="Image decode or size"
			return
		if alpha and surface.get_format()!=Image.FORMAT_RGBA8:surface.convert(Image.FORMAT_RGBA8)
		if map.is_empty():return
		field=Image.new()
		if field.load_png_from_buffer(map)!=OK or field.get_size()!=expected:
			fault="Mask decode or size"
			return
		if field.get_format()!=Image.FORMAT_RGBA8:field.convert(Image.FORMAT_RGBA8)

func bad(why:String) -> bool:
	issues.append(why)
	push_error("Lord / "+why)
	return false
func load_dict(path:String) -> Dictionary:
	if not FileAccess.file_exists(path):
		bad("Missing "+path)
		return {}
	var v=JSON.parse_string(FileAccess.get_file_as_string(path))
	if not v is Dictionary:
		bad("Failed to read "+path)
		return {}
	return v
func valid(a:Array,off:=0) -> bool:
	if a.size()<off+4:return false
	var id:=int(a[off])
	var start:=int(a[off+1])
	var length:=int(a[off+2])
	if id<0 or id>=strips.size():return false
	if length<10 or length>33554432 or start<0:return false
	return start+length<=strips[id].get_length()
func load_reel(path:String,folder:="v222/press") -> bool:
	close()
	issues.clear()
	root=path
	manifest=load_dict(root.path_join(folder).path_join("cuts.json"))
	if manifest.is_empty():return false
	if manifest.rate!=24 or manifest.gate[0]!=1920 or manifest.gate[1]!=1080:return bad("Invalid picture gate")
	for i in manifest.streams.size():
		var name:=path.path_join(manifest.streams[i])
		var stream:=FileAccess.open(name,FileAccess.READ)
		if stream==null or stream.get_length()!=int(manifest.lengths[i]):
			return bad("Missing or incomplete "+name)
		strips.append(stream)
	turn=int(manifest.turn)
	hold=int(manifest.drawn)
	impact=int(manifest.impact)
	base_end=manifest.plates.size()
	if hold-turn!=36 or manifest.wind!=84 or base_end!=turn+25:return bad("Invalid edit")
	for row in manifest.plates:
		if not valid(row):return bad("Invalid plate")
	for key in manifest.maps:
		if int(key)<0 or int(key)>=base_end or not valid(manifest.maps[key],1):return bad("Invalid mask")
	gaze=load_dict(root.path_join(manifest.gaze))
	if gaze.is_empty():return false
	period=int(gaze.period)
	zone=Vector4(gaze.crop[0],gaze.crop[1],gaze.crop[2]-gaze.crop[0],gaze.crop[3]-gaze.crop[1])
	for row in gaze.cues:
		var n:=int(row[0])
		var span:=int(row[1])
		for j in span:
			var degree:=1 if j==0 or j>=span-1-int(span>=5) else 2
			eyes[n+j]=int((n+j)/2.)%42+degree*100
	for stage in gaze.stage:
		var lid_path:=file_for(2,100*int(stage[1])+int(stage[0]))
		if not FileAccess.file_exists(lid_path):return bad(lid_path)
	for i in range(int(manifest.actor_range[0]),int(manifest.actor_range[1])):
		var file:=file_for(1,i)
		if not FileAccess.file_exists(file):return bad(file)
	track=root.path_join(manifest.track)
	prepared=true
	return true

func file_for(layer:int,id:int) -> String:
	var prev_folder:=root.path_join(manifest.edition[0])
	var next_folder:=root.path_join(manifest.edition[1])
	if layer==1:
		return prev_folder.path_join("t%02d.png"%id) if id<36 else next_folder.path_join("w%02d.png"%(id-36))
	return prev_folder.path_join("b%d_%02d.png"%[int(id/100.),id%100])

func read_bytes(record:Array,off:=0) -> PackedByteArray:
	var file:=strips[int(record[off])]
	var at:=int(record[off+1])
	if file.get_position()!=at:file.seek(at)
	return file.get_buffer(int(record[off+2]))

func need(num:int,layer:int) -> int:
	if num<0:return -1
	match layer:
		0:return num if num<base_end else -1
		1:
			if num<turn+int(manifest.overlap[0]):return -1
			if num<hold:return num-turn
			return 36+int(((num-hold)%84)/2.)
		2:
			if num<hold:return -1
			return eyes.get(posmod(num-hold,period),-1)
	return -1

func make_request(layer:int,id:int):
	if id<0 or prev.get(layer,-1)==id:return
	var tag:=layer*10000+id
	if spool.has(tag):return
	var image:PackedByteArray
	var field:=PackedByteArray()
	var expected:=Vector2i(1920,1080)
	if layer==0:
		image=read_bytes(manifest.plates[id])
		if manifest.maps.has(str(id)):field=read_bytes(manifest.maps[str(id)],1)
	else:
		image=FileAccess.get_file_as_bytes(file_for(layer,id))
		if layer==2:expected=Vector2i(int(zone.z),int(zone.w))
	var job:=Shot.new()
	spool[tag]=job
	job.task=WorkerThreadPool.add_task(job.process.bind(image,field,expected,layer>0))
	tasks+=1

func prepare(num:int):
	var wanted:Dictionary={}
	for k in range(num,num+LEAD+1):
		for layer in 3:
			var key:=need(k,layer)
			if key<0:continue
			wanted[layer*10000+key]=true
			make_request(layer,key)
	for tag in spool.keys():
		if not wanted.has(tag):
			WorkerThreadPool.wait_for_task_completion(spool[tag].task)
			spool.erase(tag)
func upload(layer:int,pic:Image) -> ImageTexture:
	var cur:ImageTexture=cached.get(layer)
	if cur and cur.get_size()==Vector2(pic.get_size()) and cur.get_format()==pic.get_format():
		cur.update(pic)
	else:
		cur=ImageTexture.create_from_image(pic)
		cached[layer]=cur
	return cur
func decode(layer:int,id:int) -> ImageTexture:
	if id<0:return null
	if prev.get(layer,-1)==id:return cached[layer]
	var tag:=layer*10000+id
	var job:Shot=spool[tag]
	var start:=Time.get_ticks_usec()
	WorkerThreadPool.wait_for_task_completion(job.task)
	var dt:float=(Time.get_ticks_usec()-start)*.001
	waiting+=dt
	maximum_wait=maxf(maximum_wait,dt)
	spool.erase(tag)
	if not job.fault.is_empty():
		bad(job.fault+" (layer %d, frame %d)"%[layer,id])
		return null
	if job.field:upload(3,job.field)
	prev[layer]=id
	return upload(layer,job.surface)

func display(frame:int,scene:Sprite2D,projection:ShaderMaterial,panel) -> bool:
	if not prepared:return false
	prepare(frame)
	var id:=need(frame,0)
	scene.visible=id>=0
	if scene.visible:
		scene.texture=decode(0,id)
		if not scene.texture:return false
		var entry:Array=manifest.maps.get(str(id),[])
		if not entry.is_empty():projection.set_shader_parameter("field",cached[3])
		projection.set_shader_parameter("pass_kind",0 if entry.is_empty() else int(entry[0]))
	var hero:=need(frame,1)
	var blink:=need(frame,2)
	panel.register_pose(hero,decode(1,hero),blink,decode(2,blink))
	return issues.is_empty()
func close():
	for job in spool.values():WorkerThreadPool.wait_for_task_completion(job.task)
	spool.clear()
	for stream in strips:stream.close()
	strips.clear()
	cached.clear()
	prev.clear()
	eyes.clear()
	prepared=false
