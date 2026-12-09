import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
const root='assets/vfx/execution/motion/',dir=root+'h3-v001/',old=root+'v002/full.mp4'
const ff=(...args)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y',...args])
const enc=['-an','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart']
// Fit the entire take between the two existing endpoints, independent of source FPS.
const source=dir+'source.mp4'
const count=ff('-i',source,'-map','0:v:0','-f','framemd5','-').toString().split('\n').filter(s=>s.startsWith('0,')).length
if(count<34)throw Error('Incomplete take')
const tmp=fs.mkdtempSync('.godot/h3-turn-')+'/'
const frames=Array.from({length:32},(_,i)=>Math.round((i+1)*(count-1)/33))
ff('-i',source,'-vf',"select='"+frames.map(i=>'eq(n,'+i+')').join('+')+"',scale=1280:720:flags=lanczos",'-vsync','0',tmp+'%02d.png')
if(!fs.existsSync(tmp+'32.png'))throw Error('Missing frames')
ff('-i',old,'-framerate','30','-i',tmp+'%02d.png','-filter_complex','[0:v]split[a][b];[a]trim=end_frame=177,setpts=PTS-STARTPTS[first];[b]trim=start_frame=209,setpts=PTS-STARTPTS[last];[1:v]setsar=1,format=yuv420p[mid];[first][mid][last]concat=n=3:v=1:a=0',...enc,dir+'full.mp4')
ff('-i',dir+'full.mp4','-vf','trim=start_frame=136:end_frame=256,setpts=PTS-STARTPTS',...enc,dir+'turn.mp4')
ff('-i',root+'v002/turn.mp4','-i',dir+'turn.mp4','-filter_complex','[0:v][1:v]vstack,scale=960:1080',...enc,dir+'compare.mp4')
ff('-i',dir+'turn.mp4','-vf',"select='between(n,40,73)*not(mod(n-40,3))',scale=400:225,tile=4x3",'-frames:v','1','-q:v','2',dir+'beats.jpg')
for(const f of fs.readdirSync(tmp))if(/^\d+\.png$/.test(f))fs.unlinkSync(tmp+f)
fs.rmdirSync(tmp)
