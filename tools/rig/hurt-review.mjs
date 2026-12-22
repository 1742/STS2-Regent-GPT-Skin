// Local study only. Run from the repository root after sampling the two rigs.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from './raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas,loadImage,GlobalFonts}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const base='assets/character/astra/rig/v041/export/regent-study';
const step=process.argv.includes('--step'),suffix=step?'/step':'';
const ref='references/astra-claude-motion',out='references/astra-hurt'+suffix,tmp='build/astra-hurt'+suffix;
for(const dir of [out,tmp])fs.mkdirSync(dir,{recursive:true});
const raw=JSON.parse(fs.readFileSync(base+'.json'));
const hurt={bones:{},slots:{lids:{attachment:[{time:.02,name:'half'},{time:.04,name:'closed'},{time:.18,name:'half'},{time:.26,name:null}]}}};
// Time in seconds. A single impact followed by a slower recovery and small settling motion.
function channel(name,key,peak,end,values){
 const times=[0,.44*peak,peak,peak+.055,peak+.36*(end-peak),peak+.68*(end-peak),end-.065,end];
 (hurt.bones[name]??={})[key]=times.map((time,i)=>key==='rotate'?{time,value:values[i]}:{time,x:values[i][0],y:values[i][1]});
}
function turn(name,peak,end,max,lead=.61){
 channel(name,'rotate',peak,end,[0,lead,1,.94,.63,.16,-.045,0].map(v=>v*max));
}
channel('hip','translate',.12,.56,[[0,0],[-23,-5],[-42,-12],[-40,-14],[-28,-10],[-8,-4],[1,0],[0,0]]);
channel('chest','translate',.09,.5,[[0,0],[-11,3],[-18,5],[-16,4],[-10,1],[-2,0],[1,0],[0,0]]);
for(const args of [
 ['spine',.10,.54,6.6],['chest',.085,.51,4.2],['neck',.105,.49,2.1],['head',.125,.46,5.3],
 ['near_upper',.135,.55,-8],['near_elbow',.15,.54,9],['near_hand',.18,.59,-11,.12],
 ['far_upper',.14,.55,-17],['far_elbow',.16,.55,11,.25],['far_hand',.18,.59,-8,.2],
 ['lock',.15,.54,-12],['cape',.13,.55,-5],['hair1',.13,.58,-8],['hair2',.18,.62,-5,.18],
 ['hair3',.22,.66,6,.08],['tail1',.15,.56,-7,.26],['tail2',.185,.6,-6,.14],
 ['tail3',.22,.64,-4,.08],['tail4',.25,.68,-3,.03],
 ['left_panel',.14,.56,-3],['right_panel',.14,.56,-3],['left_tip',.205,.62,3,.1],['right_tip',.205,.62,3,.1]
])turn(...args);
raw.animations.planted=structuredClone(hurt);
if(step){
 // Keep the lining seam behind the planted shin as the legs separate.
 const mesh=raw.skins[0].attachments.lining.lining;
 const planted=raw.bones.findIndex(b=>b.name==='far_leg'),verts=[];
 for(let i=0,j=0;i<mesh.vertices.length;j++){
  const n=mesh.vertices[i],x=mesh.uvs[j*2]*465,y=mesh.uvs[j*2+1]*841;
  const weight=Math.min(1,Math.max(0,(x-173)/56))*Math.min(1,Math.max(0,(y-440)/52),Math.max(0,(718-y)/94));
  if(weight===0)verts.push(...mesh.vertices.slice(i,i+1+n*4));
  else{
   verts.push(n+1,planted,x-329,227-y,weight);
   for(let k=i+1;k<i+1+n*4;k+=4)verts.push(...mesh.vertices.slice(k,k+3),mesh.vertices[k+3]*(1-weight));
  }
  i+=1+n*4;
 }
 mesh.vertices=verts;
 fs.writeFileSync(tmp+'/lining.json',JSON.stringify(mesh));
 // World-space ankle path. Solve the shin translation after rotation so
 // the heel stays planted through the catch and the weight transfer.
 const leg=hurt.bones.near_leg={rotate:[],translate:[]};
 const boot=hurt.bones.near_foot={rotate:[]};
 const ease=u=>u*u*(3-2*u);
 for(let i=0;i<=78;i++){
  const time=i/100;
  const u=Math.max(0,Math.min(1,(time-.04)/.16));
  const v=Math.max(0,Math.min(1,(time-.45)/.25));
  const back=ease(u)-ease(v),lift=Math.sin(Math.PI*u),returning=Math.sin(Math.PI*v);
  const angle=-15*back-7*lift-4*returning,rad=angle*Math.PI/180;
  const x=-10-122*back,y=-222+48*lift+32*returning;
  leg.rotate.push({time,value:angle});
  leg.translate.push({time,x:x+10*Math.cos(rad)-222*Math.sin(rad),y:y+10*Math.sin(rad)+222*Math.cos(rad)});
  boot.rotate.push({time,value:-angle-9*lift+6*returning});
 }
 hurt.bones.hip.translate=[[0,0,0],[.04,-15,-4],[.10,-43,-11],[.16,-67,-20],[.22,-78,-32],[.28,-73,-28],[.38,-55,-19],[.5,-28,-10],[.62,-8,-4],[.70,1,-2],[.78,0,0]].map(([time,x,y])=>({time,x,y}));
 const support=hurt.bones.far_leg={rotate:[],translate:[]};
 const plantedBoot=hurt.bones.far_foot={rotate:[]};
 for(const {time,x} of hurt.bones.hip.translate){
  const a=-x/570;
  support.rotate.push({time,value:a*180/Math.PI});
  support.translate.push({time,x:-32+32*Math.cos(a)-504*Math.sin(a),y:-504+32*Math.sin(a)+504*Math.cos(a)});
  plantedBoot.rotate.push({time,value:-a*180/Math.PI});
 }
}
fs.writeFileSync(tmp+'/hurt.json',JSON.stringify(hurt,null,2));
raw.animations.recoil=hurt;
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8')))).readSkeletonData(raw);
const s=new S.Skeleton(data),{raster}=await renderer(base,s,createCanvas,loadImage,.3,true,[1300,1640,650,1570]);
const tracks=JSON.parse(fs.readFileSync(ref+'/positions.json'));
const apply=(clip,t,blend)=>clip.apply(s,-1,t,false,[],1,blend,S.MixDirection.mixIn);
let recoil=data.findAnimation('recoil');
function pose(h){
 s.setToSetupPose();apply(data.findAnimation('idle_loop'),9+h,S.MixBlend.replace);
 if(h>=0&&h<recoil.duration)apply(recoil,h+1e-7,S.MixBlend.add);
 s.updateWorldTransform(S.Physics.update);
}
const newTrack=[];
function astra(h,planted=false){
 recoil=data.findAnimation(planted?'planted':'recoil');
 const t=9+h;
 pose(h-.09);
 const b=s.findBone('far_hand'),x=195+.3*(b.worldX+60*b.a+38*b.b),y=471-.3*(b.worldY+60*b.c+38*b.d)+1.4*(-34+1.35*Math.sin(t*Math.PI/2));
 pose(h);
 const track=['hip','chest','head','near_foot','far_foot'].flatMap(n=>{const a=s.findBone(n);return [a.worldX,a.worldY,Math.atan2(a.c,a.a)*180/Math.PI]});
 if(!planted){
  if(newTrack.length){
   if(step)assert(Math.hypot(track[12]-4,track[13]-162)<.15);
   else assert.deepEqual(track.slice(9),newTrack[0].slice(9));
  }
  if(step&&h>=.2&&h<=.44)assert(Math.hypot(track[9]+284,track[10]-162)<.001);
  newTrack.push(track);
 }
 const img=raster();img.getContext('2d').drawImage(orb(t,8,2),x-50,y-50,100,100);
 if(!planted)return img;
 const copy=createCanvas(img.width,img.height);
 copy.getContext('2d').drawImage(img,0,0);
 return copy;
}
GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Ya');
const c=createCanvas(1152,500),g=c.getContext('2d');
g.textAlign='center';
for(let i=0;i<=50;i++){
 const imgs=[step?astra(i/50,true):await loadImage('design/character/studies/motion-067/hurt/a'+i+'.png'),await loadImage(ref+'/hurt/'+i+'.png'),astra(i/50)];
 g.fillStyle='#111624';g.fillRect(0,0,1152,500);
 for(let j=0;j<3;j++){
  const x=384*j,k=j===1?360/440:360/445.2,img=imgs[j];
  g.save();g.beginPath();g.rect(x+2,0,380,500);g.clip();
  g.fillStyle='#202638';g.fillRect(x,53,384,405);
  g.fillStyle='#40485c';g.fillRect(x,437,384,1);
  g.fillStyle=['#ccc4f2','#ffcf98','#9fe8dd'][j];g.font='22px Ya';
  g.fillText([step?'Astra   原地受击':'Astra   现版','Claude',step?'Astra   右脚后撤':'Astra   后撤试案'][j],x+192,35);
  g.drawImage(img,x+192-(j===1?350:195)*k,437-(j===1?502:471)*k,img.width*k,img.height*k);
  g.restore();
 }
 g.fillStyle='#cbd4e6';g.font='18px Ya';g.fillText('受击后   '+i*20+' ms',576,485);
 fs.writeFileSync(tmp+'/'+i+'.png',c.toBuffer('image/png'));
}
for(const [name,m,h] of [['Astra',tracks.A.hurt,1484],['Claude',tracks.B.hurt,880],['Trial',newTrack,1484]]){
 console.log(name,...[0,3,6,8].map(k=>{const a=m.map(p=>(p[k]-m[0][k])*(k===8?1:300/h));const v=k===8?Math.max(...a):Math.min(...a);return v.toFixed(1)+'@'+a.indexOf(v)*20}));
}
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const encode=(args,file)=>execFileSync(ff,['-loglevel','error','-y','-framerate','50','-i',tmp+'/%d.png',...args,out+'/'+file]);
const label="drawtext=fontfile='C\\:/Windows/Fonts/msyh.ttc':fontcolor=0xcbd4e6:fontsize=18:x=24:y=470:text=";
encode(['-filter_complex',`[0:v]split[a][b];[a]tpad=start_mode=clone:start_duration=0.35:stop_mode=clone:stop_duration=0.35,${label}原速[fast];[b]setpts=4*PTS,tpad=start_mode=clone:start_duration=0.3:stop_mode=clone:stop_duration=0.3,${label}四分之一速[slow];[fast][slow]concat=n=2:v=1:a=0,fps=50`,'-pix_fmt','yuv420p','-crf','14'],'compare.mp4');
encode(['-vf',"tpad=start_mode=clone:start_duration=0.28:stop_mode=clone:stop_duration=0.4,fps=25,scale=864:376,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer",'-loop','0'],'compare.gif');
