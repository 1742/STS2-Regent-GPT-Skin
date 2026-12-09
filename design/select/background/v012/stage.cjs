const fs=require('fs'),path=require('path'),dir=__dirname,project=path.resolve(dir,'../../../../.godot/sanctuary-preview'+(process.argv[2]?'-'+process.argv[2]:''));
fs.mkdirSync(project,{recursive:true});
const write=(file,data)=>fs.writeFileSync(path.join(project,file),data);
const {names,shader}=require('./layers.cjs')(project,process.argv[2]||'v012');
write('project.godot','config_version=5\n[application]\nrun/main_scene="res://scene.tscn"\n[display]\nwindow/size/viewport_width=1920\nwindow/size/viewport_height=1080\n[rendering]\nrenderer/rendering_method="gl_compatibility"\n');
write('scene.tscn',['[gd_scene format=3]',...names.map(n=>'[ext_resource type="Texture2D" path="res://'+n+'.png" id="'+n+'"]'),'[sub_resource type="Shader" id="s"]','code = '+JSON.stringify(shader),'[sub_resource type="ShaderMaterial" id="m"]','shader = SubResource("s")',...names.map(n=>'shader_parameter/'+n+' = ExtResource("'+n+'")'),'[node name="Sanctuary" type="ColorRect"]','anchor_right = 1','anchor_bottom = 1','mouse_filter = 2','material = SubResource("m")'].join('\n'));
fs.copyFileSync(dir+'/capture.gd',project+'/capture.gd');
fs.mkdirSync(path.join(project,'output'),{recursive:true});write('output/.gdignore','');
