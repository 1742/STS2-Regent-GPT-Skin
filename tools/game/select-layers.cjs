const fs=require('fs'),path=require('path'),dir=path.resolve(__dirname,'../../assets/select/lord/v014/export');
module.exports=function(target){
const layers=require(dir+'/parts.json').layers;
const names=['plate',...layers.map(l=>l.id.replace('-','_'))];
fs.copyFileSync(dir+'/background.png',target+'/plate.png');
layers.forEach((l,i)=>fs.copyFileSync(dir+'/'+l.file,target+'/'+names[i+1]+'.png'));
const shader=fs.readFileSync(path.join(dir,'sanctuary.gdshader'),'utf8')
.replace('// PART_UNIFORMS',names.slice(1).map(n=>'uniform sampler2D '+n+' : source_color, filter_linear, repeat_disable;').join('\n'))
.replace('// PART_LAYERS',layers.map((l,i)=>'actor=over_piece(actor,'+names[i+1]+',local,vec4('+[l.x,l.y,l.width,l.height].map(v=>v+'.').join(',')+'),2.*t,'+({tail:3,'hair-left':1,'hair-right':2,body:0,legs:0}[l.id]??4)+');').join('\n'));
return {names,shader};
};
