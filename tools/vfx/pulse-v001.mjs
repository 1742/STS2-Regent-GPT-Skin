import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const caster=process.argv.includes('--v003'),silver=caster||process.argv.includes('--v002');
const out=caster?'assets/vfx/pulse/v003/':silver?'assets/vfx/pulse/v002/':'assets/vfx/pulse/v001/',base='assets/vfx/strike/v007/',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
fs.mkdirSync(out,{recursive:true});
// Local file origins cannot read pixels from sibling PNGs. Supply the arena
// as a data URL for the displacement pass without changing browser security.
fs.writeFileSync(out+'arena.js','window.pulseArena="data:image/png;base64,'+fs.readFileSync(base+'arena.png').toString('base64')+'";');
const c=createCanvas(1280,720),draw=req('./pulse-v001.js')(c.getContext('2d'),await loadImage(base+'arena.png'),await loadImage(base+'poses.png'),createCanvas,silver);
const common=['-loglevel','error','-y'],video=['-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart'];
for(const [name,count,bend,echo] of [['double',2,true,true],['plain',2,false,false],['single',1,true,true]]){
 for(const t of [90,130,184,215,269,371,459,515,555,635,840,885,1150]){draw(t,count,bend,echo,true,caster&&echo);fs.writeFileSync(out+name+'-'+t+'.png',c.toBuffer('image/png'))}
 if(process.argv.includes('--still'))continue;
 const enc=spawn(ff,[...common,'-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','100','-i','-',...video,out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 for(let t=-300;t<1780;t+=10){draw(t,count,bend,echo,true,caster&&echo);if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')}
 enc.stdin.end();if((await done)[0])throw Error(name)
}
if(!process.argv.includes('--still')){
 function run(...args){if(spawnSync(ff,[...common,...args],{stdio:'inherit'}).status)throw Error(args.at(-1))}
 run('-i',out+'double.mp4','-i',out+'plain.mp4','-filter_complex','[0:v]crop=1120:490:80:54[a];[1:v]crop=1120:490:80:54[b];[a][b]vstack,setpts=2*PTS,fps=50',...video,out+'compare.mp4');
 const old=caster?'assets/vfx/pulse/v002/double.mp4':'assets/vfx/pulse/v001/double.mp4';
 if(silver&&fs.existsSync(old))run('-i',out+'double.mp4','-i',old,'-filter_complex','[0:v]crop=1120:490:80:54[a];[1:v]crop=1120:490:80:54[b];[a][b]vstack,setpts=2*PTS,fps=50',...video,out+(caster?'caster.mp4':'palette.mp4'));
 run('-i',out+'double.mp4','-filter_complex','crop=1120:490:80:54,setpts=2*PTS,fps=50,scale=840:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',out+'double.gif')
}
