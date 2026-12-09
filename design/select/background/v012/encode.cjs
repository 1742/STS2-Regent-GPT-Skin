const path=require('path'),fs=require('fs'),{execFileSync}=require('child_process');
const root=path.resolve(__dirname,'../../../..');
const ff=path.join(root,'.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const frames=path.join(root,'.godot/sanctuary-preview'+(process.argv[2]?'-'+process.argv[2]:'')+'/output');
for(let i=0;i<360;i++)fs.accessSync(path.join(frames,String(i).padStart(4,'0')+'.jpg'));
const run=(...args)=>execFileSync(ff,['-loglevel','error','-y',...args],{cwd:path.resolve(__dirname,'..',process.argv[2]||'v012'),stdio:'inherit'});
run('-framerate','30','-i',path.join(frames,'%04d.jpg'),'-frames:v','360','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart','sanctuary.mp4');
run('-i','sanctuary.mp4','-filter_complex','fps=20,scale=960:540:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle','-loop','0','sanctuary.gif');
