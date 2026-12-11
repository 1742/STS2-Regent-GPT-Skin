import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const alternate=process.argv.includes('--alternate');
const out=process.argv[2],root='.godot/game-build/'+(alternate?'alternate-frames/':'motion-frames/');
fs.mkdirSync(out,{recursive:true});
// Name, renderer, first frame, count, fps and ground anchor in preview pixels.
const clips=[
 ['death','death-v026 --v027',18,162,30,442,972],
 ['power','awaken-v032',40,99,50,684,878],
 ['attack','crush-v028',40,69,50],['guard','guard-v029',40,64,50],
 ['skill','tune-v031',40,69,50],['command','minions snap',30,57,50],
 ['dispatch','minions high',30,40,50],['sweep','sweep-v037 --straight',28,45,50],
 ['orb',null,0,480,20,84,84],
 ['powerBody','awaken-v032 --body-only',40,99,50,684,878]
];
const versions={death:'v042',attack:'v043',guard:'v044',skill:'v045',power:'v046',powerBody:'v046',command:'v047',dispatch:'v048',sweep:'v049'};
if(alternate){
 clips.splice(clips.findIndex(c=>c[0]==='orb'),1);
 for(const clip of clips)clip[1]+=' --'+versions[clip[0]];
}
const file=(name,i)=>root+name+'/'+(name==='death'?'f':'')+i+'.png';
async function render([name,command,start,count]){
 const dir=root+name+'/';fs.mkdirSync(dir,{recursive:true});
 const ids=Array.from({length:count},(_,i)=>i+start);
 if(process.argv.includes('--reuse')&&ids.every(i=>fs.existsSync(file(name,i))))return;
 if(!command){
  const c=C(168,168),g=c.getContext('2d');
  for(const i of ids){g.clearRect(0,0,168,168);g.drawImage(orb(8+i/20,8,2),0,0,168,168);
   fs.writeFileSync(file(name,i),c.toBuffer('image/png'));}
  return;
 }
 const [script,...args]=command.split(' ');
 await new Promise((resolve,reject)=>{
  const p=spawn(process.execPath,['tools/rig/'+script+'.mjs',...args,...ids.map(String)],
   {stdio:'inherit',env:{...process.env,GPT_FRAME_DIR:dir}});
  p.on('error',reject);p.on('exit',code=>code===0?resolve():reject(Error(name+' '+code)));
 });
 console.log('rendered',name);
}
const queue=[...clips];
await Promise.all(Array.from({length:3},async()=>{while(queue.length)await render(queue.shift())}));
const size=2048,scale=.5625,lines=[];
let page=0,x=0,y=0,row=0,atlas=C(size,size),g=atlas.getContext('2d');
function flush(){
 fs.writeFileSync(path.join(out,'motion'+page+'.sheet'),atlas.toBuffer('image/png'));
 page++;x=y=row=0;g.clearRect(0,0,size,size);
}
for(const [name,,start,count,fps,ax=344,ay=784] of clips){
 for(let i=start;i<start+count;i++){
  const img=await loadImage(file(name,i)),w=Math.ceil(img.width*scale),h=Math.ceil(img.height*scale);
  const c=C(w,h),ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
  ctx.drawImage(img,0,0,img.width*scale,img.height*scale);
  const pixels=ctx.getImageData(0,0,w,h).data;
  let l=w,r=-1,t=h,b=-1;
  for(let j=0;j<w*h;j++)if(pixels[4*j+3]>1){
   const u=j%w,v=Math.floor(j/w);l=Math.min(u,l);r=Math.max(u,r);t=Math.min(v,t);b=Math.max(v,b);
  }
  if(r<0){if(name!=='death')throw Error('empty '+name);l=r=t=b=0;}
  if(l===0&&t===0&&pixels[3]>0)throw Error('opaque background '+name);
  const width=r-l+1,height=b-t+1;
  if(x+width+4>size){x=0;y+=row;row=0;}
  if(y+height+4>size)flush();
  g.drawImage(c,l,t,width,height,x+2,y+2,width,height);
  lines.push([name,fps,page,x+2,y+2,width,height,l-ax*scale,t-ay*scale,scale].join('\t'));
  x+=width+4;row=Math.max(row,height+4);
 }
}
flush();fs.writeFileSync(path.join(out,'motion.tsv'),lines.join('\n')+'\n');
console.log(page,'pages',lines.length,'frames');
