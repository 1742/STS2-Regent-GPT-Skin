import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const longHaft=process.argv.includes('--v007'),drawn=longHaft||process.argv.includes('--v006'),stone=drawn||process.argv.includes('--v005'),moon=process.argv.includes('--v004'),press=process.argv.includes('--v003'),prism=process.argv.includes('--v002'),out=longHaft?'assets/vfx/hammer/v007/':drawn?'assets/vfx/hammer/v006/':stone?'assets/vfx/hammer/v005/':moon?'assets/vfx/hammer/v004/':press?'assets/vfx/hammer/v003/':prism?'assets/vfx/hammer/v002/':'assets/vfx/hammer/v001/',base='assets/vfx/strike/v007/',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
fs.mkdirSync(out,{recursive:true});
// Embed the approved texture for local-file browser playback without cross-origin pixel reads.
let variant;
if(stone){
 const png=fs.readFileSync('assets/vfx/hammer/design/v003/concepts.png');
 fs.writeFileSync(out+'texture.js','window.stoneTexture="data:image/png;base64,'+png.toString('base64')+'";');
 const {brokenStone,starSunder}=req('./hammer-v005.js'),parts=brokenStone(await loadImage(png),createCanvas,longHaft);
 variant=ctx=>starSunder(ctx,parts,drawn?tools=>req('./hammer-v006.js')(tools,longHaft):null)
}
if(moon){
 const png=fs.readFileSync('assets/vfx/hammer/design/v002/concept.png');
 fs.writeFileSync(out+'texture.js','window.moonTexture="data:image/png;base64,'+png.toString('base64')+'";');
 const art=req('./hammer-v004.js')(await loadImage(png),createCanvas);
 variant=ctx=>req('./hammer-v003.js')(ctx,art)
}
const c=createCanvas(1280,720),draw=req('./hammer-v001.js')(c.getContext('2d'),await loadImage(base+'arena.png'),await loadImage(base+'poses.png'),createCanvas,(stone||moon)?variant:press?req('./hammer-v003.js'):prism?req('./hammer-v002.js'):null);
const opts=['-loglevel','error','-y'];
for(const far of [false,true]){
 const name=far?'far':'near';
 for(const t of drawn?[90,150,280,410,475,510,525,540,600,740,1050,1690]:stone?[90,190,290,360,410,435,450,510,570,650,780,960,1200,1600]:[80,150,260,285,300,305,320,325,340,385,445,560,720,1100]){
  draw(t,far);fs.writeFileSync(out+name+'-'+t+'.png',c.toBuffer('image/png'))
 }
 if(process.argv.includes('--still'))continue;
 const enc=spawn(ff,[...opts,'-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','100','-i','-','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 for(let t=-300;t<(stone?1950:1550);t+=10){draw(t,far);if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')}
 enc.stdin.end();if((await done)[0])throw Error(name)
}
if(!process.argv.includes('--still')){
 const filter='crop=1180:490:44:54,setpts=2*PTS,fps=40,scale=920:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer';
 if(spawnSync(ff,[...opts,'-i',out+'near.mp4','-filter_complex',filter,'-loop','0',out+'near.gif'],{stdio:'inherit'}).status)throw Error('gif')
}

// Local reference only. Align the first contact at 600 ms in both rows.
if(prism&&!process.argv.includes('--still')){
 const ref='references/strike-v021/hit.mp4',dest='references/hammer-v002/';
 function compare(other,filter,file){
  if(!fs.existsSync(other))return;
  if(spawnSync(ff,[...opts,'-i',out+'near.mp4','-i',other,'-filter_complex',filter,'-an','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',file],{stdio:'inherit'}).status)throw Error(file)
 }
 if(fs.existsSync(ref)){
  fs.mkdirSync(dest,{recursive:true});
  compare(ref,'[0:v]fps=60,crop=1000:510:120:30[a];[1:v]crop=1000:510:0:510[b];[a][b]vstack=shortest=1,setpts=2*PTS,fps=60',dest+'claude.mp4')
 }
 compare('assets/vfx/hammer/v001/near.mp4','[0:v]crop=1150:490:60:54[a];[1:v]trim=start=0.04,setpts=PTS-STARTPTS,crop=1150:490:60:54[b];[a][b]vstack=shortest=1,setpts=2*PTS,fps=60',out+'compare.mp4')
}

if(press&&!process.argv.includes('--still')&&fs.existsSync('assets/vfx/hammer/v002/near.mp4')){
 const filter='[0:v]trim=start=0.02,setpts=PTS-STARTPTS,crop=1180:490:44:54[a];[1:v]crop=1180:490:44:54[b];[a][b]vstack=shortest=1,setpts=2*PTS,fps=60';
 if(spawnSync(ff,[...opts,'-i',out+'near.mp4','-i','assets/vfx/hammer/v002/near.mp4','-filter_complex',filter,'-an','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out+'compare.mp4'],{stdio:'inherit'}).status)throw Error('comparison')
}

if(moon&&!process.argv.includes('--still')&&fs.existsSync('assets/vfx/hammer/v003/near.mp4')){
 const filter='[0:v]crop=1180:490:44:54[a];[1:v]crop=1180:490:44:54[b];[a][b]vstack=shortest=1,setpts=2*PTS,fps=60';
 if(spawnSync(ff,[...opts,'-i',out+'near.mp4','-i','assets/vfx/hammer/v003/near.mp4','-filter_complex',filter,'-an','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out+'compare.mp4'],{stdio:'inherit'}).status)throw Error('comparison')
}

if(stone&&!drawn&&!process.argv.includes('--still')){
 const ref='references/hammer/玛丽卡石锤.mp4',dir='references/hammer-v005/';
 if(fs.existsSync(ref)){
  fs.mkdirSync(dir,{recursive:true});
  // Original first ground flash at about 2.60 s, preview contact at 0.75 s.
  const filter='[0:v]fps=60,crop=1280:490:0:54[a];[1:v]fps=60,scale=1280:720,crop=1280:490:0:90[b];[a][b]vstack=shortest=1,setpts=2*PTS,fps=60';
  if(spawnSync(ff,[...opts,'-i',out+'near.mp4','-ss','1.85','-i',ref,'-filter_complex',filter,'-an','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',dir+'contact.mp4'],{stdio:'inherit'}).status)throw Error('reference comparison')
 }
}

const previous=longHaft?'assets/vfx/hammer/v006/near.mp4':'assets/vfx/hammer/v005/near.mp4';
if(drawn&&!process.argv.includes('--still')&&fs.existsSync(previous)){
 const filter='[0:v]trim=start='+(longHaft?0:0.09)+',setpts=PTS-STARTPTS,crop=1180:490:44:54[a];[1:v]crop=1180:490:44:54[b];[a][b]vstack=shortest=1,setpts=2*PTS,fps=60';
 if(spawnSync(ff,[...opts,'-i',out+'near.mp4','-i',previous,'-filter_complex',filter,'-an','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out+'compare.mp4'],{stdio:'inherit'}).status)throw Error('comparison')
}
