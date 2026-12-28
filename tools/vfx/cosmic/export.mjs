// 30 fps with indices on the original 60 Hz source timeline.
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {exportWall} from '../shared/export-wall.mjs';
import {effectTime,figure} from './scene.mjs';
import {quiet} from './quiet.mjs';
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out=process.argv[2];
if(!out || out.startsWith('--'))throw Error('Specify an export folder');
fs.mkdirSync(out,{recursive:true});
const frames=[],tint=createCanvas(736,816);
if(!process.argv.includes('--reuse'))execFileSync(process.execPath,
 ['tools/vfx/cosmic/current.mjs'],{stdio:'inherit'});
for(const suit of ['lord','astra']){
 const actor=[];
 for(let i=0;i<111;i+=2)
  actor[i]=await loadImage('build/vfx/defense/cosmic-v002/'+suit+'/'+i+'.png');
 frames.push(actor);
}
const actor=1.2,fx=1;
 const common={length:111,layers:[false,true],step:2};
 // Restore detail gradually as the ink fades and the live rig takes over.
 const scale=i=>actor+(1.5-actor)*Math.min(1,Math.max(0,(i-100)/8));
 exportWall(out,'cosmic',{...common,width:432,height:432,ox:216,oy:216,scale},
  (g,t,astra)=>figure(g,effectTime(t),frames[+astra][Math.round(t*60)],tint));
 exportWall(out,'dome',{...common,width:1072,height:968,ox:536,oy:484,scale:fx},
  (g,t,rear)=>quiet(g,effectTime(t),!rear));
