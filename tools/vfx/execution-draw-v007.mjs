// Run from the project root after saving the local H3 render as source.mp4.
import {execFileSync} from 'node:child_process'
const root='assets/vfx/execution', out=root+'/structure/v007'
const ff=(...args)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',
  ['-hide_banner','-loglevel','error','-y',...args])
const graph=[
  '[0:v]trim=end_frame=59,setpts=PTS/2,fps=30,trim=end_frame=30,setsar=1[a]',
  '[1:v]trim=end_frame=61,settb=1/30000,setpts=1000*(N+0.5*clip(N-24\\,0\\,6)-0.5*clip(N-30\\,0\\,18)+1.5*clip(N-48\\,0\\,4)),fps=30,trim=end_frame=61,scale=1280:720:flags=lanczos,setsar=1[b]',
  '[2:v]trim=start_frame=98,setpts=PTS-STARTPTS,setsar=1[c]',
  '[a][b][c]concat=n=3:v=1:a=0,fps=30[v]'
].join(';')
ff('-i',root+'/opening/v001/opening.mp4','-i',out+'/source.mp4','-i',root+'/structure/v006/cut.mp4',
  '-filter_complex',graph,'-map','[v]','-an','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out+'/cut.mp4')
ff('-i',out+'/cut.mp4','-vf',"select='eq(n,12)+eq(n,24)+eq(n,32)+eq(n,44)+eq(n,56)+eq(n,64)+eq(n,74)+eq(n,86)+eq(n,94)+eq(n,108)+eq(n,140)+eq(n,192)',scale=400:225,tile=3x4",'-frames:v','1','-q:v','2',out+'/beats.jpg')


