// A short-edge 390 px thumbnail of the full two-stage loop.
const path=require('node:path'),{execFileSync}=require('node:child_process')
const ffmpeg=path.resolve(__dirname,'../../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const filter='fps=15,crop=520:656:380:48,scale=390:492:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle'
execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-i','near.mp4','-filter_complex',filter,'-loop','0','idle.gif'],{cwd:__dirname,windowsHide:true})
