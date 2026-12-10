import {execFileSync} from 'node:child_process'
import {join} from 'node:path'

// Keep the previous approach and hand shot. Cut before the camera rolls upward.
const dir='assets/vfx/execution/swing/v005'
const prev=join(dir,'../v004/opening.mp4')
const src=join(dir,'source.mp4')
const ff=(...args)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',
  ['-loglevel','error','-y',...args])
const enc=['-an','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart']
const cut=join(dir,'opening.mp4')
// Each interval is half-open. Retiming duplicates drawings without optical flow.
const shot=(a,b,n,crop='')=>`trim=start_frame=${a}:end_frame=${b},${crop}scale=1280:720:flags=lanczos,setsar=1,settb=1/90000,setpts=N*3000*${n}/${b-a},fps=30,tpad=stop_mode=clone:stop_duration=0.5,trim=end_frame=${n},setpts=PTS-STARTPTS`
const medium='crop=640:360:22:26,'
ff('-i',prev,'-i',src,'-filter_complex',[
  '[0:v]trim=end_frame=96,setsar=1[a]',
  '[1:v]'+shot(72,106,39)+'[b]',
  '[1:v]'+shot(106,110,7,medium)+'[c]',
  '[1:v]'+shot(110,120,11,medium)+'[d]',
  '[a][b][c][d]concat=n=4:v=1:a=0[out]'
].join(';'),'-map','[out]',...enc,cut)
ff('-i',prev,'-i',cut,'-filter_complex',
  '[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]vstack',...enc,join(dir,'compare.mp4'))
const picks=[0,23,46,64,75,86,95,96,104,113,127,135,142,145,149,152]
ff('-i',cut,'-vf',"select='"+picks.map(n=>'eq(n,'+n+')').join('+')+"',scale=320:180,tile=4x4:padding=2",
  '-frames:v','1','-q:v','2',join(dir,'story.jpg'))
