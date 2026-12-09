// Stage the animated sanctuary and both native button states in the Godot build.
const fs=require('fs'),path=require('path');
const {createCanvas,loadImage}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
async function main(project){
 const design=path.resolve(__dirname,'../../design/select');
 const icons=path.join(project,'images/packed/character_select');
 const scenes=path.join(project,'scenes/screens/char_select');
 for(const dir of [icons,scenes,path.join(project,'gpt_regent')])fs.mkdirSync(dir,{recursive:true});

 const target=path.join(project,'gpt_regent/select');
 fs.mkdirSync(target,{recursive:true});
 const {names,shader}=require(design+'/background/v012/layers.cjs')(target,'v014');
 const scene=['[gd_scene format=3]',
   ...names.map(n=>'[ext_resource type="Texture2D" path="res://gpt_regent/select/'+n+'.png" id="'+n+'"]'),
   '[sub_resource type="Shader" id="s"]','code = '+JSON.stringify(shader.replace('COLOR=vec4','COLOR*=vec4')),
   '[sub_resource type="ShaderMaterial" id="m"]','shader = SubResource("s")',
   ...names.map(n=>'shader_parameter/'+n+' = ExtResource("'+n+'")'),
   '[node name="RegentBg" type="Control"]','anchor_right = 1','anchor_bottom = 1','mouse_filter = 2',
   '[node name="GPTSanctuary" type="ColorRect" parent="."]','material = SubResource("m")',
   'anchor_right = 1','anchor_bottom = 1','offset_left = -512','offset_top = -256',
   'offset_right = 512','offset_bottom = 256','mouse_filter = 2'];
 fs.writeFileSync(path.join(scenes,'char_select_bg_regent.tscn'),scene.join('\n'));
 fs.copyFileSync(design+'/portrait/v002/copper.png',path.join(icons,'char_select_regent.png'));
 // The original green plate provides a clean silhouette, including gaps in the hair.
 const a=await loadImage(design+'/portrait/v001/A-source.png');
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
