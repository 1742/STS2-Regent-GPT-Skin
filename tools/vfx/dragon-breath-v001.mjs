import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const versions=['v001','v002','v003','v004','v005','v006','v007'];
const index=versions.reduce((n,v,i)=>process.argv.includes('--'+v)?i:n,0);
const curved=index>=1,fixed=index>=2,width=[1,1,1,1.3,1.95,1.95,1.95][index];
const root='assets/vfx/dragon-breath/',src=root+'v001/',dir=root+versions[index]+'/';
fs.mkdirSync(dir,{recursive:true});
const base='assets/vfx/strike/v007/';
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const c=createCanvas(1280,720),imgs=await Promise.all([base+'arena.png',base+'poses.png',src+'dragon.png',src+'fire.png'].map(load=>loadImage(load)));
const draw=req('./dragon-breath-v001.js')(c.getContext('2d'),...imgs,createCanvas,curved?(g,img)=>req('./dragon-breath-v002.js')(g,img,fixed):null,width,index>=5?ctx=>req('./dragon-breath-v006.js')(ctx,index>=6):null);
for(const far of [false,true]){
 const name=dir+(far?'far':'near');
 for(const t of [120,155,200,240,280,340,400,450,490,560,680,840,1050,1400]){
  draw(t,far);fs.writeFileSync(name+'-'+t+'.png',c.toBuffer('image/png'))
 }
 if(process.argv.includes('--still'))continue;
 const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','60','-i','-','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',name+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 for(let i=-21;i<117;i++){draw(i*1000/60,far);if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')}
 enc.stdin.end();if((await done)[0])throw Error(name);
 if(!far&&spawnSync(ff,['-loglevel','error','-y','-i',name+'.mp4','-filter_complex','crop=1216:490:0:54,setpts=2*PTS,fps=30,scale=848:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',name+'.gif'],{stdio:'inherit'}).status)throw Error('gif')
}
if(curved&&!process.argv.includes('--still')){
 for(const [name,top,bottom] of [['distance',dir+'near',dir+'far'],['previous',dir+'near',root+versions[index-1]+'/near']]){
  if(!fs.existsSync(bottom+'.mp4'))continue;
  const filter='[0:v]crop=1184:490:0:54[a];[1:v]crop=1184:490:0:54[b];[a][b]vstack,setpts=2*PTS,fps=30';
  if(spawnSync(ff,['-loglevel','error','-y','-i',top+'.mp4','-i',bottom+'.mp4','-filter_complex',filter,'-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',dir+name+'.mp4'],{stdio:'inherit'}).status)throw Error(name)
 }
}
