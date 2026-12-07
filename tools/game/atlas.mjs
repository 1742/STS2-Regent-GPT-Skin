import fs from 'node:fs';
import {createRequire} from 'node:module';
import {pack} from '../rig/mesh.mjs';
const [root,project]=process.argv.slice(2);
const {createCanvas,loadImage}=createRequire(import.meta.url)(root+'/.godot/rig-analysis/node_modules/@napi-rs/canvas');
const rig=root+'/assets/character/rig/v023/';
const data=JSON.parse(fs.readFileSync(rig+'export/regent-study.spine-json','utf8'));
const {idle_loop,hurt}=data.animations;
if(!idle_loop||!hurt)throw Error('Expected v023');
data.bones.push({name:'orb_anchor',parent:'far_hand',x:60,y:38});
for(const [name,channels] of Object.entries(hurt.bones)){
    const rest=idle_loop.bones[name]??={};
    for(const key of Object.keys(channels))
        rest[key]??=[{time:0,...(key==='rotate'?{value:0}:{x:0,y:0})}];
}
const eyes={slots:hurt.slots};
delete hurt.slots;
data.animations={idle_loop,hurt,hurt_eyes:eyes};

// Preserve bone and slot indices for weighted meshes. Never edit the source rig.
const textures=new Set();
for(const {name,attachment} of data.slots){
    const keys=Object.values(data.animations).flatMap(a=>a.slots?.[name]?.attachment??[]);
    const used=new Set([attachment,...keys.map(k=>k.name)].filter(Boolean));
    for(const skin of data.skins){
        const entries=skin.attachments[name];
        if(!entries)continue;
        for(const [key,a] of Object.entries(entries)){
            if(!used.has(key))delete entries[key];
            else textures.add(a.path??a.name??key);
        }
        if(!Object.keys(entries).length)delete skin.attachments[name];
    }
}
fs.writeFileSync(project+'/gpt_regent/regent-study.spine-json',JSON.stringify(data));
const parts=[];
for(const name of [...textures].sort()){
    const c=await loadImage(rig+'parts/'+name+'.png');
    parts.push({name,c,w:c.width,h:c.height});
}
// At battle scale one screen pixel covers about seven source pixels.
// Leave room for the lower mip levels to sample transparent neighbors.
pack(parts,createCanvas,(n,c)=>fs.writeFileSync(project+'/'+n+'.png',c.toBuffer('image/png')),project,16,'gpt_regent');
