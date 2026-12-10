import {execFileSync} from 'node:child_process'
import {join} from 'node:path'

const dir = process.argv[2] || 'assets/vfx/execution/swing/v001'
const source = join(dir, 'source.mp4')
const ff = (...args) => execFileSync(
  '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',
  ['-loglevel', 'error', '-y', '-i', source, ...args])
const frames = ff('-map', '0:v:0', '-f', 'framemd5', '-').toString()
  .split('\n').filter(line => line.startsWith('0,')).length
if (frames < 20) throw Error('Incomplete take')
const samples = Array.from({length: 20}, (_, i) => Math.round(i * (frames - 1) / 19))
const select = samples.map(n => 'eq(n,' + n + ')').join('+')
ff('-vf', "select='" + select + "',scale=336:-2,tile=4x5:padding=2",
  '-frames:v', '1', '-q:v', '2', join(dir, 'beats.jpg'))
ff('-an', '-vf', 'setpts=4*(PTS-STARTPTS),fps=24', '-c:v', 'libx264',
  '-pix_fmt', 'yuv420p', '-crf', '15', '-movflags', '+faststart', join(dir, 'slow.mp4'))
console.log({frames, samples})

const night = dir.endsWith('swing/v003')
const rig = dir.endsWith('swing/v004')
if ((rig || night || dir.endsWith('swing/v002')) && frames === 124) {
  // v004 starts on frame 23 of v003 (third storyboard panel).
  // Keep that original frame and skip the duplicate generated first frame.
  const lead = rig ? '../v003/opening.mp4' : 'lead.mp4'
  const leadFrames = rig ? 24 : 32
  const keys = rig
    ? [[0,1],[4,5],[15,12],[34,28],[52,44],[73,62],[93,78],[110,100],[121,109],[128,115]]
    : night
    ? [[0,0],[27,24],[43,40],[65,60],[87,78],[101,100],[114,110],[120,116]]
    : [[0,0],[25,24],[42,40],[64,60],[85,77],[99,99],[120,114]]
  const order = []
  for (let i=1; i<keys.length; i++) {
    const [a,x]=keys[i-1], [b,y]=keys[i]
    for (let n=a; n<b; n++) {
      const f=Math.round(x+(y-x)*(n-a)/(b-a))
      order.push(!rig && f===111 ? 112 : f)
    }
  }
  order.push(keys.at(-1)[1])
  const exe = '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
  const size = 896*512*3/2
  const raw = execFileSync(exe,['-loglevel','error','-i',source,'-pix_fmt','yuv420p',
    '-f','rawvideo','-'],{maxBuffer:size*125})
  if(raw.length!==size*frames) throw Error('Unexpected dimensions')
  if (leadFrames + order.length !== 153) throw Error('Unexpected cut duration')
  execFileSync(exe,['-loglevel','error','-y','-i',join(dir,lead),
    '-f','rawvideo','-pix_fmt','yuv420p','-s','896x512','-r','30','-i','-',
    '-filter_complex',`[1:v]scale=1280:720:flags=lanczos,setsar=1[b];[0:v]trim=end_frame=${leadFrames},setsar=1[a];[a][b]concat=n=2:v=1:a=0`,
    '-c:v','libx264','-crf','15','-movflags','+faststart',join(dir,'opening.mp4')],
    {input:Buffer.concat(order.map(i=>raw.subarray(i*size,(i+1)*size)))})
  const picks=[0,11,23,32,46,56,64,75,89,106,117,130,140,145,148,152]
  execFileSync(exe,['-loglevel','error','-y','-i',join(dir,'opening.mp4'),'-vf',
    "select='"+picks.map(n=>'eq(n,'+n+')').join('+')+"',scale=320:180,tile=4x4:padding=2",
    '-frames:v','1','-q:v','2',join(dir,'story.jpg')])
  if(night || rig)execFileSync(exe,['-loglevel','error','-y',
    '-i',join(dir,rig?'../v003/opening.mp4':'../v002/opening.mp4'),'-i',join(dir,'opening.mp4'),
    '-filter_complex','[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]vstack',
    '-c:v','libx264','-crf','15','-movflags','+faststart',join(dir,'compare.mp4')])
}

// Timing study for this take only. Keep the brief blade crossing on ones.
if (dir === 'assets/vfx/execution/swing/v001' && frames === 124) {
  const order = []
  for (let i = 0; i < 42; i += 2) order.push(i, i)
  for (let i = 42; i < 78; i += 4) order.push(i, i)
  for (let i = 78; i < 99; i += 2) order.push(i)
  order.push(99, 102, 105)
  for (let i = 107; i < 124; i++) order.push(i)
  const exe = '.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
  const size = 896 * 512 * 3 / 2
  const raw = execFileSync(exe, ['-loglevel','error','-i',source,'-pix_fmt','yuv420p',
    '-f','rawvideo','-'], {maxBuffer: size * 125})
  if (raw.length !== size * frames) throw Error('Unexpected dimensions')
  execFileSync(exe, ['-loglevel','error','-y','-f','rawvideo','-pix_fmt','yuv420p',
    '-s','896x512','-r','24','-i','-','-c:v','libx264','-crf','15','-movflags',
    '+faststart',join(dir,'timing.mp4')], {
    input: Buffer.concat(order.map(i => raw.subarray(i * size, (i + 1) * size)))
  })
}
