// Encode the marked ranges of a 40 fps offline combat capture.
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

const [outfit,...runs]=process.argv.slice(2);
if(!['astra','lord'].includes(outfit)||!runs.length)
  throw Error('Usage: node tools/vfx/gallery.mjs astra|lord RUN_DIR [RUN_DIR ...]');
const ffmpeg='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const clips=new Map();
for(const run of runs){
  const rows=readFileSync(join(run,'clips.csv'),'utf8').trim().split(/\r?\n/);
  for(let i=0;i+1<rows.length;i+=2){
    const [key,from]=rows[i].split(','),[end,to]=rows[i+1].split(',');
    if(!/^[a-z-]+(?:\/[a-z-]+)+$/.test(key)||end!=='end'||!(+to>+from))
      throw Error('Invalid capture range '+rows[i]);
    clips.set(key,{run,from,count:to-from});
  }
}
const expected=JSON.parse(readFileSync('tools/inventory/vfx.json','utf8')).groups
  .flatMap(group=>group.preview||[]).filter(p=>p.startsWith('design/vfx/'+outfit+'/'));
if(!expected.length || expected.length!==clips.size)throw Error('Incomplete recording');
for(const [key,{run,from,count}] of clips){
  if(!expected.includes('design/vfx/'+outfit+'/'+key+'.mp4'))throw Error(key);
  const out=join('build/vfx/gallery',outfit,key+'.mp4');
  mkdirSync(dirname(out),{recursive:true});
  if(!existsSync(join(run,'f'+String(+from+count-1).padStart(5,'0')+'.jpg')))throw Error(key);
  execFileSync(ffmpeg,['-v','error','-y','-framerate','40','-start_number',from,
    '-i',join(run,'f%05d.jpg'),'-frames:v',String(count),'-an','-c:v','libx264',
    '-pix_fmt','yuv420p','-preset','veryfast','-crf','16','-movflags','+faststart',out]);
  console.log(out,count);
}
