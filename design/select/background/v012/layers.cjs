const fs=require('fs'),path=require('path'),dir=__dirname;
module.exports=function(target,version){
const layers=require('../v010/parts.json').layers;
const names=['plate',...layers.map(l=>l.id.replace('-','_'))];
fs.copyFileSync(dir+'/../v008/background.png',target+'/plate.png');
layers.forEach((l,i)=>fs.copyFileSync(dir+'/../v010/'+l.file,target+'/'+names[i+1]+'.png'));
const shader=fs.readFileSync(path.join(dir,'..',version,'sanctuary.gdshader'),'utf8')
.replace('// PART_UNIFORMS',names.slice(1).map(n=>'uniform sampler2D '+n+' : source_color, filter_linear, repeat_disable;').join('\n'))
.replace('// PART_LAYERS',layers.map((l,i)=>'actor=over_piece(actor,'+names[i+1]+',local,vec4('+[l.x,l.y,l.width,l.height].map(v=>v+'.').join(',')+'),2.*t,'+({tail:3,'hair-left':1,'hair-right':2,body:0,legs:0}[l.id]??4)+');').join('\n'));
return {names,shader};
};
