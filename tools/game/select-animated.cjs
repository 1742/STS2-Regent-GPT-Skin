// Stage the animated sanctuary and both native button states in the Godot build.
const fs=require('fs'),path=require('path');
const {createCanvas,loadImage}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
async function main(project){
 const design=path.resolve(__dirname,'../../assets/select');
 const icons=path.join(project,'images/packed/character_select');
 const scenes=path.join(project,'scenes/screens/char_select');
 for(const dir of [icons,scenes,path.join(project,'gpt_regent')])fs.mkdirSync(dir,{recursive:true});

 const target=path.join(project,'gpt_regent/select');
 fs.mkdirSync(target,{recursive:true});
 const {names,shader:originalShader}=require('./select-layers.cjs')(target);
 const terrace=path.join(design,'astra/v021/export');
 const [plate,actor]=await Promise.all(['terrace.png','astra.png'].map(file=>loadImage(path.join(terrace,file))));
 const atlas=createCanvas(plate.width*2,plate.height);
 const ctx=atlas.getContext('2d');
 ctx.drawImage(plate,0,0);
 ctx.drawImage(actor,plate.width,0);
 const alternate=path.join(project,'gpt_regent/alternate');
 fs.mkdirSync(alternate,{recursive:true});
 fs.writeFileSync(path.join(alternate,'select.png'),atlas.toBuffer('image/png'));
 // The released scene has LF inside each include and CRLF at its final boundary.
 const include=name=>fs.readFileSync(path.join(terrace,name),'utf8')
   .replace(/\r\n/g,'\n').trimEnd()+'\r\n';
 const terraceShader=include('terrace.gdshaderinc');
 const nightShader=include('night.gdshaderinc');
 const shader=originalShader
   .replace('void fragment()',terraceShader+'\n'+nightShader+'\nvoid fragment()')
   .replace('vec2 size=vec2(1672.,941.),p=uv*size;',`if(alternate){
   COLOR *= terrace_night(terrace_scene(uv,t),uv,t);
 }else{
   vec2 size=vec2(1672.,941.),p=uv*size;`)
   .replace('COLOR=vec4','COLOR*=vec4')
   .replace(/}\s*$/, '}\n}');
 const scene=['[gd_scene format=3]',
   ...names.map(n=>'[ext_resource type="Texture2D" path="res://gpt_regent/select/'+n+'.png" id="'+n+'"]'),
   '[ext_resource type="Texture2D" path="res://gpt_regent/alternate/select.png" id="regalia"]',
   '[sub_resource type="Shader" id="s"]','code = '+JSON.stringify(shader),
   '[sub_resource type="ShaderMaterial" id="m"]','shader = SubResource("s")','shader_parameter/regalia = ExtResource("regalia")',
   ...names.map(n=>'shader_parameter/'+n+' = ExtResource("'+n+'")'),
   '[node name="RegentBg" type="Control"]','anchor_right = 1','anchor_bottom = 1','mouse_filter = 2',
   '[node name="GPTSanctuary" type="ColorRect" parent="."]','material = SubResource("m")',
   'anchor_right = 1','anchor_bottom = 1','offset_left = -512','offset_top = -256',
   'offset_right = 512','offset_bottom = 256','mouse_filter = 2'];
 fs.writeFileSync(path.join(scenes,'char_select_bg_regent.tscn'),scene.join('\n'));
 fs.copyFileSync(design+'/portrait/v002/export/copper.png',path.join(icons,'char_select_regent.png'));
 // The original green plate provides a clean silhouette, including gaps in the hair.
 const a=await loadImage(design+'/portrait/v002/source/portrait.png');
 const g=createCanvas(a.width,a.height).getContext('2d');g.drawImage(a,0,0);
 const im=g.getImageData(0,0,a.width,a.height),p=im.data;
 for(let i=0;i<p.length;i+=4){
   const k=Math.max(0,Math.min(1,(Math.min(p[i+1],p[i+2])-p[i]-4)/74));
   p[i]=p[i+1]=p[i+2]=Math.round(58*k);
 }
 g.putImageData(im,0,0);
 const h=createCanvas(132,195).getContext('2d');h.imageSmoothingQuality='high';
 h.drawImage(g.canvas,0,0,132,195);h.strokeStyle='#ffffff30';h.lineWidth=2;h.strokeRect(1,1,130,193);
 fs.writeFileSync(path.join(icons,'char_select_regent_locked.png'),h.canvas.toBuffer('image/png'));
}
main(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1});
