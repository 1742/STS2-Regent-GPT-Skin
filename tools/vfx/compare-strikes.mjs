import {execFileSync} from 'node:child_process';
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const root='assets/vfx/strike/';
// Align the near-target impact. The two revisions retain their own character rigs.
const revision=process.argv.includes('--v005')?'v005':'v002';
const crop=revision==='v005'
 ? 'trim=start=0.36:end=2.04,setpts=2*(PTS-STARTPTS),crop=848:408:144:128,fps=30'
 : 'trim=start=0.68:end=2.22,setpts=2*(PTS-STARTPTS),crop=816:384:176:178,fps=30';
execFileSync(ff,['-y','-loglevel','error','-i',root+revision+'/strike.mp4','-i',root+'v001/strike.mp4',
 '-filter_complex','[0:v]'+crop+'[a];[1:v]'+crop+'[b];[a][b]vstack,split[c][d];[c]palettegen[p];[d][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle',
 '-loop','0',root+revision+'/versions.gif']);
