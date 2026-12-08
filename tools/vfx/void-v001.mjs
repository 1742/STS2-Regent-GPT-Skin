import fs from 'node:fs';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {wing} from '../rig/wings-v032.mjs';
const req=createRequire(import.meta.url),{createCanvas:C,loadImage:L}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const falling=process.argv.includes('--v002');
const dir=falling?'assets/vfx/void/v002/':'assets/vfx/void/v001/',base='assets/vfx/sovereign/orbit/v001/',body='.godot/void-body/';
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
function run(bin,args,env=process.env){if(spawnSync(bin,args,{env,stdio:'inherit'}).status)throw Error(bin)}
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(body,{recursive:true});
if(!fs.existsSync(body+'138.png'))run(process.execPath,['tools/rig/awaken-v032.mjs','--body-only',...Array.from({length:50},(_,i)=>40+i*2)],{...process.env,GPT_FRAME_DIR:body});
fs.writeFileSync(dir+'wing.js','const drawWing=(()=>{'+fs.readFileSync('tools/rig/wings-v032.mjs','utf8').replace('export function wing','function wing')+';return wing})();');
const images={arena:await L('assets/vfx/strike/v007/arena.png'),blade:await L(base+'sprite-large.png'),idle:await Promise.all(Array.from({length:6},(_,i)=>L(base+'idle'+i+'.png')))};
for(const [key,start,len] of [['power',40,50],['attack',40,35],['guard',40,32],['skill',40,35],['sweep',28,23]]){
 const power=key==='power',file=dir+key+'.png';
 if(!process.argv.includes('--reuse')||!fs.existsSync(file)){
  const c=C(2816,256*Math.ceil(len/8)),g=c.getContext('2d');g.imageSmoothingQuality='high';
  for(let i=0;i<len;i++){
   const im=await L((power?body:'.godot/game-build/motion-frames/'+key+'/')+(start+i*2)+'.png');
   g.drawImage(im,i%8*352+(704-(power?684:344))/4,Math.floor(i/8)*256+(896-(power?878:784))/4,im.width/4,im.height/4)
  }
  fs.writeFileSync(file,c.toBuffer('image/png'))
 }
 images[key]=await L(file)
}
const c=C(1280,720),draw=req('./void-v001.js')(c.getContext('2d'),C,wing,req('./blade-float.js'),req('./blade-growth.js'),images,falling);
if(process.argv.includes('--recast')){
 const tmp='.godot/void-recast/';
 fs.mkdirSync(tmp,{recursive:true});
 for(let i=0;i<75;i++){
  draw(i/25,{motion:'power',count:2,spend:true,zoom:true});
  fs.writeFileSync(tmp+i+'.png',c.toBuffer('image/png'))
 }
 run(ff,['-loglevel','error','-y','-framerate','25','-i',tmp+'%d.png','-filter_complex','crop=800:580:220:80,scale=600:-2,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer','-loop','0',dir+'recast.gif'])
 process.exit()
}
for(const [key,t,opt] of [['cast',.85,{}],['ready',4,{}],['spent',9,{}],['one',6.5,{}],['stack',4,{count:4,five:true}],['attack',5.2,{}]]){
 draw(t,{zoom:true,...opt});fs.writeFileSync(dir+key+'-view.png',c.toBuffer('image/png'))
}
if(process.argv.includes('--still'))process.exit();
for(const five of [false,true]){
 const file=dir+(five?'swords':'cycle')+'.mp4';
 const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','25','-i','-','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p',file],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 for(let i=0;i<325;i++){draw(i/25,{five});if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')}
 enc.stdin.end();if((await done)[0])throw Error(file);
 if(!five)run(ff,['-loglevel','error','-y','-i',file,'-filter_complex','crop=496:320:60:200,fps=18,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer','-loop','0',dir+'cycle.gif'])
}
