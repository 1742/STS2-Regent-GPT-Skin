import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out='assets/vfx/supermassive/v002/',base='assets/vfx/strike/v007/',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
fs.mkdirSync(out,{recursive:true});
const c=createCanvas(1280,720),draw=req('./supermassive-v001.js')(c.getContext('2d'),await loadImage(base+'arena.png'),await loadImage(base+'poses.png'),createCanvas,req('./supermassive-v002.js'));
fs.writeFileSync(out+'arena.js','const arena='+JSON.stringify(['arena','poses'].map(n=>'data:image/png;base64,'+fs.readFileSync(base+n+'.png').toString('base64'))));
for(const [t,n,far] of [[120,10,false],[260,10,false],[420,0,false],[420,10,false],[420,24,true],[490,10,false],[530,10,false],[700,10,false],[1150,10,false]]){
 draw(t,n,far);fs.writeFileSync(out+t+'-'+n+'.png',c.toBuffer('image/png'))
}
if(process.argv.includes('--still'))process.exit();
for(const n of [0,10,24]){
 const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','50','-i','-','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p',out+n+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 for(let t=-300;t<1670;t+=20){draw(t,n);if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')}
 enc.stdin.end();if((await done)[0])throw Error('video')
}
function gif(args,filter,name){
 const result=spawnSync(ff,['-loglevel','error','-y',...args,'-filter_complex',filter+',split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',out+name+'.gif'],{stdio:'inherit'});
 if(result.status)throw Error(name)
}
gif(['-i',out+'10.mp4'],'crop=1060:488:120:54,setpts=2*PTS,fps=30,scale=848:-2','hit');
gif([0,10,24].flatMap(n=>['-i',out+n+'.mp4']),[0,1,2].map(i=>'['+i+':v]crop=560:436:534:100,scale=320:-2[v'+i+']').join(';')+';[v0][v1][v2]hstack=inputs=3,setpts=2*PTS,fps=30','growth');
