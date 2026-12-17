import {rigDir} from '../rig/paths.mjs';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {drawHand} from '../rig/crush-hand.mjs';
import {pack} from '../rig/mesh.mjs';
const [root,project]=process.argv.slice(2);
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)(root+'/.godot/rig-analysis/node_modules/@napi-rs/canvas');
const alternate=process.argv.includes('--alternate');
const lord=process.argv.includes('--lord');
const folder=lord?'lord_study':alternate&&process.argv.includes('--flat')?'astra_c':alternate?'gpt_regent/alternate':'gpt_regent';
fs.mkdirSync(project+'/'+folder,{recursive:true});
const rig=root+'/'+(lord?'build/lord-orbits/':alternate&&process.argv.includes('--flat')?'build/astra-hurt/flat/':rigDir(alternate));
const data=JSON.parse(fs.readFileSync(rig+'export/regent-study.spine-json','utf8'));
const {idle_loop,hurt}=data.animations;
if(!idle_loop||!hurt)throw Error('Expected idle_loop and hurt');
if(!data.bones.some(b=>b.name==='orb_anchor'))data.bones.push({name:'orb_anchor',parent:'far_hand',x:60,y:38});
for(const [name,channels] of Object.entries(hurt.bones)){
    const rest=idle_loop.bones[name]??={};
    for(const key of Object.keys(channels))
        rest[key]??=[{time:0,...(key==='rotate'?{value:0}:{x:0,y:0})}];
}
const eyes={slots:hurt.slots};
delete hurt.slots;
data.animations={idle_loop,hurt,hurt_eyes:eyes};

// Track 1 follows the idle arm curves with the settled v028 grip offsets.
// The rest of the rig, including the eyes, remains on the live idle track.
const fist=createCanvas(128,112),ctx=fist.getContext('2d');
ctx.translate(24,72);drawHand(ctx,Path2D,1);
data.skins[0].attachments.far_hand.dust_fist={x:40,y:16,width:128,height:112};
idle_loop.slots.far_hand={attachment:[{time:0,name:'far_hand'}]};
const grip={bones:{},slots:{far_hand:{attachment:[{time:0,name:'dust_fist'}]}}};
for(const [name,offset] of Object.entries({far_upper:20,far_elbow:12,far_hand:10})){
    grip.bones[name]={rotate:idle_loop.bones[name].rotate.map(k=>({...k,value:(k.value??0)+offset}))};
}
data.animations.dust_grip=grip;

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
fs.writeFileSync(project+'/'+folder+'/regent-study.spine-json',JSON.stringify(data));
const parts=[];
for(const name of [...textures].sort()){
    const c=name==="dust_fist"?fist:await loadImage(rig+'parts/'+name+'.png');
    parts.push({name,c,w:c.width,h:c.height});
}
// At battle scale one screen pixel covers about seven source pixels.
// Leave room for the lower mip levels to sample transparent neighbors.
pack(parts,createCanvas,(n,c)=>fs.writeFileSync(project+'/'+n+'.png',c.toBuffer('image/png')),project,16,folder);
